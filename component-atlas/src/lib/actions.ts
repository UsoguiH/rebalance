import type { Item, Source } from "../types";
import { kitFlows, type Kit } from "./kits";
import { addItems, allRooms, getState, markUsed, toast } from "./store";
import { allCode, copyText, getSource, peekSource } from "./source";
import { copyLogo, downloadLogo, logoFile } from "./logos";
import { guidedText } from "./guide";
import { downloadVideo, imagePage, isImageItem, isMediaItem, isVideoItem, putMedia, videoPage, viewportOf, type PickedImage, type PickedVideo } from "./media";

export async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers that block the async clipboard API.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export async function copyCode(item: Item) {
  if (item.viewport === "square") return copyLogoItem(item);
  if (isMediaItem(item)) return downloadVideoItem(item);
  // The card's touch already read the code, so this is normally instant (Safari wants the copy close to the tap).
  const src = peekSource(item.id) ?? (await getSource(item.id));
  const room = allRooms().map.get(item.room)?.name ?? "Unsorted";
  if (await writeClipboard(guidedText(item, src, room, copyText(src)))) {
    markUsed(item.id);
    toast("Code copied", "With how to install and use it, above and below the code.");
  } else toast("Copy failed", "Your browser blocked the clipboard.", "warn");
}

const fenceFor = (path: string, kind: Item["kind"]) => {
  const ext = path.split(".").pop()!.toLowerCase();
  return ["tsx", "ts", "jsx", "js", "css", "html", "json"].includes(ext) ? ext : kind === "html" ? "html" : "tsx";
};

/** A ready-to-paste prompt: hand a component to Claude Code with the context it needs. */
export async function claudePrompt(item: Item) {
  const src = peekSource(item.id) ?? (await getSource(item.id));
  const code = allCode(src);
  const room = allRooms().map.get(item.room)?.name ?? "Unsorted";
  const deps = [...new Set([...code.matchAll(/from\s+["']([^"'./][^"']*)["']/g)].map((m) => m[1].split("/").slice(0, m[1].startsWith("@") ? 2 : 1).join("/")))].filter(
    (d) => d !== "react" && d !== "react-dom",
  );
  const made = item.viewport === "mobile" ? "a phone screen" : item.viewport === "tablet" ? "a tablet screen" : item.viewport === "square" ? "a logo" : "a desktop page";
  return [
    `Here is the complete source code of "${item.name}", a ${room.toLowerCase()} component from my UI library, made for ${made}.`,
    "",
    "Rebuild it inside this project so it looks and behaves exactly like the original: same layout, spacing, sizes, typography, colours, states and motion (durations, delays, easing curves, spring values, stagger order). Fit it to this project's stack, folder structure, naming and design tokens, but never at the cost of how it looks or moves.",
    "",
    "How to work:",
    "1. Read every file below before you write anything. Note its props, every state (hover, pressed, focus, disabled, loading, empty, error), its breakpoints and every animation.",
    "2. Look at this project: framework, styling approach, where components live, existing tokens and shared components. Reuse what exists instead of duplicating it.",
    "3. Port it. Swap a hard-coded value for one of our tokens only when the result is visually identical; otherwise keep the exact value.",
    "4. Keep the motion identical: same durations, delays, curves and spring values, in the same order.",
    deps.length ? `5. It uses: ${deps.join(", ")}. Install what's missing, or use our equivalent only if it gives the same result. Ask me before adding anything heavy.` : "5. It needs no extra packages: keep it that way.",
    "6. Check your work: render it next to the original if you can, and fix every difference in size, spacing, colour or timing.",
    "7. Finish with the files you created or changed, a short usage example, and anything you had to change and why.",
    "",
    "Don't redesign, simplify or \"improve\" it: the exact look and behaviour is the goal.",
    item.tags.length ? `Tags: ${item.tags.map((t) => "#" + t).join(" ")}` : "",
    item.notes ? `Notes: ${item.notes}` : "",
    item.link ? `Where I saw it: ${item.link}` : "",
    "",
    src.files.length > 1 ? `It has ${src.files.length} files; the first one is the entry.` : "",
    ...src.files.flatMap((f) => [src.files.length > 1 ? `\n${f.path}` : "", "```" + fenceFor(f.path, item.kind), f.code.trimEnd(), "```"]),
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");
}

export async function copyForClaude(item: Item) {
  if (await writeClipboard(await claudePrompt(item))) {
    markUsed(item.id);
    toast("Prompt copied for Claude", "Paste it into Claude Code to build it in your project.");
  } else toast("Copy failed", "Your browser blocked the clipboard.", "warn");
}

/** Logos are pictures: copying one puts the picture on the clipboard (the SVG code as a fallback). */
export async function copyLogoItem(item: Item) {
  if (await copyLogo(item)) {
    markUsed(item.id);
    return toast("Logo copied", item.name);
  }
  const f = await logoFile(item);
  if (f?.ext === "svg" && (await writeClipboard(await f.blob.text()))) {
    markUsed(item.id);
    return toast("SVG copied", item.name);
  }
  toast("Copy failed", "Your browser blocked the clipboard. Download it instead.", "warn");
}

export async function downloadLogoItem(item: Item) {
  if (await downloadLogo(item)) markUsed(item.id);
  else toast("Couldn't save it", "This logo has no picture to save.", "warn");
}

/** A video component: saving it gives back the video file itself. */
export async function downloadVideoItem(item: Item) {
  const src = peekSource(item.id) ?? (await getSource(item.id));
  if (await downloadVideo(item, src.files[0]?.code ?? "")) {
    markUsed(item.id);
    toast(isImageItem(item) ? "Picture saved" : "Video saved", item.name);
  } else toast("Couldn't save it", `This ${isImageItem(item) ? "picture" : "video"} isn't on this device any more.`, "warn");
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "video";

/** Keep chosen videos as components: the file goes to the device's video storage, a tiny page plays it. */
export async function addVideos(videos: PickedVideo[], room: string, names: string[] = []) {
  const drafts = [];
  for (let i = 0; i < videos.length; i++) {
    const v = videos[i];
    const id = uid();
    const name = (names[i] ?? "").trim() || v.name;
    await putMedia(id, v.file);
    drafts.push({
      id,
      name,
      room,
      kind: "html" as const,
      viewport: viewportOf(v.w, v.h),
      layout: "full" as const,
      tags: ["video", (v.file.type.split("/")[1] || "mp4").replace("quicktime", "mov")],
      files: [{ path: kebab(name) + ".html", code: videoPage(id, name) }],
    });
  }
  return addItems(drafts);
}

/** Keep chosen pictures (screenshots) as components, the same way: the file in media storage, a tiny page shows it. */
/** A picture is a phone screen unless it is clearly wide (a website, a desktop app). */
export const pictureIsWeb = (w: number, h: number) => !!w && !!h && w / h > 1.3;

export async function addImages(images: PickedImage[], room: string, names: string[] = [], web?: boolean) {
  const drafts = [];
  for (let i = 0; i < images.length; i++) {
    const im = images[i];
    const id = uid();
    const name = (names[i] ?? "").trim() || im.name;
    await putMedia(id, im.file);
    drafts.push({
      id,
      name,
      room,
      kind: "html" as const,
      viewport: (web ?? pictureIsWeb(im.w, im.h)) ? ("desktop" as const) : ("mobile" as const),
      layout: "full" as const,
      tags: ["image", (im.file.type.split("/")[1] || "png").replace("jpeg", "jpg")],
      files: [{ path: kebab(name) + ".html", code: imagePage(id, name) }],
    });
  }
  return addItems(drafts);
}

// ---------- kits ----------

/** One prompt for a whole app: every screen of the kit, flow by flow, with its code. */
function kitPrompt(kit: Kit, sources: Map<string, Source>) {
  const items = new Map(getState().items.map((i) => [i.id, i]));
  const rooms = allRooms().map;
  const flows = kitFlows(kit, items, (id) => rooms.get(id)?.name ?? "Other");
  const n = flows.reduce((a, f) => a + f.items.length, 0);
  const out: string[] = [
    `I'm building "${kit.name}"${kit.tagline ? ` (${kit.tagline})` : ""}. Below are its ${n} screens from my UI library, grouped into flows in the order a user meets them.`,
    "Build them inside this project as one app: match our stack, folder structure, design tokens and naming; keep each screen's layout and motion feel (timings, springs, easing); pull shared pieces (buttons, inputs, headers) into common components instead of repeating them; and wire the screens together in this order.",
    "",
    "Flows:",
    ...flows.map((f, i) => `${i + 1}. ${f.name}: ${f.items.map((it) => it.name).join(" → ")}`),
  ];
  flows.forEach((f, fi) =>
    f.items.forEach((it, si) => {
      const head = `\n## ${fi + 1}.${si + 1} ${f.name} · ${it.name}`;
      const src = sources.get(it.id);
      if (isMediaItem(it)) {
        out.push(head, isVideoItem(it) ? "This screen is a screen recording (a video), not code: rebuild it from its name and the flow around it, and ask me for a still if you need one." : "This screen is a screenshot (a picture), not code: rebuild it from its name and the flow around it, and ask me for the picture if you need it.");
        return;
      }
      if (!src) return void out.push(head, "(code not available)");
      if (it.viewport === "square") {
        const svg = src.files.find((x) => /^\s*<svg/i.test(x.code));
        out.push(head, svg ? "The app's logo:\n```svg\n" + svg.code.trim() + "\n```" : "The app's logo is a picture; I'll add the file myself.");
        return;
      }
      out.push(head, ...(it.notes ? [`Notes: ${it.notes}`] : []));
      for (const file of src.files) out.push(src.files.length > 1 ? file.path : "", "```" + fenceFor(file.path, it.kind), file.code.trimEnd(), "```");
    }),
  );
  return out.filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
}

/** Read every screen's code ahead of time, so the copy itself happens straight on the tap. */
export function warmKit(kit: Kit) {
  for (const id of kit.items) if (!peekSource(id)) void getSource(id).catch(() => {});
}

export async function copyKitForClaude(kit: Kit) {
  const sources = new Map<string, Source>();
  const missing: string[] = [];
  for (const id of kit.items) {
    const s = peekSource(id);
    if (s) sources.set(id, s);
    else missing.push(id);
  }
  for (const id of missing) {
    try {
      sources.set(id, await getSource(id));
    } catch {
      /* left out */
    }
  }
  if (!kit.items.length) return toast("This kit is empty", "Add screens to it first.", "warn");
  if (await writeClipboard(kitPrompt(kit, sources))) {
    kit.items.forEach((id) => getState().items.some((i) => i.id === id) && markUsed(id));
    toast("Kit copied for Claude", "Paste it into Claude Code to build the whole app.");
  } else toast("Copy failed", "Your browser blocked the clipboard.", "warn");
}
