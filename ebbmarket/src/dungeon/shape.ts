import type { Vector3 } from 'three';
import { clamp, mix, smooth } from '../player/motion';

/** Where the hall stands: far enough from the street that neither ever shows in the other. */
export const CX = 130, CZ = 0;
/** Middle of the hall to the middle of each of its eight walls. */
export const APOTHEM = 6.5;
export const WATER = -0.035;
export const TIDE = 1.32;
export const WALL_H = 4.35;
/** The dome: radius at its foot and rise. */
export const DOME_R = 7.1, DOME_H = 4.7;
/** The hollow under the loose slab. */
export const PIT = 0.43;
const wob = (x: number, z: number) => Math.sin(x * 2.3 + z * 1.1) * 0.5 + Math.sin(x * 0.9 - z * 2.7 + 1.3) * 0.5;

/** Floor height, from the middle: a dry round of mosaic, a flooded ring, a walk along the walls. */
export function floorAt(x: number, z: number): number {
  const r = Math.hypot(x, z), w = wob(x, z), edge = 0.05 * wob(x * 2.1, z * 2.1);
  let y = mix(0.022, 0.004, smooth(0.5, 1.9, r)) + 0.006 * w;
  y = mix(y, -0.105 + 0.026 * w, smooth(1.92 + edge, 2.16 + edge, r));
  y = mix(y, 0.035 + 0.005 * w, smooth(4.86 + edge * 0.5, 4.99 + edge * 0.5, r));
  return r < PIT + 0.06 ? mix(-0.17, y, smooth(PIT - 0.10, PIT + 0.05, r)) : y;
}
/** Depth of standing water. */
export const waterAt = (x: number, z: number) => Math.max(0, WATER - floorAt(x, z));

/** A direction out from the middle; bay 0 is north (-z), then clockwise seen from above. */
export const bayDir = (k: number): [number, number] => [Math.sin((k * Math.PI) / 4), -Math.cos((k * Math.PI) / 4)];

/** Things that stand on the floor: x, z, radius, height. */
export type Block = [x: number, z: number, r: number, h: number];

/** What the hall stops you walking through. Same questions as the street answers, but worked out from its plan. */
export class HallCollider {
  constructor(private blocks: Block[], private lit: (x: number, y: number, z: number) => boolean) {}
  /** The slab still lies over the pit. */
  covered = true;
  private walls(x: number, z: number) { let d = 9; for (let k = 0; k < 8; k++) { const [a, b] = bayDir(k); d = Math.min(d, APOTHEM - (x * a + z * b)); } return d; }
  height = (x: number, z: number): number => { const a = x - CX, b = z - CZ, r = Math.hypot(a, b); return this.covered && r < PIT + 0.06 ? 0.03 : floorAt(a, b); };
  clearance(x: number, z: number): number { const a = x - CX, b = z - CZ; let d = this.walls(a, b); for (const [u, v, r] of this.blocks) d = Math.min(d, Math.hypot(a - u, b - v) - r); return d; }
  resolve(p: Vector3, r: number, vel?: Vector3): boolean {
    let hit = false;
    for (let k = 0; k < 5; k++) {
      const d = this.clearance(p.x, p.z); if (d >= r - 1e-4) break;
      const e = 0.02, gx = this.clearance(p.x + e, p.z) - this.clearance(p.x - e, p.z), gz = this.clearance(p.x, p.z + e) - this.clearance(p.x, p.z - e), l = Math.hypot(gx, gz);
      if (l < 1e-6) break;
      hit = true; p.x += (gx / l) * (r - d); p.z += (gz / l) * (r - d);
      if (vel) { const n = (vel.x * gx + vel.z * gz) / l; if (n < 0) { vel.x -= (gx / l) * n; vel.z -= (gz / l) * n; } }
    }
    return hit;
  }
  solid(x: number, y: number, z: number): boolean {
    const a = x - CX, b = z - CZ;
    // The stair she came down is open behind her, so the lens can stand on it.
    if (b > APOTHEM - 0.2 && Math.abs(a) < 1.08) return b > APOTHEM + 2.7 || y > 3.0 || y < 0.35 + Math.max(0, b - APOTHEM - 0.9) * 0.63;
    if (this.walls(a, b) < 0.16) return true;
    if (y > WALL_H - 0.3 && (a * a + b * b) / (DOME_R - 0.25) ** 2 + (Math.max(0, y - WALL_H) / (DOME_H - 0.2)) ** 2 > 1) return true;
    for (const [u, v, r, h] of this.blocks) if (y < h && Math.hypot(a - u, b - v) < r + 0.06) return true;
    return y < -0.2;
  }
  sweep(a: Vector3, b: Vector3): number {
    const len = Math.max(0.01, a.distanceTo(b)), n = Math.ceil(len / 0.05);
    for (let i = 1; i <= n; i++) { const t = i / n; if (this.solid(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t)) return Math.max(0, i - 1) / n; }
    return 1;
  }
  sees(p: Vector3, dir: Vector3): boolean {
    // Follow the light up to the dome and ask whether that spot is open.
    let a = 0, b = 14;
    for (let i = 0; i < 18; i++) { const t = (a + b) / 2, x = p.x + dir.x * t - CX, y = p.y + dir.y * t, z = p.z + dir.z * t - CZ; if (y < WALL_H ? Math.hypot(x, z) < DOME_R : (x * x + z * z) / DOME_R ** 2 + ((y - WALL_H) / DOME_H) ** 2 < 1) a = t; else b = t; }
    return this.lit(p.x + dir.x * a - CX, p.y + dir.y * a, p.z + dir.z * a - CZ);
  }
  near(x: number, z: number) { return clamp(1 - Math.hypot(x - CX, z - CZ) / APOTHEM); }
}
