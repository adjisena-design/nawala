// Films a real page by stepping its clock: page.clock drives timers and rAF, CSS animations are set by hand, in every frame.
const { chromium } = require('playwright'); const fs = require('fs');
exports.open = async (url, o = {}) => {
  const b = await chromium.launch({ args: ['--lang=id-ID'], env: { ...process.env, LANG: 'id_ID.UTF-8', LANGUAGE: 'id' } }); const c = await b.newContext({ viewport: { width: 390, height: o.h || 844 }, deviceScaleFactor: o.dsf || 2, isMobile: true, hasTouch: true, locale: 'id-ID', timezoneId: 'Asia/Jakarta' });
  if (o.init) await c.addInitScript(o.init);
  await c.route('**/coba.js*', async r => { const s = await r.fetch(); r.fulfill({ response: s, body: (await s.text()).split("k[0] + ', ' + (en ? k[2] : k[1])").join('k[0]') }); });   // prices may change: the films do not carry them
  const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.clock.install({ time: new Date('2026-12-28T09:00:00+07:00') });
  await p.goto(url); 
  await p.clock.pauseAt(new Date('2026-12-28T09:00:30+07:00')).catch(e=>console.log(e.message));
  if (o.css) await p.addStyleTag({ content: o.css });
  const S = { p, b, n: 0, dir: o.dir, log: [], fps: 25 };
  S.tick = async (ms) => {
    await p.clock.runFor(ms);
    await Promise.all(p.frames().map(f => f.evaluate(ms => {
      for (const a of document.getAnimations()) {
        try {
          if (!a.__w) { a.__w = 1; a.pause(); a.__t = a.currentTime || 0; }
          a.__t += ms; const e = a.effect.getComputedTiming().endTime;
          if (a.__t >= e) a.finish(); else a.currentTime = a.__t;
        } catch (x) {}
      }
    }, ms).catch(() => {})));
  };
  // let things load for real without filming
  S.wait = async (ms) => { const n = Math.ceil(ms / 33); for (let i = 0; i < n; i++) { await S.tick(40); if (i % 3 == 0) await new Promise(r => setTimeout(r, 25)); } };
  S.film = async (sec) => { const n = Math.round(sec * 25); for (let i = 0; i < n; i++) { await S.tick(40); await S.shot(); } };
  S.shot = async () => { await p.screenshot({ path: `${o.dir}/${String(S.n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
  S.mark = (k, x, y) => { S.log.push({ k, f: S.n, x, y }); };
  S.save = () => fs.writeFileSync(`${o.dir}/log.json`, JSON.stringify({ n: S.n, log: S.log }));
  if (o.dir) { fs.rmSync(o.dir, { recursive: true, force: true }); fs.mkdirSync(o.dir, { recursive: true }); }
  return S;
};
