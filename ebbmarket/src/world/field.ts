import { DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, Vector3, type BufferGeometry, type Group, type Material } from 'three';
import { Builder, type ShadowSoup, type V3 } from '../assets/builder';
import { PROPS, type PropDef, type PropName } from '../assets/props';
import { Rng } from '../assets/rng';
import { loadModelSlot } from '../assets/slots';
import type { Collider } from './collide';

interface Item { m: Matrix4; tint: V3; pos: Vector3; r: number }
interface Level { meshes: InstancedMesh[]; n: number }
interface Kind { name: PropName; items: Item[]; levels: Level[]; far: number }

const DETAIL = [1, 0.55, 0.3];
const NEAR = [7.5, 20];

/** Every repeated prop, drawn with instancing and sorted into three detail levels by distance. */
export class PropField {
  private map = new Map<PropName, Item[]>();
  private kinds: Kind[] = [];
  private last = new Vector3(Infinity, 0, 0);
  count = 0;

  add = (name: PropName, m: Matrix4, tint: V3 = [1, 1, 1]) => {
    const e = m.elements, pos = new Vector3().setFromMatrixPosition(m);
    let list = this.map.get(name);
    if (!list) this.map.set(name, (list = []));
    list.push({ m: m.clone(), tint, pos, r: Math.hypot(e[0]!, e[1]!, e[2]!) });
    this.count++;
  };

  async build(group: Group, material: Material, soupFor: (z: number) => ShadowSoup, collider: Collider) {
    for (const [name, items] of this.map) {
      const def = PROPS[name] as PropDef, slot = await loadModelSlot(`props/${name}`);
      const levels: Level[] = [];
      const make = (g: BufferGeometry, mat: Material) => {
        const mesh = new InstancedMesh(g, mat, items.length);
        mesh.instanceMatrix.setUsage(DynamicDrawUsage);
        g.setAttribute('iTint', new InstancedBufferAttribute(new Float32Array(items.length * 4), 4).setUsage(DynamicDrawUsage));
        mesh.frustumCulled = false;
        mesh.count = 0;
        group.add(mesh);
        return mesh;
      };
      if (slot) {
        levels.push({ meshes: slot.parts.map((p) => make(p.geometry, p.material)), n: 0 });
        for (const p of slot.parts) {
          const pos = p.geometry.getAttribute('position'), idx = p.geometry.index?.array ?? Uint32Array.from({ length: pos.count }, (_, i) => i);
          if (!def.litter) for (const it of items) { soupFor(it.pos.z).add(pos.array, pos.count, idx, idx.length, it.m); collider.add(pos.array, idx, idx.length, false, it.m); }
        }
      } else {
        for (const q of DETAIL) {
          const b = new Builder(new Rng(name.length * 977 + name.charCodeAt(0)), q);
          def.build(b);
          b.contact(0, 0.14, 0.42);
          levels.push({ meshes: [make(b.build(), material)], n: 0 });
          if (q === 0.55 && !def.litter) for (const it of items) { b.appendTo(soupFor(it.pos.z), it.m); b.collide(collider, false, [], it.m); }
        }
      }
      this.kinds.push({ name, items, levels, far: def.far ?? 95 });
    }
  }

  /** Re-sorts instances when the camera has moved far enough to matter. */
  update(cam: Vector3, lod: number, force = false) {
    if (!force && this.last.distanceToSquared(cam) < 0.5) return;
    this.last.copy(cam);
    for (const k of this.kinds) {
      for (const l of k.levels) l.n = 0;
      k.items.forEach((it, i) => {
        const d = it.pos.distanceTo(cam) / Math.max(0.6, it.r);
        if (d > k.far * lod) return;
        const l = k.levels[Math.min(k.levels.length - 1, d < NEAR[0]! * lod ? 0 : d < NEAR[1]! * lod ? 1 : 2)]!, n = l.n++;
        for (const mesh of l.meshes) {
          it.m.toArray(mesh.instanceMatrix.array, n * 16);
          (mesh.geometry.getAttribute('iTint') as InstancedBufferAttribute).setXYZW(n, it.tint[0], it.tint[1], it.tint[2], (i * 0.61803) % 1);
        }
      });
      for (const l of k.levels) for (const mesh of l.meshes) {
        mesh.count = l.n;
        mesh.visible = l.n > 0;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.geometry.getAttribute('iTint').needsUpdate = true;
      }
    }
  }
}
