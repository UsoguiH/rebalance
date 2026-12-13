// The card's picture flies into the component page, and back again on close.
// Only a fixed copy of the picture moves (transform + opacity on the compositor), so the flight
// stays smooth even while the page underneath is still being built.

import { holdPosters } from "./posters";

const EASE_IN = "cubic-bezier(.2,.9,.1,1)"; // fast start, long soft landing
const EASE_BACK = "cubic-bezier(.3,.7,.1,1)";
const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let pending: { id: string; from: HTMLElement; at: number } | null = null;

/** The picture box of the card for this item, if it is on screen. */
function cardPoster(id: string): HTMLElement | null {
  const card = document.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"] [data-poster]`);
  if (!card) return null;
  const r = card.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < innerHeight ? card : null;
}

/** A tap on a card: remember where the picture starts. */
export function takeOff(id: string, from: HTMLElement | null) {
  pending = from && !quiet() ? { id, from, at: performance.now() } : null;
}

function copyOf(src: HTMLElement, rect: DOMRect, radius: number) {
  const box = document.createElement("div");
  const img = src.querySelector("img");
  box.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;border-radius:${radius}px;overflow:hidden;z-index:1000;pointer-events:none;transform-origin:0 0;will-change:transform;contain:strict;background:${getComputedStyle(src).backgroundColor}`;
  if (img) {
    const pic = img.cloneNode() as HTMLImageElement;
    pic.removeAttribute("loading");
    pic.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0%";
    box.appendChild(pic);
  }
  document.body.appendChild(box);
  return box;
}

const between = (a: DOMRect, b: DOMRect) => `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`;

/** A flight to this item is waiting to land (the page then skips its own pop-in, which would shrink the target). */
export const expecting = (id: string) => !!pending && pending.id === id && performance.now() - pending.at <= 800;

/**
 * The page has drawn its screen box: fly the card's picture onto it.
 * Returns how long the flight takes (0 when there is none), so the page can wait before heavy work.
 */
export function land(id: string, screen: HTMLElement, device: HTMLElement | null, radius: number): number {
  const p = pending;
  pending = null;
  if (!p || p.id !== id || performance.now() - p.at > 800 || !p.from.isConnected) return 0;
  const from = p.from.getBoundingClientRect();
  const to = screen.getBoundingClientRect();
  if (!from.width || !to.width) return 0;
  const img = p.from.querySelector("img");
  if (!img || !img.complete) return 0;
  const ms = 420;
  holdPosters(ms + 500); // no picture making while in the air
  const copy = copyOf(p.from, to, radius);
  const s = from.width / to.width;
  const fromRadius = parseFloat(getComputedStyle(p.from).borderTopLeftRadius) || 16;
  const fly = copy.animate(
    [
      { transform: between(from, to), borderRadius: `${fromRadius / s}px`, boxShadow: "0 0 0 rgba(0,0,0,0)" },
      { transform: "none", borderRadius: `${radius}px`, boxShadow: "0 24px 60px rgba(0,0,0,0.22)", offset: 0.85 },
      { transform: "none", borderRadius: `${radius}px`, boxShadow: "0 0 0 rgba(0,0,0,0)" },
    ],
    { duration: ms, easing: EASE_IN, fill: "both" },
  );
  // the card stays put underneath while its picture is in the air
  p.from.style.visibility = "hidden";
  // the device frame fades in around the picture as it lands
  device?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: ms, easing: "ease-out", fill: "backwards" });
  const done = () => {
    copy.remove();
    p.from.style.visibility = "";
  };
  fly.finished.then(done, done);
  return ms;
}

/** Closing: the picture on screen flies back into its card, if that card is in view. */
export function flyBack(id: string, screen: HTMLElement | null, radius: number) {
  if (!screen || quiet()) return;
  const to = cardPoster(id);
  if (!to) return;
  const a = screen.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (!a.width || !b.width || a.bottom < 0 || a.top > innerHeight) return;
  if (!to.querySelector("img")) return;
  holdPosters(600);
  const copy = copyOf(to, a, radius);
  const s = b.width / a.width;
  const toRadius = parseFloat(getComputedStyle(to).borderTopLeftRadius) || 16;
  to.style.visibility = "hidden";
  const fly = copy.animate(
    [
      { transform: "none", borderRadius: `${radius}px` },
      { transform: between(b, a), borderRadius: `${toRadius / s}px` },
    ],
    { duration: 340, easing: EASE_BACK, fill: "both" },
  );
  const done = () => {
    to.style.visibility = "";
    copy.remove();
  };
  fly.finished.then(done, done);
}

export { cardPoster };
