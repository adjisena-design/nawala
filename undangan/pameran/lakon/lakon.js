/* Lakon: a shadow-puppet play. The guest's finger is the oil lamp (blencong) behind the cloth.
   Every shadow is a true projection: a puppet stands h behind the cloth, the lamp stands 1 behind it, so a shadow grows,
   slides and softens exactly as it would on a real kelir. Puppets are quads from one atlas (wayang.webp) with jointed arms.
   World units: the cloth is 1 high, x is 0 in its middle. Everything the couple told us comes from inti.js.
   For a new couple: new props in the atlas and in BABAK; the engine does not change. */
(function () {
  'use strict';
  var P = window.PAMERAN, D = P.D, t = P.t, $ = P.$, G = window.GAMELAN, root = document.documentElement;
  var cv = $('#kelir'), kata = $('#kata'), nav = $('#nav');
  var ATLAS = { kayon: [6, 6, 623, 1100], bride: [641, 6, 455, 1100], groom: [1108, 6, 547, 1100], up: [1667, 6, 205, 300], fo: [1667, 318, 205, 340], joglo: [6, 1130, 501, 480], kereta: [519, 1130, 489, 416], payung: [1020, 1130, 444, 491], cincin: [1476, 1130, 325, 514], nawala: [6, 1622, 620, 402] };
  /* shoulders, in the body's own pixels: [front, back] */
  var BAHU = { bride: [[372, 293], [103, 288]], groom: [[107, 309], [456, 287]] };

  /* ---------- the play ---------- */
  var S = D.story || [], PROPS = ['payung', 'kereta', 'cincin'];
  /* who is where in an act: [x, y, height, arms front(shoulder, elbow), arms back, depth]; x beyond 9 means off to that side */
  var REST = [.2, .5, .1, .35];
  function btn(label, attr, main) { return '<button type="button" ' + attr + (main ? ' class="utama"' : '') + '>' + label + '</button>'; }
  var BABAK = [
    { a: { kayon: [0, .03, .9] }, k: function () { return '<p>' + t('Sebuah lakon untuk', 'A shadow play for') + '</p><h1>' + P.esc(P.guest || t('Tamu kami', 'Our guest')) + '</h1><p>' + t('Kainnya masih gelap. Sentuh, dan nyalakan lampunya.', 'The cloth is still dark. Touch it to light the lamp.') + '</p><div class="lk__tombol">' + btn(t('Nyalakan lampu', 'Light the lamp'), 'data-nyala', 1) + '</div>'; } },
    { a: { nawala: [0, .2, .4], nama: [0, .74, 1] }, wipe: 1, k: function () { return '<h1>' + P.esc(D.bride.short + ' & ' + D.groom.short) + '</h1><p class="kuat">' + P.day() + '</p><p>' + t('Lampunya ada di jari Anda. Gerakkan, dan bayangannya ikut hidup.', 'The lamp is your finger. Move it, and the shadows come alive.') + '</p>'; } },
    { a: { bride: [-.02, .07, .8, [.5, 1.1, .1, .35]] }, wipe: 1, k: function () { return '<h2>' + P.esc(D.bride.full) + '</h2><p>' + P.esc(P.two(D.bride.parents)) + '</p>'; } },
    { a: { groom: [.03, .07, .8, [.4, 1.2, .1, .4]], bride: [-9, .07, .8, REST] }, k: function () { return '<h2>' + P.esc(D.groom.full) + '</h2><p>' + P.esc(P.two(D.groom.parents)) + '</p>'; } },
    { story: 0, a: { bride: [-.2, .07, .6, [-.2, 1.2, .1, .3]], groom: [.2, .07, .63, [-.2, 1.25, .1, .3]], payung: [0, .42, .5, , .07] } },
    { story: 1, wipe: 1, a: { bride: [-.23, .07, .46, [.5, .6, .1, .3]], groom: [.23, .07, .49, [.5, .6, .1, .3]], kereta: [0, .53, .33, , .13] }, kereta: 1 },
    { story: 2, wipe: 1, a: { bride: [-.23, .07, .52, [.35, .6, .1, .3]], groom: [.23, .07, .55, [.35, .6, .1, .3]], cincin: [0, .47, .4, , .12] } },
    { wipe: 1, a: { joglo: [0, .1, .62, , .07], bride: [-.055, .19, .27, [-.6, 1.1, .1, .3]], groom: [.06, .19, .285, [-.6, 1.1, .1, .3]] }, k: function () {
      return '<h2>' + P.day() + '</h2><div class="lk__acara">' + P.events().map(function (e) { return '<div><span class="kuat">' + P.esc(e.title) + ', ' + P.esc(e.time) + '</span></div>'; }).join('') + '</div>' +
        P.events().filter(function (e, i, l) { return !i || e.place !== l[0].place; }).map(function (e) { return '<p>' + P.esc(e.place) + ', ' + P.esc(e.address) + '</p>'; }).join('') +
        '<div class="lk__tombol">' + (P.events()[0] && P.events()[0].map ? '<a target="_blank" rel="noopener" href="' + P.esc(P.events()[0].map) + '">' + t('Buka peta', 'Open the map') + '</a>' : '') + '<a target="_blank" rel="noopener" href="' + P.esc(P.calendar()) + '">' + t('Simpan tanggal', 'Save the date') + '</a></div>'; } },
    { balik: 1, a: { bride: [-.19, .07, .7, [-.3, 1.3, .2, .5]], groom: [.21, .07, .74, [-.3, 1.3, .2, .5]] }, k: function () { return '<h2>' + t('Sekarang Anda di balik kelir', 'Now you are behind the screen') + '</h2><p>' + t('Di sini wayangnya berwarna. Tempat ini hanya untuk tamu yang diundang.', 'Here the puppets have their colours. This side is only for invited guests.') + '</p><div class="lk__tombol">' + btn(t('Jawab undangan', 'Answer'), 'data-buka="jawab"', 1) + btn(t('Ucapan', 'Wishes'), 'data-buka="ucapan"') + btn(t('Kado', 'Gift'), 'data-buka="kado"') + '</div>'; } },
    { wipe: 1, tancep: 1, a: { kayon: [0, .03, .7, , .06], bride: [-.29, .07, .4, REST], groom: [.29, .07, .42, REST], nama: [0, .815, .82] }, k: function () { var l = P.left(); return '<h2>' + t('Tancep kayon', 'The tree is planted') + '</h2><p>' + t('Lakonnya selesai, dan rumah tangganya dimulai', 'The play ends, and a home begins') + (l.d ? t(' ' + l.d + ' hari lagi.', ' in ' + l.d + ' days.') : '.') + '</p><div class="lk__tombol">' + btn(t('Ulangi dari awal', 'Play it again'), 'data-ulang') + (P.sample ? '<a class="utama" target="_blank" rel="noopener" href="' + P.esc(P.order('Lakon')) + '">' + t('Pesan lakon kami', 'Order our own play') + '</a>' : '') + '</div>'; } }
  ];
  BABAK.forEach(function (b) { if (b.story != null) b.k = function () { var s = S[b.story]; return s ? '<h2>' + P.esc(P.two(s.title)) + ', ' + P.esc(P.two(s.when)) + '</h2><p>' + P.esc(P.two(s.text)) + '</p>' : ''; }; });
  BABAK = BABAK.filter(function (b) { return b.story == null || S[b.story]; });

  /* ---------- WebGL ---------- */
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  var asp = 1, W = 0, H = 0, q = 1;
  var VS = 'attribute vec2 a;uniform vec4 r;uniform vec3 m,n;uniform vec2 l,s;uniform float h,asp,sq,bayang;varying vec2 u,w;' +
    'void main(){vec2 p=a*r.zw;vec2 q=vec2(dot(m,vec3(p,1.)),dot(n,vec3(p,1.)));q=mix(q,l+(q-l)/(1.-h),bayang);w=q;u=(r.xy+p)*s;gl_Position=vec4(q.x*2./asp*sq,q.y*2.-1.,0.,1.);}';
  var LAMP = 'precision highp float;varying vec2 u,w;uniform vec2 l;uniform float asp,pw,balik;' +
    'vec3 kain(vec2 p){float d=length(p-l);float i=pw*(.10+1.3/(1.+8.5/max(1.,asp*.7)*d*d));i*=1.+.035*sin(p.x*17.+sin(p.y*5.)*1.6)+.02*sin(p.y*23.+p.x*3.);' +
    'vec3 c=mix(vec3(.055,.018,.008),vec3(.90,.45,.13),smoothstep(0.,.72,i));c=mix(c,vec3(1.,.86,.58),smoothstep(.55,1.35,i));' +
    'float e=smoothstep(.0,.012,p.y-.05)*smoothstep(.0,.012,.975-p.y);c=mix(c*vec3(.55,.12,.08),c,e);' +
    'c*=.72+.28*smoothstep(asp*.5,asp*.5-.14,abs(p.x));return mix(c,c*vec3(.42,.34,.32),balik);}';
  var FBG = LAMP + 'void main(){vec3 c=kain(w);float d=length(w-l);c+=balik*pw*vec3(1.,.62,.22)*(.010/(d*d+.012));gl_FragColor=vec4(c,1.);}';
  var FSP = LAMP + 'uniform sampler2D x;uniform vec4 r;uniform vec2 s;uniform float h,bayang,op,mm;' +
    'vec4 T(vec2 o){vec2 c=clamp(u+o,r.xy*s,(r.xy+r.zw)*s);return texture2D(x,c,bayang*mm);}' +
    'void main(){vec4 c;if(bayang>.5){float b=.0004+.020*h*h;c=T(vec2(0.))*.28+(T(vec2(b,b*.4))+T(vec2(-b,-b*.4))+T(vec2(b*.4,-b))+T(vec2(-b*.4,b)))*.18;' +
    'float a=c.a;vec3 k=a>.01?c.rgb/a:vec3(0.);vec3 z=kain(w)*mix(vec3(.10,.035,.02),k*.62+.05,(1.-smoothstep(.0,.3,h))*.62);gl_FragColor=vec4(z*a,a)*op;}' +
    'else{c=T(vec2(0.));float d=length(w-l);float i=.30+pw*1.15/(1.+5.*d*d);gl_FragColor=vec4(c.rgb*i*vec3(1.08,.93,.76),c.a)*op;}}';
  function prog(v, f) { var p = gl.createProgram();[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); var u = {}, i, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (i = 0; i < n; i++) { var k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p: p, u: u }; }
  var bg, sp, TEX = {}, ready = false;
  function tex(img, w, h) {
    var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { x: x, w: w, h: h };
  }
  /* the couple's names, cut from leather */
  function nameTex() {
    var c = document.createElement('canvas'), x = c.getContext('2d'), s = D.bride.short + ' & ' + D.groom.short, f = 190; c.width = 1024; c.height = 256;
    do { x.font = '400 ' + f + 'px Yeseva, Georgia, serif'; f -= 6; } while (x.measureText(s).width > 960 && f > 60);
    x.textAlign = 'center'; x.textBaseline = 'middle'; var g = x.createLinearGradient(0, 40, 0, 220); g.addColorStop(0, '#E0B04E'); g.addColorStop(1, '#8C3A1C'); x.fillStyle = g; x.fillText(s, 512, 128);
    TEX.nama = tex(c, 1024, 256);
  }

  /* 2 x 3 matrices [a, b, c, d, e, f] */
  function mul(m, n) { return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]]; }
  function T(x, y) { return [1, 0, 0, 1, x, y]; } function Z(x, y) { return [x, 0, 0, y, 0, 0]; } function R(a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, 0, 0]; }
  function quad(tx, r, m, h, op, bayang) {
    var u = sp.u; gl.bindTexture(gl.TEXTURE_2D, tx.x);
    gl.uniform4f(u.r, r[0], r[1], r[2], r[3]); gl.uniform2f(u.s, 1 / tx.w, 1 / tx.h); gl.uniform3f(u.m, m[0], m[2], m[4]); gl.uniform3f(u.n, m[1], m[3], m[5]);
    gl.uniform1f(u.h, h); gl.uniform1f(u.op, op); gl.uniform1f(u.bayang, bayang); gl.uniform1f(u.mm, Math.min(4, h * 5 - .5)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* ---------- actors ---------- */
  var A = {}, ORDER = ['joglo', 'kereta', 'payung', 'cincin', 'kayon', 'bride', 'groom', 'nawala', 'nama'];
  ORDER.forEach(function (n) { A[n] = { n: n, x: 9, y: .1, s: .5, h: .1, on: 0, op: 0, arm: REST.slice(), goal: null, vx: 0, kick: 0 }; });
  var lamp = { x: 0, y: .5, gx: 0, gy: .5, held: 0, pw: .2, gpw: .2 }, at = 0, flip = 0, gflip = 0, wipe = -1, pend = null, clock = 0;
  function place(n, hard) {
    var b = BABAK[n], narrow = Math.min(1, asp / .74);
    ORDER.forEach(function (o) {
      var a = A[o], g = b.a[o];
      if (!g) { a.goal = null; if (hard) { a.on = 0; a.op = 0; } return; }
      var off = Math.abs(g[0]) >= 9, side = g[0] < 0 || o === 'bride' ? -1 : 1, x = off ? side * (asp / 2 + .5) : g[0];
      if (!a.goal && (hard || !a.on)) { a.x = o === 'bride' || o === 'groom' ? side * (asp / 2 + .45) : o === 'kereta' ? asp / 2 + .7 : x; a.y = o === 'kayon' || o === 'joglo' || o === 'kereta' ? g[1] : g[1] + (o === 'payung' || o === 'nama' || o === 'cincin' ? .3 : 0); a.op = o === 'bride' || o === 'groom' || o === 'kereta' ? 1 : 0; a.arm = (g[3] || REST).slice(); a.s = g[2] * narrow; }
      a.on = 1; a.goal = { x: x, y: g[1], s: g[2] * narrow, h: g[4] || .13, arm: g[3] || REST, off: off };
      if (P.still) { a.x = x; a.y = g[1]; a.op = 1; a.s = a.goal.s; a.h = a.goal.h; a.arm = a.goal.arm.slice(); }
    });
    gflip = b.balik ? 1 : 0; if (P.still) flip = gflip;
  }
  function step(dt) {
    var e = 1 - Math.exp(-dt * 3.2), i;
    clock += dt;
    if (!lamp.held && at > 0 && !P.still) { lamp.gx = Math.sin(clock * .43) * asp * .2; lamp.gy = .52 + Math.sin(clock * .31 + 1) * .13; }
    var le = 1 - Math.exp(-dt * (lamp.held ? 14 : 1.6)); lamp.x += (lamp.gx - lamp.x) * le; lamp.y += (lamp.gy - lamp.y) * le;
    lamp.pw += (lamp.gpw - lamp.pw) * (1 - Math.exp(-dt * 2.4));
    flip += (gflip - flip) * (1 - Math.exp(-dt * 4)); if (Math.abs(gflip - flip) < .004) flip = gflip;
    if (wipe >= 0) { wipe += dt / 1.5; if (wipe > .46 && pend != null) { place(pend, true); pend = null; } if (wipe >= 1) wipe = -1; }
    ORDER.forEach(function (o) {
      var a = A[o], g = a.goal; a.kick *= Math.exp(-dt * 2.6);
      if (!g) { a.op += (0 - a.op) * e; if (a.op < .02) a.on = 0; return; }
      var ox = a.x, k = o === 'kereta' ? 1 - Math.exp(-dt * .9) : e * .72;
      var gx = g.x; if (o === 'kereta' && !P.still) gx = Math.sin(clock * .5) * asp * .06;
      a.x += (gx - a.x) * k; a.vx = dt ? (a.x - ox) / dt : 0; a.y += (g.y - a.y) * e; a.s += (g.s - a.s) * e; a.h += (g.h - a.h) * e; a.op += (1 - a.op) * e;
      for (i = 0; i < 4; i++) a.arm[i] += (g.arm[i] - a.arm[i]) * e * .8;
    });
  }

  /* ---------- drawing ---------- */
  function drawActor(a, bay) {
    var n = a.n, live = P.still ? 0 : 1, m, f = Math.min(1, Math.abs(a.vx) * 1.6);
    if (n === 'nama') { var w = Math.min(asp * .92, 1.15) * a.s; m = mul(T(a.x, a.y), Z(w / 1024, -w / 1024)); return quad(TEX.nama, [0, 0, 1024, 256], mul(m, T(-512, -128)), .07, a.op, bay); }
    var r = ATLAS[n], k = a.s / r[3], sway = live * (Math.sin(clock * 1.5 + n.length) * .012 + Math.sin(clock * 9) * .03 * f) + a.kick * Math.sin(clock * 22) * .16;
    var hop = live * Math.abs(Math.sin(clock * 6)) * .022 * f + a.kick * .05;
    if (n === 'bride' || n === 'groom') {
      var body = mul(mul(T(a.x, a.y + hop), R(sway)), mul(Z(k, -k), T(-r[2] / 2, -r[3]))), s = n === 'bride' ? -1 : 1, hs = a.h;
      [1, 0].forEach(function (i) {
        var b = BAHU[n][i], a1 = a.arm[i * 2] + live * Math.sin(clock * 1.1 + i * 2 + (s > 0 ? 1 : 0)) * .09 + a.kick * .9, a2 = a.arm[i * 2 + 1] + live * Math.sin(clock * 1.4 + i) * .1;
        var up = mul(mul(body, T(b[0], b[1])), mul(mul(Z(s, 1), R(a1)), T(-145, -25))), fo = mul(up, mul(mul(T(147, 278), R(a2)), T(-147, -21)));
        if (!i) quad(TEX.w, r, body, hs, a.op, bay);
        quad(TEX.w, ATLAS.fo, fo, hs + .02, a.op, bay); quad(TEX.w, ATLAS.up, up, hs + .02, a.op, bay);
      });
      return;
    }
    if (n === 'nawala') { hop += live * Math.sin(clock * 1.8) * .025; m = mul(mul(T(a.x, a.y + hop), R(sway * 2)), Z(k * (1 - live * .1 * Math.abs(Math.sin(clock * 5))), -k)); }
    else if (n === 'kayon') m = mul(mul(T(a.x, a.y + hop), R(sway * 1.4)), Z(k, -k));
    else if (n === 'kereta') m = mul(mul(T(a.x, a.y + live * Math.abs(Math.sin(clock * 8)) * .006), R(0)), Z(k, -k));
    else m = mul(mul(T(a.x, a.y + hop + (n === 'cincin' ? live * Math.sin(clock) * .012 : 0)), R(sway)), Z(k, -k));
    quad(TEX.w, r, mul(m, T(-r[2] / 2, -r[3])), a.h, a.op, bay);
  }
  function draw() {
    var fl = P.still ? 1 : 1 + Math.sin(clock * 11) * .02 + Math.sin(clock * 27.3) * .015 + Math.sin(clock * 3.1) * .02;
    var back = flip > .5 ? 1 : 0, sq = Math.abs(Math.cos(flip * Math.PI)), dir = back ? -1 : 1, lx = lamp.x * dir;
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.06, .025, .015, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    function shared(pr) { gl.useProgram(pr.p); var u = pr.u; gl.uniform2f(u.l, lx, lamp.y); gl.uniform1f(u.asp, asp); gl.uniform1f(u.pw, lamp.pw * fl); gl.uniform1f(u.balik, back); gl.uniform1f(u.sq, sq * dir); }
    shared(bg); gl.disable(gl.BLEND); gl.uniform4f(bg.u.r, 0, 0, 1, 1); gl.uniform3f(bg.u.m, asp, 0, -asp / 2); gl.uniform3f(bg.u.n, 0, 1, 0); gl.uniform1f(bg.u.bayang, 0); gl.uniform1f(bg.u.h, 0); gl.uniform2f(bg.u.s, 1, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!ready) return;
    shared(sp); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    ORDER.forEach(function (o) { if (A[o].on) drawActor(A[o], 1); });
    if (back) ORDER.forEach(function (o) { if (A[o].on) drawActor(A[o], 0); });
    if (wipe >= 0) {   /* the kayon is swept past, close to the lamp: its shadow swallows the cloth and the scene changes behind it */
      var w = wipe, e = w * w * (3 - 2 * w), r = ATLAS.kayon, k = .85 / r[3];
      quad(TEX.w, r, mul(mul(mul(T(lamp.x + (.5 - e) * (1 + asp * .5), lamp.y - .42), R(Math.sin(w * 6.3) * .35)), Z(k, -k)), T(-r[2] / 2, -r[3])), .66 + .1 * Math.sin(w * Math.PI), 1, 1);
    }
  }
  function size() {
    var r = cv.getBoundingClientRect(); W = r.width; H = r.height; asp = W / H;
    var k = Math.min(window.devicePixelRatio || 1, 2) * q; cv.width = Math.round(W * k); cv.height = Math.round(H * k);
  }
  var last = 0, slow = 0, seen = 0, raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000 || 0), real = now - last; last = now;
    /* a phone that cannot keep up gets fewer pixels, not fewer movements */
    if (real < 250) { slow = slow * .95 + real * .05; if (++seen > 60 && slow > 24 && q > .5) { q *= .8; seen = 0; size(); } }
    step(dt); draw();
  }
  function run() { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ---------- the words and the way through ---------- */
  function say(now) {
    function put() { kata.innerHTML = BABAK[at].k(); kata.scrollTop = 0; kata.classList.remove('is-ganti'); }
    if (now || P.still) put(); else { kata.classList.add('is-ganti'); setTimeout(put, 360); }
    nav.hidden = at === 0; $('#mundur').textContent = t('Kembali', 'Back'); $('#maju').textContent = t('Lanjut', 'Next');
    $('#mundur').disabled = at <= 1; $('#maju').disabled = at === BABAK.length - 1;
    $('#babak').textContent = at + ' / ' + (BABAK.length - 1);
    $('#bunyi').textContent = t('Bunyi', 'Sound'); $('#bahasa').textContent = t('EN', 'ID');
  }
  function go(n) {
    n = Math.max(0, Math.min(BABAK.length - 1, n)); if (n === at) return;
    if (pend != null) { place(pend, true); pend = null; wipe = -1; }
    var from = BABAK[at], to = BABAK[n], sweep = !P.still && (to.wipe || n < at) && !(to.balik || from.balik && !to.wipe);
    at = n; G.kecrek(to.wipe ? 5 : 3); if (to.tancep) G.gong();
    if (sweep) { wipe = 0; pend = n; } else place(n, false);
    say();
  }
  function light(x, y) {
    if (at) return; if (x != null) { lamp.x = lamp.gx = x; lamp.y = lamp.gy = y; }
    lamp.gpw = 1; if (P.still) lamp.pw = 1; sound(true); G.gong(); setTimeout(function () { go(1); }, P.still ? 0 : 1500);
  }
  function sound(v) { if (v) v = G.start() !== false; else G.stop(); $('#bunyi').setAttribute('aria-pressed', !!v); }

  function pos(e) { var r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width - .5) * asp; return [flip > .5 ? -x : x, 1 - (e.clientY - r.top) / r.height]; }
  var from = null;
  cv.addEventListener('pointerdown', function (e) { var p = pos(e); from = { x: e.clientX, y: e.clientY, t: e.timeStamp }; lamp.held = 1; lamp.gx = p[0]; lamp.gy = p[1]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (!at) light(p[0], p[1]); });
  cv.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' && !from) return; var p = pos(e); lamp.held = 1; lamp.gx = p[0]; lamp.gy = p[1]; });
  function up(e) {
    if (e.pointerType !== 'mouse') lamp.held = 0; if (!from) return;
    var dx = e.clientX - from.x, dy = e.clientY - from.y, ms = e.timeStamp - from.t; from = null;
    if (at && ms < 280 && Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.4) return go(at + (dy < 0 ? 1 : -1));
    if (at && ms < 280 && Math.abs(dx) < 9 && Math.abs(dy) < 9) {   /* a tap on a puppet: it answers */
      var p = pos(e), best = null, bd = .24; ORDER.forEach(function (o) { var a = A[o]; if (!a.on || !a.goal || o === 'nama') return; var dd = Math.hypot(p[0] - a.x, (p[1] - a.y - a.s * .55) * .6); if (dd < bd) { bd = dd; best = a; } });
      if (best) { best.kick = 1; G.kecrek(2); G.note(best.n === 'bride' ? 9 : 5, .14); }
    }
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function () { from = null; lamp.held = 0; }); cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') lamp.held = 0; });
  /* swipes over the words turn the page too, unless the words themselves scroll */
  var ty = null; kata.addEventListener('touchstart', function (e) { ty = kata.scrollHeight > kata.clientHeight + 4 ? null : e.touches[0].clientY; }, { passive: true });
  kata.addEventListener('touchend', function (e) { if (ty == null || !at) return; var dy = e.changedTouches[0].clientY - ty; if (Math.abs(dy) > 50) go(at + (dy < 0 ? 1 : -1)); });
  var wheel = 0; window.addEventListener('wheel', function (e) { if (!at || document.querySelector('dialog[open]')) return; if (e.timeStamp - wheel > 220 && Math.abs(e.deltaY) > 6) go(at + (e.deltaY > 0 ? 1 : -1)); wheel = e.timeStamp; }, { passive: true });
  window.addEventListener('keydown', function (e) { if (document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (!at) return; if (/ArrowRight|ArrowDown|PageDown/.test(e.key)) go(at + 1); else if (/ArrowLeft|ArrowUp|PageUp/.test(e.key)) go(at - 1); });
  $('#maju').addEventListener('click', function () { go(at + 1); }); $('#mundur').addEventListener('click', function () { go(at - 1); });
  $('#bunyi').addEventListener('click', function () { sound(!G.on()); }); $('#bahasa').addEventListener('click', function () { P.setLang(P.lang() === 'en' ? 'id' : 'en'); });
  kata.addEventListener('click', function (e) { if (e.target.closest('[data-nyala]')) light(); if (e.target.closest('[data-ulang]')) go(1); });
  document.addEventListener('pameran-jawab', function () { A.bride.kick = A.groom.kick = 1; G.kecrek(6); });
  P.onLang(function () { say(true); });

  /* ---------- start ---------- */
  P.build(); say(true);
  if (!gl) { root.classList.add('tanpa-gl'); return; }
  bg = prog(VS, FBG); sp = prog(VS, FSP);
  var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  size(); window.addEventListener('resize', function () { size(); place(at, false); }); document.addEventListener('visibilitychange', run);
  cv.addEventListener('webglcontextlost', function () { cancelAnimationFrame(raf); root.classList.add('tanpa-gl'); });
  var c = navigator.connection || {}, small = c.saveData || /2g|3g/.test(c.effectiveType || '') || (navigator.deviceMemory || 8) <= 2;
  var im = new Image(); im.onload = function () {
    TEX.w = tex(im, 2048, 2048);
    (document.fonts ? document.fonts.load('400 100px Yeseva') : Promise.resolve()).catch(function () {}).then(function () { nameTex(); ready = true; place(0, true); A.kayon.op = 1; });
  }; im.src = small ? 'wayang-sm.webp' : 'wayang.webp';
  run();
  /* for checking a moment by hand and for the film of this page: jump, set the lamp, step the clock */
  window.LAKON = { go: function (n) { if (!at && n) { lamp.gpw = lamp.pw = 1; } at = n; pend = null; wipe = -1; place(n, true); say(true); }, next: function () { go(at + 1); }, lamp: function (x, y, on) { lamp.held = 1; lamp.gx = x; lamp.gy = y; if (on != null) lamp.gpw = on; }, tick: function (s, n) { cancelAnimationFrame(raf); for (var i = 0; i < (n || 1); i++) step(s); draw(); } };
})();
