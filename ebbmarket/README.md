# Ebbmarket

Third-person dungeon and shopkeeping game for desktop browsers. Three.js, TypeScript, Vite, WebGL 2.
**State: Milestone 1, the look test.** One street in final light, seen through a free camera. There is no hero, crowd, sound or game yet.

## Run

```sh
cd ebbmarket
npm install
npm run dev        # http://localhost:5173
npm run build      # static files in dist/
```

## Controls

| Input | Action |
|---|---|
| W A S D or left stick | Move |
| Q, E or triggers | Down, up |
| Drag, or double-click to lock the pointer; right stick | Look |
| Wheel | Camera speed |
| Shift or A button | Faster |
| 1 to 8 | Bookmarked views |
| O | Quality: Low, Medium, High (reloads) |
| I | Frame rate, resolution, draw calls, triangles |

`?q=low|medium|high` and `?view=1` to `8` set the start.

## Where things are

| Folder | Contents |
|---|---|
| `src/render` | Materials baked at load, sun shadows, ambient volume, haze, sky, lamps, post chain, presets |
| `src/world` | Street layout, building kit, stalls, overhead lines, prop stories, far basin |
| `src/assets` | Geometry builder, procedural props, signs, asset slots |
| `src/camera`, `src/ui` | Free camera, loading line, hints, stats |

Your own models and textures: see [ASSETS.md](ASSETS.md).

## Checks

```sh
npm run typecheck
sh tools/check.sh          # face directions, finite data and triangle counts of all props and kit parts
npm run preview &          # then:
npm run shots              # renders the views, prints brightness, draw calls and triangles
```

`npm run shots` needs Playwright with Chromium.
