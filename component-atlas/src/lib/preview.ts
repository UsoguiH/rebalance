import type { transform as Transform } from "sucrase";

// The JSX compiler is its own file: it starts loading at once but never holds up the first screen.
let transform: typeof Transform | null = null;
export const compilerReady: Promise<void> = import("sucrase").then((m) => {
  transform = m.transform;
}, () => undefined);
import type { Item, Kind, Layout } from "../types";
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

function bridge(token: string) {
  // Reports errors and readiness to the parent window.
  return `<script>
  (function(){
    var T=${JSON.stringify(token)};
    function send(type, message){ try{ parent.postMessage({ __atlas:1, token:T, type:type, message:String(message||"") }, "*"); }catch(e){} }
    window.__atlasSend = send;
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

export function buildSrcDoc(item: Pick<Item, "code" | "kind" | "layout">, opts: PreviewOptions = {}): string {
  const bg = opts.bg ?? "dark";
  const layout = opts.layout ?? item.layout;
  const token = opts.token ?? "";
  const thumb = !!opts.thumb;
  const tailwind = `<style>${(opts.css ?? "").replace(/<\/style/gi, "<\\/style")}</style>`;

  if (item.kind === "html") {
    const code = item.code;
    const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${bridge(token)}${tailwind}<style>${BASE_CSS(bg, "full", thumb).replace(/#root\{[^}]*\}/, "")}</style>`;
    const ready = `<script>window.addEventListener("load",function(){window.__atlasSend&&window.__atlasSend("ready")})</script>`;
    if (/<html[\s>]/i.test(code)) {
      // Full document: inject our bridge as early as possible.
      return code.replace(/<head([^>]*)>/i, `<head$1>${bridge(token)}${ready}`).replace(/^(?![\s\S]*<head)/, bridge(token) + ready);
    }
    const centred = layout === "center" ? `<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px">${code}</div>` : code;
    return `<!doctype html><html><head>${head}${ready}</head><body>${centred}</body></html>`;
  }

  const compiled = compileReact(item.code);
  const inline = toInline(compiled.js);
  if (compiled.error) {
    return `<!doctype html><html><head>${bridge(token)}<style>${BASE_CSS(bg, layout, thumb)}</style></head><body><pre class="__atlas_err">Compile error\n\n${compiled.error.replace(/</g, "&lt;")}</pre><script>window.__atlasSend("error", ${JSON.stringify(compiled.error)})</script></body></html>`;
  }

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${bridge(token)}
${tailwind}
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
export async function openInNewTab(item: Pick<Item, "code" | "kind" | "layout">, bg: PreviewBg = "dark") {
  const win = window.open("about:blank", "_blank");
  const css = await tailwindFor(item.code);
  await compilerReady;
  const html = buildSrcDoc(item, { bg, css });
  if (!win) return;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  win.location.href = url;
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function kindLabel(kind: Kind) {
  return kind === "react" ? "React" : "HTML";
}
