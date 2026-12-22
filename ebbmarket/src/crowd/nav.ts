import { toStreet, type Collider } from '../world/collide';
import { groundHeight, toWorld } from '../world/street';

const S0 = -10, S1 = 62, T0 = -6.2, T1 = 3.6, CELL = 0.24, NS = Math.ceil((S1 - S0) / CELL), NT = Math.ceil((T1 - T0) / CELL);
export type Way = [number, number][];

/** Finds ways through the street. Works along and across the road, so the bend needs no special care. */
export class Nav {
  private cost = new Float32Array(NS * NT);
  private g = new Float32Array(NS * NT);
  private from = new Int32Array(NS * NT);
  private seen = new Int32Array(NS * NT);
  private run = 0;
  constructor(private world: Collider, standing: [number, number][]) {
    for (let j = 0; j < NT; j++) for (let i = 0; i < NS; i++) {
      const s = S0 + (i + 0.5) * CELL, t = T0 + (j + 0.5) * CELL, [x, z] = toWorld(s, t), c = world.clearance(x, z);
      let k = c < 0.30 ? 0 : 1 + 1.6 * Math.max(0, 0.75 - c) + (t < -3.4 ? 1.2 : 0);
      if (k) for (const [a, b] of standing) { const d = Math.hypot(a - s, b - t); if (d < 0.5) k = 0; else if (d < 1.1) k += 2.2 * (1.1 - d); if (!k) break; }
      // Nobody wades if they can walk round.
      if (k && t > -3.2 && t < 2.6 && groundHeight(s, t) < -0.02) k += 1.1;
      this.cost[i + j * NS] = k;
    }
  }
  private near(s: number, t: number): number {
    const i0 = Math.max(0, Math.min(NS - 1, Math.floor((s - S0) / CELL))), j0 = Math.max(0, Math.min(NT - 1, Math.floor((t - T0) / CELL)));
    for (let r = 0; r < 14; r++) { let best = -1, bd = 1e9; for (let j = Math.max(0, j0 - r); j <= Math.min(NT - 1, j0 + r); j++) for (let i = Math.max(0, i0 - r); i <= Math.min(NS - 1, i0 + r); i++) { if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r || !this.cost[i + j * NS]) continue; const d = (i - i0) ** 2 + (j - j0) ** 2; if (d < bd) { bd = d; best = i + j * NS; } } if (best >= 0) return best; }
    return -1;
  }
  open(s: number, t: number, r = 0.28): boolean { const [x, z] = toWorld(s, t); return this.world.clearance(x, z) >= r; }
  private clear(a: [number, number], b: [number, number]): boolean {
    const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.2);
    for (let k = 0; k <= n; k++) { const s = a[0] + ((b[0] - a[0]) * k) / n, t = a[1] + ((b[1] - a[1]) * k) / n, i = Math.floor((s - S0) / CELL), j = Math.floor((t - T0) / CELL), c = this.cost[i + j * NS] ?? 0; if (!c || c > 2.6) return false; }
    return true;
  }
  /** Points to walk through, in the world. `lane` is the side of the road this person favours. */
  way(x0: number, z0: number, s1: number, t1: number, lane: number): Way | null {
    const [s0, t0] = toStreet(x0, z0), a = this.near(s0, t0), b = this.near(s1, t1);
    if (a < 0 || b < 0) return null;
    const run = ++this.run, { cost, g, from, seen } = this, heap: [number, number][] = [], bi = b % NS, bj = (b / NS) | 0;
    const h = (c: number) => { const di = Math.abs((c % NS) - bi), dj = Math.abs(((c / NS) | 0) - bj); return Math.max(di, dj) + 0.414 * Math.min(di, dj); };
    const push = (f: number, c: number) => { let k = heap.push([f, c]) - 1; while (k > 0) { const q = (k - 1) >> 1; if (heap[q]![0] <= heap[k]![0]) break; [heap[q], heap[k]] = [heap[k]!, heap[q]!]; k = q; } };
    const pop = () => { const top = heap[0]!, last = heap.pop()!; if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = k * 2 + 1; if (l >= heap.length) break; const m = l + 1 < heap.length && heap[l + 1]![0] < heap[l]![0] ? l + 1 : l; if (heap[k]![0] <= heap[m]![0]) break; [heap[m], heap[k]] = [heap[k]!, heap[m]!]; k = m; } } return top; };
    g[a] = 0; from[a] = -1; seen[a] = run; push(h(a), a);
    let found = false;
    for (let guard = 0; heap.length && guard < 30000; guard++) {
      const [f, c] = pop(); if (f > g[c]! + h(c) + 1e-3) continue;
      if (c === b) { found = true; break; }
      const i = c % NS, j = (c / NS) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ni = i + di, nj = j + dj; if ((!di && !dj) || ni < 0 || nj < 0 || ni >= NS || nj >= NT) continue;
        const n = ni + nj * NS, k = cost[n]!; if (!k || (di && dj && (!cost[i + nj * NS] || !cost[ni + j * NS]))) continue;
        const t = T0 + (nj + 0.5) * CELL, v = g[c]! + (di && dj ? 1.414 : 1) * (k + 0.16 * Math.abs(t - lane));
        if (seen[n] !== run || v < g[n]! - 1e-4) { seen[n] = run; g[n] = v; from[n] = c; push(v + h(n), n); }
      }
    }
    if (!found) return null;
    const raw: Way = [];
    for (let c = b; c >= 0; c = from[c]!) raw.push([S0 + ((c % NS) + 0.5) * CELL, T0 + (((c / NS) | 0) + 0.5) * CELL]);
    raw.reverse();
    // Pull the string tight where nothing is in the way, then round the corners off.
    const out: Way = [[s0, t0]]; let k = 0;
    while (k < raw.length - 1) { let m = Math.min(raw.length - 1, k + 16); while (m > k + 1 && !this.clear(raw[k]!, raw[m]!)) m--; out.push(raw[m]!); k = m; }
    for (let r = 0; r < 2; r++) for (let i = 1; i < out.length - 1; i++) { const p = out[i - 1]!, q = out[i]!, n = out[i + 1]!, m: [number, number] = [(p[0] + 2 * q[0] + n[0]) / 4, (p[1] + 2 * q[1] + n[1]) / 4]; if (this.clear(p, m) && this.clear(m, n)) out[i] = m; }
    return out.map(([s, t]) => toWorld(s, t));
  }
}
