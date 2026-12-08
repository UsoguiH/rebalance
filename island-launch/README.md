# Island — launch film

This is a 40.9 s launch film for [dynamic-island-windows](https://github.com/UsoguiH/dynamic-island-windows). It rebuilds the
two reference screen recordings frame by frame: same timing, same paths and same easing. The difference is the story, which
here is about Island and its mascot, Bloub.

- `film.html`: the film plays live in a browser. Space plays and pauses, ← → step one frame, F goes full screen,
  and `?t=12.5` opens paused on a moment.
- `out/island-launch.mp4` is the rendered film (1920×1080, 60 fps, H.264).

## How it is built

`render(t)` is a pure function of time. Every style is set from `t` alone, with no CSS animations and no state carried
between frames. Because of that, scrubbing works both ways and each captured frame matches what the page shows.

Each act runs on its reference's own clock, so the keyframes in `actA.js`, `actB.js` and `actC.js` are the times and
positions measured from the reference frames, in reference cells (1 cell = 4.8 px).

| file | what |
|---|---|
| `engine.js` | keyframes (`K` piecewise, `KS` smooth through traced paths), the Bloub SVG rig, the scene clock |
| `actA.js` | 0.00 – 11.70 |
| `actB.js` | 11.70 – 26.25 |
| `actC.js` | 26.25 – 40.90 |
| `player.js` | playback, scrubbing, `__seek` for capture |
| `render/shoot.js` | `node render/shoot.js [out.mp4] [fps] [workers]`: renders the MP4 (Playwright + ffmpeg) |
| `render/stills.js`, `render/sheet.sh` | stills and contact sheets at chosen times, for checking |

## Storyboard

### Act A: "Give your [bot] an island" (from reference 1)

| t | reference beat | Island beat |
|---|---|---|
| 0.0 | a black blob drops in, rolls its eyes, settles | Bloub drops in the same way |
| 1.5 | a green headset flies on | a blue headset flies on |
| 2.7 | "Give your [bot] a phone" | "Give your [bot] an island" |
| 4.3 | "Its own [green number pill] number" | "Its own [black island pill with eyes] home" |
| 6.2 | a phone rises; the island shows an incoming call; the bot dives into the caller slot | a monitor rises; its island pill expands into "Claude Code · Allow this edit?" with ✕ / ✓; Bloub dives into the avatar slot |
| 7.6 | the call becomes "Grok Bot · Forwarding Call" with a waveform | the prompt becomes "Bloub · Answering for you" with a waveform |
| 8.6 | "Answers your calls" | "Answers your agents" |
| 9.7 | "Text your customers": the bot turns round, a bubble pops | "Watches your limits": Bloub turns round, "Heads up!" pops |
| 10.8 | a chat with a $1,000 quote card | a chat with an 82 % usage card ("5-hour limit, resets 4:10 PM") |

### Act B: "Meet Bl●ub" (from reference 2, top)

| t | reference beat | Island beat |
|---|---|---|
| 11.7 | "Grok B●t": the ball rolls into the "o"; the "t" hangs, then drops | "Meet Bl●ub": the ball rolls into the "o"; "ub" hangs, then drops |
| 13.5 | dive into the ball's eyes; blink to black | same |
| 14.0 | "automates" → "your work" (blue, then white); a blue cloud bot hops past | "watches" → "your agents" |
| 16.1 | a giant blue bot wipes to a laptop; a notification drops from the notch; the bot types a reply | a giant blue Bloub wipes to a laptop; the island drops "Claude Code · needs you"; Bloub types "Yes, run the tests" and sends it |
| 19.4 | chat: "Hey, where is the file?"; the bot fetches a file | chat: "Hey, did the tests pass?"; Bloub fetches `test-results.txt` (48 passed) |
| 23.0 | blur to black; "Bots" with the colored bots | blur to black; "Bloubs" with a heart, a cloud, a drop and a black Bloub |

### Act C: "GLANCE" (from reference 2, bottom)

| t | reference beat | Island beat |
|---|---|---|
| 26.25 | file-type dots; a lens finds one | Island's tab dots (overview, usage, agents…); a lens finds "agents" |
| 29.1 | "FIND" typed inside the darkened lens | "GLANCE" |
| 30.3 | glitch box, then a light page | same |
| 30.6 | terminal bars: ASSETS_ISOLATED / INITIATE_MERGE / RENDER_NODE_ACTIVE | AGENT_FOUND / NEEDS_YOUR_OK / ISLAND_EXPANDED |
| 32.2 | red glitch → build meter 0 → 100 % | BUILDING_TAB 0 → 100 % |
| 34.5 | giant "VELOCITY" pan, marker arrows | "NATIVE", with the frame-time readout |
| 37.2 | brackets close in on the word and become the logo "[\]exus" | brackets and two eyes become the island pill, then "Island" and "the dynamic island for windows" |
