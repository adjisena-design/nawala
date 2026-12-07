/**
 * The guest's journey in real 3D (three.js): the kit every scene is built from, and the engine that plays them.
 * A wedding venue that runs past the stage and fades to white, blocky figures of Nawala's own design with simple
 * faces, a dark hairline on every hard edge, and a camera that zooms, slides and swings to a new side at each step
 * on its own clock. One number plays everything: g, 0 to 7, read from the scroll; its whole part is the scene, its
 * fraction p plays that scene. Labels are HTML over the canvas. Scenes are in adegan.js.
 * World: y is up, the viewer's side is +z, units are metres. A figure faces +x until it is turned.
 */
import * as THREE from "./three.module.min.js";
export { THREE };

const $ = (id) => document.getElementById("jl-" + id);
const U = (p) => new URL(p, import.meta.url).href;
const stage = $("panggung"), labs = $("label"), hair = $("garis"), cap = $("keterangan"), sec = $("adegan");
export const C = { white: 0xffffff, paper: 0xfffdfb, cream: 0xf8f0e8, blush: 0xfbe3ea, rose: 0xf2b3c8, pink: 0xd8436b, deep: 0xb8325a, gold: 0xdda92f, pale: 0xf3dfa6,
  ink: 0x3a3035, sage: 0xa9c9a2, leaf: 0x86b085, wood: 0xcfa983, skinA: 0xf3c9a8, skinB: 0xddaa84, skinC: 0xbd865f, brown: 0x6f4a3a, slate: 0x66708c, lilac: 0xcdbbe8, sky: 0xbfdcf0, hall: 0xfdf4f1 };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (f) => { f = clamp(f, 0, 1); return f * f * (3 - 2 * f); };
export const key = (p, ks) => { if (p <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (p <= ks[i][0]) { const a = ks[i - 1], b = ks[i]; return a[1] + (b[1] - a[1]) * sm((p - a[0]) / (b[0] - a[0])); } return ks[ks.length - 1][1]; };
export const within = (p, a, b) => p > a && p < b;
let seed = 7; export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const en = () => document.documentElement.lang === "en";
export const tr = (a, b) => (en() ? b : a);
/* a flight keyed over p: [[p, [x, y, z] or (p) => [x, y, z]], ...]; it arcs between two different stops */
export const fly = (W) => (p) => { const pt = (k) => (typeof k[1] === "function" ? k[1](p) : k[1]); if (p <= W[0][0]) return pt(W[0]).slice();
  for (let i = 1; i < W.length; i++) if (p <= W[i][0]) { const a = pt(W[i - 1]), b = pt(W[i]), f = sm((p - W[i - 1][0]) / (W[i][0] - W[i - 1][0])), d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + Math.sin(Math.PI * f) * Math.min(2.4, d * 0.2), a[2] + (b[2] - a[2]) * f]; }
  return pt(W[W.length - 1]).slice(); };

/* ---------- renderer, light, the fade to white ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.insertBefore(renderer.domElement, stage.firstChild);
const world = new THREE.Scene(); world.fog = new THREE.Fog(C.paper, 30, 60);
const cam = new THREE.PerspectiveCamera(24, 880 / 600, 1, 400);
world.add(new THREE.HemisphereLight(0xffffff, 0xf3d9e2, 2.1));
const sun = new THREE.DirectionalLight(0xfff1e0, 2.3); sun.position.set(-10, 20, 14); sun.target.position.set(4, 0, 0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -32, right: 36, top: 26, bottom: -26, near: 1, far: 70 });
world.add(sun, sun.target);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.13; ground.receiveShadow = true; world.add(ground);

/* ---------- parts ---------- */
const mats = new Map();
export const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, metalness: 0, flatShading: true, ...o })); return mats.get(k); };
export const goldM = mat(C.gold, { roughness: 0.5, metalness: 0.25 });
const line = new THREE.LineBasicMaterial({ color: C.ink, transparent: true, opacity: 0.55 });
export const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const Cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
/* a solid with its hairline: every hard edge gets the dark line, as in the drawings */
export function part(geo, m, o = {}) {
  const mesh = new THREE.Mesh(geo, typeof m === "number" ? mat(m) : m); mesh.castShadow = o.cast !== false; mesh.receiveShadow = !!o.receive;
  if (o.line !== false) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), line));
  return mesh;
}
export const at = (parent, obj, x, y, z, ry) => { obj.position.set(x, y, z); if (ry != null) obj.rotation.y = ry; parent.add(obj); return obj; };
const texes = [];
export const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.paint = () => { draw(c.getContext("2d"), w, h); t.needsUpdate = true; }; t.paint(); texes.push(t); return t; };
export const flat = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
const loader = new THREE.TextureLoader();
export const photo = (src) => { const t = loader.load(U(src), () => wake()); t.colorSpace = THREE.SRGBColorSpace; return t; };
/* a picture to draw inside a canvas texture; every texture repaints once it has loaded */
export const picture = (src) => { const im = new Image(); im.onload = () => { texes.forEach((t) => t.paint()); wake(); }; im.src = U(src); return im; };
export const cover = (g, im, x, y, w, h) => { if (!im.complete || !im.naturalWidth) { g.fillStyle = "#F4E6E0"; g.fillRect(x, y, w, h); return; } const r = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / r, sh = h / r; g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) * 0.3, sw, sh, x, y, w, h); };
export const INK = "#3A3035", PINK = "#D8436B", SOFT = "rgba(58,48,53,.6)";
export const F = (px, w = 600) => `${w} ${px}px Jakarta, sans-serif`, FD = (px) => `600 ${px}px Fraunces, serif`;
export const tick = (g, x, y, r) => { g.strokeStyle = PINK; g.lineWidth = r * 0.22; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - r * 0.46, y); g.lineTo(x - r * 0.12, y + r * 0.38); g.lineTo(x + r * 0.54, y - r * 0.38); g.stroke(); };
const hex = (n) => "#" + n.toString(16).padStart(6, "0");

/* a face: two dots and a smile */
const faces = new Map();
function face(skin, cheeks) {
  const k = skin + (cheeks ? "c" : ""); if (faces.has(k)) return faces.get(k);
  const t = canvasTex(96, 96, (g, w, h) => { g.fillStyle = hex(skin); g.fillRect(0, 0, w, h); if (cheeks) { g.fillStyle = "rgba(216,67,107,.28)"; [22, 74].forEach((x) => { g.beginPath(); g.arc(x, 56, 9, 0, 7); g.fill(); }); }
    g.fillStyle = INK; [33, 63].forEach((x) => { g.beginPath(); g.arc(x, 42, 5, 0, 7); g.fill(); }); g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.arc(48, 52, 14, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 }); faces.set(k, m); return m;
}
/* a guest: Nawala's own blocky figure. o: skin, top, bottom, hair, skirt, bun, sash, cap, cheeks, phone, hem, belt, flower */
export function person(o) {
  const g = new THREE.Group(), legs = [], arms = [], HIP = 0.8;
  if (o.skirt) { const sk = part(Cy(0.3, 0.5, 0.82, 4), o.bottom); sk.rotation.y = Math.PI / 4; at(g, sk, 0, 0.41, 0); if (o.hem) { const hm = part(Cy(0.47, 0.5, 0.1, 4), o.hem, { line: false }); hm.rotation.y = Math.PI / 4; at(g, hm, 0, 0.06, 0); } }
  else [-0.16, 0.16].forEach((z) => { const pv = at(g, new THREE.Group(), 0, HIP, z); at(pv, part(B(0.27, 0.72, 0.27), o.bottom), 0, -0.36, 0); at(pv, part(B(0.34, 0.12, 0.28), o.shoe || C.ink, { line: false }), 0.03, -0.74, 0); legs.push(pv); });
  at(g, part(B(0.42, 0.74, 0.68), o.top), 0, HIP + 0.37, 0);
  if (o.sash) { const s = part(B(0.44, 0.13, 0.98), o.sash, { line: false }); s.rotation.x = 0.82; at(g, s, 0, HIP + 0.38, 0); }
  if (o.belt) at(g, part(B(0.44, 0.1, 0.7), o.belt, { line: false }), 0, HIP + 0.06, 0);
  [-1, 1].forEach((sg) => { const pv = at(g, new THREE.Group(), 0, HIP + 0.68, sg * 0.45); at(pv, part(B(0.21, 0.5, 0.21), o.sleeve || o.top), 0, -0.2, 0); at(pv, part(B(0.19, 0.2, 0.19), o.skin), 0, -0.55, 0); arms.push(pv); });
  const head = at(g, new THREE.Group(), 0, HIP + 0.76, 0), sk = mat(o.skin);
  const hm = new THREE.Mesh(B(0.52, 0.52, 0.6), [face(o.skin, o.cheeks), sk, sk, sk, sk, sk]); hm.add(new THREE.LineSegments(new THREE.EdgesGeometry(hm.geometry), line)); at(head, hm, 0, 0.27, 0);
  if (o.cap) at(head, part(B(0.44, 0.2, 0.5), o.cap), 0, 0.62, 0);
  else { at(head, part(B(0.56, 0.16, 0.64), o.hair), -0.01, 0.55, 0); at(head, part(B(0.14, 0.42, 0.64), o.hair), -0.22, 0.34, 0); }
  if (o.bun) at(head, part(new THREE.IcosahedronGeometry(0.17, 0), o.hair, { line: false }), -0.34, 0.5, 0);
  if (o.flower) at(head, part(new THREE.IcosahedronGeometry(0.09, 0), o.flower, { line: false }), -0.1, 0.66, 0.26);
  let ph = null; if (o.phone) ph = at(arms[1], part(B(0.05, 0.3, 0.17), C.ink, { line: false }), 0.1, -0.66, 0);
  g.traverse((x) => { if (x.isMesh) x.castShadow = true; });
  return { g, legs, arms, head, ph, skirt: !!o.skirt };
}
export const stride = (r, t, amt) => { const s = Math.sin(t * 9) * 0.55 * amt; if (r.legs[0] && !r.sat) { r.legs[0].rotation.z = s; r.legs[1].rotation.z = -s; } r.arms[0].rotation.z = -s * 0.7; if (!r.hold) r.arms[1].rotation.z = s * 0.7; r.bob = Math.abs(Math.sin(t * 9)) * 0.045 * amt; if (!r.sat) r.g.position.y = (r.y0 || 0) + r.bob; };
/* sit a figure down: 0 standing, 1 seated */
export const sit = (r, f) => { r.sat = f > 0.5; r.g.position.y = (r.y0 || 0) - f * (r.skirt ? 0.3 : 0.32); if (r.legs[0]) { r.legs[0].rotation.z = r.legs[1].rotation.z = f * 1.45; } };
export const turnTo = (dx, dz) => Math.atan2(-dz, dx);
export const P = {
  dinda: { skin: C.skinA, top: C.pink, sleeve: C.pink, bottom: C.rose, hem: C.deep, hair: C.ink, skirt: true, bun: true, cheeks: true, flower: C.gold, phone: true },
  laras: { skin: C.skinA, top: C.white, bottom: C.white, hair: C.ink, skirt: true, hem: C.pale, bun: true, cheeks: true, flower: C.gold, sash: C.pale },
  bima: { skin: C.skinB, top: C.cream, bottom: C.brown, hair: C.ink, cap: C.brown, belt: C.gold },
  usher: { skin: C.skinB, top: C.white, bottom: C.cream, hair: C.ink, sash: C.pink, belt: C.gold, phone: true },
  usherF: { skin: C.skinA, top: C.white, bottom: C.rose, hair: C.ink, skirt: true, bun: true, sash: C.pink, cheeks: true, hem: C.gold, phone: true },
  g: [{ skin: C.skinB, top: C.pale, bottom: C.brown, hair: C.ink, belt: C.gold }, { skin: C.skinA, top: C.lilac, bottom: C.blush, hair: C.brown, skirt: true, bun: true, cheeks: true }, { skin: C.skinC, top: C.sky, bottom: C.slate, hair: C.ink, cap: C.ink },
    { skin: C.skinA, top: C.sage, bottom: C.cream, hair: C.ink, skirt: true, bun: true }, { skin: C.skinB, top: C.blush, bottom: C.ink, hair: C.brown }, { skin: C.skinA, top: C.pale, bottom: C.rose, hair: C.ink, skirt: true, bun: true, cheeks: true },
    { skin: C.skinC, top: C.lilac, bottom: C.slate, hair: C.ink }, { skin: C.skinA, top: C.rose, bottom: C.blush, hair: C.brown, skirt: true, cheeks: true }],
};
/* flowers and leaves: small faceted balls, no line */
export const ball = (parent, x, y, z, r, c) => at(parent, part(new THREE.IcosahedronGeometry(r, 0), c, { line: false }), x, y, z);
export const bloom = (parent, x, y, z, n, spread, big) => { const pal = [C.white, C.blush, C.rose, C.pink, C.pale, C.white, C.rose, C.leaf, C.sage]; for (let i = 0; i < n; i++) ball(parent, x + (rnd() - 0.5) * spread, y + (rnd() - 0.5) * spread * 0.8, z + (rnd() - 0.5) * spread, big * (0.6 + rnd() * 0.6), pal[Math.floor(rnd() * pal.length)]).rotation.set(rnd() * 3, rnd() * 3, 0); };
export function pot(parent, x, z, s = 1) { const g = at(parent, new THREE.Group(), x, 0, z); at(g, part(Cy(0.32 * s, 0.24 * s, 0.5 * s, 8), C.cream), 0, 0.25 * s, 0); at(g, part(Cy(0.34 * s, 0.34 * s, 0.07 * s, 8), goldM, { line: false }), 0, 0.5 * s, 0);
  for (let i = 0; i < 7; i++) { const lf = part(new THREE.ConeGeometry(0.13 * s, (0.9 + rnd() * 0.7) * s, 4), i % 2 ? C.leaf : C.sage, { line: false }); lf.position.set(0, 0.9 * s, 0); lf.rotation.set((rnd() - 0.5) * 1.1, rnd() * 6, (rnd() - 0.5) * 1.1); lf.translateY(0.3 * s); g.add(lf); } return g; }
/* venue pieces */
export const slab = (parent, x, z, w, d, c = C.paper) => at(parent, part(B(w, 0.12, d), mat(c), { receive: true, cast: false }), x, -0.06, z);
export function carpet(parent, x, z, len, ry = 0) { const g = at(parent, new THREE.Group(), x, 0, z, ry); at(g, part(B(len, 0.04, 2.5), mat(C.rose), { receive: true, cast: false, line: false }), 0, 0.02, 0); [-1.31, 1.31].forEach((s) => at(g, part(B(len, 0.05, 0.12), goldM, { line: false, cast: false }), 0, 0.03, s)); return g; }
export function table(parent, x, z, o = {}) { const g = at(parent, new THREE.Group(), x, 0, z), clothM = new THREE.MeshStandardMaterial({ color: C.white, roughness: 0.92, flatShading: true }); const top = at(g, part(Cy(1.05, 1.12, 0.76, 16), clothM), 0, 0.38, 0);
  at(g, part(Cy(0.16, 0.2, 0.28, 8), goldM, { line: false }), 0, 0.9, 0); bloom(g, 0, 1.2, 0, 7, 0.42, 0.2); const seats = [];
  for (let k = 0; k < (o.n || 6); k++) { const a = (k / (o.n || 6)) * Math.PI * 2 + (o.a0 ?? 0.3), sx = Math.cos(a) * 1.65, sz = Math.sin(a) * 1.65, c = at(g, new THREE.Group(), sx, 0, sz, -a + Math.PI), sm2 = new THREE.MeshStandardMaterial({ color: C.cream, roughness: 0.92, flatShading: true });
    at(c, part(B(0.44, 0.46, 0.44), sm2), 0, 0.23, 0); at(c, part(B(0.08, 0.6, 0.44), C.pale), -0.2, 0.74, 0); seats.push({ x: x + sx, z: z + sz, ry: -a + Math.PI, m: sm2 }); }
  return { g, clothM, seats }; }
export const stand = (parent, x, z) => { at(parent, part(Cy(0.18, 0.24, 1.1, 8), C.white), x, 0.55, z); bloom(parent, x, 1.4, z, 9, 0.6, 0.24); };
/* the couple's stage: it faces +z until turned. Returns the two figures. */
export function pelaminan(parent, x, z, ry = 0, wide = 9) { const g = at(parent, new THREE.Group(), x, 0, z, ry); at(g, part(B(wide, 0.36, 3.2), C.white), 0, 0.18, 0); at(g, part(B(wide - 1.4, 5, 0.3), C.blush), 0, 2.86, -1.2);
  const r = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.12, 6, 30), goldM); at(g, r, 0, 2.9, -0.95); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; bloom(g, Math.cos(a) * 2.3, 2.9 + Math.sin(a) * 2.3, -0.9, 4, 0.6, 0.28); }
  [-1, 1].forEach((s) => { at(g, part(Cy(0.26, 0.32, 1.5, 8), C.white), s * (wide / 2 - 0.6), 1.1, 0.9); bloom(g, s * (wide / 2 - 0.6), 2.2, 0.9, 12, 0.8, 0.28); });
  const l = person(P.laras), b = person(P.bima); at(g, l.g, -0.7, 0.36, 0, -Math.PI / 2); at(g, b.g, 0.7, 0.36, 0, -Math.PI / 2); return { g, l, b }; }
/* a gate: two white posts, a gold ring, flowers over it. It spans z until turned. */
export function gate(parent, x, z, ry = 0) { const g = at(parent, new THREE.Group(), x, 0, z, ry);
  [-2.3, 2.3].forEach((s) => { at(g, part(B(0.42, 2.5, 0.42), C.white), 0, 1.25, s); at(g, part(B(0.6, 0.16, 0.6), goldM, { line: false }), 0, 0.08, s); at(g, part(B(0.56, 0.12, 0.56), goldM, { line: false }), 0, 2.5, s); });
  const ringM = new THREE.MeshStandardMaterial({ color: C.gold, roughness: 0.5, metalness: 0.25, emissive: C.pink, emissiveIntensity: 0 });
  const r = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.13, 6, 36, Math.PI), ringM); r.rotation.y = Math.PI / 2; r.castShadow = true; at(g, r, 0, 2.5, 0); const r2 = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.05, 5, 36, Math.PI), goldM); r2.rotation.y = Math.PI / 2; at(g, r2, 0, 2.5, 0);
  for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI; bloom(g, 0, 2.5 + Math.sin(a) * 2.3, Math.cos(a) * 2.3, k % 4 === 0 ? 9 : 5, 0.7, 0.3); }
  [-2.3, 2.3].forEach((s) => { bloom(g, 0, 1.5, s, 7, 0.75, 0.26); bloom(g, 0, 0.5, s, 8, 0.9, 0.3); }); return ringM; }
/* a screen on a gold pole; it faces +z until turned */
export function screen(parent, x, z, ry, tex, w = 2.3, h = 1.3) { const g = at(parent, new THREE.Group(), x, 0, z, ry); at(g, part(Cy(0.5, 0.56, 0.1), C.white), 0, 0.05, 0); at(g, part(Cy(0.07, 0.07, 1.3, 8), goldM, { line: false }), 0, 0.7, 0); at(g, part(B(w + 0.2, h + 0.2, 0.12), C.white), 0, 1.35 + h / 2, 0); at(g, flat(tex, w, h), 0, 1.35 + h / 2, 0.065); return g; }
export function sofa(parent, x, z, ry, c = C.rose) { const g = at(parent, new THREE.Group(), x, 0, z, ry); at(g, part(B(2.6, 0.5, 1.1), c), 0, 0.3, 0); at(g, part(B(2.6, 0.9, 0.3), c), 0, 0.65, -0.5); [-1.2, 1.2].forEach((s) => at(g, part(B(0.3, 0.75, 1.1), c), s, 0.45, 0)); at(g, part(B(0.6, 0.3, 0.5), C.pale, { line: false }), -0.7, 0.68, -0.2); return g; }
export function lamp(parent, x, z) { at(parent, part(Cy(0.26, 0.3, 0.06), goldM, { line: false }), x, 0.03, z); at(parent, part(Cy(0.04, 0.04, 2.2, 6), goldM, { line: false }), x, 1.1, z); at(parent, part(Cy(0.3, 0.5, 0.6, 10), C.pale), x, 2.4, z); }
export const QR = "1111111000001100101111111|1000001000010001001000001|1011101011110010101011101|1011101010110111101011101|1011101010101010101011101|1000001011110011001000001|1111111010101010101111111|0000000010011000100000000|1011111001111110001111100|0111100100100000100100010|0100011001011011101011011|1001000100111011011110001|0100001110111100011010111|1000110101000100110101010|1000111010111111111111011|1010000011110001010110001|1001001010011111111110100|0000000010001001100011000|1111111001000100101010111|1000001010010010100011011|1011101011011111111110100|1011101011111101011011111|1011101011100110100001101|1000001000100011101111001|1111111011111110011111111".split("|");
export const drawQR = (g, x0, y0, m) => { g.fillStyle = INK; QR.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] === "1") g.fillRect(x0 + c * m, y0 + r * m, m, m); }); };
const v3 = new THREE.Vector3(), v3b = new THREE.Vector3();
/* a guest's device shown large beside them, with a dashed tie to the hand. It always turns to face the viewer. */
export function callout(root, tex, w = 1.44, h = 2.88) {
  const g = new THREE.Group(); root.add(g); at(g, part(B(w + 0.18, h + 0.26, 0.14), C.white), 0, h / 2 + 0.13, 0); at(g, part(B(w + 0.26, h + 0.34, 0.1), C.pink, { line: false }), 0, h / 2 + 0.13, -0.03); at(g, flat(tex, w, h), 0, h / 2 + 0.13, 0.075);
  const bar = at(g, new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, 0.05), new THREE.MeshBasicMaterial({ color: C.pink })), 0, 2, 0.085); bar.visible = false;
  const tie = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]), new THREE.LineDashedMaterial({ color: C.ink, dashSize: 0.08, gapSize: 0.1, transparent: true, opacity: 0.5 })); root.add(tie);
  return { g, bar, h, set(holder, to, zoom, az) { holder.getWorldPosition(v3); g.visible = zoom > 0.03; g.scale.setScalar(Math.max(0.001, zoom)); g.rotation.y = az; g.position.set(v3.x + (to[0] - v3.x) * zoom, v3.y + (to[1] - v3.y) * zoom, v3.z + (to[2] - v3.z) * zoom);
    tie.visible = zoom > 0.2; if (tie.visible) setLine(tie, v3, v3b.set(g.position.x, g.position.y + h * 0.45 * zoom, g.position.z)); return [g.position.x, g.position.y + (h + 0.3) * zoom, g.position.z]; } };
}
export const setLine = (l, a, b) => { const p = l.geometry.attributes.position; p.setXYZ(0, a.x, a.y, a.z); p.setXYZ(1, b.x, b.y, b.z); p.needsUpdate = true; l.computeLineDistances(); };
export const dashed = (root, c = C.pink) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]), new THREE.LineDashedMaterial({ color: c, dashSize: 0.12, gapSize: 0.1 })); l.visible = false; root.add(l); return l; };
export const worldOf = (o) => o.getWorldPosition(new THREE.Vector3());
/* a small plain letter, for the other guests' invitations */
export const letter = (root) => at(root, part(B(0.7, 0.46, 0.05), C.paper), 0, -9, 0);

/* Nawala: a letter with two wings and a pink seal */
const letterTex = canvasTex(256, 172, (g, w, h) => { g.fillStyle = "#FFFDFB"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(58,48,53,.55)"; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath(); g.moveTo(4, 6); g.lineTo(w / 2, 100); g.lineTo(w - 4, 6); g.stroke(); g.fillStyle = PINK; g.beginPath(); g.arc(w / 2, 100, 21, 0, 7); g.fill(); });
const letterM = new THREE.MeshStandardMaterial({ map: letterTex, roughness: 0.9 });
function body(root, scale) {
  const g = new THREE.Group(); g.scale.setScalar(scale); root.add(g); at(g, part(B(1.06, 0.72, 0.08), C.paper), 0, 0, 0); at(g, new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.68), letterM), 0, 0, 0.045);
  const wings = [-1, 1].map((sg) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.34, 0.62, 1.02, 0.78); s.quadraticCurveTo(0.98, 0.42, 0.64, 0.22); s.quadraticCurveTo(0.86, 0.14, 0.74, -0.06); s.quadraticCurveTo(0.4, -0.02, 0, 0);
    const pv = at(g, new THREE.Group(), sg * 0.5, 0.26, -0.06), w = part(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }), C.white); w.scale.x = sg; pv.add(w); return pv; });
  g.traverse((x) => { if (x.isMesh) x.castShadow = true; }); return { g, wings };
}
function nawala(root) { const n = body(root, 0.72); n.trail = Array.from({ length: 16 }, () => at(root, new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshBasicMaterial({ color: C.gold })), 0, -9, 0)); return n; }
/* the same mark drawn flat, for screens and signs */
export const mark = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "#fff"; g.strokeStyle = "rgba(58,48,53,.6)"; g.lineWidth = 2.2; g.lineJoin = "round";
  [-1, 1].forEach((d) => { g.beginPath(); g.moveTo(d * 13, -6); g.quadraticCurveTo(d * 24, -26, d * 42, -28); g.quadraticCurveTo(d * 40, -14, d * 30, -8); g.quadraticCurveTo(d * 36, -4, d * 32, 2); g.quadraticCurveTo(d * 22, 0, d * 13, -6); g.fill(); g.stroke(); });
  g.beginPath(); g.roundRect(-18, -12, 36, 25, 3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-17, -11); g.lineTo(0, 3); g.lineTo(17, -11); g.stroke(); g.fillStyle = PINK; g.beginPath(); g.arc(0, 3, 4.2, 0, 7); g.fill(); g.restore(); };

/* ---------- life: small Nawalas, confetti, motes, strings of light, camera flashes, bursts ---------- */
let building = null;   /* the scene being built collects what must move every frame: fn(t, dt, az) */
const live = (fn) => { if (building) building.push(fn); };
/* a small Nawala that keeps the scene company: perched (r = 0) or flying a slow circle of radius r */
export function mini(root, x, y, z, s = 0.34, r = 0, speed = 0.5) { const n = body(root, s), ph = rnd() * 6; n.g.position.set(x, y, z);
  live((t, dt, az) => { const a = t * speed + ph; n.g.position.set(x + Math.cos(a) * r, y + Math.sin(t * 1.7 + ph) * (r ? 0.35 : 0.04), z + Math.sin(a) * r * 0.7); n.g.rotation.y = az; const fl = r ? Math.sin(t * 12 + ph) * 0.5 : Math.sin(t * 2 + ph) * 0.12 - 0.3; n.wings[0].rotation.z = -0.25 - fl; n.wings[1].rotation.z = 0.25 + fl; }); return n; }
const CONF = [C.pink, C.rose, C.gold, C.pale, C.white, C.blush];
function points(root, n, size, opacity) { const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color(); for (let i = 0; i < n; i++) { c.set(CONF[i % CONF.length]); col.set([c.r, c.g, c.b], i * 3); pos[i * 3 + 1] = -99; }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); const m = new THREE.Points(geo, new THREE.PointsMaterial({ size, vertexColors: true, transparent: true, opacity, depthWrite: false })); m.frustumCulled = false; root.add(m); return { m, pos, col }; }
/* confetti drifting down inside a box centred on (x, z), from height top */
export function confetti(root, x, z, w, d, top = 7, n = 70) { const q = points(root, n, 0.16, 0.95), ph = []; for (let i = 0; i < n; i++) { q.pos.set([x + (rnd() - 0.5) * w, rnd() * top, z + (rnd() - 0.5) * d], i * 3); ph.push(rnd() * 6, 0.5 + rnd() * 0.7); }
  live((t, dt) => { for (let i = 0; i < n; i++) { let y = q.pos[i * 3 + 1] - ph[i * 2 + 1] * dt; if (y < 0.05) { y = top; q.pos[i * 3] = x + (rnd() - 0.5) * w; q.pos[i * 3 + 2] = z + (rnd() - 0.5) * d; } q.pos[i * 3 + 1] = y; q.pos[i * 3] += Math.sin(t * 1.3 + ph[i * 2]) * 0.004; } q.m.geometry.attributes.position.needsUpdate = true; }); }
/* gold motes rising slowly */
export function motes(root, x, z, w, d, top = 5, n = 36) { const q = points(root, n, 0.08, 0.8), c = new THREE.Color(C.gold), sp = []; for (let i = 0; i < n; i++) { q.col.set([c.r, c.g, c.b], i * 3); q.pos.set([x + (rnd() - 0.5) * w, rnd() * top, z + (rnd() - 0.5) * d], i * 3); sp.push(0.12 + rnd() * 0.2, rnd() * 6); }
  live((t, dt) => { for (let i = 0; i < n; i++) { let y = q.pos[i * 3 + 1] + sp[i * 2] * dt; if (y > top) y = 0.2; q.pos[i * 3 + 1] = y; q.pos[i * 3] += Math.sin(t * 0.8 + sp[i * 2 + 1]) * 0.003; } q.m.geometry.attributes.position.needsUpdate = true; }); }
/* a string of small lights hanging between two points; they twinkle */
export function lights(root, a, b, n = 12, sag = 0.9) { const pts = [], bulbs = []; for (let i = 0; i <= n; i++) { const f = i / n, p = new THREE.Vector3(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(Math.PI * f) * sag, a[2] + (b[2] - a[2]) * f); pts.push(p);
    if (i && i < n) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffe2a0 : 0xffc9d8 })); m.position.copy(p).y -= 0.12; root.add(m); bulbs.push([m, rnd() * 6]); } }
  root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), line)); live((t) => bulbs.forEach(([m, ph]) => m.scale.setScalar(0.75 + Math.sin(t * 3 + ph) * 0.35))); }
/* camera flashes going off now and then at the given points */
export function flashes(root, pts) { const fl = pts.map((p) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true })); m.position.set(p[0], p[1], p[2]); m.visible = false; root.add(m); return { m, next: 1 + rnd() * 4, at: -9 }; });
  live((t) => fl.forEach((f) => { if (t > f.next) { f.at = t; f.next = t + 2.5 + rnd() * 5; } const e = (t - f.at) / 0.22; f.m.visible = e >= 0 && e < 1; if (f.m.visible) { f.m.scale.setScalar(0.5 + Math.sin(Math.PI * e) * 2); f.m.material.opacity = 1 - e; } })); }
/* a burst of confetti, fired by the scene at a moment that deserves it */
export function burst(root, n = 60) { const q = points(root, n, 0.17, 1), vel = new Float32Array(n * 3); let born = -9, T = 0;
  live((t, dt) => { T = t; const age = t - born; q.m.visible = age < 2.2; if (!q.m.visible) return; for (let i = 0; i < n; i++) { vel[i * 3 + 1] -= 5.5 * dt; for (let k = 0; k < 3; k++) q.pos[i * 3 + k] += vel[i * 3 + k] * dt; } q.m.material.opacity = clamp(2.2 - age, 0, 1); q.m.geometry.attributes.position.needsUpdate = true; });
  return (x, y, z) => { born = T; for (let i = 0; i < n; i++) { q.pos.set([x, y, z], i * 3); const a = rnd() * 6.28, r = 0.6 + rnd() * 2; vel.set([Math.cos(a) * r, 2.4 + rnd() * 3, Math.sin(a) * r], i * 3); } }; }
/* true once, when p crosses thr going forward */
export const edges = () => { const was = {}; return (p, thr) => { const now = p >= thr, hit = now && was[thr] === false; was[thr] = now; return hit; }; };

/* ---------- scenes ---------- */
const scenes = [];
/* def: title, para, steps [[b, b_en, text, text_en]], cuts, links, poses [{t, az, el, d}], labels {id: {t, on, off, cls}}, way (p) => [x, y, z], rest, build(root) => play(p, t, az, A) */
export function scene(def) {
  const root = new THREE.Group(); root.visible = false; world.add(root); building = []; const play = def.build(root), fx = building; building = null; const nw = nawala(root);
  const L = Object.keys(def.labels).map((id) => { const d = def.labels[id], el = document.createElement("p"); el.className = "lab" + (d.cls ? " " + d.cls : ""); el.dataset.di = id; el.dataset.id = d.t[0]; el.dataset.en = d.t[1]; el.textContent = d.t[0]; labs.appendChild(el);
    const ln = document.createElementNS("http://www.w3.org/2000/svg", "path"), dt = document.createElementNS("http://www.w3.org/2000/svg", "circle"); dt.setAttribute("r", 2.6); ln.style.display = dt.style.display = "none"; hair.append(ln, dt); return { el, id, d, ln, dt }; });
  scenes.push({ def, root, play, nw, L, fx, A: {} });
}

/* ---------- the camera: one pose per step; it travels between them on its own clock ---------- */
const springs = {}, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
function toward(name, goal, dt) { const s = springs[name] || (springs[name] = { x: goal, v: 0 }); if (reduce) { s.x = goal; return goal; } const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (-9 * (s.x - goal) - 6 * s.v) * h; s.x += s.v * h; } return s.x; }
const snap = (P) => Object.assign(springs, { tx: { x: P.t[0], v: 0 }, ty: { x: P.t[1], v: 0 }, tz: { x: P.t[2], v: 0 }, az: { x: P.az, v: 0 }, el: { x: P.el, v: 0 }, d: { x: P.d * (cam.aspect < 1.2 ? 1.25 : 1), v: 0 } });
let mx = 0, my = 0;
function aim(P, dt) {
  const tx = toward("tx", P.t[0], dt), ty = toward("ty", P.t[1], dt), tz = toward("tz", P.t[2], dt), az = toward("az", P.az + mx * -3.5, dt) * Math.PI / 180, el = toward("el", P.el + my * 1.5, dt) * Math.PI / 180, d = toward("d", P.d * (cam.aspect < 1.2 ? 1.25 : 1), dt);
  cam.position.set(tx + Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, tz + Math.cos(az) * Math.cos(el) * d); cam.lookAt(tx, ty, tz); world.fog.near = d + 5; world.fog.far = d + 26 + d * 0.25; return az;
}

/* ---------- labels: a chip of glass, a hair from the thing to the chip; chips step aside for one another ---------- */
let hot = "";
function label(sc, p, W, H) {
  const k = W / 880, placed = [];
  sc.L.forEach((l) => { const a = sc.A[l.id]; let on = !!a && p >= l.d.on[0] && p < (l.d.on[1] || 2), x = 0, y = 0;
    if (on) { v3.set(a[0], a[1], a[2]).project(cam); x = (v3.x * 0.5 + 0.5) * W; y = (-v3.y * 0.5 + 0.5) * H; on = x > W * 0.05 && x < W * 0.95 && y > H * 0.08 && y < H * 0.84 && cam.position.distanceTo(v3.set(a[0], a[1], a[2])) < world.fog.far - 4; }
    l.on = on; l.el.classList.toggle("ada", on); l.el.classList.toggle("panas", hot === l.id); l.ln.style.display = l.dt.style.display = on ? "" : "none"; l.ln.classList.toggle("panas", hot === l.id); if (!on) return;
    const w = l.w || (l.w = l.el.offsetWidth), h = l.h || (l.h = l.el.offsetHeight), up = l.d.off[1] < 0;
    let rx = x + l.d.off[0] * k + (l.d.off[0] < -20 ? -w : l.d.off[0] > 20 ? 0 : -w / 2), ry = y + l.d.off[1] * k + (up ? -h : 0);
    rx = clamp(rx, 6, W - w - 6); ry = clamp(ry, 50, H - h - 6);
    for (let n = 0; n < 8; n++) { const hit = placed.find((q) => rx < q.x + q.w + 6 && rx + w + 6 > q.x && ry < q.y + q.h + 5 && ry + h + 5 > q.y); if (!hit) break; ry = up ? hit.y - h - 6 : hit.y + hit.h + 6; if (ry < 50) { ry = hit.y + hit.h + 6; } }
    placed.push({ x: rx, y: ry, w, h }); l.at = [x, y]; const ex = clamp(x, rx + 12, rx + w - 12), ey = ry + h / 2 < y ? ry + h : ry;
    l.ln.setAttribute("d", `M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`); l.dt.setAttribute("cx", x.toFixed(1)); l.dt.setAttribute("cy", y.toFixed(1)); l.el.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px)`; });
}
const hide = (sc) => sc.L.forEach((l) => { l.on = false; l.el.classList.remove("ada"); l.ln.style.display = l.dt.style.display = "none"; });

/* ---------- the left side: seven numbers, then one scene's words and only the step it is on ---------- */
const nav = $("nav"), judul = $("judul"), para = $("para"), kini = $("kini"), aksi = $("aksi"), hit = $("hitung"), teks = $("teks");
let btns = [];
function words(i, s) {
  const d = scenes[i].def, e = en() ? 1 : 0; judul.textContent = d.title[e]; para.textContent = d.para[e]; hit.textContent = (i + 1) + " / " + scenes.length;
  kini.querySelector(".titik").innerHTML = d.steps.map((_, k) => `<i class="${k === s ? "kini" : k < s ? "lewat" : ""}"></i>`).join(""); kini.querySelector("b").textContent = d.steps[s][e]; kini.querySelector("span").textContent = d.steps[s][2 + e]; cap.textContent = d.steps[s][e];
  aksi.innerHTML = ""; d.links.forEach((l, k) => { const a = document.createElement("a"); a.className = "btn btn--quiet"; a.href = l[2]; a.textContent = l[e]; aksi.append(a); });
  btns.forEach((b, k) => { b.classList.toggle("kini", k === i); b.classList.toggle("lewat", k < i); if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); b.setAttribute("aria-label", scenes[k].def.title[e]); b.title = scenes[k].def.title[e]; });
}

/* ---------- sound: music under everything, one spoken line per step. Both start only from a tap. ---------- */
const LINES = new Set(window.NARASI || []);
const snd = { music: null, voice: null, musicOn: false, voiceOn: false };
const duck = () => { if (snd.music) snd.music.volume = snd.voice && !snd.voice.paused ? 0.1 : 0.32; };
function say(i, s) { if (snd.voice) { snd.voice.pause(); snd.voice = null; } const id = `n${i + 1}-${s + 1}`; if (!snd.voiceOn || !LINES.has(id)) { duck(); return; } const a = new Audio(U(`audio/${id}.mp3`)); snd.voice = a; a.onended = a.onpause = duck; a.play().then(duck).catch(() => {}); }
const speaking = () => !!snd.voice && !snd.voice.paused && !snd.voice.ended;

/* ---------- the clock: the story moves one step at a time, at its own pace ---------- */
/* Every step of every scene is a stop. A wheel turn, a swipe, a key or the Next button moves exactly one stop and
   plays what lies between; the page's own scroll position is carried along so the stage stays pinned. */
const stops = [];
let G = 0, K = 0, tw = null, lock = 0, selfScroll = 0, auto = false, autoAt = 0;
let cur = -1, step = -1, vis = true, raf = 0, lastT = 0, W = 880, H = 600, N = 1;
const span = () => sec.getBoundingClientRect().height - innerHeight;
const scrollG = () => { const r = sec.getBoundingClientRect(), s = r.height - innerHeight; return s > 0 ? clamp(-r.top / s, 0, 1) * N : 0; };
const carry = () => { selfScroll = performance.now() + 160; scrollTo({ top: scrollY + sec.getBoundingClientRect().top + (G / N) * span(), behavior: "instant" }); };
const pinned = () => { const r = sec.getBoundingClientRect(); return r.top <= 2 && r.bottom >= innerHeight - 2; };
const busy = () => !!tw || performance.now() < lock;
const can = (dir) => (dir > 0 ? K < stops.length - 1 : K > 0);
function travel(k2, from) { K = clamp(k2, 0, stops.length - 1); const to = stops[K].g; if (from != null) G = from; const d = Math.abs(to - G), back = to < G; tw = reduce ? null : { a: G, b: to, t0: performance.now(), dur: clamp(d * 13000, 1300, 4600) * (back ? 0.55 : 1) }; if (reduce) { G = to; carry(); }
  if (stops[K].s >= 0) say(stops[K].i, stops[K].s); wake(); }
function move(dir) { if (busy() || !can(dir)) return false; travel(K + dir); return true; }
/* jump to a scene from its number: it opens at its start and plays its first step */
function open(i) { const k2 = stops.findIndex((q) => q.i === i && q.s === 0); tw = null; travel(k2, i + 0.002); }
const putar = $("putar");
const setAuto = (on) => { auto = on; putar.textContent = on ? tr("Jeda", "Pause") : tr("Putar otomatis", "Play automatically"); putar.dataset.id = on ? "Jeda" : "Putar otomatis"; putar.dataset.en = on ? "Pause" : "Play automatically"; putar.setAttribute("aria-pressed", on); if (on) { if (!can(1)) open(0); else if (!busy()) move(1); autoAt = 0; } };
function frame(now) {
  raf = 0; const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now;
  if (tw) { const f = clamp((now - tw.t0) / tw.dur, 0, 1), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; G = tw.a + (tw.b - tw.a) * (0.25 * e + 0.75 * f); carry(); if (f >= 1) { G = tw.b; tw = null; lock = now + 320; autoAt = now + 1500; carry(); } }
  else if (auto && now > autoAt && !speaking()) { if (can(1)) move(1); else setAuto(false); }
  const g = clamp(G, 0, N - 0.0001), i = Math.min(N - 1, Math.floor(g)), p = clamp(g - i, 0, 1), sc = scenes[i]; let s = 0; sc.def.cuts.forEach((c, k) => { if (p >= c - 0.001) s = k; });
  const fresh = i !== cur;
  if (fresh) { if (cur >= 0) { scenes[cur].root.visible = false; hide(scenes[cur]); } cur = i; sc.root.visible = true; hot = ""; snap(sc.def.poses[s]); stage.classList.remove("ganti"); void stage.offsetWidth; stage.classList.add("ganti"); }
  if (fresh || s !== step) { step = s; teks.classList.remove("ganti"); void teks.offsetWidth; teks.classList.add("ganti"); words(i, s); }
  $("kembali").disabled = !can(-1); $("lanjut").disabled = !can(1);
  const t = reduce ? 0 : now / 1000, az = aim(sc.def.poses[s], dt); sc.play(p, t, az, sc.A); sc.fx.forEach((f) => f(t, dt, az));
  /* Nawala and its gold trail */
  const n = sc.def.way(p), rest = sc.def.rest != null && p >= sc.def.rest, nw = sc.nw; nw.g.position.set(n[0], n[1] + (rest ? 0 : Math.sin(t * 2.2) * 0.07), n[2]); nw.g.rotation.y = az; const fl = rest ? -0.5 : Math.sin(t * 11) * 0.5; nw.wings[0].rotation.z = -0.25 - fl; nw.wings[1].rotation.z = 0.25 + fl;
  const b = sc.def.way(Math.max(0, p - 0.08)), far = Math.hypot(b[0] - n[0], b[1] - n[1], b[2] - n[2]); nw.trail.forEach((m, k) => { const q = sc.def.way(Math.max(0, p - 0.006 - k * 0.006)); m.visible = far > 0.5; m.position.set(q[0], q[1], q[2]); m.scale.setScalar(1 - k / 18); });
  sc.A.nawala = [n[0], n[1] + 0.6, n[2]]; sc.A.lanjut = [n[0], n[1] - 0.5, n[2]];
  renderer.render(world, cam); label(sc, p, W, H);
  if (vis && !reduce) raf = requestAnimationFrame(frame);
}
export const wake = () => { if (!raf && N && scenes.length) { lastT = performance.now(); raf = requestAnimationFrame(frame); } };

export function start() {
  N = scenes.length; stops.push({ g: 0.002, i: 0, s: -1 }); scenes.forEach((sc, i) => sc.def.cuts.forEach((c, s) => stops.push({ g: i + (sc.def.cuts[s + 1] ?? 1) - 0.012, i, s }))); sec.style.setProperty("--n", stops.length);
  btns = scenes.map((sc, k) => { const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.textContent = k + 1; b.addEventListener("click", () => { setAuto(false); open(k); }); li.append(b); nav.append(li); return b; });
  /* a scroll the page made by itself (a dragged scrollbar, a jump, arriving from above): settle on the nearest stop */
  addEventListener("scroll", () => { if (tw || performance.now() < selfScroll) return; const sg = scrollG(); let k2 = 0; stops.forEach((q, k) => { if (q.g <= sg + 0.004) k2 = k; }); if (k2 !== K || Math.abs(G - stops[k2].g) > 0.001) { K = k2; G = stops[k2].g; } wake(); }, { passive: true });
  /* one gesture, one step: a wheel burst or a trackpad glide counts once, however long it runs; the next step needs a pause first */
  let lastWheel = 0;
  addEventListener("wheel", (e) => { const now = e.timeStamp || performance.now(), fresh = now - lastWheel > 160; lastWheel = now; if (!pinned() || !sec.contains(e.target) || Math.abs(e.deltaY) < 2) return; const dir = Math.sign(e.deltaY); if (!can(dir)) return; e.preventDefault(); if (!fresh) return; if (auto) setAuto(false); move(dir); }, { passive: false });
  let ty = null; addEventListener("touchstart", (e) => { ty = sec.contains(e.target) ? e.touches[0].clientY : null; }, { passive: true });
  addEventListener("touchmove", (e) => { if (ty == null || !pinned()) return; const dir = Math.sign(ty - e.touches[0].clientY); if (dir && can(dir)) e.preventDefault(); }, { passive: false });
  addEventListener("touchend", (e) => { if (ty == null) return; const dy = ty - e.changedTouches[0].clientY; ty = null; if (Math.abs(dy) > 34 && pinned()) { if (auto) setAuto(false); move(Math.sign(dy)); } }, { passive: true });
  addEventListener("keydown", (e) => { if (!pinned() || document.querySelector("dialog[open]") || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const dir = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0; if (!dir || !can(dir) || (e.key === " " && e.target.tagName === "BUTTON")) return; e.preventDefault(); move(dir); });
  $("lanjut").addEventListener("click", () => { setAuto(false); if (!pinned()) carry(); move(1); }); $("kembali").addEventListener("click", () => { setAuto(false); if (!pinned()) carry(); move(-1); });
  putar.addEventListener("click", () => { if (!pinned()) carry(); setAuto(!auto); });
  { const mark = () => { const r = sec.getBoundingClientRect(); document.documentElement.classList.toggle("jl-in", r.top < innerHeight * 0.55 && r.bottom > innerHeight * 0.45); }; addEventListener("scroll", mark, { passive: true }); mark(); }
  const bm = $("musik"), bn = $("narasi"); bn.hidden = !LINES.size || en();
  bm.addEventListener("click", () => { snd.musicOn = !snd.musicOn; bm.setAttribute("aria-pressed", snd.musicOn); if (!snd.music) { snd.music = new Audio(U("../audio/nawala-umum.mp3")); snd.music.loop = true; } duck(); if (snd.musicOn) snd.music.play().catch(() => {}); else snd.music.pause(); });
  bn.addEventListener("click", () => { snd.voiceOn = !snd.voiceOn; bn.setAttribute("aria-pressed", snd.voiceOn); if (snd.voiceOn && stops[K].s >= 0) say(stops[K].i, stops[K].s); else if (snd.voice) snd.voice.pause(); });
  new ResizeObserver(() => { W = stage.clientWidth; H = stage.clientHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); hair.setAttribute("viewBox", `0 0 ${W} ${H}`); scenes.forEach((sc) => sc.L.forEach((l) => { l.w = l.h = 0; })); wake(); }).observe(stage);
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) wake(); else if (auto) setAuto(false); }).observe(stage);
  stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (e.pointerType === "mouse") { mx = clamp((x / r.width - 0.5) * 2, -1, 1); my = clamp((y / r.height - 0.5) * 2, -1, 1); }
    let best = "", bd = 46; scenes[Math.max(0, cur)].L.forEach((l) => { if (!l.on || !l.at) return; const d = Math.hypot(l.at[0] - x, l.at[1] - y); if (d < bd) { bd = d; best = l.id; } }); const chip = e.target.closest && e.target.closest("[data-di]"); hot = chip ? chip.dataset.di : best; wake(); });
  stage.addEventListener("pointerleave", () => { mx = my = 0; hot = ""; wake(); });
  new MutationObserver(() => { texes.forEach((t) => t.paint()); scenes.forEach((sc) => sc.L.forEach((l) => { l.el.textContent = en() ? l.el.dataset.en : l.el.dataset.id; l.w = l.h = 0; })); putar.textContent = auto ? tr("Jeda", "Pause") : tr("Putar otomatis", "Play automatically"); bn.hidden = !LINES.size || en(); if (en() && snd.voiceOn) { snd.voiceOn = false; bn.setAttribute("aria-pressed", "false"); if (snd.voice) snd.voice.pause(); } words(Math.max(0, cur), Math.max(0, step)); wake(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("600 40px Fraunces"), document.fonts.load("600 30px Jakarta")]).then(() => { texes.forEach((t) => t.paint()); scenes.forEach((sc) => sc.L.forEach((l) => { l.w = l.h = 0; })); wake(); });
  { const sg = scrollG(); let k2 = 0, best = 9; stops.forEach((q, k) => { const d = Math.abs(q.g - sg); if (d < best) { best = d; k2 = k; } }); K = k2; G = stops[k2].g; } wake();
  window.__adegan = { set: (g) => { auto = false; tw = null; G = g; let k2 = 0, best = 9; stops.forEach((q, k) => { const d = Math.abs(q.g - g); if (d < best) { best = d; k2 = k; } }); K = k2; carry(); const i = Math.min(N - 1, Math.floor(g)), p = g - i; let s = 0; scenes[i].def.cuts.forEach((c, k) => { if (p >= c - 0.001) s = k; }); snap(scenes[i].def.poses[s]); wake(); }, state: () => ({ G, K, tw: !!tw, stops: stops.length }) };
}
