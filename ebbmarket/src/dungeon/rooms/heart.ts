import type { V2, V3 } from '../../assets/builder';
import { grey, hue } from '../../assets/builder';
import { smooth } from '../../player/motion';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { BONE, garden, noise, rock, vertebra, star, tooth } from '../growth';
import { local } from '../plan';
import { oval, Shell } from '../shell';

const W = 9.5, WELL = 2.15, TOP = 10.2, R = oval(W, W, 2, 0.02, 2.1);
/** Heaps of old bone and coral: the only ground that stays dry when he fills the room. */
export const MOUNDS: V2[] = [[5.7, 3.4], [-6.1, 2.5], [-4.7, -4.6], [4.4, -5.2]];
const heap = (x: number, z: number) => { let h = 0; for (const [a, c] of MOUNDS) { const d = Math.hypot(x - a, z - c) + 0.10 * Math.sin(x * 3 + z * 2); h = Math.max(h, 0.80 * smooth(1.75, 0.55, d)); } return h; };
const floor = (x: number, z: number) => { const r = Math.hypot(x, z) + 0.05 * Math.sin(Math.atan2(x, z) * 7); if (r < WELL) return -1.6; if (r < WELL + 0.34) return 0.10 + 0.02 * noise(x * 3, 0, z * 3); return Math.max(heap(x, z), 0.02 + 0.012 * noise(x * 1.1, 0, z * 1.1) - 0.10 * smooth(6.2, 3.0, r) - 0.10 * smooth(0.2, 0.6, noise(x * 0.5, 3, z * 0.5))); };

/** The Old Heart: the biggest hollow in the beast, open to the sky, and a hole in the floor of it that the sea comes up through. He is sitting in it. */
export async function buildHeart(seed: number, shadows: SunShadows, breathe: () => Promise<void>) {
  const S = new Shell('heart', seed, shadows, { R, top: TOP, steep: 0.52, lump: 0.60, hide: (p) => 1.15 * smooth(3.0, 5.6, p[1]) }), { b, c, r } = S;
  S.holes.push({ x: 1.6, y: 9.8, z: -1.2, r: 2.7 }, { x: -5.6, y: 8.0, z: 3.2, r: 1.05, turn: 1 }, { x: 4.6, y: 8.4, z: 4.6, r: 0.9, turn: 2 }, { x: -4.6, y: 8.6, z: -4.6, r: 0.7, turn: 3 });
  S.back = -2.4; S.openings(0, Math.PI).hollow(200, 66); for (let i = 0; i < 12; i++) { const a = 0.30 + (i / 12) * 6.283; S.rib(a, 0.36, i % 4 === 1 ? 0.66 : 1, 0.55); } S.spine(-8.2, 8.6, (z) => S.roof(0, z) + 0.05, 1.25, -2.4);
  // The hole he sits in: a collar of teeth worn to stumps, ropes that never held him, a drum of dark water below.
  b.mat(L.reef, [0.55, 0.66, 0.64]).surf((u, v) => { const a = -u * 6.2832, q = WELL * (1 + 0.024 * Math.sin(a * 7)) + 0.02 + 0.10 * noise(Math.cos(a) * 2, v * 3, Math.sin(a) * 2) * v; return [Math.sin(-a) * q, 0.09 - v * 1.75, Math.cos(-a) * q]; }, 60, 10, { closeU: true, flip: true, ao: (_, v) => 1 - 0.7 * v }); b.mat(L.reef, grey(0.05)).lathe([[0, -1.58], [WELL + 0.3, -1.58]], 32);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283 + r.j(0.06), q = WELL + 0.30 + r.j(0.05), x = Math.sin(a) * q, z = Math.cos(a) * q; b.at({ x, z, y: 0.02, ry: a + Math.PI }, () => tooth(b, r, r.f(0.16, 0.30), r.f(0.10, 0.15), 0.1)); }
  for (const [a0, n] of [[0.8, 5], [2.5, 6], [4.4, 5]] as const) { b.mat(L.rope, [0.8, 0.72, 0.58]); b.rope(Array.from({ length: 12 }, (_, i) => { const t = i / 11, q = WELL - 0.1 + t * (6.6 - WELL), a = a0 + 0.10 * Math.sin(t * n); const x = Math.sin(a) * q, z = Math.cos(a) * q; return [x, Math.max(0.05, floor(x, z) + 0.05), z] as V3; }), 0.045, 8); }
  // Runnels the tide has cut in the floor, all of them toward him.
  for (const a of [0.55, 1.35, 2.35, 3.95, 4.85, 5.65]) for (let q = WELL + 0.7; q < 7.8; q += 0.55) { const e = a + 0.05 * Math.sin(q * 2), x = Math.sin(e) * q, z = Math.cos(e) * q; if (heap(x, z) > 0.02) continue; for (const s of [-1, 1]) rock(b, r, r.f(0.09, 0.17), { x: x + Math.cos(e) * s * (0.26 + r.j(0.06)), z: z - Math.sin(e) * s * 0.26, y: floor(x, z) }); }
  for (const [x, z] of MOUNDS) { for (let i = 0; i < 70; i++) { const q = Math.sqrt(r.next()) * 1.65, a = r.f(0, 6.283), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q, y = floor(px, pz), s = r.f(0.5, 1.15) * (q < 1 ? 1 : 0.8); if (r.chance(0.55)) rock(b, r, 0.21 * s, { x: px, y, z: pz }); else if (r.chance(0.5)) b.at({ x: px, y: y + 0.02, z: pz, ry: r.f(0, 6), rz: r.j(0.5), s: 0.40 * s }, () => vertebra(b, 1, 0.5)); else b.mat(L.bone, BONE).tube([[px, y, pz], [px + r.j(0.25), y + 0.06, pz + r.j(0.25)], [px + r.j(0.5), y + 0.01, pz + r.j(0.5)]], (t) => 0.045 * s * (1 - 0.5 * t), 7); } }
  for (const [x, z] of MOUNDS) { const l = Math.hypot(x, z), k = (l + 1.55) / l; garden(b, c, r, (p, q) => floor(p, q), x * k, z * k, 0.8, 9, 0.4); S.block(x * k * 1.03, z * k * 1.03, 0.62, 0.7); }
  // What he has kept, in a row against the wall: one of everything the sea ever brought him, and one small shoe.
  for (let i = 0; i < 11; i++) { const [x, z] = S.spot(1.36 + i * 0.045, 0, 0.75), q = i % 4; b.at({ x, z, y: 0.03, ry: r.f(0, 6), s: r.f(0.8, 1.2) }, () => { if (q === 0) star(b, r, hue('#c2643c', 1.1), 0.12); else if (q === 1) b.mat(L.brass, hue('#4f8f7e', 0.9)).lathe([[0, 0], [0.045, 0], [0.055, 0.05], [0.03, 0.10], [0, 0.11]], 14); else if (q === 2) b.mat(L.glass, [0.5, 1.2, 1.05]).lathe([[0, 0], [0.04, 0], [0.045, 0.08], [0.015, 0.13], [0.015, 0.17], [0, 0.17]], 14); else b.mat(L.beam, hue('#8a6a45', 1.2)).blob(0.05, 0.035, 0.10, { y: 0.03, seg: 12, lump: 0.03 }); }); }
  for (const a of [1.75, 2.62, 3.66, 4.5]) { const [x, z] = S.spot(a, 0, 1.0); S.lamp(x, 3.0, z, 1.25, 7.5, 1.5); }
  S.litter(170, (q) => { const a = q.f(0, 6.283), d = q.f(WELL + 0.7, W - 0.4); return [Math.sin(a) * d, Math.cos(a) * d]; }, floor).crust(70, 0.7, 3.0, 1.25, 0.4).crust(24, 3, 6, 1.1, 0.5).hang(34, 4.5, 8.5, 0.8, 2.6).foot(20, 1.25);
  S.steam.push(local(0.9, 1.9, -0.1), local(-1.6, -1.3, -0.1), local(1.7, -0.9, -0.1)); S.haunt('keeper', 0, 0);
  return S.finish({ floor, bars: (x, z) => Math.hypot(x, z) - WELL - 0.12 }, { hx: W + 0.3, hz: W + 0.3, round: W + 0.3, radii: [WELL - 0.12, WELL - 0.02, WELL + 0.05, WELL + 0.12, WELL + 0.26, WELL + 0.33, WELL + 0.38, WELL + 0.46], water: -0.075, low: -0.075, high: 0.55, opens: 'won', bed: [0.20, 0.02, 0], rock: (x, z) => 0.7 * smooth(WELL + 1.0, WELL + 0.2, Math.hypot(x, z)) + 0.7 * smooth(0.05, 0.4, heap(x, z)) + 0.5 * smooth(1.6, 0.3, S.walls(x, z)), exposure: 1.4, mood: { sunPower: 7.4 } }, breathe);
}
