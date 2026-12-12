import { useEffect, useState } from "react";
import type { Item, Source, SourceFile } from "../types";
import * as db from "./db";

// The code of each component, read from the device only when it is needed (opening, copying,
// playing, making its picture) and kept in a small memory cache. The list the app opens with
// never carries code, so 1000+ components open as fast as 50.

const MAX = 300;
const cache = new Map<string, Source>();
const pending = new Map<string, Promise<Source>>();

function remember(src: Source) {
  cache.delete(src.id);
  cache.set(src.id, src);
  if (cache.size > MAX) cache.delete(cache.keys().next().value as string);
}

export const emptySource = (id: string): Source => ({ id, files: [{ path: "component.tsx", code: "" }] });

export function getSource(id: string): Promise<Source> {
  const hit = cache.get(id);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(id);
  if (!p) {
    p = db
      .get<Source>("code", id)
      .then((s) => {
        const src = s ?? emptySource(id);
        remember(src);
        return src;
      })
      .finally(() => pending.delete(id));
    pending.set(id, p);
  }
  return p;
}
export const peekSource = (id: string) => cache.get(id);

export function putSources(list: Source[]) {
  list.forEach(remember);
  return db.putMany("code", list);
}
export function dropSources(ids: string[]) {
  ids.forEach((id) => cache.delete(id));
  return db.deleteMany("code", ids);
}

/** The file that is shown and run. */
export const entryCode = (src: Source) => src.files[0]?.code ?? "";
/** Every file, for class scanning (Tailwind) and search. */
export const allCode = (src: Source) => src.files.map((f) => f.code).join("\n");
/** Copy-ready text: one file as is, several files each under its path. */
export function copyText(src: Source) {
  if (src.files.length === 1) return src.files[0].code;
  return src.files.map((f) => `// ${f.path}\n${f.code.trimEnd()}`).join("\n\n");
}

/** A short word list from the code, so search can still find text inside components. */
export function wordsOf(files: SourceFile[]) {
  const seen = new Set<string>();
  for (const f of files) {
    for (const w of f.code.toLowerCase().match(/[a-z][a-z0-9-]{2,30}/g) ?? []) {
      seen.add(w);
      if (seen.size > 600) break;
    }
  }
  return [...seen].join(" ").slice(0, 6000);
}

/** The code of an item inside React: null until it has been read. */
export function useSource(item: Pick<Item, "id" | "hash"> | undefined): Source | null {
  const [src, setSrc] = useState<Source | null>(() => (item ? (peekSource(item.id) ?? null) : null));
  useEffect(() => {
    if (!item) return setSrc(null);
    let on = true;
    const hit = peekSource(item.id);
    if (hit) setSrc(hit);
    else setSrc(null);
    getSource(item.id).then((s) => on && setSrc(s));
    return () => {
      on = false;
    };
  }, [item?.id, item?.hash]); // eslint-disable-line react-hooks/exhaustive-deps
  return src;
}
