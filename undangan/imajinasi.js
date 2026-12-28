/* Ruang Imajinasi, the part inside a sample invitation (rebuilt 26 Dec 2026; the room itself is undangan/coba.html).
   The visitor's own things live in this tab's sessionStorage under "nawala-imajinasi":
     { bride, groom, date, photos: {cover, bride, groom, gallery[]}, font, pal, amplop, fit }
   and the sample couple they picked under "nawala-pasangan". Nothing is sent anywhere.
   Loaded right after live.js, before the engine, on samples only. It
   - puts one of the two sample couples into the couple file, in the attire that suits the theme (pasangan.js), unless
     the visitor has photos of their own; names typed without photos keep the sample couple's pictures;
   - lays the visitor's names, date, photos, letter style and colour over it;
   - with ?coba=1 (the live preview inside the room) opens past the envelope, hides the tools and answers the room
     through window.NAWALA_COBA: names(), style(), where(), go(), picture(),
     and for the opening amplop(), tutup(), masuk(); fit() moves the photos (pas.js, loaded after this file).
   ?still=1 (the bake of a theme's own picture) shows no couple. */
(function () {
  'use strict';
  var D = window.NAWALA_INVITE, KEY = 'nawala-imajinasi';
  if (!D || !D.sample || window.NAWALA_LIVE || /[?&](u|preview)=/.test(location.search)) return;
  var set = null;
  try { set = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { set = null; }

  /* ---------- the sample couple, when the visitor has put in nothing of their own ---------- */
  var PS = window.NAWALA_PASANGAN, DASAR0 = /dasar\.html$/.test(location.pathname), pair = null, picked = null;
  function slugNow() {
    var q = ''; try { q = (new URLSearchParams(location.search).get('tema') || '').toLowerCase(); } catch (e) {}
    return q || (DASAR0 ? (D.dasarTheme || 'putih-klasik') : (D.theme || 'umum'));
  }
  if (PS && !/[?&]still=1(&|$)/.test(location.search)) {
    try { picked = sessionStorage.getItem(PS.KEY); } catch (e) { picked = null; }
    if (!PS.sets[picked]) picked = null;
    /* names typed on the home page come without photos: the sample couple's pictures stay, the names are replaced below */
    var bare = set && !(set.photos && Object.keys(set.photos).length);
    if (!set || bare) { pair = picked || PS.match(slugNow()); if (!PS.fill(D, pair, slugNow())) pair = null; }
  }

  /* ---------- merge, before the engine reads the couple file ---------- */
  function okData(u) { return typeof u === 'string' && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+\/=]+$/.test(u); }
  var own = { b: D.bride.short, bf: D.bride.full, g: D.groom.short, gf: D.groom.full, bp: D.bride.parents, gp: D.groom.parents };   /* the sample names, for an emptied box */
  /* under the visitor's own name never stand the sample's invented parents */
  var KIN = { bride: ['Putri Bapak (nama ayah) dan Ibu (nama ibu)', "Daughter of (father's name) and (mother's name)"], groom: ['Putra Bapak (nama ayah) dan Ibu (nama ibu)', "Son of (father's name) and (mother's name)"] };
  if (set) {
    window.NAWALA_IMAJINASI = true;
    var b = set.bride && String(set.bride).trim(), g = set.groom && String(set.groom).trim();
    if (b) D.bride = Object.assign({}, D.bride, { short: b.slice(0, 24), full: b.slice(0, 60), parents: KIN.bride });
    if (g) D.groom = Object.assign({}, D.groom, { short: g.slice(0, 24), full: g.slice(0, 60), parents: KIN.groom });
    if (/^\d{4}-\d{2}-\d{2}$/.test(set.date || '')) D.date = set.date;
    if (/^[a-z]+(\.[a-z]+){3}$/.test(set.amplop || '')) D.amplop = set.amplop;   /* the sealed envelope (amplop.js) */
    if (set.fit && typeof set.fit === 'object') D.fit = set.fit;   /* size, place and crop of the photos (pas.js) */
    var P = set.photos || {}, ph = {};
    ['cover', 'bride', 'groom', 'side'].forEach(function (k) { if (okData(P[k])) ph[k] = P[k]; });
    var gal = (P.gallery || []).filter(okData).slice(0, 6);
    if (gal.length) ph.gallery = gal;
    /* one or two photos are enough to see the design: an empty place borrows another of the visitor's own */
    var any = ph.cover || ph.bride || ph.groom || gal[0];
    if (any) {
      ph.cover = ph.cover || gal[0] || any; ph.bride = ph.bride || ph.cover; ph.groom = ph.groom || ph.cover;
      if (!gal.length) ph.gallery = [ph.cover, ph.bride, ph.groom].filter(function (u, k, l) { return l.indexOf(u) === k; });
    }
    D.photos = Object.assign({}, D.photos || {}, ph);
  }

  /* ---------- letter style and colour ---------- */
  var d = document, root = d.documentElement, ROOM = /[?&]coba=1(&|$)/.test(location.search);
  function en() { return root.lang === 'en'; }
  function t(id, e) { return en() ? e : id; }
  var PAL_VARS = ['--main', '--main-rgb', '--accent', '--accent-rgb', '--accent-soft', '--accent-wash', '--paper', '--paper-2', '--mist', '--deep'];
  function rgb(h) { return [1, 3, 5].map(function (k) { return parseInt(h.slice(k, k + 2), 16); }); }
  function mix(h, to, k) { var a = rgb(h), b = rgb(to); return '#' + a.map(function (v, n) { return ('0' + Math.round(v + (b[n] - v) * k).toString(16)).slice(-2); }).join(''); }
  /* pal is "main-accent", two hex colours without the hash; the lighter tones are mixed from them. Klasik designs only. */
  function colours(pal) {
    PAL_VARS.forEach(function (k) { root.style.removeProperty(k); });
    var m = /^([0-9a-f]{6})-([0-9a-f]{6})$/i.exec(pal || ''); if (!m || !DASAR0) return;
    var c = '#' + m[1], a = '#' + m[2], v = [c, rgb(c).join(','), a, rgb(a).join(','), mix(a, '#ffffff', .5), mix(a, '#ffffff', .82), mix(a, '#ffffff', .96), mix(a, '#ffffff', .9), mix(a, '#ffffff', .9), mix(c, '#000000', .35)];
    PAL_VARS.forEach(function (k, n) { root.style.setProperty(k, v[n]); });
  }
  function fontOk(f) { return typeof f === 'string' && /^[a-z-]{3,30}$/.test(f); }
  function letters(f) {
    if (DASAR0) {   /* the design layer already knows the faces */
      D.design = fontOk(f) ? { font: { judul: f } } : undefined;
      if (window.NAWALA_DESIGN && window.NAWALA_PAGE) window.NAWALA_PAS.apply();
      return;
    }
    if (!fontOk(f)) return root.style.removeProperty('--display');
    if (!d.getElementById('imj-' + f)) {
      var st = d.createElement('style'); st.id = 'imj-' + f;
      st.textContent = '@font-face{font-family:"nw-' + f + '";src:url("../assets/fonts/ed/' + f + '.woff2") format("woff2");font-display:swap}';
      d.head.appendChild(st);
    }
    root.style.setProperty('--display', '"nw-' + f + '",Georgia,serif');
  }
  function style(f, pal) { letters(f); colours(pal); if (window.NAWALA_MUAT) window.NAWALA_MUAT(); }
  if (set) style(set.font, set.pal);

  /* ---------- the picture: the cover with the couple's names, date and Nawala's watermark ---------- */
  function load(src) { return new Promise(function (ok) { if (!src) return ok(null); var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = src; }); }
  function plateUrl() {
    var el = d.querySelector('.backdrop') || d.querySelector('.gate__plate') || d.querySelector('.world');
    var m = el && getComputedStyle(el).backgroundImage.match(/url\("?([^")]+)"?\)/);
    return m ? m[1] : '';
  }
  function cover(c, im, x, y, w, h, key) {   /* key: a photo is cut the way the couple set it */
    var e = key ? window.NAWALA_PAS.get(D.fit, key) : { x: 50, y: 50, z: 1 };
    var k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * e.z, iw = im.naturalWidth * k, ih = im.naturalHeight * k;
    c.drawImage(im, x + (w - iw) * e.x / 100, y + (h - ih) * e.y / 100, iw, ih);
  }
  function picture() {
    var P = D.photos || {}, W = 1080, H = 1920, cv = d.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    return Promise.all([load(plateUrl()), load(P.cover || P.side || (P.gallery || [])[0] || ''), load(P.bride), load(P.groom)]).then(function (im) {
      c.fillStyle = '#FBF6F1'; c.fillRect(0, 0, W, H);
      if (im[0]) cover(c, im[0], 0, 0, W, H);
      c.fillStyle = 'rgba(255,253,251,.35)'; c.fillRect(0, 0, W, H);
      /* the photo in an arch */
      var px = 150, py = 470, pw = 780, ph = 900;
      c.save(); c.beginPath(); c.moveTo(px, py + pw / 2); c.arc(px + pw / 2, py + pw / 2, pw / 2, Math.PI, 0); c.lineTo(px + pw, py + ph); c.lineTo(px, py + ph); c.closePath();
      c.fillStyle = '#fff'; c.shadowColor = 'rgba(60,20,40,.35)'; c.shadowBlur = 40; c.fill(); c.shadowBlur = 0; c.clip();
      if (im[1]) cover(c, im[1], px, py, pw, ph, 'cover');
      else if (im[2] && im[3]) { cover(c, im[2], px, py, pw / 2, ph, 'bride'); cover(c, im[3], px + pw / 2, py, pw / 2, ph, 'groom'); }
      else if (im[0]) cover(c, im[0], px, py, pw, ph);
      c.restore();
      c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.moveTo(px, py + pw / 2); c.arc(px + pw / 2, py + pw / 2, pw / 2, Math.PI, 0); c.lineTo(px + pw, py + ph); c.lineTo(px, py + ph); c.closePath(); c.stroke();
      /* names and date */
      var g = c.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, 'rgba(255,253,251,.92)'); g.addColorStop(1, 'rgba(255,253,251,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 470);
      var g2 = c.createLinearGradient(0, 1380, 0, H); g2.addColorStop(0, 'rgba(255,253,251,0)'); g2.addColorStop(.35, 'rgba(255,253,251,.9)'); c.fillStyle = g2; c.fillRect(0, 1380, W, H - 1380);
      c.textAlign = 'center'; c.fillStyle = '#3A3035';
      c.font = '600 44px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText(t('Undangan pernikahan', 'The wedding of'), W / 2, 150);
      c.font = '600 112px Fraunces, Georgia, serif'; c.fillText(D.bride.short + ' & ' + D.groom.short, W / 2, 300, W - 120);
      var dt = new Date(D.date + 'T00:00:00');
      var ds = isNaN(dt) ? '' : dt.toLocaleDateString(en() ? 'en-GB' : 'id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      c.font = '500 46px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillText(ds, W / 2, 390);
      c.font = '700 40px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillStyle = '#8E2F52'; c.fillText(t('Dibuat di Ruang Imajinasi Nawala', 'Made in the Nawala Imagination Room'), W / 2, 1560);
      c.font = '600 54px Fraunces, Georgia, serif'; c.fillText('nawalainvite.com', W / 2, 1650);
      c.font = '500 34px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillStyle = 'rgba(58,48,53,.75)'; c.fillText(t('Contoh, bukan undangan resmi', 'A preview, not an official invitation'), W / 2, 1720);
      /* the watermark across the picture */
      c.save(); c.translate(W / 2, H / 2); c.rotate(-Math.PI / 7); c.font = '700 64px "Plus Jakarta Sans", system-ui, sans-serif'; c.fillStyle = 'rgba(255,255,255,.34)';
      for (var y = -1300; y < 1300; y += 260) for (var x = -1300; x < 1300; x += 700) c.fillText('nawalainvite.com', x, y);
      c.restore();
      return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', .9); });
    });
  }

  /* ---------- answering the room ---------- */
  function names(b, g) {
    b = String(b || '').trim().slice(0, 24); g = String(g || '').trim().slice(0, 24);
    D.bride.short = b || own.b; D.bride.full = b || own.bf; D.groom.short = g || own.g; D.groom.full = g || own.gf;
    D.bride.parents = b ? KIN.bride : own.bp; D.groom.parents = g ? KIN.groom : own.gp;
    Array.prototype.forEach.call(d.querySelectorAll('[data-f]'), function (el) {
      var m = /^(bride|groom)\.(short|full|parents)$/.exec(el.getAttribute('data-f')); if (!m) return;
      var v = D[m[1]][m[2]], two = Array.isArray(v);
      el.setAttribute('data-id', two ? v[0] : v); el.setAttribute('data-en', two ? v[1] : v); el.textContent = two ? t(v[0], v[1]) : v;
    });
    if (window.NAWALA_AMPLOP) window.NAWALA_AMPLOP.pasang(D.amplop);   /* the initials on the seal */
    if (window.NAWALA_MUAT) window.NAWALA_MUAT();
  }
  if (ROOM) {
    var hide = d.createElement('style'); hide.textContent = 'html:not(.is-tutup) .gate,.tools{display:none!important}.is-tutup .bar{visibility:hidden}@media (prefers-reduced-motion:no-preference){.is-tutup .gate:not(.is-gone){animation:tutup .45s ease both}}@keyframes tutup{from{opacity:0}}'; d.head.appendChild(hide);
    window.NAWALA_COBA = {
      names: names, style: style, picture: picture,
      fit: function (v) { D.fit = v; window.NAWALA_PAS.apply(); },
      /* the envelope: change it (pt: where the colour lands), show it closed, go past it. A tap on it opens it for real;
         onMasuk is called once the guest is inside. */
      amplop: function (kode, pt) { D.amplop = kode; if (window.NAWALA_AMPLOP) window.NAWALA_AMPLOP.pasang(kode, pt); if (window.NAWALA_MUAT) window.NAWALA_MUAT(); },
      tutup: function () { if (root.classList.contains('is-tutup') || !window.NAWALA_PAGE) return; window.NAWALA_PAGE.replay(); root.classList.add('is-tutup'); if (window.NAWALA_MUAT) window.NAWALA_MUAT(); },
      masuk: function () { if (!root.classList.contains('is-tutup')) return; window.NAWALA_PAGE.inside(); root.classList.remove('is-tutup'); },
      onMasuk: null,
      where: function () { return DASAR0 ? String(Math.round(window.scrollY)) : (window.NAWALA_PAGE ? window.NAWALA_PAGE.step() : ''); },
      /* a place is a scroll position (Klasik) or a step (Dunia), or the id of a part in either */
      go: function (p, soft) {
        if (!DASAR0) return window.NAWALA_PAGE && window.NAWALA_PAGE.go(p);
        var y = /^\d+$/.test(p) ? +p : 0, el = /^\d+$/.test(p) ? null : d.getElementById(p);
        if (el) y = el.getBoundingClientRect().top + window.scrollY - 12;
        window.scrollTo({ top: y, behavior: soft ? 'smooth' : 'instant' });
      }
    };
  }

  function start() {
    if (ROOM) new MutationObserver(function () {
      if (!root.classList.contains('is-tutup') || !root.classList.contains('is-inside')) return;
      setTimeout(function () { if (root.classList.contains('is-inside')) root.classList.remove('is-tutup'); }, 1000);   /* the fade is over */
      if (window.NAWALA_COBA.onMasuk) window.NAWALA_COBA.onMasuk();
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
    /* Dasar's review sheet changes the theme without a reload: when the attire that suits the new theme is another
       one (and the visitor has not picked a couple themselves), open that theme afresh so couple and theme agree */
    if (PS && pair && DASAR0) {
      var was = slugNow();
      new MutationObserver(function () {
        var now = d.documentElement.getAttribute('data-theme');
        if (!now || now === was) return;
        /* same attire and the same kind of cover (drawn couple or not): nothing to change */
        if ((picked || PS.match(now) === pair) && PS.drawn(now) === PS.drawn(was)) { was = now; return; }
        var q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
        q.set('tema', now); q.delete('imajinasi');
        location.replace(location.pathname + '?' + q.toString() + location.hash);
      }).observe(d.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();
})();
