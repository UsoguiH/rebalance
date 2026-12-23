import { grey, hue, type V3 } from '../../assets/builder';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { inRect, local } from '../plan';
import { column, OCHRE, Shell, STONE, TEAL, TILED } from '../shell';

const HX = 5.7, HZ = 6.0, H = 4.4;
const wob = (x: number, z: number) => Math.sin(x * 1.3 + z * 0.8) * 0.5 + Math.sin(x * 0.7 - z * 1.9 + 1.3) * 0.5;
const floor = (x: number, z: number) => 0.015 - (Math.hypot(x, z) > 3.4 ? 0.15 * Math.max(0, wob(x * 0.9, z * 0.8) - 0.4) : 0.02 * Math.max(0, wob(x, z)));
const PIC = ['#c9b98f', '#1f4a4e', '#8d3e26', '#5d7a74', '#b98a3a', '#e0d6bb'];

/** Where the floors were made. The last one is still on its easel, half finished, and the one who was finishing it is still at work. */
export async function buildWorks(seed: number, shadows: SunShadows, breathe: () => Promise<void>) {
  const S = new Shell('works', seed, shadows), { b, r, kit } = S, A = Shell.ARCH, side = r.pick([1, -1]);
  S.holes.push({ x: side * 1.2, y: H, z: -0.8, r: 1.55 }, { x: -side * 3.4, y: H, z: 3.0, r: 0.7, turn: 1 });
  S.side(0, HZ, Math.PI, () => S.wall(HX * 2, H, TILED, [A])); S.entry(0, HZ, Math.PI); S.side(0, -HZ, 0, () => S.wall(HX * 2, H, TILED, [A])); S.way(0, -HZ, 0);
  // One wall is the picture: the harbour at low water, set piece by piece, stopping where the hand stopped.
  S.side(side * HX, 0, -side * Math.PI / 2, () => {
    S.wall(HZ * 2, H, { ...TILED, to: 0.75, high: TEAL }); b.mat(L.stone, STONE).box(6.6, 0.12, 0.16, { y: 3.42, z: 0.06, bevel: 0.03, grain: 'x' }).box(6.6, 0.12, 0.16, { y: 0.92, z: 0.06, bevel: 0.03, grain: 'x' }); for (const x of [-3.24, 3.24]) b.box(0.12, 2.4, 0.16, { x, y: 2.17, z: 0.06, bevel: 0.03 }); b.mat(L.plaster, hue('#a39a80')).box(6.4, 2.4, 0.04, { y: 2.17, z: 0.02 });
    const q = 0.066, pick = (x: number, y: number): number => { const sun = Math.hypot(x + 0.9, y - 1.55); if (sun < 0.42) return 4; if (sun < 0.50) return 2; const hill = 1.05 + 0.22 * Math.sin(x * 1.4 + 1) + 0.10 * Math.sin(x * 3.7); const w = 0.14 * Math.sin(x * 5 + y * 3) + y; if (y > hill) return Math.sin(y * 13 + Math.sin(x * 2) * 1.4) > 0.55 ? 5 : 0; if (Math.abs(x - 1.35) < 0.10 && y > 0.45) return 2; if (Math.abs(x - 1.35) < 0.42 && y < 0.62 && y > 0.40 + 0.35 * (x - 1.35) ** 2) return 2; if (x > 1.36 && x < 1.95 && y > 0.7 && y < 0.7 + (1.95 - x) * 1.1) return 5; return Math.sin(w * 26) > 0.35 ? 0 : Math.sin(w * 26) > -0.3 ? 3 : 1; };
    for (let j = 0; j < 35; j++) for (let i = 0; i < 95; i++) { const x = -3.12 + i * q, y = j * q, edge = 1.35 + 0.55 * Math.sin(y * 2.4 + 1) + 0.25 * Math.sin(y * 7); if (x > edge || (x > edge - 0.5 && r.chance(0.35)) || r.chance(0.02)) continue; b.mat(L.ceramic, hue(PIC[pick(x, y)]!, r.f(0.85, 1.2))).face([[x, y + 1.02, 0.047], [x + q * 0.88, y + 1.02, 0.047], [x + q * 0.88, y + 1.02 + q * 0.88, 0.047], [x, y + 1.02 + q * 0.88, 0.047]], [r.j(0.09), r.j(0.09), 1]); }
    // Drawn in red chalk where the stones have not reached.
    b.mat(L.dirt, hue('#8d3e26')); for (const pts of [[[1.7, 1.55], [2.3, 1.75], [2.9, 1.65]], [[1.9, 2.3], [2.5, 2.45], [3.0, 2.38]], [[2.2, 1.2], [2.6, 1.3], [3.0, 1.22]]] as [number, number][][]) b.tube(pts.map(([x, y]) => [x, y + 0.2, 0.046] as V3), 0.007, 4);
    // The scaffold: two trestles and a plank, a pot of mortar, a trowel standing in it.
    for (const x of [1.3, 3.0]) { for (const z of [0.35, 0.95]) b.mat(L.beam, grey(0.75)).beam([x, 0, z], [x, 1.02, z], 0.07); b.beam([x, 1.0, 0.3], [x, 1.0, 1.0], 0.07); } for (const z of [0.45, 0.70, 0.92]) b.mat(L.planks, grey(0.85)).box(2.4, 0.04, 0.23, { x: 2.15, y: 1.06, z, bevel: 0.008, grain: 'x' }); kit.put('bucket', { x: 1.6, y: 1.08, z: 0.62 }); b.mat(L.beam, grey(0.9)).beam([1.62, 1.28, 0.62], [1.70, 1.50, 0.66], 0.022); b.mat(L.iron, grey(0.9)).box(0.09, 0.14, 0.004, { x: 1.60, y: 1.24, z: 0.62, rz: -0.35 });
  }); const zs = side > 0 ? 1 : -1; for (const x of [1.3, 1.75, 2.2, 2.65, 3.0]) for (const z of [0.38, 0.85]) S.block(side * (HX - z), zs * x, 0.26, 1.1);
  // The other wall: bins of cut stone by colour, sacks, tiles in stacks, a bench with a vice.
  S.side(-side * HX, 0, side * Math.PI / 2, () => {
    S.wall(HZ * 2, H, { ...TILED, band: OCHRE }); for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const x = -2.6 + i * 0.66, y = 0.05 + j * 0.62, t = PIC[(i + j * 2) % 6]!; b.mat(L.planks, grey(0.7)); for (const [w, h, d, a, u, z] of [[0.64, 0.42, 0.03, 0, 0.21, 0.56], [0.03, 0.55, 0.55, -0.31, 0.275, 0.29], [0.03, 0.55, 0.55, 0.31, 0.275, 0.29], [0.64, 0.03, 0.55, 0, 0.02, 0.29]] as const) b.box(w, h, d, { x: x + a, y: y + u, z, bevel: 0.006 }); b.mat(L.ceramic, hue(t, 0.7)).box(0.58, 0.06, 0.48, { x, y: y + 0.29, z: 0.30 }); for (let k = 0; k < 30; k++) b.mat(L.ceramic, hue(t, r.f(0.8, 1.25))).box(0.042, 0.03, 0.042, { x: x + r.j(0.27), y: y + 0.33 + r.f(0, 0.04), z: 0.30 + r.j(0.21), rx: r.j(0.8), ry: r.f(0, 3), rz: r.j(0.8), bevel: 0.004 }); }
  }); for (let i = 0; i < 9; i++) S.block(-side * (HX - 0.30), zs * -(-2.7 + i * 0.42), 0.36, 1.3);
  for (const [x, z] of [[-3.3, -3.6], [3.3, -3.6], [-3.3, 3.6], [3.3, 3.6]] as const) { kit.at({ x, z, y: 0.02 }, () => column(b, r, r.chance(0.4), H - 0.05, TEAL)); S.block(x, z, 0.44, 9); }
  // In the middle of the floor lies a finished round of rings, and there is something wrong with the last stone.
  kit.put('tileStack', { x: side * 4.9, z: -4.8 }); S.block(side * 4.9, -4.8, 0.3, 0.6); kit.put('tileStack', { x: side * 4.4, z: -5.2, ry: 0.6 }); S.block(side * 4.4, -5.2, 0.3, 0.6); kit.put('sackPile', { x: -side * 4.6, z: 4.7 }); S.block(-side * 4.6, 4.7, 0.62, 0.5); kit.put('stool', { x: side * 3.8, z: zs * 0.75 * side * side }); S.block(side * 3.8, zs * 0.75, 0.22, 0.4);
  b.at({ x: side * 3.8, y: 0.45, z: zs * 0.75, ry: 0.4 }, () => { b.mat(L.canvas, hue('#6c6a58')).box(0.20, 0.05, 0.13, { y: 0.03, bevel: 0.02 }); b.mat(L.brass, [1.1, 1.05, 0.9]); for (const x of [-0.035, 0.035]) b.tube(Array.from({ length: 11 }, (_, k) => { const a = (k / 10) * 6.283; return [x + Math.cos(a) * 0.026, 0.062, 0.02 + Math.sin(a) * 0.024] as V3; }), 0.003, 5); });
  S.lamp(side * 3.4, 2.5, zs * 2.2, 1.3, 7, 1.2); S.chain(side * 3.4, zs * 2.2, H - 0.05, 1.45); S.lamp(-side * 3.1, 2.65, -1.0, 0.9, 6.5); S.chain(-side * 3.1, -1.0, H - 0.05, 1.3); S.ceiling(HX, HZ, H, 1.45); S.heap(side * 1.2, -4.0, 0.7, 0.45, 0.22, 26); S.rubble(70, (q) => [q.j(HX - 0.6), q.j(HZ - 0.6)], floor); S.weed(14, (q) => ({ x: q.j(HX - 0.3), y: H - 0.16, z: -HZ + 0.14, yaw: 0 }));
  S.nook(-side * 4.9, 0.04, -4.9, 0.8, true); S.nook(side * 4.7, 0.04, 4.9, 2, true); S.nook(-side * 2.3, 0.04, 5.3, 0.4); S.steam.push(local(-side * 1.5, 1.2, 0)); S.haunt('setter', 0, 0, Math.PI * 0.12);
  return S.finish({ walls: (x, z) => inRect(x, z, HX, HZ), roof: () => H, floor, pits: [{ x: 0, z: 0, covered: true }] }, { hx: HX, hz: HZ, h: H, top: H + 0.6, mosaic: [0, 0, 0], water: -0.05, opens: 'won', stand: [0, HZ - 1.2, Math.PI] }, breathe);
}
