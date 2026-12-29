/* Pasar Malam (28 Dec 2026): a night fair to walk through. The guest turns the ferris wheel, tosses rings to win the date, the
   place and the time, and lights fireworks that write the names in the sky. Everything stands on a wet square: the whole fair is
   drawn twice, once upside down, and the ground lies over it like a dark puddle.
   Every picture faces the viewer, so the camera only walks (STOP), it never turns. For a new couple: g/kabin4 is their own cabin;
   the sign, the wheel's cabins, the three prizes and the fireworks take their words from the couple file. */
import * as T from '../../../assets/jalan/three.module.min.js';
const P = window.PAMERAN, D = P.D, $ = P.$, t = P.t, esc = P.esc, S = window.SUARA, d = document, root = d.documentElement;
const B = D.bride.short, G = D.groom.short, TAU = Math.PI * 2;
const RASIO = { gapura: .9711, kabin1: 1.3232, kabin2: 1.3232, kabin3: 1.324, kabin4: 1.3232, sate: .8875, gulali: .9208, mainan: 1.048, gelang: .694, komidi: .9189, orang: .6489, botol1: 3.5220, botol2: 3.3214, botol3: 3.2941, surat: 0.5054 };
const SRC = { gapura: 'g/gapura.webp', kabin1: 'g/kabin1.webp', kabin2: 'g/kabin2.webp', kabin3: 'g/kabin3.webp', kabin4: 'g/kabin4.webp', sate: 'g/sate.webp', gulali: 'g/gulali.webp', mainan: 'g/mainan.webp', gelang: 'g/gelang.webp', komidi: 'g/komidi.webp', orang: 'g/orang.webp', botol1: 'g/botol1.webp', botol2: 'g/botol2.webp', botol3: 'g/botol3.webp', surat: 'g/surat.webp', langit: 'g/langit.webp' };
/* what each stop looks at: middle, distance, and how much of the fair must fit */
const STOP = [{ x: 0, y: 2.15, z: 0, w: 4.9, h: 4.7 }, { x: 0, y: 3.95, z: -26, w: 7.7, h: 8 }, { x: 15, y: 1.78, z: -14, w: 5.2, h: 3.9 }, { x: 10.4, y: 5.9, z: -34, w: 10.4, h: 11.4 }];
const WX = 0, WY = 4.35, WZ = -26, WR = 2.75, BX = 15, BZ = -14, SHELF = .97;
const mix = (a, b, x) => a + (b - a) * x, soft = x => x * x * (3 - 2 * x), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ---------- the fair ---------- */
const cv = $('#pasar'); let R, SC, C, world, ground, wheel, led, lamps, cabins = [], bottles = [], prize, sky, rings = [], fw, glow, sign;
const cache = {};
function pic(n) { if (!cache[n]) { cache[n] = new T.TextureLoader().load(SRC[n], wake); cache[n].colorSpace = T.SRGBColorSpace; cache[n].anisotropy = 4; } return cache[n]; }
function board(n, w, x, y, z, top) { const h = w * RASIO[n], g = new T.PlaneGeometry(w, h); g.translate(0, top ? -h / 2 : h / 2, 0); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: pic(n), alphaTest: .4, side: T.DoubleSide })); m.position.set(x, y, z); m.userData = { n, w, h }; return m; }
function drawn(w, h, f) { const c = d.createElement('canvas'); c.width = w; c.height = h; const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.redo = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); f(g, w, h); x.needsUpdate = true; }; x.redo(); return x; }
function points(n, size) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3)); const p = new T.Points(g, new T.PointsMaterial({ size, map: glow, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); p.frustumCulled = false; return p; }
function signTex(g, w, h) {                                      /* the names follow the curve of the painted sign */
  const s = (B + ' & ' + G).toUpperCase(); let z = 88; do { g.font = z + 'px "DM Serif"'; z -= 2; } while (g.measureText(s).width > w * .9 && z > 18);
  g.textAlign = 'center'; g.textBaseline = 'middle'; const tot = g.measureText(s).width; let x = w / 2 - tot / 2; [...s].forEach(c => { const q = g.measureText(c).width, u = (x + q / 2 - w / 2) / (w / 2); g.save(); g.translate(x + q / 2, h * .36 + u * u * h * .2); g.rotate(u * .2); g.shadowColor = '#FF9A2E'; g.shadowBlur = 20; g.fillStyle = '#FFF1C9'; g.fillText(c, 0, 0); g.shadowBlur = 0; g.fillText(c, 0, 0); g.restore(); x += q; });
}
function init() {
  R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.autoClear = false; SC = new T.Scene(); SC.background = null; R.setClearColor('#0C0F24', 1); C = new T.PerspectiveCamera(45, 1, .3, 160);
  glow = drawn(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,255,255,.75)'); r.addColorStop(.5, 'rgba(255,255,255,.17)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  world = new T.Group(); SC.add(world);
  sky = new T.Mesh(new T.PlaneGeometry(150, 64.3), new T.MeshBasicMaterial({ map: pic('langit'), side: T.DoubleSide })); sky.geometry.attributes.uv.setY(2, .1); sky.geometry.attributes.uv.setY(3, .1); sky.scale.y = .9; sky.position.set(8, 64.3 * .45, -80); world.add(sky);
  const spots = [['gapura', 4.6, 0, 0, 0], ['sate', 2.7, -4.9, 0, -24.6], ['gulali', 2.5, 4.6, 0, -23.8], ['mainan', 2.9, 7.4, 0, -25], ['komidi', 4.6, -8.6, 0, -29], ['orang', 2.4, 1.5, 0, -22], ['gelang', 5, BX, 0, BZ], ['orang', 3, 9.4, 0, -25], ['orang', 2.7, 12.4, 0, -26.5], ['sate', 2.7, 20.4, 0, -16], ['gulali', 2.5, 14.6, 0, -28]], L = [];
  spots.forEach(s => { const m = board(...s); world.add(m); (window.LAMPU[s[0]] || []).forEach(q => L.push([s[2] + q[0] * s[1], q[1] * m.userData.h, s[4] + .06, 0])); });
  for (let k = 0; k < 3; k++) for (let i = 0; i <= 20; i++) { const u = i / 10 - 1; L.push([u * 5.5, 3.35 + u * u * 1.1, -2.2 - k * 2, 1 + i % 4]); }
  lamps = points(L.length, .3); lamps.userData.L = L; L.forEach((q, i) => lamps.geometry.attributes.position.setXYZ(i, q[0], q[1], q[2])); world.add(lamps);
  sign = new T.Mesh(new T.PlaneGeometry(2.62, .65), new T.MeshBasicMaterial({ map: drawn(1000, 248, signTex), transparent: true, side: T.DoubleSide })); sign.position.set(0, 3.26, .05); world.add(sign);
  /* the wheel */
  const steel = new T.MeshBasicMaterial({ color: '#C9B6A0' }), dark = new T.MeshBasicMaterial({ color: '#7A4B4E' }); wheel = new T.Group(); wheel.position.set(WX, WY, WZ); world.add(wheel);
  const rot = wheel.rot = new T.Group(); wheel.add(rot); [-.28, .28].forEach(z => { [WR, WR * .72].forEach((r, j) => { const o = new T.Mesh(new T.TorusGeometry(r, j ? .022 : .04, 6, 72), z < 0 ? dark : steel); o.position.z = z; rot.add(o); }); for (let i = 0; i < 8; i++) { const s = new T.Mesh(new T.CylinderGeometry(.026, .026, WR, 6), z < 0 ? dark : steel), a = i * TAU / 8; s.position.set(Math.cos(a) * WR / 2, Math.sin(a) * WR / 2, z); s.rotation.z = a - Math.PI / 2; rot.add(s); } });
  const hub = new T.Mesh(new T.CylinderGeometry(.24, .24, .8, 24), new T.MeshBasicMaterial({ color: '#B4243A' })); hub.rotation.x = Math.PI / 2; wheel.add(hub);
  [-1, 1].forEach(q => [-.5, .5].forEach(z => { const l = new T.Mesh(new T.CylinderGeometry(.07, .09, 4.75, 8), z < 0 ? dark : new T.MeshBasicMaterial({ color: '#A8323F' })); l.position.set(q * .95, -2.18, z); l.rotation.z = q * .41; wheel.add(l); }));
  led = points(64 + 8 * 8, .24); for (let i = 0; i < 64; i++) led.geometry.attributes.position.setXYZ(i, Math.cos(i / 64 * TAU) * WR, Math.sin(i / 64 * TAU) * WR, .34); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const r = .45 + j * .28; led.geometry.attributes.position.setXYZ(64 + i * 8 + j, Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r, .34); } rot.add(led);
  for (let i = 0; i < 8; i++) { const m = board(i ? 'kabin' + ((i - 1) % 3 + 1) : 'kabin4', 1.08, 0, 0, 0, 1); wheel.add(m); cabins.push(m); }
  /* the ring toss */
  ['botol1', 'botol2', 'botol3'].forEach((n, i) => { const h = 1.02, m = board(n, h / RASIO[n], BX + (i - 1) * 1.2, SHELF, BZ + .5); world.add(m); bottles.push(m); });
  prize = board('surat', 1.5, BX, 1.55, BZ + .3); prize.visible = false; world.add(prize);
  /* the sky show */
  fw = points(FN * FS, .42); world.add(fw);
  const pud = drawn(256, 256, (g, w) => { g.fillStyle = 'rgb(205,205,205)'; g.fillRect(0, 0, w, w); for (let i = 0; i < 46; i++) { const x = Math.random() * w, y = Math.random() * w, r = 12 + Math.random() * 40, v = Math.random() < .55 ? 120 : 238; for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); q.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',.55)'); q.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)'); g.fillStyle = q; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); } } }); pud.wrapS = pud.wrapT = T.RepeatWrapping; pud.repeat.set(24, 26); pud.colorSpace = T.NoColorSpace;
  ground = new T.Mesh(new T.PlaneGeometry(90, 100), new T.MeshBasicMaterial({ color: '#0D0F20', transparent: true, alphaMap: pud })); ground.rotation.x = -Math.PI / 2; ground.position.set(8, 0, -36); ground.renderOrder = -1; SC.add(ground);
  (d.fonts && d.fonts.load ? Promise.all([d.fonts.load('60px "DM Serif"'), d.fonts.load('800 60px Jakarta')]) : Promise.resolve()).then(() => { sign.material.map.redo(); wake(); }, () => {}); size();
}
function size() { if (!R) return; R.setSize(innerWidth, innerHeight, false); wake(); }

/* ---------- walking ---------- */
let at = 0, from = 0, walk = 1, T0 = 0, W = -Math.PI / 2, Wv = 0, Wgoal = null, seat = 0, prev = 0, raf = 0, drag = null, won = [0, 0, 0], shot = 0, auto = 0, unit = 1;
const SPEC = [];
function spec(i) {                                               /* where the camera must stand for stop i on this screen */
  const s = STOP[i], w = innerWidth, h = innerHeight, l = w >= 900, box = $('#kartu').getBoundingClientRect(), L = l ? box.right + 6 : 0, top = l ? 16 : 58, bot = l ? h - 12 : Math.max(h * .5, Math.min(h * .64, box.top - 4)), uw = w - L, uh = bot - top, u = Math.min(uw / s.w, uh / s.h), dist = h / u / 2 / Math.tan(Math.PI / 8);
  return { x: s.x - (L + uw / 2 - w / 2) / u, y: s.y + (top + uh / 2 - h / 2) / u, z: s.z + dist, u };
}
function aim() {
  const w = innerWidth, h = innerHeight, b = spec(at); let p = b; SPEC[at] = b;
  if (walk < 1) { const a = SPEC[from] || spec(from), k = soft(walk), gate = Math.min(from, at) === 0 && Math.max(from, at) === 1, ky = gate ? (at === 1 ? k * k * k : 1 - Math.pow(1 - k, 3)) : k; p = { x: mix(a.x, b.x, k), y: mix(a.y, b.y, ky), z: mix(a.z, b.z, k), u: b.u }; if (gate && p.z > -1) p.y = Math.min(p.y, Math.max(a.y > b.y ? b.y : a.y, 1.9)); }
  /* the picture is shifted, not the camera: the ground must stay under the feet */
  const y = Math.max(.9, p.y), sh = (p.y - y) * p.u; C.aspect = w / h; C.position.set(p.x, y, p.z); C.rotation.set(0, 0, 0); C.setViewOffset(w, h, 0, -sh, w, h); C.updateProjectionMatrix(); unit = p.u;
}
function go(n) {
  if (n < 0 || n > 3 || n === at || walk < 1) return; from = at; at = n; walk = P.still ? 1 : 0; drag = null; $('#kata').classList.add('is-ganti'); setTimeout(() => tell(), P.still ? 0 : 900);
  if (n === 3) { shot = 0; auto = T0 + (P.still ? 0 : 2.6); if (P.still) frozen(); } if (!R) { tell(); return; } prev = performance.now(); wake();
}

/* ---------- the wheel ---------- */
const FACT = () => { const L = [{ h: t('Naik bianglala dulu', 'First, a ride'), p: t('Putar rodanya dengan jari. Tiap kabin yang turun membawa satu cerita.', 'Turn the wheel with your finger. Every cabin that comes down brings a story.') }, { h: D.bride.full, p: P.two(D.bride.parents) }, { h: D.groom.full, p: P.two(D.groom.parents) }]; (D.story || []).slice(0, 5).forEach(s => L.push({ h: P.two(s.when) + ', ' + P.two(s.title).toLowerCase(), p: P.two(s.text) })); return L; };
let facts = FACT(), chapter = 0;
function low() { return ((Math.round((-Math.PI / 2 - W) / (TAU / 8)) % 8) + 8) % 8; }
function turned() { const n = low(); if (n === seat) return; const dn = ((n - seat + 12) % 8) - 4; seat = n; chapter = (chapter + dn + facts.length * 8) % facts.length; S.bell(); if (at === 1) tell(); }
function spin(v) { Wgoal = Math.round((W - v * TAU / 8 + Math.PI / 2) / (TAU / 8)) * TAU / 8 - Math.PI / 2; wake(); }

/* ---------- the rings ---------- */
function toss(x, sure) {
  if (rings.some(r => r.t < 1)) return; const to = bottles.reduce((a, b, i) => Math.abs(b.position.x - BX - x) < Math.abs(bottles[a].position.x - BX - x) ? i : a, 0), hit = sure || Math.abs(bottles[to].position.x - BX - x) < .52;
  const m = new T.Mesh(new T.TorusGeometry(.27, .042, 10, 36), new T.MeshBasicMaterial({ color: ['#FF6F61', '#FFC247', '#5FD3C6'][rings.length % 3] })); world.add(m); rings.push({ m, t: 0, hit, to, x: hit ? bottles[to].position.x : BX + clamp(x, -2.3, 2.3), n: rings.filter(r => r.hit && r.to === to).length }); if (rings.length > 14) world.remove(rings.shift().m); if (P.still) rings[rings.length - 1].t = 2; prev = performance.now(); wake();
}
function ringStep(dt) {
  rings.forEach(r => { if (r.done) return; const b = r.t; r.t += dt / .85; const k = Math.min(1, r.t), top = SHELF + 1.06, m = r.m; let y, z = mix(BZ + 3.4, BZ + .5, k), x = mix(BX, r.x, k), tilt = mix(.5, 1.22, k) + Math.sin(k * 9) * .22 * (1 - k);
    y = mix(.55, r.hit ? top : .5, k) + Math.sin(Math.PI * k) * 1.05; if (r.t > 1) { const q = (r.t - 1) / .45; if (b <= 1) { if (r.hit) S.glass(); else S.thud(); } if (r.hit) { y = mix(top, SHELF + .1 + r.n * .1, Math.min(1, q * q)); tilt = 1.22 + Math.exp(-q * 2) * Math.sin(q * 14) * .28; if (q >= 1 && !r.got) { r.got = 1; if (!won[r.to]) { won[r.to] = 1; S.bell(); if (at === 2) tell(); if (won.every(Boolean)) prize.visible = true; } } if (q > 2.4) r.done = 1; } else { y = .5 - q * q * 1.4; z += q * .5; if (y < -.4) { m.visible = false; r.done = 1; } } }
    m.position.set(x, y, z); m.rotation.set(tilt, 0, 0); });
}

/* ---------- the fireworks: FN shells of FS sparks ---------- */
const FN = 7, FS = 620, shells = []; let slot = 0;
const HUE = [['#FFB42E', '#FFE08A'], ['#FF5C93', '#FFB3CF'], ['#3FE0CB', '#A8FFF2'], ['#FF8A5C', '#FFE0C2'], ['#B79BFF', '#EFE8FF']];
function spell(s, w) {                                            /* the sparks of a word: dots taken from its letters */
  const c = d.createElement('canvas'), g = c.getContext('2d'); c.width = 640; c.height = 150; let z = 120; do { g.font = '800 ' + z + 'px Jakarta'; z -= 4; } while (g.measureText(s).width > 620 && z > 26); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 320, 78); w *= 640 / g.measureText(s).width;
  const x = g.getImageData(0, 0, 640, 150).data, all = []; for (let st = 5; st < 14; st++) { all.length = 0; for (let j = 0; j < 150; j += st) for (let i = (j / st % 2) * st / 2 | 0; i < 640; i += st) if (x[(j * 640 + i) * 4 + 3] > 130) all.push([(i - 320) / 640 * w, (75 - j) / 640 * w, 0]); if (all.length <= FS) break; } return all.slice(0, FS);
}
function heart(w) { const a = []; for (let i = 0; i < 260; i++) { const q = i / 260 * TAU, s = i % 3 ? 1 : .82, x = 16 * Math.sin(q) ** 3, y = 13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q); a.push([x / 32 * w * s, y / 32 * w * s, 0]); } return a; }
function ball(r) { const a = [], two = Math.random() < .5; for (let i = 0; i < 420; i++) { const u = Math.random() * 2 - 1, q = Math.random() * TAU, k = Math.sqrt(1 - u * u), s = r * (two && i % 3 === 0 ? .5 : .9 + Math.random() * .12); a.push([Math.cos(q) * k * s, u * s, Math.sin(q) * k * s]); } return a; }
function words() { const g = P.guest.replace(/\b(bapak|ibu|pak|bu|dan|keluarga|mr|mrs|and|family)\b/gi, '').trim().split(/\s+/)[0] || P.guest; return [B, 'heart', G, P.day({ day: 'numeric', month: 'long' }), ''].concat(g ? [g, ''] : []); }
function fire(x, y, what) {
  const L = words(), w = what == null ? L[shot % L.length] : what, h = HUE[shot % HUE.length]; shot++; const wide = innerWidth < 900 ? 7.8 : 8.8;
  shells[slot] = { i: slot, x, y, t: P.still ? 1.4 : -.85, off: w === 'heart' ? heart(3) : w ? spell(w, clamp(w.length * 1.12, 3.4, wide)) : ball(2 + Math.random() * 1.1), word: !!w, a: new T.Color(h[0]), b: new T.Color(h[1]), life: w ? 4 : 2.6 }; slot = (slot + 1) % FN; wake();
}
function frozen() { shells.length = 0; slot = 0; const s = STOP[3]; fire(s.x, 9.4, B); fire(s.x, 7.5, 'heart'); fire(s.x, 5.4, G); }
function sparks(dt) {
  const p = fw.geometry.attributes.position, c = fw.geometry.attributes.color, z = STOP[3].z; let live = false;
  shells.forEach(s => { if (!s || s.dead) return; live = true; if (!P.still) s.t += dt; const o = s.i * FS, n = s.off.length;
    if (s.t < 0) { const k = 1 + s.t / .85, y = mix(.3, s.y, 1 - (1 - k) * (1 - k)); for (let j = 0; j < FS; j++) { const on = j < 22, f = on ? 1 - j / 22 : 0; p.setXYZ(o + j, s.x + Math.sin(j * 5 + T0 * 30) * .02 * j * .3, Math.max(0, y - j * .09 * (1.2 - k)), z); c.setXYZ(o + j, f, f * .75, f * .4); } return; }
    if (!s.said) { s.said = 1; S.boom(); }
    const e = 1 - Math.exp(-s.t * (s.word ? 3.6 : 3)), hold = s.word ? 2.3 : .5, f = Math.max(0, s.t - hold), fade = clamp((s.life - s.t) / (s.life - hold), 0, 1), white = Math.exp(-s.t * 4);
    for (let j = 0; j < FS; j++) { if (j >= n) { c.setXYZ(o + j, 0, 0, 0); continue; } const q = s.off[j], tw = P.still ? 1 : s.word ? .86 + .3 * Math.sin(T0 * 11 + j * 2.7) : .7 + .5 * Math.sin(T0 * 11 + j * 2.7), v = fade * fade * tw; p.setXYZ(o + j, s.x + q[0] * e * (1 + f * .06), s.y + q[1] * e - f * f * (s.word ? .3 + (j % 7) * .12 : .5), z + q[2] * e); const m = j % 4 ? s.a : s.b; c.setXYZ(o + j, v * mix(m.r * 1.1, 1, white), v * mix(m.g * 1.1, 1, white), v * mix(m.b * 1.1, 1, white)); }
    if (s.t > s.life) { s.dead = 1; for (let j = 0; j < FS; j++) c.setXYZ(o + j, 0, 0, 0); } });
  if (live) p.needsUpdate = c.needsUpdate = true;
}

/* ---------- every frame ---------- */
const LC = ['#FFB95E', '#FF7A6B', '#FFD36B', '#67D8C9', '#FF9CC0'].map(x => new T.Color(x)), RC = ['#FFC65E', '#FF6B7D', '#5FD9CB'].map(x => new T.Color(x));
function lights() {
  const c = lamps.geometry.attributes.color, L = lamps.userData.L; for (let i = 0; i < L.length; i++) { const q = LC[L[i][3]], v = P.still ? .55 : .42 + .42 * Math.max(0, Math.sin(T0 * 3.1 + i * 1.9)); c.setXYZ(i, q.r * v, q.g * v, q.b * v); } c.needsUpdate = true;
  const e = led.geometry.attributes.color, m = Math.floor(T0 / 5) % 3; for (let i = 0; i < 128; i++) { let k, v; if (i < 64) { k = m === 1 ? Math.floor(i / 8) % 3 : Math.floor(i / 4 + T0 * 3) % 3; v = m === 2 ? .35 + .65 * (Math.sin(i / 64 * TAU * 4 - T0 * 5) > 0) : .85; } else { const j = (i - 64) % 8; k = (Math.floor(T0 * 4) + 24 - j) % 3; v = m === 1 ? +(Math.floor(T0 * 9) % 8 >= j) * .9 : .75; } if (P.still) v = .8; const q = RC[(k + 3) % 3]; e.setXYZ(i, q.r * v, q.g * v, q.b * v); } e.needsUpdate = true;
}
function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; T0 += dt;
  if (walk < 1) { walk = Math.min(1, walk + dt / (Math.abs(at - from) > 1 ? 3.4 : 2.7)); }
  if (Wgoal !== null) { const k = P.still ? 1 : 1 - Math.exp(-dt * 4.5), v = (Wgoal - W) * k; W += v; Wv = v / dt; if (Math.abs(Wgoal - W) < .002) { W = Wgoal; Wgoal = null; } } else if (!drag && Math.abs(Wv) > .02) Wv *= Math.exp(-dt * 3); turned();
  wheel.rot.rotation.z = W + Math.PI / 2; cabins.forEach((m, i) => { const a = W + i * TAU / 8; m.position.set(Math.cos(a) * WR, Math.sin(a) * WR + .02, .02 + (i === seat ? .02 : 0)); m.rotation.z = P.still ? 0 : clamp(-Wv * .16, -.3, .3) + Math.sin(T0 * 1.4 + i) * .025; });
  ringStep(dt); if (prize.visible) prize.position.y = 2.02 + (P.still ? 0 : Math.sin(T0 * 2) * .06);
  if (at === 3 && walk === 1 && !P.still && T0 > auto) { auto = T0 + (2.5); fire(STOP[3].x + (Math.random() - .5) * .8, [9.6, 7.3, 5][shot % 3]); }
  sparks(dt); lights(); aim();
  R.clear(); ground.visible = false; world.scale.y = -1; R.render(SC, C); R.clearDepth(); world.scale.y = 1; ground.visible = true; R.render(SC, C);
  if (!P.still || walk < 1) wake();
}
function wake() { if (R && ground && !raf && !d.hidden) raf = requestAnimationFrame(frame); }
d.addEventListener('visibilitychange', () => { prev = performance.now(); wake(); });

/* ---------- the hand ---------- */
function onScreen(x, y, z) { const v = new T.Vector3(x, y, z).project(C); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
cv.addEventListener('pointerdown', e => { if (!R || walk < 1) return; const c = onScreen(WX, WY, WZ); drag = { x: e.clientX, y: e.clientY, c, a: Math.atan2(c[1] - e.clientY, e.clientX - c[0]), t: performance.now() }; if (at === 1) Wgoal = null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', e => { if (!drag || at !== 1) return; const a = Math.atan2(drag.c[1] - e.clientY, e.clientX - drag.c[0]); let v = a - drag.a; if (v > Math.PI) v -= TAU; if (v < -Math.PI) v += TAU; const n = performance.now(); W += v; Wv = Wv * .6 + .4 * v / Math.max(.008, (n - drag.t) / 1000); drag.a = a; drag.t = n; drag.moved = 1; wake(); });
['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, e => {
  if (!drag) return; const g = drag, dx = e.clientX - g.x, dy = e.clientY - g.y; drag = null; if (n === 'pointercancel' && at !== 1) return;
  if (at === 0) go(1); else if (at === 1) { if (!g.moved || Math.hypot(dx, dy) < 6) spin(1); else { const q = W + clamp(Wv, -5, 5) * .22; Wgoal = Math.round((q + Math.PI / 2) / (TAU / 8)) * TAU / 8 - Math.PI / 2; } }
  else if (at === 2) { const p = onScreen(BX, SHELF, BZ + .5); if (dy < -24) toss(dx / unit * 1.25 + (g.x - p[0]) / unit * .35); else if (Math.hypot(dx, dy) < 12) toss((e.clientX - p[0]) / unit); }
  else if (at === 3 && !P.still) { const s = STOP[3]; auto = T0 + 3; fire(clamp(C.position.x + (e.clientX - innerWidth / 2) / unit, s.x - 2.4, s.x + 2.4), clamp(s.y + s.h / 2 - (e.clientY - 58) / unit, 4.6, 10.2)); }
  wake();
}));

/* ---------- the words ---------- */
const btn = (l, m) => '<button type="button" ' + m + '>' + esc(l) + '</button>';
function page() {
  const EV = P.events(), e0 = EV[0] || {}, x = '<div class="pm__tombol">';
  if (at === 0) return '<h1>' + esc(B) + ' &amp; ' + esc(G) + '</h1><p>' + (P.guest ? t('Malam ini pasarnya buka untuk ', 'Tonight the fair is open for ') + '<b>' + esc(P.guest) + '</b>.' : t('Malam ini pasarnya buka untuk Anda.', 'Tonight the fair is open for you.')) + '</p>' + x + '<button type="button" class="utama" data-mulai>' + t('Masuk ke pasar malam', 'Enter the fair') + '</button></div>';
  if (at === 1) { const f = facts[chapter]; return '<h2>' + esc(f.h) + '</h2><p>' + esc(f.p) + '</p>' + x + btn(t('Turunkan kabin berikutnya', 'Bring down the next cabin'), 'data-putar') + '</div>'; }
  if (at === 2) { const all = won.every(Boolean), F = [[t('Tanggal', 'The date'), P.day()], [t('Tempat', 'The place'), e0.place + (e0.address ? ', ' + e0.address : '')], [t('Waktu', 'The time'), EV.map(e => e.title + ' ' + e.time).join(', ')]];
    return '<h2>' + (all ? t('Semua hadiah untuk Anda', 'You won them all') : t('Lempar gelang ke botolnya', 'Toss a ring on a bottle')) + '</h2>' + (won.some(Boolean) ? '' : '<p>' + t('Usap ke atas, atau ketuk botolnya. Hadiahnya tanggal, tempat, dan waktu.', 'Swipe up, or tap a bottle. The prizes are the date, the place and the time.') + '</p>') + '<ul class="pm__dapat">' + F.map((f, i) => '<li' + (won[i] ? ' class="ada"' : '') + '><i></i><span>' + (won[i] ? '<b>' + esc(f[1]) + '</b>' : esc(f[0])) + '</span></li>').join('') + '</ul>' + x + (all ? (e0.map ? '<a href="' + esc(e0.map) + '" target="_blank" rel="noopener">' + t('Buka peta', 'Open the map') + '</a>' : '') + '<a href="' + esc(P.calendar()) + '" target="_blank" rel="noopener">' + t('Simpan tanggal', 'Save the date') + '</a>' : btn(t('Beri tahu saja', 'Just tell me'), 'data-semua')) + '</div>'; }
  return '<h2>' + t('Sentuh langitnya', 'Touch the sky') + '</h2><p>' + (P.left().d ? t('Tinggal ' + P.left().d + ' hari. Pasar ini ramai kalau Anda datang.', 'Only ' + P.left().d + ' days left. The fair is only full once you are here.') : t('Hari ini harinya.', 'Today is the day.')) + '</p>' + x + '<button type="button" class="utama" data-buka="jawab">' + t('Jawab undangan', 'Answer') + '</button>' + btn(t('Ucapan', 'Wishes'), 'data-buka="ucapan"') + btn(t('Tanda kasih', 'A gift'), 'data-buka="kado"') + (P.sample ? '<a href="' + esc(P.order('Pasar Malam')) + '" target="_blank" rel="noopener">' + t('Pesan pasar kami', 'Order our own fair') + '</a>' : '') + '</div>';
}
function tell() { const q = $('#kata'), h = q.contains(d.activeElement) && Object.keys(d.activeElement.dataset)[0]; q.innerHTML = page(); q.scrollTop = 0; q.classList.remove('is-ganti'); if (h) { const f = q.querySelector('[data-' + h + ']'); if (f) f.focus({ preventScroll: true }); } $('#nav').hidden = at === 0; $('#hal').textContent = at + ' / 3'; $('#mundur').textContent = t('Kembali', 'Back'); $('#maju').textContent = t('Jalan lagi', 'Walk on'); $('#maju').hidden = at === 3; wake(); }
function sound(v) { const ok = v ? S.start() : (S.stop(), false); $('#bunyi').setAttribute('aria-pressed', !!ok); }
$('#kartu').addEventListener('click', e => { const q = s => e.target.closest('[data-' + s + ']'); if (q('mulai')) { if (!S.on()) sound(true); go(1); } if (q('putar')) spin(1); if (q('semua')) { won = [1, 1, 1]; if (R) prize.visible = true; tell(); } });
$('#maju').onclick = () => go(at + 1); $('#mundur').onclick = () => go(at - 1); $('#bunyi').onclick = () => sound(!S.on()); $('#bahasa').onclick = () => P.setLang(P.lang() === 'en' ? 'id' : 'en');
d.addEventListener('keydown', e => { if (d.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowUp' || e.key === 'PageDown') go(at + 1); else if (e.key === 'ArrowDown' || e.key === 'PageUp') go(at - 1); else if (at === 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) spin(e.key === 'ArrowRight' ? 1 : -1); else if (at === 2 && '123'.includes(e.key)) toss((+e.key - 2) * 1.2, 1); else return; e.preventDefault(); });
function tools() { $('#bunyi').textContent = t('Bunyi', 'Sound'); $('#bahasa').textContent = P.lang() === 'en' ? 'ID' : 'EN'; $('#bahasa').setAttribute('aria-label', t('Switch to English', 'Ganti ke bahasa Indonesia')); }
P.onLang(() => { facts = FACT(); tools(); tell(); });

P.build(); tools(); tell();
try { init(); } catch (e) { console.error(e); R = null; root.classList.add('tanpa-gl'); }
addEventListener('resize', size);
window.PASAR = { go(n) { from = at; at = n; walk = 1; if (n === 3) { auto = T0 + .1; if (P.still) frozen(); } tell(); }, walk(n, k) { from = at; at = n; walk = k; }, toss, fire, spin, state: () => ({ at, walk, seat, chapter, won: won.join(''), shot, calls: R && R.info.render.calls }) };
