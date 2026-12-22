import { AnimationMixer, LoopOnce, Mesh, SkinnedMesh, Vector3, type AnimationAction, type MeshStandardMaterial, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { assetFiles } from '../assets/slots';
import { adoptMaterial } from '../render/materials';
import type { SunShadows } from '../render/shadows';
import type { Hero } from './hero';
import { clamp, ease } from './motion';

const SPEED: Record<string, number> = { idle: 0, walk: 1.6, jog: 3.8, sprint: 6.2 };

/** A hero from public/assets/characters/oda.glb with her own skeleton and clips, blended by speed. */
export class SuppliedHero {
  private mixer: AnimationMixer;
  private clips = new Map<string, AnimationAction>();
  private once: AnimationAction | null = null;
  private fill: Mesh[] = [];
  private at = new Vector3();
  private constructor(private root: Object3D, animations: Parameters<AnimationMixer['clipAction']>[0][], pack: Object3D | null, scene: Object3D, shadows: SunShadows) {
    this.mixer = new AnimationMixer(root);
    for (const a of animations) if (typeof a !== 'string') this.clips.set(a.name.toLowerCase(), this.mixer.clipAction(a));
    for (const n of Object.keys(SPEED)) this.clips.get(n)?.play().setEffectiveWeight(n === 'idle' ? 1 : 0);
    if (pack) {
      const b = root.getObjectByName('Spine2');
      if (b) { root.updateMatrixWorld(true); const s = b.getWorldScale(new Vector3()); pack.scale.setScalar(1 / s.x); pack.position.set(0, 0.10 / s.y, -0.12 / s.z); b.add(pack); }
      else console.warn('oda.glb has no Spine2 bone, so the supplied pack was left out');
    }
    scene.add(root);
    const meshes: Mesh[] = [];
    root.traverse((o) => { if ((o as Mesh).isMesh) meshes.push(o as Mesh); });
    for (const m of meshes) {
      const mats = (Array.isArray(m.material) ? m.material : [m.material]) as MeshStandardMaterial[];
      const done = mats.map((x) => adoptMaterial(x.clone()));
      m.material = Array.isArray(m.material) ? done : done[0]!;
      m.frustumCulled = false;
      if (m.morphTargetDictionary && 'fill' in m.morphTargetDictionary) this.fill.push(m);
      const sk = m as SkinnedMesh, c = sk.isSkinnedMesh ? new SkinnedMesh(m.geometry, shadows.caster) : new Mesh(m.geometry, shadows.caster);
      if (sk.isSkinnedMesh) (c as SkinnedMesh).bind(sk.skeleton, sk.bindMatrix);
      if (m.morphTargetInfluences) { c.morphTargetInfluences = m.morphTargetInfluences; c.morphTargetDictionary = m.morphTargetDictionary; }
      // The shadow copy lives in another scene and borrows this one's place in the world.
      c.matrixAutoUpdate = false; c.frustumCulled = false; c.matrixWorld = m.matrixWorld; c.updateMatrixWorld = () => {};
      if (sk.isSkinnedMesh) (c as SkinnedMesh).bindMatrixInverse = sk.bindMatrixInverse;
      shadows.scene.add(c);
    }
  }
  static async load(scene: Object3D, shadows: SunShadows): Promise<SuppliedHero | null> {
    const get = async (p: string) => (assetFiles.includes(p) ? new GLTFLoader().loadAsync(p) : null);
    const [body, pack] = await Promise.all([get('assets/characters/oda.glb'), get('assets/characters/oda_pack.glb')]);
    if (!body) { if (pack) console.warn('oda_pack.glb is used together with oda.glb; the built-in pack stays until both are there'); return null; }
    return new SuppliedHero(body.scene, body.animations, pack?.scene ?? null, scene, shadows);
  }

  play(name: string, seconds?: number) {
    const a = this.clips.get(name);
    if (!a) return;
    a.reset().setLoop(LoopOnce, 1).setEffectiveWeight(1).fadeIn(0.06).play();
    if (seconds) a.setEffectiveTimeScale(a.getClip().duration / seconds);
    this.once = a;
  }
  update(dt: number, h: Hero) {
    this.root.position.copy(h.pos); this.root.rotation.y = h.motion.facing;
    if (h.dodging && h.dodging.t <= dt * 1.5) this.play('dodge', h.dodging.dur);
    const v = Math.hypot(h.vel.x, h.vel.z), have = Object.entries(SPEED).filter(([n]) => this.clips.has(n)), busy = this.once?.isRunning() ? 1 : 0;
    have.forEach(([n, s], i) => {
      const lo = have[i - 1]?.[1] ?? -1, hi = have[i + 1]?.[1] ?? 99, w = v <= s ? clamp((v - lo) / (s - lo)) : clamp((hi - v) / (hi - s)), a = this.clips.get(n)!;
      a.setEffectiveWeight(a.getEffectiveWeight() + (w * (1 - busy) - a.getEffectiveWeight()) * ease(14, dt));
      if (s) a.setEffectiveTimeScale(clamp(v / s, 0.5, 1.6));
    });
    if (this.once && !busy) { this.once.fadeOut(0.12); this.once = null; }
    for (const m of this.fill) m.morphTargetInfluences![m.morphTargetDictionary!.fill!] = h.load;
    this.mixer.update(dt);
    this.root.updateMatrixWorld(true);
    this.root.getWorldPosition(this.at);
  }
}
