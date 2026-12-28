/* Kereta Malam (28 Dec 2026): the guest rides one night across Java, from the station "Sendiri" to the station "Berdua".
   The window is one shader: sky by the hour, far mountains, the land, the plants by the track, tunnels, rain and fog on the
   glass that a finger can wipe or write on. One kilometre is one day until the wedding.
   STOPS below holds the whole journey. For a new couple: paint their own towns and swap the strips in g/ (2048 px wide, sky cut
   away, left and right edge at the same height; the strip repeats mirrored, so it needs no seam). */
(function () {
  'use strict';
  var P = window.PAMERAN, D = P.D, $ = P.$, t = P.t, esc = P.esc, S = window.SUARA, d = document, root = d.documentElement;
  var B = D.bride.short, G = D.groom.short, EV = P.events(), days = P.left().d, venue = (EV[0] || {}).place || '';
  /* land: which strip; hour: clock; fog and rain on the glass; hill: mountains behind; top, hor: sky; amb: light on the land; sun: [x, y, size, strength] */
  var STOPS = [
    { land: 'stasiun', hour: '18.05', fog: 0, rain: 0, hill: 0, top: [.13, .13, .32], hor: [.86, .43, .34], amb: [.72, .58, .66], sun: [.2, .1, .1, 0], glow: 1 },
    { land: 'kota', hour: '18.40', fog: 0, rain: 0, hill: 1, top: [.07, .08, .24], hor: [.62, .29, .38], amb: [.62, .54, .76], sun: [.72, .78, .035, .8], glow: 1 },
    { land: 'sawah', hour: '22.30', fog: 1, rain: 1, hill: 1, top: [.02, .04, .11], hor: [.09, .16, .29], amb: [.36, .48, .68], sun: [.72, .8, .045, .9], glow: .5 },
    { land: 'pantai', hour: '03.10', fog: .1, rain: 0, hill: 0, top: [.02, .04, .13], hor: [.17, .24, .42], amb: [.42, .54, .78], sun: [.58, .74, .05, 1], glow: .8 },
    { land: 'gunung', hour: '05.35', fog: 0, rain: 0, hill: 0, top: [.27, .38, .62], hor: [1, .67, .42], amb: [1.02, .8, .74], sun: [.27, .66, .05, 1.5], glow: 0 },
    { land: 'stasiun', hour: '06.30', fog: 0, rain: 0, hill: 0, top: [.42, .63, .84], hor: [1, .88, .7], amb: [1.08, 1, .92], sun: [.2, .3, .1, 0], glow: .25 }
  ];
  var ART = { stasiun: [2.917, 1.12, -.1], kota: [4, .98, -.06], sawah: [2.926, .98, -.12], pantai: [3.593, .9, -.1], gunung: [3.657, 1.02, -.1], semak: [2.595, .95, -.42] };   /* aspect, height and foot in window heights */

  /* ---------- where the window is ---------- */
  var cv = $('#luar'), im = $('#gerbong'), W = 0, H = 0, asp = 1, wide = null, scale = Math.min(devicePixelRatio || 1, 1.75);
  function lay() {
    var w = innerWidth, h = innerHeight, l = w >= 900, k, iw, ih, x, y, r;
    if (l !== wide) { wide = l; im.src = l ? 'g/gerbongl.webp' : 'g/gerbongp.webp'; }
    if (l) { iw = Math.max(w * 1.22, h * 1.2 * 16 / 9); ih = iw * 9 / 16; x = Math.min(0, w * .62 - iw * .5); if (x + iw < w) x = w - iw; y = (h - ih) * .45; r = [.2015, .7978, .1987, .7523]; }
    else { iw = w * 1.14; if (w > 560) iw = w * 1.02; ih = iw * 16 / 9; k = Math.min(1, h * .47 / (ih * .3357)); if (k < .8) { iw *= Math.max(k, .9); ih = iw * 16 / 9; } x = (w - iw) / 2; y = 66 - ih * .1996; r = [.1386, .8601, .1996, .5353]; }
    im.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + iw + 'px;height:' + ih + 'px';
    var a = Math.floor(x + iw * r[0]) - 2, b = Math.floor(y + ih * r[2]) - 2; W = Math.ceil(iw * (r[1] - r[0])) + 4; H = Math.ceil(ih * (r[3] - r[2])) + 4; asp = W / H;
    cv.style.cssText = 'left:' + a + 'px;top:' + b + 'px;width:' + W + 'px;height:' + H + 'px'; cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
    if (kabut.width !== Math.round(256 * asp)) { kabut.width = Math.round(256 * asp); kabut.height = 256; wet = true; }
    wake();
  }

  /* ---------- the glass: what has been wiped away ---------- */
  var kabut = d.createElement('canvas'), kx = kabut.getContext('2d', { willReadFrequently: false }), wet = true, last = null, wiped = 0, tulis = 0;
  function fogBack(dt) { kx.globalCompositeOperation = 'source-over'; kx.fillStyle = 'rgba(0,0,0,' + Math.min(1, dt * .055) + ')'; kx.fillRect(0, 0, kabut.width, 256); wet = true; }
  function rub(x, y) { kx.strokeStyle = '#fff'; kx.lineCap = 'round'; kx.lineWidth = 19; kx.beginPath(); kx.moveTo(last ? last[0] : x, last ? last[1] : y); kx.lineTo(x + .1, y); kx.stroke(); last = [x, y]; wet = true; wake(); }
  function names(p) {                                             /* an unseen finger writes the two names */
    var s = B + ' + ' + G, z = Math.min(66, 66 * kabut.width * (wide ? .6 : .74) / Math.max(1, (kx.font = '66px Dancing', kx.measureText(s).width)));
    kx.save(); kx.font = z + 'px Dancing'; kx.textAlign = 'center'; var w = kx.measureText(s).width, m = kabut.width * (wide ? .62 : .5), x = m - w / 2; kx.beginPath(); kx.rect(x - 9, 0, (w + 18) * p, 256); kx.clip(); kx.lineWidth = 4.5; kx.lineJoin = 'round'; kx.strokeStyle = kx.fillStyle = '#fff'; kx.fillText(s, m, 116); kx.strokeText(s, m, 116); kx.restore(); wet = true;
  }
  function at(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * kabut.width, (e.clientY - r.top) / r.height * 256]; }
  cv.addEventListener('pointerdown', function (e) { last = null; cv.setPointerCapture(e.pointerId); var p = at(e); rub(p[0], p[1]); });
  cv.addEventListener('pointermove', function (e) { if (last) { var p = at(e); rub(p[0], p[1]); } });
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { last = null; }); });

  /* ---------- the shader ---------- */
  var gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }), U = {}, TX = {};
  var FS = `#version 300 es
precision highp float; in vec2 q; out vec4 o;
uniform float asp,T,sp,mo,go,ho,fog,rain,hill,glow,xE,xX,isP,isK,near,star; uniform vec3 top,hor,amb; uniform vec4 sun,M; uniform sampler2D land,gun,sem,kab;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec4 strip(sampler2D s,vec2 p,float a,vec2 hb,float off,float b){float v=1.-(p.y-hb.y)/hb.x;if(v<0.||v>1.)return vec4(0);return texture(s,vec2((p.x-.5*asp)/(hb.x*a)+off,v),b);}
vec3 lit(vec4 c,float g){vec3 k=c.rgb/max(c.a,.01);float e=smoothstep(.12,.42,k.r-k.b)*smoothstep(.58,.9,k.r)*g;return c.rgb*mix(amb,vec3(1.25,1.08,.8),e);}
vec3 world(vec2 p,float b){
  vec3 c=mix(hor,top,smoothstep(.22,1.05,p.y));
  vec2 g=p*vec2(46.);vec2 id=floor(g);float r=h(id);vec2 f=fract(g)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.7;
  c+=star*step(.86,r)*smoothstep(.09,.0,length(f))*(.55+.45*sin(T*2.+r*90.))*smoothstep(.3,.8,p.y)*step(b,1.);
  vec2 s=p-vec2(sun.x*asp,sun.y);float l=length(s);float mk=.9+.1*sin(s.x*160.+sin(s.y*130.))*sin(s.y*110.);c=mix(c,mix(vec3(.97,.95,.87)*mk,vec3(1.,.93,.74),near),smoothstep(sun.z,sun.z*.9,l)*min(1.,sun.w));c+=sun.w*(.2*exp(-l*4.5)*mix(vec3(.5,.6,.8),vec3(1.,.55,.28),near));
  if(hill>.01){vec4 m=strip(gun,p,3.657,vec2(.72,.05),ho,b);vec3 k=m.rgb*mix(amb,vec3(1.),.05);k=mix(k,hor*m.a*.9,.42);c=mix(c,c*(1.-m.a)+k,hill);}
  vec4 m=strip(land,p,M.x,M.yz,mo,b);vec3 k=lit(m,glow);
  if(M.w>1.5&&M.w<2.5){vec3 n=m.rgb/max(m.a,.01);float w=smoothstep(.13,.02,max(n.r,max(n.g,n.b))-min(n.r,min(n.g,n.b)))*smoothstep(.5,.7,n.b);k=mix(k,(hor*.8+.1)*m.a,w*.6);}
  if(isP>.5){float sx=s.x;float y=p.y;float z=smoothstep(.47,.1,y);k+=m.a*sun.w*vec3(.6,.66,.72)*smoothstep(.05+z*.16,.0,abs(sx+.02*sin(y*90.+T*1.5)))*(.45+.4*sin(y*170.+T*2.2+sx*22.))*step(y,.462)*smoothstep(.06,.2,y);
    float u=abs(fract(((p.x-.5*asp)/(M.y*M.x)+mo)*.5+.5)*2.-1.);vec2 L=vec2((u-.336)*M.y*M.x,p.y-.415);float an=atan(L.y,abs(L.x)),d=length(L);c+=vec3(1.,.93,.7)*exp(-d*42.)*(1.2+sin(T*1.7));c+=vec3(.9,.86,.66)*.3*smoothstep(.1,.0,abs(an-.06))*exp(-d*1.6)*max(0.,sin(T*1.7+sign(L.x)*.8));}
  c=c*(1.-m.a)+k;
  vec4 n=vec4(0);float bl=.0045+.02*sp;for(int i=0;i<4;i++)n+=strip(sem,p+vec2((float(i)-1.5)*bl,0),2.595,vec2(.95,-.42),go,b+sp*1.2);n*=.25;
  n*=1.-isK*.999;c=c*(1.-n.a)+n.rgb*amb*mix(.62,.95,near);
  float inT=step(xE,p.x)*step(p.x,xX);
  if(inT>0.){vec3 w=vec3(.035,.028,.026)*(1.+.5*h(floor(vec2(p.x*3.+go*9.,p.y*24.))));float lp=fract(p.x*.42+go*2.1);w+=vec3(1.,.66,.3)*(smoothstep(.12+sp*.1,.0,abs(lp-.5))*smoothstep(.06,.0,abs(p.y-.72))*.95+.09*exp(-abs(p.y-.72)*4.));
    float ed=min(p.x-xE,xX-p.x);w=mix(vec3(.36,.29,.25)*amb*(.8+.4*h(floor(p*vec2(16.,30.)))),w,smoothstep(.1,.16,ed));c=w;}
  return c;}
void main(){
  vec2 p=vec2(q.x*asp,q.y);p.y+=.0035*sp*sin(T*9.3)*sin(T*3.1);
  float clear=texture(kab,vec2(q.x,1.-q.y)).r;vec2 n=vec2(0);float dr=0.;
  if(rain>.01){
    vec2 g=p*vec2(17.);vec2 id=floor(g);float r=h(id),r2=h(id+9.);vec2 f=fract(g)-.5-(vec2(r,r2)-.5)*.5;float life=fract(T*.05*(1.+r)+r2*7.);float R=.3*r*(1.-life*life);float m=smoothstep(R,R*.55,length(f))*step(.42,r2);n+=f*m;dr+=m;
    vec2 u=p;u.x+=u.y*.22*sp+.02*sin(u.y*17.);u.y+=T*.11;g=u*vec2(8.,1.5);id=floor(g);r=h(id+31.);g.y+=r*5.+T*(.25+.45*r);id=vec2(id.x,floor(g.y));r=h(id+5.);f=fract(g)-.5;f.x-=(r-.5)*.55;vec2 a=f*vec2(1.,5.3);a.y-=-1.1;m=smoothstep(.15,.07,length(a))*step(.34,r);n+=a*m*.6;dr+=m;
    float tr=smoothstep(.09,.03,abs(f.x))*smoothstep(-.2,-.12,f.y)*smoothstep(.5,-.1,f.y)*step(.34,r);clear=max(clear,tr*.8*rain);n*=rain;dr*=rain;}
  float F=fog*(1.-clear)*(1.-min(1.,dr));
  vec3 c=world(p-n*.55,F*5.2);
  vec3 mist=vec3(.37,.42,.49)+vec3(.12,.07,.0)*exp(-length((q-vec2(.86,.16))*vec2(asp,1.))*2.5)-.05*q.y;c=mix(c,mist,F*.8);
  c+=vec3(1.,.72,.4)*(.055*exp(-length((q-vec2(.86,.16))*vec2(asp,1.))*5.))*(1.-near);
  c*=1.-.32*pow(length((q-.5)*1.25),3.);
  o=vec4(pow(max(c,0.),vec3(.94)),1);}`;
  function sh(ty, s) { var x = gl.createShader(ty); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; }
  function tex(src, plain) { var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); if (src) put(src); var w = plain ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, plain ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); if (src && !plain) gl.generateMipmap(gl.TEXTURE_2D); return x; }
  function put(src) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }
  function pic(n, f) { var i = new Image(); i.onload = function () { TX[n] = tex(f ? f(i) : i); wake(); }; i.src = SRC[n]; }
  var SRC = { stasiun: 'g/stasiun.webp', kota: 'g/kota.webp', sawah: 'g/sawah.webp', pantai: 'g/pantai.webp', gunung: 'g/gunung.webp', semak: 'g/semak.webp' }, base;
  /* the station picture has an empty board and a clock: both get their words and hands here */
  function station(big, small, h, m) {
    var c = d.createElement('canvas'), x; c.width = 2048; c.height = 702; x = c.getContext('2d'); x.drawImage(base, 0, 0);
    x.fillStyle = '#17362C'; x.fillRect(927, 376, 196, 58); x.strokeStyle = '#F6EAD0'; x.lineWidth = 2; x.strokeRect(931, 380, 188, 50); x.fillStyle = '#FFF6E2'; x.textAlign = 'center'; x.textBaseline = 'middle';
    var z = 30; do { x.font = z + 'px Yeseva'; z--; } while (x.measureText(big).width > 176 && z > 11); x.fillText(big, 1025, small ? 398 : 406); if (small) { z = 15; do { x.font = z + 'px Yeseva'; z--; } while (x.measureText(small).width > 178 && z > 8); x.fillText(small, 1025, 419); }
    x.fillStyle = '#F5EEDC'; x.beginPath(); x.arc(643.5, 293, 31, 0, 7); x.fill(); x.strokeStyle = '#2A2320'; x.lineCap = 'round'; for (var i = 0; i < 12; i++) hand(i / 12, 25, 29, 1.6);
    function hand(a, r0, r1, w) { var s = Math.sin(a * 6.2832), k = -Math.cos(a * 6.2832); x.lineWidth = w; x.beginPath(); x.moveTo(643.5 + s * r0, 293 + k * r0); x.lineTo(643.5 + s * r1, 293 + k * r1); x.stroke(); }
    hand((h % 12 + m / 60) / 12, -3, 15, 3.6); hand(m / 60, -4, 23, 2.4); return c;
  }
  function boards() { if (!base) return; TX.stasiun0 = tex(station(t('SENDIRI', 'ALONE'), 'km ' + days, 18, 5)); TX.stasiun5 = tex(station(t('BERDUA', 'TOGETHER'), B + ' & ' + G, 6, 30)); wake(); }
  function init() {
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;out vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0,1);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var u = gl.getActiveUniform(p, i).name; U[u] = gl.getUniformLocation(p, u); }
    ['land', 'gun', 'sem', 'kab'].forEach(function (s, i) { gl.uniform1i(U[s], i); }); TX.none = tex(new ImageData(1, 1)); TX.kab = tex(kabut, true);
    var b = new Image(); b.onload = function () { base = b; (d.fonts && d.fonts.load ? Promise.all([d.fonts.load('30px Yeseva'), d.fonts.load('60px Dancing')]) : Promise.resolve()).then(boards, boards); }; b.src = SRC.stasiun;
    pic('semak'); pic('gunung'); pic('kota'); setTimeout(function () { pic('sawah'); pic('pantai'); }, 1200);
  }

  /* ---------- the ride ---------- */
  var st = 0, show = 0, v = 0, T = 0, mo = .5, go = 0, ho = 0, tr = null, xE = 99, xX = 99, prev = 0, raf = 0, slow = 0, frames = 0;
  function ease(x) { return x * x * (3 - 2 * x); }
  function cruise(n) { return n === 0 || n === 5 ? 0 : 1; }
  function step(dt) {
    var target = tr ? 1 : cruise(show), p, a;
    if (tr) {
      tr.t += dt; a = tr.a; p = (tr.t - a) / 3;
      if (tr.t < a) v = ease(tr.t / a); else v = Math.max(v, .9) + (1.7 - Math.max(v, .9)) * Math.min(1, dt * 3);
      xE = 1.25 * asp - (p / .2) * 1.7 * asp; xX = 1.25 * asp - ((p - .76) / .2) * 1.7 * asp; if (p < 0) xE = xX = 99;
      if (p > .5 && show !== tr.to) { show = tr.to; mo = show === 5 ? .5 - 1.9 : show === 0 ? .5 + 1.9 : show === 3 ? .52 : show === 2 ? .2 : .1; tr.from = mo; say(show); }
      if (p >= 1) { xE = xX = 99; if (!cruise(show)) { var e = Math.min(1, (tr.t - a - 3) / 3.4 + .0001), k = 1 - Math.pow(1 - e, 2.2); mo = tr.from + (.5 - tr.from) * k; v = 1.5 * Math.pow(1 - e, 1.2); if (e >= 1) { v = 0; tr = null; } } else { tr = null; } }
      else if (!cruise(show) && p > .5) mo = tr.from;
    } else v += (target - v) * Math.min(1, dt * 1.2);
    var land = STOPS[show].land, dir = tr && tr.dir < 0 ? -1 : 1;
    if (!(tr && !cruise(show) && tr.t - tr.a > 1.5)) mo += dir * v * dt * (land === 'stasiun' ? .42 : land === 'gunung' ? .008 : land === 'pantai' ? .017 : .034);
    go += dir * v * dt * .62; ho += dir * v * dt * .004; T += dt;
    var f = STOPS[show].fog; if (f > .5 && !tr) { if (tulis < 1.6) { tulis += dt * .5; names(Math.min(1, tulis)); } else fogBack(dt * .45); } else if (f > 0) fogBack(dt); if (f <= .5) tulis = 0;
  }
  function draw() {
    var s = STOPS[show], A = ART[s.land], x = TX[s.land === 'stasiun' ? 'stasiun' + show : s.land] || TX.none, k;
    gl.viewport(0, 0, cv.width, cv.height);
    [x, TX.gunung || TX.none, TX.semak || TX.none, TX.kab].forEach(function (z, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, z); }); if (wet) { put(kabut); wet = false; }
    k = { asp: asp, T: T, sp: Math.min(1.7, v), mo: mo, go: go, ho: ho, fog: s.fog, rain: s.rain, hill: s.hill, glow: s.glow, xE: xE, xX: xX, isP: s.land === 'pantai' ? 1 : 0, isK: s.land === 'stasiun' ? 1 : 0, near: show >= 4 ? 1 : 0, star: show > 0 && show < 4 ? 1 - s.rain * .5 : 0 };
    for (var n in k) if (U[n]) gl.uniform1f(U[n], k[n]);
    gl.uniform3fv(U.top, s.top); gl.uniform3fv(U.hor, s.hor); gl.uniform3fv(U.amb, s.amb); gl.uniform4fv(U.sun, s.sun); gl.uniform4f(U.M, A[0], A[1], A[2], show); gl.drawArrays(gl.TRIANGLES, 0, 3);
    S.set(v, s.rain, tr && xE < 0 && xX > 0 ? 1 : 0);
  }
  function frame(now) {
    raf = 0; var dt = Math.min(.05, (now - prev) / 1000 || .016); if (now - prev > 34 && now - prev < 400) slow++; frames++; prev = now;
    if (frames === 90) { if (slow > 45 && scale > .7) { scale = Math.max(.7, scale * .75); lay(); } slow = frames = 0; }
    if (!P.still) step(dt); draw(); if (!P.still) wake();
  }
  function wake() { if (gl && !raf && TX.kab && !d.hidden) raf = requestAnimationFrame(frame); }
  d.addEventListener('visibilitychange', function () { prev = performance.now(); wake(); });
  function ride(n) {
    if (tr || n < 0 || n > 5 || n === st) return; var dir = n > st ? 1 : -1, was = st; st = n; nav();
    if (P.still || !gl) { show = n; mo = .5; v = 0; if (STOPS[n].fog > .5) { fogBack(99); names(1); } say(n); wake(); return; }
    $('#kata').classList.add('is-ganti'); tr = { t: 0, a: cruise(was) ? .15 : 2.6, dir: dir, to: n }; if (!cruise(was)) S.whistle(); wake();
  }

  /* ---------- the words ---------- */
  function hash(s) { for (var a = 7, i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 9973; return a; }
  function btn(l, m) { return '<button type="button" ' + m + '>' + esc(l) + '</button>'; }
  function story(i) { var x = (D.story || [])[i]; return x ? '<p><b>' + esc(P.two(x.when)) + ', ' + esc(P.two(x.title)).toLowerCase() + '.</b> ' + esc(P.two(x.text)) + '</p>' : ''; }
  function page(n) {
    var who = esc(P.guest || t('Tamu undangan', 'Our guest')), z = hash(P.guest || 'x'), h;
    if (n === 0) return '<div class="tk__no"><span>KA ' + (+D.date.slice(8)) + D.date.slice(5, 7) + '</span><span>' + t('Kereta malam', 'The night train') + '</span></div><h1>' + esc(B) + ' &amp; ' + esc(G) + '</h1><p>' + t('Satu malam melintasi Jawa, menuju hari kami.', 'One night across Java, to the day we marry.') + '</p>' +
      '<svg class="tk__lubang" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28C5 20 3 14 4 10c1-5 8-7 12-1 4-6 11-4 12 1 1 4-1 10-12 18z"/></svg>' +
      '<dl class="tk"><div><dt>' + t('Penumpang', 'Passenger') + '</dt><dd>' + who + '</dd></div><div><dt>' + t('Kursi', 'Seat') + '</dt><dd>' + (z % 13 + 1) + 'ABCD'[z % 4] + '</dd></div><div><dt>' + t('Dari', 'From') + '</dt><dd>' + t('Sendiri', 'Alone') + '</dd></div><div><dt>' + t('Ke', 'To') + '</dt><dd>' + t('Berdua', 'Together') + '</dd></div></dl>' +
      '<div class="km__tombol"><button type="button" class="utama" data-mulai>' + t('Lubangi tiket, lalu berangkat', 'Punch the ticket and go') + '</button></div>';
    if (n === 1) return '<h2>' + t('Dua penumpang di gerbong ini', 'Two passengers in this carriage') + '</h2><p><b>' + esc(D.bride.full) + '</b><br>' + esc(P.two(D.bride.parents)) + '</p><p><b>' + esc(D.groom.full) + '</b><br>' + esc(P.two(D.groom.parents)) + '</p>';
    if (n === 2) return '<h2>' + t('Kacanya berembun', 'The window has fogged up') + '</h2><p>' + t('Usap dengan jari, atau tulis sesuatu.', 'Wipe it with your finger, or write something.') + '</p>' + (story(0) + story(1) || '<p>' + t('Di luar hujan, di dalam hangat.', 'Rain outside, warm inside.') + '</p>');
    if (n === 3) return '<h2>' + (days ? t(days + ' kilometer lagi', days + ' kilometres to go') : t('Hampir sampai', 'Almost there')) + '</h2><p>' + t('Di jalur ini satu kilometer sama dengan satu hari menuju pernikahan kami.', 'On this line, one kilometre is one day until our wedding.') + '</p>' + story(2);
    if (n === 4) { h = '<h2>' + esc(P.day()) + '</h2>'; EV.forEach(function (e) { h += '<p><b>' + esc(e.title) + '</b>, ' + esc(e.time) + '<br>' + esc(e.place) + (e.address ? ', ' + esc(e.address) : '') + '</p>'; }); return h + '<div class="km__tombol">' + (EV[0] && EV[0].map ? '<a href="' + esc(EV[0].map) + '" target="_blank" rel="noopener">' + t('Buka peta', 'Open the map') + '</a>' : '') + '<a href="' + esc(P.calendar()) + '" target="_blank" rel="noopener">' + t('Simpan tanggal', 'Save the date') + '</a></div>'; }
    return '<h2>' + t('Stasiun Berdua', 'Together station') + '</h2><p>' + t('Kereta berhenti di sini. Kami menunggu Anda di peron' + (venue ? ', di ' + venue : '') + '.', 'The train stops here. We will be waiting on the platform' + (venue ? ', at ' + venue : '') + '.').replace(/[<>&]/g, '') + '</p><div class="km__tombol"><button type="button" class="utama" data-buka="jawab">' + t('Jawab undangan', 'Answer') + '</button>' + btn(t('Ucapan', 'Wishes'), 'data-buka="ucapan"') + btn(t('Tanda kasih', 'A gift'), 'data-buka="kado"') + btn(t('Naik lagi', 'Ride again'), 'data-ulang') + (P.sample ? '<a href="' + esc(P.order('Kereta Malam')) + '" target="_blank" rel="noopener">' + t('Pesan undangan seperti ini', 'Order one like this') + '</a>' : '') + '</div>';
  }
  function say(n) {
    var k = $('#kata'); k.innerHTML = page(n); k.scrollTop = 0; k.classList.remove('is-ganti'); $('#kartu').classList.toggle('is-tiket', n === 0); $('#kartu').classList.remove('is-lubang');
    $('#jam').textContent = STOPS[n].hour; $('#nav').hidden = n === 0; $('#fajar').style.transition = 'opacity 1.5s'; $('#fajar').style.opacity = n > 3 ? 1 : 0; nav();
  }
  function nav() { $('#mundur').textContent = t('Kembali', 'Back'); $('#maju').textContent = t('Jalan terus', 'Ride on'); $('#maju').hidden = st === 5; $('#mundur').hidden = st === 0; }
  $('#kartu').addEventListener('click', function (e) {
    if (e.target.closest('[data-mulai]')) { if (!S.on() && !tr) sound(true); S.punch(); $('#kartu').classList.add('is-lubang'); setTimeout(function () { ride(1); }, P.still ? 0 : 620); }
    if (e.target.closest('[data-ulang]')) { st = 5; ride(0); }
  });
  $('#maju').onclick = function () { ride(st + 1); }; $('#mundur').onclick = function () { ride(st - 1); };
  d.addEventListener('keydown', function (e) { if (d.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight' && st > 0) ride(st + 1); if (e.key === 'ArrowLeft') ride(st - 1); });
  function sound(on) { var ok = on ? S.start() : (S.stop(), false); $('#bunyi').setAttribute('aria-pressed', !!ok); $('#klakson').hidden = !ok; }
  $('#bunyi').onclick = function () { sound(!S.on()); }; $('#klakson').onclick = S.whistle;
  function tools() { $('#bunyi').textContent = t('Bunyi', 'Sound'); $('#klakson').textContent = t('Suling', 'Whistle'); $('#bahasa').textContent = P.lang() === 'en' ? 'ID' : 'EN'; $('#bahasa').setAttribute('aria-label', t('Switch to English', 'Ganti ke bahasa Indonesia')); }
  $('#bahasa').onclick = function () { P.setLang(P.lang() === 'en' ? 'id' : 'en'); };
  P.onLang(function () { EV = P.events(); tools(); boards(); say(show); });

  if (gl) try { init(); } catch (e) { console.error(e); gl = null; } if (!gl) root.classList.add('tanpa-gl');
  P.build(); tools(); lay(); say(0); addEventListener('resize', lay);
  window.KERETA = { go: function (n) { st = show = n; tr = null; xE = xX = 99; v = cruise(n); mo = n === 3 ? .52 : cruise(n) ? .2 : .5; tulis = 0; fogBack(99); if (STOPS[n].fog > .5) names(1), tulis = 1.6; say(n); wake(); }, tr: function (n, x) { st = show = n - 1; ride(n); for (var i = 0; i < x * 60; i++) step(1 / 60); draw(); }, state: function () { return { st: st, show: show, v: v, mo: mo, tr: !!tr }; } };
})();
