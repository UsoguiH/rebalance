import { BufferAttribute, Matrix4, Uint16BufferAttribute, Vector3, type BufferGeometry } from 'three';
import { Builder, grey, hue, ring, type V2, type V3 } from '../assets/builder';
import { PROPS } from '../assets/props';
import { Rng } from '../assets/rng';
import { L } from '../render/layers';
import { ARM_DIR, BONE_INDEX, FOREARM, REST, UPPER_ARM } from './skeleton';

/** Colours of her clothes. */
export const WEAR = {
  coat: hue('#567a6b', 0.62), lining: hue('#6b5a44', 0.50), trousers: hue('#6d5a45', 0.64), boots: hue('#4a2e1c', 0.50), sole: hue('#8a6a48', 0.62),
  scarf: hue('#cf9630', 1.0), cap: hue('#7c3a2b', 0.70), glove: hue('#4d3322', 0.62), skin: hue('#a06c4a', 0.92), strap: hue('#5b3a22', 0.72), pack: hue('#94713f', 0.78),
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const pw = (x: number, k: number) => Math.sign(x) * Math.pow(Math.abs(x), k);
/** Smooth curve through (x, values...) rows. */
function curve(rows: number[][], x: number): number[] {
  let i = 0;
  while (i < rows.length - 2 && x > rows[i + 1]![0]!) i++;
  const a = rows[Math.max(0, i - 1)]!, b = rows[i]!, c = rows[i + 1]!, d = rows[Math.min(rows.length - 1, i + 2)]!, t = clamp((x - b[0]!) / (c[0]! - b[0]!));
  return b.slice(1).map((_, k) => { const p0 = a[k + 1]!, p1 = b[k + 1]!, p2 = c[k + 1]!, p3 = d[k + 1]!; return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); });
}

/** Closed tube of any section: angle runs a full turn, v runs along it. Faces always end up outward. */
function loft(b: Builder, n: number, m: number, f: (a: number, v: number) => V3, o: Parameters<Builder['surf']>[3] = {}) {
  const g = (u: number, v: number) => f(u * Math.PI * 2, v), e = 1e-3;
  let s = 0;
  for (const v of [0.3, 0.5, 0.7]) {
    const c: V3 = [0, 0, 0];
    for (let i = 0; i < 12; i++) { const p = g(i / 12, v); for (let k = 0; k < 3; k++) c[k]! += p[k]! / 12; }
    const p = g(0.13, v), du = g(0.13 + e, v), dv = g(0.13, v + e), a = [0, 1, 2].map((k) => du[k]! - p[k]!), d = [0, 1, 2].map((k) => dv[k]! - p[k]!), r = [0, 1, 2].map((k) => p[k]! - c[k]!);
    s += Math.sign((a[1]! * d[2]! - a[2]! * d[1]!) * r[0]! + (a[2]! * d[0]! - a[0]! * d[2]!) * r[1]! + (a[0]! * d[1]! - a[1]! * d[0]!) * r[2]!);
  }
  return b.surf(g, n, m, { closeU: true, flip: s < 0, ...o });
}

/** Coat body: half width, half depth, centre depth by height. Everything worn on the torso is fitted to this. */
const TORSO = [
  [0.90, 0.158, 0.122, -0.004], [0.96, 0.152, 0.118, -0.004], [1.02, 0.144, 0.112, -0.004], [1.10, 0.153, 0.117, -0.004], [1.18, 0.167, 0.124, -0.004], [1.26, 0.180, 0.128, -0.006],
  [1.32, 0.181, 0.119, -0.012], [1.36, 0.164, 0.104, -0.016], [1.39, 0.126, 0.088, -0.018], [1.415, 0.088, 0.075, -0.016], [1.45, 0.068, 0.066, -0.010],
];
export function torso(a: number, y: number, out = 0): V3 {
  const [rx, rz, cz] = curve(TORSO, y) as V3;
  return [pw(Math.cos(a), 0.86) * (rx + out), y, cz + pw(Math.sin(a), 0.9) * (rz + out)];
}

interface Range { from: number; to: number; w: (x: number, y: number, z: number) => [string, number][] }
const blend = (chain: [string, number, number][], t: number): [string, number][] => {
  // chain: bone, start and end of the handover to it. The first entry owns everything before.
  let out: [string, number][] = [[chain[0]![0], 1]];
  for (let i = 1; i < chain.length; i++) { const [n, a, b] = chain[i]!, k = smooth(a, b, t); if (k > 0) out = [...out.map(([m, w]) => [m, w * (1 - k)] as [string, number]), [n, k]]; }
  return out;
};
const torsoW = (x: number, y: number): [string, number][] => {
  const s = x > 0 ? 'Left' : 'Right', ax = Math.abs(x);
  let w = blend([['Hips', 0, 0], ['Spine', 0.96, 1.08], ['Spine1', 1.07, 1.20], ['Spine2', 1.18, 1.31], ['Neck', 1.40, 1.46]], y);
  const sh = 0.62 * smooth(0.07, 0.15, ax) * smooth(1.24, 1.34, y), ar = 0.42 * smooth(0.12, 0.185, ax) * smooth(1.22, 1.32, y);
  w = w.map(([n, k]) => [n, k * (1 - sh) * (1 - ar)]);
  if (sh > 0) w.push([s + 'Shoulder', sh * (1 - ar)]);
  if (ar > 0) w.push([s + 'Arm', ar]);
  return w;
};

/** Turns built geometry plus weighting rules into a skinned geometry. */
export function bind(g: BufferGeometry, ranges: Range[]): BufferGeometry {
  const P = g.getAttribute('position'), n = P.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4);
  for (const r of ranges) for (let i = r.from; i < r.to; i++) {
    const w = r.w(P.getX(i), P.getY(i), P.getZ(i)).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = w.reduce((a, b) => a + b[1], 0);
    w.forEach(([name, k], j) => { I[i * 4 + j] = BONE_INDEX[name]!; W[i * 4 + j] = k / sum; });
  }
  // Pack cloth is a finer weave than an awning.
  const uv = g.getAttribute('uvm'), mat = g.getAttribute('aMat');
  for (let i = 0; i < n; i++) if (Math.round(mat.getX(i)) === L.canvas) uv.setXY(i, uv.getX(i) * 3.2, uv.getY(i) * 3.2);
  g.setAttribute('skinIndex', new Uint16BufferAttribute(I, 4));
  g.setAttribute('skinWeight', new BufferAttribute(W, 4));
  return g;
}

export interface Skinned { geometry: BufferGeometry; triangles: number }

export function buildBody(): Skinned {
  const b = new Builder(new Rng(41)), ranges: Range[] = [];
  const part = (w: Range['w'], fn: () => void) => { const from = b.mark(); fn(); ranges.push({ from, to: b.mark(), w }); };
  const on = (bone: string): Range['w'] => () => [[bone, 1]];
  const strap = (pts: [number, number][], w: number, out: number, th = 0.005) => {
    // Flat band laid on the coat through (angle, height) points.
    const n = 26, at = (t: number): V3 => { const [a, y] = curve(pts.map(([p, q], i) => [i / (pts.length - 1), p, q]), t) as V2; return torso(a, y, out); };
    const N = (t: number): V3 => { const [a, y] = curve(pts.map(([p, q], i) => [i / (pts.length - 1), p, q]), t) as V2, e = 0.02, p = torso(a, y), q = torso(a + e, y), r = torso(a, y + e), u = new Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), v = new Vector3(r[0] - p[0], r[1] - p[1], r[2] - p[2]); const c = v.cross(u).normalize(); return [c.x, c.y, c.z]; };
    loft(b, 8, n, (a, v) => {
      const p = at(v), q = at(Math.min(1, v + 0.01)), o = at(Math.max(0, v - 0.01)), nn = new Vector3(...N(v)), t = new Vector3(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(), s = new Vector3().crossVectors(t, nn).normalize();
      const x = pw(Math.cos(a), 0.45) * w * 0.5, y = pw(Math.sin(a), 0.45) * th;
      return [p[0] + s.x * x + nn.x * y, p[1] + s.y * x + nn.y * y, p[2] + s.z * x + nn.z * y];
    }, { exact: true });
  };

  // Coat body. Folds pull from the armpits toward the belt, and bunch above it.
  part(torsoW, () => {
    b.mat(L.waxed, WEAR.coat);
    loft(b, 44, 34, (a, v) => {
      const y = mix(0.90, 1.45, v), s = Math.sin(a), belt = Math.exp(-(((y - 1.055) / 0.035) ** 2));
      const f = 0.0045 * belt * Math.sin(a * 11 + Math.sin(a * 3) * 2) + 0.0038 * smooth(1.04, 1.12, y) * smooth(1.36, 1.22, y) * Math.sin(a * 5 + y * 34 + Math.sin(a * 2) * 3) + 0.0025 * Math.sin(a * 3 + y * 21);
      return torso(a, y, f + 0.008 * belt + 0.002 * s);
    }, { ao: (_u, v) => 1 - 0.45 * smooth(0.90, 1, v) });
    b.mat(L.waxed, WEAR.coat.map((x) => x * 0.62) as V3);
    for (const a of [0.02, Math.PI - 0.02, -Math.PI / 2]) b.tube(Array.from({ length: 20 }, (_, i) => torso(a + 0.05 * Math.sin(i * 0.3), mix(1.06, a < 0 ? 1.41 : 1.25, i / 19), 0.0015)), 0.0026, 5);
    for (const k of [-1, 1]) b.tube(Array.from({ length: 16 }, (_, i) => { const t = i / 15; return torso(Math.PI / 2 + k * mix(0.35, 1.15, t), mix(1.355, 1.265, t), 0.0015); }), 0.0026, 5);
    b.tube(Array.from({ length: 24 }, (_, i) => { const t = i / 23; return torso(-Math.PI / 2 + (t * 2 - 1) * 1.15, 1.285 - 0.02 * Math.cos((t * 2 - 1) * 2), 0.0015); }), 0.0026, 5);
    // Stand collar under the neck cloth.
    b.mat(L.waxed, WEAR.coat.map((x) => x * 0.9) as V3);
    loft(b, 32, 8, (a, v) => { const c = v * Math.PI * 1.9 - 0.3, y = 1.418 + 0.030 * Math.cos(c); return [Math.cos(a) * (0.088 + 0.006 * Math.sin(c)), y, -0.014 + Math.sin(a) * (0.080 + 0.006 * Math.sin(c))]; });
    // Front edge with a storm flap, and horn buttons down it.
    b.mat(L.waxed, WEAR.coat.map((x) => x * 0.86) as V3);
    b.surf((u, v) => torso(Math.PI / 2 - 0.10 + u * 0.36, mix(0.96, 1.40, v), 0.008 + 0.003 * Math.sin(v * 17)), 4, 18, { flip: false });
    b.surf((u, v) => torso(Math.PI / 2 - 0.10 + u * 0.36, mix(0.96, 1.40, v), 0.008 + 0.003 * Math.sin(v * 17)), 4, 18, { flip: true });
    for (let i = 0; i < 5; i++) { const p = torso(Math.PI / 2 + 0.2, 1.06 + i * 0.075, 0.014); b.mat(L.brass, grey(0.75)).cyl(0.0085, 0.0075, 0.005, 10, { x: p[0], y: p[1], z: p[2], rx: Math.PI / 2, bevel: 0.0015 }); }
  });
  // Belt, rope wound over it, brass buckle.
  part((x, y) => torsoW(x * 0.2, y), () => {
    b.mat(L.organic, WEAR.strap);
    strap(Array.from({ length: 13 }, (_, i) => [(i / 12) * Math.PI * 2 + 0.6, 1.005 + 0.004 * Math.sin(i * 2)]), 0.044, 0.012, 0.006);
    for (const k of [0, 1]) b.rope(Array.from({ length: 33 }, (_, i) => torso((i / 32) * Math.PI * 2, 1.036 + k * 0.016 + 0.005 * Math.sin(i * 0.8 + k), 0.017)), 0.0085, 6);
    const p = torso(Math.PI / 2, 1.005, 0.022);
    b.mat(L.brass, grey(0.9)).tube(ring(0.026, 0, 14).map(([x, , z]) => [p[0] + x * 1.15, p[1] + z, p[2]] as V3), 0.0045, 6, { caps: false });
  });
  // Pack straps over the shoulders and a chest rope between them: the harness.
  part(torsoW, () => {
    for (const s of [1, -1]) {
      const m = (a: number): number => (s > 0 ? a : Math.PI - a);
      b.mat(L.organic, WEAR.strap);
      strap([[m(-1.08), 1.16], [m(-1.10), 1.26], [m(-1.02), 1.345], [m(-0.72), 1.387], [m(0), 1.397], [m(0.72), 1.387], [m(1.0), 1.345], [m(1.04), 1.26], [m(0.90), 1.17], [m(0.55), 1.10], [m(0.1), 1.07], [m(-0.45), 1.07]], 0.040, 0.013, 0.006);
      const q = torso(m(1.03), 1.235, 0.024);
      b.mat(L.brass, grey(0.85)).tube([[-0.024, -0.016], [0.024, -0.016], [0.024, 0.016], [-0.024, 0.016], [-0.024, -0.016]].map(([x, y]) => [q[0] + x!, q[1] + y!, q[2]] as V3), 0.0035, 5);
      b.rope(Array.from({ length: 15 }, (_, i) => { const t = i / 14; return torso(m(mix(1.03, Math.PI / 2, t)), mix(1.255, 1.225, t) - 0.012 * Math.sin(t * Math.PI), 0.021); }), 0.0075, 6);
      b.rope(Array.from({ length: 17 }, (_, i) => { const t = i / 16; return torso(m(mix(1.03, 1.35, t)), mix(1.20, 1.045, t), 0.018); }), 0.0065, 5);
    }
    const c = torso(Math.PI / 2, 1.222, 0.026);
    b.mat(L.brass, grey(0.9)).tube(ring(0.017, 0, 14).map(([x, , z]) => [c[0] + x, c[1] + z, c[2]] as V3), 0.0042, 6, { caps: false });
  });
  // Pouch and short tool roll on the belt.
  part(on('Hips'), () => {
    const p = torso(2.55, 0.945, 0.055);
    b.at({ x: p[0], y: p[1], z: p[2], ry: -0.98 }, () => { b.mat(L.organic, WEAR.strap).blob(0.052, 0.058, 0.030, { pow: 0.6, lump: 0.05, seg: 16 }); b.mat(L.organic, WEAR.strap.map((x) => x * 0.8) as V3).surf((u, v) => [(u - 0.5) * 0.112, 0.062 - 0.075 * v - 0.012 * Math.sin(u * Math.PI) * v, 0.018 + 0.021 * Math.sin(v * 1.5) ], 6, 5, {}); b.mat(L.brass).cyl(0.006, 0.005, 0.005, 8, { y: -0.012, z: 0.038, rx: Math.PI / 2, bevel: 0.001 }); });
  });

  // Neck and head. The face stays plain and in shade: cap low, cloth high.
  part((_x, y) => blend([['Spine2', 0, 0], ['Neck', 1.39, 1.43], ['Head', 1.46, 1.54]], y), () => {
    b.mat(L.organic, WEAR.skin);
    loft(b, 14, 6, (a, v) => [Math.cos(a) * 0.054, mix(1.39, 1.54, v), -0.008 + v * 0.012 + Math.sin(a) * 0.056]);
  });
  part(on('Head'), () => {
    b.mat(L.organic, WEAR.skin);
    // Skull and jaw as one form: narrow chin, flat cheeks, brow set forward of the eyes.
    loft(b, 30, 24, (a, v) => {
      const y = mix(1.478, 1.70, v), t = (y - 1.478) / 0.222, s = Math.sin(a), c = Math.cos(a), front = Math.max(0, s);
      const env = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 2.6)));
      let rx = 0.074 * env * mix(0.70, 1, smooth(0, 0.45, t)), rz = 0.091 * env * mix(0.86, 1, smooth(0, 0.5, t));
      const eye = Math.exp(-(((t - 0.53) / 0.07) ** 2)) * Math.exp(-(((Math.abs(c) - 0.36) / 0.20) ** 2)) * front;
      const brow = Math.exp(-(((t - 0.64) / 0.06) ** 2)) * front, cheek = Math.exp(-(((t - 0.38) / 0.12) ** 2)) * Math.exp(-(((Math.abs(c) - 0.6) / 0.22) ** 2)) * front;
      const nose = smooth(0.62, 0.40, t) * smooth(0.27, 0.35, t) * Math.exp(-((c / 0.17) ** 2)) * front;
      const k = -0.011 * eye + 0.005 * brow + 0.004 * cheek; rx += k; rz += k + 0.021 * nose;
      return [pw(c, 0.95) * rx, y, 0.018 + s * rz];
    }, { ao: (u, v) => 1 - 0.5 * Math.exp(-(((v - 0.53) / 0.06) ** 2)) * Math.max(0, Math.sin(u * Math.PI * 2)) });
    for (const s of [1, -1]) { b.mat(L.organic, grey(0.10)).blob(0.0135, 0.0052, 0.008, { x: s * 0.031, y: 1.5935, z: 0.0915, lump: 0, seg: 12, ry: s * 0.28 }); b.mat(L.organic, WEAR.skin.map((k) => k * 0.72) as V3).blob(0.0175, 0.0062, 0.0105, { x: s * 0.031, y: 1.6010, z: 0.0900, lump: 0, seg: 12, ry: s * 0.28, rz: s * -0.10 }); b.mat(L.organic, WEAR.skin).blob(0.010, 0.026, 0.017, { x: s * 0.075, y: 1.585, z: 0.006, ry: s * 0.25, seg: 9 }); }
    // Dark hair at the nape and temples, under the cap.
    b.mat(L.organic, hue('#2b1c14', 0.5));
    loft(b, 48, 10, (a, v) => { const y = mix(1.50, 1.65, v), back = smooth(0.55, -0.1, Math.sin(a)), lock = 0.0035 * Math.sin(a * 17 + Math.sin(v * 5 + a * 3) * 1.4) + 0.002 * Math.sin(a * 31), nape = mix(0.93, 1.01, smooth(0, 0.75, v)); return [Math.cos(a) * (0.0765 * mix(0.84, 1.03, back) * nape + lock), y, 0.012 + Math.sin(a) * (mix(0.068, 0.0965, back) * nape + lock)]; }, { ao: (u) => 0.55 + 0.45 * Math.abs(Math.sin(u * Math.PI * 17)) });
    // Knitted cap: turned-up brim, soft crown leaning back.
    b.mat(L.knit, WEAR.cap);
    loft(b, 34, 18, (a, v) => {
      const t = Math.pow(v, 0.9), y = mix(1.618, 1.742, Math.sin(t * Math.PI * 0.5)), r = Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.25)));
      const slouch = smooth(0.25, 0.95, t), dent = 0.004 * Math.sin(a * 4 + 1) * t + 0.003 * Math.sin(a * 7) * t;
      return [Math.cos(a) * (0.088 * r + dent), y + 0.010 * slouch * Math.sin(a * 2 + 0.6), 0.008 - 0.042 * slouch + Math.sin(a) * (0.104 * r + dent)];
    });
    b.mat(L.knit, WEAR.cap.map((x) => x * 1.08) as V3);
    const brim = (a: number, c: number): V3 => { const low = 0.012 * Math.sin(a), R = 0.0065 * Math.sin(c) + 0.0035; const dy = 0.021 * Math.cos(c); return [Math.cos(a) * (0.0895 + R), 1.627 - Math.max(0, -Math.sin(a)) * 0.014 + low * -0.2 + dy + 0.003 * Math.sin(a * 3), 0.008 + Math.sin(a) * (0.1055 + R)]; };
    b.surf((u, v) => brim(-u * Math.PI * 2, (v - 0.5) * Math.PI * 1.98), 36, 10, { closeU: true, flip: true });
  });
  // Neck cloth: three slack turns, high enough to hide the mouth.
  ([[1.415, 0.104, 0.100, 0.036, 0.056, 0.16, 0.2], [1.470, 0.095, 0.104, 0.032, 0.058, -0.16, 1.7], [1.524, 0.081, 0.102, 0.025, 0.062, 0.10, 3.1]] as const).forEach(([y, rx, rz, t, h, tilt, ph], i) => {
    part((_x, yy) => blend([['Spine2', 0, 0], ['Neck', 1.40, 1.45], ['Head', 1.475, 1.545]], yy), () => {
      b.mat(L.knit, WEAR.scarf.map((x) => x * [0.90, 1, 1.05][i]!) as V3);
      b.surf((u, v) => {
        const a = -u * Math.PI * 2, c = v * Math.PI * 2, w = 0.005 * Math.sin(a * 5 + ph * 3 + c) + 0.0045 * Math.sin(a * 9 + c * 2 + ph) + 0.003 * Math.sin(a * 14 - c * 3), k = 1 + 0.16 * Math.sin(a * 3 + ph);
        const R = Math.cos(c) * t * k + w, fold = 0.0035 * Math.sin(c * 4 + a * 3 + ph);
        return [Math.cos(a) * (rx + R + fold), y + Math.sin(c) * h * 0.62 * k + 0.09 * tilt * Math.sin(a + ph) + 0.006 * Math.sin(a * 4), -0.002 + 0.010 * i + Math.sin(a) * (rz + R + fold)];
      }, 56, 18, { closeU: true, flip: true, ao: (_u, v) => 0.62 + 0.38 * Math.max(0, Math.cos(v * Math.PI * 2)) });
    });
  });

  for (const s of [1, -1]) {
    const N = s > 0 ? 'Left' : 'Right', flip = new Matrix4().makeScale(s, 1, 1), A = REST.LeftArm!, D = ARM_DIR, tz = 1;
    const armT = (x: number, y: number) => (Math.abs(x) - A.x) * D[0] + (y - A.y) * D[1];
    b.push(flip);
    // Sleeve: set into the shoulder, wide at the cuff, creased where the elbow folds.
    const side: V3 = [-D[1], D[0], 0], sleeve = (a: number, t: number, r: number): V3 => {
      const k = [A.x + D[0] * t, A.y + D[1] * t, A.z] as V3, c = Math.cos(a) * r, z = Math.sin(a) * r * tz;
      return [k[0] + side[0] * c, k[1] + side[1] * c, k[2] + z];
    };
    part((x, y) => blend([['Spine2', 0, 0], [N + 'Shoulder', -0.13, -0.06], [N + 'Arm', -0.045, 0.04], [N + 'ForeArm', UPPER_ARM - 0.05, UPPER_ARM + 0.05]], armT(x, y)), () => {
      b.mat(L.waxed, WEAR.coat);
      loft(b, 24, 34, (a, v) => {
        const t = mix(-0.105, 0.485, v), [r] = curve([[-0.105, 0.030], [-0.075, 0.062], [-0.03, 0.079], [0.03, 0.078], [0.12, 0.066], [0.27, 0.057], [0.36, 0.055], [0.485, 0.056]], t) as [number];
        const el = Math.exp(-(((t - UPPER_ARM) / 0.07) ** 2)), w = 0.0045 * el * Math.sin(t * 115 + Math.sin(a) * 1.6) + 0.0035 * Math.sin(t * 38 + a * 2) * smooth(0, 0.1, t) + 0.0035 * smooth(0.40, 0.47, t) * Math.sin(t * 160 + a);
        // The cap of the sleeve drops in line with the shoulder.
        return sleeve(a, t, r * (1 + 0.10 * Math.exp(-(((t + 0.02) / 0.05) ** 2)) * Math.max(0, Math.cos(a))) + w);
      }, { ao: (_u, v) => 0.65 + 0.35 * smooth(0, 0.22, v) });
      b.mat(L.waxed, WEAR.coat.map((x) => x * 0.62) as V3);
      b.tube(Array.from({ length: 25 }, (_, i) => sleeve((i / 24) * Math.PI * 2, -0.052 - 0.012 * Math.cos((i / 24) * Math.PI * 2), 0.0785)), 0.0032, 5, { caps: false });
      b.tube(Array.from({ length: 22 }, (_, i) => sleeve(Math.PI, 0.02 + (i / 21) * 0.42, curve([[0, 0.079], [0.12, 0.067], [0.27, 0.058], [0.36, 0.056], [0.485, 0.057]], 0.02 + (i / 21) * 0.42)[0]!)), 0.0026, 5);
      if (s < 0) {
        const edge = (u: number, v: number): V3 => { const p = u * 2 - 1, q = v * 2 - 1, a = -Math.PI / 2 + p * 0.95 * Math.sqrt(1 - q * q * 0.45), t = UPPER_ARM + q * 0.085 * Math.sqrt(1 - p * p * 0.45); return sleeve(a, t, 0.0635 + 0.0035 * Math.sin(t * 115) * (1 - Math.abs(q)) - 0.004 * Math.max(Math.abs(p), Math.abs(q)) ** 6); };
        b.mat(L.canvas, WEAR.pack.map((x) => x * 0.95) as V3);
        for (const flip of [false, true]) b.surf(edge, 10, 12, { flip });
        b.mat(L.rope, grey(0.8));
        for (let i = 0; i < 26; i++) { const k = (i / 26) * 4, e = k % 1, c = Math.floor(k), at = (d: number): V3 => c === 0 ? edge(e, d) : c === 1 ? edge(1 - d, e) : c === 2 ? edge(1 - e, 1 - d) : edge(d, 1 - e); b.tube([at(0.02), at(0.10)], 0.0014, 4); }
      }
      // Turned-back cuff showing the lining.
      b.mat(L.waxed, WEAR.lining);
      loft(b, 24, 12, (a, v) => { const c = v * Math.PI * 1.9 - 0.4, t = 0.462 + 0.034 * Math.cos(c), r = 0.0605 + 0.0055 * Math.sin(c) + 0.002 * Math.sin(a * 3); return sleeve(a, t, r); }, { ao: (_u, v) => 0.7 + 0.3 * Math.sin(v * Math.PI) });
      b.mat(L.waxed, grey(0.18)); loft(b, 16, 2, (a, v) => sleeve(a, 0.480 - 0.05 * v, 0.054 - 0.014 * v), {});
    });
    // Hand in a worn leather glove. Local -Y runs to the fingertips, +Z is the thumb side, -X the palm.
    const hand = REST.LeftHand!, H = new Matrix4().makeBasis(new Vector3(COSD, SIND, 0), new Vector3(-D[0], -D[1], 0), new Vector3(0, 0, 1)).setPosition(hand);
    part((x, y) => blend([[N + 'ForeArm', 0, 0], [N + 'Hand', UPPER_ARM + FOREARM - 0.03, UPPER_ARM + FOREARM + 0.005], [N + 'HandMiddle1', UPPER_ARM + FOREARM + 0.075, UPPER_ARM + FOREARM + 0.095]], armT(x, y)), () => b.at(H, () => {
      b.mat(L.organic, WEAR.glove);
      loft(b, 16, 14, (a, v) => { const [w, t] = curve([[0, 0.027, 0.023], [0.25, 0.028, 0.022], [0.5, 0.036, 0.019], [0.8, 0.041, 0.016], [1, 0.034, 0.010]], v) as V2; return [Math.cos(a) * t - 0.004 * Math.sin(v * 3), 0.05 - v * 0.145, pw(Math.sin(a), 0.85) * w]; });
      for (let i = 0; i < 4; i++) {
        const z = 0.030 - i * 0.0195, l = [0.066, 0.075, 0.070, 0.056][i]!, bend = 0.42 + i * 0.10;
        let ang = 0.10, x = -0.002, y = -0.086; const pts: V3[] = [[x, y + 0.012, z * 0.92]];
        for (let k = 0; k < 6; k++) { x -= Math.sin(ang) * (l / 6); y -= Math.cos(ang) * (l / 6); ang += bend / 3; pts.push([x, y, z]); }
        b.tube(pts, (t) => 0.0098 * (1 - 0.32 * t * t) * (i === 3 ? 0.86 : 1), 8);
        const e = pts[pts.length - 1]!; b.blob(0.0066, 0.0066, 0.0066, { x: e[0], y: e[1], z: e[2], seg: 8, lump: 0 });
      }
      b.tube([[0.0, -0.012, 0.022], [-0.006, -0.034, 0.040], [-0.012, -0.056, 0.050], [-0.018, -0.078, 0.052]], (t) => 0.0125 * (1 - 0.28 * t), 8); b.blob(0.0088, 0.009, 0.0088, { x: -0.018, y: -0.079, z: 0.052, seg: 8, lump: 0 });
      // Cuff band of the glove.
      b.mat(L.organic, WEAR.strap).tube(ring(1, 0, 18).map(([x, , z]) => [x * 0.026, 0.012, z * 0.030] as V3), 0.0045, 6, { caps: false });
    }));
    // Trousers, bloused over the boot.
    const legW = (_x: number, y: number) => blend([[N + 'Foot', 0, 0], [N + 'Leg', 0.085, 0.16], [N + 'UpLeg', 0.445, 0.545], ['Hips', 0.86, 0.96]], y);
    part(legW, () => {
      b.mat(L.waxed, WEAR.trousers);
      loft(b, 24, 34, (a, v) => {
        const y = mix(0.30, 0.95, v), [r, cx, cz] = curve([[0.30, 0.052, 0.09, -0.010], [0.335, 0.083, 0.09, -0.012], [0.40, 0.086, 0.09, -0.014], [0.49, 0.074, 0.09, 0.002], [0.60, 0.080, 0.09, 0.002], [0.75, 0.087, 0.086, 0], [0.88, 0.094, 0.080, -0.004], [0.95, 0.088, 0.072, -0.006]], y) as V3;
        const kn = Math.exp(-(((y - 0.49) / 0.06) ** 2)), w = 0.004 * kn * Math.sin(y * 120 + Math.sin(a) * 2) + 0.0075 * smooth(0.47, 0.36, y) * Math.sin(y * 88 + a * 1.5 + Math.sin(a * 2)) + 0.0025 * Math.sin(y * 30 + a * 3);
        return [cx + Math.cos(a) * (r + w), y, cz + Math.sin(a) * (r * 1.04 + w)];
      });
    });
    // Boot: shaft with a folded top, one form with the foot, on a stitched leather sole.
    part((x, y, z) => { const w = legW(x, y); return z > 0.075 && y < 0.1 ? [[N + 'Foot', 1 - smooth(0.085, 0.13, z)], [N + 'ToeBase', smooth(0.085, 0.13, z)]] : w; }, () => {
      b.mat(L.organic, WEAR.boots);
      loft(b, 22, 22, (a, v) => {
        const y = mix(0.045, 0.385, v), [r, cz] = curve([[0.045, 0.040, -0.020], [0.10, 0.044, -0.016], [0.14, 0.045, -0.014], [0.20, 0.051, -0.018], [0.28, 0.062, -0.016], [0.385, 0.066, -0.012]], y) as V2;
        return [0.09 + Math.cos(a) * (r + 0.0035 * smooth(0.22, 0.12, y) * Math.sin(y * 170 + Math.sin(a) * 2)), y, cz + Math.sin(a) * r * 1.08];
      });
      loft(b, 24, 10, (a, v) => { const c = v * Math.PI * 1.9 - 0.3, r = 0.0675 + 0.0065 * Math.sin(c) + 0.002 * Math.sin(a * 3 + 1), y = 0.315 + 0.030 * Math.cos(c) - 0.008 * Math.sin(a); return [0.09 + Math.cos(a) * r, y, -0.012 + Math.sin(a) * r * 1.08]; });
      // Foot: heel to toe along Z.
      loft(b, 20, 24, (a, v) => {
        const [z, w, h, x] = curve([[0, -0.078, 0.004, 0.030, 0.09], [0.06, -0.074, 0.028, 0.050, 0.09], [0.2, -0.045, 0.036, 0.098, 0.09], [0.38, 0.005, 0.037, 0.104, 0.091], [0.55, 0.055, 0.043, 0.076, 0.094], [0.72, 0.105, 0.048, 0.060, 0.096], [0.88, 0.150, 0.041, 0.048, 0.093], [0.97, 0.174, 0.024, 0.036, 0.089], [1, 0.180, 0.004, 0.026, 0.088]], v) as [number, number, number, number];
        const s = Math.sin(a), up = s > 0 ? pw(s, 0.85) * (h - 0.026) : s * 0.006;
        return [x + pw(Math.cos(a), 0.7) * w, 0.026 + up, z];
      }, { exact: true });
      const sole: V2[] = Array.from({ length: 26 }, (_, i) => { const t = (i / 26) * Math.PI * 2, z = 0.051 - Math.cos(t) * 0.134, [w] = curve([[-0.083, 0.010], [-0.06, 0.036], [0, 0.036], [0.06, 0.044], [0.11, 0.051], [0.16, 0.040], [0.185, 0.010]], z) as [number]; return [0.092 + Math.sin(t) * w, z]; });
      b.mat(L.organic, WEAR.sole);
      b.at(new Matrix4().makeBasis(new Vector3(1, 0, 0), new Vector3(0, 0, 1), new Vector3(0, -1, 0)).setPosition(0, 0.017, 0), () => b.extrude(sole, 0.020, { bevel: 0.004 }));
      b.box(0.062, 0.012, 0.055, { x: 0.09, y: 0.006, z: -0.050, bevel: 0.003 });
      b.mat(L.organic, WEAR.strap); b.tube(ring(1, 0, 20).map(([x, , z]) => [0.09 + x * 0.049, 0.118 + z * -0.012, -0.012 + z * 0.052] as V3), 0.0055, 6, { caps: false });
      b.mat(L.brass).box(0.012, 0.016, 0.006, { x: 0.139, y: 0.118, z: -0.006, ry: 1.5, bevel: 0.002 });
    });
    b.pop();
  }
  return { geometry: bind(b.build(), ranges), triangles: b.triangleCount };
}
const COSD = -ARM_DIR[1], SIND = ARM_DIR[0];

/**
 * The pack at a given fill. Topology never changes, so two builds (empty, full) can be blended vertex by vertex.
 * Everything hangs on the Pack bone except the lantern.
 */
export function buildPack(f: number): Skinned {
  const b = new Builder(new Rng(77)), ranges: Range[] = [];
  const part = (bone: string, fn: () => void) => { const from = b.mark(); fn(); ranges.push({ from, to: b.mark(), w: () => [[bone, 1]] }); };
  const y0 = 0.935, top = mix(1.235, 1.392, f), dep = mix(0.052, 0.122, f), wide = mix(0.150, 0.176, f);
  const sack = (a: number, v: number, out = 0): V3 => {
    const y = mix(y0, top, v), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v * 2 - 1), 5)), 0.5), belly = mix(0.95, 1, Math.sin(v * Math.PI)) * mix(1.10, 0.86, v);
    const sag = (1 - f) * (0.010 * Math.sin(v * 19 + Math.cos(a) * 2) + 0.007 * Math.sin(a * 3 + v * 11)), lump = f * 0.0095 * (Math.sin(a * 4 + v * 9 + 1) + Math.sin(a * 2 - v * 13));
    const z = -0.142 - dep - (1 - f) * 0.012 * (1 - v);
    return [pw(Math.cos(a), 0.62) * (wide * e * mix(1.03, 0.95, v) + sag * 0.5 + out), y - (1 - f) * 0.02 * Math.cos(a) ** 2 * v, z + pw(Math.sin(a), 0.72) * (dep * e * belly + (sag + lump) * e + out)];
  };
  part('Pack', () => {
    b.mat(L.canvas, WEAR.pack);
    loft(b, 40, 26, (a, v) => sack(a, v), { ao: (_u, v) => 0.7 + 0.3 * smooth(0, 0.25, v) });
    // Leather base and lid.
    b.mat(L.organic, WEAR.strap); loft(b, 40, 6, (a, v) => sack(a, 0.004 + v * 0.17, 0.004));
    b.mat(L.canvas, WEAR.pack.map((x) => x * 0.82) as V3);
    b.surf((u, v) => {
      // From the back panel, over the mouth, down the outside.
      const x = (u - 0.5) * 2, t = v, r = wide * 1.04, zc = -0.142 - dep, y = top + 0.010, d = dep * 1.02 + 0.010;
      const p: V2 = t < 0.45 ? [mix(d * 0.9, -d, t / 0.45), y + 0.014 * Math.sin((t / 0.45) * Math.PI)] : [-d - 0.012 * Math.sin(((t - 0.45) / 0.55) * Math.PI * 0.8) - 0.006, y - ((t - 0.45) / 0.55) * mix(0.10, 0.15, f)];
      return [x * r * (1 - 0.05 * Math.abs(x)), p[1] - 0.020 * Math.pow(Math.abs(x), 3) - (1 - f) * 0.02 * x * x, zc + p[0] + 0.012 * Math.pow(Math.abs(x), 4)];
    }, 14, 18, { flip: true });
    for (const s of [1, -1]) {
      const x = s * 0.078, zc = -0.142 - dep;
      b.mat(L.organic, WEAR.strap);
      const path: V3[] = [[x, top + 0.004, zc + dep * 0.9], [x, top + 0.030, zc], [x, top + 0.018, zc - dep * 1.0 - 0.012], [x, top - 0.08, zc - dep * 1.05 - 0.030], [x, top - 0.17, zc - dep * 1.05 - 0.024], [x, mix(y0, top, 0.32), zc - dep * 1.08 - 0.012]];
      b.bar(path, 0.026, 0.006);
      b.mat(L.brass, grey(0.85)); const q = path[4]!; b.tube([[-0.018, -0.014], [0.018, -0.014], [0.018, 0.014], [-0.018, 0.014], [-0.018, -0.014]].map(([u, w]) => [q[0] + u!, q[1] + w!, q[2] - 0.006] as V3), 0.003, 5);
      // Side pocket.
      b.mat(L.canvas, WEAR.pack.map((k) => k * 0.92) as V3).blob(0.032 + 0.012 * f, 0.085, 0.052 + 0.020 * f, { x: s * (wide + 0.010), y: 1.045, z: zc, pow: 0.62, lump: 0.05, seg: 16 });
      b.mat(L.organic, WEAR.strap).tube([[s * (wide + 0.028 + 0.012 * f), 1.10, zc - 0.058 - 0.02 * f], [s * (wide + 0.045 + 0.012 * f), 1.10, zc], [s * (wide + 0.028 + 0.012 * f), 1.10, zc + 0.05]], 0.006, 5);
    }
    // Rope coil lashed to the outside.
    for (let i = 0; i < 4; i++) b.rope(Array.from({ length: 21 }, (_, k) => { const a = (k / 20) * Math.PI * 2; return [0.012 + Math.cos(a) * (0.062 + i * 0.004), 1.10 + Math.sin(a) * (0.075 + i * 0.003), -0.142 - dep * 2.04 - 0.028 - i * 0.008 + 0.004 * Math.sin(a * 3 + i)] as V3; }), 0.0085, 6);
    // Finds: each rises out of the mouth as the pack fills.
    const rise = (a: number, c: number) => smooth(a, c, f), zc = -0.142 - dep;
    const find = (x: number, z: number, k: number, h: number, s: number, tilt: number, fn: () => void) => b.at({ x, y: mix(1.10, top - 0.10 + h, k), z: zc + z, rz: tilt, rx: tilt * 0.4, s: mix(0.25, 1, k) * s }, fn);
    find(0.085, 0.030, rise(0.05, 0.30), 0.02, 1, -0.16, () => { b.mat(L.canvas, hue('#a5503a', 0.8)).cyl(0.030, 0.030, 0.20, 14, { bevel: 0.008 }); b.rope(ring(0.032, 0.15, 14), 0.004, 5); });
    find(-0.070, 0.020, rise(0.35, 0.60), -0.02, 0.30, 0.14, () => (PROPS.amphora.build as (x: Builder) => void)(b));
    find(0.012, -0.015, rise(0.65, 0.95), 0.045, 0.34, 0.08, () => b.at({ rx: 1.2 }, () => (PROPS.sluiceValve.build as (x: Builder) => void)(b)));
    // Hooked salvage pole, strapped up the left side and standing clear of her shoulder.
    b.at({ x: wide + 0.052, y: 0.60, z: zc - 0.01, rz: 0.10, rx: -0.05 }, () => {
      b.mat(L.beam, grey(0.72)).tube([[0, 0, 0], [0.004, 0.7, 0.003], [0, 1.36, 0]], 0.0145, 9);
      b.mat(L.iron, grey(1.0)).cyl(0.0185, 0.0175, 0.12, 10, { y: 1.28 }).cyl(0.017, 0.013, 0.05, 10, { y: -0.03 });
      b.tube([[0, 1.38, 0], [0, 1.47, 0], [-0.012, 1.53, 0], [-0.050, 1.565, 0], [-0.092, 1.545, 0], [-0.108, 1.495, 0], [-0.098, 1.455, 0]], (t) => 0.0105 * (1 - 0.62 * Math.max(0, t - 0.25)), 8);
      b.tube([[0, 1.46, 0], [0.012, 1.52, 0], [0.018, 1.60, 0]], (t) => 0.0095 * (1 - 0.7 * t), 7);
      for (const y of [0.42, 0.66]) b.rope(Array.from({ length: 18 }, (_, i) => { const a = i * 0.72; return [Math.cos(a) * 0.020, y + i * 0.0025, Math.sin(a) * 0.020] as V3; }), 0.005, 5);
    });
  });
  part('Lantern', () => {
    const p = REST.Lantern!;
    b.at({ x: p.x, y: p.y - 0.215, z: p.z, s: 0.52 }, () => (PROPS.lanternDead.build as (x: Builder) => void)(b));
  });
  return { geometry: bind(b.build(), ranges), triangles: b.triangleCount };
}
