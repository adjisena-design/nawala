/* The garden (31 Dec 2026): decoration that grows as the page is walked and answers the hand.
   Every plant is a <div data-taman="..."> with one canvas in it. Stems draw themselves, leaves unfold, and flowers open through
   real frames (a bud filmed to full bloom, assets/img/taman/, baked by tools/taman/aset.py). A plant grows once, the first time
   it is reached, and stays. Leaves and flowers lean away from the pointer or finger and swing with the scroll; a tapped flower
   lets go of petals, closes, and opens again.
   Kinds: tirai (jasmine strands from the top edge), padang (a flower bed along the bottom), sulur (a climber, grows with the
   scroll), rumpun (a bouquet at a corner), gapura (an arch; one flower per letter of the couple's names), mekar (one flower
   that follows the scroll). Attributes: data-sisi (kiri, kanan), data-r (size of a bouquet), data-buka (0 to 1, how far it opens).
   Rules: never in front of words, never catches a tap (pointer-events:none), a canvas is only redrawn while something in it
   moves, everything stands still and fully grown under reduced motion. */
(function () {
  'use strict';
  var d = document, D = window.NAWALA_TAMAN_DATA, me = d.currentScript, BASE = me.src.replace(/assets\/js\/taman\.js.*$/, 'assets/img/taman/'), V = '?v=1';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = innerWidth < 900, FR = D.fr;
  var KIND = ['rose', 'orch', 'dahl'], pics = {}, plants = [], raf = 0, last = 0, gust = 0, ptr = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };

  function pic(n) {
    return pics[n] || (pics[n] = new Promise(function (ok) { var im = new Image(); im.decoding = 'async'; im.onload = function () { pics[n].im = im; ok(im); }; im.onerror = function () { ok(null); }; im.src = BASE + n + '.webp' + V; }));
  }
  function seed(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function back(t) { t = clamp(t, 0, 1) - 1; return 1 + 2.3 * t * t * t + 1.3 * t * t; }
  function soft(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  /* ---------- parts: a stem is a line, everything else hangs on a point and swings around its own foot ---------- */
  function curve(p, n) {   /* Catmull-Rom through the points */
    var out = [], k = p.length - 1;
    for (var i = 0; i <= n; i++) {
      var u = i / n * k, j = Math.min(k - 1, Math.floor(u)), t = u - j, a = p[Math.max(0, j - 1)], b = p[j], c = p[j + 1], e = p[Math.min(k, j + 2)];
      out.push([0, 1].map(function (q) { return .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t * t * t); }));
    }
    return out;
  }
  function Bed() { this.stems = []; this.back = []; this.front = []; }
  Bed.prototype.stem = function (p, a, b, w) { var c = curve(p, Math.max(10, Math.round(p.length * 9))); this.stems.push({ p: c, a: a, b: b, w: w || 2.6 }); return c; };
  Bed.prototype.leaf = function (n, x, y, ang, h, at, top) { (top ? this.front : this.back).push({ s: D.at[n], x: x, y: y, r: ang, h: h, at: at, a: 0, v: 0, k: Math.random() * .5 + .75 }); };
  Bed.prototype.bloom = function (n, x, y, r, at, rot, open) { var b = { f: n, x: x, y: y, h: r, r: rot || 0, at: at, a: 0, v: 0, k: 1, open: open == null ? .86 : open, near: 0, shut: 0 }; if (D.at[n]) b.s = D.at[n]; this.front.push(b); return b; };

  var SPRIG = ['eukaliptus', 'ruskus', 'zaitun', 'pakis', 'gipsofila', 'lilin', 'eukaliptus', 'kuncup'];
  /* a florist's bouquet: sprigs fan out of the heart, large flowers in the middle, jasmine in the gaps */
  function bouquet(B, r, cx, cy, R, from, to, t0, kinds) {
    var n = Math.round(9 + R / 16), i, a, q;
    for (i = 0; i < n; i++) { a = from + (to - from) * (i + r() * .7) / n; q = SPRIG[Math.floor(r() * SPRIG.length)]; B.leaf(q, cx + Math.cos(a) * R * .16, cy + Math.sin(a) * R * .16, a + Math.PI / 2, R * (.92 + r() * .5), t0 + r() * .3); }
    for (i = 0; i < n; i++) { a = from + (to - from) * (i + r()) / n; B.leaf(r() < .5 ? 'mawar' : 'melatih', cx + Math.cos(a) * R * .2, cy + Math.sin(a) * R * .2, a + Math.PI / 2, R * (.5 + r() * .22), t0 + .1 + r() * .2); }
    var mid = (from + to) / 2, span = Math.min(to - from, Math.PI * 1.6);
    [[.6, -.42, .27], [.62, .4, .25], [.36, .05, .3], [.74, 0, .2], [.12, -.3, .36]].forEach(function (p, j) {
      a = mid + p[1] * span; B.bloom(kinds[j % kinds.length], cx + Math.cos(a) * R * p[0], cy + Math.sin(a) * R * p[0], R * p[2], t0 + .28 + j * .09, r() * .8 - .4, .8 + r() * .2);
    });
    [[.86, -.24], [.9, .24], [.5, -.62], [.52, .6]].forEach(function (p, j) { a = mid + p[1] * span; B.bloom(j % 2 ? 'm1' : 'm2', cx + Math.cos(a) * R * p[0], cy + Math.sin(a) * R * p[0], R * .1, t0 + .5 + j * .06, r() * 3); });
  }
  function along(B, r, c, a, b, step, size, sides) {   /* leaves down a stem, small ones near the tip */
    var len = 0, next = step * .4, k = 1;
    for (var i = 1; i < c.length; i++) {
      var dx = c[i][0] - c[i - 1][0], dy = c[i][1] - c[i - 1][1], l = Math.hypot(dx, dy); len += l;
      if (len > next) {
        next += step * (.7 + r() * .6); k = -k; var q = r(), n = q < .3 ? 'melatih' : q < .5 ? 'mawar' : q < .66 ? 'muda' : q < .8 ? 'eukaliptus' : q < .9 ? 'gipsofila' : 'ruskus', t = i / c.length;
        B.leaf(n, c[i][0], c[i][1], Math.atan2(dy, dx) + Math.PI / 2 + k * (sides || 1) * (.75 + r() * .5), size * (n === 'melatih' || n === 'muda' ? .72 : n === 'mawar' ? .86 : 1.3) * (1.1 - t * .35), a + (b - a) * t);
      }
    }
  }
  var MAKE = {
    padang: function (B, r, W, H, o) {
      var step = W < 600 ? 30 : 40, n = Math.ceil(W / step), i;
      for (i = 0; i <= n; i++) {
        var x = i * step + (r() - .5) * step, e = Math.abs(x / W * 2 - 1), h = H * (.3 + .56 * Math.pow(e, +o.curam || 1.9)) * (.72 + r() * .4), top = [x + (r() - .5) * 46, H - h], t = r() * .35;
        for (var k = 0; k < 2; k++) B.leaf(SPRIG[Math.floor(r() * SPRIG.length)], x + (r() - .5) * step, H + 8, (r() - .5) * .7, h * (.62 + r() * .5), t * .6);
        if (i % 2 === 0) { B.stem([[x, H + 6], [x + (r() - .5) * 14, H - h * .5], top], t, t + .35, 2.4); B.bloom(r() < .24 ? 'm1' : KIND[Math.floor(r() * 3)], top[0], top[1], clamp(h * .17, 15, 44) * (.8 + r() * .4), t + .3, r() - .5, .7 + r() * .3); }
        else B.bloom(r() < .5 ? 'm2' : KIND[Math.floor(r() * 3)], x, H - h * (.25 + r() * .2), 13 + r() * 13, t + .35, r() - .5, .55 + r() * .4);
      }
    },
    sulur: function (B, r, W, H, o) {
      var L = o.sisi !== 'kanan', X = function (v) { return L ? v : W - v; }, p = [], n = Math.max(3, Math.round(H / 190));
      p.push([X(-14), 58]); for (var i = 0; i <= n; i++) p.push([X(W * (i === n ? .3 : .2 + .2 * (i % 2) + r() * .12)), 124 + (H - 210) * i / n]);
      var c = B.stem(p, 0, .94, 3.4); along(B, r, c, 0, .94, 21, Math.min(62, W * .36));
      for (i = 0; i < n; i++) {   /* side shoots with a flower at the tip */
        var q = c[Math.round((i + .55) / n * (c.length - 1))], t = (i + .55) / n * .94, w = Math.min(W * (.3 + r() * .26), W * .76 - (L ? q[0] : W - q[0])), s = B.stem([q, [X(L ? q[0] + w * .5 : W - q[0] + w * .5), q[1] + 26], [X((L ? q[0] : W - q[0]) + w), q[1] + 12 + r() * 40]], t, t + .05, 2);
        along(B, r, s, t, t + .05, 19, Math.min(48, W * .28));
        var e = s[s.length - 1], R = clamp(W * (.13 + r() * .08), 16, 46);
        B.bloom(KIND[i % 3], e[0], e[1], R, t + .05, r() - .5, .78 + r() * .22);
        B.bloom(i % 2 ? 'm1' : 'm2', q[0] + (r() - .5) * 20, q[1] - 22, 13, t + .03, r() * 3);
        if (i % 2) B.bloom(KIND[(i + 1) % 3], q[0], q[1] + 40, R * .62, t + .06, r() - .5, .5);
      }
    },
    rumpun: function (B, r, W, H, o) {
      var s = o.sisi, R = Math.min(W, H) * (+o.r || .62), pi = Math.PI, box = { 'kanan-atas': [W, 0, pi * .5, pi], 'kiri-atas': [0, 0, 0, pi * .5], 'kanan-bawah': [W, H, pi, pi * 1.5], 'kiri-bawah': [0, H, pi * 1.5, pi * 2], tengah: [W / 2, H / 2, 0, pi * 2] }[s || 'tengah'];
      if (s === 'tengah' || !s) R = Math.min(W, H) * (+o.r || .31);
      var k = o.warna ? o.warna.split(' ') : ['rose', 'dahl', 'orch', 'rose', 'rose'];
      bouquet(B, r, box[0], box[1], R, box[2] - .12, box[3] + .12, 0, k);
    },
    gapura: function (B, r, W, H, o) {
      /* from both feet up to the crown; flowers sit on slots that fill from the feet, one per letter */
      var m = clamp(W * .125, 28, 66), top = m + 6, mid = W / 2, foot = H + 6, hi = o.alas ? H : foot, turn = Math.min(W / 2 - m, H * .5);
      var left = B.stem([[m, hi], [m * .82, H * .72], [m * 1.05, top + turn], [m + turn * .3, top + turn * .3], [mid * .82 + m * .1, top], [mid + 14, top + 3]], 0, .8, 3.2);
      var right = B.stem([[W - m, hi], [W - m * .82, H * .72], [W - m * 1.05, top + turn], [W - m - turn * .3, top + turn * .3], [mid * 1.18 - m * .1, top], [mid - 14, top + 3]], .04, .84, 3.2);
      along(B, r, left, 0, .8, 11, m * .8); along(B, r, right, .04, .84, 11, m * .8);
      [[left, 0], [right, .04]].forEach(function (z, k) {   /* jasmine between the letters, and a tuft at each foot */
        for (var i = 0; i < 9; i++) { var u = (i + .3 + r() * .4) / 9, q = z[0][Math.round(u * (z[0].length - 1))]; B.bloom(i % 2 ? 'm1' : 'm2', q[0] + (r() - .5) * m * .5, q[1] + (r() - .5) * m * .4, m * (.16 + r() * .07), z[1] + u * .8 + .05, r() * 3); }
        var x = k ? W - m : m; for (i = 0; i < 7; i++) B.leaf(SPRIG[i % SPRIG.length], x + (r() - .5) * 14, H + 4, (i < 3 ? .4 : 1) * (i - 3) * .17 * (k ? -1 : 1), m * (1.5 + r() * .9), r() * .15, i > 4);
        B.bloom(k ? 'dahl' : 'rose', x + (k ? 8 : -6), H - m * .55, m * .44, .2, .2, .95); B.bloom(k ? 'rose' : 'orch', x + (k ? -20 : 22), H - m * .32, m * .32, .26, -.2, .8);
      });
      this.slots = []; var N = 24;
      for (var i = 0; i < N; i++) {
        var side = i % 2 ? right : left, u = (Math.floor(i / 2) + .5) / (N / 2), q = side[Math.round((1 - Math.pow(1 - u, 1.15)) * (side.length - 1) * .985)];
        this.slots.push([q[0] + (r() - .5) * 10, q[1] + (r() - .5) * 8, m * (.44 + r() * .2), u]);
      }
      this.names();
    },
    mekar: function (B, r, W, H, o) {
      var R = Math.min(W, H) * .305, cx = W / 2, cy = H / 2, i, a;
      for (i = 0; i < 22; i++) { a = i / 22 * Math.PI * 2 + r() * .2; B.leaf(['mawar', 'melatih', 'eukaliptus', 'gipsofila', 'ruskus'][i % 5], cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .3, a + Math.PI / 2, R * (.92 + r() * .26), .12 + r() * .3); }
      this.main = B.bloom(o.besar === '0' ? 'rose' : 'rose-b', cx, cy, R, 0, 0, 1); this.main.scrub = true;
      for (i = 0; i < 7; i++) { a = i / 7 * Math.PI * 2 + .3; B.bloom(i % 2 ? 'm1' : 'm2', cx + Math.cos(a) * R * 1.02, cy + Math.sin(a) * R * 1.02, R * .09, .45 + i * .05, r() * 3); }
    }
  };

  /* ---------- a plant ---------- */
  function Plant(el) {
    this.el = el; this.o = el.dataset; this.kind = this.o.taman; this.g = 0; this.goal = 0; this.seen = false; this.awake = false; this.ready = false; this.letters = '';
    this.cv = d.createElement('canvas'); el.appendChild(this.cv); this.c = this.cv.getContext('2d'); el.setAttribute('aria-hidden', 'true');
    this.rate = { sulur: .5, mekar: 1.2, padang: .42, rumpun: .5, gapura: .55 }[this.kind] || .5;
  }
  Plant.prototype.files = function () { return this.kind === 'tirai' ? ['atlas', 'rose'] : this.kind === 'mekar' ? ['atlas', this.o.besar === '0' ? 'rose' : 'rose-b'] : ['atlas'].concat(KIND); };
  Plant.prototype.size = function () {
    var w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) { this.W = 0; return; }
    if (w === this.W && h === this.H && this.lazy === lazy) return; this.lazy = lazy;
    this.W = w; this.H = h; var k = this.k = Math.min(devicePixelRatio || 1, lazy ? 1 : small ? 1.5 : 2, Math.sqrt(5e6 / (w * h)));
    this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k);
    if (this.kind === 'tirai') return this.hang();
    this.B = new Bed(); var r = seed(+this.o.benih || 7 + this.kind.length * 31 + Math.round(w) % 9); for (var i = 0; i < 4; i++) r();
    MAKE[this.kind].call(this, this.B, r, w, h, this.o); this.wake();
  };
  /* each letter keeps its place while more are typed; the order spreads them over both sides from the first pair on */
  var PAIR = [10, 6, 3, 8, 1, 5, 11, 7, 2, 9, 4, 0];
  /* the arch: letters of both names, each letter always the same flower, so every couple gets its own arch */
  Plant.prototype.names = function () {
    if (!this.slots) return;
    var L = this.letters || 'larasbima', keep = this.B.front.filter(function (b) { return b.slot == null; }), old = {}, me = this, n = Math.min(L.length, this.slots.length);
    this.B.front.forEach(function (b) { if (b.slot != null) old[b.slot + b.letter] = b; });
    this.B.front = keep;
    for (var i = 0; i < n; i++) {
      var s = this.slots[2 * PAIR[Math.floor(i / 2)] + i % 2], code = L.charCodeAt(i), b = old[i + L[i]];
      if (!b) { b = this.B.bloom(['rose', 'dahl', 'orch', 'rose', 'dahl'][code % 5], 0, 0, 0, 0, (code % 7 - 3) * .12, .8 + code % 4 * .06); b.slot = i; b.letter = L[i]; b.born = this.g > .3 ? 0 : null; } else this.B.front.push(b);
      b.x = s[0]; b.y = s[1]; b.h = s[2] * 1.06; b.at = .1 + s[3] * .6;
    }
    this.wake();
  };
  Plant.prototype.wake = function () { if (!this.awake) { this.awake = true; } run(); };
  Plant.prototype.place = function () {   /* where it stands, and how far it may grow by now */
    var r = this.r = this.el.getBoundingClientRect(), vh = innerHeight; if (!this.W) return;
    if (this.kind === 'sulur') this.goal = Math.max(this.goal, clamp((vh * .92 - r.top) / r.height, 0, 1));
    else if (this.kind === 'mekar') this.goal = clamp((vh * .98 - r.top) / (vh * .62), 0, 1);
    else if (r.top < vh * .86 && r.bottom > 0 && !this.wait) this.goal = 1;
    if (Math.abs(this.goal - this.g) > .001) this.wake();
  };
  Plant.prototype.push = function (q, dt) {   /* pointer and wind on one part */
    var f = gust * (.5 + .5 * q.k) * .9, x = q.x, y = q.y, near = 0;
    if (!q.f) { x += Math.sin(q.r) * q.h * .5; y -= Math.cos(q.r) * q.h * .5; }
    if (ptr.on) { var dx = x - (ptr.x - this.r.left), dy = y - (ptr.y - this.r.top), R = small ? 90 : 130, l = Math.hypot(dx, dy); if (l < R) { near = 1 - l / R; f += near * clamp(ptr.vx * Math.cos(q.r) + ptr.vy * Math.sin(q.r), -26, 26) * .9 + near * (dx * Math.cos(q.r) + dy * Math.sin(q.r) > 0 ? 3 : -3); } }
    q.v += (f - q.a * 60 - q.v * 5.5) * dt; q.a = clamp(q.a + q.v * dt, -.7, .7);
    if (q.f) { q.near += (near - q.near) * Math.min(1, dt * 7); if (q.shut > 0) q.shut = Math.max(0, q.shut - dt * .55); if (q.born != null && q.born < 1) q.born = Math.min(1, q.born + dt * .75); }
    return Math.abs(q.v) + Math.abs(q.a) + (q.f ? Math.abs(near - q.near) + q.shut + (q.born != null && q.born < 1 ? 1 : 0) : 0);
  };
  Plant.prototype.step = function (dt) {
    if (this.kind === 'tirai') return this.sway(dt);
    var gap = this.goal - this.g, live = 0, me = this; this.g += clamp(gap, -this.rate * dt * 1.6, this.rate * dt); if (Math.abs(gap) > .001) live = 1;
    this.B.back.forEach(function (q) { live += me.push(q, dt); }); this.B.front.forEach(function (q) { live += me.push(q, dt); });
    this.draw(); if (live < .02) this.awake = false;
  };
  Plant.prototype.draw = function () {
    var c = this.c, k = this.k, g = this.g, A = pics.atlas.im, me = this; if (!A) return;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, this.W, this.H); c.lineCap = 'round';
    this.B.stems.forEach(function (s) {
      var t = clamp((g - s.a) / (s.b - s.a), 0, 1), n = s.p.length - 1, to = t * n; if (!t) return;
      [['#5F7A4C', 1, 0], ['#93A877', .42, -.5]].forEach(function (z) {
        c.strokeStyle = z[0];
        for (var i = 0; i < to; i += 3) {
          var e = Math.min(to, i + 3); c.lineWidth = s.w * z[1] * (1 - .55 * i / n); c.beginPath(); c.moveTo(s.p[i][0] + z[2], s.p[i][1]);
          for (var j = i + 1; j <= Math.floor(e); j++) c.lineTo(s.p[j][0] + z[2], s.p[j][1]);
          c.stroke();
        }
      });
    });
    function part(q) {
      var t = q.born != null ? q.born : clamp((g - q.at) / .22, 0, 1); if (q.scrub) t = 1; if (t <= 0) return;
      var a = q.r + q.a * (q.f ? .5 : 1), s = back(t * (q.f ? 2.2 : 1)), cs = Math.cos(a) * k * s, sn = Math.sin(a) * k * s;
      c.setTransform(cs, sn, -sn, cs, q.x * k, q.y * k);
      if (q.s) { var h = q.h, w; if (q.f) { h *= 2 * (1 + q.near * .16); w = q.s[2] * h / q.s[3]; c.drawImage(A, q.s[0], q.s[1], q.s[2], q.s[3], -w / 2, -h / 2, w, h); } else { w = q.s[2] * h / q.s[3]; c.drawImage(A, q.s[0], q.s[1], q.s[2], q.s[3], -w / 2, -h, w, h); } return; }
      var im = pics[q.f] && pics[q.f].im; if (!im) return;
      var open = q.scrub ? soft(g) * (1 - q.shut * .5) : soft(t) * q.open * (1 - Math.sin(Math.PI * Math.min(1, q.shut)) * .85); open = clamp(open + q.near * .2, 0, 1);
      var px = im.height, f = Math.round(open * (FR - 1)), R = q.h * (1 + q.near * .08);
      c.globalAlpha = .3; c.drawImage(shade, -R * 1.05 * (.4 + open * .6), -R * .9 * (.4 + open * .6), R * 2.1 * (.4 + open * .6), R * 2.1 * (.4 + open * .6)); c.globalAlpha = 1;
      c.drawImage(im, f * px, 0, px, px, -R, -R, R * 2, R * 2);
    }
    this.B.back.forEach(part); this.B.front.forEach(part);
  };
  Plant.prototype.hit = function (x, y) {
    if (!this.B || !this.r) return null; x -= this.r.left; y -= this.r.top; var L = this.B.front, g = this.g;
    for (var i = L.length - 1; i >= 0; i--) if (L[i].f && g > L[i].at + .1 && Math.hypot(L[i].x - x, L[i].y - y) < Math.max(18, L[i].h * .9)) return L[i];
    return null;
  };

  /* ---------- jasmine strands: ropes, each a chain of buds with an open flower at its end ---------- */
  Plant.prototype.hang = function () {
    var gap = this.W < 600 ? 25 : 30, n = Math.floor(this.W / gap), r = seed(11); this.ropes = [];
    for (var i = 0; i <= n; i++) {
      var u = i / n, e = Math.pow(Math.abs(u * 2 - 1), this.W < 600 ? 1.5 : 7), len = this.H * ((this.o.tengah ? +this.o.tengah : this.W < 600 ? .3 : .16) + .66 * e) * (.7 + r() * .3), m = Math.max(3, Math.round(len / 15)), x = i * gap + (this.W - n * gap) / 2, p = [];
      for (var j = 0; j <= m; j++) p.push([x, j * 15 - 6, x, j * 15 - 6]);
      this.ropes.push({ p: p, end: i % 4 === 1 ? 'rose' : i % 2 ? 'm1' : 'm2', at: r() * .5, w: r() * 6 });
    }
    this.wake();
  };
  Plant.prototype.sway = function (dt) {
    var c = this.c, k = this.k, A = pics.atlas.im, live = 0, me = this, now = performance.now() / 1000; if (!A || !this.r) return;
    var dg = this.goal - this.g; this.g += clamp(dg, 0, dt * .7); if (dg > .001) live = 1;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, this.W, this.H);
    dt = Math.min(dt, .022);
    this.ropes.forEach(function (R) {
      var t = back((me.g - R.at) / .5), P = R.p, m = P.length, i; if (me.g <= R.at) return;
      for (i = 1; i < m; i++) {
        var q = P[i], vx = (q[0] - q[2]) * .986, vy = (q[1] - q[3]) * .986, ax = gust * 34, ay = 900;
        if (ptr.on) { var dx = q[0] - (ptr.x - me.r.left), dy = q[1] - (ptr.y - me.r.top), l = Math.hypot(dx, dy); if (l < 62) ax += (1 - l / 62) * (clamp(ptr.vx, -40, 40) * 60 + (dx > 0 ? 500 : -500)); }
        q[2] = q[0]; q[3] = q[1]; q[0] += vx + ax * dt * dt; q[1] += vy + ay * dt * dt;
      }
      for (var z = 0; z < 4; z++) for (i = 1; i < m; i++) {
        var a = P[i - 1], b = P[i], ex = b[0] - a[0], ey = b[1] - a[1], ln = Math.hypot(ex, ey) || 1, df = (ln - 15) / ln; if (i === 1) { b[0] -= ex * df; b[1] -= ey * df; } else { a[0] += ex * df * .5; a[1] += ey * df * .5; b[0] -= ex * df * .5; b[1] -= ey * df * .5; }
      }
      for (i = 1; i < m; i++) live += Math.abs(P[i][0] - P[i][2]) * .2;
      for (i = 1; i < m; i++) {
        var g0 = P[i - 1], g1 = P[i], an = Math.atan2(g1[1] - g0[1], g1[0] - g0[0]) - Math.PI / 2, cs = Math.cos(an) * k, sn = Math.sin(an) * k, lastOne = i === m - 1;
        c.setTransform(cs, sn, -sn, cs, g1[0] * k, (g1[1] * t - (1 - t) * 20) * k);
        if (!lastOne) { var s = D.at[i % 2 ? 'k1' : 'k2']; c.drawImage(A, s[0], s[1], s[2], s[3], -5.6, -10, 11.2, 20); }
        else if (R.end === 'rose' && pics.rose.im) c.drawImage(pics.rose.im, Math.round(FR * .7) * pics.rose.im.height, 0, pics.rose.im.height, pics.rose.im.height, -19, -14, 38, 38);
        else { s = D.at[R.end === 'rose' ? 'm1' : R.end]; c.drawImage(A, s[0], s[1], s[2], s[3], -12, -8, 24, 24); }
      }
    });
    if (live < .5 && dg < .001) this.awake = false;
  };

  /* ---------- petals: a handful of elements that fall and are gone ---------- */
  var box = null;
  function petals(x, y, n, wide) {
    if (calm || !pics.atlas || !pics.atlas.im) return;
    if (!box) { box = d.createElement('div'); box.className = 'kelopak'; box.setAttribute('aria-hidden', 'true'); d.body.appendChild(box); }
    for (var i = 0; i < n && box.children.length < (small ? 14 : 26); i++) (function () {
      var e = d.createElement('i'), s = D.at['p' + (1 + Math.floor(Math.random() * 3))], z = 13 + Math.random() * 12, k = z / s[3], A = pics.atlas.im, X = x + (Math.random() - .5) * (wide || 20), dx = (Math.random() - .5) * (wide ? 60 : 190), fall = 170 + Math.random() * 260;
      e.style.cssText = 'width:' + (s[2] * k).toFixed(1) + 'px;height:' + z.toFixed(1) + 'px;background:url(' + A.src + ') ' + (-s[0] * k).toFixed(1) + 'px ' + (-s[1] * k).toFixed(1) + 'px/' + (A.width * k).toFixed(1) + 'px auto';
      box.appendChild(e);
      e.animate([{ transform: 'translate(' + X + 'px,' + y + 'px) rotate(0) scale(.3)', opacity: 0 }, { transform: 'translate(' + (X + dx * .4) + 'px,' + (y - (wide ? -30 : 34)) + 'px) rotate(' + dx + 'deg) scale(1)', opacity: 1, offset: .16 }, { transform: 'translate(' + (X + dx) + 'px,' + (y + fall * .6) + 'px) rotate(' + dx * 3 + 'deg) rotateX(150deg)', opacity: 1, offset: .7 }, { transform: 'translate(' + (X + dx * .7) + 'px,' + (y + fall) + 'px) rotate(' + dx * 4 + 'deg) rotateX(260deg)', opacity: 0 }], { duration: 2300 + Math.random() * 1700, easing: 'cubic-bezier(.3,.2,.5,1)', fill: 'both' }).onfinish = function () { e.remove(); };
    })();
  }

  var shade = d.createElement('canvas'); shade.width = shade.height = 64;
  (function (c) { var g = c.createRadialGradient(32, 32, 14, 32, 32, 32); g.addColorStop(0, 'rgba(58,40,45,1)'); g.addColorStop(1, 'rgba(58,40,45,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); })(shade.getContext('2d'));

  /* ---------- the clock: runs only while a plant on screen is still moving ---------- */
  /* The garden may never make the page lag. Phones redraw it on every other frame. If frames still come late while it moves,
     it steps down (lazy 1: softer picture, every third frame; lazy 2: no wind from scrolling, plants only grow and answer a touch). */
  var beat = 0, late = 0, lazy = 0;
  function weigh(ms) {
    late = Math.max(0, late + (ms > 30 && ms < 400 ? 1 : -.6)); if (late < 14 || lazy > 1) return;
    late = 0; lazy++; if (lazy === 1) plants.forEach(function (p) { if (p.ready && p.seen) p.size(); });
  }
  function tick(now) {
    var skip = lazy ? 3 : small ? 2 : 1; if (raf && last) weigh(now - (tick.at || now)); tick.at = now;
    if (++beat % skip) { raf = requestAnimationFrame(tick); return; }
    var dt = Math.min(.045, (now - last) / 1000 || .016), any = Math.abs(gust) > .02; last = now; gust *= Math.pow(.06, dt);
    ptr.vx *= .82; ptr.vy *= .82;
    plants.forEach(function (p) { if (p.seen && p.ready && p.awake && p.W) { p.r = p.el.getBoundingClientRect(); p.step(dt); any = any || p.awake; } });
    raf = any ? requestAnimationFrame(tick) : 0;
  }
  function run() { if (calm) return; if (!raf) { last = tick.at = performance.now(); raf = requestAnimationFrame(tick); } }
  function still(p) { p.g = p.goal = 1; p.r = p.el.getBoundingClientRect(); if (p.kind === 'tirai') { p.sway(.001); } else p.draw(); }

  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var p = e.target.plant; p.seen = e.isIntersecting; e.target.classList.toggle('is-hidup', p.seen); if (!p.seen) return;
      if (p.asked) { p.size(); p.place(); if (p.W && p.ready) { p.wake(); if (calm) still(p); } return; }
      p.asked = true; Promise.all(p.files().map(pic)).then(function () { p.ready = true; p.size(); if (!p.W) return; if (calm) return still(p); p.place(); p.wake(); });
    });
  }, { rootMargin: '30% 0px' });
  function add(el) { if (el.plant) return el.plant; var p = el.plant = new Plant(el); plants.push(p); near.observe(el); return p; }

  function start() {
    Array.prototype.forEach.call(d.querySelectorAll('[data-taman]'), add);
    if (window.ResizeObserver) { var ro = new ResizeObserver(function (es) { es.forEach(function (e) { var p = e.target.plant; if (p.ready) { p.size(); if (calm && p.W) still(p); } }); }); plants.forEach(function (p) { ro.observe(p.el); }); }
    if (calm) return;
    var y0 = scrollY, t0 = 0;
    addEventListener('scroll', function () {
      var y = scrollY; if (lazy < 2) gust = clamp(gust + (y - y0) * .035, -3.2, 3.2); y0 = y;
      if (!t0) t0 = requestAnimationFrame(function () { t0 = 0; plants.forEach(function (p) { if (p.seen && p.ready) { p.place(); if (lazy < 2) p.wake(); } }); });
    }, { passive: true });
    addEventListener('pointermove', function (e) {
      ptr.vx += (e.clientX - ptr.x) * .3; ptr.vy += (e.clientY - ptr.y) * .3; if (!ptr.on) ptr.vx = ptr.vy = 0; ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true;
      plants.forEach(function (p) { var r = p.r; if (p.seen && p.ready && r && e.clientX > r.left - 90 && e.clientX < r.right + 90 && e.clientY > r.top - 90 && e.clientY < r.bottom + 90) p.wake(); });
    }, { passive: true });
    function off() { ptr.on = false; } addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') off(); }); addEventListener('pointercancel', off); d.documentElement.addEventListener('pointerleave', off);
    addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,label,video,[role=slider]')) return;
      plants.some(function (p) { if (!p.seen || !p.ready) return false; p.r = p.el.getBoundingClientRect(); var b = p.hit(e.clientX, e.clientY); if (!b) return false; b.shut = 1; petals(e.clientX, e.clientY, 7); p.wake(); return true; });
    });
    setInterval(function () { if (!d.hidden && Math.abs(gust) < .1) { gust = (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * .5); plants.forEach(function (p) { if (p.seen && p.kind === 'tirai') p.wake(); }); } }, 4200);   /* a breath of wind */
  }
  /* [data-hujan]: a petal now and then, only while that box is on screen */
  Array.prototype.forEach.call(d.querySelectorAll('[data-hujan]'), function (el) {
    var on = false; if (calm) return; new IntersectionObserver(function (e) { on = e[0].isIntersecting; }, { threshold: .4 }).observe(el);
    setInterval(function () { if (on && !d.hidden) { var r = el.getBoundingClientRect(); petals(r.left + r.width * (.04 + Math.random() * .16 + (Math.random() < .5 ? .76 : 0))   /* down the sides, never over the words */, r.top + 40, 1, 30); } }, 900);
  });
  window.NAWALA_TAMAN = {
    add: add, petals: petals,
    nama: function (s) { s = String(s || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 24); plants.forEach(function (p) { if (p.kind === 'gapura' && p.letters !== s) { p.letters = s; if (p.B) { p.names(); if (calm) still(p); } } }); },
    tahan: function (el, v) { var p = el.plant; if (p) { p.wait = v; if (!v) { p.size(); p.place(); p.wake(); } } }
  };
  start();
})();
