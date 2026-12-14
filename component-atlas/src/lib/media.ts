import type { Item, Viewport } from "../types";

// Videos: a screen you only have as a recording (an onboarding, a splash, a login) is kept as
// the real video file, in its own database next to the card pictures, never turned into text, so
// a 20 MB clip costs the library nothing until you open it. The component itself is a tiny page
// that fetches its video from that database and plays it muted, looping, filling the screen.

const DB = "component-atlas-media";
const STORE = "media";
const MAX_BYTES = 300 * 1024 * 1024;

let dbp: Promise<IDBDatabase> | null = null;
function db() {
  if (!dbp)
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  return dbp;
}

export async function putMedia(id: string, blob: Blob) {
  const d = await db();
  await new Promise<void>((res, rej) => {
    const tx = d.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, id);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error);
  });
}

export async function getMedia(id: string): Promise<Blob | null> {
  try {
    const d = await db();
    return await new Promise((res) => {
      const q = d.transaction(STORE).objectStore(STORE).get(id);
      q.onsuccess = () => res((q.result as Blob) ?? null);
      q.onerror = () => res(null);
    });
  } catch {
    return null;
  }
}

/** Videos whose component is gone for good (not just deleted with Undo still on screen). */
export async function pruneMedia(keep: Set<string>) {
  try {
    const d = await db();
    const keys = await new Promise<string[]>((res) => {
      const q = d.transaction(STORE).objectStore(STORE).getAllKeys();
      q.onsuccess = () => res(q.result as string[]);
      q.onerror = () => res([]);
    });
    // sounds and motion clips (keys "clip-…") look after their own files
    const gone = keys.filter((k) => !keep.has(k) && !String(k).startsWith("clip-"));
    if (!gone.length) return;
    const tx = d.transaction(STORE, "readwrite");
    for (const k of gone) tx.objectStore(STORE).delete(k);
  } catch {
    /* next time */
  }
}

/** Starting over empties the components' videos; sounds and motion stay, like prompts. */
export async function wipeMedia() {
  try {
    const d = await db();
    const keys = await mediaKeys();
    const tx = d.transaction(STORE, "readwrite");
    for (const k of keys) if (!k.startsWith("clip-")) tx.objectStore(STORE).delete(k);
  } catch {
    /* nothing kept */
  }
}

export async function mediaKeys(): Promise<string[]> {
  try {
    const d = await db();
    return await new Promise((res) => {
      const q = d.transaction(STORE).objectStore(STORE).getAllKeys();
      q.onsuccess = () => res((q.result as IDBValidKey[]).map(String));
      q.onerror = () => res([]);
    });
  } catch {
    return [];
  }
}

export async function deleteMedia(keys: string[]) {
  if (!keys.length) return;
  try {
    const d = await db();
    const tx = d.transaction(STORE, "readwrite");
    for (const k of keys) tx.objectStore(STORE).delete(k);
  } catch {
    /* next time */
  }
}

export const VIDEO_TAG = "video";
export const isVideoFile = (f: File | Blob) => /^video\//.test(f.type) || /\.(mp4|m4v|mov|webm)$/i.test((f as File).name ?? "");
export const isVideoItem = (it: Pick<Item, "tags">) => it.tags.includes(VIDEO_TAG);
export const videoIdOf = (code: string) => code.match(/<meta name="atlas-video" content="([\w-]+)">/)?.[1] ?? null;

// ---------- pictures: a screenshot of a screen, kept like a video ----------
export const IMAGE_TAG = "image";
/** A picture of a screen (not a vector: an .svg is code). */
export const isPictureFile = (f: File | Blob) => /^image\/(png|jpe?g|webp|gif|avif|heic|heif|bmp)$/.test(f.type) || /\.(png|jpe?g|webp|gif|avif|heic|heif|bmp)$/i.test((f as File).name ?? "");
export const isImageItem = (it: Pick<Item, "tags">) => it.tags.includes(IMAGE_TAG);
/** Kept in this device's media storage: a video or a picture. */
export const isMediaItem = (it: Pick<Item, "tags">) => isVideoItem(it) || isImageItem(it);
export const imageIdOf = (code: string) => code.match(/<meta name="atlas-image" content="([\w-]+)">/)?.[1] ?? null;

/** The component: a page that shows its picture from the library's own storage; a long one scrolls. */
export function imagePage(id: string, name: string, crop?: PageCrop | null) {
  const title = name.replace(/[<&"]/g, " ");
  const css = crop
    ? `html,body{margin:0;min-height:100%;background:#000}.f{position:relative;width:100%;aspect-ratio:${ratioOf(crop)};overflow:hidden}img{${inner(crop)}}`
    : `html,body{margin:0;min-height:100%;background:#000}img{display:block;width:100%;height:auto}`;
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="atlas-image" content="${id}">${cropMeta(crop)}
<title>${title}</title>
<style>${css}</style>
</head>
<body>
${crop ? '<div class="f"><img id="i" alt=""></div>' : '<img id="i" alt="">'}
<script>
// the picture lives in this library's storage (component-atlas-media), not in this file
(function () {
  var r = indexedDB.open("${DB}", 1);
  r.onupgradeneeded = function () { r.result.createObjectStore("${STORE}"); };
  r.onsuccess = function () {
    var q = r.result.transaction("${STORE}").objectStore("${STORE}").get("${id}");
    q.onsuccess = function () { if (q.result) document.getElementById("i").src = URL.createObjectURL(q.result); };
  };
})();
</script>
</body>
</html>
`;
}

export interface PickedImage {
  file: File;
  name: string;
  url: string;
  w: number;
  h: number;
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => rej(new Error("not a picture this browser can show"));
    im.src = url;
  });
}

/** Read a chosen picture: its size, and whether this browser can show it at all. */
export async function readImage(file: File): Promise<PickedImage | null> {
  if (!isPictureFile(file) || file.size > 60 * 1024 * 1024) return null;
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImage(url);
    return { file, name: prettyName(file.name || "Screenshot").replace(/^Video$/, "Screenshot"), url, w: im.naturalWidth, h: im.naturalHeight };
  } catch {
    URL.revokeObjectURL(url);
    return null;
  }
}

/** The card's picture: the top of the screenshot, filling the card. */
export async function imagePoster(id: string, W: number, H: number, outW: number, crop?: PageCrop | null): Promise<Blob | null> {
  const blob = await getMedia(id);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  try {
    const im = await loadImage(url);
    const outH = Math.round((outW * H) / W);
    const c = document.createElement("canvas");
    c.width = outW;
    c.height = outH;
    const g = c.getContext("2d");
    if (!g || !im.naturalWidth) return null;
    // the part to show: the crop, or the whole picture
    const sx = crop ? crop.x * im.naturalWidth : 0, sy = crop ? crop.y * im.naturalHeight : 0;
    const sw = crop ? crop.w * im.naturalWidth : im.naturalWidth, sh = crop ? crop.h * im.naturalHeight : im.naturalHeight;
    const k = Math.max(outW / sw, outH / sh);
    const dw = sw * k;
    g.fillStyle = "#000";
    g.fillRect(0, 0, outW, outH);
    g.imageSmoothingQuality = "high";
    g.drawImage(im, sx, sy, sw, sh, (outW - dw) / 2, 0, dw, sh * k); // from the top: a long screenshot starts where the screen does
    return await new Promise((res) => c.toBlob((b) => res(b), "image/webp", 0.88));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** A crop kept in a screen's own page: the part shown, as fractions of the frame, and the frame's size. */
export type PageCrop = { x: number; y: number; w: number; h: number; W: number; H: number };
const n4 = (v: number) => Math.round(v * 10000) / 10000;
export function cropOf(code: string): PageCrop | null {
  const m = code.match(/<meta name="atlas-crop" content="([\d.,]+)">/);
  if (!m) return null;
  const [x, y, w, h, W, H] = m[1].split(",").map(Number);
  return w > 0 && h > 0 && W > 0 && H > 0 ? { x, y, w, h, W, H } : null;
}
const cropMeta = (c?: PageCrop | null) => (c ? `\n<meta name="atlas-crop" content="${[n4(c.x), n4(c.y), n4(c.w), n4(c.h), c.W, c.H].join(",")}">` : "");
/** Where the media sits inside its frame so that only the cropped part shows. */
const inner = (c: PageCrop) => `position:absolute;display:block;left:${n4((-c.x / c.w) * 100)}%;top:${n4((-c.y / c.h) * 100)}%;width:${n4(100 / c.w)}%;height:${n4(100 / c.h)}%;max-width:none;object-fit:fill`;
const ratioOf = (c: PageCrop) => n4((c.w * c.W) / (c.h * c.H));

/** The component: a page that plays its video from the library's own storage. Cropped, it shows exactly the part chosen, whole. */
export function videoPage(id: string, name: string, crop?: PageCrop | null) {
  const title = name.replace(/[<&"]/g, " ");
  const r = crop ? ratioOf(crop) : 0;
  const css = crop
    ? `html,body{margin:0;height:100%;background:#000;overflow:hidden}.f{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);overflow:hidden;width:min(100vw,calc(100vh * ${r}));height:min(100vh,calc(100vw / ${r}))}video{${inner(crop)}}`
    : `html,body{margin:0;height:100%;background:#000;overflow:hidden}video{display:block;width:100%;height:100%;object-fit:cover}`;
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="atlas-video" content="${id}">${cropMeta(crop)}
<title>${title}</title>
<style>${css}</style>
</head>
<body>
${crop ? '<div class="f"><video id="v" autoplay muted loop playsinline></video></div>' : '<video id="v" autoplay muted loop playsinline></video>'}
<script>
// the video lives in this library's storage (component-atlas-media), not in this file
(function () {
  var v = document.getElementById("v");
  var r = indexedDB.open("${DB}", 1);
  r.onupgradeneeded = function () { r.result.createObjectStore("${STORE}"); };
  r.onsuccess = function () {
    var q = r.result.transaction("${STORE}").objectStore("${STORE}").get("${id}");
    q.onsuccess = function () {
      if (!q.result) return;
      v.src = URL.createObjectURL(q.result);
      var p = v.play && v.play();
      if (p && p.catch) p.catch(function () {});
    };
  };
})();
</script>
</body>
</html>
`;
}

export interface PickedVideo {
  file: File;
  name: string;
  url: string; // to show it while choosing
  w: number;
  h: number;
  seconds: number;
}

const prettyName = (file: string) =>
  file
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase()) || "Video";

function loadVideo(url: string) {
  return new Promise<HTMLVideoElement>((res, rej) => {
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    v.onloadeddata = () => res(v);
    v.onerror = () => rej(new Error("not a video this browser can play"));
    v.src = url;
    v.load();
  });
}

/** Read a chosen video: its size and length, and whether this browser can play it at all. */
export async function readVideo(file: File): Promise<PickedVideo | null> {
  if (!isVideoFile(file) || file.size > MAX_BYTES) return null;
  const url = URL.createObjectURL(file);
  try {
    const v = await loadVideo(url);
    return { file, name: prettyName(file.name || "Video"), url, w: v.videoWidth, h: v.videoHeight, seconds: v.duration || 0 };
  } catch {
    URL.revokeObjectURL(url);
    return null;
  }
}

/** Phone recordings are tall, screen recordings of a site are wide. */
export function viewportOf(w: number, h: number): Viewport {
  if (!w || !h) return "mobile";
  const r = h / w;
  return r > 1.25 ? "mobile" : r > 0.9 ? "tablet" : "desktop";
}

/** The card's picture: one frame from a little way in (the first is often still black), cropped to fill. */
export async function videoPoster(id: string, W: number, H: number, outW: number, crop?: PageCrop | null): Promise<Blob | null> {
  const blob = await getMedia(id);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  try {
    const v = await loadVideo(url);
    const at = Math.min(2.5, (v.duration || 0) * 0.35);
    if (at > 0.05) {
      await new Promise<void>((res) => {
        const done = () => res();
        v.addEventListener("seeked", done, { once: true });
        setTimeout(done, 2500);
        v.currentTime = at;
      });
    }
    const outH = Math.round((outW * H) / W);
    const c = document.createElement("canvas");
    c.width = outW;
    c.height = outH;
    const g = c.getContext("2d");
    if (!g || !v.videoWidth) return null;
    const sx = crop ? crop.x * v.videoWidth : 0, sy = crop ? crop.y * v.videoHeight : 0;
    const sw = crop ? crop.w * v.videoWidth : v.videoWidth, sh = crop ? crop.h * v.videoHeight : v.videoHeight;
    const k = Math.max(outW / sw, outH / sh);
    const dw = sw * k,
      dh = sh * k;
    g.fillStyle = "#000";
    g.fillRect(0, 0, outW, outH);
    g.drawImage(v, sx, sy, sw, sh, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
    return await new Promise((res) => c.toBlob((b) => res(b), "image/jpeg", 0.86));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Save the video itself to the device. */
export async function downloadVideo(item: Item, code: string) {
  const id = videoIdOf(code) ?? imageIdOf(code);
  const blob = id ? await getMedia(id) : null;
  if (!blob) return false;
  const pic = /^image\//.test(blob.type) ? (blob.type.split("/")[1] || "png").replace("jpeg", "jpg").replace(/\+.*/, "") : null;
  const ext = pic ?? (/webm/.test(blob.type) ? "webm" : /quicktime/.test(blob.type) ? "mov" : "mp4");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${item.name.replace(/[\\/:*?"<>|]+/g, " ").trim() || "video"}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}
