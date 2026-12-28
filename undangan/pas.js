/* How a photo sits in its frame (28 Dec 2026, owner: "pictures like this is not fit into the frame ... edit the pic size
   and layout too"). Loaded by both invitation engines, the design editor, the Ruang Imajinasi and the couple's form.
   One small object, kept beside the photos (draft.fit on an order, set.fit in the room, D.fit on the page):
     { at, cover|bride|groom: {x, y, z, s, al, o, f}, g: [{x, y, z}, ...] }
     x, y   which part of the photo shows (0..100)       z   zoom inside the frame (1..3)
     s      size of the frame on the page (.6..1.3)       al  left, centre or right: l | c | r
     o      'atas': the cover photo stands above the names (Klasik)      f   frame shape ('' = the design's own)
   No entry means the default: the upper part of the photo, where faces are. A photo that fills a frame is always cut
   from x/y as its fixed point, so at 0 and at 100 its very edge shows, at any zoom.
   The design editor (sunting.html) keeps the same numbers in design.photos and design.frames; whichever was changed
   last wins (at against design.at), see merge(). */
window.NAWALA_PAS = (function () {
  'use strict';
  var FRAMES = [['oval', 'Oval', 'Oval'], ['lengkung', 'Lengkung', 'Arch'], ['bulat', 'Bulat', 'Circle'], ['kotak', 'Kotak lembut', 'Soft square'], ['utuh', 'Foto utuh', 'Whole photo'], ['polaroid', 'Polaroid', 'Polaroid'],
    ['ganda', 'Cincin ganda', 'Double ring'], ['gerigi', 'Gerigi', 'Scalloped'], ['segi8', 'Segi delapan', 'Octagon'], ['wajik', 'Wajik', 'Diamond'], ['karangan', 'Karangan daun', 'Leaf wreath'],
    ['emas', 'Lengkung emas', 'Gilded arch'], ['perangko', 'Perangko', 'Stamp']];
  var DUNIA = ['oval', 'lengkung', 'bulat', 'kotak', 'utuh'];   /* the shapes a Dunia portrait can take */
  var KEYS = ['cover', 'bride', 'groom'], MUKA = 20, DEKAT = 6;   /* the default height, where faces are; a portrait's head is nearer the top edge */
  function num(v, lo, hi, dflt) { v = v === null || v === '' ? NaN : Number(v); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : dflt; }
  function muka(k) { return k === 'bride' || k === 'groom' ? DEKAT : MUKA; }
  function crop(e, k) { return { x: num(e.x, 0, 100, 50), y: num(e.y, 0, 100, muka(k)), z: num(e.z, 1, 3, 1) }; }
  function entry(e, k) {
    e = e && typeof e === 'object' ? e : {};
    var o = crop(e, k); o.s = num(e.s, .6, 1.3, 1); o.al = e.al === 'l' || e.al === 'r' ? e.al : 'c'; o.o = e.o === 'atas' ? 'atas' : '';
    o.f = FRAMES.some(function (f) { return f[0] === e.f; }) ? e.f : '';
    return o;
  }
  function norm(v) {
    v = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    var o = { at: typeof v.at === 'string' ? v.at.slice(0, 40) : '', g: [] };
    KEYS.forEach(function (k) { if (v[k] && typeof v[k] === 'object') o[k] = entry(v[k], k); });
    if (Array.isArray(v.g)) o.g = v.g.slice(0, 8).map(function (e) { return e && typeof e === 'object' ? crop(e) : null; });
    return o;
  }
  function get(fit, key) { var m = /^g(\d)$/.exec(key); return m ? crop((fit && fit.g || [])[+m[1]] || {}) : entry(fit && fit[key], key); }
  function put(fit, key, patch) {
    var m = /^g(\d)$/.exec(key), v = Object.assign(get(fit, key), patch);
    if (m) { fit.g = fit.g || []; while (fit.g.length < +m[1]) fit.g.push(null); fit.g[+m[1]] = crop(v); } else fit[key] = entry(v, key);
    fit.at = new Date().toISOString();
    return fit;
  }
  /* another photo in the same place: its frame stays, what showed of the old photo is forgotten */
  function lupa(fit, key) {
    if (!fit) return;
    if (key === 'galeri') fit.g = []; else if (/^g\d$/.test(key)) { if (fit.g) fit.g[+key.charAt(1)] = null; } else if (fit[key]) put(fit, key, { x: 50, y: muka(key), z: 1 });
  }

  /* the layout (never the crop: that belongs to a photo) in a link: c-120-l-atas-oval_b-90-c--  */
  var SHORT = { c: 'cover', b: 'bride', g: 'groom' };
  function kode(fit) {
    return Object.keys(SHORT).map(function (k) {
      var e = get(fit, SHORT[k]); if (e.s === 1 && e.al === 'c' && !e.o && !e.f) return '';
      return [k, Math.round(e.s * 100), e.al, e.o, e.f].join('-');
    }).filter(Boolean).join('_');
  }
  function baca(code, fit) {
    String(code || '').slice(0, 120).split('_').forEach(function (p) {
      var m = /^([cbg])-(\d{2,3})-([lcr])-(atas)?-([a-z0-9]*)$/.exec(p); if (m) put(fit, SHORT[m[1]], { s: m[2] / 100, al: m[3], o: m[4] || '', f: m[5] });
    });
    return fit;
  }
  /* the same in words, for the order message */
  function kata(fit) {
    var N = { cover: 'berdua', bride: 'mempelai wanita', groom: 'mempelai pria' };
    return KEYS.map(function (k) {
      var e = get(fit, k), w = [];
      if (e.f) w.push('bingkai ' + FRAMES.filter(function (f) { return f[0] === e.f; })[0][1].toLowerCase());
      if (e.s !== 1) w.push('ukuran ' + Math.round(e.s * 100) + '%');
      if (e.al !== 'c') w.push(e.al === 'l' ? 'di kiri' : 'di kanan');
      if (e.o) w.push('di atas nama');
      return w.length ? N[k] + ' ' + w.join(', ') : '';
    }).filter(Boolean).join('; ');
  }

  /* the design with the photo settings of the form laid over it, when those are the newer ones */
  function merge(design, fit) {
    if (!fit || !fit.at || (design && design.at && design.at > fit.at)) return design;
    var d = Object.assign({}, design || {}), f = norm(fit);
    d.photos = Object.assign({}, d.photos); d.frames = Object.assign({}, d.frames);
    KEYS.forEach(function (k) {
      if (!f[k]) return;
      d.photos[k] = Object.assign({}, d.photos[k], f[k]); delete d.photos[k].f;
      if (f[k].f) d.frames[k] = f[k].f; else delete d.frames[k];
    });
    return d;
  }
  /* the other way round, for the form of an order whose photos were last set in the design editor */
  function dari(design, fit) {
    fit = norm(fit);
    if (!design || !design.at || design.at <= fit.at) return fit;
    KEYS.forEach(function (k) {
      var p = (design.photos || {})[k], f = (design.frames || {})[k];
      if (p || f) fit[k] = entry(Object.assign({}, p, { f: f || '' }), k);
    });
    fit.at = design.at;
    return fit;
  }

  /* ---------- On the page ---------- */
  function asli(e, k) { return e.x === 50 && e.y === muka(k) && e.z === 1; }
  /* which part shows now, read from the page */
  function letak(key) {
    var n = el(key), im = n && n.querySelector('img'), p = im && getComputedStyle(im).objectPosition.split(' ').map(parseFloat);
    return p && isFinite(p[0]) && isFinite(p[1]) ? { x: p[0], y: p[1] } : {};
  }
  function img(im, e) {
    im.style.objectPosition = im.style.transformOrigin = e.x + '% ' + e.y + '%';
    im.style.transform = e.z !== 1 || e.r ? 'scale(' + e.z + ') rotate(' + (e.r || 0) + 'deg)' : '';
  }
  /* the frame "Foto utuh" takes the photo's own proportions (nothing is cut), within reason */
  function utuh(box, im) {
    function set() { if (im.naturalWidth) box.style.setProperty('--ar', Math.min(1.8, Math.max(.56, im.naturalWidth / im.naturalHeight)).toFixed(3)); }
    if (im.complete) set(); else im.addEventListener('load', set, { once: true });
  }
  /* a Dunia portrait: a window with the photo in it */
  function bingkai(im, key, cls) {
    var b = document.createElement('span'); b.className = 'pf ' + (cls || ''); b.setAttribute('data-slot', key); b.appendChild(im); utuh(b, im); return b;
  }
  function all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function data() { return window.NAWALA_INVITE || {}; }
  function apply() {
    var D = data(), fit = norm(D.fit);
    if (window.NAWALA_DESIGN) window.NAWALA_DESIGN.apply(D.design);   /* Klasik: the frames belong to the design layer */
    all('.pf').forEach(function (b) {
      var e = get(fit, b.getAttribute('data-slot')), f = DUNIA.indexOf(e.f) > -1 ? e.f : '';
      b.style.setProperty('--fs', e.s); b.setAttribute('data-al', e.al); if (f) b.setAttribute('data-frame', f); else b.removeAttribute('data-frame');
      if (asli(e, b.getAttribute('data-slot'))) b.firstChild.style.objectPosition = b.firstChild.style.transform = ''; else img(b.firstChild, e);   /* untouched: the page's own place */
    });
    var big = document.getElementById('big'), bi = big && big.querySelector('img.ph');
    all('#shots .shot--photo img, #thumbs .shot--photo img').forEach(function (im, i) {
      if (!fit.g[i]) return;
      img(im, fit.g[i]);
      if (bi && im.parentNode.getAttribute('aria-pressed') === 'true') img(bi, fit.g[i]);
    });
  }

  /* ---------- Choosing and moving a photo inside the page (the room's preview, and the form's) ---------- */
  function el(key) {
    var m = /^g(\d)$/.exec(key);
    if (!m) return document.querySelector('.fr.is-photo[data-slot="' + key + '"], .pf[data-slot="' + key + '"]');
    var s = all('#shots .shot--photo, #thumbs .shot--photo')[+m[1]];
    return s && s.closest('#thumbs') ? document.getElementById('big') : s || null;
  }
  function keyOf(t) {
    var f = t.closest('.fr.is-photo, .pf'), s = t.closest('.shot--photo'); if (f) return f.getAttribute('data-slot'); if (!s) return '';
    if (s.id === 'big') { var on = all('#thumbs .shot').findIndex(function (x) { return x.getAttribute('aria-pressed') === 'true'; }); return 'g' + on; }
    return 'g' + all('#shots .shot--photo, #thumbs .shot--photo').indexOf(s);
  }
  var H = null, now = null, node = null, pts = {}, start = null, wt = 0;
  function pilih(key, go) {
    if (node) { node.classList.remove('is-pilih'); node.removeAttribute('tabindex'); }
    pts = {}; start = null; now = key || null; node = null; if (!now) return false;
    var m = /^g(\d)$/.exec(now), th = m && all('#thumbs .shot--photo')[+m[1]], first = el(now); if (!first) return false;
    if (go) { var st = first.closest('.step'); if (st && window.NAWALA_PAGE && window.NAWALA_PAGE.go) window.NAWALA_PAGE.go(st.id); }
    if (th && th.getAttribute('aria-pressed') !== 'true') th.click();
    if (go && !first.closest('.step')) first.scrollIntoView({ block: 'center', behavior: go === 'pelan' ? 'smooth' : 'instant' });
    node = first; node.classList.add('is-pilih'); node.tabIndex = 0;
    return true;
  }
  function value() { return Object.assign(get(norm(eff()), now), letak(now)); }
  /* what the page shows now: in Klasik the design layer may hold the newer numbers */
  function eff() { var D = data(); return dari(D.design, D.fit); }
  function room(e) {   /* how much of the photo lies outside its frame, in px */
    var im = node.querySelector('img'), w = im.offsetWidth, h = im.offsetHeight, k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * e.z;
    return [im.naturalWidth * k - w, im.naturalHeight * k - h];
  }
  function geo() { var p = Object.keys(pts).map(function (k) { return pts[k]; }); return p.length < 2 ? { x: p[0].x, y: p[0].y, d: 0 } : { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, d: Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y) }; }
  function begin() { start = { g: geo(), v: value() }; }
  function move(v, dx, dy, z) {
    var o = { x: v.x, y: v.y, z: +num(z, 1, 3, 1).toFixed(3) }, r = room(o);
    if (r[0] > 1) o.x = +num(v.x - dx / r[0] * 100, 0, 100, 50).toFixed(2);
    if (r[1] > 1) o.y = +num(v.y - dy / r[1] * 100, 0, 100, 50).toFixed(2);
    H.ubah(now, o);
  }
  function edit(h) {
    H = h;
    var st = document.createElement('style');
    st.textContent = '.fr.is-photo,.pf,.shot--photo{cursor:pointer}.is-pilih{outline:3px solid #F27BA6;outline-offset:7px;touch-action:none;cursor:grab!important}.is-pilih:active{cursor:grabbing!important}.is-pilih img{-webkit-user-drag:none;user-select:none;-webkit-user-select:none}#big.is-pilih{outline-offset:3px}';
    document.head.appendChild(st);
    /* a tap on a photo chooses it; nothing else opens from it */
    document.addEventListener('click', function (e) {
      if (!e.isTrusted) return;
      var k = keyOf(e.target); if (!k) return;
      var small = e.target.closest('#thumbs'); if (!small) { e.preventDefault(); e.stopPropagation(); }
      if (k !== now) { if (small) setTimeout(function () { H.pilih(k); }); else H.pilih(k); }
    }, true);
    function mine(e) { return node && node.contains(e.target); }
    document.addEventListener('pointerdown', function (e) {
      if (!mine(e)) return; e.preventDefault(); node.focus({ preventScroll: true });
      pts[e.pointerId] = { x: e.clientX, y: e.clientY }; try { node.setPointerCapture(e.pointerId); } catch (x) {} begin();
    });
    document.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId] || !start) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var g = geo(); move(start.v, g.x - start.g.x, g.y - start.g.y, start.g.d && g.d ? start.v.z * g.d / start.g.d : start.v.z);
    });
    function end(e) { if (!pts[e.pointerId]) return; delete pts[e.pointerId]; if (Object.keys(pts).length) return begin(); start = null; H.usai(); }
    document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
    /* the walk of a Dunia must not take the same finger for a swipe */
    ['touchstart', 'touchmove', 'touchend'].forEach(function (n) { document.addEventListener(n, function (e) { if (mine(e)) e.stopPropagation(); }, { capture: true, passive: true }); });
    document.addEventListener('dragstart', function (e) { if (mine(e)) e.preventDefault(); });
    document.addEventListener('wheel', function (e) {
      if (!mine(e)) return; e.preventDefault(); e.stopPropagation();
      var v = value(); move(v, 0, 0, v.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015))); clearTimeout(wt); wt = setTimeout(H.usai, 300);
    }, { capture: true, passive: false });
    document.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (!d || !mine(e)) return;
      e.preventDefault(); e.stopPropagation(); var v = value(); move(v, d[0], d[1], v.z); H.usai();
    }, true);
  }
  function keys() { return KEYS.filter(el).concat(all('#shots .shot--photo, #thumbs .shot--photo').map(function (x, i) { return 'g' + i; })); }

  /* ?preview=1&atur=1: the couple's form shows its draft here to set the photos: past the envelope, no tools, no menu */
  if (/[?&]preview=1(&|$)/.test(location.search) && /[?&]atur=1(&|$)/.test(location.search) && !window.NAWALA_COBA) {
    window.NAWALA_COBA = { atur: true };
    var hide = document.createElement('style'); hide.textContent = '.gate,.tools,.bar{display:none!important}'; document.head.appendChild(hide);
  }

  return { FRAMES: FRAMES, DUNIA: DUNIA, muka: muka, norm: norm, get: get, put: put, lupa: lupa, kode: kode, baca: baca, kata: kata, merge: merge, dari: dari, img: img, utuh: utuh, bingkai: bingkai, apply: apply, edit: edit, pilih: pilih, keys: keys, letak: letak, asli: asli };
})();
