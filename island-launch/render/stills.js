// node render/stills.js out/dir 1.2 3.4 ...  -> one PNG per film time (half size), for checking
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [dir, ...ts] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: .5 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + path.resolve(__dirname, '../film.html') + '?capture&t=0');
  await p.waitForFunction(() => window.__ready, null, { timeout: 15000 }).catch(() => {});
  for (const t of ts) { await p.evaluate(x => window.__seek(x), +t); await p.screenshot({ path: `${dir}/t${(+t).toFixed(2)}.png` }); }
  if (errs.length) console.log('ERRORS:\n' + errs.join('\n'));
  await b.close();
})();
