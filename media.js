'use strict';
var getRedis = require('./_lib/redis').getRedis;
var auth = require('./_lib/auth');
var http = require('./_lib/http');

var MAX_FILE_BYTES = 3 * 1024 * 1024; // ~3MB actual file size (keeps base64 body safely under Vercel's request limit)

function sanitizeName(name) {
  return String(name || 'file').toLowerCase().replace(/[^a-z0-9.\-_]+/g, '-').slice(-80);
}

module.exports = async function handler(req, res) {
  try {
    var redis = getRedis();
    var loggedIn = await auth.isAuthenticated(redis, req);
    if (!loggedIn) return http.sendError(res, 401, 'Please log in again.');

    if (req.method === 'POST') {
      var blobLib;
      try { blobLib = require('@vercel/blob'); } catch (e) { /* fallthrough to env check below */ }
      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        var cfgErr = new Error('File storage not configured: connect "Blob" storage to this project in the Vercel dashboard (Storage tab), then redeploy.');
        cfgErr.code = 'NO_BLOB';
        throw cfgErr;
      }

      var body = auth.readJsonBody(req);
      var filename = sanitizeName(body.filename);
      var contentType = String(body.contentType || '');
      var dataBase64 = body.dataBase64;

      if (!dataBase64 || (contentType.indexOf('image/') !== 0 && contentType.indexOf('video/') !== 0)) {
        return http.sendError(res, 400, 'Please provide an image or video file.');
      }

      var buffer = Buffer.from(dataBase64, 'base64');
      if (buffer.length > MAX_FILE_BYTES) {
        return http.sendError(res, 413, 'File is too large (max ~3MB). For larger videos, paste a YouTube/Vimeo link instead.');
      }

      var pathname = 'uploads/' + Date.now() + '-' + filename;
      var blob = await blobLib.put(pathname, buffer, { access: 'public', addRandomSuffix: true, contentType: contentType });
      return http.sendJson(res, 200, { url: blob.url });
    }

    if (req.method === 'DELETE') {
      var blobLib2;
      try { blobLib2 = require('@vercel/blob'); } catch (e) {}
      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        return http.sendJson(res, 200, { ok: true }); // nothing to delete without storage configured
      }
      var delBody = auth.readJsonBody(req);
      var url = delBody.url;
      if (!url) return http.sendError(res, 400, 'Missing url.');
      try { await blobLib2.del(url); } catch (e) { /* already gone or invalid — treat as success */ }
      return http.sendJson(res, 200, { ok: true });
    }

    return http.sendError(res, 405, 'Method not allowed');
  } catch (err) {
    return http.handleCaughtError(res, err);
  }
};
