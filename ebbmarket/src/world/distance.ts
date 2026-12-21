import { grey, hue, placeMatrix, type Builder, type V2, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { L } from '../render/layers';
import { BASIN_Y, centre } from './street';

/** World position from a bearing in degrees left of the street and a distance in metres. */
const polar = (deg: number, d: number, y = BASIN_Y): V3 => { const a = (deg * Math.PI) / 180; return [-Math.sin(a) * d, y, -Math.cos(a) * d]; };
const facing = (deg: number) => (deg * Math.PI) / 180;

function seabed(b: Builder) {
  const N = 90, h = (x: number, z: number) => BASIN_Y + 0.7 * Math.sin(x * 0.045 + 1) * Math.cos(z * 0.038) + 0.45 * Math.sin(x * 0.11 + z * 0.07) + 0.2 * Math.sin(x * 0.23 - z * 0.19);
  b.mat(L.mud, [0.9, 0.86, 0.8]);
  const ids: number[] = [], X = (i: number) => 6 - 620 * Math.pow(i / N, 1.7), Z = (j: number) => 160 - 760 * (j / N);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = X(i), z = Z(j), e = 1; ids.push(b.v(x, h(x, z), z, (h(x - e, z) - h(x + e, z)) / 2, 1, (h(x, z - e) - h(x, z + e)) / 2, x, z)); }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = i + j * (N + 1); b.quad(ids[a]!, ids[a + N + 1]!, ids[a + N + 2]!, ids[a + 1]!); }
}

/** Colossal tide gates: two stone towers with a ribbed iron leaf hung between them, and lesser gates beyond. */
function tideGate(b: Builder, r: Rng, deg: number, d: number, S: number) {
  const [x, y, z] = polar(deg, d);
  b.at({ x, y, z, ry: facing(deg) + 0.22 }, () => {
    b.push({ s: S });
    for (const s of [-1, 1]) {
      b.mat(L.stone, [1, 0.94, 0.86]);
      const w = 17;
      b.box(w, 62, 17, { x: s * 31, y: 31, bevel: 0.7, grain: 'y' }).box(w * 0.84, 22, 14.5, { x: s * 31, y: 71, bevel: 0.7, grain: 'y' }).box(w + 3, 3, 20, { x: s * 31, y: 61, bevel: 0.5 }).box(w + 0.5, 2.4, 17, { x: s * 31, y: 83, bevel: 0.5 });
      for (let i = -1; i <= 1; i++) b.box(2.2, 60, 2.6, { x: s * 31 + i * 6.2, y: 30, z: 9.2, bevel: 0.4, grain: 'y' });
      for (const [px, pz] of [[-5, 5], [5, 5], [-5, -5], [5, -5]] as V2[]) b.box(1.8, 9, 1.8, { x: s * 31 + px, y: 88.5, z: pz, bevel: 0.2, grain: 'y' });
      b.mat(L.tile).lathe([[10.4, 0], [9.6, 1.4], [5, 7], [1.2, 11], [0, 12]], 10, { x: s * 31, y: 93 });
      b.mat(L.iron).tube([[s * 31, 104, 0], [s * 31, 113, 0]], 0.35, 6);
      b.mat(L.iron, grey(0.9)).lathe([[0, -1.2], [8, -1.2], [8.6, 0], [8, 1.2], [0, 1.2]], 24, { x: s * 22.2, y: 68, rz: Math.PI / 2 });
    }
    b.mat(L.iron, [0.9, 0.95, 0.9]).box(46, 33, 2.4, { y: 40, bevel: 0.3, grain: 'y' });
    for (let i = 0; i <= 8; i++) b.box(1.1, 34, 4.4, { x: -21 + i * 5.25, y: 40, bevel: 0.2, grain: 'y' });
    for (let i = 0; i <= 4; i++) b.box(46, 1.2, 4, { y: 25 + i * 7.6, bevel: 0.2 });
    b.mat(L.stone, [0.98, 0.92, 0.84]).box(50, 5, 7, { y: 76, bevel: 0.4 });
    for (let i = 0; i < 12; i++) b.box(2, 3, 7.4, { x: -23 + i * 4.2, y: 80, bevel: 0.2 });
    b.mat(L.iron); for (const s of [-1, 1]) for (const k of [-9, 9]) b.tube([[s * 20 + k * 0.3, 57, 1], [s * 21, 74, 1]], 0.5, 5);
    b.pop();
  });
  void r;
}
/** Barrage wall that ties the gates to the shore. */
function barrage(b: Builder, a: V3, c: V3, h: number) {
  const n = Math.max(4, Math.round(Math.hypot(c[0] - a[0], c[2] - a[2]) / 24)), ry = Math.atan2(c[0] - a[0], c[2] - a[2]);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, l = Math.hypot(c[0] - a[0], c[2] - a[2]) / n; b.at({ x: a[0] + (c[0] - a[0]) * t, y: BASIN_Y, z: a[2] + (c[2] - a[2]) * t, ry }, () => { b.mat(L.stone, [0.98, 0.93, 0.85]).box(11, h, l + 0.3, { y: h / 2, bevel: 0.4, grain: 'z' }).box(15, h * 0.9, 5, { y: h * 0.45, bevel: 0.5, grain: 'y' }).box(12.5, 1.6, l + 0.3, { y: h + 0.4, bevel: 0.3, grain: 'z' }); }); }
}
function lighthouse(b: Builder, deg: number, d: number, h: number, tilt: number, lean: number) {
  const [x, y, z] = polar(deg, d);
  b.at({ x, y: y - 2, z, rz: tilt, rx: lean, ry: 0.4 }, () => {
    const R = h * 0.105;
    b.mat(L.stone, [1.02, 0.97, 0.9]).lathe([[R * 1.5, 0], [R * 1.35, h * 0.06], [R * 1.05, h * 0.09], [R * 0.86, h * 0.45], [R * 0.72, h * 0.78], [R * 1.05, h * 0.8], [R * 1.05, h * 0.83], [R * 0.6, h * 0.835]], 20);
    b.mat(L.paint, hue('#8d3d2b')).lathe([[R * 0.9, h * 0.38], [R * 0.91, h * 0.385], [R * 0.81, h * 0.6], [R * 0.78, h * 0.6]], 20);
    b.mat(L.iron, grey(0.9)); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; b.tube([[Math.cos(a) * R * 0.56, h * 0.83, Math.sin(a) * R * 0.56], [Math.cos(a) * R * 0.56, h * 0.93, Math.sin(a) * R * 0.56]], R * 0.045, 4); }
    b.mat(L.glass, grey(1)).cyl(R * 0.42, R * 0.42, h * 0.095, 12, { y: h * 0.835 });
    b.mat(L.brass, grey(0.7)).lathe([[R * 0.7, h * 0.93], [R * 0.62, h * 0.955], [R * 0.25, h * 0.99], [0, h * 1.0]], 16); b.tube([[0, h * 0.99, 0], [0, h * 1.05, 0]], R * 0.04, 4);
    b.mat(L.plaster, grey(0.12)); for (const [a, q] of [[0.6, 0.2], [0.9, 0.42], [0.4, 0.62], [2.2, 0.34]] as V2[]) b.box(R * 0.24, h * 0.035, R * 0.3, { x: Math.sin(a) * R * 0.86, y: h * q, z: Math.cos(a) * R * 0.86, ry: a });
  });
}
function barge(b: Builder, r: Rng, deg: number, d: number, l: number, turn: number, roll: number) {
  const [x, y, z] = polar(deg, d);
  b.at({ x, y: y + l * 0.035, z, ry: turn, rz: roll, rx: r.j(0.04) }, () => {
    const w = l * 0.16, h = l * 0.13;
    b.mat(L.paint, hue(r.pick(['#5a3a30', '#3f4d4c', '#6b5a48', '#6d3a2c']))).surf((u, v) => { const t = v * 2 - 1, a = u * Math.PI, k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 5)), 0.5); return [-Math.cos(a) * w * k * (0.82 + 0.18 * Math.sin(a)), h * (1 - Math.pow(Math.sin(a), 0.4) * 1.0) + h * 0.16 * t * t, t * l * 0.5]; }, 12, 16, { flip: true }).surf((u, v) => { const t = v * 2 - 1, a = u * Math.PI, k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 5)), 0.5); return [-Math.cos(a) * w * k * 0.97 * (0.82 + 0.18 * Math.sin(a)), h * (1 - Math.pow(Math.sin(a), 0.4) * 0.9) + h * 0.16 * t * t, t * l * 0.49]; }, 12, 16, {});
    b.mat(L.planks, grey(0.8)).box(w * 1.7, 0.2, l * 0.62, { y: h * 0.86, grain: 'z' }).box(w * 1.1, h * 0.95, l * 0.15, { y: h * 1.35, z: l * 0.3 }).box(w * 1.3, h * 0.08, l * 0.18, { y: h * 1.86, z: l * 0.3 });
    b.mat(L.beam, grey(0.7)).tube([[0, h * 0.8, -l * 0.06], [w * 0.12, h * 4.6, -l * 0.08]], (t) => l * 0.0085 * (1.2 - t * 0.7), 6); b.tube([[0, h * 1.5, -l * 0.06], [w * 0.4, h * 2.4, l * 0.26]], l * 0.005, 5);
    b.mat(L.canvas, hue('#8f7a58')).surf((u, v) => [w * (0.12 * (1 - u) + 0.4 * u) * v + 0.4 * Math.sin(u * 3), h * (1.6 + 2.6 * (1 - u) * v + 0.7 * u) - Math.sin(u * 3.14) * h * 0.4 * v, -l * 0.07 + u * l * 0.3], 7, 5, {}).surf((u, v) => [w * (0.12 * (1 - u) + 0.4 * u) * v + 0.38 * Math.sin(u * 3), h * (1.6 + 2.6 * (1 - u) * v + 0.7 * u) - Math.sin(u * 3.14) * h * 0.4 * v, -l * 0.07 + u * l * 0.3], 7, 5, { flip: true });
    for (let i = 0; i < 6; i++) b.mat(L.planks, grey(r.f(0.7, 1))).box(w * 0.42, h * 0.4, w * 0.42, { x: r.j(w * 0.5), y: h * 1.08, z: -l * 0.24 + r.f(0, l * 0.15), ry: r.j(0.3) });
  });
}
/** The Sunken Quarter: domes, arches and roof ridges standing out of the mud and mist. */
function sunkenQuarter(b: Builder, r: Rng) {
  const drowned = (v = 1): V3 => [0.86 * v, 0.88 * v, 0.76 * v];
  for (let i = 0; i < 46; i++) {
    const deg = r.f(17, 96), d = r.f(105, 300), [x, y, z] = polar(deg, d), kind = r.next(), w = r.f(7, 15), h = r.f(5, 17);
    b.at({ x, y: y - 1.5, z, ry: r.f(0, 6), rz: r.j(0.05), rx: r.j(0.05) }, () => {
      if (kind < 0.2) { b.mat(L.stone, drowned()).lathe([[w * 0.55, 0], [w * 0.55, h * 0.7], [w * 0.6, h * 0.72], [w * 0.6, h * 0.8], [w * 0.5, h * 0.82]], 16); b.mat(L.ceramic, hue('#6f8a80')).lathe([[w * 0.5, h * 0.82], [w * 0.47, h * 1.02], [w * 0.36, h * 1.2], [w * 0.2, h * 1.31], [w * 0.07, h * 1.36]], 16); b.mat(L.iron).tube([[0, h * 1.3, 0], [0, h * 1.55, 0]], 0.18, 5); }
      else if (kind < 0.42) { b.mat(L.stone, drowned(1.05)); const n = r.i(3, 6), q = w * 0.42; for (let k = 0; k <= n; k++) if (k === 0 || k === n || r.chance(0.8)) b.box(1.3, h * 0.8, 1.6, { x: k * q, y: h * 0.4, bevel: 0.15, grain: 'y' }); for (let k = 0; k < n; k++) if (r.chance(0.72)) { b.bar(Array.from({ length: 9 }, (_, i2) => { const a = Math.PI * (1 - i2 / 8); return [k * q + q / 2 + (Math.cos(a) * q) / 2, h * 0.8 + Math.sin(a) * q * 0.5, 0] as V3; }), 1.5, 0.9); b.box(q + 0.2, 0.9, 1.7, { x: k * q + q / 2, y: h * 0.8 + q * 0.62, bevel: 0.1 }); } }
      else { b.mat(L.plaster, drowned(), { l2: L.brick, mix: 0.5 }).box(w, h, w * 0.75, { y: h / 2, bevel: 0.15, grain: 'y' }); b.mat(L.plaster, grey(0.1)); for (let a = 0; a < 3; a++) for (let c = 0; c < Math.floor(h / 4); c++) if (r.chance(0.8)) b.box(1.2, 2, 0.4, { x: (a - 1) * w * 0.3, y: 2.6 + c * 3.8, z: w * 0.375, bevel: 0 }).box(0.4, 2, 1.2, { x: w * 0.5, y: 2.6 + c * 3.8, z: (a - 1) * w * 0.22, bevel: 0 }); b.mat(L.tile, [0.8, 0.8, 0.75]); const g = r.f(2, 4); b.extrude([[-w * 0.44, 0], [w * 0.44, 0], [0, g]], w * 1.04, { y: h, ry: Math.PI / 2, bevel: 0.1 }); }
    });
  }
}
/** Upper town: the hill behind the right-hand facades, in receding steps. */
function hillTown(b: Builder, r: Rng) {
  for (let i = 0; i < 120; i++) {
    const row = i % 5, s = r.f(-40, 150), t = 15 + row * 11 + r.j(3), base = 1.5 + row * 5.2 + r.j(1.2), w = r.f(5, 9), h = r.f(6.5, 12), d = r.f(5, 8), x = centre(Math.max(0, Math.min(90, s))) + t, z = -s;
    b.at({ x, y: base - 6, z, ry: -Math.PI / 2 + r.j(0.25) }, () => {
      b.mat(L.plaster, hue(r.pick(['#b39c7c', '#a7785a', '#c2a880', '#8f8a78', '#9c8264']), 0.9), { l2: L.brick, mix: 0.27 }).box(w, h + 6, d, { y: (h + 6) / 2, bevel: 0.06, grain: 'y' });
      for (let c = 0; c < 3; c++) for (let f = 0; f < 3; f++) if (r.chance(0.82)) { const lit = r.chance(0.13); b.mat(L.glass, lit ? [1.5, 1.2, 0.8] : grey(0.7), { em: lit ? 0.3 : 0 }).box(0.85, 1.25, 0.1, { x: (c - 1) * w * 0.3, y: 7.4 + f * 2.8, z: d / 2 - 0.0, bevel: 0 }); b.mat(L.paint, hue(r.pick(['#4d666c', '#6b513c', '#3F7A70', '#8d3d2b']))).box(0.42, 1.3, 0.07, { x: (c - 1) * w * 0.3 - 0.66, y: 7.4 + f * 2.8, z: d / 2 + 0.04, bevel: 0 }).box(0.42, 1.3, 0.07, { x: (c - 1) * w * 0.3 + 0.66, y: 7.4 + f * 2.8, z: d / 2 + 0.04, bevel: 0 }); b.mat(L.stone).box(1.2, 0.12, 0.2, { x: (c - 1) * w * 0.3, y: 6.72 + f * 2.8, z: d / 2 + 0.05, bevel: 0 }); }
      for (const q of [-1, 1]) for (let f = 0; f < 3; f++) for (const c of [-0.24, 0.22]) if (r.chance(0.7)) { b.mat(L.glass, grey(0.6)).box(0.1, 1.25, 0.8, { x: (q * w) / 2, y: 7.4 + f * 2.8, z: c * d, bevel: 0 }); b.mat(L.stone).box(0.24, 0.12, 1.15, { x: (q * w) / 2, y: 6.72 + f * 2.8, z: c * d, bevel: 0 }); }
      const g = r.f(1.4, 2.3); b.mat(L.plaster, hue('#a78a66', 0.85)).extrude([[-d / 2, 0], [d / 2, 0], [0, g - 0.04]], w, { y: h + 5.98, ry: Math.PI / 2, bevel: 0 });
      b.mat(L.tile, [r.f(0.85, 1.05), 0.92, 0.88]);
      for (const q of [0, Math.PI]) b.at({ ry: q }, () => b.face([[-w / 2 - 0.3, h + 5.9, d / 2 + 0.4], [w / 2 + 0.3, h + 5.9, d / 2 + 0.4], [w / 2 + 0.3, h + 6 + g, 0], [-w / 2 - 0.3, h + 6 + g, 0]], [0, 0.93, 0.36]));
      b.mat(L.brick, grey(0.9)).box(0.7, 1.9, 0.6, { x: r.j(w * 0.3), y: h + 6 + g * 0.8, z: -d * 0.12, bevel: 0.03 });
    });
  }
  for (let i = 0; i < 9; i++) { const s = -20 + i * 17 + r.j(4), t = 30 + r.f(0, 28), y = 14 + r.f(0, 12); b.at({ x: centre(Math.max(0, Math.min(90, s))) + t, y, z: -s }, () => { b.mat(L.iron).tube([[0, 0, 0], [r.j(0.6), 17, 0]], 0.13, 5); for (const q of [11, 14]) b.tube([[-2.2, q, 0], [2.2, q, 0]], 0.07, 4); }); }
}
/** Bell tower that closes the end of the street. */
function bellTower(b: Builder) {
  const s = 112, x = centre(92) - 0.42 * 20 + 1;
  b.at({ x, y: 0, z: -s, ry: 0.4, rz: 0.012 }, () => {
    b.mat(L.stone, [1, 0.94, 0.86]).box(8, 25, 8, { y: 12.5, bevel: 0.25, grain: 'y' }).box(9, 0.8, 9, { y: 18, bevel: 0.15 }).box(9.4, 1, 9.4, { y: 25.2, bevel: 0.2 });
    for (const [px, pz] of [[-3.2, 3.2], [3.2, 3.2], [-3.2, -3.2], [3.2, -3.2]] as V2[]) b.box(1.5, 8, 1.5, { x: px, y: 29.6, z: pz, bevel: 0.1, grain: 'y' });
    b.box(9, 1.2, 9, { y: 34, bevel: 0.2 });
    b.mat(L.brass, grey(0.8)).lathe([[2.0, 27.2], [2.1, 27.4], [1.5, 29], [1.2, 30.8], [0.3, 31.6], [0, 31.7]], 16);
    b.mat(L.tile).lathe([[5.4, 34.5], [4.8, 35.4], [2.4, 40], [0.6, 45], [0, 46]], 12); b.mat(L.iron).tube([[0, 45, 0], [0, 50, 0]], 0.14, 5);
    b.mat(L.paint, hue('#c9b896')).lathe([[0, 0], [2.1, 0], [2.1, 0.25], [1.9, 0.3], [0, 0.3]], 24, { y: 21.6, z: 4, rx: Math.PI / 2 });
    b.mat(L.iron, grey(0.6)).beam([0, 21.6, 4.36], [0.6, 22.9, 4.36], 0.18).beam([0, 21.6, 4.36], [-0.9, 21.2, 4.36], 0.2);
  });
}

/** Old water viaduct behind the start of the street, so that looking back never ends in bare sky. */
function viaduct(b: Builder, r: Rng) {
  b.at({ x: -8, z: 62, y: -3, ry: 0.1 }, () => {
    const q = 8.4, n = 9;
    for (let i = -n; i <= n; i++) b.mat(L.stone, [0.98, 0.92, 0.84]).box(2.2, 15, 3, { x: i * q, y: 7.5, bevel: 0.18, grain: 'y', rz: r.j(0.006) }).box(2.7, 0.6, 3.5, { x: i * q, y: 14.8, bevel: 0.12 });
    for (let i = -n; i < n; i++) { b.bar(Array.from({ length: 11 }, (_, k) => { const a = Math.PI * (1 - k / 10); return [i * q + q / 2 + Math.cos(a) * 3.3, 15 + Math.sin(a) * 3.3, 0] as V3; }), 2.8, 0.8); b.box(q + 0.1, 1.5, 2.9, { x: i * q + q / 2, y: 19.4, bevel: 0.1 }); for (const s of [-1, 1]) b.box(1.9, 3.9, 2.7, { x: i * q + q / 2 + s * 3.6, y: 17.1, bevel: 0.1, grain: 'y' }); }
    b.box(q * 2 * n, 1.3, 0.5, { y: 20.7, z: 1.3, bevel: 0.1 }).box(q * 2 * n, 1.3, 0.5, { y: 20.7, z: -1.3, bevel: 0.1 });
    for (let i = 0; i < 7; i++) b.mat(L.iron).tube([[-50 + i * 15 + r.j(3), 21, 0], [-50 + i * 15 + r.j(3), 25 + r.j(1), 0]], 0.09, 5);
  });
  // Low roofs in front of it.
  for (let i = 0; i < 9; i++) { const w = r.f(6, 9), h = r.f(6, 10); b.at({ x: -9 + i * 5.2 - 10 + r.j(1), z: 40 + r.f(0, 12), y: -1, ry: r.j(0.2) }, () => { b.mat(L.plaster, hue(r.pick(['#9c7a58', '#a06a4c', '#8f8468', '#a98a5c']), 0.8), { l2: L.brick, mix: 0.4 }).box(w, h, 6, { y: h / 2, bevel: 0.06, grain: 'y' });
    const trim = hue(r.pick(['#3F7A70', '#A8432F', '#4d666c', '#6b513c']));
    for (const x of [-0.3, 0, 0.3]) for (const y of [2.7, 5.6]) if (y + 1 < h) {
      if (y < 3 && x === 0) { b.mat(L.paintwood, trim).box(1.25, 2.4, 0.12, { x: 0, y: 2.2, z: -3, bevel: 0.02, grain: 'y' }); b.mat(L.stone).box(1.7, 0.24, 0.3, { y: 3.52, z: -3.05, bevel: 0.03 }); continue; }
      b.mat(L.glass, grey(0.6)).box(0.85, 1.3, 0.1, { x: x * w, y, z: -3, bevel: 0 }); b.mat(L.stone).box(1.25, 0.13, 0.3, { x: x * w, y: y - 0.72, z: -3.08, bevel: 0.02 });
      for (const q of [-1, 1]) b.mat(L.paintwood, trim).box(0.44, 1.36, 0.06, { x: x * w + q * 0.67, y, z: -3.07, ry: q * r.f(0, 0.25), bevel: 0.01, grain: 'y' });
    }
    b.mat(L.stone, grey(0.95)).box(w + 0.1, 0.7, 6.1, { y: 0.9, bevel: 0.04 }).box(w + 0.12, 0.2, 6.14, { y: 4.1, bevel: 0.03 }); b.mat(L.iron, grey(0.8)).cyl(0.05, 0.05, h, 7, { x: w * 0.47, z: -3.1 });
    b.mat(L.canvas, hue(r.pick(['#a5503a', '#b08a4e', '#54736b']))).face([[-w * 0.42, 3.75, -3.02], [-w * 0.12, 3.75, -3.02], [-w * 0.12, 3.1, -4.3], [-w * 0.42, 3.1, -4.3]], [0, 0.9, -0.43]); b.mat(L.tile, [0.8, 0.7, 0.64]).extrude([[-3.4, 0], [3.4, 0], [0, 2.1]], w + 0.5, { y: h, ry: Math.PI / 2, bevel: 0.06 }); }); }
}

export function buildDistance(near: Builder, far: Builder) {
  const r = new Rng(777);
  seabed(far);
  tideGate(far, r, 27, 345, 1);
  tideGate(far, r, 55, 520, 1.05);
  barrage(far, polar(33, 350), polar(48, 505), 40);
  barrage(far, polar(21.5, 345), polar(2, 330), 40);
  barrage(far, polar(61, 520), polar(100, 560), 42);
  barrage(far, polar(100, 560), polar(128, 470), 40);
  barrage(far, polar(128, 470), polar(160, 380), 38);
  lighthouse(far, 47.5, 205, 58, 0.17, 0.05);
  lighthouse(far, 71, 260, 66, -0.13, 0.08);
  lighthouse(far, 18.5, 250, 52, -0.1, -0.05);
  barge(far, r, 38, 128, 34, 0.6, 0.16); barge(far, r, 57, 105, 30, 2.1, -0.2); barge(far, r, 30, 190, 42, -0.5, 0.1); barge(far, r, 76, 130, 36, 1.2, 0.14); barge(far, r, 50, 215, 46, 2.7, -0.09);
  sunkenQuarter(far, r);
  hillTown(near, r);
  bellTower(near);
  viaduct(near, r);
  void placeMatrix;
}
