import { grey, hang, hue, type V3 } from '../assets/builder';
import { L } from '../render/layers';
import type { Kit } from './kit';
import { frame } from './street';

type Hang = 'bare' | 'laundry' | 'bunting' | 'banner' | 'lamps' | 'net' | 'sail';
const DYES = ['#a8432f', '#b08a4e', '#3f7a70', '#b7a27c', '#6d6f73', '#8a5a40'];

/** One line across the street from the right-hand facades to the masts or houses on the left. */
function line(k: Kit, s0: number, s1: number, y0: number, y1: number, sag: number, kind: Hang, tl = -6.05, tr = 3.7) {
  const { b, c, r } = k, mid = (s0 + s1) / 2;
  k.at(frame(mid, 0), () => {
    const a: V3 = [tr, y0, mid - s0], z: V3 = [tl, y1, mid - s1], p = hang(a, z, sag, 18), at = (t: number): V3 => { const i = Math.min(17, Math.floor(t * 18)), f = t * 18 - i, m = p[i]!, n = p[i + 1]!; return [m[0] + (n[0] - m[0]) * f, m[1] + (n[1] - m[1]) * f, m[2] + (n[2] - m[2]) * f]; };
    b.rope(p, kind === 'bare' ? r.f(0.008, 0.014) : 0.012, 5);
    b.mat(L.iron, grey(0.8)).box(0.05, 0.05, 0.12, { x: tr + 0.02, y: y0, z: a[2] });
    const cloth = (t: number, w: number, h: number, hex: string, taper = 0, wind = 0.9, gain = 1) => {
      c.mat(L.canvas, hue(hex, gain)); const span = Math.abs(tr - tl), dt = w / span, ph = r.f(0, 9);
      c.surf((u, v) => { const q = at(Math.min(0.999, t + u * dt * (1 - 0))), cx = at(Math.min(0.999, t + dt / 2)), k2 = 1 - taper * v; return [cx[0] + (q[0] - cx[0]) * k2, q[1] - v * h * (1 + 0.04 * Math.sin(u * 5 + ph)), q[2] + 0.05 * v * Math.sin(u * 8 + ph) + 0.02]; }, 9, 9, { wind: (_, v) => v * wind });
    };
    if (kind === 'laundry') for (let t = r.f(0.1, 0.18); t < 0.82; ) { const w = r.f(0.34, 1.05), shirt = w < 0.62 && r.chance(0.5); cloth(t, w, shirt ? 0.72 : r.f(0.75, 1.25), r.pick(['#b8a88a', '#c3b292', '#8d8674', '#94583f', '#69807a', '#a98d5c']), shirt ? 0.12 : -0.02, 1); if (shirt) for (const e of [0, 1]) cloth(t + (e ? w / 9.8 : -0.022), 0.2, 0.42, '#b8a88a', 0.2, 1); t += w / 9.8 + r.f(0.01, 0.07); }
    if (kind === 'bunting') for (let t = 0.03, i = 0; t < 0.95; t += 0.036, i++) cloth(t, 0.25, 0.32, DYES[i % 4]!, 0.95, 0.8);
    if (kind === 'banner') { cloth(0.3, 0.8, 2.0, '#a8432f', 0.02, 0.8); cloth(0.56, 0.8, 1.7, '#3f7a70', 0.02, 0.8); }
    if (kind === 'sail') { const h = r.pick(['#b7a27c', '#b08a4e', '#8f8f84']); c.mat(L.canvas, hue(h)); const q = r.f(2.0, 2.8), dir = r.chance(0.5) ? 1 : -1; c.surf((u, v) => { const e = at(0.12 + u * 0.62); return [e[0], e[1] - 0.05 - 0.55 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u) - 0.12 * v, e[2] + dir * v * q * (0.7 + 0.3 * Math.sin(Math.PI * u))]; }, 20, 12, { wind: (u, v) => 0.6 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u) }); b.rope([at(0.12), [at(0.12)[0] + 0.8, at(0.12)[1] - 0.2, at(0.12)[2] + dir * q * 0.72]], 0.008, 4); }
    if (kind === 'lamps') for (let t = 0.12; t < 0.9; t += 0.15) { const q = at(t), lit = r.chance(0.55); b.rope([q, [q[0], q[1] - 0.16, q[2]]], 0.005, 4); k.put(lit ? 'lantern' : 'lanternDead', { x: q[0], y: q[1] - 0.53, z: q[2], ry: r.f(0, 6) }); }
    if (kind === 'net') { b.mat(L.rope, grey(0.6)); const W = 0.62, N = 26, H = 7, P = (i: number, j: number): V3 => { const q = at(0.16 + W * (i / N)); return [q[0], q[1] - (j / H) * (0.9 + 0.5 * Math.sin((i / N) * Math.PI)), q[2] + 0.05 * Math.sin(i * 0.9 + j)]; }; for (let i = 0; i < N; i++) for (let j = 0; j < H; j++) { const o = (i + j) % 2; b.tube([P(i, j + (o ? 1 : 0)), P(i + 1, j + (o ? 0 : 1))], 0.0055, 3, { caps: false }); } for (let i = 1; i < N; i += 4) { const q = P(i, 0); b.mat(L.organic, hue(i % 8 === 1 ? '#a5432e' : '#b98c4c')).blob(0.06, 0.05, 0.05, { x: q[0], y: q[1] - 0.02, z: q[2], seg: 8 }); } }
  });
}

/** Something crosses the top of the frame every three metres or so. */
export function buildOverhead(kitAt: (s: number, detail?: number) => Kit) {
  const l = (s0: number, s1: number, y0: number, y1: number, sag: number, k: Hang, tl?: number, tr?: number) => line(kitAt((s0 + s1) / 2, s0 > 40 ? 0.5 : 1), s0, s1, y0, y1, sag, k, tl, tr);
  l(-6, -5, 5.0, 5.3, 0.35, 'laundry', -3.7);
  l(-9, -10, 5.4, 5.2, 0.4, 'bunting', -3.7);
  l(0.6, 2.1, 5.5, 7.0, 0.55, 'bunting');
  l(3.1, 2.1, 6.6, 6.4, 0.5, 'bare');
  l(4.6, 7.0, 5.1, 7.4, 0.55, 'laundry');
  l(7.6, 7.0, 5.7, 7.1, 0.6, 'net');
  l(9.4, 7.0, 5.9, 6.6, 0.7, 'bare');
  l(10.4, 12.7, 5.6, 6.7, 0.5, 'sail');
  l(12.8, 12.7, 6.9, 6.4, 0.55, 'lamps');
  l(14.8, 12.7, 8.0, 6.9, 0.7, 'bunting');
  l(17.4, 20.6, 6.2, 6.9, 0.5, 'laundry');
  l(20.0, 20.6, 7.2, 7.1, 0.6, 'banner');
  l(21.8, 20.6, 5.6, 6.5, 0.5, 'bare');
  l(27.6, 27.2, 6.2, 6.8, 0.6, 'laundry');
  l(28.8, 27.2, 6.8, 6.3, 0.5, 'bunting');
  l(31.6, 32.6, 5.8, 7.2, 0.6, 'sail');
  l(34.5, 32.6, 6.4, 6.6, 0.5, 'bare');
  l(38, 37, 6.0, 6.6, 0.6, 'bunting');
  l(43, 41.6, 5.8, 6.8, 0.6, 'laundry');
  l(47.5, 48, 5.8, 6.0, 0.6, 'bunting', -3.8);
  l(52, 57, 6.2, 5.9, 0.7, 'banner', -3.8);
  l(56, 56.5, 5.8, 5.6, 0.6, 'bunting', -3.8);
  l(72, 74, 6.0, 5.8, 0.6, 'laundry', -3.8);
}
