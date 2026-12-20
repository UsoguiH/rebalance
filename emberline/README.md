# Emberline

Emberline is a design and build studio site. It is scroll driven. The hero has the animated blue wave and the Ask AI chat. Scrolling plays the transition frame by frame with the page, both ways: the wave rises and turns into a wireframe phone, the first app screen fills in from the bottom, the screen switches to the running app, and the phone pulls back into a card on the light page. Nothing plays on its own. Phones get the full-screen mobile layout, and wider screens get the web layout. The layout follows rotation.

The site is static HTML, CSS and JavaScript in `site/`, with no build step and no dependencies.

## Run it

Use Node.js 20 or later.

```sh
npm start
```

Open http://127.0.0.1:8080/. To try it on a phone, open the computer's LAN address on the same trusted network, with the server bound to that interface (`HOST=0.0.0.0 npm start`).

## Deploy

Upload the contents of `site/` to any static host, such as Vercel, Netlify, Cloudflare Pages, GitHub Pages or S3. `index.html` is the entry page. The page needs these files:

| Path | Purpose |
| --- | --- |
| `index.html` | Markup, styles and script order |
| `*.js` | Hero, chat, Ask AI character and the scroll player |
| `sequence-data.js` | Which image each film frame uses, per layout |
| `seq/web/`, `seq/mobile/` | The transition, one WebP image per frame (about 5 MB and 7 MB) |
| `art/` | Fonts, hero backgrounds and service illustrations |

Each visitor downloads only the frames of their layout. The frames download in film order as soon as the page opens. While the visitor reads the hero, the first part of the transition is already loading. Serve `seq/` with long cache headers, because the files only change when you regenerate them.

These files are only needed to regenerate frames, so you can leave them out of a deployment: `art/lines.gz`, `art/light.webp`, `art/sky.webp`, `art/app-home.png`, `art/screen-*.png` and `motion.json`.

## How the scroll works

| Area | Source |
| --- | --- |
| Scroll track, layout choice, hero and chat wiring | `site/player.js`, `#track` in `site/index.html` |
| Frame loading, decoding and drawing | `site/sequence.js` |
| Scroll length | `#track` height in `site/index.html`. The track is one screen plus 260% of the screen height. |
| Where the transition starts | `START` in `site/player.js`. Frame 72 is where the wave begins to rise. Before it, `idle.js` draws the hero live. |
| Chat, answers, prices, cards | `site/chat.js`, `site/answers.js`, `site/collection.js` |
| Ask AI character | `site/orb.js`, `site/mascot.js`, `site/reactions.js` |

The assistant uses local keyword matching and example prices. Booking, AI inference and checkout have no connected backend.

## Change the transition

The frames are rendered from the original canvas animation (`renderer.js`, `portrait.js`, `handset.js`, `launch.js` and the files they use). After you change the animation, regenerate the frames:

```sh
npm start                      # terminal 1
DUMPDIR=build/frames-web    npm run export:web      # terminal 2
DUMPDIR=build/frames-mobile npm run export:mobile
python3 tools/frames.py build/frames-web build/frames-mobile   # needs: pip install pillow
```

`?manual&mobile` or `?manual&web` shows the live canvas animation, which is the version the exporter captures.

The app screens in the transition are drawn by `site/finale.js` from the layers in `art/screen-*.png`. Those layers are rendered from `tools/screens.html`: edit that page, then run `node tools/screens.cjs` (with the local server running) and regenerate the frames. The film has 306 frames.

## Build and test

- `npm run build` creates `build/Emberline.html`, one offline file with everything embedded, for previews. `npm run build:phone` creates a smaller file with only the phone layout.
- `npm test` checks the phone and desktop layouts: the hero, Ask AI, the scroll lock while the chat is open, and the frames following the scroll both ways. It needs `npm ci`. Set `CHROMIUM` to an installed Chromium, or run `npx playwright install chromium`.

See [Interaction and rendering notes](docs/INTERACTIONS.md) for detailed controls and Blender instructions. [Artwork credits](SOURCES.md) lists sources and licensing notes. Read the credits before a commercial release: the hero lighting and wireframe data were sampled from a third-party design reel.
