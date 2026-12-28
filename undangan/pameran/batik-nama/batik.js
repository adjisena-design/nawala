/* Batik Nama: the guest makes the couple's cloth. Wax is drawn on with the finger (canting), the cloth is dipped in two
   dyes, the wax is rubbed away, and the pattern can then be read letter by letter. The pattern itself is counted from the
   names, the date and the guest (motif.js), so nothing here has to be drawn again for a new couple.
   The cloth is one shader: a tile of tones (BATIK.make), where the wax lies (paint), how high each dye has been. */
(function () {
  'use strict';
  var P = window.PAMERAN, D = P.D, t = P.t, $ = P.$, G = window.GAMELAN, root = document.documentElement, still = P.still;
  var cv = $('#kain'), kata = $('#kata'), nav = $('#nav'), kartu = $('#kartu'), huruf = $('#huruf'), canting = $('#canting');
  var nb = D.bride.short, ng = D.groom.short, M = null;

  /* ---------- the steps ---------- */
  function b(label, attr, main) { return '<button type="button" ' + attr + (main ? ' class="utama"' : '') + '>' + label + '</button>'; }
  function a(label, href, main) { return '<a target="_blank" rel="noopener" href="' + P.esc(href) + '"' + (main ? ' class="utama"' : '') + '>' + label + '</a>'; }
  function dye(i) { return P.esc(P.two(M.dye.n[i])); }
  function own(l, n) { return l.length < n.replace(/[^\p{L}]/gu, '').length; }
  function read(l, n) { var f = l[0]; return t('Satu kelopak untuk satu huruf. Kelopak ' + f.c + ' berisi ' + f.n + ' titik, karena ' + f.c + ' huruf ke-' + f.n + ' dalam abjad.', 'One petal for each letter. Petal ' + f.c + ' holds ' + f.n + (f.n > 1 ? ' dots' : ' dot') + ', because ' + f.c + ' is letter number ' + f.n + ' of the alphabet.'); }
  /* v: where we look [x, y, tiles across the short side, turn], and what the cloth is in: w wax drawn, 1 and 2 the dyes, k scraped, r wax gone, z folds */
  var KERJA = [0, 0, 1.12, 0];
  var STEP = [
    { v: KERJA, k: function () { return '<p>' + t('Selembar kain untuk', 'A cloth for') + '</p><h1>' + P.esc(P.guest || t('Tamu kami', 'Our guest')) + '</h1><p>' + t('Motifnya dihitung dari dua nama, satu tanggal, dan nama Anda. Kainnya masih polos. Anda yang membatiknya.', 'Its pattern is counted from two names, one date and your own name. The cloth is still plain. You will make the batik.') + '</p><div class="bn__tombol">' + b(t('Ambil canting', 'Take the wax pen'), 'data-mulai', 1) + '</div>'; } },
    { v: KERJA, alat: 'canting', k: function () { return '<h2>' + t('Tutup garisnya dengan malam', 'Cover the lines with wax') + '</h2><p>' + t('Usap kainnya. Yang tertutup malam tidak akan terkena warna.', 'Stroke the cloth. What lies under the wax will stay free of colour.') + '</p>'; } },
    { v: KERJA, w: 1, alat: 'celup', d: 1, k: function () { return '<h2>' + t('Celupan pertama: ' + dye(0), 'First dip: ' + dye(0)) + '</h2><p>' + t('Tarik pewarnanya naik dari bawah dengan jari Anda.', 'Pull the dye up from below with your finger.') + '</p>'; } },
    { v: KERJA, w: 1, 1: 1, k1: 1, alat: 'celup', d: 2, k: function () { return '<h2>' + t('Celupan kedua: ' + dye(1), 'Second dip: ' + dye(1)) + '</h2><p>' + t('Sebagian malam dikerok, sebagian ditutup lagi. Tarik warna keduanya naik.', 'Some wax is scraped off, some is laid on again. Pull the second colour up.') + '</p>'; } },
    { v: KERJA, w: 1, 1: 1, 2: 1, k1: 1, alat: 'lorod', k: function () { return '<h2>' + t('Luruhkan malamnya', 'Take the wax away') + '</h2><p>' + t('Gosok kainnya, dan lihat apa yang selama ini Anda jaga.', 'Rub the cloth and see what you have been keeping safe.') + '</p>'; } },
    { v: [0, 0, .84, 0], jadi: 1, h: 'bride', k: function () { return '<h2>' + P.esc(D.bride.full) + '</h2><p>' + P.esc(P.two(D.bride.parents)) + '</p><p>' + read(M.bride, nb) + '</p>'; } },
    { v: [.5, .5, .82, 0], jadi: 1, h: 'groom', k: function () { return '<h2>' + P.esc(D.groom.full) + '</h2><p>' + P.esc(P.two(D.groom.parents)) + '</p><p>' + t('Bunga runcing ini namanya. Dibaca dengan cara yang sama.', 'This pointed flower is his name, read in the same way.') + '</p>'; } },
    { v: [0, 0, .36, .12], jadi: 1, k: function () { return '<h2>' + P.day() + '</h2><p>' + t(M.day + ' titik untuk tanggalnya, ' + M.month + ' garis untuk bulannya.', M.day + ' dots for the day, ' + M.month + ' rays for the month.') + '</p>' + P.events().map(function (e) { return '<p class="kuat">' + P.esc(e.title) + ', ' + P.esc(e.time) + '</p>'; }).join('') + P.events().filter(function (e, i, l) { return !i || e.place !== l[0].place; }).map(function (e) { return '<p>' + P.esc(e.place) + ', ' + P.esc(e.address) + '</p>'; }).join('') + '<div class="bn__tombol">' + (P.events()[0] && P.events()[0].map ? a(t('Buka peta', 'Open the map'), P.events()[0].map) : '') + a(t('Simpan tanggal', 'Save the date'), P.calendar()) + '</div>'; } },
    { v: [.5, 0, .5, .2], jadi: 1, k: function () { return '<h2>' + t('Dan ini Anda', 'And this is you') + '</h2><p>' + t('Setiap biji berisi ' + M.seeds + ' titik, sebanyak huruf di nama Anda. Tanpa Anda, kain ini berbeda.', 'Each seed holds ' + M.seeds + ' dots, as many as the letters of your name. Without you, this would be another cloth.') + '</p><div class="bn__tombol">' + b(t('Jawab undangan', 'Answer'), 'data-buka="jawab"', 1) + b(t('Ucapan', 'Wishes'), 'data-buka="ucapan"') + b(t('Kado', 'Gift'), 'data-buka="kado"') + '</div>'; } },
    { v: [.1, .15, 2.5, .32], jadi: 1, z: 1, k: function () { return '<h2>' + P.esc(nb + ' & ' + ng) + '</h2><p>' + (coba ? t('Ini kain dengan nama yang Anda tulis.', 'This is the cloth with the names you wrote.') : t('Sampai bertemu. Simpan kain ini, tidak ada dua yang sama untuk nama dan tanggal yang berbeda.', 'See you there. Keep this cloth. Other names and another date make another one.')) + '</p><div class="bn__tombol">' + b(t('Simpan kain', 'Save the cloth'), 'data-simpan', !P.sample) + (P.sample ? a(t('Pesan kain kami', 'Order our cloth'), P.order('Batik Nama'), 1) : '') + '</div>' + (P.sample ? '<div class="bn__coba"><label>' + t('Coba nama Anda', 'Try your name') + '<input id="n1" maxlength="14" autocomplete="off" value="' + P.esc(nb) + '"></label><label>' + t('dan namanya', 'and theirs') + '<input id="n2" maxlength="14" autocomplete="off" value="' + P.esc(ng) + '"></label></div>' : ''); } }
  ], coba = false;

  /* ---------- WebGL ---------- */
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  var VS = 'attribute vec2 a;varying vec2 s;void main(){s=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}';
  var FS = 'precision highp float;varying vec2 s;uniform sampler2D x,g,o;uniform vec2 R,F;uniform vec4 v;uniform float U,T,au,kr,lo,h,m1,m2,wet,zf,px,first;uniform vec3 A,B;' +
    'vec2 rot(vec2 p,float a){float c=cos(a),q=sin(a);return vec2(p.x*c-p.y*q,p.x*q+p.y*c);}' +
    'vec4 M(vec2 u){return smoothstep(.36,.64,texture2D(x,u));}' +
    'void main(){vec2 p=s*R;float n1=texture2D(o,p/310.).r,n2=texture2D(o,p/71.+.3).r;' +
    /* the finished cloth hangs: folds bend it and shade it */
    'float fx=p.x/U*7.+sin(p.y/U*1.7)*.9+n1*.8;float fold=sin(fx+T*.35)*.6+sin(fx*.53+1.7-T*.22)*.5;vec2 pp=p+zf*vec2(cos(fx+T*.35)*.022,sin(fx*.5+T*.3)*.012)*U;' +
    'vec2 u=v.xy+rot((pp-F)/U,v.w)*v.z;u+=(vec2(n1,n2)-.5)*.0026;vec4 m=M(u);float K=m.r,S2=m.g,S1=m.b;' +
    'vec4 pg=texture2D(g,s);float ink=max(pg.r,smoothstep(1.-au,1.-au+.16,n1*.6+n2*.3+.05));if(au>=1.)ink=1.;if(au<=0.)ink=pg.r;ink=smoothstep(.25,.6,ink);' +
    'float w1=min(1.,K+S2),w2=min(1.,K+S1),lie=mix(w1,w2,kr);' +
    /* cracks in the wax let a little dye through */
    'float ck=abs(texture2D(o,u*1.7).r-.5),c2=abs(texture2D(o,u*2.9+.4).r-.47);float crack=smoothstep(.012,.0,ck)*.8+smoothstep(.009,.0,c2)*.6;' +
    'float edge=(n2-.5)*.05+(n1-.5)*.05;float r1=smoothstep(-.012,.012,m1-(1.-s.y)+edge),r2=smoothstep(-.012,.012,m2-(1.-s.y)+edge);' +
    'float d1=r1*max(1.-w1,crack*.5*w1),d2=r2*max(1.-w2,crack*.4*w2);d1*=.9+.1*n1;d2*=.9+.1*n2;' +
    'float wv=sin(p.x*px*1.9)*sin(p.y*px*1.9);vec3 c=vec3(.955,.905,.80)*(.965+.05*n1+.02*wv);' +
    'c=mix(c,c*vec3(.66,.60,.58),(1.-min(first,1.))*(K*.62+(S2+S1)*.12));' +          /* the pencil lines */
    'c*=mix(vec3(1.),A,d1);c*=mix(vec3(1.),B,d2);c*=1.+.05*wv*(1.-w1*.5);' +
    'float gone=max(lo,pg.g);gone=lo>=1.?1.:smoothstep(.2,.6,gone);float wx=lie*ink*(1.-gone);' +
    'float e=.0016*v.z+.0007;float lit=(texture2D(x,u+vec2(e,e)).r-texture2D(x,u-vec2(e,e)).r);' +
    'vec3 am=mix(vec3(.80,.52,.20),vec3(.93,.70,.34),n2)*(1.-lit*.5)*(1.-crack*.35);c=mix(c,mix(c*vec3(1.,.8,.5),am,.8),wx*.94);' +
    'float below=smoothstep(-.004,.004,h-(1.-s.y)+.006*sin(s.x*14.+T*2.4)+.004*sin(s.x*31.-T*3.1)+edge*.12);below*=step(.004,h);vec3 lq=mix(A,B,step(1.5,first))*.42;' +
    'float band=exp(-pow((h-(1.-s.y))*60.,2.));c=mix(c,mix(c*lq,lq*(.8+.5*n1),.72),below);c+=band*.13*step(.001,h);' +
    'c*=1.-wet*.16*(1.-below)*max(r1,r2);c*=mix(1.,.95+.24*fold,zf);c*=1.-.16*dot(s-.5,s-.5);gl_FragColor=vec4(c,1.);}';
  function prog(v, f) { var p = gl.createProgram();[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); var u = {}, i, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (i = 0; i < n; i++) { var k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p: p, u: u }; }
  var pr, tile, paint, noise, pc = document.createElement('canvas'), pg = pc.getContext('2d'), pDirty = true;
  function put(slot, x, img, mip, wrap) { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, x); if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); var w = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); }
  function noiseCanvas() {   /* cloudy noise that repeats, 256 square */
    var c = document.createElement('canvas'), n = 256, x, y, i, k, G = []; c.width = c.height = n; for (i = 0; i < 4096; i++) G.push(Math.abs(Math.sin(i * 127.1 + 3.3) * 43758.5) % 1);
    function v(x, y, m) { var a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); function r(p, s) { return G[(p % m) * 64 + (s % m)]; } return (r(a, b) * (1 - f) + r(a + 1, b) * f) * (1 - g) + (r(a, b + 1) * (1 - f) + r(a + 1, b + 1) * f) * g; }
    var q = c.getContext('2d'), im = q.createImageData(n, n); for (y = 0; y < n; y++) for (x = 0; x < n; x++) { k = v(x / 32, y / 32, 8) * .5 + v(x / 16, y / 16, 16) * .27 + v(x / 8, y / 8, 32) * .15 + v(x / 4, y / 4, 64) * .08; i = (y * n + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = k * 255; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); return c;
  }
  function motif() { M = window.BATIK.make(nb, ng, D.date, P.guest, (navigator.deviceMemory || 8) <= 2 ? 1024 : 2048); if (pr) put(0, tile, M.canvas, true, true); M.canvas = null; }

  /* ---------- the state of the cloth ---------- */
  var at = 0, W = 1, H = 1, U = 1, F = [0, 0], Fg = [0, 0, 1], q = 1, clock = 0;
  var now = { v: KERJA.slice(), au: 0, kr: 0, lo: 0, h: 0, m1: 0, m2: 0, wet: 0, zf: 0 }, goal = { v: KERJA, au: 0, kr: 0, lo: 0, zf: 0 }, dip = null, pull = null, done = 0;
  function target(n) {
    var s = STEP[n], j = !!s.jadi; goal.v = s.v; goal.au = s.w || j ? 1 : 0; goal.kr = s.k1 || j ? 1 : 0; goal.lo = j ? 1 : 0; goal.zf = s.z || 0; goal.m1 = s[1] || j ? 1.2 : 0; goal.m2 = s[2] || j ? 1.2 : 0;
  }
  function snap() { now.v = goal.v.slice(); ['au', 'kr', 'lo', 'zf', 'm1', 'm2'].forEach(function (k) { now[k] = goal[k]; }); now.h = 0; dip = null; }
  function step(dt) {
    clock += dt; var e = 1 - Math.exp(-dt * 2.6), i;
    F[0] += (Fg[0] - F[0]) * e; F[1] += (Fg[1] - F[1]) * e; U += (Fg[2] - U) * e;
    for (i = 0; i < 4; i++) now.v[i] += (goal.v[i] - now.v[i]) * e;
    ['au', 'kr', 'lo'].forEach(function (k) { var d = goal[k] - now[k]; now[k] += Math.sign(d) * Math.min(Math.abs(d), dt * .75); }); now.zf += (goal.zf - now.zf) * e * .7;
    if (dip) {   /* the vat fills by itself when the guest taps Next */
      dip.t += dt; var k = Math.min(1, dip.t / 2.6); now.h = k < .62 ? 1.12 * (1 - Math.pow(1 - k / .62, 2)) : 1.12 * (1 - Math.pow((k - .62) / .38, 2)); if (k >= 1) { now.h = 0; var f = dip.f; dip = null; f(); }
    } else { var th = pull == null ? 0 : pull; now.h += (th - now.h) * (1 - Math.exp(-dt * (pull == null ? 3 : 9))); if (now.h < .004 && pull == null) now.h = 0; }
    var d = STEP[at].d; if (d) { var m = 'm' + d; if (now.h > now[m]) { now[m] = Math.min(1.2, now.h); now.wet = 1; } if (now[m] > .84 && now[m] < 1.2 && !dip) { now[m] = 1.2; if (!done) { done = 1; ready(); G.gong(); } } }
    now.wet *= Math.exp(-dt * .5);
  }
  function draw() {
    if (!pr) return; var u = pr.u; gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr.p);
    if (pDirty) { put(1, paint, pc); pDirty = false; }
    gl.uniform1i(u.x, 0); gl.uniform1i(u.g, 1); gl.uniform1i(u.o, 2); gl.uniform2f(u.R, W, H); gl.uniform2f(u.F, F[0], F[1]); gl.uniform4f(u.v, now.v[0], now.v[1], now.v[2], now.v[3]); gl.uniform1f(u.U, U); gl.uniform1f(u.px, 1);
    gl.uniform1f(u.T, still ? 0 : clock); gl.uniform1f(u.au, now.au); gl.uniform1f(u.kr, now.kr); gl.uniform1f(u.lo, now.lo); gl.uniform1f(u.h, now.h); gl.uniform1f(u.m1, now.m1 || -1); gl.uniform1f(u.m2, now.m2 || -1); gl.uniform1f(u.wet, now.wet); gl.uniform1f(u.zf, now.zf);
    gl.uniform1f(u.first, STEP[at].d === 2 ? 2 : now.m1 > .02 ? 1 : 0); gl.uniform3fv(u.A, M.dye.a); gl.uniform3fv(u.B, M.dye.b); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); labels();
  }
  /* the letters stand on their petals */
  function labels() {
    var s = huruf.children, l = STEP[at].h ? M[STEP[at].h] : null; if (!l || s.length !== l.length) return;
    var c = Math.cos(-now.v[3]), n = Math.sin(-now.v[3]);
    l.forEach(function (o, i) { var dx = (o.x - now.v[0]) / now.v[2] * U, dy = (o.y - now.v[1]) / now.v[2] * U; s[i].style.transform = 'translate(' + (F[0] + dx * c - dy * n).toFixed(1) + 'px,' + (F[1] + dx * n + dy * c).toFixed(1) + 'px)'; });
  }
  function letters() {
    var l = STEP[at].h ? M[STEP[at].h] : []; huruf.style.opacity = 0; huruf.innerHTML = '';
    if (l.length) setTimeout(function () { huruf.innerHTML = l.map(function (o) { return '<span>' + o.c + '</span>'; }).join(''); huruf.style.opacity = 1; wake(); }, still ? 0 : 900);
  }

  var raf = 0, last = 0, slow = 0, seen = 0;
  function frame(n) {
    raf = requestAnimationFrame(frame); var real = n - last, dt = Math.min(.05, real / 1000 || 0); last = n;
    if (real < 250) { slow = slow * .95 + real * .05; if (++seen > 60 && slow > 24 && q > .5) { q *= .8; seen = 0; size(); } }
    step(dt); draw();
  }
  function wake() { if (still && pr) requestAnimationFrame(draw); }
  function run() { cancelAnimationFrame(raf); if (still) return wake(); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  /* where the eye rests and how big a tile may be: beside the card, or above it. While the guest works the cloth lies still. */
  function focus(hard) {
    var k = kartu.getBoundingClientRect(), wide = W >= 900, work = at < 5;
    Fg = wide ? [(k.right + W) / 2, H / 2, Math.min(H, W - k.right) * .96] : work ? [W / 2, H * .36, W] : [W / 2, Math.max(H * .2, k.top / 2 + 20), Math.min(W, Math.max(k.top - 50, 230))];
    if (hard || still) { F = Fg.slice(0, 2); U = Fg[2]; }
  }
  function size() {
    W = innerWidth; H = innerHeight; focus(true); var k = Math.min(devicePixelRatio || 1, W >= 900 ? 1.5 : 2) * q; cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    if (pc.width !== Math.round(W / 4) || pc.height !== Math.round(H / 4)) { pc.width = Math.round(W / 4); pc.height = Math.round(H / 4); clean(); } wake();
  }
  function clean() { pg.globalCompositeOperation = 'source-over'; pg.fillStyle = '#000'; pg.fillRect(0, 0, pc.width, pc.height); pDirty = true; hit = {}; hits = 0; }

  /* ---------- the hands ---------- */
  var hit = {}, hits = 0, pen = null, lastNote = 0;
  function stroke(x, y, ch) {   /* red: wax laid on, green: wax rubbed off */
    var r = ch ? 34 : 30, px = pen ? pen[0] : x, py = pen ? pen[1] : y, n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 9)), i;
    pg.globalCompositeOperation = 'lighter';
    for (i = 1; i <= n; i++) { var a = px + (x - px) * i / n, b = py + (y - py) * i / n, g = pg.createRadialGradient(a / 4, b / 4, 0, a / 4, b / 4, r / 4), c = ch ? '0,255,0' : '255,0,0'; g.addColorStop(0, 'rgba(' + c + ',.9)'); g.addColorStop(.6, 'rgba(' + c + ',.5)'); g.addColorStop(1, 'rgba(' + c + ',0)'); pg.fillStyle = g; pg.fillRect(a / 4 - r / 4, b / 4 - r / 4, r / 2, r / 2); }
    pen = [x, y]; pDirty = true;
    var cell = Math.floor(x / 44) + ':' + Math.floor(y / 44); if (!hit[cell]) { hit[cell] = 1; hits++; if (clock - lastNote > .13) { lastNote = clock; G.note((hits * 3) % 10 + 2, .07); } }
    var all = Math.max(1, W * (W >= 900 ? H : kartu.getBoundingClientRect().top) / 1936); if (!done && hits > all * .42) { done = 1; if (ch) goal.lo = 1; else goal.au = 1; ready(); G.gong(); }
  }
  function ready() { $('#maju').classList.add('siap'); }
  cv.addEventListener('pointerdown', function (e) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} var k = STEP[at].alat; if (at === 0) return begin(); pen = null; cv.on = { x: e.clientX, y: e.clientY, t: e.timeStamp }; if (k) move(e); });
  function move(e) {
    var k = STEP[at].alat; if (k === 'canting') { canting.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; canting.classList.add('ada'); }
    if (!cv.on) return; if (k === 'canting') stroke(e.clientX, e.clientY, 0); else if (k === 'lorod') stroke(e.clientX, e.clientY, 1); else if (k === 'celup') pull = Math.min(1.1, 1.03 - e.clientY / H); wake(); if (still && k === 'celup') { now.h = 0; now['m' + STEP[at].d] = Math.max(now['m' + STEP[at].d], pull); }
  }
  cv.addEventListener('pointermove', move);
  function up(e) { var s = cv.on; cv.on = null; pen = null; pull = null; if (e.pointerType !== 'mouse') canting.classList.remove('ada'); if (s && !STEP[at].alat && at) { var dx = e.clientX - s.x, dy = e.clientY - s.y; if (Math.hypot(dx, dy) > 50) go(at + ((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1)); } }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', function () { canting.classList.remove('ada'); });

  function say() {
    function put() { kata.innerHTML = STEP[at].k(); kata.scrollTop = 0; kata.classList.remove('is-ganti'); nav.hidden = at === 0; words(); focus(); wake(); }
    if (still) put(); else { kata.classList.add('is-ganti'); setTimeout(put, 230); }
  }
  function words() { $('#mundur').textContent = t('Kembali', 'Back'); $('#maju').textContent = t('Lanjut', 'Next'); $('#mundur').disabled = at <= 1; $('#maju').disabled = at === STEP.length - 1; $('#langkah').textContent = at + ' / ' + (STEP.length - 1); $('#bunyi').textContent = t('Bunyi', 'Sound'); $('#bahasa').textContent = t('EN', 'ID'); }
  function go(n) {
    n = Math.max(0, Math.min(STEP.length - 1, n)); if (n === at || dip) return;
    var s = STEP[at], fwd = n === at + 1;
    /* what the guest did not do by hand is done for them on the way */
    if (fwd && s.d && now['m' + s.d] < 1.15 && !still) { dip = { t: 0, f: function () { now['m' + s.d] = 1.2; arrive(n); } }; G.gong(); return; }
    arrive(n);
  }
  function arrive(n) {
    var back = n < at; at = n; done = 0; pull = null; target(n); canting.classList.remove('ada'); $('#maju').classList.remove('siap');
    if (still || back) { var v = now.v.slice(); snap(); if (!still) now.v = v; } else { now.m1 = Math.max(now.m1, goal.m1); now.m2 = Math.max(now.m2, goal.m2); }
    if (STEP[n].alat === 'canting' || STEP[n].alat === 'lorod') { clean(); } G.kecrek(2); say(); letters(); if (STEP[n].z) G.gong();
  }
  function sound(v) { if (v) v = G.start() !== false; else G.stop(); $('#bunyi').setAttribute('aria-pressed', !!v); }
  function begin() { sound(true); go(1); }
  addEventListener('keydown', function (e) { if (document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (/ArrowRight|ArrowDown|PageDown/.test(e.key)) { if (!at) begin(); else go(at + 1); } else if (/ArrowLeft|ArrowUp|PageUp/.test(e.key) && at > 1) go(at - 1); });
  var wt = 0; addEventListener('wheel', function (e) { if (document.querySelector('dialog[open]') || !at || kata.scrollHeight > kata.clientHeight + 4 && kata.contains(e.target)) return; if (e.timeStamp - wt > 220 && Math.abs(e.deltaY) > 6 && (e.deltaY > 0 || at > 1)) go(at + (e.deltaY > 0 ? 1 : -1)); wt = e.timeStamp; }, { passive: true });
  $('#maju').addEventListener('click', function () { go(at + 1); }); $('#mundur').addEventListener('click', function () { go(at - 1); });
  $('#bunyi').addEventListener('click', function () { sound(!G.on()); }); $('#bahasa').addEventListener('click', function () { P.setLang(P.lang() === 'en' ? 'id' : 'en'); });
  kata.addEventListener('click', function (e) { if (e.target.closest('[data-mulai]')) begin(); if (e.target.closest('[data-simpan]')) keep(e.target.closest('[data-simpan]')); });
  /* on the sample: other names, another cloth, at once */
  var wait = 0; kata.addEventListener('input', function (e) { if (!/^n[12]$/.test(e.target.id)) return; clearTimeout(wait); wait = setTimeout(function () { nb = $('#n1').value.trim() || D.bride.short; ng = $('#n2').value.trim() || D.groom.short; coba = true; $('h2', kata).textContent = nb + ' & ' + ng; motif(); wake(); G.kecrek(3); }, 260); });
  P.onLang(function () { say(); });

  /* the cloth as a picture, flat and in its real colours */
  function keep(btn) {
    var n = 1024, m = window.BATIK.make(nb, ng, D.date, P.guest, n), x = m.canvas.getContext('2d'), im = x.getImageData(0, 0, n, n), p = im.data, A = m.dye.a, B = m.dye.b, C = [.955, .905, .8], i, j;
    for (i = 0; i < p.length; i += 4) { var r = p[i] / 255, a = 1 - Math.min(1, r + p[i + 1] / 255), z = 1 - Math.min(1, r + p[i + 2] / 255); for (j = 0; j < 3; j++) p[i + j] = 255 * C[j] * (1 - a * (1 - A[j])) * (1 - z * (1 - B[j])); }
    x.putImageData(im, 0, 0);
    var o = document.createElement('canvas'), y = o.getContext('2d'), w = 1080, h = 1920, s = 460; o.width = w; o.height = h; for (i = -1; i < 4; i++) for (j = -1; j < 5; j++) y.drawImage(m.canvas, i * s + w / 2 - s, j * s + 40, s, s);
    y.fillStyle = '#FBF5E7'; y.fillRect(110, 1420, 860, 330); y.fillStyle = '#26170F'; y.textAlign = 'center'; var f = 92; do { y.font = '400 ' + f + 'px "DM Serif",serif'; f -= 4; } while (y.measureText(nb + ' & ' + ng).width > 780 && f > 30); y.fillText(nb + ' & ' + ng, w / 2, 1550); y.font = '600 38px Jakarta,sans-serif'; y.fillText(P.day(), w / 2, 1620); y.font = '500 32px Jakarta,sans-serif'; y.fillText((P.guest ? t('Kain untuk ', 'A cloth for ') + P.guest : 'nawalainvite.com').slice(0, 48), w / 2, 1690);
    o.toBlob(function (bl) { var l = document.createElement('a'); l.href = URL.createObjectURL(bl); l.download = 'batik-' + (nb + '-' + ng).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.jpg'; l.click(); btn.textContent = t('Tersimpan', 'Saved'); setTimeout(function () { URL.revokeObjectURL(l.href); btn.textContent = t('Simpan kain', 'Save the cloth'); }, 2500); }, 'image/jpeg', .9);
  }

  /* ---------- start ---------- */
  P.build(); motif(); kata.innerHTML = STEP[0].k(); words();
  if (!gl) { root.classList.add('tanpa-gl'); return; }
  pr = prog(VS, FS); tile = gl.createTexture(); paint = gl.createTexture(); noise = gl.createTexture();
  var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  motif(); put(2, noise, noiseCanvas(), true, true); size(); addEventListener('resize', size); document.addEventListener('visibilitychange', run);
  if (document.fonts) document.fonts.ready.then(function () { focus(); wake(); });
  cv.addEventListener('webglcontextlost', function () { cancelAnimationFrame(raf); root.classList.add('tanpa-gl'); }); run();
  /* for checking a moment by hand */
  window.KAIN = { go: function (n) { at = n; target(n); snap(); say(); letters(); }, set: function (o) { Object.assign(now, o); }, tick: function (s, n) { cancelAnimationFrame(raf); for (var i = 0; i < (n || 1); i++) step(s); draw(); }, stop: function () { cancelAnimationFrame(raf); draw(); } };
})();
