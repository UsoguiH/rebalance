# UI Reference: Discord and Claude Code

This is a map of two interfaces: Discord's desktop app, and Claude Code in the desktop app, the terminal and the web. It lists every region, button, icon and menu, and where each one leads. Crew borrows its patterns.

> **Read this first: confidence and rights**
> - Every fact carries a source tag:
>   - **[Official]**: from Discord's or Anthropic's own published pages.
>   - **[Press]**: from launch coverage.
>   - **[Verify]**: from knowledge of the client, not from a page read for this document. Discord renames and moves things often, so check these in the live app before you build from them.
> - Discord's Help Center blocks automated readers (it returned HTTP 403 or a security check), so most per-button Discord detail is **[Verify]**. Discord's own pages that loaded are cited.
> - Discord's brand page says its "trade dress, the Discord look and feel, and other aesthetic features unique to the brand" are Discord's exclusive property. Use this document for **patterns** (how navigation, status and actions work). Don't use it to reproduce Discord's exact look, logo or assets.
> - Icons are described in words. No artwork is copied.
> - Researched on 2026-11-28.

---

## Part 1: Discord (desktop app)

### 1.1 Foundations

#### Color [Official] unless marked

| Token | Value | Source |
|---|---|---|
| Blurple (brand accent) | `#5865F2` | [Official] discord.com/branding |
| Light Blurple | `#E0E3FF` | [Official] discord.com/branding |
| Black | `#000000` | [Official] discord.com/branding |
| Legacy blurple (before 2021) | `#7289DA` | [Press/third-party] |
| Dark theme surfaces | about `#313338` (chat), `#2B2D31` (sidebar), `#1E1F22` (server rail) | [Verify]: measured by third parties, no official list |
| Status: online / idle / do not disturb | green / yellow / red, around `#23A55A`, `#F0B232`, `#F23F43` | [Verify] |

Discord's developer docs say their pre-styled Blurple, Light and Dark button sets use "colors vetted by our Design Systems team to pass contrast ratios across different backgrounds" [Official, Social SDK Branding Guidelines].

#### Themes and density [Official/Press]

- **Free base themes:** "Light, Ash, Dark, and Onyx" [Official, Discord blog, Mar 25 2025]. Settings also offer sync with your computer [Press].
- **Ash** is the original dark theme, with "improved contrast to meet modern accessibility standards" [Official, Discord blog, Aug 4 2026].
- **Onyx** is "true AMOLED" black, previously called Midnight on mobile [Official, same post].
- **Appearance settings:** "Same as Device Theme" lets you pick which Light and which Dark theme follow the device mode. It "takes priority over Sync Across Devices" [Official].
- **Accessibility settings:** contrast and saturation controls [Official].
- **UI Density:** "Spacious, Default, and Compact". This changes spacing around content and navigation, not message density [Official/Press].

#### Shape rule [Official]

- "**People are circles, things are squircles.**"
  - People are you, your friends, and the bots in your DMs.
  - Things are your servers and apps.
- DMs and group DMs stay circles. Servers and apps are squircles.
- Rounded corners on "buttons, inputs, and other containers" were made consistent across the app.

#### 2025 desktop refresh [Official/Press]

- **Goals:** "enhance legibility, reduce the feeling of being overwhelmed by visual noise, and maintain consistency across desktop and mobile" [Official].
- **Resizable channel list:** "the channel list is finally resizable" [Official].
- **New top bar:** a bar across the top shows the current server or DM name [Press]. Users called it redundant with the server header.
- **Smaller server icons:** they're smaller and squarer than before [Press, user feedback].
- **Voice and video:** "more centralized controls … collected into a single bar". A "stronger red glow when your mic is muted" and "a new green glow when your camera is active" [Official].
- **Game Overlay:** rebuilt from movable "individual widgets" [Official].

#### Motion [Verify]: observed behavior, no official timings published

- **Server indicator pill** on the left edge of the rail:
  - small dot, about 8px, when the server has unread messages
  - about 20px on hover
  - about 40px when the server is selected
  - it animates its height between these
- **Server icon on hover:** before 2025 the icon went from a circle to a rounded square. Since 2025 icons are squircles at rest [Official shape rule].
- **Typing indicator:** three bouncing dots and "Name is typing…" above the composer.
- **Messages:** new messages appear in place without sliding. The hovered message gets a slightly lighter background, and its action toolbar fades in at the top-right.
- **"Jump to Present" / "You're viewing older messages":** a bar above the composer when you're scrolled up.
- **Unread:** a red "NEW" divider line with a label at the first unread message, plus a "New messages since …" bar at the top of the channel with "Mark As Read".
- **Popouts** (profile, emoji picker): fade and scale in from the trigger.
- **Modals:** scale up slightly from the center over a dimmed backdrop.

---

### 1.2 App layout (left to right)

```
┌────┬──────────────┬───────────────────────────────┬─────────────┐
│ S  │ Server name ▾│  Top bar: server / DM name    │             │
│ e  │──────────────│  #channel │ 🧵 🔔 📌 👥 🔍  │  Member     │
│ r  │ Channels     │───────────────────────────────│  list       │
│ v  │  by category │  Messages                     │  (toggle)   │
│ e  │              │                               │             │
│ r  │              │                               │             │
│ s  │──────────────│  [+]  Message #channel  🎁 GIF 🙂│          │
│    │ You  🎤 🎧 ⚙ │                               │             │
└────┴──────────────┴───────────────────────────────┴─────────────┘
```

---

### 1.3 Server rail (far left) [Verify]

| Item | Icon | Where | What it does / opens |
|---|---|---|---|
| Direct Messages (Home) | Discord logo in a squircle | Top of rail | **Home**: Friends list, Nitro, Shop and DM list in the sidebar |
| Unread DM bubbles | Friend's avatar (circle) with a red count | Under Home | Opens that DM |
| Separator | Short horizontal line | Under Home | — |
| Server | Server icon (squircle), or initials if no icon | List | Opens that server's channel list. Hover shows a name tooltip. The left pill shows unread or selected state. A red badge shows mention count. |
| Server folder | Grid of up to 4 mini icons, tinted | List | Click to expand or collapse. Drag servers onto each other to create one. |
| Add a Server | **+** in a circle (green on hover) | After the servers | Modal: **Create My Own** with templates, or **Join a Server** with an invite link |
| Discover | Compass | After Add a Server | Server and app discovery page |
| Download Apps | Down arrow | Bottom (browser only) | Download page |

**Server icon right-click menu** [Verify]:
- Mark As Read
- Invite to Server
- Mute Server
- Notification Settings
- Hide Muted Channels
- Server Settings
- Privacy Settings
- Edit Per-server Profile
- Create Channel / Create Category / Create Event
- Leave Server
- Copy Server ID (Developer Mode only)

---

### 1.4 Channel sidebar

#### Server header (top of the sidebar) [Verify]

The server name with a chevron. Clicking it opens the **server menu**:

| Item | Icon | Opens |
|---|---|---|
| Server Boost | Boost gem | Boost modal |
| Invite People | Person with + | Invite modal: link and friend list |
| Server Settings | Gear | Full-screen Server Settings (see 1.10) |
| Create Channel | + in circle | Modal: choose type (Text, Voice, Forum, Announcement, Stage, Media) and set Private |
| Create Category | Folder with + | Modal: name, private toggle |
| Create Event | Calendar with + | Event wizard |
| App Directory | Grid / robot | App Directory page |
| Show All Channels | Checkbox | Toggles showing every channel or only browsed ones |
| Notification Settings | Bell | Notification modal: All messages / Only @mentions / Nothing, plus suppress options |
| Privacy Settings | Shield | Modal: DMs from server members, message requests |
| Edit Per-server Profile | Pencil | Profile editor for this server |
| Hide Muted Channels | Checkbox | Hides muted channels |
| Leave Server | Exit arrow (red) | Confirmation modal |

#### Under the header [Official, Discord mobile refresh]

- A search bar at the top of the server channel list.
- Favorite channels.
- Channel details, which hold the member list, Media/Files/Links and threads.

On desktop, a Boost progress bar and event shortcuts may also appear here [Verify].

#### Categories and channel rows [Verify]

| Element | Icon | Behavior |
|---|---|---|
| Category header | Small chevron, then the name in UPPERCASE | Click to collapse or expand. Hover shows **+** "Create Channel". Right-click: Mark As Read, Collapse Category, Collapse All, Mute Category, Notification Settings, Edit Category, Delete Category. |
| Text channel | **#** | Opens the channel. Unread: name turns white and bold, with a white pill on the left edge. Mention: red count badge. |
| Voice channel | Speaker | Click to join. Connected members are listed under it with live speaking rings (a green ring around the avatar). |
| Announcement channel | Megaphone | Followable; posts can be published to other servers. |
| Stage channel | Broadcast tower / podium | Audience or speaker stage. |
| Forum channel | Speech bubble (with a list) | Posts grid or list. Each post is a thread. |
| Media channel | Image frame | Media-first forum. |
| Thread (under its channel) | Curved connector line | Listed under the parent channel while active. |
| Private channel | Lock added to the icon | Visible only to allowed roles. |
| Row hover icons | Person with + "Create Invite"; gear "Edit Channel" | Invite modal / Channel Settings. |

**Channel right-click menu** [Verify]:
- Mark As Read
- Invite People
- Copy Link
- Mute Channel (for a chosen duration)
- Notification Settings
- Edit Channel
- Duplicate Channel
- Create Text Channel
- Delete Channel
- Copy Channel ID

#### User panel (bottom of the sidebar) [Verify]

| Item | Icon | Does / opens |
|---|---|---|
| Avatar and name | Circle avatar with a status dot (online green, idle moon, do not disturb red minus, invisible grey ring) | Opens a profile popout: status picker, custom status, switch accounts, copy user ID |
| Mute | Microphone | Toggles your mic. It turns red with a strike-through when muted. |
| Deafen | Headphones | Toggles all audio. It turns red with a strike-through. |
| User Settings | Gear | Full-screen User Settings (see 1.9) |

Above the panel, while you're in a voice channel: **Voice Connected**, with the channel name, ping, a signal icon, a Disconnect button (phone hang-up), and Camera, Screen share, Activities and Soundboard buttons [Verify].

---

### 1.5 Top bar and channel header

- **Top bar:** shows the current server or DM [Press]. Inbox and Help moved toward this bar in the 2025 refresh [Verify].
- **Channel header** [Verify, consistent with third-party guides]:

| Item | Icon | Opens |
|---|---|---|
| Channel name and topic | # name, grey topic text | Click the topic to read it in full |
| Threads | Speech bubble with a hash | Thread browser: Joined and Other active threads, plus Archived |
| Notification Settings | Bell (struck through when muted) | Per-channel mute and notification levels |
| Pinned Messages | Push-pin | Popout list of pins, with Jump |
| Show / Hide Member List | Two people | Toggles the right-hand member list |
| Search | Magnifier and input "Search" | Search within the server. Filters: `from:`, `mentions:`, `has:` (link, embed, file, video, image, sound, sticker, poll), `before:`, `during:`, `after:`, `in:`, `pinned:` |
| Inbox | Inbox tray | Popout with **For You**, **Unreads** and **Mentions** tabs [Verify: tab names vary] |
| Help | Question mark | Opens the Help Center in a browser |

In DMs the header adds **Start Voice Call** (phone), **Start Video Call** (camera), **Add Friends to DM** (person with +), and **Show User Profile** [Verify].

---

### 1.6 Messages

**Message layout (cozy)** [Verify]:
- Avatar (circle), then the display name (colored by top role), a bot or app tag, and a timestamp ("Today at 3:45 PM").
- The content follows. Messages sent within about 7 minutes are grouped without repeating the header, and their timestamp shows on hover.
- **Compact mode** puts the time and name inline on one line.

**Hover action bar** (top-right of the hovered message) [Verify, partly confirmed by third-party guides]:

| Button | Icon | Does |
|---|---|---|
| Quick reactions | Your 3 most recent emoji | Adds that reaction |
| Add Reaction | Smiley with + | Emoji picker |
| Add Super Reaction | Burst / sparkle smiley | Nitro super reaction picker |
| Reply | Curved arrow left | Composer enters reply mode ("Replying to Name", with a toggle for @mention on and off) |
| Forward | Arrow right | Forward modal: pick channels or DMs, add an optional message |
| Create Thread | Speech bubble with hash | Thread name prompt. Opens the thread in a side panel. |
| Edit | Pencil (your own messages) | Edits in place: "escape to cancel • enter to save" |
| More | ⋯ | Full menu (below) |

**More menu / right-click on a message** [Verify]:
- Add Reaction (with a submenu)
- View Reactions
- Edit Message (your own)
- Reply
- Forward
- Create Thread
- Copy Text
- Pin Message
- Apps (a submenu of app commands)
- Mark Unread
- Copy Message Link
- Speak Message
- Delete Message (red, needs confirmation; Shift+click skips the confirmation)
- Report Message
- Copy Message ID (Developer Mode)

**Inline elements:**
- Mentions are highlighted (an @you mention gives the whole row a yellow tint) [Verify].
- Reactions are pills with a count. Yours are outlined in blurple [Verify].
- Rich media: embeds, attachments and stickers [Verify].
- Polls [Verify].
- Message components from bots (section 1.11) [Official].

**System and status elements:**
- Date dividers.
- The **NEW** red divider at the first unread message.
- "Jump to Present".
- "Name is typing…".
- Join and boost system messages with their own icons.

All of these are [Verify].

---

### 1.7 Composer (message box)

**Desktop** [Verify]:

| Item | Icon | Does / opens |
|---|---|---|
| Upload / More | **+** in a circle | Menu: **Upload a File**, **Create Thread**, **Create Poll**, **Use Apps**. Double-click to upload. |
| Input | — | Placeholder "Message #channel" or "Message @name". Markdown, `/` commands, `@` mentions, `#` channel links, `:` emoji |
| Send a gift | Gift box | Nitro gift modal |
| GIF picker | "GIF" label | GIF search popout |
| Sticker picker | Sticker (folded square) | Sticker popout |
| Emoji picker | Smiley (the face changes on hover) | Emoji popout with a category rail |
| Apps | Grid / robot | App launcher [Verify: placement changes] |

- **Mobile:** after the declutter, the chat bar keeps "Emoji, Gift, Voice Message, and your most used quick actions" on the right. "Threads, using an App" moved into the **+** menu. Long-press **+** to jump straight to an action [Official, Discord blog, Aug 4 2026].
- **Over the composer:** reply bar (×), edit bar, typing indicator, slow-mode timer, "You do not have permission to send messages in this channel" [Verify].

---

### 1.8 Member list (right side) [Verify]

- **Groups** are headed by role ("ROLE NAME — 12") or by status ("ONLINE — 40", "OFFLINE — 210").
- **Each row:** avatar with a status dot, a name in the role color, and an activity line ("Playing …", "Listening to …", or a custom status).
- **Click a row** for the **profile popout**:
  - banner, avatar, badges
  - **Message** input to DM directly
  - roles, note, mutual servers and friends
  - "View Full Profile"
- **Right-click a row:** Profile, Mention, Message, Call, Add Note, Add Friend, Ignore or Block, Roles (submenu with checkboxes), Timeout, Kick, Ban (by permission), Copy User ID.

### 1.9 User Settings (full screen; gear in the user panel) [Verify]

Left navigation, grouped. Esc or ⓧ closes it.

| Group | Pages |
|---|---|
| User Settings | My Account · Profiles · Content & Social · Data & Privacy · Family Center · Authorized Apps · Devices · Connections · Clips |
| Billing Settings | Nitro · Server Boost · Subscriptions · Gift Inventory · Billing |
| App Settings | **Appearance** (themes, "Same as Device Theme", UI Density, message display) [Official in part] · **Accessibility** (contrast, saturation [Official], reduced motion) · Voice & Video · Chat · Notifications · Keybinds · Language · Streamer Mode · Advanced (Developer Mode) |
| Activity Settings | Activity Privacy · Registered Games · Game Overlay |
| Other | What's New · Merch · HypeSquad · **Log Out** (red) |

- "My Account" covers username, avatar, email, password and two-factor authentication [third-party guides].
- "Privacy & Safety" is the older name for today's Data & Privacy, and Content & Social [Verify].

### 1.10 Server Settings (full screen; server menu → Server Settings) [Verify]

| Group | Pages |
|---|---|
| (Server name) | Overview · Roles · Emoji · Stickers · Soundboard · Widget · Server Template · Custom Invite Link |
| Apps | Integrations · App Directory |
| Moderation | Safety Setup · AutoMod · Audit Log · Bans |
| Community | Overview [Official: "the Overview tab (under the Community header)"] · Onboarding · Server Insights · Partner/Discovery |
| Monetization | Server Subscriptions · Server Shop |
| — | Server Boost Status |
| User Management | Members · Invites |
| — | **Delete Server** (red, needs confirmation) |

### 1.11 Bot and app message components [Official: Discord Component Reference]

These are the official building blocks that bot messages render inside the chat.

| Type | Name | Notes |
|---|---|---|
| 1 | Action Row | Up to 5 buttons, or 1 select |
| 2 | Button | Styles: **Primary (1)** "most important or recommended action", **Secondary (2)** "alternative or supporting", **Success (3)** "positive confirmation", **Danger (4)** "irreversible consequences", **Link (5)** "navigates to a URL", **Premium (6)** "purchase". Label max 80 chars. Guideline: 34 chars max with an icon, 38 without. Use only one Primary per group. |
| 3 / 5 / 6 / 7 / 8 | String / User / Role / Mentionable / Channel Select | Up to 25 options. Placeholder max 150 chars. |
| 4 | Text Input (modals) | Short (1) or Paragraph (2). Up to 4000 chars. |
| 9 | Section | 1–3 text items plus an accessory (Button or Thumbnail) |
| 10 | Text Display | Markdown, up to 4000 chars |
| 11 | Thumbnail | Image or GIF accessory with alt text |
| 12 | Media Gallery | 1–10 items |
| 13 | File | One attached file |
| 14 | Separator | Divider with small or large spacing |
| 17 | Container | Groups components, with an optional accent color bar |
| 18 | Label (modals) | Label max 45 chars, description max 100 |
| 19 / 21 / 22 / 23 | File Upload / Radio Group / Checkbox Group / Checkbox (modals) | |

A message can hold up to 40 components when it's sent with the `IS_COMPONENTS_V2` flag.

**Discord's design principles for integrations** [Official, Social SDK Principles]:
1. Add Value for the Player.
2. Foster trust with Discord's brand.
3. Promote Understanding through consistency. Their words: "We care about the UX, not the UI."
4. Prioritize the player's immersion. There's no need to replicate Discord's UI.
5. Uphold data privacy, transparency, and control.

### 1.12 Keyboard shortcuts [Verify]

| Shortcut | Action |
|---|---|
| Ctrl/⌘ K | Quick Switcher (jump to a server, channel or DM: `#` channels, `@` users, `*` servers, `!` voice) |
| Ctrl/⌘ / | Keyboard shortcuts sheet |
| Alt ↑ / ↓ | Previous / next channel |
| Alt Shift ↑ / ↓ | Previous / next unread channel |
| Ctrl/⌘ Alt ↑ / ↓ | Previous / next server |
| Ctrl/⌘ Shift A | Create or join a server |
| Esc | Mark channel read; Shift Esc marks the server read |
| ↑ (empty composer) | Edit your last message |
| Ctrl/⌘ I | Inbox |
| Ctrl/⌘ P | Pins |
| Ctrl/⌘ U | Member list |
| Ctrl/⌘ E | Emoji picker |
| Ctrl/⌘ Shift M | Toggle mute |
| Ctrl/⌘ Shift D | Toggle deafen |
| Page Up / Down | Scroll the chat |

---

## Part 2: Claude Code

Claude Code appears in three places: the **desktop app's Code tab**, the **terminal (CLI)**, and the **web** at claude.ai/code. Sources: code.claude.com docs pages `desktop`, `desktop-quickstart`, `interactive-mode`, `commands`, `claude-code-on-the-web` and `web-quickstart`, all [Official], read 2026-11-28. Labels change between versions, and the docs list earlier names too.

### 2.1 Desktop app: layout

```
┌──────────────┬───────────────────────────────────────┬───────────────────┐
│ Chat│Cowork│Code│ Session title ▾          ⋮       │ Side panel        │
│──────────────│───────────────────────────────────────│ (session rail)    │
│ + New        │                                       │ ┌ Environment ┐   │
│ Sessions     │  Conversation                         │ ├ Changes +12 -1┤ │
│  (group/sort)│   tool calls collapsed (Normal view)  │ ├ Context  37% ┤  │
│  …           │                                       │ └─────────────┘   │
│              │                                       │ Panes: Terminal · │
│              │ ┌───────────────────────────────────┐ │ Changes · Browser │
│              │ │ + │ Describe a task…          ■/↑ │ │ · Files · Plan ·  │
│              │ └───────────────────────────────────┘ │ Background tasks  │
│              │ Env ▾  Folder ▾  Mode ▾ … Model ▾ ◔   │                   │
└──────────────┴───────────────────────────────────────┴───────────────────┘
```

### 2.2 Desktop: app sidebar and session list

| Item | Icon | Does / opens |
|---|---|---|
| Tabs: Chat · Cowork · **Code** | Tab icons (hover for names) | Switches product area. Code is "at the top of the app's sidebar". |
| **+ New** | Plus | New session (⌘N / Ctrl+N) |
| Session row | Title and status | Opens the session. ⌥/Alt-click or right-click → **Open in → Split view**. ⌘/Ctrl-click or **Open in → New window**. |
| Session row hover menu | ⋯ | **Archive** (and **Unarchive** from the Archived tab), **Open in** (Cloud, an installed editor, the file manager) |
| Group and sort | Icon on the list-heading hover | Group or sort sessions. Older versions used a **Filter** icon with "Group by", "Sort by" and "Status". |
| View all | Last row of the menu | Full list, with an **Archived** tab |
| Dispatch badge | Badge on a row | Marks sessions started by Dispatch |

### 2.3 Desktop: session title bar

| Item | Icon | Does |
|---|---|---|
| Session title | Text (click to rename) | Rename |
| Session menu | Caret ▾ beside the title | **Transcript view** (view modes), **Open in**, Delete |
| Hide / Show session rail | Panel toggle, or in the ⋮ menu | Shows or hides the side panel. If it's missing, use **Activity panel**. |
| Pane buttons (top, hover for names) | Icons | **Show/Hide side panel**, **Terminal**, **Changes**, **Browser**, **Files**. **Background tasks** and **Plan** appear once they have content. |

### 2.4 Desktop: side panel cards (beside the chat)

| Card | Shows | Click |
|---|---|---|
| Environment | Where the session runs, with a **Remote Control** switch | Toggle |
| **Changes** | Line counts like `+12 -1`, the PR with CI status, and a **⋮** menu by the PR title (**Auto-fix**, **Merge when ready**) | Counts open the **diff view**. **Create PR** where it's available. |
| Context | Context usage % | Breakdown by category |

### 2.5 Desktop: prompt box and the row under it

| Item | Icon | Does / opens |
|---|---|---|
| **+** | Plus | Menu: **Add files or photos** (WSL: "Add image"), **Add folder**, **Add connectors / Connectors → Browse connectors**, **Add plugins / Plugins → Browse/Manage plugins**, **Slash commands** |
| Input | — | Enter sends. Enter while a task runs sends a correction without stopping it. `@file` mentions, drag and drop, `/` commands. A grey suggested prompt is accepted with Tab or →. |
| Stop | Square | Interrupts now (also Esc) |
| **Environment selector** | First control | Groups **Local / SSH / Cloud** (plus WSL). **New environment** dialog. Hover an entry for a gear to edit it. |
| **Project folder** | Folder | "Open folder…". Cloud sessions show a repository selector instead. |
| **Worktree** toggle | — | Runs the session in a git worktree |
| **Permission mode** | Mode name ▾ | See 2.6. ⌘⇧M opens it. |
| **Model picker** | Model name ▾ | Model, with **Effort** levels (⌘⇧E). It may show "Set by admin". ⌘⇧I opens it. |
| **Usage ring** | Small ring | Plan usage, shared across Claude Code surfaces |

### 2.6 Permission modes (desktop labels) [Official]

| Label | Setting | Behavior |
|---|---|---|
| **Manual** | `default` | Asks before editing files or running commands. You accept or reject each change. |
| **Accept edits** | `acceptEdits` | Accepts file edits and `mkdir`, `touch`, `mv` automatically. Asks before other commands. |
| **Plan** | `plan` | Explores and proposes a plan without editing source |
| **Auto** | `auto` | A background classifier "reviews actions in the background and blocks the risky ones" |
| **Bypass permissions** | `bypassPermissions` | No prompts (with listed exceptions). It must first be allowed under **Settings → Code → "Allow bypass permissions mode"**. |

- Older labels were "Ask permissions", "Auto accept edits" and "Plan mode".
- Cloud sessions offer Accept edits, Plan and Auto only.
- In the desktop app Shift+Tab does **not** cycle modes. Use ⌘⇧M.

### 2.7 Desktop: panes

| Pane | Open with | Key controls |
|---|---|---|
| **Diff (Changes)** | Click the counts on the Changes card, or the **Changes** pane button, or ⌘⇧D | File-by-file review. Hover a line and click **+** beside the line number to comment, Enter to add. ⌘↩ submits all comments. Right-click a path for the file menu. |
| **Terminal** | **Terminal** pane button, or Ctrl+` | Runs in the session folder. **+** adds a terminal tab. Local and SSH sessions only. |
| **Browser** | **Browser** pane button, or ⌘⇧B | Tabbed preview of your app and of other sites. **Dev servers** menu (start or stop). ⋮ menu: **Keep cookies**, **Clear browsing data**, **Open links in built-in browser**. ⌘⇧S selects an element. Site permission card: **Allow once / Always allow / Deny**. |
| **Files** | **Files** pane button, or click a path in the chat | Edits local files. ⋮ → **Auto save**. Turning it off shows **Save / Cancel**. If the file changed on disk: **Override / Discard**. |
| **Plan**, **Background tasks**, **Subagent**, **iOS Simulator** (macOS) | Side panel or ⋮ | Task output, stopping tasks |
| **Side chat** | ⌘; or `/btw` | Ask a question using the session's context without derailing the main thread |

- **Pane mechanics:** drag a tab or handle to move it, drag an edge to resize, and close the focused pane with ⌘\. Panes can pop out to a window and dock back. **Minimize** and **Expand** work for Terminal, Browser, Simulator and side chat.
- **File path right-click** (chat, diff or files): **Attach as context**, **Open in** (VS Code, Cursor, Zed…), **Show in Finder/Explorer**, **Copy → Absolute path / Relative path / Filename**.

### 2.8 View modes (session menu → Transcript view, or Ctrl+O)

- **Normal:** tool calls collapsed, full text replies.
- **Thinking:** adds Claude's thinking.
- **Verbose:** every tool call, file read and step.

### 2.9 Code review card [Official]

`/code-review` produces a **Code review** card grouped by file. It has three actions:
- **Walk through in changes**: steps through the findings in the diff.
- **Fix this one**.
- **Apply fixes**.

### 2.10 Desktop: settings pages [Official]

- **Settings → Code** (or **Claude Code**):
  - Prompt suggestions
  - Allow bypass permissions mode
  - Browser tools
  - Auto-archive after PR merge or close
  - Worktree location
  - Branch prefix
  - Connect new sessions to Remote Control
  - Starting values from your organization
- **Settings → This computer → System** (or Desktop app): Release channel, with **Latest** or **Stable**.
- **Computer use:**
  - **Enable computer use**, plus Denied apps and Unhide apps when Claude finishes.
  - Per-app prompts: **Allow for this session / Deny**.
  - Access tiers: **View only / Click only / Full access**.

### 2.11 Desktop: keyboard shortcuts [Official]

| Shortcut | Action |
|---|---|
| ⌘/ | Show all shortcuts |
| ⌘N | New session |
| ⌘W | Close session |
| Ctrl Tab / Ctrl ⇧ Tab, ⌘⇧] / ⌘⇧[ | Next / previous session |
| ⌘⌥1–9 · ⌘⌥0 | Pick an environment · New environment dialog |
| Esc | Stop Claude |
| Tab / → | Accept the suggested prompt |
| ⌘⇧D · ⌘⇧B · Ctrl ` | Diff · Browser · Terminal pane |
| ⌘⇧S | Select an element in the Browser |
| ⌘\ · ⌘ Ctrl W | Close the pane · leave split view |
| ⌘; | Side chat |
| Ctrl O | Cycle view modes |
| ⌘⇧M · ⌘⇧I · ⌘⇧E | Permission mode · model · effort menus |
| 1–9 | Pick an item in an open menu |

### 2.12 Terminal (CLI) [Official: interactive-mode, commands]

**Input prefixes**

- `/` starts a command or skill.
- `!` is **shell mode**: the command runs and its output is added to the session. Esc or Backspace on an empty prompt exits it.
- `@` mentions a file (and other live sessions).
- `:` inserts an emoji by name.
- `?` on an empty prompt shows shortcut help.

**Status and footer**

- **Mode indicator:** Shift+Tab cycles `default` ("Manual"), then `acceptEdits`, then `plan`, then `bypassPermissions` and `auto` where they're available.
- **PR badge:** `PR #446`, underlined in green (approved), yellow (pending), red (changes requested) or grey (draft). Cmd/Ctrl-click opens it.
- **Queued messages** show in grey.
- **Usage-limit lines:** "Usage limit reached · limit resets 3:45pm", "Continuing automatically at … · Esc to cancel".
- **Task checklist:** Ctrl+T shows up to 5 tasks.
- **Session recap:** a one-line recap after 3 idle minutes.

**Key shortcuts**

| Shortcut | Action |
|---|---|
| Ctrl C | Interrupt. With nothing running: clear, then exit. |
| Esc · Esc Esc | Interrupt the turn, or close a dialog · clear the draft, or open the **rewind** menu |
| Shift Tab | Cycle permission modes. Approves a plan at the plan prompt. |
| Ctrl O | Transcript viewer |
| Ctrl R | Reverse history search |
| Ctrl B | Move running commands or agents to the background |
| Ctrl T | Task checklist |
| Ctrl G | Edit the prompt in your editor |
| Ctrl S | Stash or restore the prompt |
| Ctrl V | Paste an image as an `[Image #N]` chip |
| ⌥P · ⌥T · ⌥O | Switch model · toggle thinking · toggle fast mode |
| \ Enter · Shift Enter · Ctrl J | New line |
| Ctrl Enter | Send queued messages now |
| Space (hold) | Voice dictation |

**Selected slash commands**

- **Sessions:** `/clear` (new conversation), `/compact` (summarize to free context), `/resume`, `/rename`, `/rewind`, `/branch`, `/fork`, `/btw` (side question).
- **Status and settings:** `/context`, `/usage` (cost, limits), `/status`, `/config`, `/model`, `/effort`, `/fast`, `/permissions`, `/plan`.
- **Code:** `/diff`, `/code-review`, `/security-review`.
- **Integrations:** `/mcp`, `/plugin`, `/skills`, `/hooks`, `/memory`.
- **Other surfaces:** `/tasks`, `/teleport`, `/remote-control`, `/desktop`, `/mobile`.
- **Display:** `/theme`, `/statusline`, `/vim` (removed; use `/config` → Editor mode).
- **Exit:** `/exit`.

The full list is in the commands page.

### 2.13 Web: claude.ai/code [Official]

| Region | Controls |
|---|---|
| Sidebar | Session list. Hover ⋯ → **Archive** or **Delete**. Archived sessions are at claude.ai/code/sessions → **Archived** tab → ⋮ → **Unarchive / Delete**. |
| New session | Prompt box. **Environment selector** (environment **Default**, "Limited" network). **Repository selector** below the input (including **No repository**). **Branch** control. **Mode** dropdown with Auto, Accept edits or Plan. |
| Session | The title dropdown has **Open in → Terminal** (copies a `claude --teleport` command) and **Delete**. **Activity panel** / **Show session rail** buttons. |
| Changes card | `+42 -18` opens the **diff view**, with a **Compare against** branch picker and inline comments (**+** beside the line number). **Create PR** (right-click it for **Create draft PR**). ⋮ → **Auto-fix**. |
| Messages | A queued message has a **✕** to pull it back. **Rewind to here**. A plugin suggestion card has **Add** and **Manage**. |
| Onboarding | **Sign in with GitHub**, **Skip** (GitHub App install), "Create your first cloud environment" → **Create & finish** |

---

## Part 3: How Crew uses these patterns

| Pattern | From | In Crew today | Gap (see UX-AUDIT.md) |
|---|---|---|---|
| Server rail with a selected / unread pill | Discord | Workspaces rail with a pill | Unread isn't shown on mobile (#11) |
| Categories with channel rows, unread bold and a pill | Discord | Colored category pills, rows, live spinner while working | Row ⋯ menu missing; right-click only (#8) |
| Member list with status groups | Discord | Members panel: Working / Online | — |
| Hover toolbar: Reply / React / Thread / More | Discord | **Missing** | #7 |
| NEW divider and Jump to Present | Discord | Added: "New" divider and jump button | — |
| Typing indicator | Discord | Live activity line ("Reading x…") and a ring on the avatar | — |
| Quick Switcher ⌘K | Both | Added | — |
| Permission mode selector under the prompt | Claude Code | Auto / Accept edits / Plan / Bypass / Don't ask | Risk isn't explained (#1). Also "Manual" is missing. |
| Changes card `+12 -1` → diff view | Claude Code | Step list shows +/−, files open in Files | No real diff view or line comments |
| Pane buttons: Terminal / Browser / Files | Claude Code | Same four in the header | Labels are icon-only (#9 tap size). Browser is a dead end in the preview (#14). |
| View modes: Normal / Verbose | Claude Code | Folded steps, expanded with "Worked for …" | No Verbose toggle |
| Side chat (`/btw`) | Claude Code | Threads fork the main chat | — |
| Usage ring / cost | Claude Code | Cost only inside folded steps | #2 |

## Sources

**Discord**
- [Discord branding](https://discord.com/branding)
- [Social SDK Branding Guidelines](https://docs.discord.com/developers/discord-social-sdk/design-guidelines/branding-guidelines)
- [Social SDK Principles](https://docs.discord.com/developers/discord-social-sdk/design-guidelines/principles)
- [Component Reference](https://docs.discord.com/developers/components/reference)
- [Discord blog: player release Q1 2025](https://discord.com/blog/player-release-q12025)
- [Discord blog: squircles, styles and spacing](https://discord.com/blog/improving-mobile-with-squircles-styles-and-spacing)
- Press coverage: [Engadget](https://www.engadget.com/gaming/pc/discords-redesigned-pc-app-has-multiple-dark-modes-a-new-overlay-and-more-160019822.html), [BetaNews](https://betanews.com/2025/03/25/discord-game-overlay-update-desktop-customization-pc-gaming/), [PC Gamer](https://pcgamer.com/software/discord-drops-big-update-with-completely-new-in-game-overlay-and-new-dark-themes-for-the-desktop-client)
- Third-party guides used only as a cross-check:
  - [Drexel CCI Discord guide](https://support.cci.drexel.edu/getting-connected/discord/discord-right-navigation-bar-and-user-search/)
  - [Medium: Discord configuration 101](https://medium.com/@ZtotheZ/discord-configuration-101-477a9ae45e0f)
- Blocked to automated reading:
  - Discord Help Center articles (for example [12654190110999](https://support.discord.com/hc/en-us/articles/12654190110999) and [Mobile Visual Refresh](https://support.discord.com/hc/en-us/articles/42383370736023-Mobile-Visual-Refresh-What-s-Changing)). Read these in a browser to confirm the **[Verify]** items.

**Claude Code**
- [Desktop](https://code.claude.com/docs/en/desktop)
- [Desktop quickstart](https://code.claude.com/docs/en/desktop-quickstart)
- [Interactive mode](https://code.claude.com/docs/en/interactive-mode)
- [Commands](https://code.claude.com/docs/en/commands)
- [Claude Code on the web](https://code.claude.com/docs/en/claude-code-on-the-web)
- [Web quickstart](https://code.claude.com/docs/en/web-quickstart)
