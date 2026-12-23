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
  tileback: { name: 'Tileback', full: 105, scale: SCALE, way: 'maul', bones: {}, hide: [1, 1, 1], tile: [1, 1, 1], hurt: 0.62, quick: 1, poise: 4.2, radius: 0.52 },
  // The Setter is an old one: harder, quicker, and it does not stop at one blow.
  setter: { name: 'The Setter', full: 200, scale: SCALE, way: 'maul', bones: { Shell: 1.12 }, hide: [0.82, 0.80, 0.86], tile: [1.25, 1.05, 0.62], hurt: 0.72, quick: 1.04, poise: 5.5, radius: 0.55, fierce: true },
  // Young ones, big in the head, with a tile or two to their name. They come at her knees.
  chipling: { name: 'Chipling', full: 24, scale: SCALE * 0.60, way: 'chip', bones: { Head: 1.34, Jaw: 1.34, FinL: 1.5, FinR: 1.5, Shell: 0.80, Weapon: NONE, HandL: 1.2, FingL: 1.2, TipL: 1.2, ThumbL: 1.2 }, hide: [1.55, 1.28, 1.0], tile: [1.75, 0.80, 0.55], hurt: 0.32, quick: 1.55, poise: 0.5, radius: 0.28 },
  // Has thrown its pipe away and most of its back: it pulls the tiles off one by one.
  slinger: { name: 'Slinger', full: 46, scale: SCALE * 0.88, way: 'sling', bones: { Head: 0.94, Weapon: NONE, Shell: 1.10 }, hide: [0.62, 0.98, 1.02], tile: [1.5, 1.15, 0.55], hurt: 0.50, quick: 1.15, poise: 1.6, radius: 0.42 },
};
