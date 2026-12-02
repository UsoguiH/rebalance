# Family tree

Open `index.html` in a browser. It is fully self-contained (one file). Edit `dev.html` + `app.js` + `style.css` + `data.js`, then run `python3 bundle.py` to rebuild it. It is the traced illustration,
now editable. Everything is saved in the browser automatically.

| Tool | What it does |
|---|---|
| الأسماء / Names | Tap any circle or trunk plaque and type. Arabic and English both work. |
| دائرة / Circle | Tap anywhere: inside the canopy, on a branch, or out in the open (a twig grows out to reach it). |
| غصن / Branch | Tap anywhere: a new branch grows there with leaves along it and a circle at its tip. |
| ورقة / Leaf | Tap anywhere: a leaf grows on a short stem, or on a thin twig if the spot is in the open. |

There is no limit. With a mouse, hovering shows a ghost of where the item will go and whether
the tree needs to grow. Undo / redo (Ctrl+Z, Ctrl+Shift+Z), pinch or scroll to zoom, drag to pan.

## How the tree grows instead of colliding

All geometry is stored at the original size. The tree has one growth factor `g`, scaled
around the foot of the trunk:

- wood (branches and plaques) scales by `g`, so branches get longer and thicker;
- leaves scale by `g^0.62`;
- circles scale by `g^0.42`.

Because things grow more slowly than the space between them, every gap in the tree widens
as `g` rises, while the silhouette keeps its shape.

Nothing already on the tree is ever removed or hidden: no leaf, circle or branch, since
every person and every leaf will keep getting children. When a new twig has to cross leaves,
those leaves turn aside on their stems (up to 40°). If there is no room for that, a leaf moves
onto the new twig and keeps its own shape and colour. Deleting that twig puts the leaf back.

For each tap, `app.js` looks for a placement in rings of up to 80 screen pixels around the
finger. It tries every way to attach the item: on the wood, or via a new twig routed so it
never crosses other wood. For each option it bisects for the smallest `g` at which a disc
model of the new pieces clears every leaf, circle, plaque and branch, then checks the result
pixel by pixel. It picks the cheapest option, weighing growth against distance from the tap.
The whole tree then grows to that size with a rustle, keeping the tapped spot under the
finger, and the new item sprouts.

Trees saved by an earlier version, in which a twig could replace fringe leaves, are repaired
on load: those leaves come back, and the twig is grown again around them.

Undo shrinks the tree back.

`tree.svg` is the static recreation; `data.js` is the same drawing as structured data.
