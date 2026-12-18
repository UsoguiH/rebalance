// Full backup and restore: one .zip with everything you keep here.
//   atlas-backup.json  components (with their code), your warehouses, kits, prompts and their
//                      folders, motion and sound clips, and a few look-and-feel choices
//   media/…            every video, picture and clip file, byte for byte
// Restore adds what you don't have yet and leaves what you have alone, so it is safe to run twice
// and to run on a library that already has things in it. An old .json backup restores too.
// Loaded only when you open Backup, so fflate stays out of the first load.

import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from "fflate";
import type { Item, Room, Source } from "../types";
import * as db from "./db";
import { getState, importBackup, mergeLibrary, type Backup } from "./store";
import { getKits, mergeKits, type Kit } from "./kits";
import { loadClips, fileKey, posterKey, type Clip } from "./clips";
import { loadPrompts, type Prompt, type PromptFolder } from "./prompts";
import { getMedia, isMediaItem, mediaKeys, putMedia } from "./media";

const MANIFEST = "atlas-backup.json";
const PREFS = ["atlas.theme", "atlas.buddy", "atlas.dense", "atlas.view", "atlas.dir", "atlas.cloneTarget"];

interface Full {
  app: "component-atlas";
  kind: "full";
  version: 3;
  exportedAt: string;
  items: Item[];
  code: Source[];
  rooms: Room[];
  kits: Kit[];
  prompts: Prompt[];
  promptFolders: PromptFolder[];
  clips: Clip[];
  prefs: Record<string, string>;
  media: { key: string; type: string; path: string }[];
}

export interface Counts {
  components: number;
  warehouses: number;
  kits: number;
  prompts: number;
  clips: number;
  files: number;
}

const ext = (type: string) =>
  ({ "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov", "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "audio/wav": "wav", "audio/x-wav": "wav", "audio/mpeg": "mp3", "audio/mp4": "m4a", "audio/ogg": "ogg" })[type] ?? "bin";

const toBytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer());

/** Everything, in one zip. `step` reports how far it got (0…1). */
export async function makeBackup(step?: (f: number) => void): Promise<{ file: File; counts: Counts; bytes: number }> {
  const s = getState();
  const ids = new Set(s.items.map((i) => i.id));
  const [code, clips, prompts, folders] = await Promise.all([
    db.getAll<Source>("code"),
    db.getMeta<Clip[]>("clips"),
    db.getMeta<Prompt[]>("prompts"),
    db.getMeta<PromptFolder[]>("prompt-folders"),
  ]);
  const clipList = Array.isArray(clips) ? clips : [];
  // the files that belong to something you still have
  const want = new Set<string>([...s.items.filter(isMediaItem).map((i) => i.id), ...clipList.flatMap((c) => [fileKey(c.id), posterKey(c.id)])]);
  const keys = (await mediaKeys()).filter((k) => want.has(k));

  const zip: Zippable = {};
  const media: Full["media"] = [];
  let n = 0;
  for (const key of keys) {
    const blob = await getMedia(key);
    step?.(++n / (keys.length + 1));
    if (!blob) continue;
    const path = `media/${key}.${ext(blob.type)}`;
    zip[path] = [await toBytes(blob), { level: 0 }]; // videos and pictures are already packed
    media.push({ key, type: blob.type, path });
  }
  const prefs: Record<string, string> = {};
  for (const k of PREFS) {
    try {
      const v = localStorage.getItem(k);
      if (v != null) prefs[k] = v;
    } catch {
      /* none */
    }
  }
  const full: Full = {
    app: "component-atlas",
    kind: "full",
    version: 3,
    exportedAt: new Date().toISOString(),
    items: s.items,
    code: code.filter((c) => ids.has(c.id)),
    rooms: s.customRooms,
    kits: getKits(),
    prompts: Array.isArray(prompts) ? prompts : [],
    promptFolders: Array.isArray(folders) ? folders : [],
    clips: clipList,
    prefs,
    media,
  };
  zip[MANIFEST] = [strToU8(JSON.stringify(full)), { level: 6 }];
  const out = zipSync(zip);
  step?.(1);
  const day = new Date().toISOString().slice(0, 10);
  const file = new File([out], `atlas-backup-${day}.zip`, { type: "application/zip" });
  return {
    file,
    bytes: out.byteLength,
    counts: { components: full.items.length, warehouses: full.rooms.length, kits: full.kits.length, prompts: full.prompts.length, clips: full.clips.length, files: media.length },
  };
}

/** Put a backup back: adds what isn't here yet. Throws with a plain message when the file isn't a backup. */
export async function restoreBackup(file: File): Promise<Counts> {
  const bytes = await toBytes(file);
  // an old backup: one JSON file of components, warehouses and kits
  if (bytes[0] === 0x7b /* { */) {
    let data: Backup;
    try {
      data = JSON.parse(strFromU8(bytes));
    } catch {
      throw new Error("That file isn't a backup.");
    }
    if (data?.app !== "component-atlas" || !Array.isArray(data.items)) throw new Error("That file isn't a backup from this app.");
    const before = getState().customRooms.length;
    const kitsBefore = getKits().length;
    const res = importBackup(data);
    return { components: res.added.length, warehouses: getState().customRooms.length - before, kits: getKits().length - kitsBefore, prompts: 0, clips: 0, files: 0 };
  }
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes);
  } catch {
    throw new Error("That file isn't a backup.");
  }
  if (!files[MANIFEST]) throw new Error("That zip isn't a backup from this app.");
  const full = JSON.parse(strFromU8(files[MANIFEST])) as Full;
  if (full?.app !== "component-atlas" || full.kind !== "full") throw new Error("That zip isn't a backup from this app.");

  // files first, so a component or clip never shows before its video is back
  const have = new Set(await mediaKeys());
  let filesAdded = 0;
  for (const m of full.media ?? []) {
    const data = files[m.path];
    if (!data || have.has(m.key)) continue;
    await putMedia(m.key, new Blob([data as BlobPart], { type: m.type }));
    filesAdded++;
  }

  const roomsBefore = getState().customRooms.length;
  const { added, idMap } = await mergeLibrary(full.items ?? [], full.code ?? [], full.rooms ?? []);
  const warehouses = getState().customRooms.length - roomsBefore;

  // kits: one you already had by the same code points at your copy
  const kits = (full.kits ?? []).map((k) => ({ ...k, items: [...new Set(k.items.map((i) => idMap.get(i) ?? i))] }));
  const kitsAdded = mergeKits(kits);

  // prompts, their folders and clips: add the ones that aren't here
  const byId = <T extends { id: string }>(mine: T[] | undefined, theirs: T[] | undefined) => {
    const now = Array.isArray(mine) ? mine : [];
    const ids = new Set(now.map((x) => x.id));
    const fresh = (theirs ?? []).filter((x) => x && x.id && !ids.has(x.id));
    return { all: [...now, ...fresh], added: fresh.length };
  };
  const [myPrompts, myFolders, myClips] = await Promise.all([db.getMeta<Prompt[]>("prompts"), db.getMeta<PromptFolder[]>("prompt-folders"), db.getMeta<Clip[]>("clips")]);
  // a folder with the same name is the same folder; a prompt with the same title and words is the same prompt
  // (the starter prompts every device gets have their own ids on each one)
  const mineF = Array.isArray(myFolders) ? myFolders : [];
  const folderMap = new Map<string, string>();
  for (const x of full.promptFolders ?? []) {
    const same = mineF.find((m) => m.id === x.id) ?? mineF.find((m) => m.name.trim().toLowerCase() === x.name?.trim().toLowerCase());
    if (same) folderMap.set(x.id, same.id);
  }
  const f = byId(mineF, (full.promptFolders ?? []).filter((x) => !folderMap.has(x.id)));
  const sig = (x: Prompt) => `${x.title}\u0000${x.text}`;
  const mineSigs = new Set((Array.isArray(myPrompts) ? myPrompts : []).map(sig));
  const p = byId(
    myPrompts,
    (full.prompts ?? []).filter((x) => x && !mineSigs.has(sig(x))).map((x) => (x.folder && folderMap.has(x.folder) ? { ...x, folder: folderMap.get(x.folder) } : x)),
  );
  const c = byId(myClips, full.clips);
  if (p.added) await db.setMeta("prompts", p.all);
  if (f.added) await db.setMeta("prompt-folders", f.all);
  if (c.added) await db.setMeta("clips", c.all);
  if (p.added || f.added) await loadPrompts();
  if (c.added) await loadClips();

  // look-and-feel: only what this device hasn't chosen yet
  for (const [k, v] of Object.entries(full.prefs ?? {})) {
    try {
      if (PREFS.includes(k) && localStorage.getItem(k) == null) localStorage.setItem(k, v);
    } catch {
      /* this visit only */
    }
  }
  return { components: added, warehouses, kits: kitsAdded, prompts: p.added, clips: c.added, files: filesAdded };
}
