import type { transform as Transform } from "sucrase";
import { fastBuddy, pathShim } from "./buddyFast";

// The JSX compiler is its own file: it starts loading at once but never holds up the first screen.
let transform: typeof Transform | null = null;
export const compilerReady: Promise<void> = import("sucrase").then((m) => {
  transform = m.transform;
}, () => undefined);
import type { Item, Kind, Layout, SourceFile } from "../types";
import { tailwindFor } from "./tailwind";

// Every preview runs inside a sandboxed iframe (scripts only, opaque origin),
// so stored code can never touch the app or its database.
// React components are compiled here with Sucrase; their imports are resolved
// in the frame through an import map that points at esm.sh.

const ESM = "https://cdn.jsdelivr.net/npm";

// React, ReactDOM and Framer Motion come from the app's own prebuilt runtime
// (scripts/build-runtime.mjs → public/runtime), so every frame shares one cached copy.
// Anything else a component imports is fetched from esm.sh, wired to that same React.
const RT = typeof document !== "undefined" ? new URL("runtime/", document.baseURI).href : "/runtime/";
const IMPORT_MAP = {
  imports: {
    react: RT + "react.js",
    "react/jsx-runtime": RT + "jsx-runtime.js",
    "react/jsx-dev-runtime": RT + "jsx-runtime.js",
    "react-dom": RT + "react-dom.js",
    "react-dom/client": RT + "react-dom-client.js",
    "framer-motion": RT + "framer-motion.js",
    "motion/react": RT + "framer-motion.js",
    motion: RT + "framer-motion.js",
  } as Record<string, string>,
};

export type PreviewBg = "dark" | "light" | "grid";

export interface PreviewOptions {
  bg?: PreviewBg;
  layout?: Layout;
  token?: string; // echoed back in postMessage events
  thumb?: boolean;
  /** Pre-compiled Tailwind CSS for this component (see tailwind.ts). */
  css?: string;
}

const BG: Record<PreviewBg, string> = {
  dark: "background:#0b0d14;color:#e5e7eb;",
  light: "background:#ffffff;color:#0f172a;",
  grid: "background-color:#0e111b;color:#e5e7eb;background-image:linear-gradient(#ffffff0a 1px,transparent 1px),linear-gradient(90deg,#ffffff0a 1px,transparent 1px);background-size:24px 24px;",
};

/** Turn a bare package specifier into a jsDelivr ESM URL that shares the frame's single React. */
function resolveBare(spec: string): string | null {
  if (spec in IMPORT_MAP.imports) return null; // import map handles it
  if (spec.startsWith("http")) return null;
  return `${ESM}/${spec}/+esm`;
}

const STUB_HELPER = `
import * as __R from "react";
const __stub = (name) => {
  const C = __R.forwardRef(function Stub(props, ref) {
    const { children, className, style } = props || {};
    return __R.createElement("div", { ref, className, style, "data-stub": name, title: name + " (local import, stubbed)" }, children);
  });
  C.displayName = name;
  return new Proxy(C, { get: (t, k) => (k in t ? t[k] : __stub(name + "." + String(k))) });
};
const __stubFn = () => () => {};
`;

/** Local imports (./Button, @/components/ui/card) can't be fetched, so they become pass-through stubs. */
function stubLocalImports(code: string): { code: string; stubbed: boolean } {
  let stubbed = false;
  const re = /^\s*import\s+(type\s+)?([\s\S]*?)\s+from\s+["']((?:\.{1,2}\/|@\/|~\/|src\/)[^"']*)["'];?/gm;
  const out = code.replace(re, (_m, isType, clause: string, src: string) => {
    if (isType) return "";
    stubbed = true;
    const lines: string[] = [];
    const def = clause.match(/^\s*([A-Za-z_$][\w$]*)\s*(,|$)/);
    if (def) lines.push(`const ${def[1]} = __stub(${JSON.stringify(def[1])});`);
    const ns = clause.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/);
    if (ns) lines.push(`const ${ns[1]} = __stub(${JSON.stringify(ns[1])});`);
    const named = clause.match(/\{([\s\S]*?)\}/);
    if (named) {
      for (const part of named[1].split(",")) {
        const p = part.trim().replace(/^type\s+/, "");
        if (!p) continue;
        const [orig, alias] = p.split(/\s+as\s+/).map((s) => s.trim());
        const local = alias || orig;
        const isHook = /^use[A-Z]/.test(orig) || /^[a-z]/.test(orig);
        lines.push(`const ${local} = ${isHook ? "__stubFn()" : `__stub(${JSON.stringify(orig)})`};`);
      }
    }
    return `/* stubbed ${src} */ ${lines.join(" ")}`;
  });
  // Bare CSS imports (import "./styles.css", import "x/dist/style.css") just get dropped.
  return { code: out.replace(/^\s*import\s+["'][^"']+\.css["'];?/gm, ""), stubbed };
}

/** Find the component to mount when there is no default export. */
function findEntry(code: string): string | null {
  const names = [...code.matchAll(/(?:^|\n)\s*(?:export\s+)?(?:function\s+([A-Z]\w*)|const\s+([A-Z]\w*)\s*(?::[^=]+)?=\s*(?:\(|React\.|forwardRef|memo|function|async|\w+\s*=>))/g)].map(
    (m) => m[1] || m[2],
  );
  if (!names.length) return null;
  // Prefer something that looks like the page/demo, otherwise the last declared.
  return names.find((n) => /^(App|Demo|Preview|Example|Page)$/.test(n)) ?? names[names.length - 1];
}

export interface CompiledReact {
  js: string;
  error?: string;
}

const compileCache = new Map<string, CompiledReact>();

export function compileReact(source: string): CompiledReact {
  const cached = compileCache.get(source);
  if (cached) return cached;
  if (!transform) return { js: "", error: "The compiler is still loading." };
  let code = source.trim();

  // A bare JSX snippet ("<div className=...>") becomes a component.
  if (code.startsWith("<") && !/\bexport\b|\bfunction\b/.test(code)) {
    code = `export default function Snippet() { return (<>${code}</>); }`;
  }

  const hasDefault = /export\s+default\b/.test(code);
  const { code: stubbed, stubbed: usedStubs } = stubLocalImports(code);
  code = stubbed;
  if (!hasDefault) {
    const entry = findEntry(code);
    code += entry ? `\nexport default ${entry};` : `\nexport default function Empty(){ return null }`;
  }
  if (usedStubs) code = STUB_HELPER + code;

  let result: CompiledReact;
  try {
    let js = transform!(code, {
      transforms: ["jsx", "typescript"],
      jsxRuntime: "automatic",
      production: true,
      filePath: "component.tsx",
    }).code;
    js = js.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])([^"'./][^"']*)\2/g, (m, pre, q, spec) => {
      const url = resolveBare(spec);
      return url ? `${pre}${q}${url}${q}` : m;
    });
    result = { js };
  } catch (e) {
    result = { js: "", error: (e as Error).message };
  }
  if (compileCache.size > 400) compileCache.clear();
  compileCache.set(source, result);
  return result;
}

// ───────────── Several files ─────────────
// A component made of many files (App.tsx + ./Button + ./styles.css …) is bundled here, in the app:
// every script file becomes a small CommonJS-style module, local imports point at each other,
// package imports are loaded once at the top of the frame, and CSS files become <style> tags.

const SCRIPT = /\.(m?[jt]sx?|cjs)$/i;
const EXTS = [".tsx", ".ts", ".jsx", ".js", ".mjs", ".json", ".css"];

const norm = (p: string) => {
  const out: string[] = [];
  for (const part of p.replace(/\\/g, "/").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return out.join("/");
};
const dirOf = (p: string) => p.split("/").slice(0, -1).join("/");

/** Where a local import points, or null when it is not one of the files. */
function resolveLocal(spec: string, from: string, paths: Set<string>): string | null {
  let bases: string[];
  if (spec.startsWith(".")) bases = [norm(dirOf(from) + "/" + spec)];
  else if (/^[@~]\//.test(spec)) bases = [norm("src/" + spec.slice(2)), norm(spec.slice(2))];
  else if (spec.startsWith("/")) bases = [norm(spec)];
  else if (spec.startsWith("src/")) bases = [norm(spec)];
  else return null;
  // The pasted files may sit under a common folder (my-app/src/…): also try every suffix.
  for (const b of bases) {
    for (const cand of [b, ...EXTS.map((e) => b + e), ...EXTS.map((e) => b + "/index" + e)]) {
      if (paths.has(cand)) return cand;
      for (const p of paths) if (p.endsWith("/" + cand)) return p;
    }
  }
  return null;
}
const isLocalSpec = (s: string) => /^(\.{1,2}\/|[@~]\/|\/|src\/)/.test(s) || s === "." || s === "..";

const moduleCache = new Map<string, { js: string; error?: string }>();

function compileModule(path: string, code: string, isEntry: boolean): { js: string; error?: string } {
  const key = path + "\0" + (isEntry ? 1 : 0) + "\0" + code;
  const hit = moduleCache.get(key);
  if (hit) return hit;
  let src = code;
  if (isEntry && !/export\s+default\b/.test(src)) {
    const entry = findEntry(src);
    if (entry) src += `\nexport default ${entry};`;
  }
  let res: { js: string; error?: string };
  try {
    res = {
      js: transform!(src, {
        transforms: /\.tsx?$/i.test(path) ? ["jsx", "typescript", "imports"] : ["jsx", "imports"],
        jsxRuntime: "automatic",
        production: true,
        filePath: path,
      }).code,
    };
  } catch (e) {
    res = { js: "", error: `${path}: ${(e as Error).message}` };
  }
  if (moduleCache.size > 800) moduleCache.clear();
  moduleCache.set(key, res);
  return res;
}

export interface Bundle {
  js: string; // the module script body
  css: string; // every CSS file, in order
  error?: string;
}

function bundleFiles(files: SourceFile[]): Bundle {
  if (!transform) return { js: "", css: "", error: "The compiler is still loading." };
  const paths = new Set(files.map((f) => norm(f.path)));
  const byPath = new Map(files.map((f) => [norm(f.path), f.code]));
  const entry = norm(files[0].path);
  const externals = new Map<string, string>(); // spec → local name
  const parts: string[] = [];
  const css: string[] = [];
  let used = false;

  for (const f of files) {
    const p = norm(f.path);
    if (/\.css$/i.test(p)) {
      css.push(`/* ${p} */\n${f.code}`);
      continue;
    }
    let body: string;
    if (/\.json$/i.test(p)) body = `try { module.exports = JSON.parse(${JSON.stringify(f.code)}); } catch (e) { module.exports = {}; }`;
    else if (SCRIPT.test(p)) {
      const c = compileModule(p, f.code, p === entry);
      if (c.error) return { js: "", css: "", error: c.error };
      body = c.js.replace(/\brequire\(\s*(["'])([^"']+)\1\s*\)/g, (_m, _q, spec: string) => {
        if (isLocalSpec(spec)) {
          const hit = resolveLocal(spec, p, paths);
          return `__req(${JSON.stringify(hit ?? "stub:" + spec)})`;
        }
        if (/\.css$/i.test(spec)) return "{}";
        let name = externals.get(spec);
        if (!name) externals.set(spec, (name = `__x${externals.size}`));
        return `__req(${JSON.stringify("ext:" + spec)})`;
      });
    } else continue; // pictures, markdown, … are kept but not run
    used = true;
    parts.push(`${JSON.stringify(p)}: function (module, exports, require) {\n${body}\n}`);
  }
  if (!used || !byPath.has(entry)) return { js: "", css: css.join("\n"), error: "No script file to run. The first file should be the component." };

  const imports = [...externals].map(([spec, name]) => {
    const url = resolveBare(spec) ?? spec;
    return `import * as ${name} from ${JSON.stringify(url)};`;
  });
  const extMap = [...externals].map(([spec, name]) => `${JSON.stringify("ext:" + spec)}: ${name}`).join(",\n");

  const js = `${imports.join("\n")}
import * as __R from "react";
const __ext = {${extMap}};
const __mods = {
${parts.join(",\n")}
};
const __done = {};
const __stub = (name) => {
  const C = __R.forwardRef(function Stub(props, ref) {
    const { children, className, style } = props || {};
    return __R.createElement("div", { ref, className, style, "data-stub": name, title: name + " (missing file, stubbed)" }, children);
  });
  C.displayName = name;
  return C;
};
const __stubModule = (spec) => new Proxy({}, { get: (_t, k) => k === "__esModule" ? true : k === "default" ? __stub(spec) : typeof k !== "string" ? undefined : /^(use[A-Z]|[a-z])/.test(k) ? () => () => {} : __stub(k) });
function __req(key) {
  if (key in __done) return __done[key].exports;
  if (key.startsWith("ext:")) {
    const ns = __ext[key];
    const m = { exports: Object.assign({}, ns, { __esModule: true }) };
    if (!("default" in ns)) m.exports.default = ns;
    __done[key] = m;
    return m.exports;
  }
  if (key.startsWith("stub:")) return (__done[key] = { exports: __stubModule(key.slice(5)) }).exports;
  const fn = __mods[key];
  if (!fn) return (__done[key] = { exports: __stubModule(key) }).exports;
  const m = (__done[key] = { exports: {} });
  fn.call(m.exports, m, m.exports, __req);
  return m.exports;
}
const __entryMod = __req(${JSON.stringify(entry)});
const __Entry = __entryMod && (__entryMod.default ?? __entryMod);
`;
  return { js, css: css.join("\n") };
}

/** The HTML entry with its own CSS and script files placed inline. */
function inlineHtml(files: SourceFile[]): string {
  const paths = new Set(files.map((f) => norm(f.path)));
  const byPath = new Map(files.map((f) => [norm(f.path), f.code]));
  const from = norm(files[0].path);
  const find = (href: string) => {
    if (/^(https?:)?\/\//.test(href)) return null;
    const p = resolveLocal(href.startsWith(".") || href.startsWith("/") ? href : "./" + href, from, paths);
    return p ? byPath.get(p)! : null;
  };
  let html = files[0].code
    .replace(/<link\b[^>]*\bhref=["']([^"']+\.css)["'][^>]*>/gi, (m, href: string) => {
      const c = find(href);
      return c == null ? m : `<style>${c.replace(/<\/style/gi, "<\\/style")}</style>`;
    })
    .replace(/<script\b([^>]*)\bsrc=["']([^"']+)["']([^>]*)><\/script>/gi, (m, a: string, src: string, b: string) => {
      const c = find(src);
      return c == null ? m : `<script${a}${b}>${escapeScript(c)}</script>`;
    });
  // CSS files the page never links still belong to it.
  const linked = files[0].code;
  const extra = files
    .slice(1)
    .filter((f) => /\.css$/i.test(f.path) && !linked.includes(f.path.split("/").pop()!))
    .map((f) => `<style>${f.code.replace(/<\/style/gi, "<\\/style")}</style>`)
    .join("");
  if (extra) html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, extra + "</head>") : extra + html;
  return html;
}

/**
 * The compiled module runs as an inline <script type="module"> (no blob: URL), so it also
 * works where a page's security policy only allows inline scripts. Its exports become plain
 * declarations and the default export is remembered as the entry to mount.
 */
function toInline(js: string): { code: string; entry: string } {
  let entry = "";
  let code = js.replace(/\bexport\s+default\s+((?:async\s+)?function\b\s*\*?\s*|class\s+)([A-Za-z_$][\w$]*)/, (_m, kw: string, name: string) => {
    entry = name;
    return kw + name;
  });
  if (!entry)
    code = code.replace(/\bexport\s+default\s+/, () => {
      entry = "__AtlasEntry";
      return "const __AtlasEntry = ";
    });
  code = code.replace(/\bexport\s*\{([^}]*)\}\s*;?/g, (_m, list: string) => {
    const d = list
      .split(",")
      .map((x) => x.trim())
      .find((x) => /\bas\s+default$/.test(x));
    if (d && !entry) entry = d.split(/\s+as\s+/)[0];
    return "";
  });
  code = code.replace(/\bexport\s+(?=(?:async\s+)?function\b|class\b|const\b|let\b|var\b)/g, "");
  return { code, entry: entry || "undefined" };
}

const escapeScript = (s: string) => s.replace(/<\/script/gi, "<\\/script");

// The phone browser's blue flash on a tapped element: never, not inside any component either.
export const NO_TAP = `<style>*,*::before,*::after{-webkit-tap-highlight-color:transparent!important}</style>`;

function bridge(token: string) {
  // Reports errors and readiness to the parent window (and switches off the tap flash: every frame has this).
  return `${NO_TAP}<script>
  (function(){
    var T=${JSON.stringify(token)};
    function send(type, message){ try{ parent.postMessage({ __atlas:1, token:T, type:type, message:String(message||"") }, "*"); }catch(e){} }
    // once ready, report when the component has stopped moving (its entrance played out), so the
    // app can swap its still picture for the live one without the entrance seeming to start again
    function settle(){
      var start = performance.now(), last = start;
      var mo = window.MutationObserver ? new MutationObserver(function(){ last = performance.now(); }) : null;
      if (mo) mo.observe(document.documentElement, { subtree:true, attributes:true, childList:true, characterData:true });
      function busy(){ return (document.getAnimations ? document.getAnimations() : []).some(function(a){
        if (a.playState !== "running" || !a.effect || !a.effect.getComputedTiming) return false;
        var t = a.effect.getComputedTiming(); return isFinite(t.endTime);
      }); }
      (function tick(){
        var now = performance.now();
        if (now - start > 1400 || (now - last >= 160 && !busy())) { if (mo) mo.disconnect(); return send("settled"); }
        setTimeout(tick, 50);
      })();
    }
    window.__atlasSend = function(type, message){ send(type, message); if (type === "ready") settle(); };
    // Pause and play from the app: animation frames are held, running animations are paused.
    var raf = window.requestAnimationFrame && window.requestAnimationFrame.bind(window), held = [], paused = false, frozen = [], css = null;
    if (raf) window.requestAnimationFrame = function(cb){ if (paused) { held.push(cb); return 0; } return raf(cb); };
    window.addEventListener("message", function(e){
      var d = e.data; if (!d || d.__atlasCtl !== 1 || !!d.paused === paused) return;
      paused = !!d.paused;
      if (paused) {
        frozen = (document.getAnimations ? document.getAnimations() : []).filter(function(a){ return a.playState === "running"; });
        frozen.forEach(function(a){ a.pause(); });
        css = document.createElement("style"); css.textContent = "*,*::before,*::after{animation-play-state:paused!important}";
        (document.head || document.documentElement).appendChild(css);
      } else {
        frozen.forEach(function(a){ try { a.play(); } catch (_) {} }); frozen = [];
        if (css) { css.remove(); css = null; }
        var h = held; held = []; h.forEach(function(f){ raf(f); });
      }
    });
    window.addEventListener("error", function(e){ send("error", e.message || (e.target && e.target.src ? "Failed to load " + e.target.src : "Error")); }, true);
    window.addEventListener("unhandledrejection", function(e){ send("error", e.reason && e.reason.message || e.reason); });
    var oe = console.error; console.error = function(){ try{ var m=[].slice.call(arguments).join(" "); if(!/Warning:/.test(m)) send("console", m);}catch(_){} return oe.apply(console, arguments); };
  })();
  </script>`;
}

const BASE_CSS = (bg: PreviewBg, layout: Layout, thumb: boolean) => `
  *,*::before,*::after{box-sizing:border-box}
  html,body{margin:0;min-height:100%;${BG[bg]}font-family:Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
  ${layout === "center" ? "#root{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}" : "#root{min-height:100vh}"}
  ${thumb ? "html{overflow:hidden}::-webkit-scrollbar{display:none}" : ""}
  [data-stub]:empty{min-height:24px;min-width:24px;border:1px dashed #8884;border-radius:6px}
  .__atlas_err{position:fixed;inset:12px;padding:16px;border-radius:12px;background:#2a0f16;color:#fecdd3;font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre-wrap;overflow:auto;border:1px solid #f43f5e55}
`;

// A logo wider or taller than its square is shrunk until all of it shows.
const FIT_LOGO = `<script>(function(){
  function host(){ return document.getElementById("root") || document.body && document.body.firstElementChild; }
  function fit(){
    var h = host(), el = h && h.firstElementChild; if (!el || el.tagName === "PRE") return;
    el.style.flex = "none"; el.style.transform = "";
    var w = el.scrollWidth, ht = el.scrollHeight; if (!w || !ht) return;
    var k = Math.min(1, (innerWidth - 48) / w, (innerHeight - 48) / ht);
    if (k < 1) { el.style.transform = "scale(" + k + ")"; el.style.transformOrigin = "center"; }
  }
  var ro = window.ResizeObserver ? new ResizeObserver(fit) : null, seen = null;
  function watch(){ var h = host(), el = h && h.firstElementChild; if (el && el !== seen) { seen = el; ro && ro.observe(el); } fit(); }
  new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("load", watch); addEventListener("resize", fit);
})()</script>`;

export function buildSrcDoc(item: Pick<Item, "kind" | "layout"> & { viewport?: Item["viewport"] }, files: SourceFile[], opts: PreviewOptions = {}): string {
  const bg = opts.bg ?? "dark";
  const layout = opts.layout ?? item.layout;
  const token = opts.token ?? "";
  const thumb = !!opts.thumb;
  // a logo is drawn whole inside its square, however big its own size says it is
  const fit = item.viewport === "square" ? `<style>svg,img,canvas{max-width:100%;max-height:calc(100vh - 48px);height:auto}</style>${FIT_LOGO}` : "";
  const tailwind = `<style>${(opts.css ?? "").replace(/<\/style/gi, "<\\/style")}</style>${fit}`;

  if (!files.length) files = [{ path: "component.tsx", code: "" }];
  if (item.kind === "html") files = fastBuddy(files);
  if (item.kind === "html") {
    const code = files.length > 1 ? inlineHtml(files) : files[0].code;
    const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${bridge(token)}${tailwind}<style>${BASE_CSS(bg, "full", thumb).replace(/#root\{[^}]*\}/, "")}</style>`;
    const ready = `<script>window.addEventListener("load",function(){window.__atlasSend&&window.__atlasSend("ready")})</script>${pathShim(files)}`;
    if (/<html[\s>]/i.test(code)) {
      // Full document: inject our bridge as early as possible.
      return code.replace(/<head([^>]*)>/i, `<head$1>${bridge(token)}${ready}`).replace(/^(?![\s\S]*<head)/, bridge(token) + ready);
    }
    const centred = layout === "center" ? `<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px">${code}</div>` : code;
    return `<!doctype html><html><head>${head}${ready}</head><body>${centred}</body></html>`;
  }

  const scripts = files.filter((f) => SCRIPT.test(f.path) || /\.json$/i.test(f.path));
  const multi = files.length > 1 && scripts.length > 0;
  const bundle = multi ? bundleFiles(files) : null;
  const compiled = bundle ? { js: bundle.js, error: bundle.error } : compileReact(files[0].code);
  const inline = bundle ? { code: bundle.js, entry: "__Entry" } : toInline(compiled.js);
  const ownCss = bundle?.css ? `<style>${bundle.css.replace(/<\/style/gi, "<\\/style")}</style>` : "";
  if (compiled.error) {
    return `<!doctype html><html><head>${bridge(token)}<style>${BASE_CSS(bg, layout, thumb)}</style></head><body><pre class="__atlas_err">Compile error\n\n${compiled.error.replace(/</g, "&lt;")}</pre><script>window.__atlasSend("error", ${JSON.stringify(compiled.error)})</script></body></html>`;
  }

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${bridge(token)}
${tailwind}
${ownCss}
<script type="importmap">${JSON.stringify(IMPORT_MAP)}</script>
<style>${BASE_CSS(bg, layout, thumb)}</style>
</head><body><div id="root"></div>
<script type="module">
import { createElement as __ce, Component as __Cmp } from "react";
import { createRoot as __cr } from "react-dom/client";
${escapeScript(inline.code)}
;{
  class __Boundary extends __Cmp {
    constructor(p){ super(p); this.state = { error: null }; }
    static getDerivedStateFromError(error){ return { error }; }
    componentDidCatch(error){ window.__atlasSend("error", error && error.message); }
    render(){ return this.state.error ? __ce("pre", { className: "__atlas_err" }, String(this.state.error && this.state.error.stack || this.state.error)) : this.props.children; }
  }
  const __E = ${inline.entry};
  if (typeof __E !== "function" && !(__E && __E.$$typeof)) {
    const pre = document.createElement("pre"); pre.className = "__atlas_err"; pre.textContent = "No component found. Add export default to the component you want to preview."; document.body.appendChild(pre);
    window.__atlasSend("error", pre.textContent);
  } else {
    __cr(document.getElementById("root")).render(__ce(__Boundary, null, __ce(__E)));
    // Not rAF: browsers may pause animation frames in frames that are still invisible.
    setTimeout(() => window.__atlasSend("ready"), 30);
  }
}
</script></body></html>`;
}

/** Same document, opened in its own tab for a full-size look. */
export async function openInNewTab(item: Pick<Item, "kind" | "layout">, files: SourceFile[], bg: PreviewBg = "dark") {
  const win = window.open("about:blank", "_blank");
  const css = await tailwindFor(files.map((f) => f.code).join("\n"));
  await compilerReady;
  const html = buildSrcDoc(item, files, { bg, css });
  if (!win) return;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  win.location.href = url;
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function kindLabel(kind: Kind) {
  return kind === "react" ? "React" : "HTML";
}

/** Why these files can't run, or null. Used before saving, so broken code never reaches a shelf. */
export function compileProblem(files: SourceFile[]): string | null {
  if (!transform) return null; // still loading: don't block the person
  const scripts = files.filter((f) => SCRIPT.test(f.path) || /\.json$/i.test(f.path));
  if (files.length > 1 && /\.html?$/i.test(files[0].path)) return null;
  if (files.length > 1 && scripts.length) return bundleFiles(files).error ?? null;
  return compileReact(files[0].code).error ?? null;
}
