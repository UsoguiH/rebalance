import { Rng } from '../assets/rng';
import { clamp, mix } from '../player/motion';
import { fades, len, loop, peak, RATE, room, splash, ss, struck, Svf, type Bank, type Clip } from './voices';

const TAU = Math.PI * 2, white = (r: Rng) => r.next() * 2 - 1;
/** Lays sounds over one another, each with its own start and weight. */
const stack = (s: number, to: number, ...parts: [Clip, number, number?][]): Clip => { const c = len(s); for (const [p, g, at = 0] of parts) { const a = Math.floor(at * RATE); for (let i = 0; i < p.length && a + i < c.length; i++) c[a + i]! += p[i]! * g; } return peak(fades(c, 0.0005, Math.min(0.1, s * 0.25)), to); };
/** Air torn by something long: pitch climbs to the middle of the swing and falls away. */
function whoosh(r: Rng, s: number, lo: number, hi: number, body: number): Clip {
  const c = len(s), a = new Svf(lo, 1.5), b = new Svf(lo * 0.45, 1.1); const at = r.f(0.40, 0.50);
  for (let i = 0; i < c.length; i++) { const u = i / c.length, e = Math.exp(-(((u - at) / 0.20) ** 2)), hz = mix(lo, hi, e); if (!(i & 15)) { a.set(hz); b.set(hz * 0.4); } const w = white(r); a.run(w * e); b.run(w * e * e); c[i] = a.band + b.band * body; }
  return peak(fades(c, 0.004, 0.03), 0.8);
}
/** The weight in a blow: a drum skin that drops in pitch as it dies. */
function thump(s: number, from: number, to: number, fall: number, die: number): Clip { const c = len(s); let ph = 0; for (let i = 0; i < c.length; i++) { const t = i / RATE; ph += (to + (from - to) * Math.exp(-t * fall)) / RATE; c[i] = Math.tanh(Math.sin(ph * TAU) * 1.7) * Math.exp(-t * die) * ss(0, 0.0012, t); } return peak(c, 1); }
/** The crack at the front of it. */
function snap(r: Rng, s: number, hz: number, die: number): Clip { const c = len(s), f = new Svf(hz, 0.9); for (let i = 0; i < c.length; i++) { const t = i / RATE; f.run(white(r) * Math.exp(-t * die)); c[i] = f.band + f.low * 0.4; } return peak(c, 1); }
/** Wet hide giving way. */
function squelch(r: Rng, s: number): Clip { const c = len(s), f = new Svf(700, 2.6); let g = 0; for (let i = 0; i < c.length; i++) { const t = i / RATE; if (!(i & 127)) { g = r.f(0.1, 1); f.set(r.f(380, 1300) * Math.exp(-t * 4)); } f.run(white(r) * g * Math.exp(-t * 15)); c[i] = f.band; } return peak(c, 1); }
/** Crockery and mortar coming apart. */
function shards(r: Rng, s: number, n: number, hz: [number, number]): Clip { const c = len(s); for (let k = 0; k < n; k++) { const b = r.f(...hz), h = struck(r, 0.12, [[b, 0.5, r.f(40, 90)], [b * 1.63, 0.3, 90], [b * 2.71, 0.15, 130]], 0.8, b * 1.3), a = Math.floor(r.next() ** 1.7 * (s - 0.13) * RATE), g = r.f(0.15, 1) * (1 - (a / RATE) / s); for (let i = 0; i < h.length && a + i < c.length; i++) c[a + i]! += h[i]! * g; } return peak(c, 1); }
/** Stone dragged over stone. */
function grind(r: Rng, s: number): Clip { const c = len(s), a = new Svf(190, 2.4), b = new Svf(900, 1.6); let g = 0, j = 0; for (let i = 0; i < c.length; i++) { const u = i / c.length; if (!(i & 255)) j = r.f(0.2, 1); g += (j - g) * 0.004; const n = white(r) * g * (r.next() < 0.2 ? 1 : 0.3); a.run(n); b.run(n); c[i] = (a.band * 1.4 + b.band * 0.5) * ss(0, 0.12, u) * ss(1, 0.6, u); } return peak(c, 0.8); }
/** A throat full of water: slow uneven pulses through a long wet pipe. */
function throat(r: Rng, s: number, hz: (u: number) => number, open: (u: number) => number, loud: (u: number) => number, o: { size: number; wet: number; breath: number; rasp: number }): Clip {
  const c = len(s), F = [new Svf(400, 5), new Svf(900, 6), new Svf(2100, 5), new Svf(3200, 3)], low = new Svf(140, 1.2); let ph = 0, amp = 1, jit = 1, sub = 0, lp = 0, bub = 0;
  for (let i = 0; i < c.length; i++) {
    const u = i / c.length, f = hz(u) * jit; ph += f / RATE;
    if (ph >= 1) { ph -= 1; jit = 1 + r.j(0.10 * o.rasp); amp = 1 + r.j(0.55 * o.rasp); sub = 1 - sub; bub = r.next() < o.wet * 0.5 ? r.f(0.1, 0.5) : 1; }
    if (!(i & 31)) { const k = open(u); F[0]!.set(mix(260, 780, k) / o.size); F[1]!.set(mix(720, 1250, k) / o.size); F[2]!.set(mix(1900, 2500, k) / o.size); F[3]!.set(3400 / o.size); }
    const g = ((ph < 0.42 ? Math.sin(Math.PI * ph / 0.42) ** 2 : 0) - 0.2) * amp * bub * (1 - 0.38 * sub * o.rasp), air = white(r) * o.breath * (0.35 + 0.65 * (ph < 0.5 ? 1 : 0)); lp += (g - lp) * 0.55; const x = lp + air;
    for (const q of F) q.run(x); low.run(g);
    c[i] = Math.tanh((F[0]!.band + F[1]!.band * 0.8 + F[2]!.band * 0.42 + F[3]!.band * 0.22 + low.low * 0.8) * 1.6) * loud(u);
  }
  return peak(fades(c, 0.006, 0.05), 0.85);
}
/** A hunting horn made of a big shell: notes slide into place and the air is heard before them. */
function horn(r: Rng, notes: [at: number, long: number, hz: number][], s: number): Clip {
  const c = len(s); for (const v of [1, 1.004, 0.5]) { let ph = r.next(), lp = 0, lq = 0; for (let i = 0; i < c.length; i++) { const t = i / RATE; let hz = 0, g = 0; for (const [a, l, h] of notes) if (t >= a && t < a + l + 0.25) { const q = t - a; hz = h * (1 - 0.10 * Math.exp(-q * 14)) * (1 + 0.006 * Math.sin(q * 33) * ss(0.25, 0.7, q)); g = ss(0, 0.07, q) * ss(l + 0.25, l * 0.7, q); } if (!hz) { lp *= 0.999; continue; } ph += (hz * v) / RATE; const x = ((ph % 1) * 2 - 1) * g * (v < 1 ? 0.6 : 1) + white(r) * 0.05 * g, k = 0.05 + 0.13 * g; lp += (x - lp) * k; lq += (lp - lq) * (k * 1.3); c[i]! += lq; } } return peak(fades(c, 0.01, 0.2), 0.85);
}
/** A strip of hide coming away. */
function rip(r: Rng, s: number): Clip { const c = len(s), f = new Svf(1500, 1.2); let g = 0; for (let i = 0; i < c.length; i++) { const u = i / c.length; if (!(i & 63)) { g = r.next() < 0.55 ? r.f(0.4, 1) : 0.08; f.set(mix(900, 2600, u)); } f.run(white(r) * g); c[i] = f.band * ss(0, 0.1, u) * ss(1, 0.7, u); } return peak(c, 1); }
/** Stone along steel, away from the hand. */
function whet(r: Rng, s: number): Clip { const c = len(s), a = new Svf(3200, 3), b = new Svf(5400, 7); for (let i = 0; i < c.length; i++) { const u = i / c.length; if (!(i & 31)) { a.set(mix(2300, 4600, u)); b.set(mix(4700, 6600, u)); } const w = white(r) * (0.55 + 0.45 * Math.sin(i * 0.021)); a.run(w); b.run(w); c[i] = (a.band + b.band * 0.8) * ss(0, 0.12, u) * ss(1, 0.62, u); } return peak(c, 1); }
const swell = (a: number, b: number) => (u: number) => ss(0, a, u) * ss(1, b, u);

/** What only the bathhouse sounds like. Made on the way down the stair. */
export async function buildBath(breathe: () => Promise<void>): Promise<{ shots: Bank['shots']; loops: Bank['loops']; hall: [Clip, Clip] }> {
  const r = new Rng(909), some = (n: number, f: () => Clip) => Array.from({ length: n }, f), shots: Bank['shots'] = {}, loops: Bank['loops'] = {};
  shots.whoosh = some(4, () => whoosh(r, r.f(0.26, 0.32), 420, r.f(1300, 1700), 0.8)); shots.whooshLow = some(3, () => whoosh(r, r.f(0.36, 0.44), 220, r.f(820, 1000), 1.4)); shots.swish = some(4, () => whoosh(r, r.f(0.17, 0.21), 900, r.f(2900, 3700), 0.35)); shots.sweepLow = some(3, () => whoosh(r, r.f(0.46, 0.56), 130, r.f(480, 620), 2.0)); await breathe();
  shots.flesh = some(5, () => stack(0.42, 0.92, [thump(0.35, r.f(170, 210), 62, 46, 15), 1], [snap(r, 0.09, r.f(1500, 2300), 85), 0.62], [squelch(r, 0.26), 0.42, 0.008], [splash(r, 0.35), 0.16, 0.02]));
  shots.fleshDeep = some(3, () => stack(0.8, 0.92, [thump(0.75, r.f(150, 180), 38, 26, 7.5), 1.15], [snap(r, 0.14, r.f(1100, 1500), 55), 0.8], [squelch(r, 0.4), 0.5, 0.012], [shards(r, 0.4, 5, [300, 700]), 0.24, 0.01], [splash(r, 0.6), 0.22, 0.03])); await breathe();
  shots.slab = some(4, () => { const b = r.f(310, 400); return stack(0.7, 0.92, [struck(r, 0.6, [[b, 0.5, 15], [b * 2.27, 0.4, 20], [b * 3.9, 0.28, 28], [b * 6.1, 0.16, 40]], 1.2, 2600), 1], [thump(0.2, 210, 90, 50, 24), 0.7], [shards(r, 0.5, 12, [1300, 4200]), 0.42, 0.02]); });
  shots.chips = some(4, () => peak(shards(r, 0.7, 15, [1200, 4600]), 0.7)); await breathe();
  shots.slam = some(2, () => stack(1.7, 0.92, [thump(1.6, 120, 27, 15, 3.2), 1.4], [snap(r, 0.2, 900, 32), 0.9], [shards(r, 1.0, 24, [240, 2400]), 0.5, 0.01], [splash(r, 1.3), 0.6, 0.03])); shots.burst = [stack(1.9, 0.92, [thump(1.0, 95, 30, 14, 4.5), 1.2], [shards(r, 1.4, 34, [220, 2600]), 0.62], [splash(r, 1.6), 0.75, 0.03], [grind(r, 0.9), 0.5])]; shots.fall = [stack(1.4, 0.9, [throat(r, 1.3, (u) => mix(96, 34, u), (u) => 0.8 - 0.6 * u, swell(0.05, 0.3), { size: 1.35, wet: 0.7, breath: 0.35, rasp: 1 }), 1])]; await breathe();
  shots.roar = some(2, () => throat(r, r.f(1.45, 1.65), (u) => mix(74, 118, Math.sin(Math.PI * Math.min(1, u * 1.5))) * (1 - 0.35 * u), (u) => ss(0, 0.22, u) * ss(1, 0.5, u), swell(0.10, 0.45), { size: 1.5, wet: 0.35, breath: 0.42, rasp: 1.1 })); await breathe();
  shots.snarl = some(3, () => throat(r, r.f(0.42, 0.55), (u) => mix(88, 132, u), (u) => 0.25 + 0.55 * u, swell(0.15, 0.55), { size: 1.35, wet: 0.5, breath: 0.35, rasp: 1.2 })); shots.yelp = some(4, () => throat(r, r.f(0.22, 0.30), (u) => mix(210, 118, u ** 0.6), (u) => 0.9 - 0.6 * u, swell(0.05, 0.3), { size: 1.2, wet: 0.3, breath: 0.3, rasp: 0.8 })); shots.reel = some(2, () => throat(r, 0.95, (u) => mix(150, 58, u) * (1 + 0.06 * Math.sin(u * 40)), (u) => 0.7 - 0.5 * u, swell(0.05, 0.4), { size: 1.35, wet: 0.8, breath: 0.4, rasp: 1 })); await breathe();
  // Oda: a sharp breath through the teeth on a swing, a knocked-out one when she is caught.
  const breath = (s: number, a: number, b: number) => { const c = len(s), f = new Svf(a, 2.2), g = new Svf(a * 2.4, 2); for (let i = 0; i < c.length; i++) { const u = i / c.length; if (!(i & 31)) { f.set(mix(a, b, u)); g.set(mix(a, b, u) * 2.4); } const w = white(r) * ss(0, 0.12, u) * ss(1, 0.2, u); f.run(w); g.run(w); c[i] = f.band + g.band * 0.6; } return peak(c, 0.7); };
  const grunt = (s: number, from: number, to: number) => throat(r, s, (u) => mix(from, to, u), (u) => 0.65 - 0.4 * u, swell(0.04, 0.25), { size: 0.93, wet: 0, breath: 0.32, rasp: 0.25 });
  shots.effort = some(5, () => stack(0.26, 0.7, [breath(0.24, r.f(900, 1200), 650), 0.8], [grunt(r.f(0.15, 0.20), r.f(255, 290), 200), 0.55])); shots.hurt = some(3, () => stack(0.42, 0.8, [grunt(r.f(0.30, 0.38), r.f(330, 370), 190), 1], [breath(0.3, 1300, 700), 0.35]));
  shots.thrown = some(2, () => stack(0.7, 0.92, [thump(0.5, 160, 48, 30, 10), 1], [snap(r, 0.10, 1300, 60), 0.6], [splash(r, 0.6), 0.45, 0.05])); shots.draw = some(2, () => stack(0.4, 0.6, [struck(r, 0.35, [[r.f(1900, 2300), 0.3, 18], [3400, 0.2, 26]], 0.5, 3000), 0.6], [whoosh(r, 0.3, 700, 1700, 0.4), 0.6])); await breathe();
  shots.grind = some(3, () => grind(r, r.f(0.7, 1.0))); shots.gate = [stack(2.6, 0.9, [grind(r, 2.3), 1], ...Array.from({ length: 11 }, (_, i): [Clip, number, number] => [struck(r, 0.16, [[r.f(620, 760), 0.4, 34], [r.f(1500, 1900), 0.25, 50]], 0.9, 1800), 0.5, 0.1 + i * 0.19]), [thump(0.4, 120, 48, 30, 10), 0.8, 2.2])];
  shots.drip = some(5, () => { const c = len(0.22), hz = r.f(850, 1700); let ph = 0; for (let i = 0; i < c.length; i++) { const t = i / RATE; ph += hz * (1 + 0.9 * ss(0.004, 0.05, t)) / RATE; c[i] = Math.sin(ph * TAU) * Math.exp(-t * 42) * ss(0, 0.002, t); } return peak(c, 0.7); });
  // One low struck bowl when the hall falls quiet.
  shots.toll = [stack(3.2, 0.7, [struck(r, 3.1, [[98, 0.6, 1.1], [98 * 2.02, 0.4, 1.6], [98 * 3.01, 0.26, 2.2], [98 * 4.6, 0.12, 3.4]], 0.15, 700), 1])]; await breathe();
  // The Chimer: a cracked bronze bell with a wet throat behind it. The clapper never quite lies still.
  shots.chime = some(4, () => { const b = r.f(410, 540); return stack(1.5, 0.8, [struck(r, 1.4, [[b, 0.5, 3.4], [b * 2.13, 0.36, 5], [b * 2.94, 0.26, 7], [b * 4.31, 0.15, 11], [b * 1.012, 0.42, 3.8]], 0.35, 3200), 1], [struck(r, 0.3, [[b * 0.5, 0.4, 16]], 0.5, 900), 0.4, r.f(0.09, 0.16)]); });
  shots.hiss = some(3, () => throat(r, r.f(0.6, 0.8), (u) => mix(58, 150, u), (u) => 0.15 + 0.35 * u, swell(0.25, 0.8), { size: 0.9, wet: 0.75, breath: 0.9, rasp: 0.9 })); await breathe();
  // The Keeper: a boiler struck from inside, a yard of chain let go, a drain trying to speak.
  shots.tank = some(3, () => { const b = r.f(74, 92); return stack(1.9, 0.92, [struck(r, 1.8, [[b, 0.6, 2.6], [b * 2.4, 0.42, 3.6], [b * 4.15, 0.3, 5.5], [b * 6.7, 0.2, 8], [b * 9.8, 0.12, 13]], 0.9, 1300), 1], [thump(0.5, 130, 44, 28, 9), 0.9], [snap(r, 0.09, 1400, 70), 0.4]); });
  shots.chain = some(4, () => stack(1.0, 0.8, ...Array.from({ length: 16 }, (_, i): [Clip, number, number] => [struck(r, 0.12, [[r.f(1500, 2500), 0.4, 42], [r.f(3300, 5200), 0.3, 60], [r.f(700, 900), 0.25, 36]], 0.6, 3000), r.f(0.3, 1) * (1 - i / 22), i * r.f(0.035, 0.056)]))); await breathe();
  const dark = (c: Clip, hz: number) => { const f = new Svf(hz, 0.7); for (let i = 0; i < c.length; i++) { f.run(c[i]!); c[i] = f.low; } return peak(c, 0.9); };
  shots.keeper = some(2, () => stack(2.7, 0.92, [dark(throat(r, 2.5, (u) => mix(38, 62, Math.sin(Math.PI * Math.min(1, u * 1.3))) * (1 - 0.25 * u), (u) => ss(0, 0.25, u) * ss(1, 0.5, u), swell(0.12, 0.5), { size: 2.5, wet: 0.45, breath: 0.3, rasp: 1.1 }), 620), 1], [struck(r, 2.4, [[61, 0.5, 1.6], [146, 0.3, 2.4], [233, 0.2, 3.4]], 0.6, 500), 0.42, 0.1])); await breathe();
  shots.keeperLow = some(3, () => dark(throat(r, r.f(0.95, 1.2), (u) => mix(56, 38, u), (u) => 0.5 - 0.3 * u, swell(0.15, 0.5), { size: 2.4, wet: 0.6, breath: 0.3, rasp: 1 }), 520)); await breathe();
  shots.pull = [stack(3.0, 0.92, [thump(1.3, 90, 24, 9, 3), 1.2], [dark(throat(r, 2.8, (u) => mix(30, 88, u ** 1.6), (u) => 0.25 + 0.5 * u, swell(0.1, 0.75), { size: 1.9, wet: 0.95, breath: 0.6, rasp: 0.7 }), 1100), 0.85, 0.15], [splash(r, 1.8), 0.6, 0.05])];
  shots.snuff = some(3, () => { const c = len(0.5), f = new Svf(2600, 0.9); for (let i = 0; i < c.length; i++) { const t = i / RATE; if (!(i & 63)) f.set(mix(3600, 900, Math.min(1, t * 3))); f.run(white(r) * Math.exp(-t * 9) * ss(0, 0.01, t) * (0.6 + 0.4 * Math.sin(t * 210))); c[i] = f.band; } return peak(c, 0.7); });
  shots.smash = some(3, () => stack(0.9, 0.85, [shards(r, 0.75, 26, [1900, 6200]), 1], [snap(r, 0.05, 3200, 110), 0.7])); shots.valve = some(3, () => stack(0.9, 0.8, [throat(r, 0.8, (u) => mix(190, 240, Math.sin(u * 9) * 0.5 + 0.5), () => 0.2, swell(0.1, 0.3), { size: 0.7, wet: 0, breath: 0.1, rasp: 1.2 }), 0.5], [grind(r, 0.8), 0.7])); await breathe();
  shots.take = some(3, () => stack(0.5, 0.7, [breath(0.3, 700, 1300), 0.7], [struck(r, 0.2, [[r.f(900, 1500), 0.3, 26]], 0.7, 2000), 0.35, 0.05], [breath(0.2, 1700, 900), 0.5, 0.18])); shots.drop = some(3, () => stack(0.5, 0.8, [thump(0.3, 170, 66, 40, 16), 1], [struck(r, 0.25, [[r.f(500, 900), 0.4, 22], [r.f(1700, 2300), 0.2, 34]], 0.8, 1900), 0.5]));
  { const over = 0.4, c = len(2.4 + over), a = new Svf(3400, 0.6), b = new Svf(900, 0.9); for (let i = 0; i < c.length; i++) { const w = white(r) * (0.86 + 0.14 * Math.sin(i / RATE * 53) * Math.sin(i / RATE * 7)); const h = a.run(w); b.run(w); c[i] = a.band * 0.6 + h * 0.25 + b.band * 0.25; } loops.steam = peak(loop(c, over), 0.6); } await breathe();
  { const over = 0.5, c = len(3.4 + over), a = new Svf(620, 0.8), b = new Svf(2600, 0.7); let g = 0.6, to = 0.6; for (let i = 0; i < c.length; i++) { if (!(i & 1023)) to = r.f(0.45, 1); g += (to - g) * 0.0009; const w = white(r); a.run(w); b.run(w); c[i] = (a.low * 0.7 + a.band * 0.5 + b.band * 0.3) * g; } for (let k = 0; k < 230; k++) { const at = Math.floor(r.next() * (c.length - 1500)), hz = r.f(300, 1400), n = Math.floor(r.f(0.012, 0.05) * RATE); let ph = 0; for (let i = 0; i < n; i++) { ph += hz * (1 + 0.4 * i / n) / RATE; c[at + i]! += Math.sin(ph * TAU) * 0.13 * Math.exp(-4 * i / n) * clamp(i / 30); } } loops.pour = peak(loop(c, over), 0.6); }
  shots.whet = some(3, () => stack(0.6, 0.62, [whet(r, r.f(0.30, 0.36)), 1], [struck(r, 0.5, [[r.f(2900, 3300), 0.3, 9], [r.f(4700, 5200), 0.2, 13]], 0.1, 5000), 0.35, 0.24])); shots.keen = [stack(1.0, 0.6, [struck(r, 0.95, [[2350, 0.5, 5], [3720, 0.4, 6.5], [5630, 0.25, 9]], 0.1, 5000), 1])];
  shots.cork = [stack(0.2, 0.6, [thump(0.14, 620, 240, 60, 34), 1], [snap(r, 0.05, 2400, 130), 0.4])]; shots.gulp = some(3, () => stack(0.3, 0.6, [thump(0.2, r.f(230, 260), 120, 22, 20), 1], [squelch(r, 0.16), 0.3, 0.05])); shots.carve = some(4, () => stack(0.5, 0.8, [rip(r, r.f(0.24, 0.32)), 0.8], [squelch(r, 0.3), 0.6, 0.03], [thump(0.2, 190, 80, 30, 18), 0.35])); await breathe();
  shots.flash = [stack(1.6, 0.92, [snap(r, 0.16, 3600, 26), 1], [thump(0.5, 240, 60, 26, 9), 0.7], [struck(r, 1.5, [[1870, 0.4, 3.2], [2810, 0.35, 3.8], [4230, 0.3, 4.6], [6310, 0.2, 6]], 0.2, 4200), 0.55, 0.02])];
  const drum = (g: number, at: number): [Clip, number, number] => [stack(0.9, 1, [thump(0.85, 128, 52, 20, 5), 1], [snap(r, 0.08, 700, 60), 0.35]), g, at];
  shots.hunt = [stack(3.6, 0.8, drum(1, 0), drum(0.6, 0.28), drum(1, 0.56), [horn(r, [[0, 0.5, 146.8], [0.56, 1.5, 220]], 2.6), 0.85, 0.56], drum(0.9, 1.68))]; await breathe();
  shots.won = [stack(5.0, 0.85, drum(1, 0), [horn(r, [[0, 0.32, 220], [0.38, 0.32, 293.7], [0.76, 0.32, 329.6], [1.14, 2.0, 440]], 3.7), 0.8, 0], [horn(r, [[0, 0.7, 146.8], [0.76, 0.32, 164.8], [1.14, 2.0, 220]], 3.7), 0.6, 0], drum(0.8, 0.38), drum(0.8, 0.76), drum(1.1, 1.14), drum(0.5, 1.5), drum(0.5, 1.68), drum(1.1, 1.86), [struck(r, 2.4, [[880, 0.3, 1.6], [1320, 0.22, 2.1], [2640, 0.12, 3]], 0.05, 3000), 0.35, 1.14])]; await breathe();
  return { shots, loops, hall: room(r, 2.7, 0.30, [0.013, 0.021, 0.031, 0.044, 0.061, 0.083]) };
}
