// The start of the app. main.tsx says when it is over.
type W = Window & { __atlasCalm?: number };

/** True while the app is starting: cards drawn now are part of the first page and never rise. */
export const starting = () => performance.now() < ((window as W).__atlasCalm ?? 0);

/** Pictures from the start page copy, by item id: cards show them until their own are read. */
export const stills = new Map<string, string>();
export function keepStills(shell: Element) {
  shell.querySelectorAll<HTMLElement>("[data-card]").forEach((c) => {
    const img = c.querySelector<HTMLImageElement>("[data-poster] img");
    if (img?.src) stills.set(c.dataset.card!, img.src);
  });
  // they are only for the first moments; the real pictures take over
  setTimeout(() => stills.clear(), 8000);
}
