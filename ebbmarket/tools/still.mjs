// The menu as it looks on a finished street: node tools/still.mjs --out=dir [--shape=phone,desk] [--pick=0] [--q=low] [--secs=1]
// --keep renders the two pictures the menu shows while loading, without passers-by; tools/still.sh turns them into src/front/art.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const arg = (n, d) => { const a = process.argv.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) || true : d; };
const out = arg('out', 'still'), keep = arg('keep', false), SHAPES = keep ? { tall: [980, 1400, 0.80], wide: [1920, 800, 0.62] } : { phone: [461, 809], tall: [400, 860], desk: [1280, 720], land: [915, 412], tablet: [768, 1024] };
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), names = arg('shape', keep ? 'tall,wide' : 'phone,desk').split(','), page = await browser.newPage({ viewport: { width: 300, height: 300 } });
page.on('pageerror', (e) => { console.log(e.stack); process.exit(1); }); page.on('console', (m) => { if (m.type() === 'error') { console.log(m.text().slice(0, 1500)); process.exitCode = 1; } });
await page.goto(`${arg('url', 'http://localhost:4173')}/?manual&q=${arg('q', keep ? 'high' : 'low')}`); await page.waitForFunction(() => window.ebb, null, { timeout: 90000 });
for (const n of names) {
  const [w, h, up] = SHAPES[n]; await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(150);
  const info = await page.evaluate(({ up, pick, secs }) => {
    const e = window.ebb; e.free(false); e.toPost(pick); e.menu(!up); if (up) { e.crowd.view = () => {}; for (const c of e.crowd.batch?.meshes ?? []) c.visible = false; e.stage.up = up; e.follow.sit(e.stage); e.follow.update(0, e.subject(), 0, 0, 9, false); }
    else for (let i = 0; i < secs * 30; i++) e.play(1 / 30); e.cut(); for (let i = 0; i < 6; i++) { if (!up) e.play(1 / 60); e.frame(1 / 60); } return { calls: e.stats.calls, tris: e.stats.triangles, post: e.sign.triangles };
  }, { up: up ?? 0, pick: +arg('pick', 0), secs: +arg('secs', 1) });
  await page.screenshot({ path: `${out}/${n}.png` }); console.log(n, JSON.stringify(info));
}
await browser.close();
