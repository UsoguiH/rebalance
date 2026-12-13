import type { Item } from "../types";
import { allRooms, markUsed, toast } from "./store";
import { allCode, copyText, getSource, peekSource } from "./source";
import { copyLogo, downloadLogo, logoFile } from "./logos";
import { guidedText } from "./guide";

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
