/* Gending (29 Dec 2026): a gamelan the guest plays. The names are counted into notes (A is 1, B is 2, up to 7 and round again) and the
   date needs no counting at all: Javanese notation already writes music in figures, so 12 06 2027 is a melody. The piece waits for the
   guest. Fine sand lies on a bronze plate; every note shakes it into the figure that note really makes on a round plate (Chladni's
   figures: the sand gathers where the bronze stands still), and with each right note one more letter stays behind.
   New couple: nothing to draw. The two photographs in g/ are the instrument; ALAT says where plate and keys lie in them. */
(function () {
  'use strict';
  var P = window.PAMERAN, D = P.D, $ = P.$, t = P.t, esc = P.esc, S = window.BUNYI, d = document, root = d.documentElement, B = D.bride.short, G = D.groom.short, EV = P.events();
  /* photograph width x height; plate x, y, radius of the clear bronze; keys: left edges, width, top, bottom; saron's foot; first key to last */
  var ALAT = {
    p: { src: 'g/tegak.webp', w: 720, h: 1280, c: [360, 330, 253], x: [37, 132, 226, 320, 414, 507, 600], kw: 82, y: [709, 929], kaki: 992 },
    l: { src: 'g/lebar.webp', w: 1280, h: 720, c: [836, 228, 176], x: [574, 651, 729, 808, 886, 965, 1044], kw: 66, y: [481, 643], kaki: 684 }
  };
  var A = $('#alas'), im = $('#foto'), cv = $('#pasir'), kl = $('#kilau'), g = cv.getContext('2d'), wide = null, M, sc = 1, px = 1, buf, img, KEY = [];
  for (var i = 0; i < 7; i++) (function (n) { var b = d.createElement('button'); b.type = 'button'; b.className = 'gd__b0'; b.innerHTML = '<i></i><b></b>'; $('#bilah').appendChild(b); KEY.push(b); b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (b.setPointerCapture) try { b.releasePointerCapture(e.pointerId); } catch (x) {} pukul(n + 1); }); b.addEventListener('click', function (e) { if (e.detail === 0) pukul(n + 1); }); })(i);
  function lay() {
    var w = innerWidth, h = innerHeight, l = w >= 900, x, y; if (l !== wide) { wide = l; M = ALAT[l ? 'l' : 'p']; im.src = M.src; }
    if (l) { sc = Math.max(w / M.w, h / M.h); if ((M.kaki + 14) * sc > h * 1.0 + 40 * sc) sc = Math.max(w / M.w, h / (M.kaki - 26)); x = w - M.w * sc; if (M.x[0] * sc + x < 420) x = Math.min(0, 440 - M.x[0] * sc + 0); y = Math.min(0, h - (M.kaki + 16) * sc); if (y < -26 * sc) { sc = h / (M.kaki - 10); x = w - M.w * sc; y = -26 * sc; } }
    else { sc = Math.min(w / M.w, h * (h < 720 ? .655 : .632) / (M.kaki - 34), 1); x = (w - M.w * sc) / 2; y = -34 * sc + (h < 720 ? 0 : 6); }
    A.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + M.w * sc + 'px;height:' + M.h * sc + 'px'; var r = M.c[2] * sc, st = 'left:' + (M.c[0] * sc - r) + 'px;top:' + (M.c[1] * sc - r) + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px'; cv.style.cssText = st; kl.style.cssText = st;
    var m = []; if (x > 1) m.push('linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)'); if (l && x > 0) m = ['linear-gradient(90deg,transparent,#000 12%)']; im.style.webkitMaskImage = im.style.maskImage = m.join(',');
    KEY.forEach(function (b, n) { var gap = (M.x[1] - M.x[0] - M.kw) / 2, X = M.x[n] - gap, wd = M.kw + 2 * gap, f = b.firstChild; b.style.cssText = 'left:' + X * sc + 'px;top:' + (M.y[0] - 14) * sc + 'px;width:' + wd * sc + 'px;height:' + (M.y[1] - M.y[0] + 28) * sc + 'px'; f.style.cssText = 'left:' + gap * sc + 'px;top:' + 14 * sc + 'px;width:' + M.kw * sc + 'px;height:' + (M.y[1] - M.y[0]) * sc + 'px;background:url(' + M.src + ') ' + -M.x[n] * sc + 'px ' + -M.y[0] * sc + 'px/' + M.w * sc + 'px ' + M.h * sc + 'px'; });
    var dp = Math.min(devicePixelRatio || 1, 2); px = Math.round(2 * r * Math.max(1, dp)); if (px > 900) px = 900; cv.width = cv.height = px; img = g.createImageData(px, px); buf = new Uint32Array(img.data.buffer);
    var K = $('#kartu'), foot = y + M.kaki * sc; if (l) { K.style.cssText = 'left:' + Math.max(28, Math.min(64, w * .035)) + 'px;width:' + Math.min(420, M.x[0] * sc + x - 95 - Math.max(28, w * .035)) + 'px'; } else K.style.cssText = 'max-height:' + (h - foot - 20) + 'px' + (w > 560 ? ';left:' + (w - 536) / 2 + 'px;right:' + (w - 536) / 2 + 'px' : '');
    wake();
  }

  /* ---------- the plate: which part of it stands still for each note ---------- */
  var Q = 128, FL = [];
  function J(n, x) { var s = 0, k, N = 40; for (k = 0; k < N; k++) { var a = Math.PI * (k + .5) / N; s += Math.cos(n * a - x * Math.sin(a)); } return s / N; }
  function field(m) {   /* sum of [n, k, weight, turn]: cos(n angle) J_n(k r) */
    var u = new Float32Array(Q * Q), T = m.map(function (o) { var a = []; for (var i = 0; i <= 200; i++) a.push(J(o[0], o[1] * i / 200 * 1.05)); return a; }), top = 0, i, j; for (j = 0; j < Q; j++) for (i = 0; i < Q; i++) { var x = (i + .5) / Q * 2 - 1, y = (j + .5) / Q * 2 - 1, r = Math.hypot(x, y), a = Math.atan2(y, x), s = 0; m.forEach(function (o, k) { s += o[2] * Math.cos(o[0] * (a + o[3])) * T[k][Math.min(200, Math.round(r / 1.05 * 200))]; }); u[j * Q + i] = s; if (r < 1) top = Math.max(top, Math.abs(s)); } for (i = 0; i < u.length; i++) u[i] = Math.min(1, Math.abs(u[i]) / top * 1.7); return u;
  }
  var PI = Math.PI; FL = [[[4, 9.3, 1, 0]], [[6, 11.7, 1, PI / 12], [0, 8.6, .25, 0]], [[3, 13, 1, PI / 6], [9, 13.6, .7, PI / 18]], [[8, 13.9, 1, 0], [0, 11.8, .5, 0]], [[5, 15.7, 1, PI / 10], [10, 15.6, .8, 0]], [[6, 16.6, 1, 0], [12, 17.4, .9, PI / 12]], [[8, 19.4, 1, PI / 8], [0, 14.9, .55, 0], [16, 20, .7, 0]]].map(field);

  /* ---------- the sand ---------- */
  var N = innerWidth < 900 ? 9000 : 13000, X = new Float32Array(N), Y = new Float32Array(N), TX = new Float32Array(N), TY = new Float32Array(N), ON = new Uint8Array(N), COL = new Uint32Array(N), nada = 0, amp = 0, T = 0, HURUF = [], hadir = 0;
  for (i = 0; i < N; i++) { var a0 = Math.random() * 6.2832, r0 = Math.sqrt(Math.random()) * .97, c0 = .8 + Math.random() * .2, w0 = Math.random(); X[i] = r0 * Math.cos(a0); Y[i] = r0 * Math.sin(a0); COL[i] = 0xFF000000 | Math.round((150 + 55 * w0) * c0) << 16 | Math.round((214 + 20 * w0) * c0) << 8 | Math.round(250 * c0); }
  /* the word: every letter gets grains by how much of it there is; the rest wait for the rim */
  function tulis(lines, isi) {
    var c = d.createElement('canvas'), q = 420, k = c.getContext('2d', { willReadFrequently: true }), n = lines.length, fs = 200, L = [], i, l; c.width = c.height = q; k.textAlign = 'left'; k.textBaseline = 'alphabetic';
    function font() { k.font = fs + 'px Yeseva,Georgia,serif'; } for (;;) { font(); var lh = fs * 1.04, ok = true; for (l = 0; l < n; l++) { var y = (l - (n - 1) / 2) * lh, e = Math.max(Math.abs(y - fs * .42), Math.abs(y + fs * .42)), half = Math.sqrt(Math.max(0, Math.pow(q * .415, 2) - e * e)); if (k.measureText(lines[l]).width / 2 > half) ok = false; } if (ok || fs < 26) break; fs -= 5; }
    HURUF = []; var total = 0; lines.forEach(function (s, l) { var x = q / 2 - k.measureText(s).width / 2, y = q / 2 + (l - (n - 1) / 2) * lh + fs * .34; for (i = 0; i < s.length; i++) { var ch = s[i], wd = k.measureText(s.slice(0, i + 1)).width, x0 = q / 2 - k.measureText(s).width / 2 + k.measureText(s.slice(0, i)).width; if (ch === ' ') continue; k.clearRect(0, 0, q, q); k.fillText(ch, x0, y); var dt = k.getImageData(0, 0, q, q).data, pts = [], z; for (z = 3; z < dt.length; z += 4) if (dt[z] > 120) { var p = (z - 3) / 4; pts.push(p); } HURUF.push({ ch: ch, pts: pts, n: 0 }); total += pts.length; } });
    var ord = []; for (i = 0; i < N; i++) ord.push(i); for (i = N - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), s = ord[i]; ord[i] = ord[j]; ord[j] = s; } var at = 0, use = Math.min(N * .74, total * .9);
    HURUF.forEach(function (h) { var m = Math.round(use * h.pts.length / total); h.a = at; for (i = 0; i < m && at < N; i++, at++) { var p = h.pts[Math.floor(Math.random() * h.pts.length)], o = ord[at]; TX[o] = ((p % q + Math.random()) / q) * 2 - 1; TY[o] = ((Math.floor(p / q) + Math.random()) / q) * 2 - 1; } h.b = at; h.pts = null; });
    HURUF.ord = ord; HURUF.sisa = at; for (; at < N; at++) { var w = ord[at]; var a = Math.random() * 6.2832, u = Math.random(), r = .905 + .042 * Math.cos(a * 18) + (Math.random() - .5) * .012; if (u > .6) r = .905 - .042 * Math.cos(a * 18) + (Math.random() - .5) * .012; if (u > .92) r = .975 - Math.random() * .008; TX[w] = r * Math.cos(a); TY[w] = r * Math.sin(a); }
    ON.fill(0); hadir = 0; if (isi) while (hadir < HURUF.length) huruf(); 
  }
  function huruf() { var h = HURUF[hadir]; if (!h) return; for (var i = h.a; i < h.b; i++) ON[HURUF.ord[i]] = 1; hadir++; if (hadir === HURUF.length) for (i = HURUF.sisa; i < N; i++) ON[HURUF.ord[i]] = 1; }
  function lepas() { ON.fill(0); HURUF = []; hadir = 0; }
  function sim(dt) {
    var f = FL[nada], s = dt * 60, A1 = amp * .075 * s, k = 1 - Math.pow(.86, s), i, n; amp *= Math.pow(.972, s);
    for (i = 0; i < N; i++) {
      var x = X[i], y = Y[i];
      if (ON[i]) { var ex = TX[i] - x, ey = TY[i] - y, e = ex * ex + ey * ey; if (e > 1e-7) { x += ex * k * (.35 + (i % 7) * .1); y += ey * k * (.35 + (i % 7) * .1); if (e > .004) { x += (Math.random() - .5) * .02; y += (Math.random() - .5) * .02; } } if (amp > .25) { x += (Math.random() - .5) * amp * .012; y += (Math.random() - .5) * amp * .012; } }
      else if (amp > .012) {
        var gx = (x + 1) * Q / 2 | 0, gy = (y + 1) * Q / 2 | 0; gx = gx < 1 ? 1 : gx > Q - 2 ? Q - 2 : gx; gy = gy < 1 ? 1 : gy > Q - 2 ? Q - 2 : gy; n = gy * Q + gx; var u = f[n]; x += (Math.random() - .5) * A1 * u - (f[n + 1] - f[n - 1]) * A1 * .16; y += (Math.random() - .5) * A1 * u - (f[n + Q] - f[n - Q]) * A1 * .16;
        var r = x * x + y * y; if (r > .955) { r = Math.sqrt(r); x *= .965 / r; y *= .965 / r; }
      }
      X[i] = x; Y[i] = y;
    }
  }
  function draw() {
    buf.fill(0); var h = px / 2, i, z = px > 520 ? 2 : 1, SH = 0x8C05080F; for (i = 0; i < N; i++) { var x = (X[i] + 1) * h | 0, y = (Y[i] + 1) * h | 0; if (x < 0 || y < 0 || x > px - 5 || y > px - 5) continue; var p = (y + z) * px + x + z; if (!buf[p]) buf[p] = SH; if (z > 1) { if (!buf[p + 1]) buf[p + 1] = SH; if (!buf[p + px]) buf[p + px] = SH; } }
    for (i = 0; i < N; i++) { x = (X[i] + 1) * h | 0; y = (Y[i] + 1) * h | 0; if (x < 0 || y < 0 || x > px - 5 || y > px - 5) continue; p = y * px + x; var c = COL[i]; buf[p] = c; if (z > 1) { buf[p + 1] = c; if (i & 1) buf[p + px] = c; if (i & 2) buf[p + px + 1] = c; } } g.putImageData(img, 0, 0);
  }
  var raf = 0, prev = 0, diam = 0;
  function frame(n) { raf = 0; var dt = Math.min(.05, (n - prev) / 1000 || .016); prev = n; T += dt; sim(dt); draw(); kl.style.opacity = Math.min(1, amp * .9).toFixed(2); diam += dt; if (amp > .012 || diam < 2.2) wake(); else kl.style.opacity = 0; }
  function wake() { if (!raf && !d.hidden) { raf = requestAnimationFrame(frame); } }
  function goyang(n, a) { nada = (n - 1) % 7; amp = Math.min(1.25, amp * .4 + a); diam = 0; if (P.still) { for (var i = 0; i < 90; i++) sim(1 / 60); amp = 0; } wake(); }
  d.addEventListener('visibilitychange', function () { prev = performance.now(); wake(); });
  /* a finger through the sand */
  var geser = null; cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); geser = 1; sapu(e); }); cv.addEventListener('pointermove', function (e) { if (geser) sapu(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { geser = null; }); });
  function sapu(e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1, i; for (i = 0; i < N; i++) { var a = X[i] - x, b = Y[i] - y, q = a * a + b * b; if (q < .014) { q = Math.sqrt(q) || .01; var m = .118 / q; X[i] = x + a * m + (Math.random() - .5) * .02; Y[i] = y + b * m + (Math.random() - .5) * .02; } } diam = ON[0] || hadir ? 0 : 1.6; wake(); }

  /* ---------- the piece ---------- */
  function nd(ch) { if (/\d/.test(ch)) return +ch ? (+ch - 1) % 7 + 1 : 0; var c = ch.normalize('NFD').toUpperCase().charCodeAt(0) - 65; return c >= 0 && c < 26 ? c % 7 + 1 : 0; }
  var TGL = [D.date.slice(8, 10) + '.' + D.date.slice(5, 7), D.date.slice(0, 4)], page = 0, siap = [0, 0, 0, 0, 0, 0], sendiri = 0, jadwal = [];
  function baris(s, max) { var w = s.trim().split(/\s+/), L = [''], m = Math.max(max || 8, Math.max.apply(0, w.map(function (x) { return x.length; }))); w.forEach(function (x) { var l = L.length - 1; if (L[l] && (L[l] + ' ' + x).length > m) L.push(x); else L[l] = (L[l] ? L[l] + ' ' : '') + x; }); return L; }
  function jam() { return ((D.events || [])[0] || { start: '09:00' }).start.replace(':', '.'); }
  function kata(n) { return n === 1 ? baris(B, 9) : n === 2 ? baris(G, 9) : n === 3 ? TGL : n === 4 ? [jam()] : n === 5 ? baris(P.guest || t('Untuk Anda', 'For you'), 10).slice(0, 4) : null; }
  function giliran() { return page > 0 && page < 4 && !siap[page] && HURUF[hadir] ? HURUF[hadir] : null; }
  function tanda() { var h = giliran(), n = h ? nd(h.ch) : 0; KEY.forEach(function (b, i) { b.classList.toggle('is-giliran', n === i + 1); b.lastChild.textContent = n === i + 1 ? h.ch : i + 1; b.setAttribute('aria-label', t('Nada ', 'Note ') + (i + 1) + (n === i + 1 ? ', ' + h.ch : '')); }); }
  function kena(n) { var b = KEY[n - 1]; b.classList.remove('is-pukul'); void b.offsetWidth; b.classList.add('is-pukul'); }
  function pukul(n) {
    if (!S.on() && !bunyi.off) bunyi(true); S.key(n); kena(n); var h = giliran(); if (h && nd(h.ch) === n) { huruf(); S.low(n); if (hadir % 4 === 0) S.kenong(n); goyang(n, .75); lewat(); tanda(); if (!giliran()) selesai(); } else goyang(n, h ? .6 : 1);
  }
  /* figures with no note (0, a full stop) pass by themselves, as a rest does */
  function lewat() { while (hadir < HURUF.length && !nd(HURUF[hadir].ch)) { if (HURUF[hadir].ch === '0') S.gong(S.now() + .3, true); huruf(); } }
  function selesai() { siap[page] = 1; sendiri = 0; S.gong(S.now() + .25); setTimeout(function () { if (page > 0 && page < 4) say(); }, P.still ? 0 : 900); }
  function auto() { if (sendiri) return; sendiri = 1; if (!S.on() && !bunyi.off) bunyi(true); (function f() { if (!sendiri) return; var h = giliran(); if (!h) { sendiri = 0; return; } pukul(nd(h.ch)); jadwal.push(setTimeout(f, P.still ? 0 : 560)); })(); }
  function berhenti() { sendiri = 0; jadwal.forEach(clearTimeout); jadwal = []; }
  /* the whole piece: names and date as the slow melody, everything else worked out from it */
  function main(seq, bpm, loop, each) {
    var i = 0, bt = 60 / bpm; (function f() { var n = seq[i % seq.length], z = seq[(i + 1) % seq.length] || n, a = S.now() + .03; if (n) { S.key(n, a, .8); S.low(n, a); kena(n); goyang(n, .55); S.high(n, a + bt / 2); S.high(z || n || 1, a + bt * .75); } else if (z) S.high(z, a + bt / 2); S.drum(a, i % 4 !== 0); if (i % 8 === 7) S.kenong(n || z || 1, a); if (i % 8 === 3) S.gong(a, true); if (i % 16 === 15) S.gong(a); if (each) each(i); i++; if (i < loop) jadwal.push(setTimeout(f, bt * 1000)); else S.gong(S.now() + bt); })();
  }
  function balungan() { var s = []; [B, G, TGL.join('').replace('.', '')].forEach(function (w) { var q = w.replace(/[^A-Za-z0-9\u00C0-\u024F]/g, '').split('').map(nd); while (q.length % 4) q.push(0); s = s.concat(q); }); while (s.length % 16) s = s.concat(s.slice(-4)); return s; }

  /* ---------- the words ---------- */
  function btn(l, m, c) { return '<button type="button" ' + (c ? 'class="' + c + '" ' : '') + m + '>' + esc(l) + '</button>'; }
  function isi(n) {
    var bantu = '<div class="gd__tombol">' + btn(t('Mainkan untuk saya', 'Play it for me'), 'data-auto') + '</div>', h;
    if (n === 0) return '<h1>' + esc(B) + ' &amp; ' + esc(G) + '</h1><p>' + t('Undangan ini berbunyi kalau ', 'This invitation sounds when ') + '<b>' + esc(P.guest || t('Anda', 'you')) + '</b>' + t(' yang memainkannya. Nama kami sudah dihitung menjadi nada.', P.guest ? ' plays it. Our names have been counted into notes.' : ' play it. Our names have been counted into notes.') + '</p><div class="gd__tombol">' + btn(t('Mulai bermain', 'Start playing'), 'data-mulai', 'utama') + '</div>';
    if (n === 1 || n === 2) { var W = n === 1 ? D.bride : D.groom; if (!siap[n]) return '<h2>' + t('Bunyikan nama ', 'Sound the name ') + esc(W.short) + '</h2><p>' + t('Ketuk bilah yang menyala. Lagunya menunggu Anda.', 'Tap the glowing key. The tune waits for you.') + '</p>' + bantu; return '<h2>' + esc(W.full) + '</h2><p>' + esc(P.two(W.parents)) + '</p>' + (/^laras$/i.test(W.short) ? '<p>' + t('Dalam gamelan, laras berarti tangga nada.', 'In gamelan, laras means the scale itself.') + '</p>' : ''); }
    if (n === 3) { if (!siap[3]) return '<h2>' + t('Tanggal kami sebuah lagu', 'Our date is a tune') + '</h2><p>' + t('Notasi gamelan ditulis dengan angka. Mainkan ' + TGL.join('.') + ', nol berarti diam.', 'Gamelan is written in figures. Play ' + TGL.join('.') + '; a zero is a rest.') + '</p>' + bantu; return '<h2>' + esc(P.day()) + '</h2><p>' + t('Sekarang lagunya lengkap. Lanjut untuk mendengar semuanya bersama gong.', 'The tune is complete. Go on to hear all of it, with the gong.') + '</p>'; }
    if (n === 4) { h = '<h2>' + t('Gending kami', 'Our piece') + '</h2>'; EV.forEach(function (e, i) { var nx = EV[i + 1], same = nx && nx.place === e.place && nx.address === e.address; h += (i && EV[i - 1].place === e.place && EV[i - 1].address === e.address ? '<br>' : '<p>') + '<b>' + esc(e.title) + '</b>, ' + esc(e.time) + (same ? '' : '<br>' + esc(e.place) + (e.address ? ', ' + esc(e.address) : '') + '</p>'); }); return h + '<div class="gd__tombol">' + (EV[0] && EV[0].map ? '<a class="utama" href="' + esc(EV[0].map) + '" target="_blank" rel="noopener">' + t('Buka peta', 'Open the map') + '</a>' : '') + '<a href="' + esc(P.calendar()) + '" target="_blank" rel="noopener">' + t('Simpan tanggal', 'Save the date') + '</a></div>'; }
    return '<h2>' + t('Nama Anda juga bernada', 'Your name has a tune too') + '</h2><p class="hias">' + t('Gamelan tidak pernah dimainkan sendirian. Datanglah.', 'Gamelan is never played alone. Do come.') + '</p><div class="gd__tombol">' + btn(t('Jawab undangan', 'Answer'), 'data-buka="jawab"', 'utama') + btn(t('Ucapan', 'Wishes'), 'data-buka="ucapan"') + btn(t('Tanda kasih', 'A gift'), 'data-buka="kado"') + (P.sample ? '<a href="' + esc(P.order('Gending')) + '" target="_blank" rel="noopener">' + t('Pesan gending kami', 'Order our own piece') + '</a>' : '') + '</div>';
  }
  function say() { var e = $('#kata'); e.innerHTML = isi(page); e.scrollTop = 0; e.classList.remove('is-ganti'); $('#nav').hidden = page === 0; $('#hal').textContent = page + ' / 5'; $('#mundur').textContent = t('Kembali', 'Back'); $('#maju').textContent = page === 5 ? t('Ulangi', 'Again') : t('Lanjut', 'Next'); tanda(); }
  function go(n) {
    berhenti(); page = Math.max(0, Math.min(5, n)); var k = kata(page); if (!k) { lepas(); siap = [0, 0, 0, 0, 0, 0]; goyang(3, 1); }
    else if (page < 4) { tulis(k, siap[page]); if (!siap[page]) lewat(); goyang(1 + page, .5); }
    else if (page === 4) { tulis(k); main(balungan(), 104, balungan().length * 2, function (i) { if (i === 11) { while (hadir < HURUF.length) huruf(); } }); }
    else { tulis(k); var q = HURUF.map(function (h) { return nd(h.ch) || 1; }); main(q, q.length > 12 ? 260 : 190, q.length, function () { huruf(); }); if (P.still) while (hadir < HURUF.length) huruf(); }
    $('#kata').classList.add('is-ganti'); setTimeout(say, P.still ? 0 : 240); if (P.still) goyang(1 + page, .3);
  }
  function bunyi(v) { var ok = v ? S.start() : (S.stop(), false); $('#bunyi').setAttribute('aria-pressed', !!ok); }
  $('#bunyi').onclick = function () { var v = !S.on(); bunyi.off = !v; bunyi(v); };
  $('#kartu').addEventListener('click', function (e) { if (e.target.closest('[data-mulai]')) { if (!bunyi.off) bunyi(true); S.gong(); go(1); } if (e.target.closest('[data-auto]')) auto(); });
  $('#maju').onclick = function () { if (page > 0 && page < 4 && !siap[page]) siap[page] = 1; go(page === 5 ? 0 : page + 1); }; $('#mundur').onclick = function () { go(page - 1); };
  $('#bahasa').onclick = function () { P.setLang(root.lang === 'en' ? 'id' : 'en'); };
  d.addEventListener('keydown', function (e) { if (d.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.key >= '1' && e.key <= '7' && !e.repeat) pukul(+e.key); if (e.key === 'ArrowRight') $('#maju').click(); if (e.key === 'ArrowLeft') go(page - 1); });
  function tools() { $('#bunyi').textContent = t('Bunyi', 'Sound'); $('#bahasa').textContent = root.lang === 'en' ? 'ID' : 'EN'; $('#bahasa').setAttribute('aria-label', t('Switch to English', 'Ganti ke bahasa Indonesia')); $('#bilah').setAttribute('aria-label', t('Saron, tujuh bilah', 'Saron, seven keys')); cv.setAttribute('aria-label', t('Pasir di atas perunggu', 'Sand on bronze')); }
  P.onLang(function () { EV = P.events(); tools(); say(); });
  P.build(); tools(); say(); lay(); addEventListener('resize', lay); goyang(3, 1); if (d.fonts && d.fonts.load) d.fonts.load('100px Yeseva', 'Laras 12.06').then(function () { if (page && page < 6 && kata(page)) tulis(kata(page), siap[page]); }, function () {});
  window.GENDING = { go: go, pukul: pukul, auto: auto, at: function (n, done) { siap[n] = done ? 1 : 0; go(n); berhenti(); if (done) while (hadir < HURUF.length) huruf(); goyang(3, .4); wake(); }, goyang: goyang, state: function () { var h = giliran(); return { page: page, siap: siap.join(''), hadir: hadir, n: HURUF.length, giliran: h && nd(h.ch), amp: +amp.toFixed(2), bal: balungan().join('') }; } };
})();
