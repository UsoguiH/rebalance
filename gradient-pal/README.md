# Gradient pal, rigged exactly like Usogui

The gradient character (wavy crest, speech-bubble tail, mouth line) on **Buddy's own rig and app**:
the same `rig.js`, `motion.js`, `motion-data.js` and `app.js` as `buddy/`, copied here, so he has every
Agent state, Morph, Motion move, Face, Look and placement Usogui has, with the same timing and
captured motion. Open `index.html`, or the one-file bundle `pal-mascot.html`
(`python3 tools/bundle.py`).

Only the drawing is different. `geometry.js` holds it:

- **body**: his outline traced from the drawing (the whole silhouette: crest, head, jaw and tail),
  centred and scaled into the same unit box Usogui fills, so walking, landing, props and badges sit
  where they do on Usogui. Squash, stretch, smear and the morphs work on it exactly as on Usogui.
- **gradient**: the drawing's own gradient (yellow, orange, pink, purple, blue), sampled from it. It
  is drawn in his body space, so it moves, squashes and turns with him. Props in his colour (hands,
  dots, gears, the lock, the bulb...) wear the same stops across their own box.
- **mouth**: the drawing's darker crescent, riding on his body (clipped to it). It shows only on
  his own shape and hides while he is morphed into something else.
- **eyes**: Grok-style pills: two plain upright capsules, 0.43 as wide as tall, in the drawing's
  dark ink. They sit on the face sphere like Usogui's eyes (`restGaze` solved with
  `buddy/tools/fit.py`), so they look around, follow the pointer, blink and roll with spins. Every
  expression (^ ^, > <, X X, lids, wink...) is Usogui's, scaled to the pill size.

The colour switch at the top right swaps his gradient for the blue theme, as on Usogui.

Changes to the copied `rig.js` (all small, nothing about motion):
`EYE_HALF` and the eye glyph scale come from the geometry; the body is filled with the gradient;
the mouth decal; props and dots in his colour use the gradient; the lime theme reads
`G.theme`. `app.js`, `index.html` and `style.css` only change his name (Pal) and the accent colour.

`first-rig/` is the earlier hand-made rig (talk, think, happy, flip, hops), kept for reference.
