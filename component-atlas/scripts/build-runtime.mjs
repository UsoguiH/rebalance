// Bundles the libraries every preview frame needs (React, ReactDOM, Framer Motion)
// into public/runtime/, so frames load them from the app itself (and the browser
// cache) instead of fetching chains of modules from a CDN for every thumbnail.
import { build } from "vite";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = root + "public/runtime";
if (process.argv.includes("--if-missing") && existsSync(out + "/framer-motion.js")) process.exit(0);

// React ships CommonJS, so `export *` can't see its names: list them explicitly.
const require = createRequire(root + "package.json");
const src = root + "node_modules/.cache/preview-runtime/";
mkdirSync(src, { recursive: true });
const cjs = (name, file) => {
  const keys = Object.keys(require(name)).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k) && k !== "default");
  writeFileSync(src + file, `import M from ${JSON.stringify(name)};\nexport const { ${keys.join(", ")} } = M;\nexport default M;\n`);
};
cjs("react", "react.js");
cjs("react/jsx-runtime", "jsx-runtime.js");
cjs("react-dom", "react-dom.js");
cjs("react-dom/client", "react-dom-client.js");
writeFileSync(src + "framer-motion.js", `export * from "framer-motion";\n`);

await build({
  root,
  configFile: false,
  logLevel: "error",
  publicDir: false,
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    outDir: out,
    emptyOutDir: true,
    minify: true,
    lib: {
      formats: ["es"],
      entry: Object.fromEntries(["react", "jsx-runtime", "react-dom", "react-dom-client", "framer-motion"].map((n) => [n, src + n + ".js"])),
      fileName: (_f, name) => `${name}.js`,
    },
    rollupOptions: { onwarn: () => {} },
  },
});
console.log("preview runtime built → public/runtime");
