import { AddEquation, CustomBlending, DynamicDrawUsage, Frustum, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, Sphere, Vector3, ZeroFactor, type PerspectiveCamera, type Scene } from 'three';
import { hue, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { clamp, smooth } from '../player/motion';
import type { Hero } from '../player/hero';
import type { SunShadows } from '../render/shadows';
import type { Collider } from '../world/collide';
import { toWorld } from '../world/street';
import * as acts from './acts';
import { CrowdBatch, STRIDE } from './batch';
import { buildItems, buildLooks, ITEM_NAMES, type ItemName, type Look } from './looks';
import { Nav } from './nav';
import { Person, type Act, type Around, type Sound, type Stop } from './person';
import { Shapes } from './shapes';
import { SuppliedFolk } from './supplied';

type LookName = 'porter' | 'salt' | 'fishwife' | 'gran' | 'factor' | 'deckhand' | 'dyer' | 'hooded' | 'cook' | 'reedcutter';
interface Role { look: LookName; job: string; act: Act; s: number; t: number; face: [number, number]; size?: number; dye?: Partial<Record<keyof Dyes, string>> }
interface Dyes { main: V3; second: V3; lower: V3; head: V3; trim: V3; skin: V3; hair: V3 }

// Weld, walnut, madder, woad, iron, undyed wool and tar: nothing brighter than a plant can give.
const MAIN = ['#8c5a3a', '#5e6b58', '#7a4a38', '#54666a', '#8f7a52', '#6b5a48', '#9a6a3c', '#4f5a52', '#a08a66', '#6e3f34', '#66707a', '#7d6a3e'], PALE = ['#b6a582', '#a8977a', '#c0ae8c', '#9c8f7a', '#b39a72', '#a39c8a'];
const LOWER = ['#5a4a3a', '#4c4d48', '#6a563e', '#54473c', '#5e5a4e', '#473f3a', '#6b4f3a', '#4a5254'], HEAD = ['#a5482f', '#b58a3e', '#4f6f69', '#8a7a5c', '#7a3a30', '#5a6a78', '#b0a084', '#6a5a3a'], TRIM = ['#b5552f', '#c0953c', '#3f6f68', '#a89c80', '#8a3a30', '#5c7286', '#b7a47c', '#7f8a5a'];
const STRAW = ['#c0a468', '#b0915a', '#c9b27c', '#a08a5a'], TAR = ['#8a7436', '#5a5a44', '#4c4a42', '#94803e'], FELT = ['#5a4a3c', '#4a4844', '#6a5440', '#7a6248'];

export const COUNT = { low: 32, medium: 40, high: 46 } as const;

/** Townspeople: who is in the street, what they are doing, and how they are drawn. */
export class Crowd {
  readonly people: Person[] = [];
  readonly batch: CrowdBatch;
  onSound: (kind: Sound, x: number, y: number, z: number, force: number, voice: number) => void = () => {};
  readonly stats = { drawn: 0, triangles: 0, near: 0, ms: 0 };
  readonly around: Around;
  private time = 0;
  private plans = 0;
  private step = 1 / 60;
  /** People drawn with the player's own models, if there are any. */
  supplied: SuppliedFolk | null = null;
  private lookIds: { main: number[]; cast: number[]; tris: number[] }[] = [];
  private itemIds = {} as Record<ItemName, { main: number[]; cast: number[]; tris: number[] }>;
  private blots: { mesh: Mesh; a: InstancedBufferAttribute; b: InstancedBufferAttribute };
  private frustum = new Frustum();
  private ball = new Sphere(new Vector3(), 1.25);
  private pv = new Matrix4();

  static async build(scene: Scene, shadows: SunShadows, world: Collider, hero: Hero, count: number, lod: number, breathe: () => Promise<void>): Promise<Crowd> {
    const shapes = new Shapes(), looks = await buildLooks(shapes, breathe), items = buildItems();
    await breathe();
    const crowd = new Crowd(scene, shadows, world, hero, count, lod, looks, items); crowd.supplied = await SuppliedFolk.load(scene, shadows, crowd.people); return crowd;
  }

  private constructor(scene: Scene, shadows: SunShadows, private world: Collider, private hero: Hero, count: number, private lod: number, private looks: Look[], items: ReturnType<typeof buildItems>) {
    const all = [...looks.flatMap((l) => l.levels), ...ITEM_NAMES.flatMap((n) => items[n].levels.slice(0, 2))], small = [...looks.flatMap((l) => l.shadow), ...ITEM_NAMES.flatMap((n) => items[n].shadow)];
    const size = (g: typeof all) => ({ verts: g.reduce((a, b) => a + b.getAttribute('position').count, 0), index: g.reduce((a, b) => a + b.index!.count, 0) });
    this.batch = new CrowdBatch(count * 2, size(all), size(small), shadows);
    for (const l of looks) this.lookIds.push({ main: l.levels.map((g) => this.batch.add(g)), cast: l.shadow.map((g) => this.batch.addCaster(g)), tris: l.triangles });
    for (const n of ITEM_NAMES) { const a = items[n].levels.slice(0, 2).map((g) => this.batch.add(g)); this.itemIds[n] = { main: [a[0]!, a[1]!, a[1]!], cast: items[n].shadow.map((g) => this.batch.addCaster(g)), tris: items[n].levels.map((g) => g.index!.count / 3) }; }
    scene.add(this.batch.mesh);
    const { roles, standing } = this.cast(count);
    this.around = { hero: hero.pos, heroVel: hero.vel, people: this.people, world, nav: new Nav(world, standing), sound: (...a) => this.onSound(...a), time: 0 };
    const rng = new Rng(4711);
    roles.forEach((r, i) => {
      const look = looks.find((l) => l.name === r.look)!, p = new Person(`${r.job}-${i}`, look, r.job, r.act, new Rng(9000 + i * 37), this.around);
      const small = r.look === 'gran' ? 0.94 : r.look === 'fishwife' || r.look === 'dyer' || r.look === 'reedcutter' ? 0.985 : 1.04; p.fig.scale = r.size ?? small * rng.f(0.955, 1.055); p.lane = rng.f(0.5, 1.5);
      this.people.push(p);
      p.row = this.batch.open(this.lookIds[looks.indexOf(look)]!.main[2]!, this.lookIds[looks.indexOf(look)]!.cast[1]!);
      this.dye(p, r, rng);
    });
    for (const p of this.people) { const o = this.itemIds.crate; p.itemRow = this.batch.open(o.main[1]!, o.cast[0]!); const d = this.batch.data, k = p.itemRow * STRIDE; for (let j = 78; j < 85; j++) d.set([1, 1, 1, 0], k + j * 4); d[k + 78 * 4 + 3] = 1; d[k + 79 * 4 + 3] = p.voice; }
    this.blots = this.makeBlots(); scene.add(this.blots.mesh);
    roles.forEach((r, i) => { const [x, z] = toWorld(r.s, r.t), [fx, fz] = toWorld(...r.face); this.people[i]!.put(x, z, Math.atan2(fx - x, fz - z)); });
    this.warm();
  }

  private dye(p: Person, r: Role, rng: Rng) {
    const pick = (l: string[], g = 1): V3 => { const c = hue(rng.pick(l), g * rng.f(0.86, 1.12)), k = rng.f(0.95, 1.05); return [c[0] * k, c[1], c[2] / k]; }, n = r.look;
    const hat = n === 'dyer' || n === 'reedcutter' ? STRAW : n === 'salt' ? TAR : n === 'factor' ? FELT : n === 'hooded' ? [...LOWER, ...MAIN.slice(0, 5)] : HEAD;
    const d: Dyes = { main: pick(n === 'salt' ? TAR : n === 'cook' ? PALE : MAIN, n === 'hooded' ? 0.72 : 1), second: pick(n === 'porter' || n === 'factor' ? PALE : [...MAIN, ...PALE]), lower: pick(LOWER), head: pick(hat), trim: pick(n === 'hooded' ? LOWER : n === 'cook' || n === 'gran' || n === 'fishwife' ? [...PALE, ...TRIM] : TRIM), skin: [0, 0, 0], hair: [0, 0, 0] };
    const sun = rng.f(0.48, 0.74), red = rng.f(0.97, 1.05); d.skin = [sun * red, sun * 0.97, sun * 0.93 / red]; const h = rng.f(0.6, 1.5); d.hair = [h, h * rng.f(0.9, 1), h * rng.f(0.8, 1)];
    for (const [k, v] of Object.entries(r.dye ?? {})) d[k as keyof Dyes] = hue(v!);
    const o = p.row * STRIDE; [d.main, d.second, d.lower, d.head, d.trim, d.skin, d.hair].forEach((c, i) => { this.batch.data.set(c, o + (78 + i) * 4); });
    this.batch.data[o + 78 * 4 + 3] = 1; this.batch.data[o + 79 * 4 + 3] = p.voice;
  }

  /** The parts, most needed first, so that a slower machine loses extras and not trades. */
  private cast(count: number): { roles: Role[]; standing: [number, number][] } {
    const at = (job: string) => () => this.people.find((p) => p.job === job);
    const keeper = (look: LookName, s: number, dx: number, buyer = `buyer${s}`): Role => ({ look, job: `keeper${s}`, act: acts.keep(at(buyer)), s: s + dx, t: -4.93, face: [s + dx * 0.6, 0] });
    const buyer = (look: LookName, s: number, ds: number, t: number): Role => ({ look, job: `buyer${s}`, act: acts.haggle([s + ds * 0.5, -3.7, 0.7], at(`keeper${s}`)), s: s + ds, t, face: [s, -4.9] });
    const stops: Stop[] = [], stop = (s: number, t: number, fs: number, ft: number, kind: Stop['kind'], h = 0.8) => { const [x, z] = toWorld(s, t), [fx, fz] = toWorld(fs, ft); stops.push({ s, t, x, z, yaw: Math.atan2(fx - x, fz - z), kind, by: null, at: [fx, h, fz] }); };
    stop(-0.6, -2.35, -0.4, -3.7, 'browse'); stop(14.7, -2.35, 14.6, -3.8, 'browse'); stop(30.6, -2.2, 30.6, -3.8, 'browse'); stop(34.3, -2.3, 34.2, -3.8, 'browse'); stop(39.0, -2.1, 39.2, -3.8, 'browse'); stop(-5.4, 1.9, -5.4, 3.4, 'browse'); stop(11.2, 1.9, 9.9, 3.6, 'browse', 1.1); stop(18.9, 1.85, 19.0, 3.6, 'browse', 1.0);
    stop(-8.6, -1.2, -6, 0, 'rest', 1.4); stop(22.6, -2.3, 24, 0, 'rest', 1.6); stop(29.0, 1.4, 27, 0, 'rest', 1.5); stop(43.5, -1.7, 43.6, -3.6, 'browse'); stop(46.5, 1.2, 44, 0, 'rest', 1.5); stop(52, -1.6, 50, 0, 'rest', 1.5); stop(56.5, 0.8, 53, 0, 'rest', 1.5); stop(36.6, -4.6, 36.6, -7, 'gaze', 0.6);
    let turn = -1; const plan = () => { if (turn === this.plans) return false; turn = this.plans; return true; };
    const walker = (look: LookName, load: ItemName | null, s: number, t: number, to: number): Role => ({ look, job: load ? `carry-${load}` : 'stroll', act: acts.errand(load, stops, plan), s, t, face: [to, t] });
    const stool = 0.44, R = (look: LookName, job: string, act: Act, s: number, t: number, face: [number, number], size?: number): Role => ({ look, job, act, s, t, face, size });
    const roles: Role[] = [
      R('reedcutter', 'mend', acts.mend(stool), 10.4, 2.97, [9.9, 0]), R('porter', 'sweep', acts.sweep(0.9), 2.3, 1.95, [1.6, 0.6]),
      keeper('fishwife', 4.1, 0.25), buyer('gran', 4.1, 0.35, -2.3), keeper('cook', 9.6, -0.2), buyer('factor', 9.6, 0.1, -2.25),
      walker('porter', 'yoke', 13.8, -0.6, 0), walker('dyer', 'basket', 7.6, -1.0, 20), walker('deckhand', 'crate', 19.6, 0.5, 5), walker('hooded', null, 23.5, -0.4, 5), walker('cook', 'fishBasket', 5.6, -0.7, -5),
      R('deckhand', 'dice', acts.dice(stool, 13.6, 3.05, 1.05, true), 12.88, 2.80, [13.6, 3.05]), R('salt', 'dice', acts.dice(stool, 13.6, 3.05, 1.05, true), 13.22, 2.27, [13.6, 3.05]),
      R('dyer', 'hang', acts.pegs(1.92), 6.95, -4.42, [6.95, -6]), keeper('factor', 14.6, 0.1), keeper('dyer', 18.2, 0.3), buyer('fishwife', 18.2, -0.35, -2.15),
      R('hooded', 'warm', acts.warm(21.4, -3.0, 0.7), 20.75, -2.72, [21.4, -3.0]), R('gran', 'warm', acts.warm(21.4, -3.0, 0.7), 21.75, -2.32, [21.4, -3.0]),
      R('salt', 'sit', acts.bench(0.44, true), 17.98, 3.33, [17.98, 0]), R('deckhand', 'lean', acts.lean(true), 20.75, 3.47, [20.6, 0]),
      R('cook', 'wash', acts.wash(0.84, 0.44, false), 0.6, 2.84, [0.6, 4]), R('salt', 'caulk', acts.caulk(), 12.75, -3.82, [12.5, -5]),
      walker('gran', null, 27.5, 0.3, 40), walker('porter', 'sack', 33, -0.4, 20), walker('factor', null, 3.2, -0.2, 15),
      keeper('gran', -0.35, 0.1), R('fishwife', 'talk', acts.talk(16.9, -1.25), 16.5, -1.45, [17.2, -1.1]), R('dyer', 'talk', acts.talk(16.9, -1.25), 17.3, -1.35, [16.5, -1.4]),
      keeper('reedcutter', 30.6, 0.2), walker('deckhand', 'pole', 38, 0.6, 25), walker('hooded', 'lantern', 45, 0.2, 30),
      // From here on: a fuller street.
      R('factor', 'talk', acts.talk(28.3, -1.0), 28.0, -1.35, [28.6, -0.7]), R('porter', 'talk', acts.talk(28.3, -1.0), 28.6, -0.65, [28, -1.4]), R('cook', 'sweep', acts.sweep(0.8), 16.9, 2.25, [18, 1]), keeper('salt', 34.2, 0.1), walker('fishwife', 'gourds', 41, -0.7, 20), walker('reedcutter', null, 30, 0.9, 10),
      R('gran', 'sit', acts.bench(0.44, false), 18.42, 3.33, [18.5, 0]), R('hooded', 'gaze', acts.gaze(1.02), 36.4, -5.85, [36.4, -9]),
      R('salt', 'dice', acts.dice(stool, 13.6, 3.05, 1.05, false), 14.45, 2.42, [13.6, 3.05]), keeper('dyer', 39.2, -0.2), walker('salt', null, 50, -0.6, 30), R('deckhand', 'warm', acts.warm(21.4, -3.0, 0.7), 22.02, -2.95, [21.4, -3.0]), walker('dyer', 'crate', -6.5, 0.2, 10), R('fishwife', 'lean', acts.lean(false), 1.62, 3.46, [1.4, 0]),
    ];
    const kept = roles.slice(0, count); return { roles: kept, standing: kept.filter((r) => !r.job.startsWith('carry') && r.job !== 'stroll').map((r) => [r.s, r.t]) };
  }

  /** Lets the street run for a while before anybody sees it, so nobody starts in step. */
  private warm() { for (let i = 0; i < 240; i++) this.update(1 / 20, true); for (const p of this.people) { p.fig.write(this.batch.data, p.row * STRIDE, this.time); if (p.item) p.fig.writeItem(this.batch.data, p.itemRow * STRIDE); } }

  update(dt: number, unseen = false) {
    const t0 = performance.now(); this.time += dt; this.step = dt; this.around.time = this.time; this.plans++;
    const c = this.hero.pos, d = this.batch.data;
    for (const p of this.people) {
      p.distance = this.steady ? Math.min(13, Math.hypot(p.fig.x - c.x, p.fig.z - c.z)) : unseen ? 40 : Math.min(Math.hypot(p.fig.x - c.x, p.fig.z - c.z), this.eye.y > 90 ? 99 : Math.hypot(p.fig.x - this.eye.x, p.fig.z - this.eye.z));
      if (!p.update(dt) || unseen) continue;
      p.fig.write(d, p.row * STRIDE, this.time);
      if (p.item && p.itemOn) p.fig.writeItem(d, p.itemRow * STRIDE);
    }
    if (unseen) { for (const p of this.people) p.distance = 0; }
    this.stats.ms = performance.now() - t0;
  }
  /** Poses everybody on every frame, near or far, for checks. */
  steady = false;
  private eye = new Vector3(0, 99, 0);

  /** Chooses detail, hides what the lens cannot see, and clears the line between the lens and Oda. */
  view(cam: PerspectiveCamera, follow: boolean) {
    cam.updateMatrixWorld(); this.eye.copy(cam.position); this.frustum.setFromProjectionMatrix(this.pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const { data } = this.batch, near = 6.5 * this.lod, mid = 17 * this.lod, s = this.stats, h = this.hero.pos, ax = h.x - this.eye.x, az = h.z - this.eye.z, al = Math.hypot(ax, az) || 1; s.drawn = s.triangles = s.near = 0; let blots = 0;
    for (const p of this.people) {
      const f = p.fig, dx = f.x - this.eye.x, dz = f.z - this.eye.z, d = Math.hypot(dx, dz), look = this.lookIds[this.looks.indexOf(p.outfit)]!, l = d < near ? 0 : d < mid ? 1 : 2;
      this.ball.center.set(f.x, f.y + 0.95, f.z); p.seen = this.frustum.intersectsSphere(this.ball);
      let fade = smooth(0.42, 0.95, d); const cast = d < 45 && (p.seen || d < 16);
      if (follow && al < 5) { const k = (dx * ax + dz * az) / (al * al), off = Math.abs(dx * az - dz * ax) / al; if (k > 0.05 && k < 0.86) fade = Math.min(fade, 1 - 0.78 * smooth(0.62, 0.34, off)); }
      const o = p.row * STRIDE + 78 * 4 + 3; data[o]! += (fade - data[o]!) * 0.25;  if (Math.abs(fade - data[o]!) < 0.03) data[o] = fade; p.lod = l;
      const vis = p.seen && data[o]! > 0.03, own = this.supplied?.doubles.get(p); own?.update(this.step, vis && data[o]! > 0.5, cast); this.batch.show(p.row, vis && !own ? look.main[l]! : -1, cast && !own ? look.cast[l === 2 ? 1 : 0]! : -1);
      const it = p.item && p.itemOn ? this.itemIds[p.item] : null; data[p.itemRow * STRIDE + 78 * 4 + 3] = data[o]!; this.batch.show(p.itemRow, it && vis ? it.main[l]! : -1, it && cast ? it.cast[0]! : -1);
      if (vis) { s.drawn++; s.triangles += look.tris[l]! + (it ? it.tris[l]! : 0); if (l === 0) s.near++; }
      if (vis && d < 30 && blots < 138) {
        const a = data[o]! * smooth(30, 20, d); for (const q of f.feet) { const up = clamp((q.y - this.world.height(q.x, q.z)) / 0.12); this.blots.a.setXYZW(blots, q.x + Math.sin(q.yaw) * 0.05, q.y - Math.max(0, q.y - this.world.height(q.x, q.z)), q.z + Math.cos(q.yaw) * 0.05, 0.19); this.blots.b.setXYZ(blots++, a * 0.62 * (1 - up), q.yaw, 0.55); }
        this.blots.a.setXYZW(blots, f.x, f.y, f.z, 0.55); this.blots.b.setXYZ(blots++, a * 0.42, 0, 1);
      }
    }
    const g = this.blots.mesh.geometry as InstancedBufferGeometry; g.instanceCount = blots; this.blots.mesh.visible = blots > 0; this.blots.a.needsUpdate = this.blots.b.needsUpdate = true;
    this.batch.commit();
  }

  /** Something for people to walk round for as long as it stands. */
  set post(p: Vector3 | null) { this.around.post = p; }
  /** Keeps Oda from walking through anyone. Those who can will already be stepping aside. */
  block = (p: Vector3): boolean => {
    let hit = false;
    for (const o of this.people) { const dx = p.x - o.fig.x, dz = p.z - o.fig.z, d = Math.hypot(dx, dz), r = o.fixed || o.seated ? 0.50 : 0.42; if (d < r && d > 1e-4) { const k = r - d; p.x += (dx / d) * k; p.z += (dz / d) * k; hit = true; } }
    return hit;
  };

  /** Soft dark where boots and bodies meet the ground. */
  private makeBlots() {
    const n = 140, g = new InstancedBufferGeometry(), q = new PlaneGeometry(2, 2), a = new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage), b = new InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(DynamicDrawUsage);
    g.index = q.index; g.setAttribute('position', q.getAttribute('position')); g.setAttribute('aPos', a); g.setAttribute('aLook', b); g.instanceCount = 0;
    const m = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: ZeroFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
      vertexShader: 'attribute vec4 aPos; attribute vec3 aLook; varying vec2 vQ; varying float vA; void main(){ float c=cos(aLook.y), s=sin(aLook.y); vec2 q=position.xy*vec2(aLook.z,1.)*aPos.w; vec3 w=aPos.xyz+vec3(c*q.x+s*q.y,.012,-s*q.x+c*q.y); w+=normalize(cameraPosition-w)*.05; vQ=position.xy; vA=aLook.x; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
      fragmentShader: 'varying vec2 vQ; varying float vA; void main(){ float r=dot(vQ,vQ); float k=max(0.,1.-r); gl_FragColor=vec4(0.,0.,0.,vA*k*k); }',
    });
    const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 2; return { mesh, a, b };
  }
}
