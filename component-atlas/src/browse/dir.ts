import { useSyncExternalStore } from "react";

// shown or folded away; remembered, and shared with the menu
let dirOpen = (() => {
  try {
    return localStorage.getItem("atlas.dir") === "1"; // folded until asked: fewer choices on first sight
  } catch {
    return false;
  }
})();
const dirLs = new Set<() => void>();
export function setDirOpen(v: boolean) {
  dirOpen = v;
  try {
    localStorage.setItem("atlas.dir", v ? "1" : "0");
  } catch {
    /* remembered for this visit only */
  }
  dirLs.forEach((l) => l());
}
export const useDirOpen = () =>
  useSyncExternalStore(
    (l) => (dirLs.add(l), () => void dirLs.delete(l)),
    () => dirOpen,
  );
