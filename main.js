/* ==========================================================================
   LUMMORA — main.js (public site)
   Renders the entire page from LummoraDB.Store, then wires up interactions.
   ========================================================================== */
(function () {
  'use strict';

  var NAV_LINKS = [
    { href: '#home', label: 'Home' },
    { href: '#about', label: 'About' },
    { href: '#services', label: 'Services' },
    { href: '#portfolio', label: 'Portfolio' },
    { href: '#certifications', label: 'Certifications' },
    { href: '#contact', label: 'Contact' }
  ];

  /* ---------------- helpers ---------------- */
  function qs(sel) { return document.querySelector(sel); }
  function uniq(arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }); }
  function escapeHtml(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  var escapeAttr = escapeHtml;

  async function resolveMany(ids) {
    var unique = uniq((ids || []).filter(Boolean));
    var out = {};
    await Promise.all(unique.map(async function (id) { out[id] = await LummoraDB.Media.url(id); }));
    return out;
  }

  function hexToRgb(hex) {
    hex = (hex || '').replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(function (c) { return c + c; }).join('');
    var num = parseInt(hex, 16) || 0;
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }
  function darken(hex, amt) {
    var c = hexToRgb(hex), f = 1 - amt;
    return 'rgb(' + Math.round(c.r * f) + ',' + Math.round(c.g * f) + ',' + Math.round(c.b * f) + ')';
  }
  function alphaColor(hex, a) {
    var c = hexToRgb(hex);
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
  }
  function waNumber(v) { return String(v || '').replace(/[^\d]/g, ''); }

  function toEmbedUrl(url) {
    if (!url) return null;
    var yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
    if (yt) return 'https://www.youtube.com/embed/' + yt[1];
    var vm = url.match(/vimeo\.com\/(\d+)/);
    if (vm) return 'https://player.vimeo.com/video/' + vm[1];
    return null;
  }
  async function videoEmbedHtml(v) {
    if (!v) return '';
    if (v.type === 'upload' && v.mediaId) {
      var url = await LummoraDB.Media.url(v.mediaId);
      return url ? '<video controls preload="metadata" style="width:100%;border-radius:var(--radius-s);background:#000"><source src="' + url + '"></video>' : '';
    }
    if (v.type === 'url' && v.value) {
      var embed = toEmbedUrl(v.value);
      if (embed) return '<div style="position:relative;padding-top:56.25%;border-radius:var(--radius-s);overflow:hidden;background:#000"><iframe src="' + embed + '" style="position:absolute;inset:0;width:100%;height:100%;border:0" allowfullscreen loading="lazy"></iframe></div>';
      return '<video controls preload="metadata" style="width:100%;border-radius:var(--radius-s);background:#000"><source src="' + escapeAttr(v.value) + '"></video>';
    }
    return '';
  }

  function logoMarkSVG(size) {
    size = size || 36;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 40 40" class="logo-mark" aria-hidden="true">' +
      '<rect width="40" height="40" rx="10" fill="var(--ink-2)"/>' +
      '<path d="M13 9h5v14h10v5H13V9Z" fill="var(--coral)"/></svg>';
  }

  function heroBlueprintSVG() {
    return '<svg viewBox="0 0 600 480" xmlns="http://www.w3.org/2000/svg">' +
      '<g stroke="var(--mist)" stroke-width="1.2" fill="none">' +
      '<path class="bp-fade" d="M14 40 L14 14 L40 14"/>' +
      '<path class="bp-fade" d="M560 14 L586 14 L586 40"/>' +
      '<path class="bp-fade" d="M14 440 L14 466 L40 466"/>' +
      '<path class="bp-fade" d="M586 440 L586 466 L560 466"/>' +
      '</g>' +
      '<line class="bp-fade" x1="50" y1="420" x2="560" y2="420" stroke="var(--mist)" stroke-width="1.2" stroke-dasharray="4 5"/>' +
      '<g stroke="var(--paper)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect class="bp-draw" x="60" y="300" width="60" height="120"/>' +
      '<rect class="bp-draw" x="130" y="230" width="85" height="190"/>' +
      '<line class="bp-fade" x1="130" y1="290" x2="215" y2="290" stroke-width="1"/>' +
      '<line class="bp-fade" x1="130" y1="350" x2="215" y2="350" stroke-width="1"/>' +
      '<rect class="bp-draw" x="230" y="130" width="110" height="290" stroke="var(--coral)"/>' +
      '<line class="bp-fade" x1="285" y1="130" x2="285" y2="420" stroke="var(--coral)" stroke-width="1"/>' +
      '<line class="bp-fade" x1="230" y1="188" x2="340" y2="188" stroke="var(--coral)" stroke-width="1"/>' +
      '<line class="bp-fade" x1="230" y1="246" x2="340" y2="246" stroke="var(--coral)" stroke-width="1"/>' +
      '<line class="bp-fade" x1="230" y1="304" x2="340" y2="304" stroke="var(--coral)" stroke-width="1"/>' +
      '<line class="bp-fade" x1="230" y1="362" x2="340" y2="362" stroke="var(--coral)" stroke-width="1"/>' +
      '</g>' +
      '<g stroke="var(--paper)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<line class="bp-draw" x1="430" y1="70" x2="430" y2="420"/>' +
      '<line class="bp-draw" x1="430" y1="70" x2="560" y2="82"/>' +
      '<line class="bp-draw" x1="430" y1="70" x2="388" y2="80"/>' +
      '<line class="bp-draw" x1="430" y1="108" x2="500" y2="79"/>' +
      '<line class="bp-draw" x1="430" y1="108" x2="405" y2="81"/>' +
      '<line class="bp-draw" x1="525" y1="79" x2="525" y2="170"/>' +
      '<rect class="bp-draw" x="415" y="408" width="30" height="14"/>' +
      '<rect class="bp-draw" x="518" y="170" width="14" height="12"/>' +
      '</g>' +
      '<g fill="var(--coral)">' +
      '<circle class="bp-dot" cx="430" cy="70" r="5"/>' +
      '<circle class="bp-dot" cx="430" cy="108" r="4"/>' +
      '<circle class="bp-dot" cx="525" cy="79" r="4"/>' +
      '</g>' +
      '<g class="bp-label" font-size="9" letter-spacing="1">' +
      '<line class="bp-fade" x1="230" y1="428" x2="230" y2="436" stroke="var(--mist)" stroke-width="1"/>' +
      '<line class="bp-fade" x1="340" y1="428" x2="340" y2="436" stroke="var(--mist)" stroke-width="1"/>' +
      '<line class="bp-fade" x1="230" y1="432" x2="340" y2="432" stroke="var(--mist)" stroke-width="1"/>' +
      '<text x="285" y="450" text-anchor="middle">SITE PLAN — REF.014</text>' +
      '<text x="540" y="60" text-anchor="middle">CRANE-01</text>' +
      '</g>' +
      '</svg>';
  }

  /* ---------------- render: nav ---------------- */
  async function renderNav(data) {
    var c = data.company;
    var logoHtml = logoMarkSVG(36);
    if (c.logoMedia) {
      var url = await LummoraDB.Media.url(c.logoMedia);
      if (url) logoHtml = '<img src="' + url + '" alt="' + escapeAttr(c.shortName || c.name) + ' logo">';
    }
    var brandHtml = logoHtml + '<span>' + escapeHtml(c.shortName || c.name) + '</span>';
    qs('#navBrand').innerHTML = brandHtml;
    qs('#mobileBrand').innerHTML = brandHtml;

    var linkHtml = NAV_LINKS.map(function (l) { return '<a href="' + l.href + '" data-nav-link>' + l.label + '</a>'; }).join('');
    qs('#navLinks').innerHTML = linkHtml;
    qs('#mobileLinks').innerHTML = NAV_LINKS.map(function (l) { return '<a href="' + l.href + '" data-nav-link>' + l.label + '</a>'; }).join('');
    qs('#navCta').textContent = 'Get in Touch';
    renderSocialRow('#mobileSocialRow', data.socials || []);
  }

  /* ---------------- render: hero ---------------- */
  async function renderHero(data) {
    var h = data.hero;
    qs('#heroEyebrow').textContent = h.eyebrow || '';
    var lines = (h.headline || '').split('\n');
    qs('#heroHeadline').innerHTML = lines.map(function (ln, i) {
      var safe = escapeHtml(ln);
      return (lines.length > 1 && i === lines.length - 1) ? '<span class="accent-line">' + safe + '</span>' : safe;
    }).join('<br>');
    qs('#heroSub').textContent = h.subheadline || '';

    var p1 = qs('#heroCtaPrimary');
    p1.textContent = h.ctaPrimaryText || 'Get in Touch';
    p1.setAttribute('href', h.ctaPrimaryLink || '#contact');
    var p2 = qs('#heroCtaSecondary');
    if (h.ctaSecondaryText) {
      p2.textContent = h.ctaSecondaryText;
      p2.setAttribute('href', h.ctaSecondaryLink || '#');
      p2.style.display = '';
    } else {
      p2.style.display = 'none';
    }
    qs('#heroArt').innerHTML = heroBlueprintSVG();
    var heroEl = document.getElementById('home');
    heroEl.className = 'hero style-' + (h.animationStyle || 'blueprint');
  }

  function setupHeroAnimation(style) {
    var heroArt = document.getElementById('heroArt');
    if (!heroArt) return;
    if (style === 'none') return;
    if (style === 'particles') {
      var wrap = document.getElementById('heroParticles');
      if (!wrap) return;
      wrap.innerHTML = '';
      for (var i = 0; i < 26; i++) {
        var d = document.createElement('div');
        d.className = 'hero-particle';
        d.style.left = (Math.random() * 100) + '%';
        d.style.animationDuration = (9 + Math.random() * 10) + 's';
        d.style.animationDelay = '-' + (Math.random() * 12) + 's';
        d.style.setProperty('--drift', (Math.random() * 60 - 30) + 'px');
        wrap.appendChild(d);
      }
      return;
    }
    if (style === 'gradient') return; // handled purely by CSS class
    // default: blueprint draw-in
    var svgEl = heroArt.querySelector('svg');
    if (!svgEl) return;
    var draws = svgEl.querySelectorAll('.bp-draw');
    draws.forEach(function (p) {
      try {
        var len = p.getTotalLength();
        p.style.strokeDasharray = String(len);
        p.style.strokeDashoffset = String(len);
      } catch (e) {}
    });
    setTimeout(function () {
      draws.forEach(function (p, i) { setTimeout(function () { p.classList.add('is-drawn'); }, i * 65); });
      svgEl.querySelectorAll('.bp-dot').forEach(function (d, i) { setTimeout(function () { d.classList.add('is-drawn'); }, 950 + i * 70); });
      svgEl.querySelectorAll('.bp-fade').forEach(function (f, i) { setTimeout(function () { f.classList.add('is-drawn'); }, 250 + i * 35); });
    }, 300);
  }

  /* ---------------- render: stats ---------------- */
  function renderStats(data) {
    var items = data.stats || [];
    qs('#statBand').innerHTML = items.map(function (s) {
      return '<div class="stat-item reveal"><div class="stat-value" data-counter data-target="' + escapeAttr(s.value) + '">0</div>' +
        '<div class="stat-label">' + escapeHtml(s.label) + '</div>' +
        '<div class="stat-sub">' + escapeHtml(s.sub || '') + '</div></div>';
    }).join('');
  }
  function animateCounter(el) {
    var raw = el.getAttribute('data-target') || '';
    var m = raw.match(/^([\d.,]+)(.*)$/);
    if (!m) { el.textContent = raw; return; }
    var numStr = m[1].replace(/,/g, '');
    var suffix = m[2] || '';
    var target = parseFloat(numStr);
    if (isNaN(target)) { el.textContent = raw; return; }
    var decimals = (numStr.split('.')[1] || '').length;
    var dur = 1400, start = null;
    function tick(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-IN')) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = (decimals ? target.toFixed(decimals) : target.toLocaleString('en-IN')) + suffix;
    }
    requestAnimationFrame(tick);
  }
  function setupCounters() {
    var items = document.querySelectorAll('[data-counter]');
    if (!items.length) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateCounter(entry.target); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.5 });
    items.forEach(function (it) { obs.observe(it); });
  }

  /* ---------------- render: about ---------------- */
  function renderAbout(data) {
    var a = data.company.about || {};
    qs('#aboutInner').innerHTML =
      '<div class="section-head reveal"><span class="eyebrow">About Us</span><h2>Leading Construction &amp; Mechanical Engineering Specialists</h2></div>' +
      '<div class="about-grid">' +
      '<div class="about-card reveal"><h3>' + escapeHtml(a.foundationTitle) + '</h3><p>' + escapeHtml(a.foundationText) + '</p></div>' +
      '<div class="about-card reveal"><h3>' + escapeHtml(a.visionTitle) + '</h3><p>' + escapeHtml(a.visionText) + '</p></div>' +
      '</div>' +
      '<div class="about-extra">' +
      (a.extra1 ? '<p class="reveal">' + escapeHtml(a.extra1) + '</p>' : '') +
      (a.extra2 ? '<p class="reveal">' + escapeHtml(a.extra2) + '</p>' : '') +
      '</div>';
  }

  /* ---------------- render: services ---------------- */
  async function renderServices(data) {
    var services = data.services || [];
    var mediaIds = services.map(function (s) { return s.coverMedia; }).filter(Boolean);
    var map = await resolveMany(mediaIds);
    qs('#servicesInner').innerHTML =
      '<div class="section-head reveal"><span class="eyebrow">What We Do</span><h2>Comprehensive Engineering Solutions</h2>' +
      '<p>Our integrated approach ensures seamless coordination across all project phases, from initial concept through to final handover.</p></div>' +
      '<div class="services-grid">' +
      services.map(function (s) {
        var mediaTotal = (s.gallery ? s.gallery.length : 0) + (s.videos ? s.videos.length : 0);
        var cover = (s.coverMedia && map[s.coverMedia]) ?
          '<img src="' + map[s.coverMedia] + '" alt="' + escapeAttr(s.title) + '">' :
          '<span class="cover-icon">' + Icons.svg(s.icon || 'building', { size: 54 }) + '</span>';
        return '<article class="service-card reveal" data-service-card="' + s.id + '">' +
          '<div class="service-cover">' + cover + '</div>' +
          '<div class="service-body">' +
          '<div class="service-icon-badge">' + Icons.svg(s.icon || 'building', { size: 26 }) + '</div>' +
          '<h3>' + escapeHtml(s.title) + '</h3>' +
          '<p>' + escapeHtml(s.summary || '') + '</p>' +
          '<ul class="service-features">' + (s.features || []).map(function (f) {
            return '<li>' + Icons.svg('check', { size: 16 }) + '<span>' + escapeHtml(f) + '</span></li>';
          }).join('') + '</ul>' +
          (mediaTotal > 0 ? '<span class="media-count-pill">' + Icons.svg('image', { size: 14 }) + ' ' + mediaTotal + ' item' + (mediaTotal === 1 ? '' : 's') + ' in gallery</span>' : '') +
          '<button class="btn btn-ghost-light btn-sm" type="button" data-open-service="' + s.id + '">View Details ' + Icons.svg('arrowRight', { size: 15 }) + '</button>' +
          '</div></article>';
      }).join('') +
      '</div>';
  }

  async function openServiceModal(id) {
    var data = LummoraDB.Store.load();
    var s = (data.services || []).find(function (x) { return x.id === id; });
    if (!s) return;
    var galleryIds = s.gallery || [];
    var map = await resolveMany(galleryIds.concat(s.coverMedia ? [s.coverMedia] : []));
    var videosHtml = await Promise.all((s.videos || []).map(videoEmbedHtml));
    videosHtml = videosHtml.filter(Boolean);

    var body =
      '<div class="modal-hero">' + ((s.coverMedia && map[s.coverMedia]) ? '<img src="' + map[s.coverMedia] + '" alt="' + escapeAttr(s.title) + '">' : Icons.svg(s.icon || 'building', { size: 56 })) + '</div>' +
      '<div class="modal-body">' +
      '<span class="eyebrow on-light">Service</span>' +
      '<h3>' + escapeHtml(s.title) + '</h3>' +
      '<p>' + escapeHtml(s.summary || '') + '</p>' +
      '<ul class="service-features">' + (s.features || []).map(function (f) {
        return '<li>' + Icons.svg('check', { size: 16 }) + '<span>' + escapeHtml(f) + '</span></li>';
      }).join('') + '</ul>' +
      (galleryIds.length ? '<h4 class="modal-subhead">Photos</h4><div class="modal-media-grid">' + galleryIds.map(function (gid) {
        return map[gid] ? '<img src="' + map[gid] + '" data-lightbox-img="' + map[gid] + '" alt="' + escapeAttr(s.title) + '">' : '';
      }).join('') + '</div>' : '') +
      (videosHtml.length ? '<h4 class="modal-subhead">Videos</h4><div class="modal-media-grid" style="grid-template-columns:1fr">' + videosHtml.join('') + '</div>' : '') +
      '</div>';
    qs('#serviceModalBody').innerHTML = body;
    openOverlay(document.getElementById('serviceModal'));
  }

  /* ---------------- render: capabilities ---------------- */
  function renderCapabilities(data) {
    var items = data.capabilities || [];
    qs('#capabilitiesInner').innerHTML =
      '<div class="section-head reveal"><span class="eyebrow">Excellence</span><h2>Engineering Capabilities &amp; Technical Standards</h2></div>' +
      '<div class="cap-grid">' + items.map(function (c) {
        return '<div class="cap-card reveal"><div class="cap-icon">' + Icons.svg(c.icon || 'layers', { size: 23 }) + '</div><h3>' + escapeHtml(c.title) + '</h3><p>' + escapeHtml(c.description) + '</p></div>';
      }).join('') + '</div>';
  }

  /* ---------------- render: gallery / portfolio ---------------- */
  function galleryItemHtml(g, map) {
    var cat = g.category || '';
    if (g.type === 'image' && g.media && map[g.media]) {
      return '<div class="gallery-item reveal" data-cat="' + escapeAttr(cat) + '" data-lightbox-img="' + map[g.media] + '">' +
        '<img src="' + map[g.media] + '" alt="' + escapeAttr(g.title || '') + '" loading="lazy">' +
        '<div class="gallery-caption"><div class="cat">' + escapeHtml(cat) + '</div><div class="ttl">' + escapeHtml(g.title || '') + '</div></div></div>';
    }
    if (g.type === 'video') {
      var ref = g.media ? ('media:' + g.media) : escapeAttr(g.url || '');
      return '<div class="gallery-item reveal" data-cat="' + escapeAttr(cat) + '" data-lightbox-video="' + ref + '">' +
        '<div style="width:100%;height:100%;background:linear-gradient(150deg,var(--ink-2),var(--ink));display:flex;align-items:center;justify-content:center;color:var(--mist)">' + Icons.svg('video', { size: 40 }) + '</div>' +
        '<span class="play-badge">' + Icons.svg('play', { size: 16 }) + '</span>' +
        '<div class="gallery-caption"><div class="cat">' + escapeHtml(cat) + '</div><div class="ttl">' + escapeHtml(g.title || '') + '</div></div></div>';
    }
    return '<div class="gallery-item gallery-note-card reveal" data-cat="' + escapeAttr(cat) + '">' +
      '<div class="note-icon">' + Icons.svg('building', { size: 40 }) + '</div>' +
      '<span class="cat" style="font-family:var(--f-mono);font-size:10.5px;text-transform:uppercase;letter-spacing:.1em;color:var(--mist)">' + escapeHtml(cat) + '</span>' +
      '<div class="ttl" style="font-weight:600">' + escapeHtml(g.title || '') + '</div>' +
      '<p>' + escapeHtml(g.note || 'Photos coming soon.') + '</p></div>';
  }
  async function renderGallery(data) {
    var items = data.gallery || [];
    var mediaIds = items.filter(function (g) { return g.type === 'image' && g.media; }).map(function (g) { return g.media; });
    var map = await resolveMany(mediaIds);
    var cats = ['All'].concat(uniq(items.map(function (g) { return g.category; }).filter(Boolean)));
    qs('#portfolioInner').innerHTML =
      '<div class="section-head on-light reveal"><span class="eyebrow on-light">Portfolio</span><h2>Showcasing Our Major Accomplishments</h2>' +
      '<p>LUMMORA has successfully delivered over 150 projects across various sectors, demonstrating our versatility and technical excellence.</p></div>' +
      (cats.length > 1 ? '<div class="filter-row" id="galleryFilters">' + cats.map(function (c, i) {
        return '<button class="filter-pill' + (i === 0 ? ' active' : '') + '" data-filter="' + escapeAttr(c) + '" type="button">' + escapeHtml(c) + '</button>';
      }).join('') + '</div>' : '') +
      '<div class="gallery-grid" id="galleryGrid">' + items.map(function (g) { return galleryItemHtml(g, map); }).join('') + '</div>';
  }
  function setupGalleryFilter() {
    var wrap = document.getElementById('galleryFilters');
    if (!wrap) return;
    wrap.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      wrap.querySelectorAll('.filter-pill').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.getAttribute('data-filter');
      document.querySelectorAll('#galleryGrid .gallery-item').forEach(function (item) {
        item.style.display = (f === 'All' || item.getAttribute('data-cat') === f) ? '' : 'none';
      });
    });
  }

  /* ---------------- render: certifications ---------------- */
  function renderCertifications(data) {
    var items = data.certifications || [];
    var legal = data.company.legal || {};
    qs('#certificationsInner').innerHTML =
      '<div class="section-head center reveal"><span class="eyebrow">Quality &amp; Safety</span><h2>Certifications, Standards &amp; Safety Protocols</h2>' +
      '<p>Quality and safety are not merely compliance requirements at LUMMORA — they are fundamental principles embedded in our company DNA.</p></div>' +
      '<div class="cert-grid">' +
      items.map(function (c) {
        return '<div class="cert-card reveal"><div class="cert-ring">' + Icons.svg(c.icon || 'badge', { size: 30 }) + '</div>' +
          '<div class="cert-code">' + escapeHtml(c.code || '') + '</div><h3>' + escapeHtml(c.title) + '</h3><p>' + escapeHtml(c.description) + '</p></div>';
      }).join('') +
      (legal.startupIndia ? '<div class="cert-card reveal"><div class="cert-ring">' + Icons.svg('star', { size: 28 }) + '</div>' +
        '<div class="cert-code">DIPP ' + escapeHtml(legal.startupIndia) + '</div><h3>Startup India Recognised</h3>' +
        '<p>Officially recognised under the Startup India initiative by the Department for Promotion of Industry and Internal Trade.</p></div>' : '') +
      '</div>' +
      (data.safetyQuote ? '<div class="safety-quote reveal"><p>' + escapeHtml(data.safetyQuote) + '</p></div>' : '');
  }

  /* ---------------- render: testimonials ---------------- */
  function renderTestimonials(data) {
    var items = data.testimonials || [];
    var showFirst = 4;
    var starRow = [0, 1, 2, 3, 4].map(function () { return Icons.svg('star', { size: 16 }); }).join('');
    qs('#testimonialsInner').innerHTML =
      '<div class="section-head reveal"><span class="eyebrow">Client Testimonials</span><h2>What Our Clients Say</h2></div>' +
      '<div class="testi-grid" id="testiGrid">' +
      items.map(function (t, i) {
        return '<div class="testi-card reveal" ' + (i >= showFirst ? 'style="display:none" data-testi-extra="1"' : '') + '>' +
          '<div class="testi-stars">' + starRow + '</div>' +
          '<p class="quote">' + escapeHtml(t.quote) + '</p>' +
          '<div class="testi-who"><div class="n">' + escapeHtml(t.name) + '</div><div class="r">' + escapeHtml(t.role || '') + '</div></div></div>';
      }).join('') + '</div>' +
      (items.length > showFirst ? '<div id="testimonials-more-wrap"><button class="btn btn-ghost-light" id="testiMoreBtn" type="button">Show More Testimonials</button></div>' : '');
  }

  /* ---------------- render: case studies ---------------- */
  async function renderCaseStudies(data) {
    var items = data.caseStudies || [];
    var section = document.getElementById('caseStudySection');
    if (!items.length) { section.style.display = 'none'; return; }
    section.style.display = '';
    var mediaIds = items.map(function (c) { return c.media; }).filter(Boolean);
    var map = await resolveMany(mediaIds);
    qs('#caseStudyInner').innerHTML =
      '<div class="section-head reveal"><span class="eyebrow">Success Stories</span><h2>Featured Case Study</h2></div>' +
      items.map(function (c) {
        return '<div class="case-study reveal"><div class="case-media">' + ((c.media && map[c.media]) ? '<img src="' + map[c.media] + '" alt="' + escapeAttr(c.title) + '">' : Icons.svg('building', { size: 60 })) + '</div>' +
          '<div class="case-body"><h3>' + escapeHtml(c.title) + '</h3><div class="case-cols">' +
          '<div class="case-col"><span class="k">Challenge</span><p>' + escapeHtml(c.challenge) + '</p></div>' +
          '<div class="case-col"><span class="k">Solution</span><p>' + escapeHtml(c.solution) + '</p></div>' +
          '<div class="case-col"><span class="k">Result</span><p>' + escapeHtml(c.result) + '</p></div>' +
          '</div></div></div>';
      }).join('');
  }

  /* ---------------- render: why choose us ---------------- */
  function renderWhyChooseUs(data) {
    var items = data.whyChooseUs || [];
    qs('#whyInner').innerHTML =
      '<div class="section-head center on-light reveal"><span class="eyebrow on-light">Your Trusted Partner</span><h2>Why Choose LUMMORA</h2></div>' +
      '<div class="why-grid">' + items.map(function (w) {
        return '<div class="why-card reveal"><div class="why-icon">' + Icons.svg(w.icon || 'target', { size: 22 }) + '</div><h3>' + escapeHtml(w.title) + '</h3><p>' + escapeHtml(w.description) + '</p></div>';
      }).join('') + '</div>';
  }

  /* ---------------- render: process ---------------- */
  function renderProcess(data) {
    var items = data.process || [];
    qs('#processInner').innerHTML =
      '<div class="section-head reveal"><span class="eyebrow">How We Work</span><h2>Partner With LUMMORA Today</h2></div>' +
      '<div class="process-row">' + items.map(function (p, i) {
        return '<div class="process-step reveal"><div class="process-num">' + String(i + 1).padStart(2, '0') + '</div><h3>' + escapeHtml(p.title) + '</h3><p>' + escapeHtml(p.description) + '</p></div>';
      }).join('') + '</div>';
  }

  /* ---------------- render: team ---------------- */
  function renderTeam(data) {
    var items = data.team || [];
    var section = document.getElementById('teamSection');
    if (!items.length) { section.style.display = 'none'; return; }
    section.style.display = '';
    qs('#teamInner').innerHTML =
      '<div class="section-head reveal"><span class="eyebrow">Our Team</span><h2>Qualified Professionals Driving Excellence</h2></div>' +
      '<div class="team-grid">' + items.map(function (t) {
        return '<div class="team-card reveal"><div class="cap-icon">' + Icons.svg(t.icon || 'users', { size: 23 }) + '</div>' +
          '<h3>' + escapeHtml(t.title) + '</h3><p>' + escapeHtml(t.description) + '</p>' +
          ((t.points && t.points.length) ? '<ul class="team-points">' + t.points.map(function (pt) {
            return '<li>' + Icons.svg('check', { size: 15 }) + '<span>' + escapeHtml(pt) + '</span></li>';
          }).join('') + '</ul>' : '') + '</div>';
      }).join('') + '</div>';
  }

  /* ---------------- render: contact ---------------- */
  function renderContact(data) {
    var c = data.company;
    var phonesHtml = (c.phones || []).map(function (p) { return '<a href="tel:' + escapeAttr(p.replace(/\s+/g, '')) + '">' + escapeHtml(p) + '</a>'; }).join('<br>');
    var emailsHtml = (c.emails || []).map(function (e) { return '<a href="mailto:' + escapeAttr(e) + '">' + escapeHtml(e) + '</a>'; }).join('<br>');
    qs('#contactInner').innerHTML =
      '<div class="section-head reveal"><span class="eyebrow">Get In Touch</span><h2>Start Your Project With Us</h2>' +
      '<p>Schedule a complimentary consultation to discuss your construction or mechanical engineering requirements.</p></div>' +
      '<div class="contact-grid">' +
      '<div class="contact-info-card reveal">' +
      ((c.phones && c.phones.length) ? '<div class="contact-row"><span class="ic">' + Icons.svg('phone', { size: 20 }) + '</span><div><div class="k">Phone</div><div class="v">' + phonesHtml + '</div></div></div>' : '') +
      ((c.emails && c.emails.length) ? '<div class="contact-row"><span class="ic">' + Icons.svg('mail', { size: 20 }) + '</span><div><div class="k">Email</div><div class="v">' + emailsHtml + '</div></div></div>' : '') +
      (c.address ? '<div class="contact-row"><span class="ic">' + Icons.svg('mapPin', { size: 20 }) + '</span><div><div class="k">Address</div><div class="v">' + escapeHtml(c.address) + '</div></div></div>' : '') +
      (c.whatsapp ? '<div class="contact-row"><span class="ic">' + Icons.svg('whatsapp', { size: 20 }) + '</span><div><div class="k">WhatsApp</div><div class="v"><a href="https://wa.me/' + waNumber(c.whatsapp) + '" target="_blank" rel="noopener">Chat with us</a></div></div></div>' : '') +
      '<div class="social-row" id="contactSocialRow"></div>' +
      '</div>' +
      '<div class="form-card reveal"><form id="contactForm" novalidate>' +
      '<div class="form-grid">' +
      '<div class="field"><label for="cf-name">Full Name</label><input id="cf-name" name="name" type="text" required></div>' +
      '<div class="field"><label for="cf-phone">Phone</label><input id="cf-phone" name="phone" type="tel" required></div>' +
      '<div class="field full"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email"></div>' +
      '<div class="field full"><label for="cf-service">Interested In</label><select id="cf-service" name="service"><option value="">General Enquiry</option>' +
      (data.services || []).map(function (s) { return '<option value="' + escapeAttr(s.title) + '">' + escapeHtml(s.title) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="field full"><label for="cf-message">Message</label><textarea id="cf-message" name="message" required placeholder="Tell us about your project…"></textarea></div>' +
      '</div>' +
      '<div class="form-foot"><button class="btn btn-primary" type="submit">Send Enquiry ' + Icons.svg('arrowRight', { size: 15 }) + '</button>' +
      '<span class="form-note">We typically respond within 24 hours.</span></div>' +
      '<div class="form-status" id="formStatus"></div>' +
      '</form></div>' +
      '</div>' +
      (c.mapQuery ? '<div class="map-embed reveal"><iframe src="https://www.google.com/maps?q=' + encodeURIComponent(c.mapQuery) + '&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map location"></iframe></div>' : '');
    renderSocialRow('#contactSocialRow', data.socials || []);
  }
  function setupContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = LummoraDB.Store.load();
      var fd = new FormData(form);
      var name = (fd.get('name') || '').toString().trim();
      var phone = (fd.get('phone') || '').toString().trim();
      var email = (fd.get('email') || '').toString().trim();
      var service = (fd.get('service') || '').toString().trim();
      var message = (fd.get('message') || '').toString().trim();
      var status = document.getElementById('formStatus');
      if (!name || !phone || !message) {
        status.textContent = 'Please fill in your name, phone and message.';
        status.className = 'form-status show err';
        return;
      }
      var to = (data.company.emails && data.company.emails[0]) || '';
      var subject = 'New Enquiry' + (service ? ' — ' + service : '') + ' — ' + name;
      var body = 'Name: ' + name + '\nPhone: ' + phone + (email ? '\nEmail: ' + email : '') + (service ? '\nInterested In: ' + service : '') + '\n\nMessage:\n' + message;
      var mailto = 'mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Opening your email app to send this enquiry…';
      status.className = 'form-status show ok';
      window.location.href = mailto;
    });
  }

  /* ---------------- render: footer ---------------- */
  async function renderFooter(data) {
    var c = data.company;
    var logoHtml = logoMarkSVG(38);
    if (c.logoMedia) {
      var url = await LummoraDB.Media.url(c.logoMedia);
      if (url) logoHtml = '<img src="' + url + '" alt="' + escapeAttr(c.shortName) + '" style="height:38px">';
    }
    var legal = c.legal || {};
    var legalItems = [['CIN', legal.cin], ['GSTIN', legal.gstin], ['PAN', legal.pan], ['TAN', legal.tan]].filter(function (pair) { return pair[1]; });

    qs('#footerInner').innerHTML =
      '<div class="footer-grid">' +
      '<div class="footer-brand"><div class="brand">' + logoHtml + '<span>' + escapeHtml(c.shortName) + '</span></div>' +
      '<p>' + escapeHtml(c.tagline || '') + '</p><div class="social-row" id="footerSocialRow"></div></div>' +
      '<div class="footer-col"><h4>Navigate</h4><ul>' + NAV_LINKS.map(function (l) { return '<li><a href="' + l.href + '">' + l.label + '</a></li>'; }).join('') + '</ul></div>' +
      '<div class="footer-col"><h4>Services</h4><ul>' + (data.services || []).map(function (s) { return '<li><a href="#services" data-open-service="' + s.id + '">' + escapeHtml(s.title) + '</a></li>'; }).join('') + '</ul></div>' +
      '<div class="footer-col"><h4>Contact</h4><ul>' +
      (c.phones || []).map(function (p) { return '<li><a href="tel:' + escapeAttr(p.replace(/\s+/g, '')) + '">' + escapeHtml(p) + '</a></li>'; }).join('') +
      (c.emails || []).map(function (e) { return '<li><a href="mailto:' + escapeAttr(e) + '">' + escapeHtml(e) + '</a></li>'; }).join('') +
      (c.address ? '<li><span>' + escapeHtml(c.address) + '</span></li>' : '') +
      '</ul></div></div>' +
      (legalItems.length ? '<div class="title-block reveal"><div class="title-block-head"><span>Corporate Identity</span><span>' + escapeHtml(c.name) + '</span></div>' +
        '<div class="tb-grid">' + legalItems.map(function (pair) { return '<div class="tb-item"><div class="k">' + pair[0] + '</div><div class="v">' + escapeHtml(pair[1]) + '</div></div>'; }).join('') + '</div>' +
        (legal.startupIndia ? '<div class="startup-badge">' + Icons.svg('star', { size: 13 }) + ' Startup India Recognised — ' + escapeHtml(legal.startupIndia) + '</div>' : '') +
        '</div>' : '') +
      '<div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' ' + escapeHtml(c.name) + '. All rights reserved.</span><a href="admin.html">Site Admin</a></div>';
    renderSocialRow('#footerSocialRow', data.socials || []);
  }

  function renderSocialRow(sel, socials) {
    var wrap = qs(sel);
    if (!wrap) return;
    wrap.innerHTML = (socials || []).map(function (s) {
      return '<a class="social-btn" href="' + escapeAttr(s.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + escapeAttr(s.platform) + '">' + Icons.svg(s.platform || 'linkGeneric', { size: 17 }) + '</a>';
    }).join('');
  }

  /* ---------------- theme ---------------- */
  function applyTheme(data) {
    var root = document.documentElement;
    var c = data.company;
    if (c.accent) {
      root.style.setProperty('--coral', c.accent);
      root.style.setProperty('--coral-deep', darken(c.accent, 0.18));
      root.style.setProperty('--coral-soft', alphaColor(c.accent, 0.14));
    }
    if (c.ink) root.style.setProperty('--ink', c.ink);
    document.title = (c.name || 'LUMMORA') + ' — ' + (c.tagline || '');
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', c.metaDescription || c.tagline || '');
    if (c.faviconMedia) {
      LummoraDB.Media.url(c.faviconMedia).then(function (url) {
        if (!url) return;
        var link = document.querySelector('link[rel="icon"]');
        if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
        link.href = url;
      });
    }
  }

  /* ---------------- overlays / lightbox ---------------- */
  function openOverlay(el) { el.classList.add('is-open'); document.body.style.overflow = 'hidden'; }
  function closeOverlay(el) { el.classList.remove('is-open'); document.body.style.overflow = ''; }
  function setupOverlays() {
    document.querySelectorAll('.overlay, .lightbox-overlay').forEach(function (ov) {
      ov.addEventListener('click', function (e) { if (e.target === ov) closeOverlay(ov); });
      var closeBtn = ov.querySelector('.overlay-close');
      if (closeBtn) { closeBtn.innerHTML = Icons.svg('close', { size: 18 }); closeBtn.addEventListener('click', function () { closeOverlay(ov); }); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') document.querySelectorAll('.overlay.is-open,.lightbox-overlay.is-open').forEach(closeOverlay);
    });
  }
  function openImageLightbox(src) {
    document.getElementById('lightboxContent').innerHTML = '<img src="' + src + '" alt="">';
    openOverlay(document.getElementById('lightbox'));
  }
  async function openVideoLightbox(ref) {
    var html = '';
    if (ref.indexOf('media:') === 0) {
      var url = await LummoraDB.Media.url(ref.slice(6));
      html = url ? '<video src="' + url + '" controls autoplay style="max-width:100%;max-height:88vh"></video>' : '';
    } else {
      var embed = toEmbedUrl(ref);
      html = embed ? '<iframe src="' + embed + '" style="width:min(90vw,900px);height:min(50vw,500px);border:0;border-radius:8px" allow="autoplay" allowfullscreen></iframe>' :
        '<video src="' + ref + '" controls autoplay style="max-width:100%;max-height:88vh"></video>';
    }
    document.getElementById('lightboxContent').innerHTML = html;
    openOverlay(document.getElementById('lightbox'));
  }

  function setupDelegatedClicks() {
    document.addEventListener('click', function (e) {
      var svcBtn = e.target.closest('[data-open-service]');
      if (svcBtn) { e.preventDefault(); openServiceModal(svcBtn.getAttribute('data-open-service')); return; }
      var svcCard = e.target.closest('[data-service-card]');
      if (svcCard) { openServiceModal(svcCard.getAttribute('data-service-card')); return; }
      var lbImg = e.target.closest('[data-lightbox-img]');
      if (lbImg) { openImageLightbox(lbImg.getAttribute('data-lightbox-img')); return; }
      var lbVideo = e.target.closest('[data-lightbox-video]');
      if (lbVideo) { openVideoLightbox(lbVideo.getAttribute('data-lightbox-video')); return; }
      var testiMore = e.target.closest('#testiMoreBtn');
      if (testiMore) {
        document.querySelectorAll('[data-testi-extra="1"]').forEach(function (c) { c.style.display = ''; });
        testiMore.style.display = 'none';
      }
    });
  }

  /* ---------------- nav behaviour ---------------- */
  function setupNav() {
    var nav = document.getElementById('nav');
    document.getElementById('navBurger').innerHTML = Icons.svg('menu', { size: 22 });
    document.getElementById('mobileClose').innerHTML = Icons.svg('close', { size: 22 });
    window.addEventListener('scroll', function () {
      if (window.scrollY > 40) nav.classList.add('is-scrolled'); else nav.classList.remove('is-scrolled');
    }, { passive: true });

    var burger = document.getElementById('navBurger');
    var mobile = document.getElementById('mobileMenu');
    function closeMobile() { mobile.classList.remove('is-open'); document.body.style.overflow = ''; }
    burger.addEventListener('click', function () { mobile.classList.add('is-open'); document.body.style.overflow = 'hidden'; });
    document.getElementById('mobileClose').addEventListener('click', closeMobile);
    mobile.querySelectorAll('a[data-nav-link]').forEach(function (a) { a.addEventListener('click', closeMobile); });

    var sections = NAV_LINKS.map(function (l) { return document.querySelector(l.href); }).filter(Boolean);
    var linkMap = {};
    document.querySelectorAll('[data-nav-link]').forEach(function (a) {
      var key = a.getAttribute('href');
      (linkMap[key] = linkMap[key] || []).push(a);
    });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = '#' + entry.target.id;
          document.querySelectorAll('[data-nav-link]').forEach(function (a) { a.classList.remove('active'); });
          (linkMap[id] || []).forEach(function (a) { a.classList.add('active'); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { obs.observe(s); });
  }

  function setupReveal() {
    var items = document.querySelectorAll('.reveal');
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    items.forEach(function (it) { obs.observe(it); });
  }

  function setupBackToTop() {
    var btn = document.getElementById('toTop');
    if (!btn) return;
    btn.innerHTML = Icons.svg('chevronUp', { size: 22 });
    window.addEventListener('scroll', function () {
      if (window.scrollY > 700) btn.classList.add('show'); else btn.classList.remove('show');
    }, { passive: true });
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }

  /* ---------------- boot ---------------- */
  function showLoadError(err) {
    var pre = document.getElementById('preloader');
    if (pre) pre.classList.add('done');
    var main = document.querySelector('main');
    if (main) {
      main.innerHTML = '<div style="min-height:70vh;display:flex;align-items:center;justify-content:center;padding:40px;text-align:center">' +
        '<div style="max-width:440px"><h1 style="font-family:var(--f-display);font-size:26px;color:var(--paper);margin-bottom:14px">Site temporarily unavailable</h1>' +
        '<p style="color:var(--text-dark-dim);font-size:15px">' + escapeHtml((err && err.message) || 'Could not reach the server.') + '</p></div></div>';
    }
  }

  async function boot() {
    var data;
    try {
      data = await LummoraDB.Store.init();
    } catch (err) {
      showLoadError(err);
      return;
    }
    applyTheme(data);
    await renderNav(data);
    await renderHero(data);
    renderStats(data);
    renderAbout(data);
    await renderServices(data);
    renderCapabilities(data);
    await renderGallery(data);
    renderCertifications(data);
    renderTestimonials(data);
    await renderCaseStudies(data);
    renderWhyChooseUs(data);
    renderProcess(data);
    renderTeam(data);
    renderContact(data);
    await renderFooter(data);

    setupNav();
    setupOverlays();
    setupDelegatedClicks();
    setupGalleryFilter();
    setupContactForm();
    setupCounters();
    setupBackToTop();
    setupHeroAnimation(data.hero.animationStyle || 'blueprint');
    setupReveal();

    var pre = document.getElementById('preloader');
    if (pre) pre.classList.add('done');
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
