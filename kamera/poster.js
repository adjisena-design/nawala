/* The card with the QR: one drawing on a canvas, 1748 x 2480 (A5 at 300 dpi; A4 and A6 have the same shape).
   window.NAWALA_POSTER.draw(canvas, {style, head, line, foot, names, date, url, cover}) answers a promise. */
window.NAWALA_POSTER = (function () {
  'use strict';
  var A = '../assets/img/', INK = '#3A3035', MUTE = '#6E6167';
  /* paper, corner flowers, colour of the second line; "foto" carries the couple's own picture */
  var S = {
    mawar: { id: 'Peoni', en: 'Peony', bg: ['#FFFFFF', '#FDEDF2'], art: 'bunga-peoni' },
    lili: { id: 'Lili putih', en: 'White lily', bg: ['#FFFFFF', '#F7F4EA'], art: 'bunga-lili-putih' },
    hortensia: { id: 'Hortensia', en: 'Hydrangea', bg: ['#FFFFFF', '#EAF2FA'], art: 'bunga-hortensia' },
    sakura: { id: 'Sakura', en: 'Cherry blossom', bg: ['#FFFFFF', '#FFF3F2'], art: 'bunga-sakura' },
    emas: { id: 'Emas', en: 'Gold', bg: ['#FFFDF6', '#F6ECD2'], art: 'bunga-gunungan' },
    foto: { id: 'Foto kalian', en: 'Your photo', bg: ['#FFFFFF', '#FFFFFF'] },
    polos: { id: 'Polos', en: 'Plain', bg: ['#FFFFFF', '#FFFFFF'] }
  };
  var ORDER = ['mawar', 'lili', 'hortensia', 'sakura', 'emas', 'foto', 'polos'], pics = {};
  function pic(src) {
    if (!src) return Promise.resolve(null);
    return pics[src] || (pics[src] = new Promise(function (ok) { var i = new Image(); if (/^https/.test(src)) i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = function () { delete pics[src]; ok(null); }; i.src = src; }));
  }
  function qr(x, url, px, py, size) {
    var q = window.qrcode(0, 'M'); q.addData(url); q.make(); var n = q.getModuleCount(), m = Math.floor(size / (n + 8)), o = Math.round((size - m * n) / 2);
    x.fillStyle = '#fff'; x.fillRect(px, py, size, size); x.fillStyle = '#2B2226';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(px + o + c * m, py + o + r * m, m, m);
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); if (x.roundRect) x.roundRect(a, b, w, h, r); else { x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); } x.closePath(); }
  /* words wrap to the width; the size steps down until they fit the lines allowed. Answers the y below the last line. */
  function text(x, s, y, max, size, weight, lines, color, lead) {
    s = String(s || '').trim(); if (!s) return y; var out, w;
    for (;; size -= 4) {
      x.font = weight + ' ' + size + 'px Jakarta, sans-serif'; try { x.letterSpacing = (size > 90 ? -size * .035 : 0) + 'px'; } catch (e) {}
      out = ['']; w = s.split(/\s+/);
      w.forEach(function (k) { var i = out.length - 1, z = out[i] ? out[i] + ' ' + k : k; if (x.measureText(z).width <= max || !out[i]) out[i] = z; else out.push(k); });
      if (size <= 30 || (out.length <= lines && out.every(function (l) { return x.measureText(l).width <= max; }))) break;
    }
    if (out.length === 2 && w.length > 2) {   // two lines share the words evenly, so no word is left alone
      var best = 1e9, cut = 1, i; for (i = 1; i < w.length; i++) { var a = Math.max(x.measureText(w.slice(0, i).join(' ')).width, x.measureText(w.slice(i).join(' ')).width); if (a < best) { best = a; cut = i; } }
      out = [w.slice(0, cut).join(' '), w.slice(cut).join(' ')];
    }
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    out.slice(0, lines).forEach(function (l) { y += size * (lead || 1.1); x.fillText(l, 874, y); });
    return y + size * .25;
  }
  function draw(cv, o) {
    var s = S[o.style] || S.mawar, k = cv.width / 1748, foto = o.style === 'foto';
    return Promise.all([pic(s.art && A + s.art + '.webp'), pic(foto && o.cover), pic(A + 'nawala-hero-480.webp'), document.fonts ? document.fonts.load('650 40px Jakarta').then(function () { return document.fonts.load('500 40px Jakarta'); }).catch(function () {}) : 0]).then(function (r) {
      if (cv._n !== o.n) return;   // a newer drawing has started on this canvas
      var x = cv.getContext('2d'), g; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, 1748, 2480); x.imageSmoothingQuality = 'high';
      g = x.createLinearGradient(0, 0, 0, 2480); g.addColorStop(0, s.bg[0]); g.addColorStop(1, s.bg[1]); x.fillStyle = g; x.fillRect(0, 0, 1748, 2480);
      var top = 420, size = 860;
      if (r[0]) { x.drawImage(r[0], 26, 26, 640, 640 * r[0].height / r[0].width); x.save(); x.translate(1748, 2480); x.rotate(Math.PI); x.drawImage(r[0], 26, 26, 640, 640 * r[0].height / r[0].width); x.restore(); }
      if (foto && r[1]) {
        var im = r[1], H = 1000, f = Math.max(1748 / im.width, H / im.height), sw = 1748 / f, sh = H / f; x.drawImage(im, (im.width - sw) / 2, Math.max(0, (im.height - sh) * .22), sw, sh, 0, 0, 1748, H);
        g = x.createLinearGradient(0, H * .52, 0, H + 2); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.8, 'rgba(255,255,255,.94)'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, H * .52, 1748, H * .49); top = 830; size = 760;
      } else if (r[2] && !r[0]) { x.drawImage(r[2], 754, 190, 240, 206); }
      var y = text(x, o.head, top, 1280, foto ? 132 : 148, 650, 2, INK, 1.06);
      y = text(x, o.line, y + 14, 1180, 52, 450, 3, MUTE, 1.42);
      var room = 2030 - y; size = Math.round(Math.min(size, room - 60) / 2) * 2; var py = Math.round(y + (room - size) / 2), px = (1748 - size) / 2;
      x.save(); x.shadowColor = 'rgba(120,60,85,.22)'; x.shadowBlur = 70 * k; x.shadowOffsetY = 26 * k; x.fillStyle = '#fff'; rr(x, px - 26, py - 26, size + 52, size + 52, 64); x.fill(); x.restore();
      qr(x, o.url, px, py, size);
      y = text(x, o.names, 2020, 900, 72, 650, 1, INK, 1.1); y = text(x, o.date, y, 720, 42, 450, 1, MUTE, 1.3); text(x, o.foot, y - 6, r[0] ? 620 : 960, 42, 450, 2, MUTE, 1.3);
    });
  }
  return { S: S, ORDER: ORDER, draw: function (cv, o) { cv._n = o.n = (cv._n || 0) + 1; return draw(cv, o); }, qr: function (cv, url) { var x = cv.getContext('2d'); qr(x, url, 0, 0, cv.width); } };
})();
