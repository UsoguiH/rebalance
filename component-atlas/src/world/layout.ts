import { LOBBY, LOBBY_ID } from "../rooms";
import type { Room } from "../types";

// The world is one long avenue running away from you (-z).
// Every crossroads has a warehouse on the left and one on the right:
// ↑ walks to the next crossroads, ← / → walk up to a warehouse door, ↑ again walks inside.

export const BUILD_ID = "__build";
export const SPACING = 18; // distance between crossroads
export const LOT_X = 11; // warehouse centre, sideways from the avenue
export const WH_W = 8; // warehouse size along x (towards the avenue)
export const WH_D = 11; // along z
export const WH_H = 6;
export const EYE = 1.7;

export interface Lot {
  id: string; // room id, LOBBY_ID or BUILD_ID
  room: Room;
  junction: number;
  side: -1 | 1; // -1 left, +1 right
  x: number; // warehouse centre
  z: number;
  facadeX: number; // x of the wall with the door
  doorStandX: number; // where you stand to read the sign
}

export function buildLots(rooms: Room[]): Lot[] {
  const build: Room = { id: BUILD_ID, name: "Build a warehouse", icon: "plus", color: "#ff2a3d", district: "", keywords: [], viewport: "desktop" };
  const order: Room[] = [LOBBY, ...rooms, build];
  return order.map((room, k) => {
    const junction = Math.floor(k / 2);
    const side = (k % 2 === 0 ? -1 : 1) as -1 | 1;
    const z = -junction * SPACING;
    return {
      id: room.id === LOBBY_ID ? LOBBY_ID : room.id,
      room,
      junction,
      side,
      x: side * LOT_X,
      z,
      facadeX: side * (LOT_X - WH_W / 2),
      doorStandX: side * 0.4, // far enough back to read the whole facade
    };
  });
}

export const junctionCount = (lots: Lot[]) => lots[lots.length - 1].junction + 1;

export type Node = { kind: "junction"; j: number } | { kind: "door"; id: string };

/** Yaw 0 looks down the avenue (-z). Positive yaw turns left. */
export const yawToward = (side: -1 | 1) => (-side * Math.PI) / 2;

export interface FpPose {
  x: number;
  z: number;
  yaw: number;
}

export function poseOf(node: Node, lots: Lot[]): FpPose {
  if (node.kind === "junction") return { x: 0, z: -node.j * SPACING, yaw: 0 };
  const lot = lots.find((l) => l.id === node.id) ?? lots[0];
  return { x: lot.doorStandX, z: lot.z, yaw: yawToward(lot.side) };
}

export function lotAt(lots: Lot[], j: number, side: -1 | 1) {
  return lots.find((l) => l.junction === j && l.side === side);
}

export interface Moves {
  up?: Node | "enter";
  down?: Node;
  left?: Node;
  right?: Node;
}

/** What each arrow does from where you stand. */
export function movesFrom(node: Node, lots: Lot[]): Moves {
  const last = junctionCount(lots) - 1;
  if (node.kind === "junction") {
    const l = lotAt(lots, node.j, -1);
    const r = lotAt(lots, node.j, 1);
    return {
      up: node.j < last ? { kind: "junction", j: node.j + 1 } : undefined,
      down: node.j > 0 ? { kind: "junction", j: node.j - 1 } : undefined,
      left: l ? { kind: "door", id: l.id } : undefined,
      right: r ? { kind: "door", id: r.id } : undefined,
    };
  }
  const lot = lots.find((l) => l.id === node.id);
  if (!lot) return {};
  // Facing a warehouse: ↑ goes in, ↓ steps back to the crossroads, and ← / → walk
  // along the street (relative to where you look) to the neighbouring crossroads.
  const prev: Node | undefined = lot.junction > 0 ? { kind: "junction", j: lot.junction - 1 } : undefined;
  const next: Node | undefined = lot.junction < last ? { kind: "junction", j: lot.junction + 1 } : undefined;
  return {
    up: "enter",
    down: { kind: "junction", j: lot.junction },
    left: lot.side === -1 ? prev : next,
    right: lot.side === -1 ? next : prev,
  };
}
