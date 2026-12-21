// node tools/shot.cjs out-dir '[{"n":"name","a":0,"p":[x,y,z],"l":[x,y,z]}]' [WxH] [quality]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.resolve(__dirname, '..'), srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(0);
  const [out, js, size = '1120x630', q = 'high'] = process.argv.slice(2), [w, h] = size.split('x').map(Number); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('console', m => console.log(m.text().slice(0, 1500))); p.on('pageerror', e => console.log('ERR', e.stack)); await p.goto(`http://localhost:${srv.address().port}/tools/view.html?q=${q}`); await p.waitForFunction('window.ready', null, { timeout: 240000 });
  for (const o of JSON.parse(js)) { console.log(o.n, JSON.stringify(await p.evaluate(o => { const H = V.height, X = V.pathX, f = a => a.map((v, i) => typeof v === 'string' ? Function('H', 'X', 'return ' + v)(H, X) : v); o.p = f(o.p); o.l = f(o.l); if (o.f) o.f = f(o.f); if (o.wc) o.wc = f(o.wc); return V.shot(o); }, o))); const d = await p.evaluate(() => { V.R.pass(V.R.mFin, null); return document.getElementById('c').toDataURL('image/jpeg', .9); }); fs.writeFileSync(path.join(out, o.n + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); srv.close();
})();
