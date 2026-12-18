// The words that make Claude (or Codex) clone a screen or an animation from a picture or a video, exactly.
// Short on purpose: the ask said twice, a clear role and a bar you can test, what it's looking at and
// how big to build it, two rules (don't redesign; find assets on Google, download only what's needed),
// and the ask said twice again at the end. Claude Code and Codex take a video apart on their own.

export type CloneTarget = "html" | "react";

/** A phone screenshot's width, and the screen width in CSS pixels it most likely came from. */
const PHONE: Record<number, [number, number]> = {
  640: [320, 2], 720: [360, 2], 750: [375, 2], 828: [414, 2], 1080: [412, 2.625], 1125: [375, 3], 1170: [390, 3], 1179: [393, 3], 1242: [414, 3], 1284: [428, 3], 1290: [430, 3], 1440: [412, 3.5],
};

function screenOf(w: number, h: number) {
  const r = w / h;
  if (r < 0.8) {
    const hit = PHONE[w];
    if (!hit && w <= 520)
      return { kind: "a phone screen", css: w, dpr: 1, line: `It is ${w}×${h} px, already at (or scaled down to) phone size: build it ${w} px wide and take every measurement 1 : 1.` };
    // an odd size: the density that puts it nearest a usual phone width (390 px)
    const [css, dpr] = hit ?? [2, 2.625, 3, 3.5, 4].map((d) => [Math.round(w / d), d] as [number, number]).sort((a, b) => Math.abs(a[0] - 390) - Math.abs(b[0] - 390))[0];
    return { kind: "a phone screen", css, dpr, line: `It is ${w}×${h} px: most likely a ${css} px wide phone screen at ${dpr}× density. Build it ${css} px wide and divide every measurement you take by ${dpr}.` };
  }
  if (r > 1.3) {
    const dpr = w >= 2400 ? 2 : 1;
    const css = Math.round(w / dpr);
    return { kind: "a desktop web page", css, dpr, line: `It is ${w}×${h} px: most likely a ${css} px wide desktop viewport${dpr > 1 ? ` at ${dpr}× density (divide what you measure by ${dpr})` : ""}. Build it at that width.` };
  }
  return { kind: "a screen", css: w, dpr: 1, line: `It is ${w}×${h} px. Keep exactly this aspect ratio.` };
}

const TARGET: Record<CloneTarget, string> = {
  html: "One HTML file: all CSS in a <style> tag and all JavaScript in a <script> tag. No frameworks, no build step. Any asset you downloaded sits next to it. It must work by just opening the file.",
  react:
    "One React component file in TypeScript (default export), styled with Tailwind CSS classes (arbitrary values like w-[327px] are fine and expected), using framer-motion for any motion. No other libraries unless the reference truly needs them.",
};

export function clonePrompt(o: {
  what: "picture" | "video";
  name: string;
  /** the file I attach */
  file: string;
  /** the part that matters, in px */
  w: number;
  h: number;
  target: CloneTarget;
  /** video: its length, its full size, and the part that matters when it's cropped */
  seconds?: number;
  full?: { w: number; h: number };
  crop?: { x: number; y: number; w: number; h: number } | null;
  notes?: string;
  link?: string;
}) {
  const s = screenOf(o.w, o.h);
  const video = o.what === "video";
  const ref = video ? "video" : "screenshot";
  const lines: (string | false | undefined | null)[] = [
    `Study this ${ref} pixel by pixel${video ? ", frame by frame" : ""}, and recreate it exactly. Recreate it exactly.`,
    "",
    video
      ? "You are a senior design engineer known for pixel-perfect, frame-perfect clones. The bar: play your result next to the video and step through both frame by frame. Same layout, sizes, spacing, type and colours, and every movement starts, travels and settles on the same frame."
      : "You are a senior design engineer known for pixel-perfect clones. The bar: lay your result over the screenshot at 50% opacity and nothing shifts, no colour changes, no line wraps differently.",
    "",
    "## What I'm giving you",
    video
      ? `- The screen recording "${o.file}" ("${o.name}")${o.seconds ? `, ${o.seconds.toFixed(2)} s` : ""}, ${o.full?.w ?? o.w}×${o.full?.h ?? o.h} px.`
      : `- The screenshot "${o.file}": ${s.kind} ("${o.name}").`,
    o.crop && `- Only part of it matters: the ${o.crop.w}×${o.crop.h} px area at x ${o.crop.x}, y ${o.crop.y}. Clone that part only.`,
    `- ${s.line}`,
    `- Build it as: ${TARGET[o.target]}`,
    o.notes && `- My notes: ${o.notes}`,
    o.link && `- Where I saw it: ${o.link}`,
    "",
    "## Rules (none of these are optional)",
    "- Recreate, don't redesign. No improvements, no \"cleaner\" version, no modernising, no extra features.",
    "- Search Google for any assets it uses (icons, logos, fonts, images, illustrations), and download one only if you need it.",
    "",
    "## If you can't run commands here",
    video
      ? "Say so in one line, then ask me for screenshots at the moments you need. Don't guess the motion."
      : "Measure as carefully as you can by eye, region by region from top to bottom, and mark every value as an estimate.",
    "",
    "## Answer with",
    "1. The complete code in one block, nothing left out.",
    "2. A short list of what you had to assume.",
    "",
    "Recreate it exactly. Recreate it exactly.",
  ];
  return lines.filter((l) => l !== false && l !== undefined && l !== null).join("\n").replace(/\n{3,}/g, "\n\n");
}
