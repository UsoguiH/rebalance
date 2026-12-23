import { Rng } from '../assets/rng';

/** Every noise in the street, worked out as plain numbers. No recordings. */
export const RATE = 32000;
const TAU = Math.PI * 2;
export type Clip = Float32Array<ArrayBuffer>;
export const len = (s: number) => new Float32Array(Math.round(s * RATE)) as Clip;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ss = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/** State-variable filter, one sample at a time. */
export class Svf {
  low = 0; band = 0; private f = 0; private q = 1;
  constructor(hz: number, q: number) { this.set(hz, q); }
  set(hz: number, q = 1 / this.q) { this.f = 2 * Math.sin(Math.PI * Math.min(0.24, hz / RATE / 2)); this.q = 1 / q; }
  run(x: number) { let h = 0; for (let k = 0; k < 2; k++) { this.low += this.f * this.band; h = x - this.low - this.q * this.band; this.band += this.f * h; } return h; }
}
export const peak = (c: Clip, to: number) => { let m = 1e-9; for (const v of c) m = Math.max(m, Math.abs(v)); for (let i = 0; i < c.length; i++) c[i]! *= to / m; return c; };
/** Crossfades the tail into the head so that a loop has no seam. */
export const loop = (c: Clip, over: number): Clip => { const n = Math.round(over * RATE), out = c.slice(0, c.length - n) as Clip; for (let i = 0; i < n; i++) { const t = i / n; out[i] = c[i]! * Math.sqrt(t) + c[c.length - n + i]! * Math.sqrt(1 - t); } return out; };
export const fades = (c: Clip, a = 0.002, b = 0.01) => { const n = a * RATE, m = b * RATE; for (let i = 0; i < c.length; i++) c[i]! *= Math.min(1, i / n, (c.length - 1 - i) / m); return c; };

/** Pink-ish noise, the raw stuff of wind and water. */
export function noise(r: Rng, s: number, over = 0.5): Clip {
  const c = len(s + over); let a = 0, b = 0, d = 0;
  for (let i = 0; i < c.length; i++) { const w = r.next() * 2 - 1; a = 0.997 * a + 0.030 * w; b = 0.963 * b + 0.075 * w; d = 0.57 * d + 0.26 * w; c[i] = a + b + d + 0.05 * w; }
  return peak(loop(c, over), 0.8);
}

export interface Say { t: number; dur: number; f0: number; f1: number; vowel: number[]; to: number[]; amp: number; breath: number }
/** Mouth shapes: first three resonances of a handful of vowels. */
export const VOWEL = [[730, 1090, 2440], [530, 1840, 2480], [390, 1990, 2550], [570, 840, 2410], [440, 1020, 2240], [660, 1720, 2410], [490, 1350, 1690], [300, 870, 2240]];
/** A throat and a mouth. Good enough to be somebody talking on the far side of the street, and never a word. */
export function speak(out: Clip, list: Say[], size: number, r: Rng) {
  for (const s of list) {
    const from = Math.floor(s.t * RATE), n = Math.floor(s.dur * RATE), F = [0, 1, 2].map((k) => new Svf(s.vowel[k]! * size, 5 + k * 3)); let ph = r.next(), jit = 0, lp = 0;
    for (let i = 0; i < n && from + i < out.length; i++) {
      const u = i / n; if ((i & 63) === 0) { jit = jit * 0.8 + (r.next() - 0.5) * 0.02; F.forEach((f, k) => f.set((s.vowel[k]! + (s.to[k]! - s.vowel[k]!) * ss(0.15, 0.85, u)) * size)); }
      const f = (s.f0 + (s.f1 - s.f0) * u) * (1 + jit + 0.012 * Math.sin(i * TAU * 5.3 / RATE)); ph += f / RATE; ph -= Math.floor(ph);
      // Rounded saw for the voice, a little air on top.
      const g = (ph < 0.62 ? Math.sin(Math.PI * ph / 0.62) ** 2 : 0) - 0.31; lp += (g - lp) * 0.5; const x = lp + (r.next() - 0.5) * s.breath;
      F[0]!.run(x); F[1]!.run(x); F[2]!.run(x);
      out[from + i]! += (F[0]!.band * 1.0 + F[1]!.band * 0.55 + F[2]!.band * 0.25) * s.amp * ss(0, 0.18, u) * ss(1, 0.62, u);
    }
  }
}
export const hiss = (out: Clip, t: number, dur: number, hz: number, amp: number, r: Rng) => { const f = new Svf(hz, 1.6), a = Math.floor(t * RATE), n = Math.floor(dur * RATE); for (let i = 0; i < n && a + i < out.length; i++) { f.run(r.next() * 2 - 1); out[a + i]! += f.band * amp * Math.sin(Math.PI * i / n) ** 1.5; } };

/** Somebody talking to somebody, with pauses to listen. */
export function chatter(r: Rng, s: number, pitch: number, size: number): Clip {
  const over = 0.6, c = len(s + over), list: Say[] = []; let t = r.f(0, 0.4);
  while (t < s + over - 0.4) {
    const n = r.i(3, 11), base = pitch * r.f(0.92, 1.12), up = r.f(0.98, 1.22), last = t + n * 0.17;
    for (let k = 0; k < n; k++) { const d = r.f(0.09, 0.20) * (k === n - 1 ? 1.6 : 1), p = k / n, f = base * (up - (up - 0.86) * p) * r.f(0.95, 1.06); if (r.chance(0.35)) hiss(c, t - 0.02, 0.05, r.f(2200, 5200), 0.10, r); list.push({ t, dur: d * 1.15, f0: f, f1: f * r.f(0.92, 1.05), vowel: r.pick(VOWEL), to: r.pick(VOWEL), amp: r.f(0.55, 1) * (r.chance(0.3) ? 1.25 : 1), breath: 0.10 }); t += d; }
    t = Math.max(t, last) + (r.chance(0.35) ? r.f(0.9, 2.2) : r.f(0.18, 0.6));
  }
  speak(c, list, size, r); return peak(loop(c, over), 0.7);
}
/** Many people at once, a long way off. */
export function murmur(r: Rng, s: number): Clip {
  const parts = Array.from({ length: 7 }, (_, i) => chatter(r, s, i % 2 ? r.f(165, 235) : r.f(92, 140), i % 2 ? r.f(1.08, 1.2) : r.f(0.92, 1.04))), n = Math.min(...parts.map((p) => p.length)), c = new Float32Array(n) as Clip; const f = new Svf(1500, 0.7);
  for (let i = 0; i < n; i++) { let x = 0; for (const p of parts) x += p[i]!; f.run(x); c[i] = f.low; }
  return peak(c, 0.7);
}
/** A stallholder's cry: two or three long notes and a drop. Tune only, no words. */
export function hawk(r: Rng, pitch: number, size: number): Clip {
  const c = len(1.9), n = r.i(2, 4), tune = r.pick([[1, 1.26, 1], [1.12, 1.34, 0.9], [1, 1, 1.5], [1.33, 1.12, 0.84]]), list: Say[] = []; let t = 0.02;
  for (let k = 0; k < n; k++) { const d = k === n - 1 ? r.f(0.5, 0.75) : r.f(0.18, 0.36), f = pitch * 1.45 * tune[k % 3]!; list.push({ t, dur: d, f0: f, f1: f * (k === n - 1 ? 0.88 : 1.03), vowel: r.pick([VOWEL[0]!, VOWEL[3]!, VOWEL[5]!]), to: r.pick(VOWEL), amp: 1, breath: 0.05 }); t += d * 0.92; }
  speak(c, list, size, r); return peak(fades(c), 0.8);
}
export function laugh(r: Rng, pitch: number, size: number): Clip {
  const c = len(1.3), n = r.i(3, 6), list: Say[] = []; let t = 0.02;
  for (let k = 0; k < n; k++) { const f = pitch * (1.5 - 0.10 * k) * r.f(0.96, 1.05); hiss(c, t - 0.01, 0.06, 1400, 0.12, r); list.push({ t: t + 0.03, dur: 0.12, f0: f * 1.05, f1: f * 0.9, vowel: VOWEL[0]!, to: VOWEL[6]!, amp: 1 - k * 0.12, breath: 0.35 }); t += r.f(0.15, 0.20); }
  speak(c, list, size, r); return peak(fades(c), 0.8);
}

export type Ground = 'cobble' | 'dirt' | 'wet' | 'flags';
/** A boot landing: heel, then the sole rolling down, then what it leaves behind. */
export function footstep(r: Rng, g: Ground): Clip {
  const c = len(g === 'wet' ? 0.42 : 0.30), body = new Svf(g === 'dirt' ? r.f(110, 150) : r.f(150, 230), 2.2), click = new Svf(g === 'flags' ? r.f(1500, 2100) : r.f(900, 1500), 2.4), grit = new Svf(r.f(2800, 4600), 0.9), roll = r.f(0.055, 0.085);
  for (let i = 0; i < c.length; i++) {
    const t = i / RATE, w = r.next() * 2 - 1, u = t - roll, heel = Math.exp(-t * 95) * ss(0, 0.0012, t), sole = u > 0 ? Math.exp(-u * 46) * ss(0, 0.010, u) : 0;
    body.run(w * (heel * 1.6 + sole * 0.9)); click.run(w * (heel + sole * 0.35)); grit.run(w * (r.next() < (g === 'dirt' ? 0.20 : 0.11) ? 1 : 0.06) * (sole * 0.8 + heel * 0.2 + 0.35 * Math.exp(-t * 16) * ss(0.01, 0.05, t)));
    c[i] = body.low * (g === 'dirt' ? 2.6 : 1.9) + click.band * (g === 'dirt' ? 0.10 : g === 'flags' ? 0.75 : 0.55) + grit.band * (g === 'dirt' ? 0.75 : 0.42);
  }
  if (g === 'wet') { const s = splash(r, 0.4); for (let i = 0; i < c.length; i++) c[i] = c[i]! * 0.6 + (s[i] ?? 0) * 0.9; }
  return peak(fades(c, 0.0005, 0.03), 0.8);
}
/** Water thrown and falling back: a burst of air bubbles, each a tiny rising chirp. */
export function splash(r: Rng, s: number): Clip {
  const c = len(s), f = new Svf(1900, 0.8);
  for (let i = 0; i < c.length; i++) { const t = i / RATE; f.run((r.next() * 2 - 1) * Math.exp(-t * 17) * ss(0, 0.006, t)); c[i] = f.band * 0.42; }
  for (let k = 0; k < s * 46; k++) { const at = r.next() ** 1.6 * s * 0.8, hz = r.f(500, 2300), d = r.f(0.012, 0.045), a = Math.floor(at * RATE), n = Math.floor(d * RATE), amp = r.f(0.05, 0.22) * (1 - at / s); let ph = 0; for (let i = 0; i < n && a + i < c.length; i++) { ph += hz * (1 + 0.35 * i / n) / RATE; c[a + i]! += Math.sin(ph * TAU) * amp * Math.exp(-4 * i / n) * Math.min(1, i / 30); } }
  return peak(fades(c, 0.001, 0.05), 0.75);
}
/** Cloth on cloth, or a coat hem swinging. */
export function rustle(r: Rng, s: number): Clip { const c = len(s), f = new Svf(r.f(1500, 2600), 0.7); let g = 0; for (let i = 0; i < c.length; i++) { const t = i / c.length; if ((i & 255) === 0) g = r.f(0.35, 1); f.run((r.next() * 2 - 1) * g); c[i] = f.band * Math.sin(Math.PI * t) ** 1.6; } return peak(c, 0.6); }
export function flap(r: Rng): Clip { const c = len(0.55), f = new Svf(380, 0.9); const hits = [0.01, r.f(0.12, 0.18), r.f(0.26, 0.36)]; for (let i = 0; i < c.length; i++) { const t = i / RATE; let e = 0; hits.forEach((h, k) => { const u = t - h; if (u > 0) e += Math.exp(-u * 34) * ss(0, 0.006, u) * (1 - k * 0.25); }); f.run((r.next() * 2 - 1) * e); c[i] = f.low + f.band * 0.5; } return peak(fades(c), 0.7); }
export function sweep(r: Rng): Clip { const c = len(0.55), f = new Svf(2600, 0.8); let g = 0; for (let i = 0; i < c.length; i++) { const t = i / c.length; if ((i & 63) === 0) g = r.f(0.25, 1); f.set(2100 + 1500 * t); f.run((r.next() * 2 - 1) * g); c[i] = f.band * ss(0, 0.25, t) * ss(1, 0.45, t); } return peak(c, 0.6); }

/** Struck things: a handful of ringing partials and the knock that started them. */
export function struck(r: Rng, s: number, parts: [number, number, number][], knock: number, hz: number): Clip {
  const c = len(s), f = new Svf(hz, 1.4);
  for (let i = 0; i < c.length; i++) { const t = i / RATE; f.run((r.next() * 2 - 1) * Math.exp(-t * 160)); let x = f.band * knock; for (const [w, a, d] of parts) x += Math.sin(t * w * TAU) * a * Math.exp(-t * d); c[i] = x * ss(0, 0.0006, t); }
  return peak(fades(c, 0.0004, Math.min(0.3, s * 0.3)), 0.8);
}
export const knock = (r: Rng) => { const b = r.f(520, 700); return struck(r, 0.22, [[b, 0.5, 48], [b * 1.72, 0.32, 62], [b * 2.9, 0.16, 90], [b * 0.42, 0.5, 40]], 1.0, 1700); };
export const clink = (r: Rng) => { const b = r.f(1700, 2700); return struck(r, 0.42, [[b, 0.35, 15], [b * 1.51, 0.28, 20], [b * 2.33, 0.2, 30], [b * 3.4, 0.1, 44]], 0.4, 4200); };
export function dice(r: Rng): Clip { const c = len(0.75); let t = 0.0; for (let k = 0; k < 9; k++) { const h = struck(r, 0.05, [[r.f(1500, 2600), 0.3, 120], [r.f(700, 1000), 0.4, 90]], 1, 2600), a = Math.floor(t * RATE); for (let i = 0; i < h.length && a + i < c.length; i++) c[a + i]! += h[i]! * (1 - k * 0.09); t += r.f(0.03, 0.10); } return peak(fades(c), 0.7); }
/** Harbour bell: hum, prime, minor third, fifth, octave, each splitting very slightly so that it beats. */
export function bell(r: Rng, hz: number): Clip {
  const c = len(6.5), P = [[0.5, 0.40, 0.42], [1, 0.62, 0.62], [1.19, 0.42, 0.85], [1.5, 0.26, 1.2], [2, 0.42, 1.1], [2.51, 0.16, 1.9], [2.66, 0.14, 2.2], [3.01, 0.13, 2.6], [4.12, 0.08, 3.8], [5.4, 0.05, 6]] as const, f = new Svf(hz * 6, 1.2), ph = P.map(() => r.next() * TAU);
  for (let i = 0; i < c.length; i++) { const t = i / RATE; f.run((r.next() * 2 - 1) * Math.exp(-t * 90)); let x = f.band * 0.35; P.forEach(([m, a, d], k) => { x += a * Math.exp(-t * d) * (Math.sin(TAU * hz * m * t + ph[k]!) + 0.55 * Math.sin(TAU * (hz * m + 0.55 + 0.2 * k) * t)); }); c[i] = x * ss(0, 0.002, t); }
  return peak(fades(c, 0.001, 1.2), 0.8);
}
/** Gull: a run of falling, cracked cries. */
export function gull(r: Rng): Clip {
  const n = r.pick([1, 1, 3, 5]), long = n === 1, c = len(long ? 0.95 : 0.25 + n * 0.24); let t0 = 0.02;
  for (let k = 0; k < n; k++) {
    const d = long ? 0.8 : r.f(0.15, 0.20), a = Math.floor(t0 * RATE), m = Math.floor(d * RATE), hi = r.f(1150, 1450) * (long ? 1.05 : 1 - 0.03 * k); let ph = 0, q = 0;
    for (let i = 0; i < m && a + i < c.length; i++) { const u = i / m, f = hi * (0.72 + 0.42 * ss(0, 0.18, u) - 0.38 * ss(0.3, 1, u)) * (1 + 0.012 * Math.sin(i * TAU * 27 / RATE)); ph += f / RATE; q += (r.next() - 0.5 - q) * 0.4; const x = Math.sin(TAU * ph) * 0.6 + Math.sin(TAU * 2 * ph + 0.6) * 0.42 + Math.sin(TAU * 3 * ph) * 0.24 + Math.sin(TAU * 1.5 * ph) * 0.14 * ss(0.4, 0.8, u) + q * 0.5; c[a + i]! += x * ss(0, 0.10, u) * ss(1, 0.60, u) * (1 - 0.06 * k); }
    t0 += d + r.f(0.03, 0.07);
  }
  return peak(fades(c), 0.7);
}
/** Coals: a low breath with cracks scattered through it. */
export function fire(r: Rng, s: number): Clip {
  const c = noise(r, s, 0.4), f = new Svf(420, 0.7); for (let i = 0; i < c.length; i++) { f.run(c[i]!); c[i] = f.low * 0.34; }
  for (let k = 0; k < s * 9; k++) { const a = Math.floor(r.next() * (c.length - 1600)), hz = r.f(1400, 5200), amp = r.next() ** 3 * 0.8 + 0.05, g = new Svf(hz, 1.6), d = r.f(120, 700); for (let i = 0; i < 900; i++) { g.run((r.next() * 2 - 1) * Math.exp(-i / d * 5)); c[a + i]! += g.band * amp; } }
  return peak(c, 0.7);
}
/** Water moving against the quay wall. */
export function lap(r: Rng, s: number): Clip {
  const over = 0.8, c = len(s + over), f = new Svf(620, 0.8), k = [r.f(0, 6), r.f(0, 6), r.f(0, 6)];
  for (let i = 0; i < c.length; i++) { const t = i / RATE, e = 0.16 + 0.84 * Math.max(0, 0.6 * Math.sin(t * 1.9 + k[0]!) + 0.4 * Math.sin(t * 3.1 + k[1]!)) ** 1.6; if ((i & 63) === 0) f.set(420 + 640 * e); f.run((r.next() * 2 - 1) * e); c[i] = f.low * 0.7 + f.band * 0.15; }
  for (let j = 0; j < s * 5; j++) { const a = Math.floor(r.next() * (c.length - 3000)), hz = r.f(260, 780), n = Math.floor(r.f(0.03, 0.08) * RATE), amp = r.f(0.04, 0.16); let ph = 0; for (let i = 0; i < n; i++) { ph += hz * (1 + 0.6 * i / n) / RATE; c[a + i]! += Math.sin(ph * TAU) * amp * Math.sin(Math.PI * i / n) ** 2; } }
  return peak(loop(c, over), 0.7);
}
/** A lamp burning: a soft uneven hiss with a flutter in it. */
export function lampHiss(r: Rng, s: number): Clip { const over = 0.4, c = len(s + over), f = new Svf(3100, 0.8); let g = 0.6, to = 0.6; for (let i = 0; i < c.length; i++) { if ((i & 511) === 0) to = r.f(0.35, 1); g += (to - g) * 0.0008; f.run(r.next() * 2 - 1); c[i] = f.band * g * (1 + 0.25 * Math.sin(i * TAU * 11 / RATE)); } return peak(loop(c, over), 0.5); }
/** Timber complaining under load. */
export function creak(r: Rng): Clip { const c = len(0.9), hz = r.f(150, 260), A = new Svf(hz * 3.1, 9), B = new Svf(hz * 5.7, 11); let next = 0; for (let i = 0; i < c.length; i++) { const u = i / c.length; let x = 0; if (i >= next) { x = r.f(0.6, 1); next = i + RATE / (hz * (0.25 + 0.5 * Math.sin(Math.PI * u)) * r.f(0.9, 1.1)); } A.run(x); B.run(x); c[i] = (A.band + B.band * 0.7) * Math.sin(Math.PI * u) ** 1.2; } return peak(fades(c), 0.6); }

/** How a space answers: early slaps from the walls, then a tail that loses its top. */
export function room(r: Rng, s: number, bright: number, early: number[]): [Clip, Clip] {
  const side = () => { const c = len(s); let lp = 0; for (let i = 0; i < c.length; i++) { const t = i / RATE, k = bright * Math.exp(-t * 3.2 / s) + 0.02; lp += ((r.next() * 2 - 1) - lp) * k; c[i] = lp * Math.exp(-6.9 * t / s) * ss(0.004, 0.03, t) * 0.5 / Math.sqrt(k); } for (const e of early) { const a = Math.floor((e * r.f(0.9, 1.1)) * RATE); for (let i = 0; i < 40 && a + i < c.length; i++) c[a + i]! += (r.next() * 2 - 1) * Math.exp(-i / 9) * 0.9 * Math.exp(-e * 14); } let p = 0; for (const v of c) p += v * v; const g = 1 / Math.sqrt(p); for (let i = 0; i < c.length; i++) c[i]! *= g; return c; };
  return [side(), side()];
}

export interface Bank { loops: Record<string, Clip>; shots: Record<string, Clip[]>; rooms: Record<'street' | 'arch', [Clip, Clip]> & { hall?: [Clip, Clip] } }
/** The whole bank, handing the thread back between groups. */
export async function buildBank(breathe: () => Promise<void>): Promise<Bank> {
  const r = new Rng(606), some = (n: number, f: (i: number) => Clip) => Array.from({ length: n }, (_, i) => f(i)), man = () => r.f(96, 142), woman = () => r.f(172, 238);
  const loops: Bank['loops'] = {}, shots: Bank['shots'] = {};
  loops.wind = noise(r, 5); loops.windB = noise(r, 4.3); loops.water = lap(r, 5.5); loops.fire = fire(r, 4); loops.lamp = lampHiss(r, 2.5); await breathe();
  loops.murmur = murmur(r, 5.5); await breathe();
  loops.murmurB = murmur(r, 4.7); await breathe();
  for (let i = 0; i < 4; i++) loops['talk' + i] = chatter(r, 6 + i * 0.7, i % 2 ? woman() : man(), i % 2 ? 1.15 : 0.98); await breathe();
  for (const g of ['cobble', 'dirt', 'wet', 'flags'] as const) shots[g] = some(5, () => footstep(r, g));
  shots.broom = some(3, () => sweep(r)); shots.tap = some(3, () => knock(r)); shots.clink = some(3, () => clink(r)); shots.dice = some(2, () => dice(r)); shots.splash = some(3, () => splash(r, 0.45)); shots.flap = some(3, () => flap(r)); shots.cloth = some(4, () => rustle(r, r.f(0.16, 0.26))); shots.creak = some(3, () => creak(r)); await breathe();
  shots.call = some(6, (i) => hawk(r, i % 2 ? woman() : man(), i % 2 ? 1.14 : 0.98)); shots.laugh = some(4, (i) => laugh(r, i % 2 ? woman() : man(), i % 2 ? 1.14 : 0.98)); shots.gull = some(5, () => gull(r)); await breathe();
  shots.bell = [bell(r, 196)]; shots.buoy = [bell(r, 415)];
  return { loops, shots, rooms: { street: room(r, 0.85, 0.55, [0.021, 0.034, 0.052, 0.071]), arch: room(r, 1.9, 0.42, [0.011, 0.017, 0.026, 0.039, 0.058]) } };
}
