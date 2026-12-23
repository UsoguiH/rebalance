/** Indices into the material texture array. Every opaque surface in the game picks one of these. */
export const L = {
  plaster: 0,
  brick: 1,
  planks: 2,
  beam: 3,
  paint: 4,
  corrugated: 5,
  canvas: 6,
  stone: 7,
  dirt: 8,
  cobble: 9,
  tile: 10,
  rope: 11,
  wicker: 12,
  ceramic: 13,
  organic: 14,
  brass: 15,
  iron: 16,
  glass: 17,
  mud: 18,
  straw: 19,
  paintwood: 20,
  knit: 21,
  waxed: 22,
  /** What the inside of the great beast is made of: old bone, crusted rock, shell sand, coral, and hide gone to leather. */
  bone: 23,
  reef: 24,
  sand: 25,
  coral: 26,
  hide: 27,
  /** Not a texture: painted lettering from the sign atlas, blended over the base layer. */
  sign: 31,
} as const;
export type Layer = (typeof L)[keyof typeof L];

/** Metres covered by one repeat of each layer. */
export const TILE_METRES = [3.2, 1.5, 1.8, 1.1, 1.7, 1.52, 0.9, 2.4, 2.7, 2.2, 1.8, 0.16, 0.5, 0.8, 0.6, 0.7, 0.9, 1.1, 5.0, 0.7, 1.1, 0.17, 0.7, 1.35, 2.7, 3.1, 0.3375, 1.35];
export const LAYER_COUNT = TILE_METRES.length;
export const LAYER_NAMES = Object.keys(L).filter((k) => k !== 'sign');
