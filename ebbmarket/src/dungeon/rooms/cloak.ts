import { Color, Vector2 } from 'three';
import { grey, hue, type V3 } from '../../assets/builder';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { inRect, local } from '../plan';
import { DEEP, OCHRE, Shell, TEAL, TILED, VERDIGRIS } from '../shell';

const HX = 3.9, HZ = 4.9, H = 3.35;
const wob = (x: number, z: number) => Math.sin(x * 1.7 + z * 1.1) * 0.5 + Math.sin(x * 0.8 - z * 2.3 + 0.7) * 0.5;
const floor = (x: number, z: number) => 0.02 - 0.20 * Math.max(0, wob(x * 0.8, z * 0.9) - 0.45);
const PAGES = ['Last page: "Closed for the spring tide. Back on Monday"', 'Peg 31: "Bell, brass, to be mended. Never called for"', 'Peg 12: "One child, one boat, no shoes"', 'Peg 40: "The Setter has not come up to eat"'];

/** Where the bathers left their coats. Low, narrow and quiet: pegs, tags, clogs in pairs, a counter with its bell and its book. */
export async function buildCloak(seed: number, shadows: SunShadows, breathe: () => Promise<void>) {
  const S = new Shell('cloak', seed, shadows), { b, r, kit, c } = S, A = Shell.ARCH, side = r.chance(0.5) ? 1 : -1, wall = { ...TILED, low: DEEP, band: OCHRE, to: 1.9 };
  S.holes.push({ x: -1.2 * side, y: H, z: -1.4 + r.j(0.4), r: 0.80 });
  S.side(0, HZ, Math.PI, () => S.wall(HX * 2, H, wall, [{ ...A, h: 2.7, rise: 1.0, w: 2.5 }])); S.entry(0, HZ, Math.PI); S.side(0, -HZ, 0, () => S.wall(HX * 2, H, wall, [{ ...A, x: side * 1.2, h: 2.75, rise: 1.0 }])); S.way(0, -HZ, 0, side * 1.2);
  // Pegs all along one wall, with numbered brass tags; a few things nobody came back for.
  S.side(-side * HX, 0, side * Math.PI / 2, () => {
    S.wall(HZ * 2, H, wall);
    for (const y of [1.55, 1.95]) { b.mat(L.paintwood, hue('#2c4c4c', 1.1)).box(HZ * 2 - 0.9, 0.15, 0.035, { y, z: 0.07, bevel: 0.008, grain: 'x' }); for (let i = 0; i < 20; i++) { const x = -4.05 + i * 0.427; if (r.chance(0.08)) continue; b.mat(L.beam, grey(1.0)).tube([[x, y, 0.08], [x, y + 0.012, 0.15], [x, y + 0.040, 0.18]], 0.013, 7).blob(0.018, 0.018, 0.018, { x, y: y + 0.043, z: 0.182, seg: 8, lump: 0 }); b.mat(L.brass, VERDIGRIS).cyl(0.026, 0.026, 0.004, 12, { x, y: y - 0.045, z: 0.090, rx: Math.PI / 2 }); } }
    const coat = (x: number, y: number, h: string, l: number, w: number) => { c.mat(L.canvas, hue(h)).surf((u, v) => { const a = (u - 0.5) * Math.PI * 1.2, k = 0.35 + 0.65 * Math.min(1, v * 4), q = w * k * (1 + 0.25 * v) * (1 + 0.10 * Math.sin(u * 21 + v * 2) * v); return [x + Math.sin(a) * q, y - v * l + 0.05 * Math.cos(a) * (1 - v), 0.15 + Math.cos(a) * q * 0.42 - 0.03]; }, 26, 14, { wind: (_, v) => v * 0.05 }); };
    coat(-2.62, 1.92, '#5a4632', 1.05, 0.21); coat(-0.51, 1.92, '#36514e', 1.20, 0.22); coat(-0.06, 1.55, '#8a3f2a', 0.55, 0.13); coat(2.55, 1.92, '#6c6a58', 0.95, 0.20); kit.put('hangingCoat', { x: 3.35, y: 1.94, z: 0.12 });
    b.mat(L.canvas, hue('#a5503a')).lathe([[0.02, 0.10], [0.07, 0.085], [0.09, 0.03], [0.10, 0]], 16, { x: 1.66, y: 1.92, z: 0.18, rx: 0.5 });
    // The shoe bench: clogs in pairs, and one pair that is very small.
    b.mat(L.planks, grey(0.75)).box(8.3, 0.05, 0.40, { y: 0.44, z: 0.27, bevel: 0.01, grain: 'x' }).box(8.3, 0.035, 0.36, { y: 0.16, z: 0.25, bevel: 0.01, grain: 'x' }); for (let i = 0; i < 7; i++) b.box(0.05, 0.43, 0.36, { x: -4.05 + i * 1.35, y: 0.215, z: 0.25, bevel: 0.008 });
    const clog = (x: number, y: number, z: number, s: number, ry: number) => b.at({ x, y, z, ry, s }, () => { b.mat(L.beam, hue('#8a6a45', 1.2)).surf((u, v) => { const a = u * Math.PI * 2, l = (v - 0.45) * 0.25, w = 0.045 * Math.sin(Math.PI * Math.min(1, v * 1.05 + 0.03)) ** 0.5; return [Math.cos(a) * w, 0.035 + Math.sin(a) * (0.030 + 0.014 * v) + (v > 0.8 ? (v - 0.8) * 0.12 : 0), l]; }, 14, 12, { closeU: true }); b.mat(L.waxed, hue('#4a2f22')).surf((u, v) => { const a = Math.PI * u; return [Math.cos(a) * 0.047, 0.045 + Math.sin(a) * 0.045, 0.00 + v * 0.05]; }, 10, 2); });
    for (let i = 0; i < 13; i++) { if (r.chance(0.3)) continue; const x = -3.75 + i * 0.6 + r.j(0.08), y = r.chance(0.5) ? 0.465 : 0.178, q = r.j(0.25); for (const d of [-0.055, 0.055]) clog(x + d, y, 0.28 + r.j(0.02), 1, q); } for (const d of [-0.035, 0.035]) clog(0.42 + d, 0.465, 0.30, 0.55, 0.1);
  }); for (let z = -4.2; z < 4.4; z += 0.6) S.block(-side * (HX - 0.22), z, 0.36, 0.5);
  // The counter across the other side: a bell, the book, a rack of keys behind.
  S.side(side * HX, 0, -side * Math.PI / 2, () => {
    S.wall(HZ * 2, H, wall, [{ kind: 'arch', x: -side * 2.9, y: 0, w: 1.7, h: 2.2, rise: 0.7, depth: 0.7 }]); S.recess(-side * 2.9, 1.7, 2.2, 0.7, TEAL);
    b.at({ x: side * 1.1, z: 1.05 }, () => { b.mat(L.planks, hue('#6a4c33', 1.1)).box(3.0, 0.92, 0.08, { y: 0.46, z: 0.24, bevel: 0.01, grain: 'x' }); for (const x of [-1.46, 1.46]) b.box(0.08, 0.92, 0.60, { x, y: 0.46, bevel: 0.01 }); for (let i = 0; i < 5; i++) b.mat(L.paintwood, hue('#2c5f5c', 1.1)).box(0.50, 0.66, 0.02, { x: -1.16 + i * 0.58, y: 0.48, z: 0.285, bevel: 0.012 }); b.mat(L.beam, grey(0.95)).box(3.2, 0.065, 0.76, { y: 0.955, bevel: 0.02, grain: 'x' }); });
    b.mat(L.planks, grey(0.6)).box(2.5, 1.15, 0.05, { x: side * 1.1, y: 1.55, z: 0.07, bevel: 0.01 }); for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) { const x = side * 1.1 - 1.1 + i * 0.22, y = 2.0 - j * 0.27; b.mat(L.iron, grey(0.8)).tube([[x, y, 0.09], [x, y, 0.13], [x, y + 0.015, 0.135]], 0.004, 5); if (r.chance(0.55)) b.mat(L.brass, r.chance(0.3) ? [1.1, 1.05, 0.95] : VERDIGRIS).tube(Array.from({ length: 11 }, (_, k) => { const a = (k / 10) * 6.283; return [x + Math.sin(a) * 0.022, y - 0.024 + Math.cos(a) * 0.022, 0.125] as V3; }), 0.004, 5).beam([x, y - 0.046, 0.125], [x + r.j(0.008), y - 0.12, 0.12], 0.007).box(0.022, 0.012, 0.005, { x: x + 0.010, y: y - 0.115, z: 0.12 }); }
  });
  const cx = side * (HX - 1.05), top = 0.99, z0 = 1.1; for (let i = -1; i <= 1.01; i += 0.5) S.block(cx, z0 + i * 1.35, 0.46, 1.0);
  b.at({ x: cx - side * 0.06, y: top, z: z0 - 0.75 }, () => { b.mat(L.beam, grey(0.6)).cyl(0.085, 0.08, 0.02, 20, { y: 0.01 }); b.mat(L.brass, [1.15, 1.1, 0.95]).lathe([[0.075, 0.02], [0.078, 0.028], [0.066, 0.062], [0.030, 0.082], [0.010, 0.086], [0.010, 0.098], [0, 0.102]], 24); });
  b.at({ x: cx - side * 0.02, y: top, z: z0 + 0.25, ry: -side * 1.45 }, () => { b.mat(L.waxed, hue('#5a2f22')).box(0.56, 0.012, 0.40, { y: 0.008, bevel: 0.003 }); for (const s of [-1, 1]) b.mat(L.canvas, hue('#d6c8a2', 1.1)).surf((u, v) => [s * (0.005 + u * 0.255), 0.016 + 0.030 * Math.sin(Math.PI * Math.min(1, u * 1.25 + 0.02)) ** 0.7 * (1 - 0.5 * u), (v - 0.5) * 0.37], 12, 2, { flip: s < 0 }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.mat(L.iron, grey(0.35)).box(r.f(0.08, 0.17), 0.001, 0.004, { x: s * 0.13, y: 0.041 - Math.abs(i - 4) * 0.0001, z: -0.14 + i * 0.034, rz: -s * 0.085 }); b.mat(L.canvas, hue('#9a3b28')).box(0.014, 0.002, 0.48, { x: 0.01, y: 0.045, z: 0.02 }); });
  kit.put('tableLamp', { x: cx + side * 0.18, y: top, z: z0 + 0.95 }); kit.lamp(cx + side * 0.18, top + 0.30, z0 + 0.95, 1.25, 6.5); S.lamp(-side * 1.9, H - 0.75, 2.7, 0.9, 6, 1.1); S.chain(-side * 1.9, 2.7, H - 0.05, 0.30);
  kit.put('stool', { x: side * (HX - 0.42), z: z0 + 0.2 }); kit.put('basketTall', { x: side * 3.3, z: 3.9 }); S.block(side * 3.3, 3.9, 0.28, 0.6); kit.put('ledgers', { x: cx + side * 0.15, y: top, z: z0 - 1.25 }); kit.put('oars', { x: side * 3.6, z: 4.6, ry: 0.6 });
  S.hatch(-side * 2.05, -HZ, 0); S.ceiling(HX, HZ, H, 1.25); S.heap(-1.2 * side, -1.4, 0.8, 0.6, 0.26, 34); S.rubble(30, (q) => [q.j(HX - 0.4), q.j(HZ - 0.4)], floor); S.weed(10, (q) => ({ x: q.j(HX - 0.2), y: H - 0.12, z: -HZ + 0.14, yaw: 0 }));
  S.nook(cx - side * 0.05, top, z0 - 0.25, side * 1.5); S.nook(side * (HX + 0.2), 0.05, -2.9, -side * 1.57, true); S.nook(-side * (HX - 0.27), 0.465, -1.9 * side, side * 1.57); S.nook(side * 2.9, 0.03, -4.1, 1, true); S.nook(-side * 0.75, 0.03, -4.25, 0.4); S.steam.push(local(-1.2 * side, -1.4, 0.1));
  let page = r.i(0, PAGES.length - 1), rung = 0; const bell = local(cx - side * 0.75, z0 - 0.75, 0), book = local(cx - side * 0.75, z0 + 0.25, 0);
  const room = await S.finish({ walls: (x, z) => inRect(x, z, HX, HZ), roof: () => H, floor }, { hx: HX, hz: HZ, h: H, top: H + 0.5, mosaic: [1, HX - 0.35, HZ - 0.4], water: -0.045, opens: 'free', stand: [0, HZ - 1.2, Math.PI], exposure: 0.98, mood: { bounce: new Color(0.95, 1.12, 1.05), ambient: new Vector2(1.7, 5.4), vignette: 0.42 }, sayings: PAGES }, breathe);
  room.fixtures.push({ at: book, reach: 0.72, offer: () => 'Read the book', use: () => room.call.say(PAGES[page++ % PAGES.length]!) }, { at: bell, reach: 0.6, offer: () => (rung < 3 ? 'Ring for service' : null), use: () => { rung++; room.call.sound('chime', bell, 0.7); room.call.noise(bell, 12); if (rung === 3) setTimeout(() => room.call.say('Nobody comes'), 700); } });
  return room;
}
