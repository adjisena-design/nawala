/* The controls for one photo (28 Dec 2026): how far it is zoomed, how big its frame is, the frame's shape and where it
   stands. Used beside a running invitation, which shows every change at once and where the photo itself is dragged and
   pinched (NAWALA_PAS.edit in pas.js): in the Ruang Imajinasi (coba.js) and in the couple's form (builder.js).
     A = NAWALA_ATUR(host, { en, klasik, fit, foto(key) -> url, ubah(fit), ganti(key), selesai() })
     A.pasang(window of the invitation)   ties the controls to it; again after every load
     A.pilih(key)                          cover | bride | groom | g0..g7
   fit is changed in place; ubah() is called when a change is finished. */
window.NAWALA_ATUR = function (host, o) {
  'use strict';
  var d = document, PAS = window.NAWALA_PAS, key = '', page = null, keys = [], box;
  function t(id, e) { return o.en ? e : id; }
  function make(tag, cls, text) { var n = d.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; if (tag === 'button') n.type = 'button'; return n; }
  if (!d.getElementById('atur-css')) {
    var st = make('style'); st.id = 'atur-css';
    st.textContent = '.atur{display:flex;flex-direction:column;gap:8px;min-width:0;color:#3A3035;font-size:15px;line-height:1.25}' +
      '.atur__atas{display:flex;align-items:center;gap:8px}.atur__baris{display:flex;gap:6px;min-width:0;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;padding:2px}.atur__baris::-webkit-scrollbar{display:none}.atur__atas .atur__baris{flex:1}' +
      '.atur button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '.atur__b{flex:none;min-height:44px;padding:0 14px;border:1px solid rgba(90,60,72,.2);border-radius:999px;background:#fff;font-weight:600!important;white-space:nowrap}' +
      '.atur__b[aria-pressed="true"]{background:#FFF1F5;border-color:#A8375F;box-shadow:0 0 0 .5px #A8375F}.atur__b:active{scale:.97}' +
      '.atur__b--ok{background:#3A3035;color:#fff!important;border-color:#3A3035}' +
      '.atur__g{flex:none;display:flex;padding:3px;border-radius:999px;background:#F6F2F3;box-shadow:inset 0 0 0 1px rgba(90,60,72,.12)}.atur__g button{min-height:44px;padding:0 13px;border:0;border-radius:999px;background:none;font-weight:600;white-space:nowrap}.atur__g button[aria-pressed="true"]{background:#fff;box-shadow:0 0 0 1px rgba(90,60,72,.14),0 4px 10px -6px rgba(90,40,60,.6)}' +
      '.atur__s{display:grid;grid-template-columns:112px 1fr;align-items:center;gap:10px;font-weight:600}.atur__s span{margin:0;white-space:nowrap;font:inherit;color:inherit}' +
      '.atur input[type=range]{-webkit-appearance:none;appearance:none;width:100%;min-width:0;height:44px;min-height:0;margin:0;padding:0;border:0;background:none;box-shadow:none;cursor:pointer;touch-action:pan-y}' +
      '.atur input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#A8375F var(--v,0%),#EADFE3 var(--v,0%))}.atur input[type=range]::-moz-range-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#A8375F var(--v,0%),#EADFE3 var(--v,0%))}' +
      '.atur input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-11px;border:0;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(90,60,72,.2),0 3px 8px rgba(90,40,60,.35)}.atur input[type=range]::-moz-range-thumb{width:28px;height:28px;border:0;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(90,60,72,.2),0 3px 8px rgba(90,40,60,.35)}' +
      '.atur input[type=range]:focus-visible{outline:2px solid #A8375F;outline-offset:2px;border-radius:12px}' +
      '.atur__f{flex:none;width:70px;padding:6px 2px 4px;border:0;border-radius:14px;background:none;text-align:center;font-size:13px!important;line-height:1.15!important}.atur__f i{display:grid;place-items:center;height:46px;margin-bottom:4px}.atur__f i::before{content:"";width:32px;height:40px;background:#E9A9BE;box-sizing:border-box}.atur__f[aria-pressed="true"]{background:#FFF1F5;box-shadow:inset 0 0 0 1.5px #A8375F}' +
      '.atur__f .f-asli::before{border-radius:8px;background:none;border:2px dashed #D48AA3}.atur__f .f-oval::before{border-radius:50%}.atur__f .f-lengkung::before{border-radius:20px 20px 4px 4px}.atur__f .f-bulat::before{height:34px;width:34px;border-radius:50%}.atur__f .f-kotak::before{border-radius:9px}' +
      '.atur__f .f-utuh::before{width:28px;border-radius:4px;background:none;border:2px solid #C9718D;box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 20px #E9A9BE}.atur__f .f-polaroid::before{height:34px;box-shadow:0 0 0 3px #fff,0 5px 0 3px #fff,0 3px 7px 4px rgba(90,40,60,.3);transform:rotate(-3deg)}' +
      '.atur__f .f-ganda::before{width:26px;height:33px;border-radius:50%;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #C9718D,0 0 0 5.5px #fff,0 0 0 6.5px #C9718D}.atur__f .f-gerigi::before{width:38px;height:38px;-webkit-mask:url("' + (o.base || '../') + 'assets/img/mask-gerigi.svg") center/100% 100%;mask:url("' + (o.base || '../') + 'assets/img/mask-gerigi.svg") center/100% 100%}' +
      '.atur__f .f-segi8::before{clip-path:polygon(30% 0,70% 0,100% 22%,100% 78%,70% 100%,30% 100%,0 78%,0 22%)}.atur__f .f-wajik::before{width:40px;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}.atur__f .f-karangan::before{width:28px;height:28px;border-radius:50%;outline:3px dotted #C9718D;outline-offset:3px}' +
      '.atur__f .f-emas::before{width:26px;height:35px;border-radius:20px 20px 2px 2px;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #C9718D}.atur__f .f-perangko::before{height:38px;border:3px dotted #fff;outline:1px solid #E9A9BE}' +
      '.atur__kata{margin:0;color:#75686D;font-size:15px}' +
      '@media (min-width:760px){.atur__baris{flex-wrap:wrap;overflow:visible}.atur__atas{align-items:flex-start}}' +
      '@media (hover:hover){.atur__b:hover,.atur__f:hover{background:#FFF7F9}.atur__b--ok:hover{background:#4d4147}}';
    d.head.appendChild(st);
  }
  function name(k) { return k === 'cover' ? t('Berdua', 'Together') : k === 'bride' ? t('Wanita', 'Bride') : k === 'groom' ? t('Pria', 'Groom') : t('Galeri ', 'Gallery ') + (+k.charAt(1) + 1); }
  function now() { return PAS.get(o.fit, key); }
  function show() { if (page && page.NAWALA_INVITE) { page.NAWALA_INVITE.fit = o.fit; page.NAWALA_PAS.apply(); } }
  function change(patch, done) {
    if (patch.z && !('x' in patch) && page && PAS.asli(now(), key)) Object.assign(patch, page.NAWALA_PAS.letak(key));   /* zoom from what is seen now */
    PAS.put(o.fit, key, patch); show(); if (done) o.ubah(o.fit); }
  function slider(label, k, lo, hi) {
    var l = make('label', 'atur__s'), i = make('input'); l.appendChild(make('span', '', label));
    i.type = 'range'; i.min = lo; i.max = hi; i.step = .01; i.setAttribute('data-r', k); l.appendChild(i);
    i.addEventListener('input', function () { var p = {}; p[k] = +i.value; change(p); fill(i); });
    i.addEventListener('change', function () { o.ubah(o.fit); });
    return l;
  }
  function fill(i) { i.style.setProperty('--v', ((i.value - i.min) / (i.max - i.min) * 100).toFixed(1) + '%'); }
  function group(list, k) {
    var g = make('div', 'atur__g'); g.setAttribute('role', 'group');
    list.forEach(function (x) { var b = make('button', '', t(x[1], x[2])); b.setAttribute('data-k', k); b.setAttribute('data-v', x[0]); b.addEventListener('click', function () { var p = {}; p[k] = x[0]; change(p, true); sync(); if (page) page.NAWALA_PAS.pilih(key, 'pelan'); }); g.appendChild(b); });
    return g;
  }
  function sync() {
    var e = now();
    Array.prototype.forEach.call(box.querySelectorAll('[data-r]'), function (i) { i.value = e[i.getAttribute('data-r')]; fill(i); });
    Array.prototype.forEach.call(box.querySelectorAll('[data-k]'), function (b) { b.setAttribute('aria-pressed', String((e[b.getAttribute('data-k')] || '') === b.getAttribute('data-v'))); });
  }
  function draw() {
    host.textContent = ''; box = make('div', 'atur'); host.appendChild(box);
    var top = make('div', 'atur__atas'), row = make('div', 'atur__baris'), ok = make('button', 'atur__b atur__b--ok', t('Selesai', 'Done')), gal = /^g/.test(key);
    keys.forEach(function (k) { var b = make('button', 'atur__b', name(k)); b.setAttribute('aria-pressed', String(k === key)); b.addEventListener('click', function () { api.pilih(k); }); row.appendChild(b); });
    ok.addEventListener('click', o.selesai); top.appendChild(row); top.appendChild(ok); box.appendChild(top);
    box.appendChild(slider(t('Perbesar foto', 'Zoom photo'), 'z', 1, 3));
    if (gal) box.appendChild(make('p', 'atur__kata', t('Geser fotonya langsung di undangan.', 'Drag the photo right in the invitation.')));
    else {
      box.appendChild(slider(t('Ukuran bingkai', 'Frame size'), 's', .6, 1.3));
      var f = make('div', 'atur__baris');
      [['', 'Bawaan', 'As designed']].concat(PAS.FRAMES.filter(function (x) { return o.klasik() || PAS.DUNIA.indexOf(x[0]) > -1; })).forEach(function (x) {
        var b = make('button', 'atur__f'); b.appendChild(make('i', 'f-' + (x[0] || 'asli'))); b.appendChild(d.createTextNode(t(x[1], x[2]))); b.setAttribute('data-k', 'f'); b.setAttribute('data-v', x[0]);
        b.addEventListener('click', function () { change({ f: x[0] }, true); sync(); }); f.appendChild(b);
      });
      box.appendChild(f);
    }
    var last = make('div', 'atur__baris');
    if (!gal) last.appendChild(group([['l', 'Kiri', 'Left'], ['c', 'Tengah', 'Centre'], ['r', 'Kanan', 'Right']], 'al'));
    if (key === 'cover' && o.klasik()) last.appendChild(group([['', 'Di bawah nama', 'Below the names'], ['atas', 'Di atas nama', 'Above the names']], 'o'));
    if (o.ganti) { var g = make('button', 'atur__b', t('Ganti foto', 'Change photo')); g.addEventListener('click', function () { o.ganti(key); }); last.appendChild(g); }
    var r = make('button', 'atur__b', t('Kembalikan', 'Reset')); r.addEventListener('click', function () { change({ x: 50, y: PAS.muka(key), z: 1, s: 1, al: 'c', o: '', f: '' }, true); sync(); }); last.appendChild(r);
    box.appendChild(last); sync();
    var on = row.querySelector('[aria-pressed="true"]'); if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - 40;
  }
  var api = {
    buka: function () { return !!key; },
    pasang: function (w) {
      page = w; if (!w || !w.NAWALA_PAS) return;
      w.NAWALA_PAS.edit({ pilih: function (k) { api.pilih(k, true); if (o.dipilih) o.dipilih(k); }, ubah: function (k, v) { if (k !== key) return; change(v); sync(); }, usai: function () { o.ubah(o.fit); } });
      keys = w.NAWALA_PAS.keys(); if (key) api.pilih(key);
    },
    pilih: function (k, seen) {   /* seen: tapped in the page, so it is already in view */
      if (page && page.NAWALA_PAS) keys = page.NAWALA_PAS.keys();
      if (keys.indexOf(k) < 0) k = keys[0] || ''; if (!k) return api.tutup();
      key = k; draw(); if (page && page.NAWALA_PAS) page.NAWALA_PAS.pilih(key, seen ? '' : 'langsung');
    },
    tutup: function () { key = ''; host.textContent = ''; if (page && page.NAWALA_PAS) try { page.NAWALA_PAS.pilih(null); } catch (e) {} }
  };
  return api;
};
