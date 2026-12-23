import { Group, Matrix4, Mesh, Vector3 } from 'three';
import { Builder, grey, hang, hue, ring, ShadowSoup, type V2, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { clamp, mix, smooth } from '../player/motion';
import { L } from '../render/layers';
import { clothCaster } from '../render/materials';
import { BATH_MOOD } from '../render/mood';
import type { SunShadows } from '../render/shadows';
import type { Collider } from '../world/collide';
import { PropField } from '../world/field';
import { Kit, type Opening, type WallPaint } from '../world/kit';
import { hatchFrame, hatchLeaf } from './hatch';
import { local, RoomCollider, type Room } from './plan';
import { APOTHEM, bayDir, CX, CZ, DOME_H, DOME_R, floorAt, WALL_H, WATER, type Block } from './shape';
import { roomMaterial } from './shell';
import { waterSheet } from './water';

const SIDE = 2 * APOTHEM * Math.tan(Math.PI / 8);
/** Wall tiles are drawn by the shader over whatever lies beneath. */
const GLAZE = 30;
const PLASTER: WallPaint = { layer: L.plaster, tint: hue('#8e9484', 0.95), l2: L.brick, worn: 0.5 };
const TEAL = hue('#2c5f5c', 1.5), DEEP = hue('#1d4247', 1.5), CORAL = hue('#a34e36', 1.25), CREAM = hue('#b3a98c', 1.1), STONE: V3 = [0.98, 0.98, 0.90], VERDIGRIS = hue('#4f8f7e', 0.9);

/** Point where the light that lands in the middle of the floor comes through the dome. */
const HOLE = (() => { const d = BATH_MOOD.sun; let a = 0, b = 14; for (let i = 0; i < 30; i++) { const t = (a + b) / 2, x = 0.35 + d.x * t, y = d.y * t, z = 0.25 + d.z * t; if ((x * x + z * z) / DOME_R ** 2 + (Math.max(0, y - WALL_H) / DOME_H) ** 2 < 1) a = t; else b = t; } return new Vector3(0.35 + d.x * a, d.y * a, 0.25 + d.z * a); })();
const torn = (x: number, y: number, z: number) => { const a = Math.atan2(z - HOLE.z, x - HOLE.x) + (y - HOLE.y) * 0.3, d = Math.hypot(x - HOLE.x, y - HOLE.y, z - HOLE.z); return d - (1.72 + 0.20 * Math.sin(a * 3 + 1) + 0.15 * Math.sin(a * 7 + 2.2) + 0.09 * Math.sin(a * 13)); };
/** Little round panes let into the dome, as bath houses have. */
const PANES: [number, number][] = [];
for (const [n, f, o] of [[10, 0.42, 0.2], [7, 0.74, 0.5], [4, 1.06, 0.1]] as const) for (let i = 0; i < n; i++) PANES.push([((i + o) / n) * Math.PI * 2, f]);
const domeAt = (a: number, f: number, out = 0): V3 => [Math.cos(a) * Math.cos(f) * (DOME_R + out), WALL_H + Math.sin(f) * (DOME_H + out), Math.sin(a) * Math.cos(f) * (DOME_R + out)];
const paneAt = PANES.map(([a, f]) => domeAt(a, f)).filter((p) => torn(...p) > 0.5);
const open = (x: number, y: number, z: number, panes = 0.13) => torn(x, y, z) < 0 || paneAt.some((p) => Math.hypot(p[0] - x, p[1] - y, p[2] - z) < panes);

function dome(b: Builder, cast: ShadowSoup, base: Matrix4, r: Rng) {
  const nu = 112, nv = 34, ids: (number | null)[][] = [];
  b.mat(L.plaster, hue('#6f8a86', 0.95), { l2: L.brick });
  for (let j = 0; j <= nv; j++) {
    const row: (number | null)[] = [];
    for (let i = 0; i <= nu; i++) {
      const a = (i / nu) * Math.PI * 2, f = (j / nv) * (Math.PI / 2 - 0.004), t = torn(...domeAt(a, f)), rib = 0.05 * Math.pow(Math.abs(Math.cos(a * 8)), 14) * smooth(1.35, 1.1, f), p = domeAt(a, f, -rib), n = new Vector3(-p[0] / DOME_R ** 2, -(p[1] - WALL_H) / DOME_H ** 2, -p[2] / DOME_R ** 2).normalize();
      b.p.mix = clamp(0.95 * Math.exp(-Math.max(0, t) / 0.55) + 0.30 * (0.5 + 0.5 * Math.sin(a * 5 + f * 7)) * (0.5 + 0.5 * Math.sin(a * 3 - f * 11)));
      // Painted bands at the foot and round the crown.
      b.tint = f < 0.07 ? CORAL : f < 0.10 ? CREAM : f > 1.30 && f < 1.36 ? CORAL : hue('#6f8a86', 0.95);
      row.push(t < -0.12 ? null : b.v(p[0], p[1], p[2], n.x, n.y, n.z, Math.cos(a) * (Math.PI / 2 - f) * DOME_R, Math.sin(a) * (Math.PI / 2 - f) * DOME_R, 0, 0.55 + 0.45 * smooth(0, 0.3, f)));
    }
    ids.push(row);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [ids[j]![i]!, ids[j + 1]![i]!, ids[j + 1]![i + 1]!, ids[j]![i + 1]!]; if (q.every((v) => v != null)) b.quad(q[0]!, q[3]!, q[2]!, q[1]!); }
  // The torn edge: courses of brick left sticking out, some hanging on by the mortar.
  for (let i = 0; i < 132; i++) {
    const a = (i / 132) * Math.PI * 2; let p: V3 | null = null;
    for (let d = 1.2; d < 2.4 && !p; d += 0.03) { const u = new Vector3(Math.cos(a), 0, Math.sin(a)), n = new Vector3(HOLE.x / DOME_R ** 2, (HOLE.y - WALL_H) / DOME_H ** 2, HOLE.z / DOME_R ** 2).normalize(); u.addScaledVector(n, -u.dot(n)).normalize(); const q = HOLE.clone().addScaledVector(u, d), k = Math.hypot(q.x / DOME_R, (q.y - WALL_H) / DOME_H, q.z / DOME_R); q.set(q.x / k, WALL_H + (q.y - WALL_H) / k, q.z / k); if (torn(q.x, q.y, q.z) > r.f(-0.14, 0.05)) p = [q.x, q.y, q.z]; }
    if (!p) continue;
    b.mat(r.chance(0.72) ? L.brick : L.stone, grey(r.f(0.7, 1.05))).box(r.f(0.20, 0.30), r.f(0.07, 0.10), r.f(0.13, 0.26), { x: p[0], y: p[1] + r.f(-0.03, 0.14), z: p[2], ry: -Math.atan2(p[2], p[0]) + r.j(0.4), rz: r.f(0.2, 0.7), rx: r.j(0.25), bevel: 0.012 });
  }
  // Rods of the old frame, and roots that found the light.
  for (let i = 0; i < 5; i++) { const a = r.f(0, 6.28), e = [HOLE.x + Math.cos(a) * 1.75, HOLE.y - 0.1, HOLE.z + Math.sin(a) * 1.75] as V3; b.mat(L.iron, grey(0.7)).tube([[e[0], e[1] + 0.2, e[2]], [mix(e[0], HOLE.x, 0.35), e[1] + r.j(0.2), mix(e[2], HOLE.z, 0.35)], [mix(e[0], HOLE.x, 0.55), e[1] - r.f(0.05, 0.4), mix(e[2], HOLE.z, 0.5)]], 0.011, 5); }
  for (let i = 0; i < 15; i++) { const a = r.f(0, 6.28), k = 1.78, x = HOLE.x + Math.cos(a) * k, z = HOLE.z + Math.sin(a) * k, l = r.f(0.5, 1.7), y = Math.min(8.6, WALL_H + DOME_H * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / DOME_R ** 2))); b.mat(L.organic, hue('#4a3d2a', 0.8)).tube(Array.from({ length: 8 }, (_, q) => [x + 0.09 * Math.sin(q * 1.1 + i), y - (q / 7) * l, z + 0.09 * Math.cos(q * 0.9 + i * 2)] as V3), (t) => 0.011 * (1 - 0.8 * t), 5); }
  // Panes: thick bottle glass in brass rims, bright with the sky behind them.
  for (const p of paneAt) { const n = new Vector3(-p[0], -(p[1] - WALL_H) * 1.4, -p[2]).normalize(), m = new Matrix4().lookAt(new Vector3(), n, new Vector3(0, 1, 0.01)).setPosition(p[0] + n.x * 0.03, p[1] + n.y * 0.03, p[2] + n.z * 0.03); b.at(m, () => { b.at({ rx: -Math.PI / 2 }, () => { b.mat(L.glass, [0.32, 0.62, 1.1], { em: 0.62 }).lathe([[0, 0.02], [0.07, 0.015], [0.125, 0]], 14); b.mat(L.brass, VERDIGRIS).lathe([[0.12, -0.02], [0.12, 0.03], [0.16, 0.03], [0.175, -0.02]], 16); }); }); }
  // What stops the sun is worked out finer than what is seen.
  const U = 260, V = 74, P = new Float32Array((U + 1) * (V + 1) * 3), I: number[] = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) P.set(domeAt((i / U) * Math.PI * 2, (j / V) * Math.PI * 0.4999, 0.12), (j * (U + 1) + i) * 3);
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const [x, y, z] = domeAt(((i + 0.5) / U) * Math.PI * 2, ((j + 0.5) / V) * Math.PI * 0.4999); if (open(x, y, z)) continue; const a = j * (U + 1) + i; I.push(a, a + 1, a + U + 2, a, a + U + 2, a + U + 1); }
  cast.add(P, P.length / 3, I, I.length, base);
}

function floor(b: Builder) {
  // Rings close together where the ground steps.
  const R = [0, 0.2, 0.30, 0.34, 0.37, 0.40, 0.43, 0.46, 0.49, 0.54, 0.62, 0.8, 1.05, 1.3, 1.55, 1.75, 1.86, 1.93, 1.99, 2.05, 2.11, 2.18, 2.3, 2.6, 2.9, 3.2, 3.5, 3.8, 4.1, 4.4, 4.65, 4.8, 4.86, 4.90, 4.94, 4.98, 5.04, 5.2, 5.6, 6.0, 6.5, 7.2, 7.7], N = 144, ids: number[][] = [];
  b.mat(L.stone);
  for (const r of R) { const row: number[] = []; for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, y = floorAt(x, z), e = 0.03; row.push(b.v(x, y, z, (floorAt(x - e, z) - floorAt(x + e, z)) / (2 * e), 1, (floorAt(x, z - e) - floorAt(x, z + e)) / (2 * e), x, z, 0, r < 0.40 ? 0.35 : 1 - 0.45 * smooth(6.0, 6.6, r))); } ids.push(row); }
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) { if (!j) b.tri(ids[0]![i]!, ids[1]![i + 1]!, ids[1]![i]!); else b.quad(ids[j]![i]!, ids[j]![i + 1]!, ids[j + 1]![i + 1]!, ids[j + 1]![i]!); }
}

const ARCH: Opening = { kind: 'arch', x: 0, y: 0, w: 2.5, h: 3.3, rise: 1.15, depth: 0.95 };
/** One of the eight walls: tiled to shoulder height, plaster above, and a deep arch. */
function bay(k: Kit, deep: boolean, blind = false) {
  const { b } = k, side = (SIDE - ARCH.w) / 2 - 0.10;
  k.wall(SIDE, WALL_H, PLASTER, blind ? [] : [{ ...ARCH, depth: deep ? 2.6 : 0.95 }], { ground: true, eaves: true });
  const panel = (w: number, x: number, z: number) => {
    b.mat(L.plaster, TEAL, { l2: GLAZE }).box(w, 1.72, 0.05, { x, y: 0.86, z: z + 0.015, bevel: 0.006 });
    b.mat(L.plaster, CORAL, { l2: GLAZE }).box(w, 0.105, 0.056, { x, y: 1.775, z: z + 0.018, bevel: 0.006 });
    b.mat(L.plaster, CREAM, { l2: GLAZE }).box(w, 0.42, 0.05, { x, y: 2.04, z: z + 0.015, bevel: 0.006 });
    b.mat(L.stone, STONE).box(w + 0.02, 0.075, 0.13, { x, y: 2.285, z: z + 0.04, bevel: 0.018, grain: 'x' }).box(w + 0.02, 0.16, 0.10, { x, y: 0.10, z: z + 0.03, bevel: 0.02, grain: 'x' });
  };
  if (blind) panel(SIDE - 0.5, 0, 0);
  else {
    for (const s of [-1, 1]) panel(side - 0.12, s * (ARCH.w / 2 + side / 2 + 0.14), 0);
    if (!deep) { b.push({ z: -0.95 }); b.mat(L.plaster, PLASTER.tint, { l2: L.brick, mix: 0.2 }).face([[-1.3, 0, 0], [1.3, 0, 0], [1.3, 3.4, 0], [-1.3, 3.4, 0]], [0, 0, 1], [0.35, 0.35, 0.3, 0.3]); b.mat(L.plaster, DEEP, { l2: GLAZE }).box(2.5, 1.72, 0.05, { y: 0.86, z: 0.02 }); b.mat(L.plaster, CORAL, { l2: GLAZE }).box(2.5, 0.105, 0.056, { y: 1.775, z: 0.022 }); b.pop(); }
    for (const s of [-1, 1]) b.mat(L.plaster, deep ? DEEP : TEAL, { l2: GLAZE }).box(0.05, 1.72, deep ? 2.4 : 0.9, { x: s * 1.235, y: 0.86, z: deep ? -1.28 : -0.5, bevel: 0.006 });
  }
  b.mat(L.stone, STONE).box(SIDE + 0.1, 0.16, 0.34, { y: WALL_H - 0.02, z: 0.10, bevel: 0.03, grain: 'x' }).box(SIDE + 0.05, 0.09, 0.20, { y: WALL_H - 0.16, z: 0.06, bevel: 0.02, grain: 'x' });
}

function column(b: Builder, r: Rng, broken: boolean) {
  const S: V3 = [r.f(0.94, 1.02), r.f(0.96, 1.02), r.f(0.88, 0.94)];
  b.mat(L.stone, S).box(0.86, 0.16, 0.86, { y: 0.10, bevel: 0.03 }).lathe([[0, 0.18], [0.40, 0.18], [0.415, 0.23], [0.39, 0.29], [0.33, 0.31], [0.325, 0.35], [0.35, 0.385], [0.335, 0.42], [0.29, 0.435]], 28);
  // A gentle swell, a collar of coral tile, then a capital like a clump of weed.
  b.lathe([[0.285, 0.43], [0.292, 1.4], [0.288, 2.3], [0.262, 3.35]], 28);
  b.mat(L.plaster, CORAL, { l2: GLAZE }).lathe([[0.300, 1.30], [0.306, 1.31], [0.306, 1.52], [0.300, 1.53]], 28);
  b.mat(L.brass, VERDIGRIS).lathe([[0.262, 3.34], [0.30, 3.35], [0.305, 3.39], [0.27, 3.41]], 24);
  b.mat(L.stone, S);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, up = i % 2 ? 0.36 : 0.52; b.at({ ry: -a }, () => b.surf((u, v) => { const w = (u - 0.5) * 0.17 * (1 - 0.65 * v * v), out = 0.262 + 0.05 * v + 0.13 * Math.pow(v, 3), curl = v > 0.86 ? (v - 0.86) * 0.7 : 0; return [out - Math.abs(w) * 0.5, 3.42 + v * up - curl * 0.6, w]; }, 5, 8, { flip: true })); }
  b.lathe([[0.25, 3.40], [0.27, 3.7], [0.34, 3.98]], 20).box(0.86, 0.13, 0.86, { y: 4.04, bevel: 0.025 }).box(0.74, 0.18, 0.74, { y: 4.18, bevel: 0.03 });
  if (broken) for (let i = 0; i < 7; i++) b.mat(L.stone, S).blob(r.f(0.05, 0.12), r.f(0.04, 0.08), r.f(0.05, 0.12), { x: r.j(0.5), z: 0.45 + r.f(0, 0.4), y: 0.05, seg: 7, lump: 0.2, pow: 0.6 });
}

const at0 = (x: number, z: number) => new Vector3(CX + x, 0, CZ + z);
/** The hall, its bays and what people left in them. */
export async function buildHall(shadows: SunShadows, breathe: () => Promise<void>): Promise<Room> {
  const group = new Group(), r = new Rng(77), props = new PropField(), base = new Matrix4().makeTranslation(CX, 0, CZ), was = new Set(shadows.scene.children);
  const kit = new Kit(new Builder(new Rng(41)), new Builder(new Rng(42)), new Rng(43), props.add), { b, c } = kit, cast = new ShadowSoup(), blocks: Block[] = [], steam: Vector3[] = [], drips: Vector3[] = [];
  const bayAt = (k: number, fn: () => void) => { const [x, z] = bayDir(k); kit.at(new Matrix4().makeRotationY((-k * Math.PI) / 4).setPosition(x * APOTHEM, 0, z * APOTHEM), fn); };
  /** A thing on the floor of a bay, in that bay's own directions. */
  const stand = (k: number, x: number, z: number, rad: number, h: number) => { const [dx, dz] = bayDir(k), a = (-k * Math.PI) / 4; blocks.push([dx * APOTHEM + Math.cos(a) * x + Math.sin(a) * z, dz * APOTHEM - Math.sin(a) * x + Math.cos(a) * z, rad, h]); };
  const spot = (k: number, x: number, y: number, z: number) => { const [dx, dz] = bayDir(k), a = (-k * Math.PI) / 4; return new Vector3(CX + dx * APOTHEM + Math.cos(a) * x + Math.sin(a) * z, y, CZ + dz * APOTHEM - Math.sin(a) * x + Math.cos(a) * z); };
  kit.at(base, () => {
    dome(b, cast, base, r);
    // Ledge between the eight walls and the round dome.
    b.mat(L.stone, STONE); { const n = 64, id: number[][] = [[], []]; for (let i = 0; i <= n; i++) for (const [j, q] of [[0, 6.35], [1, 7.7]] as const) { const a = (i / n) * Math.PI * 2; id[j]!.push(b.v(Math.cos(a) * q, WALL_H + 0.05, Math.sin(a) * q, 0, 1, 0, Math.cos(a) * q, Math.sin(a) * q, 0, 0.6)); } for (let i = 0; i < n; i++) b.quad(id[0]![i]!, id[1]![i]!, id[1]![i + 1]!, id[0]![i + 1]!); }
    for (let k = 0; k < 8; k++) { const a = ((k + 0.5) * Math.PI) / 4, q = APOTHEM / Math.cos(Math.PI / 8) - 0.16; kit.at({ x: Math.sin(a) * q, z: -Math.cos(a) * q, ry: -a, y: 0.02 }, () => column(b, r, k === 3 || k === 6)); blocks.push([Math.sin(a) * q, -Math.cos(a) * q, 0.44, 4.3]); }

    // North: the fountain. Its face is a sculpture of its own; here are the basin and the wall round it.
    bayAt(0, () => {
      bay(kit, false, true);
      b.mat(L.stone, STONE).lathe([[0, 0], [1.02, 0], [1.04, 0.05], [0.98, 0.12], [0.86, 0.16], [0.90, 0.42], [1.0, 0.52], [1.02, 0.60], [0.96, 0.63], [0.86, 0.60], [0.80, 0.46], [0, 0.40]], 44, { z: 0.16 });
      b.mat(L.glass, hue('#3f6f66', 0.7)).lathe([[0, 0.555], [0.86, 0.555]], 40, { z: 0.16 });
      for (const s of [-1, 1]) { b.mat(L.stone, STONE).box(0.34, 2.9, 0.16, { x: s * 1.34, y: 1.45, z: 0.08, bevel: 0.03, grain: 'y' }).box(0.44, 0.14, 0.24, { x: s * 1.34, y: 2.95, z: 0.09, bevel: 0.025 }); b.mat(L.brass, VERDIGRIS).tube([[s * 1.05, 0.6, 0.12], [s * 1.05, 1.5, 0.10], [s * 0.86, 1.85, 0.10], [s * 0.74, 2.0, 0.10]], 0.035, 9); for (const y of [0.9, 1.45]) b.lathe([[0.036, -0.02], [0.052, -0.015], [0.052, 0.015], [0.036, 0.02]], 12, { x: s * 1.05, y, z: 0.11 }); }
      const n = 13; b.mat(L.stone, STONE); for (let i = 0; i < n; i++) { const a = Math.PI * (1 - (i + 0.5) / n), big = i === 6 ? 1.35 : 1; b.box((Math.PI * 1.34) / n - 0.012, 0.30 * big, 0.18, { x: Math.cos(a) * 1.34, y: 3.02 + Math.sin(a) * 0.92, z: 0.09, rz: a - Math.PI / 2, bevel: 0.022 }); }
      kit.put('bucket', { x: 1.35, z: 0.75, ry: 0.7 });
    });
    stand(0, 0, 0.16, 1.04, 0.62); stand(0, 1.35, 0.75, 0.16, 0.3);

    // East: the way on, behind a sluice gate, with the one warm lamp.
    bayAt(2, () => {
      bay(kit, true);
      b.mat(L.stone, grey(0.7)).box(2.5, 0.1, 2.6, { y: -0.02, z: -1.3 }); for (let i = 0; i < 6; i++) b.box(2.5, 0.2, 0.34, { y: -0.12 - i * 0.2, z: -2.75 - i * 0.32, bevel: 0.02 });
      b.mat(L.plaster, grey(0.10)).face([[-1.6, -2, -4.9], [1.6, -2, -4.9], [1.6, 3.5, -4.9], [-1.6, 3.5, -4.9]], [0, 0, 1]); for (const s of [-1, 1]) b.mat(L.plaster, grey(0.42), { l2: L.brick, mix: 0.4 }).face([[s * 1.3, -2, -2.6], [s * 1.3, -2, -4.9], [s * 1.3, 3.4, -4.9], [s * 1.3, 3.4, -2.6]], [-s, 0, 0], [0.5, 0.2, 0.2, 0.5]); b.face([[-1.3, 3.3, -2.6], [1.3, 3.3, -2.6], [1.3, 3.3, -4.9], [-1.3, 3.3, -4.9]], [0, -1, 0]);
      for (const s of [-1, 1]) b.mat(L.iron, grey(0.75)).box(0.09, 3.4, 0.16, { x: s * 1.24, y: 1.7, z: -0.42, bevel: 0.012 });
      b.mat(L.iron, grey(0.85)).tube([[0, 3.72, 0], [0, 3.74, 0.38], [0, 3.66, 0.52]], 0.018, 7); kit.put('lantern', { y: 3.10, z: 0.52, s: 1.35 }); kit.lamp(0, 3.28, 0.62, 1.55, 8.5);
      kit.put('sluiceValve', { x: 1.72, z: 0.32, ry: 0.5 }); b.mat(L.iron, grey(0.6)).tube([[1.72, 0.45, 0.32], [1.72, 0.5, 0.06], [1.72, 2.9, 0.06], [1.2, 3.4, 0.05]], 0.03, 8);
    });
    stand(2, 1.72, 0.32, 0.24, 0.7);

    // South: the stair she came down, a little of the street's light at the top of it.
    bayAt(4, () => {
      bay(kit, true);
      for (let i = 0; i < 11; i++) b.mat(L.stone, grey(0.86)).box(2.5, 0.22, 0.36, { y: 0.02 + i * 0.2, z: -0.95 - i * 0.32, bevel: 0.025, grain: 'x' });
      for (const s of [-1, 1]) b.mat(L.plaster, PLASTER.tint, { l2: L.brick, mix: 0.35 }).face([[s * 1.28, 0, -2.6], [s * 1.28, 0, -4.8], [s * 1.28, 5, -4.8], [s * 1.28, 5, -2.6]], [-s, 0, 0], [0.6, 0.8, 0.8, 0.5]);
      b.mat(L.plaster, [1.7, 1.15, 0.7], { em: 0.30 }).face([[-1.4, 1.9, -4.75], [1.4, 1.9, -4.75], [1.4, 5, -4.75], [-1.4, 5, -4.75]], [0, 0, 1]);
      b.mat(L.iron, grey(0.8)); for (const s of [-1, 1]) b.tube([[s * 1.16, 0.95, -0.5], [s * 1.16, 0.98, -0.95], [s * 1.16, 3.0, -4.2]], 0.02, 7).tube([[s * 1.2, 0.9, -0.6], [s * 1.16, 0.95, -0.6]], 0.012, 5);
      kit.lamp(0, 2.5, -2.2, 0.55, 6);
      kit.put('lanternDead', { x: -1.55, y: 0.05, z: 0.42, rz: 1.4, ry: 0.4 });
    });

    // North-east: somebody's bench. Clogs side by side, towel folded, comb and soap, a tag that was never handed back.
    bayAt(1, () => {
      bay(kit, false);
      b.mat(L.stone, STONE).box(2.2, 0.12, 0.62, { y: 0.50, z: -0.55, bevel: 0.03, grain: 'x' }); for (const x of [-0.8, 0.8]) b.box(0.22, 0.46, 0.5, { x, y: 0.23, z: -0.58, bevel: 0.03 });
      for (const [x, ry] of [[-0.52, 0.12], [-0.36, 0.02]] as const) b.at({ x, y: 0.04, z: 0.02, ry }, () => { b.mat(L.beam, grey(1.25)).box(0.088, 0.022, 0.24, { y: 0.055, bevel: 0.01 }).box(0.08, 0.05, 0.03, { y: 0.024, z: 0.06 }).box(0.08, 0.05, 0.03, { y: 0.024, z: -0.06 }); b.mat(L.organic, hue('#5a3a26')).surf((u, v) => [(u - 0.5) * 0.094, 0.062 + 0.045 * Math.sin(u * Math.PI), 0.03 + v * 0.045], 8, 2); });
      for (let i = 0; i < 4; i++) b.mat(L.canvas, i === 2 ? hue('#a5503a') : hue('#b9ad92')).box(0.40 - i * 0.012, 0.028, 0.27 - i * 0.01, { x: 0.38, y: 0.576 + i * 0.027, z: -0.55, ry: r.j(0.05), bevel: 0.012 });
      b.mat(L.beam, hue('#5a3f28')).box(0.15, 0.007, 0.045, { x: 0.02, y: 0.565, z: -0.44, ry: 0.5 }); for (let i = 0; i < 12; i++) b.box(0.004, 0.006, 0.03, { x: 0.02 + (i - 5.5) * 0.0112, y: 0.565, z: -0.41 - (i - 5.5) * 0.0062, ry: 0.5 });
      b.mat(L.ceramic, hue('#b8b08a')).blob(0.045, 0.022, 0.032, { x: -0.18, y: 0.578, z: -0.44, lump: 0.03, pow: 0.7 });
      b.mat(L.brass, grey(0.9)).cyl(0.026, 0.026, 0.004, 16, { x: 0.66, y: 0.562, z: -0.36 }); b.mat(L.rope).rope([[0.66, 0.566, -0.36], [0.72, 0.565, -0.33], [0.75, 0.563, -0.38], [0.70, 0.563, -0.42], [0.67, 0.566, -0.37]], 0.003, 4);
      b.mat(L.beam, grey(0.8)).box(2.1, 0.09, 0.03, { y: 2.02, z: -0.90 }); for (let i = 0; i < 6; i++) { const x = -0.85 + i * 0.34; b.mat(L.brass, grey(0.85)).tube([[x, 2.03, -0.88], [x, 2.01, -0.82], [x, 2.05, -0.80]], 0.008, 6); if (i !== 2 && i !== 3) { b.cyl(0.03, 0.03, 0.005, 14, { x, y: 1.90, z: -0.862, rx: Math.PI / 2 }); b.rope([[x, 2.0, -0.82], [x, 1.93, -0.86]], 0.003, 4); } }
      c.mat(L.canvas, hue('#a89a7c')).surf((u, v) => [0.0 + (u - 0.5) * 0.5 * (1 - 0.5 * Math.exp(-v * 7)), 2.0 - v * 0.95, -0.80 + 0.04 * Math.sin(u * 15) * (0.4 + v)], 14, 10, { wind: (_, v) => v * 0.12, flip: true, tint: (_, v) => (v > 0.8 && v < 0.9 ? hue('#a5503a') : hue('#a89a7c')) });
    });

    // South-east: jars of oil and salts, and the round hatch behind them. North-west: part of the dome. South-west: a washing place. West: the boiler.
    bayAt(3, () => { bay(kit, false); kit.at({ z: -0.93 }, () => hatchFrame(kit, r)); kit.put('jarSquat', { x: -0.92, z: -0.55, y: 0.04 }); kit.put('jarTall', { x: 0.98, z: -0.62, y: 0.04 }); kit.put('amphora', { x: 1.0, z: 0.05, y: 0.04, rz: 0.12 }); kit.put('basketTall', { x: -1.75, z: 0.42, y: 0.04 }); });
    stand(3, -1.75, 0.42, 0.3, 0.6); stand(3, 1.0, 0.05, 0.2, 0.7);
    bayAt(7, () => {
      bay(kit, false);
      for (let i = 0; i < 90; i++) { const q = Math.sqrt(r.next()), a = r.f(0, 6.28), x = 0.1 + Math.cos(a) * q * 1.35, z = 0.15 + Math.sin(a) * q * 0.95, h = 0.62 * Math.pow(1 - q, 0.8), big = r.f(0.5, 1.25); b.mat(r.chance(0.6) ? L.brick : L.stone, grey(r.f(0.68, 1.02)), { l2: L.plaster, mix: r.chance(0.3) ? 0.5 : 0 }); if (r.chance(0.7)) b.box(0.26 * big, 0.10 * big, 0.17 * big, { x, y: h * r.f(0.55, 1) + 0.05, z, rx: r.j(0.7), ry: r.f(0, 6.28), rz: r.j(0.6), bevel: 0.014 }); else b.blob(0.13 * big, 0.10 * big, 0.12 * big, { x, y: h * 0.8 + 0.04, z, lump: 0.22, seg: 8, pow: 0.55, ry: r.f(0, 6) }); }
      b.mat(L.plaster, hue('#6f8a86', 0.95), { l2: L.brick, mix: 0.3 }).at({ x: -0.25, y: 0.62, z: 0.2, rx: -0.9, rz: 0.35 }, () => b.surf((u, v) => [(u - 0.5) * (1.1 - 0.2 * Math.sin(v * 9)), 0.05 * Math.cos((u - 0.5) * 2), (v - 0.5) * (0.8 + 0.12 * Math.sin(u * 11))], 10, 8, { flip: true })).box(0.95, 0.11, 0.7, { x: -0.25, y: 0.56, z: 0.18, rx: -0.9, rz: 0.35, bevel: 0.03 });
    });
    stand(7, 0.1, 0.2, 1.05, 0.7); stand(7, -0.7, 0.35, 0.7, 0.5); stand(7, 0.9, 0.3, 0.6, 0.5);
    bayAt(5, () => {
      bay(kit, false);
      b.mat(L.stone, STONE).lathe([[0, 0], [0.30, 0], [0.31, 0.06], [0.22, 0.12], [0.20, 0.42], [0.30, 0.55], [0.46, 0.66], [0.47, 0.74], [0.42, 0.75], [0.36, 0.64], [0, 0.56]], 30, { z: -0.42, y: 0.03 }); b.mat(L.glass, hue('#3f6f66', 0.7)).lathe([[0, 0.70], [0.40, 0.70]], 26, { z: -0.42, y: 0.03 });
      b.mat(L.brass, grey(0.85)).tube([[0, 1.35, -0.92], [0, 1.36, -0.76], [0, 1.30, -0.68], [0, 1.20, -0.66]], 0.022, 9).cyl(0.045, 0.045, 0.03, 16, { y: 1.35, z: -0.93, rx: Math.PI / 2 }).tube(ring(0.05, 0, 12).map(([x, , z]) => [x, 1.44, -0.80 + z] as V3), 0.007, 6);
      kit.put('bucket', { x: 0.72, z: -0.15, y: 0.04, ry: 1 }); kit.put('stool', { x: -0.78, z: -0.05, y: 0.04, ry: 0.4 }); b.mat(L.canvas, hue('#a08e6c')).blob(0.17, 0.06, 0.13, { x: -0.78, y: 0.50, z: -0.05, lump: 0.2 });
    });
    stand(5, 0, -0.42, 0.5, 0.8); stand(5, 0.72, -0.15, 0.17, 0.3); stand(5, -0.78, -0.05, 0.22, 0.5);
    bayAt(6, () => {
      bay(kit, false);
      b.mat(L.brass, [0.86, 0.80, 0.70]).lathe([[0, 0.24], [0.60, 0.24], [0.66, 0.30], [0.66, 1.55], [0.60, 1.72], [0.42, 1.92], [0.16, 2.02], [0.15, 2.12], [0, 2.12]], 36, { z: -0.28 });
      for (const y of [0.52, 1.02, 1.5]) { b.mat(L.iron, grey(0.8)).lathe([[0.66, y - 0.035], [0.685, y - 0.03], [0.685, y + 0.03], [0.66, y + 0.035]], 36, { z: -0.28 }); for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; b.blob(0.012, 0.012, 0.012, { x: Math.cos(a) * 0.688, y, z: -0.28 + Math.sin(a) * 0.688, seg: 6, lump: 0 }); } }
      for (const s of [-1, 1]) b.mat(L.stone, grey(0.9)).box(0.26, 0.26, 0.9, { x: s * 0.42, y: 0.15, z: -0.28, bevel: 0.03 });
      b.mat(L.brass, VERDIGRIS).tube([[0, 2.1, -0.28], [0, 2.5, -0.28], [0.12, 2.66, -0.28], [1.05, 2.72, -0.28], [1.18, 2.60, -0.24], [1.18, 0.35, -0.2], [1.3, 0.2, 0.05], [2.35, 0.2, 0.12]], 0.05, 12).tube([[-0.62, 1.2, -0.1], [-1.0, 1.2, 0.06], [-1.10, 1.1, 0.08], [-1.10, 0.1, 0.08]], 0.036, 10);
      for (const p of [[0, 2.42, -0.28], [1.18, 1.5, -0.22], [1.18, 0.55, -0.205]] as V3[]) b.lathe([[0.05, -0.03], [0.082, -0.028], [0.082, 0.028], [0.05, 0.03]], 16, { x: p[0], y: p[1], z: p[2] });
      b.mat(L.iron, hue('#7d3a2a')).tube(ring(0.15, 0, 20).map(([x, , z]) => [-1.10 + x, 1.32 + z, 0.20] as V3), 0.014, 7); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI; b.beam([-1.10 + Math.cos(a) * 0.15, 1.32 + Math.sin(a) * 0.15, 0.20], [-1.10 - Math.cos(a) * 0.15, 1.32 - Math.sin(a) * 0.15, 0.20], 0.016); }
      b.mat(L.glass, [1.5, 1.45, 1.3]).cyl(0.085, 0.085, 0.02, 20, { x: 0.05, y: 1.28, z: 0.375, rx: Math.PI / 2 }); b.mat(L.brass, grey(1)).lathe([[0.083, 0], [0.083, 0.03], [0.105, 0.03], [0.11, 0]], 20, { x: 0.05, y: 1.28, z: 0.375, rx: Math.PI / 2 }); b.mat(L.iron, hue('#8d2f20')).beam([0.05, 1.28, 0.402], [0.10, 1.33, 0.402], 0.007);
      kit.put('tileStack', { x: -1.75, z: 0.45, y: 0.04, ry: 0.4 });
    });
    stand(6, 0, -0.28, 0.72, 2.1); stand(6, -1.75, 0.45, 0.25, 0.3); steam.push(spot(6, 1.2, 2.55, -0.2), spot(6, -1.1, 0.25, 0.15), spot(6, 0.55, 1.95, -0.15));

    // Loose pieces of the dome lying where they fell, in and out of the water.
    for (let i = 0; i < 70; i++) { const a = r.f(0, 6.28), q = r.f(1.4, 5.9), x = Math.cos(a) * q - 0.6, z = Math.sin(a) * q - 0.5, y = floorAt(x, z), s = r.f(0.35, 1); b.mat(r.chance(0.6) ? L.brick : L.stone, grey(r.f(0.7, 1))); if (r.chance(0.6)) b.box(0.13 * s, 0.07 * s, 0.10 * s, { x, y: y + 0.02 * s, z, ry: r.f(0, 6), rz: r.j(0.3), bevel: 0.010 }); else b.blob(0.05 * s, 0.035 * s, 0.05 * s, { x, y: y + 0.015, z, seg: 6, lump: 0.25, pow: 0.6 }); }
    // Weed hanging from the cornice where the high tides reach it, and chains that held the lamps.
    for (let i = 0; i < 26; i++) { const a = r.f(0, 6.28), k = Math.round(a / (Math.PI / 4)), off = a - k * (Math.PI / 4), q = (APOTHEM - 0.13) / Math.cos(off), l = r.f(0.25, 0.8); c.mat(L.organic, hue('#46532c', 0.7)).surf((u, v) => { const s = (u - 0.5) * 0.05 * (1 - v * 0.7) + 0.02 * Math.sin(v * 6 + i); return [Math.sin(a) * q + Math.cos(a) * s, WALL_H - 0.08 - v * l, -Math.cos(a) * q + Math.sin(a) * s]; }, 2, 7, { wind: (_, v) => v * 0.12 }); }
    for (const [x, z, l] of [[2.6, 1.8, 2.4], [-1.8, 3.0, 3.1], [3.0, -2.2, 1.6]] as const) { const y = WALL_H + DOME_H * Math.sqrt(1 - (x * x + z * z) / DOME_R ** 2); b.mat(L.iron, grey(0.6)); for (let i = 0; i < l / 0.055; i++) b.at({ x, y: y - i * 0.055, z, ry: (i % 2) * 1.571 }, () => b.tube([[0, 0.034, 0], [0.013, 0.02, 0], [0.013, -0.02, 0], [0, -0.034, 0], [-0.013, -0.02, 0], [-0.013, 0.02, 0], [0, 0.034, 0]], 0.0038, 4, { caps: false })); if (l > 2) { b.mat(L.brass, VERDIGRIS).tube(ring(0.42, y - l - 0.35, 28).map(([a, h, e]) => [x + a, h, z + e] as V3), 0.02, 7); for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283; b.rope(hang([x, y - l, z], [x + Math.cos(a) * 0.42, y - l - 0.35, z + Math.sin(a) * 0.42], 0, 2), 0.006, 4); } for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.4; if (i !== 2) b.mat(L.glass, [0.8, 0.85, 0.8]).lathe([[0, -0.10], [0.03, -0.09], [0.045, 0], [0.04, 0.03]], 10, { x: x + Math.cos(a) * 0.42, y: y - l - 0.35, z: z + Math.sin(a) * 0.42 }); } } }
  });
  await breathe();
  const solid = roomMaterial('bath'), ground = new Builder(new Rng(9)), put = (q: Builder, m: ReturnType<typeof roomMaterial>) => { const mesh = new Mesh(q.build(), m); mesh.matrixAutoUpdate = false; group.add(mesh); return mesh; };
  ground.at(base, () => floor(ground));
  put(b, solid); put(ground, roomMaterial('bathfloor')); put(c, roomMaterial('cloth'));
  b.appendTo(cast); ground.appendTo(cast);
  // A shell round it all, so that no light creeps in at the joints.
  { const n = 48, P: number[] = [], I: number[] = []; for (let i = 0; i <= n; i++) { const a = (i / n) * 6.28319; for (const [q, y] of [[7.05, WALL_H + 0.02], [12, WALL_H + 0.02], [12, -3]] as V2[]) P.push(CX + Math.cos(a) * q, y, CZ + Math.sin(a) * q); } for (let i = 0; i < n; i++) for (const j of [0, 1]) { const a = i * 3 + j; I.push(a, a + 1, a + 4, a, a + 4, a + 3); } cast.add(P, P.length / 3, I, I.length); }
  await breathe();
  await props.build(group, solid, () => cast, { add() {} } as unknown as Collider);
  shadows.add(cast.build()); shadows.add(c.build(), clothCaster());

  // The gate: planks in an iron frame, lifted by the valve once the hall is quiet.
  const g = new Builder(new Rng(12)), G = new Matrix4().makeRotationY(-Math.PI / 2).setPosition(CX + APOTHEM + 0.42, 0.02, CZ);
  for (let i = 0; i < 9; i++) g.mat(L.planks, grey(r.f(0.55, 0.75))).box(0.262, 3.2, 0.07, { x: -1.08 + i * 0.27, y: 1.6, bevel: 0.012, grain: 'y' });
  for (const y of [0.25, 1.5, 2.8]) { g.mat(L.iron, grey(0.8)).box(2.44, 0.13, 0.03, { y, z: 0.05, bevel: 0.008 }); for (let i = 0; i < 9; i++) g.blob(0.018, 0.018, 0.014, { x: -1.08 + i * 0.27, y, z: 0.07, seg: 6, lump: 0 }); }
  g.mat(L.brass, VERDIGRIS).tube(ring(0.20, 0, 22).map(([x, , z]) => [x, 1.5 + z, 0.10] as V3), 0.02, 8);
  const geo = g.build(), mesh = new Mesh(geo, solid), gc = shadows.add(geo); for (const m of [mesh, gc]) { m.matrixAutoUpdate = false; m.frustumCulled = false; } group.add(mesh);
  const gate = { mesh, cast: gc, open: (k: number) => { const m = G.clone(); m.elements[13]! += 2.75 * smooth(0, 1, k); mesh.matrix.copy(m); mesh.matrixWorldNeedsUpdate = true; gc.matrixWorld.copy(m); gc.matrix.copy(m); } }; gate.open(0);

  const [hx, hz] = bayDir(3), hatch = { at: at0(hx * (APOTHEM - 0.55), hz * (APOTHEM - 0.55)), facing: (-3 * Math.PI) / 4, set: hatchLeaf(shadows, group, base.clone().multiply(new Matrix4().makeRotationY((-3 * Math.PI) / 4).setPosition(hx * APOTHEM, 0, hz * APOTHEM)).multiply(new Matrix4().makeTranslation(0, 0, -0.93))) };
  const at = (x: number, z: number, y = 0) => new Vector3(CX + x, y, CZ + z);
  for (const [x, z] of [[1.9, 3.2], [-3.3, 1.6], [3.4, -1.4], [-2.2, -3.6], [HOLE.x + 1.6, HOLE.z + 1.2]] as const) drips.push(at(x, z, WALL_H + DOME_H * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / DOME_R ** 2)) - 0.1));
  const casters = shadows.scene.children.filter((o) => !was.has(o)) as Mesh[];
  const sheet = waterSheet(floorAt, 6.9, 6.9); sheet.visible = false; group.add(sheet);
  const walls = (x: number, z: number) => { let d = 9; for (let k = 0; k < 8; k++) { const [a, c] = bayDir(k); d = Math.min(d, APOTHEM - (x * a + z * c)); } return d; }, east = -Math.PI / 2;
  return {
    id: 'hall', group, casters, props, lamps: kit.lamps, steam, drips, gate: gate.open, hatch, exit: at(APOTHEM - 0.9, 0), door: at(0, APOTHEM - 1.5), facing: Math.PI, triangles: b.triangleCount + ground.triangleCount, mood: BATH_MOOD, exposure: 1.25, min: new Vector3(CX - 12, -2, CZ - 12), max: new Vector3(CX + 12, 10, CZ + 12),
    collider: new RoomCollider({ walls, floor: floorAt, roof: (x, z) => WALL_H + DOME_H * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / DOME_R ** 2)), blocks, lit: (x, y, z) => torn(x, y, z) < 0.05, door: { x: 0, z: APOTHEM, out: [0, 1], stair: true }, pits: [{ x: 0, z: 0, covered: true }] }),
    mosaic: [0, 0, 0], water: { level: WATER, high: WATER, low: WATER, surface: sheet }, opens: 'won', haunts: [{ kind: 'tileback', at: at(0, 0), yaw: Math.PI * 0.12 }], fixtures: [],
    nooks: [{ at: spot(1, 0.05, 0.565, -0.55), yaw: 0 }, { at: local(4.0, 3.2, 0.04), yaw: 1 }, { at: spot(5, 1.0, 0.04, 0.35), yaw: east }, { at: spot(3, -1.15, 0.05, 0.75), yaw: 2, big: true }, { at: spot(6, 1.9, 0.04, 0.6), yaw: 0.4, big: true }],
    call: { open() {}, sound() {}, noise() {}, say() {}, level() {}, rest() {} }, dispose: [() => { for (const m of casters) { shadows.scene.remove(m); m.geometry.dispose(); } group.traverse((o) => { const m = o as Mesh; if (m.isMesh) m.geometry.dispose(); }); }],
  };
}
