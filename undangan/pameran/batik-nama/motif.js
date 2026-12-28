/* The motif is not drawn, it is counted. Two names, one date and the guest's own name become one square of batik that
   repeats without a seam. How to read it (the page tells the guest the same):
   - the round flower is the bride: one petal per letter, and in each petal as many dots as the letter's place in the
     alphabet (A 1, B 2 ... Z 26). The shape of the petals comes from the sum of the letters.
   - the pointed flower is the groom, read the same way.
   - in the middle of the bride's flower: one dot per day of the month and one ray per month; in the groom's: the year.
   - the four seeds between the flowers carry one dot per letter of the guest's name.
   - the weekday chooses the pair of dyes.
   The square holds tones, not colours: red stays white cloth, green takes only the second dye, blue only the first, black both.
   window.BATIK.make(bride, groom, 'YYYY-MM-DD', guest, size) -> { canvas, bride, groom, day, month, year, seeds, dye } */
window.BATIK = (function () {
  'use strict';
  var PUTIH = '#f00', DUA = '#0f0', SATU = '#00f', GELAP = '#000', TAU = Math.PI * 2;
  var DYE = [   /* Sunday first: [first dye, second dye, their names] as what is left of white light */
    { a: [.16, .30, .50], b: [.66, .36, .15], n: [['nila', 'indigo'], ['soga', 'soga brown']] },
    { a: [.12, .36, .40], b: [.74, .30, .20], n: [['biru laut', 'sea blue'], ['mengkudu', 'morinda red']] },
    { a: [.30, .26, .46], b: [.80, .44, .22], n: [['ungu tua', 'deep violet'], ['jingga', 'burnt orange']] },
    { a: [.18, .38, .26], b: [.76, .50, .18], n: [['hijau daun', 'leaf green'], ['kunyit', 'turmeric']] },
    { a: [.14, .24, .44], b: [.70, .22, .22], n: [['nila', 'indigo'], ['merah saga', 'saga red']] },
    { a: [.10, .32, .34], b: [.72, .46, .24], n: [['hijau tua', 'deep green'], ['soga muda', 'light soga']] },
    { a: [.13, .25, .47], b: [.67, .37, .16], n: [['nila', 'indigo'], ['soga', 'soga brown']] }
  ];
  function letters(s) { var l = String(s || '').normalize('NFD').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 12).split(''); if (!l.length) l = ['N', 'W']; var o = l.slice(); while (o.length < 4) o = o.concat(l); return { all: o, own: l.length }; }
  function num(c) { return c.charCodeAt(0) - 64; }
  function sum(l) { return l.reduce(function (a, c) { return a + num(c); }, 0); }

  function make(bride, groom, date, guest, S) {
    var cv = document.createElement('canvas'), x = cv.getContext('2d'), u = S / 1000, B = letters(bride), G = letters(groom), dt = new Date(date + 'T12:00:00Z');
    var day = dt.getUTCDate(), month = dt.getUTCMonth() + 1, yy = dt.getUTCFullYear() % 100 || 1, seeds = Math.max(1, Math.min(16, String(guest || '').replace(/[^\p{L}]/gu, '').length || 5));
    cv.width = cv.height = S;
    function dot(px, py, r, c) { x.fillStyle = c || PUTIH; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
    /* everything is drawn nine times over, so what leaves one side comes back on the other */
    function around(px, py, r, f) { for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) { var a = px + i * S, b = py + j * S; if (a + r < 0 || a - r > S || b + r < 0 || b - r > S) continue; x.save(); x.translate(a, b); f(); x.restore(); } }

    /* the ground: dark, sown with dots (cecek), each sown a little by hand */
    x.fillStyle = GELAP; x.fillRect(0, 0, S, S);
    var n = 58, k = S / n, i, j; for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var w = Math.sin(i * 12.9 + j * 78.2) * 43758.5; w -= Math.floor(w); dot((i + (j % 2) * .5 + .25) * k + (w - .5) * 3 * u, (j + .5) * k + (w * 7 % 1 - .5) * 3 * u, (1.9 + w) * u); }

    /* one petal along the x axis, from the heart (r0) to the tip (R); h: half its angle */
    function petal(R, r0, h, style, q) {   /* q: 1 the outer edge, less: the same petal drawn inside itself */
      var c = (r0 + R) * .56, p = new Path2D(), tip = [1, .9, 1.04, .95][style], fat = [1, 1.06, .86, 1.12][style];
      function pt(r, a) { var X = r * Math.cos(a), Y = r * Math.sin(a); return [c + (X - c) * q, Y * q]; }
      function curve(s, first) {
        var P0 = pt(r0, 0), C1 = pt(r0 + (R - r0) * .3, s * h * 1.18 * fat), C2 = pt(R * (style === 2 ? .8 : 1.05), s * h * (style === 1 ? 1.0 : style === 2 ? 1.05 : .95) * fat), T = pt(R * tip, 0);
        if (first) { p.moveTo(P0[0], P0[1]); p.bezierCurveTo(C1[0], C1[1], C2[0], C2[1], T[0], T[1]); } else p.bezierCurveTo(C2[0], C2[1], C1[0], C1[1], P0[0], P0[1]);
        return [P0, C1, C2, T];
      }
      var a = curve(1, true), b = curve(-1, false); p.closePath();
      return { p: p, a: a, b: b, c: c };
    }
    function bez(c, t) { var m = 1 - t, o = []; for (var i = 0; i < 2; i++) o[i] = m * m * m * c[0][i] + 3 * m * m * t * c[1][i] + 3 * m * t * t * c[2][i] + t * t * t * c[3][i]; return o; }
    /* as many dots as asked, laid in rows inside a path, the fullest that fit */
    function count(p, c, many, tone, big) {
      for (var sp = big * u; sp > 4 * u; sp *= .94) {
        var l = [], a, b; for (b = -14; b <= 14; b++) for (a = -14; a <= 14; a++) { var X = c + (a + (Math.abs(b) % 2) * .5) * sp, Y = b * sp * .87; if (inside(p, X, Y, sp * .52)) l.push([X, Y, Math.hypot(X - c, Y)]); }
        if (l.length >= many) { l.sort(function (a, b) { return a[2] - b[2]; }); l.slice(0, many).forEach(function (q) { dot(q[0], q[1], sp * .33, tone); }); return; }
      }
    }
    function dotted(R, r0, h, style) { var o = petal(R, r0, h, style, 1.13), k, t; for (k = 0; k < 2; k++) for (t = .3; t < 1; t += .05) { var A = bez(k ? o.a : o.b, t); dot(A[0], A[1], 2.7 * u); } }
    var test = document.createElement('canvas').getContext('2d');
    function inside(p, X, Y, r) { return test.isPointInPath(p, X, Y) && test.isPointInPath(p, X + r, Y) && test.isPointInPath(p, X - r, Y) && test.isPointInPath(p, X, Y + r) && test.isPointInPath(p, X, Y - r); }

    function flower(L, R, style, tone, heart, heartDots, rays) {
      var l = L.all, m = l.length, h = Math.PI / m, r0 = R * .2, st = 4.6 * u, i;
      x.lineJoin = x.lineCap = 'round';
      /* leaves between the petals */
      for (i = 0; i < m; i++) { x.save(); x.rotate((i + .5) * h * 2 - Math.PI / 2); var s = petal(R * 1.03, R * .4, h * .55, 2, 1); x.strokeStyle = GELAP; x.lineWidth = 15 * u; x.stroke(s.p); x.fillStyle = tone === DUA ? SATU : DUA; x.fill(s.p); x.strokeStyle = PUTIH; x.lineWidth = st * .8; x.stroke(s.p); x.lineWidth = st * .5; x.beginPath(); x.moveTo(R * .5, 0); x.lineTo(R * .95, 0); x.stroke(); for (var v = 0; v < 5; v++) { var q = R * (.68 + v * .055), d = R * h * .13 * (1 - v * .15); x.beginPath(); x.moveTo(q - 6 * u, -d); x.lineTo(q, 0); x.lineTo(q - 6 * u, d); x.stroke(); } x.restore(); }
      for (i = 0; i < m; i++) {
        x.save(); x.rotate(i * h * 2 - Math.PI / 2);
        var p = petal(R, r0, h, style, 1), inn = petal(R, r0, h, style, .66), t;
        x.strokeStyle = GELAP; x.lineWidth = 34 * u; x.stroke(p.p); x.fillStyle = tone; x.fill(p.p);
        dotted(R, r0, h, style);
        /* fine strokes from the edge inward (sawut) */
        x.strokeStyle = PUTIH; x.lineWidth = 1.7 * u; [['a'], ['b']].forEach(function (s) { for (t = .14; t < 1; t += .045) { var A = bez(p[s[0]], t), C = bez(inn[s[0]], t); x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(A[0] + (C[0] - A[0]) * .62, A[1] + (C[1] - A[1]) * .62); x.stroke(); } });
        x.lineWidth = st; x.stroke(p.p); x.fillStyle = GELAP; x.fill(inn.p); x.lineWidth = st * .62; x.stroke(inn.p);
        count(inn.p, inn.c * 1.02, num(l[i]), PUTIH, num(l[i]) < 4 ? 27 : 21);
        x.restore();
      }
      /* the heart: rings, one dot for each day, one ray for each month */
      dot(0, 0, R * .37, GELAP); dot(0, 0, R * .345, PUTIH); dot(0, 0, R * .32, GELAP);
      for (i = 0; i < heartDots; i++) { var a = i / heartDots * TAU - Math.PI / 2; dot(Math.cos(a) * R * .272, Math.sin(a) * R * .272, Math.min(R * .03, R * .272 * Math.PI / heartDots * .66)); }
      dot(0, 0, R * .218, PUTIH); dot(0, 0, R * .2, heart);
      if (rays) for (i = 0; i < rays; i++) { x.save(); x.rotate(i / rays * TAU - Math.PI / 2); x.fillStyle = PUTIH; x.beginPath(); x.ellipse(R * .125, 0, R * .055, Math.min(R * .026, R * .3 / rays), 0, 0, TAU); x.fill(); x.restore(); }
      dot(0, 0, R * .05, PUTIH); dot(0, 0, R * .024, GELAP);
    }
    function seed() {   /* four seeds facing each other, as in kawung */
      for (var i = 0; i < 4; i++) {
        x.save(); x.rotate(i * Math.PI / 2 + Math.PI / 4); x.beginPath(); x.ellipse(67 * u, 0, 54 * u, 31 * u, 0, 0, TAU); x.strokeStyle = GELAP; x.lineWidth = 15 * u; x.stroke(); x.fillStyle = PUTIH; x.fill();
        x.beginPath(); x.ellipse(67 * u, 0, 45 * u, 22.5 * u, 0, 0, TAU); x.fillStyle = i % 2 ? DUA : SATU; x.fill();
        var p = new Path2D(); p.ellipse(67 * u, 0, 43 * u, 20 * u, 0, 0, TAU); count(p, 67 * u, seeds, PUTIH, 15); x.restore();
      }
      dot(0, 0, 15 * u, GELAP); dot(0, 0, 10 * u, PUTIH);
    }
    /* tendrils (ukel) that grow from the seeds into the gaps between the flowers */
    function tendril() {
      for (var i = 0; i < 4; i++) for (var side = -1; side <= 1; side += 2) {
        x.save(); x.rotate(i * Math.PI / 2 + Math.PI / 4); x.scale(1, side);
        function path() { x.beginPath(); x.moveTo(112 * u, 0); x.bezierCurveTo(150 * u, 4 * u, 176 * u, 12 * u, 190 * u, 32 * u); for (var t = 0; t <= 1.001; t += .05) { var a = -1.25 + t * 7.2, r = (22 - 17 * t) * u; x.lineTo(176 * u + Math.cos(a) * r, 52 * u + Math.sin(a) * r); } }
        path(); x.strokeStyle = GELAP; x.lineWidth = 15 * u; x.stroke(); path(); x.strokeStyle = PUTIH; x.lineWidth = 4 * u; x.stroke();
        [[134, 14, .9, 17], [156, -13, -.35, 15], [207, 36, .5, 15], [203, 72, 1.5, 13]].forEach(function (f, n) { x.save(); x.translate(f[0] * u, f[1] * u); x.rotate(f[2]); x.beginPath(); x.moveTo(-f[3] * u, 0); x.quadraticCurveTo(0, -11 * u, f[3] * u, 0); x.quadraticCurveTo(0, 11 * u, -f[3] * u, 0); x.strokeStyle = GELAP; x.lineWidth = 11 * u; x.stroke(); x.fillStyle = n % 2 ? SATU : DUA; x.fill(); x.strokeStyle = PUTIH; x.lineWidth = 2.4 * u; x.stroke(); x.restore(); });
        x.restore();
      }
    }
    around(S / 2, 0, 260 * u, tendril); around(0, S / 2, 260 * u, tendril);
    around(S / 2, 0, 140 * u, seed); around(0, S / 2, 140 * u, seed);
    var sb = sum(B.all), sg = sum(G.all), RB = 332 * u, RG = 318 * u;
    around(S / 2, S / 2, RG * 1.1, function () { x.rotate(Math.PI); flower(G, RG, 2, SATU, DUA, yy, 0); });
    around(0, 0, RB * 1.1, function () { flower(B, RB, [0, 1, 3][sb % 3], DUA, SATU, day, month); });
    function where(L, cx, cy, R, turn) { return L.all.slice(0, L.own).map(function (c, i) { var a = i / L.all.length * TAU - Math.PI / 2 + turn; return { c: c, n: num(c), x: cx + Math.cos(a) * R / S, y: cy + Math.sin(a) * R / S }; }); }
    return { canvas: cv, bride: where(B, 0, 0, RB * 1.05, 0), groom: where(G, .5, .5, RG * 1.06, Math.PI), day: day, month: month, year: yy, seeds: seeds, dye: DYE[dt.getUTCDay()], sum: sb * 31 + sg };
  }
  return { make: make };
})();
