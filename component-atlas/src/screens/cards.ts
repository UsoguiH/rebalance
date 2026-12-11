import { hashCode } from "../lib/classify";
import type { Card } from "../finder/state";
import type { Item, Room, Viewport } from "../types";

// Shelf cards that aren't components: a warehouse (shown through its best component),
// an empty warehouse, and the tile that builds a new one.

const NEW_CODE = `<div style="height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f4f5"><div style="width:132px;height:132px;border-radius:999px;background:#111;display:flex;align-items:center;justify-content:center;box-shadow:0 18px 40px rgba(0,0,0,.18)"><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></div></div>`;
const EMPTY_CODE = `<div style="height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f4f5"><div style="width:56%;aspect-ratio:1;border-radius:36px;border:3px dashed #c7c7cc"></div></div>`;

function fake(id: string, code: string, viewport: Viewport, extra: Partial<Card>): Card {
  return { id, name: "", room: "", tags: [], code, kind: "html", layout: "full", viewport, notes: "", favorite: false, uses: 0, hash: hashCode(code), createdAt: 0, updatedAt: 0, openedAt: 0, ...extra };
}

export const NEW_ID = "new-warehouse";
export const newCard = () => fake(NEW_ID, NEW_CODE, "mobile", { name: "New warehouse", caption: "Build one", always: true, label: true });

/** The component that best stands for a warehouse: a favourite, then the most used, then the newest. */
function representative(items: Item[]) {
  return [...items].sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.uses - a.uses || b.createdAt - a.createdAt)[0];
}

export function roomCard(room: Room, items: Item[]): Card {
  const kind = room.viewport === "mobile" ? "phone" : "web";
  const extra = { name: room.name, caption: items.length ? `${items.length} component${items.length === 1 ? "" : "s"}` : "Empty", tags: [kind], roomRef: room.id, label: true };
  const rep = representative(items);
  return rep ? { ...rep, ...extra } : fake("empty-" + room.id, EMPTY_CODE, room.viewport, extra);
}

const ADD_CODE = `<div style="height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f4f5"><div style="width:120px;height:120px;border-radius:999px;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 14px 34px rgba(0,0,0,.10)"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></div></div>`;
export const ADD_ID = "add-component";
export const addCard = (viewport: Viewport) => fake(ADD_ID, ADD_CODE, viewport, { name: "Add component", caption: "Paste code or drop a file", always: true });
