import { InstancedMesh, Matrix4, Mesh, Vector3, type Object3D } from 'three';
import { Builder, grey, hue, type V3 } from '../../assets/builder';
import { Rng } from '../../assets/rng';
import { barnacles, BONE, brain, COOLS, REDS } from '../../dungeon/growth';
import { roomMaterial } from '../../dungeon/shell';
import { L } from '../../render/layers';
import type { SunShadows } from '../../render/shadows';
import { Puppet, readSculpt, sculptMaterial, sheets, type Living, type Skinning } from '../sculpted';
import colourS from './keeper-colour-small.jpg';
import colour from './keeper-colour.jpg';
import gloss from './keeper-gloss.jpg';
import reliefS from './keeper-relief-small.jpg';
import relief from './keeper-relief.jpg';

const KEEPER: Living = { name: 'keeper', gain: 1.75, thin: '0.', wet: 'smoothstep(.75,-.1,vRest.y+(m2.r-.5)*.5)*.8', hide: '0.', glow: '(vKind>2.5&&vKind<3.5?1.:0.)*(.35+1.3*uWarm)*mix(vec3(.55,.07,.01),vec3(1.5,.62,.16),smoothstep(.45,.98,normal.z))' };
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
export interface Giant { puppet: Puppet; state: Skinning; /** A back bone of the beast, and the chain he swings it on. */ plug: Mesh; chain: InstancedMesh; gear: Object3D[]; casts: Object3D[]; plugCast: Mesh; chainCast: InstancedMesh }
export async function loadKeeper(shadows: SunShadows, anisotropy: number, small: boolean): Promise<Giant> {
  const [packed, t] = await Promise.all([import('./shape').then((m) => m.shape()), small ? sheets(colourS, reliefS, gloss, anisotropy) : sheets(colour, relief, gloss, anisotropy)]).catch(() => { throw new Error('The Old Heart did not load. Check the connection, then try the gate again.'); });
  const s = readSculpt(packed), state: Skinning = { uHurt: { value: 0 }, uDead: { value: 0 }, uWarm: { value: 0 } }, puppet = new Puppet(s, sculptMaterial(t, KEEPER, state), shadows, s.bones.map((n) => { const j = REST[n]; if (!j) throw new Error('No joint for ' + n); return j; })); puppet.mesh.bindMode = puppet.cast.bindMode = 'detached';
  const mat = roomMaterial('deep'), b = new Builder(new Rng(21));
  // One of the beast's own back bones, worn round, with reef on it; and the anchor chain of the ship it swallowed.
  const r = b.rng; b.mat(L.bone, BONE).surf((u, v) => { const a = u * 6.283, t = v * 2 - 1, w = 0.43 + 0.085 * t * t + 0.018 * Math.sin(a * 5 + t * 2) + 0.012 * Math.sin(a * 11), c = Math.max(0, Math.abs(t) - 0.92) / 0.08; return [Math.cos(a) * w * (1 - 0.25 * c), t * 0.275 - 0.01, -Math.sin(a) * w * (1 - 0.25 * c)]; }, 40, 22).lathe([[0, -0.20], [0.2, -0.225], [0.40, -0.285]].reverse() as [number, number][], 30).lathe([[0.40, 0.265], [0.2, 0.205], [0, 0.18]], 30);
  for (const a of [0.4, 2.5, 4.6]) b.at({ ry: a }, () => b.mat(L.bone, BONE).tube([[0.40, 0.05, 0], [0.54, 0.10, 0.02], [0.63, 0.20, 0.05]], (t) => 0.085 * (1 - 0.62 * t), 9));
  barnacles(b, r, 26, (q) => { const a = q.f(0, 6.283), y = q.f(-0.2, 0.2); return { p: [Math.cos(a) * 0.44, y, Math.sin(a) * 0.44], n: [Math.cos(a), 0, Math.sin(a)] }; }, 0.055);
  for (const [a, c] of [[1.4, REDS[0]!], [3.6, REDS[3]!], [5.6, COOLS[0]!]] as const) b.at({ x: Math.cos(a) * 0.40, z: Math.sin(a) * 0.40, y: 0.02, rz: -Math.cos(a) * 1.2, rx: Math.sin(a) * 1.2 }, () => brain(b, r, hue(c, 1.05), 0.15));
  b.mat(L.iron, grey(0.75)).tube(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 6.283; return [Math.cos(a) * 0.13, 0.36 + Math.sin(a) * 0.14, 0] as V3; }), 0.032, 9);
  const g = b.build(), plug = new Mesh(g, mat), plugCast = shadows.add(g), l = new Builder(new Rng(22)); l.mat(L.iron, grey(0.75)).tube(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 6.283; return [Math.cos(a) * 0.034, Math.sin(a) * 0.034 + Math.sign(Math.sin(a)) * 0.034 * Math.min(1, Math.abs(Math.sin(a)) * 4), 0] as V3; }), 0.0145, 6, { caps: false });
  const lg = l.build(), chain = new InstancedMesh(lg, mat, LINKS), chainCast = new InstancedMesh(lg, shadows.caster, LINKS); chainCast.instanceMatrix = chain.instanceMatrix; shadows.scene.add(chainCast); { const n = LINKS, a = new Float32Array(n * 4).fill(1); lg.setAttribute('iTint', new (chain.instanceMatrix.constructor as new (a: Float32Array, n: number) => typeof chain.instanceMatrix)(a, 4)); }
  for (const o of [plug, plugCast, chain, chainCast]) { o.matrixAutoUpdate = false; o.frustumCulled = false; o.matrixWorld.copy(new Matrix4()); }
  return { puppet, state, plug, chain, gear: [plug, chain], casts: [puppet.cast, plugCast, chainCast], plugCast, chainCast };
}
