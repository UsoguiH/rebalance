# شجرة العائلة — interactive family tree

Your tree picture stays exactly as drawn. Clickable name slots sit on top of its medallions and trunk plaques.

**Use it:** open `family-tree.html` in any browser. It's a single file that works fully offline.

- Tap a circle → write the name, then "اختر من الشجرة" and tap the father's circle (or a trunk plaque).
- The trunk plaques are the ancestor chain: bottom = oldest, top = nearest.
- Selecting someone highlights their line down to the trunk and shows the full nasab (فلان بن فلان …).
- Search, zoom (wheel / pinch / + −), save as PNG (3× resolution), print.
- Data autosaves in the browser. Use "حفظ ملف" / "فتح ملف" to back it up or move it to another device.
- "تعديل الدوائر": drag a circle to move it, tap an empty spot to add one, or delete, recolor or resize the selected one.

## Files
- `assets/tree.png` — the picture
- `js/slots.js` — medallion positions found automatically by `tools/detect.py`
- `index.html`, `css/app.css`, `js/app.js` — the app
- `tools/build.py` — packs everything into `family-tree.html`

Re-detect after changing the picture:
`python3 tools/detect.py assets/tree.png preview.png js/slots.js && python3 tools/build.py`
(needs `pip install opencv-python-headless`)

## The exact tree, with growing branches — `family-tree-exact.html`
Your picture traced into code (`tools/vectorize.py` → `js/tree-exact.js`): every branch and twig
keeps its own outline (length, width, curve), every leaf its own shape and colour, every circle its
exact place. Checked against the picture: average difference 7 / 255 per pixel.

- Tap a circle: name, dates, notes, father, children, full nasab. The four trunk plaques are the founder
  (top) and his forefathers.
- **＋ إضافة ابن / ابنة** — uses the child's empty circle in the drawing if there is one; otherwise a new
  branch grows. **🌱 أنبت غصناً جديداً** always grows a new branch.
- A new branch grows out of the father's circle into free space (inside the canopy if there is room,
  otherwise past its edge), with the measured thickness rule (6.5 px + 0.047 px per px still to come,
  tapering to a 4.5 px stem), a new circle in the next generation's colour, and new leaves on twigs.
  Old leaves in the way step aside; leaves never overlap (≥ 2.5 px apart, as in the picture).
- Everything is saved in the browser; "حفظ ملف" / "فتح ملف" moves it between devices.

Re-trace after changing the picture: `python3 tools/vectorize.py assets/reference-3.jpg js/tree-exact.js /tmp && python3 tools/build.py`
