import { Vector3 } from 'three';
import { clamp, ease, mix, smooth, Spring, wrap, type Hold } from '../player/motion';
import type { Hero, Order } from '../player/hero';
import { CHORES, Kit, type Chore } from './kit';
import { CH, GUARD, MOVES, type HeldPose, type Move, type WeaponName } from './moves';

export type Press = 'light' | 'heavy';
export const HEALTH = 100;
const BUFFER = 0.30;

/** How Oda fights: which blow comes next, where her feet carry her, and what being hit does to her. */
export class Fighter {
  readonly hold: Hold = { w: 0, pose: { ...GUARD.pole }, both: true, ahead: new Vector3(), limp: 0 };
  weapon: WeaponName = 'pole';
  /** Only where there is something to fight. */
  armed = false;
  health = HEALTH;
  /** What of her lost health comes back if she is left alone. */
  sore = 0; private calm = 0; readonly kit = new Kit();
  state: 'ready' | 'attack' | 'hurt' | 'down' | 'chore' = 'ready';
  chore: Chore | null = null; private done: (() => void) | null = null; onSound: (kind: string, force: number) => void = () => {};
  /** The weapon that is in her hand now: small work is done with the blade. */
  get shown(): WeaponName { return this.chore?.tool ?? this.weapon; }
  /** Hands to something other than fighting; `then` happens when it takes effect. */
  work(n: keyof typeof CHORES, then: () => void, face?: Vector3): boolean { if (!this.armed || this.state !== 'ready') return false; this.chore = CHORES[n]; this.state = 'chore'; this.t = 0; this.done = then; this.want = null; this.look = face ? face.clone() : null; this.chore.track.start(this.base); return true; }
  private look: Vector3 | null = null;
  move: Move | null = null; t = 0; struck = false; swings = 0;
  /** What she is facing, or null. */
  aim: Vector3 | null = null;
  onSwing: (m: Move) => void = () => {};
  onDown: () => void = () => {};
  /** Seconds of safety after being hit. */
  mercy = 0;
  readonly edge = new Vector3(0, 0, 1);
  private base: HeldPose = { ...GUARD.pole }; private index = 0; private want: { kind: Press; age: number } | null = null;
  private dir = new Vector3(); private far = 0; private went = 0; private shove = new Vector3(); private hurtFor = 0.4; private heavyHit = false; private swap = 0; private lastDir = new Vector3(0, 1, 0);
  /** Rebound of the weapon after it meets something. */
  private kick = { yaw: new Spring(0, 4.2, 0.35), pitch: new Spring(0, 4.2, 0.35), lean: new Spring(0, 3, 0.5) }; private T = 0; private rest = 9;

  press(k: Press) { if (this.armed && this.state !== 'down') this.want = { kind: k, age: 0 }; }
  /** The other weapon. Pressed during a blow it is remembered, and cuts the recovery short. */
  change(): boolean {
    if (!this.armed || this.state === 'down') return false;
    if (this.state !== 'ready' && !(this.state === 'attack' && this.t >= this.move!.chain)) { this.later = 0.9; return false; }
    this.later = 0; this.state = 'ready'; this.move = null; this.weapon = this.weapon === 'pole' ? 'blade' : 'pole'; this.index = 0; this.swap = 0.22; this.onChange(); return true;
  }
  onChange: () => void = () => {}; private later = 0;
  reset() { this.state = 'ready'; this.chore = null; this.done = null; this.sore = 0; this.kit.mend = 0; this.later = 0; this.move = null; this.t = 0; this.index = 0; this.want = null; this.health = HEALTH; this.hold.limp = 0; this.hold.ahead.set(0, 0, 0); this.shove.set(0, 0, 0); this.mercy = 0; Object.assign(this.base, GUARD[this.weapon]); }
  /** She is committed to something and does not walk. */
  get busy() { return this.state === 'chore' || this.state === 'attack' || this.state === 'hurt' || this.state === 'down'; }
  get landing() { return this.state === 'attack' && !!this.move && this.t >= this.move.from && this.t <= this.move.to + 0.03; }
  /** Can a dodge cut in? Not in the instant of the blow itself. */
  canDodge() { if (this.state === 'ready' || this.state === 'chore') return true; if (this.state === 'hurt') return this.t > 0.16; return this.state === 'attack' && !!this.move && (this.t < this.move.from - 0.03 || this.t > this.move.to + 0.05); }
  cancel() { this.state = 'ready'; this.move = null; this.chore = null; this.done = null; this.hold.ahead.set(0, 0, 0); this.index = 0; this.rest = 0; }

  /** The weapon has met something hard or soft. */
  met(side: number, down: boolean, heavy: boolean, hard: boolean) { const k = (heavy ? 1.5 : 1) * (hard ? 1.7 : 0.9); if (down) this.kick.pitch.v += 5.5 * k; else this.kick.yaw.v -= side * 7 * k; this.kick.lean.v -= 1.0 * k; this.far = Math.min(this.far, this.went); }

  hurt(damage: number, heavy: boolean, from: Vector3, hero: Hero) {
    this.health = Math.max(0, this.health - damage); this.sore = this.health > 0 ? Math.min(100 - this.health, this.sore * 0.5 + damage * 0.45) : 0; this.calm = 0; this.mercy = 0.75; this.move = null; this.chore = null; this.done = null; this.hold.ahead.set(0, 0, 0); this.want = null; this.index = 0;
    const x = hero.pos.x - from.x, z = hero.pos.z - from.z, l = Math.hypot(x, z) || 1; this.shove.set(x / l, 0, z / l).multiplyScalar(heavy ? 6.2 : 3.6); hero.motion.jolt(x / l, z / l, heavy ? 9 : 5.5);
    this.heavyHit = heavy; this.hurtFor = heavy ? 0.72 : 0.38; this.t = 0; this.state = this.health > 0 ? 'hurt' : 'down'; if (this.health <= 0) this.onDown();
  }

  private begin(m: Move, hero: Hero, o: Order) {
    this.move = m; this.state = 'attack'; this.t = 0; this.struck = false; this.swings++; this.want = null; m.track.start(this.base); this.went = 0;
    const lead = Math.hypot(o.x, o.z), y = lead > 0.3 ? Math.atan2(o.x, o.z) : hero.yaw; this.dir.set(Math.sin(y), 0, Math.cos(y)); this.far = lead > 0.3 ? 0.55 : 0.28;
    if (this.aim) { const dx = this.aim.x - hero.pos.x, dz = this.aim.z - hero.pos.z, d = Math.hypot(dx, dz), off = Math.abs(wrap(Math.atan2(dx, dz) - y)); if (d < 3.9 && (off < 1.9 || lead < 0.3)) { this.dir.set(dx / d, 0, dz / d); this.far = clamp(d - m.gap, 0, m.lunge); } }
    this.far *= 1 - 0.2 * hero.load; hero.motion.lunge(Math.max(0.13, (m.to - m.from) + 0.08), this.far, Math.max(0, m.from - 0.10));
    this.onSwing(m);
  }

  /** One slice of time. True while the blow, not the player, moves her. */
  step(dt: number, o: Order, hero: Hero): boolean {
    this.T += dt; const H = this.hold, B = this.base; H.both = this.weapon === 'pole' && !this.chore; if (this.state !== 'down') { const K = this.kit; this.calm += dt; if (this.sore > 0 && this.calm > 2.5) { const g = Math.min(this.sore, 2.6 * dt); this.sore -= g; this.health = Math.min(HEALTH, this.health + g); } if (K.mend > 0) { const g = Math.min(K.mend, 42 * dt); K.mend -= g; this.health = Math.min(HEALTH, this.health + g); this.sore = Math.min(this.sore, HEALTH - this.health); } } this.mercy = Math.max(0, this.mercy - dt); this.swap = Math.max(0, this.swap - dt); this.rest += dt;
    const w = this.armed && this.state !== 'down' ? (hero.dodging ? 0.85 : 1) : 0; H.w += (w - H.w) * ease(this.armed ? 11 : 6, dt); if (w === 1 && H.w > 0.985) H.w = 1; if (w === 0 && H.w < 0.004) H.w = 0;
    if (this.want && (this.want.age += dt) > BUFFER) this.want = null;
    for (const s of Object.values(this.kick)) s.step(0, dt);
    if (this.later > 0) { const left = this.later - dt; this.change(); if (this.later > 0) this.later = Math.max(0, left); }
    if (this.want && this.armed && !hero.dodging && (this.state === 'ready' || (this.state === 'attack' && this.t >= this.move!.chain))) {
      const set = MOVES[this.weapon], heavy = this.want.kind === 'heavy'; if (this.state === 'ready' && this.rest > 0.45) this.index = 0;
      if (heavy) { this.index = 0; this.begin(set.heavy, hero, o); } else { this.begin(set.light[this.index]!, hero, o); this.index = (this.index + 1) % set.light.length; }
    }
    let mine = false;
    if (this.state === 'attack') {
      const m = this.move!; this.t += dt; mine = true;
      const a0 = Math.max(0, m.from - 0.10), a1 = m.to - 0.02, k = smooth(a0, a1, this.t), next = Math.max(this.went, this.far * k); hero.pos.addScaledVector(this.dir, next - this.went); this.went = next; H.ahead.copy(this.dir).multiplyScalar(Math.max(0, this.far - this.went));
      if (this.aim && this.t < m.from) { const dx = this.aim.x - hero.pos.x, dz = this.aim.z - hero.pos.z, d = Math.hypot(dx, dz); if (d < 3.9 && d > 0.2 && this.dir.x * dx + this.dir.z * dz > 0) this.dir.lerp(new Vector3(dx / d, 0, dz / d), ease(12, dt)).normalize(); }
      hero.yaw += wrap(Math.atan2(this.dir.x, this.dir.z) - hero.yaw) * ease(this.t < m.from ? 17 : 5, dt);
      m.track.at(Math.min(this.t, m.track.end), B);
      if (this.t >= m.track.end || (this.t >= m.free && Math.hypot(o.x, o.z) > 0.3 && !this.want)) { this.state = 'ready'; this.move = null; this.rest = 0; H.ahead.set(0, 0, 0); mine = this.t < m.track.end ? false : mine; }
    } else if (this.state === 'chore') {
      const c = this.chore!, was = this.t; this.t += dt; mine = true; c.track.at(Math.min(this.t, c.end), B); for (const [s, k, f] of c.sounds) if (was < s && this.t >= s) this.onSound(k, f);
      if (this.look) hero.yaw += wrap(Math.atan2(this.look.x - hero.pos.x, this.look.z - hero.pos.z) - hero.yaw) * ease(9, dt); if (was < c.at && this.t >= c.at) { const f = this.done; this.done = null; f?.(); }
      if (this.t >= c.end || (this.t > c.at + 0.12 && Math.hypot(o.x, o.z) > 0.3)) { this.state = 'ready'; this.chore = null; this.rest = 9; this.swap = 0.22; }
    } else if (this.state === 'hurt' || this.state === 'down') {
      this.t += dt; mine = true; hero.pos.addScaledVector(this.shove, dt); this.shove.multiplyScalar(Math.exp(-dt * (this.heavyHit ? 6 : 8)));
      const u = clamp(this.t / this.hurtFor), g = GUARD[this.weapon], f = Math.sin(Math.PI * Math.min(1, u * 1.15)) * (this.heavyHit ? 1 : 0.6);
      for (const c of CH) B[c] += (g[c] - B[c]) * ease(10, dt);
      B.lean += (g.lean + 0.42 * f - B.lean) * ease(22, dt); B.drop += (g.drop + 0.12 * f - B.drop) * ease(18, dt); B.twist += (g.twist + 0.5 * f - B.twist) * ease(18, dt); B.yaw += (g.yaw - 0.5 * f - B.yaw) * ease(14, dt); B.pitch += (g.pitch - 0.5 * f - B.pitch) * ease(14, dt);
      if (this.state === 'down') {
        // Knees, then hands, then the water.
        const d = this.t; H.limp = smooth(0.15, 1.0, d); H.w = 1; B.drop = mix(B.drop, 0.10 + 0.40 * smooth(0.1, 0.75, d) + 0.05 * smooth(0.9, 1.5, d), 0.6); B.lean = mix(B.lean, 0.3 + 0.62 * smooth(0.25, 1.3, d), 0.5); B.side = 0.16 * smooth(0.4, 1.4, d); B.pitch = mix(B.pitch, -0.5, 0.2);
      } else if (this.t >= this.hurtFor) { this.state = 'ready'; this.rest = 0; }
    } else {
      const g = GUARD[this.weapon], run = smooth(0.8, 4.2, hero.pace), dodge = hero.dodging ? Math.sin(Math.PI * clamp(hero.dodging.t / hero.dodging.dur)) : 0, br = Math.sin(this.T * 2.1), ph = hero.motion.phase * Math.PI * 2, r = ease(this.swap > 0 ? 14 : 10, dt);
      for (const c of CH) {
        let v = g[c] as number;
        if (c === 'pitch') v += 0.03 * br - 0.28 * run - 0.4 * dodge; else if (c === 'yaw') v += 0.02 * Math.sin(this.T * 1.3) - 0.25 * run + 0.05 * run * Math.cos(ph); else if (c === 'ry') v += 0.007 * br - 0.06 * run + 0.012 * run * Math.cos(ph * 2); else if (c === 'rz') v -= 0.07 * run; else if (c === 'twist') v *= 1 - 0.5 * run; else if (c === 'hip') v *= 1 - run; else if (c === 'lean') v *= 1 - 0.4 * run; else if (c === 'drop') v = v * (1 - run) + 0.006 * br;
        B[c] += (v - B[c]) * r;
      }
    }
    for (const c of CH) H.pose[c] = B[c]; H.pose.yaw += this.kick.yaw.x * 0.5; H.pose.pitch += this.kick.pitch.x * 0.5; H.pose.lean += this.kick.lean.x * 0.6; H.pose.twist += this.kick.yaw.x * 0.16;
    return mine;
  }
  /** Turns the hook into the swing. */
  after(dt: number, hero: Hero) {
    const d = hero.motion.weapon.dir, v = new Vector3().subVectors(d, this.lastDir), sp = v.length() / Math.max(1e-4, dt); this.lastDir.copy(d);
    const rest = new Vector3(Math.sin(hero.yaw - 0.6), -0.55, Math.cos(hero.yaw - 0.6)), to = this.state === 'attack' && sp > 3 ? v.normalize() : rest; this.edge.lerp(to, ease(this.state === 'attack' ? 30 : 9, dt)).normalize();
  }
}
