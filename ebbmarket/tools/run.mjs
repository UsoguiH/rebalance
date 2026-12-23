// node tools/run.mjs [--part=1|2|3] [--seed=7]   Plays whole runs through the bathhouse without a player. Needs the built page on :4173.
//   1 a bot at the controls goes from the first hall to the drain, takes finds, solves, fights the Keeper, climbs out
//   2 every room on several seeds: each find, wheel and gate can be walked to; what each room costs to draw
//   3 losing: the line holds once, then washed out; the tide; the pack slows her, breaks and can be emptied
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d, part = Number(arg('part', 0)), seed = Number(arg('seed', 7)), url = process.env.URL ?? 'http://localhost:4173';
const run = async (n) => {
  const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 240, height: 320 } }), bad = [];
  p.on('pageerror', (e) => bad.push(e.message + (e.stack ?? '').split('\n')[1])); p.on('console', (m) => { if (m.type() === 'error') bad.push(m.text()); });
  await p.goto(`${url}/?manual&q=low`); await p.waitForFunction(() => window.ebb || document.querySelector('#load.failed'), null, { timeout: 90000 });
  const out = await p.evaluate(async ([n, seed]) => {
    const e = ebb, res = [], ok = (name, pass, detail) => res.push([!!pass, name, detail]), V = e.visit, H = e.hero, F = H.fight, inp = e.input, dt = 1 / 60; e.cam.enabled = false; V.wish = seed;
    // A map of where she can walk, and the way across it.
    const grid = (C, r = 0.30, jets = []) => { const q = 0.2, W = 110, ok = new Uint8Array(W * W), at = (i) => [130 + ((i % W) - W / 2) * q, (Math.floor(i / W) - W / 2) * q], cell = (x, z) => Math.round((x - 130) / q + W / 2) + W * Math.round(z / q + W / 2); for (let i = 0; i < W * W; i++) { const [x, z] = at(i); ok[i] = C.clearance(x, z) >= r && !jets.some((j) => { if (!j.on) return false; const u = j.to.x - j.at.x, v = j.to.z - j.at.z, k = Math.max(0, Math.min(1, ((x - j.at.x) * u + (z - j.at.z) * v) / (u * u + v * v || 1))); return Math.hypot(x - j.at.x - u * k, z - j.at.z - v * k) < 0.55; }) ? 1 : 0; } const field = (x, z, wide = 0) => { const d = new Float32Array(W * W).fill(1e9), l = []; for (let i = 0; i < W * W; i++) if (ok[i]) { const [u, v] = at(i); if (Math.hypot(u - x, v - z) <= Math.max(wide, 0.25)) { d[i] = 0; l.push(i); } } for (let k = 0; k < l.length; k++) { const i = l[k]; for (const j of [i - 1, i + 1, i - W, i + W]) if (ok[j] && d[j] > d[i] + 1) { d[j] = d[i] + 1; l.push(j); } } return d; }; return { ok, at, cell, field, W }; };
    let want = [0, 0], slow = false; const poll = inp.poll.bind(inp); inp.poll = (d) => { poll(d); const a = e.follow.forward(H.pos.clone()), [x, z] = want, l = Math.hypot(x, z) || 1; inp.y = (x * a.x + z * a.z) / l; inp.x = (-x * a.z + z * a.x) / l; if (!want[0] && !want[1]) inp.x = inp.y = 0; inp.walk = slow; };
    let t = 0; const step = (k, f) => { for (let i = 0; i < k; i++) { f?.(i); e.play(dt); e.U.uTime.value += dt; t += dt; } };
    const go = (x, z) => { want = [x - H.pos.x, z - H.pos.z]; };
    if (n === 1) {
      await e.pass(true); const log = [], dodge = (x, z) => { want = [x, z]; inp.onPress('Space'); last = t; }; let last = -9; ok('a run has nine rooms', V.route.length === 9 && V.route[0] === 'hall' && V.route[8] === 'drain', V.route.join(' > '));
      for (let k = 0; k < 9; k++) {
        const R = V.room, C = R.collider; let G = grid(C, 0.30, R.jets), t0 = t, field = null, key = '', stuck = 0, turns = 0, hp = F.health, won = false; const B = V.bout, y0 = B.tally.taken, notes = new Set(); 
        const walk = (x, z, wide = 0.2) => { const id = `${x.toFixed(1)} ${z.toFixed(1)} ${wide}`; if (key !== id) { key = id; field = G.field(x, z, wide); } const i = G.cell(H.pos.x, H.pos.z); let best = field[i], to = null; for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) { const j = i + a + c * G.W; if (G.ok[j] && field[j] < best) { best = field[j]; to = j; } } if (to == null) { go(x, z); return best < 1e8; } const [u, v] = G.at(to); go(u, v); return true; };
        while (t - t0 < 260) {
          want = [0, 0]; slow = false; const o = V.offer(), foe = B.foe, f = B.foes.find((q) => q.up && q.hunting) ?? null; if (F.state === 'down') break;
          if (f && f.name === 'The Drain Keeper') {
            const K = f, dx = H.pos.x - 130, dz = H.pos.z, r = Math.hypot(dx, dz), other = B.foes.find((q) => q !== f && q.up && q.hunting && q.pos.distanceTo(H.pos) < 2.6), a = Math.atan2(dx, dz), out = [Math.sin(a), Math.cos(a)], side = [Math.cos(a), -Math.sin(a)];
            const flood = V.base > -0.02 || K.deed === 'flood' && K.t > 0.8; notes.add(K.deed);
            if (K.deed === 'palm' && K.t > 0.90 && K.t < 1.05 && t - last > 0.7) dodge(...side); else if (K.deed === 'swing' && K.t > 1.25 && K.t < 1.75 && t - last > 0.7) { const u = Math.min(1, Math.max(0, (K.t - 1.02) / 0.83)), A = K.yaw - 2.35 + 5.1 * u * u * (3 - 2 * u), off = Math.atan2(Math.sin(a - A), Math.cos(a - A)); if (off > 0 && off < 0.62) dodge(-side[0], -side[1]); }
            else if (K.deed === 'throw' && K.t > 0.98 && K.t < 1.4) { if (t - last > 0.7) dodge(...side); }
            else if (flood && K.deed !== 'slump') { const m = [[5.7, 3.4], [-6.1, 2.5], [-4.7, -4.6], [4.4, -5.2]].sort((p, q) => Math.hypot(p[0] + 130 - H.pos.x, p[1] - H.pos.z) - Math.hypot(q[0] + 130 - H.pos.x, q[1] - H.pos.z))[0]; if (Math.hypot(m[0] + 130 - H.pos.x, m[1] - H.pos.z) > 0.35) walk(m[0] + 130, m[1]); }
            else if (K.deed === 'slump' && K.t < 6.4) { const h = K.heartAt; if (Math.hypot(h.x - H.pos.x, h.z - H.pos.z) > 1.75 && r > 2.75) walk(130 + Math.sin(K.yaw) * 2.9, Math.cos(K.yaw) * 2.9); else if (!F.want && F.state !== 'attack') F.press('heavy'); }
            else if (other) { if (!F.want && F.state !== 'attack') F.press('light'); }
            else if (K.handDown) { if (K.palmAt.distanceTo(H.pos) > 1.9) go(K.palmAt.x, K.palmAt.z); else if (!F.want) F.press('light'); }
            else if (r > 3.9) walk(130 + Math.sin(a) * 3.3, Math.cos(a) * 3.3, 0.3); else if (r < 3.2) go(H.pos.x + out[0], H.pos.z + out[1]);
          } else if (f && (f.aim(H.pos) || f.act)) {
            const m = f.aim(H.pos) ?? f.pos, dx = m.x - H.pos.x, dz = m.z - H.pos.z, d = Math.hypot(dx, dz), act = f.act; let soon = act && f.t > act.from - 0.09 && f.t < act.to && d < 2.9; notes.add(f.name);
            if (f.way) soon = (f.way === 'rear' && f.t > 0.62 || f.way === 'lunge' && f.t < 0.08 || f.way === 'toll' && f.t > 0.84 && f.t < 1.1) && d < 3.2;
            if (soon && t - last > 0.8) dodge(dz / d + dx / d * 0.2, -dx / d + dz / d * 0.2); else if (d > 1.65) { if (C.clearance(H.pos.x + dx / d * 0.4, H.pos.z + dz / d * 0.4) > 0.3) go(m.x, m.z); else walk(m.x, m.z, 1.5); } else if (!F.want && !(act && f.t < act.to) && t - last > 0.4) F.press(f.mood === 'reel' || f.way === 'stun' ? 'heavy' : 'light');
          } else if (R.id === 'linen' && F.health < 80 && R.fixtures[0].offer()) { if (o?.code === 'use') { V.use(o); notes.add('rested'); } else walk(R.fixtures[0].at.x, R.fixtures[0].at.z, 0.6); } else if (R.jets?.some((j) => j.on) && V.opening === false && turns < 40) {
            // Tries the wheels the way anyone would: this one, that one, both.
            const ws = R.fixtures, order = [0, 1, 0, 2, 0, 1, 0], w = ws[order[turns % 7]]; if (o?.fix === w) { V.use(o); turns++; step(50); G = grid(C, 0.30, R.jets); key = ''; } else walk(w.at.x, w.at.z, 0.3);
          } else if (V.finds.some((q) => q.held.kind.kg + V.kilos <= 24 && !q.skip) && t - t0 < 200) {
            const q = V.finds.filter((q) => q.held.kind.kg + V.kilos <= 24 && !q.skip).sort((a, b) => a.at.distanceTo(H.pos) - b.at.distanceTo(H.pos))[0]; if (o?.code === 'take') { V.use(o); step(12); stuck = 0; } else { walk(q.at.x, q.at.z, 1.1); if (++stuck > 60 * 22) { q.skip = true; stuck = 0; notes.add('could not reach ' + q.held.kind.id); } }
          } else if (R.id === 'plunge' && !V.opening && R.fixtures[0].offer()) { if (o?.code === 'use') { V.use(o); step(360); G = grid(C); key = ''; V.finds.forEach((q) => (q.skip = false)); notes.clear(); } else walk(R.fixtures[0].at.x, R.fixtures[0].at.z, 0.8); }
          else if (R.opens === 'won' && !V.opening) { const q = B.foes.find((q) => q.alive); if (q) walk(q.pos.x, q.pos.z, R.id === 'plunge' ? 1.4 : 1.0); if (R.id === 'plunge' && t - t0 > 40 && o == null) V.noise(H.pos, 9); }
          else if (o?.code === 'gate') { V.use(o); } else if (o?.code === 'on' || o?.code === 'climb' && !V.next) { won = true; break; }
          else walk(R.exit.x, R.exit.z, 1.2);
          step(1); if (!Number.isFinite(H.pos.x)) { notes.add('NaN'); break; }
        }
        e.settle(dt); e.cut(); e.frame(dt); log.push(R.id); ok(`${R.id} played through`, won, `${(t - t0).toFixed(0)} s, hit ${B.tally.taken - y0} times, health ${Math.round(hp)} to ${Math.round(F.health)}, pack ${V.pack.length} finds ${V.kilos.toFixed(0)} kg, ${e.stats.calls} draws${notes.size ? ', met ' + [...notes].join(', ') : ''}${won ? '' : `, stands at ${(H.pos.x - 130).toFixed(1)} ${H.pos.z.toFixed(1)}, offered ${V.offer()?.text}, foes ${B.foes.map((q) => q.name + ' ' + Math.round(q.health) + ' ' + (q.way ?? q.deed ?? q.mood)).join('; ')}`}`);
        if (F.state === 'down') { ok('she lives', false, 'went down in ' + R.id); break; } if (!won) break; if (V.next) await e.onward();
      }
      const n0 = V.pack.length, word = V.beaten ? V.tally('climbed') : ''; ok('the Keeper is beaten and the haul counted', V.beaten && /Keeper is down/.test(word), `${word}; ${n0} finds, tide at ${(V.tide / e.LOW_TIDE * 100).toFixed(0)}%, ${(t / 60).toFixed(1)} minutes of play`); await e.pass(false); step(30); ok('she is back in the street', !V.inside && H.pos.x < 60, `${H.pos.x.toFixed(0)} ${H.pos.z.toFixed(0)}`);
    } else if (n === 2) {
      await e.pass(true); const worst = {}; for (const id of ['long', 'cloak', 'boiler', 'cistern', 'plunge', 'linen', 'works', 'drain']) { const miss = [], ms = []; let calls = 0, tri = 0, dark = 0, hidden = 0;
        for (const s of id === 'drain' ? [3] : [3, 4]) { V.seed = s * 101; V.route = ['hall', id, 'drain']; V.step = 0; const t1 = performance.now(); await e.onward(); ms.push(Math.round(performance.now() - t1)); const R = V.room; let G = grid(R.collider), from = () => G.field(R.door.x, R.door.z, 0.3), d = from(); if (id === 'plunge') { R.fixtures[0].use(); G = grid(R.collider); d = from(); }
          const can = (p, r) => { for (let i = 0; i < d.length; i++) if (d[i] < 1e8) { const [x, z] = G.at(i); if (Math.hypot(x - p.x, z - p.z) < r) return true; } return false; };
          for (const q of R.nooks) if (!can(q.at, 1.25)) miss.push(`${s}: find place ${(q.at.x - 130).toFixed(1)} ${q.at.z.toFixed(1)}`); for (const q of R.fixtures) if (!can(q.at, q.reach)) miss.push(`${s}: fixture ${(q.at.x - 130).toFixed(1)} ${q.at.z.toFixed(1)}`); if (!can(R.exit, 1.2)) miss.push(s + ': exit'); if (R.ladder && !can(R.ladder, 1.2)) miss.push(s + ': ladder');
          step(2); e.settle(dt); e.cut(); e.frame(dt); calls = Math.max(calls, e.stats.calls); tri = Math.max(tri, e.stats.view); }
        ok(`${id}: everything can be reached`, !miss.length, `${miss.join(', ') || 'both seeds'}; ${calls} draws, ${(tri / 1e6).toFixed(2)} M triangles, made in ${ms.join(' and ')} ms`); ok(`${id}: under 300 draws and 1.5 M triangles`, calls < 300 && tri < 1.5e6, `${calls}`); }
      ok('rooms leave nothing behind', e.shadows.scene.children.length < 60, `${e.shadows.scene.children.length} casters`);
    } else {
      const says = [], ui = V.say.ui, was = ui.announce.bind(ui); ui.announce = (x) => { says.push(x); was(x); }; await e.pass(true); const wait = async (f, s = 9) => { const e0 = performance.now(); while (!f() && performance.now() - e0 < s * 1000) await new Promise((r) => setTimeout(r, 50)); return f(); };
      V.route = ['hall', 'linen', 'drain']; await e.onward(); for (let i = 0; i < 8 && V.finds.length; i++) { V.take(V.finds[0]); step(5); } const many = V.pack.length, heavy = H.load; ok('finds go into the pack and weigh on her', many > 2 && heavy > 0.1, `${many} finds, ${V.kilos.toFixed(1)} kg`);
      V.put(0); step(5); ok('one can be set down again', V.pack.length === many - 1 && V.finds.length > 0, `${V.pack.length} left, ${V.finds.length} on the floor`);
      const len = (kg) => { H.cargo = kg; H.place(130, 0.6, Math.PI); F.reset(); step(30); const z = H.pos.z; want = [0, 1]; inp.onPress('Space'); let s = 0; for (let i = 0; i < 80; i++) { step(1); if (H.dodging) s++; want = [0, 0]; } return [Math.abs(H.pos.z - z), s * dt]; }, a = len(0), c = len(1); ok('a heavy pack shortens and slows the dodge', c[0] < a[0] - 0.3 && c[1] > a[1] + 0.05, `${a[0].toFixed(2)} m in ${a[1].toFixed(2)} s empty, ${c[0].toFixed(2)} m in ${c[1].toFixed(2)} s full`);
      V.pack.forEach((q) => (q.broken = false)); for (let i = 0; i < 60 && !V.pack.some((q) => q.broken); i++) V.knock(true); await wait(() => says.some((x) => /broke/.test(x)), 2); ok('a blow can break what she carries', V.pack.some((q) => q.broken) && says.some((x) => /broke/.test(x)), says.filter((x) => /broke/.test(x))[0]);
      F.hurt(999, true, H.pos.clone().setZ(H.pos.z + 1), H); step(5); await wait(() => !V.line && F.state !== 'down'); ok('the first time her line holds', !V.line && F.health === 70 && V.inside && V.pack.length === many - 1, `${F.health} health, still in ${V.room?.id} with ${V.pack.length} finds`); step(30);
      F.hurt(999, true, H.pos.clone().setZ(H.pos.z + 1), H); step(5); await wait(() => !V.inside, 12); ok('the second time she is washed out with half', !V.inside && says.some((x) => /^Washed out/.test(x)), says.find((x) => /^Washed out/.test(x)));
      await e.pass(true); V.route = ['hall', 'works', 'drain']; await e.onward(); const L = V.room.lamps, lit = L.filter((l) => l.power > 0.05).length, near = L.map((l, i) => [l.pos.distanceTo(V.room.exit), i]).sort((a, b) => a[0] - b[0])[0][1]; const at = (k) => { V.tide = e.LOW_TIDE * k; step(150); return L.filter((l) => l.power > 0.05).length; }; const h0 = e.HERE.level, m1 = at(0.6), h1 = e.HERE.level, m2 = at(0.85), m3 = at(0.99), h3 = e.HERE.level;
      ok('water comes in and joins up', h1 > h0 + 0.002 && h3 > h1 + 0.03, `level ${h0.toFixed(3)}, ${h1.toFixed(3)}, ${h3.toFixed(3)} m`); ok('lamps go out one by one, never the one over the gate', m1 === lit && m2 < m1 && m3 < m2 && L[near].power > 0.05, `${lit}, ${m1}, ${m2}, ${m3} lit`);
      V.tide = e.LOW_TIDE + 5; step(60); ok('it says so', ['Water is coming in', 'The lamps are going', 'High water soon', 'High water. Get out'].every((x) => says.includes(x)), says.slice(-4).join(' / ')); V.tide = e.LOW_TIDE + 34; step(30); await wait(() => !V.inside, 12); ok('high water ends the run', !V.inside, says[says.length - 1]); step(30);
      try { ok('what came up is kept for the shop', JSON.parse(localStorage.getItem('ebbmarket.stock')).length > 0, `${JSON.parse(localStorage.getItem('ebbmarket.stock')).length} pieces`); } catch { ok('what came up is kept for the shop', false, 'nothing stored'); }
    }
    return res;
  }, [n, seed]).catch((e) => [[false, 'the test itself', String(e).slice(0, 600)]]); for (const m of new Set(bad)) out.push([false, 'page error', m.slice(0, 400)]); await b.close(); return out;
};
const all = []; if (part) all.push(...await run(part)); else { all.push(...(await Promise.all([run(1), run(2)])).flat(), ...await run(3)); }
for (const [pass, name, detail] of all) console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}: ${detail ?? ''}`); console.log(`${all.filter((a) => a[0]).length} ok, ${all.filter((a) => !a[0]).length} failed`); process.exit(all.every((a) => a[0]) ? 0 : 1);
