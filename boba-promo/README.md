# boba promo — frame-exact recreation

An 11.8 s, 30 fps canvas recreation of the boba promo clip that matches the reference frame for frame
(884×496 at its native resolution, scaled to fit the window).

## Run

Serve the folder (the player fetches its data, so `file://` won't work):

```sh
cd boba-promo && python3 -m http.server 8000
# open http://localhost:8000/
```

| Control | Action |
| --- | --- |
| Space / ▶ button | Play / pause |
| ← / → | Step one frame back / forward |
| Home | Back to the start |
| Scrubber | Seek |

URL options: `?t=3.2` (open paused at 3.2 s), `?once` (don't loop), `?clean` (hide the control bar).
Hooks for automated checks: `window.__ready`, `window.__render(t)`, `window.__frame(k)`, `window.__frames`.

## How it is built

The visuals come from the reference video itself; nothing is redrawn by hand. Each of the 354 frames
is decomposed into layers:

1. **Background**: a flat fill, a per-row or per-column gradient, or a scene plate (the scene's static
   backdrop, taken as the median over the scene), whichever matches most of the frame.
2. **Cutouts**: 16‑px-aligned rectangles covering every pixel that differs from that background by more
   than 6/255. A cutout that is unchanged from the previous frame is reused rather than stored again.

The cutouts are packed into JPEG atlases (`assets/frames/sheet*.jpg`) with full chroma (4:4:4), on a
16‑px grid so that compression blocks never mix neighbouring cutouts. `assets/frames/timeline.json`
lists, for every frame, the background and the atlas rectangles to draw and where.
`js/player.js` replays it on a `<canvas>`.

### Fidelity

Each frame was captured from the player in Chromium and compared with the reference frame:
average PSNR 45.7 dB, lowest 40.9 dB. No pixel is off by more than 12/255 in any frame.

### Rebuilding the data

```sh
ffmpeg -i clip.mp4 -vf "crop=884:497:0:712,fps=30" -start_number 0 frames/f_%03d.png
FRAMES=frames python3 tools/encode.py assets/frames      # needs numpy, opencv-python, pillow
```

`TOL` (background tolerance, default 6) and `Q` (JPEG quality, default 88) can be set as environment variables.
