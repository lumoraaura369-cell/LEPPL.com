/* ==========================================================================
   LUMMORA — icons.js
   Self-contained inline SVG icon set. No external icon fonts / CDNs.
   Usage: Icons.svg('phone', {size:20, className:'ic'})
   ========================================================================== */
(function (global) {
  'use strict';

  var S = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';

  var UI = {
    menu: '<g ' + S + '><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></g>',
    close: '<g ' + S + '><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></g>',
    plus: '<g ' + S + '><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></g>',
    edit: '<g ' + S + '><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4.5 1L4.5 14.5 16.5 3.5Z"/></g>',
    trash: '<g ' + S + '><path d="M3 6h18"/><path d="M8 6V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V6"/><path d="M19 6l-1 14.5a2 2 0 0 1-2 1.5H8a2 2 0 0 1-2-1.5L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></g>',
    upload: '<g ' + S + '><path d="M12 4v11"/><path d="M7.5 8.5 12 4l4.5 4.5"/><path d="M4.5 16.5v2A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5v-2"/></g>',
    check: '<g ' + S + '><polyline points="4 12.5 9.5 18 20 6"/></g>',
    arrowRight: '<g ' + S + '><line x1="4" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></g>',
    arrowLeft: '<g ' + S + '><line x1="20" y1="12" x2="5" y2="12"/><polyline points="11 6 5 12 11 18"/></g>',
    chevronDown: '<g ' + S + '><polyline points="6 9 12 15.5 18 9"/></g>',
    chevronUp: '<g ' + S + '><polyline points="18 15 12 8.5 6 15"/></g>',
    image: '<g ' + S + '><rect x="3" y="3.5" width="18" height="17" rx="2.2"/><circle cx="8.5" cy="9" r="1.4"/><path d="M21 16l-5.5-5.5L5 20.5"/></g>',
    video: '<g ' + S + '><rect x="2" y="5.5" width="14" height="13" rx="2.2"/><path d="M22 8.3v7.4l-6-3.2v-1z"/></g>',
    play: '<g ' + S + '><polygon points="6.5 3.5 20 12 6.5 20.5 6.5 3.5"/></g>',
    star: '<g ' + S + '><polygon points="12 2.5 15.1 8.9 22 9.9 17 14.9 18.2 21.9 12 18.5 5.8 21.9 7 14.9 2 9.9 8.9 8.9 12 2.5"/></g>',
    phone: '<g ' + S + '><path d="M21 16.4v3a2 2 0 0 1-2.2 2 19.6 19.6 0 0 1-8.5-3 19.3 19.3 0 0 1-6-6 19.6 19.6 0 0 1-3-8.6A2 2 0 0 1 3.3 2h3a2 2 0 0 1 2 1.7c.13.95.36 1.89.7 2.8a2 2 0 0 1-.45 2.1L7.1 9.9a16 16 0 0 0 6 6l1.3-1.27a2 2 0 0 1 2.1-.45c.91.34 1.85.57 2.8.7A2 2 0 0 1 21 16.4Z"/></g>',
    mail: '<g ' + S + '><rect x="2.5" y="4.5" width="19" height="15" rx="2.2"/><path d="M3.5 6.5 12 13l8.5-6.5"/></g>',
    mapPin: '<g ' + S + '><path d="M20 10.3c0 6.3-8 12-8 12s-8-5.7-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10.3" r="2.7"/></g>',
    lock: '<g ' + S + '><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/></g>',
    eye: '<g ' + S + '><path d="M2 12S5.5 5.5 12 5.5 22 12 22 12 18.5 18.5 12 18.5 2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/></g>',
    eyeOff: '<g ' + S + '><path d="M3.5 3.5l17 17"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a13.6 13.6 0 0 1-2.9 3.9M6.5 6.6C3.4 8.5 2 12 2 12s3.5 6.5 10 6.5c1.4 0 2.7-.3 3.8-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></g>',
    logout: '<g ' + S + '><path d="M9 20.5H5.5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2H9"/><polyline points="16 16.5 21 12 16 7.5"/><line x1="21" y1="12" x2="9" y2="12"/></g>',
    drag: '<g fill="currentColor" stroke="none"><circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/></g>',
    download: '<g ' + S + '><path d="M12 3v12.5"/><path d="M7 11l5 5 5-5"/><path d="M4.5 20.5h15"/></g>',
    xCircle: '<g ' + S + '><circle cx="12" cy="12" r="9.2"/><line x1="14.8" y1="9.2" x2="9.2" y2="14.8"/><line x1="9.2" y1="9.2" x2="14.8" y2="14.8"/></g>',
    info: '<g ' + S + '><circle cx="12" cy="12" r="9.2"/><line x1="12" y1="11" x2="12" y2="16.3"/><circle cx="12" cy="7.7" r="0.9" fill="currentColor" stroke="none"/></g>',
    alertTriangle: '<g ' + S + '><path d="M12 3 1.8 21h20.4L12 3Z"/><line x1="12" y1="9.7" x2="12" y2="14.5"/><circle cx="12" cy="17.3" r="0.9" fill="currentColor" stroke="none"/></g>',
    settings: '<g ' + S + '><circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2.1 2.1 0 1 1-3 3l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2.1 2.1 0 0 1-4.2 0v-.2A1.7 1.7 0 0 0 8.5 19a1.7 1.7 0 0 0-1.9.3l-.1.1a2.1 2.1 0 1 1-3-3l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H2a2.1 2.1 0 0 1 0-4.2h.2A1.7 1.7 0 0 0 3.8 8.5a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2.1 2.1 0 1 1 3-3l.1.1a1.7 1.7 0 0 0 1.9.3H8.5a1.7 1.7 0 0 0 1-1.6V2a2.1 2.1 0 0 1 4.2 0v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1a2.1 2.1 0 1 1 3 3l-.1.1a1.7 1.7 0 0 0-.3 1.9V8.5a1.7 1.7 0 0 0 1.6 1H22a2.1 2.1 0 0 1 0 4.2h-.2a1.7 1.7 0 0 0-1.6 1Z"/></g>',
    grid: '<g ' + S + '><rect x="3" y="3" width="7.5" height="7.5" rx="1.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.2"/></g>',
    list: '<g ' + S + '><line x1="8.5" y1="6" x2="21" y2="6"/><line x1="8.5" y1="12" x2="21" y2="12"/><line x1="8.5" y1="18" x2="21" y2="18"/><line x1="3.5" y1="6" x2="3.51" y2="6"/><line x1="3.5" y1="12" x2="3.51" y2="12"/><line x1="3.5" y1="18" x2="3.51" y2="18"/></g>',
    save: '<g ' + S + '><path d="M19.5 20.5h-15a1.5 1.5 0 0 1-1.5-1.5V5a1.5 1.5 0 0 1 1.5-1.5h10.5L20.5 8v11.5a1.5 1.5 0 0 1-1.5 1.5Z"/><polyline points="16.5 20.5 16.5 13 7.5 13 7.5 20.5"/><polyline points="7.5 3.5 7.5 8.5 14.5 8.5"/></g>',
    refresh: '<g ' + S + '><polyline points="2 5 2 10.5 7.5 10.5"/><polyline points="22 19 22 13.5 16.5 13.5"/><path d="M20 9.5A8.5 8.5 0 0 0 6 5.8L2 10.5m20 3-4 4.7a8.5 8.5 0 0 1-14-3.7"/></g>',
    externalLink: '<g ' + S + '><path d="M18 13.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5.5"/><path d="M15 3h6v6"/><line x1="10" y1="14" x2="21" y2="3"/></g>',
    clock: '<g ' + S + '><circle cx="12" cy="12" r="9.2"/><polyline points="12 7 12 12 15.5 14.2"/></g>',
    users: '<g ' + S + '><circle cx="9" cy="8.2" r="3.2"/><path d="M2.3 20.5c0-3.7 3-6.7 6.7-6.7s6.7 3 6.7 6.7"/><circle cx="17.2" cy="9" r="2.6"/><path d="M15.6 14.1c2.6.6 4.5 2.9 4.5 5.7"/></g>',
    calendar: '<g ' + S + '><rect x="3" y="4.5" width="18" height="16.5" rx="2.2"/><line x1="3" y1="9.5" x2="21" y2="9.5"/><line x1="8" y1="2.5" x2="8" y2="6.5"/><line x1="16" y1="2.5" x2="16" y2="6.5"/></g>',
    search: '<g ' + S + '><circle cx="10.8" cy="10.8" r="7.3"/><line x1="21" y1="21" x2="16" y2="16"/></g>'
  };

  var BIZ = {
    building: '<g ' + S + '><rect x="4" y="3" width="9.5" height="18" rx="0.6"/><rect x="13.5" y="9.5" width="6.5" height="11.5" rx="0.6"/><line x1="7" y1="7" x2="7.01" y2="7"/><line x1="10.5" y1="7" x2="10.51" y2="7"/><line x1="7" y1="11" x2="7.01" y2="11"/><line x1="10.5" y1="11" x2="10.51" y2="11"/><line x1="7" y1="15" x2="7.01" y2="15"/><line x1="10.5" y1="15" x2="10.51" y2="15"/></g>',
    crane: '<g ' + S + '><line x1="5" y1="21" x2="5" y2="4"/><line x1="5" y1="4" x2="19" y2="9"/><line x1="5" y1="8" x2="13.5" y2="6.2"/><line x1="14.5" y1="9.3" x2="14.5" y2="15"/><line x1="9.5" y1="21" x2="9.5" y2="15.5"/><line x1="2.5" y1="21" x2="21" y2="21"/></g>',
    wrench: '<g ' + S + '><rect x="10.6" y="1.5" width="2.8" height="19" rx="1.4" transform="rotate(45 12 12)"/><rect x="10.6" y="1.5" width="2.8" height="19" rx="1.4" transform="rotate(-45 12 12)"/></g>',
    clipboardCheck: '<g ' + S + '><rect x="5" y="3.5" width="14" height="18" rx="2"/><rect x="9" y="1.8" width="6" height="3.2" rx="1"/><polyline points="9 13 11.2 15.2 15.5 10.2"/></g>',
    shieldCheck: '<g ' + S + '><path d="M12 2.5 4.5 5.5v5.7c0 5.2 3.4 8.4 7.5 10.3 4.1-1.9 7.5-5.1 7.5-10.3V5.5L12 2.5Z"/><polyline points="9 12.2 11.3 14.5 15.2 9.8"/></g>',
    compass: '<g ' + S + '><circle cx="12" cy="5.3" r="1.6"/><line x1="12" y1="7" x2="7.2" y2="20.5"/><line x1="12" y1="7" x2="16.8" y2="20.5"/><line x1="9.4" y1="13.6" x2="14.6" y2="13.6"/></g>',
    leaf: '<g ' + S + '><path d="M11 20.5A7.3 7.3 0 0 1 4 13.2c0-5.2 4.2-10.4 12.5-11.4 1 8.3-4.2 12.5-9.4 12.5"/><path d="M5 21.5c1.6-3.1 3.6-5.2 8.3-6.8"/></g>',
    badge: '<g ' + S + '><circle cx="12" cy="8.3" r="6"/><polyline points="8.7 13.6 6.5 22 12 18.8 17.5 22 15.3 13.6"/></g>',
    hardHat: '<g ' + S + '><path d="M3.7 18.2a8.3 8.3 0 0 1 16.6 0Z"/><line x1="12" y1="5.7" x2="12" y2="12"/><rect x="2" y="18.2" width="20" height="2.6" rx="1.1"/></g>',
    layers: '<g ' + S + '><polygon points="12 2.2 21.5 7.5 12 12.8 2.5 7.5 12 2.2"/><polyline points="2.5 12.5 12 17.8 21.5 12.5"/><polyline points="2.5 17.3 12 22.5 21.5 17.3"/></g>',
    target: '<g ' + S + '><circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="12" r="5.3"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/></g>',
    trendingUp: '<g ' + S + '><polyline points="2.5 17.5 9.5 10.5 13.5 14.5 21.5 5.5"/><polyline points="15 5.5 21.5 5.5 21.5 12"/></g>',
    link2: '<g ' + S + '><rect x="2.5" y="8" width="10" height="8" rx="4"/><rect x="11.5" y="8" width="10" height="8" rx="4"/></g>',
    ruler: '<g ' + S + '><rect x="2.5" y="8.5" width="19" height="7" rx="1.2" transform="rotate(-8 12 12)"/><line x1="6.3" y1="9.2" x2="7" y2="11.7" transform="rotate(-8 12 12)"/><line x1="10.2" y1="8.6" x2="11" y2="11.3" transform="rotate(-8 12 12)"/><line x1="14.2" y1="8" x2="15" y2="10.7" transform="rotate(-8 12 12)"/></g>',
    handshake: '<g ' + S + '><path d="M2.5 12.5 6.8 8.2a2 2 0 0 1 2.7-.1l1 .9"/><path d="M21.5 12.5 17.2 8.2a2 2 0 0 0-2.7-.1l-3.8 3.5a1.5 1.5 0 0 0 2 2.2l2.6-2.2"/><path d="M9.5 12.5l2.3 2.1a1.5 1.5 0 0 0 2.1-.1"/><path d="M2.5 12.5v5.3l3 2.2M21.5 12.5v5.3l-3 2.2"/></g>'
  };

  var SOCIAL = {
    facebook: '<path fill="currentColor" d="M14.5 4h-2A3.6 3.6 0 0 0 9 7.7V10H7v3h2v7h3v-7h2.5l.5-3h-3V7.9c0-.6.3-1 1-1H14.5V4Z"/>',
    instagram: '<g ' + S + '><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" stroke="none"/></g>',
    linkedin: '<g><rect x="3" y="3" width="18" height="18" rx="3" ' + S + '/><circle cx="8.2" cy="8.6" r="1.1" fill="currentColor" stroke="none"/><line x1="8.2" y1="11.6" x2="8.2" y2="17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M11.6 17v-3.3c0-1.4.9-2.3 2.1-2.3s2 .9 2 2.3V17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>',
    twitterX: '<g stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/></g>',
    youtube: '<g><rect x="2" y="5.8" width="20" height="12.4" rx="4" ' + S + '/><polygon points="10.3 9.3 15.5 12 10.3 14.7" fill="currentColor" stroke="none"/></g>',
    whatsapp: '<g><path d="M12 2.8A9.2 9.2 0 0 0 4.2 17L3 21.2l4.3-1.2A9.2 9.2 0 1 0 12 2.8Z" fill="none" stroke="currentColor" stroke-width="1.75"/><path fill="currentColor" d="M8.6 9.6c0 4 3.1 6.7 6.7 6.7.8 0 1.2-.7.9-1.4l-.5-1.2c-.2-.5-.8-.6-1.2-.3l-.5.4c-.9-.5-1.9-1.5-2.4-2.4l.4-.5c.3-.4.2-1-.3-1.2l-1.2-.5c-.7-.3-1.4.1-1.4.9Z"/></g>',
    pinterest: '<g><circle cx="12" cy="12" r="9.3" fill="none" stroke="currentColor" stroke-width="1.75"/><path d="M9.6 18 11.2 8.4M11.1 8.7h2c1.7 0 2.7.9 2.7 2.5 0 1.9-1.2 3.2-2.9 3.2-.9 0-1.6-.5-1.8-1.1" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></g>',
    telegram: '<path fill="currentColor" d="M21 4 3 11.2l6.1 2.1L19.6 6.2l-8 8.4 2.3 5.9L21 4Z"/>',
    tiktok: '<g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v11.8a3.6 3.6 0 1 1-3-3.5"/><path d="M14 3c.2 2.1 1.9 3.7 4.1 4"/></g>',
    globe: '<g ' + S + '><circle cx="12" cy="12" r="9.3"/><line x1="2.7" y1="12" x2="21.3" y2="12"/><path d="M12 2.7c2.9 2.9 2.9 15.7 0 18.6M12 2.7c-2.9 2.9-2.9 15.7 0 18.6"/></g>',
    linkGeneric: '<g ' + S + '><path d="M9.5 14.5 14.5 9.5"/><path d="M8.3 11.5l-2.4 2.4a3 3 0 0 0 4.2 4.2l2.4-2.4"/><path d="M15.7 12.5l2.4-2.4a3 3 0 0 0-4.2-4.2l-2.4 2.4"/></g>'
  };

  var ALL = {};
  Object.keys(UI).forEach(function (k) { ALL[k] = UI[k]; });
  Object.keys(BIZ).forEach(function (k) { ALL[k] = BIZ[k]; });
  Object.keys(SOCIAL).forEach(function (k) { ALL[k] = SOCIAL[k]; });

  function svg(name, opts) {
    opts = opts || {};
    var size = opts.size || 24;
    var cls = 'icon' + (opts.className ? ' ' + opts.className : '');
    var inner = ALL[name] || ALL.info;
    return '<svg class="' + cls + '" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  global.Icons = {
    svg: svg,
    names: Object.keys(ALL),
    bizNames: Object.keys(BIZ),
    socialNames: Object.keys(SOCIAL)
  };
})(window);
