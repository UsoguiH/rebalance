import { mix, smooth } from '../player/motion';

/** Where the hall stands: far enough from the street that neither ever shows in the other. */
export const CX = 130, CZ = 0;
/** Middle of the hall to the middle of each of its eight walls. */
export const APOTHEM = 6.5;
export const WATER = -0.035;
export const TIDE = 1.32;
export const WALL_H = 4.35;
/** The dome: radius at its foot and rise. */
export const DOME_R = 7.1, DOME_H = 4.7;
/** The hollow under the loose slab. */
export const PIT = 0.43;
const wob = (x: number, z: number) => Math.sin(x * 2.3 + z * 1.1) * 0.5 + Math.sin(x * 0.9 - z * 2.7 + 1.3) * 0.5;

/** Floor height, from the middle: a dry round of mosaic, a flooded ring, a walk along the walls. */
export function floorAt(x: number, z: number): number {
  const r = Math.hypot(x, z), w = wob(x, z), edge = 0.05 * wob(x * 2.1, z * 2.1);
  let y = mix(0.022, 0.004, smooth(0.5, 1.9, r)) + 0.006 * w;
  y = mix(y, -0.105 + 0.026 * w, smooth(1.92 + edge, 2.16 + edge, r));
  y = mix(y, 0.035 + 0.005 * w, smooth(4.86 + edge * 0.5, 4.99 + edge * 0.5, r));
  return r < PIT + 0.06 ? mix(-0.17, y, smooth(PIT - 0.10, PIT + 0.05, r)) : y;
}
/** The room she is in, for everyone who has to ask how deep the water is. World metres. */
export const HERE = { level: WATER, floor: (_x: number, _z: number): number => 0, depth: (x: number, z: number) => Math.max(0, HERE.level - HERE.floor(x, z)) };

/** A direction out from the middle; bay 0 is north (-z), then clockwise seen from above. */
export const bayDir = (k: number): [number, number] => [Math.sin((k * Math.PI) / 4), -Math.cos((k * Math.PI) / 4)];

/** Things that stand on the floor: x, z, radius, height. */
export type Block = [x: number, z: number, r: number, h: number];

