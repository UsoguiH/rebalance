/** Where the inside of the beast stands: far enough from the street that neither ever shows in the other. */
export const CX = 130, CZ = 0;
/** The mark of the highest water. */
export const TIDE = 1.32;
/** The bowl in the sand where something lies buried. */
export const PIT = 0.43;
/** The room she is in, for everyone who has to ask how deep the water is. World metres. */
export const HERE = { level: -0.035, floor: (_x: number, _z: number): number => 0, depth: (x: number, z: number) => Math.max(0, HERE.level - HERE.floor(x, z)) };

/** Things that stand on the floor: x, z, radius, height. */
export type Block = [x: number, z: number, r: number, h: number];

