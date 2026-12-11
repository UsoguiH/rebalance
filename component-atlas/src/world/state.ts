import { useSyncExternalStore } from "react";
import type { Node } from "./layout";

export type Dir = "up" | "down" | "left" | "right";

export interface WorldState {
  mode: "walk" | "orbit";
  node: Node;
  moving: boolean;
  /** Camera is mid "switch" (sky jump between places). */
  switching: boolean;
  /** Warehouse currently rising out of the ground. */
  rising: string | null;
  /** Hidden until its rise starts. */
  pending: string | null;
  flash: { words: string[]; key: number } | null;
  query: string;
  /** Search results, computed once by the HUD and read by the scene. */
  hitIds: Set<string> | null;
  hitRooms: Map<string, number> | null;
  hover: { id: string; x: number; y: number } | null;
  /** White-out while walking through a door. */
  doorFade: boolean;
}

let s: WorldState = {
  mode: "walk",
  node: { kind: "junction", j: 0 },
  moving: false,
  switching: false,
  rising: null,
  pending: null,
  flash: null,
  query: "",
  hitIds: null,
  hitRooms: null,
  hover: null,
  doorFade: false,
};

const ls = new Set<() => void>();
export function setWorld(p: Partial<WorldState>) {
  s = { ...s, ...p };
  ls.forEach((l) => l());
}
export const getWorld = () => s;
export function useWorld<T>(sel: (w: WorldState) => T): T {
  return useSyncExternalStore(
    (l) => {
      ls.add(l);
      return () => ls.delete(l);
    },
    () => sel(s),
  );
}

let flashKey = 0;
export const flash = (words: string[]) => setWorld({ flash: { words, key: ++flashKey } });

// The 3D scene registers its camera director here; the HUD and shortcuts call these.
export interface Commands {
  move: (d: Dir) => void;
  toggleMap: (to?: "walk" | "orbit") => void;
  /** Sky-jump to a warehouse. With build, it rises out of the ground first. */
  dive: (id: string, opts?: { build?: boolean }) => void;
}
export const world: Commands = {
  move: () => {},
  toggleMap: () => {},
  dive: () => {},
};
export const registerCommands = (c: Commands) => Object.assign(world, c);
