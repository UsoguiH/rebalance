# Family tree

Open `index.html` in a browser. It is fully self-contained (one file). Edit `dev.html` + `app.js` + `style.css` + `data.js`, then run `python3 bundle.py` to rebuild it. It is the traced illustration,
now editable. Everything is saved in the browser automatically.

| Tool | What it does |
|---|---|
| الأسماء / Names | Tap any circle or trunk plaque and type. Arabic and English both work. |
| دائرة / Circle | Tap anywhere: inside the canopy, on a branch, or out in the open (a twig grows out to reach it). |
| غصن / Branch | Tap anywhere: a new branch grows there with leaves along it and a circle at its tip. |
| ورقة / Leaf | Tap anywhere: a leaf grows on a short stem, or on a thin twig if the spot is in the open. Tap a circle: the leaf grows out of that circle, on the side you tapped. |
| حذف / Delete | Tap a leaf, a circle or any branch. A branch goes with everything that grows on it. Hovering shows in red what will go. The trunk cannot be deleted. |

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

Items go exactly where you tap. Only if that exact spot is physically taken does `app.js`
look a little further, at most about one circle's width away (42 drawing units). It only
attaches the item to the nearest branch, never to a different branch further away. If the
spot is crowded, the tree grows rather than putting the item somewhere else. It tries every
way to attach the item: on that branch's wood, or via a new twig routed so it never crosses
other wood. For each option it bisects for the smallest `g` at which a disc
model of the new pieces clears every leaf, circle, plaque and branch, then checks the result
pixel by pixel. It picks the cheapest option, weighing growth against distance from the tap.
The whole tree then grows to that size with a rustle, keeping the tapped spot under the
finger, and the new item sprouts.

Trees saved by an earlier version, in which a twig could replace fringe leaves, are repaired
on load: those leaves come back, and the twig is grown again around them.

Undo shrinks the tree back.

## Leaves of a circle

A circle is a parent, and its leaves are its children. There are two ways to give a circle leaves,
as many as you like:

- in ورقة / Leaf mode, tap the circle on the side where the leaf should grow (tap its middle and
  it picks the freest side);
- in Names mode, tap the circle and press «أضف ورقة / Add a leaf» in its card. The card stays
  open, so you can press it again and again.

Each leaf grows on its own little stem straight out of the circle. It may lie in front of a branch,
like leaves on a real tree, but never on another leaf or circle. Where it is crowded,
the leaves around turn a little, the stem gets longer, or the new leaf is a little smaller. Only
if none of that is enough does the tree grow. Deleting a circle also deletes the leaves growing
out of it.

## Deleting

Deleting never resizes or reshapes anything else. A leaf or circle is simply taken away.
For a branch, the wood is walked outwards from the foot of the trunk, and the part beyond
the tapped point is masked out: everything on it falls away with its leaves, circles and
any twigs added to it. The rest of the tree stays pixel for pixel where it was. Deletions
are saved, and undo puts everything back.

`tree.svg` is the static recreation; `data.js` is the same drawing as structured data.
