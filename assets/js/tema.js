/* Choosing a design (tema/), rebuilt 31 Dec 2026: every design with a working invitation, in the home page's words (Klasik,
   Dunia). On top a turning fan (up to 24 designs) under a flower arch that opens one flower per letter; below it the whole
   collection hanging from jasmine. Every card carries the couple's own names, kept in this tab like on the home page.
   One tap opens a design in the Ruang Imajinasi. One set of filters (st) feeds both; kind and search only narrow the list below.
   Addresses kept: ?tier=dasar|premium (old links), ?jenis=klasik|dunia, ?suasana=<mood>, ?disimpan=1; ?tema=<slug> opens the fan on it. */
(function () {
  'use strict';
  var d = document, en = d.documentElement.lang === 'en', N = window.NAWALA, C = window.NAWALA_PILIHAN, SAVE = window.NAWALA_SAVE, GT = window.NAWALA_GANTUNG, TM = window.NAWALA_TAMAN, INK = window.NAWALA_KARTU || {}, STEP = 24;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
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

  /* ---------- the names: the same two keys as on the home page ---------- */
  var fb = $('#f-b'), fg = $('#f-g');
  function clean(v) { return String(v || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function names() { var b = clean(fb.value), g = clean(fg.value); GT.nama(b, g); TM.nama(b + g); }
  function keep() {
    var b = clean(fb.value), g = clean(fg.value), set = null;
    try {
      try { set = JSON.parse(sessionStorage.getItem('nawala-imajinasi') || 'null'); } catch (e) {}
      if (!set || typeof set !== 'object') set = {};
      if (b || g || set.bride || set.groom) { set.bride = b; set.groom = g; sessionStorage.setItem('nawala-imajinasi', JSON.stringify(set)); }
      sessionStorage.setItem('nawala-coba', JSON.stringify({ b: b, g: g }));
    } catch (e) {}
  }
  try { var had = JSON.parse(sessionStorage.getItem('nawala-imajinasi') || 'null') || {}; fb.value = clean(had.bride); fg.value = clean(had.groom); } catch (e) {}
  names();
  [fb, fg].forEach(function (i) { i.addEventListener('input', function () { names(); keep(); }); });
  $('#berdua').addEventListener('submit', function (e) { e.preventDefault(); if (d.activeElement === fb) fg.focus(); else d.activeElement.blur(); });

  function has(th) { return INK[C.kit(th)] != null; }
  function face(th) { return has(th) ? '../assets/img/kartu/' + C.kit(th) + '.webp' : N.cover(th, 'm'); }
  function room(th) { return '../undangan/coba.html?tema=' + C.slug(th) + (en ? '&lang=en' : ''); }

  function moods() {
    var n = SAVE.list().filter(C.find).length, all = C.list(), used = [];
    if (!n && st.m === 'disimpan') st.m = '';
    each('[data-suasana]', function (box) {
      var pics = box.getAttribute('data-suasana'), at = box.scrollLeft; box.textContent = '';
      (n ? [['disimpan', ['Disimpan (' + n + ')', 'Saved (' + n + ')']]] : []).concat(C.MOODS).forEach(function (m) {
        var b = make('button'), th = pics && m[2] && all.filter(function (x) { return used.indexOf(x) < 0 && C.mood(x, m[0]); })[0]; b.type = 'button';
        if (th) { used.push(th); var im = new Image(); im.alt = ''; im.width = im.height = 36; im.src = face(th); b.appendChild(im); }
        b.appendChild(d.createTextNode(t(m[1][0], m[1][1]))); b.setAttribute('aria-pressed', String(st.m === m[0]));
        b.addEventListener('click', function () { st.m = st.m === m[0] ? '' : m[0]; st.n = STEP; moods(); draw(); fan(); });
        box.appendChild(b);
      });
      box.scrollLeft = at;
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
  function heart(th) {
    var s = C.slug(th), h = make('button', 'simpan'); h.type = 'button'; h.setAttribute('data-hati', s); h.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5c-5-3.6-8-6.5-8-10a4.3 4.3 0 0 1 8-2.3 4.3 4.3 0 0 1 8 2.3c0 3.5-3 6.4-8 10z"/></svg>';
    h.setAttribute('aria-label', t('Simpan ', 'Save ') + (en ? th[2] : th[1])); h.setAttribute('aria-pressed', String(SAVE.isSaved(s)));
    h.addEventListener('click', function () {
      if (SAVE.isSaved(s)) SAVE.remove(s); else if (SAVE.save(s).full) { $('#arti').textContent = t('Tempat simpan sudah penuh. Lepas satu dulu.', 'Your saved list is full. Remove one first.'); $('#arti').scrollIntoView({ block: 'center' }); return; }
      else { var r = h.getBoundingClientRect(); TM.petals(r.left + r.width / 2, r.top + r.height / 2, 6); }
      hearts(); moods();
      if (st.m === 'disimpan' || !SAVE.list().length) { draw(); if (st.m === 'disimpan' || !SAVE.list().length) fan(); }
    });
    return h;
  }
  function hearts() { each('[data-hati]', function (h) { h.setAttribute('aria-pressed', String(SAVE.isSaved(h.getAttribute('data-hati')))); }); }
  function pretty(th) { var g = GT.buat(INK[C.kit(th)] || '', face(th), true); if (!has(th)) g.querySelector('.kd__nama').hidden = true; return g; }   /* an uploaded cover already has names on it */
  function card(th) {
    var li = make('li', 'gantung kartu'), a = make('a', 'kd'), f = make('span', 'kd__kaki');
    a.href = room(th); a.setAttribute('data-kit', C.kit(th)); a.appendChild(pretty(th));
    f.appendChild(make('b', '', en ? th[2] : th[1])); f.appendChild(make('em', '', C.KIND[C.kind(th)][0])); a.appendChild(f);
    li.appendChild(a); li.appendChild(heart(th)); GT.lihat(li);
    return li;
  }
  var shown = 0;
  function draw(more) {
    var list = fits(), grid = $('#grid');
    if (!more) { GT.kosong(); grid.textContent = ''; shown = 0; }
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
  $('#ulang').addEventListener('click', function () { st = { j: '', m: '', q: '', n: STEP }; $('#q').value = ''; moods(); draw(); fan(); });

  /* with a mouse, resting on a card slides the whole invitation past (assets/img/peek, made by tools/peek.py) */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calm) {
    var on = null, rest = 0;
    d.addEventListener('pointerover', function (e) {
      var a = e.target.closest('.kartu .kd'); if (a === on) return;
      clearTimeout(rest); if (on) { var was = on.querySelector('.intip'); if (was) was.remove(); } on = a; if (!a) return;
      rest = setTimeout(function () {
        var g = a.querySelector('.kd__gbr'), box = make('span', 'intip'), im = new Image(); im.alt = '';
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

  /* ---------- the fan: one number (at) says which card stands in front; a spring carries it to the goal ---------- */
  var kip = $('#kipas'), dek = $('#dek'), deck = [], at = 0, goal = 0, vel = 0, raf = 0, last = 0, front = -1, touched = 0, seen = false, held = null, KEY = 'nawala-kipas';
  function wrap(o) { var n = deck.length; o = ((o % n) + n) % n; return o > n / 2 ? o - n : o; }
  function fan() {
    var list = C.list().filter(function (th) { return st.m === 'disimpan' ? SAVE.isSaved(C.slug(th)) : !st.m || C.mood(th, st.m); }).slice(0, 24), want = '', open = 0;
    if (!fan.done) { want = (q.get('tema') || '').toLowerCase(); try { want = want || sessionStorage.getItem(KEY) || ''; } catch (e) {} fan.done = true; var w = want && C.find(want); if (w && list.indexOf(w) < 0) list.unshift(w); if (w) open = list.indexOf(w); }
    if (!list.length) list = C.list().slice(0, 24);
    dek.textContent = ''; deck = list.map(function (th, i) {
      var a = make('a', 'kd'); a.href = room(th); a.draggable = false; a.setAttribute('aria-label', en ? th[2] : th[1]); dek.appendChild(a);
      a.addEventListener('click', function (e) { if (held && held.moved) { e.preventDefault(); return; } var o = Math.round(wrap(i - at)); if (o) { e.preventDefault(); turn(o); } });
      return { th: th, n: a, o: 99 };
    });
    at = goal = open; vel = 0; front = -1; lay();
  }
  function lay() {
    var w = dek.clientWidth, cw = kip.clientHeight ? deck[0].n.offsetWidth : 200, far = w < 760 ? 2.3 : 3.5, n = deck.length, gap = w < 760 ? Math.min(cw * .84, w * .47) : cw * .8;
    deck.forEach(function (k, i) {
      var o = n < 3 ? i - at : wrap(i - at), a = Math.abs(o), s = o < 0 ? -1 : 1, on = a < far && (n > 2 * far || a < n / 2 + .01);
      if (!on) { if (k.o !== 99) { k.n.style.visibility = 'hidden'; k.o = 99; } return; }
      if (!k.pic) { k.pic = pretty(k.th); var im = k.pic.querySelector('img'); im.loading = 'eager'; im.onload = function () { if (front === i) glow(k); }; k.n.appendChild(k.pic); }
      var near = Math.min(1, a), x = s * (near * gap * 1.12 + Math.max(0, a - 1) * gap * .8);
      k.n.style.transform = 'translateX(' + x.toFixed(1) + 'px) translateZ(' + (-near * 90 - Math.max(0, a - 1) * 90).toFixed(1) + 'px) rotateY(' + (-s * (near * 24 + Math.max(0, a - 1) * 7)).toFixed(2) + 'deg) scale(' + (1 - near * .1).toFixed(3) + ')';
      k.n.style.opacity = Math.max(0, Math.min(1, (far - a) * 2)).toFixed(2); k.n.style.zIndex = 50 - Math.round(a * 10);
      k.n.style.setProperty('--v', (Math.min(1, a / 3) * .5).toFixed(2));
      if (k.o === 99) k.n.style.visibility = 'visible'; k.o = o;
    });
    var f = ((Math.round(at) % n) + n) % n; if (f !== front) { front = f; caption(deck[f]); }
  }
  function caption(k) {
    var th = k.th, box = $('#depan'), p = C.KIND[C.kind(th)], h = $('#depan-simpan');
    box.setAttribute('aria-live', touched ? 'polite' : 'off'); box.children[0].textContent = en ? th[2] : th[1]; box.children[1].textContent = p[0] + ', ' + (en ? p[2] : p[1]);
    $('#coba').href = room(th); h.textContent = ''; h.appendChild(heart(th));
    deck.forEach(function (x) { if (x === k) x.n.removeAttribute('aria-hidden'); else x.n.setAttribute('aria-hidden', 'true'); x.n.tabIndex = -1; });
    try { if (touched) sessionStorage.setItem(KEY, C.slug(th)); } catch (e) {}
    glow(k);
  }
  /* the stage takes the colour of the design in front, read from its own picture and made pale */
  var lamp = 0, dot = null;
  function glow(k) {
    var im = k.pic && k.pic.querySelector('img'); if (!im || !im.complete || !im.naturalWidth) return;
    try {
      if (!k.c) {
        if (!dot) { dot = d.createElement('canvas'); dot.width = dot.height = 8; dot = dot.getContext('2d', { willReadFrequently: true }); }
        dot.drawImage(im, 0, 0, 8, 8); var px = dot.getImageData(0, 0, 8, 8).data, c = [0, 0, 0], i; for (i = 0; i < px.length; i++) if (i % 4 < 3) c[i % 4] += px[i] / 64;
        var lo = Math.min.apply(0, c), hi = Math.max.apply(0, c) || 1; k.c = 'rgb(' + c.map(function (v) { return Math.round(255 - (hi - v) / (hi - lo + 24) * 84 - 8); }).join(',') + ')';
      }
    } catch (e) { return; }
    var L = $('.rona').children; lamp = 1 - lamp; L[lamp].style.setProperty('--c', k.c); L[lamp].classList.add('is-on'); L[1 - lamp].classList.remove('is-on');
  }
  function tick(now) {
    var dt = Math.min(.03, (now - last) / 1000 || .016); last = now;
    if (!held || !held.moved) { vel += ((goal - at) * 78 - vel * 14.5) * dt; at += vel * dt; }
    lay();
    raf = held && held.moved || Math.abs(goal - at) > .0015 || Math.abs(vel) > .004 ? requestAnimationFrame(tick) : 0;
    if (!raf) { at = goal = deck.length < 3 ? goal : ((goal % deck.length) + deck.length) % deck.length; vel = 0; lay(); }
  }
  function go() { if (calm) { at = goal; lay(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function turn(n, self) { if (!self) touched = Date.now(); goal = Math.round(goal) + n; if (deck.length < 3) goal = Math.max(0, Math.min(deck.length - 1, goal)); go(); }
  $('#mundur').addEventListener('click', function () { turn(-1); }); $('#maju').addEventListener('click', function () { turn(1); });
  kip.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); } else if (e.key === 'Enter' && e.target === kip) location.href = deck[front].n.href;
  });
  /* a drag that starts sideways turns the fan; touch-action:pan-y leaves up and down to the page */
  kip.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('.putar')) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY, at: at, moved: false, vx: 0, px: e.clientX, t: e.timeStamp }; });
  addEventListener('pointermove', function (e) {
    if (!held || held.up || e.pointerId !== held.id) return; var dx = e.clientX - held.x;
    if (!held.moved) { if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - held.y)) return; held.moved = true; held.x = e.clientX; dx = 0; touched = Date.now(); go(); }
    var dt = Math.max(1, e.timeStamp - held.t); held.vx = held.vx * .6 + (e.clientX - held.px) / dt * .4; held.px = e.clientX; held.t = e.timeStamp;
    at = held.at - dx / (deck[0].n.offsetWidth * .9); goal = at; vel = 0; if (calm) lay();
  });
  function drop(e) {
    if (!held || e.pointerId !== held.id) return; var h = held; h.up = true;
    if (h.moved) { var thrown = Math.max(-2.4, Math.min(2.4, -h.vx * 1.5)); goal = Math.round(at + thrown); if (Math.abs(thrown) > .25 && goal === Math.round(h.at)) goal += thrown > 0 ? 1 : -1; if (deck.length < 3) goal = Math.max(0, Math.min(deck.length - 1, goal)); }
    setTimeout(function () { if (held === h) held = null; go(); }, 0);
  }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  var roll = 0, quiet = 0;
  kip.addEventListener('wheel', function (e) {   /* one sideways wheel gesture, one or more cards; a vertical one stays with the page */
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); roll += e.deltaX; clearTimeout(quiet); quiet = setTimeout(function () { roll = 0; }, 160);
    if (Math.abs(roll) > 90) { turn(roll > 0 ? 1 : -1); roll = 0; }
  }, { passive: false });
  if (window.ResizeObserver) new ResizeObserver(function () { if (deck.length) lay(); }).observe(kip);
  if (!calm) {
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: .5 }).observe(kip);
    setInterval(function () { if (seen && !held && !d.hidden && !kip.matches(':hover') && !kip.contains(d.activeElement) && Date.now() - touched > 12000 && deck.length > 2) turn(1, true); }, 4500);
  }

  moods(); draw(); fan();
  if (q.get('jenis') || q.get('tier') || q.get('suasana') || q.get('disimpan')) requestAnimationFrame(function () { $('#semua').scrollIntoView(); });
  var first = C.list().map(C.slug).join();
  N.load().then(function () { if (C.list().map(C.slug).join() !== first) { moods(); draw(); if (!touched) fan(); } });
  SAVE.ready().then(function () { moods(); hearts(); });
})();
