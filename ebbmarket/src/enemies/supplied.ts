import { AnimationMixer, LoopOnce, Mesh, SkinnedMesh, type AnimationAction, type Material, type MeshStandardMaterial, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { assetFiles } from '../assets/slots';
import { adoptMaterial } from '../render/materials';
import type { SunShadows } from '../render/shadows';
import type { Tileback } from './tileback/tileback';

const FILE = 'assets/creatures/tileback.glb';
/** A Tileback from public/assets with its own skeleton and clips. The built one keeps thinking and being hit underneath, unseen. */
export class SuppliedBeast {
  private mixer: AnimationMixer; private clips = new Map<string, AnimationAction>(); private now = '';
  private constructor(readonly root: Object3D, animations: Parameters<AnimationMixer['clipAction']>[0][], shadows: SunShadows, readonly casts: Object3D[]) {
    this.mixer = new AnimationMixer(root); for (const a of animations) if (typeof a !== 'string') this.clips.set(a.name.toLowerCase(), this.mixer.clipAction(a));
    const list: Mesh[] = []; root.traverse((o) => { if ((o as Mesh).isMesh) list.push(o as Mesh); });
    for (const m of list) {
      const own = (Array.isArray(m.material) ? m.material : [m.material]).map((x: Material) => adoptMaterial(x.clone() as MeshStandardMaterial)); m.material = Array.isArray(m.material) ? own : own[0]!; m.frustumCulled = false;
      const s = m as SkinnedMesh, c = s.isSkinnedMesh ? new SkinnedMesh(m.geometry, shadows.caster) : new Mesh(m.geometry, shadows.caster); if (s.isSkinnedMesh) { (c as SkinnedMesh).bind(s.skeleton, s.bindMatrix); (c as SkinnedMesh).bindMatrixInverse = s.bindMatrixInverse; }
      c.matrixAutoUpdate = false; c.frustumCulled = false; c.matrixWorld = m.matrixWorld; c.updateMatrixWorld = () => {}; shadows.scene.add(c); casts.push(c);
    }
  }
  static async load(shadows: SunShadows): Promise<SuppliedBeast | null> { if (!assetFiles.includes(FILE)) return null; const g = await new GLTFLoader().loadAsync(FILE); return new SuppliedBeast(g.scene, g.animations, shadows, []); }
  update(dt: number, foe: Tileback) {
    const want = foe.mood === 'hidden' ? 'hidden' : foe.mood === 'rising' ? 'reveal' : foe.mood === 'dead' ? 'die' : foe.mood === 'reel' ? 'stagger' : foe.mood === 'act' ? (foe.act!.name === 'claw' ? 'attack_claw' : 'attack_slam') : 'walk';
    const name = this.clips.has(want) ? want : want === 'attack_slam' ? 'attack_claw' : want === 'stagger' ? 'hit' : 'walk', key = foe.mood === 'act' ? name + foe.acts : name;
    if (key !== this.now) { this.now = key; const a = this.clips.get(name); if (a) { for (const c of this.clips.values()) if (c !== a) c.fadeOut(0.12); a.reset().setEffectiveWeight(1).fadeIn(0.12); if (name !== 'walk' && name !== 'hidden') { a.setLoop(LoopOnce, 1); a.clampWhenFinished = true; } if (foe.act) a.setEffectiveTimeScale(a.getClip().duration / foe.act.end); a.play(); } }
    this.root.position.set(foe.pos.x, foe.mood === 'hidden' ? 0 : foe.body.sink > -0.2 ? 0 : foe.body.sink * 0.3, foe.pos.z); this.root.rotation.y = foe.body.yaw; this.mixer.update(dt); this.root.updateMatrixWorld(true);
  }
}
