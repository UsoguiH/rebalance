// The whole duel, played by a bot through the real controls. node tools/check-boss.cjs [stage 1|2|3] [seed] [skill 0..1]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { boxer } = require('./bot.cjs');
(async () => {
  const [stage = '1', seed = '1', skill = '.85'] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 160, height: 90 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ body: fs.readFileSync(path.join(process.env.NM, r.request().url().replace(/^.*\/npm\//, '').replace(/@[\d.]+/, ''))), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } })); await p.route('http://game.local/**', r => r.fulfill({ body: fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), contentType: 'text/html' }));
  await p.goto('http://game.local/?still&rays=1&zones=E&q=low'); await p.waitForFunction('window.__ready', null, { timeout: 90000 }); await p.evaluate(() => window.__zones());
  const out = await p.evaluate(boxer, [+stage, +seed, +skill]);
  console.log(`from stage ${stage}, seed ${seed}, skill ${skill}:`, JSON.stringify(out), errs.slice(0, 3)); await b.close(); process.exit(out.won && out.through && !out.pit && out.stuck < 90 && !errs.length ? 0 : 1);
})();
