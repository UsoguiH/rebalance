import { useSyncExternalStore } from "react";
import { DEFAULT_ROOMS, LOBBY_ID } from "../rooms";
import type { Item, Room, Source, SourceFile } from "../types";
import * as db from "./db";
import { detectKind, detectName, guessLayout, guessRooms, guessTags, guessViewport, hashCode, normaliseTag } from "./classify";
import type { PreviewBg } from "./preview";
import { dropSources, putSources, wordsOf } from "./source";
import { isImageItem, isMediaItem, pruneMedia, wipeMedia } from "./media";
import { dropFromKits, getKits, loadKits, mergeKits, wipeKits, type Kit } from "./kits";
import { loadPrompts } from "./prompts";
import { loadClips } from "./clips";

export interface Toast {
  id: number;
  title: string;
  body?: string;
  tone?: "ok" | "info" | "warn" | "xp";
  action?: { label: string; run: () => void };
}

export interface Settings {
  liveThumbs: boolean;
  bg: PreviewBg;
  density: 0 | 1 | 2; // small, medium, large cards
}

export interface State {
  ready: boolean;
  items: Item[];
  customRooms: Room[];
  settings: Settings;
  broken: Set<string>;
  toasts: Toast[];
  seeded: boolean;
}

let state: State = {
  ready: false,
  items: [],
  customRooms: [],
  settings: { liveThumbs: true, bg: "dark", density: 1 },
  broken: new Set(),
  toasts: [],
  seeded: false,
};

const listeners = new Set<() => void>();
function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
export const getState = () => state;
export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state));
}

// ---------- derived helpers ----------

let roomsCache: { custom: Room[]; all: Room[]; map: Map<string, Room> } | null = null;
const BUILT_IN = new Set(DEFAULT_ROOMS.map((r) => r.id));
export const isBuiltIn = (id: string) => BUILT_IN.has(id);
export function allRooms(s: State = state) {
  if (!roomsCache || roomsCache.custom !== s.customRooms) {
    // A built-in warehouse you renamed is stored with the same id and replaces the original in place.
    const over = new Map(s.customRooms.filter((r) => BUILT_IN.has(r.id)).map((r) => [r.id, r]));
    const all = [
      ...DEFAULT_ROOMS.map((d) => (over.has(d.id) ? { ...d, ...over.get(d.id)!, district: d.district, custom: false } : d)),
      ...s.customRooms.filter((r) => !BUILT_IN.has(r.id)),
    ];
    roomsCache = { custom: s.customRooms, all, map: new Map(all.map((r) => [r.id, r])) };
  }
  return roomsCache;
}

export const XP_PER_ITEM = 10;
export function levelFor(xp: number) {
  // Level n needs 50·n² XP: quick early levels, a long road to the 1000-component club.
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const floor = 50 * (level - 1) ** 2;
  const next = 50 * level ** 2;
  return { level, progress: (xp - floor) / (next - floor), next, xp };
}
export const xpOf = (items: Item[]) => items.reduce((n, i) => n + XP_PER_ITEM + Math.min(i.uses, 20) * 2 + (i.favorite ? 3 : 0), 0);

// ---------- toasts ----------

let toastId = 1;
export function toast(title: string, body?: string, tone: Toast["tone"] = "ok", action?: Toast["action"]) {
  const t: Toast = { id: toastId++, title, body, tone, action };
  set({ toasts: [...state.toasts, t].slice(-4) });
  setTimeout(() => dismissToast(t.id), action ? 6000 : tone === "xp" ? 4200 : 2800);
}
export const dismissToast = (id: number) => set({ toasts: state.toasts.filter((x) => x.id !== id) });

const MILESTONES = [1, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000];
function celebrate(before: number, after: number) {
  const hit = MILESTONES.filter((m) => before < m && after >= m).pop();
  if (hit) toast(`${hit.toLocaleString()} component${hit > 1 ? "s" : ""} stored`, milestoneLine(hit), "xp");
}
function milestoneLine(n: number) {
  if (n === 1) return "Your first room has a light on.";
  if (n < 100) return "The map is filling up.";
  if (n < 1000) return "Search still takes milliseconds. Keep going.";
  return "Four digits. Legendary collector.";
}

// ---------- boot ----------

let booted = false;
export async function boot() {
  if (booted) return; // StrictMode runs effects twice in dev
  booted = true;
  try {
    const [stored, customRooms, settings, seeded] = await Promise.all([
      db.getAll<Item & { code?: string }>("items"),
      db.getAll<Room>("rooms"),
      db.getMeta<Settings>("settings"),
      db.getMeta<boolean>("seeded"),
      loadKits(),
      loadPrompts(),
      loadClips(),
    ]);
    const items = await migrate(stored);
    set({ items, customRooms, settings: { ...state.settings, ...settings }, seeded: !!seeded, ready: true });
    const pack = () => import("../seed");
    if (!seeded && items.length === 0) {
      addItems(await (await pack()).realPack(), { silent: true });
      await Promise.all([db.setMeta("seeded", true), db.setMeta("extra:real-v1", true)]);
      set({ seeded: true });
    }
    // components that arrived after your first visit: added once each, newest first
    if (!(await db.getMeta<boolean>("extra:buddy-logo"))) {
      const { buddyLogo } = await import("../extras/buddy");
      const { added } = addItems([buddyLogo()], { silent: true });
      await db.setMeta("extra:buddy-logo", true);
      if (added.length) toast("New in Logos", "Buddy logo comes alive", "info");
    }
    // once: the made-up demo components (and the example kit built from them) make way for real ones
    if (!(await db.getMeta<boolean>("extra:real-v1"))) {
      const { realPack, isDemo } = await pack();
      const demo = state.items.filter((i) => isDemo(i.name)).map((i) => i.id);
      if (demo.length) {
        deleteItems(demo);
        dropFromKits(new Set(demo), "Starter kit");
      }
      const { added } = addItems(await realPack(), { silent: true });
      await db.setMeta("extra:real-v1", true);
      if (added.length) toast("Real components", "Duolingo, Phantom, Revolut and Cash App. The demo ones are gone.", "info");
    }
    // once: the nameless, pictureless "Untitled component" you asked to have removed
    if (!(await db.getMeta<boolean>("extra:untitled-v1"))) {
      const gone = state.items.filter((i) => i.name === "Untitled component").map((i) => i.id);
      if (gone.length) {
        deleteItems(gone);
        dropFromKits(new Set(gone));
      }
      await db.setMeta("extra:untitled-v1", true);
    }
    // once: pictures kept before the Mobile/Web rule changed. A squarish one was put under Web, out of
    // sight of the main screen's Mobile tab; it's a phone screen, so it moves to Mobile
    if (!(await db.getMeta<boolean>("extra:pictures-v1"))) {
      for (const i of state.items) if (isImageItem(i) && i.viewport === "tablet") updateItem(i.id, { viewport: "mobile" });
      await db.setMeta("extra:pictures-v1", true);
    }
    // videos whose component was deleted in an earlier visit (an Undo can't bring those back now)
    setTimeout(() => pruneMedia(new Set(state.items.filter(isMediaItem).map((i) => i.id))), 4000);
  } catch (e) {
    console.error(e);
    set({ ready: true, seeded: true });
    toast("Storage unavailable", "Your browser blocked IndexedDB, so nothing will be saved.", "warn");
  }
}

/** v1 kept each component's code inside the list. Move it to its own store, once, keeping everything. */
async function migrate(stored: (Item & { code?: string })[]): Promise<Item[]> {
  const old = stored.filter((i) => typeof i.code === "string");
  if (!old.length) return stored;
  const sources: Source[] = [];
  const fixed = stored.map((i) => {
    if (typeof i.code !== "string") return i;
    const { code, ...rest } = i;
    const files = [{ path: fileNameFor(rest.name, rest.kind), code }];
    sources.push({ id: i.id, files });
    return { ...rest, words: wordsOf(files), files: 1 } as Item;
  });
  await putSources(sources);
  await db.putMany("items", fixed.filter((i) => old.some((o) => o.id === i.id)));
  return fixed;
}

/** A useful name from a file's path: Button.tsx → Button; src/pricing/index.tsx → pricing. */
function nameFromPath(path: string) {
  const parts = path.split("/").filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i--) {
    const n = parts[i].replace(/\.[^.]+$/, "");
    if (!/^(component|index|app|page|main|file\d*|src|app|components|ui)$/i.test(n)) return n;
  }
  return undefined;
}

function fileNameFor(name: string, kind: Item["kind"]) {
  const base = name.replace(/[^A-Za-z0-9]+(.)?/g, (_m, c: string | undefined) => (c ? c.toUpperCase() : "")).replace(/^./, (c) => c.toUpperCase()) || "Component";
  return base + (kind === "html" ? ".html" : ".tsx");
}

/** What can be added: plain code (one file) or several files. */
export type Draft = Partial<Omit<Item, "files">> & { code?: string; files?: SourceFile[] };

/** One file's hash stays the plain code's hash (so saved pictures still match); several files hash together. */
export const hashFiles = (files: SourceFile[]) => (files.length === 1 ? hashCode(files[0].code) : hashCode(files.map((f) => `${f.path}\n${f.code}`).join("\n\u0000")));

// ---------- items ----------

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** Fill in everything we can infer from code alone. */
export function prepareItem(partial: Draft, fileName?: string): { item: Item; source: Source } {
  const raw: SourceFile[] = partial.files?.length ? partial.files : [{ path: fileName ?? "", code: partial.code ?? "" }];
  const files0 = raw.map((f) => ({ path: f.path, code: f.code.replace(/\r\n/g, "\n") }));
  const code = files0[0].code;
  const kind = partial.kind ?? detectKind(code);
  const name = partial.name?.trim() || detectName(code, fileName ?? nameFromPath(files0[0].path));
  const files = files0.map((f, i) => (f.path ? f : { ...f, path: i === 0 ? fileNameFor(name, kind) : `file${i + 1}.tsx` }));
  const { all: rooms, map } = allRooms();
  const known = partial.room && (partial.room === LOBBY_ID || map.has(partial.room));
  const room = known ? partial.room! : guessRooms(code, name, rooms)[0]?.room.id ?? LOBBY_ID;
  const viewport = partial.viewport ?? guessViewport(code, map.get(room));
  const now = Date.now();
  const id = partial.id ?? uid();
  const item: Item = {
    id,
    name,
    room,
    tags: [...new Set((partial.tags ?? guessTags(code, kind)).map(normaliseTag).filter(Boolean))],
    words: wordsOf(files),
    files: files.length,
    kind,
    layout: partial.layout ?? (viewport === "square" ? "center" : kind === "html" ? "full" : guessLayout(code)),
    viewport,
    notes: partial.notes ?? "",
    ...(partial.link ? { link: partial.link } : {}),
    favorite: partial.favorite ?? false,
    uses: partial.uses ?? 0,
    hash: hashFiles(files),
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
    openedAt: partial.openedAt ?? 0,
  };
  return { item, source: { id, files } };
}

export function findDuplicate(codeOrFiles: string | SourceFile[], ignoreId?: string) {
  const h = typeof codeOrFiles === "string" ? hashCode(codeOrFiles) : hashFiles(codeOrFiles);
  return state.items.find((i) => i.hash === h && i.id !== ignoreId);
}

export function addItems(partials: Draft[], opts: { silent?: boolean; allowDuplicates?: boolean } = {}) {
  const known = new Set(state.items.map((i) => i.hash));
  const fresh: Item[] = [];
  const sources: Source[] = [];
  let duplicates = 0;
  for (const p of partials) {
    if (!p.files?.some((f) => f.code.trim()) && !p.code?.trim()) continue;
    const { item, source } = prepareItem(p);
    if (!opts.allowDuplicates && known.has(item.hash)) {
      duplicates++;
      continue;
    }
    known.add(item.hash);
    fresh.push(item);
    sources.push(source);
  }
  const before = state.items.length;
  set({ items: [...fresh, ...state.items] });
  // code first, so a card never points at code that isn't there yet
  putSources(sources)
    .then(() => db.putMany("items", fresh))
    .catch(saveFailed);
  if (!opts.silent) celebrate(before, state.items.length);
  return { added: fresh, duplicates };
}

/** Moving into a logo warehouse makes it a logo; moving a logo out gives it that warehouse's shape. */
export function movePatch(item: Item, roomId: string): Partial<Item> {
  const to = allRooms().map.get(roomId);
  if (to?.viewport === "square" && item.viewport !== "square") return { room: roomId, viewport: "square", layout: "center" };
  if (item.viewport === "square" && to && to.viewport !== "square") return { room: roomId, viewport: to.viewport };
  return { room: roomId };
}

/** Move components to a warehouse; gives back what undoes it. */
export function moveItems(ids: string[], roomId: string): () => void {
  const before = state.items.filter((i) => ids.includes(i.id)).map((i) => ({ id: i.id, room: i.room, viewport: i.viewport, layout: i.layout }));
  for (const b of before) {
    const it = state.items.find((i) => i.id === b.id)!;
    if (it.room !== roomId) updateItem(b.id, movePatch(it, roomId));
  }
  return () => before.forEach(({ id, ...was }) => updateItem(id, was));
}

export function updateItem(id: string, patch: Partial<Item>) {
  let changed: Item | undefined;
  const items = state.items.map((i) => {
    if (i.id !== id) return i;
    const next = { ...i, ...patch };
    if (patch.tags) next.tags = [...new Set(patch.tags.map(normaliseTag).filter(Boolean))];
    // Metadata-only touches (opened, copied) don't count as edits.
    const touchOnly = Object.keys(patch).every((k) => k === "openedAt" || k === "uses");
    if (!touchOnly) next.updatedAt = Date.now();
    changed = next;
    return next;
  });
  if (!changed) return;
  set({ items });
  db.putMany("items", [changed]).catch(saveFailed);
}

/** New code for a component (its page was re-made, e.g. cropped): its picture and preview follow. */
export async function replaceCode(id: string, files: SourceFile[]) {
  await putSources([{ id, files }]);
  updateItem(id, { hash: hashFiles(files), words: wordsOf(files) });
}

export function deleteItems(ids: string[]) {
  const gone = new Set(ids);
  const removed = state.items.filter((i) => gone.has(i.id));
  set({ items: state.items.filter((i) => !gone.has(i.id)) });
  db.deleteMany("items", ids).catch(saveFailed);
  // the code stays a while, so Undo can bring the component back whole
  setTimeout(() => {
    const still = new Set(state.items.map((i) => i.id));
    dropSources(ids.filter((id) => !still.has(id))).catch(() => {});
  }, 30_000);
  return removed;
}

export function restoreItems(items: Item[]) {
  set({ items: [...items, ...state.items] });
  db.putMany("items", items).catch(saveFailed);
}

export const toggleFavorite = (id: string) => {
  const it = state.items.find((i) => i.id === id);
  if (it) updateItem(id, { favorite: !it.favorite });
};
export const markOpened = (id: string) => updateItem(id, { openedAt: Date.now() });
export const markUsed = (id: string) => {
  const it = state.items.find((i) => i.id === id);
  if (it) updateItem(id, { uses: it.uses + 1 });
};

export function setBroken(id: string, isBroken: boolean) {
  if (state.broken.has(id) === isBroken) return;
  const broken = new Set(state.broken);
  if (isBroken) broken.add(id);
  else broken.delete(id);
  set({ broken });
}

// ---------- rooms ----------

export function addRoom(room: Omit<Room, "id" | "district" | "custom">) {
  const id = room.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || uid();
  const unique = allRooms().map.has(id) ? `${id}-${uid().slice(0, 4)}` : id;
  const r: Room = { ...room, id: unique, district: "custom", custom: true };
  set({ customRooms: [...state.customRooms, r] });
  db.putMany("rooms", [r]).catch(saveFailed);
  return r;
}

export function updateRoom(id: string, patch: Partial<Room>) {
  const base = DEFAULT_ROOMS.find((r) => r.id === id);
  const has = state.customRooms.some((r) => r.id === id);
  const customRooms = has
    ? state.customRooms.map((r) => (r.id === id ? { ...r, ...patch, id } : r))
    : base
      ? [...state.customRooms, { ...base, ...patch, id, custom: false }]
      : state.customRooms;
  set({ customRooms });
  const r = customRooms.find((x) => x.id === id);
  if (r) db.putMany("rooms", [r]).catch(saveFailed);
}

export function deleteRoom(id: string) {
  if (BUILT_IN.has(id)) return 0;
  const moved = state.items.filter((i) => i.room === id).map((i) => ({ ...i, room: LOBBY_ID, updatedAt: Date.now() }));
  const movedIds = new Set(moved.map((i) => i.id));
  set({
    customRooms: state.customRooms.filter((r) => r.id !== id),
    items: state.items.map((i) => (movedIds.has(i.id) ? moved.find((m) => m.id === i.id)! : i)),
  });
  db.deleteMany("rooms", [id]).catch(saveFailed);
  db.putMany("items", moved).catch(saveFailed);
  return moved.length;
}

// ---------- settings ----------

export function setSettings(patch: Partial<Settings>) {
  set({ settings: { ...state.settings, ...patch } });
  db.setMeta("settings", state.settings).catch(saveFailed);
}

// ---------- backup ----------

export interface Backup {
  app: "component-atlas";
  version: 1 | 2;
  exportedAt: string;
  rooms: Room[];
  items: Draft[];
  kits?: Kit[];
}

export async function exportBackup(items = state.items) {
  const all = new Map((await db.getAll<Source>("code")).map((s) => [s.id, s]));
  const full: Draft[] = items.map((i) => {
    const { files: _n, words: _w, ...rest } = i;
    return { ...rest, files: all.get(i.id)?.files ?? [] };
  });
  const data: Backup = { app: "component-atlas", version: 2, exportedAt: new Date().toISOString(), rooms: state.customRooms, items: full, kits: getKits().filter((k) => k.items.some((id) => items.some((i) => i.id === id))) };
  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `component-atlas-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export function importBackup(data: Backup) {
  const knownRooms = allRooms().map;
  const newRooms = (data.rooms ?? []).filter((r) => !knownRooms.has(r.id));
  if (newRooms.length) {
    set({ customRooms: [...state.customRooms, ...newRooms] });
    db.putMany("rooms", newRooms).catch(saveFailed);
  }
  const res = addItems(data.items ?? []);
  mergeKits(data.kits);
  return res;
}

/** A full backup coming back: components you don't have yet (same id or same code) are added with their
 *  own ids, so kits and pictures still find them; warehouses you don't have are added. Gives back the
 *  backup's id → this library's id for the ones you already had. */
export async function mergeLibrary(items: (Item & { code?: string })[], sources: Source[], rooms: Room[]) {
  const byHash = new Map(state.items.map((i) => [i.hash, i.id]));
  const ids = new Set(state.items.map((i) => i.id));
  const idMap = new Map<string, string>();
  const code = new Map(sources.map((s) => [s.id, s]));
  const fresh: (Item & { code?: string })[] = [];
  for (const it of items) {
    if (!it || !it.id) continue;
    if (ids.has(it.id)) continue;
    const same = byHash.get(it.hash);
    if (same) {
      idMap.set(it.id, same);
      continue;
    }
    if (typeof it.code !== "string" && !code.get(it.id)?.files?.length) continue;
    ids.add(it.id);
    byHash.set(it.hash, it.id);
    fresh.push(it);
  }
  const known = allRooms().map;
  const newRooms = rooms.filter((r) => r && r.id && !known.has(r.id));
  if (newRooms.length) {
    set({ customRooms: [...state.customRooms, ...newRooms] });
    await db.putMany("rooms", newRooms);
  }
  await putSources(fresh.filter((i) => typeof i.code !== "string").map((i) => code.get(i.id)!));
  await db.putMany("items", fresh);
  const ready = await migrate(fresh);
  set({ items: [...ready, ...state.items] });
  return { added: ready.length, idMap };
}

export async function wipeAll() {
  set({ items: [], customRooms: [], broken: new Set() });
  wipeKits();
  await Promise.all([db.clear("items"), db.clear("rooms"), db.clear("code"), wipeMedia()]);
}

function saveFailed(e: unknown) {
  console.error(e);
  toast("Couldn't save", "Your browser refused to write to storage. Export a backup to be safe.", "warn");
}
