/* ==========================================================================
   LUMMORA — admin.js
   Config-driven admin panel: one generic field renderer + drawer system
   powers every "unlimited" content section (services, gallery, socials…).
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------- helpers ---------------- */
  function qs(sel) { return document.querySelector(sel); }
  function escapeHtml(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  var escapeAttr = escapeHtml;
  function getDeep(obj, path) {
    return path.split('.').reduce(function (o, k) { return (o == null) ? undefined : o[k]; }, obj);
  }
  function setDeep(obj, path, val) {
    var parts = path.split('.'), cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = val;
  }
  function logoMarkSVG(size) {
    size = size || 36;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 40 40" class="logo-mark" aria-hidden="true">' +
      '<rect width="40" height="40" rx="10" fill="var(--ink-2)"/>' +
      '<path d="M13 9h5v14h10v5H13V9Z" fill="var(--coral)"/></svg>';
  }
  function hydrateMediaPreviews(container) {
    if (!container) return;
    container.querySelectorAll('img[data-media-id], video[data-media-id]').forEach(function (el) {
      var id = el.getAttribute('data-media-id');
      LummoraDB.Media.url(id).then(function (url) { if (url) el.src = url; });
    });
  }
  function toast(msg, type) {
    var stack = document.getElementById('toastStack');
    if (!stack) return;
    var iconName = type === 'ok' ? 'check' : (type === 'err' ? 'xCircle' : 'alertTriangle');
    var el = document.createElement('div');
    el.className = 'toast ' + (type || 'ok');
    el.innerHTML = Icons.svg(iconName, { size: 17 }) + '<span>' + escapeHtml(msg) + '</span>';
    stack.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.remove(); }, 350); }, 3200);
  }

  var SOCIAL_PLATFORM_OPTIONS = [
    { value: 'facebook', label: 'Facebook' }, { value: 'instagram', label: 'Instagram' },
    { value: 'linkedin', label: 'LinkedIn' }, { value: 'twitterX', label: 'X (Twitter)' },
    { value: 'youtube', label: 'YouTube' }, { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'pinterest', label: 'Pinterest' }, { value: 'telegram', label: 'Telegram' },
    { value: 'tiktok', label: 'TikTok' }, { value: 'globe', label: 'Website' },
    { value: 'linkGeneric', label: 'Other / Custom' }
  ];

  /* ---------------- repeater (unlimited list) config ---------------- */
  var REPEATERS = {
    stats: {
      label: 'Stats', singular: 'Stat', icon: 'trendingUp', titleField: 'label', subField: 'value',
      intro: 'The animated number strip shown right under the hero.',
      fields: [
        { key: 'value', label: 'Value (e.g. 150+ or 98%)', type: 'text', required: true },
        { key: 'label', label: 'Label', type: 'text', required: true },
        { key: 'sub', label: 'Sub-text', type: 'text' }
      ],
      newItem: function () { return { id: LummoraDB.uid('st'), value: '', label: '', sub: '' }; }
    },
    services: {
      label: 'Services', singular: 'Service', icon: 'building', titleField: 'title', subField: 'summary',
      thumbField: 'coverMedia', iconField: 'icon',
      intro: 'Each service gets its own section on the site with a photo/video gallery.',
      fields: [
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'summary', label: 'Short Summary', type: 'textarea' },
        { key: 'features', label: 'Feature List', type: 'list' },
        { key: 'coverMedia', label: 'Cover Photo', type: 'image' },
        { key: 'gallery', label: 'Photo Gallery', type: 'images' },
        { key: 'videos', label: 'Videos', type: 'videos' }
      ],
      newItem: function () { return { id: LummoraDB.uid('sv'), icon: 'building', title: '', summary: '', features: [], coverMedia: null, gallery: [], videos: [] }; }
    },
    capabilities: {
      label: 'Capabilities', singular: 'Capability', icon: 'layers', titleField: 'title', subField: 'description', iconField: 'icon',
      intro: 'The "Excellence" section — engineering capabilities and technical standards.',
      fields: [
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'description', label: 'Description', type: 'textarea' }
      ],
      newItem: function () { return { id: LummoraDB.uid('cp'), icon: 'layers', title: '', description: '' }; }
    },
    team: {
      label: 'Team', singular: 'Team Pillar', icon: 'users', titleField: 'title', subField: 'description', iconField: 'icon',
      intro: 'Describes your team — leave empty (delete all) to hide this section.',
      fields: [
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'points', label: 'Bullet Points (optional)', type: 'list' }
      ],
      newItem: function () { return { id: LummoraDB.uid('tm'), icon: 'users', title: '', description: '', points: [] }; }
    },
    certifications: {
      label: 'Certifications', singular: 'Certification', icon: 'badge', titleField: 'title', subField: 'code', iconField: 'icon',
      intro: 'ISO certificates and other quality/safety recognitions.',
      fields: [
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'code', label: 'Code (e.g. ISO 9001:2015)', type: 'text' },
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'description', label: 'Description', type: 'textarea' }
      ],
      newItem: function () { return { id: LummoraDB.uid('ce'), icon: 'badge', code: '', title: '', description: '' }; }
    },
    testimonials: {
      label: 'Testimonials', singular: 'Testimonial', icon: 'star', titleField: 'name', subField: 'quote',
      intro: 'Client quotes shown in the Testimonials section.',
      fields: [
        { key: 'quote', label: 'Quote', type: 'textarea', required: true },
        { key: 'name', label: 'Client Name / Title', type: 'text', required: true },
        { key: 'role', label: 'Role / Company', type: 'text' }
      ],
      newItem: function () { return { id: LummoraDB.uid('ts'), quote: '', name: '', role: '' }; }
    },
    caseStudies: {
      label: 'Case Studies', singular: 'Case Study', icon: 'clipboardCheck', titleField: 'title', subField: 'challenge', thumbField: 'media',
      intro: 'Featured project spotlights with Challenge / Solution / Result.',
      fields: [
        { key: 'title', label: 'Project Title', type: 'text', required: true },
        { key: 'media', label: 'Photo', type: 'image' },
        { key: 'challenge', label: 'The Challenge', type: 'textarea' },
        { key: 'solution', label: 'Our Solution', type: 'textarea' },
        { key: 'result', label: 'The Result', type: 'textarea' }
      ],
      newItem: function () { return { id: LummoraDB.uid('cs'), title: '', media: null, challenge: '', solution: '', result: '' }; }
    },
    whyChooseUs: {
      label: 'Why Choose Us', singular: 'Point', icon: 'target', titleField: 'title', subField: 'description', iconField: 'icon',
      intro: 'Reasons clients should choose you — shown as a card grid.',
      fields: [
        { key: 'icon', label: 'Icon', type: 'icon' },
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'description', label: 'Description', type: 'textarea' }
      ],
      newItem: function () { return { id: LummoraDB.uid('wc'), icon: 'target', title: '', description: '' }; }
    },
    process: {
      label: 'Process Steps', singular: 'Step', icon: 'list', titleField: 'title', subField: 'description', thumbIsIndex: true,
      intro: 'Your working process, shown as numbered steps in order.',
      fields: [
        { key: 'title', label: 'Step Title', type: 'text', required: true },
        { key: 'description', label: 'Description', type: 'textarea' }
      ],
      newItem: function () { return { id: LummoraDB.uid('pr'), title: '', description: '' }; }
    },
    gallery: {
      label: 'Portfolio Gallery', singular: 'Gallery Item', icon: 'image', titleField: 'title', subField: 'category', thumbField: 'media',
      intro: 'Add a photo, or a video link, or just a note — whichever you have. Category groups items into filter tabs.',
      fields: [
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'category', label: 'Category', type: 'text', hint: 'e.g. Commercial, Industrial, Infrastructure' },
        { key: 'media', label: 'Photo', type: 'image' },
        { key: 'url', label: 'Video Link (YouTube / Vimeo / direct URL)', type: 'text' },
        { key: 'note', label: 'Note (shown if no photo/video yet)', type: 'textarea' }
      ],
      newItem: function () { return { id: LummoraDB.uid('ga'), title: '', category: '', media: null, url: '', note: '', type: 'note' }; },
      beforeSave: function (item) { item.type = item.media ? 'image' : (item.url ? 'video' : 'note'); }
    },
    socials: {
      label: 'Social Media', singular: 'Social Link', icon: 'globe', titleField: 'platform', subField: 'url', iconField: 'platform',
      intro: 'Add as many social / messaging links as you like — shown in the header, footer and contact section.',
      fields: [
        { key: 'platform', label: 'Platform', type: 'select', options: SOCIAL_PLATFORM_OPTIONS, required: true },
        { key: 'url', label: 'Profile / Page URL', type: 'text', required: true },
        { key: 'label', label: 'Custom Label (optional)', type: 'text' }
      ],
      newItem: function () { return { id: LummoraDB.uid('so'), platform: 'facebook', url: '', label: '' }; }
    }
  };

  /* ---------------- single-record settings panels ---------------- */
  var SETTINGS_PANELS = {
    company: {
      label: 'Company & Branding', icon: 'settings',
      root: function (data) { return data.company; },
      intro: 'Your identity — shown in the navigation bar, browser tab and footer.',
      fields: [
        { key: 'logoMedia', label: 'Logo', type: 'image', hint: 'Roughly square or wide, transparent background works best.' },
        { key: 'faviconMedia', label: 'Favicon', type: 'image', hint: 'Small square icon shown in the browser tab.' },
        { key: 'name', label: 'Full Company Name', type: 'text' },
        { key: 'shortName', label: 'Short Name (navbar)', type: 'text' },
        { key: 'tagline', label: 'Tagline', type: 'text' },
        { key: 'metaDescription', label: 'SEO Description', type: 'textarea' },
        { key: 'accent', label: 'Accent Colour', type: 'color' },
        { key: 'ink', label: 'Primary Dark Colour', type: 'color' }
      ]
    },
    about: {
      label: 'About Section', icon: 'info',
      root: function (data) { return data.company.about; },
      intro: 'Shown in the About Us section of the homepage.',
      fields: [
        { key: 'foundationTitle', label: 'Foundation Heading', type: 'text' },
        { key: 'foundationText', label: 'Foundation Text', type: 'textarea' },
        { key: 'visionTitle', label: 'Vision Heading', type: 'text' },
        { key: 'visionText', label: 'Vision Text', type: 'textarea' },
        { key: 'extra1', label: 'Additional Paragraph 1', type: 'textarea' },
        { key: 'extra2', label: 'Additional Paragraph 2', type: 'textarea' }
      ]
    },
    legal: {
      label: 'Legal & Contact', icon: 'badge',
      root: function (data) { return data.company; },
      intro: 'Registration numbers appear in the footer. Contact details appear across the site.',
      fields: [
        { key: 'legal.gstin', label: 'GSTIN', type: 'text' },
        { key: 'legal.cin', label: 'CIN', type: 'text' },
        { key: 'legal.pan', label: 'PAN', type: 'text' },
        { key: 'legal.tan', label: 'TAN', type: 'text' },
        { key: 'legal.startupIndia', label: 'Startup India Certificate No.', type: 'text' },
        { key: 'emails', label: 'Email Addresses', type: 'list' },
        { key: 'phones', label: 'Phone Numbers', type: 'list' },
        { key: 'whatsapp', label: 'WhatsApp Number', type: 'text', hint: 'Include country code, e.g. +91 91574 73449' },
        { key: 'address', label: 'Registered / Office Address', type: 'textarea' },
        { key: 'mapQuery', label: 'Map Location', type: 'text', hint: 'Address or place name — embeds a Google Map on the Contact section.' }
      ]
    },
    hero: {
      label: 'Hero & Animation', icon: 'layers',
      root: function (data) { return data.hero; },
      intro: 'The first section visitors see, including the animated hero graphic style.',
      fields: [
        { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
        { key: 'headline', label: 'Headline', type: 'textarea', hint: 'Put your accent line on its own final line.' },
        { key: 'subheadline', label: 'Subheadline', type: 'textarea' },
        { key: 'ctaPrimaryText', label: 'Primary Button Text', type: 'text' },
        { key: 'ctaPrimaryLink', label: 'Primary Button Link', type: 'text' },
        { key: 'ctaSecondaryText', label: 'Secondary Button Text', type: 'text' },
        { key: 'ctaSecondaryLink', label: 'Secondary Button Link', type: 'text' },
        {
          key: 'animationStyle', label: 'Animation Style', type: 'select', options: [
            { value: 'blueprint', label: 'Blueprint Draw-In (signature)' },
            { value: 'particles', label: 'Floating Particles' },
            { value: 'gradient', label: 'Gradient Pulse' },
            { value: 'none', label: 'None (static)' }
          ]
        }
      ]
    }
  };

  var NAV_GROUPS = [
    { label: 'Overview', items: [{ key: 'dashboard', label: 'Dashboard', icon: 'grid' }] },
    { label: 'Site Settings', items: [
      { key: 'company', label: 'Company & Branding', icon: 'settings' },
      { key: 'about', label: 'About Section', icon: 'info' },
      { key: 'legal', label: 'Legal & Contact', icon: 'badge' },
      { key: 'hero', label: 'Hero & Animation', icon: 'layers' }
    ] },
    { label: 'Content', items: [
      { key: 'stats', label: 'Stats', icon: 'trendingUp', repeater: true },
      { key: 'services', label: 'Services', icon: 'building', repeater: true },
      { key: 'capabilities', label: 'Capabilities', icon: 'compass', repeater: true },
      { key: 'team', label: 'Team', icon: 'users', repeater: true },
      { key: 'certifications', label: 'Certifications', icon: 'badge', repeater: true },
      { key: 'testimonials', label: 'Testimonials', icon: 'star', repeater: true },
      { key: 'caseStudies', label: 'Case Studies', icon: 'clipboardCheck', repeater: true },
      { key: 'whyChooseUs', label: 'Why Choose Us', icon: 'target', repeater: true },
      { key: 'process', label: 'Process Steps', icon: 'list', repeater: true },
      { key: 'gallery', label: 'Portfolio Gallery', icon: 'image', repeater: true },
      { key: 'socials', label: 'Social Media', icon: 'globe', repeater: true }
    ] },
    { label: 'System', items: [{ key: 'settings', label: 'Settings & Backup', icon: 'lock' }] }
  ];
  var ALL_NAV_ITEMS = NAV_GROUPS.reduce(function (acc, g) { return acc.concat(g.items); }, []);

  /* ---------------- generic field rendering ---------------- */
  var FORM_STATE = { mode: null, repKey: null, itemId: null, isNew: false, target: null, fields: null, fieldsByKey: null, container: null };

  function renderFieldHtml(field, value) {
    var key = field.key, hint = field.hint ? '<div class="hint">' + escapeHtml(field.hint) + '</div>' : '';
    var open = '<div class="field' + (field.full ? ' full' : '') + '" data-field-container="' + escapeAttr(key) + '"><label>' + escapeHtml(field.label) + '</label>';
    var close = hint + '</div>';
    switch (field.type) {
      case 'text':
        return open + '<input type="text" data-field="' + escapeAttr(key) + '" value="' + escapeAttr(value || '') + '">' + close;
      case 'textarea':
        return open + '<textarea data-field="' + escapeAttr(key) + '">' + escapeHtml(value || '') + '</textarea>' + close;
      case 'select':
        var opts = (field.options || []).map(function (o) {
          return '<option value="' + escapeAttr(o.value) + '"' + (o.value === value ? ' selected' : '') + '>' + escapeHtml(o.label) + '</option>';
        }).join('');
        return open + '<select data-field="' + escapeAttr(key) + '">' + opts + '</select>' + close;
      case 'color':
        var v = value || '#E37D56';
        return open + '<div class="color-row"><input type="color" id="' + key + '-color" data-field="' + escapeAttr(key) + '" value="' + v + '">' +
          '<input type="text" id="' + key + '-text" data-field="' + escapeAttr(key) + '" value="' + escapeAttr(v) + '" placeholder="#RRGGBB"></div>' + close;
      case 'icon':
        return open + renderIconPicker(key, value) + close;
      case 'list':
        return open + renderListEditor(key, value || []) + close;
      case 'image':
        return open + renderImageField(key, value) + close;
      case 'images':
        return open + renderImagesField(key, value || []) + close;
      case 'videos':
        return open + renderVideosField(key, value || []) + close;
      default:
        return open + close;
    }
  }

  function renderIconPicker(key, selected) {
    var opts = Icons.bizNames.map(function (n) {
      return '<button type="button" class="icon-opt' + (n === selected ? ' sel' : '') + '" data-icon-field="' + key + '" data-icon-value="' + n + '" title="' + n + '">' + Icons.svg(n, { size: 19 }) + '</button>';
    }).join('');
    return '<input type="hidden" data-field="' + key + '" value="' + escapeAttr(selected || '') + '"><div class="icon-picker">' + opts + '</div>';
  }

  function renderListEditor(key, arr) {
    var rows = arr.map(function (val, i) {
      return '<div class="li-row"><input type="text" data-list-key="' + key + '" data-list-index="' + i + '" value="' + escapeAttr(val) + '">' +
        '<button type="button" class="icon-btn danger" data-list-remove="' + key + '" data-list-index="' + i + '">' + Icons.svg('trash', { size: 16 }) + '</button></div>';
    }).join('');
    return '<div class="list-editor">' + rows + '<button type="button" class="btn btn-ghost-light btn-sm" data-list-add="' + key + '" style="align-self:flex-start">' + Icons.svg('plus', { size: 15 }) + ' Add</button></div>';
  }

  function renderImageField(key, mediaId) {
    if (mediaId) {
      return '<div class="upload-preview"><img data-media-id="' + mediaId + '"><button type="button" class="rm" data-image-remove="' + key + '">' + Icons.svg('close', { size: 13 }) + '</button></div>';
    }
    return '<div class="upload-box"><input type="file" accept="image/*" data-image-field="' + key + '">' + Icons.svg('upload', { size: 26 }) + '<p>Click to upload an image</p></div>';
  }

  function renderImagesField(key, ids) {
    var chips = ids.map(function (id, i) {
      return '<div class="media-chip"><img data-media-id="' + id + '"><button type="button" class="rm" data-images-remove="' + key + '" data-index="' + i + '">' + Icons.svg('close', { size: 11 }) + '</button></div>';
    }).join('');
    var add = '<label class="add-chip-btn">' + Icons.svg('plus', { size: 18 }) + '<span>Add</span><input type="file" accept="image/*" multiple data-images-field="' + key + '"></label>';
    return '<div class="chip-grid">' + chips + add + '</div>';
  }

  function renderVideosField(key, videos) {
    var rows = videos.map(function (v, i) {
      var isUpload = v.type === 'upload';
      var body;
      if (isUpload) {
        body = v.mediaId
          ? '<div class="upload-preview"><video controls data-media-id="' + v.mediaId + '"></video><button type="button" class="rm" data-video-clear="' + key + '" data-video-index="' + i + '">' + Icons.svg('close', { size: 13 }) + '</button></div>'
          : '<div class="upload-box"><input type="file" accept="video/*" data-video-file="' + key + '" data-video-index="' + i + '">' + Icons.svg('upload', { size: 24 }) + '<p>Click to upload a video file</p></div>';
      } else {
        body = '<input type="text" placeholder="https://youtube.com/watch?v=…" data-video-url="' + key + '" data-video-index="' + i + '" value="' + escapeAttr(v.value || '') + '">';
      }
      return '<div class="video-row">' +
        '<div class="vtabs">' +
        '<button type="button" class="vtab' + (isUpload ? ' active' : '') + '" data-video-tab="upload" data-video-key="' + key + '" data-video-index="' + i + '">Upload File</button>' +
        '<button type="button" class="vtab' + (!isUpload ? ' active' : '') + '" data-video-tab="url" data-video-key="' + key + '" data-video-index="' + i + '">Video Link</button>' +
        '</div>' + body +
        '<div class="video-row-foot"><button type="button" class="icon-btn danger" data-video-remove="' + key + '" data-video-index="' + i + '">' + Icons.svg('trash', { size: 16 }) + '</button></div>' +
        '</div>';
    }).join('');
    return '<div>' + rows + '<button type="button" class="btn btn-ghost-light btn-sm" data-video-add="' + key + '">' + Icons.svg('plus', { size: 15 }) + ' Add Video</button></div>';
  }

  function refreshField(key) {
    if (!FORM_STATE.container) return;
    var container = FORM_STATE.container.querySelector('[data-field-container="' + key + '"]');
    var field = FORM_STATE.fieldsByKey[key];
    if (!container || !field) return;
    var temp = document.createElement('div');
    temp.innerHTML = renderFieldHtml(field, getDeep(FORM_STATE.target, key));
    var newEl = temp.firstElementChild;
    container.replaceWith(newEl);
    hydrateMediaPreviews(newEl);
  }

  /* ---------------- global delegated events ---------------- */
  function handleGlobalInput(e) {
    if (!FORM_STATE.target) return;
    var t = e.target;
    if (t.dataset.listKey) {
      var arr = getDeep(FORM_STATE.target, t.dataset.listKey) || [];
      arr[parseInt(t.dataset.listIndex, 10)] = t.value;
      setDeep(FORM_STATE.target, t.dataset.listKey, arr);
      return;
    }
    if (t.dataset.videoUrl) {
      var arr2 = getDeep(FORM_STATE.target, t.dataset.videoUrl) || [];
      var idx2 = parseInt(t.dataset.videoIndex, 10);
      if (arr2[idx2]) arr2[idx2].value = t.value;
      setDeep(FORM_STATE.target, t.dataset.videoUrl, arr2);
      return;
    }
    if (t.dataset.field) {
      setDeep(FORM_STATE.target, t.dataset.field, t.value);
      if (t.type === 'color') {
        var txt = document.getElementById(t.dataset.field + '-text'); if (txt) txt.value = t.value;
      } else if (t.id === t.dataset.field + '-text' && /^#[0-9a-fA-F]{6}$/.test(t.value)) {
        var col = document.getElementById(t.dataset.field + '-color'); if (col) col.value = t.value;
      }
    }
  }

  function handleGlobalChange(e) {
    var t = e.target;
    if (t.id === 'importInput' && t.files && t.files[0]) {
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          LummoraDB.Store.importJSON(ev.target.result).then(function () {
            toast('Backup restored successfully.', 'ok'); renderShell();
          }).catch(function (err) { toast(err.message || 'Could not save the restored backup.', 'err'); });
        } catch (err) { toast('That file could not be read as a valid backup.', 'err'); }
      };
      reader.readAsText(t.files[0]);
      return;
    }
    if (!FORM_STATE.target) return;
    if (t.matches('[data-image-field]') && t.files && t.files[0]) {
      var key = t.getAttribute('data-image-field');
      LummoraDB.Media.fromFile(t.files[0]).then(function (id) { setDeep(FORM_STATE.target, key, id); refreshField(key); });
      return;
    }
    if (t.matches('[data-images-field]') && t.files && t.files.length) {
      var key2 = t.getAttribute('data-images-field');
      var files = Array.prototype.slice.call(t.files);
      Promise.all(files.map(function (f) { return LummoraDB.Media.fromFile(f); })).then(function (ids) {
        var arr = getDeep(FORM_STATE.target, key2) || [];
        setDeep(FORM_STATE.target, key2, arr.concat(ids));
        refreshField(key2);
      });
      return;
    }
    if (t.matches('[data-video-file]') && t.files && t.files[0]) {
      var key3 = t.getAttribute('data-video-file'), idx3 = parseInt(t.getAttribute('data-video-index'), 10);
      LummoraDB.Media.fromFile(t.files[0]).then(function (id) {
        var arr = getDeep(FORM_STATE.target, key3) || [];
        if (arr[idx3]) arr[idx3].mediaId = id;
        setDeep(FORM_STATE.target, key3, arr);
        refreshField(key3);
      });
      return;
    }
  }

  function handleGlobalClick(e) {
    var el;
    if ((el = e.target.closest('[data-toggle-pw]'))) {
      var input = document.getElementById(el.getAttribute('data-toggle-pw'));
      if (input) input.type = input.type === 'password' ? 'text' : 'password';
      return;
    }
    if (e.target.closest('#adminBurger')) { document.getElementById('adminSidebar').classList.add('is-open'); document.getElementById('sidebarScrim').classList.add('show'); return; }
    if (e.target.closest('#sidebarScrim')) { closeSidebarMobile(); return; }
    if (e.target.closest('#logoutBtn')) { e.preventDefault(); LummoraDB.Auth.logout().then(initAuthFlow); return; }
    if ((el = e.target.closest('[data-goto-panel]'))) { navigateTo(el.getAttribute('data-goto-panel')); return; }

    if (!FORM_STATE.target) {
      handleNonFormClicks(e);
      return;
    }
    if ((el = e.target.closest('[data-icon-field]'))) {
      setDeep(FORM_STATE.target, el.getAttribute('data-icon-field'), el.getAttribute('data-icon-value'));
      el.closest('.icon-picker').querySelectorAll('.icon-opt').forEach(function (b) { b.classList.remove('sel'); });
      el.classList.add('sel');
      return;
    }
    if ((el = e.target.closest('[data-list-add]'))) {
      var k = el.getAttribute('data-list-add'); var arr = getDeep(FORM_STATE.target, k) || [];
      arr.push(''); setDeep(FORM_STATE.target, k, arr); refreshField(k); return;
    }
    if ((el = e.target.closest('[data-list-remove]'))) {
      var k2 = el.getAttribute('data-list-remove'), i2 = parseInt(el.getAttribute('data-list-index'), 10);
      var arr2 = getDeep(FORM_STATE.target, k2) || []; arr2.splice(i2, 1);
      setDeep(FORM_STATE.target, k2, arr2); refreshField(k2); return;
    }
    if ((el = e.target.closest('[data-image-remove]'))) {
      var k3 = el.getAttribute('data-image-remove'); setDeep(FORM_STATE.target, k3, null); refreshField(k3); return;
    }
    if ((el = e.target.closest('[data-images-remove]'))) {
      var k4 = el.getAttribute('data-images-remove'), i4 = parseInt(el.getAttribute('data-index'), 10);
      var arr4 = getDeep(FORM_STATE.target, k4) || []; arr4.splice(i4, 1);
      setDeep(FORM_STATE.target, k4, arr4); refreshField(k4); return;
    }
    if ((el = e.target.closest('[data-video-add]'))) {
      var k5 = el.getAttribute('data-video-add'); var arr5 = getDeep(FORM_STATE.target, k5) || [];
      arr5.push({ type: 'url', value: '', mediaId: null }); setDeep(FORM_STATE.target, k5, arr5); refreshField(k5); return;
    }
    if ((el = e.target.closest('[data-video-remove]'))) {
      var k6 = el.getAttribute('data-video-remove'), i6 = parseInt(el.getAttribute('data-video-index'), 10);
      var arr6 = getDeep(FORM_STATE.target, k6) || []; arr6.splice(i6, 1);
      setDeep(FORM_STATE.target, k6, arr6); refreshField(k6); return;
    }
    if ((el = e.target.closest('[data-video-clear]'))) {
      var k7 = el.getAttribute('data-video-clear'), i7 = parseInt(el.getAttribute('data-video-index'), 10);
      var arr7 = getDeep(FORM_STATE.target, k7) || []; if (arr7[i7]) arr7[i7].mediaId = null;
      setDeep(FORM_STATE.target, k7, arr7); refreshField(k7); return;
    }
    if ((el = e.target.closest('[data-video-tab]'))) {
      var k8 = el.getAttribute('data-video-key'), i8 = parseInt(el.getAttribute('data-video-index'), 10);
      var arr8 = getDeep(FORM_STATE.target, k8) || []; if (arr8[i8]) arr8[i8].type = el.getAttribute('data-video-tab');
      setDeep(FORM_STATE.target, k8, arr8); refreshField(k8); return;
    }
    if (e.target.closest('#drawerCloseBtn') || e.target.closest('#drawerCancelBtn') || e.target.id === 'drawerOverlay') { closeDrawerUI(); return; }
    if (e.target.closest('#drawerSaveBtn')) { saveDrawer(); return; }
    if ((el = e.target.closest('[data-save-settings]'))) {
      var settingsBtn = el;
      settingsBtn.disabled = true;
      LummoraDB.Store.save().then(function () { toast('Saved successfully.', 'ok'); })
        .catch(function (err) { toast(err.message || 'Could not save — please try again.', 'err'); })
        .then(function () { settingsBtn.disabled = false; });
      return;
    }

    handleNonFormClicks(e);
  }

  function handleNonFormClicks(e) {
    var el;
    if ((el = e.target.closest('[data-add-new]'))) { openDrawer(el.getAttribute('data-add-new'), null); return; }
    if ((el = e.target.closest('[data-edit-item]'))) { openDrawer(el.getAttribute('data-edit-item'), el.getAttribute('data-id')); return; }
    if ((el = e.target.closest('[data-delete-item]'))) {
      var repKey = el.getAttribute('data-delete-item'), id = el.getAttribute('data-id');
      if (confirm('Delete this ' + REPEATERS[repKey].singular.toLowerCase() + '? This cannot be undone.')) deleteRepeaterItem(repKey, id);
      return;
    }
    if ((el = e.target.closest('[data-move]')) && !el.disabled) {
      moveRepeaterItem(el.getAttribute('data-move'), el.getAttribute('data-id'), parseInt(el.getAttribute('data-dir'), 10)); return;
    }
    if (e.target.closest('#changePwBtn')) { doChangePassword(); return; }
    if (e.target.closest('#exportBtn')) { doExportBackup(); return; }
    if (e.target.closest('#resetBtn')) {
      if (confirm('This will replace ALL site content with the original defaults for every visitor. Uploaded photos/videos will remain stored but unused. Continue?')) {
        LummoraDB.Store.resetToSeed().then(function () { toast('Site content reset to defaults.', 'ok'); renderShell(); })
          .catch(function (err) { toast(err.message || 'Could not reset — please try again.', 'err'); });
      }
      return;
    }
  }

  document.addEventListener('input', handleGlobalInput);
  document.addEventListener('change', handleGlobalChange);
  document.addEventListener('click', handleGlobalClick);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var drawer = document.getElementById('drawer');
      if (drawer && drawer.classList.contains('is-open')) closeDrawerUI();
    }
  });

  /* ---------------- drawer (add/edit) ---------------- */
  function openDrawer(repKey, itemId) {
    var cfg = REPEATERS[repKey];
    var data = LummoraDB.Store.load();
    var arr = data[repKey] || (data[repKey] = []);
    var isNew = !itemId;
    var src = isNew ? cfg.newItem() : arr.find(function (x) { return x.id === itemId; });
    if (!src) return;
    var working = JSON.parse(JSON.stringify(src));

    FORM_STATE.mode = 'drawer'; FORM_STATE.repKey = repKey; FORM_STATE.itemId = working.id; FORM_STATE.isNew = isNew;
    FORM_STATE.target = working; FORM_STATE.fields = cfg.fields;
    FORM_STATE.fieldsByKey = {}; cfg.fields.forEach(function (f) { FORM_STATE.fieldsByKey[f.key] = f; });
    FORM_STATE.container = document.getElementById('drawerBody');

    document.getElementById('drawerTitle').textContent = (isNew ? 'Add ' : 'Edit ') + cfg.singular;
    FORM_STATE.container.innerHTML = cfg.fields.map(function (f) { return renderFieldHtml(f, working[f.key]); }).join('');
    hydrateMediaPreviews(FORM_STATE.container);
    document.getElementById('drawerOverlay').classList.add('is-open');
    document.getElementById('drawer').classList.add('is-open');
  }
  function closeDrawerUI() {
    document.getElementById('drawerOverlay').classList.remove('is-open');
    document.getElementById('drawer').classList.remove('is-open');
    FORM_STATE.container = null;
  }
  function saveDrawer() {
    var cfg = REPEATERS[FORM_STATE.repKey];
    for (var i = 0; i < cfg.fields.length; i++) {
      var f = cfg.fields[i];
      if (f.required && !String(FORM_STATE.target[f.key] || '').trim()) { toast('Please fill in "' + f.label + '".', 'err'); return; }
    }
    if (cfg.beforeSave) cfg.beforeSave(FORM_STATE.target);
    var data = LummoraDB.Store.load();
    var arr = data[FORM_STATE.repKey] || (data[FORM_STATE.repKey] = []);
    if (FORM_STATE.isNew) { arr.push(FORM_STATE.target); }
    else { var idx = arr.findIndex(function (x) { return x.id === FORM_STATE.itemId; }); if (idx >= 0) arr[idx] = FORM_STATE.target; else arr.push(FORM_STATE.target); }
    var repKey = FORM_STATE.repKey;
    var saveBtn = document.getElementById('drawerSaveBtn');
    if (saveBtn) saveBtn.disabled = true;
    LummoraDB.Store.save().then(function () {
      closeDrawerUI();
      renderRepeaterPanel(repKey);
      updateSidebarCounts();
      toast('Saved successfully.', 'ok');
    }).catch(function (err) {
      toast(err.message || 'Could not save — please try again.', 'err');
    }).then(function () { if (saveBtn) saveBtn.disabled = false; });
  }

  /* ---------------- repeater panel + item rows ---------------- */
  function renderItemRow(repKey, item, index, total) {
    var cfg = REPEATERS[repKey];
    var title = item[cfg.titleField] || '(untitled)';
    var sub = cfg.subField ? (item[cfg.subField] || '') : '';
    var thumbInner;
    if (cfg.thumbIsIndex) thumbInner = '<span style="font-family:var(--f-mono);font-weight:700;font-size:15px">' + String(index + 1).padStart(2, '0') + '</span>';
    else if (cfg.thumbField && item[cfg.thumbField]) thumbInner = '<img data-media-id="' + item[cfg.thumbField] + '">';
    else if (cfg.iconField && item[cfg.iconField] && Icons.names.indexOf(item[cfg.iconField]) !== -1) thumbInner = Icons.svg(item[cfg.iconField], { size: 22 });
    else thumbInner = Icons.svg(cfg.icon, { size: 22 });
    return '<div class="item-row">' +
      '<div class="thumb">' + thumbInner + '</div>' +
      '<div class="info"><div class="t">' + escapeHtml(title) + '</div>' + (sub ? '<div class="s">' + escapeHtml(sub) + '</div>' : '') + '</div>' +
      (total > 1 ? '<div class="order-btns"><button type="button" data-move="' + repKey + '" data-id="' + item.id + '" data-dir="-1" ' + (index === 0 ? 'disabled' : '') + '>' + Icons.svg('chevronUp', { size: 13 }) + '</button><button type="button" data-move="' + repKey + '" data-id="' + item.id + '" data-dir="1" ' + (index === total - 1 ? 'disabled' : '') + '>' + Icons.svg('chevronDown', { size: 13 }) + '</button></div>' : '') +
      '<div class="actions"><button type="button" class="icon-btn" data-edit-item="' + repKey + '" data-id="' + item.id + '">' + Icons.svg('edit', { size: 17 }) + '</button>' +
      '<button type="button" class="icon-btn danger" data-delete-item="' + repKey + '" data-id="' + item.id + '">' + Icons.svg('trash', { size: 17 }) + '</button></div>' +
      '</div>';
  }
  function renderRepeaterPanel(repKey) {
    var cfg = REPEATERS[repKey];
    var data = LummoraDB.Store.load();
    var arr = data[repKey] || [];
    var el = document.getElementById('panel-' + repKey);
    if (!el) return;
    var html = cfg.intro ? '<div class="panel-intro">' + escapeHtml(cfg.intro) + '</div>' : '';
    html += '<div class="panel-head"><span class="cnt-badge">' + arr.length + ' ' + cfg.label.toLowerCase() + '</span>' +
      '<button class="btn btn-primary btn-sm" data-add-new="' + repKey + '">' + Icons.svg('plus', { size: 15 }) + ' Add ' + cfg.singular + '</button></div>';
    if (!arr.length) {
      html += '<div class="empty-state">' + Icons.svg(cfg.icon, { size: 40 }) + '<p>No ' + cfg.label.toLowerCase() + ' yet — add as many as you like.</p>' +
        '<button class="btn btn-primary" data-add-new="' + repKey + '">' + Icons.svg('plus', { size: 15 }) + ' Add ' + cfg.singular + '</button></div>';
    } else {
      html += '<div class="item-list">' + arr.map(function (item, i) { return renderItemRow(repKey, item, i, arr.length); }).join('') + '</div>';
    }
    el.innerHTML = html;
    hydrateMediaPreviews(el);
  }
  function deleteRepeaterItem(repKey, id) {
    var data = LummoraDB.Store.load();
    var arr = data[repKey] || [];
    var item = arr.find(function (x) { return x.id === id; });
    if (item) {
      REPEATERS[repKey].fields.forEach(function (f) {
        if (f.type === 'image' && item[f.key]) LummoraDB.Media.delete(item[f.key]);
        if (f.type === 'images' && Array.isArray(item[f.key])) item[f.key].forEach(function (mid) { LummoraDB.Media.delete(mid); });
        if (f.type === 'videos' && Array.isArray(item[f.key])) item[f.key].forEach(function (v) { if (v.mediaId) LummoraDB.Media.delete(v.mediaId); });
      });
    }
    data[repKey] = arr.filter(function (x) { return x.id !== id; });
    LummoraDB.Store.save().then(function () {
      renderRepeaterPanel(repKey);
      updateSidebarCounts();
      toast('Deleted.', 'ok');
    }).catch(function (err) { toast(err.message || 'Could not delete — please try again.', 'err'); });
  }
  function moveRepeaterItem(repKey, id, dir) {
    var data = LummoraDB.Store.load();
    var arr = data[repKey] || [];
    var idx = arr.findIndex(function (x) { return x.id === id; });
    var newIdx = idx + dir;
    if (idx < 0 || newIdx < 0 || newIdx >= arr.length) return;
    var tmp = arr[idx]; arr[idx] = arr[newIdx]; arr[newIdx] = tmp;
    renderRepeaterPanel(repKey);
    LummoraDB.Store.save().catch(function (err) { toast(err.message || 'Could not save the new order — please try again.', 'err'); });
  }

  /* ---------------- settings (single-record) panels ---------------- */
  function renderSettingsPanel(key) {
    var cfg = SETTINGS_PANELS[key];
    var data = LummoraDB.Store.load();
    var root = cfg.root(data);
    FORM_STATE.mode = 'settings'; FORM_STATE.repKey = null; FORM_STATE.target = root; FORM_STATE.fields = cfg.fields;
    FORM_STATE.fieldsByKey = {}; cfg.fields.forEach(function (f) { FORM_STATE.fieldsByKey[f.key] = f; });

    var el = document.getElementById('panel-' + key);
    if (!el) return;
    var bodyId = 'settingsBody-' + key;
    el.innerHTML = (cfg.intro ? '<div class="panel-intro">' + escapeHtml(cfg.intro) + '</div>' : '') +
      '<div class="card"><div id="' + bodyId + '">' + cfg.fields.map(function (f) { return renderFieldHtml(f, getDeep(root, f.key)); }).join('') + '</div>' +
      '<div class="card-actions-bar"><button class="btn btn-primary" data-save-settings="' + key + '">' + Icons.svg('save', { size: 16 }) + ' Save Changes</button></div></div>';
    FORM_STATE.container = document.getElementById(bodyId);
    hydrateMediaPreviews(FORM_STATE.container);
  }

  function renderSystemSettings() {
    var el = document.getElementById('panel-settings');
    if (!el) return;
    FORM_STATE.target = null; FORM_STATE.container = null;
    el.innerHTML =
      '<div class="card"><h2>Change Admin Password</h2><p class="card-sub">Update the password used to access this admin panel.</p>' +
      '<div class="login-error" id="pwChangeError"></div>' +
      '<div class="field"><label>Current Password</label><input type="password" id="curPw"></div>' +
      '<div class="field"><label>New Password</label><input type="password" id="newPw" minlength="4"></div>' +
      '<div class="field"><label>Confirm New Password</label><input type="password" id="newPw2" minlength="4"></div>' +
      '<div class="card-actions-bar"><button class="btn btn-primary" id="changePwBtn">' + Icons.svg('lock', { size: 16 }) + ' Update Password</button></div></div>' +
      '<div class="card"><h2>Backup &amp; Restore</h2><p class="card-sub">Download a full backup of your site content, including photo/video links, any time.</p>' +
      '<div class="backup-row"><button class="btn btn-ghost-light" id="exportBtn">' + Icons.svg('download', { size: 16 }) + ' Export Backup (JSON)</button>' +
      '<label class="btn btn-ghost-light file-import-btn">' + Icons.svg('upload', { size: 16 }) + ' Import Backup<input type="file" accept="application/json" id="importInput"></label></div></div>' +
      '<div class="card danger-zone"><h2>Reset Site Content</h2><p class="card-sub">Restore all content to the original defaults for every visitor. This cannot be undone.</p>' +
      '<button class="btn btn-ghost-light" id="resetBtn" style="border-color:var(--danger);color:var(--danger)">' + Icons.svg('refresh', { size: 16 }) + ' Reset to Defaults</button></div>';
  }
  function doChangePassword() {
    var cur = document.getElementById('curPw').value, n1 = document.getElementById('newPw').value, n2 = document.getElementById('newPw2').value;
    var err = document.getElementById('pwChangeError'); err.classList.remove('show');
    if (n1.length < 4) { err.textContent = 'New password must be at least 4 characters.'; err.classList.add('show'); return; }
    if (n1 !== n2) { err.textContent = 'New passwords do not match.'; err.classList.add('show'); return; }
    LummoraDB.Auth.changePassword(cur, n1).then(function (res) {
      if (!res.ok) { err.textContent = res.error || 'Current password is incorrect.'; err.classList.add('show'); return; }
      toast('Password updated.', 'ok'); renderSystemSettings();
    });
  }
  function doExportBackup() {
    var json = LummoraDB.Store.exportJSON();
    var blob = new Blob([json], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'lummora-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    toast('Backup downloaded.', 'ok');
  }

  /* ---------------- dashboard ---------------- */
  function renderDashboard() {
    var data = LummoraDB.Store.load();
    var cards = [
      ['services', 'Services', 'building'], ['testimonials', 'Testimonials', 'star'],
      ['gallery', 'Portfolio Items', 'image'], ['certifications', 'Certifications', 'badge'],
      ['caseStudies', 'Case Studies', 'clipboardCheck'], ['socials', 'Social Links', 'globe'],
      ['team', 'Team Pillars', 'users'], ['whyChooseUs', 'Why Choose Us', 'target']
    ];
    var html = '<div class="panel-intro">Welcome back. Here\u2019s a snapshot of your site — click any card, or a section in the sidebar, to edit it.</div>';
    html += '<div class="settings-grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">';
    cards.forEach(function (c) {
      var n = (data[c[0]] || []).length;
      html += '<div class="card" style="margin-bottom:0;cursor:pointer" data-goto-panel="' + c[0] + '"><div class="cap-icon" style="background:var(--coral-soft);color:var(--coral-deep);margin-bottom:14px">' + Icons.svg(c[2], { size: 22 }) + '</div><div style="font-size:28px;font-family:var(--f-display);font-weight:700">' + n + '</div><div style="font-size:13px;color:var(--text-light-dim);margin-top:4px">' + c[1] + '</div></div>';
    });
    html += '</div>';
    html += '<div class="card" style="margin-top:22px"><h2>Your Live Site</h2><p class="card-sub">Changes save instantly to this browser and appear the moment you refresh the live site.</p><a class="btn btn-primary" href="index.html" target="_blank">' + Icons.svg('externalLink', { size: 16 }) + ' View Live Site</a></div>';
    document.getElementById('panel-dashboard').innerHTML = html;
  }

  function updateSidebarCounts() {
    var data = LummoraDB.Store.load();
    document.querySelectorAll('[data-panel-link]').forEach(function (a) {
      var key = a.getAttribute('data-panel-link'), cntEl = a.querySelector('.cnt');
      if (cntEl && data[key]) cntEl.textContent = data[key].length;
    });
  }

  /* ---------------- navigation & shell ---------------- */
  function closeSidebarMobile() {
    var sb = document.getElementById('adminSidebar'), scrim = document.getElementById('sidebarScrim');
    if (sb) sb.classList.remove('is-open');
    if (scrim) scrim.classList.remove('show');
  }
  function navigateTo(key) {
    if (!ALL_NAV_ITEMS.find(function (it) { return it.key === key; })) key = 'dashboard';
    document.querySelectorAll('[data-panel-link]').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-panel-link') === key); });
    document.querySelectorAll('.panel').forEach(function (p) { p.classList.toggle('active', p.id === 'panel-' + key); });
    var found = ALL_NAV_ITEMS.find(function (it) { return it.key === key; });
    var titleEl = document.getElementById('adminTopbarTitle');
    if (titleEl) titleEl.textContent = found ? found.label : 'Dashboard';
    if (location.hash.slice(1) !== key) history.replaceState(null, '', '#' + key);
    closeSidebarMobile();
    FORM_STATE.target = null; FORM_STATE.container = null;

    if (key === 'dashboard') renderDashboard();
    else if (REPEATERS[key]) renderRepeaterPanel(key);
    else if (SETTINGS_PANELS[key]) renderSettingsPanel(key);
    else if (key === 'settings') renderSystemSettings();
  }

  function setupNetStatus() {
    function update() {
      var el = document.getElementById('netStatus');
      if (!el) return;
      var online = navigator.onLine;
      el.classList.toggle('off', !online);
      el.querySelector('span:last-child').textContent = online ? 'Connected' : 'Offline — changes won\u2019t save';
    }
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
  }

  function renderShell() {
    var data = LummoraDB.Store.load();
    var root = document.getElementById('appRoot');
    var navHtml = NAV_GROUPS.map(function (group) {
      return '<div class="admin-nav-group"><div class="admin-nav-label">' + escapeHtml(group.label) + '</div><div class="admin-nav">' +
        group.items.map(function (it) {
          var cnt = it.repeater ? (data[it.key] || []).length : null;
          return '<a href="#' + it.key + '" data-panel-link="' + it.key + '">' + Icons.svg(it.icon, { size: 18 }) + '<span>' + escapeHtml(it.label) + '</span>' + (cnt !== null ? '<span class="cnt">' + cnt + '</span>' : '') + '</a>';
        }).join('') + '</div></div>';
    }).join('');
    var panelsHtml = ALL_NAV_ITEMS.map(function (it) { return '<div class="panel" id="panel-' + it.key + '"></div>'; }).join('');

    root.innerHTML =
      '<div class="admin-shell">' +
      '<div class="sidebar-scrim" id="sidebarScrim"></div>' +
      '<aside class="admin-sidebar" id="adminSidebar">' +
      '<div class="brand">' + logoMarkSVG(30) + '<span>' + escapeHtml(data.company.shortName || 'LUMMORA') + '</span></div>' +
      navHtml +
      '<div class="sidebar-foot"><a href="index.html" target="_blank">' + Icons.svg('externalLink', { size: 17 }) + '<span>View Live Site</span></a>' +
      '<a href="#" id="logoutBtn">' + Icons.svg('logout', { size: 17 }) + '<span>Log Out</span></a></div>' +
      '</aside>' +
      '<main class="admin-main">' +
      '<div class="admin-topbar"><div style="display:flex;align-items:center;gap:12px"><button class="admin-mobile-burger" id="adminBurger">' + Icons.svg('menu', { size: 19 }) + '</button><h1 id="adminTopbarTitle">Dashboard</h1></div>' +
      '<div class="right"><span class="net-status" id="netStatus"><span class="dot"></span><span>Connected</span></span></div></div>' +
      '<div class="admin-content" id="adminContent">' + panelsHtml + '</div>' +
      '</main></div>' +
      '<div class="drawer-overlay" id="drawerOverlay"></div>' +
      '<div class="drawer" id="drawer"><div class="drawer-head"><h3 id="drawerTitle">Add Item</h3><button class="drawer-close" id="drawerCloseBtn">' + Icons.svg('close', { size: 18 }) + '</button></div>' +
      '<div class="drawer-body" id="drawerBody"></div>' +
      '<div class="drawer-foot"><button class="btn btn-ghost-light" id="drawerCancelBtn">Cancel</button><button class="btn btn-primary" id="drawerSaveBtn">' + Icons.svg('save', { size: 16 }) + ' Save</button></div></div>' +
      '<div class="toast-stack" id="toastStack"></div>';

    setupNetStatus();
    navigateTo(location.hash ? location.hash.slice(1) : 'dashboard');
    window.addEventListener('hashchange', function () { navigateTo(location.hash.slice(1)); });
  }

  /* ---------------- auth flow ---------------- */
  function renderConnectionError(err) {
    document.getElementById('appRoot').innerHTML =
      '<div class="login-screen"><div class="login-card"><div class="logo-row">' + logoMarkSVG(40) + '<b>LUMMORA Admin</b></div>' +
      '<h1>Can\u2019t reach the backend</h1><p class="sub">' + escapeHtml((err && err.message) || 'Something went wrong.') + '</p>' +
      '<button class="btn btn-primary btn-block" id="retryConnBtn" type="button">' + Icons.svg('refresh', { size: 16 }) + ' Try Again</button>' +
      '<div class="login-hint">' + Icons.svg('info', { size: 15 }) + '<span>If you just deployed this site, connect "Upstash for Redis" and "Blob" storage to this project from the Vercel dashboard\u2019s Storage tab, then redeploy.</span></div>' +
      '</div></div>';
    document.getElementById('retryConnBtn').addEventListener('click', initAuthFlow);
  }
  function renderSetupScreen() {
    var data = LummoraDB.Store.load();
    document.getElementById('appRoot').innerHTML =
      '<div class="login-screen"><div class="login-card"><div class="logo-row">' + logoMarkSVG(40) + '<b>' + escapeHtml((data.company && data.company.shortName) || 'LUMMORA') + ' Admin</b></div>' +
      '<h1>Create Admin Password</h1><p class="sub">This is the first time opening the admin panel. Set a password to protect it — you\u2019ll use this to log in from now on.</p>' +
      '<div class="login-error" id="setupError"></div>' +
      '<form id="setupForm">' +
      '<div class="field"><label>New Password</label><div class="pw-field-wrap"><input type="password" id="setupPw" minlength="4" required><button type="button" class="pw-toggle" data-toggle-pw="setupPw">' + Icons.svg('eye', { size: 17 }) + '</button></div></div>' +
      '<div class="field"><label>Confirm Password</label><input type="password" id="setupPw2" minlength="4" required></div>' +
      '<button class="btn btn-primary btn-block" type="submit">Create Password &amp; Continue</button></form>' +
      '<div class="login-hint">' + Icons.svg('info', { size: 15 }) + '<span>This password protects editing for your whole live site — anyone with it can change what visitors see. Keep it safe.</span></div>' +
      '</div></div>';
    document.getElementById('setupForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var pw = document.getElementById('setupPw').value, pw2 = document.getElementById('setupPw2').value;
      var err = document.getElementById('setupError'); err.classList.remove('show');
      if (pw.length < 4) { err.textContent = 'Password must be at least 4 characters.'; err.classList.add('show'); return; }
      if (pw !== pw2) { err.textContent = 'Passwords do not match.'; err.classList.add('show'); return; }
      LummoraDB.Auth.setup(pw).then(function (res) {
        if (!res.ok) { err.textContent = res.error || 'Setup failed. Please try again.'; err.classList.add('show'); return; }
        renderShell();
      });
    });
  }
  function renderLoginScreen() {
    var data = LummoraDB.Store.load();
    document.getElementById('appRoot').innerHTML =
      '<div class="login-screen"><div class="login-card"><div class="logo-row">' + logoMarkSVG(40) + '<b>' + escapeHtml((data.company && data.company.shortName) || 'LUMMORA') + ' Admin</b></div>' +
      '<h1>Welcome back</h1><p class="sub">Enter your password to manage your site content.</p>' +
      '<div class="login-error" id="loginError"></div>' +
      '<form id="loginForm">' +
      '<div class="field"><label>Password</label><div class="pw-field-wrap"><input type="password" id="loginPw" required><button type="button" class="pw-toggle" data-toggle-pw="loginPw">' + Icons.svg('eye', { size: 17 }) + '</button></div></div>' +
      '<button class="btn btn-primary btn-block" type="submit">Log In</button></form>' +
      '<div class="login-hint">' + Icons.svg('info', { size: 15 }) + '<span>Forgot your password? Use the Vercel dashboard to clear the "lummora:auth:password" key in your Redis store, then reopen this page to set a new one.</span></div>' +
      '</div></div>';
    document.getElementById('loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var pw = document.getElementById('loginPw').value;
      var err = document.getElementById('loginError'); err.classList.remove('show');
      LummoraDB.Auth.login(pw).then(function (res) {
        if (res.ok) { renderShell(); }
        else { err.textContent = res.error || 'Incorrect password. Please try again.'; err.classList.add('show'); }
      });
    });
  }
  async function initAuthFlow() {
    document.getElementById('appRoot').innerHTML =
      '<div class="login-screen"><div class="login-card" style="text-align:center;color:var(--text-light-dim)">Loading\u2026</div></div>';
    try {
      await LummoraDB.Store.init(); // GET /api/data is public and auto-seeds — safe before login
    } catch (err) {
      renderConnectionError(err);
      return;
    }
    var status = await LummoraDB.Auth.status();
    if (status.error) { renderConnectionError({ message: status.error }); return; }
    if (!status.isSetUp) { renderSetupScreen(); return; }
    if (!status.isLoggedIn) { renderLoginScreen(); return; }
    renderShell();
  }

  document.addEventListener('DOMContentLoaded', initAuthFlow);
})();
