/* Buku Berdiri (28 Dec 2026): a pop-up book that folds the way a paper one does.
   The spine lies along x. The lower page is flat, the upper page stands at an angle; every cut-out is glued to the lower page
   at a distance `a` from the spine and tied to the upper page, so it always stays parallel to that page: closed, everything
   lies flat; open, everything stands. Turning lifts the lower page up, which folds the old scene and raises the new one with
   the same movement. Nothing is played back, so a finger can stop half-way or fold it shut again.
   HAL holds the pages. For a new couple: their two paper dolls, scooter and boat (g/mempelai1, g/mempelai2, g/skuter, g/perahu)
   and any scene that should be theirs; a piece is a WebP with its foot on the lower edge, and RASIO holds height / width. */
import * as T from '../../../assets/jalan/three.module.min.js';
const P = window.PAMERAN, D = P.D, $ = P.$, t = P.t, esc = P.esc, d = document, root = d.documentElement;
const B = D.bride.short, G = D.groom.short, TH = 108 * Math.PI / 180, STORY = (D.story || []).slice(0, 4);
const RASIO = { gapura: .7989, rimbun: .3975, bunga: .249, mempelai1: 2.9, mempelai2: 3.1203, skuter: .8436, perahu: .9847, joglo: .5352, janur: .4033, kursi: .1719, kota: .3525, pohon: .3291, trotoar: .1582, ombak1: .2598, ombak2: .2324, ombak3: .209, paus: .598, pulau: .748, umbul: .3213, meja: .4375, kue: 1.2739, balon: 1.1537 };
const SRC = { gapura: 'g/gapura.webp', rimbun: 'g/rimbun.webp', bunga: 'g/bunga.webp', mempelai1: 'g/mempelai1.webp', mempelai2: 'g/mempelai2.webp', skuter: 'g/skuter.webp', perahu: 'g/perahu.webp', joglo: 'g/joglo.webp', janur: 'g/janur.webp', kursi: 'g/kursi.webp', kota: 'g/kota.webp', pohon: 'g/pohon.webp', trotoar: 'g/trotoar.webp', ombak1: 'g/ombak1.webp', ombak2: 'g/ombak2.webp', ombak3: 'g/ombak3.webp', paus: 'g/paus.webp', pulau: 'g/pulau.webp', umbul: 'g/umbul.webp', meja: 'g/meja.webp', kue: 'g/kue.webp', balon: 'g/balon.webp', l1: 'g/l1.webp', l2: 'g/l2.webp', l3: 'g/l3.webp', l4: 'g/l4.webp', l5: 'g/l5.webp', sampul: 'g/sampul.webp' };
const mix = (a, b, x) => a + (b - a) * x, soft = x => x * x * (3 - 2 * x);
function clock(x) { const e = D.events || [], m = s => +s.slice(0, 2) * 60 + +s.slice(3); if (!e.length) return ''; const a = m(e[0].start), z = m(e[e.length - 1].end || e[e.length - 1].start), n = Math.round(mix(a, z, x) / 15) * 15; return String(Math.floor(n / 60)).padStart(2, '0') + '.' + String(n % 60).padStart(2, '0'); }
const part = x => Math.min(STORY.length - 1, Math.floor(x * STORY.length));
/* k: piece, w: width, x: middle, a: distance from the spine, y: height of its foot, s: what the tab does with it.
   say: words cut out of paper, c: their colour. rock: sways by itself. */
const HAL = [
  { back: 'l1', floor: '#A9C6A4', L: [{ say: () => B + ' & ' + G, c: '#C24A3F', w: .84, a: .05, y: .74 }, { k: 'rimbun', w: .97, a: .2 }, { k: 'gapura', w: .62, a: .36 }, { k: 'mempelai1', w: .118, a: .5, s: x => ({ x: mix(-.37, -.072, x) }) }, { k: 'mempelai2', w: .112, a: .53, s: x => ({ x: mix(.37, .068, x) }) }, { k: 'bunga', w: .97, a: .74 }] },
  { back: 'l3', floor: '#C9B796', L: [{ say: x => STORY.length ? P.two(STORY[part(x)].when) : B + ' & ' + G, c: '#E9A13B', w: .5, a: .05, y: .66 }, { k: 'kota', w: .97, a: .18 }, { k: 'pohon', w: .97, a: .38 }, { k: 'skuter', w: .27, a: .56, y: .01, s: x => ({ x: mix(-.36, .36, x), r: Math.sin(x * 60) * .025 }) }, { k: 'trotoar', w: .97, a: .74 }] },
  { back: 'l2', floor: '#D9A766', L: [{ sun: 1, w: .36, a: .07, s: x => ({ x: mix(-.27, .24, x), y: .06 + .34 * Math.sin(Math.PI * mix(.16, .7, x)) }) }, { say: x => clock(x), c: '#17383B', w: .42, a: .12, y: .76 }, { k: 'joglo', w: .8, a: .26 }, { k: 'janur', w: .97, a: .5 }, { k: 'kursi', w: .97, a: .74 }] },
  { back: 'l4', floor: '#4FA7A8', L: [{ say: () => P.left().d ? P.left().d + ' ' + t('hari lagi', P.left().d === 1 ? 'day to go' : 'days to go') : t('Hari ini', 'Today'), c: '#C24A3F', w: .8, a: .05, y: .72 }, { k: 'ombak1', w: .97, a: .18, rock: .012 }, { k: 'pulau', w: .33, x: .3, a: .3, y: .04 }, { k: 'perahu', w: .32, a: .4, y: .05, rock: .05, s: x => ({ x: mix(-.33, .02, x) }) }, { k: 'ombak2', w: .97, a: .5, rock: -.014 }, { k: 'paus', w: .34, x: -.22, a: .62, s: x => ({ y: mix(-.3, .08, soft(Math.min(1, x * 1.5))) }) }, { k: 'ombak3', w: .97, a: .76, rock: .01 }] },
  { back: 'l5', floor: '#8C5470', L: [{ k: 'umbul', w: .86, a: .06, y: .66 }, { k: 'balon', w: .27, a: .16, s: x => ({ x: -.31, y: mix(.1, .5, x), r: Math.sin(x * 9) * .05 }) }, { k: 'balon', w: .22, a: .2, s: x => ({ x: .32, y: mix(.04, .58, x), r: -Math.sin(x * 8) * .05 }) }, { k: 'kue', w: .27, a: .36, y: .06 }, { k: 'mempelai1', w: .108, x: -.24, a: .44, s: x => ({ x: -.24, r: Math.sin(x * 26) * .09 }) }, { k: 'mempelai2', w: .102, x: .24, a: .44, s: x => ({ x: .24, r: -Math.sin(x * 26) * .09 }) }, { k: 'meja', w: .82, a: .64 }] }
];

/* ---------- a paper sound and a music box that the tab turns ---------- */
const BOX = (() => {
  const A = window.AudioContext || window.webkitAudioContext, N = [78, 76, 74, 73, 71, 69, 71, 73, 74, 73, 71, 69, 67, 66, 67, 64]; let c, on = false, i = 0;   /* the falling line of Pachelbel's canon */
  function start() { if (!A) return false; c = c || new A(); c.resume(); return on = true; }
  function ding(m, v, w) { const s = c.currentTime + .01 + (w || 0), f = 440 * Math.pow(2, (m - 69) / 12); [[1, 1, 1.6], [2.76, .22, .5], [5.4, .08, .2]].forEach(p => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * p[0]; g.gain.setValueAtTime(v * p[1], s); g.gain.exponentialRampToValueAtTime(.0001, s + p[2]); o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + p[2]); }); }
  function paper(v, len) { if (!on) return; const n = c.sampleRate * len, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let k = 0; k < n; k++) x[k] = (Math.random() * 2 - 1) * Math.sin(Math.PI * k / n) * (.35 + .65 * Math.random()); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .5; g.gain.value = v; s.buffer = b; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); }
  return { start, stop() { on = false; if (c) c.suspend(); }, on: () => on, paper, note() { if (on) ding(N[i++ % N.length], .16); }, chord() { if (on) [62, 69, 74, 78].forEach((m, k) => ding(m, .1, .25 + k * .09)); } };
})();

/* ---------- the stage ---------- */
let R, S, C, lamp, spreads = [], cover, block, dirty = 0;
const cv = $('#meja'), aniso = 4;
let at = 0, k = 0, goal = null, tab = [0, 0, 0, 0, 0, 0], tabGoal = null, wob = 0, clockT = 0, raf = 0, prev = 0, hinted = {};
function canvasTex(w, h, f) { const c = d.createElement('canvas'); c.width = w; c.height = h; const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = aniso; x.redo = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); f(g, w, h); x.needsUpdate = true; }; x.redo(); return x; }
const cache = {};
function pic(n) { if (!cache[n]) { cache[n] = new T.TextureLoader().load(SRC[n], () => wake()); cache[n].colorSpace = T.SRGBColorSpace; cache[n].anisotropy = aniso; } return cache[n]; }
function words(g, w, h, s, col) {                                /* letters cut out of coloured card, each a little crooked */
  let z = h * .8; g.font = z + 'px "DM Serif"'; const need = [...s].reduce((q, c) => q + g.measureText(c).width + z * .02, 0); if (need > w * .93) { z *= w * .93 / need; g.font = z + 'px "DM Serif"'; }
  const W = [...s].map(c => g.measureText(c).width + z * .02), tot = W.reduce((a, b) => a + b, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const pass of [0, 1]) { let x = w / 2 - tot / 2; [...s].forEach((c, i) => { g.save(); g.translate(x + W[i] / 2, h / 2 + Math.sin(i * 2.3) * z * .025); g.rotate(Math.sin(i * 1.7 + 1) * .045); if (pass) { g.fillStyle = col; g.fillText(c, 0, 0); } else { g.strokeStyle = g.fillStyle = '#FFF8EA'; g.lineWidth = z * .15; g.strokeText(c, 0, 0); } g.restore(); x += W[i]; }); }
}
function sheet(w, h, map, cut, foot) { const g = new T.PlaneGeometry(w, h); g.translate(0, foot ? h / 2 : 0, 0); const m = new T.Mesh(g, new T.MeshLambertMaterial({ map, alphaTest: cut ? .5 : 0, side: cut ? T.DoubleSide : T.FrontSide })); m.castShadow = m.receiveShadow = true; return m; }
function floorTex(c, n) { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(40,20,0,.045)'; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1); } g.strokeStyle = 'rgba(255,248,234,.6)'; g.lineWidth = 3; g.strokeRect(12, 12, w - 24, h - 24); if (n) { g.lineCap = 'round'; g.strokeStyle = 'rgba(30,20,10,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(w * .14, h * .925); g.lineTo(w * .86, h * .925); g.stroke(); } }); }
function makeSpread(i) {
  const H = HAL[i], g = new T.Group(), s = { g, layers: [], built: true }; S.add(g);
  s.floor = sheet(1, 1, floorTex(H.floor, 1)); s.floor.rotation.x = -Math.PI / 2; s.floor.position.set(0, .001, .5); s.floor.castShadow = false; g.add(s.floor);
  s.back = sheet(1, 1, pic(H.back), 0, 1); s.back.castShadow = false; g.add(s.back);
  H.L.forEach((l, j) => {
    let m; if (l.k) m = sheet(l.w, l.w * RASIO[l.k], pic(l.k), 1, 1);
    else if (l.sun) m = sheet(l.w, l.w, canvasTex(512, 512, (g, w) => { g.translate(w / 2, w / 2); for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = i % 2 ? '#FFF3D6' : '#F2B33D'; g.beginPath(); g.moveTo(-26, -150); g.lineTo(0, i % 2 ? -212 : -246); g.lineTo(26, -150); g.fill(); } g.fillStyle = '#FFF3D6'; g.beginPath(); g.arc(0, 0, 164, 0, 7); g.fill(); g.fillStyle = '#F6C04E'; g.beginPath(); g.arc(0, 0, 148, 0, 7); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); }), 1, 1);
    else { l.now = null; m = sheet(l.w, l.w * .28, canvasTex(1024, 287, (g, w, h) => words(g, w, h, l.say(tab[i + 1]), l.c)), 1, 1); s.say = { l, m }; }
    const straps = []; if (!l.y && l.k && l.w > .5) [-.38, .38].forEach(q => { const b = sheet(.035, 1, null, 0, 0); b.material.color.set('#EFE3CC'); b.material.side = T.DoubleSide; b.castShadow = false; b.userData.x = q * l.w; g.add(b); straps.push(b); });
    g.add(m); s.layers.push({ l, m, straps, z: j });
  });
  s.tab = sheet(.2, .115, canvasTex(256, 147, (g, w, h) => { g.fillStyle = '#FFF8EA'; g.beginPath(); g.roundRect(0, 0, w, h, 34); g.fill(); g.fillStyle = '#C24A3F'; g.beginPath(); g.roundRect(9, 9, w - 18, h - 18, 27); g.fill(); g.strokeStyle = '#FFF8EA'; g.lineWidth = 12; g.lineCap = g.lineJoin = 'round'; [[-1, 78], [1, 178]].forEach(q => { g.beginPath(); g.moveTo(q[1] - q[0] * 14, 44); g.lineTo(q[1] + q[0] * 14, 73); g.lineTo(q[1] - q[0] * 14, 102); g.stroke(); }); }), 1); s.tab.rotation.x = -Math.PI / 2; g.add(s.tab);
  return spreads[i] = s;
}
function poseSpread(i, base, th) {
  const s = spreads[i] || makeSpread(i), on = th > .012; s.g.visible = on; if (!on) return; s.g.rotation.x = -base;
  const r = Math.PI / 2 - th, x = tab[i + 1], cy = Math.sin(th), cz = Math.cos(th);
  s.back.rotation.x = r; s.back.position.set(0, .002, 0);
  s.layers.forEach((q, j) => {
    const l = q.l, o = l.s ? l.s(x) : {}, y = (o.y == null ? l.y || 0 : o.y), a = l.a;
    q.m.rotation.set(r + (P.still ? 0 : wob * Math.sin(clockT * 17 + j * 1.3) * .05), 0, (o.r || 0) + (l.rock && !P.still ? l.rock * Math.sin(clockT * 1.5 + j) : 0));
    q.m.position.set(o.x == null ? l.x || 0 : o.x, y * cy + .003, a + y * cz);
    const h = l.k ? l.w * RASIO[l.k] * .42 : 0; q.straps.forEach(b => { b.scale.y = a; b.rotation.x = -Math.PI / 2; b.position.set(b.userData.x, h * cy, a / 2 + h * cz); });
  });
  s.tab.position.set(mix(-.36, .36, x), .008, .925); s.tab.visible = th > 1;
}
function pose() {
  const f = k * TH; spreads.forEach(s => { s.g.visible = false; });
  if (at === 0) { cover.rotation.x = -f; poseSpread(0, 0, f); } else { cover.rotation.x = -TH; poseSpread(at - 1, f, TH - f); if (k > 0 && at < HAL.length) poseSpread(at, 0, f); }
  look(at === 0 ? k : 1);
}
function look(o) {
  const w = innerWidth, h = innerHeight, l = w >= 900, box = $('#kartu').getBoundingClientRect(), L = l ? box.right + 10 : 0, bot = l ? h - 10 : o < 1 ? h * .6 : Math.max(h * .5, Math.min(h * .62, box.top - 6)), top = l ? 20 : 62, uw = w - L, uh = bot - top;
  const el = mix(66, 27, soft(o)) * Math.PI / 180, tall = mix(1.14, 1.5, o), fov = 26 * Math.PI / 180, unit = Math.min(uw / mix(1.2, 1.16, o), uh / tall), dist = h / unit / 2 / Math.tan(fov / 2);
  const ty = mix(-.02, .37, o), tz = mix(.5, .28, o); C.fov = 26; C.aspect = w / h; C.position.set(0, ty + Math.sin(el) * dist, tz + Math.cos(el) * dist); C.lookAt(0, ty, tz); C.setViewOffset(w, h, w / 2 - (L + uw / 2), h / 2 - (top + uh / 2), w, h); C.updateProjectionMatrix();
}
function init() {
  R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  S = new T.Scene(); C = new T.PerspectiveCamera(26, 1, .5, 30); S.add(new T.HemisphereLight('#FFF6E6', '#B99E78', 2.05)); lamp = new T.DirectionalLight('#FFF1D8', 2.3); lamp.position.set(-.7, 2.7, 2.4); lamp.target.position.set(0, .2, .4); lamp.castShadow = true; lamp.shadow.mapSize.set(1536, 1536); const q = lamp.shadow.camera; q.left = -.95; q.right = 1.45; q.top = 1.5; q.bottom = -1.1; q.near = .5; q.far = 6; lamp.shadow.bias = -.0012; lamp.shadow.normalBias = .004; lamp.shadow.radius = 4; S.add(lamp, lamp.target);
  const table = new T.Mesh(new T.PlaneGeometry(8, 8), new T.ShadowMaterial({ opacity: .26, color: '#4A2C08' })); table.rotation.x = -Math.PI / 2; table.position.y = -.075; table.receiveShadow = true; S.add(table);
  block = new T.Mesh(new T.BoxGeometry(.985, .06, .985), new T.MeshLambertMaterial({ map: canvasTex(64, 64, (g, w, h) => { for (let y = 0; y < h; y++) { g.fillStyle = y % 3 ? '#F3E8D0' : '#D9C9A8'; g.fillRect(0, y, w, 1); } }) })); block.position.set(0, -.031, .5); block.castShadow = block.receiveShadow = true; S.add(block);
  const cloth = new T.MeshLambertMaterial({ color: '#1F5358' }), under = new T.Mesh(new T.BoxGeometry(1.05, .014, 1.04), cloth); under.position.set(0, -.067, .5); under.castShadow = true; S.add(under);
  cover = new T.Group(); const board = new T.Mesh(new T.BoxGeometry(1.05, .014, 1.035), cloth); board.position.set(0, .0085, .5); board.castShadow = true; cover.add(board);
  const front = sheet(1.05, 1.035, canvasTex(1024, 1024, g => { const i = cache.sampulImg; if (!i) return; g.drawImage(i, 0, 0, 1024, 1024); g.fillStyle = '#5A3A16'; g.textAlign = 'center'; g.textBaseline = 'middle'; let z = 78, s = B + ' & ' + G; do { g.font = z + 'px "DM Serif"'; z -= 2; } while (g.measureText(s).width > 410 && z > 20); g.fillText(s, 517, 490); s = P.day({ day: 'numeric', month: 'long', year: 'numeric' }); g.font = '34px "DM Serif"'; g.fillText(s, 517, 568); })); front.rotation.x = -Math.PI / 2; front.position.set(0, .0165, .5); cover.add(front); cover.tex = front.material.map; S.add(cover);
  const im = new Image(); im.onload = () => { cache.sampulImg = im; cover.tex.redo(); wake(); }; im.src = SRC.sampul;
  (d.fonts && d.fonts.load ? d.fonts.load('60px "DM Serif"') : Promise.resolve()).then(() => { cover.tex.redo(); spreads.forEach(s => s && s.say && s.say.m.material.map.redo()); wake(); }, () => {});
  size(); makeSpread(0); spreads[0].g.visible = false; setTimeout(() => HAL[1].L.forEach(l => l.k && pic(l.k)), 900);
}
function size() { if (!R) return; R.setSize(innerWidth, innerHeight, false); wake(); }

/* ---------- time ---------- */
function setTab(x) { const o = tab[at], n = Math.min(1, Math.max(0, x)); tab[at] = n; if (Math.floor(o * 14) !== Math.floor(n * 14)) BOX.note(); const s = spreads[at - 1]; if (s && s.say) { const v = s.say.l.say(n); if (v !== s.say.l.now) { s.say.l.now = v; s.say.m.material.map.redo(); } } if (at === 2 && STORY.length) { const p = part(n); if (p !== +$('#kata').dataset.p) tell(2); } }
function frame(now) {
  raf = 0; const dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now; clockT += dt; let more = false;
  if (goal !== null && !drag) { const v = P.still ? 9 : (goal > k ? 1 : -1) * dt * .85; k = goal > k ? Math.min(goal, k + v) : Math.max(goal, k + v); if (P.still) k = goal; if (k === goal) land(); else more = true; }
  if (tabGoal !== null && !drag) { const o = tab[at], n = P.still ? tabGoal : o + Math.sign(tabGoal - o) * Math.min(Math.abs(tabGoal - o), dt * .32); setTab(n); if (n === tabGoal) tabGoal = null; else more = true; }
  if (wob > .004) { wob *= Math.exp(-dt * 3.2); more = true; } else wob = 0;
  pose(); R.render(S, C); if (more || drag || (at === 4 && !P.still)) wake();
}
function wake() { if (R && !raf && !d.hidden) { raf = requestAnimationFrame(frame); } }
d.addEventListener('visibilitychange', () => { prev = performance.now(); wake(); });
/* k runs from page `at` to `at + 1`; going back starts from the end of the page before */
function land() { const up = k === 1; goal = null; if (up) { at++; k = 0; } wob = up ? 1 : .5; tell(at); if (up) BOX.chord(); if (at && !hinted[at]) { hinted[at] = 1; tabGoal = at === 5 ? .7 : .42; } if (HAL[at]) HAL[at].L.forEach(l => l.k && pic(l.k)), pic(HAL[at].back); }
function turn(v) { if (goal !== null || drag || !R) { if (!R) { at = Math.min(5, Math.max(0, at + v)); tell(at); } return; } if (v > 0 && at < HAL.length) goal = 1; else if (v < 0 && at > 0) { at--; k = 1; goal = 0; } else return; tabGoal = null; $('#kata').classList.add('is-ganti'); BOX.paper(.5, .9); prev = performance.now(); wake(); }

/* ---------- the hand: up and down turns the page, sideways pulls the tab ---------- */
let drag = null;
cv.addEventListener('pointerdown', e => { if (goal !== null || !R) return; drag = { x: e.clientX, y: e.clientY, t: tab[at], ax: 0, at, v: 0, ly: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', e => {
  if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.ax) { if (Math.hypot(dx, dy) < 9) return; drag.ax = Math.abs(dx) > Math.abs(dy) && at ? 1 : 2; if (drag.ax === 2) BOX.paper(.35, .6); tabGoal = null; }
  if (drag.ax === 1) setTab(drag.t + dx / Math.min(innerWidth, 620) * 1.35);
  else { const q = -dy / (innerHeight * .42); drag.v = drag.ly - e.clientY; drag.ly = e.clientY;
    if (q >= 0) { at = drag.at; k = at < HAL.length ? Math.min(1, q) : 0; } else if (drag.at > 0) { at = drag.at - 1; k = Math.max(0, 1 + q); } else k = 0; }
  prev = performance.now() - 16; wake();
});
['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => {
  if (!drag) return; const g = drag; drag = null; if (!g.ax) { if (at === 0) turn(1); return; } if (g.ax === 2 && k > 0 && k < 1) { const fwd = Math.abs(g.v) > 3 ? g.v > 0 : k > .5; if ((fwd && at + 1 !== g.at) || (!fwd && at !== g.at)) $('#kata').classList.add('is-ganti'); goal = fwd ? 1 : 0; } else if (g.ax === 2 && k === 1) { goal = 1; } else if (g.ax === 2 && at !== g.at) { goal = 0; } prev = performance.now(); wake();
}));

/* ---------- the words ---------- */
const btn = (l, m) => '<button type="button" ' + m + '>' + esc(l) + '</button>';
function page(n) {
  const EV = P.events(), who = P.guest;
  if (n === 0) return '<h1>' + esc(B) + ' &amp; ' + esc(G) + '</h1><p>' + (who ? t('Buku ini untuk ', 'This book is for ') + '<b>' + esc(who) + '</b>. ' : '') + t('Dorong sampulnya ke atas.', 'Push the cover up.') + '</p><div class="bb__tombol"><button type="button" class="utama" data-mulai>' + t('Buka bukunya', 'Open the book') + '</button></div>';
  if (n === 1) return '<h2>' + t('Tarik lidah merahnya', 'Pull the red tab') + '</h2><p><b>' + esc(D.bride.full) + '</b><br>' + esc(P.two(D.bride.parents)) + '</p><p><b>' + esc(D.groom.full) + '</b><br>' + esc(P.two(D.groom.parents)) + '</p>';
  if (n === 2) { const s = STORY[part(tab[2])]; return s ? '<h2>' + esc(P.two(s.title)) + '</h2><p>' + esc(P.two(s.text)) + '</p><p>' + t('Tarik lidahnya, skuternya jalan ke tahun berikutnya.', 'Pull the tab and the scooter rides on to the next year.') + '</p>' : '<h2>' + t('Jalan yang sama', 'The same road') + '</h2><p>' + t('Tarik lidahnya untuk menjalankan skuter.', 'Pull the tab to ride.') + '</p>'; }
  if (n === 3) return '<h2>' + esc(P.day()) + '</h2>' + EV.map((e, i) => { const w = e.place + (e.address ? ', ' + e.address : ''), n = EV[i + 1], same = n && n.place === e.place && n.address === e.address; return (i && EV[i - 1].place === e.place ? '' : '<p>') + '<b>' + esc(e.title) + '</b>, ' + esc(e.time) + '<br>' + (same ? '' : esc(w) + '</p>'); }).join('') + '<div class="bb__tombol">' + (EV[0] && EV[0].map ? '<a href="' + esc(EV[0].map) + '" target="_blank" rel="noopener">' + t('Buka peta', 'Open the map') + '</a>' : '') + '<a href="' + esc(P.calendar()) + '" target="_blank" rel="noopener">' + t('Simpan tanggal', 'Save the date') + '</a></div>';
  if (n === 4) return '<h2>' + t('Sedikit lagi berlabuh', 'Nearly ashore') + '</h2><p>' + t('Tarik lidahnya, antar kami sampai ke pulau. Ada yang ikut mengawal dari bawah.', 'Pull the tab and bring us to the island. Someone is keeping watch from below.') + '</p>';
  return '<h2>' + t('Kursi Anda sudah kami siapkan', 'We have kept a seat for you') + '</h2><div class="bb__tombol"><button type="button" class="utama" data-buka="jawab">' + t('Jawab undangan', 'Answer') + '</button>' + btn(t('Ucapan', 'Wishes'), 'data-buka="ucapan"') + btn(t('Tanda kasih', 'A gift'), 'data-buka="kado"') + (P.sample ? '<a href="' + esc(P.order('Buku Berdiri')) + '" target="_blank" rel="noopener">' + t('Pesan buku kami', 'Order our own book') + '</a>' : '') + '</div>';
}
function tell(n) { const q = $('#kata'); q.dataset.p = part(tab[2]); q.innerHTML = page(n); q.scrollTop = 0; q.classList.remove('is-ganti'); $('#nav').hidden = n === 0; $('#hal').textContent = n + ' / ' + HAL.length; $('#mundur').textContent = t('Kembali', 'Back'); $('#maju').textContent = t('Balik', 'Turn'); $('#maju').hidden = n === HAL.length; wake(); }
function sound(v) { const ok = v ? BOX.start() : (BOX.stop(), false); $('#bunyi').setAttribute('aria-pressed', !!ok); }
$('#kartu').addEventListener('click', e => { if (e.target.closest('[data-mulai]')) { if (!BOX.on()) sound(true); turn(1); } });
$('#maju').onclick = () => turn(1); $('#mundur').onclick = () => turn(-1); $('#bunyi').onclick = () => sound(!BOX.on()); $('#bahasa').onclick = () => P.setLang(P.lang() === 'en' ? 'id' : 'en');
d.addEventListener('keydown', e => { if (d.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowUp' || e.key === 'PageDown') turn(1); else if (e.key === 'ArrowDown' || e.key === 'PageUp') turn(-1); else if (at && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { tabGoal = null; setTab(tab[at] + (e.key === 'ArrowRight' ? .07 : -.07)); wake(); } else return; e.preventDefault(); });
let wheel = 0; cv.addEventListener('wheel', e => { e.preventDefault(); const n = performance.now(); if (n - wheel < 240) { wheel = n; return; } wheel = n; if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) turn(e.deltaY > 0 ? 1 : -1); }, { passive: false });
function tools() { $('#bunyi').textContent = t('Bunyi', 'Sound'); $('#bahasa').textContent = P.lang() === 'en' ? 'ID' : 'EN'; $('#bahasa').setAttribute('aria-label', t('Switch to English', 'Ganti ke bahasa Indonesia')); }
P.onLang(() => { tools(); tell(at); if (R) { cover.tex.redo(); spreads.forEach(s => s && s.say && s.say.m.material.map.redo()); } });

P.build(); tools(); tell(0);
try { init(); } catch (e) { console.error(e); R = null; root.classList.add('tanpa-gl'); }
addEventListener('resize', size);
window.BUKU = { set(n, q, x) { at = n; k = q || 0; goal = null; tabGoal = null; wob = 0; for (let i = 1; i <= n; i++) hinted[i] = 1; tell(n); if (x != null) setTab(x); wake(); }, state: () => ({ at, k, goal, tab: tab[at], n: R && R.info.render.triangles }) };
