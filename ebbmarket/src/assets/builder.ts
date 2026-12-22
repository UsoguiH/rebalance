import { BufferAttribute, BufferGeometry, Color, Euler, Matrix4, Quaternion, ShapeUtils, Uint32BufferAttribute, Vector2, Vector3 } from 'three';
import { L } from '../render/layers';
import { Rng } from './rng';

export type V3 = [number, number, number];
export type V2 = [number, number];
export interface Place { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number }
export interface BoxOpts extends Place { bevel?: number; grain?: 'x' | 'y' | 'z' }
export interface Paint { l2?: number; mix?: number; ao?: number; wear?: number; wind?: number; em?: number }

const WHITE: V3 = [1, 1, 1];
const linearCache = new Map<string, V3>();
/** Tint that makes a neutral layer (plaster, paint, canvas, ceramic, organic) read as this colour. */
export function hue(hex: string, gain = 1): V3 {
  const key = hex + gain;
  let t = linearCache.get(key);
  if (!t) {
    const c = new Color(hex);
    t = [c.r, c.g, c.b].map((v) => Math.min(1.99, (v / 0.36) * gain)) as V3;
    linearCache.set(key, t);
  }
  return t;
}
export const grey = (v: number): V3 => [v, v, v];

class Grow<T extends Float32Array | Uint8Array | Uint32Array> {
  n = 0;
  constructor(public a: T) {}
  need(k: number) {
    if (this.n + k <= this.a.length) return;
    const b = new (this.a.constructor as new (n: number) => T)(Math.max(this.a.length * 2, this.n + k));
    b.set(this.a as never);
    this.a = b;
  }
}

/**
 * Collects bevelled primitives into one mesh. Each vertex carries its own texture layer, tint, wear,
 * occlusion and wind weight, so a whole street can be drawn with a single material.
 */
export class Builder {
  private P = new Grow(new Float32Array(3072));
  private N = new Grow(new Float32Array(3072));
  private T = new Grow(new Float32Array(2048));
  private C = new Grow(new Uint8Array(4096));
  private D = new Grow(new Uint8Array(4096));
  private E = new Grow(new Float32Array(2048));
  private I = new Grow(new Uint32Array(6144));
  private count = 0;
  private m = new Matrix4();
  private stack: Matrix4[] = [];
  private flip = false;
  layer: number = L.planks;
  tint: V3 = WHITE;
  p: Required<Paint> = { l2: 0, mix: 0, ao: 1, wear: 0, wind: 0, em: 0 };
  /** 1 = full detail, lower = fewer segments and no bevels. */
  constructor(readonly rng = new Rng(1), public q = 1) {}

  get matrix(): Matrix4 { return this.m; }
  get vertexCount() { return this.count; }
  get triangleCount() { return this.I.n / 3; }
  seg(n: number, min = 5) { return Math.max(min, Math.round(n * this.q)); }

  mat(layer: number, tint: V3 = WHITE, p: Paint = {}): this {
    this.layer = layer;
    this.tint = tint;
    this.p = { l2: 0, mix: 0, ao: 1, wear: 0, wind: 0, em: 0, ...p };
    return this;
  }

  push(t: Place | Matrix4): this {
    this.stack.push(this.m.clone());
    this.m.multiply(t instanceof Matrix4 ? t : placeMatrix(t));
    this.flip = this.m.determinant() < 0;
    return this;
  }
  pop(): this {
    this.m.copy(this.stack.pop()!);
    this.flip = this.m.determinant() < 0;
    return this;
  }
  /** Runs `fn` inside a local transform. */
  at(t: Place | Matrix4, fn: () => void): this {
    this.push(t);
    fn();
    return this.pop();
  }

  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, wear = this.p.wear, ao = this.p.ao): number {
    const e = this.m.elements;
    for (const g of [this.P, this.N]) g.need(3);
    for (const g of [this.C, this.D]) g.need(4);
    this.T.need(2);
    this.E.need(2);
    const P = this.P.a, N = this.N.a, i = this.P.n;
    P[i] = e[0]! * x + e[4]! * y + e[8]! * z + e[12]!;
    P[i + 1] = e[1]! * x + e[5]! * y + e[9]! * z + e[13]!;
    P[i + 2] = e[2]! * x + e[6]! * y + e[10]! * z + e[14]!;
    // Good enough for the mild non-uniform scales used here.
    const a = e[0]! * nx + e[4]! * ny + e[8]! * nz, b = e[1]! * nx + e[5]! * ny + e[9]! * nz, c = e[2]! * nx + e[6]! * ny + e[10]! * nz;
    const l = Math.hypot(a, b, c) || 1;
    N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l;
    this.T.a[this.T.n] = u; this.T.a[this.T.n + 1] = v;
    const C = this.C.a, k = this.C.n, t = this.tint;
    C[k] = Math.min(255, t[0] * 127.5); C[k + 1] = Math.min(255, t[1] * 127.5); C[k + 2] = Math.min(255, t[2] * 127.5); C[k + 3] = Math.max(0, Math.min(1, ao)) * 255;
    const D = this.D.a;
    D[k] = this.layer; D[k + 1] = this.p.l2; D[k + 2] = Math.max(0, Math.min(1, this.p.mix)) * 255; D[k + 3] = this.p.em * 255;
    this.E.a[this.E.n] = wear; this.E.a[this.E.n + 1] = this.p.wind;
    this.P.n += 3; this.N.n += 3; this.C.n += 4; this.D.n += 4; this.T.n += 2; this.E.n += 2;
    return this.count++;
  }
  tri(a: number, b: number, c: number) {
    this.I.need(3);
    const I = this.I.a, n = this.I.n;
    I[n] = a; I[n + 1] = this.flip ? c : b; I[n + 2] = this.flip ? b : c;
    this.I.n += 3;
  }
  quad(a: number, b: number, c: number, d: number) { this.tri(a, b, c); this.tri(a, c, d); }

  /** Flat quad facing `n`, whatever order its corners come in around the edge. */
  face(p: V3[], n: V3, ao: number[] = [], wear: number[] = [], uv: (e: V3) => V2 = (e) => (Math.abs(n[1]) > 0.7 ? [e[0], e[2]] : [Math.abs(n[0]) > 0.7 ? e[2] : e[0], e[1]])): this {
    const v = p.map((e, i) => { const [a, b] = uv(e); return this.v(e[0], e[1], e[2], n[0], n[1], n[2], a, b, wear[i] ?? this.p.wear, (ao[i] ?? 1) * this.p.ao); });
    const [a, b, c] = p as [V3, V3, V3];
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const d = (e[1]! * f[2]! - e[2]! * f[1]!) * n[0] + (e[2]! * f[0]! - e[0]! * f[2]!) * n[1] + (e[0]! * f[1]! - e[1]! * f[0]!) * n[2];
    if (d > 0) this.quad(v[0]!, v[1]!, v[2]!, v[3]!);
    else this.quad(v[3]!, v[2]!, v[1]!, v[0]!);
    return this;
  }

  /** Bevelled box, centred on its placement. Texture grain follows the longest side unless told otherwise. */
  box(w: number, h: number, d: number, o: BoxOpts = {}): this {
    this.push(o);
    const H: V3 = [w / 2, h / 2, d / 2];
    const min = Math.min(w, h, d);
    const b = this.q < 0.6 ? 0 : Math.min(o.bevel ?? Math.min(0.012, min * 0.18), min * 0.45);
    const g = o.grain ? 'xyz'.indexOf(o.grain) : H.indexOf(Math.max(...H));
    const ou = this.rng.f(0, 9), ov = this.rng.f(0, 9);
    const uv = (n: number, p: V3): V2 => {
      const a = (n + 1) % 3, c = (n + 2) % 3;
      return g === a ? [p[c]! + ou, p[a]! + ov] : [p[a]! + ou, p[c]! + ov];
    };
    const put = (n: number, s: number, p: V3, wear: number) => {
      const [u, v] = uv(n, p);
      const nn: V3 = [0, 0, 0];
      nn[n] = s;
      return this.v(p[0], p[1], p[2], nn[0], nn[1], nn[2], u, v, wear);
    };
    const base = this.p.wear;
    for (let n = 0; n < 3; n++) for (const s of [1, -1]) {
      const a = (n + 1) % 3, c = (n + 2) % 3;
      const q = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as V2[]).map(([x, y]) => {
        const p: V3 = [0, 0, 0];
        p[n] = s * H[n]!; p[a] = x * (H[a]! - b); p[c] = y * (H[c]! - b);
        return put(n, s, p, base);
      });
      if (s > 0) this.quad(q[0]!, q[1]!, q[2]!, q[3]!);
      else this.quad(q[3]!, q[2]!, q[1]!, q[0]!);
    }
    if (b > 0) {
      const W = 1;
      for (let c = 0; c < 3; c++) {
        const n1 = (c + 1) % 3, n2 = (c + 2) % 3;
        for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
          const mk = (n: number, e: number) => {
            const p: V3 = [0, 0, 0];
            p[n1] = s1 * (H[n1]! - (n === n1 ? 0 : b)); p[n2] = s2 * (H[n2]! - (n === n2 ? 0 : b)); p[c] = e * (H[c]! - b);
            return put(n, n === n1 ? s1 : s2, p, W);
          };
          const q = [mk(n1, -1), mk(n1, 1), mk(n2, 1), mk(n2, -1)];
          if (s1 * s2 < 0) this.quad(q[0]!, q[1]!, q[2]!, q[3]!);
          else this.quad(q[3]!, q[2]!, q[1]!, q[0]!);
        }
      }
      for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
        const S: V3 = [sx, sy, sz];
        const t = [0, 1, 2].map((n) => put(n, S[n]!, [0, 1, 2].map((k) => S[k]! * (H[k]! - (k === n ? 0 : b))) as V3, W));
        if (sx * sy * sz > 0) this.tri(t[0]!, t[1]!, t[2]!);
        else this.tri(t[0]!, t[2]!, t[1]!);
      }
    }
    return this.pop();
  }

  /** Surface of revolution around Y from [radius, height] points. Sharp corners stay sharp. */
  lathe(profile: V2[], segments: number, o: Place & { crease?: number; oval?: number; wear?: number } = {}): this {
    this.push(o);
    const n = this.seg(segments, 6), pts = profile, sn: V2[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1]![0] - pts[i]![0], dy = pts[i + 1]![1] - pts[i]![1], l = Math.hypot(dx, dy) || 1;
      sn.push([dy / l, -dx / l]);
    }
    const rm = Math.max(...pts.map((p) => p[0])), ou = this.rng.f(0, 9), oval = o.oval ?? 1, crease = o.crease ?? 0.72;
    let arc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [r0, y0] = pts[i]!, [r1, y1] = pts[i + 1]!, len = Math.hypot(r1 - r0, y1 - y0);
      const soft = (a?: V2, c?: V2): V2 => {
        if (!a || !c) return (a ?? c)!;
        if (a[0] * c[0] + a[1] * c[1] < crease) return c;
        const x = a[0] + c[0], y = a[1] + c[1], l = Math.hypot(x, y) || 1;
        return [x / l, y / l];
      };
      const n0 = soft(sn[i - 1], sn[i]), n1 = soft(sn[i + 1], sn[i]);
      const sharp0 = i > 0 && sn[i - 1]![0] * sn[i]![0] + sn[i - 1]![1] * sn[i]![1] < crease ? 0.8 : this.p.wear;
      const sharp1 = i < sn.length - 1 && sn[i + 1]![0] * sn[i]![0] + sn[i + 1]![1] * sn[i]![1] < crease ? 0.8 : this.p.wear;
      const ring: number[] = [];
      for (let k = 0; k <= n; k++) {
        const a = (k / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), u = ou + (k / n) * Math.PI * 2 * rm;
        ring.push(this.v(c * r0, y0, s * r0 * oval, c * n0[0], n0[1], s * n0[0], u, arc, sharp0), this.v(c * r1, y1, s * r1 * oval, c * n1[0], n1[1], s * n1[0], u, arc + len, sharp1));
      }
      for (let k = 0; k < n; k++) {
        const a = ring[k * 2]!, b = ring[k * 2 + 1]!, c = ring[k * 2 + 3]!, d = ring[k * 2 + 2]!;
        if (r1 > 1e-5) this.tri(a, b, c);
        if (r0 > 1e-5) this.tri(a, c, d);
      }
      arc += len;
    }
    return this.pop();
  }

  /** Capped cylinder with chamfered rims, base at the placement. */
  cyl(r0: number, r1: number, h: number, segments = 14, o: Place & { bevel?: number } = {}): this {
    const b = this.q < 0.6 ? 0 : Math.min(o.bevel ?? 0.008, r0 * 0.4, r1 * 0.4 || 9, h * 0.3);
    return this.lathe(b > 0 ? [[0, 0], [r0 - b, 0], [r0, b], [r1, h - b], [r1 - b, h], [0, h]] : [[0, 0], [r0, 0], [r1, h], [0, h]], segments, o);
  }

  /** Grid surface from a function of u,v in 0..1. Normals come from the grid itself. */
  surf(fn: (u: number, v: number) => V3, nu: number, nv: number, o: { closeU?: boolean; su?: number; sv?: number; wind?: (u: number, v: number) => number; tint?: (u: number, v: number) => V3; ao?: (u: number, v: number) => number; flip?: boolean; exact?: boolean } = {}): this {
    const U = o.exact ? nu : Math.max(o.closeU ? 6 : 2, Math.round(nu * this.q)), V = o.exact ? nv : Math.max(2, Math.round(nv * this.q));
    const g: V3[] = [];
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) g.push(fn(i / U, j / V));
    const G = (i: number, j: number) => g[(o.closeU ? (i + U) % U : Math.max(0, Math.min(U, i))) + Math.max(0, Math.min(V, j)) * (U + 1)]!;
    const ou = this.rng.f(0, 9), ov = this.rng.f(0, 9), keepTint = this.tint, keepWind = this.p.wind;
    let su = o.su ?? 0, sv = o.sv ?? 0;
    if (!su) for (let i = 0; i < U; i++) su += dist(G(i, V >> 1), g[i + 1 + (V >> 1) * (U + 1)]!);
    if (!sv) for (let j = 0; j < V; j++) sv += dist(G(U >> 1, j), G(U >> 1, j + 1));
    const nrm: V3[] = [];
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
      const a = G(i + 1, j), b = G(i - 1, j), c = G(i, j + 1), d = G(i, j - 1), s = o.flip ? -1 : 1;
      const ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) * s || 1;
      nrm.push([nx / l, ny / l, nz / l]);
    }
    // Collapsed cells have no normal either; give them the surface's average.
    const mean: V3 = [0, 0, 0];
    for (const n of nrm) for (let c = 0; c < 3; c++) mean[c]! += n[c]!;
    if (Math.hypot(...mean) < 1e-6) mean[1] = 1;
    nrm.forEach((n, i) => { if (Math.hypot(...n) < 0.5) nrm[i] = mean; });
    // A row that collapses to a point (a pole) has no slope of its own: borrow its neighbours'.
    for (const [j, k] of [[0, 1], [V, V - 1]] as const) {
      if (dist(g[j * (U + 1)]!, g[j * (U + 1) + (U >> 1)]!) > 1e-5) continue;
      const m: V3 = [0, 0, 0];
      for (let i = 0; i < U; i++) for (let c = 0; c < 3; c++) m[c]! += nrm[k * (U + 1) + i]![c]!;
      for (let i = 0; i <= U; i++) nrm[j * (U + 1) + i] = m;
    }
    const id: number[] = [];
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
      const p = g[i + j * (U + 1)]!, n = nrm[i + j * (U + 1)]!;
      if (o.wind) this.p.wind = o.wind(i / U, j / V);
      if (o.tint) this.tint = o.tint(i / U, j / V);
      id.push(this.v(p[0], p[1], p[2], n[0], n[1], n[2], ou + (i / U) * su, ov + (j / V) * sv, this.p.wear, o.ao ? this.p.ao * o.ao(i / U, j / V) : this.p.ao));
    }
    this.tint = keepTint;
    this.p.wind = keepWind;
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) {
      const a = id[i + j * (U + 1)]!, b = id[i + 1 + j * (U + 1)]!, c = id[i + 1 + (j + 1) * (U + 1)]!, d = id[i + (j + 1) * (U + 1)]!;
      if (o.flip) this.quad(d, c, b, a);
      else this.quad(a, b, c, d);
    }
    return this;
  }

  /** Lumpy ellipsoid with a settled, flattened base: sacks, fruit, stones, heaps. */
  blob(rx: number, ry: number, rz: number, o: Place & { lump?: number; flat?: number; seg?: number; pow?: number } = {}): this {
    this.push(o);
    const s = this.rng.f(0, 50), lump = o.lump ?? 0.06, flat = o.flat ?? 0, k = o.pow ?? 1, n = o.seg ?? 14;
    const pw = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), k);
    this.surf((u, v) => {
      const a = -u * Math.PI * 2, b = (v - 0.5) * Math.PI, cb = pw(Math.cos(b));
      const l = 1 + lump * Math.min(1, cb * 1.6) * (Math.sin(a * 2 + s) * Math.cos(b * 3 + s) + 0.6 * Math.sin(a * 3 + s * 2 + b * 2) + 0.35 * Math.sin(a * 5 + s * 3));
      let y = pw(Math.sin(b)) * ry * l;
      if (flat && y < -ry * (1 - flat)) y = -ry * (1 - flat);
      return [pw(Math.cos(a)) * cb * rx * l, y, pw(Math.sin(a)) * cb * rz * l];
    }, n, Math.ceil(n * 0.6), { closeU: true });
    return this.pop();
  }

  /** Round section swept along a path. `r` may vary with distance 0..1. */
  tube(path: V3[], r: number | ((t: number) => number), segments = 6, o: { caps?: boolean; uvLen?: number; uvAround?: number } = {}): this {
    const n = Math.max(3, Math.round(segments * Math.max(0.6, this.q))), R = typeof r === 'number' ? () => r : r;
    const fr = frames(path), ou = this.rng.f(0, 9);
    let len = 0;
    const rings = path.map((p, i) => {
      if (i) len += dist(path[i - 1]!, p);
      const { n: N, b: B } = fr[i]!, rad = R(i / (path.length - 1));
      return Array.from({ length: n + 1 }, (_, k) => {
        const a = (k / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), nx = N[0] * c + B[0] * s, ny = N[1] * c + B[1] * s, nz = N[2] * c + B[2] * s;
        return this.v(p[0] + nx * rad, p[1] + ny * rad, p[2] + nz * rad, nx, ny, nz, ou + (k / n) * (o.uvAround ?? Math.PI * 2 * R(0)), (o.uvLen ? o.uvLen : 1) * len);
      });
    });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) this.quad(rings[i]![k]!, rings[i]![k + 1]!, rings[i + 1]![k + 1]!, rings[i + 1]![k]!);
    if (o.caps ?? true) for (const [i, s] of [[0, -1], [path.length - 1, 1]] as const) {
      const t = fr[i]!.t, p = path[i]!, c = this.v(p[0], p[1], p[2], t[0] * s, t[1] * s, t[2] * s, 0, 0);
      const src = rings[i]!, e = src.map((id) => this.v0(id, [t[0] * s, t[1] * s, t[2] * s]));
      for (let k = 0; k < n; k++) if (s > 0) this.tri(c, e[k]!, e[k + 1]!); else this.tri(c, e[k + 1]!, e[k]!);
    }
    return this;
  }
  /** Copies an existing vertex with a new normal (both already in final space). */
  private v0(id: number, n: V3): number {
    const k = id * 3, m = this.m;
    this.m = new Matrix4();
    const r = this.v(this.P.a[k]!, this.P.a[k + 1]!, this.P.a[k + 2]!, 0, 1, 0, this.T.a[id * 2]!, this.T.a[id * 2 + 1]!);
    this.m = m;
    const d = new Vector3(...n).transformDirection(m);
    this.N.a[r * 3] = d.x; this.N.a[r * 3 + 1] = d.y; this.N.a[r * 3 + 2] = d.z;
    return r;
  }
  /** Rope with visible twist. */
  rope(path: V3[], r = 0.012, seg = 5): this {
    const keep = [this.layer, this.tint, this.p] as const;
    this.mat(L.rope, this.tint === WHITE ? [0.9, 0.88, 0.84] : this.tint, { ao: this.p.ao });
    this.tube(path, r, seg, { uvAround: 0.16, uvLen: Math.min(1.5, 0.02 / r) });
    [this.layer, this.tint, this.p] = keep;
    return this;
  }

  /** Rectangular bar along a path, for sagging beams, poles, rails and hoops. */
  bar(path: V3[], w: number, h: number): this {
    const fr = frames(path), ou = this.rng.f(0, 9), ov = this.rng.f(0, 9), b = this.q < 0.6 ? 0 : Math.min(w, h) * 0.16;
    const c: V2[] = b ? [[w / 2, h / 2 - b], [w / 2 - b, h / 2], [-w / 2 + b, h / 2], [-w / 2, h / 2 - b], [-w / 2, -h / 2 + b], [-w / 2 + b, -h / 2], [w / 2 - b, -h / 2], [w / 2, -h / 2 + b]] : [[w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2], [w / 2, -h / 2]];
    let per = 0;
    for (let s = 0; s < c.length; s++) {
      const a = c[s]!, d = c[(s + 1) % c.length]!, ex = d[0] - a[0], ey = d[1] - a[1], el = Math.hypot(ex, ey), nx = ey / el, ny = -ex / el;
      const bev = b > 0 && s % 2 === 0;
      let len = 0, prev: number[] | null = null;
      for (let i = 0; i < path.length; i++) {
        if (i) len += dist(path[i - 1]!, path[i]!);
        const p = path[i]!, { n: N, b: B } = fr[i]!, wn: V3 = [-N[0] * nx - B[0] * ny, -N[1] * nx - B[1] * ny, -N[2] * nx - B[2] * ny];
        const pt = (q: V2, u: number) => this.v(p[0] + N[0] * q[0] + B[0] * q[1], p[1] + N[1] * q[0] + B[1] * q[1], p[2] + N[2] * q[0] + B[2] * q[1], -wn[0], -wn[1], -wn[2], ou + u, ov + len, bev ? 1 : this.p.wear);
        const cur = [pt(a, per), pt(d, per + el)];
        if (prev) this.quad(prev[0]!, prev[1]!, cur[1]!, cur[0]!);
        prev = cur;
      }
      per += el;
    }
    for (const [i, s] of [[0, -1], [path.length - 1, 1]] as const) {
      const p = path[i]!, { n: N, b: B, t } = fr[i]!;
      const ids = c.map((q) => this.v(p[0] + N[0] * q[0] + B[0] * q[1], p[1] + N[1] * q[0] + B[1] * q[1], p[2] + N[2] * q[0] + B[2] * q[1], t[0] * s, t[1] * s, t[2] * s, ou + q[0], ov + q[1]));
      for (let k = 1; k < ids.length - 1; k++) if (s > 0) this.tri(ids[0]!, ids[k]!, ids[k + 1]!); else this.tri(ids[0]!, ids[k + 1]!, ids[k]!);
    }
    return this;
  }
  beam(a: V3, b: V3, w: number, h = w, sag = 0): this {
    const n = sag && this.q >= 0.6 ? 5 : 1;
    return this.bar(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t] as V3; }), w, h);
  }

  /** Flat outline in XY, extruded along Z and chamfered on both faces. */
  extrude(pts: V2[], depth: number, o: Place & { bevel?: number } = {}): this {
    this.push(o);
    if (ShapeUtils.area(pts.map((p) => new Vector2(...p))) < 0) pts = [...pts].reverse();
    const b = this.q < 0.6 ? 0 : (o.bevel ?? 0.008), n = pts.length, h = depth / 2;
    const en = pts.map((p, i) => { const q = pts[(i + 1) % n]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l] as V2; });
    const inset = pts.map((p, i) => { const a = en[(i + n - 1) % n]!, c = en[i]!, k = b / Math.max(0.35, 1 + a[0] * c[0] + a[1] * c[1]); return [p[0] - (a[0] + c[0]) * k, p[1] - (a[1] + c[1]) * k] as V2; });
    const tris = ShapeUtils.triangulateShape(inset.map((p) => new Vector2(...p)), []);
    const ou = this.rng.f(0, 9), ov = this.rng.f(0, 9);
    for (const s of [1, -1]) {
      const ids = inset.map((p) => this.v(p[0], p[1], s * h, 0, 0, s, ou + p[0], ov + p[1]));
      for (const t of tris) if (s > 0) this.tri(ids[t[0]!]!, ids[t[1]!]!, ids[t[2]!]!); else this.tri(ids[t[0]!]!, ids[t[2]!]!, ids[t[1]!]!);
    }
    let per = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i]!, q = pts[(i + 1) % n]!, e = en[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), ip = inset[i]!, iq = inset[(i + 1) % n]!;
      const row = (x: V2, y: V2, z: number, nz: number, w: number) => [this.v(x[0], x[1], z, e[0], e[1], nz, ou + z, ov + per, w), this.v(y[0], y[1], z, e[0], e[1], nz, ou + z, ov + per + l, w)];
      const a = row(p, q, h - b, 0, 0), c = row(p, q, -h + b, 0, 0);
      this.quad(c[0]!, c[1]!, a[1]!, a[0]!);
      if (b) {
        const f = row(p, q, h - b, 0, 1), g = row(ip, iq, h, 1.2, 1), k = row(p, q, -h + b, 0, 1), m = row(ip, iq, -h, -1.2, 1);
        this.quad(f[0]!, f[1]!, g[1]!, g[0]!);
        this.quad(m[0]!, m[1]!, k[1]!, k[0]!);
      }
      per += l;
    }
    return this.pop();
  }

  /** Quad carrying a sign from the atlas, painted over the current layer. */
  sign(rect: { u: number; v: number; w: number; h: number }, w: number, h: number, o: Place = {}): this {
    this.push(o);
    const keep = { ...this.p };
    this.p.l2 = L.sign;
    const q = ([[0, 0], [1, 0], [1, 1], [0, 1]] as V2[]).map(([x, y]) => this.v((x - 0.5) * w, (y - 0.5) * h, 0, 0, 0, 1, rect.u + rect.w * x, rect.v + rect.h * y));
    this.quad(q[0]!, q[1]!, q[2]!, q[3]!);
    this.p = keep;
    return this.pop();
  }

  mark(): number { return this.count; }
  /** Bends everything added since `from`. Meant for small, organic deformation. */
  warp(from: number, fn: (x: number, y: number, z: number) => V3): this {
    const P = this.P.a;
    for (let i = from * 3; i < this.count * 3; i += 3) { const r = fn(P[i]!, P[i + 1]!, P[i + 2]!); P[i] = r[0]; P[i + 1] = r[1]; P[i + 2] = r[2]; }
    return this;
  }
  /** Contact occlusion baked into vertex colour: darker toward the base and on undersides. */
  contact(from = 0, height = 0.16, floor = 0.45, y0 = 0): this {
    for (let i = from; i < this.count; i++) {
      const y = this.P.a[i * 3 + 1]! - y0, ny = this.N.a[i * 3 + 1]!;
      const k = (floor + (1 - floor) * Math.min(1, Math.max(0, y / height))) * (ny < -0.5 ? 0.55 : 1);
      this.C.a[i * 4 + 3] = this.C.a[i * 4 + 3]! * k;
    }
    return this;
  }

  /** Appends transformed positions and indices to a shadow-only mesh. */
  appendTo(out: ShadowSoup, m?: Matrix4) { out.add(this.P.a, this.count, this.I.a, this.I.n, m); }

  /** Raw arrays for collision; `skip` leaves out whole texture layers such as rope. */
  collide(into: { add(p: ArrayLike<number>, i: ArrayLike<number>, n: number, see: boolean, m?: Matrix4, skip?: (v: number) => boolean): void }, see: boolean, skip: number[] = [], m?: Matrix4) {
    into.add(this.P.a, this.I.a, this.I.n, see, m, skip.length ? (v) => skip.includes(this.D.a[v * 4]!) : undefined);
  }

  build(): BufferGeometry {
    const g = new BufferGeometry(), n = this.count;
    const N8 = new Int16Array(n * 4);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N8[i * 4 + k] = Math.round(this.N.a[i * 3 + k]! * 32767);
    const normal = new BufferAttribute(N8, 4, true);
    g.setAttribute('position', new BufferAttribute(this.P.a.slice(0, n * 3), 3));
    g.setAttribute('normal', normal);
    g.setAttribute('uvm', new BufferAttribute(this.T.a.slice(0, n * 2), 2));
    g.setAttribute('aCol', new BufferAttribute(this.C.a.slice(0, n * 4), 4, true));
    g.setAttribute('aMat', new BufferAttribute(this.D.a.slice(0, n * 4), 4, false));
    g.setAttribute('aExt', new BufferAttribute(this.E.a.slice(0, n * 2), 2));
    g.setIndex(new Uint32BufferAttribute(this.I.a.slice(0, this.I.n), 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

/** Position-only triangles gathered from many objects, so shadows cost a handful of draw calls. */
export class ShadowSoup {
  private P = new Grow(new Float32Array(1 << 16));
  private I = new Grow(new Uint32Array(1 << 16));
  private n = 0;
  add(pos: ArrayLike<number>, count: number, idx: ArrayLike<number>, idxCount: number, m?: Matrix4) {
    this.P.need(count * 3);
    this.I.need(idxCount);
    const e = (m ?? new Matrix4()).elements, P = this.P.a, base = this.n;
    for (let i = 0; i < count; i++) {
      const x = pos[i * 3]!, y = pos[i * 3 + 1]!, z = pos[i * 3 + 2]!, k = (base + i) * 3;
      P[k] = e[0]! * x + e[4]! * y + e[8]! * z + e[12]!;
      P[k + 1] = e[1]! * x + e[5]! * y + e[9]! * z + e[13]!;
      P[k + 2] = e[2]! * x + e[6]! * y + e[10]! * z + e[14]!;
    }
    for (let i = 0; i < idxCount; i++) this.I.a[this.I.n + i] = idx[i]! + base;
    this.P.n += count * 3;
    this.I.n += idxCount;
    this.n += count;
  }
  get empty() { return this.n === 0; }
  build(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(this.P.a.slice(0, this.n * 3), 3));
    g.setIndex(new Uint32BufferAttribute(this.I.a.slice(0, this.I.n), 1));
    g.computeBoundingSphere();
    return g;
  }
}

export function placeMatrix(t: Place): Matrix4 {
  const s = t.s ?? 1;
  return new Matrix4().compose(new Vector3(t.x ?? 0, t.y ?? 0, t.z ?? 0), new Quaternion().setFromEuler(new Euler(t.rx ?? 0, t.ry ?? 0, t.rz ?? 0, 'YXZ')), new Vector3(s, s, s));
}
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Points along a hanging line. */
export function hang(a: V3, b: V3, sag: number, n = 12): V3[] {
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = lerp3(a, b, t); p[1] -= sag * 4 * t * (1 - t); return p; });
}
/** Points around a circle in the XZ plane. */
export function ring(r: number, y: number, n = 16, wob = 0, rng?: Rng): V3[] {
  return Array.from({ length: n + 1 }, (_, i) => { const a = ((i % n) / n) * Math.PI * 2, k = r + (rng && i % n ? rng.j(wob) : 0); return [Math.cos(a) * k, y, Math.sin(a) * k] as V3; });
}

function frames(path: V3[]): { t: V3; n: V3; b: V3 }[] {
  const out: { t: V3; n: V3; b: V3 }[] = [];
  const t = new Vector3(), n = new Vector3(), b = new Vector3(), prev = new Vector3(), q = new Quaternion();
  for (let i = 0; i < path.length; i++) {
    const a = path[Math.max(0, i - 1)]!, c = path[Math.min(path.length - 1, i + 1)]!;
    t.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
    if (i === 0) {
      n.set(0, 1, 0);
      if (Math.abs(t.y) > 0.9) n.set(0, 0, 1);
      n.crossVectors(n, t).normalize();
    } else n.applyQuaternion(q.setFromUnitVectors(prev, t)).addScaledVector(t, -n.dot(t)).normalize();
    b.crossVectors(t, n);
    prev.copy(t);
    out.push({ t: [t.x, t.y, t.z], n: [n.x, n.y, n.z], b: [b.x, b.y, b.z] });
  }
  return out;
}
