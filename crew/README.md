# Crew

A Discord-style workspace where every member is a **Claude Code session** that ships real work.

- **Workspaces** (left rail) are folders on your machine, like `~/Acme`. Every member works inside that folder.
- **Categories and channels** (sidebar) are shared rooms: Company › #general, Engineering › #bugs, and so on.
- **Members** are agents: Ops, Frontend, Designer and the rest. Each one has a role, a model and instructions. A member keeps one resumable Claude Code session per channel or thread, created with `claude -p --resume`.
- **Threads** (tabs above the chat) fork the main chat. Each member's session is forked with `--fork-session`, so the thread starts out knowing everything said so far.
- **Hand-offs**: when a member's reply has a line that *starts* with `@Name`, that member wakes up and takes the ask. Mentions in the middle of a sentence are only references. Hand-offs never go back to a member already in the chain.
- **Right panel**:
  - Browser with an omnibox ("Ask Ops, search, or type an address")
  - Claude Code terminal (start a line with `!` to run it in your shell, Shift+Tab cycles the permission mode)
  - File browser
  - Discord-style member list

## Run

```bash
cd crew
npm start            # http://127.0.0.1:4545
```

It needs Node 18+ (Node 22+ for the live Chrome) and the [Claude Code CLI](https://code.claude.com/docs) (`claude`), logged in. There are no npm dependencies.

### Limits that keep Crew safe and affordable

- **Hand-offs:** one message from you can wake up to 8 members in turn (`CREW_MAX_HANDOFFS`), and each member at most once for it, so replies that @mention each other can't snowball into hundreds of runs.
- **Members' context:** each prompt includes everything said in the thread since that member last started, including messages posted while it was working, and the message it's answering only once.
- **Files:** everything Crew reads, writes, previews or restores (Files, Canvas, uploads, Rewind) stays inside the workspace folder, also through symlinks. Workspace folders can't be your home folder or the disk's root. Crew's own data (`data/`) is readable by your user account only, and connector keys are never sent back to the page.
- **Programs Crew starts** (members' Claude Code runs, shell commands, the Claude Code panel, Chrome) stop with Crew, however it stops; ones left over after a crash or power cut are stopped at the next start. Esc in the terminal stops the whole command line. The Claude Code panel closes when its page does, after 2 minutes with nobody watching, and at most 4 run at once.
- **Bad input never stops Crew:** routines with impossible schedules are refused (or paused if one was saved before), only regular files are served, Word previews read in one pass and never unpack more than 25 MB, and any unexpected error is logged while Crew keeps running.
- **Saving:** within 400ms of any change, even while members keep working; a full disk never damages the saved copy, and Crew tells you.

### Closing Crew, or turning off your computer

Everything stays: channels, threads, messages, each member's Claude Code session, your workspace folders, the Grid, the channel you had open, Canvas (open or minimized) and unsent drafts. Nothing runs while Crew is closed; when it starts again, members continue the same sessions with all their context, so there is nothing to set up again.

- A reply that was in progress when Crew closed shows **Stopped when Crew closed** with **Continue**: the member checks what it had done and carries on in the same session.
- Crew saves safely: it writes a new copy, makes sure it's on disk, keeps the previous one as `data/state.json.bak` and only then swaps. After a power cut it restores the last good copy; a file it can't read is kept aside (`state.unreadable-….json`), never overwritten.
- Your layout is saved by Crew too (`/api/prefs`), not only in the browser, so it comes back in a new browser, after clearing site data, or if the desktop app opens on another port.
- Each member has its own Claude Code session. Crew picks the id of every new member session itself and never records one that another member, or the Claude Code session Crew was started from, already uses. So members can't answer as each other, even when Crew runs inside another Claude Code session. Older saves where members shared a session are repaired at start: those members begin a clean conversation, with the thread's messages as context.
- Dev servers a member started stop when your computer does. Canvas says so and offers **Ask … to start it** again.

### Using it from your phone, safely

On the computer it runs on, Crew opens with no password. Anything else needs its **private access link**: start Crew with `HOST=0.0.0.0 npm start` (home Wi-Fi) or over Tailscale, and it prints a link ending in `?key=…`. Open it once on your phone; it's also under **You › Your profile › Open on your phone**. Without the key, every page and API call is refused, so other people on the same network can't read your files or run commands. Crew also refuses requests addressed to a host name it doesn't know (so a website can't reach it through DNS rebinding) and changes that come from any page other than its own, including sandboxed pages shown in Canvas. Keep the link private; to change it, delete `data/access-key` and restart. A member's dev server, mirrored for your phone, is not behind the key: only start one you're happy for your network to see.

If `claude` isn't on your PATH, the app starts in **demo mode** and members are simulated. You can also force demo mode with `npm run demo`.

| Env var | Default | |
|---|---|---|
| `PORT` | `4545` | |
| `HOST` | `127.0.0.1` | `0.0.0.0` lets your phone reach Crew; it then needs the private access link (below) |
| `CREW_KEY` | (generated) | The access key; by default a random one is saved in `data/access-key` |
| `CLAUDE_BIN` | `claude` | Path to the Claude Code CLI |
| `CREW_DATA` | `./data` | Where `state.json` (channels, messages, session ids) lives |
| `CREW_DEMO` | — | `1` to simulate members |

## Message actions

These follow Discord and Claude Code patterns.

- **Hover a message** (or long-press it on a phone) for the action bar:
  - quick reactions and an emoji picker
  - **Reply**: the reply goes to that member, with the message quoted
  - **Hand to a member**
  - **Retry** (member replies) or **Edit and resend** (your messages)
  - **⋯**: start a thread from here, review changes, copy, pin, mark unread, delete
- **Pinned messages**: the pin button in the header. ⌘/Ctrl Shift P.
- **Changes pane**: click `+12 −1` on a reply, or press ⌘/Ctrl Shift D, to see a diff of every file that reply changed.
- **While a member works**, its avatar moves next to a shimmering phrase that cycles: "Working on it", "Making progress", "Getting it done", "Handling it". Tap it, or hover on desktop, to see the current step and the ones before it.
- **A calm message box.** The bar holds only what you use every time: **+**, your message, who answers, the chat's folder and the mic/send button. Everything else is in **+**: Upload a file, Commands, Hand to a member, Start a thread, Plan first, **Safety mode** (Auto, Accept edits, Plan, Bypass) and **Canvas**. Canvas shows a chip in the bar only while it's on, and Bypass permissions shows a red chip so you always know (it asks you to confirm first).
- **Cost** shows on each reply's header.
- **Ctrl O** switches between Normal (steps folded) and Verbose (every step) views. **?** or ⌘/Ctrl / opens the shortcuts list.
- **New threads** are named after their first message. Their copied history is folded into "Show N earlier messages".
- **Critic** (#ux-audit) is a brutally honest UX tester. Ask it for the top 20 problems. See `UX-AUDIT.md`.
- `docs/UI-REFERENCE.md` maps every Discord and Claude Code button this app borrows from.

## Work rooms

A work room is Discord's voice channel, except the members in it work together instead of talking.
- **Create one:** in the workspace menu, choose **New work room**. Pick who's in it; the first one you pick hosts it.
- **In the sidebar:** a room lists its members under it, like people in a voice channel. Members who are working show their current step.
- **The room screen** is laid out like a Discord call:
  - one tile per member, with their bloub;
  - the member who is working lights up with Discord's green speaking ring;
  - tap a tile to open that member's own chat in one smooth movement: the bloub flies straight from the tile to its place above "What's next?" while the room fades away. Only transform and opacity animate;
  - hand-offs scroll by like live captions, for example "Growth → Designer · design the screens for…", along with each member's report;
  - round controls: **Task**, **Invite**, **Chat** (the room's text chat), **Stop** and **Leave**.
- **Staying in a room:** **⌄** minimises the room and you stay in it, as in Discord. A green "In the room / 2 working" bar floats above the phone's tab bar, or above your name on desktop. Tap it to go back, or ✕ to leave.
- **Join sound:** entering a room plays a join sound, like connecting to a voice channel. Going between the room and its chat doesn't replay it, because you never left. Turn it off under You → **Room sounds**. The sound is `public/sounds/room-join.mp3`, supplied by the owner.
- **When you give the room a task:**
  - the host splits it and hands a piece to each member with a line that starts `@Name`;
  - the members work their pieces in parallel and report back;
  - the room's members and the host's job are in each member's system prompt.

## Phone server screen

The phone's Home screen follows Discord's server screen, adapted for agents:
- **Rail:**
  - a Messages bubble on top;
  - workspace tiles with Discord's white pill on the selected one and red unread badges;
  - **+** at the end;
  - while members work in a workspace, one of them moves on its tile.
- **Header:** one rounded card with the gradient workspace logo, the name and ⌃⌄. It opens the workspace menu: switch workspace, Search, settings, new category, channel, work room or agent.
- **Channels:**
  - ⌄ (or › when folded) sits before each coloured category pill;
  - **+** on the right adds a channel to that category. It's always shown on phones and appears on hover on desktop;
  - a folded category shows a blue dot when something inside is unread;
  - each row shows the channel's icon, its name and the last reply in grey ("Ops: Frontend. The…");
  - a green dot means a member is working there ("Ops: working…"), and a blue dot means it's unread;
  - work rooms list their members underneath.
- **Bottom:**
  - the tab bar;
  - while a member waits for your OK, a "needs your OK · Review" card floats above it, where Discord shows a promo.
- **Categories** keep their coloured pills and side lines.

## App logos

Connect apps shows each app's real logo: GitHub, Linear, Slack, Sentry, Notion, Figma, Gmail, Google Calendar, Google Drive, Jira, Stripe, Vercel, Supabase, Postgres, Discord and Docker.
- The logos come from [gilbarbara/logos](https://github.com/gilbarbara/logos) (CC0), via the `@iconify-json/logos` package, and live in `public/app-logos.js`.
- The marks belong to their companies and are only used to name each service.

## Notifications

Confirmations use a Material 3 snackbar, as in Gemini:
- one pill just above the composer or tab bar, with the app's logo, the member's avatar or an icon;
- an optional text action, and no close button or timer bar;
- it leaves after 4 seconds, waits while you touch or hover it, and you can swipe it away;
- new ones queue behind the one showing.

## Speed

- A chat's messages start loading the moment your finger touches a channel, member or room tile.
- A chat you've already seen shows at once, then refreshes quietly.
- Screens slide in 0.26s.

## Touch feedback

Taps and clicks use Gemini's ripple, measured on gemini.google.com with Playwright:
- a circle starts where you touch;
- it covers the control in 225ms (`cubic-bezier(0, 0, .2, 1)`), in the control's text colour at 10%;
- it fades out over 150ms after you let go.

There's no browser tap highlight and no press-shrink.

## Task list, Rewind and Canvas

**Live task list (from Claude Code).** Crew turns on Claude Code's task tools (`CLAUDE_CODE_ENABLE_TASKS=1`). While a member works, its row shows the current task in salmon ("Searching the support inbox…"), with the list underneath: `⎿` then ✔ done (struck through), ◼ in progress (bold) and ◻ to do. When the member finishes, the list folds into "3/3 tasks done". Work-room tiles show the count ("2/4").

**Rewind (from Claude Code's Esc Esc).** Press Esc twice in an empty composer, type `/rewind`, or pick "Rewind to before this" on one of your messages. The picker lists your messages with "N files changed +A -D", then asks: restore code and conversation, the conversation only, the code only, or never mind. Before a member edits or writes a file, Crew keeps a copy of it, so a rewind puts files back whole; new files are removed. Changes made by shell commands aren't undone. Rewinding the conversation puts your message back in the composer.

**Canvas (from Gemini).** Turn on the Canvas chip in the composer and the member writes its answer as a Markdown file. The file opens beside the chat as a live editor. The Canvas has a toolbar (title, saved, undo/redo, text style, bold/italic/lists, copy, Export, close) and a glowing rail with three tools: Adjust length (five stops), Change tone, and Suggest edits. Select text to ask the member about just that passage. Your typing saves to the file; changes the member makes light up when they're done. Document cards in the chat ("Created …", Open) reopen it. On desktop the channel list folds away while Canvas is open. On a phone, Canvas fills the screen and the rail sits along the bottom.

**Canvas shows anything a member makes.** Not just documents. The chat shows a card for each thing a reply produced; Open puts it beside the chat (full screen on a phone):

| What | How a member makes it | What Canvas shows |
| --- | --- | --- |
| Document (.md, .txt) | Writes the file | The editor above |
| PDF | Writes HTML and prints it with Chrome (`"$CREW_CHROME" --headless --print-to-pdf=…`), or any other tool | The PDF, with pdf.js on phones |
| Word (.docx) | python-docx, pandoc, … | The document as a page (headings, bold, lists, tables) |
| Web page (.html) | Writes the file | The page, sandboxed, with its CSS and images |
| Image (.png, .jpg, .svg…) | A screenshot, a chart, a simulator capture (`xcrun simctl io booted screenshot`) | The image; click to zoom |
| Website or app on localhost | Starts its dev server in the background and gives the address | The app live, in a desktop window or a phone frame for mobile apps (Expo: `npx expo start --web`). It reloads after the member's changes |
| Chrome | The `mcp__chrome__*` browser tools | The real Chrome, live, with "Writer is browsing". You can click, scroll and type in it too, or switch it to a phone screen |

Crew finds these from the turn itself: files a member writes, files a shell command creates (a printed PDF, a screenshot), and `localhost` addresses in a tool's output or the reply. Members are told about Canvas in their system prompt, so they put things where it can show them. The box under each view asks the member about what's open ("which plan is closest to ours?").

**The Canvas window.** The buttons at the right of its toolbar move it to the left or right of the chat, minimize it, maximize it (the chat steps aside) and close it. Drag its inner edge to make it any width (double-click the edge to reset; arrow keys work when it's focused). The channel list comes back when there's room for it, and the width and side are remembered. A minimized Canvas waits as a small window at the top of the chat, live dot included if a member is browsing; tap it to bring it back. After closing, the Canvas button in the chat header (or ⋯ › Canvas on a phone) reopens it, or anything else this chat made.

**Chrome.** Crew starts its own Chrome (its own profile in `data/chrome`, headless) the first time a member works, and gives every member Crew's browser tools (`browser-mcp.js`, an MCP server with no dependencies that talks to Chrome over the DevTools Protocol): navigate, snapshot (the page as text, with refs for each control), click, type, select, press key, scroll, screenshot, wait, back, reload, evaluate, tabs. Canvas streams the same page live (`/api/chrome/stream`), so you watch what the member does and can take over. The browser tools go through your permission mode like any other tool. Settings: `CREW_BROWSER=0` turns it off, `CREW_CHROME` points at a Chrome or Edge binary, `CREW_CDP_PORT` (default 9333) sets the port it listens on (only on 127.0.0.1), and `CREW_CHROME_HEADLESS=0` shows the window.

**From your phone.** A dev server listens on the computer Crew runs on. When you open Crew from another device (`HOST=0.0.0.0`), Canvas reaches it through a port Crew mirrors to it (plain TCP, so assets and hot reload work). Crew never mirrors its own port or Chrome's.

## Claude Code's own commands

Claude Code has more than a hundred `/` commands and keeps adding them, so Crew doesn't copy them one by one. Each time a session starts, Claude Code reports which commands it has (built-ins, skills, plugin commands and your own) and which of them only work in its terminal. Crew keeps that list (`GET /api/cc`), so its `/` menu always matches the Claude Code you have installed:

- **Commands that answer in text** (`/context`, `/mcp`, `/cost`, `/review 42`, skills, plugin commands…) go to the member as a message. Claude Code runs them and the answer appears in the chat.
- **Commands with their own screen** (`/login`, `/doctor`, `/permissions`, `/hooks`, `/plugin`, `/agents`, `/resume`, `/theme`…) open the real Claude Code terminal in a panel beside the chat, on that member's session, with the command already typed. Whatever you change there (sign-ins, MCP servers, settings) is shared with every member.
- **Anything new** that Claude Code can't run in the background answers "… isn't available in this environment"; Crew then shows **Open in Claude Code** under the reply.

You can also open the terminal any time from ⋯ › **Open in Claude Code**, or from a Grid pane's ⋯. It runs through `pty-helper.py`, a small Python 3 script with no packages, and continues the member's session as a fork, so Crew's own copy of the session is never written by two programs at once. It needs macOS or Linux (on Windows, run Crew in WSL). The terminal display (xterm.js) loads from jsDelivr the first time you open it.

## Arabic (and other right-to-left languages)

Talk to members in Arabic the same way as in English. Tested with real Claude Code members named سارة and أحمد.

- **Replies come back in your language.** Members answer in the language you write in, even when another member handed them the work in English. Code, file paths, commands and @Names stay as they are.
- **Text flows right to left.** This holds for messages, headings, lists, quotes and tables, even when a sentence starts with an English word, `@Frontend` or a file name. List bullets, the quote bar and tables sit on the right. The text box follows what you type.
- **Arabic font.** Arabic text uses IBM Plex Sans Arabic, which sits well next to Inter. It's downloaded only when Arabic appears.
- **Arabic names everywhere.** You can give members, channels, folders and uploaded files Arabic names. For example, `تقرير المبيعات.pdf` is saved as `تقرير-المبيعات.pdf`.
- **@mentions and #channels.** `@سارة` and `#إطلاق-المنتج` are highlighted and clickable, and typing `@سا` opens the member list.
- **Hand-offs.** A line such as `@سارة، @أحمد: …` or `@سارة و@أحمد …` wakes both members. The invisible direction marks some Arabic keyboards add don't get in the way.
- **Forgiving spelling.** Search and @mentions ignore hamza, ة/ه, ى/ي, short vowels and ـ. So `@احمد` reaches أحمد, and searching `اطلاق` finds إطلاق.
- **Keyboard shortcuts** (Ctrl/⌘+K, Ctrl+O, ⌘⇧D, ⌘⇧P, and A–D for answers) work with the Arabic keyboard layout.
- **Dictation** listens for Arabic when you write Arabic. Right-click (or long-press) the mic to choose Auto, العربية or English.
- **Canvas** picks up files with Arabic names that a member's command produced.

## Home

Home keeps to three things, most urgent first, so there is little to scan:

- **Needs you:** up to 3 replies waiting for your OK or still unread (**See all** opens the Inbox).
- **Members:** every member as a tile, showing where they're working right now, or how many sessions they have, or Free. Click a tile to message them.
- **Claude sessions:** every Claude Code session in the workspace (one per member per chat), working ones first with a green dot, each with its chat, folder and last line. The first 6 show; **Show all** lists the rest. Click one to open that chat.

Above them are one summary line and a box to give the lead member a task.

## Hide the side panel

On a computer, the button at the top of the left rail (or **Ctrl B** / **⌘B**) hides the channel list; the messages and the message box then widen to use the room (about 1040px instead of 720px). Press it again to bring the list back. Crew remembers your choice. Phones keep their own channel screen and aren't affected.

## Text size

Pick **Small 14**, **Default 15** or **Large 16** in Settings (the gear next to your name), or press **Ctrl +** / **Ctrl −** (**⌘ +** / **⌘ −** on a Mac) anywhere; **Ctrl 0** goes back to Default. Code, steps and headings keep their size relative to the text. Grid panes stay compact so more fits side by side, and the phone's message box never goes under 16px so the iPhone doesn't zoom. Crew remembers your choice.

## Folder per chat

Claude Code always works inside one folder, so every chat has one too.

- **The folder chip** in the message box shows the folder this chat works in. By default that's the workspace folder.
- **One click opens your computer's own folder window**, as in Claude Code's desktop app: File Explorer's *Select Folder* on Windows, Finder on a Mac, the desktop's folder dialog on Linux (`zenity` or `kdialog`). Pick a folder and the chat works there. Cancel changes nothing. This only happens in a browser on the computer Crew runs on. From your phone or another device, Crew never opens a window on the computer; you get Crew's own picker instead. Set `CREW_NATIVE_PICKER=0` to always use Crew's picker.
- **Crew's own picker** (phone, or a computer without a folder window) keeps choices few, so picking is quick: up to 4 recent and workspace folders on top, then the folders inside the current one. Click a folder to open it, then press **Use** (the button names the folder, e.g. **Use web-app**). You can also type a path, go Up, or make a **New folder**. Folders with a `.git`, `package.json` or `CLAUDE.md` are marked *project*.
- Changing a chat's folder makes its members start new Claude Code sessions there, because Claude Code keeps each session in one folder. They still see the chat's messages. Crew asks first if members have already answered, and refuses while a member is working.
- **New chat (the + next to the tabs)** first asks where it works. A big **Browse folders…** button opens File Explorer (Crew's own folder browser on a phone), and picking a folder starts the chat right away. Below it are up to 4 recent folders with the current one already picked, so **Start chat** keeps you in the same folder. **Type a path** is there too. **⋯ → New chat in another folder…** opens the same sheet, and **⋯ → Back to the workspace folder** undoes a chat's own folder. You can also right-click a tab and pick **Change folder…**.
- **Files**, Canvas, uploads and file links all follow the chat's folder.

## Launch sessions

Start 2, 3, 4 or 5 Claude Code sessions with one click. They open side by side in Grid, each one empty and waiting for its own message.

- **Launch** is in the Grid top bar and the Grid welcome screen, and under **⋯ → Launch sessions…** in any chat.
- First the folder (it starts as the current chat's folder), then how many, then which member. Then press **Launch N**.
- Each session is a new tab in the channel ("Ops 1", "Ops 2", …) with its own Claude Code session, so they never share memory. Use the bar at the bottom of Grid to send one message to all of them.

## Grid

Work with many members at once. The Grid button in the rail (or ⌃⌄ › Grid, ⋯ › Add to Grid in a chat, right-click a channel › Open in Grid) puts sessions side by side. Each pane is a live chat with its own message box: Enter sends, Esc stops a member that's working, and a thin line runs along the top of a pane while its member works.

- **Add** a member (their direct chat, or **New session** for a fresh one), a channel, or one of its threads. The same member can be in several panes, one per session.
- Panes tile by themselves: 1, 2, 3 across, then 2×2, 3+2, 3×2, 4+3 and so on. Drag the gaps between panes to resize (double-click a gap, or **Even out**, to reset), and drag a pane by its header onto another to swap them.
- **Maximize** one pane; the others wait in a strip beside it, and a click brings any of them up.
- The bar at the bottom messages every pane at once. Tap a face in it to leave that pane out.
- Each pane's header has the member's model (change it there), what they're doing and for how long, and ⋯ for Open in chat, Show another session here, Who answers here (in a channel), and Remove.
- ⌘/Ctrl+1…9 jumps to a pane's message box. The Grid is remembered per workspace.
- On a phone the panes are cards you swipe through, with their faces at the top to jump between them.

## Using it

- Type in the composer to ask the member shown under it. Change who you're asking from **To ⌄**. Set a channel's default member in **⋯ → Edit channel**.
- Start a message with `@Frontend` (or several mentions) to send it to those members directly.
- **Auto** under the composer is the permission mode passed to each session:
  - `auto` (classifier-approved)
  - `acceptEdits`
  - `plan`
  - `bypassPermissions`
- Click **Worked for 12s ›** to see every step a member took: files read and edited (with +/− lines), commands run, failures.
- File paths in messages open in the Files panel. Local dev servers (`localhost`) open in the Browser panel. Other websites open in a new tab, because most sites refuse to load inside another app.
- ⌘K / Ctrl+K opens the quick switcher. Alt+↑/↓ moves between channels. Ctrl+` toggles the terminal.
- Right-click (or long-press on a phone, or use the row's **⋯**) a channel, category, tab, message or workspace for more options.

## Grok Bot patterns

- **Avatars are [bloub](https://github.com/jeremy-prt/bloub)** (MIT, by Jérémy Perret), bundled unmodified in `public/vendor/bloub.js` and drawn by `public/bloub-avatar.js`. Bloub is an SVG recreation of the x.ai bot avatar, and the avatar's motion shows each member's state:

  | Member state | Bloub state |
  |---|---|
  | idle | idle |
  | thinking or working | busy: the body turns and wobbles, the eyes dart around, now and then it hops (taken from a Grok Bot screen recording) |
  | waiting for a turn | wide eyes |
  | needs you | blue notify dot |
  | blocked | ! |
  | done | wink |

  Each member has its own shape and expression. The sidebar's member list shows each member's bloub too.
- **New members** start with a greeting and "What do you mainly want me for?": four lettered choices (A–D on the keyboard) or "Type your own answer". The answer becomes the member's job. In a direct chat, your bubbles take the member's colour.
- **Approval cards**:
  - When a member's permission mode refuses a tool, Claude Code reports it in `permission_denials`. Crew shows it as a card with **Allow once**, **Always allow** and **Deny**.
  - **Allow once** re-runs the member with just that command allowed (`--allowedTools`).
  - **Always allow** saves a Custom Rule, like `Bash(git:*)`, that every later session gets.
  - Cards raised by routines expire after 30 minutes.
- **Connect apps**: add remote HTTPS or command MCP servers. They're passed to every member's session with `--mcp-config`. Header values stay on the server.
- **Routines**:
  - Type "every weekday at 8am, …" in any chat, or use `/routine`, to create one.
  - A routine has an instruction, a schedule in plain words, and the channel it posts to. It also has Pause/Resume, Test and Edit, plus a run history (Running / Succeeded / Failed / Waiting for you).
  - Its runs show up in the channel, marked "Routine · name".

## Icons

Every icon uses one solid style. These come from the free [Jiggicons](https://jiggicons.com) set:
- home
- folder
- message
- bot
- globe
- pin
- bell
- send

Each channel has a Jiggicons icon that stands for what the channel is about. The name picks one by default: #bugs gets a bug, #pricing money, #launch a rocket, #emails mail and #signups a magnet. You can choose a different one in **Edit channel**, from 42 Jiggicons solid icons.

They're used under the Jiggicons terms: free in personal and commercial projects, but not to be redistributed as icons, or used in a logo or trademark. The rest are Crew's own solid drawings in `public/icons.js`. Crew's logo and favicon are its own.

## Files

- `server.js`: HTTP API, Server-Sent Events, and the agent runner. It spawns `claude -p --output-format stream-json`, parses the stream, and handles sessions, hand-offs and the terminal.
- `canvas-server.js`: Canvas on the server: workspace files served raw (`/raw/<workspace>/<path>`, pages sandboxed), .docx to HTML, what each turn produced, the dev-server mirror, and the Chrome that members drive (launch, live stream, your clicks and typing).
- `pty-helper.py`: runs the real Claude Code terminal for the panel, in a pseudo-terminal, with no packages.
- `browser-mcp.js`: Crew's browser tools, an MCP server over stdio that drives that Chrome through the DevTools Protocol.
- `public/index.html`, `public/styles.css`, `public/app.js`, `public/icons.js`: the UI, in plain ES modules with no build step.
