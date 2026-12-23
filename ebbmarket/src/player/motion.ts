import { Quaternion, Vector3 } from 'three';
import { Rng } from '../assets/rng';
import type { HeldPose } from '../combat/moves';
import type { Capsule } from './cloth';
import { ARM_DIR, BONES, FOREARM, REST, SHIN, THIGH, UPPER_ARM, type Rig } from './skeleton';

const RAD = Math.PI / 180, TAU = Math.PI * 2, UP = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1);
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
export const wrap = (a: number) => a - TAU * Math.round(a / TAU);
/** Piecewise linear lookup by speed: standing, walk, jog, sprint. */
const by = (v: number, a: number, b: number, c: number, d: number) => (v < 1.6 ? mix(a, b, clamp(v / 1.6)) : v < 3.8 ? mix(b, c, (v - 1.6) / 2.2) : mix(c, d, clamp((v - 3.8) / 2.4)));

/** Damped spring. Below 1 the value runs past its target once, then settles. */
export class Spring {
  v = 0;
  constructor(public x: number, public hz: number, private zeta: number) {}
  step(target: number, dt: number): number {
    const w = this.hz * TAU, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n; i++) { this.v += (w * w * (target - this.x) - 2 * this.zeta * w * this.v) * h; this.x += this.v * h; }
    return this.x;
  }
  set(x: number) { this.x = x; this.v = 0; }
}

export interface Foot {
  /** Point on the ground under the ankle when the foot is flat. While planted this never changes. */
  pos: Vector3; yaw: number; pitch: number; down: boolean;
  u: number; dur: number; delay: number; from: Vector3; fromYaw: number; fromPitch: number; to: Vector3; toYaw: number; lift: number; armed: boolean; age: number; hop: boolean;
}
export interface Dodge { t: number; dur: number; dir: Vector3; reach: number }
/** What the body is asked to express this frame. */
export interface Drive { pos: Vector3; vel: Vector3; push: Vector3; yaw: number; yawRate: number; load: number; wish: number; dodge: Dodge | null; view: Vector3 | null; hold: Hold | null }
/** A weapon in her hands, and what the rest of her does behind it. See combat/moves.ts for the numbers. */
export interface Hold {
  /** 0 weapon stowed, 1 in hand. */
  w: number; pose: HeldPose; both: boolean;
  /** How far a lunge still has to carry her, so that a foot can land where she will be. */
  ahead: Vector3;
  /** Goes limp: struck down. */
  limp: number;
}

const ANKLE = new Vector3(0, 0.095, -0.008), BALL = new Vector3(0, 0.012, 0.108), HEEL = new Vector3(0, 0, -0.075);
const LEG = THIGH + SHIN;

const q1 = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion(), v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3();
/** Rotation that carries a rest direction and hinge onto new ones. */
export function frameOf(out: Quaternion, dir: Vector3, hinge: Vector3): Quaternion {
  const y = v1.copy(dir).negate().normalize(), x = v2.copy(hinge).addScaledVector(y, -hinge.dot(y)).normalize(), z = v3.crossVectors(x, y);
  // Quaternion from three axes.
  const m00 = x.x, m10 = x.y, m20 = x.z, m01 = y.x, m11 = y.y, m21 = y.z, m02 = z.x, m12 = z.y, m22 = z.z, t = m00 + m11 + m22;
  if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); return out.set((m21 - m12) * s, (m02 - m20) * s, (m10 - m01) * s, 0.25 / s); }
  if (m00 > m11 && m00 > m22) { const s = 2 * Math.sqrt(1 + m00 - m11 - m22); return out.set(0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s); }
  if (m11 > m22) { const s = 2 * Math.sqrt(1 + m11 - m00 - m22); return out.set((m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s); }
  const s = 2 * Math.sqrt(1 + m22 - m00 - m11); return out.set((m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s);
}
export interface Limb { upper: Quaternion; lower: Quaternion }
export const restInv = (dir: Vector3, hinge: Vector3) => frameOf(new Quaternion(), dir, hinge).invert();
const dirOf = (a: string, b: string) => new Vector3().subVectors(REST[b]!, REST[a]!).normalize();

/**
 * Walks, runs, leans, breathes and looks around. Feet are the base layer: each is either planted at a fixed spot in
 * the world or travelling to its next one, and the legs are solved to reach. Everything above is sprung on top.
 */
export class Motion {
  readonly feet: [Foot, Foot];
  readonly capsules: Capsule[] = [];
  onStep: (pos: Vector3, force: number, yaw: number) => void = () => {};
  phase = 0;
  /** Slowest useful view of the state, for tests and the camera. */
  going = false;
  private W: Record<string, Quaternion> = {};
  private P: Record<string, Vector3> = {};
  private hips = new Spring(0, 3.4, 0.95);
  private chest = new Spring(0, 2.3, 0.72);
  private head = new Spring(0, 1.9, 0.8);
  private leanX = new Spring(0, 1.7, 0.62);
  private leanZ = new Spring(0, 1.7, 0.62);
  private drop = 0;
  private baseY = new Spring(0, 3.2, 1);
  private crouch = new Spring(0, 4, 0.62);
  private shift = new Spring(0.02, 0.55, 0.9);
  private shiftTo = 0.028;
  private nextShift = 4;
  private nextGlance = 2.5;
  /** Where she means to look, where her head has got to, and how far it is bowed. */
  readonly attention = { wish: 0, at: 0, nod: 0 };
  /** Someone worth facing, as an angle from where her body points. */
  regard: number | null = null;
  private glance = new Spring(0, 1.3, 0.85);
  private glanceTo = 0;
  private nod = new Spring(0, 1.3, 0.9);
  private nodTo = 0;
  private strapAt = 7;
  private strapT = -1;
  private hold = 0;
  private effort = 0;
  private packY = new Spring(0, 3.1, 0.32);
  private packX = new Spring(0, 2.6, 0.34);
  private packZ = new Spring(0, 2.6, 0.34);
  private chestWas = new Vector3();
  private chestVel = new Vector3();
  private lamp = new Vector3();
  private lampVel = new Vector3();
  private armLag = [new Spring(0, 3.2, 0.8), new Spring(0, 3.2, 0.8)] as const;
  private speed = 0;
  private time = 0;
  private fresh = true;
  /** How far each leg is stretched toward its foot; past 1 it cannot reach. */
  private over = [0, 0];
  private overWas = [0, 0];
  private taut = [0, 0];
  private rng = new Rng(12);
  private legRest = [0, 1].map((i) => { const s = i ? 'Right' : 'Left'; return { upper: restInv(dirOf(s + 'UpLeg', s + 'Leg'), X), lower: restInv(dirOf(s + 'Leg', s + 'Foot'), X) } as Limb; });
  private armRest = [1, -1].map((s) => { const d = new Vector3(s * ARM_DIR[0], ARM_DIR[1], 0), h = new Vector3().crossVectors(d, Z).normalize(), q = restInv(d, h); return { upper: q, lower: q } as Limb; });

  /** Lifted, boots and all, by what she stands on. */
  raise(dy: number) { this.baseY.x += dy; for (const f of this.feet) { f.pos.y += dy; f.from.y += dy; f.to.y += dy; } }
  constructor(private rig: Rig, private ground: (x: number, z: number) => number) {
    for (const [n] of BONES) { this.W[n] = new Quaternion(); this.P[n] = new Vector3(); }
    const foot = (): Foot => ({ pos: new Vector3(), yaw: 0, pitch: 0, down: true, u: 0, dur: 0.3, delay: 0, from: new Vector3(), fromYaw: 0, fromPitch: 0, to: new Vector3(), toYaw: 0, lift: 0, armed: true, age: 0, hop: false });
    this.feet = [foot(), foot()];
    for (let i = 0; i < 9; i++) this.capsules.push({ a: new Vector3(), b: new Vector3(), ra: 0.1, rb: 0.1 });
  }
  reset() { this.fresh = true; }
  /** Turn her head toward something for a moment. Milestone 3 feeds sounds into this. */
  lookToward(p: Vector3, from: Vector3) { this.glanceTo = clamp(wrap(Math.atan2(p.x - from.x, p.z - from.z) - this.hips.x), -1.1, 1.1); this.nextGlance = this.time + 1.6; }

  private home(i: number, d: Drive, out: Vector3): number {
    const s = i ? -1 : 1, yaw = this.hips.x, k = this.brace, w = mix(0.105, 0.165, k), f = i ? mix(-0.045, -0.20, k) : mix(0.035, 0.19, k), sn = Math.sin(yaw), cs = Math.cos(yaw);
    out.set(d.pos.x + cs * s * w + sn * f, 0, d.pos.z - sn * s * w + cs * f);
    out.y = this.tread(out, yaw);
    return yaw + s * 0.17 - (i ? 0.45 * k : 0);
  }
  /** Height for a flat foot: the higher of heel and ball, so neither sinks into a kerb. */
  private tread(p: Vector3, yaw: number): number {
    const s = Math.sin(yaw), c = Math.cos(yaw);
    return Math.max(this.ground(p.x + s * 0.10, p.z + c * 0.10), this.ground(p.x - s * 0.05, p.z - c * 0.05), this.ground(p.x, p.z));
  }
  private launch(f: Foot, dur: number, lift: number, delay = 0, hop = false) { f.down = false; f.u = 0; f.dur = dur; f.lift = lift; f.delay = delay; f.hop = hop; f.from.copy(f.pos); f.fromYaw = f.yaw; f.fromPitch = f.pitch; f.age = 0; }

  private steps(dt: number, d: Drive) {
    const load = d.load, feet = this.feet, v = d.hold && d.hold.ahead.lengthSq() > 1e-4 ? 0 : this.speed;
    const freq = by(v, 0.78, 1.08, 1.46, 1.78) * (1 + 0.12 * load), duty = by(v, 0.66, 0.60, 0.34, 0.27) + 0.04 * load, strike = by(v, 6, 19, 7, 2) * RAD, off = by(v, 20, 44, 56, 66) * RAD;
    const was = this.going, run = smooth(2.0, 3.6, v);
    this.going = !d.dodge && (v > 0.42 || (d.wish > 0.3 && v > 0.1));
    if (this.going && !was) {
      // Push off with whichever foot is further back.
      const back = [0, 1].map((i) => (feet[i]!.pos.x - d.pos.x) * d.vel.x + (feet[i]!.pos.z - d.pos.z) * d.vel.z), i = !feet[0].down ? 0 : !feet[1].down ? 1 : back[0]! < back[1]! ? 0 : 1;
      this.phase = duty - i * 0.5 + (feet[i]!.down ? 0 : feet[i]!.u * (1 - duty));
      feet.forEach((f) => (f.armed = true));
    }
    if (this.going) this.phase += freq * dt;
    const stance = duty / freq, ahead = by(v, 0.5, 0.42, 0.36, 0.33), right = this.hips.x;
    feet.forEach((f, i) => {
      const s = i ? -1 : 1, phi = (((this.phase + i * 0.5) % 1) + 1) % 1, other = feet[1 - i]!;
      f.age += dt;
      if (f.down) {
        if (phi < duty * 0.8) f.armed = true;
        let want = 0;
        if (this.going) {
          const p = clamp(phi / duty);
          want = phi < duty ? -strike * (1 - smooth(0, 0.16, p)) + off * smooth(0.5, 1, p) : off;
          // Stretched to the limit behind her: up onto the ball sooner.
          if (p > 0.35) want += clamp((this.over[i]! - 0.99) * 14, 0, 0.45);
          if (f.age < 0.03) want = Math.max(want, -strike);
          // Turning can carry her past a planted foot. She picks it up early rather than dragging it.
          const past = this.over[i]! > 0.999 && f.age > 0.06 && phi < duty && (other.down || run > 0.5 || this.over[i]! > 1.01);
          if (past) this.phase += duty - phi;
          if ((phi >= duty || past) && f.armed) { f.armed = false; this.launch(f, (1 - duty) / freq, by(v, 0.05, 0.055, 0.13, 0.20)); return; }
        } else if (!d.dodge) {
          // Standing: a foot left out of place takes one step home, never both at once.
          const yaw = this.home(i, d, v1.set(0, 0, 0)), e = Math.hypot(v1.x - f.pos.x, v1.z - f.pos.z) + Math.abs(wrap(yaw - f.yaw)) * 0.17;
          const g = this.home(1 - i, d, v2), eo = other.down ? Math.hypot(v2.x - other.pos.x, v2.z - other.pos.z) + Math.abs(wrap(g - other.yaw)) * 0.17 : 0;
          if (e > 0.10 && other.down && other.age > 0.05 && e >= eo) { this.launch(f, clamp(0.24 + e * 0.12, 0.26, 0.36), 0.045 + 0.05 * clamp(e)); return; }
        }
        f.pitch += (want - f.pitch) * ease(this.going ? 45 : 14, dt);
        return;
      }
      if (f.delay > 0) { f.delay -= dt; f.pitch += (0.7 - f.pitch) * ease(20, dt); return; }
      if (this.going && !f.hop) f.dur = (1 - duty) / freq;
      f.u = Math.min(1, f.u + dt / f.dur);
      const left = (1 - f.u) * f.dur;
      // Where the ground will be needed, from where she will be when the foot arrives.
      if (f.hop && d.dodge) { f.toYaw = this.home(i, d, f.to); const r = d.dodge, k = r.reach * (1 - dodgeCurve(clamp(r.t / r.dur))); f.to.x += r.dir.x * k; f.to.z += r.dir.z * k; f.to.y = this.tread(f.to, f.toYaw); }
      else if (f.hop && d.hold) { f.toYaw = this.home(i, d, f.to); f.to.add(d.hold.ahead); f.to.y = this.tread(f.to, f.toYaw); }
      else if (this.going) {
        const t = left + stance * ahead, w = by(v, 0.10, 0.085, 0.055, 0.035) * s, turn = d.yawRate * left * 0.5, sn = Math.sin(right + turn), cs = Math.cos(right + turn), ax = d.push.x * left * 0.35, az = d.push.z * left * 0.35, hv = Math.hypot(d.vel.x + ax, d.vel.z + az);
        // Along her heading: velocity follows the hips, so the foot lands on the curve she is turning through.
        const k = clamp(v / 0.8), dx = mix(d.vel.x + ax, sn * hv, k), dz = mix(d.vel.z + az, cs * hv, k);
        f.to.set(d.pos.x + dx * t + cs * w, 0, d.pos.z + dz * t - sn * w);
        f.toYaw = right + turn + s * by(v, 0.17, 0.11, 0.06, 0.03);
        f.to.y = this.tread(f.to, f.toYaw);
      } else f.toYaw = this.home(i, d, f.to);
      const u = f.u, e = u * u * u * (u * (u * 6 - 15) + 10), k = mix(smooth(0, 1, u), e, 0.35);
      f.pos.lerpVectors(f.from, f.to, k);
      f.yaw = f.fromYaw + wrap(f.toYaw - f.fromYaw) * smooth(0, 0.9, u);
      const arc = Math.sin(Math.PI * Math.pow(u, 0.82));
      f.pos.y = Math.max(mix(f.from.y, f.to.y, smooth(0.1, 0.8, u)) + f.lift * arc, this.tread(f.pos, f.yaw) + 0.022 * Math.sin(Math.PI * clamp(u)));
      const land = this.going ? -strike : 0.05;
      f.pitch = mix(f.fromPitch + (this.going ? 0.18 : 0.30) * Math.sin(Math.PI * Math.min(1, u * 2.2)) * (u < 0.46 ? 1 : 0), land, smooth(0.12, 0.86, u));
      if (f.u >= 1) {
        f.down = true; f.age = 0; f.pos.copy(f.to); f.yaw = f.toYaw; f.armed = false;
        this.onStep(f.pos, f.hop ? 1.5 : 0.25 + v * 0.2 + load * 0.25, f.yaw);
      }
    });
  }

  dodge(d: Drive) {
    const r = d.dodge!, lead = [0, 1].map((i) => (this.feet[i]!.pos.x - d.pos.x) * r.dir.x + (this.feet[i]!.pos.z - d.pos.z) * r.dir.z), a = lead[0]! > lead[1]! ? 0 : 1;
    this.launch(this.feet[a]!, r.dur * 0.62, 0.17, 0.02, true);
    this.launch(this.feet[1 - a]!, r.dur * 0.70, 0.12, 0.11, true);
    this.going = false;
  }

  /** Steps into a blow: the front foot reaches out, the back one is dragged after it. */
  lunge(dur: number, far: number, delay = 0) { if (far < 0.12) return; this.launch(this.feet[0], dur, 0.05 + 0.05 * clamp(far), delay, true); this.launch(this.feet[1], dur * 0.95, 0.035, delay + dur * 0.55, true); this.going = false; }
  /** Struck: the blow travels through her from the shoulders down. */
  jolt(x: number, z: number, k: number) { this.leanX.v += x * k; this.leanZ.v += z * k; this.crouch.v += 0.25 * k; }
  /** How far she has settled into a fighting stance. */
  private brace = 0;
  readonly weapon = { at: new Vector3(), dir: new Vector3(0, 1, 0), left: new Vector3() };
  /** How far each hand was from the place it should hold, for the checks. */
  slip = 0;

  private place(n: string, parent: string) { this.P[n]!.subVectors(REST[n]!, REST[parent]!).applyQuaternion(this.W[parent]!).add(this.P[parent]!); return this.P[n]!; }

  /** Two-bone reach. `pole` is the side the joint bends toward. */
  private reach(rest: Limb, root: Vector3, goal: Vector3, pole: Vector3, l1: number, l2: number, upper: Quaternion, lower: Quaternion, soft = 0) {
    const to = new Vector3().subVectors(goal, root), full = l1 + l2, ds = full * (1 - soft);
    let d = to.length();
    // Near full stretch the joint would snap straight, so the last few centimetres are eased.
    if (soft && d > ds) d = ds + full * soft * (1 - Math.exp(-(d - ds) / (full * soft)));
    d = clamp(d, Math.abs(l1 - l2) + 0.02, full * 0.9995);
    to.normalize();
    const hinge = new Vector3().crossVectors(pole, to).normalize(), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.acos(clamp((l2 * l2 + d * d - l1 * l1) / (2 * l2 * d), -1, 1));
    const u = to.clone().applyAxisAngle(hinge, -a), w = to.clone().applyAxisAngle(hinge, b);
    frameOf(upper, u, hinge).multiply(rest.upper);
    frameOf(lower, w, hinge).multiply(rest.lower);
  }

  update(dt: number, d: Drive) {
    const { W, P } = this;
    this.time += dt;
    const T = this.time, sp = Math.hypot(d.vel.x, d.vel.z);
    if (this.fresh) {
      this.fresh = false; this.speed = sp; this.going = false;
      this.hips.set(d.yaw); this.chest.set(d.yaw); this.head.set(d.yaw); this.baseY.set(this.ground(d.pos.x, d.pos.z)); this.leanX.set(0); this.leanZ.set(0);
      this.feet.forEach((f, i) => { f.yaw = this.home(i, d, f.pos); f.pitch = 0; f.down = true; f.age = 1; });
      this.chestWas.set(NaN, 0, 0);
    }
    this.speed += (sp - this.speed) * ease(18, dt);
    const H0 = d.hold, hw = H0 ? H0.w : 0, hp = H0?.pose, still0 = 1 - smooth(0.1, 1.2, this.speed); this.brace += (hw * still0 - this.brace) * ease(9, dt);
    const lunging = !!H0 && H0.ahead.lengthSq() > 1e-4;
    const v = lunging ? Math.min(this.speed, 0.3) : this.speed, load = d.load, go = smooth(0.1, 1.2, v), still = 1 - go, run = smooth(2.0, 3.6, v);
    this.effort += (clamp(v / 6.2 + load * 0.15) - this.effort) * ease(v > 3 ? 0.35 : 0.14, dt);

    // Hips lead a turn, the chest follows, the head comes last.
    const near = (s: Spring, a: number) => a + TAU * Math.round((s.x - a) / TAU);
    this.hips.step(near(this.hips, d.yaw), dt);
    this.chest.step(this.hips.x, dt);
    this.head.step(this.chest.x, dt);
    this.steps(dt, d);

    // Lean goes with intent, so it starts before the feet do.
    const fx = Math.sin(this.hips.x), fz = Math.cos(this.hips.x), vm = Math.max(0.01, sp);
    let lx = (d.vel.x / vm) * by(v, 0, 2.5, 8, 14) * RAD + d.push.x * 1.25 * RAD, lz = (d.vel.z / vm) * by(v, 0, 2.5, 8, 14) * RAD + d.push.z * 1.25 * RAD;
    const side = clamp(d.yawRate * v * 0.030, -0.2, 0.2); // into the bend
    lx += fz * side; lz -= fx * side;
    let tuck = 0, dd = 0;
    if (d.dodge) { const u = clamp(d.dodge.t / d.dodge.dur); dd = Math.sin(Math.PI * Math.min(1, u * 1.25)); const k = (u < 0.7 ? 0.62 : -0.10) ; lx = d.dodge.dir.x * k; lz = d.dodge.dir.z * k; tuck = 0.16 * dd; }
    lx = this.leanX.step(clamp(lx, -0.7, 0.7), dt); lz = this.leanZ.step(clamp(lz, -0.7, 0.7), dt);
    const hump = smooth(0.12, 0.35, load) * mix(6, 10, load) * RAD;
    const lean = (out: Quaternion, k: number, stoop: number) => { const a = lx * k + fx * stoop, b = lz * k + fz * stoop, m = Math.hypot(a, b); return m < 1e-5 ? out.identity() : out.setFromAxisAngle(v1.set(b / m, 0, -a / m), m); };

    // Weight moves from one leg to the other every 4 to 7 seconds.
    if (T > this.nextShift) { this.nextShift = T + this.rng.f(4, 7); this.shiftTo = -Math.sign(this.shiftTo || 1) * this.rng.f(0.026, 0.042); }
    const rest = this.shift.step(this.shiftTo, dt) * still;
    const ph = this.phase * TAU, duty = by(v, 0.66, 0.60, 0.34, 0.27) * TAU * 0.5, breath = Math.sin(T * mix(1.55, 4.4, this.effort)) * mix(0.8, 1.9, this.effort);

    // Pelvis.
    const sway = go * by(v, 0.02, 0.024, 0.014, 0.010) * Math.cos(ph - duty) + rest, bob = go * by(v, 0.004, 0.016, -0.026, -0.034) * Math.cos(2 * (ph - duty));
    const roll = go * by(v, 2, 3.2, 3, 3) * RAD * Math.cos(ph - duty) + rest * 1.5, twist = -go * by(v, 3, 6, 9, 11) * RAD * Math.cos(ph);
    const gy = this.baseY.step((this.ground(d.pos.x, d.pos.z) + this.ground(d.pos.x + d.vel.x * 0.12, d.pos.z + d.vel.z * 0.12)) * 0.5, dt);
    this.crouch.step(d.dodge ? 0.17 * dd : clamp(d.push.length() * 0.004, 0, 0.04), dt);
    const H = P.Hips!;
    H.set(d.pos.x + fz * sway - fx * 0.012 * load, gy + 0.93 - 0.012 - by(v, 0, 0.022, 0.050, 0.065) - 0.018 * load + bob - this.crouch.x + (hp ? (hp.hop - hp.drop) * hw : 0) - Math.abs(rest) * 0.25 + breath * 0.0008, d.pos.z - fx * sway - fz * 0.012 * load);
    const bow = hp ? hp.lean * hw : 0, tilt = hp ? hp.side * hw : 0, turn = hp ? hp.twist * hw : 0, htw = hp ? hp.hip * hw : 0;
    q1.setFromAxisAngle(UP, this.hips.x + twist + htw);
    lean(W.Hips!, 0.32, hump * 0.12 + tuck * 0.8 + bow * 0.34).multiply(q1).multiply(q2.setFromAxisAngle(Z, roll)).normalize();

    // Lower the pelvis until both planted feet are within reach.
    const ankles = this.feet.map((f) => { const p = f.pitch > 0 ? BALL : HEEL, r = q1.setFromAxisAngle(X, f.pitch); return new Vector3().subVectors(ANKLE, p).applyQuaternion(r).add(p).applyAxisAngle(UP, f.yaw).add(f.pos); });
    let need = 0;
    this.feet.forEach((f, i) => { const soon = f.down ? 1 : f.hop ? 0 : smooth(0.55, 0.95, f.u); if (!soon) return; const h = this.place(i ? 'RightUpLeg' : 'LeftUpLeg', 'Hips'), a = ankles[i]!, r = (LEG * 0.992) ** 2 - (h.x - a.x) ** 2 - (h.z - a.z) ** 2; need = Math.max(need, (h.y - a.y - Math.sqrt(Math.max(0.12, r))) * soon); });
    need = clamp(need, 0, 0.24);
    this.drop += (need - this.drop) * ease(need > this.drop ? 40 : 9, dt);
    H.y -= this.drop;

    // Spine: lean, turn and counter-swing are spread up its length.
    const yawAt = (k: number) => this.hips.x + wrap(this.chest.x - this.hips.x) * k + twist * mix(1, -1.15 * (1 - hw), k) + htw * (1 - k) + turn * k;
    const stage = (n: string, parent: string, k: number, kl: number, stoop: number) => { this.place(n, parent); lean(W[n]!, kl, hump * stoop + tuck * stoop * 2.4 + bow * mix(0.34, 1, k) + breath * 0.004 * k * (1 - run)).multiply(q1.setFromAxisAngle(UP, yawAt(k))).multiply(q2.setFromAxisAngle(Z, roll * mix(0.6, -0.55, k) - tilt * k)).normalize(); };
    stage('Spine', 'Hips', 0.25, 0.55, 0.45);
    stage('Spine1', 'Spine', 0.6, 0.8, 0.8);
    stage('Spine2', 'Spine1', 1, 1, 1);
    const C = W.Spine2!;

    // Head: level, a little late, with glances.
    if (T > this.nextGlance) { const back = this.glanceTo === 0 || this.rng.chance(0.4); this.glanceTo = back ? this.rng.pick([-1, 1]) * this.rng.f(0.25, 0.75) : 0; this.nodTo = back ? this.rng.f(-0.10, 0.14) : 0.02; this.nextGlance = T + (back ? this.rng.f(1.1, 2.4) : this.rng.f(2.2, 5)); }
    let gx = this.glanceTo * mix(1, 0.35, go), gn = this.nodTo * still;
    if (this.regard !== null) { gx = this.regard; gn *= 0.3; }
    if (d.view && v > 0.5) { const a = wrap(Math.atan2(d.view.x, d.view.z) - this.hips.x); if (Math.abs(a) < 1.7) gx += clamp(a, -0.8, 0.8) * 0.55; }
    const seen = this.attention; seen.wish = clamp(gx + clamp(d.yawRate * 0.05, -0.2, 0.2), -1.1, 1.1);
    gx = seen.at = this.glance.step(seen.wish, dt); gn = seen.nod = this.nod.step(gn + 0.10 * load, dt);
    const hy = this.hips.x + wrap(this.head.x - this.hips.x);
    this.place('Neck', 'Spine2');
    lean(W.Neck!, 0.7, hump * 0.62 + tuck + bow * 0.5).multiply(q1.setFromAxisAngle(UP, hy + gx * 0.4)).multiply(q2.setFromAxisAngle(X, 0.04 + gn * 0.4)).normalize();
    this.place('Head', 'Neck');
    lean(W.Head!, 0.34, hump * 0.18 + tuck * 0.5 + bow * 0.12 + (H0 ? H0.limp * 0.7 : 0)).multiply(q1.setFromAxisAngle(UP, hy + gx)).multiply(q2.setFromAxisAngle(X, gn + 0.012 * go * Math.cos(2 * ph + 0.7))).multiply(q2.setFromAxisAngle(Z, -gx * 0.10 + rest)).normalize();

    // Legs.
    this.feet.forEach((f, i) => {
      const n = i ? 'Right' : 'Left', s = i ? -1 : 1, hip = this.place(n + 'UpLeg', 'Hips'), y = this.hips.x + wrap(f.yaw - this.hips.x) * 0.6 + s * 0.05 * still;
      this.reach(this.legRest[i]!, hip, ankles[i]!, new Vector3(Math.sin(y), 0.12, Math.cos(y)), THIGH, SHIN, W[n + 'UpLeg']!, W[n + 'Leg']!, this.taut[i]! += ((f.down ? 0 : 0.045) - this.taut[i]!) * ease(f.down ? 60 : 25, dt));
      // Read one frame ahead, so a foot is picked up before the leg runs out.
      const now = ankles[i]!.distanceTo(hip) / LEG; this.over[i] = now + (f.down ? clamp(now - this.overWas[i]!, 0, 0.03) : 0); this.overWas[i] = now;
      this.place(n + 'Leg', n + 'UpLeg'); this.place(n + 'Foot', n + 'Leg');
      W[n + 'Foot']!.setFromAxisAngle(UP, f.yaw).multiply(q1.setFromAxisAngle(X, f.pitch));
      this.place(n + 'ToeBase', n + 'Foot');
      W[n + 'ToeBase']!.setFromAxisAngle(UP, f.yaw).multiply(q1.setFromAxisAngle(X, f.down ? Math.min(0, f.pitch) : f.pitch * mix(0.25, 0.9, smooth(0, 0.35, f.u))));
    });

    // Arms. Now and then she hitches the pack; under a heavy one she walks with her thumbs in the straps.
    if (this.strapT < 0 && T > this.strapAt && still > 0.95 && !d.dodge) this.strapT = 0;
    if (this.strapT >= 0) { this.strapT += dt / 2.1; if (this.strapT >= 1 || go > 0.3) { this.strapT = -1; this.strapAt = T + this.rng.f(9, 16); } }
    const hitch = this.strapT < 0 ? 0 : smooth(0, 0.28, this.strapT) * smooth(1, 0.72, this.strapT), tug = this.strapT < 0 ? 0 : Math.exp(-(((this.strapT - 0.46) / 0.08) ** 2));
    this.hold += ((load > 0.62 && v < 2.6 && v > 0.5 && !d.dodge ? 1 : 0) - this.hold) * ease(3.2, dt);
    if (H0 && hw > 0.5) this.strapT = -1;
    for (const i of [0, 1]) {
      const n = i ? 'Right' : 'Left', s = i ? -1 : 1, R = this.armRest[i]!;
      this.place(n + 'Shoulder', 'Spine2');
      const sw = this.armLag[i]!.step(-s * go * Math.cos(ph - 0.35), dt), shrug = breath * 0.006 + tug * 0.10 + run * 0.05;
      W[n + 'Shoulder']!.copy(C).multiply(q1.setFromAxisAngle(Z, s * shrug)).multiply(q2.setFromAxisAngle(UP, -s * sw * 0.10));
      const root = this.place(n + 'Arm', n + 'Shoulder');
      const a = sw * by(v, 0, 21, 34, 50) * RAD + by(v, 1, 0, -10, -12) * RAD - dd * 0.5, out = (by(v, 13, 12, 17, 18) + dd * 32) * RAD + rest * s * 0.5, bend = (by(v, 16, 24, 84, 98) + Math.max(0, sw) * by(v, 0, 16, 18, 22) + dd * 30 + (i ? 3 : 0)) * RAD;
      const dir = new Vector3(s * Math.sin(out), -Math.cos(out) * Math.cos(a), Math.cos(out) * Math.sin(a)), hinge = new Vector3().crossVectors(dir, v1.set(-s * mix(0.22, 0.42, run), 0, 1)).normalize(), fore = dir.clone().applyAxisAngle(hinge, bend);
      for (const k of [dir, hinge, fore]) k.applyQuaternion(C);
      const U1 = W[n + 'Arm']!, U2 = W[n + 'ForeArm']!;
      frameOf(U1, dir, hinge).multiply(R.upper); frameOf(U2, fore, hinge).multiply(R.lower);
      const w = Math.max(this.hold, i ? hitch : 0);
      if (w > 0.002) {
        const goal = new Vector3(s * 0.158, 1.195 - tug * 0.05 * i + 0.006 * Math.sin(ph * 2) * this.hold, 0.158).sub(REST.Spine2!).applyQuaternion(C).add(P.Spine2!), pole = new Vector3(s * 0.95, -0.7, -0.35).applyQuaternion(C), a1 = new Quaternion(), a2 = new Quaternion();
        this.reach(R, root, goal, pole, UPPER_ARM, FOREARM, a1, a2);
        U1.slerp(a1, w); U2.slerp(a2, w);
      }
      this.place(n + 'ForeArm', n + 'Arm'); this.place(n + 'Hand', n + 'ForeArm');
      W[n + 'Hand']!.copy(U2).multiply(q1.setFromAxisAngle(Z, -s * w * 0.35)).multiply(q2.setFromAxisAngle(X, -0.12 * sw));
      this.place(n + 'HandMiddle1', n + 'Hand');
      W[n + 'HandMiddle1']!.copy(W[n + 'Hand']!).multiply(q1.setFromAxisAngle(Z, -s * (mix(0.25, 0.75, run) + w * 0.9)));
    }

    if (H0 && hp && hw > 0.001) this.grip(H0, hp, hw * (1 - H0.limp * 0.85));

    // Pack: its weight arrives a moment after her shoulders move.
    const ch = P.Spine2!, acc = v3.set(0, 0, 0);
    if (dt > 0) {
      if (Number.isNaN(this.chestWas.x)) { this.chestWas.copy(ch); this.chestVel.set(0, 0, 0); }
      const nv = new Vector3().subVectors(ch, this.chestWas).divideScalar(dt);
      acc.copy(nv).sub(this.chestVel).divideScalar(dt); acc.clampLength(0, 45);
      this.chestVel.copy(nv); this.chestWas.copy(ch);
    }
    const heavy = mix(0.45, 1, load), af = acc.x * fx + acc.z * fz, as = acc.x * fz - acc.z * fx;
    this.packY.step(clamp(-acc.y * 0.0011 * heavy, -0.03, 0.03) + tug * 0.022, dt); this.packX.step(clamp(af * 0.0045 * heavy, -0.12, 0.12), dt); this.packZ.step(clamp(as * 0.006 * heavy, -0.12, 0.12), dt);
    const pk = this.place('Pack', 'Spine2');
    pk.y += clamp(this.packY.x, -0.03, 0.035);
    W.Pack!.copy(C).multiply(q1.setFromAxisAngle(X, clamp(this.packX.x, -0.16, 0.16))).multiply(q2.setFromAxisAngle(Z, clamp(this.packZ.x, -0.16, 0.16)));

    // Lantern: a pendulum on a hook.
    const L = this.place('Lantern', 'Pack');
    if (dt > 0) {
      if (this.lamp.lengthSq() === 0 || this.lamp.distanceTo(L) > 1) { this.lamp.copy(L).y -= 0.16; this.lampVel.set(0, 0, 0); }
      const n = Math.ceil(dt / 0.006), h = dt / n;
      for (let k = 0; k < n; k++) {
        this.lampVel.y -= 9.81 * h; this.lampVel.multiplyScalar(Math.exp(-1.6 * h));
        const was = v2.copy(this.lamp); this.lamp.addScaledVector(this.lampVel, h);
        v1.subVectors(this.lamp, L).setLength(0.16); this.lamp.copy(L).add(v1);
        this.lampVel.subVectors(this.lamp, was).divideScalar(h).clampLength(0, 4);
      }
    }
    v1.subVectors(this.lamp, L).negate().normalize();
    // Keep it off the pack.
    const back = v2.set(-fx, 0, -fz), lean2 = v1.dot(back); if (lean2 > 0.18) v1.addScaledVector(back, 0.18 - lean2).normalize();
    W.Lantern!.setFromUnitVectors(UP, v1.clone()).multiply(q1.setFromAxisAngle(UP, this.chest.x));

    this.commit();
    const cap = (k: number, a: Vector3, b: Vector3, ra: number, rb: number) => { const c = this.capsules[k]!; c.a.copy(a); c.b.copy(b); c.ra = ra; c.rb = rb; };
    const at = (x: number, y: number, z: number, n: string) => new Vector3(x, y, z).sub(REST[n]!).applyQuaternion(W[n]!).add(P[n]!);
    cap(0, P.LeftUpLeg!, P.LeftLeg!, 0.096, 0.082); cap(1, P.RightUpLeg!, P.RightLeg!, 0.096, 0.082);
    cap(2, P.LeftLeg!, P.LeftFoot!, 0.080, 0.072); cap(3, P.RightLeg!, P.RightFoot!, 0.080, 0.072);
    cap(4, at(-0.045, 0.93, -0.004, 'Hips'), at(0.045, 0.93, -0.004, 'Hips'), 0.112, 0.112);
    cap(5, at(0, 1.02, -0.004, 'Spine'), at(0, 1.30, -0.01, 'Spine2'), 0.115, 0.135);
    const dep = mix(0.052, 0.122, load), tp = mix(1.235, 1.392, load), pr = dep + 0.015;
    cap(6, at(-0.08, tp - pr, -0.142 - dep, 'Pack'), at(0.08, tp - pr, -0.142 - dep, 'Pack'), pr, pr);
    cap(7, at(-0.08, 0.945 + pr, -0.142 - dep, 'Pack'), at(0.08, 0.945 + pr, -0.142 - dep, 'Pack'), pr, pr);
    cap(8, at(-0.12, 1.33, -0.015, 'Spine2'), at(0.12, 1.33, -0.015, 'Spine2'), 0.080, 0.080);
  }

  private handRest = [1, -1].map((s) => restInv(new Vector3(s * ARM_DIR[0], ARM_DIR[1], 0), Z));
  /** Both arms solved to the shaft. If an arm cannot reach, the weapon comes to the hand, never the other way round. */
  private grip(H: Hold, p: HeldPose, w: number) {
    const { W, P } = this, C = W.Spine2!, dir = new Vector3(Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), Math.cos(p.yaw) * Math.cos(p.pitch)).applyQuaternion(C);
    const at = new Vector3(p.rx, p.ry, p.rz).sub(REST.Spine2!).applyQuaternion(C).add(P.Spine2!), hold = [new Vector3(), new Vector3()], wrist = [new Vector3(), new Vector3()], fing = [new Vector3(), new Vector3()], full = (UPPER_ARM + FOREARM) * 0.985;
    const thumb = [H.both ? dir : new Vector3(-0.15, 0.8, 0.5).applyQuaternion(C).normalize(), dir], free = new Vector3(p.lx, p.ly, p.lz).sub(REST.Spine2!).applyQuaternion(C).add(P.Spine2!);
    for (let k = 0; k < 4; k++) {
      const off = new Vector3(); let n = 0;
      for (const i of H.both ? [0, 1] : [1, 0]) {
        const root = P[(i ? 'Right' : 'Left') + 'Arm']!, s = i ? -1 : 1, T = thumb[i]!;
        hold[i]!.copy(i ? at : H.both ? at : free); if (!i && H.both) hold[0]!.addScaledVector(dir, -p.spread);
        const F = fing[i]!; F.subVectors(hold[i]!, k ? wrist[i]! : root); if (k) F.lerp(new Vector3().subVectors(hold[i]!, root), 0.35); F.addScaledVector(T, -F.dot(T)).normalize();
        const palm = new Vector3().crossVectors(F, T).multiplyScalar(s); wrist[i]!.copy(hold[i]!).addScaledVector(F, -0.078).addScaledVector(palm, -0.030);
        const far = wrist[i]!.distanceTo(root); if (far > full) { const pull = new Vector3().subVectors(root, wrist[i]!).multiplyScalar(1 - full / far); if (i || H.both) { off.add(pull); n++; } else free.add(pull); }
      }
      if (n) at.addScaledVector(off, 1.05 / n);
    }
    this.slip = 0;
    for (const i of [0, 1]) {
      const n = i ? 'Right' : 'Left', s = i ? -1 : 1, root = P[n + 'Arm']!, high = clamp((wrist[i]!.y - root.y) * 2.2 + 0.2), pole = new Vector3(s * mix(0.75, 0.95, high), mix(-0.75, -0.15, high), mix(-0.30, 0.45, high)).applyQuaternion(C), a1 = new Quaternion(), a2 = new Quaternion(), a3 = new Quaternion();
      this.reach(this.armRest[i]!, root, wrist[i]!, pole, UPPER_ARM, FOREARM, a1, a2);
      frameOf(a3, fing[i]!, thumb[i]!).multiply(this.handRest[i]!);
      W[n + 'Arm']!.slerp(a1, w); W[n + 'ForeArm']!.slerp(a2, w); this.place(n + 'ForeArm', n + 'Arm'); this.place(n + 'Hand', n + 'ForeArm'); W[n + 'Hand']!.slerp(a3, w); this.place(n + 'HandMiddle1', n + 'Hand');
      W[n + 'HandMiddle1']!.slerp(q3.copy(W[n + 'Hand']!).multiply(q1.setFromAxisAngle(Z, -s * (i || H.both ? 1.45 : 0.75))), w);
      if (i || H.both) this.slip = Math.max(this.slip, P[n + 'Hand']!.distanceTo(wrist[i]!));
    }
    this.weapon.at.copy(at); this.weapon.dir.copy(dir); this.weapon.left.copy(hold[0]!);
  }

  /** Writes world rotations back into the bone hierarchy. */
  private commit() {
    const b = this.rig.bones;
    for (const [n, parent, r] of BONES) {
      const o = b[n]!;
      if (!parent) { o.position.copy(this.P[n]!); o.quaternion.copy(this.W[n]!); continue; }
      o.quaternion.copy(this.W[parent]!).invert().multiply(this.W[n]!);
      if (n === 'Pack') o.position.subVectors(this.P[n]!, this.P[parent]!).applyQuaternion(q1.copy(this.W[parent]!).invert());
      else o.position.set(r[0], r[1], r[2]).sub(REST[parent]!);
    }
    this.rig.root.updateMatrixWorld(true);
  }
  joint(n: string): Vector3 { return this.P[n]!; }
  get facing(): number { return this.hips.x; }
}

/** Fraction of the dodge distance covered at time u: hard push, long glide, soft landing. */
export const dodgeCurve = (u: number) => { const k = 1 - (1 - u) ** 2.2; return mix(k, u, 0.15); };
