import { MathUtils, PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { clamp, ease, mix, smooth, Spring, wrap } from '../player/motion';
import type { Terrain } from '../world/collide';

export interface Subject { pos: Vector3; vel: Vector3; yaw: number; phase: number; dodging: boolean }
const BACK0 = 3.2, SIDE = 0.5, HEIGHT = 1.46, FOV = 65, FOV_SPRINT = 74;
const REVEAL = 4.2, BLEND = 1;
const noise = (t: number, k: number) => Math.sin(t * 13.1 + k * 7.7) * 0.5 + Math.sin(t * 21.7 + k * 3.1) * 0.3 + Math.sin(t * 37.3 + k * 11.3) * 0.2;

/** Upright screens see a little more up and down, so that they do not lose the street on either side. */
export const tall = (fov: number, aspect: number) => (aspect >= 1 ? fov : (Math.atan(Math.tan((fov * Math.PI) / 360) * mix(1.32, 1, clamp((aspect - 0.5) / 0.5))) * 360) / Math.PI);

/** Over-the-shoulder camera with weight, plus the opening reveal that flows into it. */
export class FollowCamera {
  speed = 0;
  yaw = 0;
  pitch = -0.10;
  /** 0 to 1, from the settings. */
  shakeAmount = 0.6;
  /** Seconds into the reveal, or -1. */
  shot = -1;
  /** Held in front of her face instead of behind her shoulder. */
  close = false;
  private near = 0;
  private round = 0;
  private tilt = 0;
  private front = 0;
  private face = new Vector3();
  onHud: (on: boolean) => void = () => {};
  private aimYaw = 0;
  private aimPitch = -0.10;
  private px = new Spring(0, 1.55, 1);
  private pz = new Spring(0, 1.55, 1);
  private py = new Spring(0, 1.7, 1);
  private fov = new Spring(FOV, 1.35, 1);
  private reach = 1;
  private side = 1;
  private trauma = 0;
  private t = 0;
  private was = new Vector3();
  private path: { a: Vector3; b: Vector3; c: Vector3; la: Vector3; lb: Vector3 } | null = null;
  private hudOn = true;
  /** A fixed place to look from, for the menu, and how far the lens has gone over to it. Let go of, it glides back behind her. */
  stage: { eye: Vector3; at: Vector3; up: number } | null = null; still = 0;
  /** Puts the lens there at once. */
  sit(s: NonNullable<FollowCamera['stage']>) { this.stage = this.last = s; this.still = 1; this.hud(false); }
  private last: FollowCamera['stage'] = null;
  /** Something she is fighting: the lens stands further back and keeps both in the picture. */
  foe: Vector3 | null = null;
  /** Middle of the others that are after her, when it is not the only one: the lens steps back and turns a little so as to keep them in the picture. */
  others: Vector3 | null = null; private packed = 0;
  private guard = 0; private punch = [new Spring(0, 4.6, 0.42), new Spring(0, 4.6, 0.42), new Spring(0, 4.6, 0.42)];
  /** Shoves the lens along a blow. */
  kick(x: number, y: number, z: number, wide = 0) { const k = this.shakeAmount * 1.6; this.punch[0]!.v += x * k; this.punch[1]!.v += y * k; this.punch[2]!.v += z * k; this.fov.v += wide * k; }

  constructor(readonly camera: PerspectiveCamera, public world: Terrain) {}
  get facing() { return this.yaw; }
  /** Direction on the ground that "forward" means. */
  forward(out: Vector3) { return out.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); }
  /** Comes round to face her, choosing the clearest side to stand on. */
  meet(on: boolean, h: Subject, head: Vector3) {
    if (on === this.close) return;
    this.close = on;
    if (!on) return;
    const d = 1.5, at = (a: number) => new Vector3(head.x + Math.sin(a) * d, head.y + 0.06, head.z + Math.cos(a) * d);
    let best = -1; this.front = h.yaw + 0.3;
    for (const o of [0.3, -0.3, 0.7, -0.7, 1.05, -1.05]) { const k = this.world.sweep(head, at(h.yaw + o)) - Math.abs(o) * 0.08; if (k > best) { best = k; this.front = h.yaw + o; } }
    if (this.near === 0) { this.round = this.tilt = 0; this.face.copy(head); }
  }
  shake(k: number) { this.trauma = Math.min(1, this.trauma + k); }

  snap(h: Subject, yaw = h.yaw + Math.PI, pitch = -0.10) {
    this.yaw = this.aimYaw = yaw; this.pitch = this.aimPitch = pitch;
    this.px.set(h.pos.x); this.pz.set(h.pos.z); this.py.set(h.pos.y); this.fov.set(FOV); this.reach = 1; this.side = 1; this.trauma = 0; this.shot = -1; this.path = null; this.close = false; this.near = 0; this.stage = null; this.still = 0; this.hud(true);
    this.update(0, h, 0, 0, 9, false);
    this.was.copy(this.camera.position); this.speed = 0;
  }
  private hud(on: boolean) { if (on !== this.hudOn) { this.hudOn = on; this.onHud(on); } }

  /** Low beside something close, up over the street, then round behind her in one move. */
  reveal(a: Vector3, b: Vector3, c: Vector3, la: Vector3, lb: Vector3) { this.path = { a, b, c, la, lb }; this.shot = 0; this.hud(false); }
  skip() { if (this.shot >= 0 && this.shot < REVEAL) this.shot = REVEAL; }

  update(dt: number, h: Subject, lookX: number, lookY: number, sinceLook: number, sprint: boolean, head?: Vector3) {
    dt = Math.max(0, dt);
    this.t += dt;
    const cam = this.camera, v = Math.hypot(h.vel.x, h.vel.z);
    if (this.close) { this.round = clamp(this.round - lookX, -2.2, 2.2); this.tilt = clamp(this.tilt + lookY, -0.45, 0.6); lookX = lookY = 0; }
    if (this.shot < 0 || this.shot > REVEAL) { this.aimYaw -= lookX; this.aimPitch = clamp(this.aimPitch - lookY, -0.95, 0.62); }
    const F = this.foe; this.guard += ((F ? 1 : 0) - this.guard) * ease(2.2, dt); const O = F ? this.others : null; this.packed += ((O ? 1 : 0) - this.packed) * ease(1.6, dt); const narrow = smooth(0.95, 0.6, cam.aspect), BACK = BACK0 + mix(-0.55, -0.35, narrow) * this.guard + mix(0.35, 0.72, narrow) * this.packed, over = mix(0.34, 0.40, narrow);
    if (F && sinceLook > 0.3 && !this.close) {
      const to = Math.atan2(h.pos.x - F.x, h.pos.z - F.z), turn = O ? clamp(wrap(Math.atan2(h.pos.x - O.x, h.pos.z - O.z) - to), -1.3, 1.3) * 0.32 : 0, off = wrap(to + turn + over * (1 - 0.4 * this.packed) - this.aimYaw), d = Math.hypot(h.pos.x - F.x, h.pos.z - F.z), k = smooth(0.3, 0.9, sinceLook) * smooth(0.6, 1.4, d);
      this.aimYaw += clamp((Math.abs(off) < 0.12 ? 0 : off - Math.sign(off) * 0.12) * 2.9, -2.9, 2.9) * k * dt; this.aimPitch += (mix(-0.19, -0.29, narrow) - this.aimPitch) * k * 1.5 * dt;
    } else
    // Left alone, it drifts round behind her; never when she is running at the lens.
    if (sinceLook > 1.1 && v > 0.8 && !h.dodging) {
      const off = wrap(h.yaw + Math.PI - this.aimYaw), k = Math.abs(off) > 2.3 ? 0 : smooth(1.1, 2.6, sinceLook) * clamp(v / 4);
      this.aimYaw += clamp(off, -1.1, 1.1) * k * 1.15 * dt; this.aimPitch += (-0.10 - this.aimPitch) * k * 0.6 * dt;
    }
    this.yaw += (this.aimYaw - this.yaw) * ease(15, dt); this.pitch += (this.aimPitch - this.pitch) * ease(15, dt);
    const tx = F ? clamp((F.x - h.pos.x) * 0.20, -0.7, 0.7) : 0, tz = F ? clamp((F.z - h.pos.z) * 0.20, -0.7, 0.7) : 0; this.px.step(h.pos.x + h.vel.x * 0.155 + tx, dt); this.pz.step(h.pos.z + h.vel.z * 0.155 + tz, dt); this.py.step(h.pos.y, dt);
    const run = smooth(4.2, 6, v) * (sprint ? 1 : 0.4);
    // About half a second to open, a little longer to close.
    cam.fov = this.fov.step(mix(FOV, FOV_SPRINT, run) + 3.5 * narrow * this.packed, dt);

    const swing = h.phase * Math.PI * 2, sway = run * 0.016, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const pivot = new Vector3(this.px.x, this.py.x + HEIGHT, this.pz.x);
    // An upright screen has little width to spare, so she stands nearer its middle.
    const aside = SIDE * mix(0.55, 1, smooth(0.6, 1.1, cam.aspect));
    const shoulder = new Vector3(pivot.x + cy * aside, pivot.y, pivot.z - sy * aside);
    this.side += (this.world.sweep(pivot, shoulder) - this.side) * ease(9, dt);
    shoulder.lerpVectors(pivot, shoulder, this.side);
    const far = new Vector3(shoulder.x + sy * cp * BACK, shoulder.y - sp * BACK, shoulder.z + cy * cp * BACK);
    const free = this.world.sweep(shoulder, far);
    // Feelers either side, so it starts closing in before a corner arrives.
    let soon = free;
    for (const a of [-0.30, -0.15, 0.15, 0.30]) { const s = Math.sin(this.yaw + a), c = Math.cos(this.yaw + a); soon = Math.min(soon, this.world.sweep(shoulder, new Vector3(shoulder.x + s * cp * BACK, far.y, shoulder.z + c * cp * BACK)) + Math.abs(a) * 1.3); }
    // In quickly so it never clips, out slowly so it does not pump.
    const before = this.reach;
    this.reach = dt === 0 ? free : soon < this.reach ? Math.max(soon, this.reach - (this.reach - soon) * ease(free < this.reach ? 13 : 5, dt)) : this.reach + (soon - this.reach) * ease(2.6, dt);
    // Never inside anything: take the nearest clear spot along the line, preferring to stay back.
    const inside = (k: number) => this.world.solid(shoulder.x + (far.x - shoulder.x) * k, shoulder.y + (far.y - shoulder.y) * k, shoulder.z + (far.z - shoulder.z) * k);
    if (inside(this.reach)) {
      let k = -1;
      for (let i = 1; i <= 16 && k < 0; i++) { const d = i * 0.03; if (this.reach + d <= 1 && !inside(this.reach + d)) k = this.reach + d; else if (this.reach - d > 0.05 && !inside(this.reach - d)) k = this.reach - d; }
      // Deep inside: out within two or three frames rather than in one cut.
      this.reach = k < 0 ? free : k;
    }
    if (dt > 0) this.reach = before + clamp(this.reach - before, -9 * dt, 9 * dt);
    const pos = new Vector3().lerpVectors(shoulder, far, Math.max(0.08, this.reach));
    pos.x += cy * Math.sin(swing) * sway; pos.z -= sy * Math.sin(swing) * sway; pos.y += Math.sin(swing * 2) * sway * 0.7;
    for (const s of this.punch) s.step(0, dt); pos.x += this.punch[0]!.x; pos.y += this.punch[1]!.x; pos.z += this.punch[2]!.x;
    pos.y = Math.max(pos.y, this.world.height(pos.x, pos.z) + 0.16);

    this.trauma = Math.max(0, this.trauma - dt * 1.7);
    const j = this.trauma * this.trauma * this.shakeAmount, T = this.t;
    const q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), this.yaw + j * 0.035 * noise(T, 1)).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), this.pitch + 0.035 + j * 0.03 * noise(T, 2))).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), j * 0.03 * noise(T, 3) + Math.sin(swing) * run * 0.0045));

    if (this.path && this.shot >= 0) {
      this.shot += dt;
      const P = this.path, k = clamp(this.shot / (REVEAL + BLEND * 0.5)), e = k * k * (3 - 2 * k), m = 1 - e;
      const a = new Vector3().addScaledVector(P.a, m * m).addScaledVector(P.b, 2 * m * e).addScaledVector(P.c, e * e), l = new Vector3().lerpVectors(P.la, P.lb, smooth(0.1, 0.95, k));
      const o = new PerspectiveCamera(); o.position.copy(a); o.lookAt(l);
      const w = clamp((this.shot - REVEAL) / BLEND), s = w * w * w * (w * (w * 6 - 15) + 10);
      if (w >= 0.7) this.hud(true);
      // Swing round her rather than through her: blend angle, distance and height separately.
      const ra = Math.atan2(a.x - pivot.x, a.z - pivot.z), rb = Math.atan2(pos.x - pivot.x, pos.z - pivot.z), da = Math.hypot(a.x - pivot.x, a.z - pivot.z), db = Math.hypot(pos.x - pivot.x, pos.z - pivot.z), an = ra + wrap(rb - ra) * s, ds = mix(da, db, s);
      cam.position.set(pivot.x + Math.sin(an) * ds, mix(a.y, pos.y, s), pivot.z + Math.cos(an) * ds);
      cam.quaternion.slerpQuaternions(o.quaternion, q, s);
      cam.fov = mix(58, cam.fov, s);
      if (w >= 1) { this.path = null; this.shot = -1; }
    } else { cam.position.copy(pos); cam.quaternion.copy(q); }
    let wide = tall(cam.fov, cam.aspect);
    this.still = clamp(this.still + (this.stage ? 9 : -dt / 2.1));
    if (this.still > 0 && this.last) {
      if (this.still < 0.34) this.hud(true);
      const S = this.last, k = this.still, s = k * k * k * (k * (k * 6 - 15) + 10), o = new PerspectiveCamera(); o.position.copy(S.eye); o.lookAt(S.at);
      cam.position.lerp(S.eye, s); cam.quaternion.slerp(o.quaternion, s); wide = (Math.atan(mix(Math.tan((wide * Math.PI) / 360), S.up, s)) * 360) / Math.PI;
    }
    this.near = clamp(this.near + (this.close ? dt / 1.1 : -dt / 0.7));
    if (this.near > 0 && head) {
      const s = smooth(0, 1, this.near), view = 30, a = this.front + this.round, slim = Math.min(1, cam.aspect * 1.5), t = this.tilt;
      this.face.lerp(head, dt === 0 ? 1 : ease(9, dt));
      const f = new Vector3(this.face.x, this.face.y + 0.075, this.face.z), to = new Vector3(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)), d = 0.46 / (2 * Math.tan((view * Math.PI) / 360) * slim);
      const free = this.world.sweep(f, new Vector3().copy(f).addScaledVector(to, d + 0.15)), stand = Math.max(0.42, Math.min(d, (d + 0.15) * free - 0.12));
      // Round her, not through her: angle, distance and height each find their own way.
      const p = cam.position, ra = Math.atan2(p.x - f.x, p.z - f.z), da = Math.hypot(p.x - f.x, p.z - f.z), turn = ra + wrap(a - ra) * s, dist = mix(da, stand * Math.cos(t), s);
      p.set(f.x + Math.sin(turn) * dist, mix(p.y, f.y + stand * Math.sin(t), s), f.z + Math.cos(turn) * dist);
      const o = new PerspectiveCamera(); o.position.copy(p); o.lookAt(f); cam.quaternion.slerp(o.quaternion, smooth(0, 0.55, this.near));
      cam.fov = mix(wide, view, s);
    } else cam.fov = wide;
    cam.updateProjectionMatrix();
    if (dt > 0) this.speed += (this.was.distanceTo(cam.position) / dt - this.speed) * ease(12, dt);
    this.was.copy(cam.position);
  }
  /** How solid she should be drawn: dissolves when the lens is pushed right up to her. */
  opacity(h: Subject): number { if (this.near > 0.3) return 1; return MathUtils.smoothstep(Math.hypot(this.camera.position.x - h.pos.x, this.camera.position.z - h.pos.z, (this.camera.position.y - h.pos.y - 1.1) * 0.6), 0.45, 0.95); }
}
