import { useSyncExternalStore } from "react";
import { DEFAULT_ROOMS, LOBBY_ID } from "../rooms";
import type { Item, Room } from "../types";
import * as db from "./db";
import { detectKind, detectName, guessLayout, guessRooms, guessTags, guessViewport, hashCode, normaliseTag } from "./classify";
import type { PreviewBg } from "./preview";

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
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state));
}

// ---------- derived helpers ----------

let roomsCache: { custom: Room[]; all: Room[]; map: Map<string, Room> } | null = null;
export function allRooms(s: State = state) {
  if (!roomsCache || roomsCache.custom !== s.customRooms) {
    const all = [...DEFAULT_ROOMS, ...s.customRooms];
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
export async function boot(seed: () => Promise<Partial<Item>[]>) {
  if (booted) return; // StrictMode runs effects twice in dev
  booted = true;
  try {
    const [items, customRooms, settings, seeded] = await Promise.all([
      db.getAll<Item>("items"),
      db.getAll<Room>("rooms"),
      db.getMeta<Settings>("settings"),
      db.getMeta<boolean>("seeded"),
    ]);
    set({ items, customRooms, settings: { ...state.settings, ...settings }, seeded: !!seeded, ready: true });
    if (!seeded && items.length === 0) {
      const starter = await seed();
      addItems(starter, { silent: true });
      await db.setMeta("seeded", true);
      set({ seeded: true });
    }
  } catch (e) {
    console.error(e);
    set({ ready: true, seeded: true });
    toast("Storage unavailable", "Your browser blocked IndexedDB, so nothing will be saved.", "warn");
  }
}

// ---------- items ----------

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/** Fill in everything we can infer from code alone. */
export function prepareItem(partial: Partial<Item> & { code: string }, fileName?: string): Item {
  const code = partial.code.replace(/\r\n/g, "\n");
  const kind = partial.kind ?? detectKind(code);
  const name = partial.name?.trim() || detectName(code, fileName);
  const { all: rooms, map } = allRooms();
  const known = partial.room && (partial.room === LOBBY_ID || map.has(partial.room));
  const room = known ? partial.room! : guessRooms(code, name, rooms)[0]?.room.id ?? LOBBY_ID;
  const now = Date.now();
  return {
    id: partial.id ?? uid(),
    name,
    room,
    tags: [...new Set((partial.tags ?? guessTags(code, kind)).map(normaliseTag).filter(Boolean))],
    code,
    kind,
    layout: partial.layout ?? (kind === "html" ? "full" : guessLayout(code)),
    viewport: partial.viewport ?? guessViewport(code, map.get(room)),
    notes: partial.notes ?? "",
    favorite: partial.favorite ?? false,
    uses: partial.uses ?? 0,
    hash: hashCode(code),
    createdAt: partial.createdAt ?? now,
    updatedAt: partial.updatedAt ?? now,
    openedAt: partial.openedAt ?? 0,
  };
}

export function findDuplicate(code: string, ignoreId?: string) {
  const h = hashCode(code);
  return state.items.find((i) => i.hash === h && i.id !== ignoreId);
}

export function addItems(partials: (Partial<Item> & { code?: string })[], opts: { silent?: boolean; allowDuplicates?: boolean } = {}) {
  const known = new Set(state.items.map((i) => i.hash));
  const fresh: Item[] = [];
  let duplicates = 0;
  for (const p of partials) {
    if (!p.code?.trim()) continue;
    const item = prepareItem(p as Partial<Item> & { code: string });
    if (!opts.allowDuplicates && known.has(item.hash)) {
      duplicates++;
      continue;
    }
    known.add(item.hash);
    fresh.push(item);
  }
  const before = state.items.length;
  set({ items: [...fresh, ...state.items] });
  db.putMany("items", fresh).catch(saveFailed);
  if (!opts.silent) celebrate(before, state.items.length);
  return { added: fresh, duplicates };
}

export function updateItem(id: string, patch: Partial<Item>) {
  let changed: Item | undefined;
  const items = state.items.map((i) => {
    if (i.id !== id) return i;
    const next = { ...i, ...patch };
    if (patch.code !== undefined) next.hash = hashCode(patch.code);
    if (patch.tags) next.tags = [...new Set(patch.tags.map(normaliseTag).filter(Boolean))];
    // Metadata-only touches (opened, copied) don't count as edits.
    const touchOnly = Object.keys(patch).every((k) => k === "openedAt" || k === "uses");
    if (!touchOnly) next.updatedAt = Date.now();
    changed = next;
    return next;
  });
  if (!changed) return;
  if (patch.code !== undefined && state.broken.has(id)) {
    const broken = new Set(state.broken);
    broken.delete(id);
    set({ items, broken });
  } else set({ items });
  db.putMany("items", [changed]).catch(saveFailed);
}

export function deleteItems(ids: string[]) {
  const gone = new Set(ids);
  const removed = state.items.filter((i) => gone.has(i.id));
  set({ items: state.items.filter((i) => !gone.has(i.id)) });
  db.deleteMany("items", ids).catch(saveFailed);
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
  const customRooms = state.customRooms.map((r) => (r.id === id ? { ...r, ...patch } : r));
  set({ customRooms });
  const r = customRooms.find((x) => x.id === id);
  if (r) db.putMany("rooms", [r]).catch(saveFailed);
}

export function deleteRoom(id: string) {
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
  version: 1;
  exportedAt: string;
  rooms: Room[];
  items: Item[];
}

export function exportBackup(items = state.items) {
  const data: Backup = { app: "component-atlas", version: 1, exportedAt: new Date().toISOString(), rooms: state.customRooms, items };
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
  return addItems(data.items ?? []);
}

export async function wipeAll() {
  set({ items: [], customRooms: [], broken: new Set() });
  await Promise.all([db.clear("items"), db.clear("rooms")]);
}

function saveFailed(e: unknown) {
  console.error(e);
  toast("Couldn't save", "Your browser refused to write to storage. Export a backup to be safe.", "warn");
}
