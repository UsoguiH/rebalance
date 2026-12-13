import type { Item, Source } from "../types";

// What "Copy code" puts on the clipboard: the code with a short guide around it. Above it, how to
// install it (packages, Tailwind, where to save it); below it, how to use it. Everything is read
// from the code itself, so the steps only say what this component needs.

const kebab = (s: string) =>
  s
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "component";
const pascal = (s: string) =>
  s
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("")
    .replace(/^[^A-Za-z]+/, "") || "Component";

/** Packages the code imports (not React itself, not its own files or path aliases). */
function packagesOf(code: string) {
  const names = new Set<string>();
  for (const m of code.matchAll(/(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g)) {
    const spec = m[1];
    if (/^(\.|\/|@\/|~\/|#)/.test(spec) || /^https?:/.test(spec)) continue;
    const name = spec.split("/").slice(0, spec.startsWith("@") ? 2 : 1).join("/");
    if (name !== "react" && name !== "react-dom") names.add(name);
  }
  return [...names];
}
/** Imports from the project's own alias (like @/lib/utils): files the person must already have. */
const aliasesOf = (code: string) => [...new Set([...code.matchAll(/from\s+["']((?:@|~)\/[^"']+)["']/g)].map((m) => m[1]))];

const TAILWIND = /\bclass(?:Name)?\s*=\s*[{"'`][^>]*?\b(?:flex|grid|items-|justify-|gap-|p[xytrbl]?-\d|m[xytrbl]?-\d|w-|h-|text-|bg-|rounded|shadow|border|font-)/;

/** The component a file exports, and the props it reads. */
function exportOf(code: string, fallback: string) {
  const def =
    code.match(/export\s+default\s+(?:async\s+)?function\s+([A-Z]\w*)/) ??
    code.match(/export\s+default\s+class\s+([A-Z]\w*)/) ??
    code.match(/export\s+default\s+(?:memo\(|forwardRef\()?\s*([A-Z]\w*)\s*\)?\s*;?\s*$/m);
  const named = code.match(/export\s+(?:const|function)\s+([A-Z]\w*)/);
  const name = def?.[1] ?? named?.[1] ?? fallback;
  const isDefault = !!def || (!named && /export\s+default\b/.test(code));
  // props: the destructured first argument of that component
  const sig = new RegExp(`(?:function\\s+${name}\\s*(?:<[^>]*>)?\\s*\\(|const\\s+${name}\\s*(?::[^=]+)?=\\s*(?:\\w+\\()?\\s*\\()\\s*\\{([^}]*)\\}`).exec(code);
  const props = sig
    ? sig[1]
        .split(",")
        .map((p) => p.trim().split(/[=:\s]/)[0].replace(/^\.\.\./, ""))
        .filter((p) => /^[a-zA-Z_]\w*$/.test(p) && p !== "children")
    : [];
  const takesChildren = !!sig && /\bchildren\b/.test(sig[1]);
  return { name, isDefault, props, takesChildren };
}

const block = (lines: string[]) => ["/**", ...lines.map((l) => (l ? ` * ${l}` : " *")), " */"].join("\n");
const rule = "─".repeat(44);

function reactGuide(item: Item, src: Source, room: string, code: string) {
  const entry = src.files[0];
  const ext = (entry.path.match(/\.(tsx|jsx|ts|js)$/i)?.[1] ?? "tsx").toLowerCase();
  const many = src.files.length > 1;
  const file = many ? entry.path.replace(/^\.?\//, "") : `components/${kebab(item.name)}.${ext}`;
  const { name, isDefault, props, takesChildren } = exportOf(entry.code, pascal(item.name));
  const pkgs = packagesOf(code);
  const aliases = aliasesOf(code);
  const tailwind = TAILWIND.test(code);
  const client = /\buse(State|Effect|Ref|Reducer|LayoutEffect|Motion\w*|Animation\w*|Scroll|InView|Spring|Transform)\b|\bmotion\.|\bon(Click|Change|Pointer\w+|Mouse\w+|Key\w+|Submit|Scroll)\s*=/.test(code);
  const hasClient = /^\s*["']use client["']/.test(entry.code);

  const steps: string[][] = [];
  if (pkgs.length) steps.push(["Install what it uses:", `   npm install ${pkgs.join(" ")}`]);
  if (tailwind) steps.push(["It is styled with Tailwind CSS: your project needs Tailwind set up.", "   https://tailwindcss.com/docs/installation"]);
  if (many) steps.push([`Save each file at the path written above it (${src.files.length} files).`]);
  else steps.push(["Save this file as:", `   ${file}`]);
  if (aliases.length) steps.push([`It imports ${aliases.join(", ")} from your project: make sure ${aliases.length > 1 ? "they exist" : "it exists"}.`]);
  if (client && !hasClient) steps.push([`Next.js (App Router): add "use client" as the very first line.`]);
  const top = block([
    `${item.name} · ${room}`,
    rule,
    "HOW TO INSTALL",
    "",
    ...steps.flatMap((s, i) => [`${i + 1}. ${s[0]}`, ...s.slice(1), ""]),
    `Needs React 18 or newer.${client && hasClient ? ' Keep "use client" at the top for Next.js.' : ""}`,
  ]);

  const path = (many ? "./" : "@/") + file.replace(/\.(tsx|jsx|ts|js)$/i, "").replace(/\/index$/, "");
  const shown = props.length ? ` ${props.slice(0, 3).map((p) => `${p}={…}`).join(" ")}` : "";
  const tag = takesChildren ? `<${name}${shown}>…</${name}>` : `<${name}${shown} />`;
  const bottom = block([
    "HOW TO USE",
    rule,
    "",
    `import ${isDefault ? name : `{ ${name} }`} from "${path}";`,
    "",
    "export default function Page() {",
    `  return ${tag};`,
    "}",
    ...(props.length ? ["", `Props it takes: ${props.join(", ")}.`] : []),
    ...(path.startsWith("@/") ? ["", `"@/" is your project's root alias; use a relative path if you don't have one.`] : []),
  ]);
  return { top, bottom };
}

function htmlGuide(item: Item, room: string, code: string) {
  const full = /<html[\s>]/i.test(code);
  const tailwind = TAILWIND.test(code) && !/tailwind/i.test(code);
  const scripts = [...code.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1]);
  const lines = [
    `${item.name} · ${room}`,
    "─".repeat(44),
    "HOW TO INSTALL",
    "",
    full ? `1. Save this as ${kebab(item.name)}.html and open it in a browser.` : `1. Paste this inside the <body> of your page (keep its <style> and <script> parts).`,
    ...(tailwind ? [`2. It uses Tailwind classes: add this inside <head> if your page doesn't have Tailwind:`, `   <script src="https://cdn.tailwindcss.com"></script>`] : []),
    ...(scripts.length ? ["", `It loads: ${scripts.join(", ")} (needs an internet connection).`] : []),
  ];
  const top = `<!--\n${lines.map((l) => (l ? "  " + l : "")).join("\n")}\n-->`;
  const bottom = `<!--\n  HOW TO USE\n  ${"─".repeat(44)}\n  ${full ? "Open the file in any browser, or copy the parts you need into your own page." : "Change the text and colours right in the markup; the <style> part holds its look."}\n-->`;
  return { top, bottom };
}

/** The copy-ready text: the guide above, the code, how to use it below. */
export function guidedText(item: Item, src: Source, room: string, code: string) {
  if (item.kind === "html") {
    const { top, bottom } = htmlGuide(item, room, code);
    // nothing may come before <!doctype>, or the page renders in quirks mode
    const m = code.match(/^\s*<!doctype[^>]*>\s*/i);
    return m ? `${m[0].trimEnd()}\n${top}\n${code.slice(m[0].length).trimEnd()}\n\n${bottom}\n` : `${top}\n\n${code.trimEnd()}\n\n${bottom}\n`;
  }
  const { top, bottom } = reactGuide(item, src, room, code);
  return `${top}\n\n${code.trimEnd()}\n\n${bottom}\n`;
}
