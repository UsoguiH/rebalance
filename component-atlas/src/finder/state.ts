import * as THREE from "three";
import { CONFIG } from "./config";
import type { Item } from "../types";

export const rigState = {
  target: new THREE.Vector3(0, 2, 0),
  current: new THREE.Vector3(0, 2, 0),
  velocity: new THREE.Vector3(0, 0, 0),
  zoom: CONFIG.zoomOut,
  isDragging: false,
  activeId: null as number | null,
  // read by the live overlay
  camZ: CONFIG.zoomOut,
  activeDims: { w: 1, h: 1 },
};

export function resetRig() {
  rigState.target.set(0, 2, 0);
  rigState.current.set(0, 2, 0);
  rigState.velocity.set(0, 0, 0);
  rigState.zoom = CONFIG.zoomOut;
  rigState.isDragging = false;
  rigState.activeId = null;
}

export const calculateGridDimensions = (count: number) => {
  const rows = Math.ceil(count / CONFIG.gridCols);
  const spacing = CONFIG.itemSize + CONFIG.gap;
  return { width: CONFIG.gridCols * spacing, height: rows * spacing };
};

/** "all" or a tag: the chip filter inside a collection. */
export const matchesFilter = (item: Item, filter: string) => filter === "all" || item.tags.includes(filter);

export type Tile = Item & {
  index: number;
  randomDelay: number;
  basePos: { x: number; y: number };
  matchesFilter: boolean;
};
