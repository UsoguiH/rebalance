import { Bone, Skeleton, Vector3 } from 'three';
import type { V3 } from '../assets/builder';

/** Rest pose in metres, standing on y=0, facing +Z, so her left is +X. Arms hang 32 degrees out from the body. */
const SIN = Math.sin(0.56), COS = Math.cos(0.56);
export const ARM_DIR: V3 = [SIN, -COS, 0];
export const UPPER_ARM = 0.272, FOREARM = 0.246, THIGH = 0.412, SHIN = 0.398;
const S: V3 = [0.166, 1.352, -0.018];
const along = (d: number): V3 => [S[0] + SIN * d, S[1] - COS * d, S[2]];

const LEFT: [string, string, V3][] = [
  ['Shoulder', 'Spine2', [0.045, 1.36, -0.012]],
  ['Arm', 'Shoulder', S],
  ['ForeArm', 'Arm', along(UPPER_ARM)],
  ['Hand', 'ForeArm', along(UPPER_ARM + FOREARM)],
  ['HandMiddle1', 'Hand', along(UPPER_ARM + FOREARM + 0.085)],
  ['UpLeg', 'Hips', [0.09, 0.905, 0]],
  ['Leg', 'UpLeg', [0.09, 0.905 - THIGH, 0.002]],
  ['Foot', 'Leg', [0.09, 0.905 - THIGH - SHIN, -0.008]],
  ['ToeBase', 'Foot', [0.09, 0.028, 0.108]],
];
const CORE: [string, string | null, V3][] = [
  ['Hips', null, [0, 0.93, 0]],
  ['Spine', 'Hips', [0, 1.02, -0.004]],
  ['Spine1', 'Spine', [0, 1.13, -0.010]],
  ['Spine2', 'Spine1', [0, 1.24, -0.016]],
  ['Neck', 'Spine2', [0, 1.405, -0.016]],
  ['Head', 'Neck', [0, 1.495, 0.004]],
  ['Pack', 'Spine2', [0, 1.29, -0.13]],
  ['Lantern', 'Pack', [-0.205, 1.12, -0.235]],
];
/** Name, parent, rest position. */
export const BONES: [string, string | null, V3][] = [
  ...CORE,
  ...LEFT.map(([n, p, v]) => ['Left' + n, p === 'Spine2' || p === 'Hips' ? p : 'Left' + p, v] as [string, string, V3]),
  ...LEFT.map(([n, p, v]) => ['Right' + n, p === 'Spine2' || p === 'Hips' ? p : 'Right' + p, [-v[0], v[1], v[2]]] as [string, string, V3]),
];
export const BONE_INDEX = Object.fromEntries(BONES.map(([n], i) => [n, i])) as Record<string, number>;
export const REST = Object.fromEntries(BONES.map(([n, , v]) => [n, new Vector3(...v)])) as Record<string, Vector3>;

export interface Rig { root: Bone; bones: Record<string, Bone>; skeleton: Skeleton }
export function makeRig(): Rig {
  const bones: Record<string, Bone> = {}, list: Bone[] = [];
  for (const [name, parent, pos] of BONES) {
    const b = new Bone();
    b.name = name;
    b.position.set(...pos);
    if (parent) { b.position.sub(REST[parent]!); bones[parent]!.add(b); }
    bones[name] = b;
    list.push(b);
  }
  const root = bones.Hips!;
  root.updateMatrixWorld(true);
  return { root, bones, skeleton: new Skeleton(list) };
}
