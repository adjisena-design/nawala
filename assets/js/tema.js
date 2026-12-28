/* All designs (tema/), rebuilt 26 Dec 2026: every design with a working invitation, in the home page's words (Klasik,
   Dunia). One tap opens it in the Ruang Imajinasi with the couple's names. No access code, no sheet in between.
   Addresses kept: ?tier=dasar|premium (old links), ?jenis=klasik|dunia, ?suasana=<mood>, ?disimpan=1. */
(function () {
  'use strict';
  var d = document, en = d.documentElement.lang === 'en', N = window.NAWALA, C = window.NAWALA_PILIHAN, SAVE = window.NAWALA_SAVE, STEP = 24;
  function $(s) { return d.querySelector(s); }
  function each(s, fn) { Array.prototype.forEach.call(d.querySelectorAll(s), fn); }
  function t(id, e) { return en ? e : id; }
  function make(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  if (en) {
    each('[data-en]', function (n) { n.textContent = n.getAttribute('data-en'); });
    each('[data-en-label]', function (n) { n.setAttribute('aria-label', n.getAttribute('data-en-label')); });
    each('[data-en-placeholder]', function (n) { n.placeholder = n.getAttribute('data-en-placeholder'); });
    d.title = 'All Nawala invitation designs';
  }
  each('[data-lang]', function (b) {
    var l = b.getAttribute('data-lang'); b.setAttribute('aria-pressed', String((l === 'en') === en));
    b.addEventListener('click', function () { try { localStorage.setItem('nawala-lang', l); } catch (e) {} location.search = '?lang=' + l; });
  });
  $('#wa').href = C.wa('Halo Nawala, saya ingin bertanya tentang undangan digital.');
  $('#kustom').href = C.wa('Halo Nawala, kami ingin memesan Undangan Kustom (Rp799rb).');

  var q = new URLSearchParams(location.search), old = { dasar: 'klasik', premium: 'dunia' }[q.get('tier')];
  var st = { j: C.KIND[q.get('jenis')] ? q.get('jenis') : old || '', m: q.get('suasana') || (q.get('disimpan') === '1' || q.get('tier') === 'tersimpan' ? 'disimpan' : ''), q: '', n: STEP };
  if (st.m !== 'disimpan' && !C.MOODS.some(function (m) { return m[0] === st.m; })) st.m = '';

  function moods() {
    var box = $('#suasana'), n = SAVE.list().filter(C.find).length; box.textContent = '';
    if (!n && st.m === 'disimpan') st.m = '';
    (n ? [['disimpan', ['Disimpan (' + n + ')', 'Saved (' + n + ')']]] : []).concat(C.MOODS).forEach(function (m) {
      var b = make('button', '', t(m[1][0], m[1][1])); b.type = 'button'; b.setAttribute('aria-pressed', String(st.m === m[0]));
      b.addEventListener('click', function () { st.m = st.m === m[0] ? '' : m[0]; st.n = STEP; moods(); draw(); });
      box.appendChild(b);
    });
  }
  function words(th) { return (th[1] + ' ' + th[2] + ' ' + th[3] + ' ' + th[4] + ' ' + C.tags(th).join(' ')).toLowerCase(); }
  function fits() {
    var saved = SAVE.list(), qs = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    return C.list().filter(function (th) {
      if (st.j && C.kind(th) !== st.j) return false;
      if (st.m === 'disimpan' ? saved.indexOf(C.slug(th)) < 0 : st.m && !C.mood(th, st.m)) return false;
      var w = qs.length && words(th); return qs.every(function (x) { return w.indexOf(x) > -1; });
    });
  }
  function card(th) {
    var li = make('li', 'kartu'), a = make('a', 'card'), g = make('span', 'card__gbr'), im = new Image(), f = make('span', 'card__foot'), s = C.slug(th), name = en ? th[2] : th[1];
    a.href = '../undangan/coba.html?tema=' + s + (en ? '&lang=en' : ''); a.setAttribute('data-kit', C.kit(th));
    im.loading = 'lazy'; im.decoding = 'async'; im.width = 400; im.height = 533; im.alt = ''; im.src = N.cover(th, 'm');
    g.appendChild(im); f.appendChild(make('b', '', name)); f.appendChild(make('em', '', C.KIND[C.kind(th)][0])); a.appendChild(g); a.appendChild(f);
    var h = make('button', 'simpan'); h.type = 'button'; h.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5c-5-3.6-8-6.5-8-10a4.3 4.3 0 0 1 8-2.3 4.3 4.3 0 0 1 8 2.3c0 3.5-3 6.4-8 10z"/></svg>';
    h.setAttribute('aria-label', t('Simpan ', 'Save ') + name); h.setAttribute('aria-pressed', String(SAVE.isSaved(s)));
    h.addEventListener('click', function () {
      if (SAVE.isSaved(s)) SAVE.remove(s); else if (SAVE.save(s).full) { $('#arti').textContent = t('Tempat simpan sudah penuh. Lepas satu dulu.', 'Your saved list is full. Remove one first.'); $('#arti').scrollIntoView({ block: 'center' }); return; }
      h.setAttribute('aria-pressed', String(SAVE.isSaved(s))); moods();
      if (st.m === 'disimpan' || !SAVE.list().length) draw();
    });
    li.appendChild(a); li.appendChild(h);
    return li;
  }
  var shown = 0;
  function draw(more) {
    var list = fits(), grid = $('#grid');
    if (!more) { grid.textContent = ''; shown = 0; }
    list.slice(shown, st.n).forEach(function (th) { grid.appendChild(card(th)); });
    shown = Math.min(st.n, list.length);
    $('#lagi').hidden = shown >= list.length; $('#kosong').hidden = !!list.length;
    each('#jenis button', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-j') === st.j)); });
    var k = C.KIND[st.j];
    $('#arti').textContent = !list.length ? '' : (st.j === 'klasik' ? t('Undangan gulir yang akrab bagi semua tamu, ', 'The scrolling invitation everyone knows, ') + (en ? k[2] : k[1]) + '. ' :
      st.j === 'dunia' ? t('Tamu masuk ke sebuah dunia, adegan demi adegan, ', 'Guests walk into a world, scene after scene, ') + (en ? k[2] : k[1]) + t('. Kami sesuaikan khusus untuk kalian, 10 pasangan setiap bulan. ', '. Reshaped just for you, 10 couples a month. ') : '') + list.length + t(' desain.', list.length === 1 ? ' design.' : ' designs.');
  }
  each('#jenis button', function (b) { b.addEventListener('click', function () { st.j = b.getAttribute('data-j'); st.n = STEP; draw(); }); });
  var wait = 0;
  $('#q').addEventListener('input', function () { var v = this.value; clearTimeout(wait); wait = setTimeout(function () { st.q = v; st.n = STEP; draw(); }, 140); });
  $('#lagi').addEventListener('click', function () {
    var from = shown; st.n += STEP; draw(true);
    var a = $('#grid').children[from]; if (a) a.querySelector('a').focus({ preventScroll: true });
  });
  $('#ulang').addEventListener('click', function () { st = { j: '', m: '', q: '', n: STEP }; $('#q').value = ''; moods(); draw(); });

  /* with a mouse, resting on a card slides the whole invitation past (assets/img/peek, made by tools/peek.py) */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var on = null, rest = 0;
    d.addEventListener('pointerover', function (e) {
      var a = e.target.closest('.kartu .card'); if (a === on) return;
      clearTimeout(rest); if (on) { var was = on.querySelector('.intip'); if (was) was.remove(); } on = a; if (!a) return;
      rest = setTimeout(function () {
        var g = a.querySelector('.card__gbr'), box = make('span', 'intip'), im = new Image(); im.alt = '';
        im.onload = function () {
          var far = Math.max(0, im.naturalHeight * g.clientWidth / im.naturalWidth - g.clientHeight);
          box.style.setProperty('--py', -far.toFixed(0) + 'px'); box.style.setProperty('--pd', Math.max(4, far / 160).toFixed(1) + 's');
          requestAnimationFrame(function () { box.classList.add('is-on'); });
        };
        im.src = '../assets/img/peek/' + a.getAttribute('data-kit') + '.webp'; box.appendChild(im); g.appendChild(box);
      }, 260);
    });
  }

  var top = $('.top'); addEventListener('scroll', function () { top.classList.toggle('is-down', scrollY > 8); }, { passive: true });
  moods(); draw();
  var first = C.list().map(C.slug).join();
  N.load().then(function () { if (C.list().map(C.slug).join() !== first) { moods(); draw(); } });
  SAVE.ready().then(function () { moods(); each('.kartu', function (li) { var a = li.querySelector('a'), s = /tema=([a-z0-9-]+)/.exec(a.href); li.querySelector('.simpan').setAttribute('aria-pressed', String(SAVE.isSaved(s[1]))); }); });
})();
