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

It needs Node 18+ and the [Claude Code CLI](https://code.claude.com/docs) (`claude`), logged in. There are no npm dependencies.

If `claude` isn't on your PATH, the app starts in **demo mode** and members are simulated. You can also force demo mode with `npm run demo`.

| Env var | Default | |
|---|---|---|
| `PORT` | `4545` | |
| `HOST` | `127.0.0.1` | Keep it local: members can run commands on your machine |
| `CLAUDE_BIN` | `claude` | Path to the Claude Code CLI |
| `CREW_DATA` | `./data` | Where `state.json` (channels, messages, session ids) lives |
| `CREW_DEMO` | — | `1` to simulate members |

## Using it

- Type in the composer to ask the member shown under it. Change who you're asking from that menu, and change the default member for a channel from the header.
- Start a message with `@Frontend` (or several mentions) to send it to those members directly.
- **Auto** under the composer is the permission mode passed to each session:
  - `auto` (classifier-approved)
  - `acceptEdits`
  - `plan`
  - `bypassPermissions`
  - `dontAsk`
- Click **Worked for 12s ›** to see every step a member took: files read and edited (with +/− lines), commands run, failures.
- File paths in messages open in the Files panel. Links open in the Browser panel.
- ⌘K / Ctrl+K opens the quick switcher. Alt+↑/↓ moves between channels. Ctrl+` toggles the terminal.
- Right-click a channel, category, tab or workspace for more options.

## Files

- `server.js`: HTTP API, Server-Sent Events, and the agent runner. It spawns `claude -p --output-format stream-json`, parses the stream, and handles sessions, hand-offs and the terminal.
- `public/index.html`, `public/styles.css`, `public/app.js`, `public/icons.js`: the UI, in plain ES modules with no build step.
