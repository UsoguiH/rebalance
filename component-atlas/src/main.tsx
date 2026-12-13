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
  // first start (no copy yet): the intro plays on the live page as soon as it is drawn.
  // Cards drawn until it is over stay still afterwards (the intro already brought them in).
  const calm = () => (win.__atlasCalm = Math.max(win.__atlasIntroEnd ?? 0, performance.now()) + 300);
  if (!fromCopy) requestAnimationFrame(() => requestAnimationFrame(() => (intro()?.(mount), calm())));
  else calm();
  if (shell) handOver(shell, fromCopy, mount);
  setTimeout(() => html.classList.remove("atlas-snap"), 900);
  keepShell();
}

/** The copy steps aside once the live page shows the same pictures (or after a short wait). */
function handOver(shell: HTMLElement, fromCopy: boolean, mount: HTMLElement) {
  const want = fromCopy ? shell.querySelectorAll("img").length : 0;
  const start = performance.now();
  // the live page matches the copy (same pictures, same order, nothing rises again); a short
  // cross-fade covers the frame the browser needs to draw text it is showing for the first time
  const go = () => {
    shell.style.transition = "opacity .16s linear";
    shell.style.opacity = "0";
    setTimeout(() => shell.remove(), 180);
  };
  let frames = 0;
  const check = () => {
    // the copy is showing the intro: it stays until the intro has played out
    const introEnd = win.__atlasIntroEnd ?? 0;
    if (performance.now() < introEnd || !mount.firstElementChild) return requestAnimationFrame(check);
    const shown = [...mount.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth).length;
    // ...and the live page has had a few frames to settle underneath
    if (++frames >= 4 && (shown >= want || performance.now() - Math.max(start, introEnd) > 700)) return go();
    requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
}
type IntroWindow = Window & { __atlasIntro?: (root: Element) => void; __atlasIntroEnd?: number; __atlasCalm?: number };
const win = window as IntroWindow;
win.__atlasCalm = Infinity;
/** The intro lives in index.html, so it can play before this code has even arrived. */
const intro = () => win.__atlasIntro;
const stop = subscribe(draw);
draw();
