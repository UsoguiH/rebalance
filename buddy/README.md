# Buddy: the agent mascot

`reference.jpg` is the original character art. Everything here animates **that exact
artwork**: the body and both eyes are traced 1:1 from the image into vector paths
(`geometry.js`), then rigged. At rest the coded character overlays the original with no
visible difference (average pixel difference about 1/255, and only along anti-aliased edges).

His motion is **captured from the reference animation frame by frame** (`motion-data.js`):
the smeared swoop, the face sphere rolling, the hover, the stretched drop, the bounce, the
blink and the catch are replayed from measured data, not hand-keyed.

Open `index.html` in a browser. It is plain HTML/SVG/JS, with no build step and no libraries.

## The page

- He arrives exactly the way the reference does. **Click or tap anywhere and he walks there.**
- **Tap him** and he reacts. His **eyes follow** the mouse or your finger, at their regular size,
  and on a phone he glances around on his own. He **breathes** softly while he stands.
- **Agent**: Idle, Listening, Thinking, Working, Done, Needs you, Error and Asleep (keys 1–8).
  All of them use his own body and his own eyes: no shape changes, no resized eyes.
- **Motion**: Enter, Walk, Blink, Catch, Roam, and Eyes follow cursor (keys E, W, B, C, R, F).
- **Face**: every expression, including the four from the eye sheet:
  - Focused: flat lids with a lid bar.
  - Determined: slanted cut, nub kept.
  - Excited: `> <`.
  - Wink: one eye plus `<`.
  - Plus Sleepy, Sad, Suspicious and Eyes closed, made only with the lids.

Use it in your own UI:

```js
const m = new Mascot(svgElement, { radius: 56 });  // body radius in px
m.enter(x, y);                 // captured arrival, comes to rest at (x, y)
await m.walkTo(x, y);          // captured walk, retargeted (resolves when he has landed)
m.blink(); m.catchIt();
m.buddy.setExpression('focused', performance.now() / 1000);
m.buddy.setState('thinking', performance.now() / 1000);
// every frame:
m.update(performance.now() / 1000, dt);
```

## Motion capture (`tools/capture/`)

The reference video (60 fps) was tracked frame by frame:

1. **`track.py`** fits a capsule to the character in every frame: centre, axis angle, cap
   radius and the length of the straight part. That length is the "smear" that stretches
   the orb into a pill as it moves. It also finds both eyes, including the slivers at the
   silhouette edge.
2. **`solve.py`** solves the face-sphere rotation per frame from where the eyes sit. This
   is the rolling you see as it swoops. It also solves which cap the eyes ride on and how
   open they are.
3. **`export.py`** writes the clips into `motion-data.js`, in body-radius units:
   - `arrive` (frames 44–131)
   - `blink` (frames 131–147)
   - `catch` (frames 141–250)

Replaying `arrive` at the video's geometry lands within a few pixels of the video's own
centroid on every frame.

**Walking** (`motion.js`) reuses the captured arrival:

- The hook-shaped swoop keeps its captured size in body radii. That is the shape that
  overshoots past the spot and loops back up to hover.
- It is rotated (and mirrored if needed) so the loop dips downward and stays on screen.
- Longer walks begin with a straight, smeared fly-in along the captured entry tangent at
  the captured speed, just as the reference flies in from off-screen. Short hops shrink
  the swoop.
- The sphere roll turns with the new direction, then hands back to the captured roll
  during the hover.
- The captured drop and bounce land him.

**Smear rendering** (`rig.js`): the outline is split across the direction of travel and
the halves are pulled apart, which turns the exact body outline into a capsule. The eyes
slide onto the cap they ride on, as in the video.

## The rig (`rig.js`)

- **Body**: the traced outline is resampled into 540 points. Each point keeps its angle and
  radius around the body circle (fitted centre (1023.46, 1023.38), r = 411.55 px).
  - Morphs (dot, "!", egg, hexagon, triangle) scale those radii, so the body always returns
    to the exact outline.
  - A Catmull-Rom spline draws the points back as a smooth path.
- **Eyes**: the traced eye shapes sit on a virtual sphere.
  - A gaze (yaw, pitch, roll, split) and an optional spin quaternion move them with 3D
    foreshortening.
  - The rest gaze was solved so the eyes land exactly on their original pixels
    (`tools/fit.py`).
  - Each eye can be cut by a lid (flat or slanted), show a lid bar, or turn into a chevron.
  - Blinks use the blink curve captured from the video.
- **Life layer**: eye wander, a small breath anchored at his base (`buddy.breath`,
  `buddy.breathPeriod`), and a blink schedule. States blend with easeOutQuint morphs.

## Files

| File | What |
|---|---|
| `reference.jpg` | the original artwork (source of truth) |
| `buddy.svg` | static vector version of the character |
| `geometry.js` | traced paths, fitted circle, eye pivots, rest gaze |
| `motion-data.js` | motion clips captured from the reference animation |
| `rig.js` | the puppet: gaze, eyes, expressions, states, breathing, smear, rendering |
| `motion.js` | `Mascot`: plays and retargets the captured motion |
| `app.js` | the mascot page |
| `tools/trace.py` | traces the image to paths (`pip install potracer pillow numpy`) |
| `tools/fit.py` | solves the rest gaze from the eye pivots |
| `tools/capture/*.py` | motion capture from the reference video (`numpy scipy pillow`) |
