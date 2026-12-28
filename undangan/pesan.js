/* The order bar: on every sample invitation opened full screen (26 Dec 2026; before, only for visitors from the home page).
   Two actions: "Ubah" back to the Ruang Imajinasi (coba.html) with this design, and the order on WhatsApp, already
   written with the design, its price, the couple's names and date. Never on a live invitation, a preview or in a frame.
   It waits until the guest is inside, so the opening plays undisturbed. */
(function () {
  'use strict';
  var D = window.NAWALA_INVITE;
  if (!D || !D.sample || window.NAWALA_LIVE || window.top !== window.self) return;
  if (/[?&](u|preview|edit|still|coba)=/.test(location.search)) return;
  var d = document, en = d.documentElement.lang === 'en', q = new URLSearchParams(location.search);
  var klasik = /dasar\.html$/.test(location.pathname), set = {};
  try { set = JSON.parse(sessionStorage.getItem('nawala-imajinasi') || '{}') || {}; } catch (e) {}
  var slug = (q.get('tema') || (klasik ? 'putih-klasik' : 'umum')).toLowerCase().replace(/[^a-z0-9-]/g, '');
  var name = slug === 'umum' ? 'Nawala' : slug.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  var who = set.bride && set.groom ? set.bride + ' & ' + set.groom : (set.bride || set.groom || '');
  var when = /^\d{4}-\d{2}-\d{2}$/.test(set.date || '') ? new Date(set.date + 'T00:00:00Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
  var msg = 'Halo Nawala, kami ' + (who ? who + ', ' : '') + 'ingin memesan undangan desain ' + name + ' (' + (klasik ? 'Klasik, Rp449rb' : 'Kustom dari desain Dunia, Rp799rb') + ').\nTanggal pernikahan: ' + when;
  if (D.amplop && window.NAWALA_AMPLOP) msg += '\nAmplop: ' + window.NAWALA_AMPLOP.kata(D.amplop);

  if (window.NAWALA_PAS && NAWALA_PAS.kata(D.fit)) msg += '\nFoto: ' + NAWALA_PAS.kata(D.fit);

  var css = 'html{--psn:62px}' +
    '.psn{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));z-index:59;display:flex;gap:4px;padding:5px;border-radius:999px;' +
    'background:#fff;box-shadow:0 0 0 1px rgba(58,48,53,.1),0 14px 34px -16px rgba(58,48,53,.6);' +
    'font:600 16px/1 "Plus Jakarta Sans","Jakarta",ui-sans-serif,system-ui,sans-serif;transform:translate(-50%,40px);opacity:0;pointer-events:none;transition:transform .7s cubic-bezier(.16,1,.3,1),opacity .5s;max-width:calc(100vw - 20px)}' +
    'html.is-inside .psn.is-in{transform:translate(-50%,0);opacity:1;pointer-events:auto}' +
    '.psn a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border-radius:999px;color:#3A3035;text-decoration:none;white-space:nowrap}' +
    '.psn a.psn__main{border:2px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(120deg,#F4A6C0,#F6C445,#9FE0C2,#9CC8F5,#C8A8F0,#F27BA6) border-box;box-shadow:0 0 14px rgba(244,166,192,.55)}' +
    '.psn a:active{scale:.97}' +
    /* beside the invitation there is room: the bar leaves the picture alone */
    '@media (min-width:1100px){html{--psn:0px}.psn{left:auto;right:28px;bottom:28px;transform:translateY(40px)}html.is-inside .psn.is-in{transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.psn{transition:none}}';
  var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);
  d.documentElement.classList.add('has-psn');
  var bar = d.createElement('div'); bar.className = 'psn'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', en ? 'Order' : 'Pesan');
  var back = d.createElement('a'); back.href = 'coba.html?tema=' + slug + (en ? '&lang=en' : ''); back.textContent = en ? 'Edit' : 'Ubah';
  var go = d.createElement('a'); go.className = 'psn__main'; go.target = '_blank'; go.rel = 'noopener';
  go.href = 'https://wa.me/' + ((D.whatsapp && String(D.whatsapp).replace(/\D/g, '')) || '6281379211628') + '?text=' + encodeURIComponent(msg);
  go.textContent = en ? 'Order this design' : 'Pesan desain ini';
  bar.appendChild(back); bar.appendChild(go); d.body.appendChild(bar);
  setTimeout(function () { bar.classList.add('is-in'); }, 1200);
})();
