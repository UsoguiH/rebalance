import type { Group, Mesh, Vector3 } from 'three';
import { Vector3 as V } from 'three';
import type { Terrain } from '../world/collide';
import type { PropField } from '../world/field';
import type { LampSpot } from '../world/kit';
import type { Mood } from '../render/mood';
import { CX, CZ, type Block } from './shape';

export type RoomId = 'jaws' | 'ribs' | 'ship' | 'vents' | 'kelp' | 'pearl' | 'camp' | 'nest' | 'heart';
/** A room worked out on paper: how far to the nearest wall, how high the roof, how deep the floor. All from the room's middle. */
export interface Plan {
  /** Metres to the nearest wall, positive inside. */
  walls: (x: number, z: number) => number;
  roof: (x: number, z: number) => number;
  floor: (x: number, z: number) => number;
  /** What she stands on where that is not the floor, such as a bridge. */
  deck?: (x: number, z: number) => number | null;
  blocks: Block[];
  /** Is this spot of the roof open to the sun? */
  lit: (x: number, y: number, z: number) => boolean;
  /** Places she may not walk although nothing stands there, such as deep water: metres to the edge. */
  bars?: (x: number, z: number) => number;
  /** The way she came in, open to the lens. Points out of the room. */
  door: { x: number; z: number; out: [number, number]; stair: boolean };
  /** Hollows with a loose slab over them. */
  pits?: { x: number; z: number; covered: boolean }[];
}

export class RoomCollider implements Terrain {
  constructor(readonly plan: Plan) {}
  /** For the creature that lies under the slab. */
  get covered() { return this.plan.pits?.[0]?.covered ?? false; }
  set covered(on: boolean) { const p = this.plan.pits?.[0]; if (p) p.covered = on; }
  /** The haul board, while it is down. */
  board: { x: number; z: number; r: number; y: number } | null = null;
  height = (x: number, z: number): number => { const B = this.board; if (B && Math.hypot(x - B.x, z - B.z) < B.r) return B.y; const a = x - CX, b = z - CZ, p = this.plan; for (const q of p.pits ?? []) if (q.covered && Math.hypot(a - q.x, b - q.z) < 0.49) return 0.03; return p.deck?.(a, b) ?? p.floor(a, b); };
  /** Depth to the floor itself, whatever bridges it. */
  bed(x: number, z: number) { return this.plan.floor(x - CX, z - CZ); }
  /** For things that swim: walls and columns only. */
  free(x: number, z: number): number { const a = x - CX, b = z - CZ, p = this.plan; let d = p.walls(a, b); for (const [u, v, r] of p.blocks) d = Math.min(d, Math.hypot(a - u, b - v) - r); return d; }
  clearance(x: number, z: number): number { const d = this.free(x, z), p = this.plan; return p.bars ? Math.min(d, p.bars(x - CX, z - CZ)) : d; }
  private push(f: (x: number, z: number) => number, p: Vector3, r: number, vel?: Vector3): boolean {
    let hit = false;
    for (let k = 0; k < 5; k++) {
      const d = f(p.x, p.z); if (d >= r - 1e-4) break;
      const e = 0.02, gx = f(p.x + e, p.z) - f(p.x - e, p.z), gz = f(p.x, p.z + e) - f(p.x, p.z - e), l = Math.hypot(gx, gz); if (l < 1e-6) break;
      hit = true; p.x += (gx / l) * (r - d); p.z += (gz / l) * (r - d);
      if (vel) { const n = (vel.x * gx + vel.z * gz) / l; if (n < 0) { vel.x -= (gx / l) * n; vel.z -= (gz / l) * n; } }
    }
    return hit;
  }
  resolve(p: Vector3, r: number, vel?: Vector3): boolean { return this.push((x, z) => this.clearance(x, z), p, r, vel); }
  swim(p: Vector3, r: number, vel?: Vector3): boolean { return this.push((x, z) => this.free(x, z), p, r, vel); }
  solid(x: number, y: number, z: number): boolean {
    const a = x - CX, b = z - CZ, p = this.plan, D = p.door, u = (a - D.x) * D.out[0] + (b - D.z) * D.out[1], w = Math.abs((a - D.x) * D.out[1] - (b - D.z) * D.out[0]);
    if (u > -0.2 && w < 1.08 + Math.max(0, 0.95 - Math.max(0, u) * 0.75)) return u > 2.7 || y > 3.0 || y < (D.stair ? 0.35 + Math.max(0, u - 0.9) * 0.63 : 0.2);
    if (p.walls(a, b) < 0.16) return true;
    if (y > p.roof(a, b) - 0.25) return true;
    for (const [q, v, r, h] of p.blocks) if (y < h && Math.hypot(a - q, b - v) < r + 0.06) return true;
    return y < p.floor(a, b) + 0.05 && y < 0.1;
  }
  sweep(a: Vector3, b: Vector3): number {
    const len = Math.max(0.01, a.distanceTo(b)), n = Math.ceil(len / 0.05);
    for (let i = 1; i <= n; i++) { const t = i / n; if (this.solid(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t)) return Math.max(0, i - 1) / n; }
    return 1;
  }
  sees(p: Vector3, dir: Vector3): boolean {
    let y = 0, x = 0, z = 0; for (let t = 0.2; t < 16; t += 0.2) { x = p.x + dir.x * t - CX; y = p.y + dir.y * t; z = p.z + dir.z * t - CZ; if (this.plan.walls(x, z) < -0.6) return false; if (y > this.plan.roof(x, z)) return this.plan.lit(x, y, z); } return this.plan.lit(x, y, z);
  }
}

/** Somewhere a find can lie: on a shelf, in a corner, under the water. */
export interface Nook { at: Vector3; yaw: number; /** Big things need room. */ big?: boolean }
export type FoeKind = 'tileback' | 'setter' | 'chipling' | 'slinger' | 'chimer' | 'keeper';
export interface Haunt { kind: FoeKind; at: Vector3; yaw: number; /** Under a loose slab in the floor. */ pit?: boolean }
/** Something she can put a hand to. */
export interface Fixture { at: Vector3; reach: number; /** null while there is nothing to do here */ offer: () => string | null; use: () => void }

/** A vent of live steam from `at` toward `to`. */
export interface Jet { at: Vector3; to: Vector3; on: boolean; /** How much of it blows right now, 0 to 1. */ k: number }
export interface Room {
  id: RoomId; group: Group; casters: Mesh[]; props: PropField; collider: RoomCollider; lamps: LampSpot[]; mood: Mood; exposure: number;
  min: Vector3; max: Vector3;
  steam: Vector3[]; drips: Vector3[]; fires: Vector3[];
  /** Where she stands when she comes in, which way she faces, and where the way on is. */
  door: Vector3; facing: number; exit: Vector3;
  /** Raises the gate: 0 shut, 1 open. */
  gate: (k: number) => void;
  /** The round lid in the wall, for the way across: where she stands before it, which way she faces when she climbs out, and what swings it. */
  hatch?: { at: Vector3; facing: number; set: (k: number) => void };
  /** How much rock and how much weed the sea bed shows here. */
  bed: [number, number, number];
  water: { level: number; high: number; low: number; surface: Mesh | null };
  nooks: Nook[]; haunts: Haunt[]; fixtures: Fixture[];
  /** The gate opens by itself when nothing here is left to fight; otherwise the room says when. */
  opens: 'won' | 'free' | 'asked';
  /** Things that must be thrown away with the room. */
  dispose: (() => void)[];
  tick?: (dt: number, t: number) => void;
  triangles: number;
  /** What she can say she has read. */
  sayings?: string[]; jets?: Jet[]; ladder?: Vector3;
  /** Set by the run: things a room may ask for. */
  call: { open: () => void; sound: (kind: string, at: Vector3, force: number) => void; noise: (at: Vector3, k: number) => void; say: (text: string) => void; level: (to: number, speed: number) => void; /** She sits down for a while: this much health for this much tide. */ rest: (health: number, seconds: number) => void };
  spring?: { pool: Vector3 };
}
export const local = (x: number, z: number, y = 0) => new V(CX + x, y, CZ + z);
/** Metres from the edge of a rectangle, positive inside. */
export const inRect = (x: number, z: number, hx: number, hz: number) => { const a = hx - Math.abs(x), b = hz - Math.abs(z); return a < 0 && b < 0 ? -Math.hypot(a, b) : Math.min(a, b); };
