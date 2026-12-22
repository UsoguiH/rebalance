import { Matrix4, Vector3 } from 'three';
import { Builder, grey, hang, hue, placeMatrix, type Paint, type Place, type V2, type V3 } from '../assets/builder';
import type { PropName } from '../assets/props';
import type { Rng } from '../assets/rng';
import { SIGNS, type SignName } from '../assets/signs';
import { L } from '../render/layers';

export type PutProp = (name: PropName, m: Matrix4, tint?: V3) => void;
export interface LampSpot { pos: Vector3; power: number; range: number }
export interface WallPaint { layer: number; tint: V3; l2?: number; /** 0..1, how much of the under-layer shows */ worn?: number }
export interface Opening {
  kind: 'window' | 'door' | 'shop' | 'void' | 'arch';
  x: number; y: number; w: number; h: number; rise?: number;
  shutters?: 'open' | 'ajar' | 'closed' | 'none'; shutterTint?: V3; louvre?: boolean;
  lit?: number; dress?: 'planter' | 'cloth' | 'none'; sill?: 'stone' | 'timber';
  inside?: (k: Kit) => void; depth?: number;
}

const TIMBER = grey(0.62);

/** The building kit. Facade parts share one convention: wall plane at z=0 facing +Z, x along, y up. */
export class Kit {
  readonly lamps: LampSpot[] = [];
  /** Chimney mouths, for whatever comes out of them. */
  readonly flues: Vector3[] = [];
  constructor(readonly b: Builder, readonly c: Builder, readonly r: Rng, readonly putProp: PutProp) {}

  at(t: Place | Matrix4, fn: () => void): this {
    this.b.push(t); this.c.push(t);
    fn();
    this.b.pop(); this.c.pop();
    return this;
  }
  put(name: PropName, t: Place = {}, tint?: V3): this {
    this.putProp(name, this.b.matrix.clone().multiply(placeMatrix(t)), tint);
    return this;
  }
  lamp(x: number, y: number, z: number, power = 1, range = 7) {
    this.lamps.push({ pos: new Vector3(x, y, z).applyMatrix4(this.b.matrix), power, range });
  }
  timber(v = 1): Builder { return this.b.mat(L.beam, grey(v)); }

  // 1. Wall panel with real openings
  wall(w: number, h: number, paint: WallPaint, open: Opening[] = [], o: { ground?: boolean; eaves?: boolean; reveal?: number } = {}) {
    const { b, r } = this, D = o.reveal ?? 0.24, x0 = -w / 2, sx = r.f(0, 40), sy = r.f(0, 40);
    const cuts = (a: number, z: number, e: number[]) => {
      const c = [a, z, ...e.filter((v) => v > a && v < z)].sort((p, q) => p - q).filter((v, i, l) => !i || v - l[i - 1]! > 1e-4), out = [c[0]!];
      const step = b.q > 0.6 ? 0.62 : 1.6;
      for (let i = 1; i < c.length; i++) { const n = Math.max(1, Math.round((c[i]! - c[i - 1]!) / step)); for (let k = 1; k <= n; k++) out.push(c[i - 1]! + ((c[i]! - c[i - 1]!) * k) / n); }
      return out;
    };
    const xs = cuts(x0, w / 2, open.flatMap((q) => [q.x - q.w / 2, q.x + q.w / 2])), ys = cuts(0, h, open.flatMap((q) => [q.y, q.y + q.h]));
    const worn = paint.worn ?? 0.35;
    // Render falls away first at corners, at the foot of the wall and in a few random places.
    const mix = (x: number, y: number) => {
      const corner = Math.exp(-Math.min(x - x0, w / 2 - x) / 0.42), foot = o.ground ? Math.exp(-y / 0.55) : 0, spot = 0.5 + 0.5 * Math.sin(x * 1.3 + sx) * Math.sin(y * 1.7 + sy);
      return worn * (0.95 * corner + 0.85 * foot + 0.72 * spot * spot);
    };
    const ao = (x: number, y: number) => {
      let a = o.ground ? 0.5 + 0.5 * Math.min(1, y / 0.6) : 1;
      if (o.eaves) a *= 1 - 0.45 * Math.exp(-(h - y) / 0.3);
      for (const q of open) { const dx = Math.max(0, Math.abs(x - q.x) - q.w / 2), dy = Math.max(0, Math.abs(y - q.y - q.h / 2) - q.h / 2); if (dx + dy < 0.02) a *= 0.86; }
      return a;
    };
    const bow = (x: number, y: number) => Math.min(1, (w / 2 - Math.abs(x)) * 2.5, y * 3, (h - y) * 3) * 0.022 * Math.sin(x * 0.9 + sx) * Math.sin(y * 0.8 + sy);
    b.mat(paint.layer, paint.tint, { l2: paint.l2 ?? L.brick });
    const id = ys.map((y) => xs.map((x) => { b.p.mix = mix(x, y); return b.v(x, y, bow(x, y), 0, 0, 1, x + sx, y + sy, 0, ao(x, y)); }));
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
      const cx = (xs[i]! + xs[i + 1]!) / 2, cy = (ys[j]! + ys[j + 1]!) / 2;
      if (open.some((q) => Math.abs(cx - q.x) < q.w / 2 && cy > q.y && cy < q.y + q.h)) continue;
      b.quad(id[j]![i]!, id[j]![i + 1]!, id[j + 1]![i + 1]!, id[j + 1]![i]!);
    }
    for (const q of open) {
      const l = q.x - q.w / 2, t = q.y + q.h, d = q.depth ?? D, R = q.x + q.w / 2;
      const spring = q.rise ? t - q.rise : t;
      b.p.mix = 0.12 * worn;
      const face = (p: V3[], n: V3, a0: number, a1: number) => b.face(p, n, [a0, a0, a1, a1], [0.6, 0.6, 0, 0], (e) => (n[1] ? [e[0] + sx, e[2] + sy] : [e[2] + sx, e[1] + sy]));
      face([[l, q.y, 0.02], [l, spring, 0.02], [l, spring, -d], [l, q.y, -d]], [1, 0, 0], 0.85, 0.5);
      face([[R, q.y, 0.02], [R, spring, 0.02], [R, spring, -d], [R, q.y, -d]], [-1, 0, 0], 0.85, 0.5);
      if (q.kind !== 'door' && q.kind !== 'arch') face([[l, q.y, 0.02], [R, q.y, 0.02], [R, q.y, -d], [l, q.y, -d]], [0, 1, 0], 0.8, 0.7);
      if (!q.rise) face([[l, t, 0.02], [R, t, 0.02], [R, t, -d], [l, t, -d]], [0, -1, 0], 0.55, 0.4);
      else this.archHead(q, paint, d, sx, sy);
    }
  }
  /** Fills the corners above a round-headed opening and lines the arch. */
  private archHead(q: Opening, paint: WallPaint, d: number, sx: number, sy: number) {
    const { b } = this, n = b.q > 0.6 ? 12 : 6, t = q.y + q.h, s = t - q.rise!, hw = q.w / 2;
    b.mat(paint.layer, paint.tint, { l2: paint.l2 ?? L.brick, mix: 0.1 });
    const P = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [q.x + Math.cos(a) * hw, s + Math.sin(a) * q.rise!, Math.cos(a), Math.sin(a)] as const; });
    for (let i = 0; i < n; i++) {
      const p = P[i]!, e = P[i + 1]!, v = ([[p[0], p[1]], [e[0], e[1]], [e[0], t + 0.001], [p[0], t + 0.001]] as V2[]).map(([x, y]) => b.v(x, y, 0.0, 0, 0, 1, x + sx, y + sy, 0, 0.85));
      b.quad(v[0]!, v[1]!, v[2]!, v[3]!);
      const u = [b.v(p[0], p[1], 0.02, -p[2], -p[3], 0, 0, i * 0.2, 0.7, 0.7), b.v(p[0], p[1], -d, -p[2], -p[3], 0, d, i * 0.2, 0, 0.4), b.v(e[0], e[1], -d, -e[2], -e[3], 0, d, i * 0.2 + 0.2, 0, 0.4), b.v(e[0], e[1], 0.02, -e[2], -e[3], 0, 0, i * 0.2 + 0.2, 0.7, 0.7)];
      b.quad(u[0]!, u[1]!, u[2]!, u[3]!);
    }
    // 2. Voussoirs
    b.mat(L.stone, [0.95, 0.9, 0.82]);
    const m = Math.max(5, Math.round(q.w * 5) | 1);
    for (let i = 0; i < m; i++) { const a = Math.PI * (1 - (i + 0.5) / m), k = i === (m >> 1) ? 1.25 : 1; b.box((Math.PI * hw) / m - 0.008, 0.2 * k, 0.12, { x: q.x + Math.cos(a) * (hw + 0.1 * k), y: s + Math.sin(a) * (q.rise! + 0.1 * k), z: 0.02 + 0.012 * k, rz: a - Math.PI / 2, bevel: 0.014, grain: 'x' }); }
  }

  // 3. Window: sill, frame, bars, pane, lintel, shutters, dressing
  window(q: Opening) {
    const { b, r } = this, z = -0.15;
    this.at({ x: q.x, y: q.y }, () => {
      if (q.sill === 'timber') this.timber(0.8).box(q.w + 0.16, 0.05, 0.2, { y: -0.02, z: 0.03, rz: r.j(0.008) });
      else b.mat(L.stone, [1, 0.96, 0.9]).box(q.w + 0.2, 0.075, 0.2, { y: -0.03, z: 0.035, bevel: 0.014, rz: r.j(0.006) });
      const pt = q.shutterTint ?? [0.8, 0.75, 0.68];
      b.mat(L.paintwood, pt.map((v) => v * 1.05) as V3);
      const f = 0.05, iw = q.w - 0.01, ih = q.h - (q.rise ?? 0) * 0.0;
      b.box(f, ih, 0.07, { x: -iw / 2 + f / 2, y: ih / 2, z }).box(f, ih, 0.07, { x: iw / 2 - f / 2, y: ih / 2, z }).box(iw, f, 0.07, { y: f / 2, z });
      if (!q.rise) b.box(iw, f, 0.07, { y: ih - f / 2, z });
      b.box(0.042, ih, 0.055, { y: ih / 2, z: z + 0.008 }).box(iw, 0.036, 0.05, { y: ih * 0.62, z: z + 0.004 });
      if (b.q > 0.6) for (const x of [-0.25, 0.25]) b.box(0.018, ih, 0.03, { x: x * iw, y: ih / 2, z });
      const lit = q.lit ?? 0;
      b.mat(L.glass, lit ? [1.6, 1.25, 0.85] : [0.75, 0.78, 0.78], { em: lit });
      const g = (x: number, y: number) => { b.p.em = lit * (y ? 0.72 : 1); return b.v(x, y, z - 0.012, r.j(0.03), r.j(0.03), 1, x, y, 0, 0.7); };
      b.quad(g(-iw / 2, 0), g(iw / 2, 0), g(iw / 2, ih), g(-iw / 2, ih));
      if (!lit && b.q > 0.6 && r.chance(0.5)) { b.mat(L.canvas, hue(r.pick(['#8d7c62', '#6d5a48', '#5c6a64'])), { ao: 0.5 }); const cw = iw * r.f(0.28, 0.45), side = r.chance(0.5) ? 1 : -1; b.surf((u, v) => [side * (iw / 2 - u * cw * (1 - 0.35 * Math.sin(v * 2))), ih * (1 - v), z - 0.03 + 0.015 * Math.sin(u * 14)], 7, 4, { flip: side > 0 }); }
      if (!q.rise) { if (r.chance(0.5)) this.timber(0.75).box(q.w + 0.3, 0.13, 0.1, { y: q.h + 0.055, z: 0.012, rz: r.j(0.012) }); else b.mat(L.stone, [0.98, 0.94, 0.88]).box(q.w + 0.24, 0.15, 0.09, { y: q.h + 0.065, z: 0.012, bevel: 0.014 }); }
      const s = q.shutters ?? 'open';
      if (s !== 'none') for (const side of [-1, 1]) {
        if (r.chance(0.07) && s !== 'closed') continue;
        const a = s === 'closed' ? 0.03 : s === 'ajar' ? r.f(0.5, 1.4) : r.f(2.5, 3.02);
        this.at({ x: side * (q.w / 2), z: 0.045, ry: side * a, rz: r.j(0.012) + (r.chance(0.12) ? side * 0.07 : 0), y: 0.01 }, () => this.shutter(q.w / 2 - 0.01, q.h - (q.rise ? q.rise * 0.7 : 0.02), -side, pt, q.louvre ?? true));
      }
      if (q.dress === 'planter') this.windowBox(q.w);
      if (q.dress === 'cloth') this.c.mat(L.canvas, hue(r.pick(['#a5503a', '#b08a4e', '#54736b', '#b7a27c']))).surf((u, v) => [(u - 0.5) * q.w * 0.66 + 0.03 * Math.sin(v * 5), v < 0.2 ? 0.03 : 0.03 - (v - 0.2) * 0.95, v < 0.2 ? -0.08 + v * 1.1 : 0.15 + 0.018 * Math.sin(u * 13 + v * 3)], 10, 9, { wind: (_, v) => Math.max(0, v - 0.25) * 0.5, flip: true });
    });
  }
  // 4. Shutter leaf, hinged at x=0, extending along `dir`
  shutter(w: number, h: number, dir: number, tint: V3, louvre: boolean) {
    const { b, r } = this, f = 0.06, t = 0.032;
    this.at({ x: (dir * w) / 2, y: h / 2 }, () => {
      b.mat(L.paintwood, tint);
      if (louvre) {
        b.box(f, h, t, { x: -w / 2 + f / 2, grain: 'y' }).box(f, h, t, { x: w / 2 - f / 2, grain: 'y' });
        for (const y of [-0.5, 0.02, 0.5]) b.box(w - f * 2, f, t, { y: y * (h - f) });
        const n = b.q > 0.6 ? Math.round(h / 0.062) : 4;
        for (let i = 1; i < n; i++) { if (r.chance(0.05)) continue; b.box(w - f * 2 + 0.008, b.q > 0.6 ? 0.05 : h / n, 0.008, { y: -h / 2 + (h * i) / n, rx: 0.6 + r.j(0.05), rz: r.chance(0.06) ? 0.09 : 0, bevel: 0 }); }
      } else {
        const n = Math.max(2, Math.round(w / 0.13));
        for (let i = 0; i < n; i++) b.box(w / n - 0.006, h - r.f(0, 0.02), 0.022, { x: -w / 2 + (w * (i + 0.5)) / n, grain: 'y' });
        for (const y of [-0.34, 0.34]) b.box(w - 0.02, 0.07, 0.02, { y: y * h, z: 0.02 });
        b.beam([-w / 2 + 0.05, -h * 0.31, 0.018], [w / 2 - 0.05, h * 0.31, 0.018], 0.02, 0.06);
      }
    });
  }
  // 5. Window box
  windowBox(w: number) {
    const { b, r } = this;
    b.mat(L.planks, grey(0.8)).box(w * 0.9, 0.17, 0.18, { y: 0.09, z: 0.2, bevel: 0.01 });
    const n = b.q > 0.6 ? 34 : 10;
    for (let i = 0; i < n; i++) { const x = r.j(w * 0.42), h = r.f(0.1, 0.34), l = r.j(0.12); b.mat(L.straw, r.pick([[0.6, 0.72, 0.42], [0.75, 0.8, 0.5], [0.5, 0.62, 0.42]] as V3[])); b.tube([[x, 0.17, 0.2 + r.j(0.06)], [x + l * 0.5, 0.17 + h * 0.7, 0.22], [x + l, 0.17 + h * (r.chance(0.3) ? 0.2 : 1), 0.27 + r.f(0, 0.08)]], (t) => 0.009 * (1.1 - t), 3, { caps: false }); }
  }
  // 6. Plank door with straps, frame and step
  door(q: Opening, tint: V3 = [0.7, 0.66, 0.6], open = 0) {
    const { b, r } = this;
    this.at({ x: q.x, y: q.y }, () => {
      this.timber(0.65); const f = 0.09;
      b.box(f, q.h, 0.14, { x: -q.w / 2 + f / 2, y: q.h / 2, z: -0.09 }).box(f, q.h, 0.14, { x: q.w / 2 - f / 2, y: q.h / 2, z: -0.09 });
      if (!q.rise) b.box(q.w + 0.3, 0.16, 0.16, { y: q.h + 0.05, z: 0.0, rz: r.j(0.01) });
      this.at({ x: -q.w / 2 + f, z: -0.12, ry: -open }, () => {
        const w = q.w - f * 2, n = Math.max(4, Math.round(w / 0.15));
        b.mat(L.paintwood, tint);
        for (let i = 0; i < n; i++) b.box(w / n - 0.007, q.h - 0.03, 0.04, { x: (w * (i + 0.5)) / n, y: q.h / 2 - 0.005, grain: 'y', z: r.j(0.002) });
        b.mat(L.iron); for (const y of [0.22, 0.8]) b.box(w * 0.82, 0.05, 0.012, { x: w * 0.42, y: y * q.h, z: 0.026 });
        b.tube([[w * 0.86, q.h * 0.46, 0.03], [w * 0.86, q.h * 0.46, 0.07], [w * 0.86, q.h * 0.38, 0.075], [w * 0.86, q.h * 0.38, 0.03]], 0.009, 5);
      });
      b.mat(L.stone, [0.95, 0.9, 0.82]).box(q.w + 0.34, 0.14, 0.42, { y: -0.06, z: 0.12, bevel: 0.02 });
    });
  }
  // 7. Room behind a shop opening: walls, floor, shelves, one warm lamp
  room(q: Opening, depth = 2.1, lamp = 1) {
    const { b } = this, w = q.w + 0.9, h = q.h + 0.35;
    this.at({ x: q.x, y: q.y - 0.02, z: -0.22 }, () => {
      const plane = (p: V3[], n: V3, layer: number, t: V3, ao: number[]) => b.mat(layer, t).face(p, n, ao);
      plane([[-w / 2, 0, -depth], [w / 2, 0, -depth], [w / 2, h, -depth], [-w / 2, h, -depth]], [0, 0, 1], L.planks, grey(0.8), [0.5, 0.5, 0.35, 0.35]);
      plane([[-w / 2, 0, 0], [-w / 2, 0, -depth], [-w / 2, h, -depth], [-w / 2, h, 0]], [1, 0, 0], L.plaster, [0.8, 0.7, 0.55], [0.7, 0.4, 0.3, 0.5]);
      plane([[w / 2, 0, -depth], [w / 2, 0, 0], [w / 2, h, 0], [w / 2, h, -depth]], [-1, 0, 0], L.plaster, [0.8, 0.7, 0.55], [0.4, 0.7, 0.5, 0.3]);
      plane([[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, 0, -depth], [-w / 2, 0, -depth]], [0, 1, 0], L.planks, grey(0.65), [0.9, 0.9, 0.5, 0.5]);
      plane([[-w / 2, h, -depth], [w / 2, h, -depth], [w / 2, h, 0], [-w / 2, h, 0]], [0, -1, 0], L.planks, grey(0.5), [0.4, 0.4, 0.5, 0.5]);
      this.timber(0.6); for (let x = -w / 2 + 0.4; x < w / 2; x += 0.7) b.box(0.09, 0.13, depth, { x, y: h - 0.06, z: -depth / 2 });
      if (lamp) { this.lamp(0, h - 0.75, -depth * 0.42, lamp, 6.5); this.put('lantern', { y: h - 0.95, z: -depth * 0.42 }); b.rope([[0, h, -depth * 0.42], [0, h - 0.6, -depth * 0.42]], 0.006, 4); }
    });
  }
  // 8. Shelf run with goods
  shelves(w: number, rows: number, goods: PropName[], z: number, y0 = 0.5, step = 0.52, scale = 1) {
    const { b, r } = this;
    for (let i = 0; i < rows; i++) {
      const y = y0 + i * step;
      b.mat(L.planks, grey(0.85)).box(w, 0.03, 0.3, { y, z });
      for (let x = -w / 2 + 0.2; x < w / 2 - 0.1; x += r.f(0.28, 0.44) * scale) if (r.chance(0.85)) this.put(r.pick(goods), { x, y: y + 0.015, z: z + r.j(0.03), ry: r.f(0, 6), s: r.f(0.72, 0.95) * scale });
    }
  }
  // 9. Counter
  counter(w: number, z: number, h = 0.88) {
    const { b, r } = this, n = Math.round(w / 0.17);
    for (let i = 0; i < n; i++) b.mat(L.planks, grey(r.f(0.72, 0.98))).box(w / n - 0.006, h - 0.05, 0.03, { x: -w / 2 + (w * (i + 0.5)) / n, y: (h - 0.05) / 2, z, grain: 'y' });
    b.mat(L.planks, grey(1.05)).box(w + 0.12, 0.05, 0.5, { y: h, z: z - 0.17, bevel: 0.012 });
  }
  // 10. Canvas awning on iron stays, striped, with a scalloped valance
  awning(w: number, depth: number, y: number, drop: number, colours: string[], o: { x?: number; posts?: boolean; torn?: boolean } = {}) {
    const { b, c, r } = this;
    this.at({ x: o.x ?? 0, y }, () => {
      const n = Math.max(3, Math.round(w / 0.36)), sag = r.f(0.05, 0.1), ph = r.f(0, 9), tilt = r.j(0.05);
      const P = (u: number, v: number): V3 => { const x = (u - 0.5) * w; return [x, -v * drop - sag * Math.sin(Math.PI * v) - 0.05 * Math.sin(Math.PI * u * 3 + ph) * v * (1 - v) * 2 + tilt * (u - 0.5) * v, 0.03 + v * depth]; };
      for (let i = 0; i < n; i++) {
        if (o.torn && i === n - 2) continue;
        c.mat(L.canvas, hue(colours[i % colours.length]!, r.f(0.86, 1.1)));
        c.surf((u, v) => P((i + u) / n, v), 3, 9, { exact: true, wind: (_, v) => 0.25 * Math.sin(Math.PI * v), flip: true, su: w / n });
        const l = 0.2;
        c.surf((u, v) => { const p = P((i + u) / n, 1); return [p[0], p[1] - v * l * (0.55 + 0.45 * Math.sin(Math.PI * u)), p[2] + 0.012 * v]; }, 6, 3, { wind: (_, v) => v * 0.7, flip: true });
      }
      b.mat(L.iron, grey(0.9)).tube([P(0, 1), P(0.5, 1), P(1, 1)].map((p) => [p[0], p[1] - 0.012, p[2]] as V3), 0.014, 6);
      for (const x of [-w / 2 + 0.04, w / 2 - 0.04]) {
        if (o.posts) this.timber(0.8).beam([x, -y, depth + 0.02], [x, -drop, depth], 0.07);
        else { b.mat(L.iron, grey(0.9)).tube([[x, -drop - 0.55, 0.02], [x, -drop - 0.02, depth]], 0.011, 5); }
      }
      this.timber(0.7).box(w + 0.06, 0.07, 0.05, { y: 0.03, z: 0.02 });
    });
  }
  // 11. Tiled pentice on timber brackets
  pentice(w: number, depth: number, y: number, x = 0) {
    const { b } = this, rise = depth * 0.45;
    this.at({ x, y }, () => {
      this.tileSlope(w, 0.02, rise, depth, 0, 0.03);
      this.timber(0.7).box(w, 0.09, 0.08, { y: -0.03, z: depth - 0.06 });
      const n = Math.max(2, Math.round(w / 1.2) + 1);
      for (let i = 0; i < n; i++) { const px = -w / 2 + 0.1 + ((w - 0.2) * i) / (n - 1); b.beam([px, -0.62, 0.02], [px, -0.04, depth - 0.1], 0.07).beam([px, rise - 0.08, 0], [px, -0.02, depth - 0.04], 0.06); }
    });
  }
  /** Tiled plane from (y=rise at z=zBack) down to (y=0 at z=front), with rounded tile ends along the eave. */
  tileSlope(w: number, zBack: number, rise: number, front: number, y = 0, sag = 0.05) {
    const { b, r } = this, s = r.f(0, 9), len = Math.hypot(rise, front - zBack), tint: V3 = [r.f(0.85, 1.1), r.f(0.82, 0.98), r.f(0.8, 0.95)];
    const f = (u: number, v: number): V3 => [(u - 0.5) * w, y + rise * (1 - v) - sag * Math.sin(Math.PI * u) * (0.6 + 0.4 * Math.sin(Math.PI * v)) + 0.018 * Math.sin(u * w * 1.7 + s + v * 3), zBack + (front - zBack) * v];
    b.mat(L.tile, tint).surf(f, Math.ceil(w / 0.7), 6, { su: w, sv: -len, flip: true });
    b.mat(L.planks, grey(0.45), { ao: 0.6 }).surf((u, v) => { const p = f(u, v); return [p[0], p[1] - 0.06, p[2]]; }, Math.ceil(w / 1.4), 2, {});
    if (b.q > 0.45) {
      const n = Math.round(w / 0.2), a = Math.atan2(rise, front - zBack);
      for (let i = 0; i < n; i++) { const p = f((i + 0.5) / n, 1); b.mat(L.ceramic, hue(r.pick(['#8a4f38', '#9a5f42', '#7a4636', '#a06c4c']))); this.at({ x: p[0], y: p[1] + 0.005 + r.j(0.008), z: p[2] + 0.02 + r.j(0.015), rx: a, ry: r.j(0.05) }, () => b.surf((u, v) => { const t = u * Math.PI; return [Math.cos(t) * 0.098, Math.sin(t) * 0.062, (v - 0.7) * 0.32]; }, 6, 1, { exact: true, flip: true }).surf((u, v) => { const t = u * Math.PI; return [Math.cos(t) * 0.085, Math.sin(t) * 0.05 * (1 - v) , 0.096]; }, 6, 1, { exact: true, flip: false })); }
    }
  }
  // 12. Balcony
  balcony(w: number, depth: number, y: number, x = 0, kind: 'timber' | 'iron' = 'timber') {
    const { b, r } = this;
    this.at({ x, y, rz: r.j(0.008) }, () => {
      const n = Math.round(w / 0.17);
      for (let i = 0; i < n; i++) b.mat(L.planks, grey(r.f(0.75, 1.05))).box(w / n - 0.008, 0.035, depth, { x: -w / 2 + (w * (i + 0.5)) / n, y: 0.02 + r.j(0.003), z: depth / 2, grain: 'z' });
      const m = Math.max(2, Math.round(w / 1.1) + 1);
      for (let i = 0; i < m; i++) { const px = -w / 2 + 0.08 + ((w - 0.16) * i) / (m - 1); this.timber(0.65).box(0.09, 0.13, depth + 0.1, { x: px, y: -0.06, z: depth / 2 - 0.02 }).beam([px, -0.7, 0.02], [px, -0.12, depth * 0.72], 0.07); }
      const H = 0.95, bars = (x0: number, z0: number, x1: number, z1: number) => {
        const l = Math.hypot(x1 - x0, z1 - z0), k = Math.round(l / (kind === 'iron' ? 0.12 : 0.15));
        if (kind === 'iron') { b.mat(L.iron, grey(0.8)).tube([[x0, H, z0], [x1, H, z1]], 0.017, 6).tube([[x0, 0.1, z0], [x1, 0.1, z1]], 0.01, 5); for (let i = 0; i <= k; i++) { const t = i / k, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t; b.tube([[px, 0.02, pz], [px, H * 0.5, pz + (i % 2 ? 0.02 : 0)], [px, H, pz]], 0.007, 4, { caps: false }); } }
        else { this.timber(0.8).beam([x0, H, z0], [x1, H + r.j(0.01), z1], 0.06, 0.07, 0.008); b.beam([x0, 0.12, z0], [x1, 0.12, z1], 0.04, 0.05); for (let i = 0; i <= k; i++) { if (r.chance(0.04)) continue; const t = i / k, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t; b.beam([px, 0.12, pz], [px + r.j(0.01), H, pz], i % 6 === 0 ? 0.055 : 0.03); } }
      };
      bars(-w / 2 + 0.03, depth - 0.04, w / 2 - 0.03, depth - 0.04); bars(-w / 2 + 0.03, 0.05, -w / 2 + 0.03, depth - 0.04); bars(w / 2 - 0.03, 0.05, w / 2 - 0.03, depth - 0.04);
    });
  }
  // 13. String course
  course(w: number, y: number, out = 0.09, h = 0.13) { const { b } = this; b.mat(L.stone, [0.98, 0.93, 0.86]).box(w + 0.06, h, out + 0.06, { y, z: out / 2 - 0.02, bevel: 0.018, grain: 'x' }).box(w + 0.02, h * 0.5, out * 0.6 + 0.05, { y: y - h * 0.7, z: out / 4 - 0.01 }); }
  // 14. Corner quoins
  quoins(w: number, h: number, side: number) { const { b, r } = this; for (let y = 0.14, i = 0; y < h - 0.1; y += 0.29, i++) { const l = i % 2 ? 0.26 : 0.42; b.mat(L.stone, grey(r.f(0.85, 1.05))).box(l, 0.27, 0.1, { x: side * (w / 2 - l / 2 + 0.03), y, z: 0.015 + r.j(0.004), bevel: 0.022 }); } }
  // 15. Exposed timber frame
  framing(w: number, h: number, open: Opening[]) {
    const { b, r } = this, z = 0.028;
    const beam = (a: V3, c: V3, s = 0.13) => { this.timber(r.f(0.5, 0.66)).beam(a, c, s, 0.075); };
    beam([-w / 2, 0.07, z], [w / 2, 0.07 + r.j(0.02), z], 0.15); beam([-w / 2, h - 0.08, z], [w / 2, h - 0.08 + r.j(0.02), z], 0.15);
    const xs = [-w / 2 + 0.07, w / 2 - 0.07, ...open.flatMap((q) => [q.x - q.w / 2 - 0.09, q.x + q.w / 2 + 0.09])].sort((p, q) => p - q);
    for (const x of xs) beam([x + r.j(0.015), 0.1, z], [x + r.j(0.015), h - 0.1, z]);
    for (let i = 0; i < xs.length - 1; i++) { const g = xs[i + 1]! - xs[i]!, m = (xs[i]! + xs[i + 1]!) / 2; if (g < 0.4 || open.some((q) => Math.abs(q.x - m) < q.w / 2)) continue; const d = r.chance(0.5); beam([xs[i]! + 0.05, d ? 0.15 : h - 0.15, z - 0.006], [xs[i + 1]! - 0.05, d ? h - 0.15 : 0.15, z - 0.006], 0.11); }
    for (const q of open) { beam([q.x - q.w / 2 - 0.08, q.y - 0.09, z], [q.x + q.w / 2 + 0.08, q.y - 0.09, z], 0.1); beam([q.x - q.w / 2 - 0.08, q.y + q.h + 0.07, z], [q.x + q.w / 2 + 0.08, q.y + q.h + 0.07, z], 0.11); }
    void b;
  }
  // 16. Jetty: soffit, joist ends and brackets under a projecting floor
  jetty(w: number, out: number) {
    const { b, r } = this;
    b.mat(L.planks, grey(0.55)).box(w, 0.05, out + 0.06, { y: 0.0, z: -out / 2 + 0.01 });
    this.timber(0.62).box(w + 0.04, 0.19, 0.15, { y: 0.09, z: 0.0, bevel: 0.016 });
    const n = Math.round(w / 0.5);
    for (let i = 0; i <= n; i++) this.timber(r.f(0.55, 0.72)).box(0.11, 0.14, out + 0.24, { x: -w / 2 + 0.08 + ((w - 0.16) * i) / n, y: -0.08 + r.j(0.008), z: -out / 2 + 0.06 });
    for (const x of [-w / 2 + 0.15, 0, w / 2 - 0.15]) b.beam([x, -0.75, -out + 0.03], [x, -0.12, -0.03], 0.1);
  }
  // 17. Downpipe with hopper and brackets
  downpipe(x: number, h: number, y0 = 0.1) {
    const { b, r } = this, k = r.j(0.05);
    b.mat(L.iron, grey(r.f(0.8, 1.15))).tube([[x, h, 0.12], [x, h - 0.3, 0.1], [x + k, h * 0.5, 0.09], [x, y0 + 0.2, 0.09], [x + 0.03, y0, 0.2]], 0.042, 8).lathe([[0.04, 0], [0.1, 0.12], [0.11, 0.2], [0.09, 0.2], [0.05, 0.05]], 10, { x, y: h - 0.06, z: 0.12 });
    for (let y = y0 + 0.6; y < h - 0.3; y += 1.5) b.box(0.13, 0.035, 0.1, { x: x + k * 0.5, y, z: 0.06 }).lathe([[0.05, 0], [0.056, 0.01], [0.056, 0.07], [0.05, 0.08]], 8, { x: x + k * 0.6, y: y + 0.2, z: 0.092 });
  }
  // 18. Horizontal pipe run with a valve
  pipeRun(x0: number, x1: number, y: number) {
    const { b, r } = this;
    b.mat(L.iron, grey(1)).tube([[x0, y, 0.1], [(x0 + x1) / 2, y + r.j(0.03), 0.11], [x1, y, 0.1]], 0.035, 7).tube([[x1, y, 0.1], [x1 + 0.05, y - 0.06, 0.1], [x1 + 0.05, y - 0.9, 0.09]], 0.035, 7);
    for (let x = x0 + 0.2; x < x1; x += 0.9) b.lathe([[0.036, -0.03], [0.055, -0.03], [0.055, 0.03], [0.036, 0.03]], 8, { x, y, z: 0.103, rz: Math.PI / 2 });
    b.mat(L.paint, hue('#A8432F')).tube(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.283; return [x0 + 0.5 + Math.cos(a) * 0.09, y + Math.sin(a) * 0.09, 0.22] as V3; }), 0.01, 5);
    b.mat(L.iron).tube([[x0 + 0.5, y, 0.1], [x0 + 0.5, y, 0.23]], 0.013, 5);
  }
  // 19. Gutter along the eave
  gutter(w: number, y: number, z: number) { const { b, r } = this, s = r.j(0.04); b.mat(L.iron, grey(1)).surf((u, v) => { const a = Math.PI * (1 + v); return [(u - 0.5) * w, y + s * (u - 0.5) + Math.sin(a) * 0.055, z + Math.cos(a) * 0.06]; }, 5, 5, {}).surf((u, v) => { const a = Math.PI * (1 + v); return [(u - 0.5) * w, y + s * (u - 0.5) + Math.sin(a) * 0.048, z + Math.cos(a) * 0.053]; }, 5, 5, { flip: true }); }
  // 20. Chimney with pots
  chimney(x: number, y: number, z: number, h = 1.5, pots = 2) {
    const { b, r } = this;
    this.at({ x, y, z, ry: r.j(0.06), rz: r.j(0.015) }, () => {
      const w = 0.32 + pots * 0.2;
      this.flues.push(new Vector3((0.5 - pots / 2) * 0.27, h + 0.55, 0).applyMatrix4(b.matrix));
      b.mat(L.plaster, [0.9, 0.82, 0.72], { l2: L.brick, mix: 0.55 }).box(w, h, 0.5, { y: h / 2, bevel: 0.02, grain: 'y' });
      b.mat(L.brick).box(w + 0.1, 0.1, 0.6, { y: h, bevel: 0.015 }).box(w + 0.04, 0.08, 0.54, { y: h + 0.085, bevel: 0.015 });
      for (let i = 0; i < pots; i++) b.mat(L.ceramic, hue(r.pick(['#8f5a40', '#a2714e']))).lathe([[0.11, 0], [0.12, 0.02], [0.095, 0.1], [0.085, 0.34], [0.105, 0.37], [0.1, 0.42], [0.075, 0.42], [0.07, 0.2]], 12, { x: (i - (pots - 1) / 2) * 0.27, y: h + 0.12, rz: r.j(0.05) });
    });
  }
  // 21. Pitched roof, ridge along the street, with gable ends, rafters and ridge tiles
  roofGable(w: number, d: number, rise: number, over = 0.42) {
    const { b, r } = this, drop = (over * rise) / (d / 2);
    this.at({ y: -drop }, () => this.tileSlope(w + 0.3, -d / 2, rise + drop, over));
    this.at({ y: -drop, z: -d, ry: Math.PI }, () => this.tileSlope(w + 0.3, -d / 2, rise + drop, over));
    for (const s of [-1, 1]) { b.mat(L.plaster, [0.85, 0.77, 0.66], { l2: L.brick, mix: 0.4 }); const v = ([[0, 0], [-d, 0], [-d / 2, rise - 0.05]] as V2[]).map(([z, y]) => b.v((s * w) / 2, y, z, s, 0, 0, z, y, 0, 0.8)); if (s > 0) b.tri(v[0]!, v[1]!, v[2]!); else b.tri(v[0]!, v[2]!, v[1]!); this.timber(0.6).beam([s * (w / 2 + 0.12), -drop - 0.05, over], [s * (w / 2 + 0.12), rise - 0.05, -d / 2], 0.05, 0.16); }
    b.mat(L.ceramic, hue('#8a4f38')); const n = Math.round(w / 0.34); for (let i = 0; i < n; i++) b.surf((u, v) => { const a = u * Math.PI; return [-w / 2 + (w * (i + v * 1.06)) / n, rise - 0.03 - 0.05 * Math.sin((Math.PI * i) / n) + Math.sin(a) * 0.1 + r.j(0.002), -d / 2 - Math.cos(a) * 0.13]; }, 6, 1, { exact: true, flip: true });
    for (let x = -w / 2 + 0.15; x < w / 2; x += 0.55) this.timber(0.6).beam([x, 0.12, -0.2], [x, -drop - 0.04, over - 0.05], 0.06, 0.09);
  }
  // 22. Flat roof with parapet and coping
  roofFlat(w: number, d: number, paint: WallPaint, h = 0.6) {
    const { b, r } = this;
    b.mat(paint.layer, paint.tint, { l2: L.brick, mix: 0.3 }).box(w, h, 0.22, { y: h / 2, z: -0.11, bevel: 0.01, grain: 'x' }).box(0.22, h, d - 0.2, { x: -w / 2 + 0.11, y: h / 2, z: -d / 2 }).box(0.22, h, d - 0.2, { x: w / 2 - 0.11, y: h / 2, z: -d / 2 });
    b.mat(L.dirt, grey(0.8)).box(w, 0.06, d, { y: 0.02, z: -d / 2, bevel: 0 });
    const n = Math.round(w / 0.6); for (let i = 0; i < n; i++) b.mat(L.stone, grey(r.f(0.85, 1.05))).box(w / n - 0.012, 0.08, 0.34, { x: -w / 2 + (w * (i + 0.5)) / n, y: h + 0.035 + r.j(0.006), z: -0.11, bevel: 0.016, ry: r.j(0.012) });
  }
  // 23. Vent cowl, 24. roof lantern box
  vent(x: number, y: number, z: number) { const { b, r } = this; this.at({ x, y, z, ry: r.f(0, 6) }, () => { b.mat(L.iron, grey(1)).tube([[0, 0, 0], [0, 0.7, 0], [0.04, 0.88, 0], [0.18, 0.95, 0]], 0.09, 10).lathe([[0.09, 0], [0.16, 0.03], [0.17, 0.1], [0.15, 0.1], [0.1, 0.04]], 12, { x: 0.16, y: 0.95, rz: -Math.PI / 2 }); }); }
  // 25. Oriel window
  oriel(w: number, h: number, y: number, x: number, tint: V3, lit = 0) {
    const { b, r } = this, D = 0.62;
    this.at({ x, y }, () => {
      b.mat(L.paintwood, tint).box(w, 0.1, D, { y: 0.05, z: D / 2 }).box(w, 0.1, D, { y: h, z: D / 2 }).box(w - 0.05, 0.7, 0.05, { y: 0.42, z: D - 0.04 }).box(0.05, 0.7, D - 0.08, { x: -w / 2 + 0.04, y: 0.42, z: D / 2 }).box(0.05, 0.7, D - 0.08, { x: w / 2 - 0.04, y: 0.42, z: D / 2 });
      const cols = Math.max(3, Math.round(w / 0.42)), y0 = 0.78, H = h - 0.82;
      for (let i = 0; i <= cols; i++) b.box(i % cols ? 0.04 : 0.09, H, 0.06, { x: -w / 2 + 0.04 + ((w - 0.08) * i) / cols, y: y0 + H / 2, z: D - 0.04 });
      for (const v of [0, 0.62, 1]) b.box(w, 0.045, 0.055, { y: y0 + H * v, z: D - 0.04 });
      for (const s of [-1, 1]) b.box(0.05, H, 0.05, { x: s * (w / 2 - 0.04), y: y0 + H / 2, z: 0.05 }).box(0.05, 0.045, D, { x: s * (w / 2 - 0.04), y: y0 + H * 0.62, z: D / 2 });
      b.mat(L.glass, lit ? [1.6, 1.25, 0.85] : [0.8, 0.8, 0.8], { em: lit });
      const f = (p: V3[], n: V3) => b.face(p, n, [0.75, 0.75, 0.75, 0.75]);
      const X = w / 2 - 0.05, Z = D - 0.05;
      f([[-X, y0, Z], [X, y0, Z], [X, y0 + H, Z], [-X, y0 + H, Z]], [0, 0, 1]); f([[-X, y0, 0], [-X, y0, Z], [-X, y0 + H, Z], [-X, y0 + H, 0]], [-1, 0, 0]); f([[X, y0, Z], [X, y0, 0], [X, y0 + H, 0], [X, y0 + H, Z]], [1, 0, 0]);
      this.at({ y: h + 0.04 }, () => this.tileSlope(w + 0.16, 0.02, 0.38, D + 0.1, 0, 0.01));
      for (const s of [-1, 1]) this.timber(0.65).beam([s * (w / 2 - 0.15), -0.55, 0.02], [s * (w / 2 - 0.15), 0.02, D - 0.1], 0.1);
      void r;
    });
  }
  // 26. Hoist beam with block and hanging load
  hoist(x: number, y: number, load: PropName, dropTo: number) {
    const { b, r } = this;
    this.timber(0.65).box(0.16, 0.2, 1.5, { x, y, z: 0.55 }).beam([x, y - 0.75, 0.02], [x, y - 0.08, 0.7], 0.1);
    b.mat(L.iron).lathe([[0, -0.03], [0.09, -0.03], [0.09, 0.03], [0, 0.03]], 12, { x, y: y - 0.2, z: 1.15, rz: Math.PI / 2 });
    const sw = r.j(0.05);
    b.rope([[x, y - 0.12, 1.15], [x + sw, dropTo + 0.95, 1.15]], 0.014).rope([[x - 0.09, y - 0.2, 1.15], [x - 0.12, 1.2, 0.5], [x - 0.1, 0.9, 0.12]], 0.012);
    for (const [dx, dz] of [[-0.27, -0.2], [0.27, -0.2], [-0.27, 0.2], [0.27, 0.2]] as V2[]) b.rope([[x + sw, dropTo + 0.95, 1.15], [x + sw + dx, dropTo + 0.46, 1.15 + dz]], 0.009, 4);
    this.put(load, { x: x + sw, y: dropTo, z: 1.15, ry: 0.3 });
  }
  // 27. External stair
  stairs(steps: number, w: number, o: Place = {}) {
    const { b, r } = this;
    this.at(o, () => { for (let i = 0; i < steps; i++) b.mat(L.stone, grey(r.f(0.85, 1.05))).box(w + r.j(0.02), 0.19, 0.36, { y: 0.095 + i * 0.18, z: -i * 0.29, bevel: 0.022, ry: r.j(0.012), rz: r.j(0.006), grain: 'x' }).box(w, 0.18 * i + 0.02, 0.3, { y: 0.09 * i, z: -i * 0.29 - 0.03, bevel: 0 }); });
  }
  // 28. Bracketed wall lantern
  wallLamp(x: number, y: number, z = 0, lit = true) {
    const { b } = this;
    b.mat(L.iron, grey(0.85)).box(0.09, 0.26, 0.03, { x, y, z: z + 0.015 }).tube([[x, y + 0.08, z], [x, y + 0.16, z + 0.2], [x, y + 0.13, z + 0.36], [x, y + 0.07, z + 0.4]], 0.012, 6).tube([[x, y - 0.09, z], [x, y - 0.04, z + 0.16], [x, y + 0.13, z + 0.25]], 0.008, 5);
    this.put(lit ? 'lantern' : 'lanternDead', { x, y: y - 0.29, z: z + 0.4 });
    if (lit) this.lamp(x, y - 0.14, z + 0.44, 0.55, 5);
  }
  // 29. Board sign on the wall, 30. hanging sign on a bracket
  board(name: SignName, t: Place = {}) {
    const { b, r } = this, s = SIGNS[name];
    this.at({ ...t, rz: (t.rz ?? 0) + r.j(0.008) }, () => {
      b.mat(L.planks, grey(0.85)).box(s.mw + 0.04, s.mh + 0.04, 0.035, { grain: 'x' });
      b.sign(s, s.mw, s.mh, { z: 0.0185 });
      this.timber(0.6).box(s.mw + 0.1, 0.045, 0.06, { y: s.mh / 2 + 0.03 }).box(s.mw + 0.1, 0.045, 0.06, { y: -s.mh / 2 - 0.03 });
    });
  }
  painted(name: SignName, t: Place, paint: WallPaint) { const s = SIGNS[name]; this.b.mat(paint.layer, paint.tint).sign(s, s.mw, s.mh, t); }
  hangingSign(name: SignName, x: number, y: number, swing = 0.05) {
    const { b } = this, s = SIGNS[name], z0 = 0.16, zc = z0 + s.mw / 2;
    this.at({ x, y }, () => {
      b.mat(L.iron, grey(0.85)).tube([[0, 0.12, 0], [0, 0.14, z0 + s.mw * 0.6], [0, 0.11, z0 + s.mw + 0.1]], 0.016, 6).tube([[0, 0.5, 0], [0, 0.32, 0.2], [0, 0.15, z0 + s.mw * 0.75]], 0.01, 5).tube(Array.from({ length: 9 }, (_, i) => { const a = i * 0.62; return [0, 0.3 + Math.sin(a) * (0.1 - i * 0.008), 0.12 + Math.cos(a) * (0.1 - i * 0.008)] as V3; }), 0.008, 4);
      this.at({ y: 0.08, z: zc, rx: 0, rz: swing }, () => {
        for (const z of [-0.36, 0.36]) b.tube([[0, 0.05, z * s.mw], [0, -0.06, z * s.mw]], 0.006, 4);
        this.at({ y: -0.06 - s.mh / 2, ry: Math.PI / 2 }, () => { b.mat(L.planks, grey(0.85)).box(s.mw + 0.03, s.mh + 0.03, 0.035); b.sign(s, s.mw, s.mh, { z: 0.0185 }).sign(s, s.mw, s.mh, { z: -0.0185, ry: Math.PI }); this.timber(0.55); for (const y of [-1, 1]) b.box(s.mw + 0.08, 0.035, 0.055, { y: y * (s.mh / 2 + 0.025) }); });
      });
    });
  }
  // 31. Corrugated lean-to roof on posts
  leanTo(w: number, depth: number, y: number, drop: number) {
    const { b, r } = this, a = Math.atan2(drop, depth), len = Math.hypot(drop, depth), n = Math.max(1, Math.round(w / 0.8));
    this.at({ y }, () => {
      for (let i = 0; i < n; i++) b.mat(L.corrugated, [r.f(0.8, 1.05), r.f(0.74, 0.95), r.f(0.68, 0.9)]).surf((u, v) => { const x = -w / 2 + (w * (i + u * 1.06)) / n; return [x, -v * drop + 0.012 * Math.cos(u * 6.283 * 10) + (i % 2) * 0.014 - 0.03 * Math.sin(v * 3.1), v * depth]; }, b.q > 0.6 ? 44 : 4, 3, { exact: true, flip: true, su: w / n, sv: len });
      this.timber(0.7).box(w, 0.08, 0.08, { y: -drop - 0.06, z: depth - 0.12 }).box(w, 0.08, 0.07, { y: -0.07, z: 0.04 });
      for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) b.beam([x + r.j(0.05), -y, depth - 0.12], [x, -drop - 0.08, depth - 0.12], 0.085);
      void a;
    });
  }
  // 32. Raking timber shore
  shore(x: number, h: number, out: number) { this.timber(0.7).beam([x, 0, out], [x, h, 0.05], 0.15); this.b.box(0.3, 0.08, 0.4, { x, y: 0.04, z: out }); }
  // 33. Dormer
  dormer(x: number, y: number, z: number, tint: V3, lit = 0) {
    const { b } = this;
    this.at({ x, y, z }, () => {
      b.mat(L.planks, grey(0.85)).box(0.9, 0.95, 1.2, { y: 0.475, z: -0.6, bevel: 0.01, grain: 'y' });
      this.at({ z: 0.02 }, () => this.window({ kind: 'window', x: 0, y: 0.18, w: 0.56, h: 0.62, shutters: 'none', shutterTint: tint, lit, sill: 'timber' }));
      for (const s of [-1, 1]) this.at({ y: 0.92, ry: (s * Math.PI) / 2, x: 0, z: -0.55 }, () => this.tileSlope(1.4, 0, 0.36, 0.6, 0, 0.0));
    });
  }
  // 34. Buttress
  buttress(x: number, h: number, w = 0.5, out = 0.5) { const { b } = this; b.mat(L.stone, [0.95, 0.9, 0.83]).box(w, h * 0.6, out, { x, y: h * 0.3, z: out / 2 - 0.02, bevel: 0.025 }).box(w * 0.9, h * 0.4, out * 0.6, { x, y: h * 0.8, z: out * 0.3 - 0.02, bevel: 0.025 }).box(w, 0.09, out * 1.06, { x, y: h * 0.6 + 0.03, z: out / 2, bevel: 0.02, rx: 0.1 }); }
  // 35. Railing used on quays and roofs
  rail(a: V3, z: V3, posts: number) {
    const { b, r } = this;
    for (let i = 0; i <= posts; i++) { const t = i / posts, x = a[0] + (z[0] - a[0]) * t, zz = a[2] + (z[2] - a[2]) * t, y = a[1] + (z[1] - a[1]) * t; b.mat(L.iron, grey(0.85)).lathe([[0.05, 0], [0.05, 0.04], [0.028, 0.07], [0.024, 0.9], [0.045, 0.94], [0.03, 1], [0, 1.02]], 8, { x, y, z: zz, rx: r.j(0.03), rz: r.j(0.03) }); if (i < posts) { const nx = a[0] + (z[0] - a[0]) * ((i + 1) / posts), nz = a[2] + (z[2] - a[2]) * ((i + 1) / posts); for (const h of [0.52, 0.93]) b.rope(hang([x, y + h, zz], [nx, y + h, nz], r.f(0.03, 0.1), 7), 0.015); } }
  }
  get timberTint(): V3 { return TIMBER; }
  paintMat(layer: number, tint: V3, p?: Paint) { return this.b.mat(layer, tint, p); }
}
