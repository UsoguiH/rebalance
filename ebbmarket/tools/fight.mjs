// node tools/fight.mjs [--part=1|2|3]   Plays the bathhouse without a player and measures it. Needs the built page on :4173.
//   1 timings of every blow, frozen time, grip, feet   2 a bot that fights well must win   3 one that stands still must lose, and can start again
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), part = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7) ?? 0), url = process.env.URL ?? 'http://localhost:4173';
const run = async (n) => {
  const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 320, height: 200 } }), bad = [], out = [];
  p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') bad.push(m.text()); });
  await p.goto(`${url}/?manual&q=low`); await p.waitForFunction(() => window.ebb || document.querySelector('#load.failed'), null, { timeout: 90000 });
  out.push(...await p.evaluate(async (n) => {
    const e = ebb, res = [], ok = (name, pass, detail) => res.push([!!pass, name, detail]); e.cam.enabled = false; await e.pass(true);
    const V = e.visit, H = e.hero, F = H.fight, B = V.bout, T = (n < 3 && (B.foes.length = 1), B.foes[0]), dt = 1 / 120, near = (a, b, t) => Math.abs(a - b) <= t;
    const step = (k, f) => { for (let i = 0; i < k; i++) { f?.(i); e.play(dt); e.U.uTime.value += dt; } };
    if (n === 1) {
      T.lie(130, -3.2, 0); T.wake = () => {}; let slip = 0, jump = 0, slide = 0, reach = 9;
      const tip = () => { const w = H.motion.weapon; return w.at.clone().addScaledVector(w.dir, F.weapon === 'pole' ? 1.02 : 0.56); };
      for (const w of ['pole', 'blade']) {
        if (F.weapon !== w) { F.change(); step(60); }
        for (const [kind, k] of [['light', 1], ['light', 2], ['light', 3], ['heavy', 1]]) {
          H.place(130, 3.4, Math.PI); F.reset(); step(40); let was = tip(), pace = 0;
          const start = F.swings, seen = {}; for (let i = 0; i < 260 && (F.swings < start + k || F.state === 'attack' || F.want); i++) {
            if (F.swings < start + k && !F.want) F.press(kind);
            const f0 = ['LeftFoot', 'RightFoot'].map((j) => H.motion.joint(j).clone()); step(1); const q = tip(); { const d = q.distanceTo(was); jump = Math.max(jump, Math.abs(d - pace)); pace = d; } was = q;
            if (F.swings === start + k && F.move) { seen.m = F.move; seen.t = F.t; reach = Math.min(reach, q.y); }
            slip = Math.max(slip, H.motion.slip ?? 0);
            ['LeftFoot', 'RightFoot'].forEach((j, i) => { const f = H.motion.feet?.[i]; if (f?.down && f.age > 0.067 /* the ankle still rolls, 6 mm at most, while the sole comes flat */) slide = Math.max(slide, Math.hypot(H.motion.joint(j).x - f0[i].x, H.motion.joint(j).z - f0[i].z) / dt); });
          }
          const m = seen.m; ok(`${w} ${m.name}`, m.to - m.from <= 0.1001 && (kind === 'heavy' ? near(m.from, 0.5, 0.001) : m.from <= 0.21), `wind-up ${m.from.toFixed(2)} s, strike ${(m.to - m.from).toFixed(2)} s, free after ${(m.free - m.to).toFixed(2)} s, ${m.damage} damage`);
        }
      }
      ok('hands stay on the weapon', slip < 0.03, `most ${(slip * 1000).toFixed(0)} mm`); ok('the weapon speeds up, never jumps', jump < 0.32, `step length changes by at most ${jump.toFixed(2)} m from one 1/120 s to the next`); ok('it does not go through the floor', reach > -0.12, `lowest point ${reach.toFixed(2)} m`); ok('planted feet stay put', slide < 0.6, `most ${slide.toFixed(2)} m/s at the ankle`);
      // Frozen time, counted in slices.
      F.change(); T.lie(130, 0, 0); T.mood = 'stalk'; T.body.afloat = false; T.body.sink = 0; T.ground.covered = false; delete T.wake;
      for (const [kind, want] of [['light', 0.05], ['heavy', 0.1]]) { T.health = 140; T.firm = 9; T.mood = 'stalk'; T.wait = 99; T.pos.set(130, 0, 0.4); H.place(130, 2.3, Math.PI); F.reset(); step(30, () => { T.wait = 99; F.mercy = 9; }); const n0 = B.tally.stops.length; F.press(kind); let still = 0; for (let i = 0; i < 160; i++) { T.wait = 99; F.mercy = 9; const t = F.t, s = F.state, hp = T.pos.clone(), was = B.stop; step(1); if (was > 0 && F.t === t && F.state === s) still++; } ok(`${kind} blow freezes ${want * 1000} ms`, B.tally.stops.length === n0 + 1 && near(still * dt, want, 0.0125), `${(still * dt * 1000).toFixed(0)} ms, ${B.tally.stops.length - n0} blow landed`); }
      F.reset(); step(20); { const w = F.weapon; F.press('light'); step(12); F.change(); const during = F.weapon; step(60); ok('changing weapon during a blow waits for the blow', during === w && F.weapon !== w, `${w}, then ${F.weapon}`); }
      H.place(130, 4, Math.PI); F.reset(); step(20); const z = H.pos.z; e.order; e.input.onPress('Space'); let safe = 0, len = 0; for (let i = 0; i < 90; i++) { step(1); if (H.invulnerable) safe++; if (H.dodging) len++; } ok('dodge', near(safe * dt, 0.2, 0.02) && len * dt >= 0.44 && len * dt < 0.62, `${(len * dt).toFixed(2)} s, safe for the first ${(safe * dt).toFixed(2)} s`);
    } else {
      // A bot at the controls: walks up, dodges what is about to land, answers when it is safe.
      const good = n === 2; let t = 0, dodge = 0, slide = 0, far = 0, sunk = 0; const inp = e.input, poll = inp.poll.bind(inp); let want = [0, 0]; inp.poll = (d) => { poll(d); inp.x = want[0]; inp.y = want[1]; };
      while (t < 150 && B.state !== 'won' && B.state !== 'lost') {
        const dx = T.pos.x - H.pos.x, dz = T.pos.z - H.pos.z, d = Math.hypot(dx, dz), a = e.follow.forward(H.pos.clone()), f = (dx * a.x + dz * a.z) / d, r = (-dx * a.z + dz * a.x) / d; want = [0, 0];
        const act = T.act, soon = act && T.t > act.from - 0.09 && T.t < act.to && d < 2.9;
        if (good && soon && !H.dodging && t - dodge > 0.8) { want = [0.8, -0.3]; dodge = t; inp.onPress('Space'); }
        else if (d > 1.75) want = [r, f]; else if (good && !(act && T.t < act.to) && !F.want) F.press(T.mood === 'reel' ? 'heavy' : 'light');
        const foot = T.body.feet.map((q) => [q.down && q.age > 0.03, q.pos.clone()]); step(2); t += 2 * dt; T.body.feet.forEach((q, i) => { if (foot[i][0] && q.down) slide = Math.max(slide, q.pos.distanceTo(foot[i][1])); }); if (T.up && T.mood !== 'rising') { far = Math.max(far, Math.hypot(T.pos.x - 130, T.pos.z)); for (const q of T.body.feet) if (q.down) sunk = Math.max(sunk, Math.abs(q.pos.y - V.room.collider.height(q.pos.x, q.pos.z))); }
        if (!Number.isFinite(H.pos.x + T.pos.x + H.motion.weapon.dir.x)) { ok('numbers stay finite', false, `at ${t.toFixed(1)} s`); break; }
      }
      const y = B.tally; if (good) { ok('a careful player wins', B.state === 'won', `${B.state} after ${t.toFixed(0)} s: ${y.hits} blows on flesh, ${y.slab} on the slab, ${y.dodged} dodged, hit ${y.taken} times, ${Math.round(F.health)} health left`); ok('fight has a length worth having', t > 5.5 && t < 60, `${t.toFixed(0)} s`); step(500); ok('the gate opens', V.opening && V.gate === 1, V.opening ? 'raised' : 'shut'); }
      else { ok('a careless one goes down', B.state === 'lost', `${B.state} after ${t.toFixed(0)} s, hit ${y.taken} times`); step(300); const low = H.motion.joint('Head').y; await new Promise((r) => setTimeout(r, 3600)); ok('she goes down', low < 1.05, `head at ${low.toFixed(2)} m`); step(30); ok('her line holds and she can go on', F.health === 70 && B.foes[0].mood === 'hidden' && B.state === 'quiet' && !V.line, `${F.health} health, ${B.foes[0].mood}`); await e.pass(false); step(60); ok('and go back up to the street', !V.inside && !F.armed && Math.hypot(H.pos.x, H.pos.z) < 40, `at ${H.pos.x.toFixed(1)}, ${H.pos.z.toFixed(1)}`); }
      ok('its planted feet stay put', slide < 0.002, `${(slide * 1000).toFixed(1)} mm`); ok('its feet are on the floor', sunk < 0.01, `${(sunk * 1000).toFixed(0)} mm`); ok('it stays in the hall', far < 6.6, `${far.toFixed(1)} m from the middle`);
    }
    return res;
  }, n)); for (const m of bad) out.push([false, 'page error', m.slice(0, 300)]); await b.close(); return out;
};
const all = []; for (const r of part ? [await run(part)] : [...await Promise.all([run(1), run(2)]), await run(3)]) all.push(...r);
for (const [pass, name, detail] of all) console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}: ${detail ?? ''}`); console.log(`${all.filter((a) => a[0]).length} ok, ${all.filter((a) => !a[0]).length} failed`); process.exit(all.every((a) => a[0]) ? 0 : 1);
