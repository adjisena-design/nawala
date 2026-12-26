/* Ruang Imajinasi (26 Dec 2026): a couple sees a design with their own names, date and photos, and every change shows at
   once in the invitation running beside it. No "apply" step, no form before looking.
   - The preview is the real invitation in a frame (?coba=1, see imajinasi.js). Names, lettering and colour change inside
     it; a photo, a date, a couple or another design loads a second frame behind the first and fades over, at the same place.
   - Everything lives in this tab (sessionStorage "nawala-imajinasi", "nawala-pasangan"); photos never leave the device.
   - A shared link carries the design, names, date, lettering, colour and sample couple (tema, b, g, t, h, w, p), never the
     photos. The order message on WhatsApp ends with the same link, so we open exactly what the couple saw. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, en = root.lang === 'en';
  var C = window.NAWALA_PILIHAN, PS = window.NAWALA_PASANGAN, KEY = 'nawala-imajinasi';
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
    if (set.font) o.set('h', set.font); if (set.pal && C.kind(th) === 'klasik') o.set('w', set.pal); if (duo) o.set('p', duo);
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
    $('#pesan').href = C.wa('Halo Nawala, kami ' + (w ? w + ', ' : '') + 'ingin memesan undangan desain ' + th[1] + ' (' + k[0] + ').\nTanggal pernikahan: ' + nice + '\nPilihan kami: ' + shared());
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
        var was = now; now = f; coming = null;
        if (was) setTimeout(function () { was.remove(); }, 550);
      }, 260);
    });
    layar.appendChild(f);
  }
  function show(part) { var r = room(now); if (r && !coming) r.go(part, true); }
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
  var tabs = $$('#tab button');
  function tab(name, focus) {
    tabs.forEach(function (b) {
      var on = b.getAttribute('data-tab') === name; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus();
    });
    $$('.panel').forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-panel') === name); });
    if (name === 'gaya') faces();
    if (name === 'desain') reveal($('#desain'));
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { tab(b.getAttribute('data-tab')); });
    b.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? tabs.length - 1 : 0;
      if (k) { e.preventDefault(); tab(tabs[(i + k) % tabs.length].getAttribute('data-tab'), true); }
    });
  });
  function reveal(row) { var on = row.querySelector('[aria-pressed="true"]'); if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - row.clientWidth / 2 + on.clientWidth / 2; }

  /* ---------- names and date ---------- */
  var ib = $('#i-b'), ig = $('#i-g'), it = $('#i-t'), typing = 0;
  ib.value = set.bride || ''; ig.value = set.groom || ''; it.value = set.date || '';
  it.min = new Date().toISOString().slice(0, 10);
  function named() {
    set.bride = clean(ib.value); set.groom = clean(ig.value);
    var r = room(now); if (r) r.names(set.bride, set.groom);
    clearTimeout(typing); typing = setTimeout(function () { keep(); faceNames(); }, 200);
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
    PLACES.forEach(function (p) {
      var v = p[0] === 'gallery' ? (set.photos.gallery || [])[0] : set.photos[p[0]], n = (set.photos.gallery || []).length;
      var b = make('button', 'ubin' + (v ? '' : ' ubin--kosong')), i = make('i'), name = t(p[1][0], p[1][1]);
      if (v) i.style.backgroundImage = 'url(' + v + ')'; else i.innerHTML = PLUS;
      b.appendChild(i); b.appendChild(make('span', '', p[0] === 'gallery' && n ? name + ' (' + n + ')' : name));
      b.setAttribute('aria-label', (v ? t('Ganti foto: ', 'Change photo: ') : t('Tambah foto: ', 'Add photo: ')) + name);
      b.addEventListener('click', function () { choose(p); });
      row.appendChild(b);
    });
    if (hasPhotos()) {
      var x = make('button', 'lepas', t('Hapus foto kami', 'Remove our photos'));
      x.addEventListener('click', function () { set.photos = {}; keep(); photos(); load(); });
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
        if (k === duo) return; duo = k; keep();
        Array.prototype.forEach.call(row.querySelectorAll('[aria-pressed]'), function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        load();
      });
      row.appendChild(b);
    });
  }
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
  function choose(p) {
    var i = make('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true; i.hidden = true;
    i.addEventListener('change', function () {
      var files = Array.prototype.slice.call(i.files || [], 0, p[0] === 'gallery' ? 6 : 9); i.remove(); if (!files.length) return;
      hp.classList.add('is-sibuk');
      Promise.all(files.map(function (f) { return shrink(f, p[2]); })).then(function (urls) {
        var before = JSON.stringify(set.photos);
        if (p[0] === 'gallery') set.photos.gallery = urls;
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
        photos(); load(partOf(p[0]));
      }, function () { hp.classList.remove('is-sibuk'); say(t('Berkas itu tidak bisa dibuka. Coba foto JPG atau PNG.', 'That file could not be opened. Try a JPG or PNG photo.')); });
    });
    d.body.appendChild(i); i.click();
  }

  /* ---------- design ---------- */
  function designs() {
    var row = $('#desain'), list = C.FIRST.map(C.find).filter(Boolean); row.textContent = '';
    if (list.indexOf(th) < 0) list.unshift(th);
    list.forEach(function (x) {
      var b = make('button', 'ubin'), i = make('i'), im = new Image(), name = en ? x[2] : x[1];
      im.src = window.NAWALA.cover(x, 's'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 88; im.height = 112; i.appendChild(im);
      b.appendChild(i); b.appendChild(make('span', '', name)); b.setAttribute('aria-pressed', String(x === th));
      b.setAttribute('aria-label', name + ', ' + C.KIND[C.kind(x)][0]);
      b.addEventListener('click', function () {
        if (x === th) return; th = x;
        Array.prototype.forEach.call(row.querySelectorAll('[aria-pressed]'), function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        address(); keep(); photos(); colours(); load('sampul');
      });
      row.appendChild(b);
    });
    var all = make('a', 'ubin ubin--kosong'), ic = make('i'); all.href = '../tema/' + (en ? '?lang=en' : '');
    ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v7H4zM14 4h6v7h-6zM4 15h6v5H4zM14 15h6v5h-6z"/></svg>';
    all.appendChild(ic); all.appendChild(make('span', '', t('Semua', 'See all'))); row.appendChild(all);
    reveal(row);
  }
  /* only the design stays in the address bar; names belong to the shared link */
  function address() { try { history.replaceState(null, '', '?tema=' + C.slug(th) + (en ? '&lang=en' : '')); } catch (e) {} }

  /* ---------- lettering and colour ---------- */
  var faced = false;
  function faces() {
    if (faced) return; faced = true;   /* the faces are fetched only when this part is first seen */
    var row = $('#huruf'), css = '@font-face{font-family:"nw-asli";src:url("../assets/fonts/fraunces.woff2") format("woff2");font-weight:100 900;font-display:swap}';
    FONTS.forEach(function (f) {
      if (f) css += '@font-face{font-family:"nw-' + f + '";src:url("../assets/fonts/ed/' + f + '.woff2") format("woff2");font-display:swap}';
      var b = make('button', 'hrf'); b.style.fontFamily = '"nw-' + (f || 'asli') + '",Georgia,serif';
      b.setAttribute('aria-pressed', String((set.font || '') === f));
      b.setAttribute('aria-label', f ? t('Huruf ', 'Lettering ') + f.replace(/-/g, ' ') : t('Huruf asli desain', "The design's own lettering"));
      b.addEventListener('click', function () {
        set.font = f; keep(); var r = room(now); if (r) r.style(set.font, set.pal); show('sampul');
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
        set.pal = p[0]; keep(); var r = room(now); if (r) r.style(set.font, set.pal);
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
  address(); keep(); photos(); designs(); colours(); tab('nama'); load('sampul');
  if (matchMedia('(min-width:760px)').matches) faces();
  matchMedia('(min-width:760px)').addEventListener('change', function (e) { if (e.matches) faces(); });
  /* the list in the database may hide or add designs; the one on screen stays */
  window.NAWALA.load().then(function () { var s = C.slug(th); th = C.find(s) || th; designs(); links(); });
})();
