/* Gelombang (29 Dec 2026): an old radio whose dial is marked in years. Between the years there is only hiss; on a year of
   this couple a picture gathers out of the noise in the weave of the speaker cloth, and an announcer reads that year's news.
   The last station lies fifty years after the wedding.
   SIAR below holds the five broadcasts. For a new couple: five pictures (4:3, nobody's face), five recorded lines (v/), and the
   same words here. The years come from D.story and the wedding date; BADAN says where cloth, glass, eye and knobs sit in the photographs. */
(function () {
  'use strict';
  var P = window.PAMERAN, D = P.D, $ = P.$, t = P.t, esc = P.esc, S = window.SUARA, d = document, root = d.documentElement;
  var B = D.bride.short, G = D.groom.short, EV = P.events(), wed = +D.date.slice(0, 4) + (+D.date.slice(5, 7) - .5) / 12;
  function year(i, or) { var x = (D.story || [])[i], m = x && /\b(19|20)\d\d\b/.exec(P.two(x.when)); return m ? +m[0] : or; }
  var W0 = Math.floor(wed), YR = [year(0, W0 - 8), year(1, W0 - 4), year(2, W0 - 1), wed, W0 + 50];
  if (!(YR[0] < YR[1] && YR[1] < YR[2] && YR[2] < wed)) YR = [W0 - 8, W0 - 4, W0 - 1, wed, W0 + 50];
  var SIAR = [
    { pic: 'g/siaran1.webp', vo: 'v/1.mp3', y: .68, say: ['Sore ini hujan turun di kampus. Dua mahasiswa dari satu kelompok tugas terlihat berbagi satu payung. Keduanya menyatakan, mereka hanya teman.', 'It is raining on campus this afternoon. Two students from one study group were seen sharing one umbrella. Both state that they are just friends.'] },
    { pic: 'g/siaran2.webp', vo: 'v/2.mp3', y: .5, say: ['Dua kota, satu telepon, sudah tiga jam. Keduanya bilang akan menutup telepon sebentar lagi. Itu sudah yang keempat kalinya.', 'Two cities, one phone call, three hours so far. Both say they will hang up in a moment. That was the fourth time.'] },
    { pic: 'g/siaran3.webp', vo: 'v/3.mp3', y: .6, say: ['Berita utama malam ini. Di depan dua keluarga, sebuah pertanyaan telah diajukan. Jawabannya: ya. Kami ulangi. Jawabannya: ya.', 'Tonight\'s headline. In front of two families, a question was asked. The answer: yes. We repeat. The answer: yes.'] },
    { pic: 'g/siaran4.webp', vo: 'v/4.mp3', y: .6, say: ['Hampir semua kursi terisi. Masih ada satu yang kosong. Menurut kami, kursi itu milik Anda.', 'Almost every chair is taken. One is still empty. We believe that chair is yours.'] },
    { pic: 'g/siaran5.webp', vo: 'v/5.mp3', y: .62, say: ['Kalau Anda mendengar siaran ini, kami masih di sini. Radio yang sama, teh yang sama, orang yang sama. Selamat malam.', 'If you can hear this broadcast, we are still here. The same radio, the same tea, the same person. Good night.'] }
  ];
  /* shares of the photograph: x0, x1, y0, y1; knobs and eye: x, y, radius in widths */
  var BADAN = {
    p: { src: 'g/radiop.webp', a: 16 / 9, kain: [.1236, .8806, .0727, .4602], kaca: [.128, .871, .5156, .6109], daya: [.196, .6766, .069], putar: [.8014, .6766, .069], mata: [.5, .6766, .0415], r: .05 },
    l: { src: 'g/radiol.webp', a: 9 / 16, kain: [.3563, .9109, .0931, .5556], kaca: [.3539, .9125, .6208, .7889], daya: [.425, .8847, .037], putar: [.8414, .8847, .037], mata: [.6336, .8806, .0185], r: .02 }
  };
  var R = $('#radio'), im = $('#badan'), cv = $('#kain'), ka = $('#kaca'), ma = $('#mata'), wide = null, M, cw = 1, ch = 1, gw = 1, gh = 1, dpr = Math.min(devicePixelRatio || 1, 2), scale = Math.min(devicePixelRatio || 1, 1.6);
  function lay() {
    var w = innerWidth, h = innerHeight, l = w >= 900, iw, ih, x, y, K = $('#kartu');
    if (l !== wide) { wide = l; M = BADAN[l ? 'l' : 'p']; im.src = M.src; TX.radio = null; im.onload = up; }
    if (l) { iw = Math.max(w * 1.1, h * 1.02 * 16 / 9); if (iw * .5625 > h * 1.24) iw = h * 1.24 * 16 / 9; if (iw < w) iw = w; ih = iw * M.a; x = Math.min(0, w - iw * .955); if (iw > w * 1.2) x = -iw * .06; y = Math.min(0, h - 18 - ih * .9515); }
    else { var lim = h * (h < 720 ? .575 : .64); ih = Math.min(w * 1.06 * M.a, lim / .6); iw = ih / M.a; x = (w - iw) / 2; y = Math.min(6, lim - ih * .717); }
    R.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + iw + 'px;height:' + ih + 'px';
    im.style.webkitMaskImage = im.style.maskImage = iw < w - 1 ? 'linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)' : '';
    function box(e, b, res) { var X = iw * b[0], Y = ih * b[2], a = iw * (b[1] - b[0]), c = ih * (b[3] - b[2]); e.style.cssText = 'left:' + X + 'px;top:' + Y + 'px;width:' + a + 'px;height:' + c + 'px'; e.width = Math.round(a * res); e.height = Math.round(c * res); return [a, c]; }
    var s = box(cv, M.kain, scale); cw = s[0]; ch = s[1]; s = box(ka, M.kaca, dpr); gw = s[0]; gh = s[1];
    [['#daya', M.daya], ['#putar', M.putar], ['#mata', M.mata]].forEach(function (o) { var e = $(o[0]), r = iw * o[1][2]; e.style.cssText = 'left:' + (iw * o[1][0] - r) + 'px;top:' + (ih * o[1][1] - r) + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px'; if (o[0] === '#mata') e.width = e.height = Math.round(2 * r * dpr); });
    if (l) { K.style.cssText = 'left:' + Math.max(24, x + iw * .055) + 'px;top:50%;width:' + Math.min(430, x + iw * .33 - Math.max(24, x + iw * .055)) + 'px;max-height:' + (h - 40) + 'px'; }
    else K.style.cssText = 'max-height:' + Math.max(200, h - 24 - (y + ih * .717)) + 'px' + (w > 560 ? ';left:' + (w - 536) / 2 + 'px;right:' + (w - 536) / 2 + 'px' : '');
    dirty = true; wake();
  }

  /* ---------- the dial ---------- */
  var Y0 = YR[0] - 1, Y1 = W0 + 1, X = YR.map(function (y, i) { return i === 4 ? .94 : pos(y); }), LEBAR = .045;
  function pos(y) { return .055 + .775 * (y - Y0) / (Y1 - Y0); }
  var x = .5 * (X[0] + X[1]) + .01, power = 0, want = 0, near = 0, far = 9, q = 0, lock = -1, hold = 0, got = [0, 0, 0, 0, 0], goal = null, pull = false, turn = 0, T = 0, lev = 0, dirty = true;
  function tune() {
    near = 0; for (var i = 1; i < 5; i++) if (Math.abs(x - X[i]) < Math.abs(x - X[near])) near = i;
    far = (x - X[near]) / LEBAR; var u = Math.min(1, Math.max(0, (Math.abs(far) - .1) / .9)); q = 1 - u * u * (3 - 2 * u);
  }
  function glass() {
    var g = ka.getContext('2d'), W = gw, H = gh, i, y, z, p = power; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (p < .02) return; var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, 'rgba(60,26,8,' + .9 * p + ')'); bg.addColorStop(.62, 'rgba(178,92,24,' + .92 * p + ')'); bg.addColorStop(1, 'rgba(238,160,62,' + .95 * p + ')'); g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, H, 9) : g.rect(0, 0, W, H); g.fill();
    g.globalAlpha = p; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFE9BE'; var fs = Math.max(14, Math.min(22, H * .27)); g.font = 'italic 600 ' + Math.min(fs * 1.15, W * .07) + 'px Bodoni,serif'; g.fillText(B + ' & ' + G, W / 2, H * .22, W * .8);
    var base = H * .53, n = Y1 - Y0, skip = Math.ceil(fs * 1.5 / (W * .775 / n)); g.strokeStyle = '#FFE3B0'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(W * .035, base); g.lineTo(W * .85, base); g.moveTo(W * .9, base); g.lineTo(W * .975, base);
    for (y = Y0; y <= Y1; y++) for (i = 0; i < 4; i++) { z = pos(y + i / 4) * W; if (z > W * .85) break; g.moveTo(z, base); g.lineTo(z, base - (i ? H * .05 : H * .11)); } g.moveTo(W * X[4], base); g.lineTo(W * X[4], base - H * .11); g.stroke();
    [.862, .875, .888].forEach(function (a) { g.fillStyle = '#FFE3B0'; g.beginPath(); g.arc(a * W, base, 1.1, 0, 7); g.fill(); });
    g.fillStyle = '#2B0F05'; g.font = '700 ' + fs + 'px Jakarta,sans-serif'; for (y = Y0; y <= Y1; y++) if (!((y - Y0) % skip)) g.fillText(('0' + y % 100).slice(-2), pos(y) * W, H * .77); g.fillText(('0' + YR[4] % 100).slice(-2), X[4] * W, H * .77);
    for (i = 0; i < 5; i++) if (got[i]) { g.fillStyle = '#FFF3D2'; g.shadowColor = '#FFD27A'; g.shadowBlur = 10; g.beginPath(); g.arc(X[i] * W, base, 4.2, 0, 7); g.fill(); g.shadowBlur = 0; }
    g.fillStyle = '#E8371B'; g.shadowColor = 'rgba(255,60,20,.9)'; g.shadowBlur = 9; g.fillRect(x * W - 1.6, H * .06, 3.2, H * .88); g.shadowBlur = 0; g.globalAlpha = 1;
    var e = ma.getContext('2d'), r = ma.width / 2, wd = (1 - q) * 1.25 + .04; e.clearRect(0, 0, 2 * r, 2 * r); e.globalAlpha = p; var k = e.createRadialGradient(r, r, r * .3, r, r, r * .95); k.addColorStop(0, '#0C3A2A'); k.addColorStop(.35, '#49E08C'); k.addColorStop(1, '#168A55'); e.fillStyle = '#062118'; e.beginPath(); e.arc(r, r, r * .84, 0, 7); e.fill(); e.fillStyle = k; e.beginPath(); e.moveTo(r, r); e.arc(r, r, r * .84, Math.PI / 2 + wd, Math.PI * 2.5 - wd); e.fill(); e.fillStyle = '#0A1712'; e.beginPath(); e.arc(r, r, r * .3, 0, 7); e.fill(); e.globalAlpha = 1;
    $('#putar i').style.transform = 'rotate(' + turn + 'rad)'; $('#daya i').style.transform = 'rotate(' + (want ? .75 : -1.05) + 'rad)';
  }

  /* ---------- the cloth: hiss that turns into a picture ---------- */
  var gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }), U = {}, TX = {};
  var FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 S; uniform vec4 K; uniform float T,p,q,lev,rad,fy,has,far; uniform sampler2D radio,pic;
float h(vec2 a){a=fract(a*vec2(123.34,345.45));a+=dot(a,a+34.345);return fract(a.x*a.y);}
void main(){
  vec2 e=abs(v-.5)*S-(S*.5-rad);float al=1.-smoothstep(-.7,.7,length(max(e,0.))+min(max(e.x,e.y),0.)-rad);if(al<=0.){o=vec4(0);return;}
  vec2 c=(v-.5)*S/S.x;float r=length(c);vec2 w=v+normalize(c+1e-4)*sin(r*46.-T*26.)*lev*.0035;
  vec3 cl=texture(radio,vec2(mix(K.x,K.y,w.x),mix(K.z,K.w,w.y))).rgb;
  float g=2.6;vec2 id=floor(v*S/g);float ft=floor(T*16.);float n=h(id+ft*7.13),m=h(id*1.7+floor(T*7.)*3.1+11.);
  float E=1.-q,row=floor(v.y*S.y/7.);float b=step(.62+.38*q,h(vec2(row,floor(T*8.))));vec2 u=w;u.x+=(h(vec2(row,ft))-.5)*b*E*.4+(n-.5)*E*E*.5+far*.05*E;u.y+=E*.12*sin(T*1.3)*b;
  float a=S.x/S.y,A=4./3.;vec2 s=a>A?vec2(1.,A/a):vec2(a/A,1.);vec2 f=vec2(.5*(1.-s.x),(1.-s.y)*fy)+u*s;
  vec3 im=texture(pic,f).rgb;im=mix(vec3(dot(im,vec3(.3,.59,.11)))*vec3(1.05,.86,.62),im,smoothstep(.35,1.,q));
  float sn=pow(n,5.)*(.55+.45*h(vec2(row*.3,ft)))*(.75+.25*sin(v.y*9.+T*3.));vec3 st=vec3(1.,.84,.6)*sn*1.15;
  float k=has*step(m,smoothstep(.02,.95,q)*1.02);vec3 li=mix(st,im*(1.28+.12*sin(T*2.1)*E),k);li+=st*.10*(1.-k*.4);
  float vg=1.-.5*pow(clamp(length((v-.5)*vec2(1.5,1.35)),0.,1.),3.);
  vec3 cn=cl/vec3(.76,.70,.60);vec3 on=(vec3(.10,.065,.045)+li*vg)*mix(vec3(1.),cn,.62);
  o=vec4(mix(cl,on,p),1.)*al;}`;
  function sh(ty, s) { var a = gl.createShader(ty); gl.shaderSource(a, s); gl.compileShader(a); if (!gl.getShaderParameter(a, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(a)); return a; }
  function tex(i) { var a = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, a); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (z) { gl.texParameteri(gl.TEXTURE_2D, z, gl.MIRRORED_REPEAT); }); return a; }
  function up() { if (gl) { TX.radio = tex(im); wake(); } }
  function pics() { if (!gl || TX.asked) return; TX.asked = 1; SIAR.forEach(function (s, i) { var m = new Image(); m.onload = function () { TX[i] = tex(m); wake(); }; m.src = s.pic; }); }
  function init() {
    var a = gl.createProgram(); gl.attachShader(a, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;out vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0,1);}')); gl.attachShader(a, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(a); if (!gl.getProgramParameter(a, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(a)); gl.useProgram(a);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var l = gl.getAttribLocation(a, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    ['S', 'K', 'T', 'p', 'q', 'lev', 'rad', 'fy', 'has', 'far', 'radio', 'pic'].forEach(function (n) { U[n] = gl.getUniformLocation(a, n); }); gl.uniform1i(U.radio, 0); gl.uniform1i(U.pic, 1); TX.none = tex(new ImageData(1, 1));
  }
  function cloth() {
    if (!gl) { cv.style.background = 'url(' + SIAR[near].pic + ') center ' + SIAR[near].y * 100 + '%/cover'; cv.style.borderRadius = M.r * R.offsetWidth + 'px'; cv.style.opacity = q * power; return; }
    if (!TX.radio) return; gl.viewport(0, 0, cv.width, cv.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.radio); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TX[near] || TX.none);
    gl.uniform2f(U.S, cw, ch); gl.uniform4fv(U.K, M.kain); gl.uniform1f(U.T, T % 500); gl.uniform1f(U.p, power); gl.uniform1f(U.q, q); gl.uniform1f(U.lev, lev); gl.uniform1f(U.rad, M.r * R.offsetWidth); gl.uniform1f(U.fy, SIAR[near].y); gl.uniform1f(U.has, TX[near] ? 1 : 0); gl.uniform1f(U.far, far); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------- time ---------- */
  var raf = 0, prev = 0, slow = 0, frames = 0;
  function step(dt) {
    T += dt; if (P.still) T = 3; if (power !== want) { power = P.still ? want : want ? Math.min(1, power + dt * .75) : Math.max(0, power - dt * 4); dirty = true; }
    if (goal !== null) { var g = goal - x, v = pull ? g * Math.min(1, dt * 9) : Math.sign(g) * Math.min(Math.abs(g), dt * (Math.abs(g) < LEBAR ? .05 + .16 * Math.abs(g) / LEBAR : .3)); if (P.still) v = g; x += v; turn += v * 21; if (Math.abs(goal - x) < .0006) { x = goal; goal = null; } dirty = true; }
    tune(); lev += ((want ? S.level() : 0) - lev) * Math.min(1, dt * 14); S.set(power, q, far, want && q > .04 ? near : -1);
    if (want && q > .82 && power > .4) { hold += dt; if (lock !== near && (hold > .22 || P.still)) { lock = near; got[near] = 1; dirty = true; say(near); } } else { hold = 0; if (q < .1) lock = -1; }
  }
  function frame(now) {
    raf = 0; if (now - prev < 30 && !P.still) { wake(); return; } var dt = Math.min(.06, (now - prev) / 1000 || .016); if (now - prev > 55 && now - prev < 500) slow++; if (++frames === 60) { if (slow > 25 && scale > .8) { scale = Math.max(.8, scale * .75); lay(); } slow = frames = 0; } prev = now;
    step(dt); cloth(); if (dirty) { glass(); dirty = false; } if ((want || power > 0) && !P.still || goal !== null || power !== want) wake();
  }
  function wake() { if (!raf && !d.hidden) raf = requestAnimationFrame(frame); }
  d.addEventListener('visibilitychange', function () { prev = performance.now(); wake(); });

  /* ---------- hands ---------- */
  function move(to) { goal = null; to = Math.min(.985, Math.max(.02, to)); turn += (to - x) * 21; x = to; dirty = true; aria(); wake(); }
  function settle() { tune(); if (Math.abs(far) < 1.05 && want) { goal = X[near]; pull = true; } wake(); }
  function drag(el, down, go) { var on = false; el.addEventListener('pointerdown', function (e) { if (!want) return; on = true; el.setPointerCapture(e.pointerId); down(e); }); el.addEventListener('pointermove', function (e) { if (on) go(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { if (on) { on = false; settle(); } }); }); }
  function gx(e) { var r = ka.getBoundingClientRect(); return (e.clientX - r.left) / r.width; }
  drag(ka, function (e) { move(gx(e)); }, function (e) { move(gx(e)); });
  var px = 0; drag(cv, function (e) { px = e.clientX; }, function (e) { move(x + (e.clientX - px) / cw * .55); px = e.clientX; });
  var an = 0; function ang(e) { var r = $('#putar').getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }
  drag($('#putar'), function (e) { an = ang(e); }, function (e) { var a = ang(e), k = Math.atan2(Math.sin(a - an), Math.cos(a - an)); an = a; move(x + k / 21); });
  $('#radio').addEventListener('wheel', function (e) { if (!want) return; e.preventDefault(); move(x + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * .00025); clearTimeout(wt); wt = setTimeout(settle, 260); }, { passive: false }); var wt;
  function scan(dir) {
    if (!want) return; var i, best = -1; tune(); for (i = 0; i < 5; i++) { var g = (X[i] - x) * dir; if (g > LEBAR * .3 && (best < 0 || g < (X[best] - x) * dir)) best = i; } if (best < 0) best = dir > 0 ? 0 : 4; goal = X[best]; pull = false; $('#kata').classList.toggle('is-ganti', !P.still); aria(best); wake();
  }
  function aria(i) { ka.setAttribute('aria-label', t('Penala tahun', 'Year tuner')); ka.setAttribute('aria-valuenow', Math.round(x * 100)); var y = Math.round(Y0 + (x - .055) / .775 * (Y1 - Y0)); ka.setAttribute('aria-valuetext', String(i != null ? Math.floor(YR[i]) : x > .9 ? YR[4] : Math.min(Y1, y))); }
  function on(v) {
    want = v ? 1 : 0; if (v) { pics(); if (!S.on() && !sound.off) sound(true); SIAR.forEach(function (s, i) { S.voice(i, s.vo); }); S.click(); say(lock = -1); if (P.still) power = 1; } else { S.click(); lock = -1; say(-2); setTimeout(function () { if (!want) sound(false); }, 200); }
    dirty = true; $('#daya').setAttribute('aria-pressed', !!v); wake();
  }
  $('#daya').onclick = function () { on(!want); };
  function sound(v) { var ok = v ? S.start() : (S.stop(), false); $('#bunyi').setAttribute('aria-pressed', !!ok); if (ok) SIAR.forEach(function (s, i) { S.voice(i, s.vo); }); }
  $('#bunyi').onclick = function () { var v = !S.on(); sound.off = !v; sound(v); };

  /* ---------- the words ---------- */
  function btn(l, m) { return '<button type="button" ' + m + '>' + esc(l) + '</button>'; }
  function page(n) {
    var h, y = n >= 0 ? Math.floor(YR[n]) : 0, s = n >= 0 ? '<p>' + esc(t(SIAR[n].say[0], SIAR[n].say[1])) + '</p>' : '', st = n >= 0 && n < 3 ? (D.story || [])[n] : null;
    if (n === -2) return '<h1>' + esc(B) + ' &amp; ' + esc(G) + '</h1><p>' + t('Radio ini tidak menangkap kota. Ia menangkap tahun. Ada pesan di dalamnya untuk ', 'This radio does not pick up cities. It picks up years. There is a message in it for ') + '<b>' + esc(P.guest || t('Anda', 'you')) + '</b>.</p><div class="gl__tombol"><button type="button" class="utama" data-nyala>' + t('Nyalakan radio', 'Switch it on') + '</button></div>';
    if (n === -1) return '<h2>' + t('Cari kami di antara desis', 'Find us in the hiss') + '</h2><p>' + t('Geser jarum tahunnya atau putar tombol kanan. Berhentilah saat mata hijau menutup.', 'Slide the needle or turn the right knob. Stop when the green eye closes.') + '</p>';
    h = '<h2>' + (n === 3 ? esc(P.day()) : n === 4 ? t('Tahun ' + y, 'The year ' + y) : y + (st ? ', ' + esc(P.two(st.title)).toLowerCase() : '')) + '</h2>' + s;
    if (n === 2) h += '<p><b>' + esc(D.bride.full) + '</b><br>' + esc(P.two(D.bride.parents)) + '</p><p><b>' + esc(D.groom.full) + '</b><br>' + esc(P.two(D.groom.parents)) + '</p>';
    if (n === 3) { EV.forEach(function (e) { h += '<p><b>' + esc(e.title) + '</b>, ' + esc(e.time) + '<br>' + esc(e.place) + (e.address ? ', ' + esc(e.address) : '') + '</p>'; }); h += '<div class="gl__tombol"><button type="button" class="utama" data-buka="jawab">' + t('Ambil kursinya', 'Take the chair') + '</button>' + (EV[0] && EV[0].map ? '<a href="' + esc(EV[0].map) + '" target="_blank" rel="noopener">' + t('Buka peta', 'Open the map') + '</a>' : '') + '<a href="' + esc(P.calendar()) + '" target="_blank" rel="noopener">' + t('Simpan tanggal', 'Save the date') + '</a></div>'; }
    if (n === 4) h += '<div class="gl__tombol"><button type="button" class="utama" data-buka="jawab">' + t('Jawab undangan', 'Answer') + '</button>' + btn(t('Ucapan', 'Wishes'), 'data-buka="ucapan"') + btn(t('Tanda kasih', 'A gift'), 'data-buka="kado"') + (P.sample ? '<a href="' + esc(P.order('Gelombang')) + '" target="_blank" rel="noopener">' + t('Pesan radio kami', 'Order our own radio') + '</a>' : '') + '</div>';
    return h;
  }
  var cur = -2;
  function say(n) { cur = n; var k = $('#kata'); k.innerHTML = page(n); k.scrollTop = 0; k.classList.remove('is-ganti'); $('#nav').hidden = n === -2; nav(); aria(); }
  function nav() { var c = got.reduce(function (a, b) { return a + b; }, 0); $('#mundur').textContent = t('Mundur', 'Back'); $('#maju').textContent = t('Cari lagi', 'Seek'); $('#hal').textContent = t(c + ' dari 5', c + ' of 5'); }
  $('#kartu').addEventListener('click', function (e) { if (e.target.closest('[data-nyala]')) on(true); });
  $('#maju').onclick = function () { scan(1); }; $('#mundur').onclick = function () { scan(-1); };
  d.addEventListener('keydown', function (e) { if (d.querySelector('dialog[open]') || !want) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var s = e.key === 'ArrowRight' ? 1 : -1; if (e.shiftKey) { move(x + s * .008); clearTimeout(wt); wt = setTimeout(settle, 500); } else scan(s); } });
  function tools() { $('#bunyi').textContent = t('Bunyi', 'Sound'); $('#bahasa').textContent = P.lang() === 'en' ? 'ID' : 'EN'; $('#bahasa').setAttribute('aria-label', t('Switch to English', 'Ganti ke bahasa Indonesia')); $('#daya').setAttribute('aria-label', t('Nyala atau mati', 'On or off')); }
  $('#bahasa').onclick = function () { P.setLang(P.lang() === 'en' ? 'id' : 'en'); };
  P.onLang(function () { EV = P.events(); tools(); say(cur); });

  if (gl) try { init(); } catch (e) { console.error(e); gl = null; } if (!gl) root.classList.add('tanpa-gl');
  P.build(); tools(); lay(); say(-2); addEventListener('resize', lay); if (d.fonts && d.fonts.load) d.fonts.load('italic 600 20px Bodoni').then(function () { dirty = true; wake(); }, function () {});
  window.GELOMBANG = { on: on, at: function (n, off) { on(true); power = 1; goal = null; x = X[n] + (off || 0) * LEBAR; turn = x * 21; tune(); if (!off) { lock = n; got[n] = 1; say(n); } dirty = true; wake(); }, scan: scan, state: function () { return { x: x, q: q, lock: lock, got: got.join(''), power: power, cur: cur, goal: goal }; } };
})();
