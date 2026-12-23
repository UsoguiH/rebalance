export type Pt = readonly [number, number];
/** The one mapping between two planes that takes four points to four others. Column by column, as a shader wants it. */
export function plane(from: readonly Pt[], to: readonly Pt[]): number[] {
  const a: number[][] = []; for (let i = 0; i < 4; i++) { const [x, y] = from[i]!, [u, v] = to[i]!; a.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
  for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(a[r]![c]!) > Math.abs(a[p]![c]!)) p = r; [a[c], a[p]] = [a[p]!, a[c]!]; for (let r = 0; r < 8; r++) if (r !== c) { const k = a[r]![c]! / a[c]![c]!; for (let j = c; j < 9; j++) a[r]![j]! -= k * a[c]![j]!; } }
  const h = a.map((r, i) => r[8]! / r[i]!); return [h[0]!, h[3]!, h[6]!, h[1]!, h[4]!, h[7]!, h[2]!, h[5]!, 1];
}
export function through(m: readonly number[], x: number, y: number): [number, number] { const w = m[2]! * x + m[5]! * y + m[8]!; return [(m[0]! * x + m[3]! * y + m[6]!) / w, (m[1]! * x + m[4]! * y + m[7]!) / w]; }
export const quad = (n: readonly number[]): Pt[] => [0, 1, 2, 3].map((i) => [n[i * 2]!, n[i * 2 + 1]!] as const);
/** A steady picture stutters when time itself is held: the same value for a few frames, then a jump. */
export const held = (t: number, fps: number) => Math.floor(t * fps) / fps;
export const dice = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
