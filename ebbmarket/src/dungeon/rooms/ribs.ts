import { Color, Vector3, Vector4 } from 'three';
import { hue, type V3 } from '../../assets/builder';
import { mix, smooth } from '../../player/motion';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { barnacles, BONE, garden, noise, rock, vertebra } from '../growth';
import { sand } from '../ground';
import { local } from '../plan';
import { oval, Shell } from '../shell';

const HX = 4.9, HZ = 8.5, TOP = 6.4, R = oval(HX, HZ, 3.2, 0.012, 0.6), WATER = -0.085;
/** Two pools of deep water with a single rib fallen across the narrow place between them. Metres to the edge, positive in the water. */
const pools = (x: number, z: number) => { const w = 0.10 * noise(x * 0.9, 0, z * 0.9), a = 1 - Math.hypot(x / 1.98, (z - 2.05) / 2.75), b = 1 - Math.hypot(x / 1.92, (z + 2.95) / 2.35); return Math.max(a * 2.0, b * 1.95, Math.min(1.35 - Math.abs(x), 1.3 - Math.abs(z + 0.45))) + w; };
const BZ = -0.45, BW = 0.60, SPAN = 2.25;
const floor = (x: number, z: number) => { const d = pools(x, z), s = Math.max(sand(x, z, 0.09), WATER + 0.02); return d < -0.35 ? s : mix(s + 0.05 * smooth(-0.35, -0.10, d), -1.15 + 0.10 * noise(x * 1.3, 2, z * 1.3), smooth(-0.02, 0.20, d)); };
const deck = (x: number, z: number) => (Math.abs(z - BZ) < BW && Math.abs(x) < SPAN ? 0.16 * Math.min(1, (SPAN - Math.abs(x)) * 4) + 0.045 : null);

/** The Rib Gallery: the long inside of the chest, day falling between the ribs in bars, two pools that something lives in. */
export async function buildRibs(seed: number, shadows: SunShadows, breathe: () => Promise<void>) {
  const S = new Shell('ribs', seed, shadows, { R, top: TOP, steep: 0.50, lump: 0.38, hide: (p) => 1.15 * smooth(1.7, 3.6, p[1]) }), { b, c, r, kit } = S, side = r.pick([1, -1]), Z = [-6.3, -4.2, -2.1, 0.0, 2.1, 4.2, 6.3];
  // The hide has gone from between some of the ribs, on the sunny side more than on the other.
  for (const [x, y, z, q] of [[-2.0, 5.6, 1.05, 0.98], [-2.3, 5.4, -3.2, 0.92], [2.0, 5.7, 3.2, 0.80], [1.6, 5.9, -1.1, 0.74], [-1.5, 6.0, 5.2, 0.62]] as const) S.holes.push({ x, y, z, r: q, turn: x + z });
  const hat = -side * 1.62; S.openings(0, Math.PI, hat).hollow(); const X = (z: number) => R(Math.atan2(1, z / HX)) && HX * Math.pow(1 - Math.pow(Math.abs(z) / HZ, 3.2), 1 / 3.2);
  for (const z of Z) { if (Math.abs(z - 0) < 0.1) { S.arch(z, X(z), 0.23, side > 0 ? [0.0, 0.80] : [0.20, 1]); continue; } S.arch(z, X(z), 0.23 + 0.04 * (1 - Math.abs(z) / 8)); } S.spine(-7.4, 7.4, (z) => TOP * Math.pow(Math.max(0.05, 1 - Math.pow(Math.abs(z) / HZ, 4)), 0.5) - 0.22, 0.92);
  // The bridge: one rib that came down, worn flat along the top, with a rope strung on teeth beside it.
  const mk = b.mark(); b.mat(L.bone, BONE).surf((u, v) => { const a = u * 6.2832, q = 0.98 + 0.05 * noise(v * 9, 1, u * 3), y = Math.sin(a), x = (v - 0.5) * 2 * (SPAN + 0.35); return [x, 0.035 + (y > 0 ? 0.11 : 0.34) * y * q + 0.05 * Math.cos(x * 0.8), BZ + Math.cos(a) * BW * q * (1 - 0.10 * Math.abs(v - 0.5)) + 0.10 * Math.sin(x * 0.7)]; }, 30, 40, { closeU: true, tint: (u) => { const k = Math.sin(u * 6.2832) > 0.5 ? 1.05 : 0.86; return [BONE[0] * k, BONE[1] * k, BONE[2] * k]; } }); void mk;
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) rock(b, r, r.f(0.24, 0.40), { x: e * (SPAN + 0.1 + r.j(0.12)), z: BZ + (i - 1) * 0.62, y: -0.06 }); { const pts: V3[] = []; for (const e of [-1, -0.1, 0.9]) { const x = e * 1.9, z = BZ - BW * 0.80; b.mat(L.bone, BONE).tube([[x, 0.02, z], [x + 0.02, 0.45, z - 0.02], [x, 0.84, z]], (t) => 0.036 * (1.3 - 0.5 * t), 8); pts.push([x, 0.76, z]); if (e < 0.5) pts.push([x + 0.9, 0.60, z]); } b.mat(L.rope).rope(pts, 0.015, 6); }
  barnacles(b, r, 26, (q) => { const x = q.j(SPAN), s = q.pick([-1, 1]); return { p: [x, -0.02, BZ + s * BW * 0.97], n: [0, 0.2, s] }; }, 0.045);
  // The rims of the pools are rock, with whatever likes the edge of deep water.
  for (let i = 0; i < 400; i++) { const x = r.j(2.6), z = r.f(-5.8, 5.4), d = pools(x, z); if (Math.abs(d + 0.06) > 0.10 || Math.abs(z - BZ) < 0.95) continue; const s = r.f(0.10, 0.27); if (r.chance(0.6)) rock(b, r, s, { x, z, y: 0.0 }); }
  const y = (x: number, z: number) => floor(x, z); garden(b, c, r, y, side * 3.45, -5.6, 0.75, 10); S.block(side * 3.55, -5.65, 0.62, 0.6); garden(b, c, r, y, -side * 3.75, 1.1, 0.7, 9, 0.6); S.block(-side * 3.9, 1.1, 0.58, 0.6); garden(b, c, r, y, side * 3.6, 4.4, 0.55, 7, 0.2); S.block(side * 3.7, 4.4, 0.45, 0.6);
  for (let i = 0; i < 9; i++) { const z = r.f(-4.6, 4.0), x = r.j(1.3); if (pools(x, z) < 0.5) continue; b.at({ x, z, y: floor(x, z), ry: r.f(0, 6) }, () => (i % 3 ? rock(b, r, 0.3) : vertebra(b, 0.8, 0.6))); }
  // A small boat of theirs, pulled up; one oar, a toy boat tied to its ring.
  b.at({ x: -side * 3.35, z: -4.9, y: 0.10, ry: 0.35 * side, rz: 0.26 * side }, () => { b.mat(L.paintwood, hue('#2f5a58', 1.1)); for (const k of [0, 1]) b.surf((u, v) => { const q = (v - 0.5) * 2, w = (0.46 - k * 0.03) * (1 - Math.abs(q) ** 2.4) ** 0.8; return [Math.cos(Math.PI * u) * w, 0.36 - Math.sin(Math.PI * u) * (0.40 - k * 0.04) * (1 - q ** 6) + 0.10 * q * q, q * (1.25 - k * 0.03)]; }, 18, 24, { flip: k === 1 }); b.mat(L.planks, [0.8, 0.78, 0.74]); for (const z of [-0.5, 0.35]) b.box(0.78, 0.03, 0.18, { y: 0.24, z, bevel: 0.008, grain: 'x' }); }); for (const z of [-0.7, 0, 0.7]) S.block(-side * 3.35 + 0.35 * side * z * 0.35, -4.9 + z, 0.48, 0.5);
  kit.put('basketTall', { x: side * 2.9, z: 7.0 }); S.block(side * 2.9, 7.0, 0.28, 0.6); kit.put('crabPot', { x: -side * 3.2, z: 5.9, ry: 0.5 }); S.block(-side * 3.2, 5.9, 0.36, 0.4); kit.put('netHeap', { x: side * 3.9, z: 0.4 }); S.block(side * 3.95, 0.4, 0.42, 0.3);
  S.lamp(side * 1.9, 2.5, 5.9, 1.0, 6.5, 1.25); S.lamp(-side * 2.8, 2.35, -1.3, 0.85, 6, 1.2); S.litter(150, (q) => [q.j(4.5), q.j(8)], (x, z) => (pools(x, z) > -0.05 ? -1.2 : floor(x, z)));
  S.nook(side * 3.7, 0.04, 1.9, 0.4, true); S.nook(-side * 3.7, 0.04, 3.2, 0.6); S.nook(side * 3.2, 0.04, -7.0, 2, true); S.nook(-side * 2.9, 0.04, -6.7, 1); S.nook(side * 3.5, 0.04, -2.2, 2); S.crust(60, 0.5, 2.3, 1, 0.35).crust(14, 2.4, 4, 0.8).hang(26, 3.4, 5.4, 0.6, 1.8).foot(12);
  S.steam.push(...[-3.2, 1.2, 3.4].map((z) => local(r.j(1), z, -0.05))); S.haunt('chimer', 0.2, -2.9, 0); S.haunt('chimer', -0.2, 2.2, Math.PI);
  return S.finish({ floor, deck, bars: (x, z) => Math.max(-pools(x, z) - 0.02, Math.abs(x) < SPAN ? BW - Math.abs(z - BZ) : -9) }, { hx: HX + 0.2, hz: HZ + 0.2, water: WATER, sheet: true, opens: 'won', bed: [0.16, 0.03, 0], rock: (x, z) => 0.8 * smooth(-0.55, -0.05, pools(x, z)) + 0.5 * smooth(1.3, 0.2, S.walls(x, z)), exposure: 1.0, mood: { haze: new Vector4(0.0150, 2.8, 0.005, 0.55), warm: new Color(0.52, 0.43, 0.27), shaft: new Vector3(1.0, 0.84, 0.55).multiplyScalar(0.16) } }, breathe);
}
