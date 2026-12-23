import { Matrix4, Quaternion, Vector3 } from 'three';
import { Rng } from '../../assets/rng';
import { HERE } from '../../dungeon/shape';
import type { RoomCollider } from '../../dungeon/plan';
import { clamp, ease, mix, smooth, Spring, wrap } from '../../player/motion';
import type { Blow, Foe, FoeEvents } from '../foe';
import { REST, SCALE, SEG, SPINE, type Eel } from './model';

export type Way = 'lurk' | 'seek' | 'rear' | 'lunge' | 'toll' | 'back' | 'stun' | 'dead';
const L = SEG * SCALE, UP = new Vector3(0, 1, 0), ONE = new Vector3(SCALE, SCALE, SCALE);
/** How much of the head's height each joint behind it shares. */
const NECK = [1, 0.97, 0.86, 0.66, 0.42, 0.20, 0.06, 0, 0, 0, 0, 0, 0, 0];
const R = (i: number) => SCALE * (i < 8 ? 0.13 : mix(0.13, 0.03, (i - 8) / 5));

/**
 * A Chimer. It has no eyes: it knows only the last sound it heard, how loud it was and how long ago. Its body is pulled
 * along behind its head, joint after joint, and lies on whatever is under it.
 */
export class Chimer implements Foe {
  /** Two of them never strike at once: the one that is about to has the floor. */
  private static floor: Chimer | null = null;
  readonly name = 'Chimer'; readonly full = 120; health = 120; readonly radius = 0.30; readonly pos = new Vector3(); way: Way = 'lurk'; t = 0;
  /** Last sound: where, how sure it is of it, and how long since. */
  readonly heard = new Vector3(); sure = 0; private age = 99; private woken = false;
  private p = Array.from({ length: SPINE }, () => new Vector3()); private q = Array.from({ length: SPINE }, () => new Vector3()); private yaw = 0; private pitch = 0; private lift = new Spring(0.2, 2.6, 0.8); private flare = new Spring(0, 5, 0.45); private bend = new Spring(0, 5, 0.35); private tip = new Spring(0, 5, 0.35); private tong = new Spring(0, 6, 0.10); private roll = new Spring(0, 2, 0.6);
  private speed = 0; private rng: Rng; private home: Vector3; private goal = new Vector3(); private T = 0; private struck = false; private dir = new Vector3(0, 0, 1); private hurt = 0; private glow = 0; private poise = 0; private ring = 0; private wake_ = 0; private side = 1; private rest = 0; private dead = 0; private drift = new Vector3(); private from = new Vector3(); private tolls = 0;
  constructor(readonly eel: Eel, private room: RoomCollider, private on: FoeEvents, at: Vector3, yaw: number, seed: number) {
    this.rng = new Rng(seed); this.home = at.clone(); this.pos.copy(at); this.yaw = yaw; this.T = this.rng.f(0, 9); this.side = this.rng.chance(0.5) ? 1 : -1; eel.puppet.mesh.bindMode = eel.puppet.cast.bindMode = 'detached';
    const s = Math.sin(yaw), c = Math.cos(yaw); for (let i = 0; i < SPINE; i++) this.p[i]!.set(at.x - s * i * L * 0.9, 0, at.z - c * i * L * 0.9); this.goal.copy(at); this.lift.set(this.low(at.x, at.z)); this.place(0); eel.state.uDead.value = eel.state.uHurt.value = eel.state.uWarm.value = 0;
  }
  get alive() { return this.way !== 'dead'; }
  get up() { return this.alive && (this.way !== 'lurk' || this.woken && !this.deep(this.pos.x, this.pos.z)); }
  get hunting() { return this.alive && this.woken && this.age < 9; }
  get shown() { return [this.eel.puppet.mesh]; } get casts() { return [this.eel.puppet.cast]; }
  aim(her: Vector3) { return this.up && (!this.deep(this.pos.x, this.pos.z) || this.p[0]!.distanceTo(her) < 3) ? this.p[2]! : null; }
  crown(out: Vector3) { out.copy(this.q[0]!); out.y = Math.max(out.y + 0.55, 1.2); return out; }
  targets(): [Vector3, number][] { return this.up ? [[this.q[2]!, 0.27], [this.q[1]!, 0.27], [this.head(0.22), 0.27], [this.q[4]!, 0.24], [this.q[6]!, 0.22], [this.q[8]!, 0.2]] : []; }
  shades(set: Parameters<Foe['shades']>[0]) { ([1, 4, 8] as const).forEach((i, k) => { const p = this.q[i]!; set(k as 0 | 1 | 2, p.x, Math.min(p.y, 0.25), p.z, p.y > 0.7 ? 0.35 : 0.42); }); }
  jolt(x: number, z: number) { for (const o of [this.eel.puppet.mesh, this.eel.puppet.cast]) { o.matrix.makeTranslation(x, 0, z); o.matrixWorld.copy(o.matrix); } }
  private deep(x: number, z: number) { return HERE.level - this.room.bed(x, z) > 0.55; }
  private low(x: number, z: number) { const bed = this.room.bed(x, z), d = HERE.level - bed; return d > 0.55 ? Math.max(bed + 0.3, HERE.level - 0.17) : bed + 0.15 * SCALE; }
  private head(z: number) { return new Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch)).multiplyScalar(z * SCALE).add(this.q[0]!); }

  /** `loud` is how far away it can still be made out, in metres. Its own kind it ignores. */
  hear(at: Vector3, loud: number) {
    if (!this.alive || this.way === 'stun') return; const d = Math.hypot(at.x - this.pos.x, at.z - this.pos.z); if (d > loud) return;
    const k = clamp(1.25 - d / loud); if (this.age < 0.4 && k < this.sure * 0.7) return; this.heard.copy(at); this.sure = Math.max(k, this.sure * 0.8); this.age = 0; if (!this.woken) { this.woken = true; this.on.woke(); this.on.sound('chime', this.pos, 1); this.tong.v += 9; }
    if (loud > 20) { this.way = 'stun'; this.t = -1.6; this.on.sound('chime', this.pos, 1.3); this.tong.v += 30; } // a bell that near is all it can hear
  }
  strike(b: Blow): 'flesh' | 'slab' | 'none' {
    if (!this.alive) return 'none'; const h = this.head(0.3), bell = b.point.distanceTo(h) < 0.30 && this.flare.x < 0.5 && this.way !== 'stun', soft = this.way === 'stun' ? 1.5 : 1;
    this.health = Math.max(0, this.health - b.damage * (bell ? 0.45 : 1) * soft); this.hurt = 1; const x = this.pos.x - b.from.x, z = this.pos.z - b.from.z, l = Math.hypot(x, z) || 1, k = b.heavy ? 1.7 : 1; this.drift.set(x / l, 0, z / l).multiplyScalar(2.2 * k); this.bend.v += b.side * 7 * k; this.tip.v += (b.down ? -7 : 3) * k; this.tong.v += 16 * k; this.roll.v += b.side * 4 * k;
    this.on.sound('chime', h, bell ? 1.2 : 0.6); this.heard.copy(b.from); this.age = 0; this.sure = 1; if (!this.woken) { this.woken = true; this.on.woke(); }
    if (this.health <= 0) { this.way = 'dead'; this.t = 0; this.on.sound('chime', h, 1.4); this.on.died(); return bell ? 'slab' : 'flesh'; }
    this.poise += b.poise * (bell ? 0.5 : 1); if (this.poise >= 4 && this.way !== 'stun') { this.poise = 0; this.way = 'stun'; this.t = 0; this.on.sound('yelp', h, 0.8); } else if (b.heavy && this.way === 'rear') { this.way = 'back'; this.t = 0; }
    return bell ? 'slab' : 'flesh';
  }
  private go(w: Way) { this.way = w; this.t = 0; this.struck = false; }

  update(dt: number, her: Vector3, herAlive: boolean) {
    this.T += dt; this.t += dt; this.age += dt; const t = this.t, st = this.eel.state, P = this.p, H = P[0]!; let want = this.yaw, speed = 0, high = this.low(H.x, H.z), flare = 0.12, pitch = 0, glow = 0, turn = 3.4; const wet = this.deep(H.x, H.z);
    this.hurt = Math.max(0, this.hurt - dt / 0.16); st.uHurt.value = this.hurt ** 2; this.poise = Math.max(0, this.poise - dt * 0.5); this.rest = Math.max(0, this.rest - dt); this.sure = Math.max(0, this.sure - dt * 0.10);
    const hx = this.heard.x - H.x, hz = this.heard.z - H.z, hd = Math.hypot(hx, hz) || 1, touch = herAlive && Math.hypot(her.x - H.x, her.z - H.z) < 0.75;
    if (touch && this.way !== 'dead' && this.way !== 'stun' && !this.woken) this.hear(her, 3);
    if (this.way === 'lurk' || this.way === 'back') {
      // Rounds of its own water, just under the skin of it.
      if (Math.hypot(this.goal.x - H.x, this.goal.z - H.z) < 1.0 || this.rng.chance(dt * 0.15)) { for (let i = 0; i < 12; i++) { const a = this.rng.f(0, 6.283), r = this.rng.f(0.6, 4.2); this.goal.set(this.home.x + Math.cos(a) * r, 0, this.home.z + Math.sin(a) * r); if (this.room.free(this.goal.x, this.goal.z) > 0.5 && this.deep(this.goal.x, this.goal.z) === this.deep(this.home.x, this.home.z)) break; } }
      want = Math.atan2(this.goal.x - H.x, this.goal.z - H.z); speed = this.way === 'back' ? 2.3 : this.woken ? 1.5 : 0.8;
      if (this.way === 'back') { if (t > 1.1) this.go('lurk'); } else if (this.woken && this.age < 5 && this.sure > 0.12 && this.rest <= 0 && herAlive) this.go('seek');
    } else if (this.way === 'seek') {
      want = Math.atan2(hx, hz); const near = hd < 2.5; speed = near ? 0.7 : 2.9 * (0.6 + 0.4 * this.sure); flare = 0.3; high += near ? 0.35 : 0.06; if (!wet) pitch = 0.05;
      if (hd < 2.35 && Math.abs(wrap(want - this.yaw)) < 0.7) { const F = Chimer.floor, busy = F && F !== this && F.alive && F.room === this.room && (F.way === 'rear' || F.way === 'lunge' && F.t < 0.9 || F.way === 'toll'); if (busy) { speed = hd < 2 ? -0.7 : 0; flare = 0.4; high += 0.2; } else if (this.age < 1.6) { Chimer.floor = this; this.tolls++; this.go(this.tolls % 3 === 0 || hd < 1.1 ? 'toll' : 'rear'); this.on.sound('hiss', H, 1); } else { /* It stands where the sound was and listens. */ speed = 0; want = this.yaw + Math.sin(this.T * 1.3) * 0.9; high += 0.3; flare = 0.45; } }
      if (this.age > 5.5) { this.go('lurk'); this.rest = 0.8; }
    } else if (this.way === 'rear') {
      // Up out of the water, bell wide, the skins over its ears alight.
      const k = smooth(0, 0.42, t); if (t < 0.42) want = Math.atan2(hx, hz); turn = 7; high += 1.02 * k; pitch = mix(0, -0.50, k); flare = 0.35 + 0.75 * k; glow = k; speed = hd > 1.9 ? 0.9 : hd < 1.4 ? -1.1 : 0;
      if (t > 0.66) { this.go('lunge'); this.dir.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)); this.from.copy(H); this.on.sound('sweepLow', H, 0.9); }
    } else if (this.way === 'lunge') {
      const far = 2.25, k = Math.min(1, t / 0.17), e = k * k * (3 - 2 * k); H.x = this.from.x + this.dir.x * far * e; H.z = this.from.z + this.dir.z * far * e; this.room.swim(H, 0.2); high += mix(1.02, 0.35, e) * (t < 0.5 ? 1 : smooth(1.0, 0.5, t)); pitch = mix(-0.5, -0.12, e); flare = 1.15 - 0.95 * smooth(0.13, 0.22, t); glow = 1 - e; speed = 0; turn = 0; this.lift.hz = 6;
      if (!this.struck && t < 0.26 && herAlive) { const m = this.head(0.28), d = Math.hypot(m.x - her.x, m.z - her.z); if (d < 0.60) { this.struck = true; this.on.reach(14, false, this.from); this.on.sound('chime', m, 1); } }
      if (t >= 0.17 && t - dt < 0.17) { this.on.sound('slam', H, 0.35); this.on.shake(0.22); this.on.burst(new Vector3(H.x, 0, H.z), 0.7); this.tong.v += 22; }
      if (t > 1.0) { this.lift.hz = 2.6; this.rest = this.rng.f(0.8, 1.9); this.go(this.deep(this.home.x, this.home.z) || this.rng.chance(0.55) ? 'back' : 'seek'); }
    } else if (this.way === 'toll') {
      // The clapper: it lifts itself up, holds, and rings. What stands close is thrown.
      const k = smooth(0, 0.55, t); high += 1.25 * k * smooth(1.75, 1.35, t); pitch = mix(0, 0.45, k) - 0.8 * smooth(0.80, 0.92, t) * smooth(1.5, 1.1, t); flare = 0.5 + 0.6 * k + (t > 0.82 && t < 1.3 ? 0.35 * Math.sin(t * 60) : 0); glow = k * smooth(1.5, 1.0, t); if (t < 0.6) want = Math.atan2(hx, hz);
      if (t > 0.86 && t - dt <= 0.86) { this.on.sound('toll', H, 1.0); this.on.sound('chime', H, 1.6); this.on.shake(0.55); this.on.burst(new Vector3(H.x, 0, H.z), 1.6); this.ring = 0.01; this.tong.v += 40; }
      if (this.ring > 0) { this.ring += dt * 6.2; const d = Math.hypot(her.x - H.x, her.z - H.z); if (!this.struck && herAlive && d < this.ring && d > this.ring - 0.9 && this.ring < 2.9) { this.struck = true; this.on.reach(10, true, H); } if (this.ring > 3) this.ring = 0; }
      if (t > 1.8) { this.ring = 0; this.rest = this.rng.f(1.2, 2.2); this.go('back'); }
    } else if (this.way === 'stun') {
      const k = smooth(0, 0.35, Math.max(0, t + (t < 0 ? 1.6 : 0))); high += 0.35 * (1 - k); pitch = -0.35 * k; flare = 0.75 + 0.2 * Math.sin(this.T * 19); this.roll.v += Math.sin(this.T * 5) * dt * 16; if (t > 1.7) { this.go('seek'); this.rest = 0; this.age = 0; }
    } else {
      this.dead = Math.min(1, this.dead + dt / 2.2); const k = smooth(0, 0.6, t); high += 0.8 * Math.sin(Math.PI * Math.min(1, t / 0.7)) * (1 - k); pitch = -0.3 * k; flare = 0.9 - 0.75 * smooth(0.6, 2, t); st.uDead.value = smooth(0.6, 2.6, t); this.roll.v += (0.9 - this.roll.x) * dt * 14; if (t > 0.6 && t - dt <= 0.6) { this.on.sound('fall', H, 0.7); this.on.burst(new Vector3(H.x, 0, H.z), 1.1); }
    }
    this.glow += (glow - this.glow) * ease(10, dt); st.uWarm.value = this.glow * (0.75 + 0.25 * Math.sin(this.T * 34));
    // The head goes where it wants with a weave in it; everything else is pulled.
    const before = H.clone(); this.speed += (speed - this.speed) * ease(speed > this.speed ? 5 : 8, dt); if (turn) { const w = clamp(wrap(want - this.yaw) * 4, -turn, turn) * (this.speed > 0.2 || this.way !== 'lurk' ? 1 : 0.4); this.yaw += w * dt; }
    const weave = this.yaw + 0.42 * Math.sin(this.T * (2.2 + this.speed * 1.6)) * clamp(this.speed / 1.2); H.x += Math.sin(weave) * this.speed * dt + this.drift.x * dt; H.z += Math.cos(weave) * this.speed * dt + this.drift.z * dt; this.drift.multiplyScalar(Math.exp(-7 * dt)); if (this.way !== 'dead' || this.t < 0.5) this.room.swim(H, 0.24);
    // Back into its own water after a strike, unless there is none.
    if (this.way === 'back' && this.deep(this.home.x, this.home.z) && !wet) { this.goal.copy(this.home); }
    const y = this.lift.step(high, dt); H.y = Math.max(y, this.room.bed(H.x, H.z) + 0.10); this.pitch += (pitch - this.pitch) * ease(this.way === 'lunge' ? 26 : 9, dt); this.flare.step(flare, dt); this.bend.step(0, dt); this.tip.step(0, dt); this.tong.step(0, dt); this.roll.step(this.way === 'dead' ? this.roll.x : 0, dt);
    this.place(dt); this.pos.set((P[2]!.x + P[3]!.x) / 2, 0, (P[2]!.z + P[3]!.z) / 2);
    // It leaves a wake.
    const v = Math.hypot(H.x - before.x, H.z - before.z) / Math.max(dt, 1e-3); if ((this.wake_ -= dt * (0.4 + v)) < 0) { this.wake_ = 0.55; const s = P[5]!; if (HERE.level > this.room.bed(s.x, s.z) + 0.01) this.on.step(new Vector3(s.x, HERE.level, s.z), 0.05); }
    // Something running or swinging this near is felt through the water.
    if (touch && this.age > 0.5 && this.way !== 'dead') { this.heard.copy(her); this.age = 0; this.sure = 0.6; }
  }

  /** Joints from the head back, then a slow wave along them, then the bones. */
  private place(dt: number) {
    const P = this.p, Q = this.q, H = P[0]!, base = this.low(P[6]!.x, P[6]!.z), raise = Math.max(0, H.y - base), wave = this.way === 'dead' ? Math.exp(-this.t * 1.5) : clamp(0.35 + this.speed * 0.4);
    for (let i = 1; i < SPINE; i++) {
      const a = P[i - 1]!, p = P[i]!, bed = this.low(p.x, p.z), to = bed + raise * NECK[i]! - (i > 6 && this.deep(p.x, p.z) ? 0.03 * (i - 6) : 0); p.y += (Math.max(to, this.room.bed(p.x, p.z) + R(i)) - p.y) * (dt > 0 ? ease(i < 7 ? 16 : 7, dt) : 1);
      const dy = clamp(p.y - a.y, -L * 0.94, L * 0.94); let x = p.x - a.x, z = p.z - a.z, d = Math.hypot(x, z); if (d < 1e-4) { x = -Math.sin(this.yaw); z = -Math.cos(this.yaw); d = 1; }
      // The neck stays behind the bell instead of folding up under it.
      if (i < 4) { const k = 0.30 / i; x = x / d - Math.sin(this.yaw) * k; z = z / d - Math.cos(this.yaw) * k; d = Math.hypot(x, z) || 1; }
      const flat = Math.sqrt(L * L - dy * dy); p.x = a.x + (x / d) * flat; p.z = a.z + (z / d) * flat; p.y = a.y + dy; if (i > 3) { const f = this.room.free(p.x, p.z); if (f < 0.12) this.room.swim(p, 0.12); }
    }
    for (let i = 0; i < SPINE; i++) { const n = P[Math.max(0, i - 1)]!, b = P[Math.min(SPINE - 1, i + 1)]!, x = n.x - b.x, z = n.z - b.z, l = Math.hypot(x, z) || 1, A = (i < 3 ? 0.01 * i : 0.02 + 0.010 * i) * SCALE * wave, w = A * Math.sin(this.T * (3 + this.speed * 3) - i * 0.85); Q[i]!.set(P[i]!.x + (z / l) * w, P[i]!.y, P[i]!.z - (x / l) * w); }
    const B = this.eel.puppet, X = new Vector3(), Y = new Vector3(), Z = new Vector3(), m = new Matrix4(), q = new Quaternion(), e = new Quaternion(), set = (n: string, at: Vector3, r: Quaternion) => { const b = B.bones[B.index[n]!]!; b.matrixWorld.compose(at, r, ONE); return b.matrixWorld; };
    const fwd = new Vector3(Math.sin(this.yaw + this.bend.x * 0.5) * Math.cos(this.pitch + this.tip.x * 0.4), Math.sin(this.pitch + this.tip.x * 0.4), Math.cos(this.yaw + this.bend.x * 0.5) * Math.cos(this.pitch + this.tip.x * 0.4));
    let up = UP.clone(); const turn = (z: Vector3) => { Z.copy(z).normalize(); X.crossVectors(up, Z); if (X.lengthSq() < 1e-5) X.set(1, 0, 0); X.normalize(); Y.crossVectors(Z, X); up.copy(Y).lerp(UP, 0.35).normalize(); return q.setFromRotationMatrix(m.makeBasis(X, Y, Z)); };
    // The bell first, then back along the spine.
    turn(fwd); q.multiply(e.setFromAxisAngle(Z.set(0, 0, 1), this.roll.x * 0.3)); const hq = q.clone(), hm = set('Head', Q[0]!, hq).clone(), at = (v: Vector3) => v.clone().applyMatrix4(hm);
    const f = this.flare.x; for (const [n, ax, s] of [['PetU', 'x', -1], ['PetD', 'x', 1], ['PetR', 'y', -1], ['PetL', 'y', 1]] as const) set(n, at(REST[n]!), hq.clone().multiply(e.setFromAxisAngle(ax === 'x' ? Z.set(1, 0, 0) : Z.set(0, 1, 0), s * (f - 0.25) * 0.24)));
    const tq = hq.clone().multiply(e.setFromAxisAngle(Z.set(1, 0, 0), clamp(this.tong.x * 0.12, -0.35, 0.35) + 0.05 * Math.sin(this.T * 3))); const tm = set('Tong', at(REST.Tong!), tq).clone(); set('Knob', REST.Knob!.clone().applyMatrix4(tm), tq.clone().multiply(e.setFromAxisAngle(Z.set(1, 0, 0), clamp(this.tong.x * 0.10, -0.3, 0.3))));
    up = new Vector3(0, 1, 0).applyQuaternion(hq).lerp(UP, 0.5).normalize(); const dead = this.way === 'dead' ? this.roll.x : this.roll.x * 0.25;
    for (let i = 0; i < SPINE; i++) { const a = i ? Q[i - 1]! : null, b = Q[Math.min(SPINE - 1, i + 1)]!, c = Q[i]!, z = a ? a.clone().sub(b) : fwd.clone().multiplyScalar(L).add(c).sub(b); if (i === SPINE - 1) z.copy(Q[i - 1]!).sub(c); turn(z); q.multiply(e.setFromAxisAngle(Z.set(0, 0, 1), dead * clamp(1 - i * 0.03))); const bm = set('S' + i, c, q);
      if (i === 1) for (const n of ['FinL', 'FinR'] as const) { const s = n === 'FinL' ? 1 : -1; set(n, REST[n]!.clone().setZ(REST[n]!.z + SEG).applyMatrix4(bm), q.clone().multiply(e.setFromAxisAngle(Z.set(0, 0, 1), s * (0.25 * Math.sin(this.T * 4 + s) + f * 0.35)))); } }
    for (const o of [this.eel.puppet.mesh, this.eel.puppet.cast]) { o.matrix.identity(); o.matrixWorld.identity(); }
    void this.side;
  }
}
