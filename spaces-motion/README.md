# Spaces — interactive motion recreation

An interactive HTML/CSS/JS prototype of the "Spaces" phone UI, built from a screen-recorded motion clip.

- **Scroll to collapse.** Drag up on the screen, use the mouse wheel or trackpad, or press ↓ / Space. The Body / Studio / Writing card
  carousel bends into a tilted 3D ring that spins, shrinks and unrolls into a row of orbs. The motion is scrubbed by
  your scroll position and follows the reference clip's timing. Release partway and it snaps open or shut, iOS-style.
  Scroll back up (or ↑) to expand again. Past the collapse, the task list scrolls under the header.
- **Swipe the carousel** (or ← →) or tap a card to switch space. The heading, progress, next-up card and tasks change with it.
- **Orbs** are live cloud spheres, a soft drifting gradient like a voice-assistant orb, drawn with a small WebGL shader.
  Tap one to switch space. The selected orb grows and glows.
- **Tick tasks** to update the progress bar, the "x of 5 done" count and the text on the space's card.
- **Play** on the next-up card makes that space's orb pulse.

No libraries, images or build step. The card marble and the orbs are generated in code. The keyframe tables in `app.js`
are in source-video frames (60.83 fps) and were measured from the reference recording. The first 312 pt of scroll maps onto
frames 34 → 112 of it.

Open `index.html` in a browser.
