import { useSyncExternalStore } from "react";

export type Screen = "home" | "room" | "kits" | "kit" | "prompts" | "prompt" | "clips";
export type ClipKind = "motion" | "sound";
/** How a shelf is shown: the curved grid, or the bending vertical slider. */
export type View = "grid" | "slider";
/** The kit sheets: add one component to kits, make or edit a kit, add screens to a kit. */
export type KitSheet = null | { kind: "pick"; item: string } | { kind: "edit"; kit?: string; add?: string[] } | { kind: "screens"; kit: string };
export type Sheet = null | { kind: "build"; edit?: string } | { kind: "add"; room?: string; code?: string };

export interface Ui {
  screen: Screen;
  roomId: string | null;
  /** Component to fly to once a warehouse opens (from search, or after adding). */
  focusId: string | null;
  search: boolean;
  sheet: Sheet;
  /** A component is open full screen. */
  fullId: string | null;
  view: View;
  /** The shelf being shown in the current screen (Warehouses / Recent / Saved, or a room's All / Newest…). */
  collection: string | null;
  /** The current screen's shelves, published by the finder for the sidebar. */
  collections: { id: string; label: string; count: number }[];
  /** Phone navigation drawer. */
  drawer: boolean;
  /** A message in the bottom sheet: something went wrong, or "are you sure?". */
  alert: Alert | null;
  /** The ☰ menu sheet, and the library insights sheet. */
  menu: boolean;
  insights: boolean;
  /** The kit being shown (screen "kit"), and the kit sheet that's open. */
  kitId: string | null;
  kitSheet: KitSheet;
  /** The prompt being shown (screen "prompt"), and the prompt sheet that's open (new, or edit one). */
  promptId: string | null;
  promptSheet: null | { edit?: string; folder?: string };
  /** The prompt folder that's open on the prompts screen (null: all of them). */
  promptFolder: string | null;
  /** The folder sheet: a new folder (taking a prompt with it), or renaming one; and "move to folder" for a prompt. */
  folderSheet: null | { edit?: string; move?: string };
  moveSheet: string | null;
  /** components being moved to another warehouse */
  roomMove: string[] | null;
  /** "Build with Claude" for a component or a motion clip */
  build: { item?: string; clip?: string } | null;
  /** Menu → Backup and restore */
  backup: boolean;
  /** Sounds or Motion (screen "clips"), the motion clip playing full screen, and the add/edit sheet. */
  clipKind: ClipKind;
  clipView: string | null;
  clipSheet: null | { kind: ClipKind; edit?: string; file?: File };
}
export type Alert = { tone: "error" | "ok" | "danger"; title: string; text?: string; confirm?: { label: string; run: () => void } };

const savedView = (): View => {
  try {
    return localStorage.getItem("atlas.view") === "slider" ? "slider" : "grid";
  } catch {
    return "grid";
  }
};

let ui: Ui = { screen: "home", roomId: null, focusId: null, search: false, sheet: null, fullId: null, view: savedView(), collection: null, collections: [], drawer: false, alert: null, menu: false, insights: false, kitId: null, kitSheet: null, promptId: null, promptSheet: null, promptFolder: null, folderSheet: null, moveSheet: null, roomMove: null, build: null, backup: false, clipKind: "motion", clipView: null, clipSheet: null };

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

export const enterRoom = (roomId: string, focusId: string | null = null) =>
  setUi((u) => (u.screen === "room" && u.roomId === roomId && !focusId ? { drawer: false, sheet: null } : { screen: "room", roomId, focusId, search: false, sheet: null, drawer: false, collection: null, collections: [] }));
/** Back to the warehouses; optionally straight to one of the home shelves (Recent, Saved). */
export const goHome = (collection: string | null = null) =>
  setUi((u) => (u.screen === "home" ? { collection: collection ?? "rooms", drawer: false, focusId: null, fullId: null } : { screen: "home", focusId: null, fullId: null, drawer: false, collection, collections: [] }));
/** Switch the shelf in the current screen. */
export const showCollection = (id: string) => setUi({ collection: id, drawer: false });
export function setView(view: View) {
  setUi({ view });
  try {
    localStorage.setItem("atlas.view", view);
  } catch {
    /* remembered for this visit only */
  }
}
/** Kits: all of them, or one kit's page. */
export const openKits = () => setUi({ screen: "kits", kitId: null, focusId: null, fullId: null, drawer: false, menu: false, search: false, collection: null, collections: [] });
export const openKit = (kitId: string) => setUi({ screen: "kit", kitId, focusId: null, fullId: null, drawer: false, menu: false, search: false, sheet: null, kitSheet: null, collection: null, collections: [] });
/** Prompts: all of them (or one folder of them), or one prompt's page. */
export const openPrompts = (promptFolder: string | null = null) => setUi({ screen: "prompts", promptFolder, promptId: null, focusId: null, fullId: null, drawer: false, menu: false, search: false, collection: null, collections: [] });
export const openPrompt = (promptId: string) => setUi({ screen: "prompt", promptId, focusId: null, fullId: null, drawer: false, menu: false, search: false, sheet: null, promptSheet: null, collection: null, collections: [] });
export const openPromptSheet = (promptSheet: { edit?: string; folder?: string }) => setUi({ promptSheet, menu: false });
export const openFolderSheet = (folderSheet: { edit?: string; move?: string }) => setUi({ folderSheet, moveSheet: null, menu: false });
export const openMoveSheet = (promptId: string) => setUi({ moveSheet: promptId, menu: false });
/** Sounds or Motion: the things for your apps that aren't screens. */
export const openClips = (clipKind: ClipKind) => setUi({ screen: "clips", clipKind, clipView: null, focusId: null, fullId: null, drawer: false, menu: false, search: false, collection: null, collections: [] });
export const openClipSheet = (clipSheet: { kind: ClipKind; edit?: string; file?: File }) => setUi({ clipSheet, menu: false });
export const viewClip = (clipView: string | null) => setUi({ clipView });
export const openKitSheet = (kitSheet: KitSheet) => setUi({ kitSheet, menu: false });
export const openSearch = () => setUi({ search: true });
export const openAdd = (room?: string, code?: string) => setUi({ sheet: { kind: "add", room, code }, drawer: false, search: false });
/** New warehouse: straight to its sheet, no fanfare. */
export const startBuild = () => setUi({ sheet: { kind: "build" }, drawer: false, search: false, fullId: null });
export const editRoom = (id: string) => setUi({ sheet: { kind: "build", edit: id }, drawer: false, search: false, fullId: null });

/** True while something above the shelves owns the keyboard. */
export const overlayOpen = (u: Ui = ui) => !!(u.search || u.sheet || u.fullId || u.drawer || u.alert || u.menu || u.insights || u.kitSheet || u.promptSheet || u.folderSheet || u.moveSheet || u.roomMove || u.build || u.backup || u.clipView || u.clipSheet);

export const showAlert = (alert: Alert) => setUi({ alert });
export const closeAlert = () => setUi({ alert: null });
/** "Are you sure?" for anything that can't be undone. */
export const confirmDanger = (title: string, text: string, label: string, run: () => void) => showAlert({ tone: "danger", title, text, confirm: { label, run } });
