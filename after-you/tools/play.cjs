// Drives the real game headlessly. node tools/play.cjs out-dir script.js [WxH] [quality]
// The script file gets (page, snap, step): step(seconds, setup?) runs game logic without rendering; snap(name) renders and saves a frame.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..'), srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'text/html' }); r.end(d); }); }).listen(0);
  const [out, scr, size = '960x540', q = 'high'] = process.argv.slice(2), [w, h] = size.split('x').map(Number); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: w, height: h } }); let errs = 0;
  p.on('console', m => { const t = m.text(); if (/GL Driver|ERR_|Failed to load/.test(t)) return; console.log('[' + m.type() + ']', t.slice(0, 900)); }); p.on('pageerror', e => { errs++; console.log('ERR', e.stack.slice(0, 900)); });
  await p.route(/fonts\.g/, r => r.abort()); await p.goto(`http://localhost:${srv.address().port}/index.html?hold=1&q=${q}`); await p.waitForFunction('window.game&&game.ready', null, { timeout: 120000 });
  await p.evaluate(() => { game.bench = () => { }; window.step = (s, d = .033) => { for (let t = 0; t < s; t += d) game.sim(d); }; });
  const step = (s, d) => p.evaluate(([s, d]) => window.step(s, d), [s, d]), snap = async n => { const ms = await p.evaluate(() => { const t = performance.now(); game.draw(.016); const g = game.R.r.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); game.draw(.001); document.getElementById('screen'); return performance.now() - t | 0; }); await p.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 88 }); console.log('snap', n, ms + 'ms'); };
  try { await require(path.resolve(scr))(p, snap, step); } catch (e) { errs++; console.log('SCRIPT', e.message.slice(0, 900)); } console.log('page errors:', errs); await b.close(); srv.close(); process.exit(0);
})();
