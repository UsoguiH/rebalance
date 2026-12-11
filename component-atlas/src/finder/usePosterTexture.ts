import { useEffect, useState } from "react";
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
  const win = { x: pad, y: pad, w: W - pad * 2, h: 520 };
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
    await Promise.all([document.fonts.load("700 50px Inter"), document.fonts.load("500 34px Inter")]);
  } catch {
    /* system font then */
  }
  g.textBaseline = "alphabetic";
  g.fillStyle = "#111";
  g.font = "700 50px Inter, ui-sans-serif, system-ui, sans-serif";
  let label = name;
  while (g.measureText(label).width > W - pad * 2 - 8 && label.length > 3) label = label.slice(0, -2).trimEnd() + "…";
  g.fillText(label, pad + 4, win.y + win.h + 78);
  g.fillStyle = "#8e8e93";
  g.font = "500 34px Inter, ui-sans-serif, system-ui, sans-serif";
  g.fillText(caption, pad + 4, win.y + win.h + 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The cover for a warehouse card; null until its picture is ready (or known to be missing). */
export function useCoverTexture(url: string | null, name: string, caption: string, failed: boolean) {
  const on = url !== null || failed;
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
