import { Vector3 } from 'three';
import type { Rng } from '../assets/rng';
import { clamp, ease, mix, smooth, wrap } from '../player/motion';
import { toStreet, type Collider } from '../world/collide';
import { C, Figure, type Hold } from './figure';
import type { ItemName, Look } from './looks';
import type { Nav, Way } from './nav';

export type Sound = 'step' | 'broom' | 'tap' | 'splash' | 'dice' | 'call' | 'laugh' | 'clink' | 'flap' | 'mutter';
export type Act = (p: Person, dt: number) => void;
export interface Around { hero: Vector3; heroVel: Vector3; people: Person[]; world: Collider; nav: Nav; sound: (kind: Sound, x: number, y: number, z: number, force: number, voice: number) => void; time: number; /** Something standing in the way for now. */ post?: Vector3 | null }
/** Somewhere worth stopping: where to stand, what to face, what to do there. */
export interface Stop { s: number; t: number; x: number; z: number; yaw: number; kind: 'browse' | 'gaze' | 'rest' | 'chat'; by: Person | null; at: [number, number, number] }

/** Someone in the street: a body, a habit, and enough manners to let Oda through. */
export class Person {
  readonly fig: Figure;
  /** Where the act happens. */
  readonly spot = new Vector3();
  facing = 0;
  /** Clock of the current act, and of the gesture inside it. */
  t = 0;
  beat = 0; beatT = 0; beatEnd = 0;
  look: { x: number; y: number; z: number } | null = null;
  item: ItemName | null = null;
  itemOn = true;
  /** Behind a table, or sitting: glances instead of stepping. */
  fixed = false;
  seated = false;
  radius = 0.27;
  /** Standing people who gave way, and how much of it is left. */
  readonly aside = { x: 0, z: 0, wx: 0, wz: 0, until: 0, wait: 0, count: 0 };
  notice = 0;
  row = -1; itemRow = -1; lod = -1;
  distance = 99; seen = true; private debt = 0;
  way: Way | null = null; leg = 0; pace = 1.25; stuck = 0; stop: Stop | null = null; lane = 1; speed = 0; private yawV = 0;
  readonly voice: number;
  /** Which throat this is: even numbers are deep, odd ones higher. */
  readonly speaks: number;
  /** Nobody shifts their weight at quite the same rate. */
  private readonly own: number;
  readonly talks = { on: 0, level: 0 };
  private phase: number[];
  private glanceAt = 0; private glance: { x: number; y: number; z: number } | null = null; private glanceEnd = 0;
  partner: Person | null = null;
  quiet = false;

  constructor(readonly name: string, readonly outfit: Look, readonly job: string, private act: Act, readonly rng: Rng, readonly around: Around) {
    this.fig = new Figure(outfit.rest, (x, z) => around.world.height(x, z));
    this.phase = Array.from({ length: 12 }, () => rng.f(0, 99)); this.voice = rng.f(0, 1); this.speaks = Math.floor(rng.f(0, 2.99)) * 2 + (['fishwife', 'gran', 'dyer', 'reedcutter'].includes(outfit.name) ? 1 : 0);
    this.own = rng.f(0.68, 1.45); this.t = rng.f(0, 30); this.glanceAt = rng.f(2, 9);
    this.fig.tempo = rng.f(0.86, 1.12) * (outfit.name === 'gran' ? 0.78 : 1);
    this.fig.onStep = (x, y, z, force) => { if (this.distance < 14) around.sound('step', x, y, z, force * 0.5, this.speaks); };
  }
  /** Slow, never-repeating drift between -1 and 1. */
  drift(hz: number, k = 0) { const t = this.around.time * hz * this.own * 6.283, a = this.phase[k % 12]!; return 0.55 * Math.sin(t + a) + 0.3 * Math.sin(t * 1.73 + a * 2.1) + 0.15 * Math.sin(t * 2.91 + a * 3.7); }
  /** True once when the current gesture has run its course; picks how long the next one lasts. */
  turn(lo: number, hi: number): boolean { if (this.beatT < this.beatEnd) return false; this.beatT = 0; this.beatEnd = this.rng.f(lo, hi); return true; }
  noise(kind: Sound, force: number, at?: [number, number, number]) { if (this.distance < 26) { const h = this.fig.head; this.around.sound(kind, at?.[0] ?? h.x, at?.[1] ?? h.y, at?.[2] ?? h.z, force, this.speaks); } }

  /** Weight on one leg, then the other; arms hanging. Acts change what they need from here. */
  stand() {
    const w = this.fig.want, st = this.outfit.stoop, a = clamp(this.drift(0.045, 0) * 2.2, -1, 1);
    w[C.hx] = a * 0.032; w[C.hy] = 0.912 - Math.abs(a) * 0.008; w[C.hz] = -st * 0.10; w[C.hyaw] = this.drift(0.06, 1) * 0.08; w[C.hpit] = st * 0.35; w[C.hrol] = a * 0.05;
    w[C.cyaw] = this.drift(0.05, 2) * 0.10; w[C.cpit] = 0.02 + st; w[C.crol] = -a * 0.035; w[C.nyaw] = this.drift(0.07, 3) * 0.22; w[C.npit] = 0.04 + this.drift(0.09, 4) * 0.05; w[C.nrol] = this.drift(0.05, 5) * 0.04;
    this.hand(0, 0.085, 0.862 - st * 0.06, 0.05 + st * 0.14, 0, -0.30, 0.10, 0.30); this.hand(1, 0.085, 0.858 - st * 0.06, 0.04 + st * 0.14, 0, -0.30, 0.10, 0.34);
    const h = this.fig.home; h[0]![0] = 0.105; h[0]![1] = 0.03; h[0]![2] = 0.20; h[1]![0] = -0.105; h[1]![1] = -0.03; h[1]![2] = -0.22; h[0]![3] = h[1]![3] = h[0]![4] = h[1]![4] = 0;
    this.fig.free[0] = this.fig.free[1] = 1; this.fig.quick = 1; this.look = null; this.talks.on = 0;
  }
  /** Sits on something `seat` high; feet out in front. */
  sit(seat: number, lean: number) {
    this.stand(); const w = this.fig.want, h = this.fig.home, k = this.fig.scale, a = this.drift(0.04, 6);
    w[C.hx] = a * 0.02; w[C.hy] = seat / k + 0.115; w[C.hz] = 0; w[C.hyaw] = 0; w[C.hrol] = a * 0.03; w[C.hpit] = -0.10 + lean * 0.5; w[C.cpit] = lean + this.outfit.stoop * 0.5; w[C.crol] = -a * 0.05;
    h[0]![0] = 0.15; h[0]![1] = 0.44; h[0]![2] = 0.22; h[1]![0] = -0.14; h[1]![1] = 0.38; h[1]![2] = -0.26; this.fig.free[0] = this.fig.free[1] = 0; this.seated = true;
    this.hand(0, 0.03, 0.62, 0.36, 0.25, 0.9, 0.1, 0.4); this.hand(1, 0.03, 0.62, 0.34, 0.25, 0.9, 0.1, 0.4);
  }
  /** Wrist target. `out` is measured outward from under the shoulder. */
  hand(i: 0 | 1, out: number, y: number, z: number, elbow = 0, roll = 0.2, bend = 0.1, curl = 0.35) {
    const w = this.fig.want, c = i ? C.r : C.l, s = i ? -1 : 1, sh = Math.abs(this.outfit.rest[9]!.x);
    w[c] = s * (sh + out); w[c + 1] = y; w[c + 2] = z; w[c + 3] = elbow; w[c + 4] = roll; w[c + 5] = bend; w[c + 6] = curl;
  }
  /** Wrist target measured from the middle of the body. */
  reach(i: 0 | 1, x: number, y: number, z: number, elbow = 0, roll = 0.2, bend = 0.1, curl = 0.35) { this.hand(i, 0, y, z, elbow, roll, bend, curl); this.fig.want[i ? C.r : C.l] = x; }
  holdAt(x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) { const w = this.fig.want; w[C.ix] = x; w[C.iy] = y; w[C.iz] = z; w[C.irx] = rx; w[C.iry] = ry; w[C.irz] = rz; }
  take(item: ItemName | null, hold: Hold | null) { this.item = item; this.fig.hold = hold; }
  folded() { this.reach(0, -0.075, 1.150, 0.225, 0.45, -0.3, 0.80, 0.45); this.reach(1, 0.080, 1.105, 0.250, 0.45, -0.1, 0.65, 0.5); }

  put(x: number, z: number, yaw: number) { this.spot.set(x, 0, z); this.facing = yaw; const f = this.fig; f.x = x; f.z = z; f.yaw = yaw; f.vx = f.vz = 0; this.act(this, 0); this.eyes(0); f.settle(); }

  /** Head and shoulders toward whatever matters now: Oda close by, a noise, the work, or nothing much. */
  private eyes(dt: number) {
    const f = this.fig, w = f.want, { hero, time } = this.around;
    this.notice += ((this.aside.until > time || (this.distance < 1.7 && !this.quiet) ? 1 : 0) - this.notice) * ease(3, dt);
    if (time > this.glanceAt) {
      const r = this.rng, near = this.distance < 6.5 && r.chance(0.55);
      this.glance = near ? { x: hero.x, y: hero.y + 1.5, z: hero.z } : (() => { const o = r.pick(this.around.people); return o !== this && Math.hypot(o.fig.x - f.x, o.fig.z - f.z) < 7 ? o.fig.head : null; })();
      this.glanceEnd = time + r.f(0.9, 2.6); this.glanceAt = this.glanceEnd + r.f(3, 13);
    }
    const g = this.notice > 0.4 ? { x: hero.x, y: hero.y + 1.55, z: hero.z } : this.glance && time < this.glanceEnd ? this.glance : this.look;
    if (!g) return;
    const dx = g.x - f.x, dz = g.z - f.z, d = Math.hypot(dx, dz), a = wrap(Math.atan2(dx, dz) - f.yaw); if (Math.abs(a) > 2.2 || d < 0.05) return;
    const at = clamp(a, -1.15, 1.15), p = clamp(Math.atan2(f.y + 1.56 * f.scale + Math.min(0, (w[C.hy]! - 0.9)) - g.y, d), -0.6, 0.75);
    w[C.nyaw] = at; w[C.npit] = p; if (!this.quiet) w[C.cyaw] = w[C.cyaw]! * 0.6 + at * 0.30;
  }

  /** Makes room: a step or two out of her line, then back once she has gone by. */
  private yield(dt: number) {
    const { hero, heroVel, world, time } = this.around, f = this.fig, a = this.aside, rx = f.x - hero.x, rz = f.z - hero.z, d = Math.hypot(rx, rz), v2 = heroVel.x ** 2 + heroVel.z ** 2;
    if (!this.fixed && !this.seated && d < 4.6) {
      const tc = v2 > 0.2 ? clamp((rx * heroVel.x + rz * heroVel.z) / v2, 0, 1.25) : 0; let cx = rx - heroVel.x * tc, cz = rz - heroVel.z * tc, m = Math.hypot(cx, cz); const room = 0.86;
      if (m < room && (tc > 0.02 || d < 0.75)) {
        if (m < 0.06) { const l = Math.sqrt(v2) || 1; cx = -heroVel.z / l; cz = heroVel.x / l; m = 1; if (rx * cx + rz * cz < 0) { cx = -cx; cz = -cz; } }
        const need = room - Math.min(m, room) + 0.12; let ux = cx / m, uz = cz / m;
        const fits = (x: number, z: number) => world.clearance(f.x + x * need, f.z + z * need) > 0.24;
        if (!fits(ux, uz)) { const l = Math.sqrt(v2) || 1, px = -heroVel.z / l, pz = heroVel.x / l; if (v2 > 0.2 && fits(px, pz) ) { ux = px; uz = pz; } else if (v2 > 0.2 && fits(-px, -pz)) { ux = -px; uz = -pz; } }
        const bx = f.x + ux * need - this.spot.x, bz = f.z + uz * need - this.spot.z, bl = Math.hypot(bx, bz), cap = Math.min(1, 1.0 / (bl || 1));
        if (a.until < time) a.count++;
        a.wx = bx * cap; a.wz = bz * cap; a.until = time + this.rng.f(0.9, 2.2);
      }
    }
    if (a.until < time) { a.wx = a.wz = 0; }
    const ox = this.spot.x + a.wx - f.x, oz = this.spot.z + a.wz - f.z, l = Math.hypot(ox, oz), away = a.until > time, top = away ? 1.35 : 0.62, sp = l < 0.015 ? 0 : Math.min(top, l * 4.2), k = ease(away ? 9 : 4, dt);
    f.vx += ((ox / (l || 1)) * sp - f.vx) * k; f.vz += ((oz / (l || 1)) * sp - f.vz) * k; f.x += f.vx * dt; f.z += f.vz * dt;
  }

  /** Follows its way through the street, weaving past whoever is in it. */
  walk(dt: number): boolean {
    const { hero, heroVel, people, world, time } = this.around, f = this.fig, W = this.way; if (!W) return true;
    while (this.leg < W.length - 1 && Math.hypot(W[this.leg]![0] - f.x, W[this.leg]![1] - f.z) < 0.55) this.leg++;
    const last = this.leg >= W.length - 1, g = W[this.leg]!; let dx = g[0] - f.x, dz = g[1] - f.z; const left = Math.hypot(dx, dz);
    if (last && left < 0.16) { this.way = null; return true; }
    dx /= left || 1; dz /= left || 1;
    let go = this.pace * (last ? clamp(left / 0.7, 0.35, 1) : 1), push = 0, back = 1;
    const avoid = (x: number, z: number, vx: number, vz: number, room: number, weight: number, range = 2.6) => {
      const rx = x - f.x, rz = z - f.z, ahead = rx * dx + rz * dz, d = Math.hypot(rx, rz); if (d > range || ahead < -0.25) return;
      const rv = (dx * go - vx) * rx + (dz * go - vz) * rz; if (rv <= 0 && d > room) return; // drawing apart
      const tc = clamp(rv / ((dx * go - vx) ** 2 + (dz * go - vz) ** 2 + 0.05), 0, 2), mx = rx + (vx - dx * go) * tc, mz = rz + (vz - dz * go) * tc, side = mx * dz - mz * dx, off = Math.abs(side), miss = Math.hypot(mx, mz); if (miss > room) return;
      // Everybody keeps to their own right when it is a tie.
      const s = off < 0.05 ? 1 : -Math.sign(side); push += s * weight * (room - miss) / room * smooth(range, 0.7, d) * 1.7; if (ahead > 0 && d < room + 0.35) back = Math.min(back, clamp((d - 0.42) / 0.6, 0.1, 1));
    };
    for (const o of people) if (o !== this) avoid(o.fig.x, o.fig.z, o.fig.vx, o.fig.vz, 0.74, 1);
    const post = this.around.post; if (post) avoid(post.x, post.z, 0, 0, 0.95, 1.6, 4);
    const hd = Math.hypot(hero.x - f.x, hero.z - f.z); if (hd < 5.5) { const was = push; const held = back; avoid(hero.x, hero.z, heroVel.x, heroVel.z, 1.05, 2.0, 5.5); back = Math.max(back, Math.min(held, 0.7)); /* clearing her line beats stopping in it */ if (Math.abs(push - was) > 0.15) { if (this.aside.until < time) this.aside.count++; this.aside.until = time + 0.8; } }
    let sx = dx - dz * -push, sz = dz + dx * -push; const sl = Math.hypot(sx, sz) || 1; sx /= sl; sz /= sl;
    // Round corners and other people's goods with room to spare.
    const c = world.clearance(f.x + sx * 0.45, f.z + sz * 0.45); if (c < 0.36) { const e = 0.12, gx = world.clearance(f.x + e, f.z) - world.clearance(f.x - e, f.z), gz = world.clearance(f.x, f.z + e) - world.clearance(f.x, f.z - e), l = Math.hypot(gx, gz); if (l > 1e-4) { const k = (0.36 - c) * 3.2; sx += (gx / l) * k; sz += (gz / l) * k; } }
    const off = wrap(Math.atan2(sx, sz) - f.yaw), most = 2.5; this.yawV += (clamp(off * 4.5, -most, most) - this.yawV) * ease(8, dt); f.yaw += this.yawV * dt; f.yawRate = this.yawV;
    go *= back * mix(0.12, 1, Math.pow(Math.max(0, Math.cos(off * 0.75)), 2)); this.speed += clamp(go - this.speed, -3.2 * dt, 1.5 * dt);
    const px = f.x, pz = f.z; f.x += Math.sin(f.yaw) * this.speed * dt; f.z += Math.cos(f.yaw) * this.speed * dt;
    this.part(dt);
    if (dt > 0) { f.vx = (f.x - px) / dt; f.vz = (f.z - pz) / dt; }
    this.stuck = Math.hypot(f.vx, f.vz) < 0.22 ? this.stuck + dt : Math.max(0, this.stuck - dt * 2);
    this.spot.set(f.x, 0, f.z); this.facing = f.yaw;
    return false;
  }
  /** Nobody stands inside anybody, or anything. */
  part(dt: number) {
    const f = this.fig, { people, hero, world } = this.around, shove = (x: number, z: number, r: number) => { const rx = f.x - x, rz = f.z - z, d = Math.hypot(rx, rz); if (d < r && d > 1e-4) { const k = Math.min(r - d, 0.9 * dt); f.x += (rx / d) * k; f.z += (rz / d) * k; } };
    for (const o of people) if (o !== this) shove(o.fig.x, o.fig.z, 0.50);
    shove(hero.x, hero.z, 0.56); tmp.set(f.x, 0, f.z); if (world.resolve(tmp, 0.24)) { f.x = tmp.x; f.z = tmp.z; }
  }

  update(dt: number) {
    // Far away or out of sight, a body is posed less often; it still covers the same ground.
    this.debt += dt; const every = this.distance < 14 && this.seen ? 0 : this.distance < 30 ? 0.03 : 0.045; if (this.debt < every) return false;
    dt = Math.min(0.1, this.debt); this.debt = 0;
    this.t += dt; this.beatT += dt; this.seated = false; this.quiet = false;
    const f = this.fig; this.act(this, dt);
    if (!this.way) { this.speed = 0; if (!this.fixed && !this.seated) { this.yield(dt); if (Math.hypot(f.vx, f.vz) > 0.05) this.part(dt); } const off = wrap(this.facing - f.yaw); f.yawRate = clamp(off * 3.2, -2.2, 2.2); f.yaw += f.yawRate * dt; this.yawV = 0; }
    this.eyes(dt); this.talks.level += (this.talks.on - this.talks.level) * ease(5, dt);
    f.effort += ((this.item === 'sack' || this.item === 'yoke' ? 0.7 : 0.1) - f.effort) * ease(0.5, dt);
    f.update(dt); return true;
  }
  street(): [number, number] { return toStreet(this.fig.x, this.fig.z); }
}
const tmp = new Vector3();
