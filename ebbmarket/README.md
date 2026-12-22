# Ebbmarket

Third-person dungeon and shopkeeping game for desktop browsers. Three.js, TypeScript, Vite, WebGL 2.
**State: Milestone 2, the hero.** Oda Venn walks, jogs, sprints, dodges and carries a pack that fills, through one street in final light.
There is no crowd, sound, fighting or shop yet.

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
| P | Start | Settings: camera shake, motion blur, look speed, text size |
| V | | Free camera and back; there 1 to 8 are bookmarked views, Q and E go down and up |
| O | | Quality: Low, Medium, High (reloads) |
| I | | Frame rate, resolution, draw calls, triangles |

On a phone or tablet: the left thumb moves (light push walks, full push jogs), the right thumb looks, and Sprint, Dodge and Pack are printed on screen.
Sprint stays on until you tap it again or let go of the stick. Settings also holds the opening shot, free camera, quality, frame rate and,
where the browser allows it, full screen. Touch devices start on Low.

`?q=low|medium|high` sets the quality, `?view=1` to `8` starts in the free camera.

## Where things are

| Folder | Contents |
|---|---|
| `src/render` | Materials baked at load, sun shadows, ambient volume, haze, sky, lamps, post chain, presets |
| `src/world` | Street layout, building kit, stalls, overhead lines, prop stories, far basin |
| `src/assets` | Geometry builder, procedural props, signs, asset slots |
| `src/player` | Skeleton, body and clothes, layered motion, cloth, input, touch, slot for a supplied model |
| `src/effects` | Dust and droplets |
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
node tools/hero.mjs        # stills of Oda: --do=turnaround,close,gaits,play,dodge,laden,effects,reveal
npm run shots              # the eight views: brightness, draw calls, triangles
```

The last five need Playwright with Chromium.
Collisions use a distance field built from the finished street. No physics library is in use yet.
