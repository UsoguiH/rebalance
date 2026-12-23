import { CanvasTexture, Frustum, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, Sphere, SRGBColorSpace, Vector3, type BufferGeometry, type PerspectiveCamera, type Texture } from 'three';
import { Builder, grey, hue, placeMatrix, type Place, type V2, type V3 } from '../assets/builder';
import { PROPS } from '../assets/props';
import { Rng } from '../assets/rng';
import { BOARDS, LINE, POST, TITLE, type Board } from '../front/signpost';
import { L } from '../render/layers';
import { worldMaterial } from '../render/materials';
import type { SunShadows } from '../render/shadows';
import type { LampSpot } from './kit';
import { groundHeight, toWorld } from './street';

const W = 1024, H = 1480;
type Rect = { x: number; y: number; w: number; h: number };
/** Little painted marks, one per board, in a square of side 2 round the middle. */
const MARKS: Record<Board['id'], (g: CanvasRenderingContext2D, bg: string) => void> = {
  // A boot, a beast's bones, a compass star, her cap, a hand bell.
  play: (g) => { g.beginPath(); g.moveTo(-0.45, -0.9); g.lineTo(0.18, -0.9); g.lineTo(0.2, 0.05); g.quadraticCurveTo(0.85, 0.12, 0.9, 0.55); g.lineTo(-0.5, 0.55); g.closePath(); g.fill(); g.fillRect(-0.55, 0.64, 0.5, 0.22); g.fillRect(-0.02, 0.64, 0.94, 0.13); },
  marrow: (g) => { g.lineWidth = 0.13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-0.35, 0); g.lineTo(0.78, 0); for (let i = 0; i < 5; i++) { const x = -0.18 + i * 0.21, h = 0.62 - Math.abs(i - 1.2) * 0.12; g.moveTo(x, 0); g.quadraticCurveTo(x + 0.13, -h * 0.6, x + 0.02, -h); g.moveTo(x, 0); g.quadraticCurveTo(x + 0.13, h * 0.6, x + 0.02, h); } g.moveTo(0.78, 0); g.lineTo(1, -0.42); g.moveTo(0.78, 0); g.lineTo(1, 0.42); g.stroke(); g.beginPath(); g.moveTo(-0.98, 0.10); g.quadraticCurveTo(-0.72, -0.52, -0.33, -0.36); g.lineTo(-0.33, 0.34); g.quadraticCurveTo(-0.62, 0.46, -0.72, 0.18); g.closePath(); g.fill(); },
  map: (g, bg) => { for (const [r, o] of [[0.62, Math.PI / 4], [1, 0]] as const) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = o + (i * Math.PI) / 4, q = i % 2 ? 0.24 : r; g.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } g.closePath(); g.fill(); } g.fillStyle = bg; g.beginPath(); g.arc(0, 0, 0.11, 0, 7); g.fill(); },
  oda: (g, bg) => { g.beginPath(); g.moveTo(-0.72, 0.42); g.bezierCurveTo(-0.85, -0.9, 0.85, -0.9, 0.72, 0.42); g.closePath(); g.fill(); g.beginPath(); g.roundRect(-0.82, 0.36, 1.64, 0.40, 0.12); g.fill(); g.strokeStyle = bg; g.lineWidth = 0.07; g.beginPath(); for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) { g.moveTo(x * 1.15, 0.42); g.lineTo(x * 1.15, 0.70); } g.moveTo(-0.8, 0.33); g.lineTo(0.8, 0.33); g.stroke(); },
  settings: (g) => { g.beginPath(); g.moveTo(-0.8, 0.45); g.quadraticCurveTo(-0.45, 0.2, -0.42, -0.25); g.quadraticCurveTo(-0.38, -0.72, 0, -0.72); g.quadraticCurveTo(0.38, -0.72, 0.42, -0.25); g.quadraticCurveTo(0.45, 0.2, 0.8, 0.45); g.closePath(); g.fill(); g.fillRect(-0.1, -1, 0.2, 0.3); g.beginPath(); g.arc(0, 0.66, 0.17, 0, 7); g.fill(); },
};
/** Outline of a board: a plank with one end cut to a point. */
const outline = (b: Board, by = 0): V2[] => { const w = b.w / 2 - by, h = b.h / 2 - by, tip = b.w / 2 + b.h * 0.52 - by * 1.5, o: V2[] = [[-w, -h], [w, -h], [w + b.h * 0.05, -h * 0.98], [tip, 0], [w + b.h * 0.05, h * 0.98], [w, h], [-w, h]]; return b.to > 0 ? o : o.map(([x, y]): V2 => [-x, y]).reverse(); };
const arch = (by = 0): V2[] => { const w = TITLE.w / 2 - by, h = TITLE.h / 2 - by, o: V2[] = [[-w, -h], [w, -h], [w, h * 0.55]]; for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; o.push([Math.cos(a) * w * 0.94, h * 0.62 + Math.sin(a) * h * 0.62]); } o.push([-w, h * 0.55]); return o; };

/** Everything written on the post, by hand, on one sheet. */
function paint(anisotropy: number) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')!, r = new Rng(77), at: Rect[] = []; g.textBaseline = 'middle'; g.textAlign = 'center';
  const line = (text: string, cx: number, cy: number, wide: number, tall: number, gap: number) => {
    let s = tall; const set = () => { g.font = `700 ${s}px "Almendra"`; return [...text].map((c) => g.measureText(c).width + s * gap); }; let ws = set(), all = ws.reduce((a, b) => a + b, 0); if (all > wide) { s *= wide / all; ws = set(); all = ws.reduce((a, b) => a + b, 0); }
    let x = cx - all / 2; [...text].forEach((c, i) => { const j = Math.sin(i * 12.99 + text.length * 3.1); g.save(); g.translate(x + ws[i]! / 2, cy + j * s * 0.016); g.rotate(j * 0.014); g.fillText(c, 0, 0); g.restore(); x += ws[i]!; }); return all;
  };
  /** Long, nearly level brush marks, so the ground colour is a coat of paint and not a fill. */
  const coat = (q: Rect, bg: string) => { g.fillStyle = bg; g.fillRect(q.x, q.y, q.w, q.h); for (let i = 0; i < 90; i++) { g.fillStyle = r.chance(0.5) ? 'rgb(255 238 205 / 0.045)' : 'rgb(20 10 4 / 0.075)'; const y = q.y + r.f(0, q.h), l = r.f(80, 420); g.fillRect(q.x + r.f(-60, q.w), y, l, r.f(1.5, 6)); } };
  { const q = { x: 0, y: 0, w: W, h: Math.round((TITLE.h * 1.02 / TITLE.w) * W) }; at.push(q); g.save(); g.beginPath(); g.rect(q.x, q.y, q.w, q.h); g.clip(); coat(q, '#1f4a42');
    const k = W / TITLE.w, ring = (by: number, w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const [x, y] of arch(by)) g.lineTo(q.w / 2 + x * k, q.h / 2 - y * k); g.closePath(); g.stroke(); }; ring(0.030, 7, '#d3a24c'); ring(0.046, 2.5, '#d3a24c');
    g.fillStyle = 'rgb(10 14 10 / 0.55)'; line('EBBMARKET', W / 2 + 5, q.h * 0.57 + 6, W * 0.80, q.h * 0.76, 0.03); g.fillStyle = '#f3e4c0'; line('EBBMARKET', W / 2, q.h * 0.57, W * 0.80, q.h * 0.76, 0.03); g.restore(); }
  let y = at[0]!.h + 6;
  for (const b of BOARDS) {
    const full = b.w + b.h * 0.52, k = W / full, q = { x: 0, y, w: W, h: Math.round(b.h * k) }; at.push(q); y += q.h + 6; if (y > H) throw new Error('signpost sheet full'); g.save(); g.beginPath(); g.rect(0, q.y, W, q.h); g.clip(); coat(q, b.bg);
    const x0 = b.to > 0 ? 0 : b.h * 0.52 * k, mid = x0 + (b.w / 2) * k, cy = q.y + q.h / 2;
    g.save(); g.translate(mid, cy); g.scale(k, -k); g.strokeStyle = b.fg; g.globalAlpha = 0.85; g.lineWidth = 0.008; g.beginPath(); for (const [px, py] of outline(b, 0.026)) g.lineTo(px, py); g.closePath(); g.stroke(); g.restore();
    const m = q.h * 0.27, mx = b.to > 0 ? x0 + q.h * 0.56 : x0 + b.w * k - q.h * 0.56; g.save(); g.translate(mx, cy); g.scale(m, m); g.fillStyle = g.strokeStyle = b.fg; MARKS[b.id](g, b.bg); g.restore();
    const gap = b.name.length < 5 ? 0.17 : 0.035, from = b.to > 0 ? x0 + q.h * 0.98 : x0 - q.h * 0.02, to = b.to > 0 ? x0 + b.w * k + q.h * 0.06 : x0 + b.w * k - q.h * 0.98; g.fillStyle = 'rgb(8 8 6 / 0.35)'; line(b.name, (from + to) / 2 + 4, cy + q.h * 0.035 + 4, to - from, q.h * 0.92, gap); g.fillStyle = b.fg; line(b.name, (from + to) / 2, cy + q.h * 0.035, to - from, q.h * 0.92, gap); g.restore();
  }
  const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = anisotropy; return { t, at };
}

/** A flat painted face in the shape of the board, laid over its wood. */
function face(b: Builder, pts: V2[], z: number, q: Rect, box: [number, number, number, number]) {
  const keep = { ...b.p }; b.p.l2 = L.sign; const id = pts.map(([x, y]) => b.v(x, y, z, 0, 0, 1, (q.x + ((x - box[0]) / box[2]) * q.w) / W, 1 - (q.y + (1 - (y - box[1]) / box[3]) * q.h) / H)); const c = id.length; for (let i = 1; i < c - 1; i++) b.tri(id[0]!, id[i]!, id[i + 1]!); b.p = keep;
}
const bolt = (b: Builder, x: number, y: number, z: number) => b.mat(L.iron, grey(0.75)).cyl(0.017, 0.014, 0.012, 8, { x, y, z, rx: Math.PI / 2, bevel: 0.003 });

interface Part { mesh: Mesh; cast: Mesh; m: Matrix4 }
/** The post with its boards, a lantern on a line that climbs to whichever board is chosen, and a gull who lives on top. */
export class Fingerpost {
  readonly group = new Group(); readonly spot: LampSpot = { pos: new Vector3(), power: 0, range: 3.4 }; readonly foot = new Vector3(); readonly sheet: Texture;
  /** What each board sounds like it is doing. */ onSound: (kind: 'tap' | 'creak' | 'gull', p: Vector3, force: number) => void = () => {};
  pick = 0; triangles = 0; private parts: Part[] = []; private boards: Part[] = []; private out = BOARDS.map(() => ({ x: 0, v: 0 })); private lamp: Part; private line: Part; private wheel: Part; private gull: Part; private head: Part; private y = 1.2; private vy = 0; private swing = 0; private vs = 0; private t = 0; private nod = 0; private look = 0; private lookTo = 0; private nextLook = 1; private base: Matrix4; private shine = 3.2;
  private frustum = new Frustum(); private ball = new Sphere(new Vector3(), 2.35); private pv = new Matrix4();
  constructor(shadows: SunShadows, anisotropy: number) {
    const { t, at } = paint(anisotropy), solid = worldMaterial('solid'), was = solid.onBeforeCompile; this.sheet = t; const sheet = { value: t as Texture | null };
    // Same surface as the rest of the street, but with its own lettering, and better kept than most.
    solid.onBeforeCompile = (s, r) => { was.call(solid, s, r); s.uniforms.uSigns = sheet; s.fragmentShader = s.fragmentShader.replace('vec4 s=texture(uSigns,vUvM);', 'vec4 s=texture(uSigns,vUvM); s.rgb*=1.25;').replace('s.a*keep*.94)', 's.a*max(keep,.80)*.96)'); }; solid.customProgramCacheKey = () => 'ebb-post';
    const [x, z] = toWorld(POST.s, POST.t), g0 = groundHeight(POST.s, POST.t) - 0.02; this.foot.set(x, g0, z); this.base = new Matrix4().makeTranslation(x, g0, z);
    const part = (b: Builder, local: Place = {}, casts = true): Part => { const geo: BufferGeometry = b.build(), mesh = new Mesh(geo, solid), cast = new Mesh(geo, shadows.caster), m = placeMatrix(local); for (const o of [mesh, cast]) { o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; o.frustumCulled = false; } this.group.add(mesh); if (casts) shadows.scene.add(cast); this.triangles += b.triangleCount; const p = { mesh, cast, m }; this.parts.push(p); return p; };
    const make = (seed: number) => new Builder(new Rng(seed));
    { // Post, stones, rope whipping, iron arm.
      const b = make(1), oak: V3 = [0.62, 0.56, 0.50]; b.mat(L.beam, oak, { wear: 0.5 }).bar([[0.012, -0.25, 0], [0, 1.6, 0], [-0.006, 3.1, 0], [0, TITLE.y + 0.26, 0]], 0.135, 0.135); b.mat(L.beam, [0.5, 0.45, 0.40], { wear: 0.6 }).box(0.20, 0.05, 0.20, { y: TITLE.y + 0.275, bevel: 0.012 });
      for (let i = 0; i < 13; i++) { const a = i * 0.62 + b.rng.j(0.2), q = 0.17 + b.rng.f(0, 0.13), s = b.rng.f(0.07, 0.13); b.mat(L.stone, grey(b.rng.f(0.55, 0.9))).blob(s * 1.2, s * 0.8, s, { x: Math.cos(a) * q, y: 0.02 + b.rng.f(0, 0.05), z: Math.sin(a) * q, ry: a, lump: 0.16, seg: 9 }); }
      for (const [y0, n] of [[1.55, 7], [0.66, 5]] as const) for (let i = 0; i < n; i++) { const y = y0 + i * 0.021, e = 0.080; b.rope([[-e, y, e], [e, y + 0.006, e], [e, y + 0.010, -e], [-e, y + 0.016, -e], [-e, y + 0.021, e]], 0.012, 6); }
      b.mat(L.iron, grey(0.8)).tube([[0, LINE.top + 0.0, 0.02], [LINE.x * 0.5, LINE.top + 0.045, LINE.z * 0.6], [LINE.x, LINE.top + 0.035, LINE.z]], 0.015, 7).tube([[0, LINE.top - 0.36, 0.05], [LINE.x * 0.36, LINE.top - 0.14, LINE.z * 0.5], [LINE.x * 0.62, LINE.top + 0.03, LINE.z * 0.72]], 0.010, 6);
      // The hauling end runs back along the arm and down behind the boards to a cleat.
      b.rope([[LINE.x + 0.05, LINE.top + 0.075, LINE.z - 0.02], [LINE.x * 0.5, LINE.top + 0.085, LINE.z * 0.55], [-0.02, LINE.top + 0.03, -0.09], [-0.085, 2.9, -0.10], [-0.09, 1.38, 0.0]], 0.0065, 5); b.mat(L.iron, grey(0.7)).box(0.03, 0.16, 0.03, { x: -0.09, y: 1.36, z: 0 }); b.rope([[-0.10, 1.42, 0.02], [-0.12, 1.32, 0], [-0.10, 1.30, 0.02], [-0.12, 1.41, 0], [-0.11, 1.2, 0.01], [-0.10, 1.05, 0.02]], 0.0065, 5);
      b.contact(0, 0.5, 0.4); part(b); }
    { // The name of the place.
      const b = make(2), o = arch(); b.mat(L.planks, [0.60, 0.54, 0.47], { wear: 0.4 }).extrude(o, 0.045, { bevel: 0.006 }); b.mat(L.planks, grey(0.85), { wear: 0.35 }); face(b, arch(0.006), 0.0232, at[0]!, [-TITLE.w / 2, -TITLE.h / 2, TITLE.w, TITLE.h * 1.02]); for (const s of [-1, 1]) for (const y of [-0.1, 0.1]) bolt(b, s * 0.035, y - 0.02, 0.022); part(b, { y: TITLE.y, z: 0.095, rz: 0.006 }); }
    BOARDS.forEach((s, i) => { const b = make(10 + i), full = s.w + s.h * 0.52, left = s.to > 0 ? -s.w / 2 : -s.w / 2 - s.h * 0.52; b.mat(L.planks, [0.62, 0.55, 0.48], { wear: 0.5 }).extrude(outline(s), 0.036, { bevel: 0.006 }); b.mat(L.planks, grey(0.85), { wear: 0.35 }); face(b, outline(s, 0.005), 0.0187, at[i + 1]!, [left, -s.h / 2, full, s.h]); for (const y of [-0.075, 0.075]) bolt(b, -s.x, y, 0.017); this.boards.push(part(b)); });
    { const b = make(30); PROPS.lantern.build(b); this.lamp = part(b, {}, false); }
    { const b = make(31); b.rope([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], 0.0065, 5); this.line = part(b, {}, false); }
    { const b = make(32); b.mat(L.brass, grey(0.8)).lathe([[0, -0.012], [0.05, -0.012], [0.042, 0], [0.05, 0.012], [0, 0.012]], 14, { rx: Math.PI / 2 }); b.mat(L.iron, grey(0.6)); for (let i = 0; i < 4; i++) b.at({ rz: (i * Math.PI) / 2 }, () => b.box(0.012, 0.05, 0.03, { y: 0.022 })); this.wheel = part(b, {}, false); }
    { const b = make(33), pale = hue('#d9d5ca'), wing = hue('#767f86'); b.mat(L.organic, pale).blob(0.062, 0.062, 0.125, { y: 0.115, rx: -0.22, seg: 14, lump: 0.01 }); for (const s of [-1, 1]) b.mat(L.organic, wing).blob(0.020, 0.044, 0.120, { x: s * 0.052, y: 0.124, z: -0.022, rx: -0.20, seg: 12, lump: 0.01 }).mat(L.organic, hue('#26282b')).blob(0.011, 0.018, 0.062, { x: s * 0.030, y: 0.106, z: -0.142, rx: -0.08, seg: 8, lump: 0 }).mat(L.organic, hue('#b07a3a')).tube([[s * 0.024, 0.07, 0], [s * 0.026, 0.0, 0.006]], 0.0045, 5).box(0.022, 0.004, 0.034, { x: s * 0.026, y: 0.002, z: 0.014, bevel: 0 }); b.mat(L.organic, pale).tube([[0, 0.15, 0.075], [0, 0.185, 0.095]], 0.036, 10); this.gull = part(b, {}, false); }
    { const b = make(34), pale = hue('#dedad0'); b.mat(L.organic, pale).blob(0.036, 0.036, 0.044, { seg: 12, lump: 0 }).mat(L.organic, hue('#c9902f')).tube([[0, 0.0, 0.036], [0, -0.004, 0.066], [0, -0.014, 0.084]], (k) => 0.010 - 0.006 * k, 7); for (const s of [-1, 1]) b.mat(L.glass, grey(0.12)).blob(0.0055, 0.0055, 0.0055, { x: s * 0.030, y: 0.008, z: 0.018, seg: 6, lump: 0 }); this.head = part(b, {}, false); }
    this.show(false); this.settle();
  }
  get up() { return this.group.visible; }
  show(on: boolean) { this.group.visible = on; for (const p of this.parts) p.cast.visible = on; this.spot.power = on ? this.shine : 0; if (!on) this.spot.pos.set(0, -999, 0); }
  /** Lantern at the chosen board at once, everything hanging still. */
  settle() { this.y = this.height(); this.vy = this.swing = this.vs = 0; for (const o of this.out) o.x = o.v = 0; this.out[this.pick]!.x = 1; this.update(0); }
  private height() { return BOARDS[this.pick]!.y - 0.15; }
  choose(i: number) { if (i === this.pick) return; this.pick = i; this.vs += 0.5; this.at.set(LINE.x, this.height(), LINE.z).applyMatrix4(this.base); this.onSound('creak', this.at, 0.9); }
  /** A flat hand on the board. */
  press(i: number) { this.out[i]!.v -= 7; this.nod = 1; this.at.set(0, BOARDS[i]!.y, 0.1).applyMatrix4(this.base); this.onSound('tap', this.at, 1.3); if (i === 0) this.onSound('gull', this.at.setY(4.3), 0.8); }
  private at = new Vector3(); private w = new Matrix4();
  private put(p: Part, m: Matrix4) { this.w.multiplyMatrices(this.base, m); p.mesh.matrixWorld.copy(this.w); p.cast.matrixWorld.copy(this.w); }
  update(dt: number) {
    if (!this.up && dt > 0) return; this.t += dt; const t = this.t, n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n;
    for (let i = 0; i < n; i++) { // Hauled up hand over hand, paid out more freely; it swings when it stops.
      const to = this.height(), a = (to - this.y) * 46 - this.vy * 10.5; this.vy = Math.max(-2.6, Math.min(2.2, this.vy + a * h)); this.y += this.vy * h; this.vs += (-this.swing * 21 - this.vs * 1.5 + a * 0.010 + Math.sin(t * 0.9) * 0.10) * h; this.swing += this.vs * h;
      this.out.forEach((o, k) => { o.v += (((k === this.pick ? 1 : 0) - o.x) * 90 - o.v * 11) * h; o.x += o.v * h; }); this.nod = Math.max(0, this.nod - h * 1.8);
    }
    for (const p of this.parts.slice(0, 2)) this.put(p, p.m);
    this.boards.forEach((p, i) => { const s = BOARDS[i]!, o = this.out[i]!.x; this.put(p, placeMatrix({ x: s.x, y: s.y, z: 0.088 + 0.045 * o, rz: s.tilt * (1 - 0.6 * o) + 0.003 * Math.sin(t * 1.1 + i * 2), ry: s.turn * (1 - o) })); });
    const x = LINE.x + Math.sin(this.swing) * (LINE.top - this.y) * 0.5; this.put(this.lamp, placeMatrix({ x, y: this.y - 0.02, z: LINE.z, rz: this.swing, ry: 0.4 + this.swing * 2 }));
    const top = LINE.top - 0.02, from = this.y + 0.345; this.put(this.line, new Matrix4().makeTranslation(x, from, LINE.z).multiply(new Matrix4().makeRotationZ(Math.atan2(x - LINE.x, top - from))).multiply(new Matrix4().makeScale(1, Math.max(0.02, top - from), 1))); this.put(this.wheel, placeMatrix({ x: LINE.x + 0.03, y: LINE.top - 0.015, z: LINE.z, rz: this.y / 0.05 }));
    if ((this.nextLook -= dt) < 0) { this.nextLook = 0.7 + ((t * 7.3) % 1) * 2.6; this.lookTo = Math.sin(t * 5.1) * 1.5; } this.look += (this.lookTo - this.look) * (1 - Math.exp(-dt * 14)); const hop = Math.sin(this.nod * Math.PI) * 0.03, gy = TITLE.y + 0.30 + hop; this.put(this.gull, placeMatrix({ x: 0.01, y: gy, ry: -0.75 })); this.put(this.head, placeMatrix({ x: 0.01 - Math.sin(0.75) * 0.100, y: gy + 0.215 - 0.02 * this.nod, z: Math.cos(0.75) * 0.100, ry: -0.75 + this.look, rx: 0.08 + 0.35 * this.nod }));
    this.spot.pos.set(x + 0.02, this.y + 0.14, LINE.z + 0.10).applyMatrix4(this.base); this.spot.power = this.up ? this.shine : 0;
  }
  /** Once she has left it behind and nobody is looking, it is taken in. */
  forget(cam: PerspectiveCamera) { if (!this.up) return; this.ball.center.copy(this.foot).setY(this.foot.y + 2.2); this.frustum.setFromProjectionMatrix(this.pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert())); if (!this.frustum.intersectsSphere(this.ball)) this.show(false); }
  /** Keeps Oda from walking through it. */
  block = (p: Vector3): boolean => { if (!this.up) return false; const dx = p.x - this.foot.x, dz = p.z - this.foot.z, d = Math.hypot(dx, dz), r = 0.50; if (d >= r || d < 1e-4) return false; p.x += (dx / d) * (r - d); p.z += (dz / d) * (r - d); return true; };
}
