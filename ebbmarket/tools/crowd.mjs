// Runs the street for minutes of game time without drawing and measures the townspeople: feet, walls, each other, manners, timing.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), page = await browser.newPage({ viewport: { width: 320, height: 180 } });
let bad = 0; page.on('pageerror', (e) => { bad++; console.log('ERROR', e.stack); });
await page.goto(`${arg.url ?? 'http://localhost:4173'}/?manual&q=${arg.q ?? 'low'}`);
await page.waitForFunction(() => window.ebb, null, { timeout: 60000 });
const r = await page.evaluate((secs) => {
  const e = window.ebb, c = e.crowd, W = e.collider, P = c.people, DT = 1 / 30, still = { x: 0, z: 0, pace: 0, dodge: false };
  const out = { people: P.length, outfits: new Set(P.map((p) => p.outfit.name)).size, jobs: [...new Set(P.map((p) => p.job.replace(/[\d.-]+$/, '')))], slip: 0, slipWho: '', reach: 0, reachWho: '', wall: 9, wallWho: '', overlap: 9, overlapWho: '', nan: 0, walkers: [], ms: 0, jump: 0, spin: 0, sync: 0, syncWho: '' };
  // Everyone is posed on every frame here, as if Oda stood beside them.
  c.steady = true; const tick = (dt) => { e.U.uTime.value += dt; c.update(dt); }, q = e.at(60, 0, 0); e.hero.place(q.x, q.z, 0);
  const was = P.map((p) => ({ feet: [null, null], x: p.fig.x, z: p.fig.z, yaw: p.fig.yaw, far: 0, x0: p.fig.x, z0: p.fig.z, sig: [] })), t0 = performance.now(); let n = 0;
  for (let i = 0; i < secs / DT; i++) {
    tick(DT); n++;
    P.forEach((p, k) => {
      const f = p.fig, w = was[k]; if (!Number.isFinite(f.x + f.z + f.yaw)) { out.nan++; return; }
      f.feet.forEach((s, j) => { const h = w.feet[j]; if (s.down && h && h.down) { const d = Math.hypot(s.x - h.x, s.z - h.z) * 1000; if (d > out.slip) { out.slip = d; out.slipWho = p.name; } } w.feet[j] = { x: s.x, z: s.z, down: s.down }; });
      const st = Math.hypot(f.x - w.x, f.z - w.z); w.far += st; if (st > out.jump) out.jump = st; w.x = f.x; w.z = f.z; out.spin = Math.max(out.spin, Math.abs(Math.atan2(Math.sin(f.yaw - w.yaw), Math.cos(f.yaw - w.yaw))) / DT); w.yaw = f.yaw;
      if (i % 5 === 0) { const cl = W.clearance(f.x, f.z); if (!p.fixed && !p.seated && cl < out.wall) { out.wall = cl; out.wallWho = p.name; } if (i > 120) w.sig.push(f.now[0] * 4 + f.now[6] + f.now[9] + f.now[19] + f.now[20] + f.now[21]); }
      if (i % 5 === 0) for (let m = k + 1; m < P.length; m++) { const o = P[m]; if ((p.seated || p.fixed) && (o.seated || o.fixed)) continue; const d = Math.hypot(o.fig.x - f.x, o.fig.z - f.z); if (d < out.overlap) { out.overlap = d; out.overlapWho = p.name + ' ' + o.name; } }
      // The solved ankle against the foot it was asked to reach.
      if (i % 15 === 0) f.write(new Float32Array(400), 0, e.U.uTime.value), f.feet.forEach((s, j) => { if (!s.down) return; const a = f.joint((j ? 'Right' : 'Left') + 'Foot'), d = Math.hypot(a[0] - s.x, a[2] - s.z); if (d - 0.05 > out.reach && Math.abs(s.pitch) < 0.05) { out.reach = d - 0.05; out.reachWho = p.name; } });
    });
  }
  out.ms = (performance.now() - t0) / n;
  P.forEach((p, k) => { if (p.job.startsWith('carry') || p.job === 'stroll') out.walkers.push(`${p.name}:${Math.round(was[k].far)}m`); });
  // Two people with the same trade must not move alike: compares how hips, chest, head and hand are moving, not where they rest.
  for (const w of was) w.sig = w.sig.slice(1).map((x, i) => x - w.sig[i]);
  const corr = (a, b) => { const ma = a.reduce((x, y) => x + y) / a.length, mb = b.reduce((x, y) => x + y) / b.length; let s = 0, u = 0, v = 0; a.forEach((x, i) => { s += (x - ma) * (b[i] - mb); u += (x - ma) ** 2; v += (b[i] - mb) ** 2; }); return s / Math.sqrt(u * v + 1e-9); };
  P.forEach((p, k) => P.forEach((o, m) => { if (m <= k || o.job.replace(/[\d.-]+$/, '') !== p.job.replace(/[\d.-]+$/, '')) return; const v = corr(was[k].sig, was[m].sig); if (v > out.sync) { out.sync = v; out.syncWho = p.name + ' ' + o.name; } }));
  // Oda walks straight at people who are standing or walking about. They should let her through.
  const pass = [];
  for (const p of P.filter((p) => !p.fixed && !p.seated)) for (const [turn, pace] of [[0, 3.8], [1.6, 1.6]]) {
    const f = p.fig, a = f.yaw + turn; let sx = f.x + Math.sin(a) * 4, sz = f.z + Math.cos(a) * 4; if (W.clearance(sx, sz) < 0.35) { sx = f.x - Math.sin(a) * 4; sz = f.z - Math.cos(a) * 4; if (W.clearance(sx, sz) < 0.35) continue; }
    let open = true; for (let k = 0; k < 20; k++) if (W.clearance(sx + (f.x - sx) * k / 20, sz + (f.z - sz) * k / 20) < 0.32) open = false; if (!open) continue;
    const dx = f.x - sx, dz = f.z - sz, l = Math.hypot(dx, dz), before = p.aside.count; e.hero.place(sx, sz, Math.atan2(dx, dz)); let near = 9, slow = 0; const by = {};
    for (let i = 0; i < Math.round(((l + 1.5) / pace) * 60); i++) { e.hero.update(1 / 60, { x: dx / l, z: dz / l, pace, dodge: false }); tick(1 / 60); near = Math.min(near, Math.hypot(e.hero.pos.x - f.x, e.hero.pos.z - f.z)); if (i > 40 && (f.x - e.hero.pos.x) * dx + (f.z - e.hero.pos.z) * dz > 0 && Math.hypot(e.hero.vel.x, e.hero.vel.z) < pace * 0.5) { const o = P.reduce((a, b) => (Math.hypot(b.fig.x - e.hero.pos.x, b.fig.z - e.hero.pos.z) < Math.hypot(a.fig.x - e.hero.pos.x, a.fig.z - e.hero.pos.z) ? b : a)), near2 = Math.hypot(o.fig.x - e.hero.pos.x, o.fig.z - e.hero.pos.z); if (near2 > 0.8) continue; /* a wall stopped her, not a person */ slow++; const k = `${o.name} ${Math.hypot(o.fig.x - e.hero.pos.x, o.fig.z - e.hero.pos.z).toFixed(1)} m${o.seated || o.fixed ? ' fixed' : ''}, wall ${W.clearance(e.hero.pos.x, e.hero.pos.z).toFixed(1)}`; by[k] = (by[k] || 0) + 1; } }
    pass.push({ who: p.name, pace, near, slow, by: Object.keys(by).slice(0, 4).join('; '), moved: p.aside.count > before });
  }
  out.pass = pass; e.hero.place(q.x, q.z, 0); void still; return out;
}, +(arg.secs ?? 120));
const say = (n, v, ok) => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${n.padEnd(40)} ${v}`); }, f = (x, d = 2) => x.toFixed(d);
say('people in the street', r.people, r.people >= 30 && r.people <= 50); say('outfits', r.outfits, r.outfits >= 8); say('trades and habits', `${r.jobs.length}: ${r.jobs.join(', ')}`, r.jobs.length >= 10);
say('planted feet move', `${f(r.slip, 1)} mm ${r.slipWho}`, r.slip < 1); say('legs reach their feet', `${f(r.reach * 1000, 0)} mm out ${r.reachWho}`, r.reach < 0.06);
say('nearest anyone comes to a wall', `${f(r.wall)} m ${r.wallWho}`, r.wall > 0.17); say('nearest two people come', `${f(r.overlap)} m ${r.overlapWho}`, r.overlap > 0.34);
say('fastest turn', `${f(r.spin)} rad/s`, r.spin < 3); say('longest step in a frame', `${f(r.jump * 30)} m/s`, r.jump * 30 < 2.4); say('broken numbers', r.nan, !r.nan);
say('distance walked', r.walkers.join(' '), r.walkers.every((w) => +w.split(':')[1].slice(0, -1) > 0.42 * (arg.secs ?? 120))); say('most alike pair in one trade', `${f(r.sync)} ${r.syncWho}`, r.sync < 0.3);
const p = r.pass, stood = p.filter((x) => x.moved || x.near >= 0.6).length, tight = p.filter((x) => x.near < 0.40), slow = p.filter((x) => x.slow > 20);
say('gave way, or already clear of Oda', `${stood} of ${p.length}`, stood >= p.length * 0.9); if (arg.v) p.forEach((x) => console.log('   ', x.who, x.pace, f(x.near), x.slow, x.moved)); say('brushed against', `${tight.length}: ${tight.map((x) => `${x.who} ${f(x.near)}`).join(' ')}`, tight.length <= p.length * 0.08); say('held her up', `${slow.length}: ${slow.map((x) => `${x.who}@${x.pace} ${x.slow} frames${arg.v ? ` (${x.by})` : ''}`).join(' ')}`, slow.length <= p.length * 0.1);
say('cost of moving everyone', `${f(r.ms)} ms a frame here`, r.ms < 4);
await browser.close(); process.exit(bad ? 1 : 0);
