/* The couple's side of the guest camera (atur.html): settings, the card with the QR, the album.
   Saves through the cam_* functions (supabase/migrations/20261229_kamera.sql) about a second after the last change.
   In the demo the settings live in this browser and travel inside the QR, so any phone can try the camera. */
(function () {
  'use strict';
  var C = window.NAWALA_KAMERA, DB = window.NAWALA_DB, PO = window.NAWALA_POSTER, P = C.P, $ = C.$, $$ = C.$$, t = C.t, esc = C.esc, DEMO = !!P.demo, TIM = P.as === 'tim';
  C.words();
  var SIZE = 0, MAY = false, WHO = null, SLUG = TIM ? P.u || '' : null, D = null, c = null, KEY = null, SITE = DEMO ? location.origin + '/' : DB.site;
  try { var n = TIM ? 'nawala-tim' : 'nawala-code'; WHO = sessionStorage.getItem(n) || localStorage.getItem(n); } catch (e) {}
  $('#balik').href = DEMO ? '../demo/' : TIM ? '../tim/#pesanan' : '../ruang/#beranda';
  $('#balik-kata').textContent = DEMO ? t('Demo lain', 'Other demos') : TIM ? t('Konsol tim', 'Team console') : t('Ruang kalian', 'Your room');
  function names() { return D.bride && D.groom ? D.bride + ' & ' + D.groom : D.couple; }

  /* ---------- what the camera starts with: the reception from their own invitation ---------- */
  function fresh() {
    var ev = D.events || [], e = ev.filter(function (x) { return x && x.kind === 'resepsi' && x.start; })[0] || ev.filter(function (x) { return x && x.start; })[0] || {};
    var ok = function (s) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(s || ''); };
    return { on: false, guests: SIZE || 50, shots: 15, title: '', date: e.date || D.date || '', start: ok(e.start) ? e.start : '18:00', end: ok(e.end) ? e.end : '22:00', zone: D.zone || 'WIB', filter: 'film', stamp: true, reveal: 'selesai', poster: { style: 'mawar', head: '', line: '', foot: '' } };
  }
  var T0 = 0;
  function change(now) { draw(); state(t('Menyimpan', 'Saving')); clearTimeout(T0); T0 = setTimeout(save, now ? 0 : 800); }
  function state(s) { $('#simpan').textContent = s; }
  function save() {
    T0 = 0;
    if (DEMO) { try { localStorage.setItem('nawala-kamera-atur', JSON.stringify(c)); } catch (e) {} state(t('Demo', 'Demo')); return phone(); }
    if (!c.date) return state(t('Isi tanggalnya dulu', 'Fill in the date first'));
    var sent = JSON.stringify(c);
    DB.rpc('cam_set', { p_who: WHO, p_slug: SLUG, p_cam: c }).then(function (r) {
      if (!r) return shut('kode'); if (!r.ok) return state(t('Periksa tanggal dan jamnya', 'Check the date and the hours'));
      var first = !KEY; KEY = r.key; if (JSON.stringify(c) === sent) state(t('Tersimpan', 'Saved')); if (first) cards(); links(); phone();
    }, function () { state(t('Belum tersimpan, kami coba lagi', 'Not saved yet, trying again')); T0 = setTimeout(save, 5000); });
  }
  addEventListener('beforeunload', function (e) { if (T0 && !DEMO) { save(); e.preventDefault(); } });

  /* ---------- addresses ---------- */
  function demoUrl(more) { return 'kamera/?' + new URLSearchParams(Object.assign({ demo: 1, n: c.shots, f: c.filter, s: c.stamp ? 1 : 0, b: D.bride || '', g: D.groom || '' }, c.title ? { j: c.title } : {}, C.EN ? { lang: 'en' } : {}, more || {})); }
  function guestUrl() { return SITE + (DEMO ? demoUrl() : 'kamera/?u=' + D.slug + '&k=' + KEY); }
  function links() {
    if (!KEY && !DEMO) return; var u = guestUrl();
    $('#wa').href = DB.wa(t('Jadilah fotografer di pernikahan ' + names() + '. Buka tautan ini, tulis nama, lalu potret: ', 'Be a photographer at the wedding of ' + names() + '. Open this link, type your name and start: ') + u).replace(/wa\.me\/\d+/, 'wa.me/');
    $('#coba-hp').href = '../' + demoUrl();
  }
  var shown = '';
  function phone() { if (matchMedia('(min-width:900px)').matches) { var u = '../' + demoUrl({ embed: 1 }); if (u !== shown) { shown = u; $('#hp').src = u; } } $('#coba-hp').href = '../' + demoUrl(); }

  /* ---------- settings ---------- */
  function group(id, list, key, fn) {
    var el = $(id); el.innerHTML = list.map(function (v) { return '<button type="button" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('');
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; c[key] = fn ? fn(b.getAttribute('data-v')) : b.getAttribute('data-v'); change(); });
  }
  function nums(a) { return a.map(function (n) { return [n, n]; }); }
  group('#shots', nums([5, 10, 15]), 'shots', Number);
  /* the size is what was bought: free to try in the demo, changed by the team on an order, only told to the couple */
  $('#guests').innerHTML = C.SIZES.map(function (v) { return '<button type="button" data-v="' + v[0] + '">' + v[0] + '</button>'; }).join('');
  $('#guests').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'), n = b && +b.getAttribute('data-v'); if (!n || n === c.guests) return; if (DEMO) { c.guests = n; return change(); } sell(n); });
  group('#reveal', [['langsung', t('<b>Semua tamu, saat itu juga</b>Foto langsung muncul di album bersama.', '<b>Every guest, right away</b>Photos appear in the shared album at once.')],
    ['selesai', t('<b>Semua tamu, setelah acara</b>Seperti menunggu rol film dicuci. Kalian tetap melihatnya langsung.', '<b>Every guest, after the event</b>Like waiting for a roll to be developed. You still see them live.')],
    ['pasangan', t('<b>Hanya kalian</b>Tamu hanya melihat foto yang mereka ambil sendiri.', '<b>Only you</b>Guests see only the photos they took.')]], 'reveal');
  $('#film').innerHTML = C.ORDER.map(function (k) { return '<button type="button" data-v="' + k + '"><canvas width="240" height="320"></canvas>' + t(C.F[k].id, C.F[k].en) + '</button>'; }).join('');
  $('#film').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) { c.filter = b.getAttribute('data-v'); change(); } });
  function prints() { var im = new Image(); im.onload = function () { $$('#film button').forEach(function (b) { var x = $('canvas', b).getContext('2d', { willReadFrequently: true }), w = im.width, h = w * 4 / 3; x.drawImage(im, 0, 0, w, Math.min(h, im.height), 0, 0, 240, 320); C.apply(x, 240, 320, b.getAttribute('data-v')); }); }; im.src = C.A + 'pasangan/B1-jawa-05-closeup.webp'; }
  $('#on').addEventListener('click', function () {
    if (!c.on && !c.date) { $('#date').focus(); return C.say(t('Isi tanggal acaranya dulu.', 'Fill in the date first.')); }
    c.on = !c.on; change(true);
  });
  $('#stamp').addEventListener('click', function () { c.stamp = !c.stamp; change(); });
  ['date', 'start', 'end', 'title'].forEach(function (k) { $('#' + k).addEventListener('input', function () { if (k !== 'title' && k !== 'date' && !this.value) return; c[k] = this.value; change(); }); });
  ['head', 'line', 'foot'].forEach(function (k) { $('#' + k).addEventListener('input', function () { c.poster[k] = this.value; change(); later(); }); });
  function put(id, v) { var e = $(id); if (document.activeElement !== e && e.value !== v) e.value = v; }
  function draw() {
    ['shots', 'guests', 'reveal', 'filter'].forEach(function (k) { $$('#' + (k === 'filter' ? 'film' : k) + ' [data-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(c[k]))); }); });
    $('#guests').hidden = !DEMO && !MAY; $('#jual-tutup').hidden = DEMO || !MAY; var g = $('#guests-kata');
    if (DEMO || MAY) g.textContent = (C.price(c.guests) ? C.price(c.guests) + t(' untuk ', ' for ') + c.guests + t(' tamu. ', ' guests. ') : '') + t('Paling banyak 150 tamu.', '150 guests at most.');
    else g.innerHTML = t('Kamera kalian untuk ', 'Your camera is for ') + c.guests + t(' tamu.', ' guests.') + (c.guests < 150 ? ' <a target="_blank" rel="noopener" href="' + esc(DB.wa(t('Halo Nawala, kami ' + D.couple + ' ingin menambah jumlah tamu di kamera tamu.', 'Hello Nawala, we are ' + D.couple + ' and would like more guests on our guest camera.'))) + '">' + t('Tambah jumlahnya', 'Add more') + '</a>' : '');
    $('#on').setAttribute('aria-checked', String(c.on)); $('#stamp').setAttribute('aria-checked', String(c.stamp));
    put('#date', c.date); put('#start', c.start); put('#end', c.end); put('#title', c.title); $('#title').placeholder = names();
    var r = c.date ? C.range(c) : null, now = Date.now(), span = c.start && c.end ? c.start.replace(':', '.') + t(' sampai ', ' to ') + c.end.replace(':', '.') + ' ' + c.zone : '';
    $('#jam-kata').textContent = r ? (c.end <= c.start ? t('Selesai keesokan harinya. ', 'Ends the next day. ') : '') + t('Waktu ', 'Time zone ') + c.zone + t(', sesuai undangan kalian.', ', as in your invitation.') : t('Isi tanggal acaranya.', 'Fill in the date.');
    $('#on-judul').textContent = c.on ? t('Kamera tamu aktif', 'The guest camera is on') : t('Kamera tamu belum aktif', 'The guest camera is off');
    $('#on-kata').textContent = !c.on ? t('Nyalakan supaya QR-nya bisa dipakai tamu.', 'Turn it on so guests can use the QR.') : DEMO ? t('Di demo, kameranya selalu terbuka.', 'In the demo the camera is always open.')
      : r && now > r[1] ? t('Acaranya sudah selesai. Foto tamu ada di Album.', 'The event is over. Guest photos are in Album.') : r && now >= r[0] ? t('Sedang terbuka sampai ', 'Open now, until ') + c.end.replace(':', '.') + ' ' + c.zone : t('Terbuka ', 'Opens ') + C.day(c.date) + ', ' + span;
  }

  /* ---------- the card ---------- */
  var DEF = { head: t('Jadilah fotografer kami', 'Be our photographer'), line: t('Pindai kode ini, tulis nama Anda, lalu potret hari ini dari tempat duduk Anda.', 'Scan this code, type your name, and photograph today from where you sit.') };
  function footDef() { return c.shots + t(' jepretan untuk tiap tamu', ' shots for every guest'); }
  function spec(style) { var p = c.poster; return { style: style, head: p.head || DEF.head, line: p.line || DEF.line, foot: p.foot || footDef(), names: c.title || names(), date: C.day(c.date), url: guestUrl(), cover: D.cover }; }
  function styles() { return PO.ORDER.filter(function (k) { return k !== 'foto' || D.cover; }); }
  var fan = $('#kipas'), late = 0;
  function cards() {
    if (!KEY && !DEMO) return;
    if (!fan.children.length) fan.innerHTML = styles().map(function (k) { return '<button type="button" data-k="' + k + '" aria-label="' + esc(t(PO.S[k].id, PO.S[k].en)) + '"><canvas width="660" height="936"></canvas></button>'; }).join('') + '<p class="kipas__nama" aria-hidden="true"></p>';
    place(); $$('button', fan).forEach(function (b) { PO.draw($('canvas', b), spec(b.getAttribute('data-k'))); });
  }
  function later() { clearTimeout(late); late = setTimeout(cards, 260); }
  function place() {
    var l = styles(), at = Math.max(0, l.indexOf(c.poster.style)), wide = fan.clientWidth;
    $$('button', fan).forEach(function (b, i) {
      var k = ((i - at) % l.length + l.length) % l.length; if (k > l.length / 2) k -= l.length; var a = Math.abs(k), s = k < 0 ? -1 : 1, x = k ? s * (Math.min(wide * .3, 190) + (a - 1) * 46) : 0;
      b.style.transform = 'translate3d(' + x + 'px,' + a * 6 + 'px,' + -a * 130 + 'px) rotateY(' + -s * (k ? 26 : 0) + 'deg) rotateZ(' + s * a * 1.6 + 'deg)'; b.style.zIndex = 20 - a; b.style.opacity = a > 2 ? 0 : 1; b.style.pointerEvents = a > 2 ? 'none' : '';
      b.setAttribute('aria-pressed', String(!k));
    });
    var n = $('.kipas__nama', fan); if (n) n.textContent = t(PO.S[l[at]].id, PO.S[l[at]].en);
    ['head', 'line', 'foot'].forEach(function (k) { put('#' + k, c.poster[k]); $('#' + k).placeholder = k === 'foot' ? footDef() : DEF[k]; });
    $('#kartu-kata').textContent = DEMO ? t('QR ini berfungsi: pindai dengan ponsel untuk mencoba kameranya.', 'This QR works: scan it with a phone to try the camera.') : !c.on ? t('Kameranya belum aktif. Nyalakan di Atur sebelum hari acara.', 'The camera is off. Turn it on in Settings before the day.') : t('Coba pindai sekali sebelum mencetak banyak.', 'Scan it once before printing many.');
    $('#ganti').hidden = DEMO;
  }
  function choose(k) { var l = styles(); c.poster.style = l[(k + l.length) % l.length]; place(); change(); }
  var X = null, moved = false;
  fan.addEventListener('pointerdown', function (e) { X = [e.clientX, e.clientY]; moved = false; });
  addEventListener('pointerup', function (e) { if (!X) return; var dx = e.clientX - X[0], dy = e.clientY - X[1]; X = null; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) { moved = true; choose(styles().indexOf(c.poster.style) + (dx < 0 ? 1 : -1)); } });
  addEventListener('pointercancel', function () { X = null; });
  fan.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b && !moved) choose(styles().indexOf(b.getAttribute('data-k'))); moved = false; });
  fan.addEventListener('keydown', function (e) { var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (k) { e.preventDefault(); choose(styles().indexOf(c.poster.style) + k); $('[aria-pressed="true"]', fan).focus(); } });
  addEventListener('resize', function () { if (c && !$('#t-kartu').hidden) place(); });
  function file(cv, name) { cv.toBlob(function (b) { if (b) C.down(b, name); else C.say(t('Kartunya belum bisa dibuat di peramban ini.', 'This browser cannot make the card yet.')); }, 'image/png'); }
  function base() { return names().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'nawala'; }
  $('#unduh').addEventListener('click', function () { var cv = document.createElement('canvas'); cv.width = 1748; cv.height = 2480; PO.draw(cv, spec(c.poster.style)).then(function () { file(cv, 'kartu-kamera-' + base() + '.png'); }); });
  $('#unduh-qr').addEventListener('click', function () { var cv = document.createElement('canvas'); cv.width = cv.height = 1200; PO.qr(cv, guestUrl()); file(cv, 'qr-kamera-' + base() + '.png'); });
  $('#salin').addEventListener('click', function () { var u = guestUrl(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { C.say(t('Tautan disalin.', 'Link copied.')); }, function () { prompt(t('Salin tautan ini', 'Copy this link'), u); }); });
  $('#ganti').addEventListener('click', function () {
    var b = this; if (!b.classList.contains('is-yakin')) { b.classList.add('is-yakin'); b.textContent = t('Kartu yang sudah dicetak berhenti berfungsi. Ketuk lagi untuk mengganti.', 'Printed cards stop working. Tap again to replace.'); setTimeout(calm, 6000); return; }
    calm(); DB.rpc('cam_key_renew', { p_who: WHO, p_slug: SLUG }).then(function (k) { if (!k) return shut('kode'); KEY = k; cards(); links(); C.say(t('QR baru siap. Unduh kartunya lagi.', 'The new QR is ready. Download the card again.')); }, off);
    function calm() { b.classList.remove('is-yakin'); b.textContent = t('Ganti QR', 'Replace the QR'); }
  });
  function off() { C.say(t('Belum tersambung. Coba lagi sebentar.', 'Not connected. Try again in a moment.')); }

  /* ---------- the album ---------- */
  var pics = [], total = 0, people = 0, poll = 0;
  function media(p) { return DB.url + '/storage/v1/object/public/kamera/' + p; }
  var alb = C.album($('#rak'), {
    zone: function () { return c.zone; },
    onPick: function (ids) { $$('#a-aksi [data-m]').forEach(function (b) { if (b.getAttribute('data-m') !== 'batal') b.disabled = !ids.length; }); count(ids.length); },
    acts: function (p) { return DEMO ? '' : '<button type="button" class="pill" data-a="' + (p.hidden ? 'tampil' : 'sembunyi') + '">' + (p.hidden ? t('Tampilkan', 'Show') : t('Sembunyikan', 'Hide')) + '</button><button type="button" class="pill" data-a="hapus">' + t('Hapus', 'Delete') + '</button>'; },
    onAct: function (a, p, b) { if (a === 'hapus' && !sure(b)) return; act([p.id], a); }
  });
  function sure(b) { if (b.classList.contains('is-yakin')) return true; var was = b.textContent; b.classList.add('is-yakin'); b.textContent = t('Ketuk lagi untuk menghapus', 'Tap again to delete'); setTimeout(function () { b.classList.remove('is-yakin'); b.textContent = was; }, 4000); return false; }
  function count(n) { $('#a-n').textContent = n ? n + t(' dipilih', ' selected') : total + t(' foto', total === 1 ? ' photo' : ' photos') + (people ? t(' dari ', ' from ') + people + t(' tamu', people === 1 ? ' guest' : ' guests') : ''); }
  function paint() { alb.set(pics.slice().reverse()); $('#a-kosong').hidden = !!pics.length; $('#a-tombol').hidden = !pics.length; count(0); }
  function act(ids, a) {
    ids = ids.map(Number);
    return DB.rpc('cam_photo_act', { p_who: WHO, p_slug: SLUG, p_ids: ids, p_act: a }).then(function (r) {
      if (!r) return shut('kode'); if (!r.ok) return off();
      var has = function (p) { return ids.indexOf(p.id) > -1; };
      if (a === 'hapus') {
        pics = pics.filter(function (p) { return !has(p); }); total = Math.max(0, total - ids.length); alb.close();
        (r.files || []).forEach(function (f) { fetch(DB.url + '/storage/v1/object/kamera/' + f, { method: 'DELETE', headers: { apikey: DB.key, Authorization: 'Bearer ' + DB.key } }).catch(function () {}); });
        C.say(ids.length + t(' foto dihapus.', ' deleted.'));
      } else { pics.forEach(function (p) { if (has(p)) p.hidden = a === 'sembunyi'; }); C.say(a === 'sembunyi' ? t('Disembunyikan dari tamu.', 'Hidden from guests.') : t('Tamu bisa melihatnya lagi.', 'Guests can see it again.')); }
      paint(); alb.again(); mode(false);
    }, off);
  }
  function mode(on) { $('#a-aksi').hidden = !on; $('#a-tombol').hidden = on || !pics.length; alb.pick(on); }
  $('#a-pilih').addEventListener('click', function () { mode(true); });
  $('#a-aksi').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'), m = b && b.getAttribute('data-m'); if (!m) return; if (m === 'batal') return mode(false); if (m === 'hapus' && !sure(b)) return; act(alb.picked(), m); });
  function add(l) { l.forEach(function (p) { if (/^kamera\/[a-z0-9-]+\/[a-z0-9]{16}$/.test(p.path) && !pics.some(function (q) { return q.id === p.id; })) pics.push({ id: p.id, src: media(p.path + '.jpg'), thumb: media(p.path + '-t.jpg'), who: p.who, at: Date.parse(p.at), hidden: p.hidden }); }); }
  function look() {
    clearTimeout(poll); if (DEMO) return;
    DB.rpc('cam_room', { p_who: WHO, p_slug: SLUG, p_after: pics.reduce(function (m, p) { return Math.max(m, p.id); }, 0) }).then(function (r) {
      if (!r) return shut('kode'); var ch = r.photos.length || r.guests !== people || r.count !== total; add(r.photos); total = r.count; people = r.guests;
      if (ch && $('#a-aksi').hidden) paint(); if (r.more) return look(); again();
    }, again);
    function again() { clearTimeout(poll); poll = setTimeout(function () { if (document.hidden || $('#satu').open || $('#t-album').hidden) return again(); look(); }, 12000); }
  }
  /* 100 photos a file, so a phone's memory is never asked for the whole wedding at once */
  $('#a-semua').addEventListener('click', function () {
    var b = this, l = pics.slice(), parts = Math.ceil(l.length / 100), done = 0, lost = 0; b.disabled = true;
    (function part(i) {
      if (i >= parts) { b.disabled = false; b.textContent = t('Unduh semua', 'Download all'); return C.say(lost ? lost + t(' foto gagal diunduh. Coba lagi sebentar.', ' photos could not be downloaded. Try again in a moment.') : t('Semua foto sudah diunduh.', 'Every photo is downloaded.')); }
      var files = []; l.slice(i * 100, i * 100 + 100).reduce(function (q, p, j) {
        return q.then(function () { return fetch(p.src).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { files.push({ name: String(i * 100 + j + 1).padStart(4, '0') + '-' + (String(p.who).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'tamu') + '.jpg', bytes: new Uint8Array(a) }); }).catch(function () { lost++; }); }).then(function () { done++; b.textContent = t('Mengunduh ', 'Downloading ') + done + '/' + l.length; });
      }, Promise.resolve()).then(function () { if (files.length) C.down(C.zip(files), 'album-tamu-' + base() + (parts > 1 ? '-' + (i + 1) : '') + '.zip'); setTimeout(function () { part(i + 1); }, 700); });
    })(0);
  });

  /* ---------- tabs ---------- */
  function tab(k) {
    if (['atur', 'kartu', 'album'].indexOf(k) < 0) k = 'atur';
    $$('#tab [data-t]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-t') === k)); });
    ['atur', 'kartu', 'album'].forEach(function (x) { $('#t-' + x).hidden = x !== k; });
    if (history.replaceState) history.replaceState(null, '', '#' + k); scrollTo(0, 0);
    if (k === 'kartu') { if (!KEY && !DEMO) save(); cards(); } if (k === 'album') look();
  }
  $('#tab').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) tab(b.getAttribute('data-t')); });

  /* ---------- begin ---------- */
  function shut(why) {
    var m = why === 'versi' ? [t('Kamera tamu sedang disiapkan.', 'The guest camera is being prepared.'), t('Fitur ini segera terbuka untuk pesanan kalian. Demonya sudah bisa dicoba.', 'This will open for your order soon. The demo already works.')]
      : why === 'sinyal' ? [t('Belum tersambung.', 'Not connected.'), t('Periksa sambungan, lalu muat ulang halaman ini.', 'Check the connection, then reload this page.')]
      : [t('Halaman ini perlu pesanan yang aktif.', 'This page needs an active order.'), TIM ? t('Masuk dulu di konsol tim, lalu buka dari pesanannya.', 'Log in to the team console first, then open it from the order.') : t('Masuk dulu di ruang kalian dengan kode akses, lalu buka lagi.', 'Log in to your room with your access code, then open it again.')];
    $('#isi').hidden = true; $('#tab').hidden = true; $('#tutup').hidden = false; $('#tutup-judul').textContent = m[0]; $('#tutup-kata').textContent = m[1]; state('');
    $('#tutup-a').href = $('#balik').href; $('#tutup-a').textContent = TIM ? t('Buka konsol tim', 'Open the team console') : t('Buka ruang kalian', 'Open your room'); T0 = 0;
  }
  /* not bought yet: the couple can ask for it, the team can open it (20261230_kamera_tambahan.sql) */
  function locked(o) {
    shut('kode'); $('#tutup-judul').textContent = TIM ? t('Kamera tamu belum dibeli.', 'The guest camera is not bought yet.') : t('Tambahkan kamera tamu.', 'Add the guest camera.');
    var list = C.SIZES.map(function (v) { return v[0] + t(' tamu', ' guests') + (v[1] ? ' ' + C.price(v[0]) : ''); }), a = $('#tutup-a');
    $('#tutup-kata').textContent = TIM ? o.couple + '. ' + (o.may ? t('Setelah dibayar, pilih jumlah tamunya untuk membukanya.', 'Once it is paid, choose the number of guests to open it.') : t('Pemilik atau superadmin bisa membukanya setelah dibayar.', 'The owner or a superadmin can open it once it is paid.'))
      : t('Tamu memindai QR di meja, memotret beberapa kali, dan semua fotonya masuk ke satu album kalian. ', 'Guests scan a QR at the table, take a few photos each, and everything lands in one album. ') + list.join(', ') + '.';
    if (TIM && o.may) { var b = $('#tutup-buka'); b.hidden = false; b.innerHTML = C.SIZES.map(function (v, i) { return '<button type="button" class="pill" data-n="' + v[0] + '">' + list[i] + '</button>'; }).join(''); }
    if (!TIM) { a.textContent = t('Pesan lewat WhatsApp', 'Order on WhatsApp'); a.target = '_blank'; a.rel = 'noopener'; a.href = DB.wa(t('Halo Nawala, kami ' + o.couple + ' ingin menambahkan kamera tamu ke pesanan kami.', 'Hello Nawala, we are ' + o.couple + ' and would like to add the guest camera to our order.')); }
  }
  function sell(n) { DB.rpc('cam_sell', { p_who: WHO, p_slug: SLUG, p_size: n }).then(function (r) { if (r !== n) return shut('kode'); if (!n || !c) return location.reload(); SIZE = c.guests = n; draw(); C.say(t('Sekarang untuk ', 'Now for ') + n + t(' tamu.', ' guests.')); }, off); }
  $('#tutup-buka').addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (b) sell(+b.getAttribute('data-n')); });
  $('#jual-tutup').addEventListener('click', function () {
    var b = this; if (b.classList.contains('is-yakin')) return sell(0);
    b.classList.add('is-yakin'); b.textContent = t('Tamu tidak bisa memotret lagi. Ketuk lagi untuk menutup.', 'Guests can no longer take photos. Tap again to close.');
    setTimeout(function () { b.classList.remove('is-yakin'); b.textContent = t('Tutup kamera untuk pesanan ini', 'Close the camera for this order'); }, 6000);
  });
  function begin() { $('#isi').hidden = false; $('#tab').hidden = false; draw(); prints(); links(); phone(); tab(location.hash.slice(1)); }
  if (DEMO) {
    var w = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), s = null; try { s = JSON.parse(localStorage.getItem('nawala-kamera-atur') || 'null'); } catch (e) {}
    D = { slug: 'laras-bima', couple: 'Laras & Bima', bride: 'Laras', groom: 'Bima', date: w, zone: 'WIB', events: [{ kind: 'resepsi', start: '18:00', end: '22:00' }], cover: C.A + 'pasangan/B4-akad-05-closeup.webp' };
    c = fresh(); c.on = true; c.reveal = 'langsung'; if (s && s.poster && C.F[s.filter] && PO.S[s.poster.style]) c = Object.assign(c, s, { date: w, guests: C.price(s.guests) == null ? 50 : s.guests, shots: Math.min(15, s.shots || 15) });
    $('#demo').hidden = false; state(t('Demo', 'Demo')); begin();
    C.store.all('demo').then(function (own) { C.samples(c.filter).then(function (l) { pics = l.concat(own.map(function (o) { return { id: o.id, src: URL.createObjectURL(o.full), thumb: URL.createObjectURL(o.thumb), who: o.who || 'Tamu', at: o.at }; })); total = pics.length; var z = {}; pics.forEach(function (p) { z[p.who] = 1; }); people = Object.keys(z).length; paint(); $('#a-pilih').hidden = true; }); });
  } else if (!WHO || (TIM && !SLUG)) shut('kode');
  else DB.rpc('cam_offer', { p_who: WHO, p_slug: SLUG }).then(function (o) {
    if (!o) return null; SLUG = o.slug; SIZE = o.size; MAY = o.may; if (!SIZE) { locked(o); return 0; } return DB.rpc('cam_room', { p_who: WHO, p_slug: SLUG });
  }).then(function (r) {
    if (r === 0) return; if (!r) return shut('kode'); D = r; SLUG = r.slug; KEY = r.key; D.cover = DB.isMedia(r.cover) ? r.cover : null; c = r.cam || fresh(); if (!c.poster) c.poster = fresh().poster; if (!PO.S[c.poster.style] || (c.poster.style === 'foto' && !D.cover)) c.poster.style = 'mawar';
    c.zone = D.zone || c.zone; add(r.photos); total = r.count; people = r.guests; paint(); state(r.cam ? t('Tersimpan', 'Saved') : ''); begin();
  }, function (e) { shut(e && e.status === 404 ? 'versi' : 'sinyal'); });
})();
