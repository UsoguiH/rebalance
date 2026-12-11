import { useSyncExternalStore } from "react";

export type Screen = "map" | "room";

export interface Ui {
  screen: Screen;
  roomId: string | null;
  /** Room tile selected on the map (where the explorer stands). */
  mapFocus: string;
  inspectId: string | null;
  inspectList: string[];
  palette: boolean;
  paletteQuery: string;
  add: null | { files?: File[]; code?: string; room?: string };
  roomDialog: null | { editId?: string };
  settings: boolean;
  help: boolean;
}

let ui: Ui = {
  screen: "map",
  roomId: null,
  mapFocus: "lobby",
  inspectId: null,
  inspectList: [],
  palette: false,
  paletteQuery: "",
  add: null,
  roomDialog: null,
  settings: false,
  help: false,
};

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

export const enterRoom = (roomId: string) => setUi({ screen: "room", roomId, mapFocus: roomId });
export const backToMap = () => setUi({ screen: "map", inspectId: null });
export const inspect = (id: string, list?: string[]) => setUi((u) => ({ inspectId: id, inspectList: list ?? (u.inspectList.includes(id) ? u.inspectList : [id]) }));
export const closeInspector = () => setUi({ inspectId: null });
export const openPalette = (q = "") => setUi({ palette: true, paletteQuery: q });

/** True while any overlay owns the keyboard. */
export const overlayOpen = (u: Ui = ui) => !!(u.inspectId || u.palette || u.add || u.roomDialog || u.settings || u.help);
