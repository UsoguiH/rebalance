// Lets Oda wander the real street for minutes of game time without drawing, and checks body, camera and cloth on every step.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const url = process.argv[2] ?? 'http://localhost:4173', browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 320, height: 180 } });
page.on('pageerror', (e) => console.log('ERROR', e.stack));
await page.goto(`${url}/?manual&q=low`);
await page.waitForFunction(() => window.ebb, null, { timeout: 60000 });
const r = await page.evaluate(() => {
  const e = window.ebb, DT = 1 / 60, c = e.collider, cam = e.cam.camera, V = cam.position.constructor;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out = { minClear: 9, camSolid: 0, camJump: 0, camTurn: 0, near: 9, close: 0, blocked: 0, slide: 0, nan: 0, stretch: 0, frames: 0, stuck: 0, far: [0, 0], ms: 0, hidden: 0, notes: [] };
  const was = new V(), q0 = cam.quaternion.clone(), feet = [new V(), new V()], held = [false, false], lastPos = new V();
  for (const [s, t] of [[0.9, 0.35], [8, -2], [18, 0], [30, 1], [44, -1], [60, 0.5], [-7, 0]]) {
    const p = e.at(s, t, 0); e.hero.place(p.x, p.z, rnd() * 6.28); e.follow.snap(e.subject()); was.copy(cam.position); q0.copy(cam.quaternion); held[0] = held[1] = false; lastPos.copy(e.hero.pos);
    let o = {}, until = 0, want = 0;
    const t0 = performance.now();
    for (let i = 0; i < 60 * 40; i++) {
      if (i >= until) { until = i + 20 + rnd() * 110; const a = rnd() * 6.283, k = rnd(); o = k < 0.12 ? { x: 0, z: 0, pace: 0 } : { x: Math.sin(a), z: Math.cos(a), pace: [1.6, 3.8, 6.2][Math.floor(rnd() * 3)] }; e.hero.cargo = rnd(); want = rnd() < 0.3 ? (rnd() - 0.5) * 0.05 : 0; }
      e.U.uTime.value += DT; e.hero.update(DT, { ...o, dodge: rnd() < 0.006 }); e.follow.update(DT, e.subject(), want, 0, want ? 0 : 9, o.pace > 5); e.puffs.update(DT, e.U.uTime.value); out.frames++;
      const h = e.hero.pos, cl = c.clearance(h.x, h.z); out.minClear = Math.min(out.minClear, cl);
      const j = cam.position.distanceTo(was); if (j > out.camJump) { out.camJump = j; out.notes[0] = `jump at frame ${i} s${s} reach ${e.follow.reach.toFixed(2)} side ${e.follow.side.toFixed(2)} dodge ${!!e.hero.dodging} hero moved ${e.hero.pos.distanceTo(lastPos).toFixed(2)} y ${was.y.toFixed(2)} to ${cam.position.y.toFixed(2)}`; } lastPos.copy(e.hero.pos); was.copy(cam.position);
      out.camTurn = Math.max(out.camTurn, cam.quaternion.angleTo(q0)); q0.copy(cam.quaternion);
      if (c.solid(cam.position.x, cam.position.y, cam.position.z)) out.camSolid++;
      const d = Math.hypot(cam.position.x - h.x, cam.position.z - h.z); out.near = Math.min(out.near, d); if (d < 1.2) out.close++;
      e.hero.motion.feet.forEach((f, k) => { if (f.down && held[k]) out.slide = Math.max(out.slide, f.pos.distanceTo(feet[k]) * 1000); held[k] = f.down; feet[k].copy(f.pos); const a = e.hero.motion.joint((k ? 'Right' : 'Left') + 'Foot'); if (a.y < c.height(a.x, a.z) + 0.03) out.sunk = (out.sunk ?? 0) + 1; });
      for (const sh of e.hero.hangings.sheets) for (let k = 0; k < sh.p.length; k += 3) { if (!Number.isFinite(sh.p[k])) out.nan++; else if (Math.hypot(sh.p[k] - h.x, sh.p[k + 2] - h.z) > 1.6) out.stretch++; }
    }
    out.ms += performance.now() - t0;
  }
  out.ms /= out.frames; return out;
});
console.log(JSON.stringify(r, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v), 1));
await browser.close();
const bad = r.minClear < 0.2 || r.nan || r.stretch || r.camJump > 0.6; if (bad) { console.log('BAD'); process.exit(1); }
