# Ebbmarket

Third-person dungeon and shopkeeping game for desktop browsers. Three.js, TypeScript, Vite, WebGL 2.
**State: Milestone 5, the whole bathhouse.** The alley under the OLD BATHS sign leads down to a run of nine rooms: a flooded hall, six rooms in an order that changes every time, a mosaic workshop with its keeper's best beast, and the Great Drain. Sixteen kinds of finds lie about; each has weight, worth and a chance of breaking.
Oda Venn walks, jogs, sprints, dodges and carries a pack that fills. Below she fights with a hooked salvage pole or a fast pry-blade: three-blow combos, a heavy blow, and a dodge that slows time when it is just in time.
The sea comes back in 16 minutes. Water trickles in, puddles join, and the lamps go out one by one, furthest from the way on first. Her line holds once if she falls; the second time she is washed out with half of what she carried.
Up to 46 townspeople work, haggle, carry and wander around her and step out of her way; smoke, steam, sparks, straw and gulls move on the wind; and every sound is made in code.
The main menu is in the street itself: a painted signpost by her door, with a lantern that is hauled up or down to the board you choose. Play is one move of the camera, no cut. The harbour map she holds in her hands also carries her: pick a place, haze rolls in off the water, and she is there.
There is no shop yet: what she hauls up is counted and put by for it. The Forge and the Saltwitch are on the map and in the street, but their doors stay shut until they are built.

Stills of the menu and the map are in `docs/front`.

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
| C | Light push | Walk softly, on or off: Chimers only listen |
| Left click | X | Strike; three in a row make a combo |
| Right click | Y | Heavy blow |
| Q | D-pad up | Salvage pole or pry-blade |
| E | A | Go in, take, turn, read, raise the gate, climb out |
| Tab | D-pad down | What is in the pack; Q and E, or down and A, set something down |
| Space | A or B | Dodge |
| [ and ] | Shoulder buttons | Empty or fill the pack, to feel the weight |
| R | | Opening shot again |
| M | Back or Select | The map: arrows or stick pick a place, Enter or A goes there, Esc or B folds it away |
| N | | Sound on or off |
| P | Start | Settings and the way back to the main menu: sound, camera shake, motion blur, look speed, text size |
| F | | Look at Oda from the front; moving steps back |
| V | | Free camera and back; there 1 to 8 are bookmarked views, Q and E go down and up |
| O | | Quality: Low, Medium, High (reloads) |
| I | | Frame rate, resolution, draw calls, triangles |

On a phone or tablet: the left thumb moves (light push walks, full push jogs), the right thumb looks, and Sprint, Dodge, Pack and Look at Oda are printed on screen.
In the bathhouse Strike, Heavy, Dodge and Blade or Pole take their place, and Pack lists what she carries. Settings has a shortcut there and back.
Sprint stays on until you tap it again or let go of the stick. Settings also holds the opening shot, free camera, quality, frame rate and,
where the browser allows it, full screen. Touch devices start on Low.

Browsers keep a page silent until it is touched, clicked or a key is pressed. An iPhone's silent switch mutes the game too.

In the main menu tap a board, or use the arrows and Enter (stick and A on a gamepad). Dragging beside the signpost leans round it. A board tapped while the street is still loading is answered as soon as it is ready.

`?street` goes straight into the street. `?q=low|medium|high` sets the quality, `?view=1` to `8` starts in the free camera.

## Where things are

| Folder | Contents |
|---|---|
| `src/render` | Materials baked at load, sun shadows, ambient volume, haze, sky, lamps, post chain, presets |
| `src/world` | Street layout, building kit, the signpost, stalls, overhead lines, prop stories, far basin |
| `src/assets` | Geometry builder, procedural props, signs, asset slots |
| `src/player` | Skeleton, body and clothes, layered motion, cloth, input, touch, slot for a supplied model |
| `src/player/face` | Her head: shape, skin, eyes, hair, blinking and gaze |
| `src/crowd` | Townspeople: bodies and clothes, joints and planted feet, trades, finding the way, manners, slot for supplied models |
| `src/audio` | Every noise as numbers, the mixer, what is heard from where |
| `src/effects` | Dust, droplets, smoke, steam, sparks, straw, sand, gulls |
| `src/combat` | Her blows as key poses, weapons, hit stop, what a blow touches, sparks and shake |
| `src/enemies` | Tileback, Chimer and the Drain Keeper: sculpted and baked models, how they move, what they decide |
| `src/dungeon` | The run: order of rooms, finds, tide, water; `shell.ts` is the kit the rooms in `rooms` are made with |
| `src/camera` | Follow camera with the opening shot, free camera |
| `src/front` | Main menu, map, haze and the list of places; `signpost.ts` says what is on the boards and where the lens stands; `art` holds the pictures |
| `tools/chart` | Where the map comes from: a small ray tracer for the board and hands, and the drawn sheet. `sh tools/still.sh` takes the two loading pictures again |
| `src/ui` | Loading line, hints, cargo line, settings, stats |

Your own models and textures: see [ASSETS.md](ASSETS.md).

## Checks

```sh
npm run typecheck
sh tools/check.sh          # props, kit parts, and Oda: speeds, foot slip, turn order, dodge, cloth delay
npm run preview &          # then:
node tools/start.mjs       # opens the page as a player does: opening shot, HUD, keys, stand-in gamepad
node tools/front.mjs       # menu, map, fast travel; --view=phone or desk, --part=play or bath, --only=forge,witch visits places
node tools/touch.mjs       # plays as a phone does; add --view=portrait, --part=bath
node tools/roam.mjs        # walks at random through the real street: collisions, camera, cloth
node tools/crowd.mjs       # townspeople: feet, walls, each other, timing, letting Oda by; --q=high --secs=60 --v=1
node tools/sound.mjs       # renders four takes of the street and measures them; --part=bath measures a fight; --out=dir keeps them as WAV
node tools/fight.mjs       # the bathhouse: blow timings, hit stop, grip, feet, a bot that must win and one that must lose; --part=1, 2 or 3
node tools/run.mjs         # a bot plays from the first hall to the street; every room reachable; losing, pack, tide; --part=1, 2 or 3, --seed=7
node tools/face.mjs        # two minutes of blinking and looking about
node tools/hero.mjs        # stills of Oda: --do=turnaround,close,gaits,play,dodge,laden,effects,reveal
node tools/still.mjs       # the menu on other screens: --shape=phone,tall,tablet,desk,land --pick=0 to 4
npm run shots              # the eight views: brightness, draw calls, triangles
```

All but the first two need Playwright with Chromium.
Collisions use a distance field built from the finished street. No physics library is in use yet.

## The Tileback

`src/enemies/tileback/` holds a model sculpted as a distance field in `tools/sculpt`, then thinned, unwrapped and baked by `tools/make-creature.py`. The files are finished: the scripts are only needed to change it.
It has no recorded animation. Each blow is a set of key poses, and springs, planted feet and balance do the rest, so it flinches the way it was hit.
The hall fountain's mask is made the same way. Both designs are our own.

| | Health | Damage | Timing |
|---|---|---|---|
| Oda, pole | 100 | 9, 10, 16; heavy 30 | 0.13 to 0.21 s wind-up, 0.10 s strike; heavy 0.50 s |
| Oda, pry-blade | | 6, 6, 10; heavy 23 | 0.09 to 0.14 s wind-up, 0.08 s strike; heavy 0.50 s |
| Tileback | 260 | claw 16, sweep 20, slam 30 | its eyes light up first |

| The Setter | 360 | as the Tileback, and quicker | in the workshop, always |
| Chimer | 120 | lunge 14, toll 10 | rears for 0.66 s, throat alight; the bell halves a blow |
| Drain Keeper | 720 | palm 24, plug 22 and 28, wave 14 | hatch open: double. Hand on the floor: full. Anything else: a quarter |

Hits freeze the fight for 50 ms, heavy ones for 100 ms. The slab on its back takes 60 % off a blow, so strike from the front or the side.

## The rooms

| Room | What it asks |
|---|---|
| Hall | The first Tileback, lying in the floor |
| Long Bath | Two pools, two Chimers in the sun: learn that they only hear |
| Cloak Room | Nothing. Coats, clogs, a bell, a book |
| Boiler Hall | Three wheels, five leaks: each wheel stops some and starts others |
| Cistern | Two Chimers in the dark among sixteen pillars |
| Plunge | Open the drain and see what the water was hiding |
| Linen Store | The best shelves, a minute's rest, a ladder to daylight |
| Workshop | The Setter |
| Great Drain | The Drain Keeper: palm, plug, flood. Stand on the rubble while the waves pass; strike when his hatch springs open |

Every room is built in code from a seed when she walks in, and taken down when she leaves.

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
