# Lantern of the Drowned Canyon

An original isometric action-adventure for the browser. **Current state: Phase 3, combat.** Zone A (the Drowned Stair) can be explored and holds two machines: the Sweeper beside the rubble on the terrace and the Sentinel at the arch. There is no goal, music, title or pause menu yet.

**Controls**

| | move | strike | roll |
|---|---|---|---|
| keyboard and mouse | WASD or arrows (Shift walks) | J, Enter or left click | Space, K or right click |
| gamepad | left stick | X, RB or RT | A, B or LB |
| touch | thumb anywhere | large button | small button |

Three strikes chain into a combo. A strike's recovery can be cancelled into a roll. The lantern is the health: gold, then orange, then deep red. Broken machines give back gold. Hitting the Sweeper from behind does double damage, and walking slowly up to a sleeping machine does not wake it before you are in reach. A machine rebuilds itself 16 s after it falls, once the courier has left it alone. Sound starts with the first input; browsers do not accept a gamepad button as that first input, so click or press a key once.

- `index.html` is the deliverable: one file, no external assets. three.js 0.180.0 and three-mesh-bvh 0.9.1 load from cdn.jsdelivr.net.
- `src/` holds the same code in ordered sections. Edit these, then run `node tools/build.mjs` (plain concatenation).
- `src/01-config.js` holds every lighting, water, fog, camera and grade value.
- **F1** opens the debug panel: quality, places, tone mapping, volume, movement, combat (camera shake, rebuild machines, full light, add a Sweeper), sun, ambient, air, image, water. On a phone, triple tap.

Changing the sun angle in the panel moves direct light and shadows only. Baked bounce light keeps the angle in `CONFIG` until reload.

## Tools

`NM` is a `node_modules` folder that contains `three` and `three-mesh-bvh`; leave it unset to load from the CDN.

- `NM=... node tools/shot.cjs out.png 1920 1080 high` renders a real frame from the game camera. Extra arguments are config patches, one image each, such as `"C.sun.intensity=5"`.
- `NM=... node tools/check-geo.mjs` checks that every closed kit piece faces outwards.
- `NM=... node tools/strict.cjs out.png medium` runs the scene as a strict phone GPU would (undefined maths returns NaN) and fails if any broken pixel appears. Run it for low, medium and high after every shader change. It visits the opening, the water, the beach, the arch and five moments of combat. `PLACES=hit,kill` picks a part.
- `NM=... node tools/check-nav.mjs map.png` draws the walkable area and fails if it touches the edge of the map (an invisible wall), if a landmark is unreachable, or if a random walker gets stuck. Run it after moving any geometry.
- `node tools/check-sound.mjs` measures the synthesised sounds: broken samples, clipping, clicks and variety. It cannot judge how they sound.
- `NM=... node tools/check-fight.cjs [timing|foes|crowd]` plays combat and measures it: swing and roll timing, the safe window, input buffer, hit-stop, damage from front and behind, both machines fought from asleep to rebuilt, and five machines at once for four minutes (never more than two attacking, none stuck or off its ground).
