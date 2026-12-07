# Crew

Crew is a Discord-style web app in which every member is a real Claude Code session. It has no dependencies: `server.js` runs on Node ≥ 18, and the front end is `public/` (plain JS + CSS).

- Run: `npm start`, then open http://localhost:4545 (set `PORT` to change it).
- Run without Claude Code: `npm run demo`.

## Before any UI change

Read **DESIGN.md** in this folder and follow it. It lists:

- the owner's preferences;
- the colors, type and sizes;
- the components to reuse;
- the phone and Arabic rules.

New screens must look like the existing ones. When unsure, copy the closest existing screen. Don't invent a new style.

You may improve the design. When you do, keep it consistent and update DESIGN.md in the same change.

## Where things are

- `server.js`: the API, Claude Code sessions (`claude -p --output-format stream-json`), the folder per chat, and the native folder window (`/api/dirs/native`).
- `public/app.js`: all screens. It renders strings into `#rail`, `#sidebar`, `#main`, `#panel` and `#userbar`.
- `public/styles.css`: all styles. Tokens are at the top.
- `public/icons.js`: solid icons. Use `icon(name, size)`.
- `public/bloub-avatar.js`: member avatars.
- `README.md`: what each feature does.
