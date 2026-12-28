/* The design dial (28 Dec 2026, after a reference reel of the owner's): cards stand on the rim of a wheel and turn past a
   marker, one notch per design, round and round. Drag or swipe sideways (up and down stays with the page), sideways wheel, arrow keys, the two
   round buttons, or a tap on a card further along. Only the cards in sight exist on screen, and only transform and opacity move.
   NAWALA_PUTARAN(host, { items, at, isi(card, item), nama(item) -> [line, small line], pilih(item) })
   isi() fills a card the first time it comes near; pilih() is called once the wheel has come to rest on another design.
   Sizes come from the style sheet: --pw and --ph (card), --pr (from the rim's centre to the top of a card). */
window.NAWALA_PUTARAN = function (host, o) {
  'use strict';
  var d = document, items = o.items, pos = Math.max(0, items.indexOf(o.at)), goal = pos, chosen = Math.round(pos), v = 0, raf = 0, last = 0, held = null, near = -1, rest = 0, S = null;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function make(tag, cls) { var n = d.createElement(tag); n.className = cls; if (tag === 'button') n.type = 'button'; return n; }
  host.textContent = ''; host.classList.add('ptr');
  var roda = make('div', 'ptr__roda'), cakram = make('div', 'ptr__cakram'), tanda = make('i', 'ptr__tanda'), kata = make('p', 'ptr__kata'), b1 = d.createElement('b'), s1 = d.createElement('span');
  roda.tabIndex = 0; roda.setAttribute('role', 'slider'); roda.setAttribute('aria-label', o.label); roda.setAttribute('aria-valuemin', 1); roda.setAttribute('aria-valuemax', items.length);
  kata.appendChild(b1); kata.appendChild(s1); host.appendChild(roda); host.appendChild(cakram); host.appendChild(tanda); host.appendChild(kata);
  [-1, 1].forEach(function (k) {
    var b = make('button', 'ptr__geser ptr__geser--' + (k < 0 ? 'l' : 'r')); b.setAttribute('aria-label', o.geser[k < 0 ? 0 : 1]);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (k < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '"/></svg>';
    b.addEventListener('click', function () { to(Math.round(goal) + k); }); host.appendChild(b);
  });
  var arms = items.map(function (it, i) {
    var a = make('div', 'ptr__lengan'), c = make('div', 'ptr__kartu'); a.appendChild(c); a.style.display = 'none'; roda.appendChild(a);
    return { a: a, c: c, on: false, full: false, ticks: [] };
  });
  function size() {
    var cs = getComputedStyle(host), pw = parseFloat(cs.getPropertyValue('--pw')), ph = parseFloat(cs.getPropertyValue('--ph')), pr = parseFloat(cs.getPropertyValue('--pr'));
    if (!host.clientWidth || !pw) return;
    var step = (pw + 9) / (pr - ph); S = { pw: pw, step: step * 180 / Math.PI, px: step * (pr - ph / 2), rim: pr - ph - 12, reach: Math.ceil((host.clientWidth / 2 + pw) / (step * (pr - ph / 2))) };
    arms.forEach(function (x) { x.ticks.forEach(function (t) { t.remove(); }); x.ticks = []; }); draw();
  }
  function ticks(x) {
    for (var k = -2; k <= 2; k++) { var t = make('i', k ? 'ptr__garis' : 'ptr__garis ptr__garis--utama'); t.style.cssText = 'top:' + -S.rim + 'px;transform-origin:50% ' + S.rim + 'px;transform:rotate(' + (k * S.step / 5).toFixed(3) + 'deg)'; x.a.appendChild(t); x.ticks.push(t); }
  }
  var N = items.length;
  function mod(i) { return ((i % N) + N) % N; }
  function draw() {
    if (!S) return;
    var at = mod(Math.round(pos));
    arms.forEach(function (x, i) {
      var off = mod(i - pos + N / 2) - N / 2, far = Math.abs(off), on = far < S.reach + .6;
      if (on !== x.on) { x.on = on; x.a.style.display = on ? '' : 'none'; }
      if (!on) return;
      if (!x.full) { x.full = true; o.isi(x.c, items[i]); }
      if (!x.ticks.length) ticks(x);
      var k = Math.min(1, far);
      x.a.style.transform = 'rotate(' + (off * S.step).toFixed(3) + 'deg)'; x.a.style.zIndex = 50 - Math.round(far);
      x.c.style.transform = 'translateY(' + (k * 9).toFixed(1) + 'px) scale(' + (1 - k * .07).toFixed(3) + ')'; x.c.style.opacity = (1 - k * .32).toFixed(2);
    });
    if (at !== near) {
      near = at; var w = o.nama(items[at]); b1.textContent = w[0]; s1.textContent = w[1];
      roda.setAttribute('aria-valuenow', at + 1); roda.setAttribute('aria-valuetext', w.join(', '));
      arms.forEach(function (x, i) { x.c.classList.toggle('is-depan', i === at); });
    }
  }
  function tick(now) {
    var dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
    if (!held) { v += ((goal - pos) * 150 - v * 23) * dt; pos += v * dt; }
    draw();
    if (!held && Math.abs(goal - pos) < .002 && Math.abs(v) < .02) { pos = goal; v = 0; raf = 0; draw(); return; }
    raf = requestAnimationFrame(tick);
  }
  function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function settle() { clearTimeout(rest); rest = setTimeout(function () { var i = mod(Math.round(goal)); if (!held && i !== chosen) { chosen = i; o.pilih(items[i]); } }, 420); }
  function to(i) { goal = i; if (calm) { pos = goal; draw(); } else run(); settle(); }

  roda.addEventListener('pointerdown', function (e) { if (e.button || !S) return; clearTimeout(rest); held = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos, t: e.timeStamp, lx: e.clientX, v: 0, moved: false }; v = 0; });
  roda.addEventListener('pointermove', function (e) {
    if (!held || e.pointerId !== held.id) return;
    var dx = e.clientX - held.x;
    if (!held.moved) { if (Math.abs(dx) < 7) return; held.moved = true; held.x = e.clientX; dx = 0; try { roda.setPointerCapture(e.pointerId); } catch (err) {} host.classList.add('is-tarik'); }
    var dt = Math.max(1, e.timeStamp - held.t); held.v = held.v * .6 + (-(e.clientX - held.lx) / S.px / dt * 1000) * .4; held.t = e.timeStamp; held.lx = e.clientX;
    pos = held.from - dx / S.px; run();
  });
  function up(e) {
    if (!held || e.pointerId !== held.id) return;
    var h = held; held = null; host.classList.remove('is-tarik');
    if (h.moved) { v = e.timeStamp - h.t > 90 ? 0 : h.v; to(Math.round(pos + Math.max(-4, Math.min(4, v * .22)))); return; }
    if (e.type === 'pointercancel') return to(Math.round(pos));
    var r = roda.getBoundingClientRect(), i = Math.round(pos + (e.clientX - r.left - r.width / 2) / S.px);
    var same = i === Math.round(pos); to(i); if (same && o.ketuk) o.ketuk(items[mod(i)]);
  }
  roda.addEventListener('pointerup', up); roda.addEventListener('pointercancel', up);
  roda.addEventListener('dragstart', function (e) { e.preventDefault(); });
  roda.addEventListener('keydown', function (e) {
    var k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
    if (k) { e.preventDefault(); to(Math.round(goal) + k); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); to(e.key === 'End' ? N - 1 : 0); }
    else if (e.key === 'Enter' && o.ketuk) o.ketuk(items[mod(Math.round(goal))]);
  });
  var roll = 0;
  roda.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); roll += e.deltaX;
    if (Math.abs(roll) > 46) { to(Math.round(goal) + (roll > 0 ? 1 : -1)); roll = 0; }
  }, { passive: false });
  if (window.ResizeObserver) new ResizeObserver(size).observe(host); else addEventListener('resize', size);
  size();
  return { segar: function () { arms.forEach(function (x, i) { if (x.full) o.isi(x.c, items[i]); }); near = -1; draw(); } };
};
