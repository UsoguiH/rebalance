// Films Oda with a fixed clock: simulates every step, draws only the frames asked for.
// Usage: node tools/hero.mjs --out=dir --do=turnaround,gaits,play [--size=960x540] [--q=high] [--url=...]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const out = arg.out ?? 'shots', [W, H] = (arg.size ?? '960x540').split('x').map(Number);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: W, height: H } }), errors = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|ReadPixels/.test(m.text())) errors.push(m.text().slice(0, 1500)); });
page.on('pageerror', (e) => errors.push(String(e.stack)));
await page.goto(`${arg.url ?? 'http://localhost:4173'}/?manual&q=${arg.q ?? 'high'}`);
await page.waitForFunction(() => window.ebb || document.querySelector('#load.failed'), null, { timeout: 90000 }).catch(() => {});
if (errors.some((e) => e.includes('Shader Error'))) { console.log(errors[0].slice(0, 700)); await browser.close(); process.exit(1); }
if (!(await page.evaluate(() => !!window.ebb))) { console.log('did not start:', await page.textContent('#label'), '\n' + errors.join('\n')); await browser.close(); process.exit(1); }

await page.evaluate(() => {
  const e = window.ebb, DT = 1 / 60;
  window.k = {
    // Advance n steps of play with a held order; the picture is not drawn.
    sim(n, o = {}) { for (let i = 0; i < n; i++) { e.U.uTime.value += DT; e.hero.update(DT, { x: 0, z: 0, pace: 0, ...o, dodge: !!o.dodge && i === 0 }); e.follow.update(DT, e.subject(), o.lookX ?? 0, o.lookY ?? 0, o.lookX ? 0 : 9, (o.pace ?? 0) > 5); e.settle(DT); } },
    // Camera on a circle round her: angle 0 is in front.
    orbit(deg, dist, y, aim, fov) { const p = e.hero.pos, a = e.hero.motion.facing + (deg * Math.PI) / 180, c = e.cam.camera; c.position.set(p.x + Math.sin(a) * dist, p.y + y, p.z + Math.cos(a) * dist); c.lookAt(p.x, p.y + aim, p.z); c.fov = fov; c.updateProjectionMatrix(); e.U.uFade.value = 1; },
    put(s, t, yaw, cargo) { const p = e.at(s, t, 0); e.hero.cargo = e.hero.load = cargo; e.hero.place(p.x, p.z, (yaw * Math.PI) / 180); e.follow.snap(e.subject()); e.cut(); },
    async shot(settle = 2) { for (let i = 0; i < settle; i++) e.frame(0.0001); const cv = document.getElementById('view'), blob = await new Promise((r) => { e.frame(1 / 60); cv.toBlob(r, 'image/png'); }); const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); },
  };
});
const save = async (name, settle) => { if (errors.some((e) => e.includes('Shader Error'))) { console.log(errors[0].slice(0, 700)); await browser.close(); process.exit(1); } writeFileSync(`${out}/${name}.png`, Buffer.from(await page.evaluate((s) => window.k.shot(s), settle), 'base64')); };
const go = (fn, a) => page.evaluate(fn, a);
const scenes = {
  // Standing still, from all round, empty and full.
  async turnaround() {
    for (const [n, cargo, a] of [['front', 0.3, 20], ['side', 0.3, 100], ['back', 0.3, 200], ['backfull', 1, 215]]) { await go(([c, a]) => { k.put(1.2, 0.2, 180, c); k.sim(60); k.orbit(a, 2.6, 1.25, 0.88, 42); ebb.cut(); }, [cargo, a]); await save(`turn-${n}`); }
  },
  async close() {
    for (const [n, a, d, y, aim] of [['head', 40, 1.0, 1.6, 1.5], ['headback', 205, 1.3, 1.65, 1.38], ['boots', 60, 1.3, 0.55, 0.3], ['hands', 75, 1.1, 1.0, 0.95]]) { await go(([a, d, y, m]) => { k.put(1.2, 0.2, 180, 0.4); k.sim(60); k.orbit(a, d, y, m, 42); ebb.cut(); }, [a, d, y, aim]); await save(`close-${n}`); }
  },
  // Eight moments of one stride, side on.
  async gaits() {
    for (const [n, v, f, c] of (arg.pick ? [arg.pick.split(':').map((x, i) => (i ? +x : x))] : [['walk', 1.6, 1.08, 0.3], ['jog', 3.8, 1.46, 0.3], ['sprint', 6.2, 1.78, 0.3]])) {
      await go(([v, c]) => { k.put(1, 0.2, 180, c); k.sim(110, { z: -1, pace: v }); }, [v, c]);
      for (let i = 0; i < 6; i++) { await go(([v, s, i]) => { k.sim(s, { z: -1, pace: v }); k.orbit(-82, 3.6, 1.1, 0.85, 36); if (!i) ebb.cut(); }, [v, Math.round(60 / f / 6), i]); await save(`gait-${n}-${i}`, 1); }
    }
  },
  // Through the real camera.
  async play() {
    const seq = [['idle', 90, {}], ['start', 9, { z: -1, pace: 3.8 }], ['jog', 60, { z: -1, pace: 3.8 }], ['sprint', 75, { z: -1, pace: 6.2 }], ['turn', 14, { x: -1, z: -0.2, pace: 3.8 }], ['stop', 22, {}]];
    await go(() => k.put(0.9, 0.35, 180, 0.35));
    for (const [n, s, o] of seq) { await go(([s, o]) => k.sim(s, o), [s, o]); await save(`play-${n}`); }
  },
  async dodge() {
    await go(() => { k.put(2, 0.2, 180, 0.4); k.sim(60, { z: -1, pace: 3.8 }); });
    for (let i = 0; i < 6; i++) { await go((i) => { k.sim(i ? 5 : 3, { x: -1, pace: 3.8, dodge: i === 0 }); k.orbit(170, 4.2, 1.5, 0.8, 42); if (!i) ebb.cut(); }, i); await save(`dodge-${i}`, 1); }
  },
  // Heavy pack: stoop, short steps, thumbs in the straps.
  async laden() {
    await go(() => { k.put(-4, 0.2, 180, 1); k.sim(150, { z: -1, pace: 1.6 }); });
    for (const [i, a] of [150, 205, 40].entries()) { await go(([a, i]) => { k.sim(9, { z: -1, pace: 1.6 }); k.orbit(a, 2.9, 1.35, 0.9, 42); ebb.cut(); }, [a, i]); await save(`laden-${i}`, 1); }
  },
  // Dust on dry stone, water in a pool, seen low and close.
  async effects() {
    for (const [n, s, t, f, o] of [['dust', -6, 0.2, 80, { z: -1, pace: 6.2 }], ['splash', -0.2, -1.25, 62, { z: -1, pace: 3.8 }]]) {
      await go(([s, t, f, o]) => { k.put(s, t, 180, 0.3); k.sim(f, o); }, [s, t, f, o]);
      for (let i = 0; i < 3; i++) { await go(([o, i]) => { k.sim(4, o); k.orbit(200, 2.9, 0.75, 0.3, 48); if (!i) ebb.cut(); }, [o, i]); await save(`fx-${n}-${i}`, 1); }
    }
  },
  async reveal() {
    await go(() => { ebb.begin(true); ebb.cut(); });
    for (const [i, n] of [1, 100, 90, 58, 14, 14, 14, 40].entries()) { await go((n) => k.sim(n), n); await save(`reveal-${i}`, 1); }
  },
};
for (const s of (arg.do ?? 'turnaround').split(',')) { const t = Date.now(); await scenes[s](); console.log(s, ((Date.now() - t) / 1000).toFixed(1), 's', JSON.stringify(await go(() => ({ draws: ebb.stats.calls, view: ebb.stats.view })))); }
if (errors.length) console.log('ERRORS\n' + [...new Set(errors)].slice(0, 6).join('\n'));
await browser.close();
