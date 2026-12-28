/* Kamera Tamu: what the guest's camera (index.html) and the couple's setup (atur.html) share. window.NAWALA_KAMERA:
   language, the six photo filters, the date stamp, the album with its one-photo view, a small store on the device
   (IndexedDB) and the zip for "Unduh semua". No libraries. */
window.NAWALA_KAMERA = (function () {
  'use strict';
  var d = document, P = {};
  try { new URLSearchParams(location.search).forEach(function (v, k) { P[k] = v; }); } catch (e) {}
  var EN = false;
  try { var l = P.lang || localStorage.getItem('nawala-lang'); EN = l === 'en'; if (P.lang) localStorage.setItem('nawala-lang', EN ? 'en' : 'id'); } catch (e) { EN = P.lang === 'en'; }
  function t(id, en) { return EN ? en : id; }
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function words() {
    d.documentElement.lang = EN ? 'en' : 'id';
    if (EN) {
      $$('[data-en]').forEach(function (n) { n.textContent = n.getAttribute('data-en'); });
      $$('[data-en-label]').forEach(function (n) { n.setAttribute('aria-label', n.getAttribute('data-en-label')); });
      $$('[data-en-ph]').forEach(function (n) { n.placeholder = n.getAttribute('data-en-ph'); });
    }
    $$('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String((b.getAttribute('data-lang') === 'en') === EN));
      b.addEventListener('click', function () {
        try { localStorage.setItem('nawala-lang', b.getAttribute('data-lang')); } catch (e) {}
        var q = new URLSearchParams(location.search); q.set('lang', b.getAttribute('data-lang')); location.search = q.toString();
      });
    });
  }
  var tT = 0;
  function say(s, ms) { var k = $('#kabar'); k.textContent = s; k.classList.add('is-on'); clearTimeout(tT); tT = setTimeout(function () { k.classList.remove('is-on'); }, ms || 3800); }

  /* ---------- time: the event has its own zone; the phone's zone never matters ---------- */
  var OFF = { WIB: 7, WITA: 8, WIT: 9 };
  var MON = [['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
    ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']];
  function p2(n) { return String(n).padStart(2, '0'); }
  function local(at, zone) { return new Date(new Date(at).getTime() + (OFF[zone] || 7) * 36e5); }
  function clock(at, zone) { var x = local(at, zone); return p2(x.getUTCHours()) + '.' + p2(x.getUTCMinutes()); }
  function day(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? +m[3] + ' ' + MON[EN ? 1 : 0][+m[2] - 1] + ' ' + m[1] : ''; }
  function range(c) {
    var o = (OFF[c.zone] || 7) * 36e5, a = Date.parse(c.date + 'T' + c.start + ':00Z') - o, b = Date.parse(c.date + 'T' + c.end + ':00Z') - o;
    return [a, b <= a ? b + 864e5 : b];
  }

  /* ---------- filters: burned into the photo. css is the live view's close match, the numbers are the real thing ----------
     sat: colour kept; con: contrast; lift: how far black is raised; r g b: gain per channel; tint: [amount, r, g, b] pulls
     every tone toward a colour; sh: colour added to the shadows; grain and vig: film grain and darker corners. */
  var F = {
    asli:   { id: 'Asli', en: 'Natural', css: 'none' },
    melati: { id: 'Melati', en: 'Jasmine', css: 'brightness(1.09) contrast(.93) saturate(.9)', sat: .9, con: .92, lift: 14, r: 1.07, g: 1.055, b: 1.04 },
    senja:  { id: 'Senja', en: 'Dusk', css: 'sepia(.26) saturate(1.3) brightness(1.04)', sat: 1.12, con: 1.02, lift: 8, r: 1.1, g: 1.01, b: .86, vig: .16 },
    film:   { id: 'Rol film', en: 'Film roll', css: 'contrast(1.08) saturate(.86) sepia(.12)', sat: .84, con: 1.1, lift: 20, r: 1.05, g: 1.0, b: .93, sh: [-5, 5, 6], grain: 15, vig: .26 },
    arsip:  { id: 'Arsip', en: 'Archive', css: 'sepia(.72) contrast(.92) brightness(1.03)', sat: .3, con: .94, lift: 24, r: 1.04, g: 1, b: .94, tint: [.34, 196, 152, 104], grain: 20, vig: .34 },
    perak:  { id: 'Perak', en: 'Silver', css: 'grayscale(1) contrast(1.16)', sat: 0, con: 1.18, lift: 6, r: 1, g: 1, b: 1, grain: 12, vig: .22 }
  };
  var ORDER = ['asli', 'melati', 'senja', 'film', 'arsip', 'perak'];
  function apply(ctx, w, h, key) {
    var f = F[key] || F.asli; if (!f.con) return;
    var im = ctx.getImageData(0, 0, w, h), a = im.data, n = a.length, i, L = [f.r, f.g, f.b].map(function (g, c) {
      var u = new Uint8ClampedArray(256), T = f.tint, s = f.sh ? f.sh[c] : 0;
      for (var v = 0; v < 256; v++) {
        var x = ((v / 255 - .5) * f.con + .5) * 255 * g; x = f.lift + x * (255 - f.lift) / 255; x += s * (1 - v / 255);
        if (T) x = x * (1 - T[0]) + T[0] * (T[c + 1] * (.35 + .95 * v / 255)); u[v] = x;
      }
      return u;
    });
    var R = L[0], G = L[1], B = L[2], s = f.sat, k = 1 - s, gr = f.grain || 0, N = null, W = w * 4;
    if (gr) { N = new Int8Array(65536); for (i = 0; i < 65536; i++) N[i] = (Math.random() + Math.random() - 1) * gr; }
    for (i = 0; i < n; i += 4) {
      var r = a[i], g = a[i + 1], b = a[i + 2], y = (r * .3 + g * .59 + b * .11) * k;
      r = r * s + y; g = g * s + y; b = b * s + y;
      r = R[r < 0 ? 0 : r > 255 ? 255 : r | 0]; g = G[g < 0 ? 0 : g > 255 ? 255 : g | 0]; b = B[b < 0 ? 0 : b > 255 ? 255 : b | 0];
      if (N) { var z = N[((i >> 3) + ((i / W) | 0) * 7919) & 65535]; r += z; g += z; b += z; }
      a[i] = r; a[i + 1] = g; a[i + 2] = b;
    }
    ctx.putImageData(im, 0, 0);
    if (f.vig) {
      var v = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .42, w / 2, h / 2, Math.hypot(w, h) * .56);
      v.addColorStop(0, 'rgba(30,18,14,0)'); v.addColorStop(1, 'rgba(30,18,14,' + f.vig + ')'); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    }
  }
  /* the orange date in the corner, drawn as the seven small lamps of an old camera */
  var SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  function stamp(ctx, w, h, at, zone) {
    var x = local(at, zone), s = p2(x.getUTCDate()) + ' ' + p2(x.getUTCMonth() + 1) + " '" + p2(x.getUTCFullYear() % 100);
    var u = Math.min(w, h) * .034, gap = u * .3, W = 0, cw = function (c) { return c === ' ' ? u * .5 : c === "'" ? u * .28 : u * .56; };
    s.split('').forEach(function (c) { W += cw(c) + gap; });
    var px = w - W - u * 1.3, py = h - u * 2.3;
    ctx.save(); ctx.strokeStyle = '#FFB057'; ctx.shadowColor = 'rgba(255,96,20,.95)'; ctx.shadowBlur = u * .5; ctx.lineWidth = u * .13; ctx.lineCap = 'round'; ctx.beginPath();
    s.split('').forEach(function (c) {
      var a = u * .56, e = u * .09, q = { a: [e, 0, a - e, 0], b: [a, e, a, u / 2 - e], c: [a, u / 2 + e, a, u - e], d: [e, u, a - e, u], e: [0, u / 2 + e, 0, u - e], f: [0, e, 0, u / 2 - e], g: [e, u / 2, a - e, u / 2] };
      if (c === "'") { ctx.moveTo(px + u * .12, py); ctx.lineTo(px + u * .06, py + u * .22); }
      else (SEG[c] || '').split('').forEach(function (k) { var z = q[k]; ctx.moveTo(px + z[0], py + z[1]); ctx.lineTo(px + z[2], py + z[3]); });
      px += cw(c) + gap;
    });
    ctx.stroke(); ctx.shadowBlur = 0; ctx.stroke(); ctx.restore();
  }
  function jpg(cv, q) { return new Promise(function (ok, no) { cv.toBlob(function (b) { if (b) ok(b); else no(new Error('jpeg')); }, 'image/jpeg', q); }); }
  /* source (video frame or picture) to the two files kept: 1920 px at most on the long side, and a 480 px one for the album */
  function develop(src, sx, sy, sw, sh, o) {
    var k = Math.min(1, 1920 / Math.max(sw, sh)), w = Math.round(sw * k), h = Math.round(sh * k);
    var c = d.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high';
    x.drawImage(src, sx, sy, sw, sh, 0, 0, w, h); apply(x, w, h, o.filter); if (o.stamp) stamp(x, w, h, o.at, o.zone);
    var j = 480 / Math.max(w, h), s = d.createElement('canvas'); s.width = Math.round(w * j); s.height = Math.round(h * j);
    var y = s.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, s.width, s.height);
    return Promise.all([jpg(c, .82), jpg(s, .74)]).then(function (r) { return { full: r[0], thumb: r[1] }; });
  }

  /* ---------- a small store on the device: shots that still wait for signal, and the demo's photos ---------- */
  var mem = {}, dbp = null;
  function idb() {
    return dbp || (dbp = new Promise(function (ok) {
      try { var r = indexedDB.open('nawala-kamera', 1); r.onupgradeneeded = function () { r.result.createObjectStore('foto', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = r.onblocked = function () { ok(null); }; } catch (e) { ok(null); }
    }));
  }
  function tx(mode, fn) {
    return idb().then(function (db) {
      if (!db) return null;
      return new Promise(function (ok) { try { var x = db.transaction('foto', mode), r = fn(x.objectStore('foto')); x.oncomplete = function () { ok(r && r.result !== undefined ? r.result : true); }; x.onerror = x.onabort = function () { ok(null); }; } catch (e) { ok(null); } });
    });
  }
  var store = {
    put: function (o) { mem[o.id] = o; return tx('readwrite', function (s) { return s.put(o); }).then(function (r) { return r !== null; }); },
    del: function (id) { delete mem[id]; return tx('readwrite', function (s) { return s.delete(id); }); },
    all: function (box) { return tx('readonly', function (s) { return s.getAll(); }).then(function (r) { (Array.isArray(r) ? r : []).forEach(function (o) { if (!mem[o.id]) mem[o.id] = o; }); return Object.keys(mem).map(function (k) { return mem[k]; }).filter(function (o) { return o.box === box; }).sort(function (a, b) { return a.at - b.at; }); }); }
  };

  /* ---------- the demo: sample couple, sample prints; nothing leaves the device ---------- */
  var A = '../assets/img/';
  var SAMPLE = [['pasangan/B4-akad-04-walking', 'Tante Rina'], ['pasangan/B4-akad-05-closeup', 'Dinda'], ['pasangan/B1-jawa-09-laughing', 'Gilang'], ['pasangan/B1-jawa-08-hands', 'Pak Hendra'],
    ['pasangan/B4-akad-07-standing', 'Dinda'], ['pasangan/B1-jawa-06-seated', 'Keluarga Santoso'], ['pasangan/B1-jawa-04-walking', 'Gilang'], ['pasangan/B4-akad-06-seated', 'Tante Rina']];
  function samples(filter) {
    return Promise.all(SAMPLE.map(function (s, i) {
      return new Promise(function (ok) {
        var im = new Image(); im.onload = function () {
          var c = d.createElement('canvas'), h = Math.round(im.width * 4 / 3); c.width = im.width; c.height = Math.min(h, im.height); var x = c.getContext('2d', { willReadFrequently: true });
          x.drawImage(im, 0, 0); apply(x, c.width, c.height, filter);
          jpg(c, .82).then(function (b) { var u = URL.createObjectURL(b); ok({ id: 'c' + i, src: u, thumb: u, who: s[1], at: Date.now() - (SAMPLE.length - i) * 11 * 6e4, sample: true }); });
        }; im.onerror = function () { ok(null); }; im.src = A + s[0] + '.webp';
      });
    })).then(function (l) { return l.filter(Boolean); });
  }

  /* ---------- the album: a grid of prints, one opens out of its place ---------- */
  function album(root, o) {
    var list = [], sel = {}, picking = false, cur = -1, dlg = $('#satu'), img = $('#satu-img'), cap = $('#satu-kata'), acts = $('#satu-aksi');
    function cell(p) { return '<button type="button" class="cetak' + (p.hidden ? ' is-tutup' : '') + '" data-id="' + esc(p.id) + '" aria-label="' + esc(t('Foto dari ', 'Photo by ') + p.who) + '"><img src="' + esc(p.thumb) + '" alt="" loading="lazy" decoding="async"><i></i></button>'; }
    function draw() { root.innerHTML = list.map(cell).join(''); marks(); }
    function marks() { root.classList.toggle('is-pilih', picking); $$('.cetak', root).forEach(function (b) { b.setAttribute('aria-pressed', String(!!sel[b.getAttribute('data-id')])); }); }
    function show(i) {
      cur = (i + list.length) % list.length; var p = list[cur]; img.src = p.thumb; img.alt = t('Foto dari ', 'Photo by ') + p.who;
      if (p.src !== p.thumb) { var big = new Image(); big.onload = function () { if (list[cur] === p) img.src = p.src; }; big.src = p.src; }
      cap.innerHTML = '<b>' + esc(p.who) + '</b> <span>' + esc(clock(p.at, o.zone()) + ', ' + (cur + 1) + t(' dari ', ' of ') + list.length) + '</span>';
      acts.innerHTML = '<button type="button" class="pill" data-a="simpan">' + t('Simpan foto', 'Save photo') + '</button>' + (o.acts ? o.acts(p) : '');
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('.cetak'); if (!b) return; var id = b.getAttribute('data-id');
      if (picking) { if (sel[id]) delete sel[id]; else sel[id] = 1; marks(); if (o.onPick) o.onPick(Object.keys(sel)); return; }
      show(list.findIndex(function (p) { return String(p.id) === id; })); dlg.showModal();
    });
    acts.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'), p = list[cur]; if (!b || !p) return; var a = b.getAttribute('data-a');
      if (a === 'simpan') return save(p.src, 'nawala-' + (cur + 1) + '.jpg');
      if (o.onAct) o.onAct(a, p, b);
    });
    $('#satu-x').addEventListener('click', function () { dlg.close(); });
    $('#satu-kiri').addEventListener('click', function () { show(cur - 1); });
    $('#satu-kanan').addEventListener('click', function () { show(cur + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
    var x0 = null, y0 = 0; img.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
    dlg.addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) show(cur + (dx < 0 ? 1 : -1)); });
    dlg.addEventListener('pointercancel', function () { x0 = null; });
    return {
      set: function (l) { list = l; draw(); },
      close: function () { if (dlg.open) dlg.close(); },
      pick: function (on) { picking = on; sel = {}; marks(); if (o.onPick) o.onPick([]); },
      picked: function () { return Object.keys(sel); },
      again: function () { if (dlg.open && list.length) show(Math.min(cur, list.length - 1)); }
    };
  }
  function down(blob, name) { var a = d.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
  /* phones: the share sheet has "Save to Photos"; elsewhere a plain download */
  function save(src, name) {
    return fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      var f; try { f = new File([b], name, { type: 'image/jpeg' }); } catch (e) {}
      if (f && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(function (e) { if (e && e.name !== 'AbortError') down(b, name); });
      down(b, name);
    }).catch(function () { say(t('Foto belum bisa diunduh. Periksa sambungan, lalu coba lagi.', 'The photo cannot be downloaded yet. Check the connection, then try again.')); });
  }
  /* a zip without compression: photos are already small */
  var CRC = null;
  function crc(u) { var i, c, j; if (!CRC) { CRC = new Uint32Array(256); for (i = 0; i < 256; i++) { c = i; for (j = 0; j < 8; j++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[i] = c; } } c = -1; for (i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
  function zip(files) {   // [{name, bytes}]
    var parts = [], cen = [], at = 0, te = new TextEncoder();
    files.forEach(function (f) {
      var n = te.encode(f.name), k = crc(f.bytes), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
      [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x800, 2], [12, 33, 2], [14, k, 4], [18, f.bytes.length, 4], [22, f.bytes.length, 4], [26, n.length, 2]].forEach(function (z) { h['setUint' + z[2] * 8](z[0], z[1], true); });
      [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x800, 2], [14, 33, 2], [16, k, 4], [20, f.bytes.length, 4], [24, f.bytes.length, 4], [28, n.length, 2], [42, at, 4]].forEach(function (z) { c['setUint' + z[2] * 8](z[0], z[1], true); });
      parts.push(h.buffer, n, f.bytes); cen.push(c.buffer, n); at += 30 + n.length + f.bytes.length;
    });
    var size = cen.reduce(function (s, x) { return s + x.byteLength; }, 0), e = new DataView(new ArrayBuffer(22));
    [[0, 0x06054b50, 4], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, at, 4]].forEach(function (z) { e['setUint' + z[2] * 8](z[0], z[1], true); });
    return new Blob(parts.concat(cen, [e.buffer]), { type: 'application/zip' });
  }
  /* what is sold: guests, and the price in thousands of rupiah (the one place for it; null = no price shown). The database takes only these sizes. */
  var SIZES = [[50, 149], [100, 269], [150, 389]];
  function price(n) { var v = SIZES.filter(function (x) { return x[0] === n; })[0]; return !v ? null : v[1] ? 'Rp' + v[1] + t('rb', 'k') : ''; }
  function uuid() { if (crypto.randomUUID) return crypto.randomUUID(); var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; return Array.prototype.map.call(b, function (x, i) { return (i === 4 || i === 6 || i === 8 || i === 10 ? '-' : '') + (x + 256).toString(16).slice(1); }).join(''); }

  return { P: P, EN: EN, t: t, $: $, $$: $$, esc: esc, words: words, say: say, clock: clock, day: day, range: range, F: F, ORDER: ORDER, apply: apply, stamp: stamp, develop: develop,
    store: store, samples: samples, album: album, save: save, down: down, zip: zip, uuid: uuid, A: A, SIZES: SIZES, price: price };
})();
