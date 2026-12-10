/* The order bar (reset of 10 Dec 2026). Shown on a sample invitation only when the visitor came from the home page's
   names box or one of its design cards (this tab's sessionStorage "nawala-coba"). Two actions: order this design on
   WhatsApp, with the design and the names already written, or go back and try another design. */
(function () {
  'use strict';
  var D = window.NAWALA_INVITE;
  if (!D || !D.sample || window.NAWALA_LIVE || window.top !== window.self) return;
  if (/[?&](u|preview|edit|still|jelajah)=/.test(location.search)) return;
  var n = null;
  try { n = JSON.parse(sessionStorage.getItem('nawala-coba') || 'null'); } catch (e) {}
  if (!n) return;
  var d = document, en = d.documentElement.lang === 'en' || /[?&]lang=en/.test(location.search);
  var q = new URLSearchParams(location.search), klasik = /dasar\.html$/.test(location.pathname);
  var slug = (q.get('tema') || (klasik ? 'putih-klasik' : 'umum')).toLowerCase().replace(/[^a-z0-9-]/g, '');
  var name = slug === 'umum' ? 'Nawala' : slug.split('-').map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(' ');
  var jenis = klasik ? 'Klasik' : 'Dunia';
  var who = n.b && n.g ? n.b + ' & ' + n.g : (n.b || n.g || '');
  var msg = 'Halo Nawala, ' + (who ? 'kami ' + who + ', ' : 'kami ') + 'ingin memesan undangan desain ' + name + ' (' + jenis + ').\nRencana menikah bulan: ';

  var css = '.psn{position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;gap:6px;padding:6px;border-radius:999px;' +
    'background:rgba(255,255,255,.94);border:1px solid rgba(58,48,53,.1);box-shadow:0 18px 44px -18px rgba(58,48,53,.5);' +
    'font:600 15px/1 "Jakarta",ui-sans-serif,system-ui,sans-serif;transform:translate(-50%,140%);opacity:0;transition:transform .7s cubic-bezier(.16,1,.3,1),opacity .5s;max-width:calc(100vw - 20px)}' +
    '.psn.is-in{transform:translate(-50%,0);opacity:1}' +
    /* never over the opening: the bar waits until the guest is inside the invitation */
    'html:not(.is-inside) .psn{transform:translate(-50%,140%);opacity:0;pointer-events:none}' +
    '.psn a{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border-radius:999px;color:#3A3035;text-decoration:none;white-space:nowrap}' +
    '.psn a.psn__main{border:2px solid transparent;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(120deg,#F4A6C0,#F6C445,#9FE0C2,#9CC8F5,#C8A8F0,#F27BA6) border-box;box-shadow:0 0 14px rgba(244,166,192,.55)}' +
    '.psn a:active{transform:scale(.97)}' +
    '@media (max-width:380px){.psn a{padding:0 13px;font-size:14px}}' +
    '@media (prefers-reduced-motion:reduce){.psn{transition:none}}';
  var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);
  var bar = d.createElement('div'); bar.className = 'psn'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', en ? 'Order' : 'Pesan');
  var back = d.createElement('a'); back.href = '../' + (en ? '?lang=en' : '') + '#desain'; back.textContent = en ? 'Other designs' : 'Desain lain';
  var go = d.createElement('a'); go.className = 'psn__main'; go.target = '_blank'; go.rel = 'noopener';
  go.href = 'https://wa.me/' + ((D.whatsapp && String(D.whatsapp).replace(/\D/g, '')) || '6281379211628') + '?text=' + encodeURIComponent(msg);
  go.textContent = en ? 'Order this design' : 'Pesan desain ini';
  bar.appendChild(back); bar.appendChild(go);
  function show() { d.body.appendChild(bar); requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add('is-in'); }); }); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { setTimeout(show, 1400); }); else setTimeout(show, 1400);
})();
