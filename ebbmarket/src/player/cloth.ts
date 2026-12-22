import { BufferAttribute, DynamicDrawUsage, Matrix4, Vector3, type Bone, type BufferGeometry } from 'three';
import { Builder, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { L } from '../render/layers';
import { smooth, torso, WEAR } from './body';
import { REST } from './skeleton';

export interface Capsule { a: Vector3; b: Vector3; ra: number; rb: number }
/** Air movement at a point, shared with the look of the washing overhead: slow gusts with faster flutter on top. */
export function windAt(out: Vector3, x: number, y: number, z: number, t: number, k = 1): Vector3 {
  const gust = 0.55 + 0.45 * Math.sin(t * 0.43 + z * 0.11 + x * 0.07) * Math.sin(t * 0.19 + 1.3);
  return out.set(0.55 + 0.5 * Math.sin(t * 2.3 + y * 5 + z), 0.12 * Math.sin(t * 3.1 + x * 4), 0.95 + 0.6 * Math.sin(t * 1.7 + y * 4 + x)).multiplyScalar(gust * k);
}

/**
 * One panel of cloth, or a rope when it is one column wide. Position-based: gravity and air first, then lengths,
 * then contact. The top row is carried by a bone and its path is subdivided, so fast turns do not tear it.
 */
export class Sheet {
  readonly p: Float32Array;
  private v: Float32Array;
  private old: Float32Array;
  private rest: Float32Array;
  private from: Float32Array;
  private reach: Float32Array;
  private links: number[] = [];
  private fresh = true;
  private air: Float32Array;
  private wind = new Vector3();
  private q = new Vector3();
  constructor(
    readonly cols: number, readonly rows: number, shape: (i: number, j: number) => V3,
    private anchor: (i: number) => Bone, private inv: (i: number) => Matrix4,
    private o: { drag: number; damp: number; bendX?: number; bendY?: number; seam?: { col: number; until: number }; pinRows?: number; pad: number; wind?: number },
  ) {
    const n = cols * rows;
    this.air = new Float32Array(n * 3);
    this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.old = new Float32Array(n * 3); this.rest = new Float32Array(n * 3); this.reach = new Float32Array(n);
    this.from = new Float32Array(cols * (o.pinRows ?? 1) * 3);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) this.rest.set(shape(i, j), (i + j * cols) * 3);
    const d = (a: number, b: number) => Math.hypot(this.rest[a * 3]! - this.rest[b * 3]!, this.rest[a * 3 + 1]! - this.rest[b * 3 + 1]!, this.rest[a * 3 + 2]! - this.rest[b * 3 + 2]!);
    const link = (a: number, b: number, k: number) => this.links.push(a, b, d(a, b), k);
    const seam = o.seam;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const c = i + j * cols;
      if (j) { link(c - cols, c, 1); this.reach[c] = this.reach[c - cols]! + d(c - cols, c); }
      if (i < cols - 1 && !(seam && i === seam.col && j >= seam.until)) link(c, c + 1, 0.9);
      if (o.bendY && j > 1) link(c - 2 * cols, c, o.bendY);
      if (o.bendX && i < cols - 2 && !(seam && (i === seam.col || i === seam.col - 1) && j >= seam.until)) link(c, c + 2, o.bendX);
      if (j && i < cols - 1 && cols > 3 && !(seam && i === seam.col)) { link(c - cols, c + 1, 0.12); link(c - cols + 1, c, 0.12); }
    }
  }
  reset() { this.fresh = true; }

  step(dt: number, t: number, hit: Capsule[], was: Capsule[], ground: (x: number, z: number) => number) {
    const { cols, rows, p, v, old, o } = this, pins = cols * (o.pinRows ?? 1), n = cols * rows, q = this.q, to = new Float32Array(pins * 3);
    for (let i = 0; i < pins; i++) { q.set(this.rest[i * 3]!, this.rest[i * 3 + 1]!, this.rest[i * 3 + 2]!).applyMatrix4(this.inv(i % cols)).applyMatrix4(this.anchor(i % cols).matrixWorld); q.toArray(to, i * 3); }
    if (this.fresh) {
      this.fresh = false;
      for (let i = 0; i < n; i++) { const a = i % cols; q.set(this.rest[i * 3]!, this.rest[i * 3 + 1]!, this.rest[i * 3 + 2]!).applyMatrix4(this.inv(a)).applyMatrix4(this.anchor(a).matrixWorld); q.toArray(p, i * 3); }
      v.fill(0);
      this.from.set(to);
    }
    const sub = Math.min(6, Math.max(1, Math.ceil(dt / 0.0088))), h = dt / sub, keep = Math.exp(-o.damp * h), air = 1 - Math.exp(-o.drag * h);
    const w = this.wind;
    for (let s = 1; s <= sub; s++) {
      const k = s / sub;
      old.set(p);
      for (let i = 0; i < pins * 3; i++) p[i] = this.from[i]! + (to[i]! - this.from[i]!) * k;
      for (let i = pins; i < n; i++) {
        const c = i * 3;
        if (s === 1 && i % 3 === 0) windAt(w, p[c]!, p[c + 1]!, p[c + 2]!, t, o.wind ?? 1).toArray(this.air, c);
        else if (s === 1) { this.air[c] = w.x; this.air[c + 1] = w.y; this.air[c + 2] = w.z; }
        w.fromArray(this.air, c);
        v[c] = (v[c]! + (w.x - v[c]!) * air) * keep;
        v[c + 1] = (v[c + 1]! + (w.y - v[c + 1]!) * air - 9.81 * h) * keep;
        v[c + 2] = (v[c + 2]! + (w.z - v[c + 2]!) * air) * keep;
        p[c]! += v[c]! * h; p[c + 1]! += v[c + 1]! * h; p[c + 2]! += v[c + 2]! * h;
      }
      for (let it = 0; it < 5; it++) {
        const L = this.links;
        for (let l = 0; l < L.length; l += 4) {
          const a = L[l]! * 3, b = L[l + 1]! * 3, dx = p[b]! - p[a]!, dy = p[b + 1]! - p[a + 1]!, dz = p[b + 2]! - p[a + 2]!, len = Math.hypot(dx, dy, dz) || 1e-6;
          const wa = L[l]! < pins ? 0 : 1, wb = L[l + 1]! < pins ? 0 : 1;
          if (wa + wb === 0) continue;
          const g = ((len - L[l + 2]!) / len) * L[l + 3]! / (wa + wb);
          p[a]! += dx * g * wa; p[a + 1]! += dy * g * wa; p[a + 2]! += dz * g * wa;
          p[b]! -= dx * g * wb; p[b + 1]! -= dy * g * wb; p[b + 2]! -= dz * g * wb;
        }
        if (it === 2 || it === 4) this.contact(pins, n, k, hit, was, ground);
      }
      // Nothing may hang further from its anchor than the cloth is long.
      for (let i = pins; i < n; i++) {
        const c = i * 3, a = (i % cols) * 3, dx = p[c]! - p[a]!, dy = p[c + 1]! - p[a + 1]!, dz = p[c + 2]! - p[a + 2]!, l = Math.hypot(dx, dy, dz), m = this.reach[i]! * 1.02;
        if (l > m) { p[c] = p[a]! + (dx / l) * m; p[c + 1] = p[a + 1]! + (dy / l) * m; p[c + 2] = p[a + 2]! + (dz / l) * m; }
      }
      for (let i = pins * 3; i < n * 3; i++) v[i] = Math.max(-14, Math.min(14, (p[i]! - old[i]!) / h));
    }
    this.from.set(to);
  }

  private contact(pins: number, n: number, k: number, hit: Capsule[], was: Capsule[], ground: (x: number, z: number) => number) {
    const p = this.p, pad = this.o.pad;
    for (let m = 0; m < hit.length; m++) {
      const e = hit[m]!, f = was[m]!, mx = (a: number, b: number) => b + (a - b) * k;
      const ax = mx(e.a.x, f.a.x), ay = mx(e.a.y, f.a.y), az = mx(e.a.z, f.a.z), ux = mx(e.b.x, f.b.x) - ax, uy = mx(e.b.y, f.b.y) - ay, uz = mx(e.b.z, f.b.z) - az, uu = ux * ux + uy * uy + uz * uz || 1e-6;
      const big = Math.max(e.ra, e.rb) + pad, x0 = Math.min(ax, ax + ux) - big, x1 = Math.max(ax, ax + ux) + big, y0 = Math.min(ay, ay + uy) - big, y1 = Math.max(ay, ay + uy) + big;
      for (let i = pins; i < n; i++) {
        const c = i * 3;
        if (p[c]! < x0 || p[c]! > x1 || p[c + 1]! < y0 || p[c + 1]! > y1) continue;
        const wx = p[c]! - ax, wy = p[c + 1]! - ay, wz = p[c + 2]! - az, s = Math.min(1, Math.max(0, (wx * ux + wy * uy + wz * uz) / uu));
        const dx = wx - ux * s, dy = wy - uy * s, dz = wz - uz * s, d = Math.hypot(dx, dy, dz), r = e.ra + (e.rb - e.ra) * s + pad;
        if (d < r && d > 1e-5) { const g = (r - d) / d; p[c]! += dx * g; p[c + 1]! += dy * g; p[c + 2]! += dz * g; }
      }
    }
    for (let i = pins; i < n; i++) { const c = i * 3; if (p[c + 1]! < 0.3) { const g = ground(p[c]!, p[c + 2]!) + 0.015; if (p[c + 1]! < g) p[c + 1] = g; } }
  }
}

const cat = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** Draws panels of a sheet, or ropes, into one shared geometry. */
interface Skin { sheet: Sheet; from: number; c0: number; c1: number; nu: number; nv: number; fold?: (u: number, v: number) => number; rope?: number; plan?: Plan }
/** Spline weights and fold depths, worked out once per panel. */
interface Plan { rows: number; ix: Int32Array; wx: Float32Array; iy: Int32Array; wy: Float32Array; fold: Float32Array; work: Float32Array }
function planOf(s: Skin): Plan {
  const { nu, nv, c0, c1 } = s, rows = s.sheet.rows, W = nu + 1;
  const axis = (n: number, lo: number, hi: number): [Int32Array, Float32Array] => {
    const ix = new Int32Array((n + 1) * 4), w = new Float32Array((n + 1) * 4);
    for (let i = 0; i <= n; i++) { const x = lo + (i / n) * (hi - lo), k = Math.min(hi - 1, Math.floor(x)), t = x - k; for (let a = 0; a < 4; a++) { ix[i * 4 + a] = Math.min(hi, Math.max(lo, k - 1 + a)); w[i * 4 + a] = cat(+(a === 0), +(a === 1), +(a === 2), +(a === 3), t); } }
    return [ix, w];
  };
  const [ix, wx] = axis(nu, c0, c1), [iy, wy] = axis(nv, 0, rows - 1), fold = new Float32Array(W * (nv + 1));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) fold[i + j * W] = s.fold?.(i / nu, j / nv) ?? 0;
  return { rows, ix, wx, iy, wy, fold, work: new Float32Array(W * rows * 3) };
}

const HEM = 0.415, WAIST = 0.992, HALF = 13, ROWS = 10;
/** Angle of a coat column: starts at the front opening, runs past her left side and back, ends under the start. */
const coatAngle = (i: number) => { const lap = 0.17, h = Math.PI + lap; return i <= HALF ? Math.PI / 2 + lap - (i / HALF) * h : -Math.PI / 2 - ((i - HALF - 1) / HALF) * h; };
function coatPoint(a: number, v: number, under = 0): V3 {
  const y = WAIST - (WAIST - HEM) * v, t = torso(a, WAIST, 0.010 - under), f = Math.pow(v, 0.85), c = Math.cos(a), s = Math.sin(a);
  return [t[0] + c * 0.098 * f, y, t[2] + s * 0.112 * f];
}

/** Everything on her that hangs: coat skirts, neck cloth ends, strap and rope ends. One draw call. */
export class Hangings {
  readonly geometry: BufferGeometry;
  readonly sheets: Sheet[] = [];
  private skins: Skin[] = [];
  private P: Float32Array;
  private N: Int16Array;
  private was: Capsule[] = [];
  readonly triangles: number;

  constructor(bones: Record<string, Bone>) {
    const b = new Builder(new Rng(9));
    const inv = (n: string) => new Matrix4().makeTranslation(-REST[n]!.x, -REST[n]!.y, -REST[n]!.z);
    const iH = inv('Hips'), iS = inv('Spine2'), iN = inv('Neck'), iP = inv('Pack');

    // Coat skirts: two halves joined at the back down to a riding vent.
    const cols = HALF * 2 + 2;
    const coat = new Sheet(cols, ROWS, (i, j) => coatPoint(coatAngle(i), j / (ROWS - 1), i > HALF + 9 ? 0.012 * smooth(HALF + 9, cols - 1, i) : 0), () => bones.Hips!, () => iH, { drag: 1.75, damp: 1.7, bendX: 0.16, bendY: 0.40, seam: { col: HALF, until: 4 }, pad: 0.014, wind: 0.8 });
    this.sheets.push(coat);
    for (const side of [0, 1]) {
      const c0 = side * (HALF + 1), nu = HALF * 4, nv = 32, from = b.mark();
      const ang = (u: number) => { const x = c0 + u * HALF, i = Math.min(Math.floor(x), c0 + HALF - 1); return coatAngle(i) + (coatAngle(i + 1) - coatAngle(i)) * (x - i); };
      b.mat(L.waxed, WEAR.coat, { wear: 0.12 });
      // Pocket flap on each hip, in its own coordinates: inside when both are under 1.
      const pocket = (u: number, v: number): [number, number] => [((side ? 1 - u : u) - 0.33) / 0.115, (v - 0.20) / 0.062];
      const salt = (u: number, v: number): V3 => { const h = smooth(0.80, 0.98, v + 0.05 * Math.sin(u * 23) + 0.03 * Math.sin(u * 61)), e = v > 0.965 ? 0.72 : 1, m = 0.42 * h, d = 1 - 0.16 * smooth(0.45, 0.9, v); const [pu, pv] = pocket(u, v), rim = Math.max(Math.abs(pu), Math.abs(pv)), line = rim > 1 && rim < 1.22 ? 0.6 : 1, patch = side === 0 && Math.abs(u - 0.70) < 0.065 && Math.abs(v - 0.62) < 0.085;
        return WEAR.coat.map((k, q) => ((patch ? WEAR.pack[q]! * 1.05 : k) * d * line * (1 - m) + [1.0, 0.86, 0.66][q]! * m * 0.62) * e) as V3; };
      b.surf((u, v) => coatPoint(ang(u), v), nu, nv, { exact: true, tint: salt, su: 0.95, sv: WAIST - HEM, ao: (_u, v) => 0.72 + 0.28 * smooth(0, 0.25, v) });
      const seed = side * 4.1;
      this.skins.push({ sheet: coat, from, c0, c1: c0 + HALF, nu, nv, fold: (u, v) => (0.0105 * Math.sin(u * 26 + seed + Math.sin(v * 3 + u * 7) * 0.7) + 0.005 * Math.sin(u * 61 + v * 4)) * smooth(0.02, 0.55, v) + 0.004 * Math.sin(v * 21 + u * 9) * smooth(0.0, 0.2, v) * smooth(1, 0.75, v) + (Math.max(...pocket(u, v).map(Math.abs)) < 1 ? 0.0075 : 0) });
    }
    // Neck cloth ends, knotted at the back of the neck.
    ([[0.052, 0.42, 0.095, 0.10], [0.012, 0.31, 0.085, -0.05]] as const).forEach(([x, len, w, lean], k) => {
      const rows = 9, sheet = new Sheet(3, rows, (i, j) => { const v = j / (rows - 1), g = 0.35 + 0.65 * smooth(0, 0.35, v); return [x + (i - 1) * w * 0.5 * g + lean * v, 1.462 - k * 0.012 - v * len * 0.55, -0.118 - 0.008 * k - 0.20 * smooth(0, 0.5, v) - 0.05 * v]; }, () => bones.Neck!, () => iN, { drag: 1.9, damp: 0.7, bendY: 0.03, bendX: 0.35, pad: 0.012, wind: 1.7 });
      this.sheets.push(sheet);
      const from = b.mark();
      b.mat(L.knit, WEAR.scarf.map((q) => q * (0.98 - 0.08 * k)) as V3);
      b.surf((u, v) => [x + (u - 0.5) * w, 1.45 - v * len, -0.13], 6, 24, { exact: true, su: w, sv: len, tint: (_u, v) => WEAR.scarf.map((q) => q * (v > 0.88 && Math.floor(v * 60) % 2 ? 0.55 : 1) * (0.98 - 0.08 * k)) as V3 });
      this.skins.push({ sheet, from, c0: 0, c1: 2, nu: 6, nv: 24, fold: (u, v) => 0.010 * Math.sin(u * 7 + v * 5 + k) * (0.35 + v) });
    });
    // Loose rope and strap ends: two on the chest harness, one on the belt, two under the pack.
    const rope = (at: V3, len: number, r: number, bone: string, m: Matrix4, leather = false) => {
      const rows = 7, sheet = new Sheet(1, rows, (_i, j) => [at[0], at[1] - (j / (rows - 1)) * len, at[2]], () => bones[bone]!, () => m, { drag: 1.2, damp: 1.4, bendY: 0.05, pad: 0.004 + r, wind: 0.7 });
      this.sheets.push(sheet);
      const from = b.mark(), path = Array.from({ length: 13 }, (_, j) => [at[0], at[1] - (j / 12) * len, at[2]] as V3);
      if (leather) b.mat(L.organic, WEAR.strap).tube(path, r, 5, { caps: false }); else b.rope(path, r, 5);
      this.skins.push({ sheet, from, c0: 0, c1: 0, nu: 5, nv: 12, rope: r });
    };
    const c = torso(1.25, 1.21, 0.032), d = torso(1.9, 1.205, 0.032), e = torso(1.1, 0.99, 0.034);
    rope(c, 0.17, 0.0065, 'Spine2', iS); rope(d, 0.13, 0.0065, 'Spine2', iS); rope(e, 0.23, 0.0075, 'Hips', iH);
    rope([0.115, 0.965, -0.30], 0.19, 0.007, 'Pack', iP, true); rope([-0.10, 0.965, -0.30], 0.15, 0.007, 'Pack', iP, true);

    this.geometry = b.build();
    this.triangles = b.triangleCount;
    this.geometry.setAttribute('aRest', new BufferAttribute((this.geometry.getAttribute('position').array as Float32Array).slice(), 3));
    const pa = this.geometry.getAttribute('position') as BufferAttribute, na = this.geometry.getAttribute('normal') as BufferAttribute;
    pa.setUsage(DynamicDrawUsage); na.setUsage(DynamicDrawUsage);
    this.P = pa.array as Float32Array; this.N = na.array as Int16Array;
  }

  update(dt: number, t: number, hit: Capsule[], ground: (x: number, z: number) => number) {
    if (this.was.length !== hit.length) this.was = hit.map((c) => ({ ...c, a: c.a.clone(), b: c.b.clone() }));
    if (dt > 0) for (const s of this.sheets) s.step(dt, t, hit, this.was, ground);
    hit.forEach((c, i) => { this.was[i]!.a.copy(c.a); this.was[i]!.b.copy(c.b); this.was[i]!.ra = c.ra; this.was[i]!.rb = c.rb; });
    for (const s of this.skins) (s.rope ? this.drawRope(s, s.rope) : this.drawPanel(s));
    this.geometry.getAttribute('position').needsUpdate = true;
    this.geometry.getAttribute('normal').needsUpdate = true;
  }
  reset() { for (const s of this.sheets) s.reset(); this.was = []; }

  private put(i: number, x: number, y: number, z: number, nx: number, ny: number, nz: number) {
    const l = 32767 / (Math.hypot(nx, ny, nz) || 1), P = this.P, N = this.N;
    P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
    N[i * 4] = nx * l; N[i * 4 + 1] = ny * l; N[i * 4 + 2] = nz * l;
  }

  private drawPanel(s: Skin) {
    const { sheet, nu, nv } = s, C = sheet.cols, p = sheet.p, P = this.P, N = this.N, W = nu + 1, k = (s.plan ??= planOf(s)), f = s.from;
    // Fold depth is pushed out along last frame's normals, which saves a whole pass and is never seen.
    const R = k.rows, row = k.work;
    for (let r = 0; r < R; r++) for (let i = 0; i <= nu; i++) {
      const o = (i + r * W) * 3, q = i * 4;
      let x = 0, y = 0, z = 0;
      for (let a = 0; a < 4; a++) { const c = (r * C + k.ix[q + a]!) * 3, w = k.wx[q + a]!; x += p[c]! * w; y += p[c + 1]! * w; z += p[c + 2]! * w; }
      row[o] = x; row[o + 1] = y; row[o + 2] = z;
    }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const v = f + i + j * W, o = v * 3, q = j * 4, d = k.fold[i + j * W]! / 32767;
      let x = 0, y = 0, z = 0;
      for (let a = 0; a < 4; a++) { const c = (i + k.iy[q + a]! * W) * 3, w = k.wy[q + a]!; x += row[c]! * w; y += row[c + 1]! * w; z += row[c + 2]! * w; }
      P[o] = x + N[v * 4]! * d; P[o + 1] = y + N[v * 4 + 1]! * d; P[o + 2] = z + N[v * 4 + 2]! * d;
    }
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const v = f + i + j * W, a = (i < nu ? v + 1 : v) * 3, b = (i ? v - 1 : v) * 3, c = (j < nv ? v + W : v) * 3, d = (j ? v - W : v) * 3;
      const ux = P[a]! - P[b]!, uy = P[a + 1]! - P[b + 1]!, uz = P[a + 2]! - P[b + 2]!, vx = P[c]! - P[d]!, vy = P[c + 1]! - P[d + 1]!, vz = P[c + 2]! - P[d + 2]!;
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = 32767 / (Math.sqrt(x * x + y * y + z * z) || 1);
      N[v * 4] = x * l; N[v * 4 + 1] = y * l; N[v * 4 + 2] = z * l;
    }
  }

  private drawRope(s: Skin, r: number) {
    const { sheet, nu, nv } = s, p = sheet.p, R = sheet.rows, q: Vector3[] = [], t = new Vector3(), n = new Vector3(1, 0, 0), b = new Vector3();
    for (let j = 0; j <= nv; j++) {
      const y = (j / nv) * (R - 1), k = Math.min(R - 2, Math.floor(y)), u = y - k, c = (i: number) => Math.min(R - 1, Math.max(0, i)) * 3;
      q.push(new Vector3(...[0, 1, 2].map((a) => cat(p[c(k - 1) + a]!, p[c(k) + a]!, p[c(k + 1) + a]!, p[c(k + 2) + a]!, u)) as V3));
    }
    for (let j = 0; j <= nv; j++) {
      t.subVectors(q[Math.min(nv, j + 1)]!, q[Math.max(0, j - 1)]!).normalize();
      n.addScaledVector(t, -n.dot(t));
      if (n.lengthSq() < 1e-6) n.set(0, 0, 1).addScaledVector(t, -t.z);
      n.normalize(); b.crossVectors(t, n);
      for (let k = 0; k <= nu; k++) { const a = (k / nu) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), x = n.x * c + b.x * d, y = n.y * c + b.y * d, z = n.z * c + b.z * d, e = q[j]!, w = r * (j === nv ? 1.5 : 1); this.put(s.from + k + j * (nu + 1), e.x + x * w, e.y + y * w, e.z + z * w, x, y, z); }
    }
  }
}
