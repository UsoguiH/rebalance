import { useSyncExternalStore } from "react";
import * as db from "./db";

// Kits: one app's set of screens. A kit is a name, a line on what the app is, an icon (one of
// your logos, or a coloured letter) and the components in it, in the order a user meets them.
// They are grouped into flows by warehouse (Splash, Onboarding, Auth, Paywall…), like an app's
// page in a screen library. Kept in the library's own storage, next to the settings.

export interface Kit {
  id: string;
  name: string;
  tagline: string;
  icon: { logo?: string; color: string };
  items: string[];
  createdAt: number;
  updatedAt: number;
}

/** Letter-tile colours: strong, never washed out, and no blue (the app stays black, white and green). */
export const KIT_COLORS = ["#111111", "#ff5a36", "#ff4f9a", "#7c5cff", "#2fbf71", "#ffb020", "#8a8a8e"];

let kits: Kit[] = [];
const ls = new Set<() => void>();
const emit = () => ls.forEach((l) => l());
const save = () => db.setMeta("kits", kits).catch(() => {});
function set(next: Kit[]) {
  kits = next;
  emit();
  save();
}

export const getKits = () => kits;
export function useKits(): Kit[] {
  return useSyncExternalStore(
    (l) => {
      ls.add(l);
      return () => ls.delete(l);
    },
    () => kits,
  );
}
export const useKit = (id: string | null) => useKits().find((k) => k.id === id);

export async function loadKits() {
  try {
    const got = await db.getMeta<Kit[]>("kits");
    if (Array.isArray(got)) {
      kits = got.filter((k) => k && k.id && Array.isArray(k.items));
      emit();
    }
  } catch {
    /* none yet */
  }
}

const uid = () => "kit-" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

export function createKit(k: { name: string; tagline?: string; icon?: Kit["icon"]; items?: string[] }) {
  const now = Date.now();
  const kit: Kit = {
    id: uid(),
    name: k.name.trim() || "Untitled kit",
    tagline: (k.tagline ?? "").trim(),
    icon: k.icon ?? { color: KIT_COLORS[kits.length % KIT_COLORS.length] },
    items: [...new Set(k.items ?? [])],
    createdAt: now,
    updatedAt: now,
  };
  set([kit, ...kits]);
  return kit;
}

function patch(id: string, f: (k: Kit) => Partial<Kit>) {
  set(kits.map((k) => (k.id === id ? { ...k, ...f(k), updatedAt: Date.now() } : k)));
}
export const updateKit = (id: string, p: Partial<Pick<Kit, "name" | "tagline" | "icon">>) => patch(id, () => p);
export function deleteKit(id: string) {
  const gone = kits.find((k) => k.id === id);
  set(kits.filter((k) => k.id !== id));
  return gone;
}
export const restoreKit = (k: Kit) => set([k, ...kits.filter((x) => x.id !== k.id)]);

export const addToKit = (id: string, items: string[]) => patch(id, (k) => ({ items: [...new Set([...k.items, ...items])] }));
/** Put a kit's screens back as they were (Undo). */
export const setKitItems = (id: string, items: string[]) => patch(id, () => ({ items }));
export const removeFromKit = (id: string, item: string) => patch(id, (k) => ({ items: k.items.filter((i) => i !== item) }));
export const toggleInKit = (id: string, item: string) => {
  const k = kits.find((x) => x.id === id);
  if (k?.items.includes(item)) removeFromKit(id, item);
  else addToKit(id, [item]);
};
/** Move a screen one step earlier (-1) or later (+1) in its kit. */
export const moveInKit = (id: string, item: string, dir: -1 | 1) =>
  patch(id, (k) => {
    const a = [...k.items];
    const i = a.indexOf(item);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= a.length) return {};
    [a[i], a[j]] = [a[j], a[i]];
    return { items: a };
  });
export const kitsWith = (item: string) => kits.filter((k) => k.items.includes(item));

/** From a backup: kits you don't have yet are added, the ones you have are left as they are. */
export function mergeKits(more: Kit[] | undefined) {
  if (!Array.isArray(more) || !more.length) return 0;
  const have = new Set(kits.map((k) => k.id));
  const fresh = more.filter((k) => k && k.id && !have.has(k.id) && Array.isArray(k.items));
  if (fresh.length) set([...kits, ...fresh]);
  return fresh.length;
}
/** Take these components out of every kit; a kit named `dropIfEmpty` goes too once nothing of it is left. */
export function dropFromKits(ids: Set<string>, dropIfEmpty?: string) {
  const next = kits
    .map((k) => (k.items.some((i) => ids.has(i)) ? { ...k, items: k.items.filter((i) => !ids.has(i)), updatedAt: Date.now() } : k))
    .filter((k) => !(k.name === dropIfEmpty && !k.items.length));
  set(next);
}
export function wipeKits() {
  set([]);
}

export interface Flow {
  id: string; // the warehouse
  name: string;
  items: { id: string; name: string; room: string; viewport: string }[];
}
/** A kit's screens grouped into flows, one per warehouse, in the order the kit first meets each. */
export function kitFlows<T extends { id: string; name: string; room: string; viewport: string }>(kit: Kit, items: Map<string, T>, roomName: (id: string) => string) {
  const flows = new Map<string, { id: string; name: string; items: T[] }>();
  for (const id of kit.items) {
    const it = items.get(id);
    if (!it) continue; // deleted from the library
    const key = it.viewport === "square" ? "brand" : it.room;
    if (!flows.has(key)) flows.set(key, { id: key, name: key === "brand" ? "Brand" : roomName(it.room), items: [] });
    flows.get(key)!.items.push(it);
  }
  return [...flows.values()];
}
