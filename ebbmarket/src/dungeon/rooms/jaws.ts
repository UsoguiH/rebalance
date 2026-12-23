import { Vector3 } from 'three';
import { hue, type V3 } from '../../assets/builder';
import { smooth } from '../../player/motion';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { barnacles, BONE, bone, clam, conch, garden, rock, ROCK, star, tooth, urchin } from '../growth';
import { bowl, sand } from '../ground';
import { local } from '../plan';
import { oval, Shell } from '../shell';
import { stream } from '../stream';

const R = oval(6.6, 7.4, 2.35, 0.018, 1.3), TOP = 6.3, WATER = -0.035;
const floor = (x: number, z: number) => bowl(sand(x, z, 0.15) * smooth(0.6, 1.8, Math.hypot(x, z)) + 0.010, x, z);

/** The Jaws: she walks in between the front teeth, and stands in the mouth of it. Two eyes in the roof let the day in. */
export async function buildJaws(seed: number, shadows: SunShadows, breathe: () => Promise<void>) {
  const S = new Shell('jaws', seed, shadows, { R, top: TOP, steep: 0.46, lump: 0.42, hide: (p) => 1.1 * smooth(2.7, 4.6, p[1]) }), { b, c, r, kit } = S, hat = -2.36;
  S.holes.push({ x: -2.7, y: 5.35, z: -0.9, r: 1.55 }, { x: 2.9, y: 5.25, z: -1.1, r: 1.35, turn: 2 }, { x: 0.5, y: 6.2, z: 3.2, r: 0.62, turn: 1 });
  S.openings(0, Math.PI, hat).hollow();
  // Two brows of bone round the eyes, the long bone of the nose between them, and the arch of the palate.
  for (const [s, h] of [[-1, S.holes[0]!], [1, S.holes[1]!]] as const) { const path: V3[] = []; for (let i = 0; i <= 26; i++) { const a = (i / 26) * 6.283, q = h.r * (1.12 + 0.08 * Math.sin(a * 2 + s)), x = h.x + Math.cos(a) * q * 0.86, z = h.z + Math.sin(a) * q, y = Math.max(3.4, S.roof(x, z) + 0.02); path.push([x, y, z]); } b.mat(L.bone, BONE).tube(path, (t) => 0.20 + 0.07 * Math.sin(t * 6.283 * 2 + 1), 13, { caps: false, uvAround: 1.35 }); }
  S.spine(-6.0, 5.6, (z) => S.roof(0, z) - 0.02, 0.62); for (const a of [0.70, 2.46, 3.82, 5.58]) S.rib(a, 0.20);
  // The teeth: a row that stands up out of the sand along either side, and a row that comes down between them.
  const low: [number, number, number][] = [[0.335, 1.75, 0.30], [0.56, 1.30, 0.26], [0.80, 1.55, 0.29], [1.06, 1.05, 0.25], [1.30, 1.35, 0.27], [2.02, 1.10, 0.24], [2.70, 1.45, 0.28]];
  for (const s of [-1, 1]) for (const [a0, h, w] of low) { const a = a0 * s; if (Math.abs(((a - hat + 9.4248) % 6.2832) - 3.1416) < 0.30) continue; const [x, z] = S.spot(a, 0, 0.62), k = h * r.f(0.88, 1.12); b.at({ x, z, y: -0.03, ry: S.at(a).yaw + r.j(0.25) }, () => tooth(b, r, k, w, 0.16)); S.block(x, z, w + 0.10, k); }
  for (const s of [-1, 1]) for (const [a0, l, w] of [[0.30, 1.25, 0.24], [0.47, 1.6, 0.26], [0.68, 1.15, 0.23], [0.93, 1.4, 0.25], [1.18, 1.0, 0.22]] as const) { const v = S.level(3.75 + 0.35 * Math.sin(a0 * 9)), { p, n } = S.skin((a0 * s) / 6.2832, v); b.at({ x: p[0] + n[0] * 0.16, y: p[1] + 0.12, z: p[2] + n[2] * 0.16, ry: S.at(a0 * s).yaw, rx: Math.PI }, () => tooth(b, r, l, w, -0.14)); }
  for (const s of [-1, 1]) for (const [y, off, w] of [[3.92, 0.12, 0.27], [0.10, 0.62, 0.21]] as const) { const path: V3[] = []; for (let i = 0; i <= 20; i++) { const a = s * (0.24 + i * (y > 1 ? 0.056 : 0.06)), v = S.level(y + (y > 1 ? 0.35 * Math.sin(Math.abs(a) * 9) * 0.5 : 0)), { p, n } = S.skin(a / 6.2832, v); path.push([p[0] + n[0] * off, y > 1 ? p[1] + 0.10 : 0.02 + 0.05 * Math.sin(i), p[2] + n[2] * off]); } b.mat(L.bone, BONE).tube(path, (t) => w * (0.7 + 0.5 * Math.sin(t * 3.1416)) * (1 + 0.10 * Math.sin(t * 40)), 13, { uvAround: 1.35 }); }
  // Water still comes in somewhere above; it falls off a lip of bone into the open half of a clam as wide as a cart.
  const fx = 3.35, fz = -4.35; b.at({ x: fx, z: fz, y: 0.06, ry: -0.62 }, () => clam(b, hue('#d3c4a6', 1.05), hue('#4f7f78', 1.5), 1.25, 1.02)); for (const [x, z, q] of [[fx + 0.1, fz - 0.2, 0.85], [fx - 0.55, fz + 0.35, 0.5], [fx + 0.6, fz + 0.3, 0.45]] as const) S.block(x, z, q, 1.0); for (const [x, z, q] of [[fx + 0.9, fz - 0.6, 0.5], [fx - 1.0, fz - 0.55, 0.42], [fx + 1.0, fz + 0.75, 0.3]] as const) rock(b, r, q, { x, z, y: 0.02 });
  const lip = new Vector3(130 + fx + 0.12, 2.35, fz - 0.28), pool = new Vector3(130 + fx + 0.02, 0.42, fz + 0.10); b.mat(L.reef, ROCK); for (const [d, y, q] of [[-0.55, 2.42, 0.42], [-0.30, 2.30, 0.30], [-0.75, 2.2, 0.5]] as const) rock(b, r, q, { x: fx + 0.12 - d * 0.55, y, z: fz - 0.28 + d }); b.mat(L.glass, hue('#3f6f66', 0.7)).lathe([[0, 0.36], [0.62, 0.36]], 26, { x: fx, z: fz }); S.group.add(stream(lip, pool));
  // Gardens along the walls, and one that has grown round the old anchor somebody lost in here.
  const y = (x: number, z: number) => floor(x, z); garden(b, c, r, y, -4.75, -3.6, 0.9, 11); S.block(-4.85, -3.7, 0.72, 0.6); garden(b, c, r, y, 4.7, 2.6, 0.8, 9); S.block(4.95, 2.6, 0.62, 0.6); garden(b, c, r, y, 5.4, -1.0, 0.55, 6, 0.7); S.block(5.6, -1.0, 0.42, 0.5);
  kit.put('anchor', { x: -4.3, z: 3.1, ry: 0.9 }); S.block(-4.35, 3.1, 0.45, 0.9); garden(b, c, r, y, -4.55, 3.4, 0.5, 5, 0.6); barnacles(b, r, 10, (q) => ({ p: [-4.3 + q.j(0.25), q.f(0.2, 0.5), 3.15], n: [q.j(1), 0.3, 1] }), 0.05);
  // What the hunters leave by the way in: a rope rail on bone posts, a basket, a coil, a lantern, marks cut in the nearest tooth.
  for (const s of [-1, 1]) { const pts: V3[] = []; for (let i = 0; i < 3; i++) { const x = s * (1.42 + i * 0.05), z = 6.1 - i * 1.15; bone(b, [[x, -0.1, z], [x + s * 0.03, 0.5, z], [x, 0.98, z]], 0.040, 1.5, 8); pts.push([x, 0.90, z]); if (i < 2) pts.push([x + s * 0.02, 0.70, z - 0.57]); } b.mat(L.rope).rope(pts, 0.017, 6); }
  kit.put('basketTall', { x: 2.25, z: 5.2 }); S.block(2.25, 5.2, 0.28, 0.6); kit.put('ropeCoil', { x: 2.75, z: 4.6 }); S.block(2.75, 4.6, 0.30, 0.2); S.lamp(-1.75, 2.35, 4.4, 1.0, 6.5, 1.2);
  b.at({ x: 1.0, y: floor(1.0, -3.3) + 0.01, z: -3.3 }, () => star(b, r, hue('#c2643c', 1.2), 0.24)); b.at({ x: -2.9, y: floor(-2.9, 0.6) + 0.01, z: 0.6 }, () => star(b, r, hue('#6a5a78', 1.3), 0.19)); b.at({ x: 3.7, z: 0.7, y: floor(3.7, 0.7) }, () => urchin(b, r, 0.24)); b.at({ x: -3.6, z: -1.9, y: floor(-3.6, -1.9) + 0.02, ry: 1.2, rz: 1.1 }, () => conch(b, hue('#c08a72', 1.15), 0.26));
  S.crust(52, 0.5, 2.3).crust(20, 2.6, 4.3, 0.8, 0.6).hang(22, 3.0, 5.0, 0.5, 1.5); S.litter(170, (q) => [q.j(6.2), q.j(7)], floor); S.heap(-1.9, -4.9, 0.6, 0.45, 0.18, 16);
  S.nook(-4.0, 0.03, -2.4, 0.6); S.nook(4.1, 0.03, 3.6, 1); S.nook(fx - 1.35, 0.03, fz + 0.75, 2); S.nook(-3.5, 0.03, 4.3, 0.7, true); S.nook(4.3, 0.03, -2.6, 0.4, true); S.steam.push(local(fx, fz, 0.4)); S.haunt('tileback', 0, 0, Math.PI * 0.12);
  S.foot(12); return S.finish({ floor, pits: [{ x: 0, z: 0, covered: true }] }, { hx: 6.8, hz: 7.6, round: 7.9, radii: [0.36, 0.42, 0.48, 0.55], water: WATER, opens: 'won', bed: [0.14, 0.02, 0], rock: (x, z) => 0.55 * smooth(1.6, 0.2, S.walls(x, z)), exposure: 1.22, spring: pool }, breathe);
}
