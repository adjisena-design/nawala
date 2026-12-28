/* Ruang Imajinasi (26 Dec 2026): a couple sees a design with their own names, date and photos, and every change shows at
   once in the invitation running beside it. No "apply" step, no form before looking.
   - The preview is the real invitation in a frame (?coba=1, see imajinasi.js). Names, lettering and colour change inside
     it; a photo, a date, a couple or another design loads a second frame behind the first and fades over, at the same place.
   - Everything lives in this tab (sessionStorage "nawala-imajinasi", "nawala-pasangan"); photos never leave the device.
   - A photo is set in its frame here too: zoom, size, shape, place (atur.js, pas.js); dragged right in the preview.
   - A shared link carries the design, names, date, lettering, colour, envelope, sample couple and the photo frames
     (tema, b, g, t, h, w, p, a, f), never the photos. The order message on WhatsApp ends with the same link, so we open exactly what the couple saw. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, en = root.lang === 'en';
  var C = window.NAWALA_PILIHAN, PS = window.NAWALA_PASANGAN, PAS = window.NAWALA_PAS, KEY = 'nawala-imajinasi';
  function $(s) { return d.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(d.querySelectorAll(s)); }
  function t(id, e) { return en ? e : id; }
  function make(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; return n; }

  if (en) {
    $$('[data-en]').forEach(function (n) { n.textContent = n.getAttribute('data-en'); });
    $$('[data-en-label]').forEach(function (n) { n.setAttribute('aria-label', n.getAttribute('data-en-label')); });
    d.title = 'Nawala Imagination Room: see your invitation';
  }

  /* ---------- what the visitor has so far ---------- */
  function clean(v) { return String(v || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function dateOk(v) { return /^20\d\d-\d\d-\d\d$/.test(v || '') && !isNaN(new Date(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v; }
  var FONTS = ['', 'great-vibes', 'playfair-display', 'cormorant-garamond', 'parisienne', 'cinzel', 'italiana', 'marcellus', 'josefin-sans'];
  var PALS = [['2f4034-6f8f72', 'Sage', 'Sage'], ['5a2e3a-c27a8c', 'Mawar', 'Rose'], ['23364d-6e93b8', 'Langit', 'Sky'], ['4a3b1e-b8923f', 'Emas', 'Gold'],
    ['4e2a1e-c2643f', 'Terakota', 'Terracotta'], ['4a1522-a8445a', 'Marun', 'Maroon'], ['2b2b2e-8a8a90', 'Arang', 'Charcoal']];
  function palOk(v) { return PALS.some(function (p) { return p[0] === v; }); }
  var q = new URLSearchParams(location.search), set = null, duo = null;
  try { set = JSON.parse(sessionStorage.getItem(KEY) || 'null'); duo = sessionStorage.getItem(PS.KEY); } catch (e) {}
  if (!set || typeof set !== 'object') set = {};
  if (!set.photos || typeof set.photos !== 'object') set.photos = {};
  /* a shared link wins over what this tab held, but never over photos */
  if (q.has('b')) set.bride = clean(q.get('b')); if (q.has('g')) set.groom = clean(q.get('g'));
  if (dateOk(q.get('t'))) set.date = q.get('t');
  if (FONTS.indexOf(q.get('h')) > 0) set.font = q.get('h');
  if (palOk(q.get('w'))) set.pal = q.get('w');
  if (window.NAWALA_AMPLOP.baca(q.get('a'))) set.amplop = q.get('a');
  if (!set.fit || typeof set.fit !== 'object') set.fit = {};
  set.fit = PAS.norm(set.fit); if (q.get('f')) PAS.baca(q.get('f'), set.fit);
  if (PS.sets[q.get('p')]) duo = q.get('p');
  if (!PS.sets[duo]) duo = null;
  var th = C.find((q.get('tema') || '').toLowerCase()) || C.find('sage');

  function hasPhotos() { var p = set.photos; return !!(p.cover || p.bride || p.groom || (p.gallery || []).length); }
  function keep() {
    var full = true;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(set));
    } catch (e) { full = false; }
    try {
      if (duo) sessionStorage.setItem(PS.KEY, duo); else sessionStorage.removeItem(PS.KEY);
      sessionStorage.setItem('nawala-coba', JSON.stringify({ b: set.bride || '', g: set.groom || '' }));   /* the home page's names box reads this */
      if (PAS.kode(set.fit)) localStorage.setItem('nawala-tata', PAS.kode(set.fit)); else localStorage.removeItem('nawala-tata');   /* the form of their order starts from these frames (builder.js) */
    } catch (e) {}
    links();
    return full;
  }

  var kabar = $('#kabar'), kabarT = 0;
  function say(text) { kabar.textContent = text; kabar.classList.add('is-on'); clearTimeout(kabarT); kabarT = setTimeout(function () { kabar.classList.remove('is-on'); }, 3600); }

  /* ---------- links: as a guest, the shared link, the order ---------- */
  function page() { return C.kind(th) === 'dunia' ? './' : 'dasar.html'; }
  function shared() {
    var o = new URLSearchParams(); o.set('tema', C.slug(th));
    if (set.bride) o.set('b', set.bride); if (set.groom) o.set('g', set.groom); if (set.date) o.set('t', set.date);
    if (set.font) o.set('h', set.font); if (set.pal && C.kind(th) === 'klasik') o.set('w', set.pal); if (duo) o.set('p', duo); if (set.amplop) o.set('a', set.amplop);
    if (PAS.kode(set.fit)) o.set('f', PAS.kode(set.fit));
    if (en) o.set('lang', 'en');
    return location.origin + location.pathname + '?' + o.toString();
  }
  function who() { return set.bride && set.groom ? set.bride + ' & ' + set.groom : (set.bride || set.groom || ''); }
  function links() {
    var k = C.KIND[C.kind(th)], w = who();
    $('#nama-desain').textContent = en ? th[2] : th[1];
    $('#harga-desain').textContent = k[0] + ', ' + (en ? k[2] : k[1]);
    $('#penuh').href = page() + '?tema=' + encodeURIComponent(C.kit(th)) + '&to=' + encodeURIComponent(t('Nama Tamu', 'Guest Name')) + (en ? '&lang=en' : '');
    $('#balik').href = '../tema/' + (en ? '?lang=en' : '');
    var nice = set.date ? new Date(set.date + 'T00:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
    $('#pesan').href = C.wa('Halo Nawala, kami ' + (w ? w + ', ' : '') + 'ingin memesan undangan desain ' + th[1] + ' (' + C.paket(th) + ').\nTanggal pernikahan: ' + nice + (set.amplop ? '\nAmplop: ' + window.NAWALA_AMPLOP.kata(set.amplop) : '') + (PAS.kata(set.fit) ? '\nFoto: ' + PAS.kata(set.fit) : '') + '\nPilihan kami: ' + shared());
  }

  /* ---------- the preview ---------- */
  var hp = $('#hp'), layar = $('#layar'), now = null, coming = null;
  function room(f) { try { return f && f.contentWindow && f.contentWindow.NAWALA_COBA; } catch (e) { return null; } }
  /* at: a part of the invitation to show (sampul, mempelai, galeri), or nothing to stay where we are */
  function load(at) {
    var old = room(now), place = at || (old && now.kind === C.kind(th) ? old.where() : 'sampul');
    if (coming) coming.remove();
    var f = coming = d.createElement('iframe');
    f.kind = C.kind(th); f.title = t('Undangan kalian', 'Your invitation');
    f.src = page() + '?tema=' + encodeURIComponent(C.kit(th)) + '&coba=1&to=' + encodeURIComponent(t('Nama Tamu', 'Guest Name')) + '&lang=' + (en ? 'en' : 'id');
    hp.classList.add('is-sibuk');
    f.addEventListener('load', function () {
      if (f !== coming) return;
      var r = room(f); if (r) { r.names(set.bride, set.groom); r.style(set.font, set.pal); r.go(place); }
      setTimeout(function () {
        if (f !== coming) return;
        if (r) r.go(place);   /* lazy pictures may have moved the page */
        f.classList.add('is-on'); hp.classList.remove('is-sibuk');
        var was = now; now = f; coming = null; if (closed) close(true);
        if (r) { atur.pasang(f.contentWindow); if (nanti) { atur.pilih(nanti); nanti = ''; } if (atur.buka()) open(); else d.body.classList.remove('is-atur'); }
        if (was) setTimeout(function () { was.remove(); }, 550);
      }, 260);
    });
    layar.appendChild(f);
  }
  function show(part) { if (closed) close(false); var r = room(now); if (r && !coming) r.go(part, true); }
  function fit() {
    var box = $('.lihat'), cs = getComputedStyle(box), wide = innerWidth >= 1000, side = innerWidth < 760 ? 0 : wide ? 220 : 0;
    var h = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), w = box.clientWidth - 24 - side;
    root.style.setProperty('--k', Math.max(.2, Math.min(1, h / 844, w / 390)).toFixed(4));
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe($('.lihat')); else addEventListener('resize', fit);
  fit();
  /* iPhones lay the keyboard over the page: give the page the height that is left */
  var vv = window.visualViewport;
  if (vv) vv.addEventListener('resize', function () {
    var up = innerHeight - vv.height > 120; d.body.style.height = up ? vv.height + 'px' : '';
    if (up) scrollTo(0, 0);
  });

  /* ---------- tabs (phone only; from 760px every part is open) ---------- */
  var tabs = $$('#tab button'), wide = matchMedia('(min-width:760px)');
  function tab(name, focus) {
    if (name !== 'foto' && atur.buka()) selesai();
    tabs.forEach(function (b) {
      var on = b.getAttribute('data-tab') === name; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus();
    });
    $$('.panel').forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-panel') === name); });
    if (!wide.matches) close(name === 'amplop');
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { tab(b.getAttribute('data-tab')); });
    b.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? tabs.length - 1 : 0;
      if (k) { e.preventDefault(); tab(tabs[(i + k) % tabs.length].getAttribute('data-tab'), true); }
    });
  });
  /* ---------- names and date ---------- */
  var ib = $('#i-b'), ig = $('#i-g'), it = $('#i-t'), typing = 0;
  ib.value = set.bride || ''; ig.value = set.groom || ''; it.value = set.date || '';
  it.min = new Date().toISOString().slice(0, 10);
  function named() {
    set.bride = clean(ib.value); set.groom = clean(ig.value);
    var r = room(now); if (r) r.names(set.bride, set.groom);
    clearTimeout(typing); typing = setTimeout(function () { keep(); faceNames(); tryOn(); amp.inisial(initials()); }, 200);
  }
  [ib, ig].forEach(function (i) {
    i.addEventListener('input', named);
    i.addEventListener('focus', function () { show('sampul'); });
  });
  ib.addEventListener('keydown', function (e) { if (e.key === 'Enter') ig.focus(); });
  ig.addEventListener('keydown', function (e) { if (e.key === 'Enter') ig.blur(); });
  it.addEventListener('change', function () {
    var v = dateOk(it.value) ? it.value : ''; if (v === (set.date || '')) return;
    set.date = v; keep(); load('sampul');
  });

  /* ---------- photos: four places of their own, then the sample couples ---------- */
  var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var PLACES = [['cover', ['Berdua', 'Together'], 900], ['bride', ['Wanita', 'Bride'], 760], ['groom', ['Pria', 'Groom'], 760], ['gallery', ['Galeri', 'Gallery'], 760]];
  function partOf(k) { return k === 'gallery' ? 'galeri' : k === 'groom' && C.kind(th) === 'dunia' ? 'mempelai-pria' : k === 'cover' ? (C.kind(th) === 'dunia' ? 'penutup' : 'sampul') : 'mempelai'; }
  function photos() {
    var row = $('#foto'); row.textContent = '';
    var at = make('button', 'ubin ubin--atur'), ai = make('i'); ai.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2.5V17h14.5M2.5 7H17v14.5"/></svg>';
    at.appendChild(ai); at.appendChild(make('span', '', t('Atur letak', 'Adjust'))); at.setAttribute('aria-label', t('Atur ukuran dan letak foto', 'Adjust photo size and place'));
    at.addEventListener('click', function () { setel('cover'); }); row.appendChild(at);
    PLACES.forEach(function (p) {
      var v = p[0] === 'gallery' ? (set.photos.gallery || [])[0] : set.photos[p[0]], n = (set.photos.gallery || []).length;
      var b = make('button', 'ubin' + (v ? '' : ' ubin--kosong')), i = make('i'), name = t(p[1][0], p[1][1]);
      if (v) i.style.backgroundImage = 'url(' + v + ')'; else i.innerHTML = PLUS;
      b.appendChild(i); b.appendChild(make('span', '', p[0] === 'gallery' && n ? name + ' (' + n + ')' : name));
      b.setAttribute('aria-label', (v ? t('Atur foto: ', 'Adjust photo: ') : t('Tambah foto: ', 'Add photo: ')) + name);
      b.addEventListener('click', function () { if (v) setel(p[0] === 'gallery' ? 'g0' : p[0]); else choose(p); });
      row.appendChild(b);
    });
    if (hasPhotos()) {
      var x = make('button', 'lepas', t('Hapus foto kami', 'Remove our photos'));
      x.addEventListener('click', function () { set.photos = {}; forget(); keep(); photos(); tryOn(); load(); });
      row.appendChild(x);
      return;   /* with photos of their own the sample couples have no place */
    }
    row.appendChild(make('hr'));
    var open = duo || PS.match(C.slug(th));
    PS.order.forEach(function (k) {
      var s = PS.sets[k], b = make('button', 'ubin'), i = make('i'), im = new Image();
      im.src = PS.tile(k); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 88; im.height = 112; i.appendChild(im);
      b.appendChild(i); b.appendChild(make('span', '', t(s[2], s[3]))); b.setAttribute('aria-pressed', String(k === open));
      b.setAttribute('aria-label', t('Pasangan contoh, ', 'Sample couple, ') + t(s[2], s[3]));
      b.addEventListener('click', function () {
        if (k === duo) return; duo = k; forget(); keep(); tryOn(); amp.inisial(initials());
        Array.prototype.forEach.call(row.querySelectorAll('[aria-pressed]'), function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        load();
      });
      row.appendChild(b);
    });
  }
  function forget() { ['cover', 'bride', 'groom', 'galeri'].forEach(function (k) { PAS.lupa(set.fit, k); }); }

  /* ---------- one photo in its frame: the controls take the panel's place, the photo is dragged in the preview ---------- */
  var atur = window.NAWALA_ATUR($('#atur'), {
    en: en, fit: set.fit, klasik: function () { return C.kind(th) === 'klasik'; },
    ubah: function () { keep(); },
    dipilih: function () { open(); },
    ganti: function (k) {   /* one photo of their own gallery is replaced alone */
      var g = /^g(\d)$/.exec(k); choose(PLACES.filter(function (p) { return p[0] === (g ? 'gallery' : k); })[0], g && (set.photos.gallery || [])[+g[1]] ? +g[1] : -1);
    },
    selesai: function () { selesai(); }
  });
  function open() {
    if (!dikatakan) { dikatakan = true; say(t('Geser fotonya langsung di undangan. Cubit untuk memperbesar.', 'Drag the photo right in the invitation. Pinch to zoom.')); }
    if (!d.body.classList.contains('is-atur')) { if (!wide.matches) tab('foto'); d.body.classList.add('is-atur'); }
    /* the hint stands just above the controls, clear of the photo */
    requestAnimationFrame(function () { $('#kabar').style.setProperty('--pb', (wide.matches ? 0 : $('#p-foto').offsetHeight) + 'px'); });
    if (wide.matches) $('#p-foto').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function setel(k) { if (closed) close(false); open(); if (room(now) && !coming) atur.pilih(k); else nanti = k; }
  var dikatakan = false, nanti = '';   /* a photo just added: its controls open once the invitation shows it */
  function selesai() { d.body.classList.remove('is-atur'); nanti = ''; atur.tutup(); keep(); photos(); }
  function shrink(file, max) {
    return new Promise(function (ok, no) {
      var im = new Image(), url = URL.createObjectURL(file);
      im.onload = function () {
        var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = d.createElement('canvas');
        c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        ok(c.toDataURL('image/jpeg', .78));
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error('image')); };
      im.src = url;
    });
  }
  function choose(p, one) {
    one = one > -1 ? one : -1;
    var i = make('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = one < 0; i.hidden = true;
    i.addEventListener('change', function () {
      var files = Array.prototype.slice.call(i.files || [], 0, p[0] === 'gallery' ? 6 : 9); i.remove(); if (!files.length) return;
      hp.classList.add('is-sibuk');
      Promise.all(files.map(function (f) { return shrink(f, p[2]); })).then(function (urls) {
        var before = JSON.stringify(set.photos);
        PAS.lupa(set.fit, one > -1 ? 'g' + one : p[0] === 'gallery' ? 'galeri' : p[0]);
        if (one > -1) set.photos.gallery[one] = urls[0];
        else if (p[0] === 'gallery') set.photos.gallery = urls;
        else {   /* the first goes where they tapped, the rest into the places still empty, then the gallery */
          set.photos[p[0]] = urls.shift();
          ['cover', 'bride', 'groom'].forEach(function (k) { if (urls.length && !set.photos[k]) set.photos[k] = urls.shift(); });
          if (urls.length) set.photos.gallery = (set.photos.gallery || []).concat(urls).slice(0, 6);
        }
        if (!keep()) {
          set.photos = JSON.parse(before);
          keep(); hp.classList.remove('is-sibuk');
          return say(t('Fotonya terlalu banyak untuk peramban ini. Coba lebih sedikit di galeri.', 'Too many photos for this browser. Try fewer in the gallery.'));
        }
        closed = false; mark(); photos(); tryOn(); nanti = p[0] === 'gallery' ? 'g' + Math.max(0, one) : p[0]; load(partOf(p[0]));
      }, function () { hp.classList.remove('is-sibuk'); say(t('Berkas itu tidak bisa dibuka. Coba foto JPG atau PNG.', 'That file could not be opened. Try a JPG or PNG photo.')); });
    });
    d.body.appendChild(i); i.click();
  }

  /* ---------- design: the dial, each design tried on with the couple's own names and photo (putaran.js) ---------- */
  var dial = null, INK = window.NAWALA_KARTU || {}, ALL = { semua: true };
  function own() { var p = set.photos; return p.cover || p.bride || p.groom || (p.gallery || [])[0] || ''; }
  /* an empty box shows the sample couple this design opens with */
  function names(x) { var c = PS.couples[PS.sets[duo || PS.match(C.slug(x))][0]] || {}; return [set.bride || (c.bride || {}).short || 'Laras', set.groom || (c.groom || {}).short || 'Bima']; }
  function card(c, x) {
    if (x === ALL) {
      if (!c.firstChild) { c.classList.add('ptr__kartu--semua'); c.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v7H4zM14 4h6v7h-6zM4 15h6v5H4zM14 15h6v5h-6z"/></svg>'; }
      return;
    }
    var s = C.slug(x), clean = INK[s] !== undefined, pair = names(x);
    if (!c.firstChild) {
      var im = new Image(); im.alt = ''; im.decoding = 'async'; im.draggable = false; im.width = 300; im.height = 534;
      im.src = clean ? '../assets/img/kartu/' + s + '.webp' : window.NAWALA.cover(x, 'm'); c.appendChild(im);
      if (!clean) return;   /* a cover uploaded in the console already carries its own writing */
      c.style.color = INK[s] || '#FFFDF6'; if (!INK[s]) c.classList.add('ptr__kartu--gelap');
      var p = make('p'); p.appendChild(make('b')); p.appendChild(make('i', '', '&')); p.appendChild(make('b')); c.appendChild(p);
      if (!PS.drawn(s)) { var ph = new Image(); ph.className = 'ptr__foto'; ph.alt = ''; ph.decoding = 'async'; ph.draggable = false; c.appendChild(ph); }
    }
    if (!clean) return;
    var n = c.querySelectorAll('b'), foto = c.querySelector('.ptr__foto'), url = own() || PS.tile(duo || PS.match(s));
    n[0].textContent = pair[0]; n[1].textContent = pair[1]; c.style.setProperty('--n', Math.max(6, pair[0].length, pair[1].length));
    if (foto && foto.getAttribute('src') !== url) foto.src = url;
  }
  function designs() {
    var list = C.FIRST.map(C.find).filter(Boolean);
    if (list.indexOf(th) < 0) list.unshift(th);
    dial = window.NAWALA_PUTARAN($('#desain'), {
      items: list.concat(ALL), at: th, label: t('Pilih desain', 'Choose a design'), geser: [t('Desain sebelumnya', 'Previous design'), t('Desain berikutnya', 'Next design')],
      isi: card,
      nama: function (x) { if (x === ALL) return [t('Semua desain', 'All designs'), t('Ketuk untuk melihat', 'Tap to see them')]; var k = C.KIND[C.kind(x)]; return [en ? x[2] : x[1], k[0] + ', ' + (en ? k[2] : k[1])]; },
      ketuk: function (x) { if (x === ALL) location.href = $('#balik').href; },
      pilih: function (x) {
        if (x === ALL || x === th) return; th = x; closed = false;
        address(); keep(); photos(); colours(); amp.inisial(initials()); load('sampul');
      }
    });
    tryOn();
  }
  function tryOn() { $('#desain').style.setProperty('--huruf', set.font ? '"nw-' + set.font + '",Georgia,serif' : '"nw-asli",Georgia,serif'); if (dial) dial.segar(); }

  /* ---------- the envelope guests open first (amplop.js) ---------- */
  var closed = false, amp = null;   /* closed: the preview shows the envelope */
  function initials() { return names(th).map(function (n) { return n.charAt(0).toUpperCase(); }); }
  function envelope() {
    amp = window.NAWALA_AMPLOP.pilihan($('#amplop'), {
      kode: set.amplop, en: en, ini: initials(), asli: ['Nawala', 'Nawala'],
      sasaran: function () { return { el: hp, k: parseFloat(root.style.getPropertyValue('--k')) || 1 }; },
      pilih: function (kode, pt) { set.amplop = kode; keep(); close(true); var r = room(now); if (r) r.amplop(kode, pt); }
    });
  }
  function close(on) {
    closed = on; mark(); var r = room(now); if (!r) return;
    r.onMasuk = function () { closed = false; mark(); };   /* they opened it themselves */
    if (on) r.tutup(); else r.masuk();
  }
  function mark() { var b = $('#lihat-amplop'); b.setAttribute('aria-pressed', String(closed)); b.lastElementChild.textContent = closed ? t('Lihat isi', 'See inside') : t('Lihat amplop', 'See envelope'); }
  $('#lihat-amplop').addEventListener('click', function () { close(!closed); });
  /* only the design stays in the address bar; names belong to the shared link */
  function address() { try { history.replaceState(null, '', '?tema=' + C.slug(th) + (en ? '&lang=en' : '')); } catch (e) {} }

  /* ---------- lettering and colour ---------- */
  var faced = false;
  function faces() {
    if (faced) return; faced = true;   /* a face is fetched by the browser only once something in sight is written in it */
    var row = $('#huruf'), css = '@font-face{font-family:"nw-asli";src:url("../assets/fonts/fraunces.woff2") format("woff2");font-weight:100 900;font-display:swap}';
    FONTS.forEach(function (f) {
      if (f) css += '@font-face{font-family:"nw-' + f + '";src:url("../assets/fonts/ed/' + f + '.woff2") format("woff2");font-display:swap}';
      var b = make('button', 'hrf'); b.style.fontFamily = '"nw-' + (f || 'asli') + '",Georgia,serif';
      b.setAttribute('aria-pressed', String((set.font || '') === f));
      b.setAttribute('aria-label', f ? t('Huruf ', 'Lettering ') + f.replace(/-/g, ' ') : t('Huruf asli desain', "The design's own lettering"));
      b.addEventListener('click', function () {
        set.font = f; keep(); tryOn(); var r = room(now); if (r) r.style(set.font, set.pal); show('sampul');
        Array.prototype.forEach.call(row.children, function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      });
      row.appendChild(b);
    });
    var st = make('style'); st.textContent = css; d.head.appendChild(st);
    faceNames();
  }
  function faceNames() { var n = (set.bride || 'Laras') + ' & ' + (set.groom || 'Bima'); $$('.hrf').forEach(function (b) { b.textContent = n; }); }
  function colours() {
    var row = $('#warna'); row.textContent = ''; row.hidden = C.kind(th) !== 'klasik';   /* a Dunia is lit by its own scenery */
    [['', 'Warna asli', 'Original']].concat(PALS).forEach(function (p) {
      var b = make('button', p[0] ? '' : 'warna__asli', p[0] ? '' : t(p[1], p[2]));
      if (p[0]) { var i = make('i'), c = p[0].split('-'); i.style.background = 'linear-gradient(135deg,#' + c[0] + ' 50%,#' + c[1] + ' 50%)'; b.appendChild(i); b.setAttribute('aria-label', t(p[1], p[2])); }
      b.setAttribute('aria-pressed', String((set.pal || '') === p[0]));
      b.addEventListener('click', function () {
        set.pal = p[0]; keep(); if (closed) close(false); var r = room(now); if (r) r.style(set.font, set.pal);
        Array.prototype.forEach.call(row.children, function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      });
      row.appendChild(b);
    });
  }

  /* ---------- share, and keep a picture ---------- */
  $('#bagi').addEventListener('click', function () {
    var url = shared(), note = hasPhotos() ? t(' Foto kalian tidak ikut.', ' Your photos are not included.') : '';
    if (navigator.share && matchMedia('(pointer: coarse)').matches) return void navigator.share({ title: d.title, url: url }).then(function () { if (note) say(note.trim()); }, function () {});
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { say(t('Tautan tersalin. Kirim ke pasangan kalian.', 'Link copied. Send it to your partner.') + note); },
      function () { window.prompt(t('Salin tautan ini', 'Copy this link'), url); });
  });
  $('#simpan').addEventListener('click', function () {
    function go() {
      var r = room(now); if (!r) return;
      r.picture().then(function (blob) {
        if (!blob) return say(t('Gambar belum bisa dibuat. Coba lagi.', 'The picture could not be made. Try again.'));
        var a = make('a'); a.href = URL.createObjectURL(blob); a.download = ('nawala-' + (who() || C.slug(th))).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.jpg';
        d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      });
    }
    if (window.NAWALA_PINTU) window.NAWALA_PINTU.open({ need: 'imajinasi', source: 'imajinasi', theme: C.slug(th), then: go, goLabel: ['Unduh gambar', 'Download the picture'] }); else go();
  });

  /* ---------- start ---------- */
  address(); keep(); faces(); photos(); designs(); envelope(); mark(); colours(); tab('nama'); load('sampul');
  var had = C.FIRST.filter(C.find).length;
  /* the list in the database may hide or add designs; the one on screen stays */
  window.NAWALA.load().then(function () { var s = C.slug(th); var was = th, n = C.FIRST.filter(C.find).length; th = C.find(s) || th; if (th !== was || n !== had) designs(); links(); });
})();
