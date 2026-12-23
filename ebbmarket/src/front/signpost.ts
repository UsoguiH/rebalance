/** The signpost at Oda's door is the main menu. This is where it stands, what is on it, and where the lens stands to read it. */
export type Way = 'play' | 'marrow' | 'map' | 'oda' | 'settings';
export interface Board { id: Way; name: string; tell: string; /** Middle of the board above the ground, and sideways from the post. */ y: number; x: number; /** Length to the shoulder of the arrow, height, and which way it points. */ w: number; h: number; to: 1 | -1; tilt: number; turn: number; fg: string; bg: string }
export const BOARDS: Board[] = [
  { id: 'play', name: 'PLAY', tell: 'Into the street', y: 3.64, x: 0.02, w: 1.36, h: 0.33, to: 1, tilt: 0.022, turn: 0.05, fg: '#f0e0bb', bg: '#93331f' },
  { id: 'marrow', name: 'OLD MARROW', tell: 'Down into the great beast, pole in hand', y: 3.28, x: 0.05, w: 1.42, h: 0.30, to: -1, tilt: 0.018, turn: 0.04, fg: '#e6dfc4', bg: '#1f5550' },
  { id: 'map', name: 'MAP', tell: 'Go straight to a place you know', y: 2.945, x: -0.06, w: 1.12, h: 0.30, to: 1, tilt: -0.026, turn: -0.03, fg: '#33231a', bg: '#c9a562' },
  { id: 'oda', name: 'ODA VENN', tell: 'A closer look at her', y: 2.61, x: 0.02, w: 1.32, h: 0.30, to: -1, tilt: -0.012, turn: 0.05, fg: '#e8c47c', bg: '#3c4a2c' },
  { id: 'settings', name: 'SETTINGS', tell: 'Sound, picture and controls', y: 2.28, x: 0.0, w: 1.28, h: 0.28, to: 1, tilt: 0.030, turn: -0.04, fg: '#dfd3ba', bg: '#352c2a' },
];
export const TITLE = { y: 4.08, w: 1.86, h: 0.42 };
/** Street places: the post, and Oda reading it. */
export const POST = { s: 2.5, t: -0.12 }, READER = { s: 1.62, t: 0.70, turn: 0.42 };
/** Where the lantern runs, sideways and out from the post. */
export const LINE = { x: -0.93, z: 0.30, top: 4.44 };

type P3 = [number, number, number];
/** A place to stand and look from, in metres from the foot of the post: right, up, and toward the lens. */
export interface Pose { eye: P3; at: P3; /** Tangent of half the view, upright, and the least it may be across. */ up: number; across: number }
const TALL: Pose = { eye: [0.22, 1.72, 4.15], at: [0.115, 2.20, 0], up: 0.60, across: 0.31 };
const WIDE: Pose = { eye: [0.92, 1.80, 3.80], at: [0.84, 2.52, 0], up: 0.60, across: 0.52 };
export const upright = (aspect: number) => aspect < 0.82;
export const pose = (aspect: number): Pose => (upright(aspect) ? TALL : WIDE);
export const half = (p: Pose, aspect: number) => Math.max(p.up, p.across / aspect);

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: P3): P3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Where each board lands on a screen of this shape: left, top, width, height, each 0 to 1. Known before anything has been drawn. */
export function boxes(aspect: number): [number, number, number, number][] {
  const p = pose(aspect), k = half(p, aspect), f = unit(sub(p.at, p.eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f);
  return BOARDS.map((b) => {
    const xs: number[] = [], ys: number[] = [], tip = b.w / 2 + b.h * 0.55;
    for (const x of [b.to > 0 ? -b.w / 2 : -tip, b.to > 0 ? tip : b.w / 2]) for (const y of [-0.5, 0.5]) { const d = sub([b.x + x, b.y + x * b.tilt + y * b.h, 0.1], p.eye), z = dot(d, f) * k; xs.push(0.5 + dot(d, r) / z / aspect / 2); ys.push(0.5 - dot(d, u) / z / 2); }
    const l = Math.min(...xs), t = Math.min(...ys); return [l, t, Math.max(...xs) - l, Math.max(...ys) - t];
  });
}
