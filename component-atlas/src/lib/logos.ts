import type { Item, SourceFile } from "../types";
import { allRooms } from "./store";
import { getSource } from "./source";

/** A logo picked by the person, ready to add. */
export interface PickedLogo {
  name: string;
  files: SourceFile[];
  thumb: string; // something an <img> can show
  format: string; // svg, png, jpg…: shown under the card instead of tags
}

const MAX = 1600; // longest side we keep for a photo-like logo; enough for any card or page
const IMAGE = /^image\//;

export const isImage = (f: File) => IMAGE.test(f.type) || /\.(png|jpe?g|webp|gif|svg|avif|ico)$/i.test(f.name);
export const isLogoRoom = (roomId?: string | null) => !!roomId && allRooms().map.get(roomId)?.viewport === "square";
export const logoRoomId = () => allRooms().all.find((r) => r.viewport === "square")?.id;

const prettyName = (file: string) =>
  file
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase()) || "Logo";

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });

const readAs = (f: Blob, how: "text" | "url") =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    if (how === "text") r.readAsText(f);
    else r.readAsDataURL(f);
  });

/**
 * Is the logo dark ink on nothing, light ink on nothing, or a picture with its own background?
 * A dark logo on the dark stage would vanish, so each logo carries the background it needs.
 */
function toneOf(img: HTMLImageElement): "dark" | "light" | null {
  const s = 48;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  try {
    g.drawImage(img, 0, 0, s, s);
    const d = g.getImageData(0, 0, s, s).data;
    let seen = 0,
      clear = 0,
      lum = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) {
        clear++;
        continue;
      }
      seen++;
      lum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    }
    if (!seen || clear < (s * s) / 10) return null; // fills its square: it brings its own background
    return lum / seen < 110 ? "dark" : "light";
  } catch {
    return null;
  }
}

const stageFor = (tone: "dark" | "light" | null) =>
  tone ? `<style data-logo>html,body{background:${tone === "dark" ? "#ffffff" : "#0b0d14"}!important}</style>\n` : "";

/** Read one image file (or pasted image) into a logo. Returns null for anything that isn't one. */
export async function readLogo(file: File | Blob, fileName = (file as File).name || "logo.png"): Promise<PickedLogo | null> {
  const name = prettyName(fileName);
  const svg = /svg/.test(file.type) || /\.svg$/i.test(fileName);
  if (svg) {
    const text = (await readAs(file, "text")).replace(/^﻿/, "").trim();
    if (!/<svg[\s>]/i.test(text)) return null;
    const thumb = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text);
    const img = await loadImage(thumb).catch(() => null);
    const code = stageFor(img ? toneOf(img) : null) + text.replace(/^<\?xml[^>]*>\s*/i, "");
    return { name, thumb, format: "svg", files: [{ path: fileName.replace(/[^\w.-]+/g, "-"), code }] };
  }
  if (!IMAGE.test(file.type) && !/\.(png|jpe?g|webp|gif|avif|ico)$/i.test(fileName)) return null;
  let url = await readAs(file, "url");
  const img = await loadImage(url).catch(() => null);
  if (!img) return null;
  const big = Math.max(img.naturalWidth, img.naturalHeight);
  // giant images are shrunk so 1,000 logos stay quick to load and save
  if (big > MAX && !/gif/.test(file.type)) {
    const k = MAX / big;
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    url = c.toDataURL(/jpe?g/.test(file.type) ? "image/jpeg" : "image/png", 0.92);
  }
  const alt = name.replace(/"/g, "&quot;");
  const code = `${stageFor(toneOf(img))}<img src="${url}" alt="${alt}" style="display:block;max-width:min(100%,${img.naturalWidth}px);max-height:calc(100vh - 48px);width:auto;height:auto;object-fit:contain">`;
  const format = (url.slice(5).split(/[;,]/)[0].split("/")[1] || "png").replace("jpeg", "jpg");
  return { name, thumb: url, format, files: [{ path: fileName.replace(/\.[a-z0-9]+$/i, "").replace(/[^\w.-]+/g, "-") + ".html", code }] };
}

export async function readLogos(files: (File | Blob)[]): Promise<{ logos: PickedLogo[]; skipped: number }> {
  const got = await Promise.all(files.map((f) => readLogo(f).catch(() => null)));
  const logos = got.filter(Boolean) as PickedLogo[];
  return { logos, skipped: got.length - logos.length };
}

/** Images on the clipboard, when the browser lets us read them. */
export async function clipboardLogos(): Promise<PickedLogo[] | null> {
  if (!navigator.clipboard?.read) return null;
  const items = await navigator.clipboard.read();
  const out: PickedLogo[] = [];
  let n = 0;
  for (const it of items) {
    const type = it.types.find((t) => t.startsWith("image/"));
    if (type) {
      const blob = await it.getType(type);
      const logo = await readLogo(blob, `Pasted logo${++n > 1 ? " " + n : ""}.${type.split("/")[1].replace("svg+xml", "svg")}`);
      if (logo) out.push(logo);
    } else if (it.types.includes("text/plain")) {
      const text = await (await it.getType("text/plain")).text();
      if (/^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(text)) {
        const logo = await readLogo(new Blob([text], { type: "image/svg+xml" }), "Pasted logo.svg");
        if (logo) out.push(logo);
      }
    }
  }
  return out;
}

/** data:…;base64,… to a Blob, without fetch (some pages forbid fetching data: URLs). */
function dataToBlob(url: string): Blob {
  const [head, body] = url.split(",", 2);
  const type = head.slice(5).split(";")[0] || "image/png";
  if (!/;base64/i.test(head)) return new Blob([decodeURIComponent(body)], { type });
  const bin = atob(body);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type });
}

/** The logo as a file someone can keep: the SVG itself, or the picture inside. */
export async function logoFile(item: Item): Promise<{ blob: Blob; ext: string } | null> {
  const src = await getSource(item.id);
  const code = src.files[0]?.code ?? "";
  const svg = code.match(/<svg[\s\S]*<\/svg>/i)?.[0];
  if (svg) return { blob: new Blob([svg], { type: "image/svg+xml" }), ext: "svg" };
  const url = code.match(/<img[^>]+src="(data:[^"]+)"/i)?.[1];
  if (!url) return null;
  const blob = dataToBlob(url);
  return { blob, ext: (blob.type.split("/")[1] || "png").replace("jpeg", "jpg") };
}

export const isPictureLogo = (code: string) => /^\s*(<style data-logo>[^<]*<\/style>\s*)?<img /i.test(code);

/** Save the logo to the device. */
export async function downloadLogo(item: Item) {
  const f = await logoFile(item);
  if (!f) return false;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(f.blob);
  a.download = `${item.name.replace(/[\\/:*?"<>|]+/g, " ").trim() || "logo"}.${f.ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}

/** Put the logo on the clipboard as a picture, so it pastes into Figma, Slides or chat. */
export async function copyLogo(item: Item): Promise<boolean> {
  if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") return false;
  // the promise is handed over at once: Safari only allows clipboard writes inside the tap
  const png = (async () => {
    const f = await logoFile(item);
    if (!f) throw new Error("no logo");
    const url = URL.createObjectURL(f.blob);
    try {
      const img = await loadImage(url);
      const k = Math.min(4, 1024 / Math.max(img.naturalWidth || 512, img.naturalHeight || 512));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round((img.naturalWidth || 512) * k));
      c.height = Math.max(1, Math.round((img.naturalHeight || 512) * k));
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("no image"))), "image/png"));
    } finally {
      URL.revokeObjectURL(url);
    }
  })();
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    return true;
  } catch {
    return false;
  }
}
