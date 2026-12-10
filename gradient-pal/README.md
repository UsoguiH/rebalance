# Character rig test

A rig for the gradient character (the crested head with one eye and a round chin), to test him as
an agent with emotions. Open `index.html` in a browser.

The parts are traced from the drawing (`parts.json`, image coordinates): the head with its crest,
the jaw (the round chin, its top edge the lip line), the inner lip (the darker crescent) and the
eye. The rig moves those parts; it does not redraw them. One gradient (sampled from the drawing)
fills both head and jaw, so they stay seamless.

- **Jumping entry** (plays when the page opens, and from its button): Buddy's own entrance, the
  same captured arrival sample for sample (`arrive.json`, exported from `buddy/motion.js`). He
  swoops in from off-screen at the top right, big and stretched along his direction of travel
  (split across it and the halves pulled apart, as Buddy stretches), dips across, hovers, drops
  stretched and lands with a little bounce, his eye rolling round with him like Buddy's face. One
  radius of the path is one of his radii, narrowed only where a small screen has no room for
  the swing or the dip.
- **Idle**: breathing, a slow sway, the crest stirring, blinks; his eye follows your pointer. Tap
  him for a squish and a blink.
- **Talking**: a speech bubble types his words one sentence at a time while his jaw drops with
  each syllable (dark mouth and tongue inside), head bobs on stressed syllables, squints on the
  beats, and a ^ smile at the end.
- **Thinking**: he looks up and away and leans back, the crest ripples slowly, three thought dots
  float up, his mouth works a little; then it clicks: his eye pops, the dots burst into a sparkle,
  a hop and a grin.
- **Happy**: crouch, a big jump with a ^ eye and wide-open mouth, crest flapping, confetti; a
  squashy landing and a happy wiggle.

Edit `template.html` and run `python3 build.py` to rebuild `index.html` (it inlines `parts.json` and
`arrive.json`).
