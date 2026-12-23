import { hue, type V3 } from '../../assets/builder';
import { smooth } from '../../player/motion';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { barnacles, BONE, brain, COOLS, garden, kelp, noise, onto, plates, REDS, rock } from '../growth';
import { local } from '../plan';
import { oval, Shell } from '../shell';

const HX = 6.6, HZ = 6.9, TOP = 4.6, STEP = 3.1, R = oval(HX, HZ, 3.0, 0.012, 1.1);
/** Banks of sand at both ends, and between them a floor under a hand's depth of water. */
const floor = (x: number, z: number) => { const e = HZ - Math.abs(z), a = smooth(2.4, 1.5, Math.abs(x)) * smooth(2.5, 1.5, e); return (-0.30 + 0.05 * noise(x * 0.8, 1, z * 0.8)) * (1 - a) + (0.03 + 0.012 * noise(x * 1.6, 4, z * 1.6)) * a; };
const P = [-1.5, -0.5, 0.5, 1.5].map((k) => k * STEP);

/** The Kelp Hollow: bones as thick as trees with weed grown up them to the roof, still water, and two things in it that only listen. */
export async function buildKelp(seed: number, shadows: SunShadows, breathe: () => Promise<void>) {
  const S = new Shell('kelp', seed, shadows, { R, top: TOP, steep: 0.36, lump: 0.42, hide: (p) => 0.9 * smooth(2.8, 4.2, p[1]) }), { b, c, r } = S, s = r.pick([1, -1]);
  S.holes.push({ x: -2.7, y: 4.4, z: -1.5, r: 0.72 }, { x: 1.7, y: 4.5, z: 1.4, r: 0.58, turn: 2 }, { x: 3.9, y: 4.0, z: -3.9, r: 0.42, turn: 1 }); S.openings(0, Math.PI, -s * 1.57).hollow();
  for (const x of P) for (const z of P) { if ((Math.abs(x) < 2 && Math.abs(z) > 4) || S.walls(x, z) < 0.4) continue; const X = x + r.j(0.16), Z = z + r.j(0.16), lx = r.j(0.25), lz = r.j(0.25), w = r.f(0.34, 0.42), k = r.f(0, 30), h = S.roof(X, Z) + 0.7;
    // Three struts fused into one, thickest where they meet the ground and the roof.
    b.mat(L.bone, [BONE[0] * 0.92, BONE[1] * 0.96, BONE[2] * 0.90]).surf((u, v) => { const a = -u * 6.2832, t = v * 2 - 1, q = w * (0.80 + 0.62 * Math.pow(Math.abs(t), 3)) * (1 + 0.15 * Math.cos(a * 3 + v * 2.4 + k) + 0.10 * noise(Math.cos(a) * 1.4 + k, v * 5, Math.sin(a) * 1.4)); return [X + lx * Math.sin(v * 3.14) + Math.cos(a) * q, -0.55 + v * (h + 0.55), Z + lz * Math.sin(v * 3.14) + Math.sin(a) * q]; }, 26, 26, { closeU: true }); S.block(X + lx * 0.4, Z + lz * 0.4, 0.46, 9);
    const on = (a: number, y: number): { p: V3; n: V3 } => { const v = (y + 0.55) / (h + 0.55); return { p: [X + lx * Math.sin(v * 3.14) + Math.cos(a) * w * 0.88, y, Z + lz * Math.sin(v * 3.14) + Math.sin(a) * w * 0.88], n: [Math.cos(a), 0.25, Math.sin(a)] }; };
    barnacles(b, r, 14, (q) => on(q.f(0, 6.28), q.f(-0.1, 1.1)), 0.05); for (let i = 0; i < 4; i++) { const o = on(r.f(0, 6.28), r.f(0.2, 1.7)), t = hue(r.pick(r.chance(0.5) ? REDS : COOLS), r.f(0.9, 1.15)); b.at(onto(o.p, o.n, r.f(0, 6)), () => (r.chance(0.5) ? plates(b, r, t, r.f(0.16, 0.30), 2) : brain(b, r, t, r.f(0.09, 0.16)))); }
    for (let i = 0; i < 2; i++) rock(b, r, r.f(0.16, 0.32), { x: X + r.j(0.5), z: Z + r.j(0.5), y: -0.28 }); for (let i = 0; i < 3; i++) { const a = r.f(0, 6.28); kelp(c, r, X + Math.cos(a) * 0.52, -0.32, Z + Math.sin(a) * 0.52, r.f(1.6, 3.4), 2); } const a = r.f(0, 6.28); kelp(c, r, X + Math.cos(a) * 0.5, h - 0.9, Z + Math.sin(a) * 0.5, -r.f(0.9, 1.9), 3); }
  // Loose stands of it out in the open water: they hide nothing, but they move.
  for (let i = 0; i < 26; i++) { const x = r.j(5.6), z = r.j(5.6); if (Math.abs(x) < 1.1 || S.walls(x, z) < 0.5) continue; kelp(c, r, x, -0.32, z, r.f(0.5, 2.6), 4, r.chance(0.3) ? hue('#7a5a30', 0.9) : undefined); }
  // A skiff the hunters use, tied up and half full; its lamp is still warm.
  b.at({ x: s * 4.75, y: -0.16, z: 0.1, ry: 0.35 * s, rz: 0.06 }, () => { b.mat(L.paintwood, hue('#7d3d30', 1.1)); for (const k of [0, 1]) b.surf((u, v) => { const q = (v - 0.5) * 2, w = (0.50 - 0.03 * k) * (1 - Math.abs(q) ** 2.4) ** 0.8; return [Math.cos(Math.PI * u) * w, 0.36 - Math.sin(Math.PI * u) * (0.40 - 0.04 * k) * (1 - q ** 6) + 0.10 * q * q, q * (1.35 - 0.03 * k)]; }, 18, 24, { flip: k === 1 }); b.mat(L.planks, [0.8, 0.78, 0.74]); for (const z of [-0.6, 0.15, 0.8]) b.box(0.86, 0.035, 0.20, { y: 0.24, z, bevel: 0.008, grain: 'x' }); }); for (const z of [-0.75, 0.1, 0.95]) S.block(s * (4.75 + 0.35 * z * 0.35), z, 0.52, 0.45); S.lamp(s * 4.55, 0.42, -0.95, 0.85, 5, 1.0, false);
  S.nook(s * 4.9, 0.10, 0.72, 0.5); S.nook(-s * 5.0, 0.03, -4.7, 1, true); S.nook(-s * 5.0, 0.03, 4.7, 1); S.nook(s * 5.0, 0.03, -4.9, 2, true); for (const n of S.nooks.slice(1)) { const x = n.at.x - 130, z = n.at.z; b.mat(L.reef, [0.86, 0.90, 0.86]).lathe([[0, 0.02], [0.40, 0.02], [0.52, -0.04], [0.62, -0.25], [0.66, -0.45]], 14, { x, z }); for (let i = 0; i < 4; i++) { const a = r.f(0, 6.28); rock(b, r, r.f(0.14, 0.26), { x: x + Math.cos(a) * 0.62, z: z + Math.sin(a) * 0.62, y: -0.15 }); } S.block(x, z, 0.45, 0.02); }
  garden(b, c, r, floor, s * 2.6, 5.5, 0.5, 6, 0.6); garden(b, c, r, floor, -s * 2.6, -5.5, 0.5, 6, 0.6); S.block(s * 2.7, 5.6, 0.4, 0.5); S.block(-s * 2.7, -5.6, 0.4, 0.5); S.litter(40, (q) => [q.j(2), (q.chance(0.5) ? 1 : -1) * q.f(4.8, 6.4)], floor); S.crust(44, 0.3, 2.3, 1.1, 0.6).hang(30, 2.8, 4.2, 0.5, 1.5).foot(10);
  S.haunt('chimer', -s * 3.1, -1.6, 1); S.haunt('chimer', s * 1.6, -3.0, 4); S.steam.push(local(0, 0, -0.05), local(-3.1, 3, -0.05)); S.drips.push(local(3.1, 0.2, 3.6), local(-1.5, 3.1, 3.7), local(0.1, -3.0, 3.8));
  return S.finish({ floor }, { hx: HX + 0.2, hz: HZ + 0.2, water: -0.055, sheet: true, opens: 'free', bed: [0.24, 0.10, 0], rock: (x, z) => 0.5 * smooth(1.3, 0.2, S.walls(x, z)), exposure: 1.7, mood: { sunPower: 8.5 } }, breathe);
}
