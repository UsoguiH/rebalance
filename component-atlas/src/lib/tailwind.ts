import type { compile } from "tailwindcss";

// Previews get real Tailwind CSS compiled here, once per component, instead of
// each frame running Tailwind's browser JIT (which serialises on one thread and
// made a screen of thumbnails take seconds).

type Compiler = Awaited<ReturnType<typeof compile>>;
let compiler: Promise<Compiler> | null = null;
let lastSize = 0;

// The compiler is its own file, fetched after the first screen is up.
const load = () => Promise.all([import("tailwindcss"), import("tailwindcss/index.css?raw")]);

function fresh() {
  compiler = load().then(([tw, idx]) =>
    tw.compile('@import "tailwindcss";', {
      base: "/",
      loadStylesheet: async (id: string, base: string) => ({ path: id, base, content: idx.default }),
    }),
  );
  lastSize = 0;
  return compiler;
}

/** Pull every class-looking token out of source code. Invalid ones are ignored by Tailwind. */
export function candidates(code: string): string[] {
  const out = new Set<string>();
  for (let raw of code.split(/[\s"'`;{}<>=\\]+/)) {
    raw = raw.replace(/^[(,]+|[),:]+$/g, "");
    if (raw.length < 2 || raw.length > 180) continue;
    if (!/^[!\-]?[a-z0-9@[*]/i.test(raw)) continue;
    out.add(raw);
  }
  return [...out];
}

const cache = new Map<string, Promise<string>>();

export function tailwindFor(code: string): Promise<string> {
  let hit = cache.get(code);
  if (hit) return hit;
  hit = (async () => {
    // One compiler is reused; its output grows with every class it has seen,
    // so start over once it gets big.
    const c = await (lastSize > 350_000 || !compiler ? fresh() : compiler);
    const css = c.build(candidates(code));
    lastSize = css.length;
    return css;
  })().catch((e) => {
    console.error("tailwind compile failed", e);
    return "";
  });
  if (cache.size > 300) cache.delete(cache.keys().next().value!);
  cache.set(code, hit);
  return hit;
}
