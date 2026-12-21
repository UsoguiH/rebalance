import { grey } from '../assets/builder';
import { L } from '../render/layers';
import type { Kit } from './kit';
import { BASIN_Y, centre, frame, groundHeight, KERB, LEFT, pool, RIGHT, rut, S_MAX, S_MIN, toWorld } from './street';
import type { Builder, V3 } from '../assets/builder';

/** Road surface. Blend = how many cobbles show through the dirt; wear channel = how damp the spot is. */
export function buildRoad(b: Builder) {
  const t0 = -3.5, t1 = KERB + 0.06;
  const strip = (s0: number, s1: number, ds: number, dt: number) => {
    const ns = Math.round((s1 - s0) / ds), nt = Math.round((t1 - t0) / dt), ids: number[][] = [];
    b.mat(L.dirt);
    for (let i = 0; i <= ns; i++) {
      const s = s0 + (i / ns) * (s1 - s0), row: number[] = [];
      for (let j = 0; j <= nt; j++) {
        const t = t0 + (j / nt) * (t1 - t0), [x, z] = toWorld(s, t), e = 0.06, h = groundHeight(s, t);
        const nx = (groundHeight(s, t - e) - groundHeight(s, t + e)) / (2 * e), nz = -(groundHeight(s - e, t) - groundHeight(s + e, t)) / (2 * e);
        const edge = Math.min(t - t0, t1 - t), r = rut(s, t);
        b.p.mix = Math.max(0, Math.min(1, 0.36 + 0.30 * Math.sin(s * 0.37 + 0.6) * Math.cos(t * 0.8) + 0.16 * r - 0.38 * Math.exp(-edge / 0.35)));
        row.push(b.v(x, h, z, nx, 1, nz, x, -z, Math.min(1, pool(s, t) * 1.5 + 0.34 * r), 0.62 + 0.38 * Math.min(1, edge / 0.4)));
      }
      ids.push(row);
    }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) b.quad(ids[i]![j]!, ids[i]![j + 1]!, ids[i + 1]![j + 1]!, ids[i + 1]![j]!);
  };
  strip(S_MIN - 6, 38, 0.24, 0.2);
  strip(38, S_MAX + 24, 1, 0.4);
}

/** Raised stone walk on the right, quay slabs on the left, and the sea wall dropping to the basin. */
export function buildEdges(kitAt: (s: number, detail?: number) => Kit) {
  for (let s = S_MIN - 5; s < S_MAX; s += 0.86) {
    const k = kitAt(s, s > 40 ? 0.4 : 1), { b, r } = k;
    k.at(frame(s, 0), () => {
      // Kerb stones, then two courses of paving. Every slab has settled its own way.
      b.mat(L.stone, grey(r.f(0.84, 1.02)), { mix: 0 }).box(0.24, 0.26, 0.82 + r.j(0.02), { x: KERB + 0.1 + r.j(0.012), y: 0.0 + r.j(0.01), z: r.j(0.01), rz: r.j(0.02), rx: r.j(0.008), bevel: 0.03, grain: 'z' });
      for (let i = 0; i < 2; i++) { const w = (RIGHT - KERB - 0.2) / 2; b.mat(L.stone, grey(r.f(0.78, 1.04))).box(w + 0.1 * (i ? 1 : 0), 0.12, 0.84, { x: KERB + 0.24 + w * (i + 0.5) + (i ? 0.05 : 0), y: 0.065 + r.j(0.007), z: r.j(0.008) + (i ? 0.3 : 0), rz: r.j(0.012), rx: r.j(0.01), bevel: 0.022, grain: 'z' }); }
      if (s < 92) for (let i = 0; i < 3; i++) { if (r.chance(0.02)) continue; b.mat(L.stone, grey(r.f(0.76, 1.0))).box(1.0, 0.2, 0.84, { x: -3.9 - i * 1.02, y: -0.035 + r.j(0.009), z: r.j(0.008) + i * 0.27, rz: r.j(0.008), rx: r.j(0.007), bevel: 0.026, grain: 'z' }); }
      b.mat(L.dirt, grey(0.45)).face([[-7, -0.02, 0.5], [-3.3, -0.02, 0.5], [-3.3, -0.02, -0.5], [-7, -0.02, -0.5]], [0, 1, 0]);
      // Bedding under the walk, and under doorways and alleys behind it.
      b.mat(L.dirt, grey(0.5)).face([[KERB, 0.02, 0.5], [RIGHT + 9, 0.02, 0.5], [RIGHT + 9, 0.02, -0.5], [KERB, 0.02, -0.5]], [0, 1, 0]);
    });
  }
  // Sea wall: bleached above high water, black-green weed below.
  for (let s = S_MIN - 20; s < S_MAX + 20; s += 4) {
    const k = kitAt(Math.min(S_MAX - 1, Math.max(S_MIN, s)), 1), { b } = k, a = toWorld(s, -LEFT - 0.42), c = toWorld(s + 4, -LEFT - 0.42);
    const rows = [0.1, -0.9, -2.2, -3.2, -6.5, -10, BASIN_Y - 1], tint = (y: number): V3 => (y > -1.5 ? [1.05, 1, 0.92] : y > -2.6 ? [1.15, 1.12, 1.05] : [0.34, 0.38, 0.28]);
    for (let i = 0; i < rows.length - 1; i++) {
      const y0 = rows[i]!, y1 = rows[i + 1]!, ids: number[] = [];
      b.mat(L.stone);
      for (const [p, y, u] of [[a, y0, s], [a, y1, s], [c, y1, s + 4], [c, y0, s + 4]] as const) { b.tint = tint(y); ids.push(b.v(p[0], y, p[1], -1, 0.05, 0, u, y, 0, 0.9)); }
      b.quad(ids[0]!, ids[1]!, ids[2]!, ids[3]!);
    }
  }
  void centre;
}
