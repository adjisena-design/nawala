/* Pameran: Nawala's one-of-a-kind exhibitions (28 Dec 2026). Each exhibition is its own page and its own engine
   (undangan/pameran/<slug>/). This file is only what they all need, so that a new one starts from the show itself:
   the couple's data in words ready to print, the guest's name, the two languages, and one sheet each for the
   answer, the wishes and the gift.

   Load order in a page: ../../couple-laras-bima.js (or a couple's own file of the same shape), ../../live.js,
   ../../../assets/js/db.js, ../../../assets/js/origin.js, ../inti.js, then the exhibition's script.
   To give an exhibition to a couple by hand: copy the couple file, change it, and point the page at the copy;
   or publish the order in the console and open the page with ?u=<address>. */
window.PAMERAN = (function () {
  'use strict';
  var D = window.NAWALA_INVITE, d = document, root = d.documentElement, q = new URLSearchParams(location.search);
  var DB = window.NAWALA_DB, live = !!(D.slug && !D.sample), WA = String(D.whatsapp || '6281379211628').replace(/\D/g, '');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || d).querySelector(s); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }

  /* names typed in the Ruang Imajinasi or on the home page, on samples only */
  if (D.sample) try {
    var own = JSON.parse(sessionStorage.getItem('nawala-imajinasi') || 'null') || {};
    ['bride', 'groom'].forEach(function (k) {
      var v = own[k] && String(own[k]).trim(); if (!v) return;
      D[k] = Object.assign({}, D[k], { short: v.slice(0, 24), full: v.slice(0, 60), parents: k === 'bride' ? ['Putri Bapak (nama ayah) dan Ibu (nama ibu)', "Daughter of (father's name) and (mother's name)"] : ['Putra Bapak (nama ayah) dan Ibu (nama ibu)', "Son of (father's name) and (mother's name)"] });
    });
    if (/^\d{4}-\d{2}-\d{2}$/.test(own.date || '')) D.date = own.date;
  } catch (e) {}

  /* ---------- language ---------- */
  var en = (q.get('lang') || store('nawala-lang') || 'id') === 'en', onLang = [];
  root.lang = en ? 'en' : 'id';
  function t(id, e) { return en ? e : id; }
  function two(v) { return Array.isArray(v) ? t(v[0], v[1]) : (v == null ? '' : String(v)); }
  function words(r) { [].forEach.call((r || d).querySelectorAll('[data-en]'), function (el) { if (el.dataset.id == null) el.dataset.id = el.textContent; el.textContent = en ? el.dataset.en : el.dataset.id; }); }
  function setLang(v) { en = v === 'en'; root.lang = v; store('nawala-lang', v); words(); build(); onLang.forEach(function (f) { f(); }); }

  /* ---------- the couple's facts, ready to print ---------- */
  var guest = (q.get('to') || q.get('kepada') || '').replace(/\s+/g, ' ').trim().slice(0, 60) || (D.sample ? D.sampleGuest || '' : '');
  function day(o) { return new Date(D.date + 'T12:00:00Z').toLocaleDateString(en ? 'en-GB' : 'id-ID', Object.assign({ timeZone: 'UTC' }, o || { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); }
  var KIND = { ceremony: D.wording === 'islam' ? ['Akad nikah', 'Akad nikah'] : ['Upacara pernikahan', 'The ceremony'], akad: ['Akad nikah', 'Akad nikah'], blessing: ['Pemberkatan', 'The blessing'], reception: ['Resepsi', 'The reception'] };
  function events() {
    return (D.events || []).map(function (e) {
      return { title: two(e.title || KIND[e.kind] || ['Acara', 'Event']), time: e.start.replace(':', '.') + (e.end ? '-' + e.end.replace(':', '.') : '') + ' ' + (D.zone || 'WIB'), place: e.place || '', address: e.address || '', map: /^https:\/\//.test(e.map || '') ? e.map : '', start: e.start, end: e.end };
    });
  }
  function startsAt() { var e = (D.events || [])[0] || { start: '09:00' }, o = D.utcOffset == null ? 7 : D.utcOffset; return Date.parse(D.date + 'T' + e.start + ':00Z') - o * 36e5; }
  function left() { var s = Math.max(0, startsAt() - Date.now()) / 1000; return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: Math.floor(s) % 60 }; }
  function calendar() {
    var e = (D.events || [])[0]; if (!e) return '';
    function z(ms) { return new Date(ms).toISOString().replace(/[-:]|\.\d+/g, ''); }
    var a = startsAt();
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(D.bride.short + ' & ' + D.groom.short) + '&dates=' + z(a) + '/' + z(a + 5 * 36e5) + '&location=' + encodeURIComponent((e.place || '') + ', ' + (e.address || ''));
  }

  /* ---------- the sheets: answer, wishes, gift ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var key = /^[a-z0-9]{12}$/.test(q.get('k') || '') ? q.get('k') : null, viaWa = !live, busy = false, count = 1, wall = null;
  var keptKey = 'nawala-rsvp-' + (D.slug || 'contoh'), wishKey = 'nawala-wish-' + (D.slug || 'contoh');
  var box = {};
  function sheet(id, title, inner) {
    var s = box[id];
    if (!s) { s = box[id] = d.createElement('dialog'); s.className = 'lbr'; s.id = 'lbr-' + id; d.body.appendChild(s); s.addEventListener('click', function (e) { if (e.target === s) s.close(); }); }
    s.setAttribute('aria-label', title);
    s.innerHTML = '<div class="lbr__box sheet__box"><div class="lbr__top"><h2>' + esc(title) + '</h2><button type="button" class="lbr__x" data-x>' + t('Tutup', 'Close') + '</button></div>' + inner + '</div>';
    s.querySelector('[data-x]').addEventListener('click', function () { s.close(); });
    return s;
  }
  function build() {
    /* the answer */
    var s = sheet('jawab', t('Apakah Anda akan hadir?', 'Will you join us?'),
      '<form novalidate><label class="lbr__f"><span>' + t('Nama', 'Name') + '</span><input name="nama" maxlength="80" autocomplete="name" value="' + esc(guest) + '"></label>' +
      '<div class="lbr__pick" role="radiogroup" aria-label="' + t('Kehadiran', 'Attendance') + '">' + [['hadir', t('Hadir', 'Yes')], ['ragu', t('Belum pasti', 'Not sure')], ['tidak', t('Tidak bisa', 'Cannot')]].map(function (o, i) { return '<label><input type="radio" name="hadir" value="' + o[0] + '"' + (i ? '' : ' checked') + '><span>' + o[1] + '</span></label>'; }).join('') + '</div>' +
      '<div class="lbr__n"><span>' + t('Berapa orang?', 'How many people?') + '</span><button type="button" data-n="-1" aria-label="' + t('Kurangi', 'Fewer') + '">&minus;</button><output>1</output><button type="button" data-n="1" aria-label="' + t('Tambah', 'More') + '">+</button></div>' +
      '<label class="lbr__f"><span>' + t('Ucapan untuk pengantin', 'A wish for the couple') + '</span><textarea name="ucapan" rows="3" maxlength="400"></textarea></label>' +
      '<p class="lbr__err" role="alert" hidden></p><button class="lbr__go" type="submit">' + (viaWa ? t('Kirim lewat WhatsApp', 'Send by WhatsApp') : t('Kirim jawaban', 'Send my answer')) + '</button></form>' +
      '<div class="lbr__ok" hidden><p class="lbr__big"></p><p class="lbr__small"></p></div>');
    var f = s.querySelector('form'), out = s.querySelector('output'), err = s.querySelector('.lbr__err');
    count = 1;
    s.addEventListener('close', function () { f.hidden = false; s.querySelector('.lbr__ok').hidden = true; });
    f.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (b) { count = Math.min(5, Math.max(1, count + +b.dataset.n)); out.textContent = count; } });
    f.addEventListener('change', function () { s.querySelector('.lbr__n').hidden = f.hadir.value !== 'hadir'; });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var n = f.nama.value.trim(), a = f.hadir.value, w = f.ucapan.value.trim();
      if (!n) { err.hidden = false; err.textContent = t('Mohon isi nama terlebih dahulu.', 'Please write your name first.'); f.nama.focus(); return; }
      err.hidden = true;
      if (w) { store(wishKey, JSON.stringify({ name: n, text: w })); wishes(); }
      function done(saved) {
        f.hidden = true; var ok = s.querySelector('.lbr__ok'); ok.hidden = false;
        ok.children[0].textContent = a === 'hadir' ? t('Sampai bertemu, ' + n + '.', 'See you there, ' + n + '.') : t('Terima kasih, ' + n + '.', 'Thank you, ' + n + '.');
        ok.children[1].textContent = saved ? t('Jawaban Anda sudah tersimpan.', 'Your answer has been saved.') : t('Jawaban Anda sudah ditulis di WhatsApp. Tinggal dikirim.', 'Your answer is written out in WhatsApp, ready to send.');
        d.dispatchEvent(new CustomEvent('pameran-jawab', { detail: { a: a, name: n } }));
      }
      if (viaWa) {
        var L = [t('Halo ', 'Hello ') + D.bride.short + ' & ' + D.groom.short + ',', t('Nama: ', 'Name: ') + n, t('Kehadiran: ', 'Attendance: ') + (a === 'hadir' ? t('Hadir, ' + count + ' orang', 'Coming, ' + count) : a === 'ragu' ? t('Belum pasti', 'Not sure yet') : t('Tidak dapat hadir', 'Cannot come'))];
        if (w) L.push(t('Ucapan: ', 'Wish: ') + w);
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(L.join('\n')), '_blank', 'noopener'); done(false); return;
      }
      busy = true; var had = {}; try { had = JSON.parse(store(keptKey) || '{}') || {}; } catch (x) {}
      Promise.all([DB.rpc('guest_rsvp', { p_invitation: D.slug, p_guest: n, p_attending: a, p_headcount: count, p_replace: had.rsvp || null, p_key: key }),
        w ? DB.rpc('guest_wish', { p_invitation: D.slug, p_guest: n, p_body: w, p_replace: had.wish || null, p_key: key }) : (had.wish || null)
      ]).then(function (r) { if (!r[0]) throw 0; store(keptKey, JSON.stringify({ rsvp: r[0], wish: r[1] || null })); done(true); })
        .catch(function () { viaWa = true; $('.lbr__go', s).textContent = t('Kirim lewat WhatsApp', 'Send by WhatsApp'); err.hidden = false; err.textContent = t('Jawaban belum bisa disimpan. Ketuk sekali lagi untuk mengirimnya lewat WhatsApp.', 'Your answer could not be saved. Tap once more to send it by WhatsApp.'); })
        .then(function () { busy = false; });
    });
    /* the gift */
    var g = (D.gifts || []).map(function (x) { return '<div class="lbr__row"><p>' + esc(x.bank) + '<br><b>' + esc(x.number) + '</b><br>' + esc(x.name) + '</p><button type="button" data-copy="' + esc(String(x.number).replace(/\s/g, '')) + '">' + t('Salin', 'Copy') + '</button></div>'; }).join('');
    if (D.giftAddress) g += '<div class="lbr__row"><p>' + t('Alamat kiriman', 'Where to send a parcel') + '<br><b>' + esc(two(D.giftAddress)) + '</b></p><button type="button" data-copy="' + esc(two(D.giftAddress)) + '">' + t('Salin', 'Copy') + '</button></div>';
    var gs = sheet('kado', t('Tanda kasih', 'A gift'), '<p class="lbr__small">' + t('Kehadiran Anda sudah lebih dari cukup. Bila tetap ingin memberi, ini alamatnya.', 'Your presence is more than enough. If you still wish to give, here is where.') + '</p>' + g);
    [].forEach.call(gs.querySelectorAll('[data-copy]'), function (b) { b.addEventListener('click', function () {
      function ok() { b.textContent = t('Tersalin', 'Copied'); setTimeout(function () { b.textContent = t('Salin', 'Copy'); }, 1800); }
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(ok, function () {}); }); });
    wishes();
  }
  function wishes() {
    var mine = null; try { mine = JSON.parse(store(wishKey) || 'null'); } catch (e) {}
    var list = (mine ? [{ name: mine.name + ' (' + t('Anda', 'you') + ')', text: mine.text }] : []).concat(wall || (live ? [] : D.wishes || []));
    sheet('ucapan', t('Ucapan dan doa', 'Wishes'), list.length ? list.map(function (w) { return '<blockquote class="lbr__w"><p>' + esc(two(w.text || w.body)) + '</p><footer>' + esc(w.name || w.guest) + '</footer></blockquote>'; }).join('') : '<p class="lbr__small">' + t('Belum ada ucapan. Jadilah yang pertama.', 'No wishes yet. Be the first.') + '</p>');
  }
  if (live && DB) DB.rpc('guest_wishes', { p_invitation: D.slug }).then(function (l) { if (Array.isArray(l)) { wall = l; wishes(); } }, function () {});
  function open(id) { if (box[id]) box[id].showModal(); }
  d.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-buka]'); if (b) open(b.dataset.buka); });

  /* on samples: the way to order this one */
  function order(name) { return 'https://wa.me/6281379211628?text=' + encodeURIComponent('Halo Nawala, kami ' + (D.bride.short !== 'Laras' ? D.bride.short + ' & ' + D.groom.short + ', ' : '') + 'ingin undangan pameran seperti "' + name + '", dibuat khusus untuk cerita kami.\nTanggal pernikahan: '); }

  return { D: D, q: q, $: $, t: t, two: two, esc: esc, words: words, lang: function () { return en ? 'en' : 'id'; }, setLang: setLang, onLang: function (f) { onLang.push(f); }, guest: guest, day: day, events: events, left: left, calendar: calendar, build: build, open: open, order: order, still: still, sample: !!D.sample, live: live };
})();
