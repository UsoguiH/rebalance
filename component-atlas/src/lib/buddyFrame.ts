import { buddyLogo } from "../extras/buddy";
import { fastBuddy } from "./buddyFast";

const esc = (code: string) => code.replace(/<\/script/gi, "<\\/script");

/** Buddy's page as one document, set up to play once as the app's own mark: r is his radius in px. */
export function buddyDoc(r: number) {
  const files = fastBuddy(buddyLogo().files!);
  const byPath = new Map(files.map((f) => [f.path, f.code]));
  const head =
    `<meta name="color-scheme" content="light"><script>window.BUDDY_EMBED={r:${r},hold:0.05}</script>` +
    `<style>.cap,.bar{display:none!important}html,body{background:transparent!important}*{-webkit-tap-highlight-color:transparent!important}</style>`;
  return files[0].code
    .replace(/<head>/i, "<head>" + head)
    .replace(/<script src="([^"]+)"><\/script>/g, (m, src: string) => (byPath.has(src) ? `<script>${esc(byPath.get(src)!)}</script>` : m));
}
