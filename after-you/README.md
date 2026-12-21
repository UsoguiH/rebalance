# After You

A first-person shooter set in one valley at three points in time. It opens on your own
ten-thousand-year-old skeleton, wearing the watch that is on your wrist right now.

## Play

Serve this folder and open it (ES modules do not load from `file://`):

```sh
cd after-you && npx http-server -p 8080   # then visit http://localhost:8080
```

| | |
|---|---|
| Move, run, jump | WASD, Shift, Space |
| Aim, fire, sights | Mouse, left button, right button |
| Turn time | 1 past, 2 present, 3 future (Q / E to step) |
| Reload, use | R, F |
| Pause, skip the opening | P or Esc |

Touch devices get on-screen controls. Progress saves per chapter in `localStorage`.

## How it plays

- Turning time sends a wave out from you. Trees, ground, sky, weather, light, enemies and the
  gun in your hands all change as it passes.
- Each era has its own weapon (Ember bow, Carbine, Lance) and its own enemy behaviour.
- Turning time is also how you travel: things that stand in one era are gone in another.
- Seven chapters, two bosses, three hidden memories, three endings. The third ending needs all
  three memories.

## Code

Plain ES modules on three.js (vendored in `vendor/`, MIT). No build step, and no image, model
or audio files: geometry, textures, music and voices are generated at load.

| File | What it does |
|---|---|
| `js/render.js`, `js/glsl.js` | Renderer, per-era lighting, wave dissolve, fog shafts, post effects |
| `js/world.js`, `js/geo.js`, `js/tex.js`, `js/props.js` | The valley in three eras, its models and textures |
| `js/story.js` | Opening film, chapters, bosses, endings |
| `js/actors.js`, `js/weapons.js`, `js/player.js` | Enemies, guns, movement |
| `js/fx.js`, `js/audio.js`, `js/hud.js`, `js/input.js`, `js/main.js` | Particles, sound, interface, input, game loop |

Detail is chosen by a short benchmark at startup and drops if the frame rate does. Override it in
the pause menu, or with `?q=low`, `?q=medium` or `?q=high`.

`tools/shot.cjs` renders arbitrary cameras and `tools/play.cjs` drives the game headlessly. Both
need Playwright.
