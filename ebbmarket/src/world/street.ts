import { Matrix4 } from 'three';

/** The street runs from s = -14 (behind the start) to s = 92. The first 30 m are the close-up set. */
export const S_MIN = -14;
export const S_MAX = 92;
/** Half width from the centre line to the right-hand facades, and to the parapet over the basin. */
export const RIGHT = 3.75;
export const LEFT = 6.4;
export const KERB = 2.72;
export const BASIN_Y = -13;

/** Centre line: straight at first, then a long bend to the left that stacks the facades into view. */
export function centre(s: number): number {
  const t = Math.max(0, s - 12);
  return -0.0026 * t * t;
}
function slope(s: number): number { return -0.0052 * Math.max(0, s - 12); }

/** Street coordinates to world: s along, t across (right positive). */
export function toWorld(s: number, t: number): [number, number] {
  const k = slope(s), l = Math.hypot(1, k);
  return [centre(s) + t / l, -s + (t * k) / l];
}
export function headingAt(s: number): number { return Math.atan(-slope(s)); }

/** Frame at (s,t,y): local -Z points down the street, +X to the right. */
export function frame(s: number, t = 0, y = 0, turn = 0): Matrix4 {
  const [x, z] = toWorld(s, t);
  return new Matrix4().makeRotationY(headingAt(s) + turn).setPosition(x, y, z);
}
/** Frame for a facade: +Z faces the street, X runs along it. */
export function facadeFrame(s: number, side: 1 | -1, t: number, y = 0): Matrix4 {
  return frame(s, side * t, y, side > 0 ? -Math.PI / 2 : Math.PI / 2);
}

const n1 = (s: number, t: number) => Math.sin(s * 1.31 + t * 0.7) * 0.5 + Math.sin(s * 0.57 - t * 1.9 + 1.7) * 0.5;
/** Where wheels have run: two wandering lines either side of the crown. */
export function rut(s: number, t: number): number {
  const w = 0.22 * Math.sin(s * 0.21) + 0.12 * Math.sin(s * 0.53 + 1);
  const d = Math.min(Math.abs(t - w - 0.78), Math.abs(t - w + 0.78), Math.abs(t - w * 0.4 - 1.55) * 1.4);
  return Math.exp(-(d * d) / 0.022);
}
/** Low spots that hold water. */
const POOLS: [number, number, number, number][] = [[3.4, -1.2, 1.5, 0.55], [8.2, 0.9, 1.9, 0.5], [11.6, -2.4, 1.7, 0.9], [15.4, 0.2, 1.3, 0.6], [21.5, -1.0, 2.6, 0.8], [27.0, 1.1, 1.6, 0.55], [34, -1.5, 3, 1], [44, 0.5, 3, 0.9], [-4.5, 0.4, 1.6, 0.6]];
export function pool(s: number, t: number): number {
  let m = 0;
  for (const [ps, pt, a, b] of POOLS) m = Math.max(m, 1 - Math.hypot((s - ps + 0.25 * Math.sin(t * 3)) / a, (t - pt + 0.14 * Math.sin(s * 2.7)) / b));
  return Math.max(0, m);
}
export function groundHeight(s: number, t: number): number {
  const c = 0.055 * (1 - Math.min(1, (t / 3) ** 2));
  return c + 0.016 * n1(s, t) + 0.010 * Math.sin(s * 3.1 + t * 2.3) - 0.034 * rut(s, t) - 0.045 * Math.min(1, pool(s, t) * 1.6);
}
/** Height a prop should stand at, including the raised walk on the right and the quay slabs on the left. */
export function standHeight(s: number, t: number): number {
  if (t > KERB) return 0.13;
  if (t < -3.35) return 0.07;
  return groundHeight(s, t) - 0.012;
}
