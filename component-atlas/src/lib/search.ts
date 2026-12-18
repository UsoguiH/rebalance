import type { Item, Room } from "../types";

// Query language (all parts are AND-ed):
//   free words            fuzzy-matched against name, tags, room, notes, then code
//   #tag  or  tag:dark    must carry that tag
//   room:onboarding  in:  only that room (matches id or name prefix)
//   is:fav  is:used  is:new  is:broken
//   kind:html  kind:react
//   -word                 exclude anything matching word

export interface ParsedQuery {
  words: string[];
  not: string[];
  tags: string[];
  rooms: string[];
  kinds: string[];
  flags: string[];
  raw: string;
}

export function parseQuery(q: string): ParsedQuery {
  const p: ParsedQuery = { words: [], not: [], tags: [], rooms: [], kinds: [], flags: [], raw: q };
  for (const tok of q.toLowerCase().match(/"[^"]+"|\S+/g) ?? []) {
    const t = tok.replace(/^"|"$/g, "");
    if (t.startsWith("#") && t.length > 1) p.tags.push(t.slice(1));
    else if (/^(tag|t):./.test(t)) p.tags.push(t.split(":")[1]);
    else if (/^(room|in|r):./.test(t)) p.rooms.push(t.split(":")[1]);
    else if (/^kind:./.test(t)) p.kinds.push(t.split(":")[1]);
    else if (/^is:./.test(t)) p.flags.push(t.split(":")[1]);
    else if (t.startsWith("-") && t.length > 1) p.not.push(t.slice(1));
    else p.words.push(t);
  }
  return p;
}

interface Indexed {
  name: string;
  words: string[]; // word starts in the name
  tags: string[];
  room: string;
  notes: string;
  code: string;
  stamp: number;
}

const index = new WeakMap<Item, Indexed>();

function idx(item: Item, roomName: string): Indexed {
  let e = index.get(item);
  if (!e || e.stamp !== item.updatedAt) {
    const name = item.name.toLowerCase();
    e = {
      name,
      words: name.split(/[\s\-_/]+/).filter(Boolean),
      tags: item.tags,
      room: roomName.toLowerCase(),
      notes: (item.notes + " " + (item.link ?? "")).toLowerCase(),
      code: item.words,
      stamp: item.updatedAt,
    };
    index.set(item, e);
  }
  return e;
}

/** Characters of `needle` appear in order in `hay`; tighter matches score higher. */
function fuzzy(hay: string, needle: string): number {
  if (needle.length < 2) return 0;
  let h = 0;
  let gaps = 0;
  let last = -1;
  for (let n = 0; n < needle.length; n++) {
    const c = needle[n];
    while (h < hay.length && hay[h] !== c) h++;
    if (h >= hay.length) return 0;
    if (last >= 0) gaps += h - last - 1;
    last = h++;
  }
  return Math.max(1, 14 - gaps);
}

function scoreWord(e: Indexed, w: string): number {
  if (e.name === w) return 120;
  if (e.name.startsWith(w)) return 80;
  if (e.words.some((x) => x.startsWith(w))) return 60;
  if (e.tags.includes(w)) return 50;
  if (e.name.includes(w)) return 40;
  if (e.tags.some((t) => t.startsWith(w))) return 32;
  if (e.room.startsWith(w) || e.room.includes(" " + w)) return 26;
  const f = fuzzy(e.name, w);
  if (f > 6) return 10 + f;
  if (e.notes.includes(w)) return 14;
  if (w.length >= 3 && e.code.includes(w)) return 6;
  if (f) return f;
  return 0;
}

export interface Hit {
  item: Item;
  score: number;
  where: "name" | "tag" | "code" | "other";
}

export function matchRoom(room: Room, key: string) {
  return room.id === key || room.id.startsWith(key) || room.name.toLowerCase().startsWith(key) || room.name.toLowerCase().includes(" " + key);
}

const WEEK = 7 * 24 * 3600 * 1000;

export function search(items: Item[], rooms: Map<string, Room>, q: string | ParsedQuery, limit = Infinity, broken?: Set<string>): Hit[] {
  const p = typeof q === "string" ? parseQuery(q) : q;
  const roomFilter = p.rooms.length ? [...rooms.values()].filter((r) => p.rooms.some((k) => matchRoom(r, k))).map((r) => r.id) : null;
  const now = Date.now();
  const hits: Hit[] = [];

  for (const item of items) {
    if (roomFilter && !roomFilter.includes(item.room)) continue;
    if (p.kinds.length && !p.kinds.some((k) => item.kind.startsWith(k))) continue;
    if (p.flags.includes("fav") && !item.favorite) continue;
    if (p.flags.includes("used") && !item.uses) continue;
    if (p.flags.includes("new") && now - item.createdAt > WEEK) continue;
    if (p.flags.includes("broken") && !broken?.has(item.id)) continue;
    if (p.tags.length && !p.tags.every((t) => item.tags.some((x) => x === t || x.startsWith(t)))) continue;

    const e = idx(item, rooms.get(item.room)?.name ?? "");
    if (p.not.some((w) => scoreWord(e, w) >= 10)) continue;

    let score = 0;
    let where: Hit["where"] = "other";
    let ok = true;
    for (const w of p.words) {
      const s = scoreWord(e, w);
      if (!s) {
        ok = false;
        break;
      }
      score += s;
      if (s >= 40 && where === "other") where = "name";
      else if (s >= 26 && where === "other") where = "tag";
      else if (s === 6 && where === "other") where = "code";
    }
    if (!ok) continue;
    // Gentle tie-breakers: favourites, things you copy often, recent work.
    score += (item.favorite ? 6 : 0) + Math.min(item.uses, 10) * 0.6 + Math.max(0, 4 - (now - item.openedAt) / WEEK);
    hits.push({ item, score, where });
  }
  hits.sort((a, b) => b.score - a.score || b.item.updatedAt - a.item.updatedAt);
  return limit < hits.length ? hits.slice(0, limit) : hits;
}

/** Suggest completions for the token being typed (tags, rooms, flags). */
export function suggestTokens(q: string, allTags: string[], rooms: Room[]): string[] {
  const last = q.split(/\s+/).pop() ?? "";
  if (last.startsWith("#") || last.startsWith("tag:")) {
    const k = last.replace(/^#|^tag:/, "");
    return allTags.filter((t) => t.startsWith(k) && t !== k).slice(0, 6).map((t) => "#" + t);
  }
  if (/^(room|in):/.test(last)) {
    const k = last.split(":")[1];
    return rooms.filter((r) => matchRoom(r, k)).slice(0, 6).map((r) => "in:" + r.id);
  }
  if (last.startsWith("is:")) return ["is:fav", "is:used", "is:new", "is:broken"].filter((s) => s.startsWith(last) && s !== last);
  if (last.startsWith("kind:")) return ["kind:react", "kind:html"].filter((s) => s.startsWith(last) && s !== last);
  return [];
}
