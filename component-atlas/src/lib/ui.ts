import { useSyncExternalStore } from "react";

export type Screen = "home" | "room";
export type Sheet = null | { kind: "build" } | { kind: "add"; room?: string; code?: string };

export interface Ui {
  screen: Screen;
  roomId: string | null;
  /** Component to fly to once a warehouse opens (from search, or after adding). */
  focusId: string | null;
  search: boolean;
  sheet: Sheet;
  /** The character-switch camera move is playing. */
  switching: boolean;
  /** A component is open full screen. */
  fullId: string | null;
}

let ui: Ui = { screen: "home", roomId: null, focusId: null, search: false, sheet: null, switching: false, fullId: null };

const ls = new Set<() => void>();
export function setUi(patch: Partial<Ui> | ((u: Ui) => Partial<Ui>)) {
  ui = { ...ui, ...(typeof patch === "function" ? patch(ui) : patch) };
  ls.forEach((l) => l());
}
export const getUi = () => ui;
export function useUi<T>(sel: (u: Ui) => T): T {
  return useSyncExternalStore(
    (l) => {
      ls.add(l);
      return () => ls.delete(l);
    },
    () => sel(ui),
  );
}

export const enterRoom = (roomId: string, focusId: string | null = null) => setUi({ screen: "room", roomId, focusId, search: false, sheet: null });
export const goHome = () => setUi({ screen: "home", focusId: null, fullId: null });
export const openSearch = () => setUi({ search: true });
export const openAdd = (room?: string, code?: string) => setUi({ sheet: { kind: "add", room, code } });

/** True while something above the shelves owns the keyboard. */
export const overlayOpen = (u: Ui = ui) => !!(u.search || u.sheet || u.switching || u.fullId);
