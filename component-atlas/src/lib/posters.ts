// Posters: a still image of every component, like a product photo.
// Each component boots once in an invisible frame, its finished first screen is drawn
// to a canvas (SVG foreignObject), and the image is kept in IndexedDB. The 3D shelf
// shows posters; only the component you focus runs live.
import { useEffect, useState } from "react";
import { buildSrcDoc, compilerReady, type PreviewBg } from "./preview";
import { tailwindFor } from "./tailwind";
import { allCode, getSource } from "./source";
import type { Item, Viewport } from "../types";
import { cores, isLite } from "./perf";
import { cropOf, imageIdOf, imagePoster, videoIdOf, videoPoster } from "./media";
import { PREBAKED } from "./prebaked";

export const POSTER_DIMS: Record<Viewport, { w: number; h: number }> = {
  mobile: { w: 390, h: 844 },
  tablet: { w: 820, h: 1100 },
  desktop: { w: 1280, h: 800 },
  square: { w: 600, h: 600 },
};
// twice the size a card shows them at, so they stay sharp on phone screens
const OUT_W: Record<Viewport, number> = { mobile: 520, tablet: 640, desktop: 960, square: 560 };
// fast mode: half-size pictures, a shorter wait, one at a time
const outW = (v: Viewport) => (isLite() ? OUT_W[v] / 2 : OUT_W[v]);
const settleMs = () => (isLite() ? 900 : 1300); // the longest wait for entrance animations to finish
const concurrency = () => (isLite() ? 1 : Math.max(1, Math.min(3, cores - 2)));
const VERSION = "v5";

export type Crop = { x: number; y: number; w: number; h: number };
type Entry = { url: string | null; failed?: boolean; crop?: Crop };
type Stored = { blob: Blob; crop: Crop };
const cache = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();
const keyOf = (item: Pick<Item, "id" | "hash" | "viewport">, bg: PreviewBg) => `${item.id}:${item.hash}:${item.viewport}:${bg}:${VERSION}`;

// ---------- IndexedDB (its own database, so the main schema stays untouched) ----------
let dbp: Promise<IDBDatabase> | null = null;
function db() {
  if (!dbp)
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open("component-atlas-posters", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("posters");
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  return dbp;
}
async function readBlob(key: string): Promise<Stored | null> {
  try {
    const d = await db();
    return await new Promise((res) => {
      const q = d.transaction("posters").objectStore("posters").get(key);
      q.onsuccess = () => res((q.result as Stored) ?? null);
      q.onerror = () => res(null);
    });
  } catch {
    return null;
  }
}
async function writeBlob(key: string, value: Stored) {
  try {
    const d = await db();
    d.transaction("posters", "readwrite").objectStore("posters").put(value, key);
  } catch {
    /* storage full or blocked: the poster just isn't kept */
  }
}

// ---------- queue ----------
type Job = { key: string; item: Item; bg: PreviewBg; priority: number };
const queue: Job[] = [];
const queued = new Set<string>();
let running = 0;

function notify(key: string) {
  listeners.get(key)?.forEach((f) => f());
}

export function requestPoster(item: Item, bg: PreviewBg, priority = 0) {
  const key = keyOf(item, bg);
  if (cache.has(key)) return;
  const existing = queue.find((j) => j.key === key);
  if (existing) {
    existing.priority = Math.max(existing.priority, priority);
    return;
  }
  if (queued.has(key)) return;
  queued.add(key);
  // a picture already made (or shipped with the app) is read at once: it never waits in line
  // behind pictures still being made
  void saved(item, bg).then((found) => {
    if (found) {
      queued.delete(key);
      cache.set(key, { url: URL.createObjectURL(found.blob), crop: found.crop });
      return notify(key);
    }
    queue.push({ key, item, bg, priority });
    pump();
  });
}
const saved = async (item: Item, bg: PreviewBg) => (await readBlob(keyOf(item, bg))) ?? (await baked(item, bg));

// While the user drags, scrolls or zooms, no new shoot starts: the frame budget is theirs.
let quietAt = 0;
let wake: ReturnType<typeof setTimeout> | null = null;
export function holdPosters(ms = 350) {
  quietAt = Math.max(quietAt, performance.now() + ms);
}

// ---------- background warm-up ----------
// While nobody is touching the app, the pictures not made yet are made one at a time,
// so after a while every card in a 1000+ library opens to a ready picture.
let warmList: Item[] = [];
let warmBg: PreviewBg = "dark";
let idleAt = 0;
const IDLE_MS = 1500;
if (typeof window !== "undefined") {
  const touch = () => {
    idleAt = performance.now() + IDLE_MS;
  };
  for (const ev of ["pointerdown", "wheel", "keydown", "touchmove"]) window.addEventListener(ev, touch, { capture: true, passive: true });
  window.addEventListener("scroll", touch, { capture: true, passive: true });
}
async function storedKeys(): Promise<Set<string>> {
  try {
    const d = await db();
    return await new Promise((res) => {
      const q = d.transaction("posters").objectStore("posters").getAllKeys();
      q.onsuccess = () => res(new Set(q.result as string[]));
      q.onerror = () => res(new Set());
    });
  } catch {
    return new Set();
  }
}
/** Queue every picture that isn't on the device yet; they're made only while the app sits idle. */
export async function warmPosters(items: Item[], bg: PreviewBg) {
  const have = await storedKeys();
  warmBg = bg;
  warmList = items.filter((it) => !have.has(keyOf(it, bg)) && !cache.has(keyOf(it, bg)));
  pump();
}
export const postersLeft = () => warmList.length;

function dropIfUnwanted(key: string) {
  if (listeners.get(key)?.size) return;
  const i = queue.findIndex((j) => j.key === key);
  if (i >= 0 && queue[i].priority >= 0) {
    queue.splice(i, 1);
    queued.delete(key);
  }
}

function pump() {
  const wait = quietAt - performance.now();
  if (wait > 0) {
    if (!wake) wake = setTimeout(() => ((wake = null), pump()), wait + 20);
    return;
  }
  while (running < concurrency() && queue.length) {
    queue.sort((a, b) => b.priority - a.priority);
    const job = queue.shift()!;
    running++;
    run(job).finally(() => {
      running--;
      queued.delete(job.key);
      pump();
    });
  }
  // nothing on screen is waiting: make one picture in the background, if the app is idle
  if (!running && !queue.length && warmList.length) {
    const idle = idleAt - performance.now();
    if (idle > 0 || document.hidden) {
      if (!wake) wake = setTimeout(() => ((wake = null), pump()), Math.max(idle, 500) + 20);
      return;
    }
    const item = warmList.shift()!;
    const key = keyOf(item, warmBg);
    if (cache.has(key)) return pump();
    queued.add(key);
    running++;
    run({ key, item, bg: warmBg, priority: -10 }).finally(() => {
      running--;
      queued.delete(key);
      pump();
    });
  }
}

async function run(job: Job) {
  const stored = await saved(job.item, job.bg);
  if (stored?.blob) {
    cache.set(job.key, { url: URL.createObjectURL(stored.blob), crop: stored.crop });
    return notify(job.key);
  }
  try {
    let early: Stored | null = null;
    const shot = await shoot(job.item, job.bg, (first) => {
      // the quick picture shows at once; the final one replaces it if the screen changed after
      early = first;
      cache.set(job.key, { url: URL.createObjectURL(first.blob), crop: first.crop });
      notify(job.key);
    });
    if (shot) {
      if (shot !== early) {
        const prev = cache.get(job.key)?.url;
        cache.set(job.key, { url: URL.createObjectURL(shot.blob), crop: shot.crop });
        if (prev) setTimeout(() => URL.revokeObjectURL(prev), 5000);
      }
      writeBlob(job.key, shot);
    } else cache.set(job.key, { url: null, failed: true });
  } catch {
    cache.set(job.key, { url: null, failed: true });
  }
  notify(job.key);
}

/** A component the app ships with has its picture in the app already: fetched, then kept like any other. */
async function baked(item: Item, bg: PreviewBg): Promise<Stored | null> {
  const crop = PREBAKED[`${item.hash}:${item.viewport}:${bg}`];
  if (!crop) return null;
  try {
    const r = await fetch(`posters/${item.hash}-${item.viewport}-${bg}.webp`);
    if (!r.ok) return null;
    const value = { blob: await r.blob(), crop };
    writeBlob(keyOf(item, bg), value);
    return value;
  } catch {
    return null;
  }
}

let seq = 0;
async function shoot(item: Item, bg: PreviewBg, early?: (s: Stored) => void): Promise<Stored | null> {
  const dims = POSTER_DIMS[item.viewport];
  const src = await getSource(item.id);
  // a video's picture is one of its own frames (a page snapshot can't see inside a video)
  const vid = videoIdOf(src.files[0]?.code ?? "");
  const pic = imageIdOf(src.files[0]?.code ?? "");
  if (vid || pic) {
    const crop = cropOf(src.files[0]?.code ?? "");
    const blob = vid ? await videoPoster(vid, dims.w, dims.h, outW(item.viewport), crop) : await imagePoster(pic!, dims.w, dims.h, outW(item.viewport), crop);
    return blob ? { blob, crop: { x: 0, y: 0, w: dims.w, h: dims.h } } : null;
  }
  const css = await tailwindFor(allCode(src));
  const token = `poster${++seq}`;
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  // On screen but invisible: browsers pause animations in frames that are off screen.
  Object.assign(frame.style, {
    position: "fixed",
    left: "0",
    top: "0",
    width: dims.w + "px",
    height: dims.h + "px",
    border: "0",
    opacity: "0.001",
    pointerEvents: "none",
    zIndex: "-1",
  });
  const ready = new Promise<boolean>((res) => {
    const on = (e: MessageEvent) => {
      const d = e.data;
      if (!d || d.__atlas !== 1 || d.token !== token) return;
      window.removeEventListener("message", on);
      res(d.type === "ready");
    };
    window.addEventListener("message", on);
    setTimeout(() => {
      window.removeEventListener("message", on);
      res(true);
    }, 7000);
  });
  await compilerReady;
  frame.srcdoc = buildSrcDoc(item, src.files, { bg, token, thumb: true, css });
  document.body.appendChild(frame);
  try {
    const ok = await ready;
    if (!ok) return null;
    const doc = frame.contentDocument;
    if (!doc) return null;
    const snap = async (): Promise<Stored | null> => {
      // full-screen designs keep the whole screen; only small widgets are cropped to themselves
      let crop = item.layout === "full" ? null : contentBox(doc, dims.w, dims.h);
      // a logo's card is square: grow the crop to a square around it so nothing gets cut off
      if (crop && item.viewport === "square") crop = squareAround(crop, dims.w, dims.h);
      const blob = await rasterise(doc, dims.w, dims.h, outW(item.viewport), crop);
      return blob ? { blob, crop: crop ?? { x: 0, y: 0, w: dims.w, h: dims.h } } : null;
    };
    const max = settleMs();
    const t0 = performance.now();
    const w = watch(doc);
    try {
      await w.still(max);
      let shot = await snap();
      const at = performance.now();
      // still before the usual wait was over: show this picture now, then look once more at the
      // usual time, because some screens sit unchanged for a moment and then animate in
      if (early && shot && at - t0 < max) {
        early(shot);
        await new Promise((r) => setTimeout(r, Math.max(0, max - (performance.now() - t0))));
        if (w.changedSince(at)) shot = (await snap()) ?? shot;
      }
      return shot;
    } finally {
      w.stop();
    }
  } finally {
    frame.remove();
  }
}

/**
 * Watches a frame for movement, so the shutter can go as soon as the screen is still instead of
 * after a fixed wait: most screens are still within a few hundred milliseconds. Moving means the
 * page is still changing (Framer Motion writes styles every frame), a CSS animation that ends is
 * still playing, or a picture or font is still loading. Endless loops never stop, so `max` caps it.
 */
function watch(doc: Document) {
  const QUIET = 140;
  const t0 = performance.now();
  let last = t0;
  const mo = new MutationObserver(() => (last = performance.now()));
  mo.observe(doc, { subtree: true, childList: true, attributes: true, characterData: true });
  const busy = () => {
    const anims = doc.getAnimations ? doc.getAnimations() : [];
    if (anims.some((a) => a.playState === "running" && Number.isFinite(Number(a.effect?.getComputedTiming().endTime)))) return true;
    if (Array.from(doc.images).some((i) => !i.complete)) return true;
    return doc.fonts?.status === "loading";
  };
  // the frame's own animation frames: a screen only counts as still once they have been running
  let frames = 0;
  const win = doc.defaultView;
  const count = () => {
    frames++;
    if (frames < 8) win?.requestAnimationFrame(count);
  };
  win?.requestAnimationFrame(count);
  return {
    still: (max: number) =>
      new Promise<void>((done) => {
        const tick = () => {
          const now = performance.now();
          if (now - t0 >= max || (frames >= 8 && now - last >= QUIET && !busy())) return done();
          setTimeout(tick, 40);
        };
        setTimeout(tick, QUIET);
      }),
    changedSince: (t: number) => last > t || busy(),
    stop: () => mo.disconnect(),
  };
}

type Box = { x: number; y: number; w: number; h: number };

function squareAround(b: Box, W: number, H: number): Box {
  const side = Math.min(Math.max(b.w, b.h), W, H);
  const cx = b.x + b.w / 2,
    cy = b.y + b.h / 2;
  const x = Math.max(0, Math.min(W - side, cx - side / 2));
  const y = Math.max(0, Math.min(H - side, cy - side / 2));
  return { x, y, w: side, h: side };
}

/**
 * Where the component actually is. Small widgets (a button, an input, a toast) get cropped
 * to themselves with some air, the way a product is shot; full screens stay whole.
 */
function contentBox(doc: Document, W: number, H: number): Box | null {
  const win = doc.defaultView!;
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const el of Array.from(doc.body.querySelectorAll("*"))) {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (r.width > W * 0.85 && r.height > H * 0.85) continue; // full-bleed wrapper / background
    const cs = win.getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "contents" || Number(cs.opacity) < 0.05) continue;
    x0 = Math.min(x0, Math.max(0, r.left));
    y0 = Math.min(y0, Math.max(0, r.top));
    x1 = Math.max(x1, Math.min(W, r.right));
    y1 = Math.max(y1, Math.min(H, r.bottom));
  }
  if (!(x1 > x0 && y1 > y0)) return null;
  let bw = x1 - x0,
    bh = y1 - y0;
  if (bw * bh > W * H * 0.5) return null; // it's a screen, keep the whole thing
  const pad = Math.max(28, Math.max(bw, bh) * 0.22);
  let cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  bw += pad * 2;
  bh += pad * 2;
  // keep tiles from becoming slivers
  const aspect = bw / bh;
  if (aspect > 1.6) bh = bw / 1.6;
  if (aspect < 0.75) bw = bh * 0.75;
  bw = Math.min(bw, W);
  bh = Math.min(bh, H);
  cx = Math.min(Math.max(cx, bw / 2), W - bw / 2);
  cy = Math.min(Math.max(cy, bh / 2), H - bh / 2);
  return { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh };
}

async function rasterise(doc: Document, w: number, h: number, outW: number, crop: Box | null): Promise<Blob | null> {
  const clone = doc.documentElement.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("script").forEach((s) => s.remove());
  // canvases don't survive serialisation: swap each for an image of itself
  const live = doc.querySelectorAll("canvas");
  clone.querySelectorAll("canvas").forEach((c, i) => {
    try {
      const img = doc.createElement("img");
      img.src = (live[i] as HTMLCanvasElement).toDataURL();
      img.setAttribute("style", c.getAttribute("style") ?? "");
      img.className = c.className;
      img.width = (live[i] as HTMLCanvasElement).width;
      c.replaceWith(img);
    } catch {
      c.remove();
    }
  });
  // carry over values typed into inputs
  const liveInputs = doc.querySelectorAll("input,textarea");
  clone.querySelectorAll("input,textarea").forEach((el, i) => {
    const v = (liveInputs[i] as HTMLInputElement)?.value;
    if (v) el.setAttribute("value", v);
  });
  clone.style.width = w + "px";
  clone.style.height = h + "px";
  const xml = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject x="0" y="0" width="100%" height="100%">${xml}</foreignObject></svg>`;
  const img = new Image();
  img.decoding = "async";
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const src = crop ?? { x: 0, y: 0, w, h };
  const ow = crop ? Math.min(outW, 400) : outW;
  const outH = Math.round((src.h * ow) / src.w);
  const canvas = document.createElement("canvas");
  canvas.width = ow;
  canvas.height = outH;
  const g = canvas.getContext("2d")!;
  g.drawImage(img, src.x, src.y, src.w, src.h, 0, 0, ow, outH);
  return await new Promise((res) => canvas.toBlob((b) => res(b), "image/webp", 0.86));
}

/** The poster for an item (object URL), or null while it's being made. Asks for it if needed. */
export function usePoster(item: Item | undefined, bg: PreviewBg, priority = 0): { url: string | null; failed: boolean; crop?: Crop } {
  const key = item ? keyOf(item, bg) : "";
  const [, bump] = useState(0);
  useEffect(() => {
    if (!item) return;
    let set = listeners.get(key);
    if (!set) listeners.set(key, (set = new Set()));
    const f = () => bump((n) => n + 1);
    set.add(f);
    requestPoster(item, bg, priority);
    return () => {
      set!.delete(f);
      // scrolled past before its turn: leave the line, so cards on screen go first
      dropIfUnwanted(key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const e = key ? cache.get(key) : undefined;
  return { url: e?.url ?? null, failed: !!e?.failed, crop: e?.crop };
}

/** Promise form, for code outside React. */
export function whenPoster(item: Item, bg: PreviewBg, priority = 0): Promise<{ url: string | null; failed: boolean }> {
  const key = keyOf(item, bg);
  const hit = cache.get(key);
  if (hit) return Promise.resolve({ url: hit.url, failed: !!hit.failed });
  return new Promise((res) => {
    let set = listeners.get(key);
    if (!set) listeners.set(key, (set = new Set()));
    const f = () => {
      const e = cache.get(key);
      if (!e) return;
      set!.delete(f);
      res({ url: e.url, failed: !!e.failed });
    };
    set.add(f);
    requestPoster(item, bg, priority);
  });
}
