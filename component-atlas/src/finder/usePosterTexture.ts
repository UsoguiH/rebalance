import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";

const loader = new THREE.TextureLoader();
const textures = new Map<string, THREE.Texture>();

/** A GPU texture for a poster URL (shared between tiles), or null while it loads. */
export function usePosterTexture(url: string | null) {
  const [tex, setTex] = useState<THREE.Texture | null>(() => (url ? textures.get(url) ?? null : null));
  useEffect(() => {
    if (!url) return setTex(null);
    const hit = textures.get(url);
    if (hit) return setTex(hit);
    let live = true;
    loader.load(url, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      textures.set(url, t);
      if (live) setTex(t);
    });
    return () => {
      live = false;
    };
  }, [url]);
  return tex;
}

const covers = new Map<string, THREE.Texture>();
const loadImg = (url: string) =>
  new Promise<HTMLImageElement | null>((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = url;
  });

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Draw a warehouse "box cover": the picture in a dark window, the name and count printed below. */
async function drawCover(url: string | null, name: string, caption: string) {
  const W = 600;
  const H = 720;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, W, H);
  // the window
  const pad = 26;
  const win = { x: pad, y: pad, w: W - pad * 2, h: 480 };
  g.save();
  roundRect(g, win.x, win.y, win.w, win.h, 30);
  g.clip();
  g.fillStyle = "#121214";
  g.fillRect(win.x, win.y, win.w, win.h);
  const img = url ? await loadImg(url) : null;
  if (img) {
    // contain, with a little air, the way the shelf shows a lone shoe
    const k = Math.min((win.w - 36) / img.width, (win.h - 36) / img.height);
    const w = img.width * k;
    const h = img.height * k;
    g.drawImage(img, win.x + (win.w - w) / 2, win.y + (win.h - h) / 2, w, h);
  }
  g.restore();
  try {
    await Promise.all([document.fonts.load("700 66px Inter"), document.fonts.load("500 42px Inter")]);
  } catch {
    /* system font then */
  }
  g.textBaseline = "alphabetic";
  g.fillStyle = "#111";
  g.font = "700 66px Inter, ui-sans-serif, system-ui, sans-serif";
  let label = name;
  while (g.measureText(label).width > W - pad * 2 - 8 && label.length > 3) label = label.slice(0, -2).trimEnd() + "…";
  g.fillText(label, pad + 4, win.y + win.h + 92);
  g.fillStyle = "#8e8e93";
  g.font = "500 42px Inter, ui-sans-serif, system-ui, sans-serif";
  g.fillText(caption, pad + 4, win.y + win.h + 152);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The cover for a warehouse card; null until its picture is ready (or known to be missing). */
export function useCoverTexture(url: string | null, name: string, caption: string, failed: boolean, enabled = true) {
  // drawn at once with the name (an empty window), redrawn when the picture lands
  const on = enabled;
  void failed;
  const key = `${url}|${name}|${caption}`;
  const [tex, setTex] = useState<THREE.Texture | null>(() => covers.get(key) ?? null);
  useEffect(() => {
    if (!on) return;
    const hit = covers.get(key);
    if (hit) return setTex(hit);
    let live = true;
    drawCover(url, name, caption).then((t) => {
      covers.set(key, t);
      if (live) setTex(t);
    });
    return () => {
      live = false;
    };
  }, [key, on]); // eslint-disable-line react-hooks/exhaustive-deps
  return tex;
}

/**
 * What a component shows until its picture is shot: a dark card with its name, in the
 * picture's own shape, so the first view already reads instead of a wall of grey boxes.
 */
export function useNameCard(name: string, caption: string, aspect: number, on: boolean) {
  const tex = useMemo(() => {
    if (!on || typeof document === "undefined") return null;
    const S = 320;
    const w = Math.round(aspect >= 1 ? S : S * aspect);
    const h = Math.round(aspect >= 1 ? S / aspect : S);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    if (!g) return null;
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#26262a");
    grad.addColorStop(1, "#141416");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    // name, wrapped to three lines, centred
    const size = Math.round(Math.min(w, h) * 0.13);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `700 ${size}px Inter, ui-sans-serif, system-ui, sans-serif`;
    const max = w * 0.82;
    const lines: string[] = [];
    let line = "";
    for (const word of name.split(/\s+/)) {
      const next = line ? line + " " + word : word;
      if (g.measureText(next).width <= max || !line) line = next;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
    if (lines.length > 3) lines.splice(3, lines.length, lines[2] + "…");
    const lh = size * 1.18;
    const top = h / 2 - ((lines.length - 1) * lh) / 2 - (caption ? size * 0.45 : 0);
    lines.forEach((l, i) => g.fillText(l, w / 2, top + i * lh, max));
    if (caption) {
      g.fillStyle = "#8e8e93";
      g.font = `500 ${Math.round(size * 0.62)}px Inter, ui-sans-serif, system-ui, sans-serif`;
      g.fillText(caption, w / 2, top + lines.length * lh + size * 0.25, max);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [name, caption, aspect, on]);
  useEffect(() => () => tex?.dispose(), [tex]);
  return tex;
}
