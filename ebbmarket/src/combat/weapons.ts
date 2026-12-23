import { Matrix4, Mesh, Quaternion, Vector3, type BufferGeometry, type Group } from 'three';
import { Builder, grey, hue, ring, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import type { SlotModel } from '../assets/slots';
import { clamp, mix, type Motion } from '../player/motion';
import { REST, type Rig } from '../player/skeleton';
import { L } from '../render/layers';
import { worldMaterial } from '../render/materials';
import type { SunShadows } from '../render/shadows';
import { smooth } from '../player/motion';
import type { Chore } from './kit';
import type { WeaponName } from './moves';

/** Both weapons lie along +y with the right hand at the origin; the hook and the claw look along +z. */
function pole(): BufferGeometry {
  const b = new Builder(new Rng(31));
  b.mat(L.beam, [0.86, 0.72, 0.55]).tube([[0, -0.64, 0], [0.004, -0.1, 0.003], [-0.002, 0.4, 0], [0, 0.80, 0]], 0.0155, 12);
  // Salt-dark cord where her hands go, a leather grip below it, both worn.
  for (const [y, n] of [[-0.08, 26], [-0.56, 22]] as const) b.mat(L.rope, hue('#6d5a3c', 0.8)).rope(Array.from({ length: n * 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return [Math.cos(a) * 0.0178, y + (i / 6) * 0.0072, Math.sin(a) * 0.0178] as V3; }), 0.0036, 5);
  b.mat(L.iron, grey(0.9)).cyl(0.0195, 0.0205, 0.05, 14, { y: -0.63, bevel: 0.004 }).cyl(0.012, 0.004, 0.05, 10, { y: -0.67 });
  // Head: a long socket held by two rivets, a straight spike and a hook drawn from one bar, a brass collar with the yard's mark.
  b.mat(L.iron, grey(1.0)).lathe([[0.0165, 0.62], [0.0195, 0.625], [0.0205, 0.80], [0.0235, 0.815], [0.0235, 0.85], [0.017, 0.87], [0.0, 0.875]], 16);
  for (const [y, s] of [[0.66, 1], [0.76, -1]] as const) b.blob(0.0065, 0.0065, 0.005, { x: 0, y, z: s * 0.0205, seg: 8, lump: 0 });
  b.mat(L.brass, grey(0.95)).lathe([[0.0205, 0.695], [0.0245, 0.70], [0.0245, 0.718], [0.0205, 0.723]], 18);
  b.mat(L.iron, [1.25, 1.22, 1.18]).tube([[0, 0.86, 0], [0, 0.95, 0.002], [0, 1.03, 0.0], [0, 1.10, -0.004]], (t) => mix(0.0150, 0.0016, Math.pow(t, 1.3)), 10);
  b.tube([[0, 0.855, 0.004], [0, 0.90, 0.035], [0, 0.955, 0.085], [0, 0.985, 0.140], [0, 0.965, 0.190], [0, 0.915, 0.212], [0, 0.870, 0.204], [0, 0.838, 0.182]], (t) => mix(0.0148, 0.0014, Math.pow(t, 1.7)), 10);
  // A short back fluke for prising.
  b.tube([[0, 0.845, -0.006], [0, 0.862, -0.045], [0, 0.850, -0.085]], (t) => mix(0.013, 0.006, t), 8);
  // Rag tied under the head: hers, so that she can see the point in the dark.
  b.mat(L.knit, hue('#a5503a', 0.9)).lathe([[0.0165, 0.545], [0.0235, 0.55], [0.0245, 0.572], [0.0235, 0.592], [0.0165, 0.598]], 12);
  for (const [a, l] of [[0.4, 0.15], [-0.5, 0.11]] as const) b.surf((u, v) => [Math.sin(a) * (0.022 + v * 0.03) + (u - 0.5) * 0.026 * (1 - v * 0.3), 0.565 - v * l, Math.cos(a) * -0.022 - 0.012 * Math.sin(v * 5 + a)], 3, 7, { flip: false }).surf((u, v) => [Math.sin(a) * (0.022 + v * 0.03) + (u - 0.5) * 0.026 * (1 - v * 0.3), 0.565 - v * l, Math.cos(a) * -0.0225 - 0.012 * Math.sin(v * 5 + a)], 3, 7, { flip: true });
  return b.build();
}
/** Half crowbar, half knife: one flat bar, ground on one side, split at the tip. */
function blade(): BufferGeometry {
  const b = new Builder(new Rng(32));
  b.mat(L.organic, hue('#4b3221', 0.95)).lathe([[0, -0.075], [0.016, -0.074], [0.0175, -0.05], [0.0155, 0.0], [0.0175, 0.045], [0.0165, 0.055]], 14);
  for (let i = 0; i < 7; i++) b.mat(L.rope, hue('#5b4a34', 0.8)).tube(ring(0.0168, -0.048 + i * 0.015, 14), 0.0026, 5);
  b.mat(L.brass, grey(0.95)).lathe([[0, -0.098], [0.012, -0.096], [0.019, -0.086], [0.0185, -0.074], [0.0, -0.072]], 16).lathe([[0.0165, 0.053], [0.024, 0.056], [0.024, 0.066], [0.0165, 0.070]], 18);
  b.mat(L.iron, [1.22, 1.20, 1.16]);
  const wide = (v: number) => mix(0.0175, 0.0225, Math.sin(v * Math.PI * 0.8)) * (v > 0.9 ? 1 - (v - 0.9) * 1.2 : 1), curve = (v: number) => 0.055 * Math.pow(clamp((v - 0.72) / 0.28), 2);
  for (const s of [-1, 1]) b.surf((u, v) => { const w = wide(v), k = u * 2 - 1; return [s * 0.0055 * Math.min(1, (1 - k) * 1.1) * (1 - 0.45 * v), 0.066 + v * 0.45, k * w + curve(v)]; }, 8, 22, { flip: s > 0 });
  b.surf((u, v) => { const w = wide(v); return [(u - 0.5) * 0.011 * (1 - 0.45 * v), 0.066 + v * 0.45, -w + curve(v)]; }, 2, 22, { flip: true });
  for (const s of [-1, 1]) b.tube([[0, 0.500, 0.045 + s * 0.008], [0, 0.535, 0.066 + s * 0.013], [0, 0.558, 0.092 + s * 0.011]], (t) => mix(0.0062, 0.0014, t), 7);
  return b.build();
}

/** A stoppered gourd, a grey whetstone and a pearl that burns: along +y, held in the middle by the left hand. */
function flask(): BufferGeometry { const b = new Builder(new Rng(33)); b.mat(L.organic, hue('#7a4a26', 1.1)).lathe([[0, -0.052], [0.026, -0.049], [0.037, -0.026], [0.035, -0.002], [0.021, 0.022], [0.015, 0.036], [0.017, 0.050], [0.013, 0.053]], 18); b.mat(L.rope, hue('#8a7350')).tube(ring(0.0205, 0.024, 16), 0.0032, 5).tube(ring(0.0375, -0.022, 18), 0.0028, 5); b.mat(L.brass).lathe([[0.0165, 0.047], [0.0195, 0.049], [0.0190, 0.056], [0.0130, 0.057]], 16); return b.build(); }
function stone(): BufferGeometry { const b = new Builder(new Rng(34)); b.mat(L.stone, hue('#6f757a')).box(0.030, 0.115, 0.020, { bevel: 0.004 }); b.mat(L.organic, hue('#4b3221')).box(0.034, 0.050, 0.024, { y: -0.038, bevel: 0.005 }); return b.build(); }
function pearl(): BufferGeometry { const b = new Builder(new Rng(35)); b.mat(L.ceramic, [1.5, 1.45, 1.35], { em: 0.5 }).blob(0.024, 0.024, 0.024, { seg: 14, lump: 0.01 }); return b.build(); }
const HELD = { drink: 'flask', whet: 'stone', throw: 'pearl', carve: null } as const;

/** Her tools: on her back and belt until she needs them, then in her hands. */
export class Weapons {
  private items: Record<WeaponName, { mesh: Mesh; cast: Mesh; out: number }>;
  private m = new Matrix4(); private q = new Quaternion(); private stow = new Matrix4(); private one = new Vector3(1, 1, 1);
  constructor(group: Group, shadows: SunShadows, private rig: Rig) {
    const mat = worldMaterial('actor');
    const add = (g: BufferGeometry) => { const mesh = new Mesh(g, mat), cast = shadows.add(g); for (const m of [mesh, cast]) { m.matrixAutoUpdate = false; m.frustumCulled = false; } group.add(mesh); return { mesh, cast, out: 0 }; };
    this.items = { pole: add(pole()), blade: add(blade()) }; this.small = { flask: add(flask()), stone: add(stone()), pearl: add(pearl()) }; for (const i of Object.values(this.small)) i.mesh.visible = i.cast.visible = false;
  }
  private small: Record<'flask' | 'stone' | 'pearl', { mesh: Mesh; cast: Mesh }>;
  /** What her left hand holds while she drinks, whets or throws. */
  busy(motion: Motion, c: Chore | null, t: number) {
    const n = c && t > 0.12 && t < c.end - 0.12 && !(c.name === 'throw' && t >= c.at) ? HELD[c.name] : null; for (const [k, i] of Object.entries(this.small)) { const on = k === n; i.mesh.visible = i.cast.visible = on; if (!on) continue;
      this.q.copy(this.rig.bones.Spine2!.getWorldQuaternion(this.q)); const tip = c!.name === 'drink' ? smooth(0.40, 0.62, t) * smooth(c!.end - 0.15, c!.end - 0.4, t) : 0, turn = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), c!.name === 'whet' ? 0.2 : 0.2 - 1.9 * tip).premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), c!.name === 'whet' ? -1.3 : 0));
      this.m.compose(motion.weapon.left, this.q.multiply(turn), this.one); for (const o of [i.mesh, i.cast]) { o.matrix.copy(this.m); o.matrixWorld.copy(this.m); } }
  }
  get meshes() { return Object.values(this.items).flatMap((i) => [i.mesh, i.cast]); }
  /** Swaps in supplied geometry; same directions, same origin. */
  replace(n: WeaponName, parts: SlotModel['parts']) {
    const it = this.items[n]; it.mesh.geometry = it.cast.geometry = parts[0]!.geometry; it.mesh.material = parts[0]!.material;
    for (const p of parts.slice(1)) { const m = new Mesh(p.geometry, p.material); m.matrixAutoUpdate = false; m.frustumCulled = false; it.mesh.add(m); }
  }
  update(dt: number, motion: Motion, inHand: WeaponName | null, w: number, load: number, edge: Vector3) {
    for (const n of ['pole', 'blade'] as const) {
      const it = this.items[n], use = inHand === n ? w : 0; it.out += (use - it.out) * (1 - Math.exp(-dt * 26)); if (use === 1 && it.out > 0.97) it.out = 1; if (use === 0 && it.out < 0.02) it.out = 0;
      const wide = mix(0.150, 0.176, load), dep = mix(0.052, 0.122, load);
      const bone = n === 'pole' ? 'Pack' : 'Hips', R = REST[bone]!;
      if (n === 'pole') this.stow.makeRotationZ(0.10).setPosition(wide + 0.052 - R.x, 1.20 - R.y, -0.142 - dep - 0.01 - R.z); else this.stow.makeRotationX(Math.PI * 0.94).multiply(new Matrix4().makeRotationZ(-0.5)).setPosition(-0.115 - R.x, 0.975 - R.y, -0.155 - R.z);
      this.m.multiplyMatrices(this.rig.bones[bone]!.matrixWorld, this.stow); const p = new Vector3().setFromMatrixPosition(this.m), q = new Quaternion().setFromRotationMatrix(this.m);
      if (it.out > 0) {
        const { at, dir } = motion.weapon, z = edge.clone().addScaledVector(dir, -edge.dot(dir)); if (z.lengthSq() < 1e-4) z.set(0, 0, 1).addScaledVector(dir, -dir.z); z.normalize(); const x = new Vector3().crossVectors(dir, z);
        this.q.setFromRotationMatrix(this.m.makeBasis(x, dir, z)); p.lerp(at, it.out); q.slerp(this.q, it.out);
      }
      this.m.compose(p, q, this.one); for (const o of [it.mesh, it.cast]) { o.matrix.copy(this.m); o.matrixWorld.copy(this.m); }
    }
  }
}
