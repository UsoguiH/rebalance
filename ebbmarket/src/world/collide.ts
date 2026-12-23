import type { Matrix4, Vector3 } from 'three';
import { centre, groundHeight, KERB, LEFT, RIGHT, standHeight } from './street';

/** Walkable extent of the street set, along s and across t. */
const S0 = -11.5, S1 = 76;
const X0 = -32, X1 = 9, Z0 = -S1 - 3, Z1 = 14;
const CELL = 0.06, NX = Math.ceil((X1 - X0) / CELL), NZ = Math.ceil((Z1 - Z0) / CELL);
const VOX = 0.12, VX = Math.ceil((X1 - X0) / VOX), VY = Math.ceil(7 / VOX), VZ = Math.ceil((Z1 - Z0) / VOX);
const STEP = 0.3;

/** Street coordinates of a world point. */
export function toStreet(x: number, z: number): [number, number] {
  let s = -z, t = 0;
  for (let i = 0; i < 3; i++) {
    const k = -0.0052 * Math.max(0, s - 12), l = Math.hypot(1, k);
    t = (x - centre(s)) * l;
    s = -z + (t * k) / l;
  }
  return [s, t];
}

/** What a place answers about itself: how high the ground is, what is in the way, what the sun can reach. */
export type Terrain = Pick<Collider, 'height' | 'clearance' | 'resolve' | 'solid' | 'sweep' | 'sees'>;

/**
 * What the street stops you walking through. Built once from the finished geometry, so it matches the picture:
 * a height map of low steps, a distance field to the nearest obstacle for bodies, and a voxel grid for the camera.
 */
export class Collider {
  private blocked = new Uint8Array(NX * NZ);
  private step = new Float32Array(NX * NZ).fill(-9);
  private dist = new Float32Array(NX * NZ);
  private vox = new Uint8Array(VX * VY * VZ);
  private ground = new Float32Array(NX * NZ);

  constructor() {
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const [s, t] = toStreet(X0 + (i + 0.5) * CELL, Z0 + (j + 0.5) * CELL);
      this.ground[i + j * NX] = t > KERB || t < -3.35 ? standHeight(s, t) : groundHeight(s, t);
      if (t < -LEFT + 0.12 || t > RIGHT + 1.6 || s < S0 || s > S1) this.blocked[i + j * NX] = 1;
    }
  }

  /** Marks everything a set of triangles touches. `see` = also stops the camera. */
  add(pos: ArrayLike<number>, idx: ArrayLike<number>, n: number, see: boolean, m?: Matrix4, skip?: (vertex: number) => boolean) {
    const e = m?.elements, p = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i += 3) {
      if (skip?.(idx[i]!)) continue;
      for (let k = 0; k < 3; k++) {
        const v = idx[i + k]! * 3, x = pos[v]!, y = pos[v + 1]!, z = pos[v + 2]!;
        p[k * 3] = e ? e[0]! * x + e[4]! * y + e[8]! * z + e[12]! : x;
        p[k * 3 + 1] = e ? e[1]! * x + e[5]! * y + e[9]! * z + e[13]! : y;
        p[k * 3 + 2] = e ? e[2]! * x + e[6]! * y + e[10]! * z + e[14]! : z;
      }
      const [ax, ay, az, bx, by, bz, cx, cy, cz] = p as [number, number, number, number, number, number, number, number, number];
      if (Math.max(ax, bx, cx) < X0 || Math.min(ax, bx, cx) > X1 || Math.max(az, bz, cz) < Z0 || Math.min(az, bz, cz) > Z1 || Math.min(ay, by, cy) > 6.9 || Math.max(ay, by, cy) < -0.1) continue;
      const ab = Math.hypot(bx - ax, by - ay, bz - az), ac = Math.hypot(cx - ax, cy - ay, cz - az), bc = Math.hypot(cx - bx, cy - by, cz - bz);
      const k = Math.max(1, Math.ceil(Math.max(ab, ac, bc) / 0.055));
      for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) {
        const a = u / k, b = v / k, c = 1 - a - b;
        this.touch(ax * c + bx * a + cx * b, ay * c + by * a + cy * b, az * c + bz * a + cz * b, see);
      }
    }
  }
  private touch(x: number, y: number, z: number, see: boolean) {
    const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL);
    if (i < 0 || j < 0 || i >= NX || j >= NZ) return;
    const c = i + j * NX, h = y - this.ground[c]!;
    if (h > STEP && h < 1.62) this.blocked[c] = 1;
    else if (h > -0.05 && h <= STEP) this.step[c] = Math.max(this.step[c]!, y);
    if (see && h > 0.12 && y < 6.9) this.vox[Math.floor((x - X0) / VOX) + VX * (Math.floor(y / VOX) + VY * Math.floor((z - Z0) / VOX))] = 1;
  }

  /** Turns the marks into a distance field (exact, two passes) and thickens the camera grid by one cell. */
  finish() {
    const INF = 1e9, f = new Float64Array(Math.max(NX, NZ)), d = new Float64Array(NX * NZ), v = new Int32Array(f.length), z = new Float64Array(f.length + 1), out = new Float64Array(f.length);
    const pass = (n: number) => {
      let k = 0;
      v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < n; q++) {
        let s = (f[q]! + q * q - (f[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!);
        while (s <= z[k]!) { k--; s = (f[q]! + q * q - (f[v[k]!]! + v[k]! * v[k]!)) / (2 * q - 2 * v[k]!); }
        v[++k] = q; z[k] = s; z[k + 1] = INF;
      }
      k = 0;
      for (let q = 0; q < n; q++) { while (z[k + 1]! < q) k++; out[q] = (q - v[k]!) ** 2 + f[v[k]!]!; }
    };
    for (let c = 0; c < d.length; c++) d[c] = this.blocked[c] ? 0 : 1e7;
    for (let i = 0; i < NX; i++) { for (let j = 0; j < NZ; j++) f[j] = d[i + j * NX]!; pass(NZ); for (let j = 0; j < NZ; j++) d[i + j * NX] = out[j]!; }
    for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) f[i] = d[i + j * NX]!; pass(NX); for (let i = 0; i < NX; i++) this.dist[i + j * NX] = Math.sqrt(out[i]!) * CELL; }
    const src = this.vox, fat = new Uint8Array(src.length);
    for (let c = 0; c < src.length; c++) if (src[c]) for (const o of [0, 1, -1, VX, -VX, VX * VY, -VX * VY]) if (c + o >= 0 && c + o < fat.length) fat[c + o] = 1;
    this.vox = fat;
  }

  private bilinear(a: Float32Array, x: number, z: number, get = (c: number) => a[c]!): number {
    const u = Math.min(NX - 1.001, Math.max(0, (x - X0) / CELL - 0.5)), w = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / CELL - 0.5)), i = Math.floor(u), j = Math.floor(w), fu = u - i, fw = w - j, c = i + j * NX;
    return (get(c) * (1 - fu) + get(c + 1) * fu) * (1 - fw) + (get(c + NX) * (1 - fu) + get(c + NX + 1) * fu) * fw;
  }
  /** Height of the ground, kerbs and low steps included. */
  height(x: number, z: number): number { return this.bilinear(this.ground, x, z, (c) => Math.max(this.ground[c]!, this.blocked[c] ? -9 : this.step[c]!)); }
  /** Metres to the nearest obstacle. */
  clearance(x: number, z: number): number { return this.bilinear(this.dist, x, z); }

  /** Moves a body of radius r out of anything it overlaps and removes the part of `vel` that points into it. */
  resolve(p: Vector3, r: number, vel?: Vector3): boolean {
    let hit = false;
    for (let k = 0; k < 4; k++) {
      const d = this.clearance(p.x, p.z);
      if (d >= r) break;
      const e = 0.09, gx = this.clearance(p.x + e, p.z) - this.clearance(p.x - e, p.z), gz = this.clearance(p.x, p.z + e) - this.clearance(p.x, p.z - e), l = Math.hypot(gx, gz);
      if (l < 1e-5) break;
      hit = true;
      p.x += (gx / l) * (r - d); p.z += (gz / l) * (r - d);
      if (vel) { const n = (vel.x * gx + vel.z * gz) / l; if (n < 0) { vel.x -= (gx / l) * n; vel.z -= (gz / l) * n; } }
    }
    return hit;
  }

  solid(x: number, y: number, z: number): boolean {
    const i = Math.floor((x - X0) / VOX), j = Math.floor(y / VOX), k = Math.floor((z - Z0) / VOX);
    if (i < 0 || k < 0 || i >= VX || k >= VZ || j >= VY) return false;
    return j < 0 || this.vox[i + VX * (j + VY * k)] === 1;
  }
  /**
   * How far a camera can travel from a toward b, 0..1. Posts and masts thinner than about 40 cm are ignored
   * when there is clear air behind them, so the view does not pump each time one passes.
   */
  sweep(a: Vector3, b: Vector3): number {
    const len = Math.max(0.01, a.distanceTo(b)), n = Math.ceil(len / 0.06), run = Math.ceil(0.42 / 0.06);
    let start = -1;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      if (this.solid(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t)) { if (start < 0) start = i; if (i - start >= run) return Math.max(0, start - 1) / n; } else start = -1;
    }
    return start < 0 ? 1 : Math.max(0, start - 1) / n;
  }

  /** Whether nothing below roof height stands between a point and a far light. */
  sees(p: Vector3, dir: Vector3): boolean {
    for (let d = 0.45; d < 24; d += 0.11) {
      const y = p.y + dir.y * d; if (y > 6.9) return true;
      const i = Math.floor((p.x + dir.x * d - X0) / VOX), k = Math.floor((p.z + dir.z * d - Z0) / VOX);
      if (i < 0 || k < 0 || i >= VX || k >= VZ) return true;
      if (y > 0 && this.vox[i + VX * (Math.floor(y / VOX) + VY * k)]) return false;
    }
    return true;
  }
}
