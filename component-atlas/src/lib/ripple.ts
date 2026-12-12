// Touch feedback: a soft, blurred shade grows out from the finger, fills what you pressed,
// stays while you hold, and fades when you let go. One listener for the whole app.
// It uses the pressed thing's own text colour, so it darkens light buttons and lightens dark ones.

const TARGET = 'button, a[href], [role="button"], [role="switch"], [role="menuitem"], [role="option"], [data-ripple]';
const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function start(e: PointerEvent) {
  if (e.button !== 0) return;
  const el = (e.target as Element | null)?.closest?.(TARGET) as HTMLElement | null;
  if (!el || el.closest("[data-no-ripple]") || (el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true") return;

  const box = el.getBoundingClientRect();
  if (box.width < 8 || box.height < 8) return;
  const cs = getComputedStyle(el);
  if (cs.position === "static") el.style.position = "relative";

  // the layer clips itself to the element's own corners, so the element keeps its overflow
  const layer = document.createElement("span");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:0;contain:strict;";

  const x = e.clientX - box.left;
  const y = e.clientY - box.top;
  const r = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y)) * 1.15;
  const ink = document.createElement("span");
  ink.style.cssText = `position:absolute;left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;` + `background:radial-gradient(circle, currentColor 0%, currentColor 52%, transparent 72%);` + `opacity:0;transform:scale(0.12);will-change:transform,opacity;`;
  layer.appendChild(ink);
  el.appendChild(layer);

  const strength = 0.12;
  const t0 = performance.now();
  const grow = ink.animate(
    reduced
      ? [{ opacity: 0, transform: "scale(1)" }, { opacity: strength, transform: "scale(1)" }]
      : [
          { opacity: 0, transform: "scale(0.12)" },
          { opacity: strength, transform: "scale(1)" },
        ],
    { duration: reduced ? 120 : 380, easing: "cubic-bezier(.2,0,0,1)", fill: "forwards" },
  );

  let done = false;
  const end = (cancel: boolean) => {
    if (done) return;
    done = true;
    window.removeEventListener("pointerup", up, true);
    window.removeEventListener("pointercancel", cancelIt, true);
    window.removeEventListener("pointermove", move, true);
    window.removeEventListener("scroll", cancelIt, true);
    // a quick tap still shows most of the bloom before it fades
    const wait = cancel ? 0 : Math.max(0, 160 - (performance.now() - t0));
    setTimeout(() => {
      grow.pause();
      const now = getComputedStyle(ink);
      ink.animate([{ opacity: now.opacity, transform: now.transform === "none" ? "scale(1)" : now.transform }, { opacity: 0, transform: "scale(1.05)" }], {
        duration: cancel ? 140 : 320,
        easing: "cubic-bezier(.4,0,.2,1)",
        fill: "forwards",
      }).onfinish = () => layer.remove();
    }, wait);
  };
  const up = () => end(false);
  const cancelIt = () => end(true);
  const move = (m: PointerEvent) => {
    if (m.pointerId === e.pointerId && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) > 12) end(true);
  };
  window.addEventListener("pointerup", up, true);
  window.addEventListener("pointercancel", cancelIt, true);
  window.addEventListener("pointermove", move, { capture: true, passive: true });
  window.addEventListener("scroll", cancelIt, { capture: true, passive: true });
  // never leave a shade behind (e.g. the element was removed mid-press)
  setTimeout(() => end(true), 6000);
}

document.addEventListener("pointerdown", start, { capture: true, passive: true });
