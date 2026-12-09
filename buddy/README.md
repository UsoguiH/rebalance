# Buddy: the rigged, animated character

`reference.jpg` is the original character art. Everything here animates **that exact
artwork**: the body and both eyes are traced 1:1 from the image into vector paths
(`geometry.js`), then rigged. At rest the coded character overlays the original with no
visible difference (average pixel difference about 1/255, and only along anti-aliased
edges). Turn on **Overlay original** in the playground to check this yourself.

Open `index.html` in a browser. It is plain HTML/SVG/JS, with no build step and no libraries.

## What's in the page

**Scroll story** (the motion language of the reference video). One buddy lives in a fixed
overlay and travels between slots in the page as you scroll:

- an entrance: it streaks across the top, drops in stretched, squash-lands, its eyes
  spin once around its "sphere", it rebounds, looks up and blinks
- hops between sections along an arc, stretched along its velocity, eyes leading the
  direction of travel, shrinking from hero size into the words of a sentence, squash on landing
- per-section behaviour: happy hello, thinking dots, a mood cycle, a chat bubble it
  turns to look at (typing, then a message, then a wink), a notification badge, orbit rings, a nap

**Playground** (the states of bloub.vercel.app):

- 16 expressions: neutral, attentive, surprised, excited, happy, laughing, angry, sad,
  scared, suspicious, confused, curious, proud, shy, unimpressed, sleepy
- 15 animation states: idle, thinking, wink, wide eyes, alert, notification,
  exclamation, sleep, egg, hexagon, play, orbit, swirl, burst, comet; plus **Play reel** to
  run them all in sequence
- motions: entrance, drop, hop, bounce, jelly, spin, shake, look around, blink
- follow-cursor eyes, click-to-poke (jelly wobble), **Hold still** (exact reference pose)

## How the rig works (`rig.js`)

- **Body**: the traced outline is resampled into 540 points. Each point keeps its angle
  and radius around the body circle (fitted centre (1023.46, 1023.38), r = 411.55 px).
  Silhouette morphs (dot, "!", egg, hexagon, triangle) scale those radii, so every morph
  returns to the exact outline. A Catmull-Rom spline turns the points back into a smooth path.
- **Eyes**: the two traced eye shapes are glued onto a virtual sphere. A gaze
  (yaw / pitch / roll + split) slides them across the face with 3D foreshortening and hides
  them when they turn behind it. The rest gaze (yaw 14.60°, pitch 11.54°, split 15.36°) was
  solved so the eyes land exactly on their original pixels with an identity transform
  (`tools/fit.py`). Blinks squash each eye around its own centre.
- **Life layer**: smooth-noise eye wander, breathing, drift, and a blink schedule with
  occasional double blinks. States blend into each other with easeOutQuint morphs.
- **Physics layer**: spring squash anchored at the feet, velocity stretch, and whole-body rotation.

```js
const b = new Buddy(svgGroup);  // body circle radius = 100 units around (0, 0)
b.setExpression('happy', t);    // t = seconds (performance.now() / 1000)
b.setState('thinking', t);
b.setLook({ yaw: 30, pitch: 10 }, t);   // or null to release
b.kick(-30);                    // squash (negative) / stretch (positive) impulse
b.update(t, dt);                // every frame
```

## Files

| File | What |
|---|---|
| `reference.jpg` | the original artwork (source of truth) |
| `buddy.svg` | static vector version of the character |
| `geometry.js` | traced paths, fitted circle, eye pivots, rest gaze |
| `rig.js` | the puppet: morphing, gaze, expressions, animation states, rendering |
| `story.js` | scroll director, motions, playground UI |
| `tools/trace.py` | traces the image to paths (`pip install potracer pillow numpy`) |
| `tools/fit.py` | solves the rest gaze from the eye pivots |
