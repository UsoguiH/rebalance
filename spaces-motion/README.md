# Spaces — motion recreation

A frame-matched HTML/CSS/JS recreation of the "Spaces" phone-UI motion clip:

1. The **Spaces** carousel (Body / Studio / Writing cards) settles out of a motion blur while the camera pushes in.
2. A scroll-up gesture (touch indicator) bends the cards into a tilted 3D ring. The ring spins and shrinks,
   then unrolls into a row that turns into glossy space **orbs**. The selected Studio orb grows and gets a glow.
3. A hard cut to **Your world**: a grid of saved-item discs. The tab switches to 3D, everything except one column
   falls out of focus, and that column slides to the centre while its middle discs tip toward the camera like coins.

No libraries, images or build step. The marble textures and disc "photos" are generated on a `<canvas>`.
The cards are bent with CSS 3D (16 `matrix3d` slices per card).

Every keyframe table in `app.js` is in source-video frames (60.83 fps). They were measured from the reference
recording: phone scale and position, the Studio heading's scroll offset, card centroids and sizes per colour,
and orb positions.

## Use

Open `index.html`. Controls: play/pause (Space), step a frame (← →), restart (R), scrubber, speed.

- `index.html?clean` hides the controls.
- `index.html?f=88` freezes on a given source frame.
