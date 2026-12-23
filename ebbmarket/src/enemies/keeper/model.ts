import { InstancedMesh, Matrix4, Mesh, Vector3, type Object3D } from 'three';
import { Builder, grey, hue, ring, type V3 } from '../../assets/builder';
import { Rng } from '../../assets/rng';
import { roomMaterial } from '../../dungeon/shell';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { Puppet, readSculpt, sculptMaterial, sheets, type Living, type Skinning } from '../sculpted';
import colourS from './keeper-colour-small.jpg';
import colour from './keeper-colour.jpg';
import gloss from './keeper-gloss.jpg';
import reliefS from './keeper-relief-small.jpg';
import relief from './keeper-relief.jpg';

const KEEPER: Living = { name: 'keeper', gain: 1.75, thin: '0.', wet: 'smoothstep(.75,-.1,vRest.y+(m2.r-.5)*.5)*.8', hide: '0.', glow: '(vKind>2.5&&vKind<3.5?1.:0.)*(.55+2.6*uWarm)' };
const v = (x: number, y: number, z: number) => new Vector3(x, y, z), mir = (p: Vector3) => v(-p.x, p.y, p.z);
/** Drawn this much larger than he was sculpted. */
export const K = 2.5;
const SH = v(0.470, 1.180, 0), EL = v(0.690, 0.800, 0.090), WR = v(0.640, 0.420, 0.330);
/** The way his fingers point at rest, the way his left palm looks, and the side his thumb is on. */
export const FINGERS = WR.clone().sub(EL).normalize(), PALM = v(-0.75, -0.35, -0.45); PALM.addScaledVector(FINGERS, -PALM.dot(FINGERS)).normalize(); const THUMB = FINGERS.clone().cross(PALM);
const on = (f: number, t = 0, n = 0) => WR.clone().addScaledVector(FINGERS, f).addScaledVector(THUMB, t).addScaledVector(PALM, n);
export const REST: Record<string, Vector3> = {
  Hips: v(0, 0.05, 0), Spine: v(0, 0.42, 0), Chest: v(0, 0.74, 0), Neck: v(0, 1.30, 0.10), Head: v(0, 1.42, 0.13), Crown: v(0, 1.50, 0.185), Hatch: v(-0.165, 0.985, 0.31), Wheel: v(0, 0.985, 0.34),
  ClavL: v(0.2, 1.15, 0), ArmL: SH, ForeL: EL, HandL: WR, FingL: on(0.165), TipL: on(0.265), ThumbL: on(0.05, 0.07), Beard: v(0, 1.35, 0.30), Beard2: v(0, 1.17, 0.31), HangL: v(0.42, 1.11, 0.12), HangR: v(-0.42, 1.11, 0.12),
};
for (const n of ['Clav', 'Arm', 'Fore', 'Hand', 'Fing']) REST[n + 'R'] = mir(REST[n + 'L']!);

export const LINKS = 58, LINK = 0.105;
export interface Giant { puppet: Puppet; state: Skinning; /** The plug, and the chain he swings it on. */ plug: Mesh; chain: InstancedMesh; gear: Object3D[]; casts: Object3D[]; plugCast: Mesh; chainCast: InstancedMesh }
export async function loadKeeper(shadows: SunShadows, anisotropy: number, small: boolean): Promise<Giant> {
  const [packed, t] = await Promise.all([import('./shape').then((m) => m.shape()), small ? sheets(colourS, reliefS, gloss, anisotropy) : sheets(colour, relief, gloss, anisotropy)]).catch(() => { throw new Error('The Great Drain did not load. Check the connection, then try the gate again.'); });
  const s = readSculpt(packed), state: Skinning = { uHurt: { value: 0 }, uDead: { value: 0 }, uWarm: { value: 0 } }, puppet = new Puppet(s, sculptMaterial(t, KEEPER, state), shadows, s.bones.map((n) => { const j = REST[n]; if (!j) throw new Error('No joint for ' + n); return j; })); puppet.mesh.bindMode = puppet.cast.bindMode = 'detached';
  const mat = roomMaterial('deep'), b = new Builder(new Rng(21));
  // An oak stopper the size of a cartwheel, bound in iron, bunged with old rope.
  b.mat(L.beam, grey(0.55)).lathe([[0, -0.30], [0.36, -0.30], [0.41, -0.26], [0.50, 0.10], [0.52, 0.12], [0.52, 0.22], [0.49, 0.26], [0, 0.26]], 30); for (let i = 0; i < 5; i++) b.mat(L.rope, [0.7, 0.62, 0.48]).tube(ring(0.425 + i * 0.014, -0.20 + i * 0.055, 30, 0.006, b.rng), 0.026, 7); b.mat(L.iron, grey(0.75)).lathe([[0.535, 0.13], [0.55, 0.14], [0.55, 0.20], [0.535, 0.21]], 30); for (const a of [0, 1.571]) b.box(1.02, 0.03, 0.13, { y: 0.275, ry: a, bevel: 0.01 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; b.blob(0.024, 0.018, 0.024, { x: Math.cos(a) * 0.40, z: Math.sin(a) * 0.40, y: 0.268, seg: 8, lump: 0 }); }
  b.tube(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 6.283; return [Math.cos(a) * 0.11, 0.39 + Math.sin(a) * 0.11, 0] as V3; }), 0.028, 9); b.mat(L.organic, hue('#46532c', 0.8)).blob(0.16, 0.03, 0.12, { x: 0.25, y: 0.27, z: 0.16, lump: 0.3, seg: 9 });
  const g = b.build(), plug = new Mesh(g, mat), plugCast = shadows.add(g), l = new Builder(new Rng(22)); l.mat(L.iron, grey(0.75)).tube(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 6.283; return [Math.cos(a) * 0.034, Math.sin(a) * 0.034 + Math.sign(Math.sin(a)) * 0.034 * Math.min(1, Math.abs(Math.sin(a)) * 4), 0] as V3; }), 0.0145, 6, { caps: false });
  const lg = l.build(), chain = new InstancedMesh(lg, mat, LINKS), chainCast = new InstancedMesh(lg, shadows.caster, LINKS); chainCast.instanceMatrix = chain.instanceMatrix; shadows.scene.add(chainCast); { const n = LINKS, a = new Float32Array(n * 4).fill(1); lg.setAttribute('iTint', new (chain.instanceMatrix.constructor as new (a: Float32Array, n: number) => typeof chain.instanceMatrix)(a, 4)); }
  for (const o of [plug, plugCast, chain, chainCast]) { o.matrixAutoUpdate = false; o.frustumCulled = false; o.matrixWorld.copy(new Matrix4()); }
  return { puppet, state, plug, chain, gear: [plug, chain], casts: [puppet.cast, plugCast, chainCast], plugCast, chainCast };
}
