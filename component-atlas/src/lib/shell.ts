import { getState } from "./store";
import { getUi } from "./ui";

// Instant start. index.html paints a copy of the start page the moment the HTML arrives, before
// the app's code has even downloaded; the app then takes over in one frame, in the same place.
// The copy is taken here, of the real page, whenever the start page is at rest.

const KEY = "atlas.shell";
const MAX = 300_000; // characters: a start page is far smaller; anything bigger isn't worth keeping

/** The app's own script: a new version of the app never shows an old copy. */
const build = () => document.querySelector('script[type="module"][src]')?.getAttribute("src") ?? "";

function atRest() {
  const u = getUi();
  if (u.screen !== "home" || u.search || u.sheet || u.fullId || u.menu || u.insights || u.drawer || u.alert || u.collection) return false;
  if (getState().toasts.length) return false;
  const scroller = document.querySelector<HTMLElement>("[data-atlas-scroll]");
  return !!scroller && scroller.scrollTop === 0;
}

/** A small still of a picture on screen: sharp enough for a few hundred milliseconds, tiny to keep.
 *  Each picture is shrunk once: saving the copy again reuses it. */
const shrunk = new Map<string, string>();
function shrink(img: HTMLImageElement, cssWidth: number) {
  const key = img.src + "@" + Math.round(cssWidth);
  let still = shrunk.get(key);
  if (still === undefined) {
    still = encode(img, cssWidth);
    if (shrunk.size > 60) shrunk.clear();
    shrunk.set(key, still);
  }
  return still;
}
function encode(img: HTMLImageElement, cssWidth: number) {
  try {
    const w = Math.min(img.naturalWidth, Math.round(cssWidth * Math.min(devicePixelRatio || 1, 2)));
    const h = Math.round((img.naturalHeight * w) / img.naturalWidth);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.getContext("2d")!.drawImage(img, 0, 0, w, h);
    const webp = c.toDataURL("image/webp", 0.72);
    return webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/jpeg", 0.72);
  } catch {
    return "";
  }
}

/** Pictures on screen that have no still yet. */
function unshrunk() {
  return [...document.querySelectorAll<HTMLImageElement>("#app img")].filter((img) => {
    const r = img.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.width > 0 && img.complete && img.naturalWidth && !img.src.startsWith("data:") && !shrunk.has(img.src + "@" + Math.round(r.width));
  });
}
const idle = () => new Promise<IdleDeadline | null>((res) => ("requestIdleCallback" in window ? requestIdleCallback(res, { timeout: 4000 }) : setTimeout(() => res(null), 300)));

/** The calm way: one picture per idle moment (a still costs a few tens of ms on a phone), then the copy. */
async function saveShellSoon() {
  for (let n = 0; n < 40; n++) {
    const d = await idle();
    if (!atRest()) return;
    const next = unshrunk()[0];
    if (!next) break;
    if (d && d.timeRemaining() < 12) continue; // not enough quiet right now
    shrink(next, next.getBoundingClientRect().width);
  }
  await idle();
  saveShell();
}

export function saveShell() {
  try {
    if (!atRest()) return;
    const root = document.getElementById("app");
    if (!root || root.querySelector(".atlas-intro, .tw-ov, .tw-hide, .in-sheen") || root.classList.contains("atlas-intro")) return; // mid-intro: next time
    const copy = root.cloneNode(true) as HTMLElement;
    // pictures on screen come along as small stills, so the copy shows them from the first frame
    const live = [...root.querySelectorAll("img")];
    const copies = [...copy.querySelectorAll("img")];
    let budget = 260_000;
    live.forEach((img, i) => {
      const twin = copies[i];
      if (!twin) return;
      const src = img.getAttribute("src") ?? "";
      const r = img.getBoundingClientRect();
      const onScreen = r.bottom > 0 && r.top < innerHeight && r.width > 0;
      let still = src.startsWith("data:") && src.length < 3000 ? src : "";
      if (!still && onScreen && img.complete && img.naturalWidth) still = shrink(img, r.width);
      if (still && still.length <= budget) {
        budget -= still.length;
        twin.setAttribute("src", still);
        twin.removeAttribute("loading");
      } else {
        // no picture: the box keeps its soft placeholder instead of going blank
        const box = twin.parentElement;
        if (box) box.style.background = "var(--placeholder)";
        twin.remove();
      }
    });
    // only what can be drawn without the app: no live frames
    copy.querySelectorAll("iframe,script,video,audio,canvas,[data-atlas-skip]").forEach((e) => e.remove());
    const html = copy.innerHTML;
    if (html.length > MAX) return;
    localStorage.setItem(KEY, JSON.stringify({ v: build(), w: innerWidth, h: innerHeight, html }));
  } catch {
    /* storage full or blocked: the next start is simply a little less instant */
  }
}

/** Keep the copy fresh: after the start page settles, and when the page is put away. */
export function keepShell() {
  const soon = () => void saveShellSoon();
  setTimeout(soon, 1500);
  setTimeout(soon, 6000); // posters and counts have certainly arrived by now
  addEventListener("visibilitychange", () => document.visibilityState === "hidden" && saveShell());
  addEventListener("pagehide", saveShell);
}
