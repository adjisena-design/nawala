/* The seven scenes of Dinda's day, in 3D. Each is built from the kit in inti.js and returns play(p, t, az, A):
   p plays the scene, t is seconds, az is the camera's angle (for things that turn to face the viewer), A takes the points labels hang on. */
import * as K from "./inti.js?v=1";
const { THREE, C, P, key, within, clamp, sm, fly, tr, part, at, B, Cy, mat, goldM, canvasTex, flat, photo, picture, cover, person, stride, sit, turnTo, ball, bloom, pot, slab, carpet, table, stand, pelaminan, gate, screen, sofa, lamp, callout, dashed, setLine, worldOf, letter, drawQR, tick, INK, PINK, SOFT, F, FD, mini, confetti, motes, lights, flashes, burst, edges, mark } = K;
const WEB = "", HALF = Math.PI / 2, FACE = Math.PI / 4;
const sampul = picture("img/sampul.webp"), jepret = picture("img/tamu-pelaminan.webp");
const lift = (r, f, i = 1) => { r.arms[i].rotation.z = f * 1.45; r.arms[i].rotation.x = (i ? -1 : 1) * f * 0.35; };
const dinda = (root) => { const r = person(P.dinda); r.hold = true; root.add(r.g); return r; };
const paper = (g, w, h, c = "#FFFDFB") => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.textAlign = "center"; };
const pill = (g, x, y, w, h, fill, stroke) => { g.beginPath(); g.roundRect(x, y, w, h, h / 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); } };
const next = (a, b) => ({ t: [a, b], on: [0.92], off: [-20, 60], cls: "lab--emas" });
/* Gilang: Dinda's plus-one. He keeps to her left, half a step behind. */
const GIL = { skin: C.skinB, top: 0x8ea3c8, bottom: C.cream, hair: C.ink, belt: C.gold };
const pal = (root) => { const r = person(GIL); root.add(r.g); return r; };
const beside = (fr, d, t, amt, lx = -0.9, lz = -0.62) => { const a = d.g.rotation.y, c = Math.cos(a), sn = Math.sin(a); fr.g.position.x = d.g.position.x + lx * c + lz * sn; fr.g.position.z = d.g.position.z - lx * sn + lz * c; fr.g.rotation.y = a; stride(fr, t + 0.5, amt); };
const TEMAN = { t: ["Gilang, tamu pendampingnya", "Gilang, her plus-one"], on: [0.03, 0.5], off: [-60, -44] };
/* a string of lights between two gold poles */
const garland = (root, a, b, n, sag) => { [a, b].forEach((q) => q[2] <= 0 && at(root, part(Cy(0.05, 0.05, q[1], 6), goldM, { line: false }), q[0], q[1] / 2, q[2])); lights(root, a, b, n, sag); };
const DINDA = { t: ["Dinda", "Dinda"], on: [0], off: [0, -26], cls: "lab--pink" };

/* ================= 1. Terkirim ================= */
{
  const CP = [-9.5, 0.2], DP = [9, 0.6], TAB = [-9.4, 2.9, -1.9], PH = [DP[0] - 2.1, 0.45, DP[1] + 0.6];
  let sent = false, got = false, tapped = false;
  const NAMES = ["Dinda", "Sekar A.", "Bayu & Rani", "Kel. Hartono"];
  const tabTex = canvasTex(720, 480, (g, w, h) => { paper(g, w, h); g.textAlign = "left"; g.fillStyle = INK; g.font = FD(40); g.fillText(tr("Daftar tamu", "Guest list"), 36, 66); g.textAlign = "right"; g.fillStyle = SOFT; g.font = F(26); g.fillText(tr("240 nama", "240 names"), w - 36, 64);
    NAMES.forEach((n, i) => { const y = 96 + i * 70, me = i === 0 && sent; g.fillStyle = me ? "#FBE3EA" : "#F7F1EE"; g.beginPath(); g.roundRect(30, y, w - 60, 56, 16); g.fill(); g.textAlign = "left"; g.fillStyle = me ? PINK : INK; g.font = F(27); g.fillText(n, 56, y + 37); g.textAlign = "right"; g.fillStyle = me ? PINK : "rgba(58,48,53,.4)"; g.font = F(22, 500); g.fillText(sent ? tr("Terkirim", "Sent") : tr("Belum dikirim", "Not sent"), w - 54, y + 36); });
    pill(g, w / 2 - 170, 392, 340, 62, sent ? "#FBE3EA" : PINK); g.textAlign = "center"; g.fillStyle = sent ? PINK : "#fff"; g.font = F(28); g.fillText(sent ? tr("Semua terkirim", "All sent") : tr("Kirim undangan", "Send invitations"), w / 2, 432); });
  const waTex = canvasTex(384, 768, (g, w, h) => { paper(g, w, h, "#FBF4F1"); g.fillStyle = "#fff"; g.fillRect(0, 0, w, 96); g.fillStyle = PINK; g.beginPath(); g.arc(52, 50, 24, 0, 7); g.fill(); g.textAlign = "left"; g.fillStyle = INK; g.font = F(26); g.fillText("Laras & Bima", 90, 46); g.fillStyle = SOFT; g.font = F(19, 500); g.fillText("WhatsApp", 90, 72);
    g.textAlign = "center"; g.fillStyle = "rgba(58,48,53,.4)"; g.font = F(19, 500); g.fillText(tr("Hari ini", "Today"), w / 2, 134); if (!got) return;
    g.fillStyle = "#fff"; g.beginPath(); g.roundRect(26, 160, 300, 470, 22); g.fill(); if (tapped) { g.strokeStyle = PINK; g.lineWidth = 5; g.stroke(); } cover(g, sampul, 40, 174, 272, 210);
    g.textAlign = "left"; g.fillStyle = INK; g.font = F(23); g.fillText(tr("Halo Dinda,", "Hello Dinda,"), 44, 424); g.fillStyle = SOFT; g.font = F(20, 500); [tr("kamu dan satu tamu diundang", "you and a guest are invited to"), tr("ke pernikahan Laras & Bima.", "Laras & Bima's wedding.")].forEach((s, i) => g.fillText(s, 44, 456 + i * 28));
    if (tapped) pill(g, 38, 524, 276, 46, "#FBE3EA"); g.fillStyle = PINK; g.font = F(19); g.fillText("nawalainvite.com/dinda", 52, 554); g.textAlign = "right"; g.fillStyle = "rgba(58,48,53,.4)"; g.font = F(17, 500); g.fillText("09.41", 310, 612); });
  const others = [[-3, 4.5, -13], [6, 5, -15], [-17, 4, -11]];
  const way = fly([[0, [TAB[0], TAB[1] + 2.4, TAB[2]]], [0.14, [TAB[0], TAB[1] + 2.4, TAB[2]]], [0.5, [PH[0], 4.2, PH[2]]], [0.86, [PH[0], 4.2, PH[2]]], [1, [22, 4.5, 5]]]);
  K.scene({ title: ["Terkirim: satu tautan atas namanya", "Sent: one link in her name"],
    para: ["Kalian mengisi daftar tamu sekali. Setiap nama mendapat tautan pribadinya sendiri, dikirim lewat WhatsApp.", "You fill in the guest list once. Every name gets a personal link of its own, sent over WhatsApp."],
    steps: [["Kalian menekan kirim", "You press send", "Nama Dinda ada di daftar tamu kalian, bersama ratusan nama lain.", "Dinda's name is on your guest list, among hundreds of others."],
      ["Satu surat untuk tiap nama", "One letter for every name", "Tiap tamu mendapat tautannya sendiri, jadi undangan tahu siapa yang membukanya.", "Each guest gets a link of their own, so the invitation knows who is opening it."],
      ["Tiba di WhatsApp Dinda", "It lands in Dinda's WhatsApp", "Pesannya datang seperti pesan biasa, dengan pratinjau undangan kalian.", "It arrives like any message, with a preview of your invitation."],
      ["Dinda mengetuk tautannya", "Dinda taps the link", "Tidak ada aplikasi yang perlu dipasang. Satu ketukan, undangan terbuka.", "There is no app to install. One tap and the invitation opens."]],
    cuts: [0, 0.16, 0.5, 0.82], links: [["Semua tentang undangan digital", "All about the digital invitation", WEB + "layanan/undangan-digital/"]],
    poses: [{ t: [-9.3, 2.3, -0.6], az: 28, el: 18, d: 26 }, { t: [0, 2.6, -1], az: 44, el: 28, d: 54 }, { t: [8.2, 2, 1], az: 18, el: 17, d: 24 }, { t: [8.4, 2, 1], az: 46, el: 16, d: 23 }], way,
    labels: { pasangan: { t: ["Laras & Bima", "Laras & Bima"], on: [0], off: [-60, 40] }, daftar: { t: ["Daftar tamu kalian", "Your guest list"], on: [0, 0.5], off: [0, -22] }, tautan: { t: ["Satu tautan per nama", "One link per name"], on: [0.2, 0.56], off: [40, -30] },
      wa: { t: ["WhatsApp Dinda", "Dinda's WhatsApp"], on: [0.5], off: [0, -22] }, dinda: DINDA, lanjut: next("Berikutnya: undangan terbuka", "Next: the invitation opens") },
    build(root) {
      at(root, part(B(8, 0.05, 6), mat(C.blush), { receive: true, cast: false }), CP[0], 0.03, 0); sofa(root, -11, -1.9, 0.25); lamp(root, -13.2, -2.2); pot(root, -6.4, -2.2, 1.2); at(root, part(Cy(0.5, 0.5, 0.5, 10), C.white), -7.6, 0.25, 1.6); bloom(root, -7.6, 0.75, 1.6, 6, 0.4, 0.18);
      const laras = person(P.laras), bima = person({ ...P.bima, phone: true }); bima.hold = true; at(root, laras.g, -10.3, 0, 0.5, turnTo(0.5, 1)); at(root, bima.g, -8.9, 0, 0.2, turnTo(0.2, 1)); lift(bima, 0.8);
      const tab = callout(root, tabTex, 3.2, 2.13);
      [[-3, -13], [6, -15], [-17, -11], [15, -13]].forEach(([x, z]) => { at(root, part(B(2.2, 1.7, 2.2), C.white), x, 0.85, z); const rf = part(Cy(0, 1.9, 1.2, 4), C.rose); rf.rotation.y = FACE; at(root, rf, x, 2.3, z); at(root, part(B(0.5, 0.9, 0.06), C.pale, { line: false }), x, 0.45, z + 1.12); });
      const post = others.map(() => letter(root)); motes(root, CP[0], 0, 7, 5); motes(root, DP[0], DP[1], 7, 5); mini(root, -11.6, 1.38, -2.4, 0.3); mini(root, 9.2, 1.36, -2.1, 0.3); mini(root, 0, 6, -6, 0.34, 5, 0.3); const pop = burst(root), E = edges();
      at(root, part(B(7.5, 0.05, 5.5), mat(C.blush), { receive: true, cast: false }), DP[0] + 0.4, 0.03, DP[1] - 0.4); sofa(root, 8.4, -1.6, -0.15, C.pale); lamp(root, 11.6, -1.7); pot(root, 5.6, -1.4, 1.1);
      const d = dinda(root); d.g.position.set(DP[0], 0, DP[1]); d.g.rotation.y = turnTo(0.5, 1); const ph = callout(root, waTex);
      const tap = at(ph.g, new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 24), new THREE.MeshBasicMaterial({ color: C.pink, transparent: true })), -0.06, 0.95, 0.09);
      return (p, t, az, A) => {
        const s2 = p >= 0.07, g2 = p >= 0.54, t2 = p >= 0.84; if (s2 !== sent) { sent = s2; tabTex.paint(); } if (g2 !== got || t2 !== tapped) { got = g2; tapped = t2; waTex.paint(); }
        A.daftar = tab.set(bima.ph, TAB, key(p, [[0.42, 1], [0.5, 0]]), az); const z = key(p, [[0.38, 0], [0.5, 1]]); lift(d, z * 0.9); A.wa = ph.set(d.ph, PH, z, az);
        tap.visible = t2 && p < 0.97; const f = (t * 1.4) % 1; tap.scale.setScalar(0.8 + f * 1.8); tap.material.opacity = 1 - f;
        post.forEach((m, k) => { const e = sm((p - 0.16 - k * 0.05) / 0.4), o = others[k]; m.visible = e > 0.01 && e < 0.99; m.position.set(TAB[0] + (o[0] - TAB[0]) * e, TAB[1] + 1.4 + (o[1] - TAB[1] - 1.4) * e + Math.sin(Math.PI * e) * 3, TAB[2] + (o[2] - TAB[2]) * e); m.rotation.y = az; if (k === 0) A.tautan = m.visible ? [m.position.x, m.position.y + 0.3, m.position.z] : null; });
        if (E(p, 0.54)) pop(PH[0], 3, PH[2]); A.pasangan = [-9.6, 1.2, 0.4]; A.dinda = [DP[0], 2.3, DP[1]];
      };
    } });
}

/* ================= 2. Dibuka ================= */
{
  const XS = [-0.4, 2.2, 4.8, 7.4, 10], ZS = [0.5, -0.2, -0.5, -0.2, 0.5], AK = [0.03, 0.22, 0.42, 0.62, 0.8], DP = [-3.6, 0.9]; let yes = false;
  const tex = [
    canvasTex(340, 540, (g, w, h) => { paper(g, w, h); cover(g, sampul, 0, 0, w, 320); g.fillStyle = SOFT; g.font = F(22, 500); g.fillText(tr("Kepada", "To"), w / 2, 366); g.fillStyle = PINK; g.font = FD(46); g.fillText("Dinda", w / 2, 414); g.fillStyle = INK; g.font = FD(30); g.fillText("Laras & Bima", w / 2, 462); pill(g, w / 2 - 100, 484, 200, 40, null, "rgba(216,67,107,.5)"); g.fillStyle = PINK; g.font = F(19); g.fillText(tr("Buka undangan", "Open invitation"), w / 2, 511); }),
    canvasTex(340, 540, (g, w, h) => { paper(g, w, h); g.fillStyle = SOFT; g.font = F(24, 500); g.fillText(tr("Sabtu", "Saturday"), w / 2, 92); g.fillStyle = INK; g.font = FD(92); g.fillText("12", w / 2, 190); g.font = FD(36); g.fillText(tr("Juni 2027", "June 2027"), w / 2, 240); g.fillStyle = SOFT; g.font = F(21, 500); g.fillText(tr("Akad 09.00", "Ceremony 09.00"), w / 2, 292); g.fillText(tr("Resepsi 11.00", "Reception 11.00"), w / 2, 322);
      [["192", tr("hari", "days")], ["08", tr("jam", "hrs")], ["14", tr("menit", "min")]].forEach(([n, u], i) => { const x = 34 + i * 96; g.fillStyle = "#FBE3EA"; g.beginPath(); g.roundRect(x, 372, 82, 104, 18); g.fill(); g.fillStyle = PINK; g.font = FD(38); g.fillText(n, x + 41, 426); g.fillStyle = SOFT; g.font = F(18, 500); g.fillText(u, x + 41, 456); }); }),
    canvasTex(340, 540, (g, w, h) => { paper(g, w, h, "#F7F1EE"); g.strokeStyle = "#fff"; g.lineCap = "round"; [[20, 16, -20, 200, 380, 120], [14, 120, 0, 140, 540], [14, -10, 330, 360, 290], [10, 250, 0, 220, 540]].forEach(([lw, ...q]) => { g.lineWidth = lw; g.beginPath(); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.stroke(); });
      g.strokeStyle = PINK; g.lineWidth = 6; g.setLineDash([4, 14]); g.beginPath(); g.moveTo(40, 470); g.lineTo(132, 330); g.lineTo(214, 300); g.lineTo(222, 196); g.stroke(); g.setLineDash([]); g.fillStyle = PINK; g.beginPath(); g.arc(222, 168, 26, 0, 7); g.fill(); g.beginPath(); g.moveTo(204, 186); g.lineTo(222, 222); g.lineTo(240, 186); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(222, 168, 10, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(24, 404, w - 48, 112, 22); g.fill(); g.fillStyle = INK; g.font = F(24); g.fillText(tr("Lokasi resepsi", "Reception venue"), w / 2, 446); pill(g, w / 2 - 110, 462, 220, 40, PINK); g.fillStyle = "#fff"; g.font = F(19); g.fillText(tr("Buka arah jalan", "Open directions"), w / 2, 489); }),
    canvasTex(340, 540, (g, w, h) => { paper(g, w, h); g.fillStyle = INK; g.font = FD(32); g.fillText(tr("Apakah kamu", "Will you be"), w / 2, 110); g.fillText(tr("hadir?", "there?"), w / 2, 150); pill(g, 44, 206, w - 88, 76, yes ? PINK : null, yes ? null : "rgba(58,48,53,.3)"); g.fillStyle = yes ? "#fff" : INK; g.font = F(28); g.fillText(yes ? tr("Hadir, berdua", "Yes, two of us") : tr("Hadir", "Yes, I will"), w / 2, 254);
      pill(g, 44, 304, w - 88, 76, null, "rgba(58,48,53,.3)"); g.fillStyle = SOFT; g.fillText(tr("Belum bisa", "Sorry, I can't"), w / 2, 352); if (yes) { tick(g, w / 2, 436, 26); g.fillStyle = PINK; g.font = F(22); g.fillText(tr("Terima kasih, Dinda", "Thank you, Dinda"), w / 2, 498); } else { g.fillStyle = SOFT; g.font = F(20, 500); g.fillText(tr("Dinda + 1 tamu", "Dinda + 1 guest"), w / 2, 436); } }),
    canvasTex(340, 540, (g, w, h) => { paper(g, w, h); g.fillStyle = "#FBE3EA"; g.beginPath(); g.roundRect(80, 70, 180, 126, 16); g.fill(); g.strokeStyle = PINK; g.lineWidth = 5; g.lineJoin = "round"; g.stroke(); g.beginPath(); g.moveTo(84, 76); g.lineTo(170, 142); g.lineTo(256, 76); g.stroke(); g.fillStyle = PINK; g.beginPath(); g.arc(170, 146, 16, 0, 7); g.fill();
      g.fillStyle = INK; g.font = FD(32); g.fillText(tr("Amplop digital", "Digital envelope"), w / 2, 258); g.fillStyle = SOFT; g.font = F(20, 500); g.fillText(tr("Kirim hadiah dari sini", "Send a gift from here"), w / 2, 292); ["QRIS", tr("Transfer bank", "Bank transfer")].forEach((s, i) => { pill(g, 50, 326 + i * 66, w - 100, 52, "#F7F1EE"); g.fillStyle = INK; g.font = F(22); g.fillText(s, w / 2, 360 + i * 66); }); pill(g, w / 2 - 100, 468, 200, 46, PINK); g.fillStyle = "#fff"; g.font = F(20); g.fillText(tr("Kirim hadiah", "Send a gift"), w / 2, 498); }),
  ];
  const top = (k) => [XS[k], 4.05, ZS[k]];
  const way = fly([[0, [-14, 5, 0]], [0.06, top(0)], [0.2, top(0)], [0.27, top(1)], [0.4, top(1)], [0.47, top(2)], [0.6, top(2)], [0.67, top(3)], [0.78, top(3)], [0.85, top(4)], [0.93, top(4)], [1, [22, 4.5, 4]]]);
  const NAMES = [["Amplop atas namanya", "An envelope in her name"], ["Tanggal dan hitung mundur", "Date and countdown"], ["Peta menuju lokasi", "Map to the venue"], ["Konfirmasi hadir", "RSVP"], ["Amplop digital", "Digital envelope"]], labels = { dinda: DINDA, lanjut: next("Berikutnya: hari H", "Next: the day itself") };
  NAMES.forEach((n, k) => { labels["k" + k] = { t: n, on: [AK[k] + 0.05], off: [-60, 76] }; });
  K.scene({ title: ["Dibuka: semua kabar dalam satu halaman", "Opened: everything on one page"],
    para: ["Tautan itu terbuka dengan amplop bertuliskan namanya. Di dalamnya ada semua yang perlu Dinda ketahui, dan dua hal yang bisa ia lakukan saat itu juga.", "The link opens on an envelope with her name on it. Inside is everything Dinda needs to know, and two things she can do there and then."],
    steps: [["Amplop atas namanya", "An envelope in her name", "Sampul undangan menyapa Dinda dengan namanya, lalu menampilkan Laras dan Bima.", "The cover greets Dinda by name, then shows Laras and Bima."],
      ["Tanggal dan hitung mundur", "The date and a countdown", "12 Juni 2027, dengan hitungan hari yang berjalan sendiri.", "12 June 2027, with a count of days that runs by itself."],
      ["Peta menuju lokasi", "A map to the venue", "Satu ketukan membuka arah jalan di ponselnya.", "One tap opens directions on her phone."],
      ["Konfirmasi hadir", "She confirms she is coming", "Dinda menjawab hadir berdua. Kalian selalu tahu siapa yang datang, dan berapa orang.", "Dinda answers for two. You always know who is coming, and how many."],
      ["Amplop digital", "A digital envelope", "Hadiah bisa dikirim dari undangan, tanpa menanyakan nomor rekening.", "A gift can be sent from the invitation, without asking for an account number."]],
    cuts: [0, 0.2, 0.4, 0.6, 0.78], links: [["Semua tentang undangan digital", "All about the digital invitation", WEB + "layanan/undangan-digital/"], ["RSVP dan asisten", "RSVP and assistant", WEB + "layanan/rsvp-asisten/"]],
    poses: [{ t: [-1.6, 2, 0.4], az: 34, el: 18, d: 25 }, { t: [2.2, 2.1, 0], az: 18, el: 16, d: 22 }, { t: [4.8, 2.1, -0.2], az: 50, el: 20, d: 22 }, { t: [7.4, 2.1, 0], az: 26, el: 16, d: 21 }, { t: [7, 2.2, 0], az: 56, el: 24, d: 34 }], way, labels,
    build(root) {
      at(root, part(B(20, 0.05, 7), mat(C.blush), { receive: true, cast: false }), 3.6, 0.03, 0); sofa(root, -5.6, -1.8, 0.2, C.pale); lamp(root, -8, -1.8); pot(root, -7.4, 1.8, 1.2); pot(root, 12.6, -2, 1.3); stand(root, 12.4, 2);
      motes(root, 3.6, 0, 18, 6); mini(root, -5.9, 1.38, -2.3, 0.3); mini(root, 6, 5.4, -3, 0.32, 3.4, 0.4); const pop = burst(root, 40), E = edges();
      const d = dinda(root); d.g.position.set(DP[0], 0, DP[1]); d.g.rotation.y = turnTo(1, 0.4); lift(d, 0.9); const tie = dashed(root, C.ink); tie.material.opacity = 0.5; tie.material.transparent = true;
      const pan = XS.map((x, k) => { const g = at(root, new THREE.Group(), x, 0, ZS[k], 0.45 - (k - 2) * 0.1); at(g, part(Cy(0.5, 0.56, 0.12, 12), goldM, { line: false }), 0, 0.06, 0); const back = at(g, part(B(2.02, 3.14, 0.08), C.pink, { line: false }), 0, 1.86, -0.04); at(g, part(B(1.94, 3.06, 0.12), C.white), 0, 1.86, 0); at(g, flat(tex[k], 1.78, 2.83), 0, 1.86, 0.065); return { g, back }; });
      return (p, t, az, A) => { const y2 = p >= 0.7; if (y2 !== yes) { yes = y2; tex[3].paint(); } let nk = -1;
        pan.forEach((q, k) => { const e = key(p, [[AK[k], 0], [AK[k] + 0.07, 1]]); if (p >= AK[k]) nk = k; q.g.visible = e > 0.02; q.g.scale.setScalar(Math.max(0.001, e * (1 + Math.sin(e * Math.PI) * 0.08))); A["k" + k] = e > 0.9 ? [XS[k] - 0.6, 0.5, ZS[k] + 0.2] : null; if (E(p, AK[k] + 0.06)) pop(XS[k], 3.5, ZS[k] + 0.3); });
        pan.forEach((q, k) => { q.back.visible = k === nk; }); tie.visible = p > 0.05; setLine(tie, worldOf(d.ph), new THREE.Vector3(XS[0] - 0.9, 1.4, ZS[0] + 0.2)); A.dinda = [DP[0], 2.3, DP[1]]; };
    } });
}

/* ================= 3. Di pintu ================= */
{
  const STOP = -3.3, U = { x: -2, z: -2.1 }; let done = false, listed = false;
  const dxAt = (p) => key(p, [[0, -9.5], [0.2, STOP], [0.68, STOP], [1, 9.5]]);
  const QK = [[[0, -12.6], [0.2, -6.4], [0.7, -6.4], [0.94, STOP]], [[0, -14.5], [0.22, -8.5], [0.74, -8.5], [0.98, -6.4]], [[0, -16.3], [0.24, -10.6], [0.78, -10.6], [1, -8.5]], [[0, -18.1], [0.26, -12.7], [0.82, -12.7], [1, -10.6]], [[0, -20], [0.28, -14.8], [0.86, -14.8], [1, -12.7]]];
  const bigAt = (p) => [dxAt(p) + key(p, [[0.3, 1.8], [0.38, 0.3]]), 0.45, key(p, [[0.3, 1.5], [0.38, 2.8]])];
  const over = (p) => [dxAt(p) - 1, 3.2, -1], byPhone = (p) => [bigAt(p)[0] + 1.5, 3.3, bigAt(p)[2]];
  const way = fly([[0, over], [0.2, over], [0.3, byPhone], [0.36, byPhone], [0.45, [U.x - 0.5, 2.5, U.z + 0.9]], [0.5, [U.x - 0.5, 2.5, U.z + 0.9]], [0.62, [6.2, 2.9, -2.3]], [0.7, [6.2, 2.9, -2.3]], [1, [15.5, 3.3, -3.6]]]);
  const screenTex = canvasTex(640, 360, (g, w, h) => { paper(g, w, h);
    if (!done) { mark(g, w / 2, 78, 1.5); g.fillStyle = SOFT; g.font = F(34); g.fillText(tr("Selamat datang", "Welcome"), w / 2, 150); g.fillStyle = INK; g.font = FD(54); g.fillText("Laras & Bima", w / 2, 222); g.fillStyle = "rgba(58,48,53,.4)"; g.font = F(24, 500); g.fillText(tr("12 Juni 2027", "12 June 2027"), w / 2, 270); return; }
    g.fillStyle = "#FBE3EA"; g.fillRect(0, 0, w, h); tick(g, w / 2, 96, 52); g.fillStyle = "rgba(58,48,53,.7)"; g.font = F(32); g.fillText(tr("Selamat datang,", "Welcome,"), w / 2, 216); g.fillStyle = PINK; g.font = FD(68); g.fillText("Dinda", w / 2, 286); g.fillStyle = SOFT; g.font = F(26); g.fillText(tr("Berdua, Meja 4", "Party of two, Table 4"), w / 2, 330); });
  const NAMES = ["Sekar A.", "Bayu & Rani", "Kel. Hartono", "Tante Mira"];
  const listTex = canvasTex(384, 512, (g, w, h) => { paper(g, w, h); g.textAlign = "left"; g.fillStyle = INK; g.font = FD(30); g.fillText(tr("Daftar hadir", "Arrivals"), 28, 56); g.textAlign = "right"; g.fillStyle = PINK; g.font = F(30, 700); g.fillText((listed ? 88 : 86) + " / 240", w - 28, 56);
    (listed ? ["Dinda +1"] : []).concat(NAMES).slice(0, 5).forEach((n, i) => { const y = 96 + i * 78, me = listed && i === 0; g.fillStyle = me ? "#FBE3EA" : "#F7F1EE"; g.beginPath(); g.roundRect(22, y, w - 44, 62, 16); g.fill(); g.fillStyle = me ? PINK : "rgba(58,48,53,.35)"; g.beginPath(); g.arc(54, y + 31, 9, 0, 7); g.fill();
      g.textAlign = "left"; g.fillStyle = me ? PINK : INK; g.font = F(26); g.fillText(n, 78, y + 40); g.textAlign = "right"; g.fillStyle = "rgba(58,48,53,.5)"; g.font = F(22, 500); g.fillText(me ? "16.02" : "15." + (58 - i * 3), w - 40, y + 40); }); });
  const phoneTex = canvasTex(384, 768, (g, w, h) => { paper(g, w, h); g.fillStyle = SOFT; g.font = F(26); g.fillText(tr("Pernikahan", "The wedding of"), w / 2, 84); g.fillStyle = INK; g.font = FD(46); g.fillText("Laras & Bima", w / 2, 138);
    g.fillStyle = done ? "#FBE3EA" : "#fff"; g.strokeStyle = done ? PINK : "rgba(58,48,53,.16)"; g.lineWidth = done ? 6 : 3; g.beginPath(); g.roundRect(42, 186, 300, 300, 26); g.fill(); g.stroke(); drawQR(g, 67, 211, 10);
    g.fillStyle = PINK; g.font = FD(50); g.fillText("Dinda", w / 2, 566); g.fillStyle = done ? PINK : SOFT; g.font = F(27); g.fillText(done ? tr("Tercatat, 16.02", "Checked in, 16.02") : tr("Tunjukkan di pintu", "Show this at the door"), w / 2, 622); g.fillStyle = "rgba(58,48,53,.5)"; g.font = F(24, 500); g.fillText(tr("2 orang, Meja 4", "2 guests, Table 4"), w / 2, 668); });
  K.scene({ title: ["Di pintu: satu pindai, lalu masuk", "At the door: one scan, and she is in"],
    para: ["Setiap undangan membawa kode QR miliknya sendiri. Penerima tamu memindainya dari ponsel, layar menyapa tamu dengan namanya, dan daftar hadir kalian terisi sendiri.", "Every invitation carries its own QR code. The usher reads it from a phone, the screen greets the guest by name, and your arrival list fills itself in."],
    steps: [["Dinda tiba", "Dinda arrives", "Ia datang bersama Gilang, tamu pendampingnya. Nawala, suratnya, ikut bersama mereka.", "She comes with Gilang, her plus-one. Nawala, her letter, comes with them."],
      ["Kodenya muncul di layar", "Her code is on the screen", "Kode QR itu ada di dalam undangannya. Tidak perlu memasang aplikasi atau mengingat apa pun.", "The QR code sits inside her invitation. Nothing to install, nothing to remember."],
      ["Dipindai dalam sedetik", "Scanned in a second", "Penerima tamu membacanya dengan ponsel biasa. Tanpa pena, tanpa buku, tanpa antre menulis.", "The usher reads it with an ordinary phone. No pen, no book, no queue to write in."],
      ["Disapa dan tercatat", "Greeted and recorded", "Layar sambutan menampilkan namanya, dan saat itu juga ia muncul di daftar hadir kalian.", "The welcome screen shows her name, and she appears on your arrival list at that moment."],
      ["Dinda masuk, antrean bergerak", "She walks in, the queue moves", "Tamu berikutnya maju. Nawala terbang lebih dulu untuk menunjukkan meja Dinda.", "The next guest steps up. Nawala flies ahead to show Dinda her table."]],
    cuts: [0, 0.2, 0.36, 0.5, 0.68], links: [["Semua tentang buku tamu digital", "All about the digital guestbook", WEB + "layanan/buku-tamu-digital/"]],
    poses: [{ t: [-5.2, 1.3, 0], az: 40, el: 27, d: 43 }, { t: [-2.4, 1.9, 0.8], az: 16, el: 20, d: 22 }, { t: [-2.5, 1.7, -0.3], az: 74, el: 22, d: 25 }, { t: [3.4, 1.6, -1.6], az: 30, el: 28, d: 29 }, { t: [7.5, 1.4, 0], az: 54, el: 33, d: 52 }], way,
    labels: { dinda: DINDA, teman: TEMAN, kode: { t: ["Kode QR pribadinya", "Her own QR code"], on: [0.14, 0.6], off: [0, -22] }, usher: { t: ["Penerima tamu", "Usher with a phone"], on: [0.26, 0.68], off: [60, -46] }, gerbang: { t: ["Gerbang masuk", "Entrance gate"], on: [0.02, 0.5], off: [0, -26] },
      papan: { t: ["Papan sambutan", "Welcome board"], on: [0, 0.36], off: [-40, -34] }, layar: { t: ["Layar sambutan", "Welcome screen"], on: [0.48], off: [40, -46] }, daftar: { t: ["Daftar hadir\n88 dari 240", "Arrival list\n88 of 240"], on: [0.6], off: [110, 10], cls: "lab--dua" },
      antre: { t: ["Tanpa antre menulis", "No queue to write"], on: [0.72], off: [-70, -44] }, aula: { t: ["Aula resepsi", "Reception hall"], on: [0.8], off: [30, -70] }, lanjut: next("Berikutnya: mejanya", "Next: her table") },
    build(root) {
      slab(root, -8.5, 0, 28, 15); slab(root, 22.6, 0, 34, 22, C.hall); carpet(root, 6, 0, 52);
      [-1.75, 1.75].forEach((z) => { let prev = null; for (let x = -19; x <= -4; x += 3) { at(root, part(Cy(0.2, 0.24, 0.06, 10), goldM, { line: false }), x, 0.03, z); at(root, part(Cy(0.05, 0.05, 1, 8), goldM, { line: false }), x, 0.53, z); ball(root, x, 1.08, z, 0.1, C.gold); if (prev != null) at(root, part(B(3, 0.06, 0.06), C.pink, { line: false }), (x + prev) / 2, 0.9, z); prev = x; } });
      const ringM = gate(root, 0, 0); pot(root, -3.4, -3.8, 1.2); pot(root, -8.5, 5.2, 1.2); pot(root, 5.4, 5.8, 1.4); pot(root, -17, -4.2, 1.3); pot(root, -14, 5, 1.1);
      { const g = at(root, new THREE.Group(), -6.2, 0, -3.4, FACE + 0.15); at(g, part(B(1.24, 1.9, 0.07), goldM), 0, 1.65, 0); at(g, flat(photo("img/sampul.webp"), 1.06, 1.72), 0, 1.65, 0.04); [[-0.5, 0.12], [0.5, 0.12], [0, -0.55]].forEach(([x, z]) => { const l = part(B(0.07, 1.9, 0.07), C.wood, { line: false }); l.rotation.x = z < 0 ? 0.3 : -0.06; at(g, l, x, 0.92, z); }); bloom(g, -0.56, 2.56, 0.1, 6, 0.5, 0.2); }
      screen(root, 3.6, -3.3, FACE + 0.12, screenTex);
      { const g = at(root, new THREE.Group(), 6.4, 0, -2.5, FACE); at(g, part(Cy(0.36, 0.42, 0.08), C.white), 0, 0.04, 0); at(g, part(Cy(0.06, 0.06, 1.1, 8), goldM, { line: false }), 0, 0.6, 0); const t = at(g, new THREE.Group(), 0, 1.36, 0); t.rotation.x = -0.75; at(t, part(B(0.98, 1.28, 0.07), C.white), 0, 0, 0); at(t, flat(listTex, 0.86, 1.15), 0, 0, 0.04); }
      [11, 16.5, 22, 27.5].forEach((x) => [-5.2, 5.2].forEach((z) => table(root, x, z))); [8.5, 14, 19.5, 25].forEach((x) => [-1.9, 1.9].forEach((z) => stand(root, x, z))); pelaminan(root, 33.5, 0, HALF, 9);
      [[P.g[6], 12.6, -3.3, 2.2], [P.g[5], 13.8, -3.1, -2.6], [P.g[2], 17.6, 3.4, -1.9], [P.g[7], 18.7, 3.7, 2.4], [P.g[3], 23.4, -3.2, 1.2], [P.usherF, 1.6, 3.6, -1.9]].forEach(([o, x, z, ry]) => at(root, person(o).g, x, 0, z, ry));
      confetti(root, 0, 0, 9, 8, 7, 60); garland(root, [-19, 3.6, -2.9], [-1.2, 3.6, -2.9], 16, 0.8); [11, 19, 27].forEach((x) => garland(root, [x, 5.6, -8], [x, 5.6, 8], 18, 1.3)); motes(root, 18, 0, 24, 14, 5, 50);
      mini(root, 0, 5.25, 0, 0.44); mini(root, 14, 4.4, 0, 0.34, 3.2, 0.45); mini(root, 23, 4.8, -2, 0.3, 2.6, 0.6); mini(root, 3.6, 3.15, -3.3, 0.3); const pop = burst(root), E = edges(), gil = pal(root);
      const d = dinda(root), queue = P.g.slice(0, 5).map((o, i) => { const r = person(o); at(root, r.g, 0, 0, i % 2 ? 0.25 : -0.2); return r; });
      const usher = person(P.usher); usher.hold = true; at(root, usher.g, U.x, 0, U.z, turnTo(STOP - U.x, 2.1)); const big = callout(root, phoneTex), sight = dashed(root);
      return (p, t, az, A) => {
        const dx = dxAt(p), up = key(p, [[0.1, 0], [0.2, 1], [0.6, 1], [0.68, 0]]), zoom = key(p, [[0.08, 0], [0.2, 1], [0.58, 1], [0.68, 0]]), scan = clamp((p - 0.36) / 0.13, 0, 1), reach = key(p, [[0.3, 0], [0.36, 1], [0.52, 1], [0.6, 0]]);
        const d2 = p >= 0.5, l2 = p >= 0.6; if (d2 !== done) { done = d2; screenTex.paint(); phoneTex.paint(); } if (l2 !== listed) { listed = l2; listTex.paint(); }
        d.g.position.x = dx; d.g.rotation.y = reach * 0.45; stride(d, t, within(p, 0.005, 0.2) || within(p, 0.68, 0.995) ? 1 : 0); lift(d, up);
        queue.forEach((r, i) => { const k = QK[i]; r.g.position.x = key(p, k); stride(r, t + i, within(p, k[0][0] + 0.005, k[1][0]) || within(p, k[2][0], k[3][0] - 0.005) ? 1 : 0); });
        beside(gil, d, t, within(p, 0.005, 0.2) || within(p, 0.68, 0.995) ? 1 : 0); if (E(p, 0.5)) pop(0, 4.6, 0); A.teman = [gil.g.position.x, 2.3, gil.g.position.z];
        usher.arms[1].rotation.z = 0.5 + reach * 0.9; ringM.emissiveIntensity = within(p, 0.5, 0.74) ? 0.55 + Math.sin(t * 6) * 0.15 : 0;
        A.kode = big.set(d.ph, bigAt(p), zoom, az); big.bar.visible = scan > 0 && scan < 1; big.bar.position.y = 2.42 - scan * 1.12;
        sight.visible = scan > 0 && scan < 1; if (sight.visible) setLine(sight, worldOf(usher.ph), worldOf(d.ph));
        Object.assign(A, { dinda: [dx, 2.3, 0], usher: [U.x, 2.25, U.z], gerbang: [0, 4.95, 0], papan: [-6.2, 2.7, -3.4], layar: [3.6, 2.8, -3.3], daftar: [6.4, 1.9, -2.5], antre: [queue[0].g.position.x, 2.25, queue[0].g.position.z], aula: [16.5, 1.4, -5.2] });
      };
    } });
}

/* ================= 4. Menemukan meja ================= */
{
  const MY = [1, 4.4], SEAT = [1, 4.4 - 1.65], STOP = -10.5; let lit = false, routed = false;
  const planTex = canvasTex(384, 768, (g, w, h) => { paper(g, w, h); g.fillStyle = INK; g.font = FD(38); g.fillText(tr("Denah ruangan", "Floor plan"), w / 2, 76); g.strokeStyle = "rgba(58,48,53,.3)"; g.lineWidth = 4; g.beginPath(); g.roundRect(34, 110, w - 68, 470, 22); g.stroke();
    g.fillStyle = "#FBE3EA"; g.beginPath(); g.roundRect(112, 124, 160, 44, 12); g.fill(); g.fillStyle = SOFT; g.font = F(19, 500); g.fillText(tr("Pelaminan", "Stage"), w / 2, 153);
    const T = [[96, 262], [192, 262], [288, 262], [96, 420], [192, 420], [288, 420]]; if (routed) { g.strokeStyle = PINK; g.lineWidth = 6; g.setLineDash([4, 12]); g.lineCap = "round"; g.beginPath(); g.moveTo(40, 340); g.lineTo(192, 340); g.lineTo(192, 380); g.stroke(); g.setLineDash([]); }
    T.forEach(([x, y], i) => { const me = i === 4 && lit; g.fillStyle = me ? PINK : "#F7F1EE"; g.beginPath(); g.arc(x, y, 36, 0, 7); g.fill(); g.fillStyle = me ? "#fff" : SOFT; g.font = F(26); g.fillText(i === 4 ? "4" : String(i < 4 ? i + 1 : 6).replace("4", "5"), x, y + 9); });
    g.fillStyle = SOFT; g.font = F(18, 500); g.save(); g.translate(56, 340); g.rotate(-Math.PI / 2); g.fillText(tr("Pintu", "Door"), 0, 0); g.restore();
    g.fillStyle = lit ? PINK : SOFT; g.font = FD(44); g.fillText(tr("Meja 4", "Table 4"), w / 2, 650); g.fillStyle = SOFT; g.font = F(23, 500); g.fillText(tr("Dua kursi atas nama Dinda", "Two chairs in Dinda's name"), w / 2, 694); });
  const pos = (p) => [key(p, [[0, -17], [0.08, STOP], [0.52, STOP], [0.78, SEAT[0]]]), key(p, [[0.78, 0], [0.86, SEAT[1]]])];
  const over = (p) => { const q = pos(p); return [q[0] - 1, 3.2, q[1] - 1]; };
  const way = fly([[0, [-20, 3.4, 0]], [0.08, over], [0.26, over], [0.4, [MY[0], 2.9, MY[1]]], [0.88, [MY[0], 2.9, MY[1]]], [0.93, [MY[0], 1.95, MY[1]]], [0.96, [MY[0], 1.95, MY[1]]], [1, [14, 3.6, 7]]]);
  K.scene({ title: ["Menemukan meja: denah menunjukkan jalannya", "Finding the table: the plan shows the way"],
    para: ["Tidak ada lagi tamu yang berkeliling mencari kursi. Denah ruangan ada di undangan tiap tamu, dan mejanya sudah ditandai.", "No more guests wandering in search of a chair. The floor plan is in each guest's invitation, with their table already marked."],
    steps: [["Dinda melewati pintu", "Dinda comes through the door", "Ia membuka undangannya lagi, kali ini di halaman denah.", "She opens her invitation again, this time on the floor plan page."],
      ["Mejanya menyala", "Her table lights up", "Meja 4, dengan dua kursi atas namanya.", "Table 4, with two chairs in her name."],
      ["Jalurnya ditunjukkan", "The way is drawn for her", "Dari pintu masuk sampai ke kursinya, tanpa bertanya kepada siapa pun.", "From the entrance to her chair, without asking anyone."],
      ["Dinda duduk", "Dinda sits down", "Penerima tamu melihat denah yang sama, jadi siapa pun bisa mengantarnya.", "The ushers see the same plan, so anyone can walk her there."]],
    cuts: [0, 0.24, 0.42, 0.8], links: [["Denah di halaman buku tamu", "The plan on the guestbook page", WEB + "layanan/buku-tamu-digital/"], ["Coba demo denah", "Try the seating demo", WEB + "undangan/denah-demo.html"]],
    poses: [{ t: [-9, 1.5, 0], az: 40, el: 26, d: 36 }, { t: [-9.4, 1.9, 0.9], az: 14, el: 19, d: 23 }, { t: [-3.5, 0.6, 1.4], az: 52, el: 42, d: 44 }, { t: [1, 1.2, 3.6], az: 24, el: 26, d: 22 }], way,
    labels: { pintu: { t: ["Pintu masuk", "Entrance"], on: [0, 0.42], off: [0, -26] }, denah: { t: ["Denah di undangannya", "The plan in her invitation"], on: [0.14, 0.5], off: [0, -22] }, meja: { t: ["Meja 4", "Table 4"], on: [0.26], off: [60, -40] },
      kursi: { t: ["Kursi Dinda", "Dinda's chair"], on: [0.3, 0.86], off: [-60, 40] }, pelaminan: { t: ["Pelaminan", "The couple's stage"], on: [0.4, 0.8], off: [0, -26] }, jalur: { t: ["Jalur dari pintu", "The way from the door"], on: [0.5, 0.8], off: [-40, 60] }, dinda: DINDA, lanjut: next("Berikutnya: souvenir", "Next: her souvenir") },
    build(root) {
      slab(root, 1, 0, 34, 24, C.hall); slab(root, -21, 0, 10, 12); carpet(root, -2, 0, 30); gate(root, -13.5, 0); pelaminan(root, 4, -9.2, 0, 10); pot(root, -15, -4, 1.3); pot(root, -15, 4.4, 1.3); pot(root, 15.5, 6, 1.4);
      const tabs = []; [-5.5, 1, 7.5].forEach((x) => [-4.2, 4.4].forEach((z) => tabs.push(table(root, x, z, { a0: -HALF })))); [-8.5, -2.2, 4.2, 10.6].forEach((x) => [-1.9, 1.9].forEach((z) => stand(root, x, z)));
      const mine = tabs.find((q) => Math.abs(q.g.position.x - MY[0]) < 0.1 && q.g.position.z > 0), chair = mine.seats[0]; let n = 0;
      const chair2 = mine.seats[1]; tabs.forEach((q, ti) => q.seats.forEach((s, k) => { if ((q === mine && k < 2) || (k + ti) % 2) return; const r = person(P.g[n++ % 8]); at(root, r.g, s.x, 0, s.z, s.ry); sit(r, 1); }));
      at(root, person(P.usherF).g, -11.6, 0, -2.6, turnTo(0.4, 1));
      const dots = []; for (let x = -12; x <= SEAT[0] + 0.01; x += 0.8) dots.push([x, 0]); for (let z = 0.8; z < SEAT[1] - 0.3; z += 0.8) dots.push([SEAT[0], z]);
      const route = dots.map(([x, z]) => at(root, new THREE.Mesh(Cy(0.17, 0.17, 0.03, 12), new THREE.MeshBasicMaterial({ color: C.pink })), x, 0.06, z));
      [-8.5, -2, 4.6, 11].forEach((x) => garland(root, [x, 5.8, -7.4], [x, 5.8, 7.6], 18, 1.4)); motes(root, 1, 0, 26, 16, 5, 50); confetti(root, 4, -8.6, 9, 3, 6.5, 40);
      mini(root, 4, 5.75, -10.4, 0.4); mini(root, -3, 4.6, 2, 0.3, 3, 0.5); mini(root, 9.5, 4.8, -2, 0.3, 2.4, 0.65); const pop = burst(root), E = edges(), gil = pal(root);
      const d = dinda(root), big = callout(root, planTex);
      return (p, t, az, A) => {
        const l2 = p >= 0.26, r2 = p >= 0.42; if (l2 !== lit || r2 !== routed) { lit = l2; routed = r2; planTex.paint(); } mine.clothM.color.set(l2 ? C.rose : C.white); chair.m.color.set(l2 ? C.pink : C.cream); chair2.m.color.set(l2 ? C.rose : C.cream);
        const q = pos(p), f = key(p, [[0.87, 0], [0.92, 1]]), up = key(p, [[0.1, 0], [0.2, 1], [0.44, 1], [0.52, 0]]); d.g.position.set(q[0], 0, q[1]); d.g.rotation.y = key(p, [[0.78, 0], [0.8, -HALF]]);
        stride(d, t, within(p, 0.005, 0.08) || within(p, 0.52, 0.86) ? 1 : 0); sit(d, f); lift(d, up);
        beside(gil, d, t, within(p, 0.005, 0.08) || within(p, 0.52, 0.9) ? 1 : 0); { const e = key(p, [[0.8, 0], [0.9, 1]]); gil.g.position.x += (chair2.x - gil.g.position.x) * e; gil.g.position.z += (chair2.z - gil.g.position.z) * e; gil.g.rotation.y += (chair2.ry - Math.PI * 2 - gil.g.rotation.y) * e; sit(gil, key(p, [[0.9, 0], [0.95, 1]])); } if (E(p, 0.92)) pop(MY[0], 1.6, MY[1]); A.denah = big.set(d.ph, [q[0] + 1.9, 0.45, 1.7], up, az);
        const shown = key(p, [[0.42, 0], [0.56, 1]]) * route.length; route.forEach((m, k) => { m.visible = k < shown && p < 0.9; });
        Object.assign(A, { pintu: [-13.5, 4.95, 0], meja: [MY[0], 1.5, MY[1]], kursi: [SEAT[0], 0.5, SEAT[1]], pelaminan: [4, 5.7, -10], jalur: [-5, 0.1, 0], dinda: [q[0], 2.3 - f * 0.3, q[1]] });
      };
    } });
}

/* ================= 5. Souvenir ================= */
{
  const TX = 2.4, STOP = 0.5, JAR = [TX, 1.02, 0]; let took = false;
  const qrTex = canvasTex(384, 768, (g, w, h) => { paper(g, w, h); g.fillStyle = SOFT; g.font = F(26); g.fillText("Souvenir", w / 2, 84); g.fillStyle = INK; g.font = FD(46); g.fillText("Laras & Bima", w / 2, 138);
    g.fillStyle = took ? "#FBE3EA" : "#fff"; g.strokeStyle = took ? PINK : "rgba(58,48,53,.16)"; g.lineWidth = took ? 6 : 3; g.beginPath(); g.roundRect(42, 186, 300, 300, 26); g.fill(); g.stroke(); if (took) tick(g, w / 2, 336, 86); else drawQR(g, 67, 211, 10);
    g.fillStyle = PINK; g.font = FD(50); g.fillText("Dinda", w / 2, 566); g.fillStyle = took ? PINK : SOFT; g.font = F(27); g.fillText(took ? tr("Sudah diambil, 13.20", "Collected, 13.20") : tr("Kode yang sama", "The same code"), w / 2, 622); g.fillStyle = "rgba(58,48,53,.5)"; g.font = F(24, 500); g.fillText(tr("Kelompok: sahabat", "Group: friends"), w / 2, 668); });
  const signTex = canvasTex(640, 360, (g, w, h) => { paper(g, w, h); mark(g, 84, 96, 1.4); g.fillStyle = INK; g.font = FD(58); g.fillText("Souvenir", w / 2, 110); g.fillStyle = SOFT; g.font = F(27, 500); g.fillText(tr("Satu kode, satu bingkisan", "One code, one gift"), w / 2, 160);
    [tr("Keluarga", "Family"), tr("Sahabat", "Friends"), tr("Rekan kerja", "Colleagues")].forEach((s, i) => { pill(g, 30 + i * 198, 220, 184, 64, i === 1 ? "#FBE3EA" : "#F7F1EE"); g.fillStyle = i === 1 ? PINK : INK; g.font = F(26); g.fillText(s, 122 + i * 198, 262); }); });
  const pos = (p) => [key(p, [[0, -10], [0.2, STOP], [0.9, STOP], [1, 2.4]]), key(p, [[0.84, 0], [1, 6]])], ry = (p) => key(p, [[0.82, 0], [0.86, -HALF]]);
  const hold = (p) => { const q = pos(p), a = ry(p); return [q[0] + Math.cos(a) * 0.55, 1.1, q[1] - Math.sin(a) * 0.55]; };
  const over = (p) => { const q = pos(p); return [q[0] - 1, 3.2, q[1] - 1]; }, PH = (p) => [pos(p)[0] - 2, 0.45, 1.5], above = (p) => { const hd = hold(p); return [hd[0], 2.05, hd[2]]; };
  const way = fly([[0, [-14, 3.4, 0]], [0.1, over], [0.24, over], [0.3, (p) => [PH(p)[0] - 1.4, 3.2, 1.5]], [0.36, (p) => [PH(p)[0] - 1.4, 3.2, 1.5]], [0.44, [JAR[0], JAR[1] + 0.95, JAR[2]]], [0.47, [JAR[0], JAR[1] + 0.95, JAR[2]]], [0.62, above], [0.7, over], [0.84, over], [1, [12, 3.6, 8]]]);
  K.scene({ title: ["Souvenir: satu kode, satu bingkisan", "Souvenir: one code, one gift"],
    para: ["Kode yang sama dipakai lagi di meja souvenir. Petugas kami menandainya, jadi tidak ada yang mengambil dua kali dan tidak ada yang terlewat.", "The same code is used again at the souvenir desk. Our attendant marks it, so nobody takes two and nobody is missed."],
    steps: [["Dinda ke meja souvenir", "Dinda goes to the souvenir desk", "Bingkisan sudah dikelompokkan: keluarga, sahabat, dan rekan kerja.", "The gifts are already grouped: family, friends and colleagues."],
      ["Kodenya dipindai lagi", "Her code is scanned again", "Kode QR yang sama dengan yang ia tunjukkan di pintu.", "The same QR code she showed at the door."],
      ["Bingkisan untuk kelompoknya", "The gift for her group", "Dinda terdaftar sebagai sahabat, jadi bingkisan sahabat yang diberikan.", "Dinda is listed as a friend, so the friends' gift is the one handed over."],
      ["Ditandai sudah diambil", "Marked as collected", "Kode itu tidak bisa dipakai mengambil lagi.", "That code cannot collect a second time."],
      ["Dinda melanjutkan acara", "Dinda carries on", "Kalian bisa melihat berapa bingkisan yang sudah keluar, per kelompok.", "You can see how many gifts have gone out, group by group."]],
    cuts: [0, 0.22, 0.44, 0.64, 0.82], links: [["Semua tentang buku tamu digital", "All about the digital guestbook", WEB + "layanan/buku-tamu-digital/"]],
    poses: [{ t: [-1.5, 1.4, 0], az: 36, el: 26, d: 36 }, { t: [0.2, 1.8, 0.6], az: 14, el: 19, d: 23 }, { t: [1.8, 1.4, 0], az: 56, el: 34, d: 22 }, { t: [-0.8, 1.9, 1], az: 26, el: 18, d: 21 }, { t: [2.2, 1.4, 2], az: 46, el: 32, d: 40 }], way,
    labels: { meja: { t: ["Meja souvenir", "Souvenir desk"], on: [0, 0.2], off: [40, 50] }, kel: { t: ["Keluarga", "Family"], on: [0.06], off: [50, -50] }, sah: { t: ["Sahabat", "Friends"], on: [0.06, 0.46], off: [0, -60] }, rek: { t: ["Rekan kerja", "Colleagues"], on: [0.06], off: [-50, -50] },
      petugas: { t: ["Petugas Nawala", "Nawala attendant"], on: [0.2], off: [60, -30] }, kode: { t: ["Kode yang sama", "The same code"], on: [0.14, 0.64], off: [0, -22] }, tanda: { t: ["Sudah diambil", "Collected"], on: [0.64, 0.84], off: [0, -22] },
      bingkis: { t: ["Bingkisan sahabat", "The friends' gift"], on: [0.64, 0.92], off: [60, 30] }, dinda: DINDA, lanjut: next("Berikutnya: berfoto", "Next: a photo") },
    build(root) {
      slab(root, 2, 0, 30, 20, C.hall); carpet(root, -6.6, 0, 15); at(root, part(B(1.4, 0.82, 5.6), C.white), TX, 0.41, 0); at(root, part(B(0.6, 0.03, 5.6), C.rose, { line: false }), TX, 0.835, 0); screen(root, 0.6, -4.6, 0.5, signTex, 2.6, 1.46);
      pot(root, 5.6, -4, 1.4); pot(root, -8, -3.6, 1.2); stand(root, TX, -3.4); stand(root, TX, 3.4); table(root, 11, -5); table(root, 12, 5.4); table(root, -9, 6.5);
      [[TX - 0.2, -2], [TX + 0.2, -1.4], [TX, -1.7, 0.42]].forEach(([x, z, y]) => { const g = at(root, new THREE.Group(), x, 0.84 + (y || 0), z); at(g, part(B(0.5, 0.42, 0.5), C.white), 0, 0.21, 0); at(g, part(B(0.52, 0.43, 0.1), goldM, { line: false }), 0, 0.21, 0); at(g, part(B(0.1, 0.43, 0.52), goldM, { line: false }), 0, 0.21, 0); });
      const jarOf = (parent) => { const g = new THREE.Group(); parent.add(g); at(g, part(Cy(0.2, 0.2, 0.36, 10), C.blush), 0, 0, 0); at(g, part(Cy(0.21, 0.21, 0.08, 10), goldM, { line: false }), 0, 0.22, 0); return g; };
      [[TX - 0.25, -0.5], [TX + 0.25, 0.45]].forEach(([x, z]) => jarOf(root).position.set(x, 1.02, z)); const jar = jarOf(root);
      [[TX - 0.2, 1.4], [TX + 0.15, 1.9], [TX - 0.1, 2.3]].forEach(([x, z]) => { const g = at(root, new THREE.Group(), x, 0.84, z, 0.3); at(g, part(B(0.2, 0.5, 0.44), C.rose), 0, 0.25, 0); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 5, 12, Math.PI), goldM); hd.rotation.y = HALF; at(g, hd, 0, 0.5, 0); });
      const att = person(P.usherF); att.hold = true; at(root, att.g, TX + 1.5, 0, 0.2, Math.PI);
      [[P.g[4], 13.5, 3, 1], [P.g[5], 10.2, -2.6, -2]].forEach(([o, x, z, r]) => at(root, person(o).g, x, 0, z, r));
      const queue = [P.g[0], P.g[1], P.g[3]].map((o) => { const r = person(o); root.add(r.g); return r; }), QK = [[[0, -13.2], [0.22, -2.6], [0.86, -2.6], [1, STOP]], [[0, -15.2], [0.24, -4.7], [0.88, -4.7], [1, -2.6]], [[0, -17.2], [0.26, -6.8], [0.9, -6.8], [1, -4.7]]];
      garland(root, [TX + 1, 3.7, -4.4], [TX + 1, 3.7, 4.4], 14, 0.7); [-6, 9].forEach((x) => garland(root, [x, 5.6, -7], [x, 5.6, 7], 16, 1.3)); motes(root, 2, 0, 20, 14, 5, 40); mini(root, TX + 0.2, 1.12, -0.95, 0.26); mini(root, 8, 4.3, 2, 0.3, 2.6, 0.5); mini(root, 0.6, 3.25, -4.6, 0.3); const pop = burst(root), E = edges(), gil = pal(root);
      const d = dinda(root), big = callout(root, qrTex), sight = dashed(root);
      return (p, t, az, A) => {
        const t2 = p >= 0.64; if (t2 !== took) { took = t2; qrTex.paint(); } const q = pos(p), up = key(p, [[0.12, 0], [0.22, 1], [0.76, 1], [0.84, 0]]), scan = clamp((p - 0.24) / 0.12, 0, 1), reach = key(p, [[0.2, 0], [0.26, 1], [0.38, 1], [0.44, 0]]);
        d.g.position.set(q[0], 0, q[1]); d.g.rotation.y = ry(p); stride(d, t, within(p, 0.005, 0.2) || within(p, 0.84, 0.995) ? 1 : 0); lift(d, up); d.arms[0].rotation.z = p >= 0.6 ? 0.9 : 0; beside(gil, d, t, within(p, 0.005, 0.2) || within(p, 0.84, 0.995) ? 1 : 0); if (E(p, 0.62)) { const hd = hold(p); pop(hd[0], 1.6, hd[2]); }
        queue.forEach((r, i) => { r.g.position.x = key(p, QK[i]); r.g.position.z = i % 2 ? 0.2 : -0.2; stride(r, t + i, within(p, 0.005, QK[i][1][0]) || within(p, QK[i][2][0], 0.995) ? 1 : 0); });
        att.arms[1].rotation.z = 0.5 + reach * 0.9; const top = big.set(d.ph, PH(p), up, az); A.kode = A.tanda = top; big.bar.visible = scan > 0 && scan < 1; big.bar.position.y = 2.42 - scan * 1.12;
        sight.visible = scan > 0 && scan < 1; if (sight.visible) setLine(sight, worldOf(att.ph), worldOf(d.ph));
        const n = way(p), j = p < 0.47 ? JAR : p < 0.62 ? [n[0], n[1] - 0.95, n[2]] : hold(p); jar.position.set(j[0], j[1], j[2]);
        Object.assign(A, { meja: [TX, 0.9, 2.8], kel: [TX, 1.75, -1.7], sah: [TX, 1.35, 0], rek: [TX, 1.5, 1.9], petugas: [TX + 1.5, 2.3, 0.2], bingkis: [j[0], j[1] + 0.2, j[2]], dinda: [q[0], 2.3, q[1]] });
      };
    } });
}

/* ================= 6. Memotret ================= */
{
  const STOP = -0.8, DZ = 2; let shot = false, sentP = false;
  const camTex = canvasTex(384, 768, (g, w, h) => { paper(g, w, h); g.fillStyle = INK; g.font = FD(38); g.fillText(tr("Kamera tamu", "Guest camera"), w / 2, 76); g.save(); g.beginPath(); g.roundRect(32, 112, 320, 360, 22); g.clip(); cover(g, jepret, 32, 112, 320, 360); if (!shot) { g.fillStyle = "rgba(255,253,251,.5)"; g.fillRect(32, 112, 320, 360); } g.restore();
    g.strokeStyle = shot ? PINK : "#fff"; g.lineWidth = 6; g.lineCap = "round"; [[52, 132, 1, 1], [332, 132, -1, 1], [52, 452, 1, -1], [332, 452, -1, -1]].forEach(([x, y, a, b]) => { g.beginPath(); g.moveTo(x + a * 34, y); g.lineTo(x, y); g.lineTo(x, y + b * 34); g.stroke(); });
    if (sentP) { tick(g, w / 2, 560, 40); g.fillStyle = PINK; g.font = F(27); g.fillText(tr("Terkirim ke album", "Sent to the album"), w / 2, 648); } else { g.strokeStyle = shot ? PINK : "rgba(58,48,53,.4)"; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, 566, 44, 0, 7); g.stroke(); g.fillStyle = shot ? PINK : "#fff"; g.beginPath(); g.arc(w / 2, 566, 32, 0, 7); g.fill(); g.fillStyle = SOFT; g.font = F(23, 500); g.fillText(tr("Tanpa aplikasi lain", "No other app"), w / 2, 660); } });
  const dxAt = (p) => key(p, [[0, -10], [0.14, STOP]]), PH = [STOP + 2.3, 0.45, DZ + 0.4], over = (p) => [dxAt(p) - 1, 3.2, DZ - 1], NT = [PH[0], 5.6, PH[2]];
  const way = fly([[0, [-14, 3.4, DZ]], [0.1, over], [0.3, over], [0.48, NT], [0.72, NT], [1, [16, 6, 6]]]);
  K.scene({ title: ["Memotret: kamera ada di undangannya", "Taking a photo: the camera is in the invitation"],
    para: ["Momen terbaik sering kali tertangkap di ponsel para tamu. Dari undangannya, Dinda memotret dan fotonya langsung terkirim.", "The best moments are often caught on the guests' phones. From her invitation, Dinda takes a photo and it is sent straight away."],
    steps: [["Dinda membuka kamera", "Dinda opens the camera", "Tombolnya ada di undangan yang sama. Tidak ada aplikasi lain.", "The button is in the same invitation. There is no other app."],
      ["Jepret", "Click", "Laras dan Bima di pelaminan, dipotret dari sudut pandang tamu.", "Laras and Bima on their stage, seen from where the guests stand."],
      ["Foto terkirim sendiri", "The photo sends itself", "Dinda tidak perlu mengunggah atau mengirim lewat obrolan.", "Dinda does not have to upload it or send it in a chat."],
      ["Nawala membawanya ke album", "Nawala carries it to the album", "Foto dari setiap tamu menuju satu tempat yang sama.", "Photos from every guest go to the same place."]],
    cuts: [0, 0.36, 0.52, 0.74], links: [["Lihat semua layanan", "See all services", WEB + "layanan/"]],
    poses: [{ t: [0, 2, -1.6], az: 32, el: 23, d: 38 }, { t: [0, 2.2, -1], az: 6, el: 15, d: 26 }, { t: [1.2, 2.6, 2], az: 32, el: 13, d: 19 }, { t: [2, 2.8, 0], az: 56, el: 27, d: 42 }], way,
    labels: { pelaminan: { t: ["Pelaminan", "The couple's stage"], on: [0, 0.36], off: [0, -26] }, pengantin: { t: ["Laras & Bima", "Laras & Bima"], on: [0], off: [0, -24] }, kamera: { t: ["Kamera dari undangannya", "The camera in her invitation"], on: [0.2, 0.52], off: [0, -22] },
      foto: { t: ["Foto Dinda", "Dinda's photo"], on: [0.56, 0.92], off: [70, 0] }, giliran: { t: ["Tamu berikutnya", "The next guests"], on: [0, 0.36], off: [40, -40] }, dinda: DINDA, lanjut: next("Berikutnya: album", "Next: the album") },
    build(root) {
      slab(root, 0, -1, 30, 18, C.hall); carpet(root, 0, DZ, 26); const pl = pelaminan(root, 0, -4.4, 0, 11); [[P.g[1], -2.4], [P.g[2], 2.4]].forEach(([o, x]) => at(pl.g, person(o).g, x, 0.36, 0, -HALF));
      [-7, 7].forEach((x) => { stand(root, x, -1); pot(root, x * 1.4, -5, 1.4); }); table(root, -11.5, 6.5); table(root, 12, 6.8);
      [[P.g[3], 5.4, 2.1], [P.g[4], 6.9, 1.8], [P.g[5], 8.4, 2.2]].forEach(([o, x, z]) => at(root, person(o).g, x, 0, z, Math.PI)); at(root, person(P.usherF).g, -5.2, 0, -0.8, turnTo(1, 0.6));
      flashes(root, [[5.4, 2.1, 2.1], [6.9, 2.1, 1.8], [8.4, 2.1, 2.2], [-5.2, 2.1, -0.8], [-10.5, 1.6, 6], [11, 1.6, 6.4]]); confetti(root, 0, -4, 11, 4.5, 7, 70); garland(root, [-10, 6.4, -1.4], [10, 6.4, -1.4], 22, 1.5); motes(root, 0, 0, 24, 12, 5, 40);
      mini(root, -3.6, 5.5, -4.2, 0.32, 1.2, 0.7); mini(root, 3.6, 5.3, -4.2, 0.3, 1.4, 0.6); mini(root, 5.2, 2.45, -3.5, 0.3); const gil = pal(root);
      const d = dinda(root), big = callout(root, camTex), fl = at(root, new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })), 0, 0, 0);
      const pr = new THREE.Group(); root.add(pr); at(pr, part(B(1.3, 1.5, 0.05), C.white), 0, 0, 0); at(pr, flat(photo("img/tamu-pelaminan.webp"), 1.1, 1.1), 0, 0.12, 0.03);
      return (p, t, az, A) => {
        const s2 = p >= 0.4, e2 = p >= 0.56; if (s2 !== shot || e2 !== sentP) { shot = s2; sentP = e2; camTex.paint(); } const dx = dxAt(p), up = key(p, [[0.16, 0], [0.28, 1], [0.84, 1], [0.92, 0]]);
        d.g.position.set(dx, 0, DZ); d.g.rotation.y = key(p, [[0.13, 0], [0.17, HALF]]); stride(d, t, within(p, 0.005, 0.14) ? 1 : 0); lift(d, up); beside(gil, d, t, within(p, 0.005, 0.14) ? 1 : 0, -0.1, -1.05); const top = big.set(d.ph, PH, up, az); A.kamera = top;
        const f = clamp((p - 0.4) / 0.05, 0, 1); fl.visible = f > 0 && f < 1; if (fl.visible) { const h = worldOf(d.ph); fl.position.copy(h); fl.scale.setScalar(0.4 + Math.sin(Math.PI * f) * 2.2); fl.material.opacity = 1 - f; }
        const out = p >= 0.52, n = way(p); pr.visible = out; if (out) { const y = p < 0.74 ? key(p, [[0.52, top[1] - 1.6], [0.66, top[1] + 0.6]]) : n[1] - 1.25; pr.position.set(p < 0.74 ? PH[0] : n[0], y, (p < 0.74 ? PH[2] : n[2]) + 0.12); pr.rotation.y = az; pr.scale.setScalar(key(p, [[0.52, 0.3], [0.6, 1]])); A.foto = [pr.position.x + 0.6, pr.position.y, pr.position.z]; } else A.foto = null;
        Object.assign(A, { pelaminan: [0, 5.9, -5.6], pengantin: [0, 2.75, -4.4], giliran: [6.9, 2.3, 1.8], dinda: [dx, 2.3, DZ] });
      };
    } });
}

/* ================= 7. Album ================= */
{
  const SHOT = ["tamu-kue", "tamu-lengkung", "tamu-pelaminan", "tamu-lorong", "tamu-meja", "tamu-cincin"], SX = [-1.95, 0, 1.95], SY = [0.72, -0.86], GA = [-2.9, 2.9], GB = [3.2, 2.7], DP = [-5, 1.5]; let count = 21;
  const headTex = canvasTex(1024, 128, (g, w, h) => { paper(g, w, h); mark(g, 62, 74, 1.5); g.textAlign = "left"; g.fillStyle = INK; g.font = FD(58); g.fillText(tr("Album Laras & Bima", "Laras & Bima's album"), 132, 84); g.textAlign = "right"; g.fillStyle = PINK; g.font = F(46, 700); g.fillText(count + tr(" foto", " photos"), w - 30, 82); });
  const slots = [], slotAt = (i) => slots[i].getWorldPosition(new THREE.Vector3());
  let REST = [0, 6, -2], S2 = [0, 3, 0];
  const way = (p) => fly([[0, [-16, 6, 3]], [0.18, [S2[0], S2[1] + 1.3, S2[2] + 1]], [0.34, [S2[0], S2[1] + 1.3, S2[2] + 1]], [0.5, [5.2, 5.6, 0.4]], [0.76, [5.2, 5.6, 0.4]], [0.9, REST], [1, REST]])(p);
  K.scene({ title: ["Album: satu album dari semua tamu", "The album: one album from every guest"], rest: 0.9,
    para: ["Foto dari ponsel setiap tamu masuk ke satu album bersama milik kalian. Selesai acara, kalian tidak perlu lagi meminta kiriman foto satu per satu.", "Photos from every guest's phone go into one shared album that is yours. After the day, you no longer have to ask for photos one by one."],
    steps: [["Foto Dinda mendarat", "Dinda's photo lands", "Nawala meletakkannya di album, beberapa detik setelah dipotret.", "Nawala sets it down in the album, seconds after it was taken."],
      ["Tamu lain menyusul", "Other guests follow", "Setiap tamu mengirim dari undangannya sendiri, dengan cara yang sama.", "Every guest sends from their own invitation, in the same way."],
      ["Satu album milik kalian", "One album, and it is yours", "Semua foto terkumpul di satu tempat yang bisa kalian buka kapan saja.", "Every photo is gathered in one place you can open at any time."],
      ["Nawala beristirahat", "Nawala rests", "Dari tautan pertama sampai foto terakhir, satu surat menemani Dinda seharian.", "From the first link to the last photo, one letter stayed with Dinda all day."]],
    cuts: [0, 0.36, 0.6, 0.86], links: [["Lihat semua layanan", "See all services", WEB + "layanan/"]],
    poses: [{ t: [-0.6, 2.6, -0.4], az: 30, el: 18, d: 30 }, { t: [0.2, 2.5, 0.4], az: 12, el: 17, d: 29 }, { t: [2.4, 2.4, -0.2], az: 52, el: 20, d: 28 }, { t: [0, 4.2, -1.6], az: 34, el: 12, d: 19 }], way,
    labels: { album: { t: ["Album bersama", "Shared album"], on: [0.04, 0.86], off: [-40, -30] }, fotod: { t: ["Foto Dinda", "Dinda's photo"], on: [0.3, 0.86], off: [-70, 70] }, tamu: { t: ["Dari ponsel tamu lain", "From another guest's phone"], on: [0.38, 0.86], off: [-50, -40] },
      kalian: { t: ["Milik Laras & Bima", "Laras and Bima's own"], on: [0.6], off: [40, -40] }, dinda: DINDA, selesai: { t: ["Satu surat, seharian", "One letter, all day"], on: [0.92], off: [80, -10], cls: "lab--emas" } },
    build(root) {
      slab(root, 0, 0, 28, 16, C.hall); carpet(root, 0, 3.6, 24); pot(root, -8.6, -2.6, 1.4); pot(root, 8.8, -2.8, 1.4); stand(root, -6, 5.6); stand(root, 6, 5.6); table(root, -12, -4); table(root, 12.5, -3.6);
      const bd = at(root, new THREE.Group(), 0, 0, -1.8, 0.32), tilt = at(bd, new THREE.Group(), 0, 2.75, 0); tilt.rotation.x = -0.2;
      [[-2.6, 0.2], [2.6, 0.2], [0, -1.3]].forEach(([x, z]) => { const l = part(B(0.12, 5, 0.12), C.wood, { line: false }); l.rotation.x = z < 0 ? 0.42 : -0.16; at(bd, l, x, 2.4, z - 0.4); });
      at(tilt, part(B(6.5, 4.5, 0.14), goldM), 0, 0, -0.06); at(tilt, part(B(6.26, 4.26, 0.16), C.white), 0, 0, 0); at(tilt, flat(headTex, 5.9, 0.74), 0, 1.66, 0.09); bloom(tilt, -3.2, 2.2, 0.2, 9, 0.9, 0.3); bloom(tilt, 3.2, -2.1, 0.2, 7, 0.8, 0.26);
      SY.forEach((y) => SX.forEach((x) => { at(tilt, part(B(1.78, 1.44, 0.03), C.blush, { line: false }), x, y - 0.1, 0.09); slots.push(at(tilt, new THREE.Object3D(), x, y - 0.1, 0.12)); })); root.updateMatrixWorld(true);
      const qS = slots[0].getWorldQuaternion(new THREE.Quaternion()), qB = new THREE.Quaternion(), yAxis = new THREE.Vector3(0, 1, 0);
      const pics = SHOT.map((s, i) => { const g = new THREE.Group(); root.add(g); at(g, part(B(1.7, 1.36, 0.03), C.white), 0, 0, 0); at(g, flat(photo("img/" + s + ".webp"), 1.54, 1.2), 0, 0, 0.02); g.position.copy(slotAt(i)); g.quaternion.copy(qS); return g; });
      const p2 = slotAt(2); S2 = [p2.x, p2.y, p2.z]; const tp = tilt.localToWorld(new THREE.Vector3(0, 2.62, 0.1)); REST = [tp.x, tp.y, tp.z];
      const d = dinda(root); d.g.position.set(DP[0], 0, DP[1]); d.g.rotation.y = turnTo(1, -0.5); at(root, pal(root).g, DP[0] - 1.1, 0, DP[1] + 0.5, turnTo(1, -0.5));
      confetti(root, 0, -1, 10, 6, 8, 80); garland(root, [-10, 6.2, -4.4], [10, 6.2, -4.4], 22, 1.5); motes(root, 0, 0, 22, 12, 6, 40); mini(root, -4.6, 6, -1.6, 0.3, 1.4, 0.6); mini(root, 4.8, 6.3, -1.8, 0.3, 1.6, 0.5); const pop = burst(root), E = edges();
      const ga = person({ ...P.g[0], phone: true }), gb = person({ ...P.g[5], phone: true }); ga.hold = gb.hold = true; at(root, ga.g, GA[0], 0, GA[1], turnTo(0.5, -1)); at(root, gb.g, GB[0], 0, GB[1], turnTo(-0.5, -1)); lift(ga, 1); lift(gb, 1);
      at(root, person(P.laras).g, 5.4, 0, 0.5, turnTo(-1, -0.3)); at(root, person(P.bima).g, 6.6, 0, 1.1, turnTo(-1, -0.4)); at(root, person(P.g[3]).g, -7.6, 0, 3.4, turnTo(1, -0.3));
      const from = (i, src, a, b, p, az, up) => { const e = sm((p - a) / (b - a)), g = pics[i], to = slotAt(i); g.visible = p >= a; if (!g.visible) return; qB.setFromAxisAngle(yAxis, az); g.position.set(src.x + (to.x - src.x) * e, src.y + (to.y - src.y) * e + Math.sin(Math.PI * e) * up, src.z + (to.z - src.z) * e); g.quaternion.copy(qB).slerp(qS, e); g.scale.setScalar(0.25 + 0.75 * e); };
      return (p, t, az, A) => {
        const c2 = 21 + (p >= 0.3) + (p >= 0.56) + (p >= 0.64); if (c2 !== count) { count = c2; headTex.paint(); } const n = way(p);
        if (p < 0.2) { pics[2].visible = true; pics[2].position.set(n[0], n[1] - 1.15, n[2] + 0.1); pics[2].quaternion.setFromAxisAngle(yAxis, az); pics[2].scale.setScalar(0.7); } else from(2, new THREE.Vector3(S2[0], S2[1] + 0.15, S2[2] + 1.1), 0.2, 0.3, p, az, 0);
        from(4, worldOf(ga.ph), 0.38, 0.56, p, az, 1.6); from(5, worldOf(gb.ph), 0.46, 0.64, p, az, 1.6); [[0.3, 2], [0.56, 4], [0.64, 5]].forEach(([thr, i]) => { if (E(p, thr)) { const q = slotAt(i); pop(q.x, q.y, q.z + 0.3); } });
        Object.assign(A, { album: [REST[0] - 2.6, REST[1] - 0.3, REST[2]], fotod: [S2[0], S2[1] - 0.5, S2[2]], tamu: [GA[0], 2.3, GA[1]], kalian: [6, 2.3, 0.8], dinda: [DP[0], 2.3, DP[1]], selesai: [REST[0] + 0.5, REST[1] + 0.3, REST[2]] });
      };
    } });
}
K.start();
