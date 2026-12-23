# Lantern of the Drowned Canyon

An original isometric action-adventure for the browser. **Current state: Phase 6 done, playable from title to ending.** Five connected zones: the Drowned Stair, the Terrace of Palms, the Stepped Well, the Hall of Tombs and the Great Gate. Three beacons can be lit by striking beside them. The Ember Dash, found in the well, crosses gaps, opens the shortcut to the first stair and the hidden room in the hall. When all three beacons burn, the bronze door at the end of the hall sinks and leads down to the Gatekeeper, a duel in three stages. Phase 6 (polish, performance on real devices) is still to come.

**Controls**

| | move | strike | roll | dash (once found) | show the way | pause |
|---|---|---|---|---|---|---|
| keyboard and mouse | WASD or arrows (Shift walks) | J, Enter or left click | Space, K or right click | E, L or Q | F or G | Esc or P |
| gamepad | left stick | X, RB or RT | A, B or LB | Y or LT | R3, L3 or Back | Start |
| touch | thumb anywhere | large button | small button | third button | footprints button | top corner |

Three strikes chain into a combo. A strike's recovery can be cancelled into a roll. The lantern is the health: gold, then orange, then deep red. Broken machines give back gold. Hitting the Sweeper from behind does double damage, and walking slowly up to a sleeping machine does not wake it before you are in reach. A machine rebuilds itself 16 s after it falls, once the courier has left it alone. Sound starts with the first input; browsers do not accept a gamepad button as that first input, so click or press a key once.

- `index.html` is the deliverable: one file, no external assets. three.js 0.180.0 and three-mesh-bvh 0.9.1 load from cdn.jsdelivr.net.
- `src/` holds the same code in ordered sections. Edit these, then run `node tools/build.mjs` (plain concatenation).
- `src/01-config.js` holds every lighting, water, fog, camera and grade value.
- **F1** opens the debug panel: quality, places, tone mapping, volume, movement, combat (camera shake, rebuild machines, full light, add a Sweeper), sun, ambient, air, image, water. On a phone, hold three fingers on the screen for a second.

Changing the sun angle in the panel moves direct light and shadows only. Baked bounce light keeps the angle in `CONFIG` until reload.

## The first minute, the menu, the footsteps

- `intro/` is a separate script that runs before the engine has even been fetched. A first touch wakes it (browsers allow no sound before that). `portrait.glsl` paints one cracked clay face in six poses, `screen.glsl` is the broken projector that shows it, `beat.js` draws the drums, `intro.js` keeps picture and sound on one score. It is the loading screen, so there is no bar: it plays once from start to end; if the game is not ready by then the beat goes on, and as soon as it is ready one last blow falls and the game is there. Nothing skips it. It flashes at most about three times a second; with "reduce motion" switched on in the system it barely flashes at all. `?nointro` skips it.
- `src/11p-nightmenu.js` is the menu: the words are a light picture thrown by the lantern onto the stair (`uCast*` in `src/03-glsl.js`), and the people in the water move only while the light is out. After the ending the same menu of the first night returns.
- `src/11q-steps.js`: the courier throws a pinch of flame and twelve burning footprints walk the real way to the next goal. `Steps.goals()` decides what is next.

## The world

Each zone is one file, `src/09*-zone?.js`. Zone A is carved and baked during loading; B to E are built in worker threads while you play (`src/12b-world.js`), or in slices on the main thread if the browser refuses workers. If you reach a place before it is ready, the small ring shows its progress and the way opens when it is done. Mood per zone, unlit and lit, is in `CONFIG.zones`; camera framing per place is in `CONFIG.views`.

## Boss, interface, music

- `src/11m-keeper.js` is the Gatekeeper: its timings, health per stage, water, bowls, and what looks out of the open gate (`TW` holds the seconds, `twist()` the acts). `src/07-kit.js` builds it as part of the facade.
- `src/11r-crest.js` is its health: the Gatekeeper itself, small, carved in stone, on a canvas of its own (`#crest`). No words: three small bowls under it show what has to burn.
- `src/11s-echo.js` shows what to do with the dead bowls: rings and shafts on the floor, and a ghost of the courier that runs there and strikes (`EC` holds its timings).
- `src/11n-interface.js` holds the title, pause menu, controls page and ending in English and Arabic (`STR`), and the icons (`ICON`). `ending()` plays the last act: the first screen returns, wakes, and leads to the night menu and a new game. The faces for it are `END_POSES` and `endState()` in `intro/intro.js`. Options are kept in the browser.
- `src/11o-music.js` is the score, played live: strings, drones and pads grow with each lit beacon, drums follow the fight. `src/11e-sound.js` draws all sounds in a worker thread while the title is on screen. Lighting a beacon has a moment of its own: `toll` is the bell that rings on through the silence, `triumph(n)` the fire, the climb and the landing, higher with every beacon.
- `fonts/` holds Marcellus (Latin), Reem Kufi (the Arabic title and the menu on the stair), IBM Plex Sans Arabic (settings, controls, hints) and Amiri (the Arabic lines on the screen of the face, first and last) (SIL Open Font License, texts beside them); the build puts them inside the page.

## Tools

`NM` is a `node_modules` folder that contains `three` and `three-mesh-bvh`; leave it unset to load from the CDN.

- `NM=... node tools/shot.cjs out.png 1920 1080 high` renders a real frame from the game camera. Extra arguments are config patches, one image each, such as `"C.sun.intensity=5"`.
- `NM=... node tools/check-geo.mjs` checks that every closed kit piece faces outwards.
- `NM=... node tools/strict.cjs out.png medium` runs the scene as a strict phone GPU would (undefined maths returns NaN) and fails if any broken pixel appears. Run it for low, medium and high after every shader change. It visits the opening, the water, the beach, the arch five moments of combat and four of the Gatekeeper (`ZONES=E PLACES=ring,core,dawn,line`). `PLACES=hit,kill` picks a part.
- `NM=... node tools/check-nav.mjs [A-D|E]` tests the walkable area of all zones and fails if it touches the edge of the map (an invisible wall), if a landmark is unreachable, or if a random walker gets stuck. Run it after moving any geometry.
- `NM=... node tools/check-walk.cjs` plays from the first stair to the giant and back with nothing but the stick and the strike button, lighting the three beacons on the way, finding the ember, leaping to the island and back, and opening the shortcut and the hidden room.
- `NM=... node tools/zone-map.mjs out.png A,B,C,D` builds zones without a browser and draws the floor the courier can reach.
- `node tools/check-sound.mjs` measures the synthesised sounds: broken samples, clipping, clicks and variety. It cannot judge how they sound.
- `NM=... node tools/check-fight.cjs [timing|foes|crowd]` plays combat and measures it: swing and roll timing, the safe window, input buffer, hit-stop, damage from front and behind, both machines fought from asleep to rebuilt, and five machines at once for four minutes (never more than two attacking, none stuck or off its ground).
- `NM=... node tools/check-boss.cjs [stage] [seed] [skill]` lets a virtual player fight the Gatekeeper and walk out through the gate.
- `NM=... node tools/check-turn.cjs menu|play` holds a phone upright: the page must lie turned a quarter (`VIEW` in `src/00-head.html`: everything that needs the size of the page or the place of a finger asks it, never `innerWidth` or `clientX`), fingers must land where the eye sees things, and a phone that turns its own screen must be left alone.
- `NM=... node tools/check-ui.cjs keys|touch|pad|end [keys|touch|pad|wait]` uses real input events on the running page: title, pause, options, languages, the ending and a new game.
- `NM=... node tools/check-omen.cjs [en-US|ar-SA]` plays someone who does not know what to do in the third stage, and checks that the crest, its small bowls and the echo appear, repeat and go, and that no words do.
- `NM=... node tools/check-rings.cjs` walks up to every lamp, beacon and jar of the first four zones and strikes it: each must answer once for each swing, and be heard (`knock` in `src/12b-world.js` and `src/11e-sound.js`; a mesh gets its voice with `rings_` in `src/06-geo.js`).
- `NM=... node tools/check-intro.cjs play|full|plain|broken` goes from the first touch through the intro and the menu into the game (`full` = loaded before the touch); also without worker canvas and sound, and with the engine unreachable. `play` and `full` run the sound at 48000 Hz, as most phones do.
- `NM=... node tools/check-play.cjs keys|touch|pad [seed] [start|gate]` plays the whole game in one sitting with real key, touch or gamepad events and real damage: every zone, the giant, the ending, back to the menu, and the start of a second game. `tools/bot.cjs` is that player.
- `NM=... node tools/check-steps.cjs` follows only the footsteps from the first stair to the open gate.
