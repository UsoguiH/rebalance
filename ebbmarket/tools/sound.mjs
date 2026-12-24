// Renders the street's sound without a loudspeaker and measures it: levels, clipping, balance, silence, space.
// node tools/sound.mjs [--out=dir] keeps the takes as WAV files. --part=marrow measures a fight in the dungeon instead of the street.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), page = await browser.newPage({ viewport: { width: 320, height: 180 } });
let bad = 0; const say = (n, v, ok) => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${n.padEnd(38)} ${v}`); };
page.on('pageerror', (e) => { bad++; console.log('ERROR', e.stack); }); page.on('console', (m) => { if (m.type() === 'error') { bad++; console.log(m.text().slice(0, 300)); } });
await page.goto(`${arg.url ?? 'http://localhost:4173'}/?manual&q=low`); await page.waitForFunction(() => window.ebb, null, { timeout: 60000 });
await page.evaluate(() => {
  const e = window.ebb, b64 = (b) => { const u = new Uint8Array(b.buffer), k = 32768; let s = ''; for (let i = 0; i < u.length; i += k) s += String.fromCharCode(...u.subarray(i, i + k)); return btoa(s); };
  // Plays the scene into a file, one twentieth of a second at a time.
  window.take = async (secs, at, walk, only, fight) => {
    const RATE = 48000, ctx = new OfflineAudioContext(2, secs * RATE, RATE), mix = new e.Mixer(ctx, e.bank, new Map(), only ? [] : e.sources), q = e.at(...at, 0), h = e.at(at[0] + 1, at[1], 0); mix.master.gain.value = 1.5 * 0.8 ** 1.6;
    e.sound.mixer = mix; if (!fight) { e.free(false); e.hero.place(q.x, q.z, Math.atan2(h.x - q.x, h.z - q.z)); e.follow.snap(e.subject()); } let peakV = 0;
    const F = e.hero.fight, T = e.visit.bout?.foes[0]; let swing = 0; const step = fight ? () => { for (let i = 0; i < 3; i++) { F.mercy = fight === 'safe' ? 9 : F.mercy; const dx = T.pos.x - e.hero.pos.x, dz = T.pos.z - e.hero.pos.z, d = Math.hypot(dx, dz); e.U.uTime.value += 1 / 60; if (d > 1.8 && !F.move) { e.hero.pos.x += dx / d * 0.05; e.hero.pos.z += dz / d * 0.05; } else if (!F.move && !F.want && T.mood !== 'dead') F.press(swing++ % 4 === 3 ? 'heavy' : 'light'); e.play(1 / 60); } peakV = Math.max(peakV, mix.stats.voices + mix.stats.loops); } : () => { for (let i = 0; i < 3; i++) { e.U.uTime.value += 1 / 60; if (walk) e.hero.update(1 / 60, { x: Math.sin(e.hero.yaw), z: Math.cos(e.hero.yaw), pace: walk, dodge: false }); else e.hero.update(1 / 60, { x: 0, z: 0, pace: 0, dodge: false }); e.follow.update(1 / 60, e.subject(), 0, 0, 9, false); e.cam.camera.updateMatrixWorld(); e.settle(1 / 60); } peakV = Math.max(peakV, mix.stats.voices + mix.stats.loops); };
    for (let t = 0; t < secs - 0.05; t += 0.05) ctx.suspend(t).then(() => { step(); return ctx.resume(); });
    const b = await ctx.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), db = (x) => 20 * Math.log10(x + 1e-9); let pk = 0, sum = 0, diff = 0; const win = [];
    for (let i = RATE; i < L.length; i += RATE / 10) { let s = 0; for (let k = i; k < Math.min(L.length, i + RATE / 10); k++) { s += (L[k] ** 2 + R[k] ** 2) / 2; pk = Math.max(pk, Math.abs(L[k]), Math.abs(R[k])); diff += (L[k] - R[k]) ** 2; } sum += s; win.push(db(Math.sqrt(s / (RATE / 10)))); }
    win.sort((a, b) => a - b); const n = L.length - RATE, out = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { out[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; out[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
    return { rms: db(Math.sqrt(sum / n)), peak: db(pk), quiet: win[Math.floor(win.length * 0.05)], loud: win[Math.floor(win.length * 0.95)], width: db(Math.sqrt(diff / n)) - db(Math.sqrt(sum / n)), voices: peakV, shots: mix.stats.shots, wav: b64(out) };
  };
});
const save = (n, r) => { if (!arg.out) return; mkdirSync(arg.out, { recursive: true }); const d = Buffer.from(r.wav, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(192000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); writeFileSync(`${arg.out}/${n}.wav`, Buffer.concat([h, d])); };
if (arg.part === 'marrow') await page.evaluate(() => window.ebb.pass(true));
const f = (x) => x.toFixed(1), clips = await page.evaluate(() => { const b = window.ebb.bank, bad = []; let n = 0, s = 0; for (const [k, v] of [...Object.entries(b.loops), ...Object.entries(b.shots).flatMap(([k, l]) => l.map((x, i) => [k + i, x]))]) { n++; s += v.length / 32000; let m = 0, e = 0, dc = 0; for (const x of v) { m = Math.max(m, Math.abs(x)); e += x * x; dc += x; } if (!(m > 0.3 && m < 0.95) || !(e > 0) || Math.abs(dc / v.length) > 0.03) bad.push(`${k} ${m.toFixed(2)} ${(dc / v.length).toFixed(3)}`); let step = 0; for (let i = 1; i < v.length; i++) step += Math.abs(v[i] - v[i - 1]); const jump = Math.abs(v[0] - v[v.length - 1]) / (step / v.length); if (k in b.loops && jump > 8) bad.push(`${k} seam ${jump.toFixed(2)}`); } return { n, s, bad }; });
say('noises made', `${clips.n}, ${f(clips.s)} s in all ${clips.bad.join(', ')}`, clips.n > 40 && !clips.bad.length);
const takes = arg.part === 'marrow' ? { fight: [16, [0, 0], 0, false, 'safe'] } : { stand: [12, [0.9, 0.35], 0], jog: [8, [1, 0.2], 3.8], quay: [8, [16.3, -4.9], 0], arch: [8, [17.6, 0.2], 0] };
for (const [n, a] of Object.entries(takes)) {
  const r = await page.evaluate((a) => window.take(...a), a); save(n, r);
  say(n, `average ${f(r.rms)} dB, quietest ${f(r.quiet)}, loudest ${f(r.loud)}, peak ${f(r.peak)}, sides ${f(r.width)}, ${r.shots} noises, ${r.voices} at once`, r.rms > -36 && r.rms < -16 && r.peak < -0.5 && r.quiet > -48 && r.width > -14 && r.shots > 4);
}
await browser.close(); process.exit(bad ? 1 : 0);
