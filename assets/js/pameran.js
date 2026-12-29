/* pameran/ : the page that shows the exhibitions (29 Dec 2026). Loaded before gerak.js, like beranda.js.
   Two jobs: the names typed here travel to whichever exhibition is opened (this tab's sessionStorage only, the same
   "nawala-imajinasi" set the Ruang Imajinasi uses), and the short silent films play while they are looked at. */
(function () {
  'use strict';
  var d = document, en = d.documentElement.lang === 'en', WA = '6281379211628';
  function $(s) { return d.querySelector(s); }
  function $$(s) { return [].slice.call(d.querySelectorAll(s)); }
  function t(id, e) { return en ? e : id; }

  /* ---------- language ---------- */
  if (en) {
    $$('[data-en]').forEach(function (n) { n.textContent = n.dataset.en; });
    $$('[data-en-alt]').forEach(function (n) { n.alt = n.dataset.enAlt; });
    d.title = 'Nawala exhibitions, invitations your guests can play';
  }
  $$('[data-lang]').forEach(function (b) {
    b.setAttribute('aria-pressed', String((b.dataset.lang === 'en') === en));
    b.addEventListener('click', function () { try { localStorage.setItem('nawala-lang', b.dataset.lang); } catch (e) {} location.search = '?lang=' + b.dataset.lang; });
  });
  if (en) $$('.karya').forEach(function (a) { a.href += '?lang=en'; });

  /* ---------- the names ---------- */
  var fb = $('#f-b'), fg = $('#f-g'), note = $('#kabar');
  function clean(v) { return String(v || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function kept(k) { try { var v = JSON.parse(sessionStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  var set = kept('nawala-imajinasi'), was = kept('nawala-coba');
  fb.value = clean(set.bride || was.b); fg.value = clean(set.groom || was.g);
  function names() {
    var b = clean(fb.value), g = clean(fg.value), s = kept('nawala-imajinasi');
    if (b) s.bride = b; else delete s.bride;
    if (g) s.groom = g; else delete s.groom;
    try {
      if (Object.keys(s).length) sessionStorage.setItem('nawala-imajinasi', JSON.stringify(s)); else sessionStorage.removeItem('nawala-imajinasi');
      if (b || g) sessionStorage.setItem('nawala-coba', JSON.stringify({ b: b, g: g })); else sessionStorage.removeItem('nawala-coba');
    } catch (e) {}
    note.textContent = b && g ? t('Kesembilannya sekarang atas nama ' + b + ' & ' + g + '. Buka satu.', 'All nine are now for ' + b + ' & ' + g + '. Open one.') : t('Tanpa nama pun bisa dibuka, dengan pasangan contoh.', 'They also open without names, with a sample couple.');
    $$('[data-wa]').forEach(function (a) { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent((b && g ? a.dataset.wa.replace(/^Halo Nawala, /, 'Halo Nawala, kami ' + b + ' & ' + g + '. ').replace(/\. (.)/, function (m, c) { return '. ' + c.toUpperCase(); }) : a.dataset.wa)); });
  }
  names();
  [fb, fg].forEach(function (i) { i.addEventListener('input', names); });
  $('#nama').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#nama').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return; e.preventDefault();
    if (e.target === fb && !fg.value) fg.focus(); else { e.target.blur(); $('#karyas').scrollIntoView({ block: 'start' }); }
  });

  var top = $('.top'), down = false;
  addEventListener('scroll', function () { var v = scrollY > 8; if (v !== down) { down = v; top.classList.toggle('is-down', v); } }, { passive: true });

  /* ---------- the films: a film is fetched when its card comes into view and plays only while most of it is on screen.
     On data saver, 2G/3G or reduced motion nothing is fetched and the pictures stay. ---------- */
  var net = navigator.connection || {};
  if (net.saveData || /(^|-)[23]g$/.test(net.effectiveType || '') || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var held = false, btn = $('#jeda'), all = [];
  function run(f) {
    if (held || d.hidden || !f.seen) { if (f.v) f.v.pause(); return; }
    if (!f.v) {
      var v = f.v = d.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.disablePictureInPicture = true; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true');
      v.addEventListener('playing', function () { f.el.classList.add('is-main'); }, { once: true });
      v.src = f.el.dataset.film; f.el.appendChild(v);
    }
    var p = f.v.play(); if (p) p.catch(function () {});
  }
  function every() { all.forEach(run); }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var f = all[+e.target.dataset.i]; f.seen = e.intersectionRatio >= .5; run(f); }); }, { threshold: [0, .5] });
  function start() {
    $$('.karya__film').forEach(function (el, i) { el.dataset.i = i; all.push({ el: el, seen: false, v: null }); io.observe(el); });
    function label() { btn.textContent = held ? t('Putar filmnya', 'Play the films') : t('Jeda filmnya', 'Pause the films'); }
    btn.hidden = false; label(); btn.addEventListener('click', function () { held = !held; label(); every(); });
    d.addEventListener('visibilitychange', every);
  }
  if (d.readyState === 'complete') start(); else addEventListener('load', start);
})();
