/* Design cards that carry the couple's own names and hang from a jasmine line (31 Dec 2026). Shared by the home page and tema/.
   NAWALA_GANTUNG.nama(b, g) writes the names on every card on the page and keeps them for cards made later;
   .buat(o) makes the inside of a card; .lihat(li) lets a card swing. The pictures are the clean cards of tools/kartu.py. */
window.NAWALA_GANTUNG = (function () {
  'use strict';
  var d = document, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, B = 'Laras', G = 'Bima', set = [], raf = 0, last = 0, wind = 0, y0 = scrollY;
  function clean(v) { return String(v || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function write(n) { var b = n.children; b[0].textContent = B; b[2].textContent = G; n.style.setProperty('--n', Math.max(B.length, G.length, 5)); }
  function names(b, g) { B = clean(b) || 'Laras'; G = clean(g) || 'Bima'; Array.prototype.forEach.call(d.querySelectorAll('.kd__nama'), write); }
  function make(ink, src, lazy) {
    var g = d.createElement('span'), im = new Image(), n = d.createElement('span'); g.className = 'kd__gbr'; n.className = 'kd__nama'; if (ink) n.style.setProperty('--tinta', ink);
    if (lazy) im.loading = 'lazy'; im.decoding = 'async'; im.width = 300; im.height = 534; im.alt = ''; im.src = src;
    ['b', 'i', 'b'].forEach(function (t) { n.appendChild(d.createElement(t)); }); n.children[1].textContent = '&'; write(n); g.appendChild(im); g.appendChild(n); return g;
  }
  /* swing: one spring per card on screen, pushed by the scroll and by the pointer passing over */
  function tick(now) {
    var dt = Math.min(.04, (now - last) / 1000 || .016), live = 0; last = now; wind *= Math.pow(.03, dt);
    set.forEach(function (s) { if (!s.on) return; s.v += (wind * s.k * 60 - s.a * 46 - s.v * 3.4) * dt; s.a = Math.max(-3, Math.min(3, s.a + s.v * dt)); live += Math.abs(s.a) + Math.abs(s.v); s.n.style.rotate = s.a.toFixed(2) + 'deg'; });
    raf = live > .05 || Math.abs(wind) > .02 ? requestAnimationFrame(tick) : 0;
  }
  function run() { if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  var io = window.IntersectionObserver && !calm ? new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.ayun.on = e.isIntersecting; }); }) : null;
  function watch(li) {
    if (!io) return; var n = li.querySelector('.kd'), s = li.ayun = { n: n, a: 0, v: 0, k: (set.length % 2 ? 1 : -1) * (.7 + set.length * .37 % .6), on: false }; set.push(s); io.observe(li);
    li.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; var r = li.getBoundingClientRect(); s.v += e.clientX < r.left + r.width / 2 ? 13 : -13; run(); });
  }
  if (!calm) addEventListener('scroll', function () { var y = scrollY; wind = Math.max(-2.2, Math.min(2.2, wind + (y - y0) * .012)); y0 = y; run(); }, { passive: true });
  return { nama: names, buat: make, lihat: watch, kosong: function () { set.forEach(function (s) { io && io.unobserve(s.n.parentNode); }); set = []; }, siapa: function () { return { b: B, g: G }; } };
})();
