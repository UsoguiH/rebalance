import { BufferAttribute, Group, Matrix4, Mesh, SkinnedMesh, Vector3, type BufferGeometry } from 'three';
import { U, worldMaterial } from '../render/materials';
import type { SunShadows } from '../render/shadows';
import type { Terrain } from '../world/collide';
import { SUN_DIR } from '../render/palette';
import { buildBody, buildPack } from './body';
import type { Face } from './face/face';
import { Hangings } from './cloth';
import { clamp, dodgeCurve, ease, mix, Motion, smooth, wrap, type Dodge, type Drive } from './motion';
import { makeRig, type Rig } from './skeleton';
import type { SuppliedHero } from './supplied';
import { Fighter } from '../combat/oda';
import { DODGE } from '../combat/kit';
import { Weapons } from '../combat/weapons';

export const WALK = 1.6, JOG = 3.8, SPRINT = 6.2;
export interface Order { x: number; z: number; pace: number; dodge: boolean }

/** Oda Venn: where she is, what she carries, and the body that shows it. */
export class Hero {
  readonly group = new Group();
  readonly pos = new Vector3();
  readonly vel = new Vector3();
  readonly motion: Motion;
  readonly hangings: Hangings;
  yaw = 0;
  /** 0 empty to 1 full, as asked for and as currently shown. */
  cargo = 0.35;
  load = 0.35;
  dodging: Dodge | null = null;
  /** How far she is wading, 0 to 1: water at her thighs takes half her pace. */
  wade = 0;
  triangles = 0;
  supplied: SuppliedHero | null = null; /** Something is after her. */ hunted = false;
  view: Vector3 | null = null;
  face: Face | null = null;
  /** Where the lens is: close by, she notices it. */
  readonly lens = new Vector3(0, 99, 0);
  readonly rig: Rig;
  /** Keeps her out of other people. */
  others: ((p: Vector3) => boolean) | null = null;
  private speed = 0;
  private accel = 0;
  private yawRate = 0;
  private push = new Vector3();
  private cool = 0;
  private pack: { live: BufferGeometry; a: Float32Array; b: Float32Array; na: Int16Array; nb: Int16Array; fill: number };
  private own: Mesh[] = [];

  readonly fight = new Fighter();
  readonly weapons: Weapons;

  constructor(shadows: SunShadows, public world: Terrain) {
    const rig = makeRig(), solid = worldMaterial('actor'), cloth = worldMaterial('actorCloth'), id = new Matrix4();
    this.rig = rig; this.motion = new Motion(rig, (x, z) => this.world.height(x, z));
    this.group.add(rig.root);
    const skin = (g: BufferGeometry) => {
      const m = new SkinnedMesh(g, solid), c = new SkinnedMesh(g, shadows.caster);
      for (const s of [m, c]) { s.bind(rig.skeleton, id); s.frustumCulled = false; s.matrixAutoUpdate = false; }
      this.group.add(m); shadows.scene.add(c); this.own.push(m, c);
    };
    const body = buildBody(), empty = buildPack(0), full = buildPack(1);
    skin(body.geometry);
    const arr = (g: BufferGeometry, n: string) => g.getAttribute(n).array;
    if (empty.geometry.getAttribute('position').count !== full.geometry.getAttribute('position').count) throw new Error('Pack shapes do not match');
    this.pack = { live: empty.geometry, a: (arr(empty.geometry, 'position') as Float32Array).slice(), b: arr(full.geometry, 'position') as Float32Array, na: (arr(empty.geometry, 'normal') as Int16Array).slice(), nb: arr(full.geometry, 'normal') as Int16Array, fill: -1 };
    skin(this.pack.live);
    this.hangings = new Hangings(rig.bones);
    const h = new Mesh(this.hangings.geometry, cloth), hc = shadows.add(this.hangings.geometry);
    h.frustumCulled = hc.frustumCulled = false; h.matrixAutoUpdate = false;
    this.group.add(h); this.own.push(h, hc);
    this.weapons = new Weapons(this.group, shadows, rig); this.own.push(...this.weapons.meshes);
    this.triangles = body.triangles + empty.triangles + this.hangings.triangles;
  }

  wear(f: Face) { this.face = f; this.own.push(...f.meshes); for (const m of f.meshes) if (!m.parent) this.group.add(m); this.triangles += f.triangles; if (this.supplied) for (const m of f.meshes) m.visible = false; }

  /** Her face, given what the body is doing. */
  private live(dt: number) {
    const a = this.motion.attention, h = this.rig.bones.Head!.matrixWorld, fwd = this.fwd.set(h.elements[8]!, h.elements[9]!, h.elements[10]!);
    this.shade += ((this.world.sees(this.motion.joint('Head'), SUN_DIR) ? 1 : 0) - this.shade) * ease(3, dt);
    const to = this.eye.copy(this.lens).applyMatrix4(this.inv.copy(h).invert()); to.y -= 0.097; to.z -= 0.066;
    const far = to.length(), x = Math.atan2(to.x, to.z), y = -Math.atan2(to.y, Math.hypot(to.x, to.z));
    const side = wrap(Math.atan2(this.lens.x - this.pos.x, this.lens.z - this.pos.z) - this.motion.facing), near = far < 2.2 && this.speed < 0.4;
    // She turns most of the way toward a lens held close, and lets her eyes do the rest.
    this.motion.regard = near && Math.abs(side) < 1.35 ? clamp(side * 0.78, -0.8, 0.8) : null;
    const meet = far < 2.4 && Math.abs(x) < 0.62 && Math.abs(y) < 0.4 && this.speed < 0.5 ? { x, y } : null;
    this.face!.update(dt, { wish: a.wish, at: a.at, nod: a.nod, effort: clamp(smooth(3.2, 6.0, this.speed) * (0.7 + 0.5 * this.load) + (this.dodging ? 0.5 : 0) + (this.fight.busy ? 0.8 : 0)), forward: fwd, sun: this.shade, meet });
    this.face!.detail(this.lens.distanceTo(this.pos));
  }
  private fwd = new Vector3();
  private eye = new Vector3();
  private inv = new Matrix4();
  private shade = 1;

  /** Swaps in a supplied model. The procedural body keeps running underneath, unseen, to drive steps and collision. */
  use(s: SuppliedHero) { this.supplied = s; for (const m of this.own) m.visible = false; }

  place(x: number, z: number, yaw: number) {
    this.world.resolve(this.pos.set(x, 0, z), 0.3);
    this.pos.y = this.world.height(this.pos.x, this.pos.z);
    this.yaw = yaw; this.vel.set(0, 0, 0); this.speed = this.accel = this.yawRate = 0; this.push.set(0, 0, 0); this.dodging = null;
    this.motion.reset(); this.hangings.reset(); this.fillPack();
    this.step(1 / 60, { x: 0, z: 0, pace: 0, dodge: false });
    this.hangings.reset();
    for (let i = 0; i < 40; i++) this.step(1 / 60, { x: 0, z: 0, pace: 0, dodge: false });
  }

  get invulnerable() { return !!this.dodging && this.dodging.t < 0.2; }
  get pace() { return this.speed; }

  private fillPack() {
    const p = this.pack, f = this.load;
    if (Math.abs(f - p.fill) < 0.002) return;
    p.fill = f;
    const P = p.live.getAttribute('position') as BufferAttribute, N = p.live.getAttribute('normal') as BufferAttribute, a = P.array as Float32Array, n = N.array as Int16Array;
    for (let i = 0; i < a.length; i++) a[i] = p.a[i]! + (p.b[i]! - p.a[i]!) * f;
    for (let i = 0; i < n.length; i++) n[i] = p.na[i]! + (p.nb[i]! - p.na[i]!) * f;
    P.needsUpdate = N.needsUpdate = true;
  }

  update(dt: number, o: Order) {
    const n = Math.max(1, Math.ceil(dt / 0.0175));
    for (let i = 0; i < n; i++) this.step(dt / n, i ? { ...o, dodge: false } : o);
  }

  private step(dt: number, o: Order) {
    const heavy = this.load, want = Math.hypot(o.x, o.z);
    this.load += (this.cargo - this.load) * ease(2.6, dt); this.fillPack();
    this.cool = Math.max(0, this.cool - dt);
    const F = this.fight;
    if (o.dodge && !this.dodging && this.cool === 0 && F.canDodge() && (!F.armed || F.kit.ready)) {
      if (F.armed) F.kit.spend(DODGE);
      F.cancel();
      const dir = want > 0.1 ? new Vector3(o.x / want, 0, o.z / want) : new Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      // Weight costs time and distance.
      this.dodging = { t: 0, dur: 0.45 * (1 + 0.35 * smooth(0.3, 1, heavy)), dir, reach: mix(2.5, 1.7, heavy) * (1 - 0.28 * this.wade) };
      this.motion.dodge(this.drive(0));
    }
    // Below ground a run costs breath while something is after her.
    const winded = F.armed && F.kit.spent; if (F.armed) F.kit.breathe(dt, this.hunted && o.pace >= SPRINT && !winded && want > 0.3 && this.speed > JOG); if (winded && o.pace > JOG) o = { ...o, pace: JOG };
    const was = this.pos.clone(), led = F.step(dt, o, this);
    if (led) { this.speed *= Math.exp(-14 * dt); this.accel = 0; this.yawRate *= Math.exp(-14 * dt); this.push.multiplyScalar(Math.exp(-10 * dt)); if (F.move && F.t < 0.12) { this.pos.x += Math.sin(this.yaw) * this.speed * dt; this.pos.z += Math.cos(this.yaw) * this.speed * dt; } }
    else if (this.dodging) {
      const r = this.dodging, a = dodgeCurve(clamp(r.t / r.dur));
      r.t += dt;
      const b = dodgeCurve(clamp(r.t / r.dur));
      this.pos.addScaledVector(r.dir, r.reach * (b - a));
      const face = Math.atan2(r.dir.x, r.dir.z), off = wrap(face - this.yaw);
      if (Math.abs(off) < 2.2) this.yaw += off * ease(7, dt);
      this.push.lerp(new Vector3(), ease(10, dt));
      this.yawRate *= Math.exp(-8 * dt);
      if (r.t >= r.dur) { this.dodging = null; this.cool = 0.12; this.speed = want > 0.1 ? Math.min(3.4, Math.max(0, r.dir.x * Math.sin(this.yaw) + r.dir.z * Math.cos(this.yaw)) * 3.4) : 0.5 * Math.max(0, r.dir.x * Math.sin(this.yaw) + r.dir.z * Math.cos(this.yaw)); this.accel = 0; }
    } else {
      // Standing still with something in front of her, she keeps facing it.
      const watch = F.armed && F.aim && want < 0.05 && this.speed < 0.6 && Math.hypot(F.aim.x - this.pos.x, F.aim.z - this.pos.z) < 5.5 ? wrap(Math.atan2(F.aim.x - this.pos.x, F.aim.z - this.pos.z) - this.yaw) : 0;
      const off = want > 0.05 ? wrap(Math.atan2(o.x, o.z) - this.yaw) : watch;
      // She turns through the ground she covers: no spinning on the spot at speed.
      const most = mix(7.2, 3.6, clamp(this.speed / SPRINT)) * (1 - 0.25 * heavy);
      const rate = want > 0.05 || watch ? clamp(off * 7.5, -most, most) : 0;
      this.yawRate += (rate - this.yawRate) * ease(11, dt);
      this.yaw += this.yawRate * dt;
      const goal = o.pace * (1 - 0.48 * this.wade) * want * (1 - 0.20 * heavy * smooth(2, 5, o.pace)) * mix(0.10, 1, Math.pow(Math.max(0, Math.cos(off * 0.62)), 2.2));
      const cap = goal > this.speed ? mix(8.5, 5.5, heavy) * mix(1, 0.6, clamp(this.speed / 5)) : mix(11, 8, heavy);
      const wish = clamp((goal - this.speed) * 6.5, -cap, cap);
      // Force builds over about a tenth of a second; the lean reads the wish and so comes first.
      this.accel += (wish - this.accel) * ease(goal > this.speed ? 9 : 16, dt);
      this.speed = Math.max(0, this.speed + this.accel * dt);
      if (goal === 0 && this.speed < 0.05) { this.speed = 0; this.accel = Math.max(0, this.accel); }
      const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
      this.push.x += (s * wish - this.push.x) * ease(16, dt); this.push.z += (c * wish - this.push.z) * ease(16, dt);
      this.pos.x += s * this.speed * dt; this.pos.z += c * this.speed * dt;
    }
    const met = this.others?.(this.pos) ?? false, hit = this.world.resolve(this.pos, 0.30) || met;
    this.vel.set((this.pos.x - was.x) / dt, 0, (this.pos.z - was.z) / dt);
    if (hit && !this.dodging) this.speed = Math.min(this.speed, Math.max(0, this.vel.x * Math.sin(this.yaw) + this.vel.z * Math.cos(this.yaw)) + 0.25);
    this.pos.y = this.world.height(this.pos.x, this.pos.z);
    this.motion.update(dt, this.drive(want * o.pace));
    F.after(dt, this); this.weapons.update(dt, this.motion, F.armed ? F.shown : null, smooth(0.35, 0.8, F.hold.w), this.load, F.edge); this.weapons.busy(this.motion, F.chore, F.t);
    this.hangings.update(dt, U.uTime.value, this.motion.capsules, (x, z) => this.world.height(x, z));
    const near = U.uNear.value, L = this.motion.joint('LeftToeBase'), R = this.motion.joint('RightToeBase');
    near[0]!.set(L.x, L.y - 0.03, L.z, 0.17); near[1]!.set(R.x, R.y - 0.03, R.z, 0.17); near[2]!.set(this.pos.x, this.pos.y + 0.25, this.pos.z, 0.62);
    if (this.face && !this.supplied) this.live(dt);
    this.supplied?.update(dt, this);
  }
  private drive(wish: number): Drive { return { pos: this.pos, vel: this.vel, push: this.push, yaw: this.yaw, yawRate: this.yawRate, load: this.load, wish, dodge: this.dodging, view: this.view, hold: this.fight.hold.w > 0 ? this.fight.hold : null }; }
}
