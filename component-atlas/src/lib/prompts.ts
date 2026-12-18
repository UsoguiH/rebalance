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
  /** The folder it sits in, if any. */
  folder?: string;
}

/** A folder holds many prompts, like a folder of apps on a phone: "Games", "Launch videos". */
export interface PromptFolder {
  id: string;
  name: string;
  createdAt: number;
}

/** The kinds: told apart by their icon (Reicon) and name. They all wear the app's own greys. */
export const KINDS = [
  { id: "screens", label: "Screens", glyph: "mobile" },
  { id: "components", label: "Components", glyph: "element3" },
  { id: "motion", label: "Motion", glyph: "wave-pulse" },
  { id: "polish", label: "Polish", glyph: "sparkles" },
  { id: "code", label: "Code", glyph: "code" },
  { id: "words", label: "Writing", glyph: "quote-down" },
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
let folders: PromptFolder[] = [];
const ls = new Set<() => void>();
const save = () => db.setMeta("prompts", prompts).catch(() => {});
const saveFolders = () => db.setMeta("prompt-folders", folders).catch(() => {});
function set(next: Prompt[]) {
  prompts = next;
  ls.forEach((l) => l());
  save();
}
function setFolders(next: PromptFolder[]) {
  folders = next;
  ls.forEach((l) => l());
  saveFolders();
}
const listen = (l: () => void) => {
  ls.add(l);
  return () => void ls.delete(l);
};
export const getPrompts = () => prompts;
export const usePrompts = (): Prompt[] => useSyncExternalStore(listen, () => prompts);
export const usePromptFolders = (): PromptFolder[] => useSyncExternalStore(listen, () => folders);
export const usePromptFolder = (id: string | null) => usePromptFolders().find((f) => f.id === id);
export const usePrompt = (id: string | null) => usePrompts().find((p) => p.id === id);

const uid = (pre = "pr-") => pre + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

export async function loadPrompts() {
  try {
    const [got, gotF] = await Promise.all([db.getMeta<Prompt[]>("prompts"), db.getMeta<PromptFolder[]>("prompt-folders")]);
    if (Array.isArray(got)) prompts = got.filter((p) => p && p.id && typeof p.text === "string");
    if (Array.isArray(gotF)) folders = gotF.filter((f) => f && f.id && typeof f.name === "string");
    // once: the first starters go, and the game prompts arrive in their own folder
    if (!(await db.getMeta<boolean>("extra:prompts-v2"))) {
      const now = Date.now();
      prompts = prompts.filter((p) => !OLD_STARTERS.has(p.title));
      const games: PromptFolder = { id: uid("pf-"), name: "Games", createdAt: now };
      folders = [games, ...folders];
      const fresh = GAME_PROMPTS.map((s, i) => ({ ...s, id: uid(), folder: games.id, favorite: false, uses: 0, usedAt: 0, createdAt: now - i * 1000, updatedAt: now - i * 1000 }));
      prompts = [...fresh, ...prompts];
      await Promise.all([save(), saveFolders(), db.setMeta("extra:prompts-v1", true), db.setMeta("extra:prompts-v2", true)]);
    }
    ls.forEach((l) => l());
  } catch {
    /* none yet */
  }
}

export function addPrompt(p: { title: string; text: string; kind: string; folder?: string }) {
  const now = Date.now();
  const prompt: Prompt = { id: uid(), title: p.title.trim() || firstLine(p.text), text: p.text, kind: p.kind, folder: p.folder || undefined, favorite: false, uses: 0, usedAt: 0, createdAt: now, updatedAt: now };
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
  return addPrompt({ title: `${p.title} copy`, text: p.text, kind: p.kind, folder: p.folder });
}
export const markPromptUsed = (id: string) => set(prompts.map((p) => (p.id === id ? { ...p, uses: p.uses + 1, usedAt: Date.now() } : p)));

/** A title from the text when none was given: its first line, cut short. */
export function firstLine(text: string) {
  const line = text.trim().split("\n")[0].replace(/\{\{|\}\}/g, "").trim();
  return line.length > 48 ? line.slice(0, 46).trimEnd() + "…" : line || "Untitled prompt";
}

// ---------- folders ----------

/** A new folder; the prompts named go straight into it. */
export function addFolder(name: string, ids: string[] = []) {
  const f: PromptFolder = { id: uid("pf-"), name: name.trim() || "Folder", createdAt: Date.now() };
  setFolders([f, ...folders]);
  if (ids.length) set(prompts.map((p) => (ids.includes(p.id) ? { ...p, folder: f.id } : p)));
  return f;
}
export const renameFolder = (id: string, name: string) => setFolders(folders.map((f) => (f.id === id ? { ...f, name: name.trim() || f.name } : f)));
/** Into a folder, or out of one (no folder). */
export const movePrompt = (id: string, folder: string | null) => set(prompts.map((p) => (p.id === id ? { ...p, folder: folder || undefined } : p)));
/** Delete a folder; its prompts stay, loose. Returns what Undo needs. */
export function deleteFolder(id: string) {
  const folder = folders.find((f) => f.id === id);
  const inside = prompts.filter((p) => p.folder === id).map((p) => p.id);
  setFolders(folders.filter((f) => f.id !== id));
  set(prompts.map((p) => (p.folder === id ? { ...p, folder: undefined } : p)));
  return folder ? { folder, inside } : undefined;
}
export function restoreFolder(g: { folder: PromptFolder; inside: string[] }) {
  setFolders([g.folder, ...folders.filter((f) => f.id !== g.folder.id)].sort((a, b) => b.createdAt - a.createdAt));
  set(prompts.map((p) => (g.inside.includes(p.id) ? { ...p, folder: g.folder.id } : p)));
}

// ---------- to start with ----------

/** The first starters, now gone from everyone's library. */
const OLD_STARTERS = new Set([
  "Onboarding in three screens",
  "A paywall people don't skip",
  "Turn this screenshot into a component",
  "Make it feel native on iPhone",
  "A micro-interaction pass",
  "Empty states that help",
  "Dark mode, done properly",
  "Write the words for this screen",
]);

const GAME_PROMPTS: Omit<Prompt, "id" | "favorite" | "uses" | "usedAt" | "createdAt" | "updatedAt">[] = [
  {
    title: "Rainy alley at dusk, in Three.js",
    kind: "code",
    text: `Using Three.js, implement a complete, fully coded 3D scene that runs in real time in a browser, using HDR-capable global illumination (indirect light and bounce light) to make it as photorealistic and visually striking as possible.

【Setting and Motifs】
Set the scene in a narrow alley (a local access road) in a Japanese residential neighborhood after the rain. Along both sides, densely pack old two-story Japanese houses with tiled roofs, mortar walls, and wooden siding. Meticulously build out details that evoke everyday life, including concrete-block walls, wooden fences, gateposts with address plates, potted plants and shrubs by the entrances, outdoor AC units, rain gutters, and roadside drainage channels (U-shaped channels).
Overhead, run concrete utility poles and a complex web of intersecting power lines and service drops. Between the houses, place large garden trees (pines and broadleaf trees) so they overhang the alley. At the far end of the gently curving alley, include one car with its headlights on.
Vary the space rather than making it uniform, and convey realistic signs of wear through cracks and wear in the asphalt, rain streaks and grime on exterior walls, and moss and weathering on fences. In particular, emphasize the contrast in roughness between the strong mirror-like reflections from the wet asphalt and puddles after the rain and the matte textures of drying pavement, mortar, wood, and other surfaces, giving the scene the convincing quality of live-action footage.

【Lighting and Atmospheric Rendering】
Set the time of day to just after the rain, at dusk (the magic hour as golden hour transitions into blue hour). In the sky, place three-dimensional cumulus clouds (towering thunderheads) lit by the setting sun, with gradients from orange, pink, and purple to deep blue, making the silhouettes of the large trees, power lines, and rooftops stand out.
Create a vivid color-temperature contrast between the ambient skylight from the cool, clear evening sky and artificial lighting such as the retro streetlights along the alley, the warm indoor light spilling from windows and entrances of private homes, and the headlights of the car in the distance. Render the beautiful reflections and bounce light as the sky’s colors and the light from the streetlights and windows stretch across the wet pavement and puddles.

【Camera and Experience Design】
Make it playable as a realistic first-person walking experience. Aim for the feeling of walking around the alley after the rain with a body-mounted camera. Implement camera work and post-processing that feel raw (gritty) and close to live-action footage, including an appropriate eye level (eye height), subtle movement while walking (head bob), the perspective characteristic of a wide-angle lens, automatic exposure adjustment (Auto Exposure), and slight lens distortion and film grain.

【Development Workflow and Quality Standards】
- Actively gather the reference images you need and use visual understanding tools.
- Don’t stop at writing code. Actually launch the scene in a browser, walk through it, and take screenshots from multiple viewpoints to evaluate it visually. Detect broken scale, blown-out highlights and crushed shadows in the lighting, floating objects, and CG-specific unnaturalness, then iteratively refine the look (lookdev) until it approaches the references.
- Use as many subagents as you like, and appropriately divide and parallelize tasks such as “rendering foundation, HDR/GI, sky and cloud shaders,” “residential architecture shells, road surfaces and drainage channels,” “detailed props such as utility poles, power lines, streetlights, outdoor AC units, potted plants, and vehicles,” and “generating original textures and roughness maps for wet asphalt and weathered walls,” to achieve an overwhelming density of detail.`,
  },
  {
    title: "Seeded scene, seen in a puddle",
    kind: "code",
    text: `Build a playable first-person scene. Pick a seed for the place, light and a moving object overhead. Show the seed. Let me spot the object in a puddle before I look up.

Bake lightmaps. Use probes for moving objects. Share one mirrored camera across the puddles. Clip below the floor, hide the water and mask the reflection in world space. Reuse it until the view or scene changes. Show dry, mirror, mask and final at one pose. Measure frame times.`,
  },
  {
    title: "Gauntlet loop: 1000x the game",
    kind: "code",
    text: `your job is to orchestrate codex (gpt-6.3 astra) agents to 1000x this game, in all directions (i'm serious, this is not hyperbole, this is the bar). to do this, launch these agents i'm about to tell you about as codex sessions (6.3 in persistent mode) and give them the visual understanding tool/encoder so they can play this, and compare it to real, relevant footage you pull from the web and hand them. have an agent improve the game, another agent blind judge the two, repeat until ours is better. if we have the tokens, fan out so we have this process running on each individual subcomponent of the game (this is a gauntlet loop, please look it up, ingest the original claude of duty prompt and learn to emulate the process so we win this). ship fast and often, even small changes so i can see it all improve live. make me cry happy tears.`,
  },
];
