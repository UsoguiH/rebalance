// A component's "swatch": the colour its disc gets on the map, read from the
// Tailwind colours (or hex values) it actually uses. Cached per code string.

const HUE: Record<string, string> = {
  red: "#ef4444", orange: "#f97316", amber: "#f59e0b", yellow: "#eab308", lime: "#84cc16", green: "#22c55e",
  emerald: "#10b981", teal: "#14b8a6", cyan: "#06b6d4", sky: "#0ea5e9", blue: "#3b82f6", indigo: "#6366f1",
  violet: "#8b5cf6", purple: "#a855f7", fuchsia: "#d946ef", pink: "#ec4899", rose: "#f43f5e",
};
const NEUTRAL = /^(zinc|slate|gray|neutral|stone)$/;

const cache = new Map<string, [string, string]>();

/** [accent, base]: the most used accent colour and whether the piece is dark or light. */
export function swatch(code: string): [string, string] {
  const hit = cache.get(code);
  if (hit) return hit;
  const counts = new Map<string, number>();
  let dark = 0;
  let light = 0;
  for (const m of code.matchAll(/\b(?:bg|from|via|to|text|ring|border|shadow|fill|stroke)-([a-z]+)-(\d{2,3})\b/g)) {
    const [, hue, shade] = m;
    if (NEUTRAL.test(hue)) {
      if (+shade >= 800) dark++;
      else if (+shade <= 100) light++;
      continue;
    }
    if (HUE[hue]) counts.set(hue, (counts.get(hue) ?? 0) + 1);
  }
  if (/bg-black|#0[0-9a-f]{5}\b|background:\s*#0/i.test(code)) dark += 2;
  if (/bg-white\b|#fff\b|#ffffff/i.test(code)) light++;
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  let accent = top ? HUE[top] : undefined;
  if (!accent) {
    const hex = code.match(/#([0-9a-f]{6})\b/i)?.[0];
    accent = hex ?? "#9aa0b4";
  }
  const out: [string, string] = [accent, dark >= light ? "#15161c" : "#f4f4f6"];
  if (cache.size > 5000) cache.clear();
  cache.set(code, out);
  return out;
}
