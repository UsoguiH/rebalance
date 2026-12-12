import type { Item } from "../types";
import { allRooms, markUsed, toast } from "./store";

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
  if (await writeClipboard(item.code)) {
    markUsed(item.id);
    toast("Code copied", item.name);
  } else toast("Copy failed", "Your browser blocked the clipboard.", "warn");
}

const fence = (item: Item) => (item.kind === "html" ? "html" : /:\s*(string|number|React\.)|interface\s/.test(item.code) ? "tsx" : "jsx");

/** A ready-to-paste prompt: hand a component to Claude Code with the context it needs. */
export function claudePrompt(item: Item) {
  const room = allRooms().map.get(item.room)?.name ?? "Unsorted";
  const deps = [...new Set([...item.code.matchAll(/from\s+["']([^"'./][^"']*)["']/g)].map((m) => m[1].split("/").slice(0, m[1].startsWith("@") ? 2 : 1).join("/")))].filter(
    (d) => d !== "react" && d !== "react-dom",
  );
  return [
    `Use this ${room.toLowerCase()} component from my UI library as the reference: "${item.name}".`,
    `Rebuild it inside this project: match our stack, folder structure, design tokens and naming, but keep the layout and the motion feel (timings, springs, easing) the same.`,
    deps.length ? `It uses: ${deps.join(", ")}. Install what's missing, or tell me if we already have an equivalent.` : "",
    item.tags.length ? `Tags: ${item.tags.map((t) => "#" + t).join(" ")}` : "",
    item.notes ? `Notes: ${item.notes}` : "",
    "",
    "```" + fence(item),
    item.code,
    "```",
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");
}

export async function copyForClaude(item: Item) {
  if (await writeClipboard(claudePrompt(item))) {
    markUsed(item.id);
    toast("Prompt copied for Claude", "Paste it into Claude Code to build it in your project.");
  } else toast("Copy failed", "Your browser blocked the clipboard.", "warn");
}
