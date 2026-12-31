/* The wedding venue (31 Dec 2026): set pieces standing through the page, one setting per section, none used as filler twice.
   A piece is <div class="hias ..." data-hias="kandil">; its picture is assets/img/pesta/<name>.webp (-s on phones), its shape and
   its wicks come from pesta-data.js (both baked by tools/taman/pesta.py). What each one does:
   - candles light one after another when the piece is reached; the flames flicker, lean away from the pointer or finger and from
     the wind of scrolling; a tapped one goes out with a thread of smoke and lights again by itself. data-nyala="tangan": lit by CSS;
   - data-ayun: hangs from its top edge and swings with the scroll and the pointer (chandelier, floral ceiling);
   - data-angin="gantung|kain|rumput": on wide screens with a mouse the picture is drawn by a small shader, so strands, silk and
     grass each move in the wind, and it grows out of its edge. Everywhere else the plain picture stays;
   - data-hias="bola": string lights, drawn here, bulbs coming on from left to right.
   Rules: behind words and never on them (node tools/taman/tumpang.js checks), pointer-events:none, loops only on screen, still and lit
   under reduced motion. */
(function () {
  'use strict';
  var d = document, D = window.NAWALA_PESTA_DATA, me = d.currentScript, BASE = me.src.replace(/assets\/js\/pesta\.js.*$/, 'assets/img/pesta/'), V = '?v=1';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = innerWidth < 900, save = navigator.connection && navigator.connection.saveData;
  var fancy = !calm && !small && !save && matchMedia('(hover:hover) and (pointer:fine)').matches && (navigator.hardwareConcurrency || 4) >= 4;
  var all = [], raf = 0, last = 0, gust = 0, ptr = { x: 0, y: 0, vx: 0, on: false };
  var PILLAR = { lentera: 1, altar: 1, 'gelas-lilin': 1 };
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function el(t, c, p) { var e = d.createElement(t); e.className = c; if (p) p.appendChild(e); return e; }

  function Piece(box) {
    this.el = box; this.n = box.dataset.hias; this.f = []; this.a = 0; this.v = 0; box.setAttribute('aria-hidden', 'true');
    this.swing = 'ayun' in box.dataset; this.hand = box.dataset.nyala === 'tangan';
    if (this.n === 'bola') return this.bulbs();
    var o = D[this.n], im = this.im = new Image(); box.style.setProperty('--r', o.r); box.classList.add('hias--' + this.n);
    im.alt = ''; im.decoding = 'async'; this.src = BASE + this.n + (small ? '-s' : '') + '.webp' + V; box.appendChild(im);
    (o.api || []).forEach(function (w, i) {
      var f = el('i', 'nyala', box); f.style.cssText = 'left:' + w[0] * 100 + '%;top:' + w[1] * 100 + '%;width:' + (w[2] * 100 * (PILLAR[this.n] ? .4 : 1.05)).toFixed(2) + '%;--t:' + (.25 + i * .16).toFixed(2) + 's;--c:' + (1.1 + (i * 37 % 10) / 14).toFixed(2) + 's'; el('b', '', f); this.f.push(f);
    }, this);
  }
  /* two wires across the width, each sagging between its hooks; a bulb every so often */
  Piece.prototype.bulbs = function () {
    var box = this.el, W = box.clientWidth, H = box.clientHeight, svg = '', n = 0, t = this; if (!W || this.W === W) return; this.W = W; box.textContent = ''; this.f = [];
    [[-20, W * .52, W + 20, .06, .5], [-20, W * .3, W * .78, W + 20, .02, .34]].forEach(function (row, k) {
      var sag = row.pop() * H, top = row.pop() * H + 6;
      for (var i = 0; i < row.length - 1; i++) {
        var a = row[i], b = row[i + 1], s = sag * (b - a) / (W * .52); s = Math.min(s, H * .56); svg += '<path d="M' + a + ' ' + top + 'Q' + (a + b) / 2 + ' ' + (top + s * 2) + ' ' + b + ' ' + top + '"/>';
        var m = Math.max(2, Math.round((b - a) / (W < 700 ? 62 : 84)));
        for (var j = 0; j < m; j++) {
          var u = (j + .5) / m, x = a + (b - a) * u, y = top + s * 2 * 2 * u * (1 - u); if (x < 8 || x > W - 8) continue;
          var f = el('i', 'bola', box); f.style.cssText = 'left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;--t:' + (.1 + x / W * 1.5 + k * .12).toFixed(2) + 's;--c:' + (3 + n++ % 5 * .6) + 's'; if (k) f.classList.add('jauh'); el('b', '', f); t.f.push(f);
        }
      }
    });
    box.insertAdjacentHTML('afterbegin', '<svg width="' + W + '" height="' + H + '">' + svg + '</svg>');
  };
  Piece.prototype.load = function () {
    if (!this.im || this.asked) return; this.asked = true; var t = this;
    this.im.onload = function () { t.ok = true; if (fancy && t.el.dataset.angin) wind(t); t.show(); run(); }; this.im.src = this.src;
  };
  Piece.prototype.show = function () { if (this.reached && (this.ok || !this.im)) { this.el.classList.add('is-ada'); if (!this.hand) this.el.classList.add('is-nyala'); } };

  /* ---------- wind on one picture ---------- */
  var VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;u.y=1.-u.y;gl_Position=vec4(p,0,1);}';
  var FS = 'precision mediump float;varying vec2 u;uniform sampler2D s;uniform float t,g,w,k,a;uniform vec3 m;' +
    'void main(){vec2 q=vec2((u.x-.5)*1.08+.5,u.y);float y=k>1.5?1.-q.y:q.y,h=pow(y,1.5),r=(q.x-.5)*a;' +
    'float wave=sin(t*.9+q.x*7.+y*2.)+.55*sin(t*1.63+q.x*19.-y*3.);' +
    'float amp=k<.5?.0085:k<1.5?.006*(1.-smoothstep(.45,.62,q.y)*.75):.005;' +
    'float dx=h*(amp*wave+w*(.02+.012*sin(q.x*23.)));' +
    'if(k>.5&&k<1.5)dx+=.0035*sin(q.x*26.-t*1.4+q.y*5.)*sin(q.y*3.1416);' +
    'vec2 e=vec2((q.x-m.x)*a,q.y-m.y);dx+=m.z*h*exp(-dot(e,e)*22.);' +
    'vec2 c=vec2(q.x-dx,q.y);' +
    'float n=.5+.5*sin(q.x*31.)*sin(q.x*13.+1.),b=1.-smoothstep(g*1.5-.3-n*.2,g*1.5-n*.2,y);' +
    'float in_=step(0.,c.x)*step(c.x,1.);gl_FragColor=texture2D(s,c)*b*in_;}';
  function wind(t) {
    var cv = d.createElement('canvas'), gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) return;
    function sh(k, src) { var s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return; gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.im);
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    var U = {}; ['t', 'g', 'w', 'k', 'a', 'm'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); });
    gl.uniform1f(U.k, { gantung: 0, kain: 1, rumput: 2 }[t.el.dataset.angin]); gl.uniform1f(U.a, D[t.n].r);
    t.gl = gl; t.U = U; t.cv = cv; t.g = 0; t.push = 0; t.t0 = Math.random() * 50; t.el.insertBefore(cv, t.im); t.el.classList.add('is-angin');
    cv.addEventListener('webglcontextlost', function () { drop(t); }); t.fit();
  }
  function drop(t) { if (!t.gl) return; var x = t.gl.getExtension('WEBGL_lose_context'); t.gl = null; t.cv.remove(); t.el.classList.remove('is-angin'); if (x) x.loseContext(); }
  Piece.prototype.fit = function () { if (!this.gl) return; var w = this.el.clientWidth * 1.08, h = this.el.clientHeight, k = Math.min(devicePixelRatio || 1, 1.5); if (!w) return; this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k); this.gl.viewport(0, 0, this.cv.width, this.cv.height); };
  Piece.prototype.blow = function (now, dt) {
    var gl = this.gl, U = this.U, r = this.r, flip = this.el.dataset.balik != null, x = (ptr.x - r.left) / r.width, y = (ptr.y - r.top) / r.height; if (flip) x = 1 - x;
    var want = ptr.on && x > -.2 && x < 1.2 && y > -.1 && y < 1.1 ? clamp(ptr.vx * .0016, -.05, .05) * (flip ? -1 : 1) : 0; this.push += (want - this.push) * Math.min(1, dt * 5);
    if (this.reached) { if (!this.born) this.born = now; this.g = Math.min(1, (now - this.born) / 1800); } var g = 1 - Math.pow(1 - this.g, 2);
    gl.uniform1f(U.t, now / 1000 + this.t0); gl.uniform1f(U.g, g * 1.02 + (g >= 1 ? .5 : 0)); gl.uniform1f(U.w, clamp(gust, -2, 2) * .6); gl.uniform3f(U.m, x, y, this.push); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  /* ---------- the clock ---------- */
  var late = 0;
  function tick(now) {
    var dt = Math.min(.05, (now - last) / 1000 || .016), busy = false; if (last && now - last > 34 && now - last < 400) late++; else late = Math.max(0, late - .5); last = now;
    if (late > 26) { late = 0; all.forEach(drop); }                 /* the wind may never make the page lag */
    gust *= Math.pow(.09, dt); ptr.vx *= Math.pow(.02, dt);
    all.forEach(function (t) {
      if (!t.seen) return;
      if (t.gl) { t.r = t.el.getBoundingClientRect(); t.blow(now, dt); busy = true; }
      if (t.swing && !(t.gl)) {
        t.v += (gust * 5 - t.a * 13 - t.v * 1.5) * dt; t.a = clamp(t.a + t.v * dt, -7, 7);
        if (Math.abs(t.a) + Math.abs(t.v) + Math.abs(gust) > .02) { busy = true; t.el.style.rotate = t.a.toFixed(3) + 'deg'; }
      }
    });
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  function run() { if (!calm && !raf) { last = 0; raf = requestAnimationFrame(tick); } }
  /* flames lean with one style write each, eased by CSS */
  var leanT = 0;
  function lean() {
    leanT = 0; all.forEach(function (t) {
      if (!t.seen || !t.f.length) return; var r = t.el.getBoundingClientRect(), hit = ptr.on && ptr.x > r.left - 90 && ptr.x < r.right + 90 && ptr.y > r.top - 90 && ptr.y < r.bottom + 90, w = Math.round(clamp(gust * 9, -24, 24));
      if (!hit && !w && !t.bent) return; t.bent = hit || w;
      t.f.forEach(function (f) {
        var a = w; if (hit) { var x = r.left + r.width * (f.X != null ? f.X : f.X = f.offsetLeft / t.el.clientWidth), y = r.top + r.height * (f.Y != null ? f.Y : f.Y = f.offsetTop / t.el.clientHeight), dx = x - ptr.x, l = Math.hypot(dx, y - ptr.y); if (l < 110) a += (dx > 0 ? 1 : -1) * (1 - l / 110) * 42; }
        f.style.rotate = Math.round(a) + 'deg';
      });
    });
  }
  function askLean() { if (!leanT) leanT = setTimeout(lean, 60); }

  function start() {
    Array.prototype.forEach.call(d.querySelectorAll('[data-hias]'), function (e) { var t = new Piece(e); e.hias = t; all.push(t); });
    var near = new IntersectionObserver(function (es) { es.forEach(function (e) { var t = e.target.hias; if (e.isIntersecting) t.load(); t.seen = e.isIntersecting; t.el.classList.toggle('is-hidup', t.seen); if (t.seen && t.gl) t.fit(); if (t.seen) run(); }); }, { rootMargin: '35% 0px' });
    var here = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var t = e.target.hias; t.reached = true; here.unobserve(e.target); t.show(); run(); } }); }, { rootMargin: '0px 0px -14%' });
    all.forEach(function (t) { near.observe(t.el); if (calm) { t.reached = true; t.show(); } else here.observe(t.el); });
    if (window.ResizeObserver) { var ro = new ResizeObserver(function (es) { es.forEach(function (e) { var t = e.target.hias; if (t.n === 'bola') { t.bulbs(); } else t.fit(); }); }); all.forEach(function (t) { ro.observe(t.el); }); }
    if (calm) return;
    var y0 = scrollY;
    addEventListener('scroll', function () { var y = scrollY; gust = clamp(gust + (y - y0) * .012, -2.4, 2.4); y0 = y; run(); askLean(); setTimeout(askLean, 420); }, { passive: true });
    addEventListener('pointermove', function (e) { if (ptr.on) ptr.vx = clamp(ptr.vx + (e.clientX - ptr.x) * .5, -60, 60); ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; askLean(); }, { passive: true });
    function off() { ptr.on = false; askLean(); } addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') off(); }); addEventListener('pointercancel', off); d.documentElement.addEventListener('pointerleave', off);
    addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,label,video,[role=slider]')) return; var best = null, bd = 34;
      all.forEach(function (t) { if (!t.seen || !t.el.classList.contains('is-nyala')) return; t.f.forEach(function (f) { var r = f.getBoundingClientRect(), l = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (l < bd) { bd = l; best = f; } }); });
      if (!best) return; if (best.classList.toggle('mati')) { clearTimeout(best.w); if (!best.classList.contains('bola')) { var s = el('u', 'asap', best); s.addEventListener('animationend', function () { s.remove(); }); } best.w = setTimeout(function () { best.classList.remove('mati'); }, 5200); }
    });
    setInterval(function () { if (!d.hidden && Math.abs(gust) < .1) { gust = (Math.random() < .5 ? -1 : 1) * .5; run(); } }, 5200);   /* a breath of wind */
  }
  window.NAWALA_PESTA = {
    nama: function (b, g) { Array.prototype.forEach.call(d.querySelectorAll('[data-nama-papan]'), function (p) { var x = p.querySelectorAll('b'); x[0].textContent = b || 'Laras'; x[1].textContent = g || 'Bima'; p.style.setProperty('--n', Math.max(5, x[0].textContent.length, x[1].textContent.length)); }); }
  };
  start();
})();
