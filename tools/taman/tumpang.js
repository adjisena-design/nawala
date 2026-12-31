// Does any decoration touch writing? node tools/taman/tumpang.js [page] [width ...]   (static server on :8765, Playwright)
// Every line of text is compared with the real pixels of every plant (.tmn) and set piece (.hias) over it, at each width.
const { chromium } = require('playwright');
const page0 = process.argv[2] || '/', W = process.argv.length > 3 ? process.argv.slice(3).map(Number) : [360, 390, 600, 768, 820, 899, 1024, 1180, 1280, 1366, 1440, 1920];
(async () => {
  const b = await chromium.launch(); let bad = 0;
  const one = async w => {
    const p = await b.newPage({ viewport: { width: w, height: w < 700 ? 844 : w < 900 ? 1100 : 760 }, reducedMotion: 'reduce' });
    p.on('pageerror', e => { bad++; console.log(w, 'ERR', e.message); });
    await p.goto('http://localhost:8765' + page0, { waitUntil: 'load' });
    const H = await p.evaluate(() => document.body.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(90); }
    await p.waitForTimeout(500);
    const out = await p.evaluate(() => {
      const lines = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) { if (!n.data.trim() || /SCRIPT|STYLE|NOSCRIPT/.test(n.parentElement.tagName) || getComputedStyle(n.parentElement).visibility === 'hidden' || n.parentElement.closest('.hias,.kd,.phone,.sr,header,video')) continue; const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 4) lines.push([n.data.trim().slice(0, 40), q.left, q.top, q.right, q.bottom]); }
      const res = [];
      document.querySelectorAll('.tmn,.hias').forEach(e => {
        const src = e.querySelector('img') || e.querySelector('canvas'), r = (e.querySelector('img') || e).getBoundingClientRect(); if (!src || !r.width) return;
        const c = document.createElement('canvas'); c.width = Math.round(r.width); c.height = Math.round(r.height); const x = c.getContext('2d'); if (!c.width || !c.height) return;
        if (e.dataset.balik != null) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(src, 0, 0, c.width, c.height);
        for (const [t, l, tp, rr, bt] of lines) {
          const a = Math.max(l, r.left), d = Math.min(rr, r.right), u = Math.max(tp + 3, r.top), v = Math.min(bt - 3, r.bottom); if (d - a < 2 || v - u < 2) continue;
          const px = x.getImageData(Math.round(a - r.left), Math.round(u - r.top), Math.max(1, Math.round(d - a)), Math.max(1, Math.round(v - u))).data; let k = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 50) k++;
          if (k > 12) res.push(`${e.dataset.hias || e.dataset.taman} on "${t}" (${k} px)`);
        }
      });
      if (document.documentElement.scrollWidth > innerWidth) res.push('sideways overflow'); return res;
    });
    bad += out.length; console.log(w, out.length ? out.join('\n     ') : 'clear'); await p.close();
  };
  for (let i = 0; i < W.length; i += 4) await Promise.all(W.slice(i, i + 4).map(one));
  await b.close(); process.exit(bad ? 1 : 0);
})();
