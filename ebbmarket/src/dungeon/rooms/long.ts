import { Color, Vector3, Vector4 } from 'three';
import { grey, hue } from '../../assets/builder';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { inRect, local } from '../plan';
import { column, CORAL, CREAM, DEEP, GLAZE, OCHRE, Shell, STONE, TEAL, TILED, VERDIGRIS } from '../shell';

const HX = 4.6, HZ = 8.2, H = 3.7, RISE = 2.7, PX = 1.95, Z0 = -5.0, Z1 = 4.6, BZ = -0.4, BW = 0.68;
const pool = (x: number, z: number) => Math.min(PX - Math.abs(x), z - Z0, Z1 - z);
const wob = (x: number, z: number) => Math.sin(x * 1.3 + z * 0.8) * 0.5 + Math.sin(x * 0.7 - z * 1.9 + 1.3) * 0.5;
export const floor = (x: number, z: number) => { const d = pool(x, z); if (d > 0) return d < 0.05 ? 0.07 - d * 24 : -1.13; return d > -0.22 ? 0.07 : 0.018 - 0.16 * Math.max(0, wob(x * 0.9, z * 0.7) - 0.35); };

/** The Long Bath: a deep pool under a barrel vault, one stone plank across it, and something that lives in it. */
export async function buildLong(seed: number, shadows: SunShadows, breathe: () => Promise<void>) {
  const S = new Shell('long', seed, shadows), { b, r, kit } = S, roofY = (x: number) => H + RISE * Math.sqrt(1 - (x / HX) ** 2), side = r.chance(0.5) ? 1 : -1;
  S.holes.push({ x: 1.3 * side, y: roofY(1.3), z: 1.6 + r.j(0.5), r: 1.35 }, { x: -1.7 * side, y: roofY(1.7), z: -3.7 + r.j(0.4), r: 1.05, turn: 2 });
  const A = Shell.ARCH;
  S.side(0, HZ, Math.PI, () => S.wall(HX * 2, H, TILED, [A], false)); S.entry(0, HZ, Math.PI);
  S.side(0, -HZ, 0, () => {
    S.wall(HX * 2, H, TILED, [A], false);
    // Over the way on, a great scallop shell in the wall, with a lamp's light coming up into it.
    b.at({ y: H + 0.02, z: 0.06 }, () => { for (let i = 0; i < 13; i++) { const a = Math.PI * (0.04 + 0.92 * (i + 0.5) / 13), w = 0.115; b.mat(L.plaster, i % 2 ? CREAM : hue('#8fa79a', 1.1), { l2: L.stone, mix: 0.25 }).surf((u, v) => { const s = 0.28 + v * 1.98, x = (u - 0.5) * 2 * w * s, k = 0.16 * Math.sin(Math.PI * u) * (0.3 + v) + 0.10 * v * v; return [-Math.cos(a) * s + Math.sin(a) * x, Math.sin(a) * s * 0.98 + Math.cos(a) * x, k]; }, 8, 12, { flip: true }); } b.mat(L.stone, STONE).lathe([[0, 0.16], [0.22, 0.12], [0.32, 0], [0.32, -0.05]], 24, { rx: Math.PI / 2 }); });
  }); S.way(0, -HZ, 0);
  const bench = (z: number, yaw: number, s: number) => S.side(s * HX, z, yaw, () => { b.mat(L.stone, STONE).box(2.0, 0.12, 0.58, { y: 0.50, z: 0.36, bevel: 0.03, grain: 'x' }); for (const x of [-0.75, 0.75]) b.box(0.22, 0.46, 0.46, { x, y: 0.23, z: 0.34, bevel: 0.03 }); });
  for (const s of [-1, 1]) {
    const yaw = -s * Math.PI / 2; S.side(s * HX, 0, yaw, () => { S.wall(HZ * 2, H, s === side ? { ...TILED, low: DEEP, band: OCHRE } : TILED, s === side ? [{ kind: 'arch', x: -2.2, y: 0, w: 1.7, h: 2.5, rise: 0.8, depth: 0.8 }] : []); if (s === side) S.recess(-2.2, 1.7, 2.5, 0.8, TEAL); });
    for (const z of [-4.75, -2.7, 1.9, 4.2]) { kit.at({ x: s * 2.42, z, y: 0.03 }, () => column(b, r, r.chance(0.25), roofY(2.42) - 0.35, s === side ? OCHRE : CORAL)); S.block(s * 2.42, z, 0.44, 6); }
    bench(-6.6, yaw, s); S.block(s * (HX - 0.36), -6.6, 0.36, 0.6); S.block(s * (HX - 0.36), -7.2, 0.36, 0.6); S.block(s * (HX - 0.36), -6.0, 0.36, 0.6);
  }
  S.hatch(-side * HX, 0.75, side * Math.PI / 2);
  // The pool: tiled sides, a mosaic lip, brass rungs, and a stone plank from side to side.
  for (const s of [-1, 1]) { b.mat(L.plaster, TEAL, { l2: GLAZE }).box(0.05, 1.2, Z1 - Z0, { x: s * PX, y: -0.56, z: (Z0 + Z1) / 2 }); b.mat(L.plaster, CORAL, { l2: GLAZE }).box(0.056, 0.105, Z1 - Z0, { x: s * (PX - 0.003), y: -0.03, z: (Z0 + Z1) / 2 }); b.mat(L.stone, STONE).box(0.24, 0.09, Z1 - Z0 + 0.4, { x: s * (PX + 0.10), y: 0.055, z: (Z0 + Z1) / 2, bevel: 0.025, grain: 'z' }); }
  for (const [z, q] of [[Z0, -1], [Z1, 1]] as const) { b.mat(L.plaster, TEAL, { l2: GLAZE }).box(PX * 2, 1.2, 0.05, { y: -0.56, z }); b.mat(L.stone, STONE).box(PX * 2 + 0.4, 0.09, 0.24, { y: 0.055, z: z + q * 0.10, bevel: 0.025, grain: 'x' }); }
  b.mat(L.stone, STONE).box(PX * 2 + 0.5, 0.16, BW * 2, { y: 0.075, z: BZ, bevel: 0.035, grain: 'x' }); for (const x of [-0.9, 0.9]) b.box(0.3, 1.2, BW * 1.7, { x, y: -0.6, z: BZ, bevel: 0.03 });
  for (const [x, z] of [[PX * side, 3.4]] as const) for (const q of [-0.22, 0.22]) b.mat(L.brass, VERDIGRIS).tube([[x + 0.22 * side, 0.08, z + q], [x + 0.16 * side, 0.62, z + q], [x - 0.02 * side, 0.70, z + q], [x - 0.10 * side, 0.55, z + q], [x - 0.10 * side, -0.9, z + q]], 0.02, 9); for (let i = 0; i < 4; i++) b.tube([[PX * side - 0.10 * side, -0.15 - i * 0.22, 3.18], [PX * side - 0.10 * side, -0.15 - i * 0.22, 3.62]], 0.016, 7);
  // Somebody's afternoon: two towels, a pair of clogs too small for anyone here, and a toy boat with its string still tied to the rail.
  { const x = -side * (HX - 0.36); for (let i = 0; i < 4; i++) b.mat(L.canvas, i === 2 ? hue('#a5503a') : hue('#b9ad92')).box(0.27 - i * 0.01, 0.028, 0.40 - i * 0.012, { x, y: 0.576 + i * 0.027, z: -6.2, ry: r.j(0.05), bevel: 0.012 }); }
  b.at({ x: PX * side - 0.52 * side, y: -0.075, z: 2.9, ry: 0.7, rz: 0.10 }, () => { b.mat(L.paintwood, hue('#a34e36', 1.2)).surf((u, v) => { const q = (v - 0.5) * 2, w = 0.075 * (1 - q * q) ** 0.6; return [Math.cos(Math.PI * u) * w, 0.05 - Math.sin(Math.PI * u) * 0.055 * (1 - q ** 4), q * 0.19]; }, 10, 12); b.mat(L.beam, grey(1.1)).box(0.10, 0.006, 0.28, { y: 0.045 }).beam([0, 0.04, 0.02], [0, 0.27, 0.02], 0.008); b.mat(L.canvas, hue('#c9bfa2')).face([[0.002, 0.08, 0.01], [0.002, 0.08, -0.13], [0.002, 0.25, 0.01]], [1, 0, 0]).face([[-0.002, 0.08, 0.01], [-0.002, 0.25, 0.01], [-0.002, 0.08, -0.13]], [-1, 0, 0]); });
  kit.put('bucket', { x: -side * 3.9, z: 5.6, y: 0.02 }); kit.put('basketTall', { x: side * 4.0, z: 6.6, y: 0.02 }); S.block(-side * 3.9, 5.6, 0.17, 0.3); S.block(side * 4.0, 6.6, 0.3, 0.6); kit.put('stool', { x: -side * 4.05, z: 3.0, y: 0.02 }); S.block(-side * 4.05, 3.0, 0.22, 0.5); kit.put('jarTall', { x: side * 4.1, z: -4.4, y: 0.02 }); S.block(side * 4.1, -4.4, 0.24, 0.6);
  S.heap(-1.7 * side * 1.9, -3.6, 0.9, 0.8, 0.5, 60); S.block(-1.7 * side * 1.9, -3.6, 0.75, 0.5); S.rubble(80, (q) => [q.j(HX - 0.3), q.j(HZ - 0.4)], floor);
  S.weed(24, (q) => { const s = q.chance(0.5) ? 1 : -1; return { x: s * (HX - 0.13), y: H - 0.1, z: q.j(HZ - 0.5), yaw: s * Math.PI / 2 }; }); S.chain(0.2, 3.4, H + RISE - 0.1, 2.6);
  S.steam.push(...[-3.2, 0.9, 3.6].map((z) => local(r.j(1), z, -0.05)));
  S.nook(side * (HX + 0.32), 0.05, 2.2 * side, -side * Math.PI / 2, true); S.nook(side * (HX - 0.36), 0.565, -6.5, -side * Math.PI / 2); S.nook(-side * 4.1, 0.03, -1.4, 0.6); S.nook(side * 3.6, 0.03, 0.4, 2, true); S.nook(-side * (HX - 0.36), 0.565, -7.1, side * Math.PI / 2);
  S.haunt('chimer', 0.3, -2.8, 0); S.haunt('chimer', -0.3, 2.9, Math.PI);
  return S.finish({ walls: (x, z) => inRect(x, z, HX, HZ), roof: (x) => H + RISE * Math.sqrt(Math.max(0, 1 - (x / HX) ** 2)), floor, deck: (x, z) => (Math.abs(z - BZ) < BW + 0.02 && Math.abs(x) < PX + 0.3 ? 0.155 * Math.min(1, (PX + 0.3 - Math.abs(x)) * 6) + 0.02 : null), bars: (x, z) => Math.max(-pool(x, z), Math.abs(x) < PX + 0.3 ? BW - Math.abs(z - BZ) + 0.12 : -9) },
    { hx: HX, hz: HZ, h: H, top: H + RISE, lines: { x: [-PX, -PX + 0.05, PX - 0.05, PX, -PX - 0.22, PX + 0.22], z: [Z0, Z0 + 0.05, Z1 - 0.05, Z1, Z0 - 0.22, Z1 + 0.22] }, mosaic: [1, HX - 0.5, HZ - 0.5], water: -0.085, sheet: true, opens: 'won', stand: [0, HZ - 1.3, Math.PI], exposure: 0.92, mood: { haze: new Vector4(0.0105, 2.6, 0.004, 0.55), warm: new Color(0.50, 0.40, 0.24), shaft: new Vector3(1.0, 0.84, 0.55).multiplyScalar(0.13) } }, breathe);
}
