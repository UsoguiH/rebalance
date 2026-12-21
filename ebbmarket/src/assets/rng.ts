/** Small seeded generator (mulberry32), so that the street is identical on every load. */
export class Rng {
  constructor(private s: number) {}
  next(): number {
    this.s = (this.s + 0x6d2b79f5) | 0;
    let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  f(a = 0, b = 1) { return a + (b - a) * this.next(); }
  /** Symmetric jitter in [-a, a]. */
  j(a: number) { return (this.next() * 2 - 1) * a; }
  i(a: number, b: number) { return Math.floor(this.f(a, b + 1)); }
  chance(p: number) { return this.next() < p; }
  pick<T>(a: readonly T[]): T { return a[Math.floor(this.next() * a.length)]!; }
}
