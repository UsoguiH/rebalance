# Buddy: the agent mascot

`reference.jpg` is the original character art. Everything here animates **that exact
artwork**: the body and both eyes are traced 1:1 from the image into vector paths
(`geometry.js`), then rigged. At rest the coded character overlays the original with no
visible difference (average pixel difference about 1/255, and only along anti-aliased edges).

His motion is **captured from the reference animation frame by frame** (`motion-data.js`):
the smeared swoop, the face sphere rolling, the hover, the stretched drop, the bounce, the
blink and the catch are replayed from measured data, not hand-keyed.

Open `index.html` in a browser. It is plain HTML/SVG/JS, with no build step and no libraries.

**One-file version:** `buddy-mascot.html` holds the whole mascot (page, rig, motion data) in a
single file you can open anywhere or drop into a project. Rebuild it with `python3 tools/bundle.py`.

## The page

- **His colour**: the switch at the top right turns him **lime** (his own) or **blue**, small or big.
  Lime has his black eyes, blue has white eyes; his shape and moves stay. His body, the header mini, the speech
  bubble, his spit dot, confetti and the buttons all follow. It is remembered; `?color=blue` starts
  blue. In code: `buddy.setTheme('blue')` (`BuddyRig.THEMES` holds the colours).
- **Give him a spin** (the lime button top right, L, or `?big` / `#spin` in the address) opens
  the spin screen, a state of its own: just him, as big as fits with all of him
  in view (body, tail and eyes, under the caption), a caption and a Done button (or Esc). The dock and the
  status hide, and he is himself there (idle). As soon as he has popped in he gives himself a
  spin (the reference move, on his own); left alone a while he says "Psst... like this!" and
  shows it again. Things to do with him:
  - **Drag / flick him**: his face rolls round like a ball (below). Every hard spin pays out:
    confetti bursts from behind his head and the caption counts and cheers ("1 spin · Wheee!",
    "2 spins · Again! Again!" ...). Five spins unlock a bonus twirl; spun again and again he
    stays dizzy longer, his X X face drifting round in a little circle ("Okay... okay...").
  - **Press and hold**: he squishes down under your finger with >< eyes; let go and he boings
    back up (a jelly overshoot, and a hop if you held him long).
  - **Tap him**: a different little reaction each time (Boop!, Oh! Hi!, a nod, a wink). Tap his
    eye: he blinks, glares and shakes ("Hey! Not the eyes"). Tap the top of his head: Bonk!
  - **Tap tap tap tap**: tickles. He giggles (^ ^, quick jiggles and bounces); keep tapping and
    he keeps giggling.
  - **Stroke him** with the mouse (no click): he closes his eyes happily ("Mmm, nice").
  - **Leave him alone**: after a while he looks up at the caption ("Psst... like this!", and he spins), and later
    he naps (eyes closed, slow breathing). Tap to wake him: he jumps ("Huh? I'm up!").
- Small: he arrives exactly the way the reference does. **Click or tap anywhere and he walks there.**
- **Give him a spin**: drag on him and his face rolls round his body like a ball under your
  finger. Let go and it springs back with a jelly wobble; pulled far, he blinks first. Flick him
  hard and his face spins round and round with X X eyes (fast, his eyes leave faded speed
  trails), then comes back already wearing `^ ^`, then X X, and his eyes pop back with a jelly
  wobble: the face rocks twice and settles. Timings follow the reference frame by frame
  (`^ ^` 0.34 s, X X 0.4 s, one blink on letting go). Grabbing him also works in the middle of a
  wink or a little idle move: it just stops. (Recreated from the "give him a spin" reference clip, frame by
  frame; Motion › Give him a spin (J) plays it on its own.)
- **Tap him** and he reacts. His **eyes follow** the mouse or your finger, at their regular size,
  and on a phone he glances around on his own. While he stands he **breathes** and floats
  a little (a slow bob and a slight sway).
- **Agent**: Idle (1), Listening (2), Speaking (S), Connecting (N), Waiting (T, typing dots),
  Thinking (3, loading dots), Coding (4), Got an idea (5, light bulb), Has a question (6, ?),
  Needs help (Y), Needs you (7, !), Needs permission (8, lock), New message (M, blue dot),
  Warning (X, orange dot), Done (9), Error (0, red dot), Asleep (Z), Paused (P), Offline (O),
  Muted, Interrupted, Stopped, Saved to memory, Handing off, Reminder set.
  Working on his own, and handing control back and forth (the parts beside him are plain things:
  a screen, a clock, a phone, boxes for other agents; he stays exactly himself):
  - **Working**: heads down, a steady little working bounce, focused eyes glancing side to side,
    three dots orbiting him on a tilted ring (behind him across the top, in front across the bottom).
  - **Using the computer**: the Coding animation (the laptop hops in, his round hands open it and type).
  - **You took over**: your pointer comes in with a ring pulsing round it; he leans back out of the
    way, relaxed, watching. **Handed back**: it zips off, he springs back, ^ ^ and a check.
  - **Huddle**: two other agents (plain boxes with a sparkle) pop up either side, dotted links draw
    out to them, pings pass back and forth, a chat pill over whoever is talking; he looks from one
    to the other and nods along.
  - **Work came back**: the box he handed off to pops up, a parcel flies back and he catches it
    (a squash), ^ ^, a check badge.
  Voice:
  - **On a call** (a morph): his body flows into a smartphone standing up, his eyes on its face (a
    deeper rim, side buttons, a speaker slit and a home bar grow out of him). It rings first:
    shakes in bursts, rings flash out of both sides, his eyes go wide. He answers with a hop and
    ^ ^, and a live call pill pops up over the phone: a dark capsule with a green call button and
    green voice bars dancing to whoever is talking (taller and busier while he talks, his body
    pulsing with his words; calmer while he listens, with a nod now and then). The status counts up ("On a call · 1:05").
    His eyes sit centred on the screen, a little above the middle (not off to one side as when he
    is himself): wide and glancing toward each ring, a well-spaced ^ ^ as he picks up, little
    squints on the beats of his own words, a soft attentive look while he listens. Your pointer
    nudges them around the screen (a gentle range, so they stay on it); he still blinks.
  - **Calling for you** (a morph): the same phone; three dots light up in turn under his eyes as
    it dials (his eyes, centred on the screen, glance down at them), then it rings out (rings from
    both sides, a little shake) while he waits, hopeful, eyes perking up with each ring and
    glancing from side to side. Your pointer nudges his eyes here too.
  - **Voice memo**: a red record light pulses on his shoulder and a waveform scrolls out beside him.
  - **Taking notes** (a morph; "In a meeting · taking notes", the status counts up): his body flows
    into a notepad, softly rounded all round: a darker header band with the spiral rings on it, a
    red margin line and ruled lines drawing themselves across, the edges of the pages under it
    peeking out below, his eyes centred on the page between the header band and the writing,
    a little smaller so they never touch the lines. A pen flies in with a spin and writes on him in joined-up
    handwriting, line by line, lifting between words and jumping back for each new line, while his
    eyes follow its tip in a small range (and your pointer nudges them). When the page is full he gives it a pleased nod (^ ^), the page folds up
    under the header band taking the writing with it, he blinks at the fresh page and the pen starts again.
  Hover over him (with a mouse) and a small label under him says what he is doing right now.
  Agentic work states (his own body, with a few parts beside him):
  - **Searching** (A): he becomes the magnifying glass from the symbol sheet. His body turns
    into the ring (a hole opens through him, white glass on lime, deep-blue glass on blue), his
    eyes look out through the lens and the handle draws itself out of him. The glass sweeps in a
    slow figure of eight; every few seconds it stops, leans in and peers.
  - **Files**: he becomes the folder from the symbol sheet: his body is the front, the back with
    its tab stands up behind him (a lighter shade). A sheet slides up out of him, he looks up at
    it, it drops back in with a little bounce of the folder, and the next one comes up.
  - **Reading** (D): an open book in front of him. His eyes run along a line and flick back for
    the next, three lines a page (the lines he has read go darker), then the page turns.
  - **Using a tool** (Q): two gears turn beside him, meshed, and he watches them. Now and then
    they catch; he gives them a determined shove and they spin up again.
  - **Progress**: he fills up from the bottom like a gauge (a deeper shade of himself, with a
    little wave on top) and watches it rise. Full, he cheers (^ ^ and a bounce), then it empties
    and plays again. Drive it from real progress with `mascot.buddy.progress = 0.42` (0..1;
    `null` brings the demo back).
  - **Got it**: a nod, ^ ^, and a check badge pops onto his shoulder; then back to Idle.
  - **Celebrate**: jumping for joy, ^ ^ and > < in turn, sparkles round him and a burst of confetti.
  - **Confused**: his head tilts one way, then the other, his eyes not quite agreeing, and a
    squiggle winds above him.
  The status dot pops onto his shoulder and cuts a small notch in his body; it stays still (no pulse).
  - **Needs help** (blocked, orange dot): he looks out at you with worried eyes and bounces on
    tiptoe in little bursts, wiggling side to side to get your attention. Then a sweat drop
    slides down his head, he glances around for someone, and tries again.
  - **Done**: excited `> <` eyes and the little catch. (A state can hand over to another on its own:
    `next` / `hold` / `leave` in the `AGENT` list in `app.js`.)
- **Speech bubble** over his head, like a thought coming out of him: a flat, solid lime bubble with a little
  tail and a trail dot. It pops up dot first, then springs open, and resizes smoothly to its text
  (lines are evened out and the bubble hugs them). It only shows when there are words to read:
  while he Speaks or says a line (`buddySay`, his greetings and tips), and for states that need
  you (Needs help, Needs you, Has a question, Needs permission, Error, Paused). Every other state
  (Listening, Thinking, Coding, Searching...) he shows with his body alone, no bubble. It hides
  while he flies.
  - **Speaking**: it types his words in one by one, each word rising in, then clears for the next
    line. Make him say anything with `buddySay('Hi, Sam! What can I take off your plate?')`.
- **Mini Buddy** in the header: the compact version, mirroring the big one live (state, face,
  status dot, looks, blinks, nods and spins).
- **Morph**: his body flows into a symbol and the extra parts grow out of him. Each symbol
  keeps its own animation:
  - **Lock**: the shackle comes down and clicks, and the keyhole appears. Now and then the
    lock rattles.
  - **Question mark**: he shrinks into the hook's head, the hook draws itself out of him,
    the dot drops in, and the "?" rocks gently.
  - **Exclamation mark** (Needs you): he stretches into the stem (its head wide enough for his
    own eyes, which sit up in it), the dot drops in, and he nudges every so often.
  - **Loading** (Thinking): three dots on a ring that keeps turning, and he hops round them from
    dot to dot the same way, riding each one. On every third hop his face flips right round him
    in the air. In Waiting the dots bob in a little wave and he flips too.
  - **Light bulb**: he rounds into the bulb, the base pops on, then it flickers on and glows
    with rays.
  - **Coding**: traced from the reference sheet. The closed laptop hops in and wobbles as it
    lands. His two round floating hands (the same as in the wave) pop out of him with an
    overshoot. The lid turns on a real hinge: shut, it is a real closed laptop, two layers (the
    lid with its side on top of the base with its side, a seam between them); his right hand slips under the front edge, cracks it open, then swings it up
    in one smooth arc, riding the edge most of the way, and the lid wobbles as it settles while
    the base flattens out towards him and the keys appear. Lid and base
    share the hinge edge the whole time, so the laptop stays joined. Then the screen glow flickers on. He types in bursts, left and right in turn: each tap squashes a hand and
    leaves a key tick. Between bursts he pauses to read, then
    lifts a hand and hits enter, which sends sparkles over the lid. He leans and bobs as he
    types.

  - **Waiting**: he shrinks into the first of three dots in a row, the other two pop out of him,
    and he hops from dot to dot and back. Each hop: a crouch, a leap in an arc, a squash and wobble
    as he lands. The dot he lands on turns into him and a fresh dot pops out where he took off.
  - **Connecting**: a comet runs round him on a faint ring, and his eyes chase its head.
  - **Paused**: his eyes stretch into the two bars of a pause sign cut through him. His colour
    calms down and he barely breathes. Tap him to resume what he was doing.
  - **Offline**: he greys out and droops. A Wi-Fi sign over his head keeps retrying: the bars
    light up one by one while he looks up hopefully, then it fails, the slash draws back across
    and he sighs.
  - **Stopped**: you stopped his task (it is over, unlike Paused). A stop badge pops onto his
    shoulder, he lets out a breath and closes his eyes for a beat, then the badge goes and he
    is back to Idle.
  - **Saved to memory**: a little note pops up beside him; he looks at it, gulps it down (it
    flies into his head), blinks happily, and a bookmark badge pops onto his shoulder. Then Idle.
  - **Handing off**: a small box (the other agent or tool) pops up to his right and a dotted path
    draws out to it. He tosses a little parcel along it, the box takes it with a bump, and he
    waits watching it: the box's sparkle turns while it works, and a dot runs along the path now and then.
  - **Reminder set**: a bell pops up over his shoulder and rings (ding, ding) while he looks up at
    it, then it tucks into a badge on his shoulder and he smiles. Then Idle.

  He travels as himself: click somewhere while he is a symbol and he morphs back, walks
  there, then turns back into the symbol. Tap a symbol to replay its animation.
- **Voice**:
  - **Speaking**: he talks with his whole bubble, a springy pulse from his base on every
    syllable, and each stressed syllable sends a ripple out from his face.
  - **Listening**: attentive, present but not prominent: he turns to face you, tilts his
    head a little and leans in, his eyes open a touch with your voice, and he gives a small
    "mm-hm" nod now and then. No symbols around him.
  - **Muted**: your mic is off, and he becomes the microphone. His body stretches up into the
    mic's head (his own eyes stay on it), the holder swings up round him, the stand and base drop
    in under it, then a slash draws across like the classic mic-off sign, with a little jolt: one
    clean bar from top left to bottom right, under his eyes, sitting in an even gap it cuts through
    his head and the holder. Now and
    then he peeks down at the slash and gives a tiny shake. Turning the microphone off while he
    listens switches him to Muted.
  - **Interrupted**: you talk over him while he speaks. He stops mid-word, his last ripple
    pulls back into him, he jolts back with wide eyes, blinks, and goes to Listening. With the
    microphone on this happens by itself when your voice stays loud for about a third of a second.
  - **Use microphone** (Motion tab) makes Listening follow your real voice. Otherwise both
    states play a made-up speech rhythm. An app feeds the real level with
    `mascot.buddy.voice(level)` every frame (TTS output while he speaks, the mic while he listens).
- **Acknowledge**: when work arrives (Waiting, Thinking, Coding) he gives a quick double nod
  ("got it") as himself, then turns into the work state.
- **Idle life**: while he just stands there, a shuffled clip plays every 4–9 s:
  - looks around, then spins;
  - takes a deep breath, then looks left and right;
  - looks up and over with a nod;
  - double blink, wink, a little hop, or spits a dot.
- **Motion** (keys in brackets): Jumping entry (E, his entrance), Walk (W), Blink (B), Catch (C), Spin (G), Nod (K),
  Surprise (H), Spit (U), Wave, Shake head, Leave, Summon, Summon · clip eyes, Pop in (I), Notice & bounce in,
  Tuck away, Corner peek, Cursor buddy, Spin screen (L), Compact (V), Roam (R), Eyes follow cursor (F), Use microphone.
  - **Notice & bounce in**: he pops up off to one side, notices the app (a little start, looking
    at it), then bounces over to his place in three springy hops (`mascot.hopTo(x, y, n)`).
  - **Tuck away**: he flies up into a little dark pill at the top centre and stays there, tiny
    (a live copy of him inside it). When something needs you (a question, an error, Done, a
    message...) he pops out under it, and tucks back in after. Tap the pill and it opens into a
    small workspace: what he's doing, for how long, and Pause / Stop / Hide.
  - **Corner peek**: he leans in from the right edge, half out of view, and watches; tap him to
    bring him back. (His speech bubble always stays on screen.)
  - **Cursor buddy**: he follows your pointer around, trailing a little behind it on a soft
    spring, leaning into the way he is going.
  - **Summon** and **Summon · clip eyes**: recreated frame by frame from the reference clip (clip
    frames 190 to 298, about 1.8 s; the dome and eyes were tracked in every frame). The page dims.
    He rises from the bottom edge as a giant dome as wide as the screen and 58% of its height, as in
    the clip. He looks right, then left, then at you, and winks, the dome sinking a little. Right
    after the wink the dome gives a little lift and dives straight back down out of sight (its eyes
    squash as it lifts, then trail and stretch like jelly as it plunges), and he
    swoops in at once with his **jumping entry** (his entrance, the same as when the page opens) while
    the page brightens. One move, no cut (the clip's collapse into a ball and its hands are left out).
    His eyes are replayed straight off the clip, every frame (`SUMMON_FACE` in rig.js): where each eye sits, its size, its squash, its lean and its jelly
    bend (the "((" as they whip left, the spring back through "))") and the wink that squashes to a
    dash. The measured eyes are softly smoothed in time (about 2 frames), so where the clip only
    shows a hard switch blurred by the camera they flow through it instead of snapping. **Summon** draws
    them as his own eyes, notch and all; **Summon · clip eyes** draws them as the clip's plain rounded eyes, with no notch. On a narrow
    screen the dome is wider than the screen, so it still stands half its height.
    `buddySummon()` plays it (`buddySummon('clip')` for the clip's eyes).
  - **Wave**: recreated frame by frame from the second (clear) reference clip, all 195 frames
    tracked at 60 fps, played a little tighter (2.7 s: one of the three big bobs is skipped and
    the last settle is quicker, see `WAVE_MAP`). He dips and looks down, two round hands of his own colour pop out
    from under him and fly out to his sides while he rises, his eyes roll up to the middle of him
    and turn happy while he holds the wave (his own eyes, regular size, with the bottom cut into a
    flat line, `lidLow`): the left hand bobs up and down, the
    right one (a tilted capsule, as in the clip) stays out, his head nodding along. Then his eyes
    open, the hands spread a touch and tuck back under him (the left one across his front, the
    right one behind), he sinks, blinks and rises back to rest ("Hi there!"). His own random
    blinks are off during the wave. Each frame (body drop, both hands, gaze, eyes) is in
    `WAVE_HANDS` in `rig.js`. Hands and arms have no outlines anywhere (wave, coding, ...).
  - **Shake head**: "no", his eyes swing side to side round him with a little counter-sway.
  - **Leave**: he waves bye, crouches and springs off the top of the screen; a moment later he
    comes back in (`mascot.leave(back)`; without `back` he stays away).
  - **Pop in**: a first appearance in place. A tiny dot pops up and bounces twice, crouches,
    then inflates into him with an elastic overshoot, a ripple and a burst of little dots. His
    tail grows out, his eyes open last, and he blinks.
  - **Compact**: the small size an app would use as an avatar: calmer motion, bolder lines,
    a bigger status dot (`new Buddy(svg, { compact: true })`).
  - **Spin**: a full 3D turn. He winds up the other way and whips round. His eyes slide
    round his back (his face goes blank) and come back from the other side, then he settles
    with a wobble.
  - **Surprise**: his eyes pop taller as he hops.
  - **Spit**: he puffs up and pops a little dot out of his tail. It bounces twice and fades.
  - Tapping him cycles through the reactions, Surprise and Spin included.
- **Face**: every expression, including the four from the eye sheet:
  - Focused: flat lids with a lid bar.
  - Determined: slanted cut, nub kept.
  - Excited: `> <`.
  - Wink: one eye plus `<`.
  - Happy: each eye squeezes shut into a smiling arc, `^ ^`.
  - Dizzy: X X.
  - Plus Sleepy, Sad, Suspicious and Eyes closed, made only with the lids, and Surprised
    (his own eyes a little taller).

- **Looks**: things he can wear, all optional and off by default (Just him). They sit on top of
  him and never change him, and they fade away while he is a symbol (the lock, ?, the mic...):
  Party hat, Cap, Crown, Flower, and the **Headset** from the reference clip: a thick green band
  hugging the top of his head with a thin light gap under it, a big ear cup on the near side with a
  short boom to a round mic, the far cup peeking out behind him. Putting it on plays as in the clip:
  it pops up small and tilted over his head, grows as it floats, drops onto him, and he swells a
  third bigger with it and settles back with a blink (`mascot.buddy.setAccessory('headset', now())`).
  **Name tag**: a small tag under him, "Buddy – Chief of Staff". Double-click it to edit either
  part; it is remembered (`buddyName('Buddy', 'Chief of Staff')`, `buddyName(null)` hides it).

Use it in your own UI:

```js
const m = new Mascot(svgElement, { radius: 56 });  // body radius in px ({ compact: true } for small sizes)
const now = () => BuddyRig.Clock.now();            // his clock: stops while he is paused
m.enter(x, y);                 // captured arrival, comes to rest at (x, y)
m.popIn(x, y);                 // or: appear out of a dot right there
await m.walkTo(x, y);          // captured walk, retargeted (resolves when he has landed)
m.blink(); m.catchIt(); m.spin(1); m.nod(); m.hop(0.3); m.spit(); m.swell();
m.buddy.voice(level);          // 0..1 each frame while Speaking / Listening (TTS or mic level)
m.buddy.setExpression('happy', now());
m.buddy.setState('blocked', now());
// every frame, paused automatically while the tab is hidden or svgElement is off screen:
BuddyLoop((t, dt) => m.update(t, dt), svgElement);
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

**Eye cleanup at load** (`motion.js`, `cleanEyes`): the tracker read the eyes at 30 fps (every
other sample is a held copy) and misread a few frames of the fast smeared start. When the
clips load:
- held copies and misreads are dropped and the rest is resampled;
- the face rotation is split into roll and tilt, and each is smoothed;
- the tilt is softly limited to about 30°, so the eyes never squash onto the rim;
- the eyes' ride on the smear caps is smoothed, so a cap flip slides the face instead of
  throwing it across the body.

The body motion is left exactly as captured.

**Walking** (`motion.js`) reuses the captured arrival:

- The hook-shaped swoop keeps its captured size in body radii. That is the shape that
  overshoots past the spot and loops back up to hover.
- It is rotated (and mirrored if needed) so the loop dips downward and stays on screen.
- Longer walks begin with a straight, smeared fly-in along the captured entry tangent at
  the captured speed, just as the reference flies in from off-screen. Short hops shrink
  the swoop.
- The eyes keep the captured tilt (they lead the motion), turned with the new direction and
  mirrored on walks to the left. They stay upright: the capture's ~200° roll (it tumbles
  in from off-screen) is used only for the first entrance, because on a walk it flipped the
  eyes upside down at take-off.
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
- **Morphs**: a silhouette is a radial function, so the body keeps its tail drips while it
  becomes the lock body, the "!" stem or the bulb. Extra parts are `props`: paths in body
  units that can draw themselves on, pop in or fade.
  - The shackle, the hook, the bulb base and rays, and the laptop and arms are props.
  - The keyhole is cut out of the body with the mask.
  - States blend with easeOutQuint morphs. Props shrink and fade on the way out.
- **Life layer**: eye wander, a small breath anchored at his base (`buddy.breath`,
  `buddy.breathPeriod`), and a blink schedule. `Mascot` adds the idle bob and sway
  (`mascot.sway`).
- **Speed** (built to hold 60 fps on slow phones):
  - The outline path keeps every 3rd point plus the sharp spots, joined with an index-space
    Catmull-Rom. It renders the same shape as all 540 points, written as integer tenths.
  - The mask (the notch and keyhole cut) is attached only while something is cut out of him.
  - SVG attributes are written only when they change, and his layer has `pointer-events: none`
    (taps on him are found by distance).
  - The first entrance waits for the web font and a few settled frames, so nothing reflows
    mid-swoop. The dock has no backdrop blur.
  - **Pause when off screen**: `BuddyLoop` draws nothing while the tab is hidden or the stage is
    scrolled out of view (`IntersectionObserver`), and stops his clock (`BuddyRig.Clock`), so a
    walk or a pop-in picks up on the exact frame it left instead of jumping ahead.
  - The header mini Buddy draws every other frame.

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
