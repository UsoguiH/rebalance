# Scout 07. onboarding (an agentic client lead finder)

The onboarding screen for "Scout 07.", an AI agent that finds a company's next clients,
qualifies them and books the first call. It's built on a recreation of the mobile landing
page from a screen recording, whose design, fonts and orb animation are unchanged: only
the words and the photos are new. It's a black page with a
chain of photo "orbs" that drifts down a bowed curve. A liquid-glass lens around the
screen edge stretches orbs near the edge into rainbow-fringed goo, magnifies them as they
enter and leave at the corners, and throws warm blurred reflections along the right edge.

Open `index.html` directly or serve the folder. On a desktop the page sits inside the
phone mockup from the recording; on a phone (≤ 520 px wide) it is full-bleed.

| File | What it does |
|---|---|
| `index.html` | Markup: logo, menu, intro copy, "Let’s Talk" button, the canvas, the calendar's frame |
| `book.js` | The booking calendar "Let’s Talk" opens: day, time, details (Material fields), confirmation, an .ics file and the saved bookings |
| `material.js` | Material Web's outlined text field and filled button, bundled into one script (generated) |
| `tools/material/` | Builds `material.js` from `@material/web` with esbuild: `npm install && npm run build` |
| `styles.css` | Layout measured from the video (1 CSS px = 2.154 video px on a 390 × 844 screen) and the phone mockup |
| `art.js` | Loads the orb photos |
| `photos.js` | The orb photos, cropped square and embedded as data URIs (generated) |
| `photos/` | Source photos, `manifest.json` (order and crop of each orb) and `CREDITS.md` |
| `tools/build-photos.py` | Crops the photos and regenerates `photos.js` (needs Pillow) |
| `flow.js` | The curve, the motion, the WebGL edge-lens pass (with a plain 2D fallback) and the click wave |
| `waves.js` | The Distortion Waves engine as one plain script (generated) |
| `vendor/distortion-waves/` | The engine's TypeScript source, unchanged, and its MIT licence |
| `tools/build-waves.cjs` | Transpiles the engine into `waves.js` (needs the `typescript` package) |
| `compare.html` | Two copies of the page side by side, each with its own wave type and speed, and a "Fire both" button |
| `tools/build-dist.py` | Builds `dist/orb-onboarding.html` and `dist/orb-compare.html`, everything inlined in one file each |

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

Clicking an orb (a press that doesn't move more than 8 px) sends a
[Distortion Waves](https://libraries.dev/waves) wave out from it. This is the library's
**Vertical** wave with its own colourful palette, set up as the demo playground runs it:
a 0.22 s gather, everything 1.15× quicker than the original (between the demo's Original and
1.6× **Fast**; a wave lasts about 2.9 s), and no lean toward the press. The
orb squeezes to 90% while the wave gathers and pops back as the front leaves. The
rainbow-fringed front then sweeps out across the screen as a flattened arc, bending the
moving chain, lighting the screen's rounded edge and scattering particles.

The screen is the wave's element and the orb canvas is its one view, marked
`data-dw-live`, so the wave re-reads it every frame. That's why the lens canvas keeps its
drawing buffer. The logo, menu, copy, button and credits are marked `data-dw-skip`: they
sit above the wave, sharp and clickable, and the logo and copy still invert over it.

`?wave=center` or `?wave=vertical` and `?speed=1.6` pick the click wave and its pace
(default: vertical at 1.15). `compare.html` uses them to show two waves side by side.

**Let’s Talk** sends the same rainbow wave up from the button, and this time it
transforms the page: the calendar is the wave's second view, so the front carries the
orbs away and leaves the booking calendar behind it. The intro copy and the button fade
as the front reaches them. The calendar follows Hick's law: each screen asks one
question, with as few choices on it as the question allows.

1. **Pick a day** on a large month grid. Weekdays over the next eight weeks are open, and
   a few are already taken. The time zone sits quietly under the grid and can be changed.
2. **Pick a time.** The day's times are split into Morning and Afternoon, so only a few
   show at once. Picking one fills the single **Continue** button below.
3. **Your details**: name and work email (required), website and ideal client (optional).
   The fields are Google's own Material Web outlined text fields (`@material/web`,
   Apache-2.0), themed with Material tokens: rounded 16 px corners, Inter, the page's blue.
   Errors show in the fields and clear as you type.
4. **You’re booked** shows a summary, **Add to calendar** (an .ics file for that slot) and
   **Back to home**.

The back arrow steps back one screen; on the first screen it, **Back to home** and Escape
run the wave backwards to the orbs. Published as an artifact with the db capability, a
booked time is saved under `slots/<start time>` (the time only, no name or email) and
disappears from everyone's calendar; if two people take the same time, the second is sent
back to pick another. Opened as a plain file, bookings last until the page reloads.

`?t=6` freezes the animation at 6 s, for comparing stills against the recording.
`?capture` stops the clock so a script can call `renderFlowAt(t)` and record frame by frame.

The orbs are real photographs from Wikimedia Commons, used under the licenses listed in
`photos/CREDITS.md`. To change them, put images in `photos/src/`, list them in
`photos/manifest.json` with a crop focus and zoom, and run `python3 tools/build-photos.py`.
They're embedded as data URIs because images loaded from `file://` would block WebGL from
reading the canvas.

Distortion Waves is © 2026 Jakub Antalik, MIT licence (`vendor/distortion-waves/LICENSE`,
also at the top of `waves.js`). To update it, replace the four `.ts` files and run
`node tools/build-waves.cjs`.
