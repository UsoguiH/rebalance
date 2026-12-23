import { Group, Mesh, Quaternion, Vector3 } from 'three';
import { Builder, hue } from '../assets/builder';
import { Rng } from '../assets/rng';
import { CORAL, GLAZE, roomMaterial, TEAL } from '../dungeon/shell';
import type { Foe } from '../enemies/foe';
import { L } from '../render/layers';

export interface Tile { mesh: Mesh; on: boolean; held: boolean; at: Vector3; v: Vector3; owner: Foe | null; damage: number; /** Struck back the way it came. */ back: boolean; passed: boolean; t: number; spin: number }
const FALL = 5, UP = new Vector3(0, 1, 0), X = new Vector3(1, 0, 0);
/** Tiles in the air. A handful are made once and used again. */
export class Tiles {
  readonly group = new Group(); readonly list: Tile[] = [];
  constructor() {
    for (let i = 0; i < 6; i++) { const b = new Builder(new Rng(i + 3)); b.mat(L.plaster, i % 2 ? CORAL : TEAL, { l2: GLAZE }).box(0.21, 0.034, 0.21, { bevel: 0.007 }); b.mat(L.plaster, hue('#8f8a78')).box(0.19, 0.03, 0.19, { y: -0.024, bevel: 0.012 }); const mesh = new Mesh(b.build(), roomMaterial('bath')); mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.visible = false; this.group.add(mesh); this.list.push({ mesh, on: false, held: false, at: new Vector3(), v: new Vector3(), owner: null, damage: 0, back: false, passed: false, t: 0, spin: 0 }); }
  }
  private put(t: Tile, q: Quaternion) { t.mesh.matrix.makeRotationFromQuaternion(q).setPosition(t.at); t.mesh.matrixWorldNeedsUpdate = true; t.mesh.visible = true; }
  /** In its owner's claw. */
  hold(owner: Foe, at: Vector3, turn: Quaternion) { let t = this.list.find((q) => q.held && q.owner === owner) ?? this.list.find((q) => !q.on && !q.held); if (!t) return; t.held = true; t.owner = owner; t.at.copy(at); t.t = 0; this.put(t, turn); }
  /** Away, so that it comes down where she will be. */
  hurl(owner: Foe, from: Vector3, damage: number, to: Vector3, speed = 8.2) {
    const t = this.list.find((q) => q.held && q.owner === owner) ?? this.list.find((q) => !q.on); if (!t) return; const d = Math.max(0.5, Math.hypot(to.x - from.x, to.z - from.z)), s = d / speed; t.held = false; t.on = true; t.back = t.passed = false; t.owner = owner; t.damage = damage; t.at.copy(from); t.t = 0; t.v.set((to.x - from.x) / s, (to.y - from.y) / s + 0.5 * FALL * s, (to.z - from.z) / s);
  }
  drop(t: Tile) { t.on = t.held = false; t.mesh.visible = false; t.owner = null; }
  clear() { for (const t of this.list) this.drop(t); }
  /** Lets go of tiles whose owner was stopped before it could throw. */
  loose(broken: (t: Tile) => void) { for (const t of this.list) if (t.held && !t.owner?.striking) { broken(t); this.drop(t); } }
  update(dt: number, each: (t: Tile, dt: number) => void) {
    const q = new Quaternion(), e = new Quaternion(); for (const t of this.list) { if (!t.on) continue; t.t += dt; if (!t.back) t.v.y -= FALL * dt; t.at.addScaledVector(t.v, dt); t.spin += dt * (t.back ? 34 : 17); this.put(t, q.setFromAxisAngle(UP, t.spin).premultiply(e.setFromAxisAngle(X, 0.35))); each(t, dt); if (t.t > 4) this.drop(t); }
  }
}
