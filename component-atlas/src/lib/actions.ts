import type { Item } from "../types";
import { addItems, allRooms, markUsed, toast } from "./store";
import { allCode, copyText, getSource, peekSource } from "./source";
import { copyLogo, downloadLogo, logoFile } from "./logos";
import { guidedText } from "./guide";
import { downloadVideo, isVideoItem, putMedia, videoPage, viewportOf, type PickedVideo } from "./media";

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
  if (isVideoItem(item)) return downloadVideoItem(item);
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
  return [
    `Use this ${room.toLowerCase()} component from my UI library as the reference: "${item.name}".`,
    `Rebuild it inside this project: match our stack, folder structure, design tokens and naming, but keep the layout and the motion feel (timings, springs, easing) the same.`,
    deps.length ? `It uses: ${deps.join(", ")}. Install what's missing, or tell me if we already have an equivalent.` : "",
    item.tags.length ? `Tags: ${item.tags.map((t) => "#" + t).join(" ")}` : "",
    item.notes ? `Notes: ${item.notes}` : "",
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
    toast("Video saved", item.name);
  } else toast("Couldn't save it", "This video isn't on this device any more.", "warn");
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
