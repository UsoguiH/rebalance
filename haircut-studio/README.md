# Try a New Look

A barbershop try-on app. The customer takes a selfie, taps a haircut and/or a beard
(42 haircuts and 21 beards for now; the list is easy to grow), and Gemini shows them with
that style. Each style is shown with a real photo of someone wearing it (from Unsplash), and
that photo is also sent to Gemini as the style reference. The result can be turned with a finger (front, left, back, right), and while
the AI works their photo fills with colour like a download.

Big buttons, few screens, few words: it is built for people who are not used to apps.
Black and white only, no accent colour.

It can be added to the home screen like a real app (`manifest.webmanifest`, icons in `icons/`),
opens full screen, and `sw.js` keeps the app itself working offline (the AI still needs internet).

## The flow

1. **Let's see you**: a 3-2-1 countdown takes the photo, or "Use a picture" uploads one.
2. **Pick a style**: switch between Haircut and Beard. Tap a photo and it drops into the
   black bar at the bottom. One haircut and one beard can be combined.
3. **Making it**: one simple loading screen. The customer's photo sits in the black stadium
   in gray and fills with colour from the bottom up, like a download, with a soft wave on top
   and the percentage in the middle. One short line says what is happening, and there is one
   button: **Stop** (or **Try again** if something went wrong).
4. **Your new look**: drag sideways to turn the head. "Hold to see before" shows the
   original photo while held. **I like it** opens a "Show this to your barber" card with
   the style names and a Save button. **Done, next customer** clears everything.

## Run it

It is a static site with no build step. Camera access needs `https://` or `localhost`:

```sh
cd haircut-studio
python3 -m http.server 8080      # or: npx http-server -p 8080
# open http://localhost:8080
```

For a shop tablet, host the folder on any static host with HTTPS (Vercel, Netlify,
GitHub Pages) and use "Add to Home Screen".

## Gemini API key (staff only)

**Press and hold the top-left button for 2 seconds** to open Staff settings:

- **Gemini API key**: get one at <https://aistudio.google.com/apikey>. It is stored only
  in this browser (`localStorage`).
- **Check key**: confirms the key works and fills the model list with the image models
  this key can actually use, best first.
- **Image model**: Nano Banana 2.1 by default. If a model is not available to your key,
  the app falls back through the others automatically and remembers what worked.
- **Plan and check each result**: on by default. Adds the plan and check steps (see below).
  It adds about 5 to 10 seconds and two cheap text calls, plus a redraw when a result fails
  the check.
- **Make side & back views every time**: off by default. The views cost 3 extra pictures
  per try (about 4× the cost), so normally the customer taps **See sides & back** on the
  result when they want them. Turn this on to make them automatically.
- Staff settings also show how many pictures and quick checks this device has used, to keep
  an eye on the budget.

**Cost per try**: one picture (plus a second one only when the check finds a visible
problem, or the head moved), two cheap text calls for the plan and check, and three more
pictures only if the side views are requested.

The key is used straight from the browser, so anyone with access to the device could read
it. That is fine for a shop tablet you control. For a public website, put a small proxy in
front of the Gemini API and keep the key on the server.

## The AI pipeline

The rule that matters most: **the AI must not change the person's face or anything else.**
That is enforced twice: by the prompts, and by a face lock on the device that puts the
original pixels back, so it holds even when the model drifts.

Each try-on runs these steps (`js/pipeline.js`). All prompts are in `js/prompts.js`.

0. **Look** (on the device, free). It checks the photo has one face, close enough and
   facing the camera, before anything is sent.

1. **Plan** (fast text model, JSON answer). It looks at the customer and the style photo
   like a senior barber. It checks the photo is usable (one face, close enough, not too
   dark or blurry), so a bad photo is caught before any image is paid for. Then it writes
   a brief for this person: hair colour and texture, hairline, face shape, what must not
   change (glasses, earrings, clothes), and exact instructions for the cut (guard numbers,
   fade height, cm on top, parting side). It also writes one friendly line for the
   customer, shown while they wait.
2. **Draw** (image model). It gets the customer photo and the style photo, each labelled,
   plus the style description, the barber's brief, and strict rules: change only the hair, keep the same face,
   skin, age, expression, clothes, background, light and framing, no beautifying.
3. **Face lock** (on the device, `js/facelock.js`). It finds the face landmarks in the
   original and the AI picture and lines the AI picture up with the original (from the eyes
   and nose). Then it builds the only area allowed to change: the hair in either picture
   (so new hair can appear and old hair can go), the scalp, and, if a beard
   was picked, the beard in either picture around the jaw (so a longer new beard is shown
   whole and old beard the new style does not have can go). The original photo is used everywhere else, so the eyes, nose, mouth, skin,
   ears, clothes and background are the customer's own pixels. The AI picture's colours are
   matched to the original first, so there is no seam. A haircut alone never touches the
   beard, and a beard alone never touches the hair. If the AI moved, turned or reshaped the
   head too much to line up, the picture is redrawn with a "keep the head where it is" note.
4. **Check** (fast text model, JSON answer). It compares before, after and the style photo
   and scores same person, style match, realism and kept details. If any score is too low,
   the picture is redrawn once with the checker's fix notes, and the better of the two is
   kept. At most two image calls per look.

The look, plan, lock and check steps are helpers: if the text model is missing or fails, the try-on
still works with the draw step alone. (The lock needs the MediaPipe files from the
internet; if they cannot load, the AI picture is shown as it is.) They can be turned off in Staff settings ("Plan and
check each result"), which makes it faster and cheaper.

**Side and back views** are new angles, so they cannot be locked pixel for pixel; they are drawn in parallel from the finished front picture, the
original photo, the style photo and the plan's description of the sides and back.
Directions are given in picture terms ("nose points to the right edge"), so dragging right
always shows the right side.

**Robustness**: only Gemini's final picture is used (intermediate "thought" images are
skipped). Every picture is cropped to 960×1280 so the views line up. Rate limits (honouring
Google's retry delay) and server errors are retried with backoff, and slow calls time out.
A reply without a picture gets one firmer retry. Blocked edits show a plain message and a
**Try again** button. Results are cached for the session, so going back to a look is
instant and free. **Done, next customer** clears the photo and the cache.

### Tuning the prompts

`tools/eval.mjs` runs the real prompts against Gemini on a folder of test faces and writes
`eval-out/report.html`: before, style photo and result side by side, with the plan and the
check scores, plus average scores for the run.

```sh
GEMINI_API_KEY=... node tools/eval.mjs --faces ./test-faces --styles pompadour,low-fade,goatee
GEMINI_API_KEY=... node tools/eval.mjs --faces ./test-faces --styles pompadour,low-fade,goatee --no-plan --out eval-noplan
```

Change a prompt in `js/prompts.js`, run it again, and compare the averages. Use photos of
people who agreed to it.

## Files

| Path | What it is |
|---|---|
| `index.html`, `css/app.css` | The four screens and the components (black stadiums, gray cards, black and white) |
| `manifest.webmanifest`, `icons/`, `sw.js` | Add to home screen: name, icons, offline app files |
| `js/app.js` | Screens, camera, picking, the turnable result, settings |
| `js/prompts.js` | Every prompt and JSON schema (plan, draw, check, side and back views) |
| `js/pipeline.js` | The try-on steps: plan, draw, check, redraw once, cache |
| `js/gemini.js` | Gemini calls: image edits and JSON answers, retries, model fallback, model discovery |
| `js/facelock.js` | The face lock: alignment, the "allowed to change" mask, colour match, local photo check |
| `js/vision.js` | On-device MediaPipe face landmarks and hair segmentation, loaded on demand |
| `js/face3d.js` | The turning 3D face dots on the photo screen while there is no photo yet |
| `js/styles.js` | The styles with their photo links and Gemini descriptions (generated) |
| `credits.html` | Photographer and license for every photo (also linked from Staff settings) |
| `tools/` | Scripts used to find, pick and build the reference photos |

## The reference photos

All of them are real photos from [Unsplash](https://unsplash.com), free to use under the
[Unsplash License](https://unsplash.com/license), including commercially. Each one was
picked by hand from the search results for its style. As the Unsplash API terms require,
the app loads them straight from Unsplash's image servers (cropped around the face) rather
than copying them, and every photographer is credited in `credits.html`. So the app needs an
internet connection, which it already does for Gemini.

The tools can also use Wikimedia Commons or Openverse photos (those are cropped into
`assets/styles/`), but for these styles their results were much weaker.

To swap a photo (you need a free Unsplash Access Key only for this, not for the app):

```sh
cd haircut-studio/tools
export UNSPLASH_KEY=...                                  # unsplash.com/developers -> Your apps
python3 find_unsplash.py /tmp/cands <style-id>           # search; query from unsplash_queries.json
MAX=16 TW=160 python3 make_sheets.py /tmp/cands 8 4 <style-id>   # numbered sheet in /tmp/cands/sheets
# set "<style-id>": "u7" in picks.json (or "other-style:u7" to borrow another style's photo,
# or ["u7", "focalpoint&fp-y=.3"] to change the crop)
python3 build_assets.py /tmp/cands                       # rebuilds js/styles.js and credits.html
```

The style names and the description sent to Gemini live in `tools/styles.json` and
`tools/descriptions.json`.
