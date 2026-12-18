// The words that make Claude (or Codex) clone a screen or an animation from a picture or a video, exactly.
// Built with the habits that make clones come out right: the ask said twice, a clear role and a bar you
// can test, every hard rule up front, numbers read from the pixels with code instead of guessed by eye,
// motion taken apart frame by frame with ffmpeg and fitted to curves and springs, a written spec before
// any code, then render → pixel-diff → fix until nothing is left, and the ask repeated at the end.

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
  html: "One self-contained HTML file: all CSS in a <style> tag and all JavaScript in a <script> tag. No frameworks, no build step, no external files except Google Fonts. It must work by just opening the file.",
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
  const cut = o.crop ? `crop=${o.crop.w}:${o.crop.h}:${o.crop.x}:${o.crop.y}` : "";
  const vf = (more?: string) => [cut, more].filter(Boolean).join(",");
  const vfArg = (more?: string) => (vf(more) ? ` -vf "${vf(more)}"` : "");
  const tall = o.h >= o.w;
  // the overview sheet holds 18 (tall) or 16 (wide) frames: spread them over the whole video
  const sheetFps = o.seconds ? +Math.min(4, (tall ? 18 : 16) / o.seconds).toFixed(3) : 4;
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
    o.crop && `- Only part of it matters: the ${o.crop.w}×${o.crop.h} px area at x ${o.crop.x}, y ${o.crop.y}. Clone that part only. The commands below crop every frame to it.`,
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
    "- Measure, don't eyeball. Read numbers from the pixels with code. Anything you could not measure, mark as an estimate.",
    "",
    ...(video
      ? [
          "## 1. Take the video apart first (you have a shell: use it)",
          "```sh",
          `V="${o.file}"`,
          'ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames:format=duration -of default=nw=1 "$V"',
          "mkdir -p frames keys",
          `ffmpeg -v error -i "$V"${vfArg()} -vsync 0 frames/%04d.png    # every frame; frame n is at (n-1)/fps seconds`,
          `ffmpeg -v error -i "$V"${vfArg(`fps=${sheetFps},scale=${tall ? 240 : 400}:-1,tile=${tall ? "6x3" : "4x4"}`)} -frames:v 1 overview.png    # the whole video on one sheet`,
          `ffmpeg -i "$V"${vfArg("mpdecimate,showinfo")} -vsync 0 keys/%03d.png 2>&1 | grep -o "pts_time:[0-9.]*"    # only the frames where something changed, with their times: the gaps are pauses`,
          "```",
          "Look at overview.png first, then each frame in keys/ at full size, then step through frames/ around every change. Zoom into small parts (icons, chips, avatars) at 4×.",
          "",
          "## 2. Measure the motion with numbers",
          "- For every element that moves, track it across the frames with code (Python with Pillow and NumPy): its bounding box, or one edge, per frame. The same for opacity (its pixels against the background), scale (width over its rest width), rotation and colour.",
          "- Turn that into a timeline: first and last moving frame → start time and duration (frames ÷ fps).",
          "- Fit the curve to its progress (0 at the start, 1 at rest). Even steps are linear. Fast then slow is ease-out: fit a cubic-bezier and give its four numbers. If it goes past the end and comes back, it is a spring: from the overshoot OS (a fraction) and the time T between two peaks, ζ = −ln(OS) / √(π² + ln²(OS)) and ω = 2π / (T·√(1 − ζ²)); with mass 1, stiffness = ω² and damping = 2ζω. Check that the settle time matches.",
          "- Note the stagger between elements, what starts each motion (load, tap, scroll, a loop) and how it loops.",
          "",
          "## 3. Measure the still parts from the pixels",
          "Use a frame where everything is at rest (and the first and last frames):",
        ]
      : ["## 1. Measure from the pixels (with code: Python with Pillow, or any tool you have)"]),
    "- Colours: read exact pixel values for every background, surface, text, border and icon. Sample the middle of a flat area, never an anti-aliased edge. For a gradient, sample its start, middle and end and note the angle.",
    `- Boxes: find each element's edges by scanning rows and columns for colour changes. Write x, y, width, height in image px${s.dpr !== 1 ? `, then divide by ${s.dpr} for CSS px` : ""}.`,
    "- Text: measure cap height and the distance between baselines to pin the font size and line height. Compare line widths to choose weight and letter spacing.",
    "- Crop and zoom into small parts at 4× to read stroke widths, corner radii and shadows.",
    "",
    `## ${video ? "4" : "2"}. Write the spec before any code`,
    "1. Inventory: every element top to bottom, left to right, with its nesting (what sits inside what).",
    `2. Measures: for each element its x, y, width, height, padding and the gaps to its neighbours, in CSS px at ${s.css} px wide. Note the spacing scale (4, 8…) only if the numbers really follow one.`,
    "3. Type: for each text style the family, size, weight, line height, letter spacing, colour and alignment.",
    "4. Colour: exact hex for every background, surface, text, border, icon and gradient stop (with angle and stop positions). Opacity, blur and backdrop blur.",
    "5. Shape and depth: corner radius of each element (each corner if they differ), border widths, and every shadow as x, y, blur, spread and colour with alpha.",
    video && "6. Motion timeline: a table with element, property, from, to, start, duration and curve (cubic-bezier or spring stiffness / damping / mass), plus stagger, trigger and loop.",
    `${video ? "7" : "6"}. States: anything the reference shows pressed, selected, focused, disabled or loading.`,
    "",
    `## ${video ? "5" : "3"}. Build`,
    `- ${TARGET[o.target]}`,
    `- Size: ${s.css} px wide${s.kind === "a phone screen" ? ", centred in the browser window, as a phone screen" : ""}. Use the exact numbers from your spec, not rounded framework steps.`,
    video
      ? "- The motion must match the timeline: same order, durations, delays and curves. When it loops in the video, loop it; when a tap starts it, start it on tap and add a Replay button outside the design."
      : "- Make it interactive only where the reference clearly is (buttons press, inputs focus), without changing how it looks at rest.",
    "",
    `## ${video ? "6" : "4"}. Check by diffing, and repeat`,
    video
      ? `Open your result in a headless browser (Playwright) at ${s.css} px wide with device scale factor ${s.dpr}. Record it (recordVideo), or take screenshots at the key times with the animations paused there. Then compare with the same frames of my video:`
      : `Open your result in a headless browser (Playwright) at ${s.css} px wide with device scale factor ${s.dpr}, take a screenshot the same size as mine (${o.w}×${o.h}), and compare:`,
    video ? "- each key frame: `compare -metric AE -fuzz 2% frames/0012.png mine/0012.png diff.png` (ImageMagick), or pixelmatch" : `- \`compare -metric AE -fuzz 2% "${o.file}" mine.png diff.png\` (ImageMagick), or pixelmatch`,
    video
      ? `- the whole thing side by side: \`ffmpeg -i "$V" -i mine.webm -filter_complex "[0:v]${vf("scale=-2:640")}[a];[1:v]scale=-2:640[b];[a][b]hstack" side.mp4\``
      : `- a difference picture shows every offset at once: \`ffmpeg -i "${o.file}" -i mine.png -filter_complex "[0][1]blend=all_mode=difference" diff.png\``,
    `Fix the biggest difference first (layout, then ${video ? "timing, then " : ""}type, then colour), then render and compare again. Repeat until only anti-aliasing is left.`,
    "",
    "## If you can't run commands here",
    video
      ? "Say so in one line, then ask me for screenshots at the moments you need. Don't guess the motion."
      : "Measure as carefully as you can by eye, region by region from top to bottom, and mark every value as an estimate.",
    "",
    "## Answer with",
    `1. The spec${video ? " and the motion timeline" : ""} (short, in lists and tables).`,
    "2. The complete code in one block, nothing left out.",
    "3. The result of your last comparison.",
    "4. A short list of what you had to assume.",
    "",
    `Remember: recreate it exactly${video ? ", look and motion" : ""}.`,
  ];
  return lines.filter((l) => l !== false && l !== undefined && l !== null).join("\n").replace(/\n{3,}/g, "\n\n");
}
