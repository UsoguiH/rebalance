import type { Kind, Layout, Room, Viewport } from "../types";

/** FNV-1a over whitespace-normalised code: finds duplicates even when indentation differs. */
export function hashCode(code: string): string {
  const s = code.replace(/\s+/g, " ").trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0") + s.length.toString(16);
}

export function detectKind(code: string): Kind {
  const c = code.trim();
  if (/^<!doctype html|^<html|<\/body>|<head>/i.test(c)) return "html";
  if (/^(<\?xml[^>]*>\s*)?<svg[\s>]/i.test(c)) return "html"; // an SVG file
  if (/\b(import|export)\b|\bfunction\s+[A-Z]|=>\s*[({<]|className=|useState|React\./.test(c)) return "react";
  if (c.startsWith("<") && /\bclass="/.test(c)) return "html";
  if (c.startsWith("<")) return "react";
  return "react";
}

const splitPascal = (s: string) =>
  s.replace(/[_-]+/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").trim();

export function detectName(code: string, fileName?: string): string {
  const pick = [
    /export\s+default\s+function\s+([A-Z]\w*)/,
    /export\s+default\s+([A-Z]\w*)\s*;?\s*$/m,
    /export\s+(?:const|function)\s+([A-Z]\w*)/,
    /function\s+([A-Z]\w*)\s*\(/,
    /const\s+([A-Z]\w*)\s*[:=]/,
  ];
  for (const re of pick) {
    const m = code.match(re);
    if (m && !["App", "Component", "Page", "Demo", "Index", "Example"].includes(m[1])) return splitPascal(m[1]);
  }
  const title = code.match(/<title>([^<]{2,60})<\/title>/i) || code.match(/<h1[^>]*>([^<]{2,60})</i);
  if (title) return title[1].trim();
  if (fileName) return splitPascal(fileName.replace(/\.[^.]+$/, ""));
  const any = code.match(/function\s+([A-Z]\w*)/);
  if (any) return splitPascal(any[1]);
  return "Untitled component";
}

export interface RoomGuess {
  room: Room;
  score: number;
}

const wordRe = new Map<string, RegExp>();
function countOf(hay: string, needle: string, cap = 3) {
  let re = wordRe.get(needle);
  if (!re) wordRe.set(needle, (re = new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(?![a-z0-9])`, "g")));
  re.lastIndex = 0;
  let n = 0;
  while (n < cap && re.exec(hay)) n++;
  return n;
}

/** Class lists are styling noise ("text-white" is not a text effect), so drop them before scoring. */
function meaningful(code: string) {
  return code
    .replace(/class(Name)?\s*=\s*("[^"]*"|'[^']*'|\{`[^`]*`\})/g, " ")
    .replace(/\b(transition|animate|initial|exit|whileHover|whileTap|style)\s*=\s*\{\{[^}]*\}\}/g, " ")
    .toLowerCase();
}

/** Score every room against the code and name, best first. */
export function guessRooms(code: string, name: string, rooms: Room[]): RoomGuess[] {
  const hay = meaningful(code);
  const nm = " " + name.toLowerCase() + " ";
  // logos arrive as pictures, never sorted there from code
  const guesses = rooms.filter((r) => r.viewport !== "square").map((room) => {
    const words = room.keywords.length ? room.keywords : room.name.toLowerCase().split(/\s+/);
    let score = 0;
    for (const k of words) {
      if (countOf(nm, k, 1)) score += 8;
      score += countOf(hay, k);
    }
    if (nm.includes(room.name.toLowerCase())) score += 10;
    return { room, score };
  });
  return guesses.filter((g) => g.score > 0).sort((a, b) => b.score - a.score);
}

const TAG_RULES: [string, RegExp][] = [
  ["framer-motion", /from\s+["'](framer-motion|motion\/react|motion)["']/],
  ["animated", /\bmotion\.|@keyframes|animate-|animation:|transition:|gsap/],
  ["loop", /repeat:\s*Infinity|infinite/],
  ["tailwind", /class(Name)?=["'`{][^"'`]*\b(flex|grid|px-\d|py-\d|text-(xs|sm|lg|xl)|rounded|bg-)/],
  ["dark", /bg-(black|zinc-9|slate-9|neutral-9|gray-9|stone-9)|#0[0-9a-f]{5}\b|#1[0-9a-f]{5}\b|background:\s*#0/i],
  ["light", /bg-white\b|bg-(zinc|slate|gray|neutral)-(50|100)\b/],
  ["gradient", /gradient/],
  ["glass", /backdrop-blur|backdrop-filter/],
  ["3d", /perspective|rotateX|rotateY|preserve-3d/],
  ["svg", /<svg/],
  ["drag", /\bdrag\b|drag=|onDrag|useDrag/],
  ["scroll", /useScroll|whileInView|scroll-snap|IntersectionObserver/],
  ["interactive", /useState|onClick|whileTap|whileHover/],
  ["typescript", /:\s*React\.FC|interface\s+\w+|:\s*(string|number|boolean)\b/],
  ["lucide", /lucide-react/],
  ["shadcn", /@\/components\/ui/],
  ["gsap", /gsap/],
  ["three.js", /from\s+["'](three|@react-three)/],
];

export function guessTags(code: string, kind: Kind): string[] {
  const tags = TAG_RULES.filter(([, re]) => re.test(code)).map(([t]) => t);
  if (kind === "html") tags.unshift("html");
  // "animated" is implied by framer-motion; keep the list short.
  if (tags.includes("framer-motion")) return tags.filter((t) => t !== "animated");
  return tags;
}

export function guessLayout(code: string): Layout {
  return /min-h-screen|h-screen|100vh|100dvh|fixed\s+inset-0|inset-0 fixed|<html|<body/.test(code) ? "full" : "center";
}

export function guessViewport(code: string, room?: Room): Viewport {
  if (room?.viewport === "square") return "square"; // a logo stays a logo
  if (/max-w-(sm|xs)|w-\[(3[6-9]\d|4[0-2]\d)px\]|h-\[(8\d\d)px\]|phone|mobile|swipe/i.test(code)) return "mobile";
  return room?.viewport ?? "desktop";
}

export function normaliseTag(t: string) {
  return t.trim().toLowerCase().replace(/^#/, "").replace(/\s+/g, "-");
}
