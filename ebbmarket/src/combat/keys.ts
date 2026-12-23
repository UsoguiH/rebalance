import { clamp } from '../player/motion';

/** A pose is a handful of named numbers; a move is a few poses with times. */
export type Pose<C extends string> = Record<C, number>;
export type Key<C extends string> = [t: number, change: Partial<Pose<C>>];

export class Track<C extends string> {
  private t: number[]; private v: number[][]; private m: number[][]; readonly end: number;
  /** Each key says how it differs from `base`. The first key is wherever the body happens to be. */
  constructor(private names: readonly C[], base: Pose<C>, keys: Key<C>[]) {
    this.t = [0, ...keys.map((k) => k[0])]; this.end = this.t[this.t.length - 1]!;
    this.v = [names.map(() => 0), ...keys.map(([, c]) => names.map((n) => c[n] ?? base[n]))]; this.m = [];
  }
  start(from: Pose<C>) { this.v[0] = this.names.map((n) => from[n]); this.slopes(); return this; }
  /** Slopes that never overshoot, so a held pose stays held and a strike stays sharp. */
  private slopes() {
    const { t, v } = this, n = t.length;
    this.m = v.map((_, i) => this.names.map((_, c) => { if (!i || i === n - 1) return 0; const a = (v[i]![c]! - v[i - 1]![c]!) / (t[i]! - t[i - 1]!), b = (v[i + 1]![c]! - v[i]![c]!) / (t[i + 1]! - t[i]!); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); }));
  }
  at(time: number, out: Pose<C>) {
    const { t, v, m } = this; let i = 0; while (i < t.length - 2 && time >= t[i + 1]!) i++;
    const h = t[i + 1]! - t[i]!, u = clamp((time - t[i]!) / h), u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
    this.names.forEach((n, k) => { out[n] = a * v[i]![k]! + b * h * m[i]![k]! + c * v[i + 1]![k]! + d * h * m[i + 1]![k]!; });
  }
}
