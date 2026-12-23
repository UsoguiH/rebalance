import { Group, Matrix4, Mesh, Vector3 } from 'three';
import { Builder, grey, hue, ShadowSoup, type V2, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { clamp, smooth } from '../player/motion';
import { L } from '../render/layers';
import { clothCaster, worldMaterial } from '../render/materials';
import { DEEP_MOOD, type Mood } from '../render/mood';
import type { SunShadows } from '../render/shadows';
import type { Collider } from '../world/collide';
import { PropField } from '../world/field';
import { Kit } from '../world/kit';
import { barnacles, BONE, bone, brain, COOLS, fan, kelp, noise, onto, plates, REDS, rock, ROCK, stag, tubes, vertebra } from './growth';
import { hatchFrame, hatchLeaf } from './hatch';
import { RoomCollider, type Fixture, type Haunt, type Jet, type Nook, type Plan, type Room, type RoomId } from './plan';
import { CX, CZ, type Block } from './shape';
import { waterSheet } from './water';

export const VERDIGRIS = hue('#4f8f7e', 0.9);
/** A place where the great hide has torn and the day comes in. */
export interface Hole { x: number; y: number; z: number; r: number; turn?: number }
/** The room as a hollow: how far the wall lies from the middle at an angle (0 is +z, the way in), and how high it goes. */
export interface Hollow { R: (a: number) => number; top: number; /** 0.3 stands up straight like a barrel, 1 is a dome. */ steep?: number; /** How rough, in metres. */ lump?: number; tint?: (p: V3) => V3; /** How much bare hide shows between the growth. */ hide?: (p: V3) => number }
interface Mouth { m: Matrix4; inv: Matrix4; w: number; h: number; y: number; round: boolean }

const mat = (() => { const m = new Map<string, ReturnType<typeof worldMaterial>>(); return (k: 'deep' | 'seabed' | 'cloth') => { let v = m.get(k); if (!v) m.set(k, (v = worldMaterial(k))); return v; }; })();
export const roomMaterial = mat;
export const torn = (h: Hole, x: number, y: number, z: number) => { const a = Math.atan2(z - h.z, x - h.x) + (y - h.y) * 0.3 + (h.turn ?? 0), d = Math.hypot(x - h.x, y - h.y, z - h.z), k = h.r / 1.72; return d - (h.r + k * (0.20 * Math.sin(a * 3 + 1) + 0.15 * Math.sin(a * 7 + 2.2) + 0.09 * Math.sin(a * 13))); };
/** A room longer than it is wide, with round corners: `k` 2 is an ellipse, 4 nearly a box. */
export const oval = (rx: number, rz: number, k = 2.6, wob = 0.03, seed = 0) => (a: number) => Math.pow(Math.pow(Math.abs(Math.sin(a)) / rx, k) + Math.pow(Math.abs(Math.cos(a)) / rz, k), -1 / k) * (1 + wob * Math.sin(a * 3 + seed) + wob * 0.6 * Math.sin(a * 5 + seed * 2.3));

/** Where one room is put together: the hollow, what grows on it, the ways in and out; `finish` turns it into something to walk in. */
export class Shell {
  readonly group = new Group(); readonly props = new PropField(); readonly base = new Matrix4().makeTranslation(CX, 0, CZ); readonly kit: Kit; readonly b: Builder; readonly c: Builder; readonly r: Rng; readonly cast = new ShadowSoup();
  readonly blocks: Block[] = []; readonly steam: Vector3[] = []; readonly drips: Vector3[] = []; readonly fires: Vector3[] = []; readonly nooks: Nook[] = []; readonly haunts: Haunt[] = []; readonly fixtures: Fixture[] = []; readonly holes: Hole[] = []; readonly dispose: (() => void)[] = [];
  private was: Set<unknown>; private gateAt = new Matrix4(); private side_: { m: Matrix4; at: Vector3; facing: number } | null = null; private exit = new Vector3(); private from = { x: 0, z: 0, out: [0, 1] as [number, number], stair: false }; private mouths: Mouth[] = []; private e1: number; private lump: number;
  constructor(readonly id: RoomId, seed: number, readonly shadows: SunShadows, readonly form: Hollow) {
    this.was = new Set(shadows.scene.children); this.r = new Rng(seed); this.b = new Builder(new Rng(seed + 1)); this.c = new Builder(new Rng(seed + 2)); this.kit = new Kit(this.b, this.c, new Rng(seed + 3), this.props.add); this.b.push(this.base); this.c.push(this.base); this.e1 = form.steep ?? 0.42; this.lump = form.lump ?? 0.26;
  }
  /** Metres to the wall, positive inside. */
  walls = (x: number, z: number): number => { const a = Math.atan2(x, z), R = this.form.R(a), d = (this.form.R(a + 0.01) - this.form.R(a - 0.01)) / 0.02 / R; return (R - Math.hypot(x, z)) / Math.sqrt(1 + d * d); };
  /** Height of the roof over a spot, a little less than what is seen. */
  roof = (x: number, z: number): number => { const q = Math.min(1, Math.hypot(x, z) / this.form.R(Math.atan2(x, z))); return Math.max(0.2, this.form.top * Math.sqrt(Math.max(0, 1 - Math.pow(q, 2 / this.e1))) - this.lump * 0.7); };
  /** Point of the bare hollow: u once round, v from the foot to the crown. */
  private raw(u: number, v: number): V3 { const a = u * Math.PI * 2, f = Math.max(0, (v - 0.05) / 0.95) * Math.PI / 2, q = this.form.R(a) * Math.pow(Math.max(0, Math.cos(f)), this.e1); return [Math.sin(a) * q, v < 0.05 ? -0.45 * (1 - v / 0.05) : this.form.top * Math.sin(f), Math.cos(a) * q]; }
  /** The wall as it is seen, lumps and all. */
  point(u: number, v: number): V3 {
    v = Math.min(v, 0.9995); const p = this.raw(u, v), e = 0.006, a = this.raw(u + e, v), b = this.raw(u - e, v), c = this.raw(u, Math.min(1, v + e)), d = this.raw(u, Math.max(0.05, v - e)), ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (nx * p[0] + ny * (p[1] - 1) + nz * p[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const k = this.lump, [x, y, z] = p; const led = noise(x * 0.5 + 3, y * 2.1 + 0.5 * noise(x, y, z), z * 0.5); let q = k * (0.25 + 1.5 * noise(x * 0.42, y * 0.55, z * 0.42) + 0.75 * noise(x * 1.15 + 7, y * 1.5, z * 1.15) + 0.55 * led * smooth(4.2, 2.6, y) + 0.26 * noise(x * 3.4, y * 4.2 + 3, z * 3.4)); if (q < 0) q *= 0.30 + 0.70 * smooth(1.6, 3.2, y); q *= smooth(0, 0.9, this.gap(p) + 0.35); return [x + nx * q, y + ny * q, z + nz * q];
  }
  /** Wall and the direction it faces, into the room. */
  skin(u: number, v: number): { p: V3; n: V3 } { const e = 0.004, p = this.point(u, v), a = this.point(u + e, v), b = this.point(u - e, v), c = this.point(u, Math.min(0.999, v + e)), d = this.point(u, Math.max(0, v - e)), ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1, s = nx * p[0] + ny * (p[1] - 1) + nz * p[2] > 0 ? -1 : 1; return { p, n: [nx / l * s, ny / l * s, nz / l * s] }; }
  /** The v at which the wall reaches a height. */
  level(y: number) { return 0.05 + 0.95 * Math.asin(clamp(y / this.form.top)) / (Math.PI / 2); }
  /** Metres to the rim of the nearest way in or out. */
  private gap(p: V3): number { let d = 9; const v = new Vector3(); for (const o of this.mouths) { v.set(...p).applyMatrix4(o.inv); if (v.z < -2.5 || v.z > 2.2) continue; const x = Math.abs(v.x) / (o.w / 2), y = o.round ? Math.abs(v.y - o.y) / (o.h / 2) : Math.max(0, v.y) / o.h, q = o.round ? Math.hypot(x, y) : Math.pow(x ** 3 + y ** 3, 1 / 3); d = Math.min(d, (q - 1) * Math.min(o.w, o.h) * 0.5); } return d; }

  /** The wall at an angle: where it is, and which way it faces. */
  at(a: number): { x: number; z: number; yaw: number } { const R = this.form.R(a), x = Math.sin(a) * R, z = Math.cos(a) * R, e = 0.02, gx = this.walls(x + e, z) - this.walls(x - e, z), gz = this.walls(x, z + e) - this.walls(x, z - e); return { x, z, yaw: Math.atan2(gx, gz) }; }
  /** Runs `fn` standing at the wall: x along it, z into the room. */
  side(a: number, fn: () => void, y = 0) { const { x, z, yaw } = this.at(a); this.kit.at(new Matrix4().makeRotationY(yaw).setPosition(x, y, z), fn); }
  /** Turns a spot given from the wall at an angle into the room's own directions. */
  spot(a: number, along: number, off: number): [number, number] { const { x, z, yaw } = this.at(a); return [x + Math.cos(yaw) * along + Math.sin(yaw) * off, z - Math.sin(yaw) * along + Math.cos(yaw) * off]; }
  block(x: number, z: number, r: number, h: number) { this.blocks.push([x, z, r, h]); }
  nook(x: number, y: number, z: number, yaw = 0, big = false) { this.nooks.push({ at: new Vector3(CX + x, y, CZ + z), yaw, big }); }
  haunt(kind: Haunt['kind'], x: number, z: number, yaw = 0) { this.haunts.push({ kind, at: new Vector3(CX + x, 0, CZ + z), yaw }); }

  private mouth(a: number, w: number, h: number, y = 0, round = false) { const { x, z, yaw } = this.at(a), m = new Matrix4().makeRotationY(yaw).setPosition(x, 0, z); this.mouths.push({ m, inv: m.clone().invert(), w, h, y, round }); return { x, z, yaw }; }
  /** A throat in the rock, wide where it meets the room. Called at the wall. */
  private throat(w: number, h: number, depth: number, y0 = 0, round = false) {
    const { b } = this, s = this.r.f(0, 50); b.mat(L.reef, [0.80, 0.86, 0.84]).surf((u, v) => {
      const t = -u * 6.2832, z = 0.10 - v * depth, k = 1 + 0.62 * Math.pow(smooth(0.42 / depth, 0, v), 1.4), c = Math.cos(t), q = Math.sin(t), P = (n: number, e: number) => Math.sign(n) * Math.pow(Math.abs(n), e), n = 0.10 * noise(c * 2 + s, q * 2, z * 1.3) + 0.12;
      if (round) return [c * (w / 2 + n * 0.5) * k, y0 + q * (h / 2 + n * 0.5) * k, z]; return [P(c, 0.72) * (w / 2 + n) * k, q > 0 ? P(q, 0.8) * (h + n) * (1 + (k - 1) * 0.5) : -0.06, z];
    }, 40, 14, { closeU: true, flip: true, ao: (_, v) => 1 - 0.75 * v });
    b.mat(L.reef, grey(0.05)).at({ z: 0.12 - depth, y: round ? y0 : h / 2 }, () => b.face([[-w, -h, 0], [w, -h, 0], [w, h, 0], [-w, h, 0]], [0, 0, 1]));
  }
  /** Stones and growth round a way out, where the wall is ragged. */
  private lip(w: number, h: number, n: number) { const { b, r } = this; for (let i = 0; i < n; i++) { const t = Math.PI * (i / (n - 1)), c = Math.cos(t), q = Math.sin(t), x = Math.sign(c) * Math.pow(Math.abs(c), 0.72) * (w / 2 + 0.42 + r.j(0.10)), y = Math.pow(q, 0.8) * (h + 0.32), s = r.f(0.22, 0.40); rock(b, r, s, { x, y: y + 0.05, z: 0.02 + r.j(0.10), rz: r.j(0.4) }); if (r.chance(0.5)) b.at(onto([x * 0.97, y * 0.96 + 0.1, 0.26], [c * -0.2, 0.25, 1], r.f(0, 6)), () => (r.chance(0.5) ? brain(b, r, hue(r.pick(REDS), 1.1), 0.11) : plates(b, r, hue(r.pick(COOLS), 1.2), 0.18, 2))); } }
  static readonly WAY = { w: 2.7, h: 3.35 };
  /** Every way out is told to the wall before the wall is made. */
  openings(entry: number, way: number, hatch?: number) { this.doors = { entry, way, hatch }; const W = Shell.WAY; this.mouth(entry, W.w + 0.55, W.h + 0.45); this.mouth(way, W.w + 0.55, W.h + 0.45); if (hatch !== undefined) this.mouth(hatch, 1.75, 1.75, 1.02, true); return this; }
  private doors: { entry: number; way: number; hatch?: number } = { entry: 0, way: Math.PI };
  /** The way she came: a throat with the bones let down again behind her. */
  private entry(a: number) { const { b, kit } = this, { x, z, yaw } = this.at(a); this.from = { x, z, out: [-Math.sin(yaw), -Math.cos(yaw)], stair: false }; this.side(a, () => { this.throat(2.7, 3.35, 3.4); this.lip(2.7, 3.35, 13); b.at({ z: -2.7 }, () => bones(b, this.r)); kit.lamp(0, 2.3, -1.3, 0.35, 4.5); }); }
  /** The way on: a throat behind a grille of bones, a winch that lifts it, and the one lamp that is always lit. */
  private way(a: number) {
    const { b, kit } = this, { x, z, yaw } = this.at(a), [ex, ez] = this.spot(a, 0, 0.9), [vx, vz] = this.spot(a, 1.95, 0.42); this.exit.set(CX + ex, 0, CZ + ez); this.block(vx, vz, 0.28, 0.9); this.gateAt.copy(this.base).multiply(new Matrix4().makeRotationY(yaw).setPosition(x, 0.02, z)).multiply(new Matrix4().makeTranslation(0, 0, -0.55));
    this.side(a, () => {
      this.throat(2.7, 3.35, 4.4); this.lip(2.7, 3.35, 13);
      // Two great curved bones lean together over it, and the lantern hangs where they cross.
      for (const s of [-1, 1]) bone(b, [[s * 1.85, -0.1, 0.36], [s * 1.98, 1.3, 0.50], [s * 1.62, 2.7, 0.62], [s * 0.55, 3.72, 0.70], [-s * 0.42, 4.06, 0.66]], 0.115, 1.3, 11);
      b.mat(L.rope).rope([[0.05, 3.98, 0.62], [0.02, 3.82, 0.80], [-0.02, 3.98, 0.86], [0.0, 4.10, 0.68]], 0.022, 6).rope([[0, 3.86, 0.80], [0, 3.62, 0.80]], 0.012, 5); kit.put('lantern', { y: 3.10, z: 0.80, s: 1.35 }); kit.lamp(0, 3.28, 0.86, 1.55, 8.5);
      b.at({ x: 1.95, z: 0.42, ry: 0.35 }, () => { for (const s of [-1, 1]) b.mat(L.beam, grey(0.8)).beam([s * 0.24, 0, 0.10], [s * 0.24, 0.86, 0], 0.08).beam([s * 0.24, 0, -0.14], [s * 0.24, 0.80, -0.02], 0.06); b.mat(L.beam, grey(0.95)).tube([[-0.30, 0.76, 0], [0.30, 0.76, 0]], 0.085, 12); b.mat(L.rope, [0.92, 0.84, 0.68]); for (let i = 0; i < 9; i++) b.tube(Array.from({ length: 13 }, (_, k) => { const q = (k / 12) * 6.283; return [-0.16 + i * 0.036 + k * 0.003, 0.76 + Math.cos(q) * 0.10, Math.sin(q) * 0.10] as V3; }), 0.017, 5, { caps: false }); b.mat(L.bone, BONE).tube([[0.32, 0.76, 0], [0.40, 0.76, 0], [0.41, 1.02, 0.02], [0.52, 1.03, 0.02]], 0.022, 7); });
      b.mat(L.rope, [0.92, 0.84, 0.68]).rope([[1.92, 0.86, 0.42], [1.72, 2.6, 0.44], [1.42, 3.5, 0.30], [0.9, 3.62, -0.3]], 0.016, 5);
    });
  }
  /** The way across: a hole behind the shell of something round. */
  private hatch(a: number) { const { x, z, yaw } = this.at(a); this.side(a, () => { this.throat(1.24, 1.24, 1.5, 1.02, true); hatchFrame(this.kit, this.r); }); const [ex, ez] = this.spot(a, 0, 1.0); this.side_ = { m: this.base.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, 0, z)), at: new Vector3(CX + ex, 0, CZ + ez), facing: yaw }; }

  /** The wall itself, torn open wherever a hole reaches it; then the ways in and out. Holes and openings must be known by now. */
  hollow(nu = 168, nv = 58) {
    const { b, r, holes, form } = this, tear = (p: V3) => { let d = this.gap(p); for (const h of holes) d = Math.min(d, torn(h, ...p)); return d; }, ids: (number | null)[][] = [], ragged: { p: V3; n: V3 }[] = []; b.mat(L.reef, ROCK, { l2: L.hide });
    for (let j = 0; j <= nv; j++) { const row: (number | null)[] = [], v = Math.pow(j / nv, 0.94); for (let i = 0; i <= nu; i++) {
      const u = (i % nu) / nu, { p, n } = this.skin(u, v), t = tear(p), q = noise(p[0] * 0.8 + 3, p[1] * 0.8, p[2] * 0.8), w = noise(p[0] * 2.6, p[1] * 2.6 + 5, p[2] * 2.6), lift = 1.7 * noise(Math.sin(u * 6.2832) * 2.1 + 5, 0.4, Math.cos(u * 6.2832) * 2.1) + 0.9 * noise(p[0] * 0.9, p[1] * 0.5, p[2] * 0.9 + 2), hide = form.hide?.([p[0], p[1] + lift, p[2]]) ?? 0.75 * smooth(1.9, 3.6, p[1] + lift); b.p.mix = clamp(hide + 0.12 * w); b.tint = form.tint?.(p) ?? rockTint(p, q);
      const a = u * 6.2832, k = (1 - v) * (form.R(a) + form.top) * 0.9; if (Math.abs(t) < 0.16 && p[1] > 2.4 && this.gap(p) > 0.6 && r.chance(0.6)) ragged.push({ p, n }); row.push(t < -0.10 ? null : b.v(p[0], p[1], p[2], n[0], n[1], n[2], Math.sin(a) * k, Math.cos(a) * k, 0, clamp(0.62 + 0.38 * smooth(0, 1.2, p[1]) + 0.35 * w * 0.5, 0.35, 1))); } ids.push(row); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [ids[j]![i]!, ids[j + 1]![i]!, ids[j + 1]![i + 1]!, ids[j]![i + 1]!]; if (q.every((v) => v != null)) b.quad(q[0]!, q[1]!, q[2]!, q[3]!); }
    // Round every tear the hide hangs in stiff rags.
    ragged.forEach(({ p, n }, i) => { const l = r.f(0.15, 0.55), a = r.f(0, 6.28), w = r.f(0.10, 0.26), ca = Math.cos(a), sa = Math.sin(a); b.mat(L.hide, grey(r.f(0.55, 0.85))).surf((u, v) => { const s = (u - 0.5) * 2 * w * (1 - v * r0(i)) + 0.05 * Math.sin(v * 5 + i); return [p[0] + ca * s + n[0] * 0.10 * v, p[1] + 0.08 - v * l, p[2] + sa * s + n[2] * 0.10 * v]; }, 3, 5).surf((u, v) => { const s = (u - 0.5) * 2 * w * (1 - v * r0(i)) + 0.05 * Math.sin(v * 5 + i); return [p[0] + ca * s + n[0] * 0.10 * v, p[1] + 0.08 - v * l, p[2] + sa * s + n[2] * 0.10 * v]; }, 3, 5, { flip: true }); });
    for (const h of holes) this.drips.push(new Vector3(CX + h.x + h.r * 0.95, Math.min(h.y, form.top), CZ + h.z));
    // What stops the sun lies a little outside of what is seen.
    const U = nu, V = nv, P = new Float32Array((U + 1) * (V + 1) * 3), I: number[] = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const { p, n } = this.skin((i % U) / U, j / V); P.set([p[0] - n[0] * 0.14, p[1] - n[1] * 0.14, p[2] - n[2] * 0.14], (j * (U + 1) + i) * 3); }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const c = this.point((i + 0.5) / U, (j + 0.5) / V); let d = 9; for (const h of holes) d = Math.min(d, torn(h, ...c)); if (d < 0) continue; const a = j * (U + 1) + i; I.push(a, a + 1, a + U + 2, a, a + U + 2, a + U + 1); } this.cast.add(P, P.length / 3, I, I.length, this.base);
    this.entry(this.doors.entry); this.way(this.doors.way); if (this.doors.hatch !== undefined) this.hatch(this.doors.hatch); return this;
  }

  /** Where the bones of the back run, across the room. */
  back = 0;
  /** A rib of the beast, up the wall at an angle and over to the bones of the back, or as far as `v1` of the way. It goes on across the tears. */
  rib(a: number, r = 0.24, v1 = 1, inset = 0.34, stand = true) {
    const { form, back, b } = this, N = 30, Ra = form.R(a), X = Math.sin(a) * Ra, Z = Math.cos(a) * Ra, bare = (x: number, z: number) => form.top * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, Math.hypot(x, z) / form.R(Math.atan2(x, z))), 2 / this.e1))), k = 1 - inset / Ra, tx = v1 < 1 ? 0 : back + Math.sign(X - back) * 0.16, tz = v1 < 1 ? 0 : Z * 0.72, yT = bare(tx, tz) - inset * 0.55, path: V3[] = [];
    for (let i = 0; i <= N; i++) { const f = (i / N) * v1 * Math.PI / 2, q = Math.pow(Math.max(0, Math.cos(f)), this.e1), x = tx + (X * k - tx) * q, z = tz + (Z * k - tz) * q; path.push([x, i ? Math.min(yT * Math.sin(f), Math.max(0.2, bare(x, z) - inset * 0.55 + 0.25 * (1 - i / N))) : -0.3, z]); }
    b.mat(L.bone, BONE).tube(path, (t) => r * (1.15 - 0.50 * t + 0.35 * Math.pow(Math.max(0, 1 - t / 0.08), 2)) * (v1 < 1 ? Math.min(1, (1 - t) * 6 + 0.15) : 1), 14, { uvAround: 1.35 }); const f = path[1]!; barnacles(b, this.r, 14, (q) => { const g = path[q.i(1, 6)]!, e = q.f(0, 6.28), w = r * 1.02; return { p: [g[0] + Math.cos(e) * w, g[1] + q.j(0.1), g[2] + Math.sin(e) * w], n: [Math.cos(e), 0.1, Math.sin(e)] }; }, 0.045); if (stand) this.block(f[0], f[2], r + 0.10, 4); return path;
  }
  /** The same rib in a long room: over from one side to the other at a given z. `k` stops it short of the middle on one side. */
  arch(z: number, X: number, r = 0.24, stop: [number, number] = [0, 1]) {
    const N = 40, path: V3[] = [], T = this.form.top; for (let i = 0; i <= N; i++) { const t = stop[0] + (stop[1] - stop[0]) * (i / N), f = t * Math.PI, c = Math.cos(f), x = -Math.sign(c) * Math.pow(Math.abs(c), this.e1) * (X - 0.40), y = Math.sin(f) * (T - 0.36) - (t < 0.03 || t > 0.97 ? 0.3 : 0); path.push([x, y, z + 0.18 * Math.sin(f * 2 + z)]); }
    this.b.mat(L.bone, BONE).tube(path, (t) => { const q = stop[0] + (stop[1] - stop[0]) * t; return r * (0.72 + 0.46 * Math.abs(q - 0.5) * 2); }, 14, { uvAround: 1.35 }); for (const e of [path[1]!, path[N - 1]!]) if (e[1] < 0.6) { this.block(e[0], e[2], r + 0.12, 4); barnacles(this.b, this.r, 14, (q) => { const a = q.f(0, 6.28); return { p: [e[0] + Math.cos(a) * r * 1.12, q.f(0.02, 0.8), e[2] + Math.sin(a) * r * 1.12], n: [Math.cos(a), 0.1, Math.sin(a)] }; }, 0.05); } return path;
  }
  /** The bones of the back, along the roof from one z to the other. */
  spine(z0: number, z1: number, y: (z: number) => number, s = 1, x = 0) { const n = Math.round(Math.abs(z1 - z0) / (0.68 * s)); for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * (i / n), d = (y(z + 0.1) - y(z - 0.1)) / 0.2; this.b.at({ x, y: y(z), z, rx: -Math.atan(d), rz: Math.PI + this.r.j(0.06) }, () => vertebra(this.b, s, 0.7)); } return this; }
  /** Colonies on the wall between two heights, clear of every opening: a big one, and its own young round it. */
  crust(n: number, y0: number, y1: number, big = 1, cool = 0.4) {
    const { b, r } = this; for (let i = 0, left = n; i < n * 5 && left > 0; i++) { const u0 = r.next(), v0 = this.level(r.f(y0, y1)), o = this.skin(u0, v0); if (this.gap(o.p) < 0.8 || this.holes.some((h) => torn(h, ...o.p) < 0.4)) continue; const k = r.next(), tone = r.chance(cool) ? COOLS : REDS, m = r.i(4, 8), span = 0.55 * big / (this.form.R(u0 * 6.283) * 6.283); for (let j = 0; j < m && left > 0; j++) { left--; const q = Math.sqrt(j / m), a = j * 2.4 + r.j(0.4), u = u0 + Math.cos(a) * q * span * 1.5, v = Math.min(0.97, Math.max(0.055, v0 + Math.sin(a) * q * 0.09 * big)), { p, n: N } = this.skin(u, v), s = big * (1.35 - 0.95 * q) * r.f(0.8, 1.2), t = hue(r.chance(0.8) ? tone[(k * 4) | 0]! : r.pick(tone), r.f(0.80, 1.1)), up: V3 = [N[0], N[1] + 0.35, N[2]]; if (this.gap(p) < 0.4) continue;
      b.at(onto(p, up, r.f(0, 6)), () => { if (k < 0.30) plates(b, r, t, 0.42 * s, r.i(2, 3)); else if (k < 0.50) brain(b, r, t, 0.25 * s); else if (k < 0.66) (j < 3 ? fan : brain)(b, r, t, j < 3 ? 0.80 * s : 0.13 * s); else if (k < 0.78) stag(b, r, t, 0.46 * s); else if (k < 0.90) tubes(b, r, t, 0.46 * s); else rock(b, r, 0.30 * s); }); if (r.chance(0.4)) barnacles(b, r, 7, (e) => this.skin(u + e.j(0.012), v + e.j(0.02)), 0.045); } } return this;
  }
  /** Boulders and what grows on them, where the wall comes down to the ground. */
  foot(n: number, big = 1, cool = 0.4) {
    const { b, c, r } = this; for (let i = 0, k = 0; i < n * 8 && k < n; i++) { const a = r.f(0, 6.283), s = big * r.f(0.30, 0.72), [x, z] = this.spot(a, 0, s * 0.10); if (this.gap([x, 0.6, z]) < 0.7 + s || this.nooks.some((q) => Math.hypot(q.at.x - CX - x, q.at.z - CZ - z) < s + 0.35) || this.blocks.some(([p, q, w]) => Math.hypot(p - x, q - z) < w + s * 0.5)) continue; k++; rock(b, r, s, { x, y: s * 0.12, z }); rock(b, r, s * 0.55, { x: x + r.j(s), y: s * 0.08, z: z + r.j(s) }); this.block(x, z, s * 0.92, s); const m = r.i(1, 3); for (let j = 0; j < m; j++) { const e = r.f(0, 6.28), t = hue(r.chance(cool) ? r.pick(COOLS) : r.pick(REDS), r.f(0.85, 1.15)), w = r.next(), q = r.f(0.2, 0.6); b.at(onto([x + Math.cos(e) * s * q, s * 0.66, z + Math.sin(e) * s * q], [Math.cos(e) * q * 0.8, 1, Math.sin(e) * q * 0.8], r.f(0, 6)), () => { if (w < 0.3) stag(b, r, t, 0.55 * s + 0.12); else if (w < 0.55) brain(b, r, t, 0.30 * s); else if (w < 0.75) plates(b, r, t, 0.36 * s + 0.08, 2); else fan(b, r, t, 0.7 * s + 0.2); }); } if (r.chance(0.5)) kelp(c, r, x, s * 0.5, z, 0.8 * s + 0.4, 5); } return this;
  }
  /** Weed hanging from the roof. */
  hang(n: number, y0: number, y1: number, l0 = 0.5, l1 = 1.5) { const { c, r } = this; for (let i = 0; i < n; i++) { const u = r.next(), v = this.level(r.f(y0, y1)), { p } = this.skin(u, v); if (this.gap(p) < 0.4 || this.holes.some((h) => torn(h, ...p) < 0)) continue; kelp(c, r, p[0] * 0.985, p[1] + 0.05, p[2] * 0.985, -r.f(l0, l1), 2); } return this; }
  /** Shells, pebbles and splinters lying about. */
  litter(n: number, spread: (r: Rng) => V2, floor: (x: number, z: number) => number) { const { b, r } = this; for (let i = 0; i < n; i++) { const [x, z] = spread(r); if (this.walls(x, z) < 0.15) continue; const y = floor(x, z), s = r.f(0.4, 1), k = r.next(); if (k < 0.45) b.mat(L.reef, grey(r.f(0.75, 1.05))).blob(0.07 * s, 0.045 * s, 0.06 * s, { x, y: y + 0.015, z, seg: 6, lump: 0.25, pow: 0.7 }); else if (k < 0.75) b.mat(L.bone, [0.95, 0.88, 0.78]).at({ x, y: y + 0.012, z, ry: r.f(0, 6), rx: -1.35, s: 0.06 + 0.05 * s }, () => b.surf((u, v) => { const a = (u - 0.5) * 2.4, q = v * (1 + 0.05 * Math.cos(a * 18)); return [Math.sin(a) * q, Math.cos(a) * q - 0.4, 0.32 * Math.sin(v * 2) * Math.cos(a)]; }, 12, 3)); else b.mat(L.bone, grey(r.f(0.8, 1))).tube([[x, y + 0.01, z], [x + r.j(0.10), y + 0.02, z + r.j(0.10)], [x + r.j(0.2), y + 0.01, z + r.j(0.2)]], (t) => 0.014 * s * (1 - 0.6 * t), 5); } return this; }
  heap(x: number, z: number, rx: number, rz: number, h: number, n = 40, y0 = 0) { const { b, r } = this; for (let i = 0; i < n; i++) { const q = Math.sqrt(r.next()), a = r.f(0, 6.28), px = x + Math.cos(a) * q * rx, pz = z + Math.sin(a) * q * rz, y = y0 + h * Math.pow(1 - q, 0.8), s = r.f(0.5, 1.25); if (r.chance(0.72)) rock(b, r, 0.19 * s, { x: px, y: y * r.f(0.55, 1), z: pz, rx: r.j(0.7), rz: r.j(0.6) }); else b.mat(L.bone, grey(r.f(0.8, 1))).at({ x: px, y: y + 0.05, z: pz, ry: r.f(0, 6), rz: r.j(0.6), s: 0.35 * s }, () => vertebra(b, 1, 0.6)); } return this; }
  rope(x: number, z: number, y: number, l: number) { this.b.mat(L.rope).rope(Array.from({ length: 5 }, (_, i) => [x + 0.012 * Math.sin(i * 2), y - (i / 4) * l, z + 0.012 * Math.cos(i * 2)] as V3), 0.014, 5); return this; }
  /** A lantern on a rope, lit. */
  lamp(x: number, y: number, z: number, power = 1.1, range = 7, s = 1.2, hang = true) { this.kit.put('lantern', { x, y, z, s }); this.kit.lamp(x, y + 0.18, z, power, range); if (hang) this.rope(x, z, this.roof(x, z) + 0.3, Math.max(0.1, this.roof(x, z) + 0.3 - y - 0.36 * s)); return this; }

  /** Turns it into a room. `lines` are extra cuts in the floor where the ground steps. */
  async finish(plan: Omit<Plan, 'blocks' | 'lit' | 'door' | 'walls' | 'roof'>, o: { hx: number; hz: number; round?: number; lines?: { x: number[]; z: number[] }; radii?: number[]; mood?: Partial<Mood>; exposure?: number; water: Room['water']['level']; high?: number; low?: number; sheet?: boolean; opens: Room['opens']; /** How much rock and how much weed the bed shows. */ bed?: V3; rock?: (x: number, z: number) => number; jets?: Jet[]; ladder?: Vector3; spring?: Vector3; tick?: Room['tick']; sayings?: string[] }, breathe: () => Promise<void>): Promise<Room> {
    const { b, c, cast, group, shadows, base, walls, roof } = this; b.pop(); c.pop(); await breathe();
    const g = new Builder(new Rng(9)), F = plan.floor, solid = mat('deep'), put = (q: Builder, m: ReturnType<typeof mat>) => { const geo = q.build(), mesh = new Mesh(geo, m); mesh.matrixAutoUpdate = false; group.add(mesh); this.dispose.push(() => geo.dispose()); return mesh; };
    g.push(base); g.mat(L.stone); const vert = (x: number, z: number) => { const e = 0.03; g.p.mix = clamp(o.rock?.(x, z) ?? 0); return g.v(x, F(x, z), z, (F(x - e, z) - F(x + e, z)) / (2 * e), 1, (F(x, z - e) - F(x, z + e)) / (2 * e), x, z, 0, 1 - 0.45 * smooth(0.7, 0.0, walls(x, z))); };
    if (o.round) { const R: number[] = [0], all = [...(o.radii ?? []), ...Array.from({ length: 40 }, (_, i) => ((i + 1) / 40) * (o.round! + 0.8))].sort((p, q) => p - q); for (const v of all) if (v - R[R.length - 1]! > 0.025) R.push(v); const N = 144, ids = R.map((r) => Array.from({ length: N + 1 }, (_, i) => vert(Math.cos((i / N) * Math.PI * 2) * r, Math.sin((i / N) * Math.PI * 2) * r))); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) { if (!j) g.tri(ids[0]![i]!, ids[1]![i + 1]!, ids[1]![i]!); else g.quad(ids[j]![i]!, ids[j]![i + 1]!, ids[j + 1]![i + 1]!, ids[j + 1]![i]!); } }
    else { const cuts = (h: number, more: number[] = []) => { const n = Math.ceil((h * 2 + 0.8) / 0.19), l = [...Array.from({ length: n + 1 }, (_, i) => -h - 0.4 + (i / n) * (h * 2 + 0.8)), ...more].sort((p, q) => p - q), out = [l[0]!]; for (const v of l) if (v - out[out.length - 1]! > 0.025) out.push(v); return out; }, X = cuts(o.hx, o.lines?.x), Z = cuts(o.hz, o.lines?.z), ids = Z.map((z) => X.map((x) => (walls(x, z) < -1.1 ? -1 : vert(x, z)))); for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < X.length - 1; i++) { const q = [ids[j]![i]!, ids[j + 1]![i]!, ids[j + 1]![i + 1]!, ids[j]![i + 1]!]; if (q.every((v) => v >= 0)) g.quad(q[0]!, q[1]!, q[2]!, q[3]!); } }
    g.pop(); put(b, solid); put(g, mat('seabed')); if (c.triangleCount) put(c, mat('cloth')); b.appendTo(cast); g.appendTo(cast);
    await breathe(); await this.props.build(group, solid, () => cast, { add() {} } as unknown as Collider);
    shadows.add(cast.build()); if (c.triangleCount) shadows.add(c.build(), clothCaster());
    const gate = this.makeGate(), H = this.side_, hatch = H ? { at: H.at, facing: H.facing, set: hatchLeaf(shadows, group, H.m) } : undefined, sheet = waterSheet(F, o.hx + 0.3, o.hz + 0.3); sheet.visible = !!o.sheet; { sheet.position.y = o.water; group.add(sheet); this.dispose.push(() => { sheet.geometry.dispose(); (sheet.material as { dispose(): void }).dispose(); (sheet.userData.map as { dispose(): void }).dispose(); }); }
    const holes = this.holes, casters = shadows.scene.children.filter((q) => !this.was.has(q)) as Mesh[], [sx, sz] = this.spot(this.doors.entry, 0, 2.2), facing = this.at(this.doors.entry).yaw; this.dispose.push(() => { for (const m of casters) { shadows.scene.remove(m); m.geometry.dispose(); } this.group.traverse((q) => { const m = q as Mesh; if (m.isMesh) m.geometry.dispose(); }); });
    return {
      id: this.id, group, casters, props: this.props, collider: new RoomCollider({ ...plan, walls, roof, blocks: this.blocks, lit: (x, y, z) => holes.some((h) => torn(h, x, y, z) < 0.05), door: this.from }), lamps: this.kit.lamps, mood: { ...DEEP_MOOD, ...o.mood }, exposure: o.exposure ?? 1.25,
      min: new Vector3(CX - o.hx - 3, -2, CZ - o.hz - 3), max: new Vector3(CX + o.hx + 3, this.form.top + 0.6, CZ + o.hz + 3), steam: this.steam, drips: this.drips, fires: this.fires, door: new Vector3(CX + sx, 0, CZ + sz), facing, exit: this.exit, gate, hatch,
      water: { level: o.water, high: o.high ?? o.water, low: o.low ?? o.water, surface: sheet }, nooks: this.nooks, haunts: this.haunts, fixtures: this.fixtures, opens: o.opens, dispose: this.dispose, call: { open() {}, sound() {}, noise() {}, say() {}, level() {}, rest() {} }, tick: o.tick, triangles: b.triangleCount + g.triangleCount, sayings: o.sayings, bed: o.bed ?? [0.22, 0, 0], jets: o.jets, ladder: o.ladder, spring: o.spring ? { pool: o.spring } : undefined,
    };
  }
  /** The grille of bones, lifted by the winch. */
  private makeGate() {
    const g = new Builder(new Rng(12)), G = this.gateAt; bones(g, this.r); const geo = g.build(), mesh = new Mesh(geo, mat('deep')), gc = this.shadows.add(geo); for (const m of [mesh, gc]) { m.matrixAutoUpdate = false; m.frustumCulled = false; } this.group.add(mesh);
    const set = (k: number) => { const m = G.clone(); m.elements[13]! += 2.95 * smooth(0, 1, k); mesh.matrix.copy(m); mesh.matrixWorldNeedsUpdate = true; gc.matrixWorld.copy(m); gc.matrix.copy(m); }; set(0); return set;
  }
}
const r0 = (i: number) => 0.35 + 0.6 * ((i * 0.618) % 1);
/** Rock near the floor is dark and wet-green, higher up it pales; here and there something red has taken hold. */
function rockTint(p: V3, q: number): V3 { const h = smooth(0.1, 3.4, p[1]), w = noise(p[0] * 0.45 + 11, p[1] * 0.45, p[2] * 0.45 + 4), a: V3 = [0.62 + 0.40 * h, 0.76 + 0.24 * h, 0.72 + 0.16 * h], k = smooth(0.12, 0.45, w) * 0.65; return [a[0] * (1 + 0.55 * k) + 0.05 * q, a[1] * (1 - 0.22 * k), a[2] * (1 - 0.22 * k)]; }
/** Nine bones, sharpened below, lashed to two more. */
function bones(b: Builder, r: Rng) {
  for (let i = 0; i < 9; i++) { const x = -1.12 + i * 0.28, h = 3.32 - 0.55 * Math.abs(x) ** 2.2, w = r.f(0.055, 0.080), k = r.j(0.05); b.mat(L.bone, grey(r.f(0.80, 1.0))).tube([[x, 0.0, 0], [x + k * 0.4, 0.26, 0.02], [x + k, h * 0.5, 0.03], [x - k * 0.5, h, 0]], (t) => w * (0.25 + 0.75 * Math.min(1, t / 0.08)) * (1 + 0.22 * Math.max(0, t - 0.9) / 0.1), 9); }
  for (const y of [0.72, 2.12]) { bone(b, [[-1.26, y, 0.12], [-0.4, y + 0.05, 0.15], [0.5, y - 0.03, 0.15], [1.26, y + 0.04, 0.12]], 0.052, 1.5, 9); b.mat(L.rope, [0.92, 0.84, 0.68]); for (let i = 0; i < 9; i++) { const x = -1.12 + i * 0.28; for (const s of [-1, 1]) b.tube(Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * 6.283; return [x + s * Math.cos(a) * 0.085, y + 0.02 + Math.cos(a) * 0.085, 0.075 + Math.sin(a) * 0.125] as V3; }), 0.014, 5, { caps: false }); } }
}
