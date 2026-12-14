import { useSyncExternalStore } from "react";
import * as db from "./db";

// Prompts: text you give an AI to make or change a screen. Kept next to the kits, in the library's
// own storage. A prompt can have blanks, written {{like this}}, that you fill in before you copy it.

export interface Prompt {
  id: string;
  title: string;
  text: string;
  kind: string; // one of KINDS
  favorite: boolean;
  uses: number;
  usedAt: number;
  createdAt: number;
  updatedAt: number;
}

/** The kinds, each with its poster colour and the ink that reads on it. No blue. */
export const KINDS = [
  { id: "screens", label: "Screens", bg: "#ff5a36", fg: "#ffffff", glyph: "phone" },
  { id: "components", label: "Components", bg: "#7c5cff", fg: "#ffffff", glyph: "blocks" },
  { id: "motion", label: "Motion", bg: "#ff4f9a", fg: "#ffffff", glyph: "wave" },
  { id: "polish", label: "Polish", bg: "#2fbf71", fg: "#052914", glyph: "sparkle" },
  { id: "code", label: "Code", bg: "#1d1d1f", fg: "#ffffff", glyph: "code" },
  { id: "words", label: "Writing", bg: "#ffb020", fg: "#2b1a00", glyph: "quote" },
] as const;
export const kindOf = (id: string) => KINDS.find((k) => k.id === id) ?? KINDS[0];

/** The blanks in a prompt, in the order they first appear: {{app name}} → "app name". */
export function blanksOf(text: string) {
  const seen: string[] = [];
  for (const m of text.matchAll(/\{\{\s*([^{}]{1,40}?)\s*\}\}/g)) if (!seen.includes(m[1])) seen.push(m[1]);
  return seen;
}
/** The prompt with its blanks filled in; a blank left empty stays as it was. */
export const fillBlanks = (text: string, values: Record<string, string>) =>
  text.replace(/\{\{\s*([^{}]{1,40}?)\s*\}\}/g, (all, name: string) => values[name]?.trim() || all);
export const wordCount = (text: string) => (text.trim().match(/\S+/g) ?? []).length;

// ---------- the list ----------

let prompts: Prompt[] = [];
const ls = new Set<() => void>();
const save = () => db.setMeta("prompts", prompts).catch(() => {});
function set(next: Prompt[]) {
  prompts = next;
  ls.forEach((l) => l());
  save();
}
export const getPrompts = () => prompts;
export function usePrompts(): Prompt[] {
  return useSyncExternalStore(
    (l) => {
      ls.add(l);
      return () => ls.delete(l);
    },
    () => prompts,
  );
}
export const usePrompt = (id: string | null) => usePrompts().find((p) => p.id === id);

const uid = () => "pr-" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

export async function loadPrompts() {
  try {
    const got = await db.getMeta<Prompt[]>("prompts");
    if (Array.isArray(got)) prompts = got.filter((p) => p && p.id && typeof p.text === "string");
    // once: a few good ones to start with (delete any of them like your own)
    if (!(await db.getMeta<boolean>("extra:prompts-v1"))) {
      const now = Date.now();
      const have = new Set(prompts.map((p) => p.title));
      const fresh = STARTERS.filter((s) => !have.has(s.title)).map((s, i) => ({ ...s, id: uid(), favorite: false, uses: 0, usedAt: 0, createdAt: now - i * 1000, updatedAt: now - i * 1000 }));
      prompts = [...prompts, ...fresh];
      await Promise.all([save(), db.setMeta("extra:prompts-v1", true)]);
    }
    ls.forEach((l) => l());
  } catch {
    /* none yet */
  }
}

export function addPrompt(p: { title: string; text: string; kind: string }) {
  const now = Date.now();
  const prompt: Prompt = { id: uid(), title: p.title.trim() || firstLine(p.text), text: p.text, kind: p.kind, favorite: false, uses: 0, usedAt: 0, createdAt: now, updatedAt: now };
  set([prompt, ...prompts]);
  return prompt;
}
export function updatePrompt(id: string, patch: Partial<Pick<Prompt, "title" | "text" | "kind" | "favorite">>) {
  set(prompts.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: patch.favorite !== undefined && Object.keys(patch).length === 1 ? p.updatedAt : Date.now() } : p)));
}
export function deletePrompt(id: string) {
  const gone = prompts.find((p) => p.id === id);
  set(prompts.filter((p) => p.id !== id));
  return gone;
}
export const restorePrompt = (p: Prompt) => set([p, ...prompts.filter((x) => x.id !== p.id)].sort((a, b) => b.createdAt - a.createdAt));
export function duplicatePrompt(id: string) {
  const p = prompts.find((x) => x.id === id);
  if (!p) return;
  return addPrompt({ title: `${p.title} copy`, text: p.text, kind: p.kind });
}
export const markPromptUsed = (id: string) => set(prompts.map((p) => (p.id === id ? { ...p, uses: p.uses + 1, usedAt: Date.now() } : p)));

/** A title from the text when none was given: its first line, cut short. */
export function firstLine(text: string) {
  const line = text.trim().split("\n")[0].replace(/\{\{|\}\}/g, "").trim();
  return line.length > 48 ? line.slice(0, 46).trimEnd() + "…" : line || "Untitled prompt";
}

// ---------- to start with ----------

const STARTERS: Omit<Prompt, "id" | "favorite" | "uses" | "usedAt" | "createdAt" | "updatedAt">[] = [
  {
    title: "Onboarding in three screens",
    kind: "screens",
    text: `Design a three-screen onboarding for {{app name}}, an app that {{what it does}}.

Screen 1 says what it is in one short line, with one big picture of the product doing its job.
Screen 2 shows the one thing that makes it different, as a moving example, not a list of features.
Screen 3 asks for the one permission or sign-in the app really needs, and says why in plain words.

- One React component with the three screens and a page dots row; swipe and a Continue button both move on.
- Tailwind and framer-motion only. No images from the internet: draw pictures with shapes.
- Phone size, 390 × 844. Real copy, no lorem ipsum.`,
  },
  {
    title: "A paywall people don't skip",
    kind: "screens",
    text: `Make a paywall screen for {{app name}} that feels like a premium app, not an ad.

- A short headline about what they get, not about price.
- Three benefits, each with a small drawn icon and five words at most.
- Two plans as big tappable cards: yearly (marked best value, with the monthly price under it) and monthly. Yearly starts selected.
- One wide button: "Start free trial", with the terms in small grey text under it.
- A restore purchases link and a close button that is easy to find.

Colour: {{brand colour}} as the only strong colour. One React component, Tailwind, framer-motion for the plan selection. Phone size.`,
  },
  {
    title: "Turn this screenshot into a component",
    kind: "code",
    text: `I'm attaching a screenshot of a screen from {{app}}. Rebuild it as one working React component.

- Match the layout, spacing, sizes and colours as closely as you can. Measure from the picture.
- Use real text from the screenshot. Draw icons as inline SVG; no image files or links.
- Make what looks tappable actually work: tabs switch, toggles toggle, buttons press with a small scale.
- Tailwind for styles, framer-motion for any movement. Export it as the default export.
- Phone size, 390 × 844, and it must look right in dark mode too.`,
  },
  {
    title: "Make it feel native on iPhone",
    kind: "polish",
    text: `Go over this component and make it feel like a real iPhone app, not a web page.

- Tap targets at least 44 points. Buttons shrink a little when pressed and spring back.
- Respect the safe areas at the top and bottom.
- Lists scroll with momentum; nothing jumps when the keyboard opens.
- Use the system font stack, tight tracking on big titles, and real iOS greys.
- Remove hover-only effects and any text selection on controls.

Keep everything it does now. Show me the full updated component.`,
  },
  {
    title: "A micro-interaction pass",
    kind: "motion",
    text: `Add small, purposeful motion to this component with framer-motion.

- Things enter with a short fade and rise (under 250 ms), in a quick stagger.
- Presses use a spring: scale to 0.96 and back.
- Numbers that change count up or down instead of jumping.
- A state change ({{the main action}}) gets one moment of delight: a check that draws itself, a soft pop.
- Nothing loops forever, nothing slows the user down, and it all stops when the device asks for reduced motion.

Return the full component.`,
  },
  {
    title: "Empty states that help",
    kind: "components",
    text: `Design the empty state for the {{screen name}} screen of {{app name}}.

It should explain in one sentence what will be here, show a small drawn illustration of it filled in, and give one clear button to create the first {{thing}}.
Also make the "no results" version for search, and the "something went wrong" version with a retry button.

One React component that switches between the three with a small segmented control, so I can see them all. Tailwind, phone size, light and dark.`,
  },
  {
    title: "Dark mode, done properly",
    kind: "polish",
    text: `Add a proper dark mode to this component.

- Not inverted: backgrounds go near-black (#0b0b0b to #1c1c1e), raised surfaces get lighter, not darker.
- Text is off-white, secondary text a clear grey; nothing pure white on pure black for body text.
- Strong colours get a little brighter and less saturated so they don't vibrate.
- Shadows become subtle borders.
- It follows the system setting, with Tailwind's dark: classes.

Return the full component.`,
  },
  {
    title: "Write the words for this screen",
    kind: "words",
    text: `Write every piece of text on this {{screen name}} screen for {{app name}}: the title, the lines under it, button labels, empty states, errors and the small print.

Voice: {{voice, e.g. warm and short}}. Talk to one person, use "you", keep buttons to two words, and say what happens, not how the system works.
Give me two versions of the title to choose from, then put the final words straight into the component.`,
  },
];
