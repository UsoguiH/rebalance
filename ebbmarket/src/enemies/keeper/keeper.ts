import { Matrix4, Quaternion, Vector3 } from 'three';
import { Rng } from '../../assets/rng';
import { Track, type Key, type Pose } from '../../combat/keys';
import type { Room } from '../../dungeon/plan';
import { CX, CZ, HERE } from '../../dungeon/shape';
import { SWIRL, WAVE } from '../../dungeon/water';
import { clamp, ease, mix, smooth, Spring, wrap } from '../../player/motion';
import type { Chimer } from '../chimer/chimer';
import type { Blow, Foe, FoeEvents } from '../foe';
import { FINGERS, K, LINK, LINKS, PALM, REST, type Giant } from './model';

/**
 * lean forward, roll to the side, twist; how high he sits; his head: nod, turn; left and right wrist in metres from the
 * middle of the well (x to his left, y up, z the way he faces); left palm laid flat; fingers curled; the hatch.
 */
const C = ['ln', 'rl', 'tw', 'hy', 'nd', 'tn', 'lx', 'ly', 'lz', 'rx', 'ry', 'rz', 'pf', 'cu', 'ht'] as const; type C = (typeof C)[number]; type P = Pose<C>;
const REST_: P = { ln: 0.12, rl: 0, tw: 0, hy: 0, nd: 0.10, tn: 0, lx: 1.75, ly: 0.75, lz: 1.05, rx: -1.70, ry: 1.00, rz: 1.10, pf: 0.4, cu: 0.25, ht: 0 };
const T = (...k: Key<C>[]) => new Track(C, REST_, k);
/** Bent over the well with his arms in it: what she sees when the gate opens. */
const SLEEP: P = { ...REST_, ln: 0.62, hy: -0.55, nd: 0.55, lx: 1.25, ly: 0.25, lz: 1.75, rx: -1.30, ry: 0.20, rz: 1.70, pf: 1, cu: 0.05 };
const WAKE = T([0.9, { ln: 0.42, hy: -0.30, nd: -0.10, lx: 1.45, ly: 0.30, lz: 1.75, rx: -1.45, ry: 0.35, rz: 1.60, pf: 1, cu: 0.0 }], [2.1, { ln: -0.16, hy: 0.10, nd: -0.42, lx: 1.95, ly: 1.75, lz: 0.75, rx: -1.90, ry: 1.90, rz: 0.60, pf: 0, cu: 0.5 }], [3.2, { ln: -0.12, hy: 0.10, nd: -0.36, lx: 1.95, ly: 1.70, lz: 0.80, rx: -1.90, ry: 1.85, rz: 0.65, pf: 0, cu: 0.5 }], [4.0, {}]);
/** The left hand goes up, waits, and comes down flat. Then it stays where it fell for as long as it takes to be hurt. */
const PALM_ = T([0.45, { ln: 0.0, tw: 0.28, nd: 0.02, lx: 1.70, ly: 2.55, lz: 0.55, pf: 0.7, cu: 0.0, rx: -1.75, ry: 0.80, rz: 0.95 }], [0.92, { ln: -0.10, tw: 0.34, hy: 0.10, nd: 0.08, lx: 1.30, ly: 3.25, lz: 0.75, pf: 0.9, cu: -0.1, rx: -1.80, ry: 0.75, rz: 0.85 }], [1.04, { ln: 0.78, tw: -0.12, hy: -0.10, nd: -0.30, lx: 0.45, ly: 0.30, lz: 3.10, pf: 1, cu: 0, rx: -1.70, ry: 0.70, rz: 0.60 }], [2.45, { ln: 0.80, tw: -0.12, hy: -0.12, nd: -0.28, lx: 0.45, ly: 0.26, lz: 3.10, pf: 1, cu: 0.10, rx: -1.70, ry: 0.70, rz: 0.60 }], [2.85, { ln: 0.35, tw: 0.10, lx: 1.20, ly: 1.10, lz: 1.90, pf: 0.4, cu: 0.3 }], [3.25, {}]);
/** The plug, all the way round at the height of her knees. */
const SWING = T([0.55, { ln: 0.10, tw: -0.55, nd: 0.10, rx: -1.75, ry: 1.55, rz: -0.65, lx: 1.45, ly: 0.95, lz: 1.45 }], [1.10, { ln: 0.16, tw: -0.80, rl: 0.10, nd: 0.08, rx: -1.65, ry: 1.60, rz: -1.10, lx: 1.30, ly: 1.00, lz: 1.60 }], [1.40, { ln: 0.22, tw: 0.10, rl: 0, rx: -1.10, ry: 1.35, rz: 1.70, lx: 1.75, ly: 1.05, lz: 0.65 }], [1.72, { ln: 0.18, tw: 0.78, rl: -0.12, rx: 0.55, ry: 1.35, rz: 1.95, lx: 1.85, ly: 1.05, lz: 0.10 }], [2.30, { ln: 0.12, tw: 0.70, rx: 0.40, ry: 1.10, rz: 1.75, lx: 1.80, ly: 0.95, lz: 0.25 }], [2.95, {}]);
/** The plug, thrown up and brought down on the spot where she stood. */
const THROW = T([0.50, { ln: -0.06, tw: -0.30, nd: -0.10, rx: -1.45, ry: 2.35, rz: 0.10, lx: 1.70, ly: 0.90, lz: 1.35 }], [0.90, { ln: -0.16, tw: -0.36, hy: 0.10, nd: -0.18, rx: -1.10, ry: 3.15, rz: 0.10, lx: 1.75, ly: 1.00, lz: 1.40 }], [1.22, { ln: 0.52, tw: 0.16, nd: -0.10, rx: -0.45, ry: 1.30, rz: 2.45, lx: 1.80, ly: 0.80, lz: 0.70 }], [2.20, { ln: 0.50, tw: 0.12, nd: -0.08, rx: -0.55, ry: 1.10, rz: 2.35, lx: 1.80, ly: 0.80, lz: 0.75 }], [2.75, { ln: 0.12, tw: -0.20, rx: -1.45, ry: 1.40, rz: 1.35 }], [3.1, {}]);
/** Plug down into the well; three times both hands into the water; plug out again. */
const FLOOD = T([0.6, { ln: -0.05, nd: 0.15, rx: -0.55, ry: 2.65, rz: 1.35, lx: 0.65, ly: 2.55, lz: 1.35, pf: 0.3, cu: 0.6 }], [1.05, { ln: 0.42, hy: -0.12, nd: 0.35, rx: -0.45, ry: 0.55, rz: 1.65, lx: 0.45, ly: 0.65, lz: 1.65, pf: 0.8, cu: 0.6 }], [2.2, { ln: 0.42, hy: -0.12, nd: 0.30, rx: -0.45, ry: 0.50, rz: 1.65, lx: 0.45, ly: 0.60, lz: 1.65, pf: 0.8, cu: 0.6 }], [3.0, {}]);
const SLAP = T([0.75, { ln: -0.14, hy: 0.14, nd: -0.20, lx: 1.75, ly: 2.95, lz: 0.75, rx: -1.70, ry: 2.90, rz: 0.75, pf: 0.8, cu: 0 }], [1.0, { ln: -0.16, hy: 0.16, nd: -0.22, lx: 1.70, ly: 3.05, lz: 0.75, rx: -1.65, ry: 3.00, rz: 0.75, pf: 0.8, cu: 0 }], [1.13, { ln: 0.62, hy: -0.18, nd: -0.15, lx: 1.15, ly: 0.45, lz: 2.55, rx: -1.15, ry: 0.50, rz: 2.45, pf: 1, cu: 0 }], [1.65, { ln: 0.55, hy: -0.15, nd: -0.12, lx: 1.20, ly: 0.50, lz: 2.45, rx: -1.20, ry: 0.55, rz: 2.35, pf: 1, cu: 0.1 }], [2.2, {}]);
const PULL = T([0.55, { ln: 0.50, hy: -0.15, nd: 0.35, rx: -0.45, ry: 0.55, rz: 1.70, lx: 0.45, ly: 0.60, lz: 1.70, pf: 0.4, cu: 0.8 }], [1.20, { ln: 0.46, hy: -0.10, nd: 0.10, rx: -0.45, ry: 0.80, rz: 1.70, lx: 0.45, ly: 0.90, lz: 1.70, pf: 0.4, cu: 0.8 }], [1.55, { ln: -0.30, hy: 0.16, nd: -0.45, rx: -1.10, ry: 3.05, rz: 0.75, lx: 1.60, ly: 2.30, lz: 0.90, pf: 0, cu: 0.5 }], [2.30, { ln: -0.24, hy: 0.10, nd: -0.35, rx: -1.35, ry: 2.80, rz: 0.75, lx: 1.75, ly: 1.95, lz: 0.95, cu: 0.5 }]);
/** Spent: down over the rim, the door over his heart sprung open. */
const DOWN: Partial<P> = { ln: 0.60, hy: -0.52, nd: 0.62, tn: 0.30, rl: 0.10, lx: 1.85, ly: 0.34, lz: 1.95, rx: -1.85, ry: 0.28, rz: 1.75, pf: 1, cu: 0.15, ht: 1.75, tw: 0 };
const SLUMP = T([0.55, { ...DOWN, ln: 0.70, hy: -0.60, ht: 0.3 }], [0.90, DOWN], [1.15, { ...DOWN, ht: 1.95 }], [6.4, { ...DOWN, nd: 0.55 }], [7.0, { ln: 0.35, hy: -0.2, nd: 0.0, ht: 0.2, lx: 1.75, ly: 0.60, lz: 1.65, rx: -1.70, ry: 0.65, rz: 1.60, pf: 0.8 }], [7.6, {}]);
const FALL = T([0.55, { ln: -0.36, hy: 0.18, nd: -0.55, ht: 1.9, lx: 1.95, ly: 2.55, lz: 0.55, rx: -1.95, ry: 2.65, rz: 0.45, cu: 0.6 }], [1.25, { ln: -0.30, hy: 0.10, nd: -0.50, rl: 0.10, ht: 1.7, lx: 1.70, ly: 2.75, lz: 0.75, rx: -1.95, ry: 2.35, rz: 0.55, cu: 0.7 }], [1.95, { ln: 0.85, hy: -0.75, nd: 0.70, rl: 0.14, ht: 1.95, lx: 1.50, ly: 0.22, lz: 2.45, rx: -1.75, ry: 0.22, rz: 2.05, pf: 1, cu: 0.1 }], [3.6, { ln: 0.92, hy: -1.02, nd: 0.80, rl: 0.17, tn: 0.35, ht: 1.80, lx: 1.45, ly: 0.18, lz: 2.35, rx: -1.70, ry: 0.18, rz: 1.95, pf: 1, cu: 0.3 }]);

type Deed = 'sleep' | 'wake' | 'idle' | 'palm' | 'swing' | 'throw' | 'flood' | 'slap' | 'pull' | 'slump' | 'dead';
const DEED: Partial<Record<Deed, Track<C>>> = { wake: WAKE, palm: PALM_, swing: SWING, throw: THROW, flood: FLOOD, slap: SLAP, pull: PULL, slump: SLUMP, dead: FALL };
/** How high the water stands while the plug is in. */
export const BRIM = 0.52;
/** How far down in the well he sits. */
const SEAT = 0.88;
const UP = new Vector3(0, 1, 0), q0 = new Quaternion(), e0 = new Quaternion();

/** The Drain Keeper. He never leaves his well; the room is his weapon. */
export class Keeper implements Foe {
  readonly name = 'The Marrow Keeper'; readonly full = 720; health = 720; readonly radius = 1.6; readonly soft = true; readonly pos = new Vector3(CX, 0, CZ); deed: Deed = 'sleep'; t = 0;
  private pose: P = { ...SLEEP }; private from: P = { ...SLEEP }; private yaw = 0; private turn = 0; private T = 0; private wait = 0.6; private hurt = 0; private glow = 0; private rng = new Rng(4); private struck = false; private flooded = 0; private slaps = 0; private child = false; private rage = false; private count = 0;
  private spin = new Spring(0, 1.2, 0.25); private crownA = 0; private wheelA = 0; private beard = new Spring(0, 1.3, 0.12); private beardX = new Spring(0, 1.2, 0.12); private shove = new Spring(0, 4, 0.35); private headAt = new Vector3(); private palmAt = new Vector3(); private heartAt = new Vector3(); private fist = new Vector3(); private wasLean = 0;
  /** The plug: where it is, how it lies, who holds it. */
  readonly plug = new Vector3(); private plugV = new Vector3(); private spot = new Vector3(); private plugYaw = 0; private taut = 0; private landed = false; private wave = -1; private waveHit = false; private sink = 0;
  constructor(private g: Giant, private room: Room, private on: FoeEvents, private spawn: (at: Vector3, yaw: number) => Chimer) { this.plug.set(CX - 2.9, 0.32, CZ + 1.6); g.state.uDead.value = g.state.uHurt.value = 0; WAVE.value.set(CX, CZ, 0, 0); SWIRL.value.set(0, 0, 0, 0); this.solve(0); this.rope(); }
  get alive() { return this.deed !== 'dead'; }
  get up() { return this.alive && this.deed !== 'sleep'; }
  get hunting() { return this.up; }
  get shown() { return [this.g.puppet.mesh, ...this.g.gear]; } get casts() { return this.g.casts as never; }
  private get handDown() { return this.deed === 'palm' && this.t > 1.02 && this.t < 2.5; }
  private get open() { return this.deed === 'slump' && this.t > 0.85 && this.t < 6.7; }
  aim(her: Vector3) { if (!this.up) return null; if (this.open) return this.heartAt; if (this.handDown && this.palmAt.distanceTo(her) < 2.6) return this.palmAt; const x = her.x - CX, z = her.z - CZ, l = Math.hypot(x, z) || 1; return l < 3.7 ? this.rim.set(CX + (x / l) * 1.35, 0.95, CZ + (z / l) * 1.35) : this.chest.set(CX, 1.3, CZ); }
  private rim = new Vector3(); private chest = new Vector3();
  crown(out: Vector3) { out.copy(this.headAt); out.y += 0.95; return out; }
  targets(): [Vector3, number][] { if (!this.up) return []; const l: [Vector3, number][] = []; if (this.open) l.push([this.heartAt, 0.62]); if (this.handDown) l.push([this.palmAt, 0.55]); l.push([this.trunk, 1.45]); return l; }
  private trunk = new Vector3(CX, 0.95, CZ);
  shades(set: Parameters<Foe['shades']>[0]) { const p = this.palmAt, f = this.plug; set(0, p.x, 0, p.z, p.y < 1.4 ? 0.7 : 0.01); set(1, f.x, Math.max(0, f.y - 0.4), f.z, f.y < 2 ? 0.55 : 0.01); set(2, CX, 0, CZ, 0.01); }
  jolt(x: number, z: number) { for (const o of [this.g.puppet.mesh, this.g.puppet.cast]) { o.matrix.makeTranslation(x, 0, z); o.matrixWorld.copy(o.matrix); } }
  strike(b: Blow): 'flesh' | 'slab' | 'none' {
    if (!this.up) return 'none'; const heart = this.open && b.point.distanceTo(this.heartAt) < 0.95, hand = !heart && this.handDown && b.point.distanceTo(this.palmAt) < 0.95, soft = heart || hand;
    this.health = Math.max(0, this.health - b.damage * (heart ? 2 : hand ? 1.15 : 0.28)); this.hurt = heart ? 1 : hand ? 0.8 : 0.25; this.shove.v += (b.heavy ? 1.6 : 0.8) * (soft ? 1.4 : 0.5); this.beardX.v += b.side * (b.heavy ? 3 : 1.5); this.spin.v += b.side * 2;
    if (!soft) this.on.chips(b.point, b.heavy ? 8 : 4); if (heart) this.on.sound('tank', b.point, 0.9);
    if (this.health <= 0) { this.go('dead'); this.on.sound('keeper', this.headAt, 1.3); this.on.died(); return 'flesh'; }
    if (!this.rage && this.health < this.full * 0.5) this.rage = true; return soft ? 'flesh' : 'slab';
  }
  private go(d: Deed) { this.deed = d; this.t = 0; this.struck = false; this.from = { ...this.pose }; DEED[d]?.start(this.from); }
  /** She was in the way of it. */
  private hit(damage: number, heavy: boolean, from: Vector3) { this.struck = true; this.on.reach(damage, heavy, from); }

  update(dt: number, her: Vector3, alive: boolean) {
    const speed = this.rage && this.deed !== 'slump' && this.alive ? 1.17 : 1; this.T += dt; const was = this.t; this.t += dt * speed; const t = this.t, at = (s: number) => was < s && t >= s, st = this.g.state, dx = her.x - CX, dz = her.z - CZ, far = Math.hypot(dx, dz), to = Math.atan2(dx, dz); let turn = 1.1, glow = 0.12, held = true; const D = this.deed, flat = new Vector3();
    this.hurt = Math.max(0, this.hurt - dt / 0.18); st.uHurt.value = this.hurt ** 2;
    if (D === 'sleep') { turn = 0; glow = 0.0; if (alive && (far < 6.6 || this.T > 7)) { this.go('wake'); this.on.sound('chain', this.plug, 1.2); this.on.woke(); } }
    else if (D === 'wake') { if (at(0.5)) this.on.sound('grind', this.pos, 1.3); if (at(1.5)) { this.on.sound('keeper', this.headAt, 1.4); this.on.shake(0.6); } glow = smooth(0.9, 2, t); if (t > WAKE.end) this.go('idle'); }
    else if (D === 'idle') {
      glow = 0.25; if (t > this.wait && alive) { this.count++;
        if (!this.flooded && (this.count > (this.rage ? 4 : 5) || (this.rage && !this.child))) { this.go('flood'); this.count = 0; }
        else if (this.flooded) { if (this.slaps < 3) this.go('slap'); else this.go('pull'); }
        else { // Never the same thing twice running, and what suits how far off she is.
          const w: [Deed, number][] = [['palm', far < 4.7 ? 4 : 0.6], ['swing', far < 5.7 ? 3.4 : 0.5], ['throw', far > 4.7 ? 4 : 1.4]], l = w.filter(([d]) => d !== this.last); let q = this.rng.f(0, l.reduce((n, [, k]) => n + k, 0)), pick = l[0]![0]; for (const [d, k] of l) { pick = d; if ((q -= k) < 0) break; } this.go(pick); }
        this.last = this.deed; this.on.sound(this.deed === 'palm' || this.deed === 'slap' ? 'keeperLow' : 'chain', this.deed === 'palm' ? this.headAt : this.plug, 1); }
    } else if (D === 'palm') {
      turn = t < 0.86 ? 3.0 : 0; glow = t < 1 ? smooth(0, 0.6, t) : 0.2; if (at(0.92)) this.on.sound('sweepLow', this.palmAt, 1.3);
      if (at(1.04)) { flat.set(this.palmAt.x, 0, this.palmAt.z); this.on.sound('slam', flat, 1.15); this.on.shake(1); this.on.burst(flat, 1.8); this.on.chips(flat, 14); this.beard.v += 5; } if (t > 1.0 && t < 1.12 && !this.struck && alive && Math.hypot(her.x - this.palmAt.x, her.z - this.palmAt.z) < 1.12) this.hit(24, true, this.pos);
      if (t > PALM_.end) this.idle(0.5);
    } else if (D === 'swing') {
      // Round it goes: from behind his right shoulder, past his front, to his left.
      turn = t < 0.9 ? 2.0 : 0; glow = t < 1.1 ? smooth(0.1, 0.8, t) : 0.2; held = false; const a0 = -2.35, a1 = 2.75, u = smooth(1.02, 1.85, t), a = this.yaw + mix(a0, a1, u), r = mix(3.1, 5.0, smooth(0.5, 1.2, t)) * mix(1, 0.72, smooth(1.9, 2.6, t)); if (t < 2.0) { const goalX = CX + Math.sin(a) * r, goalZ = CZ + Math.cos(a) * r, h = t < 1.02 ? 0.32 : 0.42 + 0.25 * Math.sin(Math.PI * u), k = t < 0.9 ? ease(5, dt) : 1; this.plugV.set((goalX - this.plug.x) / Math.max(dt, 1e-3), 0, (goalZ - this.plug.z) / Math.max(dt, 1e-3)); this.plug.x += (goalX - this.plug.x) * k; this.plug.z += (goalZ - this.plug.z) * k; this.plug.y += (h - this.plug.y) * ease(9, dt); this.plugYaw += dt * 5 * u * (1 - u) * 4; this.taut = smooth(0.7, 1.1, t); } else { this.taut *= Math.exp(-dt * 3); held = true; }
      if (at(1.0)) { this.on.sound('sweepLow', this.plug, 1.6); this.on.sound('chain', this.plug, 1.3); } if (at(1.35)) this.on.sound('sweepLow', this.plug, 1.6); if (t < 0.95 && Math.floor(was * 5) !== Math.floor(t * 5)) this.on.sound('grind', this.plug, 0.5);
      if (t > 1.05 && t < 1.88 && !this.struck && alive) { const off = wrap(to - a); if (Math.abs(off) < 0.24 && far > 2.75 && far < r + 0.62) this.hit(22, true, new Vector3(CX + Math.sin(a - 0.6) * far, 0, CZ + Math.cos(a - 0.6) * far)); }
      if (t > SWING.end) this.idle(0.4);
    } else if (D === 'throw') {
      turn = t < 0.95 ? 2.6 : 0; glow = t < 1 ? smooth(0, 0.7, t) : 0.2; held = false; if (t < 0.98) { this.spot.set(CX + (dx / far) * Math.min(far, 6.6), 0, CZ + (dz / far) * Math.min(far, 6.6)); const up = this.fist.clone().add(new Vector3(0, 0.55 + 0.35 * Math.sin(t * 7), 0)); this.plug.lerp(up, ease(t < 0.4 ? 4 : 9, dt)); this.landed = false; this.plugV.copy(this.plug); this.taut = 0.4; }
      else if (t < 1.36) { const u = (t - 0.98) / 0.38, a = this.plugV; this.plug.set(mix(a.x, this.spot.x, u), mix(a.y, HERE.floor(this.spot.x, this.spot.z) + 0.30, u * u) + 1.5 * u * (1 - u), mix(a.z, this.spot.z, u)); this.plugYaw += dt * 4; }
      else if (!this.landed) { this.landed = true; const f = HERE.floor(this.spot.x, this.spot.z); this.plug.set(this.spot.x, f + 0.22, this.spot.z); flat.set(this.spot.x, f, this.spot.z); this.on.sound('slam', flat, 1.25); this.on.sound('chain', flat, 1.2); this.on.shake(1.05); this.on.burst(flat, 2); this.on.chips(flat, 20); if (alive && Math.hypot(her.x - this.spot.x, her.z - this.spot.z) < 1.18) this.hit(28, true, flat.clone().lerp(this.pos, 0.02)); } else if (t > 2.2) held = true;
      if (at(0.98)) this.on.sound('sweepLow', this.fist, 1.6); if (t > THROW.end) this.idle(0.5);
    } else if (D === 'flood') {
      turn = 1; held = false; const k = smooth(0.5, 1.05, t), top = this.fist.clone().add(new Vector3(0, -0.6, 0)); this.taut = 0.2; if (t < 1.02) this.plug.lerp(new Vector3(mix(top.x, CX, 0.4), Math.max(top.y, 0.5), mix(top.z, CZ, 0.4)), ease(4 + 8 * k, dt)); else this.plug.lerp(new Vector3(CX + Math.sin(this.yaw) * 1.25, -0.55, CZ + Math.cos(this.yaw) * 1.25), ease(14, dt));
      if (at(1.05)) { this.on.sound('toll', this.pos, 1.8); this.on.sound('slam', this.pos, 0.8); this.on.shake(0.8); this.room.call.level(BRIM, 0.13); this.room.call.say('He has set the plug'); this.flooded = 1; this.slaps = 0; SWIRL.value.w = 0.35; if (this.rage && !this.child) { this.child = true; const a = this.yaw + 2.4; this.spawn(new Vector3(CX + Math.sin(a) * 3.4, 0, CZ + Math.cos(a) * 3.4), a); } }
      if (t > FLOOD.end) this.idle(0.9);
    } else if (D === 'slap') {
      held = false; turn = t < 0.9 ? 1.6 : 0; glow = t < 1.05 ? smooth(0.1, 0.8, t) : 0.2; if (at(1.13)) { flat.set(CX + Math.sin(this.yaw) * 2.6, HERE.level, CZ + Math.cos(this.yaw) * 2.6); this.on.sound('burst', flat, 1.1); this.on.sound('splash', flat, 2); this.on.shake(0.8); this.on.burst(flat, 1.8); this.slaps++; this.wave = 1.6; this.waveHit = false; } if (t > SLAP.end) this.idle(this.slaps < 3 ? 0.25 : 0.7);
    } else if (D === 'pull') {
      held = false; turn = 0.4; glow = 0.3 + 0.5 * smooth(0.2, 1.4, t); if (at(0.6)) this.on.sound('grind', this.pos, 1.4); if (t > 1.2 && t < 1.7) this.plug.lerp(this.fist.clone().add(new Vector3(0, -0.75, 0)), ease(14, dt)); if (at(1.35)) { this.on.sound('pull', this.pos, 1.5); this.on.shake(0.9); this.on.burst(new Vector3(CX + Math.sin(this.yaw) * 1.9, HERE.level, CZ + Math.cos(this.yaw) * 1.9), 2); this.room.call.level(this.room.water.low, 0.24); this.flooded = 2; this.sink = 1; } if (t > 1.7) held = true;
      if (t > PULL.end) { this.go('slump'); this.on.sound('keeperLow', this.headAt, 1.4); }
    } else if (D === 'slump') {
      turn = t < 0.5 ? 1.5 : 0; glow = 0.85 + 0.15 * Math.sin(this.T * 5) + (t > 6.4 ? -0.6 : 0); if (at(0.55)) { this.on.sound('slam', this.pos, 0.9); this.on.shake(0.7); this.on.burst(new Vector3(CX + Math.sin(this.yaw) * 2.5, 0, CZ + Math.cos(this.yaw) * 2.5), 1.2); } if (at(0.92)) { this.on.sound('tank', this.heartAt, 1.4); this.room.call.say('His heart is open'); } if (at(6.4)) this.on.sound('keeperLow', this.headAt, 1); this.flooded = 0; if (t > SLUMP.end) this.idle(0.5);
    } else { turn = 0; glow = t < 1.2 ? 1.2 : 1.2 * Math.max(0, 1 - (t - 1.2) / 2.2); st.uDead.value = smooth(1.5, 4, t); if (at(0.5)) this.on.shake(0.8); if (at(1.95)) { this.on.sound('slam', this.pos, 1.4); this.on.sound('tank', this.pos, 1.5); this.on.shake(1.2); for (const s of [-0.5, 0.2, 0.7]) this.on.burst(new Vector3(CX + Math.sin(this.yaw + s) * 2.6, 0, CZ + Math.cos(this.yaw + s) * 2.6), 1.6); } if (was < 0.05) { this.room.call.level(this.room.water.low, 0.3); SWIRL.value.z = Math.max(SWIRL.value.z, 0.6); this.sink = 1; } }
    if (D === 'idle' || D === 'sleep') { const b = D === 'sleep' ? SLEEP : REST_, k = ease(D === 'sleep' ? 9 : 4.5, dt), s = Math.sin(this.T * 1.25); for (const n of C) { let v = b[n]; if (D === 'idle') { if (n === 'ln') v += 0.035 * s; if (n === 'ly') v += 0.07 * s; if (n === 'ry') v += 0.06 * Math.sin(this.T * 1.25 - 0.5); } else if (n === 'ln') v += 0.02 * Math.sin(this.T * 0.7); this.pose[n] += (v - this.pose[n]) * k; } } else DEED[D]?.at(t, this.pose);
    if (this.up) { const w = clamp(wrap(to - this.yaw) * 2.4, -turn, turn); this.turn += (w - this.turn) * ease(6, dt); this.yaw += this.turn * dt; }
    this.glow += (glow - this.glow) * ease(8, dt); st.uWarm.value = this.glow * (0.86 + 0.14 * Math.sin(this.T * 23) * Math.sin(this.T * 7));

    // Waves run out from the well and break on the walls. The heaps of rubble stand clear of them.
    const W = WAVE.value; if (this.wave > 0) { this.wave += dt * 4.4; const h = 0.42 * smooth(1.6, 2.6, this.wave) * smooth(10.2, 7.2, this.wave); W.set(CX, CZ, this.wave, h); if (alive && !this.waveHit && Math.abs(far - this.wave) < 0.40 && h > 0.12) { const dry = HERE.floor(her.x, her.z) - HERE.level; if (dry < 0.02) { this.waveHit = true; const s = 1.2 / far; this.on.reach(14, false, new Vector3(her.x - dx * s, 0, her.z - dz * s)); } } if (this.rng.chance(dt * 26)) { const a = this.rng.f(0, 6.283); this.on.step(new Vector3(CX + Math.sin(a) * this.wave, HERE.level, CZ + Math.cos(a) * this.wave), 0.12); } if (this.wave > 10.4) { this.wave = -1; W.w = 0; } }
    // While the well drinks, everything loose goes toward it.
    const S = SWIRL.value; if (this.sink) { const deep = HERE.level - this.room.water.low; S.z += ((deep > 0.05 ? 1 : 0) - S.z) * ease(2, dt); S.w = Math.max(0, S.z); const d = HERE.level - HERE.floor(her.x, her.z); if (d > 0.06 && far > 2.6 && alive) { const pull = 1.35 * S.z * smooth(0.05, 0.3, d) * dt; her.x -= (dx / far) * pull; her.z -= (dz / far) * pull; } if (deep <= 0.05 && S.z < 0.02) { S.set(0, 0, 0, 0); this.sink = 0; } } else if (this.flooded === 1) S.w = Math.max(0, S.w - dt * 0.05);
    // At rest the plug lies on the floor by his right hand; when he turns it is dragged along.
    if (held) { const a = this.yaw - 0.95, x = CX + Math.sin(a) * 3.25, z = CZ + Math.cos(a) * 3.25, d = Math.hypot(x - this.plug.x, z - this.plug.z), y = HERE.floor(this.plug.x, this.plug.z) + 0.24; if (D !== 'sleep' && d > 0.5) { const s = Math.min(d - 0.5, dt * 2.6) / d; this.plug.x += (x - this.plug.x) * s; this.plug.z += (z - this.plug.z) * s; } this.plug.y += (y - this.plug.y) * ease(this.plug.y > y ? 7 : 12, dt); this.taut *= Math.exp(-dt * 4); if (D === 'dead') this.plug.y = y; }
    this.solve(dt); this.rope();
  }
  private last: Deed = 'sleep';
  private idle(s: number) { this.wait = s * (this.rage ? 0.7 : 1) + this.rng.f(0, 0.35); this.go('idle'); }

  private line = Array.from({ length: 141 }, () => new Vector3()); private run = [0];
  /** Bones from the pose. */
  private solve(dt: number) {
    const p = this.pose, B = this.g.puppet, root = new Matrix4().makeRotationY(this.yaw).setPosition(CX, -SEAT + p.hy, CZ), rq = new Quaternion().setFromAxisAngle(UP, this.yaw), one = new Vector3(K, K, K), R = (n: string) => REST[n]!, lean = p.ln + this.shove.step(0, dt) * -0.10, eu = (k: number, y: number, z: number) => new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), k).premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), z)).premultiply(new Quaternion().setFromAxisAngle(UP, y));
    const put = (n: string, at: Vector3, q: Quaternion) => B.bones[B.index[n]!]!.matrixWorld.compose(at.clone().applyMatrix4(root), q0.copy(rq).multiply(q), one), arm = (a: Vector3, q: Quaternion, from: string, to: string) => R(to).clone().sub(R(from)).multiplyScalar(K).applyQuaternion(q).add(a);
    const hq = eu(lean * 0.22, p.tw * 0.15, p.rl * 0.3), hips = R('Hips').clone().multiplyScalar(K); put('Hips', hips, hq); const sq = eu(lean * 0.62, p.tw * 0.55, p.rl * 0.7), spine = arm(hips, hq, 'Hips', 'Spine'); put('Spine', spine, sq); const cq = eu(lean, p.tw, p.rl), chest = arm(spine, sq, 'Spine', 'Chest'); put('Chest', chest, cq);
    const on = (n: string) => arm(chest, cq, 'Chest', n), neck = on('Neck'), nq = cq.clone().multiply(eu(p.nd * 0.4, p.tn * 0.4, 0)); put('Neck', neck, nq); const aq = cq.clone().multiply(eu(p.nd, p.tn, p.rl * -0.6)), head = arm(neck, nq, 'Neck', 'Head'); put('Head', head, aq);
    this.crownA += (this.spin.step(0, dt) * 0.2 + this.glow * 0.9) * dt; put('Crown', arm(head, aq, 'Head', 'Crown'), aq.clone().multiply(e0.setFromAxisAngle(new Vector3(0, 0.977, 0.215), this.crownA))); this.headAt.copy(arm(head, aq, 'Head', 'Crown')).applyMatrix4(root);
    const door = cq.clone().multiply(new Quaternion().setFromAxisAngle(UP, -p.ht)), hinge = on('Hatch'); put('Hatch', hinge, door); this.wheelA += dt * (this.deed === 'slump' && this.t > 0.4 && this.t < 1 ? 14 : this.glow * 0.6); put('Wheel', arm(hinge, door, 'Hatch', 'Wheel'), door.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), this.wheelA))); this.heartAt.set(0, 0.985 - 0.74, 0.26).multiplyScalar(K).applyQuaternion(cq).add(chest).applyMatrix4(root);
    // What hangs keeps hanging, a little late.
    const dl = dt > 0 ? (lean - this.wasLean) / dt : 0; this.wasLean = lean; this.beard.v += -dl * dt * 2.2; this.beardX.v += -this.turn * dt * 3; const bq = eu(clamp(this.beard.step(0, dt), -0.7, 0.7) + 0.05 * Math.sin(this.T * 1.1), 0, clamp(this.beardX.step(0, dt), -0.6, 0.6)), bp = arm(neck, nq, 'Neck', 'Beard'); put('Beard', bp, bq); const b2 = bq.clone().multiply(eu(this.beard.x * 0.5, 0, this.beardX.x * 0.5)); put('Beard2', arm(bp, bq, 'Beard', 'Beard2'), b2);
    for (const s of ['L', 'R'] as const) {
      const left = s === 'L', sg = left ? 1 : -1, want = left ? new Vector3(p.lx, p.ly, p.lz) : new Vector3(p.rx, p.ry, p.rz); want.y += SEAT - p.hy; const lift = clamp((want.y - 2.4) * 0.14, -0.1, 0.25), kq = cq.clone().multiply(eu(0, 0, sg * lift)), clav = on('Clav' + s); put('Clav' + s, clav, kq); put('Hang' + s, on('Hang' + s), eu(this.beard.x * 0.8, 0, this.beardX.x * 0.9));
      const S = arm(clav, kq, 'Clav' + s, 'Arm' + s), a = R('Fore' + s).distanceTo(R('Arm' + s)) * K, b = R('Hand' + s).distanceTo(R('Fore' + s)) * K, d = want.clone().sub(S), l = clamp(d.length(), Math.abs(a - b) + 0.12, (a + b) * 0.992); d.normalize(); const pole = new Vector3(sg * 1.0, -0.15 + clamp(want.y - S.y, 0, 1) * -0.4, -0.55), side = pole.addScaledVector(d, -pole.dot(d)).normalize(), cosA = clamp((a * a + l * l - b * b) / (2 * a * l), -1, 1), E = S.clone().addScaledVector(d, a * cosA).addScaledVector(side, a * Math.sqrt(1 - cosA * cosA)), H = S.clone().addScaledVector(d, l);
      const rs = R('Arm' + s), re = R('Fore' + s), rw = R('Hand' + s), rd = rw.clone().sub(rs).normalize(), rp = re.clone().sub(rs); rp.addScaledVector(rd, -rp.dot(rd)).normalize(); const uq = between(re.clone().sub(rs), rp, E.clone().sub(S), side), fq = between(rw.clone().sub(re), rp, H.clone().sub(E), side); put('Arm' + s, S, uq); put('Fore' + s, E, fq);
      let w = fq.clone(); if (left) { const f = new Vector3(d.x * 0.35, -0.10, 1).normalize(), n = new Vector3(0, -1, 0).addScaledVector(f, f.y).normalize(); w = fq.clone().slerp(between(FINGERS, PALM, f, n), p.pf); }
      put('Hand' + s, H, w); if (!left) { put('FingR', arm(H, w, 'HandR', 'FingR'), w); this.fist.copy(R('FingR').clone().sub(R('HandR')).multiplyScalar(K * 0.9).applyQuaternion(w).add(H)).applyMatrix4(root); continue; }
      const axis = FINGERS.clone().cross(PALM).normalize(), c1 = w.clone().multiply(new Quaternion().setFromAxisAngle(axis, -p.cu)), F = arm(H, w, 'HandL', 'FingL'); put('FingL', F, c1); put('TipL', arm(F, c1, 'FingL', 'TipL'), c1.clone().multiply(new Quaternion().setFromAxisAngle(axis, -p.cu * 1.1))); put('ThumbL', arm(H, w, 'HandL', 'ThumbL'), w.clone().multiply(new Quaternion().setFromAxisAngle(FINGERS, p.cu * 0.6))); this.palmAt.copy(FINGERS).multiplyScalar(0.12 * K).applyQuaternion(w).add(H).applyMatrix4(root);
    }
    this.trunk.set(0, 0.10, 0.02).multiplyScalar(K).applyQuaternion(cq).add(chest).applyMatrix4(root); for (const o of [B.mesh, B.cast]) { o.matrix.identity(); o.matrixWorld.identity(); }
  }
  /** The chain from his fist to the plug: straight when it is pulled, a slack curve on the floor when it is not. */
  private rope() {
    const { plug, plugCast, chain, chainCast } = this.g, A = this.fist, Z = this.plug.clone().add(new Vector3(0, 0.46, 0)), out = Z.clone().sub(A), d = out.length(), len = LINKS * LINK, slack = Math.sqrt(Math.max(0, len * len * 0.80 - d * d)) * 0.46 * (1 - this.taut), tilt = new Vector3(A.x - Z.x, 0, A.z - Z.z).normalize().multiplyScalar(0.75 * this.taut).add(UP).normalize();
    const pq = new Quaternion().setFromUnitVectors(UP, tilt).multiply(new Quaternion().setFromAxisAngle(UP, this.plugYaw)), pm = new Matrix4().compose(this.plug, pq, new Vector3(1, 1, 1)); Z.copy(this.plug).add(new Vector3(0, 0.46, 0).applyQuaternion(pq)); for (const o of [plug, plugCast]) { o.matrix.copy(pm); o.matrixWorld.copy(pm); }
    const pt = (u: number, o: Vector3) => { o.lerpVectors(A, Z, u); const g = HERE.floor(o.x, o.z) + 0.03, y = o.y - slack * 4 * u * (1 - u); if (y < g) { const k = clamp((g - y) * 0.5, 0, 0.5); o.x += Math.sin(u * 23) * k; o.z += Math.cos(u * 19) * k; } o.y = Math.max(g, y); return o; };
    const N = 140, P = this.line, run = this.run; for (let i = 0; i <= N; i++) pt(i / N, P[i]!); run.length = 1; for (let i = 1; i <= N; i++) run.push(run[i - 1]! + P[i]!.distanceTo(P[i - 1]!)); const total = run[N]!, n = Math.min(LINKS, Math.max(2, Math.floor(total / LINK))), step = total / n, m = new Matrix4(), X = new Vector3(), Y = new Vector3(), Q = new Vector3(), c = new Vector3(), sc = new Vector3(1, step / LINK, 1); let j = 0;
    for (let i = 0; i < n; i++) { const s = (i + 0.5) * step; while (j < N - 1 && run[j + 1]! < s) j++; const u = (s - run[j]!) / Math.max(1e-5, run[j + 1]! - run[j]!); c.lerpVectors(P[j]!, P[j + 1]!, u); Y.subVectors(P[j + 1]!, P[j]!).normalize(); X.set(Y.z, 0, -Y.x); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); Q.crossVectors(X, Y); if (i % 2) m.makeBasis(X, Y, Q); else m.makeBasis(Q, Y, X.negate()); m.scale(sc).setPosition(c); chain.setMatrixAt(i, m); }
    chain.count = chainCast.count = n; chain.instanceMatrix.needsUpdate = true; chain.matrix.identity(); chain.matrixWorld.identity(); chainCast.matrixWorld.identity();
  }
}
/** The turn that takes one direction, and one side of it, onto another. */
function between(d0: Vector3, s0: Vector3, d1: Vector3, s1: Vector3): Quaternion { const f = (d: Vector3, s: Vector3) => { const y = d.clone().normalize(), x = s.clone().addScaledVector(y, -s.dot(y)).normalize(); return new Matrix4().makeBasis(x, y, x.clone().cross(y)); }; return new Quaternion().setFromRotationMatrix(f(d1, s1).multiply(f(d0, s0).transpose())); }
