import { Group, Matrix4, Mesh, Vector3 } from 'three';
import { Builder, grey, hue, ring, ShadowSoup, type V2, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { clamp, smooth } from '../player/motion';
import { L } from '../render/layers';
import { clothCaster, worldMaterial } from '../render/materials';
import { BATH_MOOD, type Mood } from '../render/mood';
import type { SunShadows } from '../render/shadows';
import type { Collider } from '../world/collide';
import { PropField } from '../world/field';
import { Kit, type Opening, type WallPaint } from '../world/kit';
import { RoomCollider, type Fixture, type Haunt, type Jet, type Nook, type Plan, type Room, type RoomId } from './plan';
import { hatchFrame, hatchLeaf } from './hatch';
import { CX, CZ, type Block } from './shape';
import { waterSheet } from './water';

/** Wall tiles are drawn by the shader over whatever lies beneath. */
export const GLAZE = 30;
export const PLASTER: WallPaint = { layer: L.plaster, tint: hue('#8e9484', 0.95), l2: L.brick, worn: 0.5 };
export const TEAL = hue('#2c5f5c', 1.5), DEEP = hue('#1d4247', 1.5), CORAL = hue('#a34e36', 1.25), CREAM = hue('#b3a98c', 1.1), STONE: V3 = [0.98, 0.98, 0.90], VERDIGRIS = hue('#4f8f7e', 0.9), VAULT = hue('#6f8a86', 0.95), OCHRE = hue('#b08a48', 1.05);
/** A place where the roof has fallen in. */
export interface Hole { x: number; y: number; z: number; r: number; turn?: number }
export type Skin = (u: number, v: number) => { p: V3; n: V3 };
export interface WallStyle { low: V3; band: V3; high: V3; /** How high the tiles go. */ to: number; paint?: WallPaint; plain?: boolean }
export const TILED: WallStyle = { low: TEAL, band: CORAL, high: CREAM, to: 2.25 };

const mat = (() => { const m = new Map<string, ReturnType<typeof worldMaterial>>(); return (k: 'bath' | 'bathfloor' | 'cloth') => { let v = m.get(k); if (!v) m.set(k, (v = worldMaterial(k))); return v; }; })();
export const roomMaterial = mat;

export function column(b: Builder, r: Rng, broken: boolean, h = 4.35, collar: V3 = CORAL) {
  const S: V3 = [r.f(0.94, 1.02), r.f(0.96, 1.02), r.f(0.88, 0.94)], k = (h - 1.0) / 3.35, y = (v: number) => 0.43 + (v - 0.43) * k;
  b.mat(L.stone, S).box(0.86, 0.16, 0.86, { y: 0.10, bevel: 0.03 }).lathe([[0, 0.18], [0.40, 0.18], [0.415, 0.23], [0.39, 0.29], [0.33, 0.31], [0.325, 0.35], [0.35, 0.385], [0.335, 0.42], [0.29, 0.435]], 28);
  b.lathe([[0.285, 0.43], [0.292, y(1.4)], [0.288, y(2.3)], [0.262, y(3.35)]], 28);
  b.mat(L.plaster, collar, { l2: GLAZE }).lathe([[0.300, 1.30], [0.306, 1.31], [0.306, 1.52], [0.300, 1.53]], 28);
  b.push({ y: h - 4.35 }); b.mat(L.brass, VERDIGRIS).lathe([[0.262, 3.34], [0.30, 3.35], [0.305, 3.39], [0.27, 3.41]], 24); b.mat(L.stone, S);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, up = i % 2 ? 0.36 : 0.52; b.at({ ry: -a }, () => b.surf((u, v) => { const w = (u - 0.5) * 0.17 * (1 - 0.65 * v * v), out = 0.262 + 0.05 * v + 0.13 * Math.pow(v, 3), curl = v > 0.86 ? (v - 0.86) * 0.7 : 0; return [out - Math.abs(w) * 0.5, 3.42 + v * up - curl * 0.6, w]; }, 5, 8, { flip: true })); }
  b.lathe([[0.25, 3.40], [0.27, 3.7], [0.34, 3.98]], 20).box(0.86, 0.13, 0.86, { y: 4.04, bevel: 0.025 }).box(0.74, 0.18, 0.74, { y: 4.18, bevel: 0.03 }); b.pop();
  if (broken) for (let i = 0; i < 7; i++) b.mat(L.stone, S).blob(r.f(0.05, 0.12), r.f(0.04, 0.08), r.f(0.05, 0.12), { x: r.j(0.5), z: 0.45 + r.f(0, 0.4), y: 0.05, seg: 7, lump: 0.2, pow: 0.6 });
}
export const torn = (h: Hole, x: number, y: number, z: number) => { const a = Math.atan2(z - h.z, x - h.x) + (y - h.y) * 0.3 + (h.turn ?? 0), d = Math.hypot(x - h.x, y - h.y, z - h.z), k = h.r / 1.72; return d - (h.r + k * (0.20 * Math.sin(a * 3 + 1) + 0.15 * Math.sin(a * 7 + 2.2) + 0.09 * Math.sin(a * 13))); };

/** Where one room is put together: walls, roof, floor, door and gate share it, and `finish` turns it into something to walk in. */
export class Shell {
  readonly group = new Group(); readonly props = new PropField(); readonly base = new Matrix4().makeTranslation(CX, 0, CZ); readonly kit: Kit; readonly b: Builder; readonly c: Builder; readonly r: Rng; readonly cast = new ShadowSoup();
  readonly blocks: Block[] = []; readonly steam: Vector3[] = []; readonly drips: Vector3[] = []; readonly nooks: Nook[] = []; readonly haunts: Haunt[] = []; readonly fixtures: Fixture[] = []; readonly holes: Hole[] = []; readonly dispose: (() => void)[] = [];
  private was: Set<unknown>; private gateAt = new Matrix4(); private side_: { m: Matrix4; at: Vector3; facing: number } | null = null; private exit = new Vector3(); private from = { x: 0, z: 0, out: [0, 1] as [number, number], stair: false };
  constructor(readonly id: RoomId, seed: number, readonly shadows: SunShadows) {
    this.was = new Set(shadows.scene.children); this.r = new Rng(seed); this.b = new Builder(new Rng(seed + 1)); this.c = new Builder(new Rng(seed + 2)); this.kit = new Kit(this.b, this.c, new Rng(seed + 3), this.props.add); this.b.push(this.base); this.c.push(this.base);
  }
  /** Runs `fn` standing at a wall: x along it, z into the room. `yaw` turns the wall to face the middle. */
  side(x: number, z: number, yaw: number, fn: () => void) { this.kit.at(new Matrix4().makeRotationY(yaw).setPosition(x, 0, z), fn); }
  /** Turns a spot in such a wall's own directions into the room's. */
  spot(x: number, z: number, yaw: number, a: number, c: number): [number, number] { return [x + Math.cos(yaw) * a + Math.sin(yaw) * c, z - Math.sin(yaw) * a + Math.cos(yaw) * c]; }
  block(x: number, z: number, r: number, h: number) { this.blocks.push([x, z, r, h]); }
  nook(x: number, y: number, z: number, yaw = 0, big = false) { this.nooks.push({ at: new Vector3(CX + x, y, CZ + z), yaw, big }); }
  haunt(kind: Haunt['kind'], x: number, z: number, yaw = 0) { this.haunts.push({ kind, at: new Vector3(CX + x, 0, CZ + z), yaw }); }

  /** A wall `w` wide: tiles to shoulder height with a coloured band, plaster over them, plinth and cornice. */
  wall(w: number, h: number, s: WallStyle = TILED, open: Opening[] = [], cornice = true) {
    const { b, kit } = this; kit.wall(w, h, s.paint ?? PLASTER, open, { ground: true, eaves: true }); if (s.plain) return this;
    const cuts = open.filter((o) => o.y < s.to).map((o) => [o.x - o.w / 2 - 0.13, o.x + o.w / 2 + 0.13] as V2).sort((a, c) => a[0] - c[0]), runs: V2[] = []; let x = -w / 2 + 0.02; for (const [a, c] of cuts) { if (a > x + 0.1) runs.push([x, a]); x = c; } if (w / 2 - 0.02 > x + 0.1) runs.push([x, w / 2 - 0.02]);
    const top = s.to, t1 = top - 0.53, z = 0; for (const [a, c] of runs) { const m = (a + c) / 2, q = c - a;
      b.mat(L.plaster, s.low, { l2: GLAZE }).box(q, t1, 0.05, { x: m, y: t1 / 2, z: z + 0.015, bevel: 0.006 }); b.mat(L.plaster, s.band, { l2: GLAZE }).box(q, 0.105, 0.056, { x: m, y: t1 + 0.055, z: z + 0.018, bevel: 0.006 }); b.mat(L.plaster, s.high, { l2: GLAZE }).box(q, 0.42, 0.05, { x: m, y: t1 + 0.32, z: z + 0.015, bevel: 0.006 });
      b.mat(L.stone, STONE).box(q + 0.02, 0.075, 0.13, { x: m, y: top + 0.035, z: z + 0.04, bevel: 0.018, grain: 'x' }).box(q + 0.02, 0.16, 0.10, { x: m, y: 0.10, z: z + 0.03, bevel: 0.02, grain: 'x' }); }
    if (cornice) b.mat(L.stone, STONE).box(w + 0.1, 0.16, 0.34, { y: h - 0.02, z: 0.10, bevel: 0.03, grain: 'x' }).box(w + 0.05, 0.09, 0.20, { y: h - 0.16, z: 0.06, bevel: 0.02, grain: 'x' });
    return this;
  }
  /** A shallow arched recess to fill with something. The opening must have been left in the wall. */
  recess(x: number, w: number, h: number, depth: number, back: V3 = DEEP) {
    const { b } = this; b.push({ x, z: -depth }); b.mat(L.plaster, PLASTER.tint, { l2: L.brick, mix: 0.2 }).face([[-w / 2 - 0.05, 0, 0], [w / 2 + 0.05, 0, 0], [w / 2 + 0.05, h + 0.1, 0], [-w / 2 - 0.05, h + 0.1, 0]], [0, 0, 1], [0.35, 0.35, 0.3, 0.3]); b.mat(L.plaster, back, { l2: GLAZE }).box(w, 1.72, 0.05, { y: 0.86, z: 0.02 }); b.mat(L.plaster, CORAL, { l2: GLAZE }).box(w, 0.105, 0.056, { y: 1.775, z: 0.022 }); b.pop(); return this;
  }
  static readonly ARCH: Opening = { kind: 'arch', x: 0, y: 0, w: 2.5, h: 3.3, rise: 1.15, depth: 2.6 };
  /** The way she came: an arch, a passage and the dark at the end of it. Called at the wall, which has an ARCH at `x`. */
  entry(x: number, z: number, yaw: number, at = 0) {
    const { b, kit } = this, [px, pz] = this.spot(x, z, yaw, at, 0); this.from = { x: px, z: pz, out: [-Math.sin(yaw), -Math.cos(yaw)], stair: false };
    this.side(px, pz, yaw, () => {
      b.mat(L.stone, grey(0.7)).box(2.5, 0.1, 2.8, { y: -0.02, z: -1.3 }); for (const s of [-1, 1]) b.mat(L.plaster, DEEP, { l2: GLAZE }).box(0.05, 1.72, 2.4, { x: s * 1.235, y: 0.86, z: -1.28, bevel: 0.006 });
      // The gate she came through, down again behind her.
      for (let i = 0; i < 9; i++) b.mat(L.planks, grey(this.r.f(0.45, 0.65))).box(0.262, 3.3, 0.07, { x: -1.08 + i * 0.27, y: 1.65, z: -2.5, bevel: 0.012, grain: 'y' }); for (const y of [0.4, 1.7, 2.9]) b.mat(L.iron, grey(0.7)).box(2.44, 0.13, 0.03, { y, z: -2.45, bevel: 0.008 });
      kit.lamp(0, 2.3, -1.3, 0.35, 4.5);
    }); return this;
  }
  /** The way on: a passage behind a sluice gate, a stair going down into the dark, and the one lamp that is always lit. */
  way(x: number, z: number, yaw: number, at = 0) {
    const { b, kit } = this, [px, pz] = this.spot(x, z, yaw, at, 0), [ex, ez] = this.spot(px, pz, yaw, 0, 0.9), [vx, vz] = this.spot(px, pz, yaw, 1.72, 0.32); this.exit.set(CX + ex, 0, CZ + ez); this.block(vx, vz, 0.24, 0.7);
    this.gateAt.copy(this.base).multiply(new Matrix4().makeRotationY(yaw).setPosition(px, 0.02, pz)).multiply(new Matrix4().makeTranslation(0, 0, -0.42));
    this.side(px, pz, yaw, () => {
      b.mat(L.stone, grey(0.7)).box(2.5, 0.1, 2.6, { y: -0.02, z: -1.3 }); for (let i = 0; i < 6; i++) b.box(2.5, 0.2, 0.34, { y: -0.12 - i * 0.2, z: -2.75 - i * 0.32, bevel: 0.02 });
      b.mat(L.plaster, grey(0.10)).face([[-1.6, -2, -4.9], [1.6, -2, -4.9], [1.6, 3.5, -4.9], [-1.6, 3.5, -4.9]], [0, 0, 1]); for (const s of [-1, 1]) b.mat(L.plaster, grey(0.42), { l2: L.brick, mix: 0.4 }).face([[s * 1.3, -2, -2.6], [s * 1.3, -2, -4.9], [s * 1.3, 3.4, -4.9], [s * 1.3, 3.4, -2.6]], [-s, 0, 0], [0.5, 0.2, 0.2, 0.5]); b.face([[-1.3, 3.3, -2.6], [1.3, 3.3, -2.6], [1.3, 3.3, -4.9], [-1.3, 3.3, -4.9]], [0, -1, 0]);
      for (const s of [-1, 1]) { b.mat(L.plaster, DEEP, { l2: GLAZE }).box(0.05, 1.72, 2.4, { x: s * 1.235, y: 0.86, z: -1.28, bevel: 0.006 }); b.mat(L.iron, grey(0.75)).box(0.09, 3.4, 0.16, { x: s * 1.24, y: 1.7, z: -0.42, bevel: 0.012 }); }
      b.mat(L.iron, grey(0.85)).tube([[0, 3.72, 0], [0, 3.74, 0.38], [0, 3.66, 0.52]], 0.018, 7); kit.put('lantern', { y: 3.10, z: 0.52, s: 1.35 }); kit.lamp(0, 3.28, 0.62, 1.55, 8.5);
      kit.put('sluiceValve', { x: 1.72, z: 0.32, ry: 0.5 }); b.mat(L.iron, grey(0.6)).tube([[1.72, 0.45, 0.32], [1.72, 0.5, 0.06], [1.72, 2.9, 0.06], [1.2, 3.4, 0.05]], 0.03, 8);
    }); return this;
  }

  /** The way across: a round hatch on a bare piece of wall. `y` lifts it where the floor lies lower. */
  hatch(x: number, z: number, yaw: number, y = 0) { this.kit.at(new Matrix4().makeRotationY(yaw).setPosition(x, y, z), () => hatchFrame(this.kit, this.r)); const [ex, ez] = this.spot(x, z, yaw, 0, 0.95); this.side_ = { m: this.base.clone().multiply(new Matrix4().makeRotationY(yaw).setPosition(x, y, z)), at: new Vector3(CX + ex, 0, CZ + ez), facing: yaw }; return this; }

  /** A roof over a grid of points, torn open wherever a hole reaches it, with broken courses round the tear. */
  roof(skin: Skin, nu: number, nv: number, o: { tint?: (u: number, v: number) => V3; rib?: (u: number, v: number) => number; closed?: boolean; uv: (u: number, v: number) => V2; ao?: (u: number, v: number) => number } ) {
    const { b, r, holes } = this, tear = (p: V3) => { let d = 9; for (const h of holes) d = Math.min(d, torn(h, ...p)); return d; }, ids: (number | null)[][] = [], ragged: { p: V3; n: V3 }[] = []; b.mat(L.plaster, VAULT, { l2: L.brick });
    for (let j = 0; j <= nv; j++) { const row: (number | null)[] = []; for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, { p, n } = skin(u, v), t = tear(p), k = o.rib?.(u, v) ?? 0, q: V3 = [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + n[2] * k]; b.p.mix = clamp(0.95 * Math.exp(-Math.max(0, t) / 0.55) + 0.30 * (0.5 + 0.5 * Math.sin(p[0] * 0.9 + p[2] * 1.3)) * (0.5 + 0.5 * Math.sin(p[2] * 0.7 - p[1] * 2.1))); b.tint = o.tint?.(u, v) ?? VAULT; const [a, c] = o.uv(u, v); if (Math.abs(t) < 0.13 && r.chance(0.7)) ragged.push({ p: q, n }); row.push(t < -0.12 ? null : b.v(q[0], q[1], q[2], n[0], n[1], n[2], a, c, 0, o.ao?.(u, v) ?? 1)); } ids.push(row); }
    // Which way round the faces go depends on how the skin was laid out.
    const o0 = skin(0.31, 0.37), ou = skin(0.32, 0.37).p, ov = skin(0.31, 0.38).p, eu = ou.map((v, i) => v - o0.p[i]!), ev = ov.map((v, i) => v - o0.p[i]!), way = (eu[1]! * ev[2]! - eu[2]! * ev[1]!) * o0.n[0] + (eu[2]! * ev[0]! - eu[0]! * ev[2]!) * o0.n[1] + (eu[0]! * ev[1]! - eu[1]! * ev[0]!) * o0.n[2] > 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [ids[j]![i]!, ids[j + 1]![i]!, ids[j + 1]![i + 1]!, ids[j]![i + 1]!]; if (q.every((v) => v != null)) way ? b.quad(q[0]!, q[3]!, q[2]!, q[1]!) : b.quad(q[0]!, q[1]!, q[2]!, q[3]!); }
    for (const { p, n } of ragged) b.mat(r.chance(0.72) ? L.brick : L.stone, grey(r.f(0.7, 1.05))).box(r.f(0.20, 0.30), r.f(0.07, 0.10), r.f(0.13, 0.26), { x: p[0] - n[0] * 0.03, y: p[1] - n[1] * r.f(-0.03, 0.1), z: p[2] - n[2] * 0.03, ry: r.f(0, 3), rz: r.j(0.35), rx: r.j(0.25), bevel: 0.012 });
    for (const h of holes) { // roots that found the light, and rods of the old frame
      for (let i = 0; i < 9; i++) { const a = r.f(0, 6.28), k = h.r * 1.02, x = h.x + Math.cos(a) * k, z = h.z + Math.sin(a) * k, l = r.f(0.4, 1.4), y = h.y + 0.1; b.mat(L.organic, hue('#4a3d2a', 0.8)).tube(Array.from({ length: 7 }, (_, q) => [x + 0.09 * Math.sin(q * 1.1 + i), y - (q / 6) * l, z + 0.09 * Math.cos(q * 0.9 + i * 2)] as V3), (t) => 0.011 * (1 - 0.8 * t), 5); }
      for (let i = 0; i < 4; i++) { const a = r.f(0, 6.28), e: V3 = [h.x + Math.cos(a) * h.r, h.y + 0.05, h.z + Math.sin(a) * h.r]; b.mat(L.iron, grey(0.7)).tube([e, [e[0] + (h.x - e[0]) * 0.35, e[1] + r.j(0.15), e[2] + (h.z - e[2]) * 0.35], [e[0] + (h.x - e[0]) * 0.55, e[1] - r.f(0.05, 0.35), e[2] + (h.z - e[2]) * 0.5]], 0.011, 5); }
      this.drips.push(new Vector3(CX + h.x + h.r * 0.95, h.y, CZ + h.z)); }
    // What stops the sun is worked out finer than what is seen.
    const U = nu * 2, V = nv * 2, P = new Float32Array((U + 1) * (V + 1) * 3), I: number[] = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const { p, n } = skin(i / U, j / V); P.set([p[0] - n[0] * 0.12, p[1] - n[1] * 0.12, p[2] - n[2] * 0.12], (j * (U + 1) + i) * 3); }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { if (tear(skin((i + 0.5) / U, (j + 0.5) / V).p) < 0) continue; const a = j * (U + 1) + i; I.push(a, a + 1, a + U + 2, a, a + U + 2, a + U + 1); } this.cast.add(P, P.length / 3, I, I.length, this.base);
    return this;
  }
  /** Barrel vault along z: springs at `h`, rises `rise`. End walls are filled up to it. */
  barrel(hx: number, hz: number, h: number, rise: number) {
    const { b } = this, skin: Skin = (u, v) => { const a = Math.PI * v; return { p: [-Math.cos(a) * hx, h + Math.sin(a) * rise, (u * 2 - 1) * (hz + 0.3)], n: norm([Math.cos(a) / hx, -Math.sin(a) / rise, 0]) }; }, arc = Math.PI * (hx + rise) / 2;
    this.roof((u, v) => skin(u, v), Math.round(hz * 7), 30, { uv: (u, v) => [u * hz * 2, v * arc], rib: (u) => 0.10 * Math.pow(Math.abs(Math.cos(u * hz * Math.PI / 1.25)), 22), tint: (_, v) => (v < 0.05 || v > 0.95 ? CORAL : v < 0.08 || v > 0.92 ? CREAM : VAULT), ao: (_, v) => 0.6 + 0.4 * Math.sin(Math.PI * v) });
    for (const s of [-1, 1]) { b.mat(L.plaster, PLASTER.tint, { l2: L.brick, mix: 0.2 }); const n = 24, c = b.v(0, h, s * hz, 0, 0, -s, 0, h, 0, 0.8), id: number[] = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI, x = -Math.cos(a) * hx, y = h + Math.sin(a) * rise; id.push(b.v(x, y, s * hz, 0, 0, -s, x, y, 0, 0.6)); } for (let i = 0; i < n; i++) s < 0 ? b.tri(c, id[i + 1]!, id[i]!) : b.tri(c, id[i]!, id[i + 1]!); }
    return this;
  }
  /** Dome on a round or eight-sided room. */
  dome(R: number, h: number, H: number, lantern = 0) {
    const top = lantern ? Math.acos(lantern / R) : Math.PI / 2 - 0.004, skin: Skin = (u, v) => { const a = u * Math.PI * 2, f = v * top; const p: V3 = [Math.cos(a) * Math.cos(f) * R, h + Math.sin(f) * H, Math.sin(a) * Math.cos(f) * R]; return { p, n: norm([-p[0] / R ** 2, -(p[1] - h) / H ** 2, -p[2] / R ** 2]) }; };
    return this.roof(skin, Math.round(R * 14), 30, { uv: (u, v) => { const a = u * Math.PI * 2, q = (Math.PI / 2 - v * top) * R; return [Math.cos(a) * q, Math.sin(a) * q]; }, rib: (u, v) => 0.05 * Math.pow(Math.abs(Math.cos(u * Math.PI * 16)), 14) * smooth(0.75, 0.6, v), tint: (_, v) => (v < 0.045 ? CORAL : v < 0.065 ? CREAM : VAULT), ao: (_, v) => 0.55 + 0.45 * smooth(0, 0.2, v) });
  }
  /** Ribs of cut stone up a dome, one over each column, with a ring of stones where they meet. They stop where it has fallen in. */
  ribs(n: number, R: number, h: number, H: number, turn = 0, top = 1.18) {
    const b = this.b, hole = (x: number, y: number, z: number) => this.holes.some((q) => torn(q, x, y, z) < 0.12), at = (a: number, f: number, d: number): V3 => [Math.sin(a) * Math.cos(f) * (R - d), h + Math.sin(f) * (H - d), Math.cos(a) * Math.cos(f) * (R - d)], N = 13;
    for (let k = 0; k < n; k++) { const a = turn + (k / n) * Math.PI * 2; for (let i = 0; i < N; i++) { const p = at(a, (i / N) * top, 0.10), q = at(a, ((i + 1) / N) * top, 0.10); if (hole(...p) || hole(...q)) continue; const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), out = Math.hypot(q[0], q[2]) - Math.hypot(p[0], p[2]), w = 0.40 - 0.16 * (i / N); b.mat(L.stone, STONE).box(w, l * 0.985, 0.26, { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, z: (p[2] + q[2]) / 2, ry: a, rx: Math.atan2(out, q[1] - p[1]), bevel: 0.03, grain: 'y' }); } }
    for (const [f, w] of [[top, 0.34], [0.56, 0.20]] as const) { const M = Math.round((Math.cos(f) * R * 6.283) / 0.62); for (let i = 0; i < M; i++) { const a = (i / M) * Math.PI * 2, p = at(a, f, 0.08); if (hole(...p)) continue; b.mat(L.stone, f < 1 ? CREAM : STONE).box((Math.cos(f) * R * 6.283) / M * 0.98, w, 0.20, { x: p[0], y: p[1], z: p[2], ry: a, rx: -f * 0.9, bevel: 0.025, grain: 'x' }); } } return this;
  }
  /** Flat boards on beams. */
  ceiling(hx: number, hz: number, h: number, every = 1.3) {
    const { b, r } = this; const nu = 24, nv = 24; this.roof((u, v) => ({ p: [(v * 2 - 1) * hx, h, (u * 2 - 1) * hz], n: [0, -1, 0] }), nu, nv, { uv: (u, v) => [v * hx * 2, u * hz * 2], tint: () => grey(0.62), ao: (u, v) => 0.5 + 0.5 * Math.min(1, 4 * Math.min(u, 1 - u, v, 1 - v)) });
    for (let z = -hz + every / 2; z < hz; z += every) if (!this.holes.some((q) => Math.abs(q.z - z) < q.r * 0.9)) b.mat(L.beam, grey(r.f(0.5, 0.7))).beam([-hx - 0.1, h - 0.14, z + r.j(0.05)], [hx + 0.1, h - 0.15, z + r.j(0.05)], 0.20, 0.26, 0.03); else for (const s of [-1, 1]) b.mat(L.beam, grey(r.f(0.4, 0.6))).beam([s * (hx + 0.1), h - 0.14, z], [s * hx * r.f(0.35, 0.55), h - r.f(0.2, 0.6), z + r.j(0.2)], 0.20, 0.26, 0.02);
    return this;
  }
  /** Loose pieces of the roof lying where they fell. */
  rubble(n: number, spread: (r: Rng) => V2, floor: (x: number, z: number) => number) { const { b, r } = this; for (let i = 0; i < n; i++) { const [x, z] = spread(r), y = floor(x, z), s = r.f(0.35, 1); b.mat(r.chance(0.6) ? L.brick : L.stone, grey(r.f(0.7, 1))); if (r.chance(0.6)) b.box(0.13 * s, 0.07 * s, 0.10 * s, { x, y: y + 0.02 * s, z, ry: r.f(0, 6), rz: r.j(0.3), bevel: 0.010 }); else b.blob(0.05 * s, 0.035 * s, 0.05 * s, { x, y: y + 0.015, z, seg: 6, lump: 0.25, pow: 0.6 }); } return this; }
  heap(x: number, z: number, rx: number, rz: number, h: number, n = 70, y0 = 0) { const { b, r } = this; for (let i = 0; i < n; i++) { const q = Math.sqrt(r.next()), a = r.f(0, 6.28), px = x + Math.cos(a) * q * rx, pz = z + Math.sin(a) * q * rz, y = y0 + h * Math.pow(1 - q, 0.8), big = r.f(0.5, 1.25); b.mat(r.chance(0.6) ? L.brick : L.stone, grey(r.f(0.68, 1.02)), { l2: L.plaster, mix: r.chance(0.3) ? 0.5 : 0 }); if (r.chance(0.7)) b.box(0.26 * big, 0.10 * big, 0.17 * big, { x: px, y: y * r.f(0.55, 1) + 0.05, z: pz, rx: r.j(0.7), ry: r.f(0, 6.28), rz: r.j(0.6), bevel: 0.014 }); else b.blob(0.13 * big, 0.10 * big, 0.12 * big, { x: px, y: y * 0.8 + 0.04, z: pz, lump: 0.22, seg: 8, pow: 0.55, ry: r.f(0, 6) }); } return this; }
  /** Weed hanging where the high tides reach. */
  weed(n: number, at: (r: Rng) => { x: number; y: number; z: number; yaw: number }) { const { c, r } = this; for (let i = 0; i < n; i++) { const q = at(r), l = r.f(0.25, 0.8), s = Math.sin(q.yaw), k = Math.cos(q.yaw); c.mat(L.organic, hue('#46532c', 0.7)).surf((u, v) => { const w = (u - 0.5) * 0.05 * (1 - v * 0.7) + 0.02 * Math.sin(v * 6 + i); return [q.x + k * w, q.y - v * l, q.z - s * w]; }, 2, 7, { wind: (_, v) => v * 0.12 }); } return this; }
  chain(x: number, z: number, y: number, l: number) { const { b } = this; b.mat(L.iron, grey(0.6)); for (let i = 0; i < l / 0.055; i++) b.at({ x, y: y - i * 0.055, z, ry: (i % 2) * 1.571 }, () => b.tube([[0, 0.034, 0], [0.013, 0.02, 0], [0.013, -0.02, 0], [0, -0.034, 0], [-0.013, -0.02, 0], [-0.013, 0.02, 0], [0, 0.034, 0]], 0.0038, 4, { caps: false })); return this; }
  /** A lantern on a hook or a chain, lit, or long dead. */
  lamp(x: number, y: number, z: number, power = 1.1, range = 7, s = 1.2) { this.kit.put('lantern', { x, y, z, s }); this.kit.lamp(x, y + 0.18, z, power, range); return this; }

  /** Turns it into a room. `lines` are extra cuts in the floor where the ground steps. */
  async finish(plan: Omit<Plan, 'blocks' | 'lit' | 'door'>, o: { hx: number; hz: number; h: number; top: number; round?: number; lines?: { x: number[]; z: number[] }; radii?: number[]; mood?: Partial<Mood>; exposure?: number; water: Room['water']['level']; high?: number; low?: number; sheet?: boolean; opens: Room['opens']; stand: V3; mosaic?: V3; jets?: Jet[]; bell?: Vector3; ladder?: Vector3; tick?: Room['tick']; sayings?: string[] }, breathe: () => Promise<void>): Promise<Room> {
    const { b, c, cast, group, shadows, base } = this; b.pop(); c.pop(); await breathe();
    const g = new Builder(new Rng(9)), F = plan.floor, solid = mat('bath'), put = (q: Builder, m: ReturnType<typeof mat>) => { const geo = q.build(), mesh = new Mesh(geo, m); mesh.matrixAutoUpdate = false; group.add(mesh); this.dispose.push(() => geo.dispose()); return mesh; };
    g.push(base); g.mat(L.stone); const vert = (x: number, z: number) => { const e = 0.03; return g.v(x, F(x, z), z, (F(x - e, z) - F(x + e, z)) / (2 * e), 1, (F(x, z - e) - F(x, z + e)) / (2 * e), x, z, 0, 1 - 0.45 * smooth(0.5, 0.0, plan.walls(x, z))); };
    if (o.round) { const R: number[] = [0]; const all = [...(o.radii ?? []), ...Array.from({ length: 40 }, (_, i) => ((i + 1) / 40) * (o.round! + 0.8))].sort((p, q) => p - q); for (const v of all) if (v - R[R.length - 1]! > 0.025) R.push(v); const N = 144, ids = R.map((r) => Array.from({ length: N + 1 }, (_, i) => vert(Math.cos((i / N) * Math.PI * 2) * r, Math.sin((i / N) * Math.PI * 2) * r))); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) { if (!j) g.tri(ids[0]![i]!, ids[1]![i + 1]!, ids[1]![i]!); else g.quad(ids[j]![i]!, ids[j]![i + 1]!, ids[j + 1]![i + 1]!, ids[j + 1]![i]!); } }
    else { const cuts = (h: number, more: number[] = []) => { const n = Math.ceil((h * 2 + 0.6) / 0.22), l = [...Array.from({ length: n + 1 }, (_, i) => -h - 0.3 + (i / n) * (h * 2 + 0.6)), ...more].sort((p, q) => p - q), out = [l[0]!]; for (const v of l) if (v - out[out.length - 1]! > 0.025) out.push(v); return out; }, X = cuts(o.hx, o.lines?.x), Z = cuts(o.hz, o.lines?.z), ids = Z.map((z) => X.map((x) => vert(x, z))); for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < X.length - 1; i++) g.quad(ids[j]![i]!, ids[j + 1]![i]!, ids[j + 1]![i + 1]!, ids[j]![i + 1]!); }
    g.pop(); put(b, solid); put(g, mat('bathfloor')); if (c.triangleCount) put(c, mat('cloth')); b.appendTo(cast); g.appendTo(cast);
    // A shell round it all, so that no light creeps in at the joints.
    { const P: number[] = [], I: number[] = [], loop: V2[] = o.round ? Array.from({ length: 49 }, (_, i) => [Math.cos((i / 48) * 6.28319), Math.sin((i / 48) * 6.28319)]) : [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]], q = o.round ? [o.round + 0.05, o.round + 0.05] : [o.hx + 0.04, o.hz + 0.04]; for (const [x, z] of loop) for (const [e, y] of [[0, o.h + 0.02], [5, o.h + 0.02], [5, -3]] as V2[]) P.push(CX + x * (q[0]! + e), y, CZ + z * (q[1]! + e)); for (let i = 0; i < loop.length - 1; i++) for (const j of [0, 1]) { const a = i * 3 + j; I.push(a, a + 1, a + 4, a, a + 4, a + 3); } cast.add(P, P.length / 3, I, I.length); }
    await breathe(); await this.props.build(group, solid, () => cast, { add() {} } as unknown as Collider);
    shadows.add(cast.build()); if (c.triangleCount) shadows.add(c.build(), clothCaster());
    const gate = this.makeGate(), H = this.side_, hatch = H ? { at: H.at, facing: H.facing, set: hatchLeaf(shadows, group, H.m) } : undefined, sheet = waterSheet(F, o.hx + 0.3, o.hz + 0.3); sheet.visible = !!o.sheet; { sheet.position.y = o.water; group.add(sheet); this.dispose.push(() => { sheet.geometry.dispose(); (sheet.material as { dispose(): void }).dispose(); (sheet.userData.map as { dispose(): void }).dispose(); }); }
    const holes = this.holes, casters = shadows.scene.children.filter((q) => !this.was.has(q)) as Mesh[], [sx, sy, sz] = o.stand; this.dispose.push(() => { for (const m of casters) { shadows.scene.remove(m); m.geometry.dispose(); } this.group.traverse((q) => { const m = q as Mesh; if (m.isMesh) m.geometry.dispose(); }); });
    return {
      id: this.id, group, casters, props: this.props, collider: new RoomCollider({ ...plan, blocks: this.blocks, lit: (x, y, z) => holes.some((h) => torn(h, x, y, z) < 0.05), door: this.from }), lamps: this.kit.lamps, mood: { ...BATH_MOOD, ...o.mood }, exposure: o.exposure ?? 1.25,
      min: new Vector3(CX - o.hx - 3, -2, CZ - o.hz - 3), max: new Vector3(CX + o.hx + 3, o.top + 0.6, CZ + o.hz + 3), steam: this.steam, drips: this.drips, door: new Vector3(CX + sx, 0, CZ + sy), facing: sz, exit: this.exit, gate, hatch,
      water: { level: o.water, high: o.high ?? o.water, low: o.low ?? o.water, surface: sheet }, nooks: this.nooks, haunts: this.haunts, fixtures: this.fixtures, opens: o.opens, dispose: this.dispose, call: { open() {}, sound() {}, noise() {}, say() {}, level() {}, rest() {} }, tick: o.tick, triangles: b.triangleCount + g.triangleCount, sayings: o.sayings, mosaic: o.mosaic ?? [2, 0, 0], jets: o.jets, bell: o.bell, ladder: o.ladder,
    };
  }
  /** Planks in an iron frame, lifted by the valve. */
  makeGate() {
    const g = new Builder(new Rng(12)), G = this.gateAt; for (let i = 0; i < 9; i++) g.mat(L.planks, grey(this.r.f(0.55, 0.75))).box(0.262, 3.2, 0.07, { x: -1.08 + i * 0.27, y: 1.6, bevel: 0.012, grain: 'y' });
    for (const y of [0.25, 1.5, 2.8]) { g.mat(L.iron, grey(0.8)).box(2.44, 0.13, 0.03, { y, z: 0.05, bevel: 0.008 }); for (let i = 0; i < 9; i++) g.blob(0.018, 0.018, 0.014, { x: -1.08 + i * 0.27, y, z: 0.07, seg: 6, lump: 0 }); } g.mat(L.brass, VERDIGRIS).tube(ring(0.20, 0, 22).map(([x, , z]) => [x, 1.5 + z, 0.10] as V3), 0.02, 8);
    const geo = g.build(), mesh = new Mesh(geo, mat('bath')), gc = this.shadows.add(geo); for (const m of [mesh, gc]) { m.matrixAutoUpdate = false; m.frustumCulled = false; } this.group.add(mesh);
    const set = (k: number) => { const m = G.clone(); m.elements[13]! += 2.75 * smooth(0, 1, k); mesh.matrix.copy(m); mesh.matrixWorldNeedsUpdate = true; gc.matrixWorld.copy(m); gc.matrix.copy(m); }; set(0); return set;
  }
}
const norm = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
