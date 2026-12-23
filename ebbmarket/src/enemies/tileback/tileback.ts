import { Vector3 } from 'three';
import { Rng } from '../../assets/rng';
import { Track, type Key } from '../../combat/keys';
import { clamp, ease, mix, smooth, wrap } from '../../player/motion';
import type { Terrain } from '../../world/collide';
import { Body, CLAW, FC, MAUL, SLAB, STAND, type Fc, type FoePose } from './body';
import type { Blow, Foe, FoeEvents } from '../foe';
import { KINDS, type Kind } from './kinds';
import type { Beast } from './model';

export type Mood = 'hidden' | 'rising' | 'stalk' | 'act' | 'reel' | 'dead';
interface Act { name: string; track: Track<Fc>; from: number; to: number; end: number; damage: number; heavy: boolean; limb: 'claw' | 'maul' | 'body'; reach: number; move: [number, number, number][]; lock: number; snap: number }
const G: FoePose = { ...STAND, sp: 0.04, hy: -0.03 };
const act = (a: Omit<Act, 'track' | 'end'> & { keys: Key<Fc>[] }): Act => { const track = new Track(FC, G, a.keys); return { ...a, track, end: track.end }; };

/** A rake of the free hand: quick, close, and it carries him past you if it misses. */
const CLAW_CUT = act({ name: 'claw', from: 0.55, to: 0.68, damage: 16, heavy: false, limb: 'claw', reach: 0.42, lock: 0.42, snap: 9, move: [[0.0, 0.5, 0.35], [0.5, 0.68, 0.85]], keys: [
  [0.30, { sw: 0.62, hw: 0.24, hy: -0.10, hz: -0.05, sp: 0.02, sr: -0.10, lx: 0.70, ly: 1.12, lz: -0.10, lc: -0.45, np: -0.10, jw: 0.30, fn: 0.9, rx: -0.48, ry: 0.66, rz: 0.36, pw: -0.7 }],
  [0.54, { sw: 0.86, hw: 0.34, hy: -0.14, hz: -0.09, sp: 0.0, sr: -0.14, lx: 0.70, ly: 1.28, lz: -0.22, lc: -0.55, np: -0.14, jw: 0.45, fn: 1.1, rx: -0.46, ry: 0.70, rz: 0.36, pw: -0.8 }],
  [0.61, { sw: 0.10, hw: 0.0, hy: -0.10, hz: 0.10, sp: 0.22, lx: 0.42, ly: 0.98, lz: 0.74, lc: 0.05, jw: 0.6, fn: 0.5 }],
  [0.68, { sw: -0.62, hw: -0.28, hy: -0.10, hz: 0.14, sp: 0.30, sr: 0.10, lx: -0.12, ly: 0.80, lz: 0.62, lc: 0.35, jw: 0.55, fn: 0.3, rx: -0.55, ry: 0.70, rz: 0.10, pw: -1.1 }],
  [0.84, { sw: -0.86, hw: -0.34, hy: -0.10, hz: 0.10, sp: 0.28, sr: 0.12, lx: -0.28, ly: 0.70, lz: 0.44, lc: 0.4, jw: 0.35, rx: -0.55, ry: 0.72, rz: 0.04, pw: -1.2 }],
  [1.25, {}] ] });
/** The pipe comes round flat at chest height. */
const SWEEP = act({ name: 'sweep', from: 0.62, to: 0.78, damage: 20, heavy: false, limb: 'maul', reach: 0.36, lock: 0.46, snap: 9, move: [[0.0, 0.55, 0.25], [0.55, 0.78, 0.7]], keys: [
  [0.36, { sw: -0.72, hw: -0.28, hy: -0.08, sr: 0.08, rx: -0.72, ry: 1.02, rz: -0.02, pw: -1.9, pp: 0.45, lx: 0.42, ly: 0.80, lz: 0.48, jw: 0.35, fn: 0.8 }],
  [0.60, { sw: -0.98, hw: -0.36, hy: -0.12, sr: 0.12, rx: -0.74, ry: 1.12, rz: -0.12, pw: -2.2, pp: 0.40, lx: 0.36, ly: 0.82, lz: 0.52, jw: 0.55, fn: 1.1 }],
  [0.69, { sw: 0.05, hw: 0.05, hy: -0.12, hz: 0.10, sp: 0.16, rx: -0.30, ry: 0.86, rz: 0.62, pw: 0.0, pp: 0.05, lx: 0.62, ly: 0.8, lz: 0.1, jw: 0.7 }],
  [0.78, { sw: 0.75, hw: 0.32, hy: -0.10, hz: 0.12, sp: 0.20, rx: 0.02, ry: 0.82, rz: 0.52, pw: 1.35, pp: 0.02, lx: 0.70, ly: 0.8, lz: -0.1, jw: 0.5 }],
  [0.94, { sw: 0.95, hw: 0.38, hy: -0.10, sp: 0.18, rx: 0.08, ry: 0.84, rz: 0.42, pw: 1.7, pp: 0.15, lx: 0.70, ly: 0.78, lz: -0.14, jw: 0.3 }],
  [1.42, {}] ] });
/** Everything it has, straight down. Then it has to pull the thing out of the floor. */
const SLAM = act({ name: 'slam', from: 0.92, to: 1.06, damage: 30, heavy: true, limb: 'maul', reach: 0.62, lock: 0.74, snap: 9, move: [[0.15, 0.85, 0.5], [0.86, 1.05, 1.0]], keys: [
  [0.34, { hy: -0.15, hz: -0.06, sp: 0.10, sw: -0.35, hw: -0.12, rx: -0.58, ry: 0.74, rz: 0.02, pw: -2.4, pp: 0.05, lx: 0.30, ly: 0.80, lz: 0.42, np: 0.05, jw: 0.12, fn: 0.4 }],
  [0.74, { hy: 0.045, hz: -0.05, sp: -0.32, hp: -0.10, sw: -0.12, rx: -0.24, ry: 1.70, rz: -0.02, pw: -0.15, pp: 2.35, lx: 0.12, ly: 1.60, lz: 0.10, lc: 0.8, np: -0.30, jw: 0.72, fn: 1.2 }],
  [0.90, { hy: 0.055, hz: -0.07, sp: -0.38, hp: -0.12, sw: -0.12, rx: -0.23, ry: 1.72, rz: -0.05, pw: -0.12, pp: 2.50, lx: 0.12, ly: 1.62, lz: 0.08, lc: 0.8, np: -0.32, jw: 0.75, fn: 1.2 }],
  [0.98, { hy: -0.05, hz: 0.12, sp: 0.25, hp: 0.05, rx: -0.16, ry: 1.42, rz: 0.52, pw: -0.05, pp: 0.9, lx: 0.10, ly: 1.30, lz: 0.55, lc: 0.8, jw: 0.6 }],
  [1.06, { hy: -0.24, hz: 0.16, sp: 0.62, hp: 0.24, rx: -0.12, ry: 0.84, rz: 0.66, pw: 0.0, pp: 0.12, lx: 0.16, ly: 0.80, lz: 0.62, lc: 0.8, np: -0.45, jw: 0.55, fn: -0.2 }],
  [1.55, { hy: -0.25, hz: 0.15, sp: 0.64, hp: 0.24, rx: -0.12, ry: 0.83, rz: 0.65, pw: 0.0, pp: 0.10, lx: 0.20, ly: 0.76, lz: 0.58, lc: 0.6, np: -0.40, jw: 0.30, fn: -0.3 }],
  [1.80, { hy: -0.12, hz: -0.02, sp: 0.30, rx: -0.36, ry: 0.86, rz: 0.42, pw: -0.3, pp: 0.75, np: -0.1, jw: 0.35, fn: 0.3 }],
  [2.10, {}] ] });
/** What the young ones do: down on their heels, a wriggle, and then all of them at once through the air. */
const POUNCE = act({ name: 'pounce', from: 0.90, to: 1.16, damage: 20, heavy: false, limb: 'body', reach: 0.24, lock: 0.70, snap: 9, move: [[0.0, 0.5, -0.12], [0.86, 1.15, 2.0]], keys: [
  [0.40, { hy: -0.24, hz: -0.08, sp: 0.34, np: -0.40, sw: 0.10, lx: 0.62, ly: 0.44, lz: 0.10, lc: -0.3, rx: -0.62, ry: 0.44, rz: 0.10, jw: 0.35, fn: 1.0 }],
  [0.60, { hy: -0.27, hz: -0.10, hw: 0.14, sp: 0.38, np: -0.42, sw: -0.12, lx: 0.66, ly: 0.46, lz: 0.02, lc: -0.5, rx: -0.66, ry: 0.46, rz: 0.02, jw: 0.60, fn: 1.3 }],
  [0.84, { hy: -0.29, hz: -0.12, hw: -0.10, sp: 0.42, np: -0.46, sw: 0.10, lx: 0.68, ly: 0.48, lz: -0.05, lc: -0.6, rx: -0.68, ry: 0.48, rz: -0.05, jw: 0.70, fn: 1.4 }],
  [0.98, { hy: 0.05, hz: 0.10, hp: 0.10, sp: 0.10, np: -0.20, lx: 0.34, ly: 1.16, lz: 0.62, lc: -0.6, rx: -0.34, ry: 1.12, rz: 0.60, jw: 1.0, fn: 0.6 }],
  [1.15, { hy: -0.20, hz: 0.10, sp: 0.55, np: -0.30, lx: 0.20, ly: 0.62, lz: 0.68, lc: 0.4, rx: -0.20, ry: 0.60, rz: 0.66, jw: 0.4, fn: -0.4 }],
  [1.55, { hy: -0.26, sp: 0.52, np: 0.10, sr: 0.10, nr: 0.25, lx: 0.46, ly: 0.46, lz: 0.46, rx: -0.46, ry: 0.46, rz: 0.44, jw: 0.2, fn: -0.7 }],
  [1.95, {}] ] });
/** A tile off its own back, over the shoulder, and away. */
const SLING = act({ name: 'sling', from: 0.98, to: 1.02, damage: 15, heavy: false, limb: 'claw', reach: 0, lock: 0.94, snap: 9, move: [[0.90, 1.08, 0.18]], keys: [
  [0.34, { sw: 0.42, hy: -0.04, sr: -0.08, lx: 0.30, ly: 1.30, lz: -0.20, lc: -0.4, np: 0.10, jw: 0.15, rx: -0.52, ry: 0.62, rz: 0.36, fn: 0.3 }],
  [0.50, { sw: 0.36, hy: -0.06, sr: -0.06, lx: 0.28, ly: 1.27, lz: -0.24, lc: 0.7, np: 0.10, jw: 0.2, rx: -0.52, ry: 0.62, rz: 0.36, fn: 0.4 }],
  [0.86, { sw: 0.92, hw: 0.34, hy: -0.12, hz: -0.08, sp: -0.10, sr: -0.14, lx: 0.76, ly: 1.24, lz: -0.34, lc: 0.7, np: -0.12, jw: 0.55, fn: 1.2, rx: -0.40, ry: 0.80, rz: 0.52 }],
  [0.98, { sw: -0.05, hw: 0.0, hy: -0.06, hz: 0.10, sp: 0.16, lx: 0.40, ly: 1.20, lz: 0.72, lc: -0.2, jw: 0.6, fn: 0.6, rx: -0.60, ry: 0.70, rz: 0.10 }],
  [1.12, { sw: -0.68, hw: -0.26, hy: -0.10, hz: 0.12, sp: 0.34, sr: 0.10, lx: -0.08, ly: 0.78, lz: 0.62, lc: -0.3, jw: 0.3, fn: 0.2, rx: -0.62, ry: 0.70, rz: 0.0 }],
  [1.65, {}] ] });
/** Asleep in a corner: knees up, nose down, the slab outermost. A heap of tiles, if one does not look twice. */
const HEAP: Partial<FoePose> = { hy: -0.40, hz: -0.10, hp: 0.42, sp: 0.62, np: 0.55, lx: 0.34, ly: 0.44, lz: 0.44, lc: 0.8, rx: -0.34, ry: 0.44, rz: 0.44, pw: 0.9, pp: -0.55, fn: -0.9 };
const STIR = new Track(FC, G, [
  [0.18, { ...HEAP, np: 0.10, hy: -0.34, fn: 0.6 }],
  [0.42, { hy: -0.20, sp: 0.36, np: -0.30, lx: 0.60, ly: 0.60, lz: 0.40, lc: -0.4, rx: -0.60, ry: 0.70, rz: 0.30, jw: 0.2, fn: 1.0 }],
  [0.80, { hp: -0.05, sp: -0.22, hy: 0.02, np: -0.22, lx: 0.84, ly: 0.96, lz: 0.22, lc: -0.6, rx: -0.82, ry: 0.92, rz: 0.18, pw: -1.0, pp: 0.95, jw: 0.8, fn: 1.4 }],
  [1.15, { hp: -0.04, sp: -0.18, hy: 0.01, np: -0.18, nr: 0.10, lx: 0.84, ly: 0.92, lz: 0.26, lc: -0.6, rx: -0.82, ry: 0.90, rz: 0.20, pw: -1.0, pp: 0.90, jw: 0.7, fn: 1.2 }],
  [1.45, {}] ]);
const HIDE: Partial<FoePose> = { hp: 0.50, sp: 0.48, np: 0.2, rx: -0.20, ry: 0.70, rz: 0.10, pw: -0.3, pp: -1.2, lx: 0.20, ly: 0.74, lz: 0.22, lc: 0.6 };
const RISE = new Track(FC, G, [
  [0.55, { ...HIDE, hp: 0.44, sp: 0.42 }],
  [0.90, { hp: 0.10, sp: 0.40, np: -0.35, lx: 0.62, ly: 0.62, lz: 0.42, lc: -0.4, rx: -0.55, ry: 0.86, rz: 0.30, pp: 1.2, jw: 0.2 }],
  [1.35, { hp: 0.0, sp: 0.30, hy: -0.16, np: -0.25, lx: 0.66, ly: 0.60, lz: 0.40, lc: -0.4, rx: -0.60, ry: 0.80, rz: 0.30, pp: 1.1, jw: 0.35 }],
  [1.80, { hp: -0.06, sp: -0.26, hy: 0.03, np: -0.22, lx: 0.86, ly: 0.98, lz: 0.22, lc: -0.6, rx: -0.84, ry: 0.92, rz: 0.18, pw: -1.0, pp: 0.95, jw: 0.75, fn: 1.3 }],
  [2.45, { hp: -0.04, sp: -0.20, hy: 0.02, np: -0.18, nr: 0.10, lx: 0.88, ly: 0.94, lz: 0.26, lc: -0.6, rx: -0.86, ry: 0.90, rz: 0.20, pw: -1.0, pp: 0.90, jw: 0.72, fn: 1.2 }],
  [2.90, {}] ]);
const REEL = new Track(FC, G, [
  [0.12, { sp: -0.30, hy: -0.08, np: -0.4, jw: 0.7, lx: 0.80, ly: 0.90, lz: 0.05, lc: -0.4, rx: -0.75, ry: 0.80, rz: 0.05, pp: 0.4, fn: 1.2 }],
  [0.42, { sp: 0.42, hy: -0.24, sr: 0.10, np: 0.45, jw: 0.35, lx: 0.48, ly: 0.42, lz: 0.40, rx: -0.46, ry: 0.55, rz: 0.42, pw: -0.2, pp: 0.05, fn: -0.6 }],
  [0.95, { sp: 0.50, hy: -0.26, sr: -0.08, np: 0.50, nr: 0.2, jw: 0.30, lx: 0.46, ly: 0.40, lz: 0.42, rx: -0.46, ry: 0.52, rz: 0.42, pw: -0.2, pp: 0.0, fn: -0.8 }],
  [1.35, { sp: 0.30, hy: -0.14, np: 0.1, nr: -0.15, fn: 0.5 }],
  [1.65, {}] ]);
const FALL = new Track(FC, G, [
  [0.16, { sp: -0.42, hp: -0.12, hy: -0.06, np: -0.55, jw: 0.75, lx: 0.92, ly: 1.02, lz: 0.02, lc: -0.6, rx: -0.85, ry: 0.95, rz: -0.05, pp: 0.6, pw: -1.2, fn: 1.3 }],
  [0.60, { sp: 0.10, hy: -0.24, sr: 0.16, np: -0.1, jw: 0.5, lx: 0.62, ly: 0.66, lz: 0.30, rx: -0.6, ry: 0.6, rz: 0.25, pp: 0.2, fb: 0.05, fn: -0.3 }],
  [0.98, { sp: 0.45, hp: 0.35, hy: -0.40, hz: 0.10, np: -0.2, jw: 0.4, lx: 0.56, ly: 1.00, lz: 0.55, lc: -0.4, rx: -0.55, ry: 0.92, rz: 0.50, pp: 0.3, pw: -0.8, fb: 0.22, fn: -0.8 }],
  [1.26, { sp: 0.56, hp: 0.86, hy: -0.545, hz: 0.22, np: 0.42, nr: 0.30, jw: 0.3, lx: 0.70, ly: 1.36, lz: 0.06, lc: 0.1, rx: -0.72, ry: 1.18, rz: 0.10, pw: -1.3, pp: 0.62, fb: 0.46, fn: -1.1 }],
  [2.20, { sp: 0.56, hp: 0.88, hy: -0.555, hz: 0.22, np: 0.44, nr: 0.34, jw: 0.22, lx: 0.70, ly: 1.36, lz: 0.05, lc: 0.25, rx: -0.72, ry: 1.18, rz: 0.09, pw: -1.3, pp: 0.62, fb: 0.46, fn: -1.2 }] ]);


/** One of the Tilebacks, grown or half grown: what it knows, what it wants, and when it opens itself up. */
export class Tileback implements Foe {
  static readonly ACTS = { CLAW: CLAW_CUT, SWEEP, SLAM, POUNCE, SLING };
  readonly body: Body; mood: Mood = 'hidden'; health: number; t = 0; act: Act | null = null; readonly radius: number; readonly name: string; readonly full: number;
  struckHer = false; cracks = 0; acts = 0; /** Lying under the loose stone rather than in a heap on the floor. */ pit = false;
  private track: Track<Fc> = RISE; private poise = 0; /** Seconds during which it will not be staggered again. */ private firm = 0; private sore = 0; private wait = 1; private orbit = 1; private rng: Rng; private tempo = 1; private hide: Partial<FoePose> = HIDE; private rise = 0; private hurt = 0; private done = false; private stir = 2; private drift = new Vector3(); private roared = false; private combo = 0; private glow = 0; private due = -1; private room = new Vector3(); private pitch: number; private fierce: boolean;
  constructor(readonly beast: Beast, private ground: Terrain & { covered?: boolean }, private on: FoeEvents, readonly kind: Kind = KINDS.tileback, seed = 8) {
    this.name = kind.name; this.health = this.full = kind.full; this.radius = kind.radius; this.fierce = !!kind.fierce; this.rng = new Rng(seed); this.orbit = this.rng.chance(0.5) ? 1 : -1; this.pitch = kind.way === 'chip' ? 1.7 : kind.way === 'sling' ? 1.22 : 1;
    beast.state.uHide!.value.set(...kind.hide); beast.state.uTile!.value.set(...kind.tile);
    this.body = new Body(beast.puppet, (x, z) => ground.height(x, z), kind.scale, kind.bones);
    this.body.onStep = (p, f) => { const w = kind.scale / KINDS.tileback.scale; on.step(p, f * w); if (kind.way === 'maul') on.shake(0.10 + 0.06 * f); this.body.rattle(0.25 * f); };
  }
  private say(k: string, at: Vector3, f: number) { this.on.sound(k, at, f * (this.kind.way === 'chip' ? 0.6 : 1), this.pitch); }
  get pos() { return this.body.pos; }
  get alive() { return this.mood !== 'dead'; }
  get up() { return this.mood !== 'hidden' && this.mood !== 'dead'; }
  get hunting() { return this.up; }
  get far() { return this.act === SLING; }
  get striking() { return this.mood === 'act' && !!this.act && this.t < this.act.to + 0.05; }
  aim(her: Vector3) { return this.up || (this.mood === 'hidden' && this.pos.distanceTo(her) < 2.6) ? this.pos : null; }
  crown(out: Vector3) { this.body.world('Head', undefined, out); out.y = Math.max(out.y + 0.42 * this.kind.scale, 1.58 * this.kind.scale); return out; }
  shades(set: Parameters<Foe['shades']>[0]) { const [L, R] = this.body.feet, k = this.kind.scale / 1.2, r = (this.alive ? 0.26 : 0.01) * k, C = this.body.P.Hips!.clone().applyMatrix4(this.body.root); set(0, L.pos.x, L.pos.y, L.pos.z, r); set(1, R.pos.x, R.pos.y, R.pos.z, r); set(2, C.x, Math.min(C.y, 0.35 * k), C.z, this.mood === 'hidden' && this.pit ? 0.01 : 0.85 * k); }
  jolt(x: number, z: number) { const e = this.beast.puppet; for (const o of [e.mesh, e.cast]) { o.matrix.elements[12]! = this.pos.x + x; o.matrix.elements[14]! = this.pos.z + z; o.matrixWorld.copy(o.matrix); } }
  get shown() { return [this.beast.puppet.mesh]; }
  get casts() { return [this.beast.puppet.cast]; }
  /** What a weapon can meet: middle, radius. */
  targets(): [Vector3, number][] { const b = this.body, k = this.kind.scale / 1.2, w = this.kind.way === 'chip' ? 1.35 : 1; return [[b.world('Chest'), 0.46 * k * w], [b.world('Head'), 0.26 * k * w], [b.world('Hips'), 0.36 * k * w], [b.world('Shell', SLAB), 0.42 * k]]; }

  private fresh() { this.mood = 'hidden'; this.health = this.full; this.t = this.poise = this.hurt = this.cracks = this.firm = this.sore = 0; this.act = null; this.roared = false; this.glow = 0; this.due = -1; this.beast.state.uDead.value = this.beast.state.uHurt.value = this.beast.state.uWarm.value = 0; }
  /** Folded up in the hollow under a loose stone, slab outward. */
  lie(x: number, z: number, yaw: number) {
    const b = this.body; this.fresh(); this.pit = true; this.hide = HIDE;
    if ('covered' in this.ground) this.ground.covered = true;
    b.pos.set(x, 0, z); b.yaw = yaw; b.afloat = true; b.sink = -1; b.look = 0; b.lookY = 0; b.breath = 0; b.set(this.hide); b.vel.set(0, 0, 0); b.update(0);
    // Slide the whole body until the slab sits where the stone should be.
    const s = b.world('Shell', new Vector3(0, 1.075, -0.235).addScaledVector(new Vector3(0, 0.559, -0.829), 0.048)); b.pos.x += x - s.x; b.pos.z += z - s.z; b.sink += 0.148 - s.y; this.rise = b.sink; b.set(this.hide); b.update(0);
  }
  /** Curled up asleep where it is. */
  curl(x: number, z: number, yaw: number) { const b = this.body; this.fresh(); this.pit = false; this.hide = HEAP; b.pos.set(x, 0, z); b.yaw = yaw; b.afloat = false; b.sink = 0; b.look = b.lookY = 0; b.breath = 0.6; b.set(HEAP); b.vel.set(0, 0, 0); b.update(0); this.stir = this.rng.f(1, 5); }
  wake() {
    if (this.mood !== 'hidden') return; this.mood = 'rising'; this.t = 0; this.due = -1; this.track = this.pit ? RISE : STIR; this.track.start({ ...this.body.now }); this.on.woke();
    if (this.pit) this.on.sound('grind', this.pos, 1); else { this.say('snarl', this.pos, 0.9); this.on.chips(this.body.world('Shell'), 5); }
  }
  rouse(after: number) { if (this.mood === 'hidden' && this.due < 0) this.due = after; }
  hear(at: Vector3, loud: number) { if (this.mood === 'hidden' && !this.pit && this.pos.distanceTo(at) < loud * 0.55) this.rouse(0.25); }

  /** Takes a blow. Says whether it met flesh or the slab. */
  strike(b: Blow): 'flesh' | 'slab' | 'none' {
    if (this.mood === 'dead') return 'none'; if (this.mood === 'hidden' && this.pit) { this.body.rattle(1.2); this.wake(); return 'slab'; }
    // Caught asleep, it pays for it.
    const nap = this.mood === 'hidden'; if (nap) this.wake();
    const B = this.body, K = this.kind, light = 0.52 / K.radius, dx = B.pos.x - b.from.x, dz = B.pos.z - b.from.z, d = Math.hypot(dx, dz) || 1, front = -(dx * Math.sin(B.yaw) + dz * Math.cos(B.yaw)) / d, slab = !nap && K.way !== 'chip' && front < -0.30, k = (b.heavy ? 1.75 : 0.72 + b.damage * 0.03) * (slab ? 0.6 : 1);
    const soft = nap ? 1.6 : this.mood === 'reel' ? 1.3 : 1; this.health = Math.max(0, this.health - b.damage * (slab ? 0.4 : 1) * soft); this.hurt = 1;
    B.struck(dx / d, dz / d, k * Math.min(1.35, light), b.side, b.down); this.drift.addScaledVector(new Vector3(dx / d, 0, dz / d), (b.heavy ? 3.6 : 1.5) * (slab ? 0.6 : 1) * light * light);
    if (slab) { this.cracks++; this.on.chips(b.point, b.heavy ? 26 : 12); } else if (K.way !== 'maul') this.on.chips(b.point, b.heavy ? 9 : 4);
    if (this.health <= 0) { this.mood = 'dead'; this.t = 0; this.act = null; B.afloat = false; B.sink = 0; this.track = FALL; FALL.start({ ...B.now }); B.breath = 0; this.say('fall', B.pos, 1); this.on.died(); return slab ? 'slab' : 'flesh'; }
    this.poise += b.poise * (slab ? 0.5 : 1);
    const winding = !!this.act && this.t < this.act.from * 0.7, rising = this.mood === 'rising' && this.pit;
    if (this.poise >= K.poise && this.firm <= 0 && !rising && (this.mood !== 'reel' || K.way === 'chip')) { this.poise = 0; this.mood = 'reel'; this.act = null; this.t = 0; B.afloat = false; B.sink = 0; this.track = REEL; REEL.start({ ...B.now }); this.say('reel', B.world('Head'), 1); }
    else if (winding && b.heavy) { this.act = null; this.mood = 'stalk'; this.wait = 0.5; this.combo = 0; this.say('yelp', B.world('Head'), 0.9); }
    else if (!this.act) { /* Two blows it will take; at the third it hits back. */ this.sore++; this.wait = Math.min(this.wait, this.sore >= 2 ? 0.05 : 0.45); this.say('yelp', B.world('Head'), 0.55 + 0.2 * k); }
    return slab ? 'slab' : 'flesh';
  }

  private begin(a: Act) { this.act = a; this.mood = 'act'; this.t = 0; this.sore = 0; this.track = a.track; this.track.start({ ...this.body.now }); this.struckHer = this.done = false; this.acts++; this.say(a.heavy ? 'roar' : 'snarl', this.body.world('Head'), a.heavy ? 1 : 0.8); }
  /** Which blow, from here, if it is its turn. */
  private choose(d: number, low: boolean, dt: number) {
    const w = this.kind.way, r = this.rng;
    if (w === 'maul') {
      if (this.combo > 0 && d < 2.6) { this.combo--; this.begin(this.combo ? SWEEP : SLAM); }
      else if (d < 2.15) { if (!this.on.turn()) { this.wait = r.f(0.35, 0.7); return; } const q = r.f(0, 1); this.combo = low && this.fierce && q < 0.55 ? 2 : 0; this.begin(q < 0.50 ? CLAW_CUT : q < (low ? 0.8 : 0.68) ? SWEEP : SLAM); }
      else if (d < 3.3 && r.chance(dt * 2.2) && this.on.turn()) { this.combo = 0; this.begin(SLAM); }
    } else if (w === 'chip') { if (d < 2.7 && d > 0.9) { if (this.on.turn()) this.begin(d < 1.35 ? CLAW_CUT : POUNCE); else this.wait = r.f(0.3, 0.7); } else if (d <= 0.9 && this.on.turn()) this.begin(CLAW_CUT); }
    else if (d < 1.7) { if (this.on.turn()) this.begin(CLAW_CUT); else this.wait = r.f(0.3, 0.6); }
    else if (d < 8.5) { if (this.on.turn(true)) this.begin(SLING); else this.wait = r.f(0.4, 0.9); }
  }

  /** Lying flush, it must not throw a shadow on itself. */
  private lid() { this.beast.puppet.cast.visible = (this.mood !== 'hidden' || !this.pit) && this.beast.puppet.mesh.visible; }
  update(dt: number, her: Vector3, herAlive: boolean) {
    const b = this.body, st = this.beast.state, K = this.kind, way = K.way, quick = K.quick, was = this.t; this.t += dt * (this.mood === 'act' ? this.tempo : this.mood === 'reel' || this.mood === 'dead' ? (way === 'chip' ? 1.5 : 1) : this.mood === 'rising' && !this.pit ? 1.1 : 1);
    const dx = her.x - b.pos.x, dz = her.z - b.pos.z, d = Math.hypot(dx, dz) || 1, to = Math.atan2(dx, dz), off = wrap(to - b.yaw); let turn = 0; const vel = new Vector3();
    this.hurt = Math.max(0, this.hurt - dt / 0.16); st.uHurt.value = this.hurt * this.hurt; this.poise = this.firm > 0 ? 0 : Math.max(0, this.poise - dt * 0.4); this.firm = Math.max(0, this.firm - dt);
    let glow = 0;
    if (this.mood === 'hidden') {
      // It breathes. Now and then the stone lifts a finger's width and settles.
      if ((this.stir -= dt) < 0) { this.stir = this.rng.f(2.4, 4.6); b.rattle(this.pit ? 0.5 : 0.25); if (this.pit) { this.on.burst(b.pos, 0.12); this.on.sound('grind', b.pos, 0.28); } }
      if (this.pit) b.sink = this.rise + 0.012 * Math.max(0, Math.sin(Math.PI * clamp((this.stir - 0.2) / 0.7))); else { b.want.hy = HEAP.hy! + 0.018 * Math.sin(this.t * 1.6); b.want.fn = -0.9; } b.snap = 6;
      if (this.due >= 0 && (this.due -= dt) < 0) this.wake(); else if (d < (this.pit ? 3.1 : 2.5) && herAlive) this.wake();
    } else if (this.mood === 'rising' && this.pit) {
      const t = this.t; this.track.at(Math.min(t, RISE.end), b.want); b.snap = t < 0.6 ? 6 : 5;
      if (t < 0.55) { b.sink = this.rise + 0.03 * smooth(0, 0.5, t) + 0.010 * Math.sin(t * 70); if (Math.floor(t * 14) !== Math.floor(was * 14)) { b.rattle(0.7); this.on.shake(0.13); this.on.burst(b.pos, 0.2); } }
      else {
        if ('covered' in this.ground && this.ground.covered) { this.ground.covered = false; this.on.burst(b.pos, 1.4); this.on.sound('burst', b.pos, 1); this.on.shake(0.55); this.on.chips(new Vector3(b.pos.x, 0.1, b.pos.z), 22); }
        const k = smooth(0.55, 1.15, t); b.sink = mix(this.rise + 0.03, -0.10, k) + 0.10 * Math.sin(Math.PI * k);
        if (t > 1.12 && b.afloat) { b.afloat = false; b.sink = 0; b.step(0, 0.26, 0.2); b.breath = 1; }
      }
      if (t > 1.5 && !this.roared) { this.roared = true; this.on.sound('roar', b.world('Head'), 1.25); this.on.shake(0.5); }
      if (t > 1.6 && t < 2.4) { this.on.shake(dt * 1.3); glow = 1; }
      turn = clamp(off * 3, -2.4, 2.4) * smooth(1.0, 1.4, t); vel.set(Math.sin(b.yaw), 0, Math.cos(b.yaw)).multiplyScalar(0.55 * smooth(1.1, 1.3, t) * smooth(1.9, 1.6, t));
      if (t > RISE.end - 0.2) { this.mood = 'stalk'; this.wait = 0.35; }
    } else if (this.mood === 'rising') {
      const t = this.t; this.track.at(Math.min(t, STIR.end), b.want); b.snap = 5.5; b.breath = 1; turn = clamp(off * 4, -4, 4) * smooth(0.2, 0.5, t); if (t > 0.6 && !this.roared) { this.roared = true; this.say(way === 'maul' ? 'roar' : 'snarl', b.world('Head'), way === 'maul' ? 1 : 0.9); } glow = smooth(0.5, 0.8, t) * smooth(1.4, 1.1, t);
      if (t > STIR.end - 0.1) { this.mood = 'stalk'; this.wait = this.rng.f(0.3, 1.0); }
    } else if (this.mood === 'stalk') {
      Object.assign(b.want, G); b.snap = 4.5; this.wait -= dt; turn = clamp(off * 4, -3.0 * quick, 3.0 * quick);
      const low = this.health < this.full * (this.fierce ? 0.8 : 0.5); this.tempo = quick * (low && way === 'maul' ? 1.1 : 1);
      if (this.rng.chance(dt * 0.35)) this.orbit = -this.orbit;
      // Close in when it has made up its mind, otherwise prowl round just out of reach. The thrower would rather have the room between them.
      const set = this.wait < 0.25, near = way === 'maul' ? (set ? 1.5 : 2.7) : way === 'chip' ? (set ? 1.8 : 3.0) : 4.6, go = way === 'sling' ? (d < 3.6 ? -clamp((3.6 - d) * 1.6, 0, 2.2) : clamp(d - 5.6, 0, 1.6)) : clamp((d - near) * 1.5, -0.9 * quick, (set ? 2.1 : 1.3) * quick), side = this.orbit * (way === 'sling' ? 0.8 : 0.62 * quick) * smooth(way === 'sling' ? 8 : 4.8, 2.8, d) * (set && way !== 'sling' ? 0.2 : 1);
      vel.set((dx / d) * go + (dz / d) * side, 0, (dz / d) * go - (dx / d) * side); vel.addScaledVector(this.on.apart(this.room), 1.5); b.want.sw = clamp(off * 0.4, -0.4, 0.4); b.want.np = -0.05; b.want.jw = 0.12 + 0.1 * Math.max(0, Math.sin(this.t * 1.7)); b.want.fn = 0.3 * Math.max(0, Math.sin(this.t * 0.9));
      if (way === 'chip') { b.want.hy = -0.05 + 0.03 * Math.sin(this.t * 7); b.want.np = -0.22; b.want.lx = 0.60; b.want.ly = 0.72 + 0.05 * Math.sin(this.t * 5); b.want.lz = 0.34; b.want.lc = -0.3; b.want.rx = -0.60; b.want.ry = 0.70 - 0.05 * Math.sin(this.t * 5); b.want.fn = 0.5 + 0.5 * Math.sin(this.t * 4.3); }
      if (this.wait <= 0 && herAlive && Math.abs(off) < 0.6) this.choose(d, low, dt);
      if (!herAlive) { vel.set(0, 0, 0); b.want.np = 0.1; }
    } else if (this.mood === 'act') {
      const a = this.act!, t = this.t; a.track.at(Math.min(t, a.end), b.want); b.snap = t < a.from * 0.85 ? 5 : a.snap; glow = smooth(0.1, a.from, t) * smooth(a.to + 0.3, a.to, t);
      turn = t < a.lock ? clamp(off * 6, -3.6, 3.6) : 0;
      for (const [t0, t1, far] of a.move) if (t >= t0 && t < t1) { const k = (far / (t1 - t0)) * this.tempo, stop = clamp((d - 0.95 + (a === POUNCE ? 0.35 : 0)) * 4); vel.set(Math.sin(b.yaw) * k * stop, 0, Math.cos(b.yaw) * k * stop); }
      if (a === POUNCE) { const u = (t - 0.86) / 0.30; if (u > 0 && u < 1) { b.afloat = true; b.sink = 0.40 * Math.sin(Math.PI * u); } else if (b.afloat) { b.afloat = false; b.sink = 0; this.on.burst(b.pos, 0.45); this.on.sound('slam', b.pos, 0.25, 1.6); b.step(0, 0.12, 0.05); } }
      if (a === SLING) {
        if (t >= 0.46 && was < 0.46) { b.rattle(1.6); this.on.chips(b.world('Shell'), 5); this.on.sound('chips', b.pos, 0.7); }
        if (t >= 0.46 && t < a.from) this.on.hold(b.world('FingL', CLAW), b.Q.HandL!); else if (t >= a.from && !this.done) { this.done = true; this.on.hurl(b.world('FingL', CLAW), a.damage * K.hurt); }
      }
      if (was < a.from - 0.02 && t >= a.from - 0.02) this.say('sweepLow', b.world('HandR'), a.heavy ? 1 : 0.7);
      if (a.reach > 0 && t >= a.from && t <= a.to + 0.03 && !this.struckHer && herAlive) {
        const at = this.limb(a), reach = a.reach * Math.min(1, K.scale / 1.05) + 0.30, h = Math.hypot(at.x - her.x, at.z - her.z), mid = b.world(a.limb === 'maul' ? 'HandR' : a.limb === 'body' ? 'Chest' : 'ForeL'), h2 = Math.hypot((at.x + mid.x) / 2 - her.x, (at.z + mid.z) / 2 - her.z);
        if (Math.min(h, h2) < reach && at.y < her.y + 2.0 && Math.abs(off) < 1.5) { this.struckHer = true; this.on.reach(Math.round(a.damage * K.hurt), a.heavy, b.pos); }
      }
      if (a.heavy && t >= a.to - 0.015 && !this.done) { this.done = true; const at = this.limb(a); at.y = Math.max(0, this.ground.height(at.x, at.z)); this.on.sound('slam', at, 1); this.on.burst(at, 2); this.on.chips(at, 18); this.on.shake(0.85); b.rattle(1.5); b.push.drop.v -= 1.0; }
      if (t >= a.end) { this.act = null; this.mood = 'stalk'; this.wait = this.combo > 0 ? 0.02 : way === 'sling' ? this.rng.f(1.3, 2.4) : this.rng.f(0.6, 1.5) * (this.fierce ? 0.75 : 1); }
    } else if (this.mood === 'reel') {
      REEL.at(Math.min(this.t, REEL.end), b.want); b.snap = 5; turn = clamp(off, -0.6, 0.6); if (this.t > (way === 'maul' ? REEL.end : 1.05)) { this.mood = 'stalk'; this.wait = way === 'maul' ? 0.15 : 0.5; this.firm = way === 'maul' ? 7 : way === 'sling' ? 2.5 : 0; }
    } else {
      FALL.at(Math.min(this.t, FALL.end), b.want); b.snap = this.t < 0.9 ? 6 : 8; st.uDead.value = smooth(1.2, 3.2, this.t); const w = K.scale / 1.2;
      if (was < 1.22 && this.t >= 1.22) { this.on.sound('slam', b.pos, 0.85 * w, this.pitch); this.on.burst(b.world('Chest'), 1.7 * w * w); this.on.shake(0.6 * w * w); this.on.chips(b.world('Shell'), 16); b.rattle(1.4); }
    }
    this.glow += (glow - this.glow) * ease(8, dt); st.uWarm.value = this.glow;
    b.yaw += turn * dt; b.look = clamp(wrap(to - b.yaw), -0.95, 0.95) * (this.up ? 1 : 0); b.lookY = this.up ? clamp(0.10 - (d - 1) * 0.02, -0.1, 0.12) - (way === 'chip' ? 0.16 : 0) : 0;
    this.drift.multiplyScalar(Math.exp(-7.5 * dt)); vel.add(this.drift); const k = this.mood === 'stalk' ? ease(6 * quick, dt) : ease(22, dt); b.vel.lerp(vel, k);
    if (this.mood !== 'hidden' && !(this.pit && b.afloat && this.mood === 'rising')) { b.pos.addScaledVector(b.vel, dt); this.ground.resolve(b.pos, this.radius, b.vel); }
    b.update(dt); this.lid();
  }
  limb(a: Act) { return a.limb === 'maul' ? this.body.world('Weapon', MAUL) : a.limb === 'body' ? this.body.world('Head') : this.body.world('FingL', CLAW); }
}
