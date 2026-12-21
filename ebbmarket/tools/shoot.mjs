// Renders the bookmarked views and measures them against the brightness targets.
// Usage: node tools/shoot.mjs [--url=http://localhost:4173] [--out=shots] [--views=1,2,3] [--size=1600x900] [--q=high]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const out = arg.out ?? 'shots', [W, H] = (arg.size ?? '1600x900').split('x').map(Number);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errors = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text())) errors.push(m.text().slice(0, 1500)); });
page.on('pageerror', (e) => errors.push(String(e.stack)));
const t0 = Date.now();
await page.goto(`${arg.url ?? 'http://localhost:4173'}/?manual&q=${arg.q ?? 'high'}`);
await page.waitForFunction(() => window.ebb || document.querySelector('#load.failed'), null, { timeout: 90000 }).catch(() => {});
if (!(await page.evaluate(() => !!window.ebb))) { console.log('did not start:', await page.textContent('#label'), '\n' + errors.join('\n')); await browser.close(); process.exit(1); }
console.log('loaded in', ((Date.now() - t0) / 1000).toFixed(1), 's');
if (errors.length) console.log(errors.join('\n'));
const views = arg.views ? arg.views.split(',').map((v) => +v - 1) : [...Array(8).keys()];
for (const i of views) {
  const r = await page.evaluate(async (i) => {
    const e = window.ebb; e.go(i); e.frame(1 / 60); e.frame(1 / 60);
    const cv = document.getElementById('view'), blob = await new Promise((r) => { e.frame(1 / 60); cv.toBlob(r, 'image/png'); });
    const bmp = await createImageBitmap(blob), c = new OffscreenCanvas(480, 270), g = c.getContext('2d'); g.drawImage(bmp, 0, 0, 480, 270);
    const d = g.getImageData(0, 0, 480, 270).data, l = []; for (let k = 0; k < d.length; k += 4) l.push(0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]); l.sort((a, b) => a - b);
    const q = (p) => Math.round(l[Math.floor(p * (l.length - 1))]);
    const buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let k = 0; k < buf.length; k += 32768) s += String.fromCharCode(...buf.subarray(k, k + 32768));
    return { name: e.SHOTS[i].name, png: btoa(s), p5: q(0.05), p50: q(0.5), p95: q(0.95), ...e.stats, world: e.world };
  }, i);
  writeFileSync(`${out}/${i + 1}.png`, Buffer.from(r.png, 'base64'));
  console.log(`${i + 1} ${r.name.padEnd(24)} p5 ${r.p5}  median ${r.p50}  p95 ${r.p95}   draws ${r.calls} (shadow ${r.shadowCalls})  view ${(r.view / 1e6).toFixed(2)} M tris, all passes ${(r.triangles / 1e6).toFixed(2)} M`);
  if (i === views.at(-1)) console.log(JSON.stringify(r.world));
}
if (errors.length) console.log('ERRORS\n' + [...new Set(errors)].join('\n'));
await browser.close();
