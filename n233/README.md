# N2 33. landing page (recreation)

A recreation of the mobile landing page from a screen recording. It's a black page with a
chain of photo "orbs" that drifts down a bowed curve. A liquid-glass lens around the
screen edge stretches orbs near the edge into rainbow-fringed goo, magnifies them as they
enter and leave at the corners, and throws warm blurred reflections along the right edge.

Open `index.html` directly or serve the folder. On a desktop the page sits inside the
phone mockup from the recording; on a phone (≤ 520 px wide) it is full-bleed.

| File | What it does |
|---|---|
| `index.html` | Markup: logo, menu, intro copy, "Let’s Talk" button, the canvas |
| `styles.css` | Layout measured from the video (1 CSS px = 2.154 video px on a 390 × 844 screen) and the phone mockup |
| `art.js` | Loads the orb photos |
| `photos.js` | The orb photos, cropped square and embedded as data URIs (generated) |
| `photos/` | Source photos, `manifest.json` (order and crop of each orb) and `CREDITS.md` |
| `tools/build-photos.py` | Crops the photos and regenerates `photos.js` (needs Pillow) |
| `flow.js` | The curve, the motion, and the WebGL edge-lens pass, with a plain 2D fallback |

How the motion was matched to the recording:

- **Curve:** orbs sit about 148 px apart along a curve that bows out to about 73% of the
  screen width near the vertical middle.
- **Speed:** a least-squares fit to orb positions tracked through the video. The average is
  about 81 px/s, easing between about 46 and 116 px/s.
- **Size:** a swell rolls down the screen every 4.6 s, on top of a 12 s breathing cycle.
  Orbs range from about 70 px to 125 px across.

Interaction: wheel, drag, or the arrow and Page keys push the stream like scrolling. The
logo and copy use `mix-blend-mode: difference`, so they invert over any orb that passes
underneath.

`?t=6` freezes the animation at 6 s, for comparing stills against the recording.
`?capture` stops the clock so a script can call `renderFlowAt(t)` and record frame by frame.

The orbs are real photographs from Wikimedia Commons, used under the licenses listed in
`photos/CREDITS.md`. To change them, put images in `photos/src/`, list them in
`photos/manifest.json` with a crop focus and zoom, and run `python3 tools/build-photos.py`.
They're embedded as data URIs because images loaded from `file://` would block WebGL from
reading the canvas.
