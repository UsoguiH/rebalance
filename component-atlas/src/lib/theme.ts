import { useSyncExternalStore } from "react";

// Dark mode: on/off, remembered. Until you choose, it follows the phone's own setting.
const KEY = "atlas.theme";
const subs = new Set<() => void>();
const media = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;

function read(): boolean {
  const v = localStorage.getItem(KEY);
  return v ? v === "dark" : !!media?.matches;
}
let dark = read();

function apply() {
  document.documentElement.classList.toggle("atlas-dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#141414" : "#ffffff");
}
apply();
media?.addEventListener("change", () => {
  if (localStorage.getItem(KEY)) return;
  dark = read();
  apply();
  subs.forEach((f) => f());
});

export function setDark(v: boolean) {
  dark = v;
  localStorage.setItem(KEY, v ? "dark" : "light");
  apply();
  subs.forEach((f) => f());
}
export const isDark = () => dark;
export function useDark() {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => dark,
  );
}
