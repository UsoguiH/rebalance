import { Rng } from '../assets/rng';
import type { RoomId } from './plan';

/** One room on the plan of a run: how deep it lies, on which side, where its gate leads and where its hatch does. */
export interface Spot { id: RoomId; col: number; row: number; on: RoomId | null; aside: RoomId | null }
export type Web = Map<RoomId, Spot>;
/** By which of a room's openings she arrives. */
export type Port = 'door' | 'gate' | 'hatch';

/**
 * The plan of one run. The hall is first, the workshop and the drain last; between them lie three storeys of two rooms.
 * A gate goes straight on, a hatch crosses over, and on the lowest storey the two hatches meet, so that every room can be seen by
 * someone who is willing to spend the tide on it.
 */
export function weave(seed: number): Web {
  const r = new Rng(seed), flip = <T>(a: T, b: T): [T, T] => (r.chance(0.5) ? [a, b] : [b, a]);
  // What listens is met by daylight before it is met in the dark, and nobody rests before there is something to rest from.
  const [near, later] = flip<RoomId>('cloak', 'boiler'), wet: RoomId[] = ['cistern', 'plunge', 'linen'], pick = wet.splice(r.i(0, 2), 1)[0]!, rows: [RoomId, RoomId][] = [flip<RoomId>('long', near), flip<RoomId>(later, pick), flip<RoomId>(wet[0]!, wet[1]!)], web: Web = new Map();
  web.set('hall', { id: 'hall', col: 0, row: 0.5, on: rows[0]![0], aside: rows[0]![1] });
  rows.forEach((pair, i) => pair.forEach((id, j) => { const next = rows[i + 1]; web.set(id, { id, col: i + 1, row: j, on: next ? next[j]! : 'works', aside: next ? next[1 - j]! : pair[1 - j]! }); }));
  web.set('works', { id: 'works', col: 4, row: 0.5, on: 'drain', aside: null }); web.set('drain', { id: 'drain', col: 5, row: 0.5, on: null, aside: null }); return web;
}
/** The openings between two rooms, each once. */
export function links(web: Web): [RoomId, RoomId][] { const out: [RoomId, RoomId][] = []; for (const s of web.values()) for (const to of [s.on, s.aside]) if (to && !out.some(([a, b]) => (a === s.id && b === to) || (a === to && b === s.id))) out.push([s.id, to]); return out; }
/** Fewest openings from one room to another by way of rooms that `free` allows; -1 if there is none. */
export function hops(web: Web, from: RoomId, to: RoomId, free: (id: RoomId) => boolean): number {
  const L = links(web), at = new Map<RoomId, number>([[from, 0]]), line: RoomId[] = [from]; while (line.length) { const id = line.shift()!; if (id === to) return at.get(id)!; for (const [a, b] of L) { const n = a === id ? b : b === id ? a : null; if (n && !at.has(n) && (n === to || free(n))) { at.set(n, at.get(id)! + 1); line.push(n); } } } return -1;
}
