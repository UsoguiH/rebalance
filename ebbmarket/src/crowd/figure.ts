import type { Vector3 } from 'three';
import { clamp, ease, mix, smooth, wrap } from '../player/motion';
import { ARM_DIR, BONE_INDEX, BONES, FOREARM, SHIN, THIGH, UPPER_ARM } from '../player/skeleton';

const TAU = Math.PI * 2, RAD = Math.PI / 180, N = BONES.length;
/** Pose channels: pelvis, chest and head in the frame of the ground point under the body; then each hand; then what is held. */
export const C = {
  hx: 0, hy: 1, hz: 2, hyaw: 3, hpit: 4, hrol: 5, cyaw: 6, cpit: 7, crol: 8, nyaw: 9, npit: 10, nrol: 11,
  /** Hand: wrist position, elbow out, forearm turn, wrist bend, finger curl. Left, then right. */
  l: 12, r: 19, ix: 26, iy: 27, iz: 28, irx: 29, iry: 30, irz: 31,
} as const;
export const CHANNELS = 32;
/** Hertz. Hips arrive first, then the chest, then the head; hands run a little ahead of the chest. */
const RATE = [2.3, 2.3, 2.3, 2.1, 2.1, 2.1, 1.55, 1.7, 1.6, 1.2, 1.3, 1.2, 2.4, 2.4, 2.4, 1.8, 2.2, 2.4, 3, 2.4, 2.4, 2.4, 1.8, 2.2, 2.4, 3, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4];
const B = (n: string) => BONE_INDEX[n]!;
const HIPS = B('Hips'), SP = B('Spine'), SP1 = B('Spine1'), CH = B('Spine2'), NK = B('Neck'), HD = B('Head'), PK = B('Pack'), LN = B('Lantern');
const ARM = ['Left', 'Right'].map((s) => ({ sh: B(s + 'Shoulder'), up: B(s + 'Arm'), lo: B(s + 'ForeArm'), ha: B(s + 'Hand'), fi: B(s + 'HandMiddle1') }));
const LEGS = ['Left', 'Right'].map((s) => ({ up: B(s + 'UpLeg'), lo: B(s + 'Leg'), ft: B(s + 'Foot'), to: B(s + 'ToeBase') }));
const LEN = THIGH + SHIN, SCR = N;

export interface Step { x: number; y: number; z: number; yaw: number; pitch: number; down: boolean; u: number; dur: number; fx: number; fy: number; fz: number; fyaw: number; fpitch: number; tx: number; ty: number; tz: number; tyaw: number; lift: number; armed: boolean; age: number }
/** Something carried in both hands (or on a shoulder): where the hands take hold, in the item's own frame. */
export interface Hold { at: 'body' | 'left' | 'right' | 'hang-left' | 'hang-right'; grips: [[number, number, number] | null, [number, number, number] | null]; /** A pole or handle along its own length: fingers close round it. */ wrap?: boolean }

/** Two-bone reach, shared scratch. */
const ik = { ux: 0, uy: 0, uz: 0, wx: 0, wy: 0, wz: 0, hx: 0, hy: 0, hz: 0 };
function reach(rx: number, ry: number, rz: number, gx: number, gy: number, gz: number, px: number, py: number, pz: number, l1: number, l2: number) {
  let tx = gx - rx, ty = gy - ry, tz = gz - rz;
  const full = l1 + l2; let d = Math.hypot(tx, ty, tz) || 1e-6;
  tx /= d; ty /= d; tz /= d;
  const soft = full * 0.96; if (d > soft) d = soft + full * 0.04 * (1 - Math.exp(-(d - soft) / (full * 0.04)));
  d = clamp(d, Math.abs(l1 - l2) + 0.02, full * 0.9995);
  let hx = py * tz - pz * ty, hy = pz * tx - px * tz, hz = px * ty - py * tx; const hl = Math.hypot(hx, hy, hz) || 1; hx /= hl; hy /= hl; hz /= hl;
  const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.acos(clamp((l2 * l2 + d * d - l1 * l1) / (2 * l2 * d), -1, 1));
  // hinge x reach: the direction the joint folds away from.
  const ox = hy * tz - hz * ty, oy = hz * tx - hx * tz, oz = hx * ty - hy * tx, ca = Math.cos(a), sa = -Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  ik.ux = tx * ca + ox * sa; ik.uy = ty * ca + oy * sa; ik.uz = tz * ca + oz * sa;
  ik.wx = tx * cb + ox * sb; ik.wy = ty * cb + oy * sb; ik.wz = tz * cb + oz * sb;
  ik.hx = hx; ik.hy = hy; ik.hz = hz;
}

/** One body: springs toward the pose it is asked for, keeps its feet where they were put, and writes its bones out. */
export class Figure {
  /** Asked for. */
  readonly want = new Float64Array(CHANNELS);
  /** Reached. */
  readonly now = new Float64Array(CHANNELS);
  private vel = new Float64Array(CHANNELS);
  x = 0; y = 0; z = 0; yaw = 0; vx = 0; vz = 0; yawRate = 0;
  scale = 1;
  tempo = 1;
  /** Speeds up the hands for hammering, scrubbing and dice. */
  quick = 1;
  /** Where each foot belongs when standing: sideways, forward, turned out, lifted, tipped. */
  readonly home = [[0.10, 0.02, 0.16, 0, 0], [-0.10, -0.03, -0.16, 0, 0]];
  readonly feet: [Step, Step];
  /** How far each arm is free to swing with the walk. */
  readonly free = [1, 1];
  phase = 0;
  going = false;
  hold: Hold | null = null;
  breath = Math.random() * 9;
  effort = 0;
  onStep: ((x: number, y: number, z: number, force: number, yaw: number) => void) | null = null;
  private speed = 0;
  private drop = 0;
  private lagX = 0; private lagZ = 0; private lagVx = 0; private lagVz = 0;
  private lampX = 0; private lampZ = 0; private lampVx = 0; private lampVz = 0;
  private R = new Float64Array((N + 1) * 9);
  private P = new Float64Array(N * 3);
  private rest: Float64Array;
  /** Hand frames kept for held things: finger, thumb and palm directions. */
  private grip = [new Float64Array(9), new Float64Array(9)];
  readonly item = new Float64Array(12);
  /** Head joint in the world, for looking and for sound. */
  readonly head = { x: 0, y: 0, z: 0 };

  constructor(rest: Vector3[], private ground: (x: number, z: number) => number) {
    this.rest = new Float64Array(N * 3);
    rest.forEach((v, i) => { this.rest[i * 3] = v.x; this.rest[i * 3 + 1] = v.y; this.rest[i * 3 + 2] = v.z; });
    const f = (): Step => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, down: true, u: 0, dur: 0.4, fx: 0, fy: 0, fz: 0, fyaw: 0, fpitch: 0, tx: 0, ty: 0, tz: 0, tyaw: 0, lift: 0.05, armed: true, age: 1 });
    this.feet = [f(), f()];
  }
  /** Puts the body straight into the pose it wants. */
  settle() {
    this.now.set(this.want); this.vel.fill(0); this.y = this.ground(this.x, this.z);
    this.feet.forEach((f, i) => { this.homeOf(i); f.x = hx; f.z = hz; f.yaw = hyaw; f.y = this.tread(hx, hz, hyaw) + this.home[i]![3]!; f.pitch = this.home[i]![4]!; f.down = true; f.age = 1; });
    this.going = false; this.drop = 0; this.lagX = this.lagZ = this.lagVx = this.lagVz = 0;
  }
  private homeOf(i: number) { const h = this.home[i]!, s = Math.sin(this.yaw), c = Math.cos(this.yaw), k = this.scale; hx = this.x + (c * h[0]! + s * h[1]!) * k; hz = this.z + (-s * h[0]! + c * h[1]!) * k; hyaw = this.yaw + h[2]!; }
  private tread(x: number, z: number, yaw: number) { const s = Math.sin(yaw), c = Math.cos(yaw); return Math.max(this.ground(x + s * 0.10, z + c * 0.10), this.ground(x - s * 0.05, z - c * 0.05)); }
  private launch(f: Step, dur: number, lift: number) { f.down = false; f.u = 0; f.dur = dur; f.lift = lift; f.fx = f.x; f.fy = f.y; f.fz = f.z; f.fyaw = f.yaw; f.fpitch = f.pitch; f.age = 0; }

  private steps(dt: number) {
    const v = this.speed, w = clamp(v / 1.6), freq = mix(0.74, 1.06, w) * (0.55 + 0.45 * this.tempo) / Math.sqrt(this.scale), duty = mix(0.68, 0.60, w), strike = mix(5, 18, w) * RAD, off = mix(18, 42, w) * RAD, feet = this.feet, was = this.going;
    this.going = v > (was ? 0.16 : 0.24);
    if (this.going && !was) {
      const back = feet.map((f) => (f.x - this.x) * this.vx + (f.z - this.z) * this.vz), i = !feet[0].down ? 0 : !feet[1].down ? 1 : back[0]! < back[1]! ? 0 : 1;
      this.phase = duty - i * 0.5 + (feet[i]!.down ? 0 : feet[i]!.u * (1 - duty)); feet[0].armed = feet[1].armed = true;
    }
    if (this.going) this.phase += freq * dt;
    const stance = duty / freq;
    for (let i = 0; i < 2; i++) {
      const f = feet[i]!, other = feet[1 - i]!, s = i ? -1 : 1, phi = (((this.phase + i * 0.5) % 1) + 1) % 1;
      f.age += dt;
      if (f.down) {
        if (phi < duty * 0.8) f.armed = true;
        let want = this.home[i]![4]!;
        if (this.going) {
          const p = clamp(phi / duty), far = Math.hypot(f.x - this.x, f.z - this.z) / this.scale;
          want = phi < duty ? -strike * (1 - smooth(0, 0.16, p)) + off * smooth(0.5, 1, p) : off;
          if (p > 0.35) want += clamp((far - 0.34) * 2.2, 0, 0.4);
          const past = far > 0.60 && f.age > 0.12 && phi < duty && other.down;
          if (past) this.phase += duty - phi;
          if ((phi >= duty || past) && f.armed && other.down) { f.armed = false; this.launch(f, (1 - duty) / freq, mix(0.045, 0.055, w)); continue; }
        } else {
          this.homeOf(i); const e = Math.hypot(hx - f.x, hz - f.z) + Math.abs(wrap(hyaw - f.yaw)) * 0.17; this.homeOf(1 - i); const eo = Math.hypot(hx - other.x, hz - other.z) + Math.abs(wrap(hyaw - other.yaw)) * 0.17;
          // Out of place: one step home. A small error is only tidied once the body has settled.
          if ((e > 0.10 || (e > 0.045 && f.age > 0.9 && other.age > 0.7)) && other.down && other.age > 0.05 && e >= eo) { this.launch(f, clamp(0.30 + e * 0.14, 0.32, 0.46) / this.tempo, 0.035 + 0.05 * clamp(e)); continue; }
        }
        f.pitch += (want - f.pitch) * ease(this.going ? 38 : 9, dt);
        continue;
      }
      if (this.going) f.dur = (1 - duty) / freq;
      f.u = Math.min(1, f.u + dt / f.dur);
      const left = (1 - f.u) * f.dur;
      if (this.going) {
        const t = left + stance * 0.46, wide = 0.085 * s * this.scale, turn = this.yawRate * left * 0.5, sn = Math.sin(this.yaw + turn), cs = Math.cos(this.yaw + turn), hv = Math.hypot(this.vx, this.vz), k = clamp(v / 0.8), dx = mix(this.vx, sn * hv, k), dz = mix(this.vz, cs * hv, k);
        f.tx = this.x + dx * t + cs * wide; f.tz = this.z + dz * t - sn * wide; f.tyaw = this.yaw + turn + s * 0.12; f.ty = this.tread(f.tx, f.tz, f.tyaw);
      } else { this.homeOf(i); f.tx = hx + this.vx * left; f.tz = hz + this.vz * left; f.tyaw = hyaw; f.ty = this.tread(f.tx, f.tz, hyaw) + this.home[i]![3]!; }
      const u = f.u, k = mix(smooth(0, 1, u), u * u * u * (u * (u * 6 - 15) + 10), 0.35);
      f.x = mix(f.fx, f.tx, k); f.z = mix(f.fz, f.tz, k); f.yaw = f.fyaw + wrap(f.tyaw - f.fyaw) * smooth(0, 0.9, u);
      f.y = Math.max(mix(f.fy, f.ty, smooth(0.1, 0.8, u)) + f.lift * Math.sin(Math.PI * u ** 0.82), this.tread(f.x, f.z, f.yaw) + 0.02 * Math.sin(Math.PI * u));
      const land = this.going ? -strike : this.home[i]![4]!;
      f.pitch = mix(f.fpitch + (this.going ? 0.18 : 0.28) * Math.sin(Math.PI * Math.min(1, u * 2.2)) * (u < 0.46 ? 1 : 0), land, smooth(0.12, 0.86, u));
      if (f.u >= 1) { f.down = true; f.age = 0; f.x = f.tx; f.y = f.ty; f.z = f.tz; f.yaw = f.tyaw; f.armed = false; this.onStep?.(f.x, f.y, f.z, 0.2 + v * 0.2, f.yaw); }
    }
  }

  private euler(b: number, y: number, p: number, r: number) {
    const R = this.R, o = b * 9, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r);
    R[o] = cy * cr + sy * sp * sr; R[o + 1] = -cy * sr + sy * sp * cr; R[o + 2] = sy * cp;
    R[o + 3] = cp * sr; R[o + 4] = cp * cr; R[o + 5] = -sp;
    R[o + 6] = -sy * cr + cy * sp * sr; R[o + 7] = sy * sr + cy * sp * cr; R[o + 8] = cy * cp;
  }
  private place(b: number, parent: number) {
    const R = this.R, P = this.P, q = this.rest, o = parent * 9, x = q[b * 3]! - q[parent * 3]!, y = q[b * 3 + 1]! - q[parent * 3 + 1]!, z = q[b * 3 + 2]! - q[parent * 3 + 2]!;
    P[b * 3] = P[parent * 3]! + R[o]! * x + R[o + 1]! * y + R[o + 2]! * z;
    P[b * 3 + 1] = P[parent * 3 + 1]! + R[o + 3]! * x + R[o + 4]! * y + R[o + 5]! * z;
    P[b * 3 + 2] = P[parent * 3 + 2]! + R[o + 6]! * x + R[o + 7]! * y + R[o + 8]! * z;
  }
  /** Rotation that carries the rest axes (direction a0, side b0) onto a, b. Third axis follows. */
  private align(bone: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, a0: number[], b0: number[]) {
    const R = this.R, o = bone * 9, cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, c0x = a0[1]! * b0[2]! - a0[2]! * b0[1]!, c0y = a0[2]! * b0[0]! - a0[0]! * b0[2]!, c0z = a0[0]! * b0[1]! - a0[1]! * b0[0]!;
    R[o] = ax * a0[0]! + bx * b0[0]! + cx * c0x; R[o + 1] = ax * a0[1]! + bx * b0[1]! + cx * c0y; R[o + 2] = ax * a0[2]! + bx * b0[2]! + cx * c0z;
    R[o + 3] = ay * a0[0]! + by * b0[0]! + cy * c0x; R[o + 4] = ay * a0[1]! + by * b0[1]! + cy * c0y; R[o + 5] = ay * a0[2]! + by * b0[2]! + cy * c0z;
    R[o + 6] = az * a0[0]! + bz * b0[0]! + cz * c0x; R[o + 7] = az * a0[1]! + bz * b0[1]! + cz * c0y; R[o + 8] = az * a0[2]! + bz * b0[2]! + cz * c0z;
  }

  update(dt: number) {
    const { want, now, vel } = this, sp = Math.hypot(this.vx, this.vz);
    for (let i = 0; i < CHANNELS; i++) {
      // Critically damped, solved exactly, so a slow phone frame cannot make it ring.
      const w = RATE[i]! * TAU * 0.62 * this.tempo * (i >= C.l && i < C.irx ? this.quick : 1), y = now[i]! - want[i]!, j = vel[i]! + y * w, e = Math.exp(-w * dt);
      now[i] = want[i]! + (y + j * dt) * e; vel[i] = (vel[i]! - j * w * dt) * e;
    }
    this.speed += (sp - this.speed) * ease(16, dt);
    this.steps(dt);
    this.y += ((this.ground(this.x, this.z) + this.ground(this.x + this.vx * 0.15, this.z + this.vz * 0.15)) * 0.5 - this.y) * ease(12, dt);
    // Loose cloth trails the body and overshoots when it stops.
    const kk = 95, dd = 6.4; this.lagVx += (-kk * this.lagX - dd * (this.lagVx + this.vx)) * dt; this.lagVz += (-kk * this.lagZ - dd * (this.lagVz + this.vz)) * dt; this.lagX = clamp(this.lagX + this.lagVx * dt, -0.16, 0.16); this.lagZ = clamp(this.lagZ + this.lagVz * dt, -0.16, 0.16);
  }

  /** Bones to a row of the pose texture. */
  write(out: Float32Array, o: number, time: number) {
    const { now: q, R, P, rest } = this, v = this.speed, go = smooth(0.1, 1.0, v), w = clamp(v / 1.6), ph = this.phase * TAU, duty = mix(0.68, 0.60, w) * Math.PI, br = Math.sin((time + this.breath) * mix(1.5, 3.2, this.effort)) * mix(0.8, 1.8, this.effort);
    const sway = go * mix(0.018, 0.024, w) * Math.cos(ph - duty), bob = go * 0.016 * Math.cos(2 * (ph - duty)), roll = go * 3.2 * RAD * Math.cos(ph - duty), twist = -go * 6 * RAD * Math.cos(ph);
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), k = this.scale;

    P[0] = q[C.hx]! + sway; P[1] = q[C.hy]! + bob - 0.020 * go; P[2] = q[C.hz]!;
    this.euler(HIPS, q[C.hyaw]! + twist, q[C.hpit]! + 0.02 * go, q[C.hrol]! + roll);
    // Ankles in the body's own frame. The pelvis sinks until both planted feet are within reach.
    let need = 0;
    for (let i = 0; i < 2; i++) {
      const f = this.feet[i]!, a = f.pitch, cz = a > 0 ? 0.108 : -0.075, by = a > 0 ? 0.012 : 0, ay = 0.095 - by, az = -0.008 - cz, ca = Math.cos(a), sa = Math.sin(a), yy = ay * ca - az * sa + by, zz = ay * sa + az * ca + cz, wx = f.x - this.x, wz = f.z - this.z, fy = f.yaw - this.yaw;
      ank[i * 3] = (cy * wx - sy * wz) / k + Math.sin(fy) * zz; ank[i * 3 + 1] = (f.y - this.y) / k + yy; ank[i * 3 + 2] = (sy * wx + cy * wz) / k + Math.cos(fy) * zz;
      this.place(LEGS[i]!.up, HIPS);
      const h = LEGS[i]!.up * 3, soon = f.down ? 1 : smooth(0.55, 0.95, f.u), r = (LEN * 0.985) ** 2 - (P[h]! - ank[i * 3]!) ** 2 - (P[h + 2]! - ank[i * 3 + 2]!) ** 2;
      need = Math.max(need, (P[h + 1]! - ank[i * 3 + 1]! - Math.sqrt(Math.max(0.05, r))) * soon);
    }
    need = clamp(need, 0, 0.3); this.drop += (need - this.drop) * (need > this.drop ? 0.6 : 0.12); P[1]! -= this.drop;

    const spine = (b: number, parent: number, t: number) => { this.place(b, parent); this.euler(b, mix(q[C.hyaw]! + twist, q[C.cyaw]! - twist * 1.1, t), mix(q[C.hpit]!, q[C.cpit]!, t) + br * 0.004 * t, mix(q[C.hrol]! + roll * 0.6, q[C.crol]! - roll * 0.5, t)); };
    spine(SP, HIPS, 0.28); spine(SP1, SP, 0.62); spine(CH, SP1, 1);
    this.place(NK, CH); this.euler(NK, mix(q[C.cyaw]!, q[C.nyaw]!, 0.45), mix(q[C.cpit]!, q[C.npit]!, 0.45), mix(q[C.crol]!, q[C.nrol]!, 0.4));
    this.place(HD, NK); this.euler(HD, q[C.nyaw]!, q[C.npit]! + 0.010 * go * Math.cos(2 * ph + 0.7), q[C.nrol]!);
    this.place(PK, CH); this.place(LN, CH); for (let i = 0; i < 9; i++) R[PK * 9 + i] = R[LN * 9 + i] = R[CH * 9 + i]!;

    for (let i = 0; i < 2; i++) {
      const g = LEGS[i]!, f = this.feet[i]!, h = g.up * 3, fy = wrap(f.yaw - this.yaw), a = q[C.hyaw]! + wrap(fy - q[C.hyaw]!) * 0.6 + (i ? -0.05 : 0.05);
      reach(P[h]!, P[h + 1]!, P[h + 2]!, ank[i * 3]!, ank[i * 3 + 1]!, ank[i * 3 + 2]!, Math.sin(a), 0.12, Math.cos(a), THIGH, SHIN);
      this.align(g.up, ik.ux, ik.uy, ik.uz, ik.hx, ik.hy, ik.hz, thigh0, X0); const wx = ik.wx, wy = ik.wy, wz = ik.wz;
      this.place(g.lo, g.up); this.align(g.lo, wx, wy, wz, ik.hx, ik.hy, ik.hz, shin0, X0);
      this.place(g.ft, g.lo); this.euler(g.ft, fy, f.pitch, 0); this.place(g.to, g.ft); this.euler(g.to, fy, f.down ? Math.min(0, f.pitch) : f.pitch * mix(0.25, 0.9, smooth(0, 0.35, f.u)), 0);
    }

    // What is held in both hands comes first, so that the hands can take hold of it.
    const it = this.item, H = this.hold;
    if (H?.at === 'body') { this.euler(SCR, q[C.iry]!, q[C.irx]!, q[C.irz]!); for (let i = 0; i < 9; i++) it[i] = R[SCR * 9 + i]!; it[9] = q[C.ix]! + sway * 0.6; it[10] = q[C.iy]! + bob * 1.2 - this.drop * 0.8; it[11] = q[C.iz]!; }
    for (let i = 0; i < 2; i++) {
      const s = i ? -1 : 1, a = ARM[i]!, c0 = i ? C.r : C.l, fr = this.free[i]! * go, sw = -s * Math.cos(ph - 0.35);
      let gx = q[c0]!, gy = q[c0 + 1]! + bob, gz = q[c0 + 2]! + fr * sw * mix(0.08, 0.17, w); gy += fr * Math.max(0, sw) * 0.035; gx -= fr * s * Math.max(0, sw) * 0.03;
      const lift = clamp((gy - 1.30) * 0.9, 0, 0.35);
      this.place(a.sh, CH); { const r = CH * 9, o2 = a.sh * 9, c = Math.cos(s * (lift + br * 0.005)), n = Math.sin(s * (lift + br * 0.005)); for (let m = 0; m < 3; m++) { const x = R[r + m * 3]!, y = R[r + m * 3 + 1]!; R[o2 + m * 3] = x * c + y * n; R[o2 + m * 3 + 1] = -x * n + y * c; R[o2 + m * 3 + 2] = R[r + m * 3 + 2]!; } }
      this.place(a.up, a.sh);
      const u = a.up * 3, ux = P[u]!, uy = P[u + 1]!, uz = P[u + 2]!, gr = H?.at === 'body' ? H.grips[i] : null;
      if (gr) { // The palm goes on the grip; the wrist stops short of it on the shoulder's side.
        gx = it[9]! + it[0]! * gr[0]! + it[1]! * gr[1]! + it[2]! * gr[2]!; gy = it[10]! + it[3]! * gr[0]! + it[4]! * gr[1]! + it[5]! * gr[2]!; gz = it[11]! + it[6]! * gr[0]! + it[7]! * gr[1]! + it[8]! * gr[2]!;
        if (!H!.wrap) { const dx = ux - gx, dy = uy - 0.10 - gy, dz = uz - gz, l = 0.075 / (Math.hypot(dx, dy, dz) || 1); gx += dx * l; gy += dy * l; gz += dz * l; }
      }
      const e = q[c0 + 3]!, r = CH * 9, px = s * (0.45 + e), py = -0.75 + Math.max(0, e) * 0.5, pz = -0.60, wrap = !!gr && !!H!.wrap;
      const bendTo = (x: number, y: number, z: number) => reach(ux, uy, uz, x, y, z, R[r]! * px + R[r + 1]! * py + R[r + 2]! * pz, R[r + 3]! * px + R[r + 4]! * py + R[r + 5]! * pz, R[r + 6]! * px + R[r + 7]! * py + R[r + 8]! * pz, UPPER_ARM, FOREARM);
      let gFx = 0, gFy = 0, gFz = 0, gTx = 0, gTy = 0, gTz = 0;
      if (wrap) { // Thumb along the pole, palm against it, fingers as square to it as the wrist allows.
        const up = it[4]! < 0 ? -1 : 1, Ax = it[1]! * up, Ay = it[4]! * up, Az = it[7]! * up;
        let l = Math.hypot(gx - ux, gy - uy, gz - uz) || 1, fx = (gx - ux) / l, fy = (gy - uy) / l, fz = (gz - uz) / l;
        for (let n = 0; n < 3; n++) {
          const d = fx * Ax + fy * Ay + fz * Az; let qx = fx - d * Ax, qy = fy - d * Ay, qz = fz - d * Az; l = Math.hypot(qx, qy, qz) || 1; qx = qx / l + 0.55 * fx; qy = qy / l + 0.55 * fy; qz = qz / l + 0.55 * fz; l = Math.hypot(qx, qy, qz) || 1; gFx = qx / l; gFy = qy / l; gFz = qz / l;
          const b = gFx * Ax + gFy * Ay + gFz * Az; gTx = Ax - b * gFx; gTy = Ay - b * gFy; gTz = Az - b * gFz; l = Math.hypot(gTx, gTy, gTz) || 1; gTx /= l; gTy /= l; gTz /= l;
          const nx = (gFy * gTz - gFz * gTy) * s, ny = (gFz * gTx - gFx * gTz) * s, nz = (gFx * gTy - gFy * gTx) * s;
          bendTo(gx - gFx * 0.080 - nx * 0.030, gy - gFy * 0.080 - ny * 0.030, gz - gFz * 0.080 - nz * 0.030); fx = ik.wx; fy = ik.wy; fz = ik.wz;
        }
      } else bendTo(gx, gy, gz);
      const { wx, wy, wz, hx: jx, hy: jy, hz: jz } = ik;
      this.align(a.up, ik.ux, ik.uy, ik.uz, jx, jy, jz, dir0[i]!, hinge0[i]!);
      // The thumb starts on the inside of the elbow's fold; turning the forearm carries it round.
      const tx = jy * wz - jz * wy, ty = jz * wx - jx * wz, tz = jx * wy - jy * wx, vx = wy * tz - wz * ty, vy = wz * tx - wx * tz, vz = wx * ty - wy * tx, th = wrap ? Math.atan2((gTx * vx + gTy * vy + gTz * vz) * s, gTx * tx + gTy * ty + gTz * tz) : q[c0 + 4]!;
      const half = th * 0.5, c1 = Math.cos(half), s1 = Math.sin(half) * s; this.place(a.lo, a.up); this.align(a.lo, wx, wy, wz, tx * c1 + vx * s1, ty * c1 + vy * s1, tz * c1 + vz * s1, dir0[i]!, Z0);
      const c2 = Math.cos(th), s2 = Math.sin(th) * s, Tx = wrap ? gTx : tx * c2 + vx * s2, Ty = wrap ? gTy : ty * c2 + vy * s2, Tz = wrap ? gTz : tz * c2 + vz * s2; // thumb
      const ox = wrap ? gFx : wx, oy = wrap ? gFy : wy, oz = wrap ? gFz : wz, Mx = (oy * Tz - oz * Ty) * s, My = (oz * Tx - ox * Tz) * s, Mz = (ox * Ty - oy * Tx) * s; // palm
      const bend = wrap ? 0 : q[c0 + 5]!, cb = Math.cos(bend), sb = Math.sin(bend), Fx = ox * cb + Mx * sb, Fy = oy * cb + My * sb, Fz = oz * cb + Mz * sb, Nx = Mx * cb - ox * sb, Ny = My * cb - oy * sb, Nz = Mz * cb - oz * sb;
      this.place(a.ha, a.lo); this.align(a.ha, Fx, Fy, Fz, Tx, Ty, Tz, dir0[i]!, Z0);
      const cu = q[c0 + 6]!, cc = Math.cos(cu), sc = Math.sin(cu); this.place(a.fi, a.ha); this.align(a.fi, Fx * cc + Nx * sc, Fy * cc + Ny * sc, Fz * cc + Nz * sc, Tx, Ty, Tz, dir0[i]!, Z0);
      const G = this.grip[i]!; G[0] = Fx; G[1] = Fy; G[2] = Fz; G[3] = Tx; G[4] = Ty; G[5] = Tz; G[6] = Nx; G[7] = Ny; G[8] = Nz;
    }
    if (H && H.at !== 'body') {
      const i = H.at.endsWith('left') ? 0 : 1, G = this.grip[i]!, h = ARM[i]!.ha * 3; it[9] = P[h]! + G[0]! * 0.092 + G[6]! * 0.026; it[10] = P[h + 1]! + G[1]! * 0.092 + G[7]! * 0.026; it[11] = P[h + 2]! + G[2]! * 0.092 + G[8]! * 0.026;
      if (H.at.startsWith('hang')) { // Swings from the hand like a pendulum.
        const dtx = 0.016, ax = -42 * this.lampX - 2.2 * this.lampVx - (this.lagVx * 0.9), az = -42 * this.lampZ - 2.2 * this.lampVz - (this.lagVz * 0.9); this.lampVx += ax * dtx; this.lampVz += az * dtx; this.lampX = clamp(this.lampX + this.lampVx * dtx, -0.3, 0.3); this.lampZ = clamp(this.lampZ + this.lampVz * dtx, -0.3, 0.3);
        this.euler(SCR, q[C.iry]!, (sy * this.lampX + cy * this.lampZ) * -1, cy * this.lampX - sy * this.lampZ); for (let m = 0; m < 9; m++) it[m] = R[SCR * 9 + m]!;
      } else { // Handle lies across the palm: up is the thumb, forward the fingers.
        const xx = G[4]! * G[2]! - G[5]! * G[1]!, xy = G[5]! * G[0]! - G[3]! * G[2]!, xz = G[3]! * G[1]! - G[4]! * G[0]!; it[0] = xx; it[3] = xy; it[6] = xz; it[1] = G[3]!; it[4] = G[4]!; it[7] = G[5]!; it[2] = G[0]!; it[5] = G[1]!; it[8] = G[2]!;
      }
    }

    for (let b = 0; b < N; b++) {
      const m = b * 9, p = b * 3, rx = rest[p]!, ry = rest[p + 1]!, rz = rest[p + 2]!;
      const tx = P[p]! - (R[m]! * rx + R[m + 1]! * ry + R[m + 2]! * rz), ty = P[p + 1]! - (R[m + 3]! * rx + R[m + 4]! * ry + R[m + 5]! * rz), tz = P[p + 2]! - (R[m + 6]! * rx + R[m + 7]! * ry + R[m + 8]! * rz), d = o + b * 12;
      for (let j = 0; j < 3; j++) { const a = R[m + j]!, c = R[m + 6 + j]!; out[d + j] = (cy * a + sy * c) * k; out[d + 4 + j] = R[m + 3 + j]! * k; out[d + 8 + j] = (-sy * a + cy * c) * k; }
      out[d + 3] = this.x + (cy * tx + sy * tz) * k; out[d + 7] = this.y + ty * k; out[d + 11] = this.z + (-sy * tx + cy * tz) * k;
    }
    out[o + 80 * 4 + 3] = this.lagX; out[o + 81 * 4 + 3] = this.lagZ;
    const h = HD * 3; this.head.x = this.x + (cy * P[h]! + sy * P[h + 2]!) * k; this.head.y = this.y + (P[h + 1]! + 0.09) * k; this.head.z = this.z + (-sy * P[h]! + cy * P[h + 2]!) * k;
  }
  /** The held thing, to a row of its own. */
  writeItem(out: Float32Array, o: number) {
    const it = this.item, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), k = this.scale;
    for (let j = 0; j < 3; j++) { out[o + j] = cy * it[j]! + sy * it[6 + j]!; out[o + 4 + j] = it[3 + j]!; out[o + 8 + j] = -sy * it[j]! + cy * it[6 + j]!; }
    out[o + 3] = this.x + (cy * it[9]! + sy * it[11]!) * k; out[o + 7] = this.y + it[10]! * k; out[o + 11] = this.z + (-sy * it[9]! + cy * it[11]!) * k;
  }
  /** A joint in the world, for checks. */
  joint(name: string): [number, number, number] { const p = B(name) * 3, P = this.P, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), k = this.scale; return [this.x + (cy * P[p]! + sy * P[p + 2]!) * k, this.y + P[p + 1]! * k, this.z + (-sy * P[p]! + cy * P[p + 2]!) * k]; }
}
let hx = 0, hz = 0, hyaw = 0;
const ank = new Float64Array(6), Z0 = [0, 0, 1], X0 = [1, 0, 0];
const dir0 = [[ARM_DIR[0], ARM_DIR[1], 0], [-ARM_DIR[0], ARM_DIR[1], 0]], hinge0 = dir0.map((d) => [d[1]!, -d[0]!, 0]);
const unit = (v: number[]) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const thigh0 = unit([0, -THIGH, 0.002]), shin0 = unit([0, -SHIN, -0.010]);
