import { grey, hue } from '../../assets/builder';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { inRect, local } from '../plan';
import { DEEP, GLAZE, Shell, STONE } from '../shell';

const HX = 6.4, HZ = 6.6, H = 2.5, RISE = 0.85, STEP = 3.1;
const wob = (x: number, z: number) => Math.sin(x * 1.1 + z * 0.9) * 0.5 + Math.sin(x * 0.6 - z * 1.7 + 1) * 0.5;
/** Steps down at both ends, then a floor under a hand's depth of water. */
const floor = (x: number, z: number) => { const e = HZ - Math.abs(z), a = Math.abs(x) < 1.9 ? Math.max(0, 1 - Math.max(0, e - 1.5) / 0.7) : 0; return (-0.30 + 0.05 * wob(x, z)) * (1 - Math.min(1, a)) + 0.02 * Math.min(1, a); };
const P = [-1.5, -0.5, 0.5, 1.5].map((k) => k * STEP);

/** The Cistern: sixteen fat pillars in the dark, still water between them, and two things in it that only listen. */
export async function buildCistern(seed: number, shadows: SunShadows, breathe: () => Promise<void>) {
  const S = new Shell('cistern', seed, shadows), { b, r, kit } = S, A = { ...Shell.ARCH, h: 2.45, rise: 1.0 }, wall = { low: DEEP, band: hue('#5c6a4c'), high: hue('#6e7d74'), to: 1.5, paint: { layer: L.brick, tint: grey(0.62) as [number, number, number], l2: L.plaster, worn: 0.4 } };
  const vault = (x: number, z: number) => { const f = (v: number) => { const q = ((v / STEP + 100.5) % 1) * 2 - 1; return Math.sqrt(Math.max(0, 1 - q * q * 0.98)); }; return H + RISE * Math.max(f(x + STEP / 2), 0) * 0.5 + RISE * f(z + STEP / 2) * 0.5; };
  S.holes.push({ x: 1.55 * r.pick([1, -1]), y: H + RISE, z: 1.5 * r.pick([1, -1]) + r.j(0.3), r: 0.62 }, { x: -4.4 * r.pick([1, -1]), y: H + RISE, z: -4.2, r: 0.34, turn: 1 });
  S.side(0, HZ, Math.PI, () => S.wall(HX * 2, H + RISE, wall, [A], false)); S.entry(0, HZ, Math.PI); S.side(0, -HZ, 0, () => S.wall(HX * 2, H + RISE, wall, [A], false)); S.way(0, -HZ, 0); for (const s of [-1, 1]) S.side(s * HX, 0, -s * Math.PI / 2, () => S.wall(HZ * 2, H + RISE, wall, [], false));
  S.roof((u, v) => { const x = (v * 2 - 1) * HX, z = (u * 2 - 1) * HZ, e = 0.05, y = vault(x, z), nx = (vault(x + e, z) - vault(x - e, z)) / (2 * e), nz = (vault(x, z + e) - vault(x, z - e)) / (2 * e), l = Math.hypot(nx, 1, nz); return { p: [x, y, z], n: [nx / l, -1 / l, nz / l] }; }, 96, 90, { uv: (u, v) => [v * HX * 2, u * HZ * 2], tint: () => hue('#6c7a6e', 0.9), ao: (u, v) => { const x = (v * 2 - 1) * HX, z = (u * 2 - 1) * HZ; return 0.35 + 0.65 * Math.min(1, (vault(x, z) - H) / RISE * 1.3); } });
  // Pillars thick enough to hide behind, with the marks of a hundred high waters on them.
  for (const x of P) for (const z of P) { if (Math.abs(x) < 2 && Math.abs(z) > 4 ) continue; const w = 0.72; b.at({ x, z, ry: r.j(0.02) }, () => { b.mat(L.stone, [0.9, 0.92, 0.86], { l2: L.brick, mix: 0.2 }).box(w + 0.18, 0.30, w + 0.18, { y: -0.18, bevel: 0.05 }).box(w, H - 0.2, w, { y: (H - 0.2) / 2 - 0.02, bevel: 0.07 }).box(w + 0.16, 0.10, w + 0.16, { y: H - 0.32, bevel: 0.03 }).box(w + 0.30, 0.18, w + 0.30, { y: H - 0.18, bevel: 0.05 }); b.mat(L.plaster, hue('#3d5a50', 1.2), { l2: GLAZE }).box(w + 0.015, 0.105, w + 0.015, { y: 1.02, bevel: 0.05 }); if (r.chance(0.35)) for (let i = 0; i < 3; i++) b.mat(L.brass, hue('#4f8f7e')).tube(Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * Math.PI; return [Math.cos(a) * 0.06, 0.75 - Math.sin(a) * 0.09 - i * 0.02, w / 2 + 0.03] as [number, number, number]; }), 0.010, 6); }); S.block(x, z, 0.46, 9); }
  for (let i = 0; i < 6; i++) b.mat(L.stone, STONE).box(3.7, 0.10, 0.36, { y: -0.03 - (i > 2 ? 0 : 0), z: (i < 3 ? 1 : -1) * (HZ - 1.65 - (i % 3) * 0.24), bevel: 0.02, grain: 'x' });
  // The walls go down below the water.
  for (const k of [-1, 1]) { b.mat(L.brick, grey(0.55), { l2: L.plaster, mix: 0.4 }).box(0.24, 0.62, HZ * 2, { x: k * (HX + 0.06), y: -0.22, bevel: 0.03, grain: 'z' }).box(HX * 2, 0.62, 0.24, { z: k * (HZ + 0.06), y: -0.29, bevel: 0.03, grain: 'x' }); }
  const s = r.pick([1, -1]); S.hatch(-s * HX, 0, s * Math.PI / 2, -0.12);
  // A skiff they used for inspections, tied up and half full; its lamp is still warm.
  b.at({ x: s * 4.75, y: -0.16, z: 0.1, ry: 0.35 * s, rz: 0.06 }, () => { b.mat(L.paintwood, hue('#2f5a58', 1.1)).surf((u, v) => { const q = (v - 0.5) * 2, w = 0.50 * (1 - Math.abs(q) ** 2.4) ** 0.8; return [Math.cos(Math.PI * u) * w, 0.36 - Math.sin(Math.PI * u) * 0.40 * (1 - q ** 6) + 0.10 * q * q, q * 1.35]; }, 18, 24).surf((u, v) => { const q = (v - 0.5) * 2, w = 0.47 * (1 - Math.abs(q) ** 2.4) ** 0.8; return [Math.cos(Math.PI * u) * w, 0.36 - Math.sin(Math.PI * u) * 0.36 * (1 - q ** 6) + 0.10 * q * q, q * 1.32]; }, 18, 24, { flip: true }); b.mat(L.planks, grey(0.8)); for (const z of [-0.6, 0.15, 0.8]) b.box(0.86, 0.035, 0.20, { y: 0.24, z, bevel: 0.008, grain: 'x' }); }); for (const z of [-0.75, 0.1, 0.95]) S.block(s * (4.75 + 0.35 * z * 0.35), z, 0.52, 0.45);
  S.lamp(s * 4.55, 0.42, -0.95, 0.75, 5, 1.0); kit.put('oars', { x: s * 5.9, y: -0.1, z: 1.6, ry: 1.2 }); S.weed(26, (q) => { const k = q.chance(0.5) ? 1 : -1; return { x: k * (HX - 0.13), y: q.f(1.1, 1.9), z: q.j(HZ - 0.5), yaw: k * Math.PI / 2 }; }); S.rubble(26, (q) => [q.j(HX - 0.4), q.j(HZ - 0.4)], floor);
  S.nook(s * 4.9, 0.10, 0.72, 0.5); S.nook(-s * 5.7, 0.0, -5.6, 1, true); S.nook(-s * 5.7, 0.0, 5.6, 1); S.nook(s * 5.7, 0.0, -5.7, 2, true); for (const n of S.nooks.slice(1)) { b.mat(L.stone, STONE).box(0.95, 0.42, 0.95, { x: n.at.x - 130, z: n.at.z, y: -0.21, bevel: 0.05 }); S.block(n.at.x - 130, n.at.z, 0.45, 0.02); }
  S.haunt('chimer', -s * 3.1, -1.6, 1); S.haunt('chimer', s * 1.6, -3.0, 4); S.steam.push(local(0, 0, -0.05), local(-3.1, 3, -0.05)); S.drips.push(local(3.1, 0.2, H + 0.3), local(-1.5, 3.1, H + 0.4), local(0.1, -3.0, H + 0.5));
  return S.finish({ walls: (x, z) => inRect(x, z, HX, HZ), roof: vault, floor }, { hx: HX, hz: HZ, h: H + RISE, top: H + RISE + 0.6, lines: { x: [-1.9, 1.9], z: [] }, water: -0.055, sheet: true, opens: 'free', stand: [0, HZ - 1.0, Math.PI], exposure: 1.55, mood: { sunPower: 8.5 }, sayings: [] }, breathe);
}
