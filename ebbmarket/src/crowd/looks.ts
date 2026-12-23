import { Matrix4, Vector3, type BufferGeometry } from 'three';
import { Builder, grey, hue, type V3 } from '../assets/builder';
import { PROPS, type PropName } from '../assets/props';
import { Rng } from '../assets/rng';
import { bind, blend, curve, loft, pw, smooth, type Range } from '../player/body';
import { ARM_DIR, BONES, FOREARM, REST, UPPER_ARM } from '../player/skeleton';
import { L } from '../render/layers';
import type { HeadName, Shapes } from './shapes';

/** Colour slots. A garment is built neutral and each person brings the dye. */
export const DYE = { none: 0, main: 1, second: 2, lower: 3, head: 4, trim: 5, skin: 6, hair: 7 } as const;
type Slot = (typeof DYE)[keyof typeof DYE];
export const LODS = [1, 0.52, 0.27] as const;

type HatKind = 'straw' | 'wide' | 'souwester' | 'knit' | 'flat' | 'wrap' | 'kerchief' | 'hood' | 'shawl' | 'bare';
interface Cut {
  name: string; head: HeadName; hat: HatKind;
  /** Shoulder joint from the middle; overall girth; belly; chest; bent back in radians when standing. */
  shoulder: number; girth: number; belly: number; bust: number; stoop: number;
  hand: number;
  build: (t: Tailor) => void;
}
export interface Look { name: string; levels: BufferGeometry[]; shadow: BufferGeometry[]; rest: Vector3[]; stoop: number; triangles: number[]; skirt: boolean }

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const TAU = Math.PI * 2;
const TORSO = [
  [0.84, 0.158, 0.128, -0.006], [0.90, 0.160, 0.125, -0.006], [0.96, 0.155, 0.120, -0.004], [1.02, 0.148, 0.114, -0.004], [1.10, 0.155, 0.118, -0.004], [1.18, 0.167, 0.124, -0.004], [1.26, 0.178, 0.126, -0.006],
  [1.32, 0.181, 0.116, -0.012], [1.36, 0.170, 0.100, -0.016], [1.39, 0.138, 0.086, -0.018], [1.415, 0.094, 0.074, -0.016], [1.45, 0.066, 0.064, -0.010],
];

/** Cuts clothes to one body. Every piece is fitted over what is under it by a distance in metres. */
class Tailor {
  readonly ranges: Range[] = [];
  skirt = false;
  /** Surface of the skirt already sewn, for whatever is worn over it. */
  private over: ((a: number, y: number, out: number) => V3) | null = null;
  private overV: (y: number) => number = () => 0;
  private bare: V3;
  constructor(readonly b: Builder, readonly c: Cut, readonly lod: number, private shapes: Shapes, readonly rest: Record<string, V3>) { this.bare = shapes.tone(c.head).map((v) => v / 0.36) as V3; }
  part(w: Range['w'], fn: () => void) { const from = this.b.mark(); fn(); this.ranges.push({ from, to: this.b.mark(), w }); }
  on(bone: string): Range['w'] { return () => [[bone, 1]]; }
  mat(layer: number, slot: Slot, k = 1, wear = 0, wind = 0) { this.b.mat(layer, grey(k), { l2: slot, wear, wind }); return this.b; }

  torso(a: number, y: number, out = 0): V3 {
    const c = this.c, [rx, rz, cz] = curve(TORSO, y) as V3, s = Math.sin(a), up = smooth(1.05, 1.30, y), k = (c.shoulder - 0.166) * 0.95 * up * smooth(1.45, 1.36, y) + (c.girth - 1) * mix(0.150, 0.09, up);
    const belly = c.belly * Math.exp(-(((y - 1.02) / 0.12) ** 2)) * Math.max(0, s) ** 1.2, bust = c.bust * Math.exp(-(((y - 1.235) / 0.055) ** 2)) * Math.max(0, s) ** 1.5 * (0.55 + 0.45 * Math.abs(Math.cos(a)) * 1.6);
    return [pw(Math.cos(a), 0.86) * (rx + k + out), y, cz + pw(s, 0.9) * (rz + (c.girth - 1) * 0.11 + belly + bust + out)];
  }
  torsoW = (x: number, y: number): [string, number][] => {
    const s = x > 0 ? 'Left' : 'Right', ax = Math.abs(x) - (this.c.shoulder - 0.166);
    let w = blend([['Hips', 0, 0], ['Spine', 0.96, 1.08], ['Spine1', 1.07, 1.20], ['Spine2', 1.18, 1.31], ['Neck', 1.40, 1.46]], y);
    const sh = 0.62 * smooth(0.07, 0.15, ax) * smooth(1.24, 1.34, y), ar = 0.42 * smooth(0.12, 0.185, ax) * smooth(1.22, 1.32, y);
    w = w.map(([n, k]) => [n, k * (1 - sh) * (1 - ar)]);
    if (sh > 0) w.push([s + 'Shoulder', sh * (1 - ar)]);
    if (ar > 0) w.push([s + 'Arm', ar]);
    return w;
  };
  /** Cloth below the waist follows whichever thigh is nearer, and the shin below the knee. */
  hemW = (x: number, y: number): [string, number][] => {
    if (y > 0.98) return this.torsoW(x, y);
    const k = smooth(0.97, 0.66, y) * 0.92, l = smooth(-0.13, 0.13, x), d = smooth(0.60, 0.40, y) * 0.75;
    return [['Hips', 1 - k], ['LeftUpLeg', k * l * (1 - d)], ['LeftLeg', k * l * d], ['RightUpLeg', k * (1 - l) * (1 - d)], ['RightLeg', k * (1 - l) * d]];
  };

  trunk(layer: number, slot: Slot, y0: number, y1: number, out: number, o: { belt?: number; tone?: number; folds?: number; vee?: number; waist?: number } = {}) {
    const belt = o.belt ?? 0, f = o.folds ?? 1, top = (a: number) => y1 - (o.vee ?? 0) * Math.max(0, Math.sin(a)) ** 7;
    this.part(this.torsoW, () => {
      this.mat(layer, slot, o.tone ?? 1);
      loft(this.b, 34, 22, (a, v) => {
        const y = mix(y0, top(a), v), pull = belt ? Math.exp(-(((y - belt) / 0.03) ** 2)) : 0;
        const w = f * (0.0045 * smooth(1.04, 1.12, y) * smooth(1.38, 1.22, y) * Math.sin(a * 5 + y * 32 + Math.sin(a * 2) * 3) + 0.004 * Math.sin(a * 3 + y * 19) * smooth(1.40, 1.30, y)) + 0.007 * pull * Math.sin(a * 11 + Math.sin(a * 3) * 2);
        return this.torso(a, y, out + w - (o.waist ?? 0) * Math.exp(-(((y - 1.06) / 0.07) ** 2)) + (belt ? 0.010 * smooth(0.10, 0.03, Math.abs(y - belt - 0.05)) - 0.006 * pull : 0));
      }, { ao: (_u, v) => 1 - 0.4 * smooth(0.92, 1, v) });
    });
  }
  /** Skirt, coat tails or a long smock: pleats start at the waist and open toward the hem. */
  hem(layer: number, slot: Slot, yTop: number, yHem: number, flare: number, out: number, o: { pleats?: number; open?: number; tone?: number; arc?: [number, number]; sway?: number; wear?: number } = {}) {
    this.skirt = this.skirt || yHem < 0.55;
    const n = o.pleats ?? 9, open = o.open ?? 0, ph = this.b.rng.f(0, 9);
    this.part(this.hemW, () => {
      this.mat(layer, slot, o.tone ?? 1, o.wear ?? 0.55);
      const at = (a: number, v: number): V3 => {
        const y = mix(yTop, yHem, v), t = this.torso(a, Math.max(0.88, y), out), k = Math.pow(v, 0.85), d = Math.min(1, v * 2.4), wob = 0.006 * d + 0.030 * k * flare / 0.16;
        const r = flare * k + wob * (0.55 * Math.sin(a * n + ph + Math.sin(a * 2 + ph) * 1.2) + 0.3 * Math.sin(a * (n * 1.7 | 0) + ph * 2 + v * 2));
        const x = t[0] + Math.cos(a) * r * 1.02, z = t[2] + Math.sin(a) * r * 0.95;
        return [x, y + 0.010 * k * Math.sin(a * 3 + ph), z];
      };
      if (!o.arc && !open) { const span = yTop - yHem; this.over = (a, y, more) => { const v = Math.max(0, (yTop - y) / span), p = at(a, v); return [p[0] + Math.cos(a) * more, p[1], p[2] + Math.sin(a) * more]; }; this.overV = (y) => Math.max(0, (yTop - y) / span) ** 2 * (o.sway ?? 1); }
      const [a0, a1] = o.arc ?? [Math.PI / 2 + open, Math.PI / 2 + TAU - open], full = a1 - a0 > TAU - 0.01, sway = o.sway ?? 1;
      this.b.surf((u, v) => at(a0 + (a1 - a0) * u, v), Math.round((full ? 46 : 40) * Math.min(1, (a1 - a0) / 4)), yHem < 0.5 ? 15 : 9, { closeU: full, flip: false, wind: (_u, v) => sway * v * v, ao: (_u, v) => 0.72 + 0.28 * smooth(0, 0.3, v) });
    });
  }
  /** Sleeve set into the shoulder. `to` is how far down the arm it reaches; past that the arm is bare. */
  sleeves(layer: number, slot: Slot, to: number, wide: number, o: { cuff?: Slot; tone?: number; roll?: boolean; bare?: boolean; cap?: number } = {}) {
    const b = this.b, full = UPPER_ARM + FOREARM;
    for (const s of [1, -1]) {
      const N = s > 0 ? 'Left' : 'Right', A = this.rest.LeftArm!, D = ARM_DIR, side: V3 = [-D[1], D[0], 0];
      const at = (a: number, t: number, r: number): V3 => { const c = Math.cos(a) * r, z = Math.sin(a) * r; return [A[0] + D[0] * t + side[0] * c, A[1] + D[1] * t + side[1] * c, A[2] + z]; };
      const armT = (x: number, y: number) => (Math.abs(x) - A[0]) * D[0] + (y - A[1]) * D[1];
      const w = (x: number, y: number) => blend([['Spine2', 0, 0], [N + 'Shoulder', -0.13, -0.06], [N + 'Arm', -0.045, 0.04], [N + 'ForeArm', UPPER_ARM - 0.05, UPPER_ARM + 0.05]], armT(x, y));
      const g = (this.c.girth - 1) * 0.024;
      b.push(new Matrix4().makeScale(s, 1, 1));
      this.part(w, () => {
        this.mat(layer, slot, o.tone ?? 1);
        loft(b, 16, 20, (a, v) => {
          // The crown closes over the joint like a dome; it must not start above it, or it stands up beside the neck.
          const t = v < 0.22 ? -0.052 * Math.cos((v / 0.22) * Math.PI * 0.5) : mix(0, to, (v - 0.22) / 0.78), dome = Math.sqrt(Math.max(0, 1 - Math.min(0, t / 0.0525) ** 2)), [r0, r1] = curve([[-0.06, 0.062, 0.060], [0, 0.064, 0.062], [0.07, 0.067, 0.064], [0.14, 0.064, 0.063], [0.27, 0.058, 0.058], [0.36, 0.056, 0.056], [0.50, 0.054, 0.054]], t) as [number, number], r = mix(r0, r1, Math.max(0, Math.cos(a)) ** 0.7), k = smooth(0.05, Math.max(0.2, to), t);
          const el = Math.exp(-(((t - UPPER_ARM) / 0.07) ** 2)), f = 0.0045 * el * Math.sin(t * 105 + Math.sin(a) * 1.6) + 0.004 * Math.sin(t * 36 + a * 2) * smooth(0, 0.1, t) + (o.cap ?? 0) * Math.exp(-(((t + 0.01) / 0.05) ** 2)) * Math.max(0, Math.cos(a));
          return at(a, t, Math.max(0.0015, (r + g) * dome) + wide * k * (1 + 0.5 * Math.max(0, -Math.cos(a))) + f * dome);
        }, { ao: (_u, v) => 0.65 + 0.35 * smooth(0, 0.22, v) });
        const end = curve([[0, 0.076], [0.12, 0.066], [0.27, 0.058], [0.36, 0.056], [0.50, 0.054]], Math.max(0, to))[0]! + g + wide;
        if (o.roll || o.cuff !== undefined) {
          this.mat(layer, o.cuff ?? slot, o.roll ? 1.08 : 1);
          loft(b, 16, 8, (a, v) => { const c = v * Math.PI * 1.9 - 0.4, h = o.roll ? 0.026 : 0.030; return at(a, to - 0.012 + h * Math.cos(c), end + 0.004 + (o.roll ? 0.010 : 0.005) * Math.sin(c) + 0.002 * Math.sin(a * 3)); });
        } else { this.mat(layer, slot, 0.3); loft(b, 12, 2, (a, v) => at(a, to - 0.002 - 0.05 * v, end - 0.003 - 0.016 * v)); }
        if (o.roll || o.bare || to < full - 0.06) {
          b.mat(L.organic, this.bare, { l2: DYE.skin });
          loft(b, 12, 11, (a, v) => { const t = mix(Math.max(-0.05, to - 0.06), full - 0.004, v), [r, q] = curve([[-0.05, 0.05, 0.05], [0.05, 0.050, 0.050], [0.16, 0.047, 0.047], [0.25, 0.041, 0.042], [0.32, 0.043, 0.044], [0.40, 0.037, 0.036], [0.47, 0.028, 0.031], [0.52, 0.026, 0.031]], t) as [number, number]; return at(a, t, (r + g * 0.8) * Math.abs(Math.cos(a)) + (q + g * 0.8) * (1 - Math.abs(Math.cos(a)))); });
        }
      });
      b.pop();
    }
  }
  hands(glove = false) {
    const s0 = this.shapes.get('hand', this.lod), b = this.b, k = this.c.hand, H = this.rest.LeftHand!, D = ARM_DIR, basis = new Matrix4().makeBasis(new Vector3(-D[1], D[0], 0), new Vector3(-D[0], -D[1], 0), new Vector3(0, 0, 1)).setPosition(...H);
    for (const s of [1, -1]) {
      const N = s > 0 ? 'Left' : 'Right', A = this.rest.LeftArm!, armT = (x: number, y: number) => (Math.abs(x) - A[0]) * D[0] + (y - A[1]) * D[1], full = UPPER_ARM + FOREARM;
      this.part((x, y) => blend([[N + 'ForeArm', 0, 0], [N + 'Hand', full - 0.03, full + 0.005], [N + 'HandMiddle1', full + 0.078 * k, full + 0.100 * k]], armT(x, y)), () => {
        this.mat(L.organic, glove ? DYE.none : DYE.skin, glove ? 0.7 : 1);
        b.push(new Matrix4().makeScale(s, 1, 1)); b.push(basis);
        this.put(s0, k, glove ? null : 'tone'); b.pop(); b.pop();
      });
    }
  }
  /** Adds a prepared shape, colours and all. */
  put(q: { p: Float32Array; n: Float32Array; c: Uint8Array; i: Uint16Array }, k: number, colour: 'own' | 'tone' | null, off: V3 = [0, 0, 0]) {
    const b = this.b, id: number[] = [], keep = b.tint, l2 = b.p.l2;
    for (let i = 0; i < q.p.length / 3; i++) {
      if (colour) {
        const c = [0, 1, 2].map((j) => (q.c[i * 4 + j]! / 255) ** 2) as V3, kind = q.c[i * 4 + 3]!;
        b.tint = colour === 'tone' ? (c.map((v, j) => (v / 0.4) * this.bare[j]!) as V3) : (c.map((v) => v / 0.36) as V3);
        if (colour === 'own') b.p.l2 = kind === 1 ? DYE.hair : DYE.skin;
      }
      id.push(b.v(q.p[i * 3]! * k + off[0], q.p[i * 3 + 1]! * k + off[1], q.p[i * 3 + 2]! * k + off[2], q.n[i * 3]!, q.n[i * 3 + 1]!, q.n[i * 3 + 2]!, q.p[i * 3]! * 4, q.p[i * 3 + 1]! * 4));
    }
    for (let i = 0; i < q.i.length; i += 3) b.tri(id[q.i[i]!]!, id[q.i[i + 1]!]!, id[q.i[i + 2]!]!);
    b.tint = keep; b.p.l2 = l2;
  }
  private legW = (N: string) => (_x: number, y: number) => blend([[N + 'Foot', 0, 0], [N + 'Leg', 0.085, 0.16], [N + 'UpLeg', 0.445, 0.545], ['Hips', 0.86, 0.96]], y);
  /** Trousers from the waist to `yHem`; bare shins show below a short pair. */
  trousers(layer: number, slot: Slot, yHem: number, wide: number, o: { tone?: number; bare?: boolean } = {}) {
    const g = (this.c.girth - 1) * 0.05;
    for (const s of [1, -1]) {
      const N = s > 0 ? 'Left' : 'Right';
      this.b.push(new Matrix4().makeScale(s, 1, 1));
      this.part(this.legW(N), () => {
        this.mat(layer, slot, o.tone ?? 1, 0.5);
        loft(this.b, 18, 20, (a, v) => {
          const y = mix(yHem, 0.95, v), [r, cx, cz] = curve([[0.06, 0.066, 0.09, -0.012], [0.30, 0.068, 0.09, -0.010], [0.40, 0.070, 0.09, -0.008], [0.49, 0.070, 0.09, 0.002], [0.60, 0.078, 0.09, 0.002], [0.75, 0.087, 0.086, 0], [0.88, 0.094, 0.080, -0.004], [0.95, 0.090, 0.072, -0.006]], y) as V3;
          const kn = Math.exp(-(((y - 0.49) / 0.06) ** 2)), w = 0.004 * kn * Math.sin(y * 110 + Math.sin(a) * 2) + 0.006 * smooth(0.47, 0.2, y) * Math.sin(y * 70 + a * 1.5 + Math.sin(a * 2)) + 0.003 * Math.sin(y * 28 + a * 3) + wide * smooth(0.80, 0.35, y);
          return [cx + Math.cos(a) * (r + w + g), y, cz + Math.sin(a) * (r * 1.04 + w + g)];
        });
        this.mat(layer, slot, 0.35); loft(this.b, 14, 2, (a, v) => { const r = 0.062 + wide * 0.9 - 0.02 * v; return [0.09 + Math.cos(a) * r, yHem + 0.004 + 0.03 * v, -0.010 + Math.sin(a) * r * 1.04]; });
      });
      if (o.bare) this.part(this.legW(N), () => { this.b.mat(L.organic, this.bare, { l2: DYE.skin }); loft(this.b, 12, 8, (a, v) => { const y = mix(0.05, yHem + 0.06, v), [r, cz] = curve([[0.05, 0.033, -0.014], [0.12, 0.034, -0.014], [0.22, 0.045, -0.022], [0.33, 0.055, -0.022], [0.45, 0.050, -0.006], [0.55, 0.056, 0]], y) as [number, number]; return [0.09 + Math.cos(a) * r, y, cz + Math.sin(a) * r * 1.08]; }); });
      this.b.pop();
    }
  }
  /** Boots with a shaft, or low shoes when `shaft` is small. */
  boots(shaft: number, tone: V3, sole: V3) {
    const b = this.b;
    for (const s of [1, -1]) {
      const N = s > 0 ? 'Left' : 'Right', lw = this.legW(N);
      b.push(new Matrix4().makeScale(s, 1, 1));
      this.part((x, y, z) => (z > 0.075 && y < 0.1 ? [[N + 'Foot', 1 - smooth(0.085, 0.13, z)], [N + 'ToeBase', smooth(0.085, 0.13, z)]] : lw(x, y)), () => {
        b.mat(L.organic, tone, { wear: 0.6 });
        loft(b, 16, shaft > 0.2 ? 12 : 6, (a, v) => { const y = mix(0.045, shaft, v), [r, cz] = curve([[0.045, 0.042, -0.020], [0.10, 0.046, -0.016], [0.14, 0.047, -0.014], [0.20, 0.053, -0.018], [0.28, 0.063, -0.016], [0.385, 0.067, -0.012]], y) as [number, number]; return [0.09 + Math.cos(a) * (r + 0.004 * smooth(0.24, 0.12, y) * Math.sin(y * 150 + Math.sin(a) * 2)), y, cz + Math.sin(a) * r * 1.08]; });
        loft(b, 14, 14, (a, v) => {
          const [z, w, h, x] = curve([[0, -0.078, 0.004, 0.030, 0.09], [0.06, -0.074, 0.030, 0.052, 0.09], [0.2, -0.045, 0.038, 0.098, 0.09], [0.38, 0.005, 0.039, 0.100, 0.091], [0.55, 0.055, 0.045, 0.074, 0.094], [0.72, 0.105, 0.050, 0.060, 0.096], [0.88, 0.150, 0.043, 0.050, 0.093], [0.97, 0.174, 0.026, 0.038, 0.089], [1, 0.180, 0.004, 0.028, 0.088]], v) as [number, number, number, number], q = Math.sin(a);
          return [x + pw(Math.cos(a), 0.7) * w, 0.026 + (q > 0 ? pw(q, 0.85) * (h - 0.026) : q * 0.006), z];
        });
        b.mat(L.organic, sole);
        loft(b, 16, 4, (a, v) => { const z = 0.051 - Math.cos(a) * 0.134, [w] = curve([[-0.083, 0.012], [-0.06, 0.040], [0, 0.038], [0.06, 0.046], [0.11, 0.053], [0.16, 0.042], [0.185, 0.012]], z) as [number], k = v < 0.01 ? 0.001 : 1; return [0.092 + Math.sin(a) * w * k, v < 0.34 ? 0 : v < 0.67 ? 0.004 : 0.027, v < 0.01 ? 0.051 : z]; });
      });
      b.pop();
    }
  }
  belt(slot: Slot, layer: number, y: number, h: number, out: number, tone = 1) {
    this.part((x, yy) => this.torsoW(x * 0.2, yy), () => { this.mat(layer, slot, tone, 0.6); loft(this.b, 30, 8, (a, v) => { const c = v * TAU; return this.torso(a, y + pw(Math.sin(c), 0.6) * h * 0.5 + 0.005 * Math.sin(a * 2 + 1), out + 0.004 * Math.cos(c) + 0.003 * Math.sin(a * 9 + v * 3) * (layer === L.canvas ? 1 : 0)); }); });
  }
  /** Sash ends or a rag tucked in a belt. */
  tails(slot: Slot, layer: number, a: number, y: number, len: number, wide: number, out: number) {
    this.part(this.hemW, () => { for (const k of [-0.10, 0.12]) { this.mat(layer, slot, 0.95, 0.6); this.b.surf((u, v) => { const p = this.torso(a + k + (u - 0.5) * wide * 6 * (1 + 0.25 * v), Math.max(0.90, y - v * len), out + 0.008 + 0.018 * v + 0.008 * Math.sin(u * 7 + v * 3)); return [p[0], y - v * len * (k > 0 ? 0.8 : 1), p[2]]; }, 4, 6, { wind: (_u, v) => v }); } });
  }
  apron(slot: Slot, layer: number, bib: number, yHem: number, out: number) {
    const sp = 1.15;
    if (bib > 1.1) this.part(this.torsoW, () => { this.mat(layer, slot, 1, 0.5); this.b.surf((u, v) => this.torso(Math.PI / 2 + (0.5 - u) * mix(1.5, 1.05, smooth(0.2, 1, v)), mix(1.02, bib, v), out + 0.003 * Math.sin(u * 9 + v * 5)), 10, 9, { flip: true }); for (const s of [-1, 1]) this.b.tube(Array.from({ length: 10 }, (_, i) => { const t = i / 9; return this.torso(Math.PI / 2 + s * mix(0.48, 1.0, t), mix(bib - 0.01, 1.392, t), out + 0.004); }), 0.008, 5); });
    const over = this.over, sway = this.overV;
    if (over) this.part(this.hemW, () => { this.mat(layer, slot, 1, 0.55); this.b.surf((u, v) => { const y = mix(1.045, yHem, v), a = Math.PI / 2 - sp + 2 * sp * u + 0.02 * Math.sin(v * 5); return over(a, y - 0.012 * v * Math.sin(u * 6 + 1), 0.013 + 0.010 * smooth(0.3, 0, v) + 0.006 * Math.sin(u * 13 + v * 2) * v); }, 26, 14, { wind: (_u, v) => sway(mix(1.045, yHem, v)), ao: (_u, v) => 0.76 + 0.24 * smooth(0, 0.3, v) }); });
    else this.hem(layer, slot, 1.045, yHem, 0.055, out + 0.006, { arc: [Math.PI / 2 - sp, Math.PI / 2 + sp], pleats: 11, sway: 0.8 });
    this.belt(slot, layer, 1.045, 0.034, out + 0.010, 0.92);
  }
  scarf(slot: Slot, layer: number, turns: number, up = false) {
    const rows = [[1.408, 0.112, 0.112, 0.032, 0.05, -0.004, 0.2], [1.444, 0.094, 0.100, 0.026, 0.046, 0.010, 1.7], [1.490, 0.082, 0.094, 0.022, 0.030, 0.012, 3.1]] as const;
    rows.slice(0, turns).forEach(([y, rx, rz, t, h, back, ph], i) => this.part((_x, yy) => blend([['Spine2', 0, 0], ['Neck', 1.40, 1.45], ['Head', 1.50, 1.60]], yy), () => {
      this.mat(layer, slot, [0.92, 1, 1.05][i]!);
      loft(this.b, 34, 9, (a, v) => { const c = v * TAU, w = 0.005 * Math.sin(a * 5 + ph * 3 + c), k = 1 + 0.18 * Math.sin(a * 3 + ph), R = Math.cos(c) * t * k + w; return [Math.cos(a) * (rx + R), y + Math.sin(c) * h * 0.62 * k - back * Math.sin(a) + 0.005 * Math.cos(a + ph), -0.004 + 0.006 * i + Math.sin(a) * (rz + R)]; }, { ao: (_u, v) => 0.62 + 0.38 * Math.max(0, Math.cos(v * TAU)) });
    }));
    // Drawn up over nose and mouth against the dust.
    if (up) this.part((_x, yy) => blend([['Spine2', 0, 0], ['Neck', 1.40, 1.45], ['Head', 1.47, 1.53]], yy), () => { this.mat(layer, slot, 1.02); this.b.surf((u, v) => { const a = (u - 0.5) * 3.5, y = mix(1.455, 1.578 - 0.03 * Math.abs(a) / 1.75, v), f = 0.003 * Math.sin(v * 18 + a * 3), [rx, rz] = curve([[1.45, 0.086, 0.098], [1.50, 0.080, 0.104], [1.54, 0.083, 0.120], [1.58, 0.085, 0.121]], y) as [number, number]; return [Math.sin(a) * (rx + f), y, 0.004 + Math.cos(a) * (rz + f - 0.004)]; }, 22, 9, { flip: false }); });
  }
  /** Shoulder cloth: shawl, cape or the skirt of a hood. */
  cape(slot: Slot, layer: number, yTop: number, yHem: number, flare: number, out: number, o: { point?: number; open?: number; tone?: number } = {}) {
    const w = (x: number, y: number): [string, number][] => { const s = x > 0 ? 'Left' : 'Right', ax = Math.abs(x), ar = 0.72 * smooth(this.c.shoulder - 0.03, this.c.shoulder + 0.10, ax) * smooth(1.45, 1.36, y), base = blend([['Spine1', 0, 0], ['Spine2', 1.10, 1.26], ['Neck', 1.40, 1.47]], y); return [...base.map(([n, k]) => [n, k * (1 - ar)] as [string, number]), [s + 'Arm', ar]]; };
    const open = o.open ?? 0, ph = this.b.rng.f(0, 9);
    this.part(w, () => {
      this.mat(layer, slot, o.tone ?? 1, 0.5);
      this.b.surf((u, v) => {
        const a = Math.PI / 2 + open + (TAU - 2 * open) * u, k = Math.pow(v, 0.9), back = Math.max(0, -Math.sin(a)), y = mix(yTop, yHem - (o.point ?? 0) * back ** 2, k), sh = this.c.shoulder + 0.072, dome = smooth(0, 0.42, v), n = 0.010 * k * Math.sin(a * 7 + ph + Math.sin(a * 2) * 2);
        const rx = mix(0.088, sh, dome) + flare * k, rz = mix(0.084, 0.150 + this.c.belly * 0.4 + this.c.bust * 0.8, smooth(0, 0.6, v)) + flare * 0.7 * k, drop = 0.055 * Math.sin(Math.min(1, v * 2.2) * Math.PI * 0.5);
        return [pw(Math.cos(a), 0.92) * (rx + out + n), y - drop * 0.2, -0.012 + Math.sin(a) * (rz + out + n)];
      }, 40, 11, { closeU: open === 0, flip: false, wind: (_u, v) => 0.7 * v * v, ao: (_u, v) => 0.7 + 0.3 * smooth(0, 0.25, v) });
    });
  }
  /** Turned-down shirt collar, open at the throat. */
  collar(layer: number, slot: Slot, tone = 1) {
    this.part((_x, yy) => blend([['Spine2', 0, 0], ['Neck', 1.40, 1.46]], yy), () => { this.mat(layer, slot, tone, 0.5); const gap = 0.42;
      this.b.surf((u, v) => { const a = Math.PI / 2 + gap + (TAU - 2 * gap) * u, open = Math.max(0, Math.sin(a)) ** 3, k = Math.min(1, v / 0.45), d = Math.max(0, (v - 0.45) / 0.55), r = 0.072 + 0.006 * k + 0.030 * d + 0.012 * open * d; return [Math.cos(a) * r * 1.06, 1.415 + 0.050 * k - (0.052 + 0.020 * open) * d - 0.030 * open, -0.004 + Math.sin(a) * (r + 0.004)]; }, 26, 9, { flip: false, ao: (_u, v) => 0.7 + 0.3 * v });
    });
  }
  /** Overlapped front of a jerkin: raised edge, wooden toggles on loops, and a seam round the armhole. */
  placket(slot: Slot, layer: number, y0: number, y1: number, out: number, n: number) {
    const F = (a: number, y: number, o: number) => this.torso(Math.PI / 2 + a, y, out + o);
    this.part(this.torsoW, () => {
      this.mat(layer, slot, 0.86, 0.9);
      this.b.surf((u, v) => F(-0.10 + (u - 0.5) * 0.30, mix(y0, y1, v), 0.004 + 0.005 * Math.sin(u * Math.PI) + 0.0015 * Math.sin(v * 40)), 6, 16, { flip: true });
      this.b.tube(Array.from({ length: 18 }, (_, i) => F(0.055, mix(y0, y1, i / 17), 0.006)), 0.0045, 5);
      for (const s of [-1, 1]) this.b.tube(Array.from({ length: 16 }, (_, i) => { const t = i / 15; return this.torso(Math.PI / 2 + s * mix(1.15, 1.02, t), mix(1.17, 1.37, t), out + 0.003); }), 0.004, 4);
      for (let i = 0; i < n; i++) { const y = mix(y0 + 0.03, y1 - 0.02, i / (n - 1)); this.b.mat(L.rope, grey(0.8)).tube([F(-0.17, y, 0.010), F(-0.05, y + 0.003, 0.016), F(0.06, y, 0.012)], 0.0035, 5); const p = F(-0.02, y, 0.021); this.b.mat(L.beam, grey(1.25), { wear: 0.5 }).cyl(0.0075, 0.0075, 0.036, 7, { x: p[0], y: p[1] - 0.018, z: p[2] }); this.mat(layer, slot, 0.86, 0.9); }
    });
  }
  pouch(a: number, y: number, s = 1) { this.part(this.on('Hips'), () => { const p = this.torso(a, y, 0.045); this.b.at({ x: p[0], y: p[1] - 0.05, z: p[2], ry: Math.PI / 2 - a, s }, () => { this.b.mat(L.organic, hue('#5b3a22', 0.8), { wear: 0.6 }).blob(0.055, 0.062, 0.032, { pow: 0.6, seg: 10 }); this.b.box(0.112, 0.05, 0.012, { y: 0.028, z: 0.028, bevel: 0.005 }); }); }); }
  strapAcross(slot: Slot, layer: number, w: number) {
    this.part(this.torsoW, () => { this.mat(layer, slot, 0.8, 0.6); const at = (t: number, e: number): V3 => { const a = Math.PI / 2 + mix(-1.35, 1.1, t), y = mix(1.02, 1.385, t); return this.torso(a - e * 0.5, y + e * 0.8, 0.032); }; for (const back of [false, true]) this.b.surf((u, v) => { const p = at(v, (u - 0.5) * w); return back ? [p[0], p[1], -p[2] * 1.12 - 0.012] : p; }, 2, 12, { flip: !back }); });
  }

  head() {
    this.part((x, y, z) => { const q = y + 0.9 * Math.max(0, z - 0.012), h = smooth(1.455, 1.54, q), k = smooth(1.39, 1.43, q); void x; return [['Head', h], ['Neck', (1 - h) * k], ['Spine2', (1 - h) * (1 - k)]]; }, () => { this.mat(L.organic, DYE.skin); this.put(this.shapes.get(this.c.head, this.lod), 1, 'own'); });
  }
  /** Size of this head, hair included, at a height: half width, half depth, middle. */
  private girth(y0: number, y1: number): V3 { const { p } = this.shapes.get(this.c.head, 0); let x = 0, a = -9, z = 9; for (let i = 0; i < p.length; i += 3) if (p[i + 1]! > y0 && p[i + 1]! < y1) { x = Math.max(x, Math.abs(p[i]!)); a = Math.max(a, p[i + 2]!); z = Math.min(z, p[i + 2]!); } return [x, (a - z) / 2, (a + z) / 2]; }

  hat() {
    const b = this.b, k = this.c.hat, [hx, hz, hc] = this.girth(1.645, 1.70), S = DYE.head;
    /** Brimmed hats share one form: crown, band, and a brim that dips and lifts. */
    const brimmed = (layer: number, R: number, crown: number, dip: (a: number) => number, o: { taper?: number; band?: Slot; tilt?: number; round?: number; low?: number } = {}) => this.part(this.on('Head'), () => b.at({ y: 1.652 - (o.low ?? 0), z: hc, rx: o.tilt ?? 0 }, () => {
      const rx = hx + 0.006, rz = hz + 0.006, ph = b.rng.f(0, 9);
      this.mat(layer, S, 1, 0.5);
      loft(b, 26, 12, (a, v) => { const t = v, side = Math.min(1, t / 0.62), top = Math.max(0, (t - 0.62) / 0.38), r = mix(1, o.taper ?? 0.9, side) * Math.sqrt(Math.max(0, 1 - top ** (o.round ?? 3))), dent = 0.020 * top * (1 - top * 0.3) * Math.max(0, Math.cos(a * 2)) * ((o.round ?? 3) > 2.5 ? 1 : 0); return [Math.cos(a) * rx * r, crown * (side * 0.86 + 0.14 * Math.sin(top * Math.PI / 2)) - dent + 0.003 * Math.sin(a * 3 + ph), Math.sin(a) * rz * r]; });
      for (const low of [0, 1]) b.surf((u, v) => { const a = -u * TAU, wob = 0.010 * v * (Math.sin(a * 3 + ph) + 0.6 * Math.sin(a * 5 + ph * 2)); return [Math.cos(a) * mix(rx * 0.98, R + 0.006 * Math.sin(a * 4 + ph), v), dip(a) * v ** 1.4 + wob - low * 0.004, Math.sin(a) * mix(rz * 0.98, R + 0.02 + 0.006 * Math.sin(a * 4 + ph), v)]; }, 32, 5, { closeU: true, flip: low === 0, ao: () => (low ? 0.55 : 1) });
      if (o.band) { this.mat(L.canvas, o.band, 0.9); loft(b, 22, 4, (a, v) => { const c = v * TAU; return [Math.cos(a) * (rx + 0.002 + 0.004 * Math.cos(c)), 0.018 + 0.015 * Math.sin(c), Math.sin(a) * (rz + 0.002 + 0.004 * Math.cos(c))]; }); }
    }));
    if (k === 'straw') brimmed(L.straw, 0.235, 0.105, (a) => -0.040 - 0.016 * Math.cos(a * 2), { band: DYE.trim, tilt: 0.05 });
    if (k === 'wide') brimmed(L.organic, 0.190, 0.115, (a) => -0.012 - 0.026 * Math.sin(a) ** 2 + 0.022 * Math.cos(a) ** 2, { band: DYE.trim, taper: 0.88, tilt: 0.06 });
    if (k === 'souwester') brimmed(L.waxed, 0.150, 0.088, (a) => -0.040 - 0.050 * Math.max(0, -Math.sin(a)), { taper: 0.94, round: 2, tilt: -0.05, low: 0.006 });
    if (k === 'knit') this.part(this.on('Head'), () => {
      this.mat(L.knit, S);
      loft(b, 30, 14, (a, v) => { const y = mix(1.632 + 0.018 * Math.sin(a), 1.752, Math.sin(v * Math.PI * 0.5)), r = Math.sqrt(Math.max(0, 1 - v ** 2.2)), sl = smooth(0.3, 1, v); return [Math.cos(a) * (hx + 0.008) * r, y, hc - 0.022 * sl + Math.sin(a) * (hz + 0.008) * r]; });
      this.mat(L.knit, S, 1.08);
      loft(b, 30, 8, (a, v) => { const c = v * TAU; return [Math.cos(a) * (hx + 0.010 + 0.007 * Math.cos(c)), 1.640 + 0.018 * Math.sin(a) + 0.020 * Math.sin(c), hc + Math.sin(a) * (hz + 0.010 + 0.007 * Math.cos(c))]; });
    });
    if (k === 'flat') this.part(this.on('Head'), () => b.at({ y: 1.668, z: hc, rx: 0.06 }, () => {
      this.mat(L.canvas, S);
      loft(b, 28, 12, (a, v) => { const t = Math.min(1, v / 0.45), u = Math.max(0, (v - 0.45) / 0.55), r = u > 0 ? Math.sqrt(Math.max(0, 1 - u ** 2.4)) : 1, f = 0.022 * Math.sin(t * Math.PI * 0.5), n = 0.003 * Math.sin(a * 8 + 1) * t; return [Math.cos(a) * (hx + 0.006 + f + n) * r, -0.012 + 0.030 * t + 0.030 * Math.sin(u * Math.PI / 2) + 0.012 * Math.max(0, -Math.sin(a)) * u, Math.sin(a) * (hz + 0.006 + f + n) * r + 0.006 * u]; });
      this.mat(L.canvas, S, 0.85);
      for (const fl of [false, true]) b.surf((u, v) => { const a = Math.PI / 2 + (0.5 - u) * 1.9, r = v * 0.050 * Math.sin(Math.PI * (0.12 + 0.76 * u)); return [Math.cos(a) * (hx + 0.010 + r * 0.6), -0.006 - 0.018 * v, Math.sin(a) * (hz + 0.008 + r)]; }, 12, 4, { flip: fl });
    }));
    if (k === 'wrap') this.part(this.on('Head'), () => {
      this.mat(L.canvas, S);
      loft(b, 28, 12, (a, v) => { const y = mix(1.640, 1.750, Math.sin(v * Math.PI * 0.5)), r = Math.sqrt(Math.max(0, 1 - v ** 2.4)), w = 0.004 * Math.sin(a * 3 + v * 14); return [Math.cos(a) * (hx + 0.010 + w) * r, y, hc - 0.008 + Math.sin(a) * (hz + 0.010 + w) * r]; });
      for (let i = 0; i < 3; i++) loft(b, 30, 8, (a, v) => { const c = v * TAU, ph = i * 2.1, t = 0.020 + 0.005 * Math.sin(a * 2 + ph); return [Math.cos(a) * (hx + 0.012 - i * 0.006 + t * 0.7 * Math.cos(c)), 1.652 + i * 0.026 + 0.016 * Math.sin(a + ph) + 0.012 * Math.sin(a) + t * Math.sin(c), hc - 0.004 + Math.sin(a) * (hz + 0.010 - i * 0.006 + t * 0.7 * Math.cos(c))]; });
      b.surf((u, v) => { const x = -(hx - 0.01) + (u - 0.5) * 0.05 * (1 + v), y = 1.645 - v * 0.15; return [x, y, hc - hz - 0.012 - 0.02 * v + 0.006 * Math.sin(u * 6 + v * 4)]; }, 3, 6, { wind: (_u, v) => v });
    });
    if (k === 'kerchief' || k === 'hood' || k === 'shawl') {
      const tight = k === 'kerchief', [wx, wz, wc] = this.girth(1.52, 1.70);
      const rx = wx + (tight ? 0.006 : 0.026), top = tight ? 1.722 : 1.752, layer = k === 'hood' ? L.waxed : L.canvas;
      const w = (_x: number, y: number) => blend([['Spine2', 0, 0], ['Neck', 1.39, 1.45], ['Head', 1.47, 1.56]], y);
      this.part(w, () => {
        this.mat(layer, S, 1, 0.4);
        // From the edge that frames the face, back over the skull to the nape.
        b.surf((u, v) => {
          const a = (u - 0.5) * 2 * 2.55, c = Math.cos(a), s = Math.sin(a), rim = tight ? 0.055 : 0.098, bk = wc - wz - (tight ? 0.008 : 0.034), z = mix(rim - (tight ? 0.030 : 0.022) * Math.max(0, -c), bk, v), r = Math.pow(Math.max(0, 1 - v ** 2.7), 0.5), mid = 1.592, up = c > 0 ? top - mid : 0.125;
          const f = (tight ? 0.002 : 0.007) * Math.sin(a * 4 + v * 7) * (1 - v), roll = tight ? 0 : 0.010 * Math.exp(-((v / 0.05) ** 2)), droop = tight ? 0 : 0.05 * smooth(0.5, 1, v) * Math.max(0, c);
          return [s * (rx + f + roll) * mix(0.35, 1, r), mid + c * (up + f + roll) * mix(0.25, 1, r) - droop, z];
        }, 28, 13, { flip: false, ao: (_u, v) => 0.8 + 0.2 * v });
        if (tight) { b.blob(0.016, 0.013, 0.012, { y: 1.478, z: 0.052, seg: 7 }); for (const q of [-1, 1]) b.surf((u, v) => [q * (0.006 + 0.03 * v) + (u - 0.5) * 0.022, 1.476 - v * 0.075, 0.056 + 0.02 * v], 2, 4, { wind: (_u, v) => v * 0.7 }); }
      });
      if (tight) this.part((x, y) => blend([['Spine2', 0, 0], ['Neck', 1.42, 1.50], ['Head', 1.52, 1.60]], y), () => { this.mat(L.canvas, S, 0.94); b.surf((u, v) => { const a = (u - 0.5) * 2.5 * (1 - 0.72 * v), y = mix(1.60, 1.375, v); return [Math.sin(a) * mix(wx + 0.008, 0.085, v), y, wc - Math.cos(a) * mix(wz + 0.010, 0.105, v)]; }, 12, 8, { flip: true, wind: (_u, v) => v * 0.4 }); });
      else this.cape(S, layer, 1.505, k === 'hood' ? 1.245 : 1.16, k === 'hood' ? 0.018 : 0.03, 0.020, { point: k === 'shawl' ? 0.16 : 0.03 });
    }
  }
}

const BOOT = hue('#4a2e1c', 0.6), DARKBOOT = hue('#2f231b', 0.7), SOLE = hue('#7a5c40', 0.6), CLOG = hue('#a98254', 0.8);
/** Ten people to dress. Bodies differ as much as clothes do. */
const CUTS: Cut[] = [
  { name: 'porter', head: 'cooper', hat: 'wrap', shoulder: 0.200, girth: 1.08, belly: 0.012, bust: 0.014, stoop: 0.03, hand: 0.98, build: (t) => {
    t.trousers(L.canvas, DYE.lower, 0.33, 0.012, { bare: true }); t.boots(0.12, BOOT, SOLE);
    t.trunk(L.canvas, DYE.second, 0.91, 1.44, 0.004); t.collar(L.canvas, DYE.second, 1.06); t.sleeves(L.canvas, DYE.second, 0.225, 0.010, { roll: true, bare: true });
    t.trunk(L.organic, DYE.main, 0.95, 1.402, 0.013, { folds: 0.7, vee: 0.10, waist: 0.008 }); t.placket(DYE.main, L.organic, 0.965, 1.295, 0.013, 4); t.belt(DYE.trim, L.canvas, 1.030, 0.060, 0.018); t.tails(DYE.trim, L.canvas, 0.45, 1.02, 0.32, 0.10, 0.03); t.hands(); } },
  { name: 'salt', head: 'salt', hat: 'souwester', shoulder: 0.182, girth: 1.04, belly: 0.012, bust: 0, stoop: 0.10, hand: 0.90, build: (t) => {
    t.trousers(L.waxed, DYE.lower, 0.30, 0.006); t.boots(0.385, DARKBOOT, SOLE); t.trunk(L.waxed, DYE.main, 0.90, 1.44, 0.014, { belt: 1.02 }); t.hem(L.waxed, DYE.main, 0.99, 0.40, 0.085, 0.014, { open: 0.10, pleats: 7 });
    t.sleeves(L.waxed, DYE.main, 0.485, 0.016, { cuff: DYE.main }); t.scarf(DYE.trim, L.knit, 2); t.pouch(2.5, 0.99); t.hands(); } },
  { name: 'fishwife', head: 'cook', hat: 'kerchief', shoulder: 0.172, girth: 1.22, belly: 0.034, bust: 0.052, stoop: 0.02, hand: 0.84, build: (t) => {
    t.boots(0.14, CLOG, SOLE); t.hem(L.canvas, DYE.lower, 1.02, 0.10, 0.150, 0.010, { pleats: 11 }); t.trunk(L.canvas, DYE.main, 0.93, 1.44, 0.006, { belt: 1.04 }); t.sleeves(L.canvas, DYE.main, 0.25, 0.022, { roll: true, bare: true });
    t.apron(DYE.trim, L.canvas, 0, 0.26, 0.020); t.cape(DYE.second, L.knit, 1.455, 1.22, 0.012, 0.008, { point: 0.14, open: 0.22 }); t.hands(); } },
  { name: 'gran', head: 'gran', hat: 'shawl', shoulder: 0.158, girth: 1.08, belly: 0.024, bust: 0.026, stoop: 0.34, hand: 0.80, build: (t) => {
    t.boots(0.13, BOOT, SOLE); t.hem(L.canvas, DYE.lower, 1.02, 0.08, 0.120, 0.012, { pleats: 9 }); t.trunk(L.canvas, DYE.main, 0.92, 1.44, 0.010, { belt: 1.03 }); t.sleeves(L.canvas, DYE.main, 0.46, 0.014); t.apron(DYE.trim, L.canvas, 0, 0.34, 0.022); t.hands(); } },
  { name: 'factor', head: 'pilot', hat: 'wide', shoulder: 0.190, girth: 1.08, belly: 0.014, bust: 0.004, stoop: 0, hand: 0.92, build: (t) => {
    t.trousers(L.waxed, DYE.lower, 0.30, 0.004); t.boots(0.36, BOOT, SOLE); t.trunk(L.canvas, DYE.second, 0.90, 1.44, 0.006); t.belt(DYE.trim, L.canvas, 1.04, 0.08, 0.018);
    t.trunk(L.waxed, DYE.main, 1.05, 1.40, 0.022, { folds: 1.2 }); t.hem(L.waxed, DYE.main, 1.07, 0.24, 0.135, 0.024, { open: 0.42, pleats: 8 }); t.sleeves(L.waxed, DYE.main, 0.47, 0.030, { cuff: DYE.trim }); t.scarf(DYE.trim, L.canvas, 2); t.hands(); } },
  { name: 'deckhand', head: 'deck', hat: 'knit', shoulder: 0.184, girth: 1.0, belly: 0, bust: 0, stoop: 0.02, hand: 0.90, build: (t) => {
    t.trousers(L.canvas, DYE.lower, 0.10, 0.020); t.boots(0.13, DARKBOOT, SOLE); t.trunk(L.knit, DYE.main, 0.90, 1.445, 0.012, { folds: 1.4 }); t.belt(DYE.main, L.knit, 0.915, 0.05, 0.014, 0.92); t.sleeves(L.knit, DYE.main, 0.33, 0.010, { roll: true, bare: true });
    t.strapAcross(DYE.none, L.organic, 0.05); t.pouch(0.35, 1.0, 1.25); t.scarf(DYE.trim, L.canvas, 1); t.hands(); } },
  { name: 'dyer', head: 'dyer', hat: 'straw', shoulder: 0.164, girth: 0.98, belly: 0.004, bust: 0.032, stoop: 0.01, hand: 0.80, build: (t) => {
    t.trousers(L.canvas, DYE.second, 0.14, 0.018); t.boots(0.12, BOOT, SOLE); t.trunk(L.canvas, DYE.main, 0.92, 1.44, 0.006, { belt: 1.045 }); t.hem(L.canvas, DYE.main, 1.03, 0.52, 0.085, 0.010, { pleats: 10 }); t.sleeves(L.canvas, DYE.main, 0.30, 0.028, { roll: true, bare: true });
    t.apron(DYE.trim, L.canvas, 1.30, 0.44, 0.018); t.scarf(DYE.head, L.canvas, 2); t.hands(); } },
  { name: 'hooded', head: 'deck', hat: 'hood', shoulder: 0.176, girth: 1.0, belly: 0, bust: 0.006, stoop: 0.07, hand: 0.86, build: (t) => {
    t.trousers(L.waxed, DYE.lower, 0.30, 0.004); t.boots(0.34, DARKBOOT, SOLE); t.trunk(L.canvas, DYE.second, 0.90, 1.44, 0.004, { belt: 1.04 }); t.sleeves(L.canvas, DYE.second, 0.47, 0.012); t.belt(DYE.none, L.organic, 1.035, 0.045, 0.014, 0.6);
    t.hem(L.waxed, DYE.head, 1.32, 0.16, 0.130, 0.052, { open: 0.62, pleats: 8, sway: 1.3 }); t.scarf(DYE.trim, L.knit, 0, true); t.hands(); } },
  { name: 'cook', head: 'cooper', hat: 'flat', shoulder: 0.188, girth: 1.34, belly: 0.075, bust: 0.016, stoop: -0.03, hand: 0.92, build: (t) => {
    t.trousers(L.waxed, DYE.lower, 0.09, 0.012); t.boots(0.12, DARKBOOT, SOLE); t.trunk(L.canvas, DYE.main, 0.90, 1.44, 0.006); t.sleeves(L.canvas, DYE.main, 0.27, 0.022, { roll: true, bare: true }); t.apron(DYE.trim, L.canvas, 1.33, 0.36, 0.014); t.scarf(DYE.second, L.canvas, 1); t.hands(); } },
  { name: 'reedcutter', head: 'gran', hat: 'straw', shoulder: 0.166, girth: 1.02, belly: 0.010, bust: 0.018, stoop: 0.12, hand: 0.82, build: (t) => {
    t.trousers(L.canvas, DYE.lower, 0.26, 0.030, { bare: true }); t.boots(0.11, CLOG, SOLE); t.trunk(L.canvas, DYE.main, 0.90, 1.44, 0.008); t.hem(L.canvas, DYE.main, 0.98, 0.66, 0.050, 0.012, { pleats: 7, open: 0.05 }); t.sleeves(L.canvas, DYE.main, 0.42, 0.034); t.cape(DYE.second, L.canvas, 1.45, 1.05, 0.03, 0.014, { point: 0.05 }); t.scarf(DYE.trim, L.canvas, 2, true); t.hands(); } },
];
export const LOOK_NAMES = CUTS.map((c) => c.name);

/** Sews every outfit at three levels of detail. Hands the thread back between outfits. */
export async function buildLooks(shapes: Shapes, breathe: () => Promise<void>): Promise<Look[]> {
  const out: Look[] = [];
  for (const [i, c] of CUTS.entries()) {
    const rest: Record<string, V3> = {}, dx = c.shoulder - 0.166;
    for (const [n] of BONES) { const r = REST[n]!; rest[n] = [r.x + (/(Arm|Hand)/.test(n) ? Math.sign(r.x) * dx : 0), r.y, r.z]; }
    let skirt = false;
    const levels = LODS.map((q, lod) => { const b = new Builder(new Rng(700 + i * 13), q), t = new Tailor(b, c, lod, shapes, rest); c.build(t); t.head(); t.hat(); skirt = t.skirt; return bind(b.build(), t.ranges); });
    out.push({ name: c.name, levels, shadow: levels.slice(1).map(plain), rest: BONES.map(([n]) => new Vector3(...rest[n]!)), stoop: c.stoop, triangles: levels.map((g) => g.index!.count / 3), skirt });
    await breathe();
  }
  return out;
}

/** Things people hold. Each hangs on a single bone slot. */
export const ITEM_NAMES = ['broom', 'crate', 'sack', 'yoke', 'basket', 'fishBasket', 'net', 'needle', 'mallet', 'cup', 'cloth', 'lantern', 'gourds', 'pole'] as const;
export type ItemName = (typeof ITEM_NAMES)[number];
export function buildItems(): Record<ItemName, { levels: BufferGeometry[]; shadow: BufferGeometry[] }> {
  const prop = (n: PropName, s = 1) => (b: Builder) => b.at({ s }, () => (PROPS[n].build as (x: Builder) => void)(b));
  const make: Record<ItemName, (b: Builder) => void> = {
    broom: prop('broom', 0.93), crate: prop('crateProduce', 0.78), sack: (b) => b.at({ rz: 1.35, x: 0.30, y: -0.05 }, () => (PROPS.sack.build as (x: Builder) => void)(b)), basket: prop('basketProduce', 0.72), fishBasket: prop('basketFish', 0.78), gourds: prop('crateGourd', 0.74),
    lantern: (b) => b.at({ y: -0.40, s: 0.9 }, () => (PROPS.lanternDead.build as (x: Builder) => void)(b)),
    yoke: (b) => { b.mat(L.beam, grey(0.8)).tube(Array.from({ length: 11 }, (_, i) => { const t = i / 5 - 1; return [t * 0.66, 0.02 - 0.05 * t * t, 0] as V3; }), (t) => 0.026 - 0.010 * Math.abs(t * 2 - 1), 8); for (const s of [-1, 1]) { b.rope([[s * 0.62, -0.02, 0], [s * 0.62, -0.42, 0]], 0.008, 5); b.at({ x: s * 0.62, y: -0.86, s: 0.95 }, () => (PROPS.bucket.build as (x: Builder) => void)(b)); } },
    net: (b) => { b.mat(L.wicker, [0.40, 0.48, 0.44]); b.surf((u, v) => { const x = (u - 0.5) * 0.62, z = v * 0.72 - 0.10; return [x * (1 + 0.3 * v), 0.075 * Math.cos(x * 4) - (v > 0.45 ? (v - 0.45) * 0.92 : 0) + 0.014 * Math.sin(u * 17 + v * 9), z > 0.30 ? 0.30 + 0.12 * (z - 0.3) : z]; }, 18, 16, { flip: true }); for (let i = 0; i < 14; i++) { const u = i / 13; b.mat(L.rope, grey(0.75)).tube(Array.from({ length: 9 }, (_, k) => { const v = k / 8, x = (u - 0.5) * 0.62 + 0.05 * Math.sin(v * 7 + i), z = v * 0.72 - 0.10; return [x * (1 + 0.3 * v), 0.082 * Math.cos(x * 4) - (v > 0.45 ? (v - 0.45) * 0.92 : 0) + 0.008, z > 0.30 ? 0.31 + 0.12 * (z - 0.3) : z] as V3; }), 0.004, 4); } for (let i = 0; i < 4; i++) b.mat(L.organic, hue('#a5432e')).blob(0.028, 0.028, 0.028, { x: (i - 1.5) * 0.17, y: -0.42 + 0.03 * i, z: 0.37, seg: 8 }); },
    needle: (b) => { b.mat(L.beam, grey(1.1)).box(0.014, 0.20, 0.005, { y: -0.02, bevel: 0.002 }); b.mat(L.rope, grey(0.9)).tube([[0, 0.06, 0], [0.01, 0.0, 0.006], [0, -0.07, 0]], 0.006, 5); },
    mallet: (b) => { b.mat(L.beam, grey(0.85)).cyl(0.013, 0.013, 0.30, 8, { y: -0.08 }); b.cyl(0.040, 0.040, 0.13, 12, { x: -0.065, y: 0.22, rz: -Math.PI / 2 }); },
    cup: (b) => { b.mat(L.ceramic, hue('#7f6a50')).lathe([[0, 0], [0.026, 0], [0.036, 0.03], [0.038, 0.075], [0.033, 0.075], [0.031, 0.02], [0, 0.015]], 12); },
    cloth: (b) => { b.mat(L.canvas, hue('#b8a88a')); b.surf((u, v) => [(u - 0.5) * 0.34, -v * 0.52, 0.03 * Math.sin(u * 11 + v * 3) * (0.3 + v)], 12, 9, { wind: (_u, v) => v }); },
    pole: (b) => { b.mat(L.beam, grey(0.8)).tube([[0, -1.1, 0], [0.005, 0, 0.004], [0, 0.95, 0]], 0.017, 7); b.mat(L.iron, grey(1)).tube([[0, 0.9, 0], [0, 1.02, 0], [0.05, 1.08, 0], [0.09, 1.03, 0]], (t) => 0.012 * (1 - 0.6 * t), 6); },
  };
  return Object.fromEntries(ITEM_NAMES.map((n, i) => { const lv = [0.8, 0.4].map((q) => { const b = new Builder(new Rng(900 + i), q); make[n](b); return bind(b.build(), [{ from: 0, to: b.vertexCount, w: () => [['Hips', 1]] }]); }); return [n, { levels: [lv[0]!, lv[1]!, lv[1]!], shadow: [plain(lv[1]!)] }]; })) as Record<ItemName, { levels: BufferGeometry[]; shadow: BufferGeometry[] }>;
}

/** Only what casting a shadow needs. */
function plain(g: BufferGeometry): BufferGeometry { const c = g.clone(); for (const n of Object.keys(c.attributes)) if (!['position', 'skinIndex', 'skinWeight'].includes(n)) c.deleteAttribute(n); return c; }
