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
