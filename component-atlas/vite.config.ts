import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** The start page's two weights download alongside the CSS, so text appears in Figtree at once. */
function preloadFonts(): Plugin {
  return {
    name: "atlas-preload-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter((f) => /figtree-latin-(400|500)-normal-[\w-]+\.woff2$/.test(f));
        return files.map((f) => ({ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: "", href: "./" + f }, injectTo: "head" as const }));
      },
    },
  };
}

/**
 * The stylesheet goes inside index.html: the start page can paint as soon as the HTML arrives,
 * instead of waiting for a second download that competes with the app's code.
 */
function inlineCss(): Plugin {
  return {
    name: "atlas-inline-css",
    apply: "build",
    enforce: "post",
    generateBundle(_opts, bundle) {
      const html = bundle["index.html"];
      if (!html || html.type !== "asset") return;
      let doc = String(html.source);
      for (const [name, file] of Object.entries(bundle)) {
        if (file.type !== "asset" || !name.endsWith(".css")) continue;
        const tag = new RegExp(`<link rel="stylesheet"[^>]*href="\\./${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`);
        if (!tag.test(doc)) continue;
        // its font links were relative to assets/; from the page they are under assets/
        const dir = name.includes("/") ? name.slice(0, name.lastIndexOf("/") + 1) : "";
        const css = String(file.source).replace(/url\((["']?)\.\//g, `url($1./${dir}`).replace(/<\/style/gi, "<\\/style");
        doc = doc.replace(tag, () => `<style>${css}</style>`);
        delete bundle[name];
      }
      html.source = doc;
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFonts(), inlineCss()],
  base: "./",
});
