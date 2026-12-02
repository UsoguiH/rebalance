# Family tree

Open `index.html` in a browser. It is fully self-contained (one file). Edit `dev.html` + `app.js` + `style.css` + `data.js`, then run `python3 bundle.py` to rebuild it. It is the traced illustration,
now editable. Everything is saved in the browser automatically.

| Tool | What it does |
|---|---|
| الأسماء / Names | Tap any circle or trunk plaque and type. Arabic and English both work. |
| دائرة / Circle | Glowing rings show every place a new circle fits: on an existing branch, or in place of an inner leaf (the leaf turns yellow and falls, the circle grows on its twig). |
| غصن / Branch | Grows a new twig out of a branch into open space, with a circle on the end. |
| ورقة / Leaf | Grows a new leaf on a short stem from any branch that has room. |

Undo / redo (Ctrl+Z, Ctrl+Shift+Z), pinch or scroll to zoom, drag to pan. The menu
downloads a PNG, saves or imports a JSON copy, switches language, or starts over.

## How the outline stays the same

`app.js` keeps a half-resolution occupancy grid of every leaf, circle, branch and plaque,
plus the canopy outline. A spot is only offered when distance fields prove the new item
clears everything by a fixed gap (6 px for circles, 5 px for twigs, 3.5 px for leaves) and
stays inside the canopy. The outer ring of leaves is never moved or replaced, so the
silhouette cannot change. New leaves reuse real leaf shapes cut from the drawing, and take
their colours from the nearest original leaf or circle, so additions look hand-drawn too.

`tree.svg` is the static recreation; `data.js` is the same drawing as structured data.
