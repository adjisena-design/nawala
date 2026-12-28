/* Tanpa Batas: one unbroken fall, from a galaxy to the diamond in the couple's ring, whose table holds the galaxy again.
   Every picture is painted to sit inside the one before it: S.s is the share of the parent it covers, S.c where its middle
   lies in the parent. The camera is one number, P: the whole part says which picture fills the view, the rest how far into
   its child we are. Pictures repeat for ever (P mod the number of pictures), the words (STOP) do not: the first lap is the
   invitation, the second the couple's story.
   For a new couple: the places from "laut" down to "teh" are theirs (their own island, city and hills), so those pictures
   are made again in the same way, each with the smaller one as its reference; the rest can stay. */
(function () {
  'use strict';
  var P = window.PAMERAN, D = P.D, t = P.t, $ = P.$, J = window.JATUH, root = document.documentElement, still = P.still;
  var cv = $('#layar'), kata = $('#kata'), nav = $('#nav'), tb = $('#tb');
  var LY = 9.461e15;
  /* f file, s and c: size and place in the parent, m: where its round edge fades (share of its side), a: how big it must be
     on screen before it takes over from the parent's own small version, k: its size at rest, w: how wide it is in metres,
     n: the colour of the shade under the words, x: what lives in it (1 galaxy, 2 lights, 3 diamond), e: what flies past on
     the way to its child (1 clouds, 2 stars) */
  var LV = [
    { f: 'galaksi', s: .46, c: [.5, .5], m: [.34, .5], a: [0, .01], k: 1.6, w: 1e5 * LY, n: '#04060F', x: 1, e: 2 },
    { f: 'bumi', s: .05, c: [.5, .5], m: [.34, .49], a: [.06, .3], k: 1.38, w: 2e7, n: '#03060E', x: 0, e: 0 },
    { f: 'nusantara', s: .311, c: [.5017, .5186], m: [.3, .49], a: [.31, .6], k: 1.7, w: 4.5e6, n: '#040B16', x: 0, e: 1 },
    { f: 'laut', s: .172, c: [.397, .494], m: [.3, .48], a: [.2, .5], k: 1.3, w: 1.1e6, n: '#040C18', x: 2, e: 0 },
    { f: 'jawa', s: .42, c: [.501, .5], m: [.3, .49], a: [.42, .7], k: 1.9, w: 4.6e5, n: '#06101A', x: 2, e: 1 },
    { f: 'dataran', s: .28, c: [.5515, .451], m: [.3, .48], a: [.3, .62], k: 2, w: 9e4, n: '#070F18', x: 2, e: 1 },
    { f: 'teh', s: .215, c: [.4995, .5005], m: [.3, .48], a: [.26, .6], k: 2, w: 900, n: '#08110F', x: 2, e: 0 },
    { f: 'taman', s: .28, c: [.5007, .5144], m: [.38, .49], a: [.3, .55], k: 1.3, w: 45, n: '#0B100A', x: 2, e: 0 },
    { f: 'meja', s: .17, c: [.5, .5005], m: [.4, .47], a: [.2, .42], k: 1.28, w: 3, n: '#160D07', x: 2, e: 0 },
    { f: 'peoni', s: .25, c: [.5, .501], m: [.34, .46], a: [.27, .5], k: 1.7, w: .16, n: '#1C100E', x: 0, e: 0 },
    { f: 'intan', s: .245, c: [.4998, .5017], m: [.444, .452], a: [.25, .4], k: 1.12, w: .0065, n: '#0A0A12', x: 3, e: 2 }
  ], N = LV.length;
  LV.forEach(function (l, i) { l.r = Math.log(l.k) / -Math.log(LV[(i + 1) % N].s); });

  /* ---------- the words ---------- */
  var S = D.story || [], names = P.esc(D.bride.short + ' & ' + D.groom.short);
  function b(label, attr, main) { return '<button type="button" ' + attr + (main ? ' class="utama"' : '') + '>' + label + '</button>'; }
  function a(label, href, main) { return '<a target="_blank" rel="noopener" href="' + P.esc(href) + '"' + (main ? ' class="utama"' : '') + '>' + label + '</a>'; }
  function kisah(i) { return function () { var s = S[i]; return '<h2>' + P.esc(P.two(s.title)) + ', ' + P.esc(P.two(s.when)) + '</h2><p>' + P.esc(P.two(s.text)) + '</p>'; }; }
  var STOP = [
    { l: 0, k: function () { return '<p>' + t('Undangan untuk', 'An invitation for') + '</p><h1>' + P.esc(P.guest || t('Tamu kami', 'Our guest')) + '</h1><p>' + t('Dari semua tempat di alam semesta, Anda ditunggu di satu titik.', 'Of all the places in the universe, you are awaited at one point.') + '</p><div class="tb__tombol">' + b(t('Jatuh ke sana', 'Fall towards it'), 'data-jatuh', 1) + '</div>'; } },
    { l: 1, k: function () { return '<h2>' + t('Satu planet', 'One planet') + '</h2><p>' + t('Delapan miliar orang tinggal di sini. Dua di antaranya sedang menyiapkan pesta.', 'Eight billion people live here. Two of them are preparing a party.') + '</p>'; } },
    { l: 3, k: function () { return '<h2>' + t('Satu pulau', 'One island') + '</h2><p>' + t('Di antara lampu-lampu ini, ' + P.esc(D.bride.short) + ' dan ' + P.esc(D.groom.short) + ' saling menemukan.', 'Among these lights, ' + P.esc(D.bride.short) + ' and ' + P.esc(D.groom.short) + ' found each other.') + '</p>'; } },
    { l: 5, k: function () { return '<h2 class="kecil">' + P.esc(D.bride.full) + '</h2><p>' + P.esc(P.two(D.bride.parents)) + '</p><h2 class="kecil">' + P.esc(D.groom.full) + '</h2><p>' + P.esc(P.two(D.groom.parents)) + '</p>'; } },
    { l: 6, k: function () { var e = P.events()[0] || {}; return '<h2>' + P.esc(e.place) + '</h2><p>' + P.esc(e.address) + '</p>' + (e.map ? '<div class="tb__tombol">' + a(t('Buka peta', 'Open the map'), e.map) + '</div>' : ''); } },
    { l: 7, k: function () { var n = P.left().d; return '<h2>' + P.day() + '</h2>' + P.events().map(function (e) { return '<p class="kuat">' + P.esc(e.title) + ', ' + P.esc(e.time) + '</p>'; }).join('') + (n ? '<p>' + t(n + ' hari lagi', n + ' days to go') + '</p>' : '') + '<div class="tb__tombol">' + a(t('Simpan tanggal', 'Save the date'), P.calendar()) + '</div>'; } },
    { l: 8, k: function () { return '<h2>' + t('Ada tempat untuk Anda', 'There is a place for you') + '</h2><p>' + t('Beri tahu kami apakah Anda akan mengisinya.', 'Let us know whether you will fill it.') + '</p><div class="tb__tombol">' + b(t('Jawab undangan', 'Answer'), 'data-buka="jawab"', 1) + b(t('Ucapan', 'Wishes'), 'data-buka="ucapan"') + b(t('Kado', 'Gift'), 'data-buka="kado"') + '</div>'; } },
    { l: 9, k: function () { return '<h1>' + names + '</h1><p>' + t('Masih ada yang lebih kecil dari ini.', 'There is something smaller still.') + '</p>'; } },
    { l: 10, k: function () { return '<h2>' + t('Lihat ke dalamnya', 'Look inside it') + '</h2><p>' + t('Ada satu alam semesta lagi. Yang ini milik mereka berdua.', 'There is another universe in there. This one belongs to the two of them.') + '</p>'; } },
    { l: 12, s: 0 }, { l: 15, s: 1 }, { l: 20, s: 2 },
    { l: 22, k: function () { return '<h2>' + t('Tidak ada ujungnya', 'There is no end to it') + '</h2><p>' + t('Seperti janji yang akan mereka ucapkan.', 'Like the promise they are about to make.') + '</p><div class="tb__tombol">' + b(t('Ulangi', 'Again'), 'data-ulang') + (P.sample ? a(t('Pesan semesta kami', 'Order our own universe'), P.order('Tanpa Batas'), 1) : '') + '</div>'; } }
  ].filter(function (s) { if (s.s == null) return true; s.k = kisah(s.s); return !!S[s.s]; });
  STOP.forEach(function (s) { s.p = s.l + LV[s.l % N].r; });

  /* ---------- WebGL ---------- */
  var gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }), two = !!gl; if (!gl) gl = cv.getContext('webgl', { alpha: false, antialias: false });
  var VS = 'attribute vec2 a;uniform vec4 r;varying vec2 u;varying vec2 w;void main(){u=a;w=r.xy+a*r.zw;gl_Position=vec4(w*2.-1.,0.,1.);gl_Position.y=-gl_Position.y;}';
  var FS = 'precision highp float;varying vec2 u,w;uniform sampler2D x;uniform vec2 m,v,tilt;uniform float op,fx,T,bl,dk;' +
    'float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}' +
    'void main(){vec2 c=u-.5;float d=length(c);float a=op*(1.-smoothstep(m.x,m.y,d));if(a<.003)discard;vec2 q=u;' +
    'if(fx>.5&&fx<1.5){float s=sin(T*.018),k=cos(T*.018);q=.5+mat2(k,-s,s,k)*c;}' +
    'vec3 z;if(bl>.004){z=vec3(0.);for(int i=0;i<6;i++){float j=(float(i)+h1(w+float(i))*.9)/6.;z+=texture2D(x,q+(v-q)*bl*j).rgb;}z/=6.;}else z=texture2D(x,q).rgb;' +
    /* lamps and candles are never quite still */
    'if(fx>1.5&&fx<2.5){float l=smoothstep(.55,.95,z.r)*step(z.b,z.r*.72);float r=sin(u.x*97.)*sin(u.y*89.);z*=1.+l*(.12*sin(T*(3.+floor(r*2.))+r*20.)*sin(T*7.3+r*9.)+.08);}' +
    /* the facets answer to the hand that holds the phone */
    'if(fx>2.5){float an=atan(c.y,c.x)/6.2832*32.;vec2 g=vec2(floor(an+.5*floor(d*14.)),floor(d*14.));float r=h1(g+3.);float s=pow(.5+.5*sin(r*6.28+tilt.x*7.+tilt.y*5.*(r-.5)+T*.5),10.);float l=dot(z,vec3(.33));' +
    'vec3 rain=.6+.4*cos(6.28*(r+tilt.x*.6+vec3(0.,.33,.67)));z+=smoothstep(.2,.7,l)*s*rain*.75;}' +
    'gl_FragColor=vec4(z*a*dk,a);}';
  /* what flies past between two pictures: clouds near the ground, stars far from it */
  var FE = 'precision highp float;varying vec2 u,w;uniform sampler2D x;uniform vec2 o;uniform float asp,op,ph,fx;' +
    'float h1(float n){return fract(sin(n*91.7)*43758.5);}' +
    'void main(){vec2 p=(w-o)*vec2(asp,1.);float d=length(p);vec3 c=vec3(0.);float a=0.;' +
    'if(fx<1.5){for(int i=0;i<3;i++){float f=fract(ph+float(i)/3.);float n=texture2D(x,p/(.25+f*f*5.)*.55+float(i)*.37).r;float k=smoothstep(.5,.86,n)*sin(3.1416*f);a+=(1.-a)*k*.85;}a*=smoothstep(-.1,.45,d+op*.25);c=vec3(.60,.66,.77);}' +
    'else{float an=atan(p.y,p.x)*38.2;for(int i=0;i<2;i++){float g=floor(an*(1.+float(i)*.7))+float(i)*300.;float r=h1(g);float f=fract(ph*(1.+r)+r*7.);float e=f*f*1.5;float l=.02+f*.28;float s=smoothstep(e-l,e,d)*(1.-smoothstep(e,e+.012,d));float th=1.-smoothstep(.1,.5,abs(fract(an*(1.+float(i)*.7))-.5));s*=th*step(.62,h1(g+9.))*f;a=max(a,s);}c=mix(vec3(.75,.85,1.),vec3(1.,.86,.62),h1(floor(an)));}' +
    'a*=op;gl_FragColor=vec4(c*a,a);}';
  function prog(v, f) { var p = gl.createProgram();[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); var u = {}, i, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (i = 0; i < n; i++) { var k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p: p, u: u }; }
  var pic, fly, awan, W = 1, H = 1, U = 1, F = [.5, .4], q = 1;

  /* the pictures: fetched in the order of the fall, kept on the card only near the camera */
  var c = navigator.connection || {}, small = c.saveData || /2g|3g/.test(c.effectiveType || '') || Math.min(screen.width, screen.height) < 700;
  function load(i) {
    var l = LV[i % N]; if (l.want) return; l.want = 1;
    var im = new Image(); im.decoding = 'async'; im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { l.im = im; wake(); }); }; im.onerror = function () { l.want = 0; }; im.src = SRC[l.f + (small ? '-sm' : '')];
  }
  var SRC = { 'galaksi': 'g/galaksi.webp', 'bumi': 'g/bumi.webp', 'nusantara': 'g/nusantara.webp', 'laut': 'g/laut.webp', 'jawa': 'g/jawa.webp', 'dataran': 'g/dataran.webp', 'teh': 'g/teh.webp', 'taman': 'g/taman.webp', 'meja': 'g/meja.webp', 'peoni': 'g/peoni.webp', 'intan': 'g/intan.webp' };
  Object.keys(SRC).forEach(function (k) { SRC[k + '-sm'] = SRC[k].replace('.webp', '-sm.webp').replace(/^data:.*/, SRC[k]); });
  function tex(l) {
    if (l.x_ || !l.im) return l.x_;
    var x = l.x_ = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, l.im);
    if (two) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, two ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return x;
  }
  function cloudTex() {   /* a tile of soft noise, 256 square */
    var n = 256, o = new Uint8Array(n * n * 4), G = [], i, x, y, k; for (i = 0; i < 4096; i++) G.push(Math.random());
    function v(x, y, m) { var a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); function r(p, s) { return G[(((p % m) + m) % m) * 64 + (((s % m) + m) % m)]; } return (r(a, b) * (1 - f) + r(a + 1, b) * f) * (1 - g) + (r(a, b + 1) * (1 - f) + r(a + 1, b + 1) * f) * g; }
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) { k = v(x / 64, y / 64, 4) * .5 + v(x / 32, y / 32, 8) * .26 + v(x / 16, y / 16, 16) * .14 + v(x / 8, y / 8, 32) * .07 + v(x / 4, y / 4, 64) * .03; i = (y * n + x) * 4; o[i] = o[i + 1] = o[i + 2] = Math.min(255, k * 300); o[i + 3] = 255; }
    awan = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, awan); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  }

  /* ---------- the camera ---------- */
  var at = 0, pos = STOP[0].p, vel = 0, glide = null, hold = 0, drag = null, clock = 0, tilt = [0, 0], gt = [0, 0], falling = false;
  function smooth(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function draw() {
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.012, .02, .05, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var p = Math.max(0, pos + (glide || drag || still ? 0 : Math.sin(clock * .4) * .012)), L = Math.floor(p), f = p - L, C = LV[(L + 1) % N], z = Math.pow(1 / C.s, f), side = U * z, k = (1 - 1 / z) / (1 - C.s), v = [.5 + (C.c[0] - .5) * k, .5 + (C.c[1] - .5) * k], list = [], i;
    var mid = [F[0] * W + (.5 - v[0]) * side, F[1] * H + (.5 - v[1]) * side], far = Math.hypot(Math.max(F[0], 1 - F[0]) * W, Math.max(F[1], 1 - F[1]) * H);
    list.push({ i: L, x: mid[0], y: mid[1], s: side });
    var o = list[0]; for (i = L; i > Math.max(0, L - 2); i--) { var me = LV[i % N], ps = o.s / me.s; o = { i: i - 1, x: o.x + (.5 - me.c[0]) * ps, y: o.y + (.5 - me.c[1]) * ps, s: ps }; list.unshift(o); }
    o = list[list.length - 1]; for (i = L + 1; i <= L + 2; i++) { var ch = LV[i % N]; o = { i: i, x: o.x + (ch.c[0] - .5) * o.s, y: o.y + (ch.c[1] - .5) * o.s, s: o.s * ch.s }; list.push(o); }
    /* start at the smallest picture that hides everything behind it */
    var from = 0; list.forEach(function (o, n) { var l = LV[o.i % N], off = Math.hypot(o.x - F[0] * W, o.y - F[1] * H); if (tex(l) && l.m[0] * o.s > far + off && o.s / U > l.a[1]) from = n; });
    gl.useProgram(pic.p); var u = pic.u, bl = still ? 0 : Math.min(.34, Math.abs(vel) * .13);
    gl.uniform1f(u.T, still ? 0 : clock); gl.uniform2f(u.tilt, tilt[0], tilt[1]);
    var sky = list.filter(function (o) { return o.i % N === 1; })[0];
    list.slice(from).forEach(function (o) {
      var dark = sky && o.i < sky.i ? smooth(.09, .55, sky.s / U) : 0;        /* the galaxy goes dark around the Earth: we are inside it now */
      var l = LV[o.i % N], x = tex(l), op = o.i ? smooth(l.a[0], l.a[1], o.s / U) : 1; if (!x || op <= 0 || o.s < 4) return;
      gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform4f(u.r, (o.x - o.s / 2) / W, (o.y - o.s / 2) / H, o.s / W, o.s / H); gl.uniform2f(u.m, l.m[0], l.m[1]); gl.uniform1f(u.op, op); gl.uniform1f(u.fx, l.x); gl.uniform1f(u.dk, 1 - dark);
      gl.uniform2f(u.v, .5 + (F[0] * W - o.x) / o.s, .5 + (F[1] * H - o.y) / o.s); gl.uniform1f(u.bl, bl); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    var e = LV[L % N].e, am = e && !still ? smooth(.12, .5, f) * (1 - smooth(.55, .95, f)) * (e === 2 ? Math.min(1, Math.abs(vel) * 1.4) : .9) : 0;
    if (am > .01) { gl.useProgram(fly.p); u = fly.u; gl.bindTexture(gl.TEXTURE_2D, awan); gl.uniform4f(u.r, 0, 0, 1, 1); gl.uniform2f(u.o, F[0], F[1]); gl.uniform1f(u.asp, W / H); gl.uniform1f(u.op, am); gl.uniform1f(u.ph, p * (e === 2 ? 1.6 : 1.3)); gl.uniform1f(u.fx, e); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    /* forget the pictures that are far away */
    LV.forEach(function (l, i) { if (!l.x_) return; var d = ((i - L) % N + N) % N; if (d > 3 && d < N - 2) { gl.deleteTexture(l.x_); l.x_ = null; } });
    ruler(L, f, z);
  }
  /* how wide the view is, in words */
  var said = '';
  function fmt(m) {
    function n(v) { var s = v >= 100 ? Math.round(v / Math.pow(10, Math.floor(Math.log10(v)) - 1)) * Math.pow(10, Math.floor(Math.log10(v)) - 1) : v >= 10 ? Math.round(v) : Math.round(v * 10) / 10; return s.toLocaleString(P.lang() === 'en' ? 'en-GB' : 'id-ID'); }
    if (m > LY * .1) { var y = m / LY; return y >= 1000 ? n(y / 1000) + t(' ribu tahun cahaya', ' thousand light years') : n(y) + t(' tahun cahaya', ' light years'); }
    var k = m / 1000; return k >= 1e9 ? n(k / 1e9) + t(' miliar km', ' billion km') : k >= 1e6 ? n(k / 1e6) + t(' juta km', ' million km') : k >= 1 ? n(k) + ' km' : m >= 1 ? n(m) + ' m' : m >= .01 ? n(m * 100) + ' cm' : n(m * 1000) + ' mm';
  }
  function ruler(L, f, z) { var A = LV[L % N], B = LV[(L + 1) % N], k = f < A.r ? 0 : (f - A.r) / (1 - A.r), s = fmt(Math.exp(Math.log(f < A.r ? A.w / z : A.w / A.k) * (1 - k) + Math.log(B.w) * k)); if (s !== said) $('#lebar').textContent = said = s; }

  function go(n) {
    n = Math.max(0, Math.min(STOP.length - 1, n)); var g = STOP[n].p, d = Math.abs(g - pos); at = n; hold = 0;
    for (var i = Math.floor(Math.min(g, pos)); i <= Math.ceil(Math.max(g, pos)) + 2; i++) load(i);
    if (still || d < .0005) { pos = g; vel = 0; glide = null; land(); wake(); return; }
    glide = { a: pos, b: g, t: 0, d: Math.min(5.2, 1.1 + d * 1.35) }; fall(true); wake();
  }
  function fall(v) { if (v !== falling) { falling = v; root.classList.toggle('is-jatuh', v); } }
  function land() { fall(false); say(); J.bell(at); }
  function nearest(d) { var i, best = 0, bd = 1e9; for (i = 0; i < STOP.length; i++) { var x = STOP[i].p - pos; if (d && x * d < 0) continue; x = Math.abs(x); if (x < bd) { bd = x; best = i; } } return bd > 1e8 ? (d > 0 ? STOP.length - 1 : 0) : best; }
  function ready(p) { for (var i = Math.floor(p); i <= Math.floor(p) + 1; i++) if (!LV[i % N].im) { load(i); return false; } return true; }
  function step(dt) {
    clock += dt; var was = pos;
    if (glide) {
      var k = glide.t / glide.d, nx = Math.min(1, k + dt / glide.d), e = nx < .5 ? 4 * nx * nx * nx : 1 - Math.pow(-2 * nx + 2, 3) / 2, to = glide.a + (glide.b - glide.a) * e;
      if (ready(to)) { glide.t += dt; pos = to; }                    /* wait for a picture that is still on its way */
      if (nx >= 1 && pos === to) { pos = glide.b; glide = null; vel = 0; land(); }
    } else if (hold) { var h = Math.min(1, (clock - hold) / 1.2) * .55, w = pos + h * dt; if (ready(w)) pos = Math.min(w, STOP[STOP.length - 1].p); fall(true); }
    var v = dt ? (pos - was) / dt : 0; vel += (v - vel) * (1 - Math.exp(-dt * 12));
    tilt[0] += (gt[0] - tilt[0]) * (1 - Math.exp(-dt * 6)); tilt[1] += (gt[1] - tilt[1]) * (1 - Math.exp(-dt * 6));
    J.set(pos, vel); tb.style.setProperty('--n', LV[Math.round(pos - LV[Math.floor(pos) % N].r * .5) % N].n);
  }
  var raf = 0, last = 0, slow = 0, seen = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame); var real = now - last, dt = Math.min(.05, real / 1000 || 0); last = now;
    if (real < 250) { slow = slow * .95 + real * .05; if (++seen > 60 && slow > 24 && q > .5) { q *= .8; seen = 0; size(); } }
    step(dt); draw();
  }
  function wake() { if (still && pic) { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { step(0); draw(); }); } }
  function run() { cancelAnimationFrame(raf); if (still) return wake(); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function size() {
    W = innerWidth; H = innerHeight; var wide = W >= 900; U = wide ? Math.min(H, W * .62) : Math.min(W, H * .5); F = wide ? [.67, .5] : [.5, H < 700 ? .28 : .33];
    var k = Math.min(devicePixelRatio || 1, wide ? 1.5 : 2) * q; cv.width = Math.round(W * k); cv.height = Math.round(H * k); wake();
  }

  /* ---------- the hands ---------- */
  function say() {
    kata.innerHTML = STOP[at].k(); nav.hidden = at === 0; $('#mundur').textContent = t('Menjauh', 'Back out'); $('#maju').textContent = t('Lebih dekat', 'Closer');
    $('#mundur').disabled = at === 0; $('#maju').disabled = at === STOP.length - 1; $('#ket').textContent = t('Lebar pandangan', 'Width of the view'); said = '';
    $('#bunyi').textContent = t('Bunyi', 'Sound'); $('#bahasa').textContent = t('EN', 'ID');
  }
  function sound(v) { if (v) v = J.start() !== false; else J.stop(); $('#bunyi').setAttribute('aria-pressed', !!v); }
  function begin() { sound(true); go(1); }
  var pts = {}, pinch = 0;
  cv.addEventListener('pointerdown', function (e) {
    pts[e.pointerId] = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    if (at === 0 && !glide) return begin();
    var n = Object.keys(pts).length; glide = null; hold = 0;
    if (n === 2) { var k = Object.values(pts); pinch = Math.hypot(k[0][0] - k[1][0], k[0][1] - k[1][1]); }
    drag = { y: e.clientY, p: pos, p0: pos, y0: e.clientY, t: e.timeStamp, m: 0 }; clearTimeout(cv.hold); if (n === 1 && !still) cv.hold = setTimeout(function () { if (drag && !drag.m) { hold = clock || .001; } }, 260);
  });
  cv.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') gt = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1];
    if (!drag || !pts[e.pointerId]) return; pts[e.pointerId] = [e.clientX, e.clientY]; var k = Object.values(pts), np;
    if (k.length === 2) { var d = Math.hypot(k[0][0] - k[1][0], k[0][1] - k[1][1]); np = pos + Math.log(d / pinch) / 1.4; pinch = d; drag.m = 1; }
    else { gt = [e.clientX / W * 2 - 1, e.clientY / H * 2 - 1]; if (Math.abs(e.clientY - drag.y0) < 8 && !drag.m) return; if (!drag.m) { drag.m = 1; drag.y = e.clientY; hold = 0; } np = pos + (drag.y - e.clientY) / H * 1.7; drag.y = e.clientY; }
    np = Math.max(0, Math.min(STOP[STOP.length - 1].p, np)); if (ready(np)) pos = np; fall(Math.abs(pos - STOP[at].p) > .04); wake();
  });
  function up(e) {
    delete pts[e.pointerId]; clearTimeout(cv.hold); if (!drag) return; if (Object.keys(pts).length) { drag.y = Object.values(pts)[0][1]; return; }
    var moved = pos - drag.p0; drag = null; var was = hold; hold = 0; if (Math.abs(moved) < .01 && !was) return go(at);
    go(nearest(Math.abs(moved) > .05 ? moved : 0));
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  var ty = null; tb.addEventListener('touchstart', function (e) { ty = e.target === cv ? null : e.touches[0].clientY; }, { passive: true });
  tb.addEventListener('touchend', function (e) { if (ty == null || !at) return; var d = e.changedTouches[0].clientY - ty; if (Math.abs(d) > 50) go(at + (d < 0 ? 1 : -1)); });
  var wt = 0; addEventListener('wheel', function (e) { if (document.querySelector('dialog[open]')) return; if (e.timeStamp - wt > 220 && Math.abs(e.deltaY) > 6) { if (!at) begin(); else go(at + (e.deltaY > 0 ? 1 : -1)); } wt = e.timeStamp; }, { passive: true });
  addEventListener('keydown', function (e) { if (document.querySelector('dialog[open]')) return; if (/ArrowRight|ArrowDown|PageDown/.test(e.key)) { if (!at) begin(); else go(at + 1); } else if (/ArrowLeft|ArrowUp|PageUp/.test(e.key)) go(at - 1); });
  addEventListener('deviceorientation', function (e) { if (e.gamma != null) gt = [Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30))]; });
  $('#maju').addEventListener('click', function () { go(at + 1); }); $('#mundur').addEventListener('click', function () { go(at - 1); });
  $('#bunyi').addEventListener('click', function () { sound(!J.on()); }); $('#bahasa').addEventListener('click', function () { P.setLang(P.lang() === 'en' ? 'id' : 'en'); });
  kata.addEventListener('click', function (e) { if (e.target.closest('[data-jatuh]')) begin(); if (e.target.closest('[data-ulang]')) { pos = STOP[0].p; go(0); } });
  P.onLang(say);

  /* ---------- start ---------- */
  P.build(); say();
  if (!gl) { root.classList.add('tanpa-gl'); return; }
  pic = prog(VS, FS); fly = prog(VS, FE); cloudTex();
  var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  size(); addEventListener('resize', size); document.addEventListener('visibilitychange', run);
  cv.addEventListener('webglcontextlost', function () { cancelAnimationFrame(raf); root.classList.add('tanpa-gl'); });
  load(0); load(1); setTimeout(function () { for (var i = 2; i < N; i++) load(i); }, 1200); run();
  /* for checking a moment by hand: put the camera anywhere, stop the clock */
  window.TANPA = { go: function (n) { glide = null; hold = 0; at = n; pos = STOP[n].p; vel = 0; land(); }, at: function (p, v) { glide = null; pos = p; vel = v || 0; fall(true); }, draw: function () { cancelAnimationFrame(raf); step(0); draw(); }, loaded: function () { return LV.every(function (l) { return l.im; }); }, stops: STOP.length };
})();
