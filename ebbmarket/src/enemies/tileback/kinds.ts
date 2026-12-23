import { SCALE } from './model';

export type Way = 'maul' | 'chip' | 'sling';
/** One sculpt, three lives: how big, which parts are larger or missing, what colour, how hard and how it fights. */
export interface Kind {
  name: string; full: number; scale: number; way: Way;
  /** Bones drawn larger or smaller than sculpted. */
  bones: Record<string, number>;
  hide: [number, number, number]; tile: [number, number, number];
  /** Of what its blows do, and of how fast it moves. */
  hurt: number; quick: number; /** How much shoving about it takes before it reels. */ poise: number; radius: number; fierce?: boolean;
}
const NONE = 0.001;
export const KINDS: Record<'tileback' | 'setter' | 'chipling' | 'slinger', Kind> = {
  tileback: { name: 'Tileback', full: 140, scale: SCALE, way: 'maul', bones: {}, hide: [1, 1, 1], tile: [1, 1, 1], hurt: 0.62, quick: 1, poise: 4.2, radius: 0.52 },
  // The Setter is an old one: harder, quicker, and it does not stop at one blow.
  setter: { name: 'The Setter', full: 230, scale: SCALE, way: 'maul', bones: { Shell: 1.12 }, hide: [0.82, 0.80, 0.86], tile: [1.25, 1.05, 0.62], hurt: 0.72, quick: 1.04, poise: 5.5, radius: 0.55, fierce: true },
  // Young ones, big in the head, with a tile or two to their name. They come at her knees.
  chipling: { name: 'Chipling', full: 24, scale: SCALE * 0.60, way: 'chip', bones: { Head: 1.34, Jaw: 1.34, FinL: 1.5, FinR: 1.5, Shell: 0.80, Weapon: NONE, HandL: 1.2, FingL: 1.2, TipL: 1.2, ThumbL: 1.2 }, hide: [1.55, 1.28, 1.0], tile: [1.75, 0.80, 0.55], hurt: 0.32, quick: 1.55, poise: 0.5, radius: 0.28 },
  // (No two of a brood are alike: see BROOD.)
  // Has thrown its pipe away and most of its back: it pulls the tiles off one by one.
  slinger: { name: 'Slinger', full: 46, scale: SCALE * 0.88, way: 'sling', bones: { Head: 0.94, Weapon: NONE, Shell: 1.10 }, hide: [0.62, 0.98, 1.02], tile: [1.5, 1.15, 0.55], hurt: 0.50, quick: 1.15, poise: 1.6, radius: 0.42 },
};

/** What tells the young ones apart: size, head, shell, a fin bitten off, and whose tiles they have been stealing. */
const BROOD: { scale: number; bones: Record<string, number>; hide: Kind['hide']; tile: Kind['tile'] }[] = [
  { scale: 1, bones: {}, hide: [1.55, 1.28, 1.0], tile: [1.75, 0.80, 0.55] },
  { scale: 0.90, bones: { Head: 1.44, Jaw: 1.44, FinL: NONE, Shell: 0.66 }, hide: [0.95, 1.35, 1.30], tile: [0.50, 1.25, 1.30] },
  { scale: 1.10, bones: { Head: 1.18, Jaw: 1.30, Shell: 1.12, FinL: 1.2, FinR: 1.2 }, hide: [1.30, 1.12, 0.70], tile: [1.85, 1.35, 0.42] },
  { scale: 0.96, bones: { Head: 1.30, Jaw: 1.30, FinR: NONE, FinL: 1.9, Shell: 0.92 }, hide: [1.75, 1.60, 1.50], tile: [1.95, 1.85, 1.55] },
];
export function born(kind: Kind, seed: number): Kind { if (kind.way !== 'chip') return kind; const q = BROOD[Math.floor(Math.abs(seed) / 31) % BROOD.length]!; return { ...kind, scale: kind.scale * q.scale, bones: { ...kind.bones, ...q.bones }, hide: q.hide, tile: q.tile }; }
