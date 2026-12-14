import outline from "../extras/buddy-outline.json";
import type { SourceFile } from "../types";

// Buddy measures his own outline when he starts: 4096 points along an SVG path, which freezes a
// phone for seconds, every time he plays. The outline never changes, so it is measured once
// (scripts: bake-outline) and handed to him here. His rig takes it when the numbers fit his
// drawing, and measures as before when they don't. Copies saved in the library before this have
// the old rig, so they get the same few lines too.

const OLD = "  function initGeometry() {\n    if (GEO.ready) return GEO;\n";
const FAST = `${OLD}    const B = window.BUDDY_OUTLINE;
    if (B && B.n === N && B.bodyChars === G.body.length) {
      const theta = Float64Array.from(B.theta), rho = Float64Array.from(B.rho);
      GEO.theta = theta; GEO.rho = rho; GEO.cos = theta.map(Math.cos); GEO.sin = theta.map(Math.sin);
      GEO.shapes = buildShapes(theta);
      GEO.ready = true;
      return GEO;
    }
`;
const isRig = (f: SourceFile) => /(^|\/)rig\.js$/.test(f.path) && f.code.includes("function initGeometry()") && f.code.includes("BUDDY_GEO");

/** Buddy's files, ready to start at once; anything else comes back as it was. */
export function fastBuddy(files: SourceFile[]): SourceFile[] {
  if (!files.some(isRig)) return files;
  return files.map((f) => {
    if (!isRig(f)) return f;
    const code = f.code.includes("window.BUDDY_OUTLINE") ? f.code : f.code.replace(OLD, FAST);
    return { ...f, code: `window.BUDDY_OUTLINE=window.BUDDY_OUTLINE||${JSON.stringify(outline)};\n${code}` };
  });
}
