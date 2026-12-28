/* The guest's camera (kamera/index.html).
   Real: ?u=<address>&k=<key> from the QR. The phone joins once with a name (cam_join) and keeps a token; each shot is
   developed here (filter and date burned in), kept in IndexedDB, then sent: cam_ticket, two uploads, cam_done. A shot
   that finds no signal waits on the phone and goes when it can; a retry never costs a second shot.
   Demo: ?demo=1 with n (shots), f (filter), s (date stamp 0/1), r (who sees), b and g (names), j (title). */
(function () {
  'use strict';
  var C = window.NAWALA_KAMERA, DB = window.NAWALA_DB, P = C.P, $ = C.$, $$ = C.$$, t = C.t, DEMO = !!P.demo;
  C.words();
  var BOX = DEMO ? (P.embed ? 'demo-kecil' : 'demo') : 'antre:' + P.u, KEY = 'nawala-kamera:' + (DEMO ? 'demo' : P.u);
  var S = null, token = '', skew = 0, view = '', used = 0, mine = [], sending = false, stalled = 0;
  function keep(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function kept() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } }
  function now() { return Date.now() + skew; }
  function from() { return Date.parse(S.from); } function to() { return Date.parse(S.to); }
  function left() { return Math.max(0, S.shots - used); }
  function names() { return S.bride && S.groom ? S.bride + ' & ' + S.groom : S.couple; }
  function media(p) { return DB.url + '/storage/v1/object/public/kamera/' + p; }

  function go(v) {
    if (v === view) return; view = v; document.body.setAttribute('data-view', v); scrollTo(0, 0);
    if (v === 'kamera') { if (left()) start(); hud(); } else stop();
    if (v === 'album') look(true);
  }

  /* ---------- the door ---------- */
  function door(err) {
    var h = $('#p-judul'), k = $('#p-kata');
    if (err) {
      $('#sampul').src = C.A + 'nawala-hero-480.webp'; $('#sampul').parentNode.classList.add('is-nawala');
      h.textContent = err[0]; k.textContent = err[1]; $('#p-tgl').textContent = ''; $('#p-isi').hidden = true; return go('pintu');
    }
    var cov = DEMO ? C.A + 'pasangan/B4-akad-05-closeup.webp' : DB.isMedia(S.cover) ? S.cover : '';
    $('#sampul').src = cov || C.A + 'nawala-hero-480.webp'; $('#sampul').parentNode.classList.toggle('is-nawala', !cov);
    h.textContent = S.title || names(); document.title = t('Kamera tamu, ', 'Guest camera, ') + names();
    $('#p-tgl').textContent = (S.title && S.title.indexOf(S.bride || '~') < 0 ? names() + ', ' : '') + C.day(S.date);
    var z = ' ' + S.zone, a = now() < from(), b = now() > to(), join = !a && !b && !S.full;
    k.textContent = a ? t('Kamera dibuka pukul ', 'The camera opens at ') + C.clock(S.from, S.zone) + z + (C.day(S.date) ? ', ' + C.day(S.date) : '') + t('. Simpan halaman ini, lalu buka lagi nanti.', '. Keep this page and come back then.')
      : b ? t('Acaranya sudah selesai dan kameranya ditutup. Terima kasih sudah ikut memotret.', 'The event is over and the camera is closed. Thank you for the photos.')
      : S.full ? t('Semua kamera untuk acara ini sudah terpakai. Pasangan bisa menambah jumlahnya.', 'Every camera for this event is in use. The couple can add more.')
      : t('Anda dapat ' + S.shots + ' jepretan. Pilih momen yang paling berkesan.', 'You have ' + S.shots + ' shots. Choose the moments that matter most.');
    $('#p-isi').hidden = !join;
    $('#p-izin').textContent = DEMO ? t('Ini demo. Fotonya hanya tersimpan di perangkat ini.', 'This is a demo. Photos stay on this device only.')
      : S.reveal === 'pasangan' ? t('Fotonya hanya dilihat pasangan dan tim Nawala.', 'Only the couple and the Nawala team see the photos.')
      : t('Foto dan nama Anda tampil di album acara ini, yang dibuka lewat QR yang sama.', 'Your photos and name appear in this event\'s album, opened with the same QR.');
    if (!$('#nama').value) $('#nama').value = (P.to || '').slice(0, 40);
    var al = $('#p-album'); al.hidden = !(b && (token || S.reveal !== 'pasangan')); al.textContent = t('Lihat album', 'See the album');
    go('pintu');
  }
  $('#p-album').addEventListener('click', function () { go('album'); });
  $('#pintu').addEventListener('submit', function (e) {
    e.preventDefault(); var n = $('#nama').value.replace(/\s+/g, ' ').trim(), b = $('#p-mulai');
    if (!n) { $('#nama').focus(); return C.say(t('Tulis nama Anda dulu, supaya pasangan tahu siapa yang memotret.', 'Type your name first, so the couple knows who took the photo.')); }
    if (DEMO) { S.me = n; keep({ me: n }); return go('kamera'); }
    b.disabled = true;
    DB.rpc('cam_join', { p_slug: P.u, p_key: P.k, p_name: n }).then(function (r) {
      b.disabled = false;
      if (r && r.token) { token = r.token; take(r); keep({ token: token, s: S }); return go('kamera'); }
      if (r && r.error === 'penuh') S.full = true;
      if (!r) return door(BAD); door();
    }, function () { b.disabled = false; C.say(t('Belum tersambung. Periksa sinyal, lalu coba lagi.', 'Not connected yet. Check the signal, then try again.')); });
  });

  /* ---------- the camera ---------- */
  var video = $('#video'), stream = null, face = 'environment', zoom = 1, flash = false, native = false, busy = false, caps = {}, asked = 0;
  function stop() { asked++; if (stream) stream.getTracks().forEach(function (k) { k.stop(); }); stream = null; video.srcObject = null; }
  function start() {
    stop(); var me = asked; native = false; $('#mati').hidden = true; video.style.filter = (C.F[S.filter] || C.F.asli).css; video.classList.toggle('is-cermin', face === 'user');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fallback();
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: face }, width: { ideal: 1920 }, height: { ideal: 1440 } } }).then(function (s) {
      if (me !== asked || view !== 'kamera') { s.getTracks().forEach(function (k) { k.stop(); }); return; }
      stream = s; video.srcObject = s; var p = video.play(); if (p) p.catch(function () {});
      var k = s.getVideoTracks()[0]; try { caps = k.getCapabilities ? k.getCapabilities() : {}; } catch (e) { caps = {}; }
      k.addEventListener('ended', function () { if (stream === s && view === 'kamera' && !document.hidden) start(); });
      $('#b-kilat').hidden = face !== 'user' && !caps.torch; setZoom(1);
    }).catch(function (e) { if (me === asked) fallback(e && e.name); });
  }
  /* some in-app browsers never open the camera, and a guest may have said no: the phone's own camera still works */
  function fallback(why) {
    native = true; $('#mati').hidden = false; $('#b-kilat').hidden = true;
    $('#mati-kata').textContent = why === 'NotAllowedError'
      ? t('Izin kamera belum diberikan. Izinkan lewat pengaturan peramban, atau ketuk tombol bulat untuk memakai kamera ponsel.', 'The camera is not allowed yet. Allow it in the browser settings, or tap the round button to use the phone\'s own camera.')
      : t('Kamera tidak terbuka di sini. Ketuk tombol bulat untuk memakai kamera ponsel.', 'The camera does not open here. Tap the round button to use the phone\'s own camera.');
  }
  $('#lagi').addEventListener('click', start);
  document.addEventListener('visibilitychange', function () { if (view !== 'kamera') return; if (document.hidden) stop(); else if (!native) start(); });
  $('#b-balik').addEventListener('click', function () { face = face === 'user' ? 'environment' : 'user'; $('#berkas').setAttribute('capture', face); start(); });
  $('#b-kilat').addEventListener('click', function () { flash = !flash; this.setAttribute('aria-pressed', String(flash)); });
  var hard = false;
  function setZoom(z) {
    zoom = z; $$('.zoom button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-z') === z)); });
    var k = stream && stream.getVideoTracks()[0]; hard = !!(k && caps.zoom && caps.zoom.min <= 1 && caps.zoom.max >= 3);
    if (hard) k.applyConstraints({ advanced: [{ zoom: z }] }).catch(function () { hard = false; scale(); });
    scale();
  }
  function scale() { video.style.setProperty('--z', hard ? 1 : zoom); }
  $('.zoom').addEventListener('click', function (e) { var b = e.target.closest('[data-z]'); if (b) setZoom(+b.getAttribute('data-z')); });
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function closed() {
    if (now() > to()) { door(); return true; }
    if (!left()) { finish(); return true; }
    return false;
  }
  $('#rana').addEventListener('click', function () {
    if (busy || closed()) return;
    if (native) return $('#berkas').click();
    if (!stream || !video.videoWidth) return;
    busy = true; var k = stream.getVideoTracks()[0], torch = flash && face !== 'user' && caps.torch, kil = $('#kilat');
    var pre = torch ? k.applyConstraints({ advanced: [{ torch: true }] }).catch(function () {}).then(function () { return wait(420); })
      : flash && face === 'user' ? (document.body.classList.add('is-terang'), wait(320)) : Promise.resolve();
    pre.then(function () {
      var w = video.videoWidth, h = video.videoHeight, z = hard ? 1 : zoom, sw = Math.min(w, h * .75) / z, sh = sw / .75, at = now();
      var job = C.develop(video, (w - sw) / 2, (h - sh) / 2, sw, sh, { filter: S.filter, stamp: S.stamp, at: at, zone: S.zone });
      if (navigator.vibrate) try { navigator.vibrate(14); } catch (e) {}
      kil.classList.remove('is-on'); void kil.offsetWidth; kil.classList.add('is-on');
      return job.then(function (f) { return shot(f, at); });
    }).catch(function () { C.say(t('Foto itu tidak jadi. Jepretan Anda tidak berkurang.', 'That photo did not come out. It did not use a shot.')); }).then(function () {
      if (torch) k.applyConstraints({ advanced: [{ torch: false }] }).catch(function () {});
      document.body.classList.remove('is-terang'); busy = false;
    });
  });
  $('#berkas').addEventListener('change', function () {
    var f = this.files && this.files[0]; this.value = ''; if (!f || busy || closed()) return; busy = true;
    var u = URL.createObjectURL(f), im = new Image(), at = now();
    im.onload = function () { C.develop(im, 0, 0, im.naturalWidth, im.naturalHeight, { filter: S.filter, stamp: S.stamp, at: at, zone: S.zone }).then(function (r) { return shot(r, at); }).catch(oops).then(done); };
    im.onerror = function () { oops(); done(); }; im.src = u;
    function oops() { C.say(t('Gambar itu tidak bisa dibaca. Jepretan Anda tidak berkurang.', 'That picture cannot be read. It did not use a shot.')); }
    function done() { busy = false; URL.revokeObjectURL(u); }
  });

  /* a print comes out of the viewfinder and settles in the album pocket */
  function fly(src) {
    var a = $('#bidik').getBoundingClientRect(), b = $('#saku-img').parentNode.getBoundingClientRect(), pocket = $('#saku-img');
    function rest() { pocket.src = src; pocket.hidden = false; }
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || !Element.prototype.animate) return rest();
    var im = new Image(); im.className = 'terbang'; im.alt = ''; im.src = src;
    im.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px'; document.body.appendChild(im);
    var k = b.width / a.width, dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    var an = im.animate([{ transform: 'scale(.9)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: .16 }, { transform: 'scale(.94)', opacity: 1, offset: .42, easing: 'cubic-bezier(.5,0,.2,1)' },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ') rotate(-3deg)', opacity: 1 }], { duration: 950, fill: 'forwards' });
    an.onfinish = function () { rest(); im.remove(); };
  }
  function shot(f, at) {
    var o = { id: C.uuid(), box: BOX, full: f.full, thumb: f.thumb, at: at, who: S.me };
    used++; var u = URL.createObjectURL(f.thumb); mine.push({ id: o.id, src: URL.createObjectURL(f.full), thumb: u, who: S.me || '', at: at, mine: true });
    fly(u); hud();
    return C.store.put(o).then(function () { count(); if (!DEMO) send(); if (!left()) setTimeout(finish, 1150); });
  }
  function finish() {
    if (view !== 'kamera' || !$('#habis').hidden) return;
    $('#habis-foto').innerHTML = mine.slice(-3).map(function (p) { return '<img src="' + C.esc(p.thumb) + '" alt="">'; }).join('');
    $('#habis-judul').textContent = t('Rol Anda sudah habis.', 'Your roll is finished.');
    $('#habis-kata').textContent = DEMO ? t('Di acara sungguhan, semuanya masuk ke album pasangan.', 'At a real event they all go to the couple\'s album.') : t('Terima kasih. ' + S.shots + ' foto Anda untuk ' + names() + '.', 'Thank you. Your ' + S.shots + ' photos are for ' + names() + '.');
    $('#habis').hidden = false; stop();
  }
  $('#habis-album').addEventListener('click', function () { go('album'); });
  $('#b-album').addEventListener('click', function () { go('album'); });
  function hud() {
    $('#k-nama').textContent = names(); $('#k-sampai').textContent = t('sampai ', 'until ') + C.clock(S.to, S.zone) + ' ' + S.zone;
    var f = C.F[S.filter] || C.F.asli; $('#k-saring').textContent = S.filter === 'asli' ? '' : t(f.id, f.en); $('#k-saring').hidden = S.filter === 'asli';
    var n = String(left()).padStart(2, '0'), box = $('#sisa'); if (box.getAttribute('data-n') === n) return; box.setAttribute('data-n', n);
    if (!box.firstChild) box.innerHTML = '<span class="sr"></span>' + n.split('').map(function () { return '<span class="roda" aria-hidden="true"><i>' + '0123456789'.split('').join('<br>') + '</i></span>'; }).join('');
    box.firstChild.textContent = left(); $$('.roda i', box).forEach(function (r, i) { r.style.transform = 'translateY(' + -10 * +n[i] + '%)'; });
    if (!left()) setTimeout(function () { if (view === 'kamera' && !busy) finish(); }, 1200);
  }

  /* ---------- sending ---------- */
  function count() {
    if (DEMO) return;
    C.store.all(BOX).then(function (l) { var a = $('#k-antre'); a.hidden = !l.length || (!stalled && l.length < 3); a.textContent = l.length + (stalled ? t(' foto menunggu sinyal', ' waiting for signal') : t(' foto sedang dikirim', ' being sent')); });
  }
  function up(path, blob) {
    return fetch(DB.url + '/storage/v1/object/kamera/' + path, { method: 'POST', headers: { apikey: DB.key, Authorization: 'Bearer ' + DB.key, 'Content-Type': 'image/jpeg', 'x-upsert': 'false', 'cache-control': 'max-age=31536000' }, body: blob })
      .then(function (r) { if (!r.ok && r.status !== 409 && r.status !== 400) throw new Error('upload ' + r.status); });   // 400 and 409: already there from an earlier try; cam_done looks in the bucket
  }
  function send() {
    if (sending || !token) return; sending = true;
    C.store.all(BOX).then(function next(l) {
      var o = l[0]; if (!o) { sending = false; stalled = 0; return count(); }
      var id = { p_slug: P.u, p_key: P.k, p_token: token, p_shot: o.id };
      return DB.rpc('cam_ticket', Object.assign({ p_at: new Date(o.at).toISOString() }, id)).then(function (r) {
        if (!r) throw new Error('key');
        if (r.error) { C.say(t('Satu foto tidak bisa masuk album: ', 'One photo cannot join the album: ') + (r.error === 'habis' ? t('jatah jepretan sudah habis.', 'your shots are used up.') : t('kamera sudah ditutup.', 'the camera is closed.')), 6000); return C.store.del(o.id); }
        if (r.done) return C.store.del(o.id);
        if (!o.sent) { S.used = (S.used || 0) + 1; keep({ token: token, s: S }); }   // the count survives a reload without signal
        o.sent = 1; C.store.put(o);
        return up(r.path + '.jpg', o.full).then(function () { return up(r.path + '-t.jpg', o.thumb); }).then(function () { return DB.rpc('cam_done', id); }).then(function (ok) { if (!ok) throw new Error('missing'); return C.store.del(o.id); });
      }).then(function () { stalled = 0; count(); return next(l.slice(1)); });
    }).catch(function () { sending = false; stalled = Math.min(6, stalled + 1); count(); setTimeout(send, 4000 * stalled); })
      .then(function () { if (!sending) C.store.all(BOX).then(function (l) { if (l.length && !stalled) send(); }); });
  }
  addEventListener('online', function () { stalled = 0; send(); });

  /* ---------- the album ---------- */
  var pics = [], openAll = DEMO, only = 'semua', demoPics = null, alb = C.album($('#rak'), { zone: function () { return S ? S.zone : 'WIB'; } }), pollT = 0;
  function paint() {
    var l = pics.slice(), own = openAll && only === 'semua' ? l : l.filter(function (p) { return p.mine; });
    own = own.slice().reverse(); alb.set(own); $('#a-seg').hidden = !openAll;
    $('#a-n').textContent = own.length ? own.length + t(' foto', own.length === 1 ? ' photo' : ' photos') : '';
    $('#a-kata').textContent = !openAll && S.reveal === 'pasangan' ? t('Album lengkapnya disimpan pasangan. Ini foto yang Anda ambil.', 'The couple keeps the full album. These are the photos you took.')
      : !openAll ? t('Foto semua tamu terbuka setelah acara selesai, pukul ', 'Everyone\'s photos open after the event, at ') + C.clock(S.to, S.zone) + ' ' + S.zone + t('. Buka lagi halaman ini nanti.', '. Come back to this page then.')
      : !own.length ? t('Belum ada foto di sini.', 'No photos here yet.') : DEMO && only === 'semua' ? t('Demo: foto contoh dan foto dari perangkat ini.', 'Demo: sample photos and the ones from this device.') : '';
    if (!DEMO) C.store.all(BOX).then(function (w) { if (w.length) $('#a-kata').textContent += (($('#a-kata').textContent && ' ') || '') + w.length + t(' foto Anda masih dikirim.', ' of your photos are still being sent.'); });
  }
  function look(fresh) {
    clearTimeout(pollT);
    if (DEMO) { (demoPics ? Promise.resolve(demoPics) : C.samples(S.filter)).then(function (l) { demoPics = l; pics = l.concat(mine); paint(); }); return; }
    var last = fresh ? 0 : pics.reduce(function (m, p) { return Math.max(m, p.id); }, 0); if (fresh) pics = [];
    (function page(after) {
      DB.rpc('cam_gallery', { p_slug: P.u, p_key: P.k, p_token: token || null, p_after: after }).then(function (r) {
        if (!r) return; var was = openAll; openAll = r.open; if (r.open && !was && after) return look(true);
        r.photos.forEach(function (p) { if (/^kamera\/[a-z0-9-]+\/[a-z0-9]{16}$/.test(p.path) && !pics.some(function (q) { return q.id === p.id; })) pics.push({ id: p.id, src: media(p.path + '.jpg'), thumb: media(p.path + '-t.jpg'), who: p.who, at: Date.parse(p.at), mine: p.mine }); });
        if (r.photos.length || fresh || was !== openAll) paint(); fresh = false;
        if (r.more) page(r.photos[r.photos.length - 1].id); else again();
      }, function () { if (fresh) { pics = mine.slice(); paint(); C.say(t('Album belum terjangkau. Kami coba lagi.', 'The album is out of reach. Trying again.')); } again(); });
    })(last);
    function again() { clearTimeout(pollT); if (view === 'album') pollT = setTimeout(function () { if (document.hidden || $('#satu').open) return again(); look(!pics.length || pics[0].src.indexOf('blob:') === 0); }, 15000); }
  }
  $('#a-seg').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b) return; only = b.getAttribute('data-s'); $$('button', this).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); paint(); });
  $('#a-balik').addEventListener('click', function () { if (S.me && now() <= to()) go('kamera'); else door(); });

  /* ---------- begin ---------- */
  var BAD = [t('Kamera ini belum terbuka.', 'This camera is not open.'), t('QR-nya mungkin sudah diganti, atau kameranya dimatikan. Minta QR terbaru kepada pasangan.', 'The QR may have been replaced, or the camera is off. Ask the couple for the latest QR.')];
  function take(r) { S = r; skew = Date.parse(r.now) - Date.now(); used = r.used || 0; }
  function ready() {
    return C.store.all(BOX).then(function (l) {
      if (!DEMO) used += l.filter(function (o) { return !o.sent; }).length; else used = l.length;
      l.forEach(function (o) { mine.push({ id: o.id, src: URL.createObjectURL(o.full), thumb: URL.createObjectURL(o.thumb), who: S.me || '', at: o.at, mine: true }); });
      var z = mine[mine.length - 1]; if (z) { $('#saku-img').src = z.thumb; $('#saku-img').hidden = false; }
      if (S.me && now() >= from() && now() <= to()) go('kamera'); else door();
      count(); send();
    });
  }
  setInterval(function () { if (S && !document.hidden) { if (view === 'kamera' && now() > to() && !busy) door(); else if (view === 'pintu' && $('#p-isi').hidden && !S.full && now() >= from() && now() <= to()) S.me ? go('kamera') : door(); } }, 5000);

  if (DEMO) {
    var a = Date.now(), n = Math.max(3, Math.min(36, parseInt(P.n, 10) || 15));
    S = { couple: 'Laras & Bima', bride: (P.b || 'Laras').slice(0, 24), groom: (P.g || 'Bima').slice(0, 24), title: (P.j || '').slice(0, 60), date: new Date(a + 7 * 36e5).toISOString().slice(0, 10), zone: 'WIB', shots: n,
      filter: C.F[P.f] ? P.f : 'film', stamp: P.s !== '0', reveal: 'langsung', from: new Date(a - 36e5).toISOString(), to: new Date(a + 3 * 36e5).toISOString(), now: new Date(a).toISOString(), used: 0 };
    /* every visit to the demo starts with a full roll */
    C.store.all(BOX).then(function (l) { return Promise.all(l.map(function (o) { return C.store.del(o.id); })); }).then(ready);
  } else if (!P.u || !P.k) door([t('Pindai QR di meja Anda.', 'Scan the QR on your table.'), t('Kamera tamu dibuka lewat QR di acara pernikahannya.', 'The guest camera opens with the QR at the wedding.')]);
  else {
    var K = kept(); token = K.token || '';
    DB.rpc('cam_open', { p_slug: P.u, p_key: P.k, p_token: token || null }).then(function (r) {
      if (!r) return door(BAD); take(r); if (!r.me) token = ''; else keep({ token: token, s: r }); ready();
    }, function (e) {
      if (K.s && token) { S = K.s; used = S.used || 0; return ready(); }   // no signal, but this phone has joined before
      door(e && e.status === 404 ? BAD : [t('Belum tersambung.', 'Not connected yet.'), t('Periksa sinyal, lalu muat ulang halaman ini.', 'Check the signal, then reload this page.')]);
    });
  }
})();
