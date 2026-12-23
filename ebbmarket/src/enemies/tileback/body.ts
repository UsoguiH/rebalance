import { Matrix4, Quaternion, Vector3 } from 'three';
import type { Pose } from '../../combat/keys';
import { clamp, ease, frameOf, mix, restInv, smooth, Spring, wrap } from '../../player/motion';
import type { Puppet } from '../sculpted';
import { FIST, JOINT, PIPE_DIR, SCALE } from './model';

/**
 * What a pose is made of. h: hips moved (x y z) and turned (w yaw, p pitch, r roll). s: spine. n: neck, on top of
 * wherever it is looking. jw jaw. l, r: hands, in the space of the chest; lc how far the claw closes; pw, pp where the
 * pipe points. fn fins. fb how far the feet trail behind.
 */
export const FC = ['hx', 'hy', 'hz', 'hw', 'hp', 'hr', 'sp', 'sw', 'sr', 'np', 'nw', 'nr', 'jw', 'lx', 'ly', 'lz', 'lc', 'rx', 'ry', 'rz', 'pw', 'pp', 'fn', 'fb'] as const;
export type Fc = (typeof FC)[number];
export type FoePose = Pose<Fc>;
export const STAND: FoePose = { hx: 0, hy: 0, hz: 0, hw: 0, hp: 0, hr: 0, sp: 0, sw: 0, sr: 0, np: 0, nw: 0, nr: 0, jw: 0.05, lx: 0.545, ly: 0.60, lz: 0.275, lc: 0, rx: -0.507, ry: 0.563, rz: 0.345, pw: -0.49, pp: 0.87, fn: 0, fb: 0 };

const UP = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1), J = JOINT;
const euler = (out: Quaternion, y: number, p: number, r: number) => { const a = new Quaternion(); return out.setFromAxisAngle(UP, y).multiply(a.setFromAxisAngle(X, p)).multiply(a.setFromAxisAngle(Z, r)); };
interface Leg { pos: Vector3; yaw: number; pitch: number; down: boolean; u: number; dur: number; from: Vector3; to: Vector3; fy: number; ty: number; lift: number; age: number }
interface Limb { l1: number; l2: number; upper: Quaternion; lower: Quaternion }
const limb = (a: Vector3, b: Vector3, c: Vector3): Limb => {
  const to = new Vector3().subVectors(c, a), k = new Vector3().subVectors(b, a), n = to.clone().normalize(), out = k.clone().addScaledVector(n, -k.dot(n)), hinge = new Vector3().crossVectors(out, to).normalize();
  return { l1: a.distanceTo(b), l2: b.distanceTo(c), upper: restInv(new Vector3().subVectors(b, a).normalize(), hinge), lower: restInv(new Vector3().subVectors(c, b).normalize(), hinge) };
};
function bend(L: Limb, root: Vector3, goal: Vector3, pole: Vector3, U: Quaternion, D: Quaternion) {
  const to = new Vector3().subVectors(goal, root), full = L.l1 + L.l2; let d = to.length(); if (d > full * 0.93) d = full * 0.93 + full * 0.068 * (1 - Math.exp(-(d - full * 0.93) / (full * 0.068))); d = Math.max(d, Math.abs(L.l1 - L.l2) + 0.05); to.normalize();
  const hinge = new Vector3().crossVectors(pole, to).normalize(), a = Math.acos(clamp((L.l1 ** 2 + d * d - L.l2 ** 2) / (2 * L.l1 * d), -1, 1)), b = Math.acos(clamp((L.l2 ** 2 + d * d - L.l1 ** 2) / (2 * L.l2 * d), -1, 1));
  frameOf(U, to.clone().applyAxisAngle(hinge, -a), hinge).multiply(L.upper); frameOf(D, to.clone().applyAxisAngle(hinge, b), hinge).multiply(L.lower);
}
const FOOT0 = [new Vector3(0.276, 0, 0.02), new Vector3(-0.276, 0, 0.02)];

/** Puts the creature's bones where a pose, two planted feet and the last blow say they are. Works in its own metres. */
export class Body {
  readonly pos = new Vector3(); readonly vel = new Vector3(); yaw = 0;
  /** Everything springs toward this. */
  readonly want: FoePose = { ...STAND };
  readonly now: FoePose = { ...STAND };
  /** How quickly it answers: loose when reeling, tight in a strike. */
  snap = 7;
  /** Sunk under the floor, metres of the world. */
  sink = 0;
  /** Feet hang from the body instead of standing on the ground. */
  afloat = false;
  look = 0; lookY = 0;
  breath = 1;
  onStep: (p: Vector3, force: number) => void = () => {};
  readonly P: Record<string, Vector3> = {}; readonly Q: Record<string, Quaternion> = {};
  readonly feet: [Leg, Leg];
  readonly root = new Matrix4();
  /** Follow-through of the last blow: shove, bend, whip of the head, rattle of the slab. */
  readonly push = { x: new Spring(0, 2.6, 0.55), z: new Spring(0, 2.6, 0.55), p: new Spring(0, 3.0, 0.42), r: new Spring(0, 3.0, 0.42), w: new Spring(0, 2.6, 0.5), hp: new Spring(0, 3.8, 0.32), hr: new Spring(0, 3.8, 0.32), sx: new Spring(0, 7, 0.16), sz: new Spring(0, 6.2, 0.16), drop: new Spring(0, 2.8, 0.6) };
  private ch = Object.fromEntries(FC.map((c) => [c, new Spring(STAND[c], 7, 0.62)])) as Record<Fc, Spring>;
  private flap = [new Spring(0, 1.5, 0.22), new Spring(0, 1.4, 0.22)]; private flapR = new Spring(0, 1.3, 0.25);
  private fin = [new Spring(0, 5, 0.3), new Spring(0, 5.4, 0.3)]; private jaw = new Spring(0, 6, 0.5); private headY = new Spring(0, 2.1, 0.8);
  private legs = [1, -1].map((s) => { const m = (v: Vector3) => new Vector3(Math.abs(v.x) * s, v.y, v.z); return limb(m(J.ThighL!), m(J.ShinL!), m(J.FootL!)); });
  private arms = [1, -1].map((s) => { const m = (v: Vector3) => new Vector3(Math.abs(v.x) * s, v.y, v.z); return limb(m(J.ArmL!), m(J.ForeL!), m(J.HandL!)); });
  private fistOff = new Vector3().subVectors(FIST, J.HandR!);
  private fist = restInv(PIPE_DIR, new Vector3(0, -0.598, 0.802)); private inv = new Matrix4(); private T = 0; private hipWas = new Vector3(NaN, 0, 0); private hipVel = new Vector3(); private drop = 0; private weight = 0;

  constructor(private puppet: Puppet, private ground: (x: number, z: number) => number, readonly scale = SCALE, private grow: Record<string, number> = {}) {
    for (const n of puppet.bones) { this.P[n.name] = new Vector3(); this.Q[n.name] = new Quaternion(); }
    const leg = (): Leg => ({ pos: new Vector3(), yaw: 0, pitch: 0, down: true, u: 0, dur: 0.3, from: new Vector3(), to: new Vector3(), fy: 0, ty: 0, lift: 0.1, age: 1 }); this.feet = [leg(), leg()];
    puppet.mesh.bindMode = puppet.cast.bindMode = 'detached';
  }
  set(pose: Partial<FoePose>) { Object.assign(this.want, STAND, pose); for (const c of FC) { this.ch[c].set(this.want[c]); this.now[c] = this.want[c]; } for (const s of Object.values(this.push)) s.set(0); this.hipWas.x = NaN; this.feet.forEach((f, i) => { this.home(i, f.pos); f.yaw = this.yaw; f.down = true; f.age = 1; f.pitch = 0; }); }
  /** A blow from direction (x, z) in the world, k hard; `side` spins it, `down` drives it into the floor. */
  struck(x: number, z: number, k: number, side: number, down: boolean) {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), lx = x * c - z * s, lz = x * s + z * c, p = this.push;
    p.x.v += lx * 1.5 * k; p.z.v += lz * 1.5 * k; p.p.v += (down ? 3.0 : lz * 4.2) * k; p.r.v += (-lx * 4.0 - side * 2.2) * k; p.w.v += side * 5.5 * k; p.hp.v += (down ? 6 : lz * 7) * k; p.hr.v += (-lx * 6 - side * 7) * k; p.sx.v += 7 * k; p.sz.v += side * 6 * k + 2 * k; p.drop.v -= (down ? 2.6 : 0.9) * k; for (const f of this.fin) f.v += 14 * k; this.jaw.v += 9 * k;
  }
  rattle(k: number) { this.push.sx.v += 5 * k; this.push.sz.v += 4 * k; }
  private home(i: number, out: Vector3) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw), h = FOOT0[i]!, x = h.x * this.scale, z = (h.z + (i ? -0.05 : 0.05) - this.now.fb) * this.scale; out.set(this.pos.x + c * x + s * z, 0, this.pos.z - s * x + c * z); out.y = this.ground(out.x, out.z) + (this.afloat ? this.sink : 0); return out; }
  step(i: number, dur: number, lift: number, to?: Vector3) { const f = this.feet[i]!; f.down = false; f.u = 0; f.dur = dur; f.lift = lift; f.from.copy(f.pos); f.fy = f.yaw; f.age = 0; if (to) f.to.copy(to); }

  private walk(dt: number) {
    const v = Math.hypot(this.vel.x, this.vel.z), h = new Vector3();
    this.feet.forEach((f, i) => {
      const o = this.feet[1 - i]!; f.age += dt; this.home(i, h);
      if (this.afloat) { f.pos.copy(h); f.yaw = this.yaw; f.down = true; f.age = 0; f.pitch = 0.5; return; }
      if (f.down) {
        f.pitch += (0 - f.pitch) * ease(18, dt);
        const e = Math.hypot(h.x + this.vel.x * 0.10 - f.pos.x, h.z + this.vel.z * 0.10 - f.pos.z) + Math.abs(wrap(this.yaw - f.yaw)) * 0.28, eo = o.down ? Math.hypot(this.home(1 - i, new Vector3()).x + this.vel.x * 0.10 - o.pos.x, this.home(1 - i, new Vector3()).z + this.vel.z * 0.10 - o.pos.z) + Math.abs(wrap(this.yaw - o.yaw)) * 0.28 : 0;
        if (e > 0.15 && o.down && o.age > 0.04 && e >= eo) this.step(i, clamp(0.36 - v * 0.07, 0.17, 0.36), 0.13 + 0.05 * clamp(v / 3));
        return;
      }
      f.u = Math.min(1, f.u + dt / f.dur); const left = (1 - f.u) * f.dur, lead = left + 0.13;
      f.to.set(h.x + this.vel.x * lead, 0, h.z + this.vel.z * lead); f.to.y = this.ground(f.to.x, f.to.z);
      const k = smooth(0, 1, f.u); f.pos.lerpVectors(f.from, f.to, k); f.yaw = f.fy + wrap(this.yaw - f.fy) * smooth(0, 0.9, f.u); f.pos.y = mix(f.from.y, f.to.y, smooth(0.1, 0.8, f.u)) + f.lift * this.scale * Math.sin(Math.PI * Math.pow(f.u, 0.8));
      f.pitch = f.u < 0.45 ? 0.6 * Math.sin(Math.PI * Math.min(1, f.u * 2.2)) : -0.32 * Math.sin(Math.PI * smooth(0.45, 1, f.u));
      if (f.u >= 1) { f.down = true; f.age = 0; f.pos.copy(f.to); f.pitch = 0; this.onStep(f.pos, 0.55 + v * 0.22); }
    });
  }

  update(dt: number) {
    const { P, Q, now: n, push } = this; this.T += dt; const T = this.T;
    for (const c of FC) { const s = this.ch[c]; s.hz = c === 'fn' ? 5 : c === 'nw' ? 3 : this.snap; n[c] = s.step(this.want[c], dt); }
    for (const s of Object.values(push)) s.step(0, dt);
    if (dt > 0) this.walk(dt);
    const br = Math.sin(T * 2.3) * 0.5 + 0.5 * Math.sin(T * 1.1 + 1), b = this.breath, feet = this.feet;
    // Weight goes over whichever foot is on the ground.
    const lean = feet[0].down === feet[1].down ? 0.25 * Math.sin(T * 0.8) : feet[0].down ? 1 : -1; this.weight += (lean - this.weight) * ease(9, dt); const w = this.weight * (this.afloat ? 0 : 1), up = feet[0].down && feet[1].down ? 0 : Math.sin(Math.PI * (feet[0].down ? feet[1].u : feet[0].u));
    this.root.makeRotationY(this.yaw).scale(new Vector3(this.scale, this.scale, this.scale)).setPosition(this.pos.x, 0, this.pos.z); this.inv.copy(this.root).invert();
    const floor = this.ground(this.pos.x, this.pos.z) / this.scale, H = P.Hips!;
    const hy = this.afloat ? this.sink / this.scale : clamp((feet[0].pos.y + feet[1].pos.y) / 2 / this.scale, floor - 0.3, floor + 0.2);
    H.set(J.Hips!.x + n.hx + push.x.x + w * 0.045, J.Hips!.y + n.hy + hy + push.drop.x * 0.35 + 0.020 * up - 0.012 * Math.abs(w) + br * 0.004 * b - this.drop, J.Hips!.z + n.hz + push.z.x);
    euler(Q.Hips!, n.hw + push.w.x * 0.3 + w * 0.05, n.hp + push.p.x * 0.3, n.hr + push.r.x * 0.3 - w * 0.06);
    // Down until both feet can be reached.
    const ank = feet.map((f, i) => { const s = i ? -1 : 1, g = new Vector3().copy(f.pos).applyMatrix4(this.inv), q = new Quaternion(); euler(q, f.yaw - this.yaw, f.pitch, 0); return { g, q, a: new Vector3(Math.abs(J.FootL!.x) * s - FOOT0[i]!.x, J.FootL!.y, J.FootL!.z - 0.02 - (f.pitch > 0 ? 0.075 : -0.06)).applyQuaternion(q).add(g).add(new Vector3(0, 0, f.pitch > 0 ? 0.075 : -0.06).applyAxisAngle(UP, f.yaw - this.yaw)) }; });
    let need = 0; const full = (this.legs[0]!.l1 + this.legs[0]!.l2) * 0.985;
    feet.forEach((f, i) => { if (!f.down || this.afloat) return; const h = this.at('Thigh' + 'LR'[i]!, 'Hips'), a = ank[i]!.a, r = full * full - (h.x - a.x) ** 2 - (h.z - a.z) ** 2; need = Math.max(need, h.y - a.y - Math.sqrt(Math.max(0.03, r))); }); this.drop += (clamp(need + this.drop, 0, 0.35) - this.drop) * ease(need > 0 ? 40 : 10, dt); H.y -= clamp(need, 0, 0.35) * (dt === 0 ? 1 : 0);

    const pit = n.hp + n.sp, yw = n.hw + n.sw;
    this.at('Spine', 'Hips'); euler(Q.Spine!, n.hw + n.sw * 0.45 + push.w.x * 0.6, n.hp + n.sp * 0.5 + push.p.x * 0.6, n.hr + n.sr * 0.5 + push.r.x * 0.6 + w * 0.02);
    this.at('Chest', 'Spine'); euler(Q.Chest!, yw + push.w.x, pit + push.p.x + br * 0.018 * b, n.hr + n.sr + push.r.x + w * 0.05); const C = Q.Chest!;
    const look = this.headY.step(this.look, dt);
    this.at('Neck', 'Chest'); euler(Q.Neck!, mix(yw, look, 0.5) + push.w.x * 1.1 + n.nw * 0.5, pit * 0.55 + n.np * 0.5 + push.hp.x * 0.5, n.sr * 0.4 + n.nr * 0.5 + push.hr.x * 0.5);
    this.at('Head', 'Neck'); euler(Q.Head!, look + n.nw + push.w.x * 1.2, pit * 0.22 + n.np + this.lookY + push.hp.x + br * 0.010 * b, n.nr + push.hr.x + 0.03 * Math.sin(T * 0.7));
    this.at('Jaw', 'Head'); const q = new Quaternion(); Q.Jaw!.copy(Q.Head!).multiply(q.setFromAxisAngle(X, clamp(this.jaw.step(n.jw + 0.03 * (0.5 + 0.5 * br) * b, dt), -0.02, 0.75)));
    for (const i of [0, 1]) { const s = i ? -1 : 1, f = this.fin[i]!.step(n.fn + (Math.sin(T * (1.7 + i * 0.6) + i) > 0.96 ? 0.5 : 0), dt), k = 'Fin' + 'LR'[i]!; this.at(k, 'Head'); Q[k]!.copy(Q.Head!).multiply(q.setFromAxisAngle(Z, s * f * 0.55)).multiply(q.setFromAxisAngle(UP, s * f * 0.35)); }
    this.at('Shell', 'Chest'); Q.Shell!.copy(C).multiply(q.setFromAxisAngle(X, clamp(push.sx.x * 0.10, -0.16, 0.16))).multiply(q.setFromAxisAngle(Z, clamp(push.sz.x * 0.10, -0.16, 0.16)));

    // Arms.
    const chest = (v: Vector3) => v.sub(J.Chest!).applyQuaternion(C).add(P.Chest!), goals = [chest(new Vector3(n.lx, n.ly, n.lz)), chest(new Vector3(n.rx, n.ry, n.rz))];
    const pipe = new Vector3(Math.sin(n.pw) * Math.cos(n.pp), Math.sin(n.pp), Math.cos(n.pw) * Math.cos(n.pp)).applyQuaternion(C);
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, S = 'LR'[i]!; this.at('Clav' + S, 'Chest'); const toG = q.clone().copy(C).invert(), rel = goals[i]!.clone().sub(P.Chest!).applyQuaternion(toG);
      Q['Clav' + S]!.copy(C).multiply(q.setFromAxisAngle(Z, s * clamp((rel.y - 0.05) * 0.42, -0.12, 0.38))).multiply(new Quaternion().setFromAxisAngle(UP, -s * clamp((rel.z - 0.3) * 0.5, -0.35, 0.3)));
      const root = this.at('Arm' + S, 'Clav' + S), high = clamp((goals[i]!.y - root.y) * 1.8 + 0.2), pole = new Vector3(s * 0.75, mix(-0.35, -0.05, high), mix(-0.75, 0.25, high)).applyQuaternion(C), wrist = goals[i]!.clone(), U = Q['Arm' + S]!, D = Q['Fore' + S]!, hand = Q['Hand' + S]!;
      if (i) for (let k = 0; k < 3; k++) { const fore = k ? new Vector3().subVectors(goals[1]!, wrist).normalize() : new Vector3().subVectors(goals[1]!, root).normalize(); fore.addScaledVector(pipe, -fore.dot(pipe)).normalize(); frameOf(hand, pipe, fore).multiply(this.fist); wrist.copy(goals[1]!).sub(this.fistOff.clone().applyQuaternion(hand)); }
      bend(this.arms[i]!, root, wrist, pole, U, D); this.at('Fore' + S, 'Arm' + S); this.at('Hand' + S, 'Fore' + S);
      if (!i) hand.copy(D);
    }
    { const curl = n.lc, across = new Vector3(0.697, -0.615, -0.370); this.at('FingL', 'HandL'); Q.FingL!.copy(Q.HandL!).multiply(q.setFromAxisAngle(across, curl * 0.8)); this.at('TipL', 'FingL'); Q.TipL!.copy(Q.FingL!).multiply(q.setFromAxisAngle(across, curl * 0.9)); this.at('ThumbL', 'HandL'); Q.ThumbL!.copy(Q.HandL!).multiply(q.setFromAxisAngle(across, -curl * 0.35)); }
    this.at('Weapon', 'HandR'); Q.Weapon!.copy(Q.HandR!);

    // Legs.
    for (const i of [0, 1]) { const s = i ? -1 : 1, S = 'LR'[i]!, root = this.at('Thigh' + S, 'Hips'), g = ank[i]!, y = wrap(feet[i]!.yaw - this.yaw) * 0.6 + n.hw * 0.4; bend(this.legs[i]!, root, g.a, new Vector3(s * 0.36, 0.10, 1).applyAxisAngle(UP, y), Q['Thigh' + S]!, Q['Shin' + S]!); this.at('Shin' + S, 'Thigh' + S); this.at('Foot' + S, 'Shin' + S); Q['Foot' + S]!.copy(g.q); this.at('Toe' + S, 'Foot' + S); Q['Toe' + S]!.setFromAxisAngle(UP, feet[i]!.yaw - this.yaw).multiply(q.setFromAxisAngle(X, feet[i]!.down ? Math.min(0, feet[i]!.pitch) : feet[i]!.pitch * 0.4)); }

    // Cloth and hanging things lag behind the hips.
    if (dt > 0) { const hp = H.clone().applyMatrix4(this.root); if (Number.isNaN(this.hipWas.x)) this.hipWas.copy(hp); const v = hp.clone().sub(this.hipWas).divideScalar(dt), a = v.clone().sub(this.hipVel).divideScalar(dt).clampLength(0, 40); this.hipVel.copy(v); this.hipWas.copy(hp); const s = Math.sin(this.yaw), c = Math.cos(this.yaw), az = a.x * s + a.z * c, ax = a.x * c - a.z * s, vz = v.x * s + v.z * c; this.flap[0]!.v += az * dt * 1.3; this.flap[1]!.v += az * dt * 1.3; this.flapR.v -= ax * dt * 1.2; this.flap[0]!.step(clamp(vz * 0.16, -0.5, 0.15) - pit * 0.0, dt); this.flap[1]!.step(clamp(vz * 0.20, -0.1, 0.8), dt); this.flapR.step(0, dt); }
    for (const [k, i] of [['FlapF', 0], ['FlapB', 1]] as const) { this.at(k, 'Hips'); const a = this.flap[i]!.x, knee = Math.max(0, ...[0, 1].map((j) => (P['Shin' + 'LR'[j]!]!.z - H.z - 0.20))); euler(Q[k]!, n.hw * 0.8, i ? clamp(a, -0.1, 1.1) + n.hp * 0.2 : clamp(a, -1.0, 0.05) - knee * 0.9, clamp(this.flapR.x, -0.5, 0.5)); }

    const B = this.puppet.bones, one = new Vector3(); for (const bone of B) bone.matrixWorld.compose(P[bone.name]!, Q[bone.name]!, one.setScalar(this.grow[bone.name] ?? 1));
    for (const m of [this.puppet.mesh, this.puppet.cast]) { m.matrix.copy(this.root); m.matrixWorld.copy(this.root); }
  }
  private at(name: string, parent: string) { return this.P[name]!.subVectors(J[name]!, J[parent]!).applyQuaternion(this.Q[parent]!).add(this.P[parent]!); }
  /** A point given in the rest pose, riding on a bone, in the world. */
  world(bone: string, rest?: Vector3, out = new Vector3()) { return (rest ? out.subVectors(rest, J[bone]!).applyQuaternion(this.Q[bone]!) : out.set(0, 0, 0)).add(this.P[bone]!).applyMatrix4(this.root); }
}
/** The casting at the end of the pipe, and the middle of the open claw. */
export const MAUL = FIST.clone().addScaledVector(PIPE_DIR, 0.66), CLAW = new Vector3(0.53, 0.49, 0.42), SLAB = new Vector3(0, 1.10, -0.285);
