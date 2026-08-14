/* ==========================================================================
   LUMMORA — storage.js
   Shared data layer used by both index.html and admin.html.
   Talks to the backend (Vercel Functions + Upstash Redis + Vercel Blob) so
   every visitor sees the same content — not just the browser that edited it.

   Public interface (kept the same shape as the earlier local-only version,
   so main.js/admin.js needed only small, targeted changes):
     LummoraDB.Store.init()      -> Promise<data>   (call once at boot)
     LummoraDB.Store.load()      -> data             (sync read of the cache)
     LummoraDB.Store.get/set     -> dot-path helpers on the cache
     LummoraDB.Store.save()      -> Promise          (persists cache to server)
     LummoraDB.Media.fromFile/url/delete
     LummoraDB.Auth.status/setup/login/logout/changePassword
   ========================================================================== */
(function (global) {
  'use strict';

  function req(url, opts) {
    opts = opts || {};
    return fetch(url, Object.assign({ credentials: 'same-origin' }, opts)).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (json) {
        if (!r.ok) {
          var err = new Error(json.error || ('Request failed (' + r.status + ')'));
          err.status = r.status;
          err.code = json.code;
          throw err;
        }
        return json;
      });
    });
  }
  function postJson(url, body) {
    return req(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  }
  function deleteJson(url, body) {
    return req(url, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  }

  /* ---------------------------------------------------------------------
     Store — site content, backed by /api/data (Redis)
     --------------------------------------------------------------------- */
  var Store = {
    _data: null,
    _listeners: [],
    /** Fetch the current site data from the server. Call once before load(). */
    init: function () {
      var self = this;
      return req('/api/data').then(function (json) { self._data = json; return self._data; });
    },
    /** Synchronous read of whatever is currently cached (call init() first). */
    load: function () { return this._data || {}; },
    get: function (path, fallback) {
      var cur = this.load();
      var parts = path.split('.');
      for (var i = 0; i < parts.length; i++) {
        if (cur == null) return fallback;
        cur = cur[parts[i]];
      }
      return cur === undefined ? fallback : cur;
    },
    set: function (path, value) {
      var d = this.load();
      var parts = path.split('.');
      var cur = d;
      for (var i = 0; i < parts.length - 1; i++) {
        if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
        cur = cur[parts[i]];
      }
      cur[parts[parts.length - 1]] = value;
    },
    /** Persist the current in-memory cache to the server. */
    save: function () {
      var self = this;
      return postJson('/api/data', this._data).then(function () {
        self._listeners.forEach(function (fn) { try { fn(self._data); } catch (e) {} });
        return true;
      });
    },
    onChange: function (fn) { this._listeners.push(fn); },
    /** Ask the server to reset to defaults, then refresh the local cache. */
    resetToSeed: function () {
      var self = this;
      return deleteJson('/api/data').then(function (json) { self._data = json; return self._data; });
    },
    exportJSON: function () { return JSON.stringify(this._data, null, 2); },
    /** Parse a backup file and push it to the server, replacing live data. */
    importJSON: function (json) {
      this._data = JSON.parse(json);
      return this.save();
    }
  };

  /* ---------------------------------------------------------------------
     Media — photos/videos, backed by /api/media (Vercel Blob).
     A "media id" is simply the file's public URL once uploaded.
     --------------------------------------------------------------------- */
  function fileToBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function (e) { resolve(String(e.target.result).split(',')[1] || ''); };
      reader.onerror = function () { reject(new Error('Could not read file')); };
      reader.readAsDataURL(file);
    });
  }
  function compressImage(file, maxW, quality) {
    return new Promise(function (resolve) {
      try {
        var reader = new FileReader();
        reader.onload = function (e) {
          var img = new Image();
          img.onload = function () {
            var width = img.width, height = img.height;
            if (width > maxW) { height = Math.round(height * (maxW / width)); width = maxW; }
            var canvas = document.createElement('canvas');
            canvas.width = width; canvas.height = height;
            var ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            canvas.toBlob(function (blob) { resolve(blob || file); }, 'image/jpeg', quality);
          };
          img.onerror = function () { resolve(file); };
          img.src = e.target.result;
        };
        reader.onerror = function () { resolve(file); };
        reader.readAsDataURL(file);
      } catch (err) { resolve(file); }
    });
  }

  var Media = {
    /** Compress (if image) then upload a File from an <input type=file>. Resolves to its public URL. */
    fromFile: function (file, opts) {
      opts = opts || {};
      if (!file) return Promise.resolve(null);
      var isImage = file.type.indexOf('image/') === 0;
      var isCompressible = isImage && file.type !== 'image/gif' && file.type !== 'image/svg+xml';
      var p = isCompressible ? compressImage(file, opts.maxW || 1920, opts.quality || 0.82) : Promise.resolve(file);
      return p.then(function (blob) {
        var outType = blob.type || file.type;
        return fileToBase64(blob).then(function (base64) {
          return postJson('/api/media', { filename: file.name, contentType: outType, dataBase64: base64 });
        });
      }).then(function (result) { return result.url; });
    },
    /** id is already a full URL (or null/empty) — nothing to fetch, resolve immediately. */
    url: function (id) { return Promise.resolve(id || null); },
    delete: function (id) {
      if (!id) return Promise.resolve(true);
      return deleteJson('/api/media', { url: id }).then(function () { return true; }).catch(function () { return true; });
    }
  };

  /* ---------------------------------------------------------------------
     Auth — server-verified session (httpOnly cookie, not readable by JS)
     --------------------------------------------------------------------- */
  var Auth = {
    status: function () {
      return req('/api/auth/status').catch(function (e) { return { isSetUp: false, isLoggedIn: false, error: e.message, code: e.code }; });
    },
    setup: function (password) {
      return postJson('/api/auth/setup', { password: password }).then(function () { return { ok: true }; })
        .catch(function (e) { return { ok: false, error: e.message }; });
    },
    login: function (password) {
      return postJson('/api/auth/login', { password: password }).then(function () { return { ok: true }; })
        .catch(function (e) { return { ok: false, error: e.message }; });
    },
    logout: function () {
      return postJson('/api/auth/logout', {}).then(function () { return { ok: true }; })
        .catch(function (e) { return { ok: false, error: e.message }; });
    },
    changePassword: function (current, next) {
      return postJson('/api/auth/change-password', { currentPassword: current, newPassword: next }).then(function () { return { ok: true }; })
        .catch(function (e) { return { ok: false, error: e.message }; });
    }
  };

  var uidCounter = 0;
  function uid(prefix) {
    uidCounter += 1;
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + uidCounter + Math.random().toString(36).slice(2, 7);
  }

  global.LummoraDB = { Store: Store, Media: Media, Auth: Auth, uid: uid };
})(window);
