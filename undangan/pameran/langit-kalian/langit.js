/* Langit Kalian (29 Dec 2026): the true sky over the wedding city, tonight and on the wedding night. 5,070 catalogued stars, the Moon
   with its right phase, five planets and the Milky Way, all worked out for the place and the hour (hitung.js). The couple's two
   initials are looked for among the real stars that stand over the city that night (huruf()), so every couple gets another pair of
   figures, and the guest draws them with a finger. The last star is the guest's: it is picked by name, and its light set out long ago.
   New couple: TEMPAT (city, position, hour), and the two panoramas in g/ (each 200 degrees wide: g/selatan looks south, g/utara north;
   a couple from behind on the south one). Everything else follows from the couple file. */
(function () {
  'use strict';
  var P = window.PAMERAN, D = P.D, $ = P.$, t = P.t, esc = P.esc, H = window.HITUNG, BT = window.BINTANG, d = document, root = d.documentElement, R = H.R;
  var TEMPAT = { nama: 'Bandung', lat: -6.9, lon: 107.6, tz: 7, zona: 'WIB', jam: 19.5 };
  var B = D.bride.short, G = D.groom.short, EV = P.events();

  /* ---------- the catalogue ---------- */
  var N = BT.n, POS = new Float32Array((N + 5) * 3), MAG = new Float32Array(N + 5), BV = new Float32Array(N + 5), LY = new Float32Array(N), CON = new Uint8Array(N);
  (function () { var s = atob(BT.isi), i, o; function b(k) { return s.charCodeAt(k); } for (i = 0; i < N; i++) { o = i * 9; var v = H.vec((b(o) | b(o + 1) << 8) / 65535 * 2 * Math.PI, ((b(o + 2) | b(o + 3) << 8) / 65535 * 180 - 90) * R); POS.set(v, i * 3); MAG[i] = b(o + 4) / 30 - 2; BV[i] = b(o + 5) / 100 - .4; LY[i] = (b(o + 6) | b(o + 7) << 8) / 10; CON[i] = b(o + 8); } })();
  function star(i) { return [POS[i * 3], POS[i * 3 + 1], POS[i * 3 + 2]]; }
  var PL = ['merkurius', 'venus', 'mars', 'jupiter', 'saturnus'], PN = { merkurius: ['Merkurius', 'Mercury'], venus: ['Venus', 'Venus'], mars: ['Mars', 'Mars'], jupiter: ['Jupiter', 'Jupiter'], saturnus: ['Saturnus', 'Saturn'] }, PM = [0, -4, .8, -1.9, .7], PC = [.6, .3, 1.7, .55, .85];
  var NAMA = { Cru: ['Gubuk Penceng (Salib Selatan)', 'Southern Cross'], Cen: ['Centaurus', 'Centaurus'], Sco: ['Kalajengking', 'Scorpius'], Leo: ['Singa', 'Leo'], Vir: ['Virgo', 'Virgo'], Boo: ['Bootes', 'Bootes'], Ori: ['Waluku (Orion)', 'Orion'], Car: ['Carina', 'Carina'], Lup: ['Lupus', 'Lupus'], Sgr: ['Sagitarius', 'Sagittarius'], Crv: ['Gagak', 'Corvus'], Hya: ['Hydra', 'Hydra'], UMa: ['Beruang Besar', 'Great Bear'], Gem: ['Gemini', 'Gemini'], Tau: ['Taurus', 'Taurus'], CMa: ['Anjing Besar', 'Great Dog'], Eri: ['Eridanus', 'Eridanus'], Peg: ['Pegasus', 'Pegasus'], Cyg: ['Angsa', 'Cygnus'], Aql: ['Elang', 'Aquila'], Lyr: ['Lyra', 'Lyra'], Lib: ['Libra', 'Libra'], Oph: ['Ophiuchus', 'Ophiuchus'], Vel: ['Vela', 'Vela'], Pup: ['Puppis', 'Puppis'], TrA: ['Segitiga Selatan', 'Southern Triangle'], Pav: ['Merak', 'Pavo'], Gru: ['Bangau', 'Grus'], Ari: ['Aries', 'Aries'], Psc: ['Pisces', 'Pisces'], Aqr: ['Akuarius', 'Aquarius'], Cap: ['Kaprikornus', 'Capricornus'], Cnc: ['Cancer', 'Cancer'], Per: ['Perseus', 'Perseus'], And: ['Andromeda', 'Andromeda'], Cas: ['Kasiopeia', 'Cassiopeia'], CrB: ['Mahkota Utara', 'Northern Crown'], Her: ['Herkules', 'Hercules'], Cet: ['Paus', 'Cetus'], Phe: ['Phoenix', 'Phoenix'], Mus: ['Lalat', 'Musca'], Ara: ['Ara', 'Ara'], Crt: ['Cawan', 'Crater'], Ser: ['Ular', 'Serpens'], Com: ['Rambut Berenike', 'Coma Berenices'] };
  function con(i) { var c = NAMA[BT.rasi[CON[i]]]; return c ? P.two(c) : ''; }

  /* ---------- the clock: DAY is the date (JD at 0h UT, may be between two dates while the nights run), JAM the local hour ---------- */
  function noon(iso) { return H.jd(Date.parse(iso + 'T00:00:00Z')); }
  var now = new Date(Date.now() + TEMPAT.tz * 36e5).toISOString().slice(0, 10), HARI = [noon(now), noon(D.date)], DAY = HARI[0], JAM = 20;
  var M, MJ, sunV, moonV, plV = [], sunAlt = -90;
  function sky() {
    var f = DAY - .5 - Math.floor(DAY - .5), j = DAY + (JAM - TEMPAT.tz) / 24, pr = H.prec(j), i;
    M = H.ground(j, TEMPAT.lat, TEMPAT.lon - 360 * f); MJ = H.mm(M, pr); sunV = H.mul(M, H.sun(j)); moonV = H.mul(M, H.moon(j)); var a = H.altaz(moonV), l = (a[0] - .95 * Math.cos(a[0] * R)) * R; moonV = [Math.cos(l) * Math.sin(a[1] * R), Math.cos(l) * Math.cos(a[1] * R), Math.sin(l)]; sunAlt = Math.asin(sunV[2]) / R;
    for (i = 0; i < 5; i++) { var v = H.planet(PL[i], j); plV[i] = H.mul(M, v); POS.set([0, 1, 2].map(function (k) { return pr[0][k] * v[0] + pr[1][k] * v[1] + pr[2][k] * v[2]; }), (N + i) * 3); MAG[N + i] = PM[i]; BV[N + i] = PC[i]; }
  }
  function lit() { return H.lit(Math.round(DAY - .5) + .5 + (JAM - TEMPAT.tz) / 24); }

  /* ---------- the camera ---------- */
  var az = 180, el = 4, zaz = 180, zel = 4, W = 1, Hh = 1, cx = 0, cy = 0, k = 300, F, X, U_, dpr = Math.min(devicePixelRatio || 1, 2), scale = Math.min(devicePixelRatio || 1, 1.6), wide = false;
  function aim() { var A = az * R, E = el * R; F = [Math.sin(A) * Math.cos(E), Math.cos(A) * Math.cos(E), Math.sin(E)]; X = [Math.cos(A), -Math.sin(A), 0]; U_ = [-Math.sin(A) * Math.sin(E), -Math.cos(A) * Math.sin(E), Math.cos(E)]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function put(v) { var z = 1 + dot(v, F); if (z < .25) return null; return [cx + k * 2 * dot(v, X) / z, cy - k * 2 * dot(v, U_) / z]; }
  function gpos(i) { return put(H.mul(MJ, star(i))); }

  /* ---------- two letters among the stars ---------- */
  var ABC = { A: ['0 0 22 42 45 100 70 42 92 0', '0123431'], B: ['0 0 0 50 0 100 60 78 68 24', '0123140'], C: ['70 85 30 100 0 55 28 3 72 12', '01234'], D: ['0 0 0 100 60 75 65 30', '01230'], E: ['65 100 0 100 0 50 50 52 0 0 65 0', '0123245'], F: ['65 100 0 100 0 50 50 52 0 0', '012324'], G: ['70 85 30 100 0 55 28 2 72 15 70 48 42 48', '0123456'], H: ['0 100 0 50 0 0 65 50 65 100 65 0', '01213435'], I: ['0 100 0 50 0 0', '012'], J: ['50 100 50 30 25 0 0 20', '0123'], K: ['0 100 0 50 0 0 60 100 65 0', '0121314'], L: ['0 100 0 50 0 0 55 0', '0123'], M: ['0 0 8 100 45 40 85 100 95 0', '01234'], N: ['0 0 0 100 65 0 65 100', '0123'], O: ['35 100 0 60 15 5 60 5 75 60', '012340'], P: ['0 0 0 48 0 100 60 78', '01231'], Q: ['35 100 0 60 15 5 60 5 75 60 85 -10', '5321043'], R: ['0 0 0 48 0 100 60 78 65 0', '012314'], S: ['65 90 25 100 5 70 60 35 40 0 0 10', '012345'], T: ['0 100 35 100 70 100 35 0', '01213'], U: ['0 100 5 25 35 0 65 25 70 100', '01234'], V: ['0 100 35 0 70 100', '012'], W: ['0 100 20 0 50 65 80 0 100 100', '01234'], X: ['0 100 35 50 70 0 70 100 0 0', '0121314'], Y: ['0 100 35 50 70 100 35 0', '01213'], Z: ['0 100 65 100 0 0 65 0', '0123'] };
  var HURUF = [];
  function huruf() {
    var kd = DAY, kj = JAM, ka = az, ke = el; DAY = HARI[1]; JAM = TEMPAT.jam; az = 180; el = 47; sky(); aim();
    var s = [], i; for (i = 0; i < N && MAG[i] < 5; i++) { var v = H.mul(MJ, star(i)), z = 1 + dot(v, F); if (v[2] < .16 || z < 1.6 || dot(v, moonV) > .985) continue; var a = 2 * dot(v, X) / z / R, b = 2 * dot(v, U_) / z / R; if (Math.abs(a) < 29 && Math.abs(b) < 25) s.push([a, b, MAG[i], i]); }
    function cari(ch, x0, x1, tol, cap) {
      var T = ABC[ch] || ABC.O, q = T[0].split(' ').map(Number), V = [], e = [0, 1], far = 0, out = [], i, j, m, n; for (i = 0; i < q.length; i += 2) V.push([q[i] / 100, q[i + 1] / 100]);
      for (i = 0; i < V.length; i++) for (j = 0; j < V.length; j++) { var l = Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1]); if (l > far + 1e-9) { far = l; e = [i, j]; } }
      var S = s.filter(function (p) { return p[0] > x0 && p[0] < x1; }), A = S.filter(function (p) { return p[2] < 4.5; }).slice(0, 110), vx = V[e[1]][0] - V[e[0]][0], vy = V[e[1]][1] - V[e[0]][1], vl = vx * vx + vy * vy;
      for (i = 0; i < A.length; i++) for (j = 0; j < A.length; j++) {
        if (i === j) continue; var dx = A[j][0] - A[i][0], dy = A[j][1] - A[i][1], c = (dx * vx + dy * vy) / vl, w = (dy * vx - dx * vy) / vl, h = Math.hypot(c, w); if (h < 15 || h > 30 || c < 0 || Math.abs(w / c) > .26) continue;
        var cost = Math.abs(w / c) * .10 + Math.abs(h - 21) * .002, ids = []; ids[e[0]] = A[i][3]; ids[e[1]] = A[j][3]; cost += (A[i][2] + A[j][2]) * .006; var lo = 99, hi = -99;
        for (m = 0; m < V.length && cost < cap; m++) { if (ids[m] != null) continue; var px = V[m][0] - V[e[0]][0], py = V[m][1] - V[e[0]][1], gx = A[i][0] + px * c - py * w, gy = A[i][1] + px * w + py * c, best = 9, bi = -1; for (n = 0; n < S.length; n++) { var dd = Math.hypot(S[n][0] - gx, S[n][1] - gy) / h; if (dd < tol && ids.indexOf(S[n][3]) < 0) { dd = dd * dd * 9 + S[n][2] * .006; if (dd < best) { best = dd; bi = S[n][3]; } } } if (bi < 0) { cost = 9; break; } ids[m] = bi; cost += best; }
        if (cost < cap) { out.push([cost / Math.sqrt(V.length), ids]); }
      }
      out.sort(function (a, b) { return a[0] - b[0]; }); return out.slice(0, 60).map(function (o) { var y = 0; o[1].forEach(function (id) { var p = s.filter(function (z) { return z[3] === id; })[0]; lo = Math.min(lo, p[0]); hi = Math.max(hi, p[0]); y += p[1]; }); var r = { c: o[0], ids: o[1], lo: 99, hi: -99, y: y / o[1].length, p: T[1].split('').map(Number) }; o[1].forEach(function (id) { var p = s.filter(function (z) { return z[3] === id; })[0]; r.lo = Math.min(r.lo, p[0]); r.hi = Math.max(r.hi, p[0]); }); return r; });
    }
    var f = function (n) { return n.normalize('NFD').replace(/[^A-Za-z]/g, '').charAt(0).toUpperCase() || 'O'; }, best = 99;
    [[.13, .42, 2.5], [.18, .8, 1], [.24, 1.6, -2]].forEach(function (z) {   /* loosen the search only when nothing fits */
      if (HURUF.length) return; var a1 = cari(f(B), -29, 6, z[0], z[1]), b1 = cari(f(G), -6, 29, z[0], z[1]);
      a1.forEach(function (p) { b1.forEach(function (q) { if (q.lo < p.hi + z[2] || p.ids.some(function (n) { return q.ids.indexOf(n) >= 0; })) return; var c = p.c + q.c + Math.abs(p.y - q.y) * .003 + Math.max(0, -25 - p.lo) * .05 + Math.max(0, q.hi - 25) * .05; if (c < best) { best = c; HURUF = [p, q]; } }); });
    });
    HURUF.forEach(function (h) { h.jalan = h.p.map(function (n) { return h.ids[n]; }); h.sampai = 0; }); HURUF.biaya = best; DAY = kd; JAM = kj; az = ka; el = ke; sky(); aim();
  }

  /* ---------- the stars of the last two pages ---------- */
  var TAHUN = +D.date.slice(0, 4) + (+D.date.slice(5, 7) - .5) / 12, SURAT = null, TAMU = null;
  function pilih() {
    var kd = DAY, kj = JAM, i, c, best = 1; DAY = HARI[1]; JAM = TEMPAT.jam; sky(); function alt(i) { return Math.asin(H.mul(MJ, star(i))[2]) / R; }
    (D.story || []).forEach(function (s, n) { var m = /\b(19|20)\d\d\b/.exec(P.two(s.when)); if (!m) return; for (i = 0; i < N && MAG[i] < 4.6; i++) if (LY[i] && LY[i] < 45) { var y = TAHUN - LY[i], e = Math.abs(y - (+m[0] + .5)); if (e < .75 && e < best && alt(i) > 12) { best = e; SURAT = { i: i, y: y, s: s, ly: LY[i] }; } } });
    var nm = P.guest || 'tamu', h = 2166136261; for (i = 0; i < nm.length; i++) h = Math.imul(h ^ nm.toLowerCase().charCodeAt(i), 16777619) >>> 0; c = []; var used = [].concat.apply([], HURUF.map(function (h) { return h.ids; }));
    for (i = 0; i < N && MAG[i] < 3.9; i++) if (LY[i] > 24 && LY[i] < 320 && con(i) && used.indexOf(i) < 0 && !(SURAT && SURAT.i === i) && alt(i) > 22 && dot(H.mul(MJ, star(i)), moonV) < .97) c.push(i); c.sort(function (a, b) { return a - b; }); if (c.length) TAMU = c[h % c.length]; DAY = kd; JAM = kj; sky();
  }

  /* ---------- drawing ---------- */
  var cv = $('#langit'), ov = $('#garis'), g = ov.getContext('2d'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }), PR = {}, TX = {}, buf, vaoQ, vaoS;
  var HEAD = '#version 300 es\nprecision highp float;', CAMF = 'uniform vec2 S,C;uniform float k;uniform vec3 F,X,U;vec3 dir(vec2 f){vec2 p=vec2(f.x-C.x,C.y-f.y)/(2.*k);float r=dot(p,p);return (2.*p.x*X+2.*p.y*U+(1.-r)*F)/(1.+r);}';
  var FSKY = HEAD + CAMF + `uniform mat3 Gm;uniform vec3 sun,moon;uniform float dark,T,moonUp;in vec2 v;out vec4 o;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.07+3.1;a*=.5;}return s/.94;}
void main(){
  vec3 q=dir(v*S);float al=q.z,e=exp(-max(al,0.)*5.5);
  vec3 c=mix(vec3(.022,.040,.108),vec3(.095,.160,.265),e);
  vec2 gd=normalize(q.xy+1e-5);c+=vec3(.42,.23,.10)*exp(-max(al,0.)*13.)*(.18+.5*smoothstep(-.1,1.,-gd.y));
  float sd=dot(gd,normalize(sun.xy+1e-5));vec3 dusk=mix(vec3(.10,.22,.46),vec3(1.05,.46,.18),e*(.35+.65*smoothstep(-.5,1.,sd)));c=mix(c,mix(vec3(.10,.17,.36),dusk,.25+.75*e),(1.-dark)*.9);
  vec3 G=Gm*q;float b=asin(clamp(G.z,-1.,1.)),l=atan(G.y,G.x),core=exp(-l*l/.8),w=.12+.10*core;
  if(abs(b)<.62){float n=fb(G*6.),n2=fb(G*15.+7.),m=exp(-b*b/(w*w))*(.34+.95*core)*(.25+1.3*n*n2*1.7);
    float rf=exp(-pow((b-.015-.10*(fb(G*3.5+4.)-.5))/.055,2.))*smoothstep(2.1,.3,abs(l))*smoothstep(.32,.62,fb(G*9.+2.));m*=1.-.86*rf;
    c+=mix(vec3(.50,.60,.90),vec3(1.,.80,.60),core*.8)*m*.78*dark*smoothstep(-.02,.24,al);}
  float md=acos(clamp(dot(q,moon),-1.,1.)),rm=.0245;if(moonUp>0.){c+=vec3(.62,.70,.85)*(exp(-md*14.)*.30+exp(-md*70.)*.35)*moonUp;
    if(md<rm*1.06){vec3 r=(q-moon*dot(q,moon))/rm;float z=1.-dot(r,r);vec3 nn=normalize(r-moon*sqrt(max(z,0.)));float li=smoothstep(-.05,.16,dot(nn,sun));float mr=.62+.62*fb(nn*2.3+5.)-.34*smoothstep(.45,.62,fb(nn*1.5+1.7));float ed=1.-smoothstep(rm*.97,rm*1.03,md);c=mix(c,mix(c*.8+vec3(.03,.035,.045)*mr,vec3(1.,.965,.88)*mr*1.12,li),ed);}}
  c+=(h(vec3(v*S,1.))-.5)/160.;o=vec4(c,1.);}`;
  var FLAND = HEAD + CAMF + `uniform sampler2D a,b;uniform float lod,dark;in vec2 v;out vec4 o;
vec4 at(sampler2D s,float az,float az0,float al,float top){vec2 u=vec2((az-az0)/200.,(top-al)/57.5);if(u.y<0.)return vec4(0);return textureLod(s,clamp(u,vec2(.002),vec2(.998)),lod);}
void main(){vec3 q=dir(v*S);float al=degrees(asin(clamp(q.z,-1.,1.)));if(al>17.){o=vec4(0);return;}float az=mod(degrees(atan(q.x,q.y))+360.,360.),an=az<180.?az+360.:az;
  float w=smoothstep(82.,98.,az)*(1.-smoothstep(262.,278.,az));vec4 c=vec4(0);if(w>0.)c+=at(a,az,80.,al,8.7)*w;if(w<1.)c+=at(b,an,260.,al,16.)*(1.-w);
  c.rgb*=mix(1.5,1.12,dark)*mix(1.,.55,smoothstep(-28.,-60.,al));o=c;}`;
  var VQ = HEAD + 'in vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
  var VS = HEAD + `uniform vec2 S,C;uniform float k,px,dark,T;uniform vec3 F,X,U;uniform mat3 M;in vec3 p;in float mag,bv;out vec3 c;out float al,sz;
void main(){vec3 q=M*p;float z=1.+dot(q,F);vec2 s=vec2(C.x+k*2.*dot(q,X)/z,C.y-k*2.*dot(q,U)/z);gl_Position=z<.2||q.z<-.02?vec4(9,9,0,1):vec4(s.x/S.x*2.-1.,1.-s.y/S.y*2.,0,1);
  float b=pow(10.,-.4*(mag-1.)*.62);float lim=mix(-3.,6.6,dark);al=clamp((lim-mag)*.5,0.,1.)*smoothstep(-.01,.22,q.z)*clamp(.60+b*1.1,0.,1.25);al*=1.+.22*sin(T*(3.+fract(mag*91.)*4.)+mag*70.)*smoothstep(.9,.1,q.z);
  sz=clamp(2.5+b*3.7,2.5,13.);gl_PointSize=sz*2.4*px;float t=clamp(bv,-.3,1.8);c=t<.4?mix(vec3(.66,.78,1.),vec3(1.),(t+.3)/.7):mix(vec3(1.),vec3(1.,.66,.38),(t-.4)/1.4);}`;
  var FSS = HEAD + 'in vec3 c;in float al,sz;out vec4 o;void main(){vec2 u=gl_PointCoord*2.-1.;float r=length(u)*2.4;float g=exp(-r*r*3.4)*1.5+exp(-r*2.1)*.34*smoothstep(2.5,7.,sz);g*=smoothstep(2.4,1.7,r);o=vec4(mix(c,vec3(1),exp(-r*r*6.)*.7)*g*al,0.);}';
  function prog(vs, fs) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); var u = {}; return function (n) { if (!n) { gl.useProgram(p); return p; } return n in u ? u[n] : u[n] = gl.getUniformLocation(p, n); }; }
  function attr(p, n, sz, data, dyn) { var b = gl.createBuffer(), l = gl.getAttribLocation(p, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, 0, 0); } return b; }
  function init() {
    PR.sky = prog(VQ.replace('in vec2 p', 'layout(location=0) in vec2 p'), FSKY); PR.land = prog(VQ.replace('in vec2 p', 'layout(location=0) in vec2 p'), FLAND); PR.star = prog(VS, FSS);
    vaoQ = gl.createVertexArray(); gl.bindVertexArray(vaoQ); attr(PR.sky(), 'p', 2, new Float32Array([-1, -1, 3, -1, -1, 3])); vaoS = gl.createVertexArray(); gl.bindVertexArray(vaoS); buf = attr(PR.star(), 'p', 3, POS, true); attr(PR.star(), 'mag', 1, MAG); attr(PR.star(), 'bv', 1, BV);
    [['a', 'g/selatan.webp'], ['b', 'g/utara.webp']].forEach(function (o) { var m = new Image(); m.onload = function () { var x = TX[o[0]] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); wake(); }; m.src = o[1]; });
  }
  function m3(m) { return [m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]]; }
  function tr(m) { return [0, 1, 2].map(function (i) { return [m[0][i], m[1][i], m[2][i]]; }); }
  var GAL = [[-.0548755604, -.8734370902, -.4838350155], [.4941094279, -.44482963, .7469822445], [-.867666149, -.1980763734, .4559837762]], T = 0;
  function cam(p) { gl.uniform2f(p('S'), W, Hh); gl.uniform2f(p('C'), cx, cy); gl.uniform1f(p('k'), k); gl.uniform3fv(p('F'), F); gl.uniform3fv(p('X'), X); gl.uniform3fv(p('U'), U_); }
  function paint() {
    if (gl) {
      var dk = Math.min(1, Math.max(0, (-4 - sunAlt) / 11)), p = PR.sky; gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); p(); cam(p); gl.uniformMatrix3fv(p('Gm'), false, m3(H.mm(GAL, tr(MJ)))); gl.uniform3fv(p('sun'), sunV); gl.uniform3fv(p('moon'), moonV); gl.uniform1f(p('dark'), dk); gl.uniform1f(p('T'), T); gl.uniform1f(p('moonUp'), Math.min(1, Math.max(0, moonV[2] * 6 + .3))); gl.bindVertexArray(vaoQ); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); p = PR.star; p(); cam(p); gl.uniform1f(p('px'), cv.width / W); gl.uniform1f(p('dark'), dk); gl.uniform1f(p('T'), P.still ? 0 : T); gl.uniformMatrix3fv(p('M'), false, m3(MJ)); gl.bindVertexArray(vaoS); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, N * 12, POS.subarray(N * 3)); gl.drawArrays(gl.POINTS, 0, N + 5);
      if (TX.a && TX.b) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); p = PR.land; p(); cam(p); gl.uniform1f(p('dark'), dk); gl.uniform1f(p('lod'), Math.max(0, Math.log2(14 / (k * R * cv.width / W)))); gl.uniform1i(p('a'), 0); gl.uniform1i(p('b'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TX.b); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.a); gl.bindVertexArray(vaoQ); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    }
    lines();
  }
  var rasi = false, page = 0, mulaiBaru = 0, seru = [], hand = null;
  function text(s, x, y, a, sz, face) { g.font = (face || '600 ' + (sz || 15) + 'px Jakarta,sans-serif'); g.textAlign = 'center'; g.fillStyle = 'rgba(239,235,221,' + a + ')'; g.shadowColor = 'rgba(4,8,18,.95)'; g.shadowBlur = 6; x = Math.max(g.measureText(s).width / 2 + 8, Math.min(W - g.measureText(s).width / 2 - 8, x)); g.fillText(s, x, y); g.shadowBlur = 0; }
  function ring(p, r, a) { g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.strokeStyle = 'rgba(242,200,121,' + a + ')'; g.lineWidth = 2; g.stroke(); }
  function free(p) { return p && p[0] > 0 && p[0] < W && p[1] > 60 && p[1] < Hh; }
  function lines() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, Hh); var c, i;
    if (rasi) { g.lineWidth = 1; for (c in BT.garis) { var sum = [0, 0, 0], n = 0; g.strokeStyle = 'rgba(160,190,235,.5)'; g.beginPath(); BT.garis[c].forEach(function (l) { var pen = false; l.forEach(function (q) { var v = H.mul(MJ, H.vec(q[0] * R, q[1] * R)), p = v[2] > .03 ? put(v) : null; sum[0] += v[0]; sum[1] += v[1]; sum[2] += v[2]; n++; if (!p) { pen = false; return; } if (pen) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); pen = true; }); }); g.stroke(); if (NAMA[c]) { var m = Math.hypot(sum[0], sum[1], sum[2]), v = sum.map(function (z) { return z / m; }), p = v[2] > .14 ? put(v) : null; if (free(p)) text(P.two(NAMA[c]), p[0], p[1], .8, 14); } }
      for (i = 0; i < 5; i++) if (plV[i][2] > .06) { p = put(plV[i]); if (free(p)) text(P.two(PN[PL[i]]), p[0], p[1] - 13, .95, 14); } }
    if (page === 1 || page === 2) HURUF.forEach(function (h, hi) {
      var J = h.jalan, a = page === 2 ? 1 : 1, s; g.lineCap = g.lineJoin = 'round'; for (s = 0; s < h.sampai; s++) { var p = gpos(J[s]), q = gpos(J[s + 1]); if (!p || !q) continue; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.strokeStyle = 'rgba(242,200,121,.22)'; g.lineWidth = 9; g.stroke(); g.strokeStyle = 'rgba(255,232,186,' + a + ')'; g.lineWidth = 2.2; g.stroke(); }
      h.ids.forEach(function (id) { var p = gpos(id); if (!p) return; var z = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], 9); z.addColorStop(0, 'rgba(255,246,224,1)'); z.addColorStop(.28, 'rgba(255,226,160,.8)'); z.addColorStop(1, 'rgba(255,205,120,0)'); g.fillStyle = z; g.beginPath(); g.arc(p[0], p[1], 9, 0, 7); g.fill(); });
      if (page === 1 && hi === giliran()) { var p1 = gpos(J[h.sampai]), p2 = gpos(J[h.sampai + 1]), u = P.still ? .5 : (T * .8) % 1; if (p1 && p2) { ring(p1, 12, .95); ring(p2, 10 + 12 * u, 1 - u); g.setLineDash([3, 7]); g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.strokeStyle = 'rgba(242,200,121,.6)'; g.lineWidth = 1.6; g.stroke(); g.setLineDash([]); if (hand) { g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(hand[0], hand[1]); g.strokeStyle = 'rgba(255,232,186,.9)'; g.lineWidth = 2; g.stroke(); } } }
    });
    if (page === 2) { var f = HURUF.map(function (h) { var x = 0, y = -1e9, y2 = 0; h.ids.forEach(function (id) { var p = gpos(id) || [0, 0]; x += p[0] / h.ids.length; y = Math.max(y, p[1]); }); return [x, y]; }), yy = Math.max.apply(0, f.map(function (z) { return z[1]; })) + 42, sz = Math.min(38, W * .075); if (f.length && f.every(function (z) { return z[0] > 0 && z[0] < W && z[1] > 0 && z[1] < Hh; })) { text(B, f[0][0], yy, 1, 0, 'italic 600 ' + sz + 'px Cormorant,serif'); text(G, f[1][0], yy, 1, 0, 'italic 600 ' + sz + 'px Cormorant,serif'); } }
    var one = page === 3 && SURAT ? SURAT.i : page === 5 ? TAMU : null; if (one != null) { var o = gpos(one), w = P.still ? .3 : (T * .45) % 1; if (o) { ring(o, 17, .95); ring(o, 17 + 26 * w, .7 * (1 - w)); text(page === 5 ? P.guest || t('Bintang Anda', 'Your star') : namaBintang(SURAT.i), o[0], o[1] + 44, 1, 0, 'italic 600 26px Cormorant,serif'); } }
    seru = seru.filter(function (s) { s.t += .034; if (s.t > 1) return false; var p = gpos(s.i); if (p) ring(p, 8 + 40 * s.t, 1 - s.t); return true; });
  }
  function giliran() { return HURUF[0] && HURUF[0].sampai < HURUF[0].jalan.length - 1 ? 0 : HURUF[1] && HURUF[1].sampai < HURUF[1].jalan.length - 1 ? 1 : -1; }
  function namaBintang(i) { return LY[i] < 5 ? 'Alpha Centauri' : LY[i] < 9 ? 'Sirius' : LY[i] < 12 && MAG[i] < 1 ? 'Procyon' : Math.abs(LY[i] - 16.7) < .2 ? 'Altair' : Math.abs(LY[i] - 25) < .15 && MAG[i] < .5 ? 'Vega' : Math.abs(LY[i] - 36.7) < .2 && MAG[i] < 0.5 ? 'Arcturus' : t('Bintang di ', 'A star in ') + con(i); }

  /* ---------- layout and time ---------- */
  function lay() {
    W = innerWidth; Hh = innerHeight; wide = W >= 900; var r = $('#kartu').getBoundingClientRect(); cx = wide ? (r.right + W) / 2 : W / 2; k = Math.min((wide ? W - r.right : W) / 57, Hh * (wide ? .84 : .56) / 47) / R; tcy = wide ? Hh * .5 : Math.max(150, r.top * .5 + 14); if (!cy) cy = tcy;
    cv.width = Math.round(W * scale); cv.height = Math.round(Hh * scale); ov.width = Math.round(W * dpr); ov.height = Math.round(Hh * dpr); wake();
  }
  var tcy = 0, raf = 0, prev = 0, slow = 0, frames = 0, lari = null, auto = 0;
  function frame(n) {
    raf = 0; if (n - prev < 30 && !P.still) { wake(); return; } var dt = Math.min(.07, (n - prev) / 1000 || .02); if (n - prev > 60 && n - prev < 600) slow++; if (++frames === 50) { if (slow > 22 && scale > .7) { scale = Math.max(.7, scale * .75); lay(); } slow = frames = 0; } prev = n; T += dt;
    if (lari) { lari.t = Math.min(1, lari.t + (P.still ? 1 : dt / lari.s)); var u = lari.t, e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; DAY = lari.a + (lari.b - lari.a) * e; JAM = lari.j + (lari.k - lari.j) * e; if (lari.lap) lari.lap(); if (u === 1) { var f = lari.f; lari = null; DAY = Math.round(DAY - .5) + .5; if (f) f(); } }
    sky(); var s = P.still ? 1 : Math.min(1, dt * 2.6), da = ((zaz - az + 540) % 360) - 180; az = (az + da * s + 360) % 360; el += (zel - el) * s; cy += (tcy - cy) * s; aim();
    if (auto && page === 1 && !lari) { auto -= dt; if (auto <= 0) { sambung(); auto = giliran() < 0 ? 0 : P.still ? .01 : .42; } }
    paint(); if (!P.still || lari || Math.abs(da) > .1 || auto) wake();
  }
  function wake() { if (!raf && !d.hidden) raf = requestAnimationFrame(frame); }
  d.addEventListener('visibilitychange', function () { prev = performance.now(); if (ac) d.hidden ? ac.suspend() : ac.resume(); wake(); });

  /* ---------- hands ---------- */
  var pt = {}, last = null;
  function dekat(e, p, r) { return p && Math.hypot(e.clientX - p[0], e.clientY - p[1]) < r; }
  ov.addEventListener('pointerdown', function (e) { ov.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; hand = null; var h = HURUF[giliran()]; if (page === 1 && !lari && h && dekat(e, gpos(h.jalan[h.sampai]), 34)) { hand = last; auto = 0; note(h.sampai); } wake(); });
  ov.addEventListener('pointermove', function (e) {
    if (!last) return; var x = e.clientX, y = e.clientY;
    if (hand) { hand = [x, y]; var h = HURUF[giliran()]; if (h && dekat(e, gpos(h.jalan[h.sampai + 1]), 27)) { sambung(); if (h.sampai === h.jalan.length - 1) hand = null; } }
    else { zaz = az = (az - (x - last[0]) / k / R / Math.max(.45, Math.cos(el * R)) + 360) % 360; zel = el = Math.max(-6, Math.min(82, el + (y - last[1]) / k / R)); } last = [x, y]; wake();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { ov.addEventListener(n, function () { last = hand = null; wake(); }); });
  function sambung() { var h = HURUF[giliran()]; if (!h) return; h.sampai++; note(h.sampai + (h === HURUF[1] ? 3 : 0)); seru.push({ i: h.jalan[h.sampai], t: 0 }); if (giliran() < 0) setTimeout(function () { if (page === 1) go(2); }, P.still ? 0 : 900); wake(); }
  addEventListener('resize', lay);

  /* ---------- sound: night insects, a low chord, a bell for every star joined ---------- */
  var ac = null, out;
  function sound(v) {
    if (!v) { if (ac) { ac.close(); ac = null; } } else if (!ac) {
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = 0; out.gain.linearRampToValueAtTime(.8, ac.currentTime + 2.5); out.connect(ac.destination); var n = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), b = n.getChannelData(0), i, s, q = ac.sampleRate; for (i = 0; i < b.length; i++) { s = i / q; b[i] = Math.sin(6.2832 * 4150 * s) * Math.pow(Math.max(0, Math.sin(6.2832 * 15 * s)), 3) * (s % 2 < .9 ? 1 : 0) * .3 + Math.sin(6.2832 * 3120 * s) * Math.pow(Math.max(0, Math.sin(6.2832 * 7 * s)), 6) * .22 + (Math.random() - .5) * .10; }
      s = ac.createBufferSource(); s.buffer = n; s.loop = true; var a = ac.createGain(); a.gain.value = .035; s.connect(a); a.connect(out); s.start(); [73.42, 110, 146.83, 220].forEach(function (f, i) { var o = ac.createOscillator(), h = ac.createGain(), l = ac.createOscillator(), m = ac.createGain(); o.type = 'sine'; o.frequency.value = f; h.gain.value = .05 / (1 + i * .5); l.frequency.value = .05 + i * .023; m.gain.value = .02 / (1 + i); l.connect(m); m.connect(h.gain); o.connect(h); h.connect(out); o.start(); l.start(); });
    } $('#bunyi').setAttribute('aria-pressed', !!ac);
  }
  function note(n) { if (!ac) return; var f = [293.66, 329.63, 440, 493.88, 587.33, 659.26, 880, 987.77, 1174.7, 1318.5, 1760][n % 11], x = ac.currentTime; [1, 2.76, 5.4].forEach(function (m, i) { var o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * m; a.gain.setValueAtTime(0, x); a.gain.linearRampToValueAtTime([.16, .05, .02][i], x + .006); a.gain.exponentialRampToValueAtTime(.0001, x + [2.6, 1.2, .5][i]); o.connect(a); a.connect(out); o.start(x); o.stop(x + 2.7); }); }

  /* ---------- the words ---------- */
  function jam(h) { h = (h + 24) % 24; var m = Math.round(h * 60) % 1440; return ('0' + Math.floor(m / 60)).slice(-2) + '.' + ('0' + m % 60).slice(-2) + ' ' + TEMPAT.zona; }
  function tgl(j, y) { return new Date((j - 2440587.5) * 864e5).toLocaleDateString(root.lang === 'en' ? 'en-GB' : 'id-ID', y ? { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' } : { timeZone: 'UTC', day: 'numeric', month: 'long' }); }
  function arah(a) { return t(['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut'], ['the north', 'the north-east', 'the east', 'the south-east', 'the south', 'the south-west', 'the west', 'the north-west'])[Math.round(a / 45) % 8]; }
  function laporan() {
    var a = H.altaz(moonV), pc = Math.round(lit() * 100), s = a[0] < 2 ? t('Bulan belum tampak', 'the Moon is not up') : t('Bulan terang ' + pc + ' persen ' + (a[0] > 65 ? 'hampir tepat di atas kepala' : 'di ' + arah(a[1])), 'the Moon is ' + pc + ' percent lit' + (a[0] > 65 ? ', almost overhead' : ' in ' + arah(a[1]))), p = PL.map(function (n, i) { var z = H.altaz(plV[i]); return z[0] > 7 ? [P.two(PN[n]), arah(z[1])] : 0; }).filter(Boolean), by = {}; p.forEach(function (x) { (by[x[1]] = by[x[1]] || []).push(x[0]); });
    return s + Object.keys(by).map(function (q) { return ', ' + by[q].join(t(' dan ', ' and ')) + t(' di ', ' in ') + q; }).join('') + '.';
  }
  function slider() { return '<label class="lt__jam"><input type="range" id="geser" min="18" max="29" step="0.05" value="' + JAM + '" aria-label="' + t('Jam', 'Hour') + '"><span id="pukul">' + jam(JAM) + '</span></label>'; }
  function isi(n) {
    var h = '', w = P.day(), nm = '<b>' + esc(P.guest || t('Anda', 'you')) + '</b>';
    if (n === 0) return '<h1>' + esc(B) + ' &amp; ' + esc(G) + '</h1><p>' + t('Untuk ', 'For ') + nm + t(': ini langit sungguhan di atas ', ': this is the real sky over ') + TEMPAT.nama + t(' malam ini, ', ' tonight, ') + tgl(HARI[0]) + t('. Geser untuk melihat sekeliling, atau putar jamnya.', '. Drag to look around, or turn the hours.') + '</p>' + slider() + '<div class="lt__tombol"><button type="button" class="utama" data-putar>' + t('Putar ke malam pernikahan', 'Turn to the wedding night') + '</button></div>';
    if (n === 1) return '<h2>' + esc(w) + '</h2><p>' + t('Pukul ' + jam(TEMPAT.jam) + ', ', 'At ' + jam(TEMPAT.jam) + ', ') + laporan() + ' ' + (HURUF.length ? t('Di antara bintangnya ada dua huruf. Tarik garis dari yang berkedip.', 'Two letters stand among the stars. Draw from the blinking one.') : '') + '</p>' + (HURUF.length && giliran() >= 0 ? '<div class="lt__tombol"><button type="button" data-auto>' + t('Sambungkan sendiri', 'Join them for me') + '</button></div>' : '');
    if (n === 2) return '<h2>' + t('Bintang aslinya memang di sana', 'Those stars are really there') + '</h2><p><b>' + esc(D.bride.full) + '</b><br>' + esc(P.two(D.bride.parents)) + '</p><p><b>' + esc(D.groom.full) + '</b><br>' + esc(P.two(D.groom.parents)) + '</p>';
    if (n === 3) {
      if (!SURAT) return '<h2>' + t('Cahaya yang berangkat lebih dulu', 'Light that set out early') + '</h2><p>' + t('Setiap bintang yang terlihat malam itu mengirim cahayanya bertahun-tahun sebelumnya, supaya tiba tepat saat kami menikah.', 'Every star seen that night sent its light years before, to arrive just as we marry.') + '</p>';
      var ly = String(SURAT.ly.toFixed(1)), y = Math.floor(SURAT.y), nx = (D.story || []).map(function (s) { var m = /\b(19|20)\d\d\b/.exec(P.two(s.when)); return m && +m[0] + .5 > SURAT.y + 1 ? [P.two(s.title), +m[0]] : 0; }).filter(Boolean).pop();
      h = '<h2>' + t('Cahaya yang berangkat tahun ', 'Light that set out in ') + y + '</h2><p>' + t(namaBintang(SURAT.i) + ' berjarak ' + ly.replace('.', ',') + ' tahun cahaya. Yang kita lihat malam itu berangkat tahun ' + y + ', tahun yang kami beri nama "' + P.two(SURAT.s.title) + '".', namaBintang(SURAT.i) + ' is ' + ly + ' light years away. What we see that night set out in ' + y + ', the year we call "' + P.two(SURAT.s.title) + '".') + '</p>';
      if (nx) h += '<p>' + t('Cahaya dari "' + nx[0] + '" (' + nx[1] + ') masih di jalan. Ia baru sampai di sana sekitar ' + Math.round(nx[1] + .5 + SURAT.ly) + '.', 'The light of "' + nx[0] + '" (' + nx[1] + ') is still on its way. It gets there around ' + Math.round(nx[1] + .5 + SURAT.ly) + '.') + '</p>'; return h;
    }
    if (n === 4) { h = '<h2>' + t('Sebelum malam itu, siangnya', 'Before that night, the day') + '</h2><p>' + esc(w) + '</p>'; EV.forEach(function (e) { h += '<p><b>' + esc(e.title) + '</b>, ' + esc(e.time) + '<br>' + esc(e.place) + (e.address ? ', ' + esc(e.address) : '') + '</p>'; }); return h + '<div class="lt__tombol">' + (EV[0] && EV[0].map ? '<a class="utama" href="' + esc(EV[0].map) + '" target="_blank" rel="noopener">' + t('Buka peta', 'Open the map') + '</a>' : '') + '<a href="' + esc(P.calendar()) + '" target="_blank" rel="noopener">' + t('Simpan tanggal', 'Save the date') + '</a></div>'; }
    var yr = TAMU != null ? Math.round(TAHUN - LY[TAMU]) : 0;
    return '<h2>' + t('Yang ini untuk Anda', 'This one is for you') + '</h2><p>' + (TAMU != null ? t('Sebuah bintang di rasi ' + con(TAMU) + '. Cahayanya berangkat sekitar tahun ' + yr + ' dan tiba tepat malam itu. Kami harap Anda juga.', 'A star in ' + con(TAMU) + '. Its light set out around ' + yr + ' and arrives that very night. We hope you do too.') : '') + '</p><div class="lt__tombol"><button type="button" class="utama" data-buka="jawab">' + t('Jawab undangan', 'Answer') + '</button><button type="button" data-buka="ucapan">' + t('Ucapan', 'Wishes') + '</button><button type="button" data-buka="kado">' + t('Tanda kasih', 'A gift') + '</button>' + (P.sample ? '<a href="' + esc(P.order('Langit Kalian')) + '" target="_blank" rel="noopener">' + t('Pesan langit kami', 'Order our own sky') + '</a>' : '') + '</div><p class="kecil">' + t('Data bintang: ', 'Star data: ') + '<a href="https://github.com/astronexus/HYG-Database" target="_blank" rel="noopener">HYG Database</a>, CC BY-SA 4.0.</p>';
  }
  function lihat(i) { var a = H.altaz(H.mul(MJ, star(i))); zaz = a[1]; zel = Math.max(8, Math.min(74, a[0] - (wide ? 0 : 4))); }
  function kamera(n) { if (n === 0) { zaz = 180; zel = wide ? -2 : -4; } else if (n === 4) { zaz = 180; zel = wide ? 10 : 6; } else if (n === 3 && SURAT) lihat(SURAT.i); else if (n === 5 && TAMU != null) lihat(TAMU); else { zaz = 180; zel = 47; } }
  function say() { var e = $('#kata'); e.innerHTML = isi(page); e.scrollTop = 0; e.classList.remove('is-ganti'); $('#nav').hidden = page === 0; $('#hal').textContent = page + ' / 5'; $('#mundur').textContent = t('Kembali', 'Back'); $('#maju').textContent = page === 5 ? t('Ulangi', 'Again') : t('Lanjut', 'Next'); lay(); }
  function go(n) {
    n = Math.max(0, Math.min(5, n)); var dr = page; auto = 0; page = n; if (n === 2) HURUF.forEach(function (h) { h.sampai = h.jalan.length - 1; }); if (n === 1 && dr !== 1 && giliran() < 0) HURUF.forEach(function (h) { h.sampai = 0; });
    var tj = n ? HARI[1] : HARI[0], jm = n ? TEMPAT.jam : 20; if (Math.abs(DAY - tj) > .5) { $('#kata').classList.add('is-ganti'); page = n; var q = n; page = -1; zaz = 180; zel = wide ? 26 : 24; $('#nav').hidden = true; var dl = Math.abs(tj - DAY); setTimeout(function () { var e = $('#kata'); e.innerHTML = '<h2 id="tgl"></h2>'; e.classList.remove('is-ganti'); }, P.still ? 0 : 280);
      lari = { a: DAY, b: tj, j: JAM, k: jm, t: 0, s: Math.min(9, 3 + dl / 28), lap: function () { var e = $('#tgl'), s = tgl(Math.round(DAY - .5) + .5, true); if (e && e.textContent !== s) e.textContent = s; }, f: function () { page = q; sky(); kamera(q); say(); } }; wake(); return; }
    if (JAM !== jm) lari = { a: DAY, b: DAY, j: JAM, k: jm, t: 0, s: 1.2, f: null }; sky(); kamera(n); $('#kata').classList.add('is-ganti'); setTimeout(say, P.still ? 0 : 260); wake();
  }
  $('#kartu').addEventListener('click', function (e) { if (e.target.closest('[data-putar]')) { if (!ac && !sound.off) sound(true); go(1); } if (e.target.closest('[data-auto]')) { auto = .01; wake(); } });
  $('#kartu').addEventListener('input', function (e) { if (e.target.id === 'geser') { JAM = +e.target.value; $('#pukul').textContent = jam(JAM); wake(); } });
  $('#maju').onclick = function () { if (page >= 0) go(page === 5 ? 0 : page + 1); }; $('#mundur').onclick = function () { if (page >= 0) go(page - 1); };
  $('#bunyi').onclick = function () { sound.off = !!ac; sound(!ac); }; $('#rasi').onclick = function () { rasi = !rasi; this.setAttribute('aria-pressed', rasi); wake(); };
  $('#bahasa').onclick = function () { P.setLang(root.lang === 'en' ? 'id' : 'en'); };
  d.addEventListener('keydown', function (e) { if (d.querySelector('dialog[open]') || page < 0 || e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight') go(Math.min(5, page + 1)); if (e.key === 'ArrowLeft') go(page - 1); });
  function tools() { $('#bunyi').textContent = t('Bunyi', 'Sound'); $('#rasi').textContent = t('Rasi', 'Names'); $('#bahasa').textContent = root.lang === 'en' ? 'ID' : 'EN'; $('#bahasa').setAttribute('aria-label', t('Switch to English', 'Ganti ke bahasa Indonesia')); ov.setAttribute('aria-label', t('Langit di atas ' + TEMPAT.nama, 'The sky over ' + TEMPAT.nama)); }
  P.onLang(function () { EV = P.events(); tools(); if (page >= 0) say(); });

  sky(); aim(); huruf(); pilih(); if (gl) try { init(); } catch (e) { console.error(e); gl = null; } if (!gl) root.classList.add('tanpa-gl'), cv.hidden = true;
  P.build(); tools(); kamera(0); az = zaz; el = zel; say(); cy = tcy; if (d.fonts && d.fonts.load) d.fonts.load('italic 600 26px Cormorant').then(wake, function () {});
  window.LANGIT = { at: function (n) { lari = null; DAY = HARI[n ? 1 : 0]; JAM = n ? TEMPAT.jam : 20; page = n; if (n > 1) HURUF.forEach(function (h) { h.sampai = h.jalan.length - 1; }); sky(); kamera(n); say(); az = zaz; el = zel; cy = tcy; wake(); }, go: go, rasi: function (v) { rasi = v; wake(); }, look: function (a, e) { az = zaz = a; el = zel = e; wake(); }, jam: function (h) { JAM = h; wake(); }, state: function () { var h = HURUF[giliran()]; return { page: page, biaya: HURUF.biaya, n: HURUF.map(function (h) { return h.sampai + '/' + (h.jalan.length - 1); }), dari: h && gpos(h.jalan[h.sampai]), ke: h && gpos(h.jalan[h.sampai + 1]), surat: SURAT && [namaBintang(SURAT.i), SURAT.ly, SURAT.y], tamu: TAMU != null && [con(TAMU), LY[TAMU], MAG[TAMU]], day: DAY, scale: scale }; } };
})();
