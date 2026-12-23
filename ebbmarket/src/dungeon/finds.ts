import { Matrix4, Mesh, Vector3, type Object3D } from 'three';
import { Builder, grey, hue, ring, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { L } from '../render/layers';
import { roomMaterial } from './shell';
import type { SunShadows } from '../render/shadows';
import type { Nook } from './plan';

/** Something worth carrying up: what it weighs in kilos, what it might fetch in marks, how easily it breaks from 0 to 1. */
export interface Kind { id: string; name: string; kg: number; marks: number; frail: number; big?: boolean; /** Only from a creature. */ prize?: boolean; often: number; build: (b: Builder, r: Rng) => void }
const brass = (b: Builder, v = 1, green = 0.3) => b.mat(L.brass, [v, v * 0.97, v * 0.9], { l2: L.ceramic, mix: green * 0.3 }), glass = (b: Builder, t: V3) => b.mat(L.glass, t), wood = (b: Builder, v = 0.9) => b.mat(L.beam, grey(v)), iron = (b: Builder, v = 0.8) => b.mat(L.iron, grey(v));
const TEAL: V3 = [0.55, 1.25, 1.15], AMBER: V3 = [1.7, 1.05, 0.45], GREEN: V3 = [0.7, 1.35, 0.8];

export const KINDS: Kind[] = [
  { id: 'kettle', name: 'Copper kettle', kg: 3, marks: 14, frail: 0, often: 3, build: (b) => {
    b.mat(L.brass, hue('#a85c38', 1.5)).lathe([[0, 0], [0.105, 0], [0.128, 0.025], [0.132, 0.07], [0.108, 0.135], [0.062, 0.165], [0.058, 0.172], [0, 0.174]], 26).lathe([[0, 0.172], [0.055, 0.172], [0.045, 0.188], [0.012, 0.196], [0.010, 0.208], [0.018, 0.218], [0, 0.228]], 16);
    b.tube([[0.11, 0.055, 0], [0.17, 0.075, 0], [0.195, 0.13, 0], [0.225, 0.155, 0]], (t) => 0.024 - 0.012 * t, 10); iron(b, 0.7).tube([[-0.075, 0.150, 0], [-0.095, 0.235, 0], [-0.03, 0.290, 0], [0.04, 0.288, 0], [0.095, 0.232, 0], [0.075, 0.150, 0]], 0.008, 8); wood(b, 0.6).tube([[-0.045, 0.287, 0], [0.045, 0.287, 0]], 0.015, 10); } },
  { id: 'float', name: 'Glass float', kg: 1, marks: 18, frail: 0.9, often: 3, build: (b) => {
    glass(b, TEAL).blob(0.125, 0.125, 0.125, { y: 0.128, lump: 0.015, seg: 22 }).lathe([[0, 0.24], [0.026, 0.243], [0.028, 0.256], [0, 0.262]], 12); b.mat(L.rope, [0.85, 0.75, 0.6]);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; b.tube(Array.from({ length: 11 }, (_, k) => { const p = (k / 10) * Math.PI, t = a + Math.sin(p * 2) * 0.24; return [Math.sin(p) * Math.cos(t) * 0.131, 0.128 - Math.cos(p) * 0.131, Math.sin(p) * Math.sin(t) * 0.131] as V3; }), 0.0045, 5); } b.tube(ring(0.131, 0.128, 24), 0.005, 5); } },
  { id: 'plate', name: 'Mosaic plate', kg: 4, marks: 40, frail: 0.25, often: 0, prize: true, build: (b) => {
    b.at({ rx: 0.04, y: 0.03 }, () => { b.mat(L.stone, hue('#7d7866')).lathe([[0, 0], [0.18, 0], [0.205, 0.012], [0.20, 0.035], [0, 0.038]], 9, { crease: 0.4 }); const C = ['#c9b98f', '#1f4a4e', '#8d3e26', '#5d7a74']; for (let k = 0; k < 6; k++) { const R = 0.018 + k * 0.030, n = Math.max(4, Math.round(R * 230)); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; if (k > 4 && i % 7 === 3) continue; b.mat(L.ceramic, hue(C[k === 0 ? 2 : (k + (i % 6 === 0 ? 1 : 0)) % 4]!, 1.1)).box(0.021, 0.008, 0.023, { x: Math.cos(a) * R, z: Math.sin(a) * R, y: 0.041, ry: -a, bevel: 0.002 }); } } }); } },
  { id: 'bell', name: 'Bath bell', kg: 5, marks: 34, frail: 0, often: 2, build: (b) => {
    brass(b, 0.95, 0.7).lathe([[0.118, 0], [0.126, 0.004], [0.112, 0.035], [0.088, 0.075], [0.078, 0.13], [0.066, 0.165], [0.034, 0.185], [0, 0.188]], 28).lathe([[0, 0.183], [0.055, 0.155], [0.070, 0.10], [0.106, 0.004], [0.118, 0]], 28).lathe([[0.094, 0.062], [0.099, 0.066], [0.094, 0.071]], 28); iron(b).tube([[-0.028, 0.18, 0], [-0.03, 0.215, 0], [0, 0.235, 0], [0.03, 0.215, 0], [0.028, 0.18, 0]], 0.010, 8); wood(b, 0.6).tube([[0, 0.225, 0], [0, 0.35, 0.01]], (t) => 0.018 + 0.006 * Math.sin(t * 6), 10); } },
  { id: 'tap', name: 'Brass tap', kg: 2, marks: 12, frail: 0, often: 3, build: (b) => {
    b.at({ rz: Math.PI / 2, y: 0.045, x: 0.09 }, () => { brass(b, 1.05).lathe([[0, -0.02], [0.042, -0.02], [0.042, 0], [0.024, 0.006], [0.022, 0.06], [0.034, 0.072], [0.034, 0.11], [0.022, 0.122], [0.020, 0.17]], 20).tube([[0, 0.16, 0], [0, 0.205, 0], [0.022, 0.235, 0], [0.055, 0.232, 0]], 0.020, 12).lathe([[0.010, 0], [0.010, 0.04]], 10, { x: 0.03, y: 0.09, rz: -Math.PI / 2 }); b.at({ x: 0.075, y: 0.09 }, () => { for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; b.tube([[0, 0, 0], [0, Math.sin(a) * 0.045, Math.cos(a) * 0.045]], 0.007, 8).blob(0.012, 0.012, 0.012, { y: Math.sin(a) * 0.048, z: Math.cos(a) * 0.048, seg: 10, lump: 0 }); } b.mat(L.ceramic, hue('#e6dfcc')).blob(0.008, 0.014, 0.014, { x: 0.006, seg: 10, lump: 0 }); }); }); } },
  { id: 'scent', name: 'Scent bottles', kg: 1, marks: 22, frail: 1, often: 3, build: (b) => {
    wood(b, 0.75).box(0.26, 0.018, 0.13, { y: 0.009, bevel: 0.004 }); for (const [w, h, d, x, y, z] of [[0.26, 0.05, 0.008, 0, 0.04, 0.061], [0.26, 0.05, 0.008, 0, 0.04, -0.061], [0.008, 0.05, 0.13, 0.126, 0.04, 0], [0.008, 0.05, 0.13, -0.126, 0.04, 0]] as const) b.box(w, h, d, { x, y, z, bevel: 0.002 });
    ([[TEAL, 1], [AMBER, 0.85], [GREEN, 1.1], [AMBER, 1]] as const).forEach(([t, s], i) => { const x = -0.09 + i * 0.06; glass(b, t).lathe([[0, 0.018], [0.022, 0.018], [0.025, 0.026], [0.025, 0.018 + 0.055 * s], [0.010, 0.018 + 0.08 * s], [0.009, 0.018 + 0.10 * s], [0.013, 0.018 + 0.105 * s]], 14, { x, z: (i % 2) * 0.02 - 0.01 }); brass(b, 1.1, 0).blob(0.012, 0.015, 0.012, { x, z: (i % 2) * 0.02 - 0.01, y: 0.018 + 0.117 * s, seg: 10, lump: 0 }); }); } },
  { id: 'basin', name: 'Enamel basin', kg: 3, marks: 9, frail: 0.1, often: 3, big: true, build: (b) => {
    b.mat(L.ceramic, hue('#d8d6c8', 1.1), { l2: L.iron, mix: 0.12 }).lathe([[0, 0.004], [0.11, 0.004], [0.13, 0.016], [0.205, 0.095], [0.235, 0.100], [0.238, 0.106], [0.205, 0.106], [0.125, 0.024], [0, 0.016]], 34); b.mat(L.ceramic, hue('#28505a')).tube(ring(0.236, 0.104, 34), 0.006, 6); } },
  { id: 'linen', name: 'Folded linen', kg: 2, marks: 8, frail: 0, often: 3, build: (b, r) => {
    const C = ['#cbbfa4', '#b9ad92', '#a5503a', '#cbbfa4', '#3d6466']; for (let i = 0; i < 5; i++) b.mat(L.canvas, hue(C[i]!, 1.05)).box(0.30 - i * 0.008, 0.032, 0.23 - i * 0.006, { y: 0.018 + i * 0.033, ry: r.j(0.06), bevel: 0.014 }); b.mat(L.rope, [0.8, 0.7, 0.5]).tube([[0, 0.002, 0.121], [0, 0.17, 0.118], [0, 0.178, 0], [0, 0.17, -0.118], [0, 0.002, -0.121]], 0.005, 6).tube([[-0.02, 0.178, 0.02], [0.03, 0.186, -0.01], [-0.01, 0.184, -0.03]], 0.005, 6); } },
  { id: 'ledger', name: 'Bath ledger', kg: 2, marks: 16, frail: 0.15, often: 2, build: (b) => {
    b.at({ rx: 0 }, () => { b.mat(L.waxed, hue('#5a2f22')).box(0.25, 0.010, 0.34, { y: 0.005, bevel: 0.003 }).box(0.25, 0.010, 0.34, { y: 0.067, bevel: 0.003 }).tube([[-0.123, 0.036, -0.168], [-0.123, 0.036, 0.168]], 0.034, 12); b.mat(L.canvas, hue('#c8b88e', 1.1)).box(0.235, 0.052, 0.325, { y: 0.036, x: 0.004, bevel: 0.002 }); for (const [x, z] of [[0.108, 0.153], [0.108, -0.153]] as const) brass(b, 1).box(0.036, 0.076, 0.036, { x, z, y: 0.036, bevel: 0.004 }); b.mat(L.canvas, hue('#9a3b28')).box(0.018, 0.002, 0.12, { x: 0.02, y: 0.02, z: 0.205 }); }); } },
  { id: 'glass', name: 'Weather glass', kg: 1, marks: 30, frail: 0.7, often: 2, build: (b) => {
    b.at({ rx: -Math.PI / 2 + 0.22, y: 0.026, z: 0.03 }, () => { wood(b, 0.7).extrude([[0.05, 0.16], [0.082, 0.05], [0.10, -0.03], [0.07, -0.115], [0, -0.14], [-0.07, -0.115], [-0.10, -0.03], [-0.082, 0.05], [-0.05, 0.16], [0, 0.19]], 0.030, { bevel: 0.006 }); b.at({ y: -0.035, z: 0.012, rx: Math.PI / 2 }, () => { brass(b, 1.15, 0).lathe([[0.060, 0], [0.080, 0], [0.084, 0.012], [0.076, 0.022], [0.066, 0.020], [0.062, 0.008]], 30); b.mat(L.ceramic, hue('#e9e1c9', 1.15)).lathe([[0, 0.008], [0.064, 0.008]], 24); }); iron(b, 0.4).beam([0, -0.035, 0.024], [0.028, 0.005, 0.024], 0.005).beam([0, -0.035, 0.026], [-0.034, -0.05, 0.026], 0.004); brass(b, 1.1).box(0.030, 0.10, 0.006, { y: 0.10, z: 0.018, bevel: 0.002 }); glass(b, AMBER).tube([[0, 0.065, 0.024], [0, 0.14, 0.024]], 0.005, 8); }); } },
  { id: 'clock', name: 'Tide clock', kg: 6, marks: 44, frail: 0.6, often: 1, big: true, build: (b) => {
    wood(b, 0.65).box(0.30, 0.05, 0.17, { y: 0.025, bevel: 0.012 }).box(0.25, 0.30, 0.13, { y: 0.20, bevel: 0.010 }).extrude([[-0.15, 0], [0.15, 0], [0.12, 0.03], [0.06, 0.07], [0, 0.09], [-0.06, 0.07], [-0.12, 0.03]], 0.15, { y: 0.35, bevel: 0.006 }); b.at({ y: 0.22, z: 0.066, rx: Math.PI / 2 }, () => { brass(b, 1.1).lathe([[0.086, 0], [0.104, 0], [0.108, 0.010], [0.098, 0.020], [0.088, 0.016]], 32); b.mat(L.ceramic, hue('#e4dcc4', 1.1)).lathe([[0, 0.005], [0.09, 0.005]], 28); }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; iron(b, 0.35).box(0.005, i % 3 ? 0.010 : 0.018, 0.003, { x: Math.sin(a) * 0.074, y: 0.22 + Math.cos(a) * 0.074, z: 0.073, rz: -a }); } iron(b, 0.3).beam([0, 0.22, 0.077], [0.046, 0.262, 0.077], 0.006).beam([0, 0.22, 0.079], [-0.012, 0.155, 0.079], 0.007); b.mat(L.ceramic, hue('#2f6468')).surf((u, v) => [(u - 0.5) * 0.13, 0.095 + v * 0.03 + Math.sin(u * 19) * 0.006 * v, 0.068], 18, 2); } },
  { id: 'jar', name: 'Oil jar', kg: 5, marks: 15, frail: 0.7, often: 3, big: true, build: (b) => {
    b.mat(L.ceramic, hue('#8a5a3c'), { l2: L.plaster, mix: 0.15 }).lathe([[0, 0], [0.085, 0], [0.10, 0.02], [0.155, 0.15], [0.150, 0.24], [0.085, 0.315], [0.062, 0.335], [0.060, 0.365], [0.078, 0.385], [0.076, 0.395], [0.055, 0.39], [0.050, 0.34]], 30); b.mat(L.ceramic, hue('#28505a')).lathe([[0.1565, 0.17], [0.159, 0.175], [0.158, 0.205], [0.1555, 0.21]], 30); for (const s of [-1, 1]) b.mat(L.ceramic, hue('#8a5a3c')).tube([[s * 0.062, 0.355, 0], [s * 0.125, 0.36, 0], [s * 0.145, 0.30, 0], [s * 0.128, 0.255, 0]], 0.014, 9); wood(b, 0.8).lathe([[0.05, 0.38], [0.052, 0.41], [0, 0.413]], 14); } },
  { id: 'lamp', name: 'Bronze lamp', kg: 3, marks: 20, frail: 0.1, often: 2, build: (b) => {
    brass(b, 0.85, 0.8).lathe([[0, 0], [0.055, 0], [0.058, 0.010], [0.030, 0.024], [0.028, 0.034], [0.080, 0.058], [0.088, 0.085], [0.066, 0.112], [0.024, 0.122], [0.020, 0.13], [0, 0.132]], 26).tube([[0.075, 0.080, 0], [0.135, 0.086, 0], [0.175, 0.112, 0]], (t) => 0.026 - 0.010 * t, 10).tube([[-0.078, 0.095, 0], [-0.13, 0.125, 0], [-0.15, 0.085, 0], [-0.11, 0.055, 0], [-0.078, 0.066, 0]], 0.008, 8).blob(0.012, 0.016, 0.012, { y: 0.142, seg: 10, lump: 0 }); } },
  { id: 'boat', name: 'Toy boat', kg: 1, marks: 11, frail: 0.3, often: 2, build: (b) => {
    b.at({ y: 0.012, rz: 0.13 }, () => { b.mat(L.paintwood, hue('#2f6468', 1.3)).surf((u, v) => { const q = (v - 0.5) * 2, w = 0.062 * (1 - q * q) ** 0.6; return [Math.cos(Math.PI * u) * w, 0.05 - Math.sin(Math.PI * u) * 0.055 * (1 - q ** 4), q * 0.17]; }, 10, 12); wood(b, 1.1).box(0.08, 0.006, 0.25, { y: 0.045 }).beam([0, 0.04, 0.02], [0, 0.25, 0.02], 0.008); b.mat(L.canvas, hue('#c9bfa2')).face([[0.002, 0.08, 0.01], [0.002, 0.08, -0.12], [0.002, 0.23, 0.01]], [1, 0, 0]).face([[-0.002, 0.08, 0.01], [-0.002, 0.23, 0.01], [-0.002, 0.08, -0.12]], [-1, 0, 0]); }); } },
  { id: 'pipe', name: 'Coil of lead pipe', kg: 9, marks: 13, frail: 0, often: 2, big: true, build: (b) => {
    b.mat(L.iron, [0.75, 0.80, 0.86]).tube(Array.from({ length: 76 }, (_, i) => { const a = i * 0.262, k = i / 75; return [Math.cos(a) * (0.19 - 0.02 * k), 0.022 + k * 0.105, Math.sin(a) * (0.19 - 0.02 * k)] as V3; }), 0.018, 9); b.mat(L.rope, [0.8, 0.7, 0.5]); for (const a of [0.5, 2.6, 4.6]) b.at({ ry: a }, () => b.tube([[0.155, 0.065, 0], [0.18, 0.15, 0], [0.215, 0.065, 0], [0.18, 0.0, 0], [0.155, 0.065, 0]], 0.006, 6)); } },
  { id: 'tongue', name: 'Chimer clapper', kg: 2, marks: 26, frail: 0, often: 0, prize: true, build: (b) => {
    b.at({ rz: Math.PI / 2 - 0.10, x: 0.13, y: 0.045 }, () => { brass(b, 0.8, 0.9).lathe([[0, -0.03], [0.030, -0.022], [0.042, 0.008], [0.036, 0.04], [0.016, 0.062], [0.012, 0.17], [0.017, 0.21], [0.012, 0.235], [0, 0.24]], 20).tube(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [Math.cos(a) * 0.020, 0.258 + Math.sin(a) * 0.020, 0] as V3; }), 0.006, 7); }); } },
  { id: 'crown', name: 'Keeper\u2019s wheel', kg: 8, marks: 120, frail: 0, often: 0, prize: true, big: true, build: (b) => {
    b.at({ y: 0.05, rx: 0.10 }, () => { brass(b, 0.95, 0.8).tube(ring(0.24, 0, 40), 0.022, 12).lathe([[0, -0.03], [0.052, -0.026], [0.058, 0], [0.050, 0.026], [0.022, 0.036], [0, 0.036]], 22); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); b.tube([[c * 0.045, 0, s * 0.045], [c * 0.14, 0.012, s * 0.14], [c * 0.235, 0, s * 0.235]], 0.013, 9).blob(0.026, 0.026, 0.026, { x: c * 0.268, z: s * 0.268, seg: 12, lump: 0 }); } b.mat(L.glass, TEAL, { em: 0 }).blob(0.028, 0.016, 0.028, { y: 0.036, seg: 14, lump: 0 }); }); } },
];
export const KIND = Object.fromEntries(KINDS.map((k) => [k.id, k])) as Record<string, Kind>;
/** The most she can carry, and what her own tools weigh. */
export const MOST = 38, TOOLS = 4;
export interface Held { kind: Kind; broken: boolean }
export const worth = (h: Held) => (h.broken ? Math.round(h.kind.marks * 0.2) : h.kind.marks);

/** One find lying somewhere, until she takes it. */
export class Find {
  readonly mesh: Mesh; readonly at = new Vector3(); private cast: Mesh; readonly held: Held;
  constructor(held: Held, at: Vector3, readonly yaw: number, private shadows: SunShadows) {
    this.held = held; this.at.copy(at); const b = new Builder(new Rng(held.kind.id.length * 31 + 7)); held.kind.build(b, b.rng); b.contact(0, 0.08, 0.5); const g = b.build(), m = new Matrix4().makeRotationY(yaw).setPosition(at); this.mesh = new Mesh(g, roomMaterial('bath')); this.cast = shadows.add(g);
    for (const o of [this.mesh, this.cast]) { o.matrixAutoUpdate = false; o.matrix.copy(m); o.matrixWorld.copy(m); } this.mesh.matrixWorldNeedsUpdate = true;
  }
  get casts(): Object3D { return this.cast; }
  remove() { this.mesh.removeFromParent(); this.shadows.scene.remove(this.cast); this.mesh.geometry.dispose(); }
}

/** Picks what lies in a room: never the same thing twice, and big things only where there is room for them. */
export function strew(nooks: Nook[], n: number, r: Rng): { kind: Kind; nook: Nook }[] {
  const free = [...nooks], out: { kind: Kind; nook: Nook }[] = [], used = new Set<string>();
  for (let i = 0; i < n && free.length; i++) { const nook = free.splice(r.i(0, free.length - 1), 1)[0]!, list = KINDS.filter((k) => !k.prize && !used.has(k.id) && (!k.big || nook.big)), sum = list.reduce((a, k) => a + k.often, 0); let q = r.f(0, sum); const kind = list.find((k) => (q -= k.often) <= 0) ?? list[0]!; used.add(kind.id); out.push({ kind, nook }); }
  return out;
}
