import type { PropName } from '../assets/props';
import { Rng } from '../assets/rng';
import { grey, hue } from '../assets/builder';
import { L } from '../render/layers';
import type { Kit } from './kit';
import { frame, groundHeight, KERB, pool, rut, standHeight } from './street';

type Item = [name: PropName, ds: number, dt: number, turn?: number, y?: number, scale?: number, tilt?: number];
/** Props come in groups that say what someone was doing a minute ago. Offsets are in metres from (s,t). */
const b0 = (k: Kit) => k.b.mat(L.iron, grey(0.55));
/** The fire with a kettle on it. */
export const KETTLE = [20.3, -5.65] as const;
/** The brazier people gather round. */
export const FIRE = [21.4, -3.0] as const;

const STORIES: { s: number; t: number; items: Item[] }[] = [
  // A net half mended, its mender just gone.
  { s: 10.4, t: 2.95, items: [['stool', 0, 0, 0.4], ['netHeap', -0.75, -0.62, 0.9], ['bucket', 0.42, -0.1, 1], ['floats', 0.62, 0.55, 0, 0, 0.9, -0.12], ['ropeCoil', -1.35, 0.25, 2]] },
  // Cart being unloaded; one crate went over and the fruit ran.
  { s: 7.6, t: 1.55, items: [['handcart', 0, 0, 1.36], ['crateProduce', 0.05, 0.05, 1.4, 0.61], ['crate', -0.55, 0.0, 1.32, 0.58, 0.95], ['sackPile', 1.75, 0.55, 0.4, 0, 0.8], ['crateBroken', -1.75, -0.35, 2.4], ['crateProduce', -2.35, 0.85, 0.3]] },
  // Barrels rolled out for the ebb, a game of dice left on one.
  { s: 13.6, t: 3.05, items: [['barrel', 0, 0, 0], ['barrel', 0.72, 0.28, 1], ['barrel', 0.42, -0.42, 2], ['stool', -0.72, -0.25, 0.6], ['stool', -0.38, -0.78, 2], ['bottles', 0, 0, 0.8, 0.92, 0.6], ['bucket', 1.3, 0.1, 0]] },
  // Swept into a heap, broom left on the wall.
  { s: 7.3, t: 3.25, items: [['broom', 0, 0.3, 1.57, 0, 1, -0.17], ['basket', -0.42, -0.05, 0], ['planter', 1.05, 0.12, 0.3, 0, 0.9]] },
  // Oda's step: finds waiting to be cleaned.
  { s: -0.2, t: 3.1, items: [['chest', 0, 0.2, -1.4], ['helmet', 0.05, 0.2, -1.2, 0.47, 0.8], ['washbasin', 0.8, 0.28, -1.5], ['tileStack', -0.62, 0.22, 0.4], ['aFrame', -0.15, -0.72, -0.35], ['ledgers', 0.72, -0.35, 0.3, 0, 0.8]] },
  { s: 15.4, t: 3.2, items: [['crateTall', 0, 0.15, 0.1], ['crateBottles', 0.05, 0.1, 0.3, 0.86], ['drumBlue', 0.72, 0.18, 0], ['pipes', 1.75, 0.05, 1.57, 0, 0.75]] },
  // Under the net loft: hoist landing.
  { s: 24.4, t: 2.35, items: [['crateLong', 0, 0, 1.5], ['crateLong', 0.1, 0.1, 1.42, 0.35], ['crate', 0.95, -0.1, 0.3], ['ropeCoil', -0.85, 0.05, 1], ['anchor', 1.75, 0.75, -1.4], ['oars', -0.4, 1.3, -1.57, 0, 1, -0.12]] },
  { s: 27.6, t: 3.05, items: [['sack', 0, 0.2, 0], ['sack', 0.45, 0.32, 1.2], ['sackOpen', 0.24, -0.25, 2], ['barrel', 1.05, 0.2, 0], ['crabPot', -0.85, 0.1, 1.5], ['crabPot', -0.82, 0.12, 1.4, 0.37]] },
  { s: 18.4, t: 3.1, items: [['bench', 0, 0.25, -1.57], ['clothRolls', 1.25, 0.1, -1.4, 0, 0.8], ['basketTall', -1.0, 0.15, 0], ['ledgers', 0.4, 0.25, 1, 0.45, 0.7]] },
  // Quayside.
  { s: 6.9, t: -5.6, items: [['bollard', 0, 0, 0.6], ['ropeCoil', 0.8, 0.55, 1], ['crabPot', -0.75, -0.05, 0.2], ['crabPot', -0.72, 0.0, 0.35, 0.37], ['buoy', 1.35, -0.15, 0, 0, 0.9, 0.3]] },
  { s: 6.2, t: -3.75, items: [['lampPost', 0, 0, 3.14]] },
  { s: 12.1, t: -4.9, items: [['boat', 0, 0, 1.75, 0.18, 0.92, 0.0], ['oars', 1.35, 1.0, 0.5, 0, 0.9, -0.1], ['bucket', -0.75, 1.1, 0], ['tub', -1.2, 0.7, 0], ['ladder', 0.5, -1.25, 1.5, 0, 0.8, -0.2]] },
  { s: 21.0, t: -4.9, items: [['fishRack', 0, 0, 1.35], ['basketFish', -1.0, 0.95, 0], ['barrelOpen', 0.9, 1.1, 0], ['brazier', -0.7, -0.75, 0]] },
  { s: 20.4, t: -3.7, items: [['lampPost', 0, 0, 3.14]] },
  { s: 28.4, t: -4.0, items: [['crate', 0, 0, 0.2], ['crateTall', 0.75, 0.05, 0.1], ['crate', 0.7, 0.05, 0.35, 0.86], ['sackPile', -1.2, 0.0, 1.5], ['drum', 1.5, 0.5, 0], ['handcart', -2.2, 0.9, 1.0]] },
  // Stock pushed out in front of the stalls, narrowing the road.
  { s: 2.0, t: -2.95, items: [['sackPile', 0, 0, 1.5, 0, 0.85], ['basketTall', 0.95, 0.15, 0], ['crateProduce', -0.95, 0.1, 0.2], ['crateProduce', -0.93, 0.12, 0.35, 0.22], ['jarTall', 1.45, -0.2, 0]] },
  { s: 6.7, t: -2.9, items: [['basketFish', 0, 0, 0], ['basketFish', 0.62, 0.22, 1], ['eelTrap', -0.7, 0.05, 1.2], ['stool', 0.5, -0.45, 0]] },
  { s: 12.0, t: -2.75, items: [['handcart', 0, 0, -1.45], ['sack', 0.3, 0.05, 0, 0.58, 0.9], ['sack', -0.15, 0.1, 1, 0.56, 0.9], ['basket', -1.35, 0.3, 0], ['bucket', 1.6, -0.35, 0]] },
  { s: 16.2, t: -2.9, items: [['clothRolls', 0, 0, 1.5, 0, 0.9], ['crateLong', 1.15, 0.05, 1.55], ['basketTall', -0.85, 0.05, 0], ['chair', 2.1, -0.1, 0.6]] },
  { s: 20.4, t: 2.2, items: [['crate', 0, 0, 0.1], ['crateTall', 0.68, 0.12, 0.2], ['crate', 0.02, 0.05, 0.4, 0.48], ['ropeCoil', -0.8, 0.0, 1], ['barrel', 1.4, 0.2, 0]] },
  { s: 4.2, t: 3.2, items: [['crateTall', 0, 0.1, 0.05], ['jarSquat', 0, 0.1, 0, 0.86], ['sack', -0.6, 0.15, 0.4], ['basketProduce', -0.45, -0.4, 0]] },
  { s: -4.6, t: -2.6, items: [['handcart', 0, 0, 1.75], ['barrel', -0.1, 0, 0, 0.56, 0.8], ['tub', 1.5, 0.3, 0]] },
  { s: 32.4, t: -2.8, items: [['crateLong', 0, 0, 1.5], ['crate', 0, 0, 1.4, 0.36], ['basketProduce', 0.9, 0.2, 0], ['sackPile', -1.3, 0, 1.4]] },
  // Loose ends along the walls.
  { s: -2.6, t: 3.2, items: [['barrelOpen', 0, 0.2, 0], ['basketFish', 0.6, 0.1, 0], ['tub', -0.75, 0.05, 0], ['crate', -1.5, 0.2, 0.1], ['crateProduce', -1.5, 0.18, 0.2, 0.49]] },
  { s: -6.0, t: -3.1, items: [['barrel', 0, 0, 0], ['barrel', 0.7, -0.15, 0], ['barrel', 0.35, -0.05, 0, 0.92], ['wheel', -0.85, -0.42, 1.57], ['crateLong', 1.7, -0.1, 1.55]] },
  { s: -8.8, t: 3.1, items: [['bench', 0, 0.3, -1.57], ['jarTall', 1.0, 0.25, 0], ['amphora', 1.4, 0.15, 0], ['jarSquat', 1.25, -0.2, 0]] },
  { s: 22.9, t: -3.35, items: [['planter', 0, 0, 0], ['aFrame', 0.75, 0.6, 2.8], ['chair', 1.6, 0.1, 0.4]] },
  { s: 25.7, t: -3.3, items: [['jarTall', 0, 0, 0], ['crate', -0.6, 0.1, 0.1], ['cage', -0.6, 0.1, 0, 0.49]] },
  { s: 31.6, t: 3.15, items: [['drum', 0, 0.2, 0], ['drumBlue', 0.62, 0.26, 0], ['pipes', -1.1, 0.15, 1.57, 0, 0.8], ['wheel', 1.3, 0.38, -1.57]] },
];

export function buildDressing(kitAt: (s: number, detail?: number) => Kit) {
  const r = new Rng(2024);
  for (const g of STORIES) {
    const k = kitAt(g.s);
    for (const [name, ds, dt, turn = 0, y = 0, scale = 1, tilt = 0] of g.items) {
      const s = g.s + ds, t = g.t + dt, tone = r.f(0.84, 1.12);
      k.at(frame(s, t, standHeight(s, t) - (y ? 0 : 0.006), turn), () => k.put(name, { y, s: scale * r.f(0.96, 1.04), ry: r.j(0.12), rx: tilt + r.j(0.012), rz: r.j(0.012) }, [tone * r.f(0.97, 1.03), tone, tone * r.f(0.95, 1.02)]));
    }
  }
  // Escaped fruit around the broken crate.
  { const k = kitAt(6), { b } = k; for (let i = 0; i < 17; i++) { const a = r.f(0, 6.28), q = 0.4 + 1.5 * Math.sqrt(r.next()), s = 5.7 + Math.cos(a) * q, t = 1.5 + Math.sin(a) * q * 0.7; if (t > KERB) continue; k.at(frame(s, t, groundHeight(s, t) - 0.004), () => b.mat(L.organic, [1.2, 0.48, 0.2]).blob(0.047, 0.044, 0.047, { y: 0.04, seg: 9, lump: 0.04 })); } }
  // Far half: simple clusters that read as busy shapes in the haze.
  const bulk: PropName[] = ['barrel', 'crate', 'crateTall', 'sackPile', 'basket', 'drum', 'crateLong', 'jarTall', 'handcart', 'clothRolls', 'bench'];
  for (let s = 32; s < 90; s += r.f(1.3, 2.6)) { const side = r.chance(0.6) ? 1 : -1, n = r.i(1, 4), t0 = side > 0 ? 3.05 : -3.2, k = kitAt(s, 0.5); for (let i = 0; i < n; i++) { const q = s + i * 0.62, t = t0 + r.j(0.22); k.at(frame(q, t, standHeight(q, t), r.f(0, 6)), () => k.put(r.pick(bulk), { s: r.f(0.88, 1.08) })); } }
  for (const [s, t, turn] of [[37.5, -3.0, 3.14], [47, 2.95, 0], [56, -3.1, 3.14], [66, 2.95, 0], [78, -3.1, 3.14]] as const) { const k = kitAt(s, 0.5); k.at(frame(s, t, 0.02, turn), () => { k.put('lampPost'); k.lamp(0.56, 2.7, 0, 0.7, 7); }); }
  for (const [s, t] of [[6.2, -3.75], [20.4, -3.7]] as const) { const k = kitAt(s); k.at(frame(s, t, 0.05, 3.14), () => k.lamp(0.56, 2.72, 0, 0.7, 7)); }

  // Litter gathers where feet and wheels push it: gutters, corners, the edges of puddles.
  const scatter = (name: PropName, n: number, weight: (s: number, t: number) => number, sc: [number, number]) => {
    for (let i = 0, tries = 0; i < n && tries < n * 12; tries++) {
      const s = r.f(-13, 42), t = r.f(-3.3, 3.6);
      if (r.next() > weight(s, t)) continue;
      const k = kitAt(s), tone = r.f(0.75, 1.15), y = t > KERB + 0.02 ? 0.128 : groundHeight(s, t) - 0.004;
      k.at(frame(s, t, y, r.f(0, 6.28)), () => k.put(name, { s: r.f(sc[0], sc[1]), rx: r.j(0.08), rz: r.j(0.08) }, [tone, tone * r.f(0.94, 1.02), tone * r.f(0.88, 1.02)]));
      i++;
    }
  };
  const gutter = (t: number) => Math.exp(-Math.min(Math.abs(t - KERB + 0.1), Math.abs(t + 3.2)) / 0.42);
  scatter('pebble', 1000, (s, t) => 0.14 + 0.75 * gutter(t) + 0.35 * (1 - rut(s, t)) * 0.4 - pool(s, t), [0.35, 1.25]);
  scatter('straw', 460, (s, t) => 0.07 + 0.9 * gutter(t) * (0.5 + 0.5 * Math.sin(s * 0.8)) - pool(s, t), [0.7, 1.5]);
  scatter('scrap', 70, (_s, t) => 0.12 + 0.5 * gutter(t), [0.6, 1.3]);
  scatter('chip', 130, (_s, t) => 0.12 + 0.6 * gutter(t), [0.6, 1.3]);
  scatter('shell', 170, (_s, t) => (t < 0 ? 0.35 : 0.1) + 0.4 * gutter(t), [0.6, 1.3]);
  scatter('cobbleLoose', 90, (_s, t) => 0.05 + 0.6 * gutter(t), [0.6, 1.3]);
  buildTrades(kitAt);
}

/** What the townspeople need to hand. Kept apart, with its own dice, so that the street above stays exactly as it was. */
function buildTrades(kitAt: (s: number, detail?: number) => Kit) {
  const r = new Rng(77);
  { const [s, t] = FIRE, k = kitAt(s); k.at(frame(s, t, standHeight(s, t) - 0.004, 0.4), () => { k.put('brazier'); k.lamp(0, 0.48, 0, 0.46, 5.5); }); }
  // A kettle keeps warm on the fishermen's fire.
  { const [s, t] = KETTLE, k = kitAt(s); k.at(frame(s, t, standHeight(s, t) + 0.655, 0.9), () => { b0(k).lathe([[0, 0], [0.10, 0.005], [0.125, 0.05], [0.115, 0.11], [0.06, 0.145], [0.03, 0.15], [0.03, 0.165], [0, 0.17]], 14); k.b.tube([[0.10, 0.05, 0], [0.17, 0.08, 0], [0.20, 0.14, 0]], (q) => 0.022 - 0.010 * q, 7); k.b.tube([[-0.09, 0.12, 0], [-0.07, 0.23, 0], [0.05, 0.23, 0], [0.08, 0.12, 0]], 0.007, 5); }); }
  // A washing line between two poles on the quay.
  const k = kitAt(7), { b, c } = k, s0 = 5.6, s1 = 8.2, t = -4.92, y = 1.95;
  for (const s of [s0, s1]) k.at(frame(s, t, 0, 0), () => b.mat(L.beam, grey(0.7)).cyl(0.036, 0.030, 2.05, 10, { rx: r.j(0.03), rz: r.j(0.03) }));
  k.at(frame((s0 + s1) / 2, t, 0, 0), () => {
    const n = 16, half = (s1 - s0) / 2, at = (u: number): [number, number, number] => [0, y - 0.09 * (1 - (2 * u - 1) ** 2), half - 2 * half * u];
    b.rope(Array.from({ length: n + 1 }, (_, i) => at(i / n)), 0.007, 4);
    for (const [u0, w, h, hex] of [[0.06, 0.52, 0.78, '#b8a88a'], [0.29, 0.34, 0.60, '#94583f'], [0.72, 0.66, 0.92, '#a99a7c']] as const) {
      c.mat(L.canvas, hue(hex)); const du = w / (2 * half), ph = r.f(0, 9);
      c.surf((u, v) => { const q = at(u0 + u * du); return [q[0] + 0.02 + 0.035 * v * Math.sin(u * 7 + ph), q[1] - v * h * (1 + 0.03 * Math.sin(u * 5 + ph)), q[2]]; }, 9, 9, { wind: (_, v) => v });
    }
  });
}
