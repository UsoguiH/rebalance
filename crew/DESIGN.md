# Crew design

This file describes how Crew looks and feels, so new screens match the ones that exist. All values come from `public/styles.css` and `public/app.js`. If you change a value there, update it here too.

When something isn't covered here, copy the closest existing screen rather than inventing a new style.

---

## 1. What the owner wants (read first)

These come from the owner's own feedback while Crew was built. They override general taste.

1. **Few choices on screen (Hick's law).** Show the 1 to 4 things people use most. Put the rest behind **+**, **⋯** or a small link. A quick-pick list has at most 4 items.
2. **Less is more in the message box.** The composer holds only these:
   - **+**
   - the text
   - **To (member)**
   - the folder chip
   - mic/send

   Everything else lives in the **+** menu: Upload, Commands, Hand to a member, Thread, Plan first, Safety mode, Canvas and Rewind. A chip only appears when something is on and matters, such as Canvas on or Bypass (red). There is no hint text under the box.
3. **The folder comes first.** Claude Code works per folder, so choose the folder before starting a chat or sessions.
   - A new chat opens a sheet with a big **Browse folders…** button.
   - Launch lists Folder first, then How many, then Member.
   - The gray folder chip in the composer opens the computer's own folder window (File Explorer or Finder) in one click.
4. **Big targets for frequent actions.** The thing people click all day is large: Browse folders is about 96px tall, and folder rows are 48–54px.
5. **Grey surfaces, no borders on big buttons.** Prefer soft grey fills (`#2a2a2a` → `#323232` on hover) over outlines and colored gradients. Blue is reserved for links, focus, the send button, and the selected state in a few places.
6. **Calm, not busy.** One bright button per sheet (the white primary). Everything else is grey.
7. **When changing a screen the owner liked, keep it as it was.** Only change what was asked. "Make it like before exactly" happened once. Don't redesign by accident.
8. **Phone and computer both matter.** Every change must work at 390px wide and at 1440px wide.
9. **Arabic is a first-class language.** Every screen must handle right-to-left text (see §9).

---

## 2. Colors

Dark only (`color-scheme: dark`). The tokens are on `:root` in `styles.css`.

### Surfaces (darkest to lightest)

| Token / value | Use |
|---|---|
| `#101010` | page behind the app (`html, body`) |
| `--app` `#141414` | app background, rail, side list |
| `--main` `#1a1a1a` | the main view card (chat) |
| `#1c1c1c` | modals and sheets |
| `#1e1f20` | message box (`.gbox`); `#232425` when focused |
| `--raised` `#222222` | raised controls, menus are `#232323` |
| `#262626` | selected row in a list (neutral) |
| `--raised-2` `#292929` / `#2a2a2a` | buttons (`.btn`), big grey cards (Browse folders), toasts |
| `#323232` / `#333` | hover on those |
| `#3a3a3a` | icon tile inside a grey card (`#444` on hover) |
| `--hover` `#1f1f1f` | hover on rows in the side list |

### Lines (use sparingly)

| Token | Value |
|---|---|
| `--line` | `#222222` |
| `--line-2` | `#2c2c2c` |
| modal border | `#2c2c2c` |
| menu border | `#323232` |

### Text

| Token | Value | Use |
|---|---|---|
| `--text` | `#ececec` | main text |
| `--text-2` | `#b9b9b9` | secondary text |
| `--muted` | `#8a8a8a` | captions |
| `--faint` | `#5c5c5c` | disabled, timestamps |
| — | `#9aa0a6` | placeholder in the message box |
| — | `#e3e3e3` | text in the message box |

### Accents

| Token | Value | Use |
|---|---|---|
| `--link` | `#8ea6f3` | links, crumbs, checks in menus |
| `--accent` | `#6c7db5` | active tab border |
| `--active-row` | `#292f45` | active channel in the side list |
| `--active-icon` | `#9fb2e4` | its icon |
| — | `#2e3446` | hover in menus |
| `--badge` | `#6b7cf0` | unread counts |
| send button | `#1f3b9b` | hover `#2a4bb8` |
| `--bubble` | `#272b36` | your own messages, with text `--bubble-text` `#d6d9e0` |
| focus ring | `#8ea6f3` | 2px outline, offset 1–2px |

### Status

| Token | Value | Use |
|---|---|---|
| `--green` | `#5fc48a` | available, done, live |
| `--red` | `#f0716a` | errors, danger. Danger text is `#f19a94`; the Bypass chip has text `#ffb4ae` on `rgba(240,113,106,.12)` |
| `--amber` | `#e9b558` | waiting / needs you |
| `--new` | `#f2545b` | the "new messages" line |

### Member colors (`AGENT_COLORS`)

`#e06c47` `#6c8cf0` `#5bb98c` `#e57fbf` `#e8b850` `#a98af0` `#f0a060` `#4fb6c9` `#d95f5f` `#8a8a8a`

### Workspace colors (`WS_COLORS`)

`#e06c47` `#c94f87` `#8a5cf0` `#4f8de0` `#3fae7a` `#d9a23a` `#5a5a5a`

### Category pills (`CAT`: pill background, then text color)

| Name | Background | Text |
|---|---|---|
| blue | `#94b3f3` | `#1b2a4e` |
| purple | `#bc8cf2` | `#2c1748` |
| pink | `#f092c7` | `#4a1532` |
| green | `#91c698` | `#173a1d` |
| yellow | `#f2c86a` | `#4a3510` |
| orange | `#f3b07a` | `#4a2810` |
| red | `#f28b82` | `#4a1512` |
| teal | `#7fd1c7` | `#11403a` |
| gray | `#a6a6a6` | `#262626` |

---

## 3. Type

**Fonts**

- `--sans`: **Inter**, then **IBM Plex Sans Arabic** for Arabic, then system fonts.
- `--mono`: **JetBrains Mono** (paths, code, commands).
- All three load from Google Fonts in `index.html`.
- Inter uses `font-feature-settings: 'cv11', 'ss01'` and antialiased smoothing.

**Size scale.** `1rem` is 16px. Use rem in CSS. The common sizes:

| rem | px | Use |
|---|---|---|
| 0.6875 | 11 | tiny labels under segment buttons |
| 0.75 | 12 | captions, badges, section labels ("Recent"), status pill |
| 0.8125 | 13 | menus, buttons (`.btn`), tabs, toasts, paths next to names |
| 0.875 | 14 | body default (`body`), side list, chips in the composer |
| 0.9375 | 15 | list rows in sheets (folder rows), breadcrumb |
| 1 | 16 | message box text, phone inputs (never below 16 on phone inputs: iOS zooms) |
| 1.0625 | 17 | empty-state titles, workspace initials |
| 1.1875–1.25 | 19–20 | sheet titles (`.modal.fs h2` is 1.25rem) |
| clamp(28px, 7vw, 38px) | 28–38 | the greeting on an empty chat (`.g-hello`, weight 400) |

**Chat text size is a setting.** Choices are Small 14, Default 15 and Large 16. It is stored as `crew:textSize` and drives `--chat-fs` on `.app`. Everything in the chat is relative to it:

| Element | Size |
|---|---|
| messages and your bubbles | `--chat-fs` |
| member name in "Worked for…" | `--chat-fs` |
| "Worked for…", steps, tables | `--chat-fs − 1px` |
| code, commands, date line | `--chat-fs − 2px` |
| h1 | `+3px` |
| h2–h4 | `+1px` |
| message box | `+2px` |

Grid panes ignore it and stay compact. Ctrl + / Ctrl − / Ctrl 0 change it.

**Weights.** 400 normal, 500 for buttons and chips, 600 for titles, names and the primary button. Avoid 700 except in tiny avatars.

**Letter spacing.** Slightly tight on titles (`-.2px`) and on the greeting (`-.8px`).

**Line height.** 1.5–1.65 for reading text, 1.1 inside compact buttons.

---

## 4. Shape, space, depth, motion

**Corner radius:**

| Element | Radius |
|---|---|
| small icon button | 8px |
| side-list rows, tabs, `.btn` | 9–10px |
| menus | 12px |
| folder / list rows in sheets | 12px |
| main view card | 14px |
| rail tiles | 14–16px |
| modals | 18px |
| Grid panes | 18px |
| big grey cards (Browse folders) | 22px |
| pills and chips | fully round (`height / 2`): composer chips are 40px tall with radius 20px |
| sheet action buttons | 44px tall, radius 22px |
| message box | 32px |
| round buttons (send, mic, +) | 50% |

**Spacing.** Base step is 4px. Common gaps are 4, 6, 8, 10, 12, 16 and 18px. Modal padding is 22–26px. Phone side gutter is 16px.

**Sizes to remember:**

| Thing | Size |
|---|---|
| rail | 68px wide |
| side list | 260px wide (240 under 1100px) |
| right panel | 440px wide (360 under 1100px) |
| user bar | 58px tall |
| chat header | 50px tall |
| chat column | max 720px (1040 when the side panel is hidden) |
| message box | max 780px (1080 when the side panel is hidden) |
| tap target | at least 44×44 on a phone |

**Shadows.** Use shadows only on things that float:

- menus: `0 18px 50px rgba(0,0,0,.55)`
- modals: `0 30px 80px rgba(0,0,0,.6)`
- toasts: `0 10px 30px rgba(0,0,0,.5)`
- message box: `0 2px 8px -2px rgba(0,0,0,.16)`

The modal backdrop is `rgba(0,0,0,.55)`.

**Motion:**

- `--ease-out: cubic-bezier(.2,.8,.2,1)` for moves and resizes.
- `--ease-spring: cubic-bezier(.34,1.56,.64,1)` for small pops (send button, badges).
- Durations are 120–320ms.
- Hover color changes take `.12s–.15s`.
- Modals pop in (`scale(.97)` → 1, .14s).
- Phone sheets slide up from the bottom and slide down to close (.24s).
- Respect `prefers-reduced-motion: reduce` and turn transitions off.

---

## 5. Layout

**Computer** (`.app` is a CSS grid):

- Areas: `rail | side | main | panel`.
- Row 2 under rail+side is the user bar.
- The main view is a rounded card (`.view`, `#1a1a1a`, 1px `#1e1e1e` border, radius 14) on the darker app background.
- The right panel (Files, Changes, Terminal, Browser, Canvas) opens beside it.

**Side panel can hide.** The button is at the top of the rail, or Ctrl B.

- Hidden is stored as `crew:sideOff` and adds `.app.side-off`.
- The chat column widens.
- The rail spans full height and the user bar hides.
- Phones are not affected.

**Grid view.** Several session panes side by side:

- each pane `.gp`: `#1a1a1b`, 1px `#242527` border, radius 18;
- the focused pane gets a soft ring in its member's color;
- one "Message all" bar sits at the bottom.

**Breakpoints:**

| Width | What changes |
|---|---|
| ≤ 1100px | narrower side list and panel |
| ≤ 900px | panel takes the screen, `.wide-only` items hide |
| ≤ 640px | phone layout (`.app.is-phone`) |

**Phone** (≤ 640px):

- bottom tab bar (the workspace, Messages, Activity, You), 60px plus the safe area;
- a 72px rail plus a rounded channel sheet on Home;
- the chat is full screen, with a back button;
- modals become **bottom sheets** with a grab handle, full width;
- action buttons stretch, with the primary one taking the most room.

---

## 6. Components

Reuse these classes. Don't make near-copies.

**Buttons**

- `.btn`: 36px tall, radius 10, `#2a2a2a`, text 13px/500. Hover `#333`.
- `.btn.primary`: `#ececec` with dark text `#141414`. Hover `#fff`. Use one per sheet. Its label names the result, e.g. **"Start chat in Acme"** or **"Use web-app"**, not "OK".
- `.btn.danger`: transparent with `#f19a94` text, pushed left.
- In sheets, action buttons are 44px tall and pill-shaped. Order is **Cancel**, then the primary, aligned right.
- `.icon-btn`: 30×30, radius 8, icon `#a9a9a9`. Hover is `--hover` background and `#eee` icon.

**Chips in the composer (`.gpick`)**

- 40px tall, pill-shaped, no background until hover (`rgba(255,255,255,.08)`).
- Text `#c4c7c5`, 14px/500, icon 15px.
- The folder chip shows only the folder's name (gray) and opens the folder window.

**Message box (`.gbox`)**

- `#1e1f20`, radius 32, no border; focus → `#232425`.
- Row order: **+** · text · `To 🟠 Ops ▾` · `📁 Acme` · mic/send.
- Send is a 40px blue circle (`#1f3b9b`) that appears when there's text. Mic shows when the box is empty.

**Menus (`.menu`)**

- `#232323`, 1px `#323232`, radius 12, padding 5.
- Items are 13px with a 16px icon, and an optional gray hint on the right.
- Hover is `#2e3446`. A check marks the current choice. Danger items are `#f19a94`.
- Separators are 1px `#303030`.

**Modals and sheets (`.modal`)**

- `#1c1c1c`, 1px `#2c2c2c`, radius 18, padding 22, width 460–560.
- Title is 19–20px/600, then a one-line gray subtitle (`.fp-sub`, 14px `#8a8a8a`).
- On a phone they become bottom sheets.
- Esc and a click outside both close them.

**Fields (`.field`)**

- Label 12px/500 `#9b9b9b`.
- Input `#141414`, 1px `#2d2d2d`, radius 10, padding 9×11. Focus border `#4b5a8c`.
- Path inputs use mono and `dir="ltr"`.

**Big grey card (the Browse folders pattern, `.fs-browse`).** Use it for the one action that matters most on a sheet.

- Full width, about 96px tall, `#2a2a2a`, **no border**, radius 22, padding 16–18.
- Hover is `#323232`; pressed is `scale(.99)`.
- Left: a 60px icon tile (`#3a3a3a`, radius 18, 30px icon in `#f0f0f0`).
- Middle: a 19px/600 title and a 14px `#9a9a9a` subtitle. Keep the subtitle short enough for one line.
- Right: a chevron in `#8a8a8a`.

**List rows in sheets (`.fs-row`, `.fp-row`)**

- 48–54px tall, radius 12, icon 17–19px, name 15px.
- An optional gray detail sits on the right, e.g. the path in mono-ish `#777` 13px, `dir="ltr"`.
- Hover is `#242424`.
- Selected is `#262626` with a white check icon and weight 500. Use neutral grey, not blue.
- The whole row is one button. Don't put extra buttons inside rows.

**Segmented choice (`.ts-seg`, Text size)**

- 3 equal buttons, 44px tall, inside a `#141414` track with 4px padding and radius 14.
- Selected is `#2b3a5c` with a `#a8c7fa` hint.
- It is a `role="radiogroup"`.

**Side list**

- Channel rows (`.chan`) are 34px, radius 10, text `--text-2`. Hover `--hover`. Active is `--active-row` with an `--active-icon` icon.
- Categories are colored **pills** (`.cat-pill`, 21px, radius 6) from the `CAT` palette.
- Each channel has its own solid icon.

**Tabs (`.tab`)**

- 30px, radius 9, `#232323`, text `#9d9d9d` 13px.
- The active tab is `#262626` with a 1.5px `--accent` border.
- **+** after the tabs opens the New chat sheet, folder first.

**Home.** Home has the summary line, the task box, and at most three sections: Needs you (≤ 3), Members (tiles) and Claude sessions (first 6, then Show all).

- Member tiles (`.hm-tile`) are `#1f1f1f`, radius 18, no border, `#2a2a2a` on hover. Each tile has a 40px avatar, the name in the member's color, and one grey status line.
- Session rows (`.hm-row`) are 60px, with no fill until hover (`#222`). Working sessions come first with a green breathing dot.
- Don't add more sections. Put extra things on their own page.

**Status pill.** 24px, radius 12, `#2f2f2f`, 12px text, with a 7px dot: green for available, the member's color and breathing while working. The working text shimmers.

**Toasts.**

- Bottom center, `#2a2a2a`, 1px `#383838`, radius 11, 13px text.
- Phone notifications are a dark pill with an avatar and one action ("Review", "View").

**Avatars.** Members are drawn by **Bloub** (`<crew-bloub>`, `vendor/bloub.js`, MIT): a colored shape with eyes, animated when working. Use member colors from `AGENT_COLORS`. Workspaces are 50px rounded squares (radius 16) with initials.

**Icons.**

- One **solid** style everywhere, on a 24px grid (`public/icons.js`).
- They come from Jiggicons (free; not for logos or redistribution) plus Crew's own drawings in the same style.
- Call `icon(name, size)`.
- Don't mix in outline icon sets.
- Common sizes: 14–17 in chips, menus and rows; 19–23 in the rail; 30 inside big cards.

---

## 7. Writing on screen

- Plain words, short sentences. Say what happens, e.g. "Members propose a plan and change nothing".
- Button labels say the result and name the thing: "Start chat in Acme", "Use web-app", "Launch 5", "Change folder".
- No jargon on screen. Say "folder", not "cwd". Say "session", not "process".
- Questions before risky actions explain the effect first and name the action on the button, e.g. "Turn on Bypass".
- Sentence case everywhere. No ALL CAPS and no exclamation marks.

---

## 8. Behavior rules

- **Fast paths.** The likely choice is already selected (the current folder; the last member), so one click or Enter finishes.
- **Remember choices** in `localStorage` (via `store`):
  - `crew:textSize`
  - `crew:sideOff`
  - `crew:launchN`
  - the last view, channel and thread
- **Keyboard:**
  - Ctrl K jump
  - Ctrl B side panel
  - Ctrl + / − / 0 text size
  - Ctrl ` terminal
  - Ctrl Shift D changes
  - Ctrl Shift P pins
  - Esc stops a member or closes a sheet
  - ? or Ctrl / shows the list

  Add new shortcuts to `shortcutsSheet()`.
- **Folder window.** The native folder dialog only opens for requests from the same computer (`localhost`). Phones and remote access get Crew's own folder browser.
- **Errors.** Keep the sheet open and show the reason in a toast. Never lose what the user typed.

---

## 9. Arabic and right-to-left

- User text gets `dir="auto"`. Paths and code get `dir="ltr"`.
- Use logical properties (`text-align: start`, `margin-inline-*`) for new CSS.
- IBM Plex Sans Arabic is in both font stacks. Don't remove it.
- Mentions, lists, quotes and tables must line up right-to-left in an Arabic reply. Check the `خطة-الإطلاق` channel in the preview.
- Shortcuts must work on an Arabic keyboard: match on `e.code`, not just `e.key` (see `keyIs`).

---

## 10. Accessibility

- A visible focus ring on everything: `2px solid #8ea6f3`.
- Real buttons (`<button>`) with `aria-label` when there's no text.
- Use `role="radiogroup"` / `radio` / `aria-checked` for choices.
- Tap targets are at least 44px on a phone.
- Text contrast is at least 4.5:1 for body text. The greys above were chosen for this, so don't go darker than `#8a8a8a` for anything people need to read.
- Respect reduced motion.

---

## 11. Checking your work

1. Look at the screen at **1440×900** and on a phone at **390×844**.
2. Check an **Arabic** channel.
3. Check **Small 14** and **Large 16** text sizes.
4. Check with the side panel **hidden** and **shown**.
5. Make sure the browser console shows no errors.
6. Compare with the screens in the preview artifact. When in doubt, match them.
