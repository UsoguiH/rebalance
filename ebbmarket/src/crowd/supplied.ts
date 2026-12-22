import { AnimationMixer, LoopOnce, Mesh, SkinnedMesh, type AnimationAction, type MeshStandardMaterial, type Object3D, type Scene } from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { assetFiles } from '../assets/slots';
import { clamp, ease } from '../player/motion';
import { adoptMaterial } from '../render/materials';
import type { SunShadows } from '../render/shadows';
import type { Person } from './person';

/** Which clip suits which trade. Anything a model lacks falls back to `idle`. */
const TRADE: Record<string, string> = { keeper: 'haggle', buyer: 'haggle', talk: 'talk', sweep: 'sweep', lean: 'lean', mend: 'sit', sit: 'sit', dice: 'sit', wash: 'sit', hang: 'hang_washing' };

/** One townsperson drawn with a model from public/assets/characters. The built-in body goes on walking, unseen, and leads it. */
class Double {
  private mixer: AnimationMixer; private clips = new Map<string, AnimationAction>(); private casts: Object3D[] = []; private aside: AnimationAction | null = null; private count = 0; private last = '';
  constructor(private p: Person, file: GLTF, private root: Object3D, shadows: SunShadows) {
    this.mixer = new AnimationMixer(root);
    for (const a of file.animations) { const n = a.name.toLowerCase(), c = this.mixer.clipAction(a); this.clips.set(n, c); if (n === 'step_aside') { c.setLoop(LoopOnce, 1); this.aside = c; } else { c.play().setEffectiveWeight(n === 'idle' ? 1 : 0); c.time = p.voice * a.duration; } }
    const own: Mesh[] = []; root.traverse((o) => { if ((o as Mesh).isMesh) own.push(o as Mesh); });
    for (const m of own) {
      m.frustumCulled = false; const sk = m as SkinnedMesh, c = sk.isSkinnedMesh ? new SkinnedMesh(m.geometry, shadows.caster) : new Mesh(m.geometry, shadows.caster);
      if (sk.isSkinnedMesh) { (c as SkinnedMesh).bind(sk.skeleton, sk.bindMatrix); (c as SkinnedMesh).bindMatrixInverse = sk.bindMatrixInverse; }
      c.matrixAutoUpdate = false; c.frustumCulled = false; c.matrixWorld = m.matrixWorld; c.updateMatrixWorld = () => {}; shadows.scene.add(c); this.casts.push(c);
    }
  }
  /** What the model should be doing now. */
  private wanted(): string {
    const p = this.p, f = p.fig, v = Math.hypot(f.vx, f.vz), has = (n: string) => this.clips.has(n);
    if (v > 0.35) return p.item && has('carry') ? 'carry' : 'walk';
    const n = p.stop?.kind === 'browse' && !p.way ? 'look_at_goods' : p.job.startsWith('carry') ? 'idle' : TRADE[p.job.replace(/[-\d.]+$/, '')] ?? 'idle';
    return has(n) ? n : 'idle';
  }
  update(dt: number, shown: boolean, casting: boolean) {
    const p = this.p, f = p.fig; this.root.visible = shown; for (const c of this.casts) c.visible = casting; if (!shown && !casting) return;
    this.root.position.set(f.x, f.y, f.z); this.root.rotation.y = f.yaw;
    if (p.aside.count !== this.count) { this.count = p.aside.count; this.aside?.reset().fadeIn(0.1).play(); }
    const busy = this.aside?.isRunning() ? 0.15 : 1, want = this.wanted(), v = Math.hypot(f.vx, f.vz), k = ease(7, dt); this.last = want;
    for (const [n, a] of this.clips) { if (a === this.aside) continue; a.setEffectiveWeight(a.getEffectiveWeight() + ((n === want ? busy : 0) - a.getEffectiveWeight()) * k); if (n === 'walk' || n === 'carry') a.setEffectiveTimeScale(clamp(v / 1.3, 0.4, 1.5)); }
    this.mixer.update(dt); this.root.updateMatrixWorld(true);
  }
  get doing() { return this.last; }
}

/** townsfolk_01.glb to townsfolk_08.glb: each file present takes the place of every eighth person. */
export class SuppliedFolk {
  readonly doubles = new Map<Person, Double>();
  static async load(scene: Scene, shadows: SunShadows, people: Person[]): Promise<SuppliedFolk | null> {
    const files = await Promise.all(Array.from({ length: 8 }, async (_, i) => { const p = `assets/characters/townsfolk_0${i + 1}.glb`; if (!assetFiles.includes(p)) return null; try { return await new GLTFLoader().loadAsync(p); } catch (e) { console.warn(`${p} could not be read, so the built-in people stay`, e); return null; } }));
    if (!files.some(Boolean)) return null;
    const out = new SuppliedFolk();
    for (const f of files) f?.scene.traverse((o) => { const m = o as Mesh; if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map((x) => adoptMaterial((x as MeshStandardMaterial).clone())) : adoptMaterial((m.material as MeshStandardMaterial).clone()); });
    people.forEach((p, i) => { const f = files[i % 8]; if (!f) return; const root = clone(f.scene); scene.add(root); out.doubles.set(p, new Double(p, f, root, shadows)); });
    return out;
  }
}
