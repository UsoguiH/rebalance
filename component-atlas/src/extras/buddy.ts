import type { Draft } from "../lib/store";
// Buddy's logo animation, straight from its own folder (buddy-logo/ at the top of the repo), so the
// copy here is always the latest. Loaded only once, the first time the app sees it is missing.
import html from "../../../buddy-logo/index.html?raw";
import geometry from "../../../buddy-logo/rig/geometry.js?raw";
import motionData from "../../../buddy-logo/rig/motion-data.js?raw";
import rig from "../../../buddy-logo/rig/rig.js?raw";
import motion from "../../../buddy-logo/rig/motion.js?raw";

export const buddyLogo = (): Draft => ({
  name: "Buddy logo comes alive",
  room: "logos",
  kind: "html",
  viewport: "square",
  layout: "full",
  tags: ["mascot", "morph", "gooey", "squash and stretch", "svg", "blue"],
  notes: "The logo melts into Buddy: it jumps, the diamond splits like liquid into his eyes, he spins, gets flicked dizzy (X X), and melts back into the logo.",
  files: [
    { path: "index.html", code: html },
    { path: "rig/geometry.js", code: geometry },
    { path: "rig/motion-data.js", code: motionData },
    { path: "rig/rig.js", code: rig },
    { path: "rig/motion.js", code: motion },
  ],
});
