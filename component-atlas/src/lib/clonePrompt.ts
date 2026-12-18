// The words that make Claude clone a screen or an animation from a picture or a video, exactly.
// Built with the habits that make clones come out right: a clear role and bar, every hard rule said
// up front, a written spec before any code (inventory → measures → type → colour → shape → motion),
// a self-check loop against the reference, and the key ask repeated at the end.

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
      return { kind: "a phone screen", css: w, line: `It is ${w}×${h} px, already at (or scaled down to) phone size: build it ${w} px wide and take every measurement 1 : 1.` };
    // an odd size: the density that puts it nearest a usual phone width (390 px)
    const [css, dpr] = hit ?? [2, 2.625, 3, 3.5, 4].map((d) => [Math.round(w / d), d] as [number, number]).sort((a, b) => Math.abs(a[0] - 390) - Math.abs(b[0] - 390))[0];
    return { kind: "a phone screen", css, line: `It is ${w}×${h} px: most likely a ${css} px wide phone screen at ${dpr}× density. Build it ${css} px wide and divide every measurement you take by ${dpr}.` };
  }
  if (r > 1.3) {
    const dpr = w >= 2400 ? 2 : 1;
    const css = Math.round(w / dpr);
    return { kind: "a desktop web page", css, line: `It is ${w}×${h} px: most likely a ${css} px wide desktop viewport${dpr > 1 ? ` at ${dpr}× density (divide what you measure by ${dpr})` : ""}. Build it at that width.` };
  }
  return { kind: "a screen", css: w, line: `It is ${w}×${h} px. Keep exactly this aspect ratio.` };
}

const TARGET: Record<CloneTarget, string> = {
  html: "One self-contained HTML file: all CSS in a <style> tag and all JavaScript in a <script> tag. No frameworks, no build step, no external files except Google Fonts. It must work by just opening the file.",
  react:
    "One React component file in TypeScript (default export), styled with Tailwind CSS classes (arbitrary values like w-[327px] are fine and expected), using framer-motion for any motion. No other libraries unless the reference truly needs them.",
};

export function clonePrompt(o: {
  what: "picture" | "video";
  name: string;
  w: number;
  h: number;
  target: CloneTarget;
  /** video: the frames sheet */
  frames?: { count: number; step: number; seconds: number; cols: number };
  notes?: string;
  link?: string;
}) {
  const s = screenOf(o.w, o.h);
  const video = o.what === "video";
  const ref = video ? "video" : "screenshot";
  const lines: (string | false | undefined)[] = [
    `Study this ${ref} pixel by pixel${video ? ", frame by frame" : ""}, and recreate it exactly. Recreate it exactly.`,
    "",
    `You are a senior design engineer known for pixel-perfect reproductions. The bar: if your result and the ${ref} were placed on top of each other, nobody could tell them apart: same layout, sizes, spacing, type, colours${video ? ", timing and motion" : ""}.`,
    "",
    "## What I'm giving you",
    video
      ? `- One image with ${o.frames!.count} frames from a ${o.frames!.seconds.toFixed(2)} s screen recording ("${o.name}"), in reading order (left to right, top to bottom, ${o.frames!.cols} per row). Each frame is labelled with its number and its time. They are ${o.frames!.step.toFixed(2)} s apart.`
      : `- A screenshot of ${s.kind} ("${o.name}").`,
    `- ${s.line}`,
    o.notes && `- My notes: ${o.notes}`,
    o.link && `- Where I saw it: ${o.link}`,
    "",
    "## Rules (none of these are optional)",
    "- Recreate, don't redesign. No improvements, no \"cleaner\" version, no modernising, no extra features.",
    "- Copy every piece of text exactly: wording, capital letters, punctuation, numbers, emoji, line breaks. Keep right-to-left text (like Arabic) right-to-left.",
    "- Every element in the reference is in your result, and nothing else is: not a missing icon, not an extra divider.",
    "- No placeholder text, no lorem ipsum. Draw icons as inline SVG matched to the reference (same stroke width, corner style, filled or outline). Draw simple illustrations and shapes with SVG or CSS. A real photo you cannot draw becomes a block of exactly its size, corner radius and average colour.",
    "- Pick the closest Google Font to each typeface (or the system font if it is one: SF Pro, Roboto, Inter…), then correct size, weight, line height and letter spacing until every line wraps where it wraps in the reference.",
    "",
    "## Work in this order, and write the spec out before any code",
    "1. Inventory: list every element top to bottom, left to right, with its nesting (what sits inside what).",
    `2. Measure: for each element, its x, y, width, height, padding and the gaps between neighbours, in CSS px at ${s.css} px wide. Measure against fixed edges; don't guess by eye. Note the spacing scale it uses (4, 8…) only if the numbers really follow one.`,
    "3. Type: for each text style, the family, size, weight, line height, letter spacing, colour and alignment.",
    "4. Colour: sample exact hex values for every background, surface, text, border, icon and gradient stop (with the gradient's angle and stop positions). Note opacity, blur and backdrop blur.",
    "5. Shape and depth: corner radius of each element (each corner if they differ), border widths, and every shadow as x, y, blur, spread and colour with alpha.",
    video &&
      "6. Motion timeline: compare frame against frame. For every element that changes, write: what moves (position, scale, rotation, opacity, size, colour, blur, clip), its from and to values, when it starts, how long it takes, and its curve. Track its position frame by frame: steady steps are linear, fast-then-slow is ease-out (give a cubic-bezier), overshoot and settle is a spring (give stiffness, damping and mass). Note the delays between elements (stagger), what starts each animation (on load, on tap, in a loop), and whether it loops, and how. The frames are samples: fill the time between them smoothly.",
    `${video ? "7" : "6"}. States: anything the reference shows pressed, selected, focused, disabled or loading.`,
    "",
    "## Build",
    `- ${TARGET[o.target]}`,
    `- Size: ${s.css} px wide${s.kind === "a phone screen" ? ", centred in the browser window, as a phone screen" : ""}. Use the exact numbers from your spec, not rounded framework steps.`,
    video
      ? "- The motion must match the timeline: same order, durations, delays and curves. When it loops in the video, loop it; when a tap starts it, start it on tap and give a Replay button outside the design."
      : "- Make it interactive only where the reference clearly is (buttons press, inputs focus), without changing how it looks at rest.",
    "",
    "## Check before you answer",
    `Compare your result with the ${ref} side by side${video ? ", at each frame's time" : ""}. List every difference you find, even 1 px of spacing or a slightly different shade, fix it, and compare again. Repeat until there are no differences left.`,
    "",
    "## Answer with",
    "1. The spec (short, in lists).",
    "2. The complete code in one block, nothing left out.",
    "3. A short list of what you had to assume where the reference wasn't clear.",
    "",
    `Remember: recreate it exactly${video ? ", look and motion" : ""}.`,
  ];
  return lines.filter((l) => l !== false && l !== undefined).join("\n").replace(/\n{3,}/g, "\n\n");
}
