import type { Kind, SourceFile } from "../types";

// Everything that turns "what the person handed us" into files:
// chosen files, a dropped or chosen folder, a .zip, or pasted text that holds several files.
// Only code files are kept; installs, builds, tests and type stubs are left out.

const CODE = /\.(tsx|ts|jsx|js|mjs|cjs|css|html?|json|svg)$/i;
const SKIP_DIR = /(^|\/)(node_modules|\.git|\.next|\.turbo|\.cache|dist|build|out|coverage|__tests__|__mocks__|public)\//i;
const SKIP_FILE = /(\.d\.ts|\.(test|spec|stories)\.[jt]sx?|(^|\/)(package(-lock)?|tsconfig[\w.-]*|jsconfig|components|vercel|\.eslintrc|\.prettierrc)\.json|(^|\/)[\w.-]+\.config\.[cm]?[jt]s|(^|\/)(pnpm-lock|yarn\.lock|bun\.lockb?))$/i;
export const MAX_FILE = 1024 * 1024;
const MAX_HTML = 3 * 1024 * 1024; // one-file pages (a whole app bundled into index.html) run larger
const tooBig = (path: string, size: number) => size > (/\.html?$/i.test(path) ? MAX_HTML : MAX_FILE);
export const MAX_FILES = 200;

export interface Picked {
  files: SourceFile[];
  skipped: number; // files left out (not code, too big, or over the limit)
  label?: string; // the folder or .zip name, a good name when the code's own is generic ("App")
}

const keep = (path: string) => CODE.test(path) && !SKIP_DIR.test(path) && !SKIP_FILE.test(path);

/** Drop the folder every path shares (my-app/src/App.tsx → src/App.tsx when all start with my-app/). */
function trimCommon(files: SourceFile[]): { files: SourceFile[]; top?: string } {
  let out = files.map((f) => ({ ...f, path: f.path.replace(/^\/+/, "") }));
  if (out.length < 2) return { files: out };
  let top: string | undefined;
  for (;;) {
    const first = out[0].path.split("/")[0];
    if (!out.every((f) => f.path.includes("/") && f.path.split("/")[0] === first)) return { files: out, top };
    top ??= first;
    out = out.map((f) => ({ ...f, path: f.path.slice(first.length + 1) }));
  }
}

async function unzip(file: File, into: SourceFile[], skip: { n: number }) {
  const { unzipSync, strFromU8 } = await import("fflate");
  const data = new Uint8Array(await file.arrayBuffer());
  const entries = unzipSync(data, {
    filter: (f) => {
      const ok = keep(f.name) && !tooBig(f.name, f.originalSize) && !/(^|\/)__MACOSX\//.test(f.name);
      if (!ok && !f.name.endsWith("/")) skip.n++;
      return ok;
    },
  });
  for (const [path, bytes] of Object.entries(entries)) into.push({ path, code: strFromU8(bytes) });
}

/** Files from an <input type=file> (with or without a folder) or from a drop. */
export async function readPicked(list: Iterable<File | { file: File; path: string }>): Promise<Picked> {
  const out: SourceFile[] = [];
  const skip = { n: 0 };
  let zipName: string | undefined;
  for (const entry of list) {
    const file = entry instanceof File ? entry : entry.file;
    const path = entry instanceof File ? (entry as File & { webkitRelativePath?: string }).webkitRelativePath || entry.name : entry.path;
    if (/\.zip$/i.test(file.name)) {
      zipName = file.name.replace(/\.zip$/i, "");
      try {
        await unzip(file, out, skip);
      } catch {
        skip.n++;
      }
      continue;
    }
    if (!keep(path) || tooBig(path, file.size)) {
      skip.n++;
      continue;
    }
    out.push({ path, code: await file.text() });
  }
  const { files, top } = trimCommon(out.filter((f) => f.code.trim()));
  skip.n += Math.max(0, files.length - MAX_FILES);
  return { files: orderFiles(files.slice(0, MAX_FILES)), skipped: skip.n, label: top ?? zipName };
}

/** A drop can hold folders: walk them (Chrome, Edge, Safari, Firefox all offer webkitGetAsEntry). */
export async function readDrop(dt: DataTransfer): Promise<Picked> {
  type Entry = { isFile: boolean; isDirectory: boolean; name: string; fullPath: string; file?: (ok: (f: File) => void, bad: (e: unknown) => void) => void; createReader?: () => { readEntries: (ok: (e: Entry[]) => void, bad: (e: unknown) => void) => void } };
  const roots = [...dt.items].map((i) => (i as DataTransferItem & { webkitGetAsEntry?: () => Entry | null }).webkitGetAsEntry?.()).filter(Boolean) as Entry[];
  if (!roots.length) return readPicked([...dt.files]);
  const found: { file: File; path: string }[] = [];
  const walk = async (e: Entry): Promise<void> => {
    if (found.length > MAX_FILES * 3) return;
    if (e.isFile) {
      const file = await new Promise<File>((ok, bad) => e.file!(ok, bad));
      found.push({ file, path: e.fullPath.replace(/^\//, "") });
    } else if (e.isDirectory && !SKIP_DIR.test(e.fullPath.replace(/^\//, "") + "/")) {
      const reader = e.createReader!();
      for (;;) {
        const batch = await new Promise<Entry[]>((ok, bad) => reader.readEntries(ok, bad));
        if (!batch.length) break;
        for (const c of batch) await walk(c);
      }
    }
  };
  for (const r of roots) await walk(r);
  return readPicked(found);
}

// ---------- pasted text ----------

const PATHISH = /([\w@~.\-[\]()]+\/)*[\w@~.\-[\]()]+\.(tsx|ts|jsx|js|mjs|cjs|css|html?|json)/i;
const HEADER = /^\s*(?:\/\/|\/\*+|<!--|#+|\*\*)\s*(?:file(?:name)?:\s*)?`?(([\w@~.\-[\]()]+\/)*[\w@~.\-[\]()]+\.(?:tsx|ts|jsx|js|mjs|cjs|css|html?|json))`?\s*(?:\*+\/|-->|\*\*)?\s*:?\s*$/i;

/**
 * Pasted text that holds several files becomes several files:
 *  - Markdown code blocks (```tsx title="Button.tsx" …, or a file name on the line above or the first line inside),
 *  - or plain code with a "// src/Button.tsx" line before each file (the way this app copies them).
 * One file comes back as one file (with its name when there is one).
 */
export function splitPaste(text: string): SourceFile[] {
  const t = text.replace(/\r\n/g, "\n");
  const fences = [...t.matchAll(/(^|\n)([^\n]*)\n?```([^\n`]*)\n([\s\S]*?)\n```/g)];
  if (fences.length >= 1 && fences.some((f) => f[4].trim())) {
    const files: SourceFile[] = [];
    fences.forEach((m, i) => {
      const above = m[2];
      const info = m[3];
      let body = m[4];
      let path = info.match(/(?:title|file(?:name)?)=["']?([^"'\s]+)/i)?.[1] ?? info.match(PATHISH)?.[0];
      const firstLine = body.split("\n")[0];
      const head = firstLine.match(HEADER);
      if (!path && head) {
        path = head[1];
        body = body.slice(firstLine.length + 1);
      }
      if (!path) path = above.match(PATHISH)?.[0];
      if (!path) {
        const lang = info.trim().split(/\s/)[0].toLowerCase();
        const ext = ["tsx", "ts", "jsx", "js", "css", "html", "json"].includes(lang) ? lang : lang === "typescript" ? "ts" : lang === "javascript" ? "js" : "tsx";
        path = i === 0 ? `component.${ext}` : `file${i + 1}.${ext}`;
      }
      if (body.trim()) files.push({ path, code: body });
    });
    // A single code block inside a chat answer is just that code.
    if (files.length) return orderFiles(dedupePaths(files));
  }

  const lines = t.split("\n");
  const heads: { at: number; path: string }[] = [];
  lines.forEach((l, i) => {
    const m = l.match(HEADER);
    if (m) heads.push({ at: i, path: m[1] });
  });
  const topHead = heads[0] && lines.slice(0, heads[0].at).every((l) => !l.trim());
  if (heads.length >= 2 && topHead) {
    const files = heads.map((h, i) => ({
      path: h.path,
      code: lines.slice(h.at + 1, heads[i + 1]?.at ?? lines.length).join("\n").replace(/^\n+|\n+$/g, "") + "\n",
    }));
    return orderFiles(dedupePaths(files.filter((f) => f.code.trim())));
  }
  if (heads.length === 1 && topHead) return [{ path: heads[0].path, code: lines.slice(heads[0].at + 1).join("\n").replace(/^\n+/, "") }];
  return [{ path: "", code: text }];
}

function dedupePaths(files: SourceFile[]): SourceFile[] {
  const seen = new Map<string, number>();
  return files.map((f) => {
    const n = seen.get(f.path) ?? 0;
    seen.set(f.path, n + 1);
    return n ? { ...f, path: f.path.replace(/(\.\w+)$/, `-${n + 1}$1`) } : f;
  });
}

// ---------- which file is the component ----------

const isScript = (p: string) => /\.(tsx|ts|jsx|js|mjs|cjs)$/i.test(p);
const isHtml = (p: string) => /\.html?$/i.test(p);
/** Local files a page loads: <script src="rig.js">, <link href="style.css"> (web addresses left out). */
const pageRefs = (code: string) =>
  [...code.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*["']([^"'#?]+)/gi)]
    .map((m) => m[1])
    .filter((u) => !/^([a-z][\w+.-]*:|\/\/)/i.test(u))
    .map((u) => (/^(\.|\/)/.test(u) ? u : "./" + u));
const importsOf = (code: string, path = "") => [
  ...[...code.matchAll(/(?:from\s*|import\s*\(\s*|require\s*\(\s*|import\s+)["']([^"']+)["']/g)].map((m) => m[1]),
  ...(isHtml(path) ? pageRefs(code) : []),
];
const base = (p: string) => p.replace(/\.\w+$/, "").replace(/\/index$/, "");

/** Does `spec`, imported from `from`, point at `target`? A loose match is enough here. */
function pointsAt(spec: string, from: string, target: string) {
  if (!/^(\.|@\/|~\/|src\/|\/)/.test(spec)) return false;
  const want = base(target);
  let s = spec.replace(/^[@~]\//, "").replace(/^\//, "");
  if (spec.startsWith(".")) {
    const parts = from.split("/").slice(0, -1);
    for (const seg of spec.split("/")) {
      if (seg === "..") parts.pop();
      else if (seg !== ".") parts.push(seg);
    }
    s = parts.join("/");
  }
  s = base(s);
  return want === s || want.endsWith("/" + s) || s.endsWith("/" + want);
}

/** Files that import one another belong together. */
export function connected(files: SourceFile[]) {
  for (const f of files) for (const spec of importsOf(f.code, f.path)) if (files.some((g) => g !== f && pointsAt(spec, f.path, g.path))) return true;
  return false;
}

/** The first file is the one shown: the page or App, not the bootstrap that mounts it. */
export function orderFiles(files: SourceFile[]): SourceFile[] {
  if (files.length < 2) return files;
  const scripts = files.filter((f) => isScript(f.path));
  // A page that loads the other files (<script src="app.js">) is the thing to run.
  const pages = files.filter((f) => isHtml(f.path) && importsOf(f.code, f.path).some((spec) => files.some((g) => g !== f && pointsAt(spec, f.path, g.path))));
  const pool = pages.length ? pages : scripts.length ? scripts : files.filter((f) => isHtml(f.path));
  if (!pool.length) return files;
  const importedBy = new Map<SourceFile, number>();
  for (const f of files) for (const spec of importsOf(f.code, f.path)) for (const g of files) if (g !== f && pointsAt(spec, f.path, g.path)) importedBy.set(g, (importedBy.get(g) ?? 0) + 1);
  const score = (f: SourceFile) => {
    const name = f.path.split("/").pop()!.replace(/\.\w+$/, "");
    let s = 0;
    if (/createRoot\(|ReactDOM\.render\(|hydrateRoot\(/.test(f.code)) s -= 50; // main.tsx: it mounts App itself
    if (/^(App|page|Page|Demo|Example|Preview|Playground)$/.test(name)) s += 30;
    if (/^index$/i.test(name) && /\.html?$/i.test(f.path)) s += 30;
    if (/export\s+default\b/.test(f.code)) s += 10;
    if (/\.(tsx|jsx)$/i.test(f.path)) s += 5;
    if (!importedBy.get(f)) s += 20; // nothing uses it: it's a top
    s -= f.path.split("/").length; // nearer the top folder
    return s;
  };
  const entry = pool.reduce((a, b) => (score(b) > score(a) ? b : a));
  return [entry, ...files.filter((f) => f !== entry)];
}

export const kindOf = (files: SourceFile[]): Kind | undefined =>
  files.length > 1 ? (/\.html?$/i.test(files[0].path) ? "html" : "react") : undefined;

/** One component per script file, for "add each on its own". */
export const eachOnItsOwn = (files: SourceFile[]) => files.filter((f) => isScript(f.path) || /\.html?$/i.test(f.path)).map((f) => [f]);

export const sizeLabel = (code: string) => {
  const n = code.split("\n").length;
  return `${n} line${n === 1 ? "" : "s"}`;
};

/** "my-app" → "My app", "pricingTable" → "Pricing table". */
export const prettyLabel = (s: string) => {
  const w = s.replace(/[-_.]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").trim().toLowerCase();
  return w ? w[0].toUpperCase() + w.slice(1) : s;
};
export const genericName = (n: string) => /^(app|untitled component|component|index|main|page|root|demo|example)$/i.test(n.trim());
