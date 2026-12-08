# boba promo: motion recreation

A frame-by-frame recreation of an 11.8-second promo clip ("I'm going to figure this out" → "We are going to fly" → "Early Access for Apes" → "Join Discord" → "Verified" → "Start trading" → boba logo), drawn on a single `<canvas>`.

## Run

Serve the folder and open `index.html`:

```sh
cd boba-promo
python3 -m http.server 8765    # then visit http://localhost:8765
```

(Opening the file directly also works in most browsers, but some block local web fonts.)

| Control | Action |
|---|---|
| Space or ▶ button | Play or pause |
| ← / → | Step one frame (hold Shift to step 1 s) |
| Timeline slider | Scrub |
| `?t=7.8` | Open paused at a given time |
| `?once` | Play once and hold the last frame |
| `?clean` | Hide the control bar (for capture) |

`window.__render(t)` draws any instant, so frames can be captured exactly (the repo's own capture used Playwright at 30 fps).

## How it is built

- All layout is in the source video's own pixel space (884 × 497), measured from the reference frames and scaled to the canvas. Positions, sizes and timings line up with the original frame for frame.
- `render(t)` is a pure function of time. Each scene uses keyframes (`kf`) with per-segment easing, springs and overshoot.
- Procedural textures are generated at load: the camo backgrounds come from thresholded value noise, and the light blue and lavender backgrounds are scattered pebble shapes.
- The vector art (keyboard, matcha cup, phone charm, calendar, cable, composition notebook, cat mark, ape cards) is drawn in code.

## Assets and credits

| File | Source | Licence |
|---|---|---|
| `assets/img/shuttle.jpg` | NASA, STS-65 Columbia launch (`sts065-s-047`), images.nasa.gov | Public domain |
| `assets/img/earth.jpg` | NASA, ISS Expedition 31 Earth observation (`iss031e123071`) | Public domain |
| `assets/img/monarch.png` | Cut out from Flickr photo 43731821994 (flickr.com/photos/…/43731821994) | Creative Commons (see photo page) |
| `assets/img/plane.png` | Cut out and recoloured from Flickr photo 5957760605 | Creative Commons (see photo page) |
| `assets/fonts/jakarta.woff2` | Plus Jakarta Sans (Google Fonts) | SIL OFL 1.1 |
| `assets/fonts/inter.woff2` | Inter (Google Fonts) | SIL OFL 1.1 |

The ape portraits are original cartoon stand-ins drawn in code. The NFT artwork in the reference clip is not used. The ceiling scene is drawn procedurally.
