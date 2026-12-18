import { useSyncExternalStore } from "react";

// Fast mode: for older and slower phones. It switches off the costly things the eye barely
// misses (motion, glass blur, entrance fades) and makes card pictures smaller, one at a time.
// It turns itself on for weak devices; the menu can turn it on or off for good.

type Nav = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
const nav = (typeof navigator !== "undefined" ? navigator : {}) as Nav;
export const cores = nav.hardwareConcurrency ?? 4;
export const weakDevice =
  (nav.deviceMemory ?? 8) <= 4 ||
  cores <= 4 ||
  !!nav.connection?.saveData ||
  /(^|-)2g$/.test(nav.connection?.effectiveType ?? "") ||
  (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);

const KEY = "atlas.lite"; // index.html applies the same choice before the first paint
let lite = (() => {
  try {
    const v = localStorage.getItem(KEY);
    return v === null ? weakDevice : v === "1";
  } catch {
    return weakDevice;
  }
})();
const ls = new Set<() => void>();
const paint = () => document.documentElement.classList.toggle("atlas-lite", lite);
if (typeof document !== "undefined") paint();

export const isLite = () => lite;
export function setLite(v: boolean) {
  lite = v;
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    /* this visit only */
  }
  paint();
  ls.forEach((l) => l());
}
export const useLite = () =>
  useSyncExternalStore(
    (l) => (ls.add(l), () => void ls.delete(l)),
    () => lite,
  );

// Buddy, the logo that comes alive in the top bar: on, or a still logo that never runs anything.
const BUDDY_KEY = "atlas.buddy";
let buddy = (() => {
  try {
    return localStorage.getItem(BUDDY_KEY) !== "0";
  } catch {
    return true;
  }
})();
const bls = new Set<() => void>();
export const isBuddyOn = () => buddy;
export function setBuddyOn(v: boolean) {
  buddy = v;
  try {
    localStorage.setItem(BUDDY_KEY, v ? "1" : "0");
  } catch {
    /* this visit only */
  }
  bls.forEach((l) => l());
}
export const useBuddyOn = () =>
  useSyncExternalStore(
    (l) => {
      bls.add(l);
      return () => void bls.delete(l);
    },
    () => buddy,
  );
