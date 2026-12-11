import * as THREE from "three";
import { CONFIG } from "./config";
import type { Item } from "../types";

/** Where the shelf rests when zoomed out (the demo used 2; the globe sits centred). */
export const REST_Y = 0.6;

export const rigState = {
  target: new THREE.Vector3(0, REST_Y, 0),
  current: new THREE.Vector3(0, REST_Y, 0),
  velocity: new THREE.Vector3(0, 0, 0),
  zoom: CONFIG.zoomOut,
  isDragging: false,
  activeId: null as number | null,
  // read by the live overlay
  camZ: CONFIG.zoomOut,
  activeDims: { w: 1, h: 1 },
  /** Zoom by a factor around the middle of the screen (the Rig fills this in). */
  zoomBy: (_f: number) => {},
};

export function resetRig() {
  rigState.target.set(0, REST_Y, 0);
  rigState.current.set(0, REST_Y, 0);
  rigState.velocity.set(0, 0, 0);
  rigState.zoom = CONFIG.zoomOut;
  rigState.isDragging = false;
  rigState.activeId = null;
}

/** Columns for a shelf: big shelves use the demo's 8; small ones go squarer so the globe reads as a circle. */
export const colsFor = (n: number) => Math.max(3, Math.min(CONFIG.gridCols, Math.round(Math.sqrt(n * 1.35))));

export const calculateGridDimensions = (count: number, cols = colsFor(count)) => {
  const rows = Math.ceil(count / cols);
  const spacing = CONFIG.itemSize + CONFIG.gap;
  return { width: cols * spacing, height: rows * spacing };
};

/** What a shelf holds: a component, or something dressed as one (a warehouse, the "new" tile). */
export type Card = Item & {
  /** Second caption line under the picture; defaults to the tags. */
  caption?: string;
  /** Shown whatever chip is picked. */
  always?: boolean;
  /** Name pill always visible under the picture (warehouses), not only when focused. */
  label?: boolean;
  /** A warehouse tile on the home shelf points at its warehouse. */
  roomRef?: string;
};

/** "all" or a tag: the chip filter inside a collection. */
export const matchesFilter = (item: Card, filter: string) => filter === "all" || !!item.always || item.tags.includes(filter);

export type Tile = Card & {
  index: number;
  randomDelay: number;
  basePos: { x: number; y: number };
  matchesFilter: boolean;
};
