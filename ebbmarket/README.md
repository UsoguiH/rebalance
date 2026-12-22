# Ebbmarket

Third-person dungeon and shopkeeping game for desktop browsers. Three.js, TypeScript, Vite, WebGL 2.
**State: Milestone 3, the living street.** Oda Venn walks, jogs, sprints, dodges and carries a pack that fills, through one street in final light. Her face is modelled, blinks, looks about and notices you when you come close.
Up to 46 townspeople work, haggle, carry and wander around her and step out of her way; smoke, steam, sparks, straw and gulls move on the wind; and every sound is made in code.
There is no fighting or shop yet.

## Run

```sh
cd ebbmarket
npm install
npm run dev        # http://localhost:5173
npm run build      # static files in dist/
```

## Controls

| Keyboard and mouse | Gamepad | Action |
|---|---|---|
| W A S D | Left stick | Jog; a light push of the stick walks |
| Mouse (click to lock the pointer) | Right stick | Look |
| Shift | Right trigger or left stick press | Sprint |
| C | | Walk on or off |
| Space | A or B | Dodge |
| [ and ] | Shoulder buttons | Empty or fill the pack, to feel the weight |
| R | | Opening shot again |
| M | | Sound on or off |
| P | Start | Settings: sound, camera shake, motion blur, look speed, text size |
| F | | Look at Oda from the front; moving steps back |
| V | | Free camera and back; there 1 to 8 are bookmarked views, Q and E go down and up |
| O | | Quality: Low, Medium, High (reloads) |
| I | | Frame rate, resolution, draw calls, triangles |

On a phone or tablet: the left thumb moves (light push walks, full push jogs), the right thumb looks, and Sprint, Dodge, Pack and Look at Oda are printed on screen.
Sprint stays on until you tap it again or let go of the stick. Settings also holds the opening shot, free camera, quality, frame rate and,
where the browser allows it, full screen. Touch devices start on Low.

Browsers keep a page silent until it is touched, clicked or a key is pressed. An iPhone's silent switch mutes the game too.

`?q=low|medium|high` sets the quality, `?view=1` to `8` starts in the free camera.

## Where things are

| Folder | Contents |
|---|---|
| `src/render` | Materials baked at load, sun shadows, ambient volume, haze, sky, lamps, post chain, presets |
| `src/world` | Street layout, building kit, stalls, overhead lines, prop stories, far basin |
| `src/assets` | Geometry builder, procedural props, signs, asset slots |
| `src/player` | Skeleton, body and clothes, layered motion, cloth, input, touch, slot for a supplied model |
| `src/player/face` | Her head: shape, skin, eyes, hair, blinking and gaze |
| `src/crowd` | Townspeople: bodies and clothes, joints and planted feet, trades, finding the way, manners, slot for supplied models |
| `src/audio` | Every noise as numbers, the mixer, what is heard from where |
| `src/effects` | Dust, droplets, smoke, steam, sparks, straw, sand, gulls |
| `src/camera` | Follow camera with the opening shot, free camera |
| `src/ui` | Loading line, hints, cargo line, settings, stats |

Your own models and textures: see [ASSETS.md](ASSETS.md).

## Checks

```sh
npm run typecheck
sh tools/check.sh          # props, kit parts, and Oda: speeds, foot slip, turn order, dodge, cloth delay
npm run preview &          # then:
node tools/start.mjs       # opens the page as a player does: opening shot, HUD, keys, stand-in gamepad
node tools/touch.mjs       # plays as a phone does; add --view=portrait
node tools/roam.mjs        # walks at random through the real street: collisions, camera, cloth
node tools/crowd.mjs       # townspeople: feet, walls, each other, timing, letting Oda by; --q=high --secs=60 --v=1
node tools/sound.mjs       # renders four takes of the street and measures them; --out=dir keeps them as WAV
node tools/face.mjs        # two minutes of blinking and looking about
node tools/hero.mjs        # stills of Oda: --do=turnaround,close,gaits,play,dodge,laden,effects,reveal
npm run shots              # the eight views: brightness, draw calls, triangles
```

All but the first two need Playwright with Chromium.
Collisions use a distance field built from the finished street. No physics library is in use yet.

## Oda's head

`src/player/face/head.bin` and the pictures beside it are built by `tools/make-head.py` from MakeHuman's public-domain (CC0 1.0) base mesh,
shape targets, skins, lashes, brows and hair. The mix of shapes, the colour, freckles, scar, pores and loose hair are ours; she is not a scan
or a likeness of anyone. The files are finished: the script is only needed to change her. It wants Python with numpy and Pillow, and two unpacked packages:

```sh
python3 tools/make-head.py <anny 0.6.2 wheel>/anny/data/mpfb2 <ara3d-data 1.4.0>/assets all
```

The townspeople's heads and hands in `src/crowd/people.bin` come from the same base mesh and shape targets through `tools/make-people.py`, thinned to three levels of
detail. Their bodies, clothes, hats, loads and movements are built in code.

Sources: the PyPI package `anny` (base mesh, targets, masks) and the npm package `ara3d-data` (skins, lashes, brows, hair), MakeHuman assets
by Data Collection AB, Joel Palmius, Jonas Hauquier and the MakeHuman community, all CC0.
