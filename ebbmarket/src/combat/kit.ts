import { clamp } from '../player/motion';
import { CH, GUARD, type Ch, type WeaponName } from './moves';
import { Track, type Key } from './keys';

export type ItemId = 'tonic' | 'stone' | 'flash';
/** What hangs on her belt. A whetstone does not wear out. */
export const ITEMS: Record<ItemId, { name: string; most: number; tell: string }> = {
  tonic: { name: 'Tonic', most: 3, tell: 'Gives back half her health' }, stone: { name: 'Whetstone', most: Infinity, tell: 'Puts the edge back on' }, flash: { name: 'Flash pearl', most: 2, tell: 'Blinds whatever is near' },
};
/** What can be to hand. The tonic has a place of its own. */
export const ORDER: ItemId[] = ['stone', 'flash'];

/** How an edge looks and cuts, best first: it holds this colour down to `from`. */
export const EDGES = [
  { from: 0.72, colour: '#7fc4d6', cut: 1.12 }, { from: 0.38, colour: '#8fb84e', cut: 1.0 }, { from: 0.16, colour: '#e0b040', cut: 0.88 }, { from: 0, colour: '#c4492f', cut: 0.72 },
] as const;
export const edgeOf = (v: number) => EDGES.find((e) => v >= e.from) ?? EDGES[3];
export const DODGE = 20, STAMINA = 100;

/** Breath, edges and belt: what runs out in a fight and how it comes back. */
export class Kit {
  stamina = STAMINA; /** Out of breath until some of it is back. */ spent = false; readonly edge: Record<WeaponName, number> = { pole: 1, blade: 1 }; readonly belt: Record<'tonic' | 'flash', number> = { tonic: 3, flash: 2 }; at = 0; /** Health still to come from a tonic. */ mend = 0; private wait = 0;
  get item(): ItemId { return ORDER[this.at]!; }
  count(i: ItemId) { return i === 'stone' ? Infinity : this.belt[i]; }
  step(d: number) { this.at = (this.at + d + ORDER.length) % ORDER.length; return this.item; }
  choose(i: ItemId) { const k = ORDER.indexOf(i); if (k >= 0) this.at = k; }
  /** All of it, as at the start of a hunt. */
  fill() { this.stamina = STAMINA; this.spent = false; this.edge.pole = this.edge.blade = 1; this.belt.tonic = ITEMS.tonic.most; this.belt.flash = ITEMS.flash.most; this.mend = 0; this.at = 0; }
  spend(n: number) { this.stamina = Math.max(0, this.stamina - n); this.wait = 0.45; if (this.stamina <= 0) this.spent = true; }
  /** Enough breath for a dodge? The last of it is always good for one more. */
  get ready() { return !this.spent && this.stamina > 1; }
  breathe(dt: number, running: boolean) { if (running) { this.stamina = Math.max(0, this.stamina - 9 * dt); this.wait = 0.45; if (this.stamina <= 0) this.spent = true; return; } if ((this.wait -= dt) > 0) return; this.stamina = Math.min(STAMINA, this.stamina + (this.spent ? 24 : 32) * dt); if (this.stamina > 30) this.spent = false; }
  /** A blow has worn the edge; stone and shell wear it more. */
  wear(w: WeaponName, heavy: boolean, hard: boolean) { this.edge[w] = clamp(this.edge[w] - (w === 'pole' ? 0.0085 : 0.0062) * (heavy ? 1.8 : 1) * (hard ? 2 : 1)); }
}

/** Something she does with her hands that is not a blow: she stands still for it, and a dodge breaks it off. */
export interface Chore { name: 'drink' | 'whet' | 'throw' | 'carve'; track: Track<Ch>; end: number; /** When it takes effect. */ at: number; tool: WeaponName; sounds: [number, string, number][] }
const chore = (name: Chore['name'], at: number, tool: WeaponName, sounds: Chore['sounds'], keys: Key<Ch>[]): Chore => { const track = new Track(CH, GUARD[tool], keys); return { name, track, end: track.end, at, tool, sounds }; };
const STROKE: Partial<Record<Ch, number>> = { rx: -0.06, ry: 1.00, rz: 0.40, yaw: 1.35, pitch: 0.12, twist: 0.10, hip: 0.05, lean: 0.34, drop: 0.16 };
const CUT: Partial<Record<Ch, number>> = { rx: -0.10, rz: 0.46, yaw: 0.25, pitch: -1.05, lx: 0.16, ly: 0.80, lz: 0.44, hip: 0, side: 0.02, drop: 0.40 };
export const CHORES = {
  drink: chore('drink', 0.95, 'blade', [[0.30, 'cork', 1], [0.62, 'gulp', 1], [0.86, 'gulp', 0.8]], [
    [0.26, { rx: -0.24, ry: 0.86, rz: 0.16, pitch: -0.4, lx: 0.16, ly: 1.02, lz: 0.30, twist: 0.05, lean: 0.10, drop: 0.03 }],
    [0.52, { rx: -0.26, ry: 0.84, rz: 0.14, pitch: -0.5, lx: 0.02, ly: 1.44, lz: 0.20, twist: 0.12, lean: -0.10, drop: 0.0 }],
    [0.98, { rx: -0.26, ry: 0.84, rz: 0.14, pitch: -0.5, lx: 0.0, ly: 1.50, lz: 0.18, twist: 0.14, lean: -0.20, drop: -0.01 }],
    [1.38, {}] ]),
  whet: chore('whet', 1.45, 'blade', [[0.40, 'whet', 1], [0.86, 'whet', 1], [1.32, 'whet', 1.2]], [
    [0.30, { ...STROKE, lx: 0.02, ly: 1.03, lz: 0.44 }], [0.54, { ...STROKE, lx: 0.26, ly: 1.08, lz: 0.42 }], [0.76, { ...STROKE, lx: 0.02, ly: 1.03, lz: 0.44 }], [1.00, { ...STROKE, lx: 0.26, ly: 1.08, lz: 0.42 }], [1.22, { ...STROKE, lx: 0.02, ly: 1.03, lz: 0.44 }], [1.48, { ...STROKE, lx: 0.30, ly: 1.12, lz: 0.40, lean: 0.24 }], [1.85, {}] ]),
  throw: chore('throw', 0.40, 'blade', [[0.30, 'swish', 1]], [
    [0.26, { rx: -0.22, ry: 0.98, rz: 0.24, lx: 0.34, ly: 1.42, lz: -0.10, twist: 0.62, hip: 0.24, lean: -0.12, drop: 0.06 }],
    [0.42, { rx: -0.26, ry: 1.00, rz: 0.10, lx: 0.02, ly: 1.24, lz: 0.50, twist: -0.40, hip: -0.16, lean: 0.24, drop: 0.12 }], [0.78, {}] ]),
  carve: chore('carve', 1.05, 'blade', [[0.38, 'carve', 1], [0.72, 'carve', 1.1], [1.02, 'carve', 0.9]], [
    [0.28, { ...CUT, ry: 0.92, twist: -0.20, lean: 0.62 }], [0.44, { ...CUT, ry: 0.80, rz: 0.36, twist: 0.10, lean: 0.74 }], [0.60, { ...CUT, ry: 0.92, twist: -0.18, lean: 0.64 }], [0.78, { ...CUT, ry: 0.79, rz: 0.36, twist: 0.12, lean: 0.75 }], [0.92, { ...CUT, ry: 0.90, twist: -0.10, lean: 0.64 }], [1.08, { ...CUT, ry: 0.84, rz: 0.28, twist: 0.24, lean: 0.56, drop: 0.34 }], [1.45, {}] ]),
} as const;
