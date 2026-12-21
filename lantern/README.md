# Lantern of the Drowned Canyon

An original isometric action-adventure for the browser. **Current state: Phase 1, one perfect image.** Only zone A (the Drowned Stair) exists, with the courier standing still. There is no gameplay, sound or menu yet.

- `index.html` is the deliverable: one file, no external assets. three.js 0.180.0 and three-mesh-bvh 0.9.1 load from cdn.jsdelivr.net.
- `src/` holds the same code in ordered sections. Edit these, then run `node tools/build.mjs` (plain concatenation).
- `src/01-config.js` holds every lighting, water, fog, camera and grade value.
- **F1** opens the debug panel: quality, tone mapping, sun, ambient, air, image, water. On a phone, triple tap.

Changing the sun angle in the panel moves direct light and shadows only. Baked bounce light keeps the angle in `CONFIG` until reload.

## Tools

`NM` is a `node_modules` folder that contains `three` and `three-mesh-bvh`; leave it unset to load from the CDN.

- `NM=... node tools/shot.cjs out.png 1920 1080 high` renders a real frame from the game camera. Extra arguments are config patches, one image each, such as `"C.sun.intensity=5"`.
- `NM=... node tools/check-geo.mjs` checks that every closed kit piece faces outwards.
- `NM=... node tools/strict.cjs out.png medium` runs the scene as a strict phone GPU would (undefined maths returns NaN) and fails if any broken pixel appears. Run it for low, medium and high after every shader change.
