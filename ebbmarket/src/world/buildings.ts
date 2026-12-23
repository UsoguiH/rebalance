import { grey, hue, type V3 } from '../assets/builder';
import type { PropName } from '../assets/props';
import { Rng } from '../assets/rng';
import type { SignName } from '../assets/signs';
import { L } from '../render/layers';
import type { Kit, Opening, WallPaint } from './kit';
import { facadeFrame, frame, RIGHT } from './street';

const plaster = (hex: string, worn = 0.4): WallPaint => ({ layer: L.plaster, tint: hue(hex, 0.92), l2: L.brick, worn });
const brick = (t: V3 = [1, 1, 1]): WallPaint => ({ layer: L.brick, tint: t, l2: L.plaster, worn: 0.3 });
const stone = (t: V3 = [1, 0.96, 0.9]): WallPaint => ({ layer: L.stone, tint: t, l2: L.plaster, worn: 0.3 });

const TEAL = hue('#3F7A70', 1.05), RED = hue('#8d3d2b'), UMBER = hue('#6b513c'), BLUE = hue('#4d666c'), CREAM = hue('#a99a7a'), GREEN = hue('#5d6a4a');

interface House {
  w: number; d?: number; storeys: number[]; jut?: number; paint: WallPaint; upper?: WallPaint; wood: V3; timber?: boolean;
  roof: 'gable' | 'flat'; seed: number; cols?: number; litWindows?: number; louvre?: boolean;
  ground: (k: Kit, w: number, h: number) => Opening[];
  /** Sides that stand clear of a neighbour get windows too: -1 left, 1 right. */
  open?: (1 | -1)[];
  /** Runs in the frame of the facade at ground level; `ys` holds the base height of every storey, `zs` its projection. */
  extra?: (k: Kit, w: number, ys: number[], zs: number[]) => void;
}

function upperWindows(r: Rng, w: number, h: number, o: House, i: number): Opening[] {
  const n = o.cols ?? Math.max(1, Math.round(w / 1.95)), out: Opening[] = [], big = r.f(0.78, 0.98);
  for (let c = 0; c < n; c++) {
    if (r.chance(0.08)) continue;
    const x = -w / 2 + (w * (c + 0.5)) / n + r.j(0.09), wh = Math.min(h - 1.15, r.f(1.2, 1.42));
    out.push({ kind: 'window', x, y: 0.78 + r.j(0.03), w: big + r.j(0.05), h: wh, rise: i === 1 && o.paint.layer === L.brick ? 0.22 : undefined, shutters: r.pick(['open', 'open', 'ajar', 'closed', 'open']), shutterTint: o.wood, louvre: o.louvre ?? true, lit: r.chance(o.litWindows ?? 0.14) ? r.f(0.22, 0.34) : 0, dress: r.pick(['none', 'planter', 'cloth', 'none', 'none']), sill: o.timber ? 'timber' : 'stone' });
  }
  return out;
}

export function house(k: Kit, o: House) {
  const r = new Rng(o.seed), d = o.d ?? 6, ys: number[] = [], zs: number[] = [];
  let y = 0, z = 0;
  o.storeys.forEach((h, i) => {
    const paint = i ? (o.upper ?? o.paint) : o.paint;
    if (i && o.jut) { z += o.jut * (i === 1 ? 1 : 0.55); k.at({ y, z }, () => k.jetty(o.w, i === 1 ? o.jut! : o.jut! * 0.55)); }
    ys.push(y); zs.push(z);
    const open = i ? upperWindows(r, o.w, h, o, i) : o.ground(k, o.w, h);
    k.at({ y, z }, () => {
      k.wall(o.w, h, paint, open, { ground: !i, eaves: i === o.storeys.length - 1 || !!o.jut });
      for (const q of open) if (q.kind === 'window') k.window(q); else if (q.kind === 'void') k.at({ x: q.x, y: q.y }, () => k.b.mat(L.plaster, grey(0.1)).face([[-q.w / 2, 0, -0.24], [q.w / 2, 0, -0.24], [q.w / 2, q.h, -0.24], [-q.w / 2, q.h, -0.24]], [0, 0, 1], [0.3, 0.3, 0.2, 0.2]));
      if (i && o.timber) k.framing(o.w, h, open);
      if (i && !o.jut) k.course(o.w, 0.02);
    });
    for (const s of [-1, 1]) k.at({ x: (s * o.w) / 2, y, z: (z - d) / 2, ry: (s * Math.PI) / 2 }, () => {
      const q = o.open?.includes(s as 1 | -1) ? (i ? upperWindows(r, d + z, h, { ...o, cols: 2 }, i) : [{ kind: 'window', x: 0.5, y: 1.2, w: 0.8, h: 1.2, shutters: 'closed', shutterTint: o.wood } as Opening]) : [];
      k.wall(d + z, h, paint, q, { ground: !i });
      q.forEach((x) => k.window(x));
      if (q.length && i) k.course(d + z, 0.02);
    });
    k.at({ y, z: -d, ry: Math.PI }, () => k.wall(o.w, h, paint));
    y += h;
  });
  k.at({ y, z }, () => {
    const D = d + z;
    if (o.roof === 'gable') { k.roofGable(o.w, D, D * r.f(0.27, 0.33)); k.gutter(o.w + 0.2, -0.16, 0.47); k.chimney(r.j(o.w * 0.3), D * 0.2, -D * r.f(0.55, 0.8), 1.7, r.i(1, 3)); if (o.w > 5.5 && r.chance(0.6)) k.dormer(r.j(o.w * 0.22), 0.35, -0.75, o.wood, r.chance(0.35) ? 0.3 : 0); }
    else {
      k.roofFlat(o.w, D, o.upper ?? o.paint);
      k.course(o.w, -0.08, 0.16, 0.16);
      k.chimney(-o.w * 0.3, 0, -D * 0.6, 2.1, 2); k.vent(o.w * 0.1, 0, -D * 0.4);
      if (r.chance(0.6)) k.put('tankSmall', { x: o.w * 0.27, y: 0.05, z: -D * 0.5, s: 1.05 });
    }
  });
  k.downpipe(o.w / 2 - 0.14, y - 0.1);
  o.extra?.(k, o.w, ys, zs);
}

interface ShopOpts { x: number; w: number; sill?: number; h?: number; goods: PropName[]; back?: PropName[]; wood: V3; doorX: number; doorOpen?: number; lamp?: number }
/** Ground floor with a lit shop opening and a door beside it. */
function shopFront(k: Kit, o: ShopOpts): Opening[] {
  const y = 0.13, sill = o.sill ?? 0.0, h = o.h ?? 2.35;
  const shop: Opening = { kind: 'shop', x: o.x, y: y + sill, w: o.w, h, depth: 0.3 };
  const door: Opening = { kind: 'door', x: o.doorX, y: y + 0.05, w: 1.0, h: 2.15 };
  k.room(shop, 2.3, o.lamp ?? 1);
  k.at({ x: o.x, y }, () => {
    k.b.mat(L.paintwood, o.wood); const f = 0.13;
    k.b.box(f, h + 0.08, 0.2, { x: -o.w / 2 - 0.02, y: h / 2, z: -0.02 }).box(f, h + 0.08, 0.2, { x: o.w / 2 + 0.02, y: h / 2, z: -0.02 }).box(o.w + 0.34, 0.3, 0.17, { y: h + 0.13, z: 0.03, bevel: 0.02 }).box(o.w + 0.42, 0.06, 0.26, { y: h + 0.31, z: 0.05, bevel: 0.015 });
    k.at({ z: -0.42 }, () => { k.counter(o.w - 0.25, 0); });
    for (let x = -o.w / 2 + 0.4; x < o.w / 2 - 0.25; x += k.r.f(0.42, 0.62)) k.put(k.r.pick(o.goods), { x, y: 0.905, z: -0.58 + k.r.j(0.08), ry: k.r.f(0, 6), s: k.r.f(0.7, 0.9) });
    k.at({ z: -2.28 }, () => k.shelves(o.w + 0.5, 3, o.back ?? o.goods, 0, 0.75, 0.55, 0.85));
    k.at({ x: -o.w / 2 + 0.3, y: h - 0.18, z: -0.2 }, () => { for (let i = 0; i < 4; i++) { const l = k.r.f(0.25, 0.55); k.b.rope([[i * 0.34, 0.15, 0], [i * 0.34, -l, 0]], 0.006, 4); k.put(k.r.pick(['lanternDead', 'bucket', 'floats', 'lanternDead'] as const), { x: i * 0.34, y: -l - 0.33, s: 0.75, ry: k.r.f(0, 6) }); } });
  });
  k.door(door, o.wood, o.doorOpen ?? 0);
  if (o.doorOpen) k.at({ x: o.doorX, y }, () => k.b.mat(L.plaster, grey(0.18)).face([[-0.5, 0, -0.55], [0.5, 0, -0.55], [0.5, 2.2, -0.55], [-0.5, 2.2, -0.55]], [0, 0, 1], [0.4, 0.4, 0.2, 0.2]));
  return [shop, door];
}
const doorAndWindows = (wood: V3, dx: number, ws: number[], lit = 0) => (k: Kit): Opening[] => {
  const door: Opening = { kind: 'door', x: dx, y: 0.18, w: 1.02, h: 2.15 };
  k.door(door, wood);
  return [door, ...ws.map((x): Opening => ({ kind: 'window', x, y: 1.05, w: 0.92, h: 1.3, shutters: 'open', shutterTint: wood, lit, louvre: false }))];
};

type Slot = { s: number; side: 1 | -1; o: House };
const HOUSES: Slot[] = [
  { s: -10.8, side: 1, o: { w: 6.4, storeys: [3.1, 2.9, 2.8], paint: plaster('#b39c7c', 0.5), wood: BLUE, roof: 'flat', seed: 11, ground: doorAndWindows(BLUE, 1.8, [-1.9, 0]), extra: (k) => { k.hangingSign('rooms', -2.4, 4.6); k.wallLamp(1.0, 2.7); } } },
  { s: -4.7, side: 1, o: { w: 5.8, storeys: [3.0, 2.7], paint: plaster('#a7785a', 0.55), wood: GREEN, roof: 'gable', seed: 23, ground: (k) => shopFront(k, { x: -0.8, w: 2.9, goods: ['basketFish', 'jarSquat', 'tub', 'crateBottles'], back: ['jarTall', 'jarSquat', 'amphora'], wood: GREEN, doorX: 1.95 }), extra: (k) => { k.awning(3.5, 1.45, 2.85, 0.62, ['#a9553c', '#c9b68e'], { x: -0.8 }); k.board('salt', { x: -0.8, y: 3.12, z: 0.09 }); k.wallLamp(1.3, 2.75); } } },
  { s: 9.3, side: 1, o: { w: 6.0, storeys: [2.95, 2.6, 2.4], jut: 0.42, paint: stone(), upper: plaster('#c2a880', 0.3), wood: UMBER, timber: true, roof: 'gable', seed: 37, open: [1], ground: (k) => shopFront(k, { x: 0.55, w: 3.0, goods: ['ropeCoil', 'floats', 'bucket', 'ropeCoil'], back: ['ropeCoil', 'clothRolls', 'bottles'], wood: UMBER, doorX: -2.15, doorOpen: 1.1 }), extra: (k, _w, ys, zs) => { k.board('knot', { x: 0.55, y: 2.72, z: 0.17 }); k.balcony(2.5, 0.8, ys[2]! + 0.1, -1.2, 'timber'); k.at({ x: -1.2, y: ys[2]! + 0.12, z: zs[2]! + 0.3 }, () => { k.put('planter', { x: 0.8, s: 0.8 }); k.put('basketTall', { x: -0.7, s: 0.9 }); }); k.wallLamp(-1.45, 2.5); } } },
  { s: 1.4, side: 1, o: { w: 6.4, storeys: [3.15, 2.75], paint: plaster('#c6b28c', 0.42), wood: TEAL, roof: 'gable', seed: 41, cols: 3, litWindows: 0.5, ground: (k) => shopFront(k, { x: 0.75, w: 3.4, h: 2.4, goods: ['balance', 'salvage', 'tableLamp', 'helmet', 'bottles', 'jarSquat'], back: ['salvage', 'ledgers', 'jarSquat', 'amphora', 'helmet', 'bottles'], wood: TEAL, doorX: -2.2, doorOpen: 1.25, lamp: 1.35 }), extra: (k, _w, ys) => { k.board('venn', { x: 0.75, y: 3.02, z: 0.16 }); k.awning(3.9, 1.35, 2.78, 0.5, ['#b98f4a', '#b98f4a', '#3f6f66'], { x: 0.75 }); k.hangingSign('vennHang', -1.42, 3.35); k.wallLamp(-2.95, 2.65); k.pipeRun(-3.0, -1.4, ys[1]! + 0.35); k.quoins(6.4, 5.8, -1); } } },
  { s: 14.45, side: 1, o: { w: 4.3, storeys: [3.0, 2.8, 2.7, 2.5], paint: plaster('#8f8a78', 0.62), wood: RED, roof: 'flat', seed: 59, cols: 2, open: [1, -1], ground: (k) => shopFront(k, { x: 0.45, w: 2.1, goods: ['lanternDead', 'bottles', 'tableLamp'], back: ['bottles', 'lanternDead'], wood: RED, doorX: -1.45, lamp: 1.2 }), extra: (k, _w, ys) => { k.oriel(1.9, 2.35, ys[1]! + 0.12, -0.3, RED, 0.3); k.hangingSign('glass', 1.75, 6.0, 0.03); k.pentice(2.6, 0.85, 2.62, 0.45); k.balcony(1.9, 0.75, ys[3]! + 0.1, 0.5, 'iron'); k.pipeRun(-1.9, -0.6, ys[2]! + 0.3); } } },
  { s: 25.7, side: 1, o: { w: 6.8, storeys: [3.4, 3.0, 2.8], paint: brick([1.02, 0.94, 0.86]), wood: BLUE, roof: 'gable', seed: 67, cols: 3, open: [1, -1], louvre: false, ground: (k) => { const arch: Opening = { kind: 'arch', x: -1.2, y: 0.14, w: 2.3, h: 2.75, rise: 0.85, depth: 0.4 }; k.at({ x: -1.2, y: 0.14 }, () => { k.b.mat(L.plaster, grey(0.16)).face([[-1.15, 0, -1.6], [1.15, 0, -1.6], [1.15, 2.8, -1.6], [-1.15, 2.8, -1.6]], [0, 0, 1], [0.6, 0.6, 0.3, 0.3]); k.b.mat(L.paintwood, BLUE); for (const s of [-1, 1]) k.at({ x: s * 1.13, z: -0.3, ry: s * 1.9 }, () => k.shutter(1.1, 2.0, -s, BLUE, false)); k.put('netHeap', { x: 0.1, z: -0.9 }); k.put('oars', { x: 0.85, z: -1.3 }); k.lamp(0, 2.0, -0.9, 0.7, 6); k.put('lantern', { y: 1.95, z: -1.1 }); }); return [arch, { kind: 'window', x: 1.9, y: 1.15, w: 1.0, h: 1.35, rise: 0.25, shutters: 'none', shutterTint: BLUE, lit: 0.3 }]; }, extra: (k, _w, ys) => { k.painted('netloft', { x: 0.1, y: ys[1]! + 2.62, z: 0.045 }, brick([1.02, 0.94, 0.86])); k.hoist(1.1, ys[2]! + 2.2, 'crateLong', 3.6); k.buttress(-3.1, 3.2); k.buttress(3.1, 3.2); } } },
  { s: 19.45, side: 1, o: { w: 5.7, storeys: [3.1, 2.8, 2.6], paint: plaster('#a88a66', 0.5), wood: TEAL, roof: 'flat', seed: 71, open: [1], ground: (k) => shopFront(k, { x: -0.6, w: 2.8, goods: ['clothBolts', 'clothRolls'], back: ['clothBolts', 'clothRolls'], wood: CREAM, doorX: 1.95 }), extra: (k, _w, ys) => { k.painted('sailmaker', { x: 0, y: ys[1]! + 2.45, z: 0.05 }, plaster('#a88a66')); k.balcony(4.2, 0.95, ys[1]! + 0.1, 0.2, 'iron'); k.awning(3.4, 1.5, 2.8, 0.7, ['#6f7f78', '#b8a888'], { x: -0.6, torn: true }); } } },
  // Left side: two houses behind the start, then the tower that carries the footbridge.
  { s: -11.2, side: -1, o: { w: 5.6, d: 5.4, storeys: [3.0, 2.8, 2.6], paint: plaster('#a58c6a', 0.5), wood: UMBER, roof: 'gable', seed: 83, ground: doorAndWindows(UMBER, -1.5, [0.4, 1.9]) } },
  { s: -5.5, side: -1, o: { w: 5.4, d: 5.2, storeys: [3.0, 2.7], paint: brick([0.98, 0.9, 0.82]), wood: GREEN, roof: 'gable', seed: 89, ground: (k) => shopFront(k, { x: -0.5, w: 2.7, goods: ['bucket', 'tub', 'barrel'], back: ['bucket', 'basket'], wood: UMBER, doorX: 1.85 }), extra: (k) => { k.hangingSign('cooper', -2.3, 4.2); k.pentice(3.2, 0.9, 2.66, -0.5); } } },
  { s: 24.2, side: -1, o: { w: 4.2, d: 4.6, storeys: [3.3, 2.9, 2.9, 2.5], paint: stone([0.98, 0.92, 0.84]), upper: plaster('#b49a74', 0.55), wood: RED, roof: 'gable', seed: 97, cols: 2, open: [1, -1], ground: doorAndWindows(RED, 0.9, [-0.95], 0.28), extra: (k, _w, ys) => { k.hangingSign('tide', -1.75, 3.2); k.at({ x: 2.1, z: -2.3, ry: Math.PI / 2 }, () => { k.painted('gauge', { y: 2.7, z: 0.03 }, stone([0.98, 0.92, 0.84])); k.quoins(4.6, 3.2, 1); k.quoins(4.6, 3.2, -1); k.downpipe(-2.0, 11.2); }); k.balcony(2.2, 0.7, ys[3]! + 0.1, 0, 'timber'); k.wallLamp(0.1, 2.75); } } },
];

const HEXES = ['#b39c7c', '#a7785a', '#c2a880', '#8f8a78', '#b49a74', '#a08467', '#97755a'];
const WOODS = [TEAL, RED, UMBER, BLUE, GREEN, CREAM];

/** Footbridge between the tower and the net loft: a dark frame around the bright end of the street. */
function footbridge(k: Kit) {
  const w = 7.5, h = 2.35, y = 5.35, d = 2.1, paint = plaster('#a58a66', 0.35);
  k.at(frame(24.2, 0.05, y), () => {
    const win = (lit: number): Opening[] => [-2.4, -0.8, 0.8, 2.4].map((x, i) => ({ kind: 'window' as const, x, y: 0.75, w: 0.8, h: 1.05, shutters: i % 2 ? 'none' as const : 'ajar' as const, shutterTint: UMBER, lit: i === 2 ? lit : 0, sill: 'timber' as const }));
    for (const [z, ry, lit] of [[d / 2, 0, 0.32], [-d / 2, Math.PI, 0]] as const) k.at({ z, ry }, () => { const q = win(lit); k.wall(w, h, paint, q, { eaves: true }); q.forEach((x) => k.window(x)); k.framing(w, h, q); });
    k.b.mat(L.planks, grey(0.5)).box(w, 0.07, d + 0.1, { y: -0.03, grain: 'x' });
    for (const z of [-0.8, 0, 0.8]) k.timber(0.6).beam([-w / 2, -0.17, z], [w / 2, -0.17, z], 0.2, 0.24, 0.05);
    for (const z of [-0.8, 0.8]) for (const s of [-1, 1]) k.b.beam([s * (w / 2 - 0.05), -1.9, z], [s * (w / 2 - 2.0), -0.25, z], 0.17);
    k.at({ y: h, z: d / 2 }, () => k.roofGable(w, d, 0.85, 0.35));
    k.at({ x: -0.6, z: d / 2 + 0.02, y: -0.4 }, () => { k.b.rope([[0, 0.2, 0], [0, -0.35, 0]], 0.01); k.put('lantern', { y: -0.78, s: 1.5 }); k.lamp(0, -0.55, 0.1, 0.8, 8); });
    k.at({ x: 1.2, y: -0.12, z: d / 2 + 0.05 }, () => k.board('stair', { y: 0.02 }));
  });
}

/** Alley mouth: steps climbing into shade between two houses. */
function alley(k: Kit, s: number, w: number, baths = false) {
  k.at(facadeFrame(s, 1, RIGHT), () => {
    k.stairs(9, w, { z: -0.5, y: 0.0 });
    k.at({ z: -5.6 }, () => { const q: Opening = { kind: 'arch', x: 0, y: 1.6, w: w * 0.62, h: 2.1, rise: 0.4 }; k.wall(w + 0.4, 6.4, plaster('#8a745a', 0.6), [q], { ground: true }); k.b.mat(L.plaster, grey(0.08)).face([[-w / 2, 1.5, -0.5], [w / 2, 1.5, -0.5], [w / 2, 4, -0.5], [-w / 2, 4, -0.5]], [0, 0, 1]); });
    k.at({ x: w / 2 - 0.1, z: -1.7, y: 2.9, ry: -Math.PI / 2 }, () => { k.b.mat(L.iron, grey(0.85)).tube([[0, 0.1, 0], [0, 0.13, 0.3]], 0.012, 5); k.put('lantern', { y: -0.2, z: 0.3 }); k.lamp(0, -0.05, 0.3, 0.7, 5.5); });
    for (const [y, z] of [[4.3, -1.0], [5.1, -2.6]] as const) { k.b.rope([[-w / 2, y, z], [0, y - 0.12, z], [w / 2, y + 0.05, z]], 0.008); for (let i = 0; i < 3; i++) { const x = -w / 2 + 0.3 + i * 0.45, c = k.r.pick(['#b8a585', '#8a5140', '#5c736c', '#a88650']); k.c.mat(L.canvas, hue(c)).surf((u, v) => [x + u * 0.34, y - 0.1 - v * 0.62, z + 0.02 * Math.sin(u * 9 + v * 4)], 6, 6, { wind: (_, v) => v * 0.8, flip: true }); } }
    // The way to the bathhouse: a board slung under a beam, with a lamp beside it that somebody keeps lit.
    if (baths) { k.timber(0.62).beam([-w / 2 - 0.12, 3.18, 0.02], [w / 2 + 0.12, 3.18, 0.02], 0.13, 0.15, 0.02); for (const x of [-0.52, 0.52]) k.b.mat(L.iron, grey(0.8)).tube([[x, 3.12, 0.05], [x, 2.98, 0.05]], 0.008, 5); k.board('baths', { y: 2.70, z: 0.05 }); k.put('lantern', { x: -w / 2 + 0.16, y: 2.42, z: 0.14, s: 1.1 }); k.b.rope([[-w / 2 + 0.16, 3.12, 0.14], [-w / 2 + 0.16, 2.78, 0.14]], 0.007, 4); k.lamp(-w / 2 + 0.16, 2.52, 0.24, 0.8, 5.5); }
    if (!baths) k.put('barrel', { x: -w / 2 + 0.42, z: -0.15, y: 0.1 }); k.put('broom', { x: w / 2 - 0.2, z: -0.2, y: 0.1, rz: -0.14, rx: -0.1 });
  });
}

export function buildHouses(kitAt: (s: number, detail?: number) => Kit) {
  for (const { s, side, o } of HOUSES) { const k = kitAt(s); k.at(facadeFrame(s, side, side > 0 ? RIGHT : 3.75), () => house(k, o)); }
  footbridge(kitAt(24.2));
  alley(kitAt(5.45), 5.45, 1.7, true);
  alley(kitAt(29.85), 29.85, 1.5);
  // Beyond the close-up set: plainer houses that only have to hold up in haze.
  const r = new Rng(501);
  const run = (from: number, to: number, side: 1 | -1, skip: (s: number) => boolean) => {
    for (let s = from; s < to; ) {
      const w = r.f(4.6, 7), mid = s + w / 2, wood = r.pick(WOODS), k = kitAt(mid, mid < 46 ? 0.55 : 0.4), n = r.i(2, 4);
      if (!skip(mid)) k.at(facadeFrame(mid, side, side > 0 ? RIGHT : 3.9), () => {
        const awn = r.chance(0.6), cols = r.pick([['#a9553c', '#c9b68e'], ['#b98f4a'], ['#5f7a72', '#b8a888'], ['#8a4a34']]);
        house(k, { w: w - 0.04, storeys: Array.from({ length: n }, (_, i) => (i ? r.f(2.5, 2.9) : 3.1)), jut: r.chance(0.35) ? 0.35 : 0, timber: r.chance(0.35), paint: r.chance(0.25) ? brick() : plaster(r.pick(HEXES), 0.5), wood, roof: r.chance(0.55) ? 'gable' : 'flat', seed: r.i(1, 9999), litWindows: 0.2,
          ground: doorAndWindows(wood, w * 0.28, [-w * 0.24, 0.05], 0.3),
          extra: (q, ww, ys) => { if (awn) q.awning(ww * 0.6, 1.4, 2.8, 0.6, cols, { x: -ww * 0.12 }); if (r.chance(0.5) && ys.length > 1) q.balcony(ww * 0.5, 0.8, ys[1]! + 0.1, 0, r.chance(0.5) ? 'iron' : 'timber'); if (r.chance(0.6)) q.hangingSign(r.pick(['wick', 'eel', 'oilskin', 'rooms', 'cooper', 'tide'] as SignName[]), ww * r.f(-0.4, 0.4), r.f(3.4, 4.4)); } });
      });
      s += w + (r.chance(0.2) ? 1.2 : 0);
    }
  };
  run(30.7, 92, 1, () => false);
  run(47, 92, -1, (s) => s > 58 && s < 66);
}
