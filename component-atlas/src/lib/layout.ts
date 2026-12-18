import { useSyncExternalStore } from "react";

// Cards per row: the usual 2 on a phone, or 3 smaller ones to see more at once.
// One choice for every grid (main, warehouses, Saved, Motion, Prompts, kit screens), kept on this device.
// On a computer "3" means smaller cards, so more fit in each row.
const KEY = "atlas.dense";
let dense = (() => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
})();
const ls = new Set<() => void>();
export function setDense(v: boolean) {
  dense = v;
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    /* this visit only */
  }
  ls.forEach((l) => l());
}
export const useDense = () =>
  useSyncExternalStore(
    (l) => (ls.add(l), () => void ls.delete(l)),
    () => dense,
  );

/** gridTemplateColumns for a card grid: on a phone a fixed count, on a computer smaller cards. */
export const gridCols = (min: number, wide: boolean, dense: boolean, phone = 3) =>
  dense && !wide ? `repeat(${phone}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(${dense ? Math.round(min * 0.68) : min}px, 1fr))`;
