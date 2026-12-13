import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Figtree, self-hosted (SIL Open Font License): the one typeface for all app text.
import "@fontsource/figtree/300.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "./fonts-licensed.css";
import "./index.css";
import "./lib/theme";
import "./lib/ripple";
import App from "./App";
import { boot, getState, subscribe } from "./lib/store";
import { keepShell } from "./lib/shell";
import { keepStills } from "./lib/intro";

// First launch only: the starter pack plus ~1,200 generated variants. Loaded on demand,
// so everyday starts never download it.
const firstLaunch = async () => {
  const { starterPack, stressPack } = await import("./seed");
  return [...(await starterPack()), ...stressPack(1200)];
};

// Read the library first, then draw. Until then index.html shows the start page as it was,
// so the app replaces it in a single frame instead of flashing a spinner in between.
boot(firstLaunch);
const isReady = () => {
  const s = getState();
  return s.ready && (s.seeded || s.items.length > 0);
};
let drawn = false;
function draw() {
  if (drawn || !isReady()) return;
  drawn = true;
  stop();
  const html = document.documentElement;
  const host = document.getElementById("root")!;
  const shell = host.querySelector<HTMLElement>(".atlas-shell");
  const fromCopy = html.classList.contains("atlas-snap");
  if (shell && fromCopy) keepStills(shell);
  // the app draws underneath the copy, so the two swap without a gap
  const mount = document.createElement("div");
  mount.id = "app";
  host.appendChild(mount);
  createRoot(mount).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  // the first page is simply there: cards drawn in the next moments don't rise in
  win.__atlasCalm = performance.now() + 400;
  if (shell) handOver(shell, fromCopy, mount);
  setTimeout(() => html.classList.remove("atlas-snap"), 900);
  keepShell();
}

/** The start page steps aside once the live page shows the same pictures (or after a short wait). */
function handOver(shell: HTMLElement, fromCopy: boolean, mount: HTMLElement) {
  const want = fromCopy ? shell.querySelectorAll("img").length : 0;
  const start = performance.now();
  // the live page matches the copy (same pictures, same order, nothing rises); from the outline,
  // the shimmering shapes turn into the real ones. A short cross-fade either way.
  const go = () => {
    shell.style.transition = "opacity .16s linear";
    shell.style.opacity = "0";
    setTimeout(() => shell.remove(), 180);
  };
  let frames = 0;
  const check = () => {
    if (!mount.firstElementChild) return requestAnimationFrame(check);
    const shown = [...mount.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth).length;
    // ...and the live page has had a few frames to settle underneath
    // ...and the settle-in drawn by index.html has ended
    if (++frames >= 4 && performance.now() >= (win.__atlasIntroEnd ?? 0) && (shown >= want || performance.now() - start > 700)) return go();
    requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
}
const win = window as Window & { __atlasCalm?: number; __atlasIntroEnd?: number };
win.__atlasCalm = Infinity;
const stop = subscribe(draw);
draw();
