import { Track, type Key, type Pose } from './keys';

/**
 * Her weapon moves, in the space of her chest: r is the right hand, `yaw` and `pitch` where the weapon points (yaw 0
 * ahead, positive to her left; pitch past a quarter turn is over her shoulder), `spread` how far down the shaft the left
 * hand sits, l the left hand when it is free. The rest is the body: turns of chest and hips, bend, crouch, hop.
 */
export const CH = ['rx', 'ry', 'rz', 'yaw', 'pitch', 'spread', 'lx', 'ly', 'lz', 'twist', 'hip', 'lean', 'side', 'drop', 'hop'] as const;
export type Ch = (typeof CH)[number];
export type HeldPose = Pose<Ch>;
export type WeaponName = 'pole' | 'blade';

export const GUARD: Record<WeaponName, HeldPose> = {
  pole: { rx: -0.10, ry: 1.10, rz: 0.37, yaw: -0.55, pitch: 0.42, spread: 0.46, lx: 0.1, ly: 0.95, lz: 0.1, twist: -0.24, hip: -0.10, lean: 0.11, side: 0, drop: 0.05, hop: 0 },
  blade: { rx: -0.17, ry: 1.12, rz: 0.35, yaw: -0.05, pitch: 0.80, spread: 0, lx: 0.12, ly: 1.17, lz: 0.30, twist: -0.26, hip: -0.12, lean: 0.14, side: 0, drop: 0.08, hop: 0 },
};

export interface Move {
  name: string; track: Track<Ch>;
  /** The blow can land between these times. */
  from: number; to: number;
  /** From here the next blow may start; from `free` she can walk off. */
  chain: number; free: number;
  damage: number; heavy: boolean; poise: number;
  /** Where she wants to stand from what she hits, and how far she will go to get there. */
  gap: number; lunge: number;
  /** Which way the blow throws things, seen from her: +1 to her left. */
  side: number; down: boolean; sound: string;
}
const move = (w: WeaponName, m: Omit<Move, 'track'> & { keys: Key<Ch>[] }): Move => ({ ...m, track: new Track(CH, GUARD[w], m.keys) });

const POLE: Move[] = [
  move('pole', { name: 'sweep', from: 0.15, to: 0.25, chain: 0.31, free: 0.46, damage: 9, heavy: false, poise: 1, gap: 1.42, lunge: 1.5, side: 1, down: false, sound: 'whoosh', keys: [
    [0.12, { rx: -0.36, ry: 1.24, rz: 0.12, yaw: -1.75, pitch: 0.34, spread: 0.34, twist: -0.78, hip: -0.34, lean: 0.03, side: -0.07, drop: 0.10 }],
    [0.15, { rx: -0.37, ry: 1.25, rz: 0.11, yaw: -1.85, pitch: 0.36, spread: 0.34, twist: -0.82, hip: -0.34, lean: 0.03, side: -0.07, drop: 0.11 }],
    [0.20, { rx: -0.10, ry: 1.12, rz: 0.42, yaw: -0.10, pitch: 0.00, spread: 0.30, twist: 0.02, hip: 0.08, lean: 0.20, side: 0.02, drop: 0.13 }],
    [0.25, { rx: 0.05, ry: 1.08, rz: 0.36, yaw: 1.05, pitch: -0.10, spread: 0.24, twist: 0.66, hip: 0.30, lean: 0.20, side: 0.07, drop: 0.12 }],
    [0.35, { rx: 0.08, ry: 1.11, rz: 0.28, yaw: 1.48, pitch: 0.06, spread: 0.24, twist: 0.84, hip: 0.34, lean: 0.14, side: 0.06, drop: 0.10 }],
    [0.55, {}] ] }),
  move('pole', { name: 'return', from: 0.13, to: 0.23, chain: 0.29, free: 0.44, damage: 10, heavy: false, poise: 1, gap: 1.40, lunge: 1.2, side: -1, down: false, sound: 'whoosh', keys: [
    [0.10, { rx: 0.10, ry: 1.18, rz: 0.22, yaw: 1.80, pitch: 0.12, spread: 0.24, twist: 0.92, hip: 0.36, lean: 0.10, side: 0.07, drop: 0.09 }],
    [0.13, { rx: 0.10, ry: 1.18, rz: 0.21, yaw: 1.84, pitch: 0.12, spread: 0.24, twist: 0.94, hip: 0.36, lean: 0.10, side: 0.07, drop: 0.10 }],
    [0.18, { rx: -0.08, ry: 1.06, rz: 0.42, yaw: 0.05, pitch: -0.06, spread: 0.30, twist: 0.02, hip: 0.0, lean: 0.22, drop: 0.13 }],
    [0.23, { rx: -0.31, ry: 1.06, rz: 0.28, yaw: -1.15, pitch: 0.12, spread: 0.36, twist: -0.66, hip: -0.32, lean: 0.17, side: -0.06, drop: 0.12 }],
    [0.33, { rx: -0.36, ry: 1.16, rz: 0.15, yaw: -1.62, pitch: 0.32, spread: 0.36, twist: -0.82, hip: -0.34, lean: 0.10, side: -0.06, drop: 0.09 }],
    [0.54, {}] ] }),
  move('pole', { name: 'break', from: 0.21, to: 0.31, chain: 0.50, free: 0.62, damage: 16, heavy: false, poise: 2, gap: 1.38, lunge: 1.5, side: 0, down: true, sound: 'whooshLow', keys: [
    [0.16, { rx: -0.14, ry: 1.58, rz: 0.06, yaw: -0.25, pitch: 2.25, spread: 0.40, twist: -0.36, hip: -0.12, lean: -0.24, drop: -0.01, hop: 0.02 }],
    [0.21, { rx: -0.13, ry: 1.60, rz: 0.05, yaw: -0.22, pitch: 2.38, spread: 0.40, twist: -0.38, hip: -0.12, lean: -0.28, drop: 0.0, hop: 0.05 }],
    [0.26, { rx: -0.07, ry: 1.38, rz: 0.42, yaw: -0.05, pitch: 0.95, spread: 0.40, twist: -0.05, lean: 0.15, drop: 0.06, hop: 0.04 }],
    [0.31, { rx: -0.02, ry: 1.00, rz: 0.42, yaw: 0.04, pitch: 0.40, spread: 0.40, twist: 0.16, hip: 0.08, lean: 0.56, drop: 0.20 }],
    [0.46, { rx: -0.02, ry: 0.98, rz: 0.41, yaw: 0.05, pitch: 0.34, spread: 0.40, twist: 0.18, hip: 0.08, lean: 0.58, drop: 0.21 }],
    [0.78, {}] ] }),
];
const POLE_HEAVY = move('pole', { name: 'heavy', from: 0.50, to: 0.60, chain: 0.86, free: 0.98, damage: 30, heavy: true, poise: 3, gap: 1.42, lunge: 2.3, side: 0, down: true, sound: 'whooshLow', keys: [
  [0.20, { rx: -0.36, ry: 1.00, rz: 0.04, yaw: -2.15, pitch: -0.12, spread: 0.36, twist: -0.98, hip: -0.44, lean: 0.24, side: -0.10, drop: 0.18 }],
  [0.42, { rx: -0.15, ry: 1.62, rz: 0.02, yaw: -0.30, pitch: 2.45, spread: 0.42, twist: -0.42, hip: -0.16, lean: -0.32, drop: -0.01, hop: 0.05 }],
  [0.50, { rx: -0.13, ry: 1.64, rz: 0.01, yaw: -0.22, pitch: 2.62, spread: 0.42, twist: -0.44, hip: -0.16, lean: -0.38, drop: 0.0, hop: 0.15 }],
  [0.55, { rx: -0.06, ry: 1.42, rz: 0.42, yaw: -0.04, pitch: 1.05, spread: 0.42, twist: -0.05, lean: 0.18, drop: 0.05, hop: 0.11 }],
  [0.60, { rx: 0.0, ry: 0.94, rz: 0.42, yaw: 0.05, pitch: 0.68, spread: 0.42, twist: 0.20, hip: 0.10, lean: 0.74, drop: 0.28 }],
  [0.84, { rx: 0.0, ry: 0.92, rz: 0.41, yaw: 0.06, pitch: 0.58, spread: 0.42, twist: 0.22, hip: 0.10, lean: 0.76, drop: 0.29 }],
  [1.20, {}] ] });

const BLADE: Move[] = [
  move('blade', { name: 'cut', from: 0.10, to: 0.18, chain: 0.21, free: 0.32, damage: 6, heavy: false, poise: 0.6, gap: 0.98, lunge: 1.5, side: 1, down: false, sound: 'swish', keys: [
    [0.08, { rx: -0.40, ry: 1.36, rz: 0.06, yaw: -1.6, pitch: 0.65, lx: 0.16, ly: 1.12, lz: 0.40, twist: -0.62, hip: -0.24, lean: 0.06, drop: 0.09 }],
    [0.10, { rx: -0.40, ry: 1.36, rz: 0.05, yaw: -1.7, pitch: 0.65, lx: 0.16, ly: 1.12, lz: 0.40, twist: -0.64, hip: -0.24, lean: 0.06, drop: 0.10 }],
    [0.14, { rx: -0.10, ry: 1.20, rz: 0.46, yaw: 0.0, pitch: 0.05, lx: 0.28, ly: 1.10, lz: 0.18, twist: 0.05, hip: 0.05, lean: 0.20, drop: 0.12 }],
    [0.18, { rx: 0.10, ry: 1.06, rz: 0.34, yaw: 1.35, pitch: -0.25, lx: 0.34, ly: 1.08, lz: 0.0, twist: 0.52, hip: 0.2, lean: 0.20, drop: 0.12 }],
    [0.25, { rx: 0.12, ry: 1.06, rz: 0.28, yaw: 1.7, pitch: -0.2, lx: 0.34, ly: 1.08, lz: -0.02, twist: 0.62, hip: 0.22, lean: 0.17, drop: 0.11 }],
    [0.40, {}] ] }),
  move('blade', { name: 'back cut', from: 0.09, to: 0.17, chain: 0.20, free: 0.31, damage: 6, heavy: false, poise: 0.6, gap: 0.98, lunge: 1.0, side: -1, down: false, sound: 'swish', keys: [
    [0.09, { rx: 0.12, ry: 1.24, rz: 0.26, yaw: 1.95, pitch: 0.25, lx: 0.30, ly: 1.0, lz: 0.06, twist: 0.66, hip: 0.22, lean: 0.12, drop: 0.10 }],
    [0.13, { rx: -0.12, ry: 1.18, rz: 0.46, yaw: 0.1, pitch: 0.0, lx: 0.20, ly: 1.1, lz: 0.24, twist: 0.02, lean: 0.20, drop: 0.12 }],
    [0.17, { rx: -0.40, ry: 1.12, rz: 0.24, yaw: -1.35, pitch: 0.1, lx: 0.14, ly: 1.14, lz: 0.34, twist: -0.54, hip: -0.22, lean: 0.16, drop: 0.12 }],
    [0.24, { rx: -0.44, ry: 1.18, rz: 0.14, yaw: -1.7, pitch: 0.25, lx: 0.14, ly: 1.14, lz: 0.36, twist: -0.62, hip: -0.24, lean: 0.12, drop: 0.10 }],
    [0.39, {}] ] }),
  move('blade', { name: 'thrust', from: 0.14, to: 0.22, chain: 0.32, free: 0.44, damage: 10, heavy: false, poise: 1.2, gap: 1.02, lunge: 1.9, side: 0, down: false, sound: 'swish', keys: [
    [0.11, { rx: -0.26, ry: 1.10, rz: -0.04, yaw: 0.05, pitch: 0.06, lx: 0.10, ly: 1.20, lz: 0.42, twist: -0.80, hip: -0.32, lean: 0.10, drop: 0.14 }],
    [0.14, { rx: -0.26, ry: 1.10, rz: -0.06, yaw: 0.05, pitch: 0.06, lx: 0.10, ly: 1.20, lz: 0.42, twist: -0.84, hip: -0.34, lean: 0.10, drop: 0.15 }],
    [0.19, { rx: -0.06, ry: 1.24, rz: 0.49, yaw: 0.0, pitch: 0.02, lx: 0.32, ly: 1.06, lz: -0.06, twist: 0.46, hip: 0.18, lean: 0.30, drop: 0.17 }],
    [0.32, { rx: -0.06, ry: 1.23, rz: 0.48, yaw: 0.0, pitch: 0.0, lx: 0.32, ly: 1.06, lz: -0.06, twist: 0.46, hip: 0.18, lean: 0.31, drop: 0.17 }],
    [0.54, {}] ] }),
];
const BLADE_HEAVY = move('blade', { name: 'pry', from: 0.50, to: 0.58, chain: 0.78, free: 0.88, damage: 23, heavy: true, poise: 2.4, gap: 0.95, lunge: 2.4, side: 0, down: true, sound: 'whoosh', keys: [
  [0.24, { rx: -0.34, ry: 1.02, rz: -0.02, yaw: 0.3, pitch: -0.5, lx: 0.14, ly: 1.18, lz: 0.40, twist: -0.85, hip: -0.36, lean: 0.24, drop: 0.20 }],
  [0.43, { rx: -0.16, ry: 1.70, rz: 0.10, yaw: 0.0, pitch: -0.35, lx: 0.14, ly: 1.44, lz: 0.40, twist: -0.42, hip: -0.14, lean: -0.24, drop: 0.0, hop: 0.08 }],
  [0.50, { rx: -0.15, ry: 1.72, rz: 0.08, yaw: 0.0, pitch: -0.30, lx: 0.14, ly: 1.46, lz: 0.40, twist: -0.44, hip: -0.14, lean: -0.30, drop: 0.0, hop: 0.18 }],
  [0.58, { rx: -0.03, ry: 1.10, rz: 0.44, yaw: 0.05, pitch: -0.10, lx: 0.12, ly: 1.08, lz: 0.38, twist: 0.20, hip: 0.08, lean: 0.56, drop: 0.22 }],
  [0.76, { rx: -0.03, ry: 1.09, rz: 0.44, yaw: 0.05, pitch: -0.25, lx: 0.12, ly: 1.08, lz: 0.38, twist: 0.20, hip: 0.08, lean: 0.58, drop: 0.23 }],
  [1.04, {}] ] });

export const MOVES: Record<WeaponName, { light: Move[]; heavy: Move }> = { pole: { light: POLE, heavy: POLE_HEAVY }, blade: { light: BLADE, heavy: BLADE_HEAVY } };
/** How far beyond the right hand each weapon reaches. */
export const LENGTH: Record<WeaponName, number> = { pole: 1.02, blade: 0.56 };
