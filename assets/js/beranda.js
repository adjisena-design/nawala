/* Nawala home page (reset of 10 Dec 2026). Loaded before gerak.js (the motion kit), because the language has to be
   in place before headings are split into lines.
   The one action: a couple types two names and lands in the Ruang Imajinasi (undangan/coba.html) with them filled in.
   The names travel in this tab's sessionStorage: "nawala-imajinasi" (the Imagination Room's own set, read by
   undangan/coba.html and undangan/imajinasi.js) and "nawala-coba". Nothing is sent anywhere. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, WA = '6281379211628';
  var en = root.lang === 'en';
  function $(s, el) { return (el || d).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }

  /* ---------- language: Indonesian in the page, English in data-en; a change reloads ---------- */
  if (en) {
    $$('[data-en]').forEach(function (el) { el.textContent = el.getAttribute('data-en'); });
    d.title = 'Nawala, a digital wedding invitation that feels like you';
    $$('#f-b, #f-g').forEach(function (i) { i.setAttribute('lang', 'en'); });
  }
  $$('[data-lang]').forEach(function (b) {
    b.setAttribute('aria-pressed', String((b.getAttribute('data-lang') === 'en') === en));
    b.addEventListener('click', function () {
      try { localStorage.setItem('nawala-lang', b.getAttribute('data-lang')); } catch (e) {}
      location.href = location.pathname + (b.getAttribute('data-lang') === 'en' ? '?lang=en' : '?lang=id');
    });
  });

  /* ---------- the names ---------- */
  var fb = $('#f-b'), fg = $('#f-g'), pb = $('#p-b'), pg = $('#p-g'), names = $('.phone__names'), form = $('#coba');
  function clean(v) { return String(v || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function read() { return { b: clean(fb.value), g: clean(fg.value) }; }
  var beat = 0;
  function paint() {
    var n = read();
    pb.textContent = n.b || 'Laras';
    pg.textContent = n.g || 'Bima';
    $('#t-b').textContent = n.b || 'Laras'; $('#t-g').textContent = n.g || 'Bima';
    if (window.NAWALA_TAMAN) NAWALA_TAMAN.nama(n.b + n.g);          /* one flower per letter on both arches */
    if (window.NAWALA_PESTA) NAWALA_PESTA.nama(n.b, n.g);           /* the welcome sign */
    if (window.NAWALA_GANTUNG) NAWALA_GANTUNG.nama(n.b, n.g);       /* and their names on every card */
    names.style.fontSize = ''; [pb, pg].forEach(function (n) { n.style.cssText = 'white-space:nowrap;max-width:none'; });
    var k = names.clientWidth / Math.max(pb.offsetWidth, pg.offsetWidth, 1);   /* a long name gets smaller, never breaks */
    if (k < 1) names.style.fontSize = (parseFloat(getComputedStyle(names).fontSize) * k).toFixed(1) + 'px';
    names.classList.remove('is-ganti'); clearTimeout(beat);
    beat = setTimeout(function () { void names.offsetWidth; names.classList.add('is-ganti'); }, 260);
  }
  function keep() {
    var n = read();
    try {
      if (n.b || n.g) {
        var old = null; try { old = JSON.parse(sessionStorage.getItem('nawala-imajinasi') || 'null'); } catch (e) {}
        var set = old && typeof old === 'object' ? old : {};
        if (n.b) set.bride = n.b; if (n.g) set.groom = n.g;
        sessionStorage.setItem('nawala-imajinasi', JSON.stringify(set));
      }
      sessionStorage.setItem('nawala-coba', JSON.stringify(n));
    } catch (e) {}
    return n;
  }
  try {
    var was = JSON.parse(sessionStorage.getItem('nawala-coba') || 'null');
    if (was) { if (was.b) fb.value = was.b; if (was.g) fg.value = was.g; }
  } catch (e) {}
  var hero = $('#hero'), arch = $('#gapura'), wide = matchMedia('(min-width: 900px)');
  function met() {   /* on wide screens the phone, and the arch around it, wait for the first letter */
    var on = !!(fb.value.trim() || fg.value.trim()); hero.classList.toggle('is-nama', on);
    if (window.NAWALA_TAMAN) NAWALA_TAMAN.tahan(arch, wide.matches && !on);
  }
  paint(); met();
  [fb, fg].forEach(function (i) { i.addEventListener('input', function () { paint(); met(); }); });
  fb.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !fg.value) { e.preventDefault(); fg.focus(); } });

  /* the button opens the first design; a card opens its own. Both carry the names. */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    keep();
    location.href = $('.kd').getAttribute('href') + (en ? '&lang=en' : '');
  });
  if (window.NAWALA_GANTUNG) $$('.gantung').forEach(NAWALA_GANTUNG.lihat);
  $$('.kd').forEach(function (a) {
    a.addEventListener('click', function () { keep(); if (en) a.href = a.getAttribute('href').replace(/&lang=en$/, '') + '&lang=en'; });
  });
  $$('[data-fokus]').forEach(function (a) {
    a.addEventListener('click', function () { setTimeout(function () { try { fb.focus({ preventScroll: true }); } catch (e) { fb.focus(); } }, 650); });
  });

  /* ---------- WhatsApp: every link ends in a written message, with the names when we have them ---------- */
  function wa() {
    var n = read(), who = n.b && n.g ? ' Kami ' + n.b + ' & ' + n.g + '.' : '';
    $$('[data-wa]').forEach(function (a) {
      a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(a.getAttribute('data-wa') + who);
    });
  }
  wa(); [fb, fg].forEach(function (i) { i.addEventListener('change', wa); });

  /* ---------- questions: all motion is in CSS, this only flips the state ---------- */
  $$('[data-panel]').forEach(function (panel) {
    var btn = $('.panel-toggle', panel);
    btn.addEventListener('click', function () {
      var open = !panel.hasAttribute('data-open'), stack = panel.closest('[data-single]');
      if (open && stack) $$('[data-panel][data-open]', stack).forEach(function (p) { p.removeAttribute('data-open'); $('.panel-toggle', p).setAttribute('aria-expanded', 'false'); });
      panel.toggleAttribute('data-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- small things ---------- */
  var top = $('.top'), down = false;
  addEventListener('scroll', function () { var v = scrollY > 8; if (v !== down) { down = v; top.classList.toggle('is-down', v); } }, { passive: true });

  /* ---------- the film behind the hero: fetched only once the page itself is ready, one file for the width at hand;
     never on data saver, 2G/3G or reduced motion (the still picture stays); stops while off screen ---------- */
  (function () {
    var box = $('#film'), v = box && $('video', box), btn = $('#film-jeda'), net = navigator.connection || {};
    if (!v || net.saveData || /(^|-)[23]g$/.test(net.effectiveType || '') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var held = false, seen = true;
    function label() { var k = held ? 'putar' : 'jeda'; btn.classList.toggle('is-jeda', held); btn.setAttribute('aria-label', btn.getAttribute('data-' + k + (en ? '-en' : ''))); }
    function run() { if (held || !seen || d.hidden) v.pause(); else { var p = v.play(); if (p) p.catch(function () {}); } }
    function start() {
      v.muted = true;
      v.src = v.getAttribute(matchMedia('(min-width: 900px)').matches ? 'data-lebar' : 'data-hp');
      v.addEventListener('playing', function () { box.classList.add('is-main'); btn.hidden = false; label(); }, { once: true });
      new IntersectionObserver(function (e) { seen = e[0].isIntersecting; run(); }).observe(box);
      d.addEventListener('visibilitychange', run);
      btn.addEventListener('click', function () { held = !held; label(); run(); });
    }
    if (d.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', function () { setTimeout(start, 300); });
  })();

  /* the phone leans a little toward the pointer on desktop (transform only; never on touch or reduced motion) */
  var phone = $('#phone');
  if (phone && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    addEventListener('pointermove', function (e) {
      var x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
      phone.style.transform = 'perspective(1200px) rotateY(' + (x * -9).toFixed(2) + 'deg) rotateX(' + (y * 6).toFixed(2) + 'deg)';
    }, { passive: true });
  }
})();
