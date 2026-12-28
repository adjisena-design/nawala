/* The sealed envelope (28 Dec 2026, after a reference reel of the owner's): the guest finds a closed envelope filling the
   screen, held by a wax seal; a tap breaks the seal, the flap lifts and the invitation comes out.
   One choice is one short code, "<paper>.<wax>.<emblem>.<shape>" (for example "hijau.emas.inisial.bulat"), so it fits in
   the shared link (a=), in the visitor's set (set.amplop) and in an order's draft (draft.amplop). No code: the design's own
   opening, Nawala with the letter.
   Everything is drawn here, no pictures: the paper colour is a flat layer under see-through folds, so a new colour can
   spread from the finger like ink. Transform and opacity only; still under reduced motion.
   Used by both invitations (only fetched when there is an envelope, or inside the room), by the Ruang Imajinasi (coba.js)
   and by the couple's form (assets/js/builder.js). Styles are in this file so the first paint has them. */
window.NAWALA_AMPLOP = (function () {
  'use strict';
  var d = document, BASE = (function () { var s = d.currentScript && d.currentScript.src; return s ? s.replace(/undangan\/amplop\.js.*$/, '') : '../'; })();
  function calm() { return matchMedia('(prefers-reduced-motion: reduce)').matches; }

  /* key, colour, Indonesian, English */
  var KERTAS = [['gading', '#F1E8D8', 'Gading', 'Ivory'], ['putih', '#FAF8F5', 'Putih', 'White'], ['mawar', '#F0CBD4', 'Merah muda', 'Blush'], ['persik', '#F2CBB2', 'Persik', 'Peach'],
    ['pasir', '#D9C39A', 'Pasir', 'Sand'], ['kunyit', '#DDAA4C', 'Kunyit', 'Turmeric'], ['terakota', '#B4593B', 'Terakota', 'Terracotta'], ['cokelat', '#6A4936', 'Cokelat', 'Brown'],
    ['sage', '#B7C6AC', 'Sage', 'Sage'], ['zaitun', '#77815B', 'Zaitun', 'Olive'], ['hijau', '#24483A', 'Hijau tua', 'Deep green'], ['langit', '#B4CCE1', 'Langit', 'Sky'],
    ['laut', '#234069', 'Biru laut', 'Navy'], ['fuchsia', '#C22F78', 'Fuchsia', 'Fuchsia'], ['marun', '#6C1D2E', 'Marun', 'Maroon'], ['arang', '#38373C', 'Arang', 'Charcoal']];
  var LILIN = [['merah', '#A5282D', 'Merah', 'Red'], ['marun', '#641A2B', 'Marun', 'Maroon'], ['jambu', '#D4738C', 'Jambu', 'Rose'], ['tembaga', '#A75B38', 'Tembaga', 'Copper'], ['emas', '#BC8E3B', 'Emas', 'Gold'],
    ['sage', '#8FA57F', 'Sage', 'Sage'], ['hijau', '#1F4C3B', 'Hijau tua', 'Deep green'], ['biru', '#2C4C7C', 'Biru', 'Blue'], ['arang', '#3C3B40', 'Arang', 'Charcoal'], ['mutiara', '#E8DFD1', 'Mutiara', 'Pearl']];
  var CAP = [['nawala', 'Nawala', 'Nawala'], ['inisial', 'Inisial', 'Initials'], ['hati', 'Hati', 'Heart'], ['cincin', 'Cincin', 'Rings'], ['melati', 'Melati', 'Jasmine'], ['gunungan', 'Gunungan', 'Gunungan']];
  var BENTUK = [['bulat', 'Bulat', 'Round'], ['kelopak', 'Kelopak', 'Petal'], ['lonjong', 'Lonjong', 'Oval']];
  /* ready pairings, shown first */
  var PADUAN = [['gading.merah.nawala.bulat', 'Gading', 'Ivory'], ['hijau.emas.inisial.bulat', 'Rimba', 'Forest'], ['mawar.marun.melati.kelopak', 'Melati', 'Jasmine'], ['laut.mutiara.cincin.bulat', 'Samudra', 'Ocean'],
    ['marun.emas.gunungan.bulat', 'Keraton', 'Palace'], ['sage.mutiara.hati.lonjong', 'Embun', 'Dew'], ['persik.tembaga.melati.kelopak', 'Senja', 'Dusk'], ['fuchsia.hijau.hati.bulat', 'Kembang', 'Bloom'], ['arang.jambu.inisial.lonjong', 'Malam', 'Night'], ['putih.sage.cincin.bulat', 'Kapas', 'Cotton']];

  function row(list, k) { for (var i = 0; i < list.length; i++) if (list[i][0] === k) return list[i]; return null; }
  function baca(kode) {
    var m = typeof kode === 'string' ? kode.split('.') : [];
    if (m.length !== 4 || !row(KERTAS, m[0]) || !row(LILIN, m[1]) || !row(CAP, m[2]) || !row(BENTUK, m[3])) return null;
    return { kertas: m[0], lilin: m[1], cap: m[2], bentuk: m[3] };
  }
  function tulis(o) { return [o.kertas, o.lilin, o.cap, o.bentuk].join('.'); }
  function kata(kode, en) {   /* in words, for an order message */
    var o = baca(kode), n = en ? 3 : 2; if (!o) return '';
    return (en ? 'paper ' : 'kertas ') + row(KERTAS, o.kertas)[n].toLowerCase() + (en ? ', wax ' : ', lilin ') + row(LILIN, o.lilin)[n].toLowerCase() +
      (en ? ', emblem ' : ', lambang ') + row(CAP, o.cap)[n - 1] + ', ' + row(BENTUK, o.bentuk)[n - 1].toLowerCase();
  }
  function terang(hex) { var c = [1, 3, 5].map(function (k) { return parseInt(hex.slice(k, k + 2), 16); }); return (c[0] * .299 + c[1] * .587 + c[2] * .114) > 150; }

  /* ---------- the wax seal, one drawing ---------- */
  var GAMBAR = {
    hati: '<path fill="currentColor" d="M50 84C26 67 12 53 12 36a19.5 19.5 0 0 1 38-6 19.5 19.5 0 0 1 38 6c0 17-14 31-38 48z"/>',
    cincin: '<g fill="none" stroke="currentColor" stroke-width="5.5"><circle cx="36" cy="60" r="21"/><circle cx="64" cy="60" r="21"/></g><path fill="currentColor" d="m36 36-10-11 5-8h10l5 8z"/>',
    melati: '<g fill="currentColor">' + [0, 72, 144, 216, 288].map(function (a) { return '<path transform="rotate(' + a + ' 50 52)" d="M50 45C36 34 36 18 50 8c14 10 14 26 0 37z"/>'; }).join('') + '<circle cx="50" cy="52" r="5"/></g>',
    gunungan: '<g fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M50 3c5 22 33 35 33 60 0 13-8 19-18 19H35c-10 0-18-6-18-19C17 38 45 25 50 3z"/><path d="M50 82V34M50 70c-12 0-18-6-18-15M50 70c12 0 18-6 18-15M50 53c-8 0-11-4-11-10M50 53c8 0 11-4 11-10M40 82v12h20V82"/></g>',
    nawala: '<g fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M31 40h38v27H31z"/><path d="m32 42 18 14 18-14"/><path d="M27 47C19 29 9 24 1 26c0 9 4 14 9 16-3 1-5 1-6 1 2 8 8 12 14 12-2 1-4 2-5 2 4 5 9 6 14 4M73 47c8-18 18-23 26-21 0 9-4 14-9 16 3 1 5 1 6 1-2 8-8 12-14 12 2 1 4 2 5 2-4 5-9 6-14 4"/></g>'
  };
  function tepi(bentuk) {   /* the poured edge: never quite regular */
    var p = [], n = 80;
    for (var i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, w = 2.4 * Math.sin(2 * a + .6) + 1.8 * Math.sin(3 * a + 2) + 1.1 * Math.sin(7 * a + 1), rx = 93, ry = 93;
      if (bentuk === 'kelopak') { w = w * .4 + 5 * Math.cos(10 * a); rx = ry = 91; }
      if (bentuk === 'lonjong') { rx = 78; ry = 97; }
      p.push([110 + (rx + w) * Math.cos(a), 110 + (ry + w) * Math.sin(a)]);
    }
    return 'M' + p.map(function (q, i) { var z = p[(i + 1) % n]; return (i ? 'Q' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ' ' : '') + ((q[0] + z[0]) / 2).toFixed(1) + ' ' + ((q[1] + z[1]) / 2).toFixed(1); }).join('') + 'Z';
  }
  var nomor = 0;
  function aman(s) { return String(s || '').replace(/[&<>"]/g, ''); }
  function segel(o, ini) {
    var id = 'sg' + (++nomor), path = tepi(o.bentuk), w = row(LILIN, o.lilin)[1], rx = o.bentuk === 'lonjong' ? 55 : 63, ry = o.bentuk === 'lonjong' ? 72 : 63, light = terang(w);
    var gb = o.cap === 'inisial' ? '<text x="50" y="65" text-anchor="middle" fill="currentColor" font-family="var(--display,Georgia,serif)" font-weight="600" font-size="' + (o.bentuk === 'lonjong' ? 38 : 44) + '">' + aman((ini || ['L', 'B'])[0]) + '<tspan font-size="24" dy="-3">&amp;</tspan><tspan dy="3">' + aman((ini || ['L', 'B'])[1]) + '</tspan></text>' : GAMBAR[o.cap];
    var s = o.cap === 'inisial' ? 1 : .8, at = 110 - 50 * s;
    function cap(x, y, col, op) { return '<g transform="translate(' + (at + x) + ' ' + (at + y) + ') scale(' + s + ')" color="' + col + '" opacity="' + op + '">' + gb + '</g>'; }
    return '<svg viewBox="0 0 220 220" aria-hidden="true"><defs><clipPath id="' + id + 'c"><path d="' + path + '"/></clipPath>' +
      '<radialGradient id="' + id + 'g" cx=".34" cy=".26" r=".8"><stop offset="0" stop-color="#fff" stop-opacity="' + (light ? .7 : .42) + '"/><stop offset=".42" stop-color="#fff" stop-opacity=".04"/><stop offset=".74" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity="' + (light ? .24 : .4) + '"/></radialGradient>' +
      '<linearGradient id="' + id + 'd" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#000" stop-opacity="' + (light ? .16 : .3) + '"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>' +
      '<radialGradient id="' + id + 's"><stop offset=".72" stop-color="#1a0d10" stop-opacity=".42"/><stop offset="1" stop-color="#1a0d10" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="113" cy="119" rx="' + (o.bentuk === 'lonjong' ? 92 : 107) + '" ry="' + (o.bentuk === 'lonjong' ? 109 : 106) + '" fill="url(#' + id + 's)" opacity=".7"/>' +
      '<g clip-path="url(#' + id + 'c)"><rect class="sg__w" width="220" height="220" fill="' + w + '"/><g class="sg__t"></g></g>' +
      '<path d="' + path + '" fill="url(#' + id + 'g)"/><path d="' + path + '" fill="none" stroke="#fff" stroke-opacity="' + (light ? .8 : .34) + '" stroke-width="2" transform="translate(1.6 1.8) scale(.984)"/>' +
      '<ellipse cx="110" cy="110" rx="' + rx + '" ry="' + ry + '" fill="url(#' + id + 'd)"/>' +
      '<ellipse cx="111" cy="111.5" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#fff" stroke-opacity="' + (light ? .85 : .36) + '" stroke-width="2.4"/>' +
      '<ellipse cx="109.3" cy="109" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="#000" stroke-opacity="' + (light ? .26 : .42) + '" stroke-width="2.4"/>' +
      cap(1.5, 1.9, '#fff', light ? .95 : .5) + cap(-1.1, -1.3, '#000', light ? .5 : .55) + cap(0, 0, w, .94) + cap(0, 0, '#fff', light ? .25 : .1) + '</svg>';
  }

  /* ---------- the envelope ---------- */
  function isi(cap, o, ini) { cap.innerHTML = '<i class="amp__b amp__b--l">' + segel(o, ini) + '</i><i class="amp__b amp__b--r">' + segel(o, ini) + '</i><i class="amp__u">' + segel(o, ini) + '</i>'; }
  function buat(kode, ini) {
    var o = baca(kode) || baca(PADUAN[0][0]), el = d.createElement('div'); el.className = 'amp'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="amp__badan"><i class="amp__w"></i><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 38 50 62 0 100z" fill="#000" fill-opacity=".045"/><path d="M100 38 50 62l50 38z" fill="#000" fill-opacity=".07"/><path d="M0 100 50 60l50 40z" fill="#fff" fill-opacity=".09"/><path d="M0 100 50 60l50 40" fill="none" stroke="#000" stroke-opacity=".17" stroke-width="1.2" vector-effect="non-scaling-stroke"/><path d="M0 100.3 50 60.3l50 40" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1" vector-effect="non-scaling-stroke"/></svg></div>' +
      '<div class="amp__bayang"></div><div class="amp__tutup"><i class="amp__w"></i><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 37.7 50 55.7l50-18" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>' +
      '<div class="amp__cap"></div>';
    el._ini = ini; warna(el, o); isi(el.querySelector('.amp__cap'), o, ini); el._o = o;
    return el;
  }
  function warna(el, o) {
    var hex = row(KERTAS, o.kertas)[1];
    Array.prototype.forEach.call(el.querySelectorAll('.amp__w'), function (w) { w.style.backgroundColor = hex; });
  }
  function inisial(el, ini) { if (String(el._ini) === String(ini)) return; el._ini = ini; if (el._o.cap === 'inisial') isi(el.querySelector('.amp__cap'), el._o, ini); }
  /* change what is different; pt (px inside the envelope) is where the new colour starts to spread */
  function ubah(el, kode, pt) {
    var o = baca(kode), was = el._o, cap = el.querySelector('.amp__cap'); if (!o) return;
    var still = calm() || !el.animate, W = el.clientWidth, H = el.clientHeight; el._o = o;
    if (o.kertas !== was.kertas) {
      if (still) warna(el, o);
      else {
        var x = pt ? pt.x : W / 2, y = pt ? pt.y : H * .56, r = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 8, hex = row(KERTAS, o.kertas)[1];
        Array.prototype.forEach.call(el.querySelectorAll('.amp__w'), function (w) {
          var t = d.createElement('b'); t.style.cssText = 'left:' + (x - r) + 'px;top:' + (y - r) + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px;background:' + hex; w.appendChild(t);
          var an = t.animate([{ transform: 'scale(.03)' }, { transform: 'scale(1)' }], { duration: 760, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' });
          an.onfinish = function () { w.style.backgroundColor = hex; while (w.firstChild && w.firstChild !== t) w.firstChild.remove(); t.remove(); };
        });
      }
    }
    if (o.cap !== was.cap || o.bentuk !== was.bentuk) {
      isi(cap, o, el._ini);
      if (!still) cap.lastChild.animate([{ transform: 'scale(1.22)', opacity: .2 }, { transform: 'scale(.95)', opacity: 1, offset: .55 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
    } else if (o.lilin !== was.lilin) {
      if (still) return isi(cap, o, el._ini);
      var g = cap.lastChild.querySelector('.sg__t'), c = d.createElementNS('http://www.w3.org/2000/svg', 'circle'), box = cap.getBoundingClientRect(), root = el.getBoundingClientRect();
      var k = 220 / cap.clientWidth, sx = pt ? (pt.x - (box.left - root.left)) * k : 110, sy = pt ? (pt.y - (box.top - root.top)) * k : 110;
      sx = Math.min(200, Math.max(20, sx)); sy = Math.min(200, Math.max(20, sy));
      c.setAttribute('cx', sx); c.setAttribute('cy', sy); c.setAttribute('r', 200); c.setAttribute('fill', row(LILIN, o.lilin)[1]); c.style.transformOrigin = sx + 'px ' + sy + 'px'; g.appendChild(c);
      c.animate([{ transform: 'scale(.02)' }, { transform: 'scale(1)' }], { duration: 620, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' }).onfinish = function () { if (el._o === o) isi(cap, o, el._ini); };
    }
  }

  /* ---------- on the invitation's opening (#gate, both engines) ---------- */
  function initials() { var D = window.NAWALA_INVITE || {}; return [(D.bride && D.bride.short || 'L').charAt(0).toUpperCase(), (D.groom && D.groom.short || 'B').charAt(0).toUpperCase()]; }
  function pasang(kode, pt) {
    var gate = d.getElementById('gate'), root = d.documentElement; if (!gate) return;
    var o = baca(kode), el = gate.querySelector('.amp');
    if (!o) { root.removeAttribute('data-amplop'); if (el) el.remove(); return; }
    root.setAttribute('data-amplop', terang(row(KERTAS, o.kertas)[1]) ? 'terang' : 'gelap');
    if (el) { inisial(el, initials()); return ubah(el, kode, pt); }
    el = buat(kode, initials()); gate.insertBefore(el, gate.querySelector('.gate__head'));
    el.addEventListener('click', function () { d.getElementById('open').click(); });
  }

  /* ---------- the choices: ready pairings, paper, wax, emblem and shape ----------
     opts: kode, en, ini, asli [id, en] (the label of "no envelope"), pilih(kode, pt), sasaran() -> {el, k} (what a colour
     can be dropped on, and its scale) */
  function pilihan(host, opts) {
    var kode = opts.kode || '', en = !!opts.en, bag = 'paduan', n = en ? 2 : 1;
    function t(a, b) { return en ? b : a; }
    function btn(cls, attr, label, inner) { return '<button type="button" class="' + cls + '" ' + attr + ' aria-label="' + label + '" title="' + label + '">' + inner + '</button>'; }
    host.classList.add('ampp');
    host.innerHTML = '<div class="ampp__tab" role="group" aria-label="' + t('Bagian amplop', 'Parts of the envelope') + '">' +
        [['paduan', t('Paduan', 'Sets')], ['kertas', t('Kertas', 'Paper')], ['lilin', t('Lilin', 'Wax')], ['cap', t('Lambang', 'Emblem')]].map(function (b) { return '<button type="button" data-bag="' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>' +
      '<div class="ampp__b" data-b="paduan"><div class="ampp__mini"></div></div>' +
      '<div class="ampp__b" data-b="kertas"><h3>' + t('Kertas', 'Paper') + '</h3><div class="ampp__w">' + KERTAS.map(function (k) { return btn('ampp__c', 'data-kertas="' + k[0] + '"', k[n + 1], '<i style="background:' + k[1] + '"></i>'); }).join('') + '</div></div>' +
      '<div class="ampp__b" data-b="lilin"><h3>' + t('Lilin', 'Wax') + '</h3><div class="ampp__w">' + LILIN.map(function (k) { return btn('ampp__c', 'data-lilin="' + k[0] + '"', k[n + 1], '<i class="ampp__lilin" style="background-color:' + k[1] + '"></i>'); }).join('') + '</div></div>' +
      '<div class="ampp__b" data-b="cap"><h3>' + t('Lambang dan bentuk', 'Emblem and shape') + '</h3><div class="ampp__w ampp__w--cap"></div></div>';
    var mini = host.querySelector('.ampp__mini'), caps = host.querySelector('.ampp__w--cap'), ini = opts.ini || ['L', 'B'];
    function minis() {
      mini.textContent = '';
      [['', t(opts.asli[0], opts.asli[1])]].concat(PADUAN.map(function (p) { return [p[0], p[n]]; })).forEach(function (p) {
        var b = d.createElement('button'); b.type = 'button'; b.className = 'ampp__m'; b.setAttribute('data-kode', p[0]);
        var i = d.createElement('i'); if (p[0]) i.appendChild(buat(p[0], ini)); else i.innerHTML = '<img src="' + BASE + 'assets/img/nawala-hero-480.webp" alt="" loading="lazy" width="480" height="413">';
        b.appendChild(i); var s = d.createElement('span'); s.textContent = p[1]; b.appendChild(s); mini.appendChild(b);
      });
    }
    function kini() { return baca(kode) || baca(PADUAN[0][0]); }
    function cap() {
      var o = kini();
      caps.innerHTML = CAP.map(function (c) { return btn('ampp__c ampp__c--cap', 'data-cap="' + c[0] + '"', c[n], segel({ lilin: o.lilin, cap: c[0], bentuk: o.bentuk }, ini)); }).join('') + '<hr>' +
        BENTUK.map(function (b) { return btn('ampp__c ampp__c--cap', 'data-bentuk="' + b[0] + '"', b[n], segel({ lilin: o.lilin, cap: o.cap, bentuk: b[0] }, ini)); }).join('');
    }
    function tanda() {
      var o = baca(kode) || {};
      Array.prototype.forEach.call(host.querySelectorAll('button'), function (b) {
        var g = b.getAttribute('data-bag'); if (g) return b.setAttribute('aria-pressed', String(g === bag));
        var on = b.hasAttribute('data-kode') ? b.getAttribute('data-kode') === kode : ['kertas', 'lilin', 'cap', 'bentuk'].some(function (k) { return b.hasAttribute('data-' + k) && b.getAttribute('data-' + k) === o[k]; });
        b.setAttribute('aria-pressed', String(on));
      });
      Array.prototype.forEach.call(host.querySelectorAll('.ampp__b'), function (x) { x.classList.toggle('is-on', x.getAttribute('data-b') === bag); });
    }
    function ambil(b, pt) {
      if (b.hasAttribute('data-bag')) { bag = b.getAttribute('data-bag'); return tanda(); }
      if (b.hasAttribute('data-kode')) kode = b.getAttribute('data-kode');
      else { var o = kini(), was = o.lilin; ['kertas', 'lilin', 'cap', 'bentuk'].forEach(function (k) { if (b.hasAttribute('data-' + k)) o[k] = b.getAttribute('data-' + k); }); kode = tulis(o); }
      var f = d.activeElement === b ? ['data-cap', 'data-bentuk'].filter(function (k) { return b.hasAttribute(k); })[0] : '', v = f && b.getAttribute(f);
      cap(); tanda(); if (f) { var again = caps.querySelector('[' + f + '="' + v + '"]'); if (again) again.focus({ preventScroll: true }); }
      opts.pilih(kode, pt);
    }
    var dragged = false;
    host.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || !host.contains(b)) return; if (dragged) { dragged = false; return; } ambil(b); });
    /* a colour can also be carried onto the envelope: it spreads from where it is let go */
    host.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.ampp__c'); dragged = false; if (!b || !opts.sasaran || e.button) return;
      var x0 = e.clientX, y0 = e.clientY, g = null, over = false;
      function where(v) { var s = opts.sasaran(), r = s.el.getBoundingClientRect(); return v.clientX > r.left && v.clientX < r.right && v.clientY > r.top && v.clientY < r.bottom ? { x: (v.clientX - r.left) / s.k, y: (v.clientY - r.top) / s.k } : null; }
      function move(v) {
        if (!g) {
          if (Math.hypot(v.clientX - x0, v.clientY - y0) < 9) return;
          g = b.firstElementChild.cloneNode(true); g.classList.add('ampp__bawa'); d.body.appendChild(g); try { b.setPointerCapture(e.pointerId); } catch (err) {}
        }
        var pt = where(v); over = !!pt; g.style.transform = 'translate(' + (v.clientX - 24) + 'px,' + (v.clientY - 24) + 'px) scale(' + (over ? 1.15 : 1) + ')';
      }
      function end(v) {
        b.removeEventListener('pointermove', move); d.removeEventListener('pointermove', move); d.removeEventListener('pointerup', end); d.removeEventListener('pointercancel', end);
        if (!g) return; g.remove(); dragged = true; setTimeout(function () { dragged = false; }, 60);
        var pt = v.type === 'pointerup' && where(v); if (pt) ambil(b, pt);
      }
      d.addEventListener('pointermove', move); d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
    });
    minis(); cap(); tanda();
    return { inisial: function (v) { if (String(v) === String(ini)) return; ini = v; minis(); cap(); tanda(); }, kode: function () { return kode; } };
  }

  var css = '.amp{position:absolute;inset:0;overflow:hidden;perspective:1500px;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.amp svg,.ampp__c svg{display:block;width:100%;height:100%;stroke:none;overflow:visible}.amp__badan,.amp__tutup,.amp__bayang,.amp__w{position:absolute;inset:0}.amp__badan>svg,.amp__tutup>svg{position:absolute;inset:0}' +
    /* behind the flap the pocket is open: the invitation shows as soon as the flap lifts */
    '.amp__badan{clip-path:polygon(0 36%,50% 54%,100% 36%,100% 101%,0 101%)}.amp__w{overflow:hidden}.amp__w b{position:absolute;border-radius:50%}' +
    '.amp__tutup{clip-path:polygon(0 0,100% 0,100% 38%,50% 56%,0 38%);transform-origin:50% 0;backface-visibility:hidden;-webkit-backface-visibility:hidden}' +
    '.amp__tutup::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.1) 0,rgba(255,255,255,0) 22%,rgba(0,0,0,.075) 56%)}' +
    '.amp__bayang{background:linear-gradient(180deg,rgba(0,0,0,.3) 30%,rgba(0,0,0,.34) 58%);clip-path:polygon(0 0,100% 0,100% 38.9%,50% 57.1%,0 38.9%);opacity:.55}' +
    '.amp__cap{position:absolute;left:50%;top:55%;width:37%;aspect-ratio:1;margin-left:-18.5%;transform:translateY(-50%)}' +
    '.amp__cap i{position:absolute;inset:0;display:block}' +
    '.amp__b--l{clip-path:polygon(0 0,54% 0,46% 22%,56% 41%,45% 60%,54% 80%,47% 100%,0 100%)}.amp__b--r{clip-path:polygon(54% 0,100% 0,100% 100%,47% 100%,54% 80%,45% 60%,56% 41%,46% 22%)}' +
    /* the opening: the seal breaks, the flap lifts toward the guest, the pocket slips down and the invitation is there */
    '[data-amplop] .gate__nw{display:none!important}' +
    '[data-amplop] .gate .gate__head,[data-amplop] .gate .gate__foot{color:var(--amp-ink);pointer-events:none;z-index:1}[data-amplop] .gate .gate__foot .btn{pointer-events:auto}' +
    '[data-amplop=terang]{--amp-ink:#3A3035}[data-amplop=gelap]{--amp-ink:#FFFDF8}' +
    '[data-amplop] .gate .gate__head::before{display:none}[data-amplop] .gate .gate__head h1,[data-amplop] .gate .gate__head p{text-shadow:none}[data-amplop] .gate .gate__head h1 i{color:inherit;opacity:.7}' +
    '[data-amplop] .gate .gate__foot p span{display:block}[data-amplop] .gate .gate__foot p b{display:block;font:560 1.5rem/1.2 var(--display);letter-spacing:-.015em;overflow-wrap:anywhere}' +
    '[data-amplop] .gate .gate__foot .btn{background:#FFFDFB;color:#3A3035;box-shadow:0 0 0 1px rgba(58,48,53,.1),0 10px 22px -12px rgba(30,15,20,.7);text-shadow:none}' +
    '.gate.is-turn .amp{cursor:default}.gate.is-turn .amp__u{opacity:0}' +
    '.gate.is-turn .amp__b{transition:transform .75s cubic-bezier(.3,.1,.4,1) .05s,opacity .4s .35s;opacity:0}' +
    '.gate.is-turn .amp__b--l{transform:translate(-34%,26%) rotate(-24deg)}.gate.is-turn .amp__b--r{transform:translate(34%,20%) rotate(20deg)}' +
    '[data-amplop] .gate.is-turn .gate__head{opacity:0;transform:none;transition:opacity .28s}' +
    '.amp__tutup svg{transition:opacity .2s}.gate.is-turn .amp__tutup svg{opacity:0}.gate.is-turn .amp__bayang{opacity:0;transition:opacity .5s .3s}.gate.is-turn .amp__tutup{transform:rotateX(112deg);transition:transform .95s cubic-bezier(.5,0,.3,1) .22s}' +
    '.gate.is-open .amp__badan{transform:translateY(102%);transition:transform .95s cubic-bezier(.6,0,.3,1) .1s}' +
    /* the choices */
    '.ampp h3{margin:0 0 8px;font-size:16px;font-weight:600;letter-spacing:0;line-height:1.3;font-family:inherit}.ampp button{cursor:pointer;font:inherit;color:inherit}' +
    '.ampp__tab{display:none}.ampp__b+.ampp__b{margin-top:18px}' +
    '.ampp__mini{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:14px 12px}' +
    '.ampp__m{padding:0;border:0;background:none;text-align:center;font-size:15px!important;line-height:1.2!important;font-weight:550!important;min-width:0}' +
    '.ampp__m>i{position:relative;display:grid;place-items:center;aspect-ratio:88/118;margin-bottom:6px;border-radius:14px;overflow:hidden;background:#FFF1F5;box-shadow:0 0 0 1px rgba(58,48,53,.12)}.ampp__m img{width:86%;height:auto}.ampp__m .amp{pointer-events:none}.ampp__m .amp__cap{width:46%;margin-left:-23%}' +
    '.ampp__m span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.ampp__m[aria-pressed=true]>i{box-shadow:0 0 0 2px #fff,0 0 0 4.5px #D8436B}' +
    '.ampp__w{display:flex;flex-wrap:wrap;gap:4px;margin:0 -4px}.ampp__w hr{flex:none;width:1px;height:auto;margin:6px 6px;border:0;background:rgba(58,48,53,.14)}' +
    '.ampp__c{flex:none;width:48px;height:48px;padding:5px;border:0;border-radius:50%;background:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
    '.ampp__c i{display:block;width:38px;height:38px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px rgba(58,48,53,.2)}.ampp__c[aria-pressed=true] i{box-shadow:0 0 0 2.5px #D8436B}' +
    '.ampp__lilin{background-image:radial-gradient(circle at 34% 28%,rgba(255,255,255,.55),rgba(255,255,255,0) 45%,rgba(0,0,0,.22))}' +
    '.ampp__c--cap{width:60px;height:60px;padding:4px}.ampp__c svg{display:block;width:100%;height:100%;pointer-events:none}.ampp__c--cap[aria-pressed=true]{box-shadow:0 0 0 2.5px #D8436B}' +
    '.ampp__bawa{position:fixed;z-index:99;left:0;top:0;width:48px!important;height:48px!important;border-radius:50%;pointer-events:none;box-shadow:0 12px 22px -8px rgba(30,15,20,.6)!important}' +
    '@media (hover:hover){.ampp__c:hover{background:rgba(244,166,192,.28)}.ampp__m:hover>i{box-shadow:0 0 0 2px #F4A6C0}.ampp__m[aria-pressed=true]:hover>i{box-shadow:0 0 0 2px #fff,0 0 0 4.5px #D8436B}}' +
    '@media (prefers-reduced-motion:reduce){.gate .amp *{transition:none!important}}';
  var st = d.createElement('style'); st.id = 'nw-amplop'; st.textContent = css; d.head.appendChild(st);

  if (window.NAWALA_INVITE && d.getElementById('gate')) pasang(window.NAWALA_INVITE.amplop);
  return { KERTAS: KERTAS, LILIN: LILIN, CAP: CAP, BENTUK: BENTUK, PADUAN: PADUAN, baca: baca, tulis: tulis, kata: kata, buat: buat, ubah: ubah, pasang: pasang, pilihan: pilihan };
})();
