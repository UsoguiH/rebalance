import { grey, hang, hue, type V3 } from '../assets/builder';
import type { PropName } from '../assets/props';
import { L } from '../render/layers';
import type { Kit } from './kit';
import { facadeFrame, frame, LEFT } from './street';

/** Parapet: weathered blocks with a coping, broken by gaps that let the low sun across the street. */
function parapet(k: Kit, s0: number, s1: number) {
  const { b, r } = k;
  for (let s = s0; s < s1 - 0.1; ) {
    const l = Math.min(s1 - s, r.f(0.85, 1.3));
    k.at(frame(s + l / 2, -LEFT - 0.14), () => {
      b.mat(L.stone, grey(r.f(0.84, 1.04)), { l2: L.plaster, mix: 0.1 }).box(0.36, 0.74, l - 0.012, { y: 0.36, bevel: 0.03, grain: 'z', rz: r.j(0.008) });
      b.mat(L.stone, grey(r.f(0.95, 1.12))).box(0.5, 0.13, l - 0.01, { y: 0.79 + r.j(0.005), bevel: 0.03, grain: 'z', rz: r.j(0.012) });
    });
    s += l;
  }
}
function railing(k: Kit, s0: number, s1: number) {
  const n = Math.max(2, Math.round((s1 - s0) / 1.45)), mid = (s0 + s1) / 2;
  k.at(facadeFrame(mid, -1, LEFT + 0.12, 0.05), () => k.rail([-(s1 - s0) / 2, 0, 0], [(s1 - s0) / 2, 0, 0], n));
}
/** Re-used ship's mast: carries the overhead ropes on the open side. */
function mast(k: Kit, s: number, h: number, lean: number) {
  const { b, r } = k;
  k.at(frame(s, -LEFT + 0.32), () => {
    b.mat(L.beam, grey(0.72)).tube([[0, -0.1, 0], [lean * 0.4, h * 0.5, 0.03], [lean, h, 0]], (t) => 0.115 - 0.055 * t, 10);
    b.mat(L.iron, grey(0.8)); for (const y of [0.35, 1.5, h * 0.62, h - 0.4]) b.lathe([[0.105 - (y / h) * 0.05, -0.03], [0.118 - (y / h) * 0.05, -0.03], [0.118 - (y / h) * 0.05, 0.03], [0.105 - (y / h) * 0.05, 0.03]], 10, { x: lean * (y / h), y });
    b.mat(L.beam, grey(0.68)).tube([[lean - 0.1, h - 1.0, -0.75], [lean, h - 0.95, 0], [lean + 0.05, h - 1.02, 0.75]], 0.042, 7);
    for (const z of [-0.7, 0.7]) b.rope([[lean, h - 0.1, 0], [lean, h - 0.98, z]], 0.01, 4).rope([[lean, h - 0.98, z], [lean * 0.4 + 0.05, 1.3, z * 0.12]], 0.009, 4);
    b.rope([[lean, h - 0.3, 0], [-0.5, 0.8, 1.9]], 0.014, 5);
    b.mat(L.stone, grey(0.95)).box(0.46, 0.34, 0.46, { y: 0.15, bevel: 0.04, ry: r.j(0.1) });
    for (let i = 0; i < 3; i++) b.rope(Array.from({ length: 14 }, (_, j) => { const a = j * 0.52 + i; return [Math.cos(a) * 0.12, 0.8 + i * 0.05 + 0.02 * Math.sin(a * 2), Math.sin(a) * 0.12] as V3; }), 0.014, 5);
  });
}

type Theme = 'fish' | 'lamps' | 'cloth' | 'produce' | 'curios' | 'pots';
const GOODS: Record<Theme, { table: PropName[]; floor: PropName[]; hang: PropName[] }> = {
  fish: { table: ['basketFish', 'crateBottles', 'basketFish', 'balance'], floor: ['barrelOpen', 'eelTrap', 'tub', 'crabPot'], hang: ['floats', 'lanternDead'] },
  lamps: { table: ['tableLamp', 'bottles', 'lanternDead', 'tableLamp', 'lantern'], floor: ['crateBottles', 'crateTall', 'jarTall'], hang: ['lanternDead', 'lantern', 'lanternDead', 'cage'] },
  cloth: { table: ['clothBolts', 'clothRolls', 'clothBolts'], floor: ['basketTall', 'crateLong', 'clothRolls'], hang: ['hangingCoat'] },
  produce: { table: ['crateProduce', 'basketProduce', 'crateGourd', 'balance'], floor: ['crateGourd', 'sackOpen', 'basketProduce', 'crateProduce'], hang: ['lanternDead'] },
  curios: { table: ['salvage', 'helmet', 'ledgers', 'balance', 'bottles', 'jarSquat'], floor: ['chest', 'tileStack', 'bell', 'sluiceValve'], hang: ['cage', 'lanternDead'] },
  pots: { table: ['potStack', 'jarSquat', 'potStack', 'amphora'], floor: ['jarTall', 'amphora', 'potStack', 'jarTall'], hang: ['pansHanging'] },
};

/** Market stall on the quay: crooked poles, a patched canvas roof, laden trestles, goods hung overhead. */
function stall(k: Kit, s: number, w: number, theme: Theme, roof: string[], o: { back?: string; lit?: boolean; d?: number } = {}) {
  const { b, c, r } = k, d = o.d ?? 2.1, hf = 2.28 + r.j(0.06), hb = 2.95 + r.j(0.08), g = GOODS[theme];
  k.at(facadeFrame(s, -1, 3.62, 0.06), () => {
    const post = (x: number, z: number, h: number): V3 => { const top: V3 = [x + r.j(0.06), h, z + r.j(0.05)]; k.timber(r.f(0.7, 0.9)).tube([[x, -0.05, z], [x + r.j(0.03), h * 0.5, z], [top[0], h + 0.16, top[2]]], 0.042, 7); b.rope(Array.from({ length: 12 }, (_, i) => { const a = i * 0.62; return [top[0] + Math.cos(a) * 0.052, h - 0.05 + i * 0.012, top[2] + Math.sin(a) * 0.052] as V3; }), 0.011, 4); return top; };
    const A = post(-w / 2, 0, hf), B = post(w / 2, 0, hf), C = post(-w / 2, -d, hb), D = post(w / 2, -d, hb);
    const pole = (p: V3, q: V3, y = 0) => k.timber(0.8).tube([[p[0], p[1] + y, p[2]], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + y - 0.03, (p[2] + q[2]) / 2], [q[0], q[1] + y, q[2]]], 0.028, 6);
    pole(A, B); pole(C, D); pole(A, C); pole(B, D);
    // Roof: panels of different cloth, sagging between the poles and overhanging the front.
    const n = Math.round(w / 0.62), P = (u: number, v: number): V3 => {
      const x = (A[0] * (1 - u) + B[0] * u) * (1 - v) + (C[0] * (1 - u) + D[0] * u) * v, y = (A[1] * (1 - u) + B[1] * u) * (1 - v) + (C[1] * (1 - u) + D[1] * u) * v, z = (A[2] * (1 - u) + B[2] * u) * (1 - v) + (C[2] * (1 - u) + D[2] * u) * v;
      const e = v < 0 ? -v : 0;
      return [x * (1 + 0.05 * (1 - v)), y + 0.045 - 0.17 * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.max(0, v)) - 0.03 * Math.abs(Math.sin(Math.PI * u * n)) - e * 0.25, z + e * d * 0.3];
    };
    for (let i = 0; i < n; i++) { c.mat(L.canvas, hue(roof[i % roof.length]!, r.f(0.82, 1.12))); c.surf((u, v) => P((i + u) / n, v * 1.12 - 0.1), 4, 10, { exact: true, su: w / n, wind: (_, v) => 0.3 * Math.sin(Math.PI * v) }); c.surf((u, v) => { const p = P((i + u) / n, -0.1); return [p[0], p[1] - v * (0.12 + 0.09 * Math.sin(Math.PI * u)), p[2] + 0.01]; }, 5, 3, { wind: (_, v) => v * 0.8, flip: true }); }
    if (r.chance(0.8)) { c.mat(L.canvas, hue(r.pick(['#a99876', '#8a4a34', '#6d6f73']))); const u0 = r.f(0.2, 0.6); c.surf((u, v) => { const p = P(u0 + u * 0.16, 0.3 + v * 0.3); return [p[0], p[1] + 0.012, p[2]]; }, 3, 3, { wind: () => 0.2 }); }
    // Back cloth glows when the sun is behind it. It never covers the full width.
    if (o.back) { c.mat(L.canvas, hue(o.back)); const s0 = r.chance(0.5) ? 0 : 0.36; c.surf((u, v) => { const q = s0 + u * 0.64; return [C[0] + (D[0] - C[0]) * q + 0.02 * Math.sin(v * 5), hb - 0.05 - v * 1.75 - 0.06 * Math.abs(Math.sin(u * 9)) * (1 - v), -d + 0.05 * Math.sin(u * 15) * (0.4 + v)]; }, 22, 9, { wind: (_, v) => v * 0.55 }); }
    // Trestles, with a cloth thrown over one of them.
    const tables = Math.max(1, Math.round(w / 2.3)), tw = 2.05;
    for (let i = 0; i < tables; i++) {
      const x = (i - (tables - 1) / 2) * (tw + 0.12) + r.j(0.05), z = -0.62;
      k.put('trestle', { x, z, ry: r.j(0.03) });
      if (i === 0) c.mat(L.canvas, hue(r.pick(['#7d4434', '#5c6f68', '#a08a62']))).surf((u, v) => { const a = v < 0.5 ? 0 : (v - 0.5) * 2; return [x + (u - 0.5) * (1.7 + 0.06 * a), 0.829 - a * (0.42 + 0.05 * Math.sin(u * 7)), z - 0.3 + Math.min(v, 0.5) * 1.34 + 0.02 * a + 0.022 * a * Math.sin(u * 24)]; }, 26, 10, { wind: (_, v) => Math.max(0, v - 0.6) * 0.5, flip: true });
      for (const [dz, gap] of [[0.17, 0.36], [-0.19, 0.3]] as const) for (let q = -0.84; q < 0.9; q += gap * r.f(0.9, 1.25)) k.put(r.pick(g.table), { x: x + q, y: 0.832, z: z + dz + r.j(0.03), ry: r.j(0.6), s: r.f(0.6, 0.8) });
      // Taller stock at the back of the table breaks the skyline of the stall.
      if (r.chance(0.8)) { k.put('crate', { x: x + r.f(-0.5, 0.5), y: 0.832, z: z - 0.34, ry: r.j(0.1), s: 0.7 }); }
      k.put(r.pick(['crate', 'crateLong', 'sackPile'] as const), { x: x + r.j(0.3), z: z - 0.02, ry: r.j(0.2), s: 0.85 });
    }
    for (let i = 0; i < Math.round(w * 1.9); i++) { const x = -w / 2 + 0.3 + r.f(0, w - 0.6); k.put(r.pick(g.floor), { x, z: 0.12 + r.f(0, 0.3), ry: r.f(0, 6), s: r.f(0.8, 1.02) }); }
    k.put('crateTall', { x: w / 2 - 0.45, z: -d + 0.4, ry: 0.1 }); k.put('stool', { x: -w / 2 + 0.6, z: -d + 0.55, ry: 0.7 });
    if (g.hang[0] === 'hangingCoat' || g.hang[0] === 'pansHanging') { for (let x = -w / 2 + 0.7; x < w / 2 - 0.4; x += 1.25) k.put(g.hang[0], { x, y: hf - 0.12, z: -0.06 }); }
    else for (let x = -w / 2 + 0.35; x < w / 2 - 0.2; x += r.f(0.42, 0.7)) { const l = r.f(0.08, 0.36); b.rope([[x, hf, -0.02], [x, hf - l, -0.02]], 0.005, 4); k.put(r.pick(g.hang), { x, y: hf - l - 0.38, z: -0.02, ry: r.f(0, 6), s: 0.95 }); }
    if (o.lit) { b.rope([[0.2, hb - 0.28, -d * 0.5], [0.2, 2.0, -d * 0.5]], 0.006, 4); k.put('lantern', { x: 0.2, y: 1.66, z: -d * 0.5, s: 1.15 }); k.lamp(0.2, 1.8, -d * 0.5, 0.8, 5.5); }
  });
}

/** Quay crane: timber jib over the drop, seen as a silhouette against the haze. */
function crane(k: Kit, s: number) {
  const { b } = k;
  k.at(facadeFrame(s, -1, LEFT - 0.55, 0.05), () => {
    b.mat(L.stone, grey(0.95)).lathe([[0, 0], [0.8, 0], [0.78, 0.35], [0.6, 0.42], [0, 0.42]], 18);
    k.timber(0.62).box(0.34, 4.6, 0.34, { y: 2.5, bevel: 0.03, grain: 'y' });
    b.beam([0, 4.3, -0.1], [0, 7.4, -4.2], 0.24, 0.26, 0.08).beam([0, 1.3, -0.1], [0, 5.6, -1.9], 0.18).beam([0, 4.75, 0.1], [0, 4.75, -0.6], 0.2);
    for (const x of [-0.24, 0.24]) b.beam([x, 1.1, 0.1], [x, 4.5, 0], 0.08, 0.16);
    b.mat(L.iron).tube(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 6.283; return [0.32, 1.5 + Math.sin(a) * 0.36, Math.cos(a) * 0.36] as V3; }), 0.022, 6); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; b.beam([0.32, 1.5, 0], [0.32, 1.5 + Math.sin(a) * 0.36, Math.cos(a) * 0.36], 0.025); }
    b.mat(L.rope, [0.9, 0.85, 0.75]).lathe([[0.16, -0.3], [0.2, -0.28], [0.2, 0.2], [0.16, 0.24]], 14, { y: 1.5, rz: Math.PI / 2 });
    b.rope([[0, 1.7, 0.18], [0, 4.7, 0.3], [0, 7.5, -4.25]], 0.018).rope([[0, 7.4, -4.3], [0.03, 3.1, -4.3]], 0.016);
    b.rope([[0, 7.45, -4.2], [0, 5.2, 0.2], [0, 0.4, 2.0]], 0.014);
    b.mat(L.iron).lathe([[0, -0.04], [0.16, -0.04], [0.16, 0.04], [0, 0.04]], 14, { y: 7.32, z: -4.25, rz: Math.PI / 2 });
    for (const x of [-0.42, 0.42]) b.rope([[0.03, 3.1, -4.3], [x, 2.36, -4.3]], 0.01, 4);
    k.put('crateLong', { y: 2.02, z: -4.3, s: 1.05 });
  });
}

/** Stalls stop short of each other on purpose: each gap throws a band of sun over the road. */
export function buildRim(kitAt: (s: number, detail?: number) => Kit) {
  const S = (s: number, w: number, t: Theme, roof: string[], o = {}) => stall(kitAt(s, s > 44 ? 0.45 : 1), s, w, t, roof, o);
  S(-0.35, 3.0, 'pots', ['#a58350', '#9a7a4a', '#b39a6a'], { back: '#a98a58' });
  S(4.1, 3.1, 'fish', ['#7f8f88', '#a9a083', '#7f8f88'], { back: '#8d9a90' });
  S(9.6, 2.9, 'lamps', ['#a5503a', '#b7a27c', '#a5503a'], { back: '#b0603f', lit: true });
  S(14.6, 2.3, 'curios', ['#b08a4e'], { back: '#8f7d5c' });
  S(18.2, 2.9, 'cloth', ['#8a4a34', '#a99876', '#54736b'], { back: '#b58a45' });
  S(30.6, 3.2, 'produce', ['#b98f4a', '#b7a27c'], { back: '#9a8a68' });
  S(34.2, 2.6, 'fish', ['#5f7a72', '#a99876'], { back: '#a98a58' });
  S(39.2, 3.2, 'cloth', ['#b08a4e', '#a99876'], { back: '#a5503a' });
  S(43.6, 3.0, 'pots', ['#a5503a', '#b7a27c'], {});
  S(61.5, 3.4, 'cloth', ['#b08a4e'], {});
  parapet(kitAt(1), -3, 5.6); railing(kitAt(7), 5.6, 8.2); parapet(kitAt(10), 8.2, 11.2); railing(kitAt(12.5), 11.2, 13.4); parapet(kitAt(15), 13.4, 19.8);
  railing(kitAt(21), 19.8, 22.1); railing(kitAt(27), 26.3, 29); parapet(kitAt(32), 29, 41); railing(kitAt(41.5), 41, 42.6); parapet(kitAt(44, 0.5), 42.6, 47);
  parapet(kitAt(62, 0.5), 57, 67);
  for (const [s, h, l] of [[2.1, 7.6, 0.12], [7.0, 8.2, -0.1], [12.7, 7.4, 0.16], [20.6, 8.0, 0.08], [27.2, 7.7, -0.12], [32.6, 8.0, 0.1], [37.0, 7.6, -0.08], [41.6, 7.9, 0.1]] as const) mast(kitAt(s), s, h, l);
  crane(kitAt(28.0), 28.0);
  void hang;
}
