import { L } from '../render/layers';
import { SIGNS } from './signs';
import { Builder, grey, hang, hue, ring, type V2, type V3 } from './builder';

/** Procedural props. Each stands on y=0 around the origin, in metres, facing +Z. */
export interface PropDef {
  build: (b: Builder) => void;
  /** Small litter skips the shadow pass and disappears with distance. */
  litter?: boolean;
  /** Distance in metres beyond which it is not drawn. */
  far?: number;
}

const wood = (b: Builder, v = 1, warm = 0) => b.mat(L.beam, [v * (1 + warm), v, v * (1 - warm)]);
const plank = (b: Builder, v = 1) => b.mat(L.planks, grey(v));
const iron = (b: Builder, v = 1) => b.mat(L.iron, grey(v));
const brass = (b: Builder, v = 1) => b.mat(L.brass, grey(v));
const cloth = (b: Builder, hex: string, g = 1) => b.mat(L.canvas, hue(hex, g));

function barrel(b: Builder, h = 0.92, R = 0.34, r = 0.27, open = false) {
  const prof: V2[] = [];
  const n = b.q > 0.6 ? 9 : 5;
  for (let i = 0; i <= n; i++) { const t = i / n; prof.push([r + (R - r) * Math.sin(Math.PI * (0.08 + 0.84 * t)), t * h]); }
  b.mat(L.planks, [0.92, 0.84, 0.74]).lathe([[0, 0.01], [prof[0]![0], 0], ...prof.slice(1), [prof[n]![0] - 0.025, h], [prof[n]![0] - 0.03, h - 0.045], ...(open ? ([[prof[n]![0] - 0.04, h * 0.55]] as V2[]) : ([[0, h - 0.045]] as V2[]))], 20);
  iron(b, 0.9);
  for (const t of [0.07, 0.24, 0.76, 0.93]) { const rr = r + (R - r) * Math.sin(Math.PI * (0.08 + 0.84 * t)) + 0.004; b.lathe([[rr, t * h - 0.02], [rr + 0.005, t * h - 0.018], [rr + 0.005, t * h + 0.018], [rr, t * h + 0.02]], 20); }
}
function crate(b: Builder, w: number, h: number, d: number, lid = true, tone = 1) {
  const t = 0.022, r = b.rng;
  plank(b, tone);
  const rows = Math.max(2, Math.round(h / 0.13)), ph = h / rows;
  for (let i = 0; i < rows; i++) {
    const y = ph * (i + 0.5), g = r.f(0.004, 0.012);
    b.tint = grey(tone * r.f(0.78, 1.12));
    b.box(w, ph - g, t, { y, z: d / 2 - t / 2, rz: r.j(0.006), grain: 'x' }).box(w, ph - g, t, { y, z: -d / 2 + t / 2, rz: r.j(0.006), grain: 'x' });
    b.box(t, ph - g, d - t * 2, { y, x: w / 2 - t / 2, grain: 'z' }).box(t, ph - g, d - t * 2, { y, x: -w / 2 + t / 2, grain: 'z' });
  }
  b.tint = grey(tone * 0.82);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    b.box(0.055, h + 0.004, 0.02, { x: x * (w / 2 - 0.034), y: h / 2, z: z * (d / 2 + 0.008), grain: 'y' });
    b.box(0.02, h + 0.004, 0.055, { x: x * (w / 2 + 0.008), y: h / 2, z: z * (d / 2 - 0.034), grain: 'y' });
  }
  if (lid) { const n = Math.max(2, Math.round(d / 0.14)); for (let i = 0; i < n; i++) { b.tint = grey(tone * r.f(0.85, 1.15)); b.box(w + 0.01, 0.02, d / n - 0.008, { y: h + 0.004 + r.f(0, 0.004), z: -d / 2 + (d / n) * (i + 0.5), ry: r.j(0.008), grain: 'x' }); } }
  else { b.mat(L.dirt, grey(0.35), { ao: 0.4 }).box(w - 0.05, 0.02, d - 0.05, { y: h * 0.45, bevel: 0 }); }
}
function basket(b: Builder, R: number, r: number, h: number, handles = true, tint: V3 = [1, 0.95, 0.88]) {
  b.mat(L.wicker, tint).lathe([[0, 0.005], [r, 0], [(R + r) / 2 + 0.02, h * 0.5], [R, h], [R - 0.022, h], [(R + r) / 2 - 0.005, h * 0.5], [r - 0.02, 0.03], [0, 0.03]], 20);
  b.tube(ring(R - 0.008, h, b.seg(18, 8)), 0.017, 6, { caps: false });
  if (handles) for (const s of [-1, 1]) b.tube(Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI; return [Math.cos(a) * 0.09, h - 0.02 + Math.sin(a) * 0.09, s * (R - 0.01)] as V3; }), 0.012, 5);
}
function pile(b: Builder, n: number, R: number, y: number, one: (i: number) => void, layers = 3) {
  const r = b.rng;
  let k = 0;
  for (let l = 0; l < layers; l++) {
    const rr = R * (1 - l / layers), c = Math.max(1, Math.round((n * (rr / R) ** 2) / (layers * 0.62)));
    for (let i = 0; i < c && k < n; i++, k++) { const a = i * 2.4 + l, q = rr * Math.sqrt((i + 0.4) / c); b.at({ x: Math.cos(a) * q, z: Math.sin(a) * q, y: y + l * R * 0.34, ry: r.f(0, 6), rx: r.j(0.5), rz: r.j(0.5) }, () => one(k)); }
  }
}
const fruit = (b: Builder, hexes: string[], s: number) => () => { b.mat(L.organic, hue(b.rng.pick(hexes), b.rng.f(0.8, 1.15))).blob(s * b.rng.f(0.88, 1.1), s * b.rng.f(0.85, 1), s, { y: s * 0.8, seg: 8, lump: 0.05 }); };
function fish(b: Builder, l: number, hex: string) {
  b.mat(L.organic, hue(hex)).surf((u, v) => { const a = u * 6.2832, t = v, w = Math.sin(Math.PI * Math.pow(t, 0.72)) * 0.13 * l + (t > 0.86 ? (t - 0.86) * 0.1 * l : 0.004); return [Math.cos(a) * w * (t > 0.88 ? 0.25 : 0.5), Math.sin(a) * w * (t > 0.86 ? 1.8 : 1) + 0.02, (t - 0.5) * l]; }, 7, 8, { closeU: true, flip: true });
}
function sack(b: Builder, h: number, w: number, hex: string, tied = true) {
  const s = b.rng.f(0, 9);
  cloth(b, hex).surf((u, v) => {
    const a = -u * 6.2832, t = v, body = t < 0.78 ? Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.62)), 0.55) : 0.95 - (t - 0.78) * (tied ? 3.4 : 0.6), wr = 1 + 0.07 * Math.sin(a * 5 + s + t * 4) + 0.05 * Math.sin(a * 2 + s);
    const R = w * Math.max(0.12, body) * wr * (t === 0 ? 0.55 : 1), sq = 1 + 0.16 * Math.cos(a * 4) * (t < 0.7 ? 1 : 0);
    return [Math.cos(a) * R * sq + 0.04 * t * Math.sin(s), t * h, Math.sin(a) * R * 0.78 * sq];
  }, 18, 12, { closeU: true });
  if (tied) { cloth(b, hex, 0.9).at({ y: h * 0.96, x: 0.04 * Math.sin(s) }, () => b.lathe([[w * 0.14, 0], [w * 0.36, h * 0.13], [w * 0.3, h * 0.12], [w * 0.1, 0.02]], 10)); b.rope(ring(w * 0.2, h * 0.94, 8).map((p) => [p[0] + 0.04 * Math.sin(s), p[1], p[2]] as V3), 0.009); }
  else { b.mat(L.straw, [1.1, 1.0, 0.8]).blob(w * 0.86, 0.06, w * 0.68, { y: h * 0.96, seg: 10 }); }
}
function wheel(b: Builder, R: number, spokes = 10, w = 0.07) {
  // Lies in the XY plane, axle along Z.
  wood(b, 0.9);
  b.at({ rx: Math.PI / 2 }, () => {
    b.lathe([[R - 0.07, -w / 2], [R - 0.012, -w / 2], [R - 0.012, w / 2], [R - 0.07, w / 2], [R - 0.07, -w / 2]], 26);
    iron(b, 1.1).lathe([[R - 0.012, -w / 2 - 0.004], [R, -w / 2], [R, w / 2], [R - 0.012, w / 2 + 0.004]], 26);
    wood(b, 0.75).lathe([[0, -0.1], [0.05, -0.1], [0.075, -0.05], [0.075, 0.05], [0.05, 0.1], [0, 0.1]], 12);
    iron(b).cyl(0.026, 0.02, 0.05, 8, { y: 0.095 });
  });
  wood(b, 0.95);
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 6.2832; b.beam([Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0], [Math.cos(a) * (R - 0.06), Math.sin(a) * (R - 0.06), 0], 0.034, 0.026); }
}
function lantern(b: Builder, lit = 1, s = 1) {
  b.push({ s });
  brass(b, 0.8).lathe([[0, 0], [0.085, 0], [0.09, 0.012], [0.075, 0.03], [0.062, 0.035]], 12);
  b.mat(L.glass, [2, 1.5, 0.9], { em: 0.62 * lit }).lathe([[0.055, 0.035], [0.074, 0.09], [0.07, 0.17], [0.05, 0.215]], 12);
  brass(b, 0.75).lathe([[0.052, 0.213], [0.085, 0.222], [0.06, 0.255], [0.026, 0.285], [0.026, 0.305], [0, 0.31]], 12);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.2832 + 0.4; b.tube([[Math.cos(a) * 0.078, 0.02, Math.sin(a) * 0.078], [Math.cos(a) * 0.088, 0.12, Math.sin(a) * 0.088], [Math.cos(a) * 0.076, 0.225, Math.sin(a) * 0.076]], 0.004, 4); }
  b.tube(Array.from({ length: 8 }, (_, i) => { const a = (i / 7) * Math.PI; return [Math.cos(a) * 0.055, 0.29 + Math.sin(a) * 0.075, 0] as V3; }), 0.004, 4);
  b.pop();
}
function legs(b: Builder, w: number, d: number, h: number, t = 0.05, splay = 0.04) {
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.beam([x * (w / 2 + splay), 0, z * (d / 2 + splay)], [x * w / 2, h, z * d / 2], t);
}
function jar(b: Builder, p: V2[], hex: string, g = 1) { b.mat(L.ceramic, hue(hex, g)).lathe(p, 18); }

const CLOTHS = ['#8a4a34', '#b58a45', '#4c6f69', '#6d6f73', '#a99876', '#7a5a48', '#8f6a3c', '#5b4f49'];

export const PROPS = {
  barrel: { build: (b) => barrel(b) },
  barrelOpen: { build: (b) => { barrel(b, 0.86, 0.33, 0.27, true); b.mat(L.organic, hue('#8f9688')); for (let i = 0; i < 9; i++) b.at({ x: b.rng.j(0.13), z: b.rng.j(0.13), y: 0.74 + b.rng.f(0, 0.04), ry: b.rng.f(0, 6), rx: b.rng.j(0.5) }, () => fish(b, 0.3, b.rng.pick(['#8c948c', '#9a8f7a', '#707c7c']))); } },
  tub: { build: (b) => { barrel(b, 0.42, 0.37, 0.33, true); b.mat(L.glass, [0.7, 0.9, 0.9]).cyl(0.3, 0.3, 0.02, 18, { y: 0.3, bevel: 0 }); } },
  crate: { build: (b) => crate(b, 0.62, 0.46, 0.46) },
  crateLong: { build: (b) => crate(b, 1.05, 0.34, 0.42, true, 0.9) },
  crateTall: { build: (b) => { crate(b, 0.6, 0.82, 0.6, true, 0.85); b.mat(L.canvas, hue('#9c8a68')).box(0.3, 0.16, 0.004, { y: 0.52, z: 0.325, rz: 0.05, bevel: 0 }); } },
  crateProduce: { build: (b) => { crate(b, 0.62, 0.24, 0.42, false); for (let i = 0; i < 26; i++) b.at({ x: ((i % 7) - 3) * 0.083 + b.rng.j(0.015), z: (Math.floor(i / 7) - 1.5) * 0.095 + b.rng.j(0.015), y: 0.15 + b.rng.f(0, 0.05) }, fruit(b, ['#a8542c', '#b86a2e', '#9c4a28'], 0.047)); } },
  crateGourd: { build: (b) => { crate(b, 0.7, 0.26, 0.46, false, 0.9); for (let i = 0; i < 11; i++) b.at({ x: ((i % 4) - 1.5) * 0.15 + b.rng.j(0.02), z: (Math.floor(i / 4) - 1) * 0.14, y: 0.12 + b.rng.f(0, 0.05), ry: b.rng.f(0, 6) }, () => { b.mat(L.organic, hue(b.rng.pick(['#6b6a38', '#8a7a3c', '#5a6240', '#a4823e']))).blob(0.078, 0.075, 0.1, { y: 0.07, seg: 10, lump: 0.09 }); wood(b, 0.6).cyl(0.01, 0.007, 0.05, 5, { y: 0.13, rz: 0.4 }); }); } },
  crateBottles: { build: (b) => { crate(b, 0.52, 0.22, 0.36, false, 1.05); for (let i = 0; i < 12; i++) { const h = b.rng.f(0.24, 0.33); b.mat(L.glass, b.rng.pick([[0.8, 1.5, 1.2], [1.6, 1.1, 0.5], [0.9, 1.2, 1.4], [0.6, 0.8, 0.6]] as V3[])).lathe([[0, 0.06], [0.036, 0.06], [0.038, 0.08], [0.037, h * 0.62], [0.014, h * 0.8], [0.013, h], [0.017, h + 0.005], [0.016, h + 0.02], [0, h + 0.02]], 9, { x: ((i % 4) - 1.5) * 0.115, z: (Math.floor(i / 4) - 1) * 0.105, rz: b.rng.j(0.09), rx: b.rng.j(0.09) }); } } },
  crateBroken: { build: (b) => { b.at({ rz: 0.32, y: 0.08, ry: 0.3 }, () => crate(b, 0.6, 0.34, 0.44, false, 0.8)); plank(b, 0.95); for (let i = 0; i < 5; i++) b.box(b.rng.f(0.3, 0.6), 0.02, 0.1, { x: b.rng.f(0.2, 0.75), z: b.rng.j(0.45), y: 0.012 + i * 0.009, ry: b.rng.f(0, 3), rx: b.rng.j(0.06) }); } },
  basket: { build: (b) => basket(b, 0.29, 0.2, 0.3) },
  basketTall: { build: (b) => { basket(b, 0.24, 0.17, 0.58, true, [0.86, 0.8, 0.72]); for (let i = 0; i < 6; i++) cloth(b, b.rng.pick(CLOTHS)).at({ x: b.rng.j(0.09), z: b.rng.j(0.09), y: 0.3, rx: b.rng.j(0.16), rz: b.rng.j(0.16) }, () => b.cyl(0.045, 0.045, b.rng.f(0.4, 0.62), 10)); } },
  basketProduce: { build: (b) => { basket(b, 0.31, 0.22, 0.24); b.mat(L.straw).blob(0.26, 0.05, 0.26, { y: 0.18, seg: 10 }); pile(b, 34, 0.24, 0.18, fruit(b, ['#8f9a4e', '#a8a04c', '#7c8444'], 0.045)); } },
  basketFish: { build: (b) => { basket(b, 0.36, 0.3, 0.13, false, [0.9, 0.86, 0.8]); for (let i = 0; i < 18; i++) b.at({ x: b.rng.j(0.17), z: b.rng.j(0.17), y: 0.075 + i * 0.0045, ry: 0.5 + b.rng.j(0.6), rz: Math.PI / 2 + b.rng.j(0.3) }, () => fish(b, b.rng.f(0.26, 0.36), b.rng.pick(['#8c948c', '#a59a84', '#6f7c7e', '#9a7a60']))); } },
  eelTrap: { build: (b) => { b.at({ rz: Math.PI / 2, y: 0.19, x: 0.4 }, () => { b.mat(L.wicker, [0.8, 0.74, 0.62]).lathe([[0.06, 0], [0.17, 0.06], [0.19, 0.3], [0.18, 0.58], [0.1, 0.74], [0.13, 0.8], [0.11, 0.8], [0.08, 0.73], [0.05, 0.5]], 16); }); b.rope([[0.38, 0.33, 0], [0.2, 0.42, 0.05], [0.0, 0.38, 0]], 0.008); } },
  crabPot: { build: (b) => { wood(b, 0.7); b.box(0.66, 0.03, 0.46, { y: 0.015 }); for (const x of [-0.3, 0, 0.3]) b.tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [x, 0.03 + Math.sin(a) * 0.34, Math.cos(a) * 0.21] as V3; }), 0.013, 5); b.mat(L.rope, [0.55, 0.6, 0.55]); for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * Math.PI; b.tube([[-0.3, 0.03 + Math.sin(a) * 0.335, Math.cos(a) * 0.205], [0.3, 0.03 + Math.sin(a) * 0.335, Math.cos(a) * 0.205]], 0.005, 4); } for (let i = 0; i < 8; i++) b.tube(Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * Math.PI; return [-0.28 + i * 0.08, 0.03 + Math.sin(a) * 0.337, Math.cos(a) * 0.207] as V3; }), 0.004, 3); } },
  amphora: { build: (b) => { jar(b, [[0, 0], [0.07, 0], [0.09, 0.04], [0.19, 0.26], [0.2, 0.4], [0.13, 0.56], [0.075, 0.62], [0.07, 0.7], [0.1, 0.74], [0.095, 0.755], [0.06, 0.745], [0.055, 0.6]], '#9a5f40'); for (const s of [-1, 1]) b.tube([[s * 0.075, 0.68, 0], [s * 0.17, 0.69, 0], [s * 0.2, 0.6, 0], [s * 0.165, 0.5, 0]], 0.014, 6); } },
  jarSquat: { build: (b) => { jar(b, [[0, 0], [0.13, 0], [0.2, 0.09], [0.21, 0.18], [0.15, 0.28], [0.12, 0.3], [0.14, 0.33], [0.125, 0.335], [0.1, 0.3]], '#5d7a70'); cloth(b, '#b39a6c').lathe([[0, 0.352], [0.12, 0.345], [0.146, 0.325], [0.16, 0.28], [0.15, 0.285]], 14); b.rope(ring(0.142, 0.31, 12), 0.006); } },
  jarTall: { build: (b) => jar(b, [[0, 0], [0.15, 0], [0.17, 0.03], [0.24, 0.35], [0.25, 0.55], [0.18, 0.76], [0.15, 0.8], [0.19, 0.84], [0.17, 0.85], [0.13, 0.8], [0.15, 0.7]], '#8c7a5c') },
  potStack: { build: (b) => { for (let i = 0; i < 5; i++) jar(b, [[0, 0], [0.09, 0], [0.14, 0.13], [0.15, 0.13], [0.15, 0.16], [0.13, 0.16], [0.08, 0.03]].map(([x, y]) => [x!, y! + i * 0.055] as V2), i % 2 ? '#9c6244' : '#8a5238'); for (let i = 0; i < 3; i++) b.at({ x: 0.3, z: 0.05 }, () => jar(b, [[0, 0], [0.09, 0], [0.14, 0.13], [0.15, 0.16], [0.13, 0.16], [0.08, 0.03]].map(([x, y]) => [x!, y! + i * 0.055] as V2), '#94583c')); } },
  bottles: { build: (b) => { const g: V3[] = [[0.8, 1.6, 1.3], [1.7, 1.1, 0.5], [1, 1.3, 1.5], [0.6, 0.8, 0.6]]; for (let i = 0; i < 7; i++) { const h = b.rng.f(0.16, 0.36), w = b.rng.f(0.03, 0.055); b.mat(L.glass, b.rng.pick(g)).lathe([[0, 0], [w, 0], [w * 1.05, 0.02], [w, h * 0.55], [w * 0.4, h * 0.75], [w * 0.36, h], [w * 0.48, h + 0.01], [0, h + 0.015]], 10, { x: (i - 3) * 0.105 + b.rng.j(0.02), z: b.rng.j(0.06) }); } } },
  sack: { build: (b) => sack(b, 0.66, 0.24, '#a48b62') },
  sackOpen: { build: (b) => sack(b, 0.46, 0.26, '#94805c', false) },
  sackPile: { build: (b) => { const h = ['#a48b62', '#93794f', '#a9966f']; const one = (x: number, y: number, z: number, ry: number) => { cloth(b, b.rng.pick(h)).blob(0.36, 0.13, 0.23, { x, y: y + 0.1, z, ry, flat: 0.25, pow: 0.72, seg: 14, rz: b.rng.j(0.05) }); }; one(-0.3, 0, 0.02, 0.1); one(0.36, 0, -0.02, -0.12); one(-0.28, 0, -0.45, 0.2); one(0.35, 0, -0.44, 0); one(0.02, 0.19, -0.05, 0.05); one(-0.05, 0.19, -0.42, -0.2); one(0.05, 0.38, -0.2, 0.25); } },
  clothRolls: { build: (b) => { let k = 0; for (let row = 0; row < 3; row++) for (let i = 0; i < 5 - row; i++, k++) cloth(b, CLOTHS[k % CLOTHS.length]!).at({ x: (i - (4 - row) / 2) * 0.145, y: 0.075 + row * 0.122, z: b.rng.j(0.05), rx: Math.PI / 2, ry: 0 }, () => { const l = b.rng.f(0.78, 0.95); b.lathe([[0, -l / 2], [0.05, -l / 2 + 0.004], [0.068, -l / 2], [0.072, -l / 2 + 0.01], [0.072, l / 2 - 0.01], [0.068, l / 2], [0.05, l / 2 - 0.004], [0, l / 2]], 14); }); } },
  clothBolts: { build: (b) => { for (let i = 0; i < 6; i++) cloth(b, CLOTHS[(i * 3 + 1) % CLOTHS.length]!).box(0.52 + b.rng.j(0.03), 0.055, 0.3 + b.rng.j(0.02), { y: 0.03 + i * 0.056, ry: b.rng.j(0.1), x: b.rng.j(0.02), bevel: 0.02 }); } },
  ropeCoil: { build: (b) => { b.tint = [0.95, 0.9, 0.82]; b.mat(L.rope, [0.95, 0.9, 0.82]); const p: V3[] = []; const turns = 6, n = b.q > 0.6 ? 18 : 9; for (let i = 0; i <= turns * n; i++) { const a = (i / n) * 6.2832; p.push([Math.cos(a) * (0.24 + 0.012 * Math.sin(a * 1.7)), 0.024 + (i / n) * 0.036, Math.sin(a) * (0.24 + 0.012 * Math.cos(a * 1.3))]); } p.push([0.33, 0.12, 0.1], [0.42, 0.02, 0.24], [0.6, 0.02, 0.2]); b.tube(p, 0.022, 7, { uvAround: 0.16, uvLen: 1 }); } },
  netHeap: { build: (b) => { b.mat(L.wicker, [0.34, 0.42, 0.40]).blob(0.5, 0.2, 0.38, { y: 0.13, flat: 0.3, lump: 0.2, seg: 20 }).blob(0.26, 0.13, 0.2, { x: 0.12, y: 0.29, z: -0.04, lump: 0.22, seg: 14, ry: 1 }); for (let i = 0; i < 26; i++) { const a = b.rng.f(0, 6.28), r0 = b.rng.f(0.1, 0.5), c = b.rng.f(0.5, 1.6); b.mat(L.rope, grey(b.rng.f(0.5, 0.8))); b.tube(Array.from({ length: 7 }, (_, k) => { const t = a + (k / 6) * c, q = r0 + 0.05 * Math.sin(k); return [Math.cos(t) * q, 0.06 + 0.29 * Math.max(0, 1 - (q / 0.56) ** 2) + 0.012, Math.sin(t) * q * 0.78] as V3; }), 0.007, 4); } for (let i = 0; i < 7; i++) { const a = b.rng.f(0, 6.28), q = b.rng.f(0.2, 0.48); b.mat(L.organic, hue(i % 3 ? '#b5793a' : '#9c3f2c')).blob(0.05, 0.045, 0.05, { x: Math.cos(a) * q, z: Math.sin(a) * q * 0.8, y: 0.08 + 0.27 * (1 - (q / 0.56) ** 2), seg: 9 }); } } },
  floats: { build: (b) => { const p = hang([0, 1.5, 0], [0.06, 0, 0.05], -0.02, 10); b.rope(p, 0.01); for (let i = 1; i < 10; i++) { b.mat(i % 3 ? L.organic : L.glass, i % 3 ? hue(i % 2 ? '#a5432e' : '#b98c4c') : [0.9, 1.6, 1.4]).blob(0.075, 0.075, 0.075, { x: p[i]![0] + b.rng.j(0.05), y: p[i]![1], z: p[i]![2] + 0.05, seg: 10, lump: 0.02 }); } } },
  lantern: { build: (b) => lantern(b) },
  lanternDead: { build: (b) => lantern(b, 0) },
  lampPost: { build: (b) => {
    iron(b, 0.9).lathe([[0, 0], [0.15, 0], [0.15, 0.06], [0.11, 0.1], [0.1, 0.34], [0.075, 0.4], [0.058, 0.46], [0.045, 1.4], [0.06, 1.43], [0.06, 1.47], [0.042, 1.5], [0.034, 3.1], [0.05, 3.14], [0.03, 3.2], [0, 3.3]], 14);
    b.tube([[0, 2.96, 0], [0.18, 3.12, 0], [0.42, 3.16, 0], [0.56, 3.06, 0]], 0.017, 6); b.tube([[0, 2.6, 0], [0.2, 2.72, 0], [0.33, 2.95, 0], [0.4, 3.14, 0]], 0.011, 5);
    b.at({ x: 0.56, y: 2.62 }, () => lantern(b, 1, 1.25)); } },
  tableLamp: { build: (b) => { brass(b).lathe([[0, 0], [0.08, 0], [0.085, 0.015], [0.03, 0.04], [0.02, 0.09], [0.05, 0.13], [0.055, 0.17], [0.03, 0.2]], 12); b.mat(L.glass, [2, 1.6, 1], { em: 0.6 }).lathe([[0.028, 0.2], [0.05, 0.25], [0.035, 0.32], [0.026, 0.42], [0.022, 0.42]], 12); } },
  balance: { build: (b) => { wood(b, 0.7).box(0.42, 0.045, 0.2, { y: 0.0225, bevel: 0.012 }); brass(b, 1.05).lathe([[0, 0.045], [0.05, 0.045], [0.045, 0.06], [0.016, 0.09], [0.012, 0.42], [0.022, 0.44], [0.012, 0.47], [0, 0.5]], 12); b.at({ y: 0.44, rz: 0.1 }, () => { b.beam([-0.24, 0, 0], [0.24, 0, 0], 0.014, 0.02); for (const s of [-1, 1]) { const y = -0.24; b.at({ x: s * 0.24, rz: -0.1 }, () => { for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.28; b.tube([[0, 0, 0], [Math.cos(a) * 0.075, y, Math.sin(a) * 0.075]], 0.002, 3); } b.lathe([[0, y - 0.025], [0.05, y - 0.02], [0.085, y], [0.08, y], [0.048, y - 0.014], [0, y - 0.018]], 14); }); } }); for (let i = 0; i < 4; i++) b.cyl(0.02 - i * 0.003, 0.018 - i * 0.003, 0.035 - i * 0.005, 9, { x: -0.13 + i * 0.05, y: 0.045, z: 0.06 }); } },
  stool: { build: (b) => { wood(b, 0.95); legs(b, 0.2, 0.2, 0.42, 0.036, 0.06); b.beam([-0.13, 0.18, -0.13], [0.13, 0.18, -0.13], 0.022).beam([-0.13, 0.18, 0.13], [0.13, 0.18, 0.13], 0.022); b.cyl(0.17, 0.175, 0.04, 16, { y: 0.42, bevel: 0.01 }); } },
  bench: { build: (b) => { plank(b, 0.95); for (const x of [-0.55, 0.55]) { b.box(0.05, 0.4, 0.26, { x, y: 0.2, grain: 'y' }); } b.box(1.4, 0.045, 0.16, { y: 0.42, z: -0.085, ry: 0.006, bevel: 0.01 }).box(1.4, 0.045, 0.16, { y: 0.418, z: 0.085, ry: -0.008, bevel: 0.01 }); b.beam([-0.55, 0.2, 0], [0.55, 0.2, 0], 0.04, 0.07); } },
  chair: { build: (b) => { wood(b, 0.85); b.beam([-0.19, 0, 0.18], [-0.18, 0.45, 0.17], 0.035).beam([0.19, 0, 0.18], [0.18, 0.45, 0.17], 0.035); b.beam([-0.19, 0, -0.2], [-0.18, 0.95, -0.24], 0.036).beam([0.19, 0, -0.2], [0.18, 0.95, -0.24], 0.036); for (const y of [0.62, 0.76, 0.9]) b.box(0.36, 0.06, 0.018, { y, z: -0.205 - (y - 0.45) * 0.07 }); b.mat(L.wicker, [0.9, 0.85, 0.75]).box(0.4, 0.03, 0.4, { y: 0.45, bevel: 0.01 }); wood(b, 0.85).beam([-0.18, 0.2, 0.17], [0.18, 0.2, 0.17], 0.022); } },
  table: { build: (b) => { wood(b, 0.9); legs(b, 1.35, 0.6, 0.76, 0.065, 0.02); b.beam([-0.68, 0.66, -0.3], [0.68, 0.66, -0.3], 0.03, 0.09).beam([-0.68, 0.66, 0.3], [0.68, 0.66, 0.3], 0.03, 0.09); plank(b, 1.05); for (let i = 0; i < 5; i++) { b.tint = grey(b.rng.f(0.86, 1.16)); b.box(1.6 + b.rng.j(0.02), 0.035, 0.152, { y: 0.78 + b.rng.j(0.003), z: (i - 2) * 0.157, ry: b.rng.j(0.004), bevel: 0.006 }); } } },
  trestle: { build: (b) => { wood(b, 0.85); for (const x of [-0.75, 0.75]) { b.beam([x - 0.04, 0, -0.32], [x, 0.76, 0.06], 0.045).beam([x + 0.04, 0, 0.32], [x, 0.76, -0.06], 0.045); b.box(0.07, 0.06, 0.62, { x, y: 0.76, grain: 'z' }); b.beam([x, 0.25, -0.2], [x, 0.25, 0.2], 0.025, 0.05); } plank(b); for (let i = 0; i < 4; i++) { b.tint = grey(b.rng.f(0.8, 1.15)); b.box(2.05 + b.rng.j(0.05), 0.032, 0.172, { x: b.rng.j(0.03), y: 0.806 + b.rng.j(0.003), z: (i - 1.5) * 0.18, ry: b.rng.j(0.006), bevel: 0.006 }); } } },
  handcart: { build: (b) => {
    for (const z of [-0.44, 0.44]) b.at({ y: 0.4, z, x: 0.08 }, () => wheel(b, 0.4));
    iron(b).tube([[0.08, 0.4, -0.5], [0.08, 0.4, 0.5]], 0.02, 6);
    wood(b, 0.95); for (const z of [-0.3, 0.3]) b.beam([-0.62, 0.5, z], [1.5, 0.62, z * 0.92], 0.055, 0.07, 0.02); b.beam([1.36, 0.61, -0.28], [1.36, 0.61, 0.28], 0.04);
    b.beam([0.95, 0, -0.28], [0.9, 0.56, -0.28], 0.04).beam([0.95, 0, 0.28], [0.9, 0.56, 0.28], 0.04);
    plank(b, 0.95); for (let i = 0; i < 6; i++) { b.tint = grey(b.rng.f(0.8, 1.15)); b.box(0.215, 0.025, 0.7, { x: -0.53 + i * 0.225, y: 0.553 + i * 0.012, rz: 0.055, grain: 'z' }); }
    for (const z of [-0.36, 0.36]) for (let i = 0; i < 2; i++) b.box(1.36, 0.12, 0.022, { x: 0.03, y: 0.65 + i * 0.135, z: z + Math.sign(z) * i * 0.012, rz: 0.055, rx: Math.sign(z) * 0.09 }); b.box(0.022, 0.25, 0.7, { x: -0.65, y: 0.65, rz: 0.05, grain: 'z' }); } },
  wheel: { build: (b) => b.at({ y: 0.4, rx: -0.2 }, () => wheel(b, 0.4)) },
  ladder: { build: (b) => { wood(b, 0.9); for (const x of [-0.2, 0.2]) b.beam([x * 1.12, 0, 0.0], [x, 3.0, 0], 0.045, 0.06, 0.01); for (let i = 0; i < 9; i++) b.tube([[-0.21, 0.28 + i * 0.31, 0], [0.21, 0.28 + i * 0.31 + b.rng.j(0.01), 0]], 0.017, 6); } },
  broom: { build: (b) => { wood(b, 1.05).tube([[0, 0.3, 0], [0.01, 0.9, 0.005], [0, 1.45, 0]], 0.014, 6); b.mat(L.straw, [1.05, 0.95, 0.75]).lathe([[0, 0], [0.12, 0], [0.085, 0.16], [0.045, 0.32], [0.02, 0.36]], 10, { oval: 0.45 }); b.rope(ring(0.05, 0.28, 8).map((p) => [p[0], p[1], p[2] * 0.5] as V3), 0.006); } },
  oars: { build: (b) => { for (let i = 0; i < 4; i++) b.at({ x: i * 0.11 - 0.16, rz: b.rng.j(0.06), rx: -0.02 * i, ry: b.rng.j(0.4) }, () => { wood(b, b.rng.f(0.85, 1.15)); b.tube([[0, 0.7, 0], [0, 2.5, 0]], 0.021, 6); b.surf((u, v) => { const a = u * 6.2832, w = 0.075 * Math.pow(Math.sin(Math.PI * (0.15 + 0.8 * v)), 0.5) * (1 - v * 0.5); return [Math.cos(a) * Math.max(0.02, w), v * 0.75, Math.sin(a) * 0.014]; }, 8, 6, { closeU: true, flip: true }); if (i % 2) b.mat(L.paintwood, hue('#3F7A70')).tube([[0, 0.76, 0], [0, 0.95, 0]], 0.0225, 6); }); } },
  anchor: { build: (b) => { iron(b); b.at({ rx: -0.24, y: 0.03 }, () => { b.tube([[0, 0.05, 0], [0, 1.0, 0]], (t) => 0.034 - 0.01 * t, 7); b.tube(Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.1 + 0.8 * (i / 10)); return [Math.cos(a) * 0.42, 0.44 + Math.sin(a) * 0.42, 0] as V3; }), (t) => 0.018 + 0.02 * Math.sin(Math.PI * t), 7); for (const s of [-1, 1]) b.extrude([[0, 0.12], [0.075, -0.05], [0, -0.09], [-0.075, -0.05]], 0.02, { x: s * 0.41, y: 0.33, rz: s * -0.5 }); b.tube([[-0.24, 0.86, 0.0], [0.24, 0.86, 0]], 0.018, 6); b.tube(ring(0.075, 0, 12).map((p) => [p[0], 1.07 + p[2], 0] as V3), 0.012, 5); }); } },
  bell: { build: (b) => { wood(b, 0.8); for (const x of [-0.3, 0.3]) b.beam([x, 0, 0], [x * 0.95, 0.95, 0], 0.07); b.box(0.78, 0.08, 0.09, { y: 0.98 }); for (const x of [-0.3, 0.3]) b.box(0.09, 0.06, 0.44, { x, y: 0.03 }); brass(b, 0.95).lathe([[0.2, 0.4], [0.215, 0.42], [0.17, 0.52], [0.14, 0.7], [0.1, 0.8], [0.03, 0.84], [0.03, 0.92], [0, 0.93]], 18); b.lathe([[0.19, 0.4], [0.15, 0.53], [0.12, 0.72], [0, 0.8]].reverse() as V2[], 14); } },
  bucket: { build: (b) => { b.mat(L.planks, [0.85, 0.78, 0.7]).lathe([[0, 0], [0.11, 0], [0.145, 0.27], [0.13, 0.27], [0.1, 0.03], [0, 0.03]], 14); iron(b).lathe([[0.121, 0.05], [0.126, 0.05], [0.128, 0.075], [0.122, 0.075]], 14).lathe([[0.137, 0.2], [0.142, 0.2], [0.144, 0.225], [0.138, 0.225]], 14); b.tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [Math.cos(a) * 0.145, 0.25 + Math.sin(a) * 0.13, 0.05 * Math.sin(a)] as V3; }), 0.005, 4); } },
  ledgers: { build: (b) => { for (let i = 0; i < 6; i++) { const w = b.rng.f(0.2, 0.28), h = b.rng.f(0.025, 0.05), y = [0, 0.05, 0.095, 0.135, 0.18, 0.215][i]!; b.at({ y, ry: b.rng.j(0.35) }, () => { b.mat(L.canvas, [1.6, 1.45, 1.15]).box(w - 0.012, h - 0.008, w * 0.72 - 0.012, { y: h / 2, bevel: 0 }); b.mat(L.organic, hue(b.rng.pick(['#6d2f22', '#2f4f47', '#4d3a2a', '#7a5a2c']))).box(w, 0.005, w * 0.72, { y: h }).box(w, 0.005, w * 0.72, { y: 0.003 }).box(0.006, h, w * 0.72, { x: -w / 2, y: h / 2 }); }); } } },
  fishRack: { build: (b) => { wood(b, 0.8); for (const x of [-0.9, 0.9]) { b.beam([x, 0, -0.35], [x, 1.75, 0.02], 0.045).beam([x, 0, 0.35], [x, 1.75, -0.02], 0.045); } for (const [y, z] of [[1.68, 0], [1.2, 0.13], [1.2, -0.13]] as V2[]) { b.beam([-1.05, y, z], [1.05, y - 0.02, z], 0.03, 0.03, 0.02); wood(b, 0.8); const n = 11; for (let i = 0; i < n; i++) b.at({ x: -0.82 + (i * 1.64) / (n - 1), y: y - 0.2, z, rx: Math.PI / 2, ry: 0, rz: b.rng.j(0.4) }, () => fish(b, b.rng.f(0.28, 0.36), b.rng.pick(['#8a7458', '#7a6a55', '#967a56']))); wood(b, 0.8); } } },
  chest: { build: (b) => { plank(b, 0.75).box(0.7, 0.32, 0.42, { y: 0.16, bevel: 0.01 }); b.surf((u, v) => { const a = u * Math.PI; return [(v - 0.5) * 0.7, 0.325 + Math.sin(a) * 0.15, -Math.cos(a) * 0.21]; }, 10, 2, { flip: true }); b.extrude(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI; return [Math.cos(a) * 0.21, Math.sin(a) * 0.15] as V2; }), 0.02, { x: 0.345, y: 0.325, ry: Math.PI / 2 }).extrude(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI; return [Math.cos(a) * 0.21, Math.sin(a) * 0.15] as V2; }), 0.02, { x: -0.345, y: 0.325, ry: Math.PI / 2 }); iron(b); for (const x of [-0.25, 0.25]) b.bar(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [x, 0.325 + Math.sin(a) * 0.156, Math.cos(a) * 0.216] as V3; }), 0.045, 0.008).box(0.045, 0.32, 0.008, { x, y: 0.16, z: 0.214 }); brass(b).box(0.09, 0.11, 0.02, { y: 0.29, z: 0.22 }); } },
  cage: { build: (b) => { iron(b, 0.8).cyl(0.2, 0.2, 0.03, 16); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832; b.tube([[Math.cos(a) * 0.19, 0.02, Math.sin(a) * 0.19], [Math.cos(a) * 0.19, 0.36, Math.sin(a) * 0.19], [Math.cos(a) * 0.12, 0.47, Math.sin(a) * 0.12], [0, 0.52, 0]], 0.004, 3); } b.tube(ring(0.192, 0.2, 14), 0.005, 4).tube(ring(0.192, 0.36, 14), 0.005, 4).tube(ring(0.04, 0, 8).map((p) => [p[0], 0.56 + p[2], 0] as V3), 0.005, 4); } },
  buoy: { build: (b) => { b.mat(L.paint, hue('#A8432F')).lathe([[0, 0], [0.1, 0.02], [0.3, 0.26], [0.33, 0.4]], 18); b.mat(L.paint, hue('#c9b896')).lathe([[0.33, 0.4], [0.31, 0.55]], 18); b.mat(L.paint, hue('#A8432F')).lathe([[0.31, 0.55], [0.17, 0.78], [0.06, 0.86], [0, 0.87]], 18); iron(b).tube([[0, 0.85, 0], [0, 1.15, 0]], 0.018, 6).tube(ring(0.06, 0, 10).map((p) => [p[0], 1.2 + p[2], 0] as V3), 0.01, 5); } },
  washbasin: { build: (b) => { wood(b, 0.85); legs(b, 0.36, 0.36, 0.7, 0.035); b.box(0.44, 0.03, 0.44, { y: 0.7 }); b.mat(L.ceramic, hue('#c8bda4')).lathe([[0, 0.72], [0.1, 0.72], [0.23, 0.84], [0.235, 0.85], [0.215, 0.85], [0.09, 0.74], [0, 0.735]], 18); b.mat(L.glass, [0.8, 1, 1]).cyl(0.185, 0.185, 0.006, 16, { y: 0.815, bevel: 0 }); cloth(b, '#b7a582').surf((u, v) => [(u - 0.5) * 0.22 + 0.02 * Math.sin(v * 9), 0.7 - Math.max(0, v - 0.3) * 0.5, 0.17 + Math.min(v, 0.3) * 0.2 + 0.012 * Math.sin(u * 12)], 8, 8); } },
  tileStack: { build: (b) => { for (let i = 0; i < 9; i++) b.mat(L.ceramic, hue(i % 3 === 0 ? '#8a5a40' : i % 3 === 1 ? '#5f8078' : '#a08a64')).box(0.3, 0.026, 0.3, { y: 0.014 + i * 0.029, ry: b.rng.j(0.09), x: b.rng.j(0.012), bevel: 0.006 }); b.mat(L.ceramic, hue('#5f8078')).box(0.3, 0.026, 0.3, { x: 0.27, y: 0.13, rz: 1.12, bevel: 0.006 }); } },
  pipes: { build: (b) => { for (let i = 0; i < 6; i++) { const row = i < 3 ? 0 : i < 5 ? 1 : 2, k = i < 3 ? i - 1 : i < 5 ? i - 3.5 : 0; b.at({ y: 0.07 + row * 0.115, z: k * 0.135, x: b.rng.j(0.12), rz: Math.PI / 2 }, () => iron(b, b.rng.f(0.8, 1.2)).lathe([[0.05, -0.85], [0.065, -0.85], [0.065, 0.74], [0.082, 0.76], [0.082, 0.87], [0.06, 0.87], [0.05, 0.6]], 12)); } } },
  bollard: { build: (b) => { iron(b, 0.75).lathe([[0, 0], [0.22, 0], [0.22, 0.04], [0.14, 0.09], [0.12, 0.42], [0.19, 0.5], [0.2, 0.56], [0.13, 0.63], [0, 0.65]], 16); b.mat(L.rope, [0.9, 0.86, 0.78]); const p: V3[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 12) * 6.28; p.push([Math.cos(a) * 0.155, 0.16 + i * 0.0045, Math.sin(a) * 0.155]); } p.push([0.4, 0.2, -0.1], [0.75, 0.03, -0.24]); b.tube(p, 0.024, 6, { uvAround: 0.16 }); } },
  tankSmall: { build: (b) => { b.mat(L.corrugated, [0.95, 0.9, 0.85]).lathe([[0, 0.5], [0.6, 0.5], [0.6, 1.6], [0.58, 1.62], [0, 1.78]], 24); wood(b, 0.8); for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) b.beam([x * 1.08, 0, z * 1.08], [x, 0.5, z], 0.09); b.box(1.2, 0.07, 0.12, { y: 0.46, z: 0.4 }).box(1.2, 0.07, 0.12, { y: 0.46, z: -0.4 }); iron(b).tube([[0.5, 0.56, 0.3], [0.66, 0.5, 0.42], [0.66, 0, 0.44]], 0.03, 7); } },
  planter: { build: (b) => { b.mat(L.stone, [0.95, 0.9, 0.82]).lathe([[0, 0], [0.19, 0], [0.26, 0.3], [0.29, 0.31], [0.29, 0.36], [0.24, 0.36], [0.22, 0.28]], 16); b.mat(L.dirt, grey(0.6)).cyl(0.23, 0.23, 0.02, 14, { y: 0.27, bevel: 0 }); for (let i = 0; i < 46; i++) { const a = b.rng.f(0, 6.28), q = b.rng.f(0, 0.18), h = b.rng.f(0.3, 0.72), l = b.rng.f(0.05, 0.3); b.mat(L.straw, b.rng.pick([[0.75, 0.85, 0.5], [0.95, 0.9, 0.55], [0.6, 0.75, 0.5]] as V3[]), { wind: 0 }); b.tube([[Math.cos(a) * q, 0.27, Math.sin(a) * q], [Math.cos(a) * (q + l * 0.35), 0.27 + h * 0.6, Math.sin(a) * (q + l * 0.35)], [Math.cos(a) * (q + l), 0.27 + h, Math.sin(a) * (q + l)]], (t) => 0.006 * (1 - t * 0.9), 3, { caps: false }); } } },
  boat: { build: (b) => { b.at({ rz: 0.0 }, () => { const hull = (o: number) => (u: number, v: number): V3 => { const t = u * 2 - 1, w = (0.62 - o) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), 0.62), a = (v - 0.5) * Math.PI; return [t * (1.9 - o), 0.5 - Math.cos(a) * (0.42 - o) + 0.2 * t * t + (Math.abs(Math.sin(a)) > 0.9 ? 0 : 0), Math.sin(a) * w]; }; b.mat(L.paintwood, hue('#4f7068')).surf(hull(0), 20, 12, { flip: true }); b.mat(L.planks, grey(0.8), { ao: 0.6 }).surf(hull(0.035), 20, 12); wood(b, 0.9); for (const s of [-1, 1]) b.bar(Array.from({ length: 15 }, (_, i) => { const t = (i / 14) * 1.96 - 0.98; return [t * 1.9, 0.51 + 0.2 * t * t, s * 0.62 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), 0.62)] as V3; }), 0.05, 0.04); for (const x of [-0.8, 0.2, 0.95]) b.box(0.22, 0.03, 1.05 - Math.abs(x) * 0.2, { x, y: 0.42, grain: 'z' }); }); } },
  aFrame: { build: (b) => { wood(b, 0.9); for (const s of [-1, 1]) b.at({ z: s * 0.17, rx: -s * 0.19 }, () => { b.beam([-0.27, 0, 0], [-0.27, 0.95, 0], 0.035).beam([0.27, 0, 0], [0.27, 0.95, 0], 0.035); b.mat(L.paintwood, hue('#2c3a36')).box(0.52, 0.66, 0.018, { y: 0.56 }).mat(L.paintwood, grey(0.95)).sign(SIGNS.ebb, 0.5, 0.62, { y: 0.56, z: s * 0.0105, ry: s > 0 ? 0 : Math.PI }); wood(b, 0.9).box(0.56, 0.04, 0.03, { y: 0.92 }).box(0.56, 0.04, 0.03, { y: 0.2 }); }); } },
  drum: { build: (b) => { b.mat(L.paint, hue('#7d3a2a')).lathe([[0, 0], [0.28, 0], [0.29, 0.015], [0.28, 0.03], [0.28, 0.28], [0.292, 0.29], [0.28, 0.3], [0.28, 0.57], [0.292, 0.58], [0.28, 0.59], [0.28, 0.84], [0.29, 0.855], [0.27, 0.86], [0.265, 0.84], [0, 0.84]], 22); } },
  drumBlue: { build: (b) => { b.mat(L.paint, hue('#4d6a70')).lathe([[0, 0], [0.28, 0], [0.29, 0.015], [0.28, 0.03], [0.28, 0.28], [0.292, 0.29], [0.28, 0.3], [0.28, 0.57], [0.292, 0.58], [0.28, 0.59], [0.28, 0.84], [0.29, 0.855], [0.27, 0.86], [0.265, 0.84], [0, 0.84]], 22); } },
  brazier: { build: (b) => { iron(b, 0.8).lathe([[0, 0.42], [0.12, 0.42], [0.22, 0.56], [0.24, 0.68], [0.225, 0.68], [0.2, 0.57], [0, 0.5]], 14); for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.28; b.tube([[Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24], [Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12]], 0.014, 5); } for (let i = 0; i < 14; i++) b.mat(L.organic, i % 3 ? [0.12, 0.09, 0.08] : [0.62, 0.13, 0.03], { em: i % 3 === 0 ? 0.30 : 0 }).blob(0.05, 0.035, 0.045, { x: b.rng.j(0.13), z: b.rng.j(0.13), y: 0.6 + b.rng.f(0, 0.05), seg: 7, lump: 0.15 }); } },
  salvage: { build: (b) => { brass(b, 0.9).lathe([[0, 0], [0.09, 0], [0.1, 0.02], [0.04, 0.05], [0.035, 0.14], [0.13, 0.2], [0.14, 0.32], [0.12, 0.34], [0.115, 0.22], [0, 0.17]], 14); b.mat(L.ceramic, hue('#5f8078')).at({ x: 0.26, rz: 0.2, y: 0.02 }, () => b.lathe([[0, 0], [0.06, 0], [0.1, 0.12], [0.05, 0.24], [0.06, 0.27], [0.045, 0.27], [0.035, 0.22]], 12)); iron(b).at({ x: -0.25, y: 0.12, rx: 0.2 }, () => { b.at({ rx: Math.PI / 2 }, () => b.lathe([[0.04, -0.012], [0.12, -0.012], [0.12, 0.012], [0.04, 0.012], [0.04, -0.012]], 18)); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; b.box(0.026, 0.03, 0.022, { x: Math.cos(a) * 0.13, y: Math.sin(a) * 0.13, rz: a }); } }); } },
  helmet: { build: (b) => { brass(b, 0.95).lathe([[0, 0], [0.24, 0], [0.25, 0.03], [0.18, 0.07], [0.15, 0.1], [0.19, 0.2], [0.185, 0.31], [0.13, 0.41], [0.03, 0.45], [0.02, 0.48], [0, 0.48]], 20); for (const a of [0, 1.7, -1.7]) b.at({ ry: a }, () => b.at({ z: 0.175, y: 0.25, rx: Math.PI / 2 }, () => { brass(b, 1.1).lathe([[0.05, 0], [0.075, 0], [0.075, 0.03], [0.055, 0.035], [0.05, 0]], 14); b.mat(L.glass, [0.6, 0.9, 0.9]).cyl(0.052, 0.052, 0.012, 12, { bevel: 0 }); })); } },
  sluiceValve: { build: (b) => { iron(b, 0.85).lathe([[0, 0], [0.2, 0], [0.2, 0.05], [0.1, 0.08], [0.1, 0.42], [0.17, 0.45], [0.17, 0.52], [0.06, 0.56], [0.03, 0.8], [0, 0.8]], 16); b.mat(L.paint, hue('#A8432F')).tube(ring(0.21, 0.78, 20), 0.018, 6, { caps: false }); for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.2832; b.beam([0, 0.78, 0], [Math.cos(a) * 0.21, 0.78, Math.sin(a) * 0.21], 0.02); } } },
  hangingCoat: { build: (b) => { for (const [x, h] of [[-0.22, '#4c5f58'], [0.24, '#7a5a3a']] as const) cloth(b, h).surf((u, v) => { const a = -u * 6.2832, w = 0.1 + 0.11 * v + 0.02 * Math.sin(a * 6 + x * 9) * v; return [x + Math.cos(a) * w * 1.15, -0.08 - v * 1.05, Math.sin(a) * w * 0.42 + 0.06]; }, 18, 9, { closeU: true }); wood(b, 0.7).tube([[-0.5, 0, 0], [0.5, 0, 0]], 0.014, 6); } },
  pansHanging: { build: (b) => { wood(b, 0.7).tube([[-0.6, 0, 0], [0.6, -0.01, 0]], 0.014, 6); for (let i = 0; i < 6; i++) b.at({ x: -0.5 + i * 0.2, y: -0.02, rx: Math.PI / 2 + 0.05, rz: b.rng.j(0.1) }, () => { const r = b.rng.f(0.07, 0.105); (i % 2 ? brass(b, 0.8) : iron(b, 0.9)).lathe([[0, 0.05], [r * 0.8, 0.05], [r, 0], [r * 0.94, 0], [r * 0.74, 0.04], [0, 0.04]], 14, { z: 0.24 + r }); b.beam([0, 0.004, 0], [0, 0.004, 0.24], 0.016, 0.005); }); } },
  // Litter: scattered in the hundreds, never casts, fades early.
  pebble: { litter: true, far: 22, build: (b) => { b.mat(L.stone, [0.95, 0.9, 0.84]).blob(0.05, 0.026, 0.04, { y: 0.012, seg: 7, lump: 0.12 }); } },
  straw: { litter: true, far: 24, build: (b) => { for (let i = 0; i < 9; i++) { const a = b.rng.f(0, 6.28), l = b.rng.f(0.08, 0.22), x = b.rng.j(0.14), z = b.rng.j(0.14); b.mat(L.straw, [1.15, 1.02, 0.72]); b.tube([[x, 0.006 + i * 0.0015, z], [x + Math.cos(a) * l * 0.5, 0.012 + b.rng.f(0, 0.012), z + Math.sin(a) * l * 0.5], [x + Math.cos(a + 0.2) * l, 0.006, z + Math.sin(a + 0.2) * l]], 0.0028, 3, { caps: false }); } } },
  scrap: { litter: true, far: 26, build: (b) => { cloth(b, '#a8977a').surf((u, v) => [(u - 0.5) * 0.2 + 0.02 * v, 0.012 + 0.03 * Math.abs(Math.sin(u * 4 + v * 2)) + 0.012 * Math.sin(v * 7), (v - 0.5) * 0.15], 5, 5, { flip: true }); } },
  chip: { litter: true, far: 20, build: (b) => { plank(b, 1.1).box(0.13, 0.012, 0.03, { y: 0.008, ry: 0.2 }).box(0.08, 0.01, 0.022, { x: 0.1, z: 0.05, y: 0.007, ry: 1.1 }); } },
  shell: { litter: true, far: 18, build: (b) => { b.mat(L.ceramic, hue('#c4b8a4')).blob(0.028, 0.014, 0.034, { y: 0.008, seg: 7, lump: 0.05 }).blob(0.02, 0.012, 0.024, { x: 0.06, z: 0.03, y: 0.006, seg: 7 }); } },
  cobbleLoose: { litter: true, far: 40, build: (b) => { b.mat(L.stone, [0.85, 0.8, 0.74]).blob(0.085, 0.06, 0.07, { y: 0.03, seg: 9, lump: 0.09, pow: 0.8 }); } },
} satisfies Record<string, PropDef>;

export type PropName = keyof typeof PROPS;
export const PROP_NAMES = Object.keys(PROPS) as PropName[];

