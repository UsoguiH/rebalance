// Crew — a Discord-style workspace where every member is a Claude Code session.
// Zero dependencies: plain Node http + Server-Sent Events. Agents run through the
// `claude` CLI in headless mode (`claude -p --output-format stream-json`), one
// resumable session per (thread, agent) pair, inside the workspace folder.

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serveRaw, docxToHtml, canvasItems, mirrorPort, createChrome } from './canvas-server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4545);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.CREW_DATA || path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const CLAUDE_BIN = process.env.CLAUDE_BIN || 'claude';
const MAX_HANDOFF_DEPTH = 3;

// ---------------------------------------------------------------------------
// Claude CLI detection
// ---------------------------------------------------------------------------
let claudeVersion = null;
try {
  claudeVersion = execFileSync(CLAUDE_BIN, ['--version'], { encoding: 'utf8', timeout: 15000 })
    .trim().split(' ')[0];
} catch { /* not installed */ }
const DEMO = process.env.CREW_DEMO === '1' || !claudeVersion;
// ---------------------------------------------------------------- the programs Crew starts
// Members' Claude Code runs, shell commands, the Claude Code terminal panel and Chrome are tracked: they stop
// when Crew stops, however it stops, and any left over from a crash or power cut are stopped at the next start.
const POSIX = process.platform !== 'win32';
const kids = new Map();   // pid -> { kind, group }
const KIDS_FILE = path.join(DATA_DIR, 'children.json');
function writeKids() { try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(KIDS_FILE, JSON.stringify([...kids].map(([pid, k]) => ({ pid, ...k }))), { mode: 0o600 }); } catch { } }
function track(proc, kind, group = false) {
  if (!proc?.pid) return proc;
  kids.set(proc.pid, { kind, group: group && POSIX, started: Date.now() }); writeKids();
  proc.once('exit', () => { kids.delete(proc.pid); writeKids(); });
  return proc;
}
function killKid(pid, group, sig = 'SIGTERM') { try { process.kill(group ? -pid : pid, sig); } catch { try { process.kill(pid, sig); } catch { } } }
function killAllKids(sig = 'SIGTERM') { for (const [pid, k] of kids) killKid(pid, k.group, sig); }
(function reapLeftovers() {
  let list = []; try { list = JSON.parse(fs.readFileSync(KIDS_FILE, 'utf8')); } catch { return; }
  for (const { pid, group, kind, started } of list) {
    if (!POSIX || !started) continue;
    // Only if it's still the program Crew started: process numbers get reused, so its start time must match.
    let et = ''; try { et = execFileSync('ps', ['-o', 'etime=', '-p', String(pid)], { encoding: 'utf8' }).trim(); } catch { continue; }
    const m = et.match(/^(?:(\d+)-)?(?:(\d+):)?(\d+):(\d+)$/); if (!m) continue;
    const age = (((+m[1] || 0) * 24 + (+m[2] || 0)) * 60 + +m[3]) * 60 + +m[4];
    if (Math.abs((Date.now() - age * 1000) - started) > 5000) continue;
    killKid(pid, group, 'SIGKILL'); console.log(`  Stopped a leftover ${kind} process from last time (${pid})`);
  }
  try { fs.unlinkSync(KIDS_FILE); } catch { }
})();

// A real Chrome the members drive with Crew's browser tools (browser-mcp.js); Canvas shows it live. CREW_BROWSER=0 turns it off.
const chrome = createChrome({ dataDir: DATA_DIR, log: m => console.log('  ' + m), onSpawn: p => track(p, 'chrome') });
const BROWSER_ON = process.env.CREW_BROWSER !== '0' && chrome.available;

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const uid = (p = '') => p + crypto.randomBytes(5).toString('hex');
const now = () => Date.now();

const CATEGORY_COLORS = {
  blue: '#94b3f3', purple: '#bc8cf2', pink: '#f092c7', green: '#91c698',
  yellow: '#f2c86a', orange: '#f3b07a', red: '#f28b82', teal: '#7fd1c7', gray: '#a6a6a6',
};

// Critic: a brutally honest UX tester that only reports problems.
const CRITIC = {
  name: 'Critic', color: '#d95f5f', model: 'sonnet',
  role: 'Brutally honest UX tester. Finds problems only, never praises. Reports the top 20 UX problems, ranked, with evidence and a fix for each.',
  instructions: [
    'You audit the product\'s user experience and report only problems. Never compliment, never soften, never pad.',
    'Method: if the app is running, use Playwright from Node (require(\'playwright\')) to open it at 1440×900 and at 390×844 (iPhone), click through the main flows and take screenshots. Measure instead of guessing: text contrast against WCAG 4.5:1, tap targets under 44×44px, keyboard focus order, overlapping elements, controls that do nothing, how much of the screen the main task gets. If the app is not running, read the UI code and say which findings you could not verify.',
    'Output exactly 20 problems as a numbered list, worst first. Each item: a bold one-line problem, the evidence (numbers, element, screen size), then "Fix:" with one concrete change. No introduction, no summary, nothing positive. Save the list to UX-AUDIT.md as well.',
  ].join('\n\n'),
};
const CRITIC_CHANNEL = 'ux-audit';

function seedState() {
  const wsId = uid('ws_');
  const dir = path.join(os.homedir(), 'Acme');
  const agents = [
    { name: 'Ops', role: 'Operations lead. Coordinates the team, keeps docs/decisions.md and the plan up to date, and delegates to the right member.', color: '#e06c47', model: 'sonnet' },
    { name: 'Frontend', role: 'Frontend engineer. Builds UI, fixes client bugs, writes components and their tests.', color: '#6c8cf0', model: 'sonnet' },
    { name: 'Backend', role: 'Backend engineer. APIs, data models, jobs, infrastructure and performance.', color: '#5bb98c', model: 'sonnet' },
    { name: 'Designer', role: 'Product designer. Owns brand, landing pages, visual polish and UX copy.', color: '#e57fbf', model: 'sonnet' },
    { name: 'Growth', role: 'Growth lead. Signups, pricing, launch plans, analytics and experiments.', color: '#e8b850', model: 'sonnet' },
    { name: 'Writer', role: 'Writer. Docs, onboarding, release notes, emails. Cuts copy to the point.', color: '#a98af0', model: 'haiku' },
    { name: 'Support', role: 'Support engineer. Triages inbox issues, reproduces bugs, maintains the help center.', color: '#f0a060', model: 'haiku' },
    { ...CRITIC },
  ].map(a => ({ id: uid('ag_'), wsId, instructions: '', ...a, createdAt: now() }));
  const A = Object.fromEntries(agents.map(a => [a.name, a.id]));

  const cats = [
    ['Company', 'blue', [['general', 'Ops'], ['decisions', 'Ops']]],
    ['Product', 'purple', [['roadmap', 'Growth'], ['onboarding', 'Writer']]],
    ['Design', 'pink', [['landing-page', 'Designer'], ['brand', 'Designer'], [CRITIC_CHANNEL, 'Critic']]],
    ['Engineering', 'green', [['bugs', 'Frontend'], ['calendar-sync', 'Backend'], ['releases', 'Ops']]],
    ['Growth', 'yellow', [['signups', 'Growth'], ['pricing', 'Growth'], ['launch', 'Growth'], ['emails', 'Writer']]],
    ['Support', 'orange', [['inbox', 'Support'], ['help-center', 'Support']]],
  ];
  const categories = [];
  const channels = [];
  const messages = {};
  for (const [name, color, chans] of cats) {
    const cat = { id: uid('cat_'), name, color, collapsed: false };
    categories.push(cat);
    for (const [cname, ag] of chans) {
      const mainThread = { id: uid('th_'), title: 'Main chat', main: true, createdAt: now() };
      channels.push({ id: uid('ch_'), catId: cat.id, name: cname, agentId: A[ag], threads: [mainThread], createdAt: now() });
      messages[mainThread.id] = [];
    }
  }
  const general = channels[0];
  messages[general.threads[0].id].push({
    id: uid('m_'), role: 'agent', agentId: A.Ops, ts: now(), status: 'done', durationMs: 0,
    blocks: [{ kind: 'text', text: `Hey — I'm **Ops**. Every member of this workspace is a Claude Code session working in \`${tildify(dir)}\`.\n\nAsk me anything here, pick another member from the menu under the composer, or start a message with @Frontend (or any member) to talk to them directly.` }],
  });

  return {
    version: 1,
    user: { name: os.userInfo().username || 'you', status: 'Online' },
    activeWs: wsId,
    workspaces: [{
      id: wsId, name: 'Acme', initials: 'Ac', color: '#e06c47', dir,
      categories, channels, agentsCollapsed: false, createdAt: now(),
    }],
    agents,
    messages,
    sessions: {},      // `${threadId}:${agentId}` -> claude session id
    seen: {},          // `${threadId}:${agentId}` -> index of last message the agent has seen
    reads: {},         // channelId -> ts of last read
    browserHistory: [
      { title: 'Claude Code docs', url: 'https://code.claude.com/docs' },
      { title: 'localhost:5173', url: 'http://localhost:5173' },
      { title: 'GitHub', url: 'https://github.com' },
    ],
  };
}

let state;
// Crew's data (messages, connector keys, the access key) is readable by your user account only.
function lockDataDir() {
  try { fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 }); fs.chmodSync(DATA_DIR, 0o700); } catch { }
  try { for (const f of fs.readdirSync(DATA_DIR)) { const full = path.join(DATA_DIR, f); try { if (fs.statSync(full).isFile()) fs.chmodSync(full, 0o600); } catch { } } } catch { }
}
function loadState() {
  lockDataDir();
  // Your workspace survives a crash or a power cut: Crew reads the saved file, or the copy being written
  // when it stopped, or the previous good copy. A file it can't read is kept aside, never overwritten.
  let from = null;
  for (const f of [STATE_FILE, STATE_FILE + '.tmp', STATE_FILE + '.bak']) {
    try { const s = JSON.parse(fs.readFileSync(f, 'utf8')); if (s && Array.isArray(s.workspaces) && s.messages) { state = s; from = f; break; } } catch { }
  }
  if (!from) {
    for (const f of [STATE_FILE, STATE_FILE + '.bak']) if (fs.existsSync(f)) {
      const keep = f.replace(/\.json(\.bak)?$/, (m0, bak) => `.unreadable-${Date.now()}${bak ? '-bak' : ''}.json`);
      try { fs.renameSync(f, keep); console.log(`  Couldn't read ${path.basename(f)}; kept it as ${keep}`); } catch { }
    }
    state = seedState();
    saveNow();
  } else if (from !== STATE_FILE) { console.log(`  Restored your workspace from ${path.basename(from)}`); saveNow(); }
  state.prefs ||= {};
  state.sessions ||= {};
  repairSharedSessions();
  // Nothing is running after a restart: replies that were in progress wait, marked, with Continue.
  for (const list of Object.values(state.messages)) {
    for (const m of list) if (m.status === 'working' || m.status === 'queued') {
      m.status = 'stopped'; m.interrupted = true; delete m.error;
    }
  }
  for (const ws of state.workspaces) { ws.dir = path.resolve(ws.dir); ensureDir(ws.dir); }
  addCritic();
}
// Existing workspaces get the Critic and #ux-audit once (deleting them later sticks).
function addCritic() {
  state.migrations ||= {};
  if (state.migrations.critic) return;
  for (const w of state.workspaces) {
    let a = state.agents.find(x => x.wsId === w.id && x.name.toLowerCase() === 'critic');
    if (!a) { a = { id: uid('ag_'), wsId: w.id, ...CRITIC, createdAt: now() }; state.agents.push(a); }
    if (!w.channels.some(c => c.name === CRITIC_CHANNEL && !c.dmAgentId)) {
      const cat = w.categories.find(c => /design/i.test(c.name)) || w.categories[0];
      const main = { id: uid('th_'), title: 'Main chat', main: true, createdAt: now() };
      w.channels.push({ id: uid('ch_'), catId: cat?.id || null, name: CRITIC_CHANNEL, agentId: a.id, threads: [main], createdAt: now() });
      state.messages[main.id] = [];
    }
  }
  state.migrations.critic = true;
  saveNow();
}
let saveTimer = null;
function save() {
  // Saved within 400ms of any change, even while members keep streaming (a timer that restarted on every
  // change could wait as long as the team kept working).
  if (!saveTimer) saveTimer = setTimeout(() => { saveTimer = null; saveNow(); }, 400);
}
function saveNow(retry = true) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = STATE_FILE + '.tmp';
  // Write the new copy and make sure it's on disk, keep the last one as .bak, then swap the new one in.
  const data = Buffer.from(JSON.stringify(state));
  try {
    const fd = fs.openSync(tmp, 'w', 0o600);
    try {
      let off = 0;
      while (off < data.length) { const n = fs.writeSync(fd, data, off, data.length - off); if (n <= 0) throw new Error('no space'); off += n; }
      fs.fsyncSync(fd);
    } finally { fs.closeSync(fd); }
    // Only a complete copy replaces the saved one (a full disk can't leave a half-written file in its place).
    if (fs.statSync(tmp).size !== data.length) throw new Error('the copy on disk is incomplete');
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch { }
    // Out of space: the saved copy is still good, so make room by dropping the older backup, then try once more.
    if (retry && e.code === 'ENOSPC' && fs.existsSync(STATE_FILE + '.bak')) { try { fs.unlinkSync(STATE_FILE + '.bak'); } catch { } return saveNow(false); }
    if (!saveNow.warned || now() - saveNow.warned > 60000) { saveNow.warned = now(); console.error(`  Couldn't save your workspace (${e.code || e.message}). Your last saved copy is kept. Free some disk space.`); broadcast('saveError', { error: e.code === 'ENOSPC' ? 'Your disk is full, so Crew can\'t save. Free some space; nothing saved so far is lost.' : 'Crew couldn\'t save: ' + e.message }); }
    return false;
  }
  try { fs.renameSync(STATE_FILE, STATE_FILE + '.bak'); } catch { }
  fs.renameSync(tmp, STATE_FILE);
  saveNow.warned = 0;
  return true;
}
function ensureDir(d) { try { fs.mkdirSync(d, { recursive: true }); } catch { } }
function tildify(p) { const h = os.homedir(); return p.startsWith(h) ? '~' + p.slice(h.length) : p; }
function untildify(p) { return p.startsWith('~') ? path.join(os.homedir(), p.slice(1)) : p; }

const ws = id => state.workspaces.find(w => w.id === id);
// The folder Claude Code works in for a chat: the chat's own folder if it has one, else the workspace's.
const dirOf = (w, t) => (t && t.dir) || w.dir;
// For routes that take ?wsId=…&t=<thread>: the chat's folder when the thread belongs to that workspace.
function rootFor(w, q) {
  const tid = q && q.get && q.get('t'); if (!tid) return w.dir;
  const f = findThread(tid); return f && f.w.id === w.id ? dirOf(f.w, f.t) : w.dir;
}
// Folders you picked recently, newest first (for the folder picker).
function rememberDir(d) {
  if (!d) return; state.recentDirs = [d, ...(state.recentDirs || []).filter(x => x !== d)].slice(0, 8);
}
const agent = id => state.agents.find(a => a.id === id);
function findChannel(chId) {
  for (const w of state.workspaces) {
    const c = w.channels.find(c => c.id === chId);
    if (c) return { w, c };
  }
  return null;
}
function findThread(tid) {
  for (const w of state.workspaces) for (const c of w.channels) {
    const t = c.threads.find(t => t.id === tid);
    if (t) return { w, c, t };
  }
  return null;
}

// ---------------------------------------------------------------------------
// SSE
// ---------------------------------------------------------------------------
const clients = new Set();
function broadcast(type, data) {
  const payload = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of clients) res.write(payload);
}
const pendingMsg = new Map();
function emitMessage(threadId, msg, immediate = false) {
  // Throttle streaming updates to ~12/s per message.
  const key = msg.id;
  if (immediate) {
    clearTimeout(pendingMsg.get(key));
    pendingMsg.delete(key);
    broadcast('message', { threadId, message: msg });
    return;
  }
  if (pendingMsg.has(key)) return;
  pendingMsg.set(key, setTimeout(() => {
    pendingMsg.delete(key);
    broadcast('message', { threadId, message: msg });
  }, 80));
  if (msg.status === 'working') emitRunning();
}
function emitStructure() { broadcast('state', publicState()); }
function currentActivity(m) {
  const doing = (m.todos || []).find(t => t.status === 'in_progress');
  if (doing) return doing.activeForm || doing.content;
  const b = (m.blocks || [])[m.blocks.length - 1];
  if (b?.kind === 'tool' && b.status === 'running') return (b.label || b.name || 'Working').replace(/^Ran /, 'Running ');
  if (b?.kind === 'text') return 'Writing a reply';
  return m.activity || 'Thinking';
}
const runningList = () => [...running.values()].map(r => ({ threadId: r.threadId, channelId: r.channelId, agentId: r.agentId, startedAt: r.msg.startedAt, activity: currentActivity(r.msg) }));
let runningTimer = null;
function emitRunning() {
  if (runningTimer) return;
  runningTimer = setTimeout(() => { runningTimer = null; broadcast('running', { running: runningList() }); }, 250);
}

function publicState() {
  const { messages, sessions, seen, prefs, ...rest } = state;
  // Last message preview per channel (main thread or latest).
  const previews = {};
  for (const w of state.workspaces) for (const c of w.channels) {
    let last = null;
    for (const t of c.threads) {
      const list = messages[t.id] || [];
      const m = list[list.length - 1];
      if (m && (!last || m.ts > last.ts)) last = m;
    }
    if (last) previews[c.id] = previewOf(last);
  }
  return {
    ...rest,
    previews,
    routines: state.routines || {},
    connectors: Object.fromEntries(Object.entries(state.connectors || {}).map(([k, list]) => [k, list.map(({ headers, ...c }) => ({ ...c, headers: Object.keys(headers || {}) }))])),
    rules: state.rules || {},
    running: runningList(),
    meta: { demo: DEMO, claudeVersion, home: os.homedir(), platform: process.platform, chrome: BROWSER_ON, nativeFolders: !!NATIVE_PICKER },
  };
}
function previewOf(m) {
  const text = finalText(m).replace(/\s+/g, ' ').trim();
  return {
    ts: m.ts, role: m.role, agentId: m.agentId || null, status: m.status,
    text: m.status === 'working' ? 'working…' : (text || (m.error ? 'error' : '')).slice(0, 140),
  };
}
function finalText(m) {
  if (m.role === 'user') return m.text || '';
  const blocks = m.blocks || [];
  let i = blocks.length - 1;
  const out = [];
  while (i >= 0 && blocks[i].kind === 'text') out.unshift(blocks[i--].text);
  return out.join('\n\n');
}

// ---------------------------------------------------------------------------
// Agent runner
// ---------------------------------------------------------------------------
const running = new Map();   // runKey -> { proc, threadId, channelId, agentId, msg }
const chains = new Map();    // `${threadId}:${agentId}` -> Promise (serialize turns per session)

const PERMISSION_MODES = { auto: 'auto', edits: 'acceptEdits', plan: 'plan', bypass: 'bypassPermissions', ask: 'dontAsk' };

function systemPromptFor(a, w, c, dir = w.dir) {
  const others = state.agents.filter(x => x.wsId === w.id && x.id !== a.id)
    .map(x => `- @${x.name}: ${x.role}`).join('\n');
  const cat = w.categories.find(k => k.id === c.catId);
  const where = c.dmAgentId ? 'a direct message with the human owner' : `#${c.name}${cat ? ` (category ${cat.name})` : ''}`;
  return [
    `You are ${a.name}, a member of the "${w.name}" workspace in Crew — a Discord-like team chat where every member is an AI agent (a Claude Code session) that ships real work in the folder ${dir}.`,
    a.role ? `Your role: ${a.role}` : `You don't have a job yet. Ask the owner what they want you to own, which sources to use and what to check with them first, then remember it.`,
    a.instructions ? `Extra instructions from the owner:\n${a.instructions}` : '',
    `You are talking in ${where}. Messages from the human owner arrive as user turns. Messages from other members are quoted with their name.`,
    c.kind === 'room' ? (() => {
      const inRoom = (c.members || []).map(id => agent(id)).filter(Boolean);
      const host = c.agentId === a.id;
      return `#${c.name} is a work room: ${inRoom.map(x => '@' + x.name).join(', ')} work on the owner's tasks together here. ` + (host
        ? `You host it. When the owner gives the room a task, split it into pieces and hand each piece to the room member best suited to it (a line starting with their @Name). Keep your own piece small, and post a short wrap-up once they report back.`
        : `When a room member hands you a piece, do it, then reply in one or two lines with what you did and where it is, so the others can build on it.`);
    })() : '',
    `Other members you can hand work to:\n${others || '(none yet)'}`,
    `To hand work to another member, put their @Name at the START of a line in your final reply, followed by a clear, self-contained ask, e.g.\n@Frontend please fix the date picker in src/DatePicker.tsx — it shows the wrong day for UTC-5 users.\nThat line wakes them up and they start working. Mentioning someone mid-sentence ("@Writer already updated it") is just a reference and does not notify them. Never hand work back to whoever handed it to you; just report what you did. Write the @Name exactly as the member list spells it, in any language (in an Arabic reply too: "@Frontend، أصلح منتقي التاريخ…").`,
    canvasPrompt(),
    `Language: reply in the language the owner writes in (if they write Arabic, answer in Arabic), even when a member handed you the work in English. Keep code, file paths, commands and @Names exactly as they are.`,
    `Style: this is chat. Do the work with your tools, then reply briefly — a sentence or a short list, like a teammate posting an update. Reference files by their path relative to the workspace (e.g. docs/decisions.md). No preamble, no headings unless needed.`,
  ].filter(Boolean).join('\n\n');
}

// Crew's Canvas opens what members make beside the chat, so tell them what it can show.
function canvasPrompt() {
  return [
    `Crew shows your work in Canvas, beside the chat, for the owner to read and use:`,
    `- Markdown or text files you write open as editable documents. PDF, Word (.docx), HTML and image files you create open as previews. Put them in the workspace and mention their path.`,
    `- To make a PDF, write it as HTML and print it${BROWSER_ON ? ` with Chrome: "$CREW_CHROME" --headless --no-pdf-header-footer --print-to-pdf=out.pdf page.html` : ' (for example with a headless browser)'}.`,
    `- A website or web app: start its dev server in the background and say its http://localhost:PORT address; Canvas opens it live and reloads it after your changes. The owner can switch the preview to a phone frame, so for a mobile app run its web target (for example \`npx expo start --web\`) and give that address. For a native simulator, save a screenshot (for example \`xcrun simctl io booted screenshot shot.png\`) and it opens in Canvas.`,
    BROWSER_ON ? `- The browser tools (mcp__chrome__*) drive a real Chrome window that the owner watches live in Canvas. Use them to browse websites, test the app you built, fill in forms and take screenshots. Ask before submitting anything that buys, sends or deletes.` : '',
  ].filter(Boolean).join('\n');
}

// Records a member's Claude Code session, refusing one that another member already has: two members
// sharing a session answer as each other (seen when Crew ran inside a cloud Claude Code session).
function claimSession(key, id, wanted) {
  const owner = Object.keys(state.sessions).find(k => k !== key && state.sessions[k] === id);
  const host = id === process.env.CLAUDE_CODE_SESSION_ID || id === process.env.CLAUDE_CODE_REMOTE_SESSION_ID;
  if (owner || host) {
    console.warn(`  Claude Code put ${key} in session ${id} (${owner ? `already used by ${owner}` : `the Claude Code session Crew runs in`}${wanted ? `, not the ${wanted} Crew asked for` : ''}); not saving it, so the next turn starts its own.`);
    return false;
  }
  state.sessions[key] = id; save(); return true;
}
// Saves from before Crew picked session ids could have several members on one shared session (or on
// the host Claude Code's own). Those members start a clean conversation, with the thread as context.
function repairSharedSessions() {
  const host = new Set([process.env.CLAUDE_CODE_SESSION_ID, process.env.CLAUDE_CODE_REMOTE_SESSION_ID].filter(Boolean));
  const uses = {};
  for (const id of Object.values(state.sessions || {})) uses[id] = (uses[id] || 0) + 1;
  let n = 0;
  for (const [k, id] of Object.entries(state.sessions || {})) if (uses[id] > 1 || host.has(id)) { delete state.sessions[k]; if (state.seen) delete state.seen[k]; n++; }
  if (n) { console.log(`  ${n} member conversation${n > 1 ? "s were" : " was"} on a shared Claude Code session; ${n > 1 ? "each now gets its" : "it now gets its"} own.`); saveNow(); }
  return n;
}

function buildPrompt(threadId, a, text, fromLabel, triggerMsgId) {
  // A Claude Code command ("/mcp", "/context", "/review 12", a skill or plugin command) goes through as typed:
  // Claude Code only runs it when the prompt starts with it.
  if (!fromLabel && /^\/[\w:.-]+(\s|$)/.test(String(text).trim())) return String(text).trim();
  const key = `${threadId}:${a.id}`;
  const list = state.messages[threadId] || [];
  const since = state.seen[key] ?? 0;
  // Everything said in this thread since this agent last spoke (other than the trigger).
  const context = list.slice(since)
    .filter(m => m.id !== triggerMsgId && !(m.role === 'agent' && m.agentId === a.id))
    .map(m => {
      const who = m.role === 'user' ? state.user.name + ' (owner)' : (agent(m.agentId)?.name || 'member');
      const t = (m.role === 'user' ? m.text : finalText(m)) || '';
      return t ? `${who}: ${t.slice(0, 2000)}` : null;
    }).filter(Boolean);
  let prompt = '';
  if (context.length) prompt += `[Recent messages in this channel since your last reply]\n${context.join('\n\n')}\n\n[New message]\n`;
  prompt += fromLabel ? `${fromLabel}:\n${text}` : text;
  return prompt;
}

const MAX_HANDOFFS = Number(process.env.CREW_MAX_HANDOFFS || 8);
const handoffBudget = new Map();   // root message id -> { left, woken:Set }
function enqueueTurn({ threadId, agentId, text, mode = 'auto', fromLabel = null, depth = 0, triggerMsgId = null, chain = [], allow = [], routineId = null, root = null }) {
  root ||= triggerMsgId || uid('r_');
  const found = findThread(threadId);
  const a = agent(agentId);
  if (!found || !a) return null;
  const key = `${threadId}:${agentId}`;
  const msg = {
    id: uid('m_'), role: 'agent', agentId, ts: now(), status: 'queued', blocks: [],
    replyTo: triggerMsgId, mode, depth, routineId,
  };
  state.messages[threadId].push(msg);
  emitMessage(threadId, msg, true);
  emitStructure();
  const prev = chains.get(key) || Promise.resolve();
  const next = prev.then(() => runTurn({ found, a, msg, text, mode, fromLabel, depth, chain: [...chain, agentId], allow, root })).catch(err => {
    msg.status = 'error'; msg.error = String(err?.message || err);
    emitMessage(threadId, msg, true);
  });
  chains.set(key, next);
  return msg;
}

async function runTurn({ found, a, msg, text, mode, fromLabel, depth, chain, allow = [], root }) {
  const { w, c, t } = found;
  const threadId = t.id;
  if (msg.status === 'stopped') return;
  const key = `${threadId}:${a.id}`;
  const prompt = buildPrompt(threadId, a, text, fromLabel, msg.replyTo);
  state.seen[key] = state.messages[threadId].length;
  msg.status = 'working';
  msg.startedAt = now();
  msg.ts = now();
  emitMessage(threadId, msg, true);

  const runKey = msg.id;
  const entry = { threadId, channelId: c.id, agentId: a.id, msg, proc: null };
  running.set(runKey, entry);
  emitStructure();

  try {
    if (DEMO) await demoRun(entry, prompt, allow);
    else await claudeRun(entry, { w, c, t, a, prompt, mode, allow });
  } finally {
    running.delete(runKey);
    if (msg.status === 'working') msg.status = 'done';
    try { msg.canvas = canvasItems(msg, dirOf(w, t), PORT); } catch { }
    if (msg.status === 'done' && (msg.approvals || []).some(x => x.status === 'pending')) msg.status = 'waiting';
    msg.durationMs = now() - msg.startedAt;
    if (msg.routineId) noteRoutineRun(msg);
    // "seen" stays where this turn's prompt was built: whatever was said while it worked is in its next prompt.
    emitMessage(threadId, msg, true);
    emitStructure();
    save();
  }

  // Hand-offs: @mentions of other members in the final reply.
  if ((msg.status === 'done' || msg.status === 'waiting') && depth < MAX_HANDOFF_DEPTH) {
    const reply = finalText(msg);
    // Never hand work back to someone already in this chain (no "FYI @Ops" ping-pong), wake each member at most
    // once per message from you, and stop after MAX_HANDOFFS hand-offs, however members word their replies.
    const budget = handoffBudget.get(root) || { left: MAX_HANDOFFS, woken: new Set() };
    handoffBudget.set(root, budget);
    if (handoffBudget.size > 500) handoffBudget.delete(handoffBudget.keys().next().value);
    for (const { agent: other, ask } of handoffs(reply, w.id, a.id)) {
      if (chain.includes(other.id) || budget.woken.has(other.id)) continue;
      if (budget.left <= 0) { msg.handoffLimit = true; emitMessage(threadId, msg, true); break; }
      budget.left--; budget.woken.add(other.id);
      const where = c.dmAgentId ? 'a direct message' : `#${c.name}`;
      const text = `${a.name} handed you this in ${where}:\n${ask}\n\n(${a.name}'s full message, for context:)\n${reply}`;
      enqueueTurn({ threadId, agentId: other.id, text, mode, depth: depth + 1, triggerMsgId: msg.id, chain, root });
    }
  }
}

// A hand-off is a line that starts with @Name(s): "@Frontend please fix the date picker".
// Mentions in the middle of a sentence are just references and don't wake anyone up.
// Names compare the way people type them: any case, with or without short vowels or the
// stretching ـ, and أ/إ/آ/ا, ة/ه, ى/ي written either way ("@احمد" reaches أحمد).
const foldName = s => String(s || '').normalize('NFC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىی]/g, 'ي');
// Invisible direction marks that Arabic keyboards and copy-paste leave in front of a line.
const BIDI_MARKS = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069\ufeff]/g;
// "@سارة، @أحمد: …", "@سارة و @أحمد …", "@Frontend and @Backend: …"
// "and"/"و" join names only when another @name follows: "@سارة وضعت…" keeps its first word.
const MENTION_RUN = '((?:@[\\p{L}\\p{M}\\p{N}_-]+[\\s,،]*(?:(?:and\\s+|و\\s*)(?=@))?)+)';
const mentionNames = run => [...run.matchAll(/@([\p{L}\p{M}\p{N}_-]+)/gu)].map(x => foldName(x[1]));
function handoffs(text, wsId, exceptId) {
  const lines = String(text).replace(BIDI_MARKS, '').split('\n');
  const out = new Map();
  const re = new RegExp('^\\s*(?:[-*•]\\s+|\\d+[.)]\\s+)?\\**' + MENTION_RUN + '\\**[:،,—-]?\\s*(.*)$', 'u');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(re);
    if (!m) continue;
    const names = mentionNames(m[1]);
    let ask = m[2];
    for (let j = i + 1; j < lines.length && lines[j].trim() && !re.test(lines[j]) && !/^\s*([-*•]|\d+[.)])\s/.test(lines[j]); j++) ask += '\n' + lines[j];
    for (const a of state.agents) {
      if (a.wsId !== wsId || a.id === exceptId || !names.includes(foldName(a.name))) continue;
      out.set(a.id, { agent: a, ask: (out.get(a.id)?.ask ? out.get(a.id).ask + '\n' : '') + ask.trim() });
    }
  }
  return [...out.values()].filter(h => h.ask);
}
function leadingMentions(text, wsId) {
  const m = String(text).replace(BIDI_MARKS, '').match(new RegExp('^\\s*' + MENTION_RUN, 'u'));
  if (!m) return [];
  const names = mentionNames(m[1]);
  return state.agents.filter(a => a.wsId === wsId && names.includes(foldName(a.name)));
}

function childEnv() {
  const env = { ...process.env };
  // Agents are independent sessions, not children of whatever launched the server.
  delete env.CLAUDECODE;
  delete env.CLAUDE_CODE_CHILD_SESSION;
  delete env.CLAUDE_CODE_SESSION_ID;   // started from inside a Claude Code session? members are their own
  // The same for a cloud Claude Code session: without this every member resumed the host's one
  // conversation (all members shared a session id, and one answered as another).
  for (const k of ['CLAUDE_CODE_REMOTE_SESSION_ID', 'CLAUDE_CODE_SYNC_SESSION_REFS', 'CLAUDE_SESSION_INGRESS_TOKEN_FILE',
    'CLAUDE_CODE_MESSAGING_SOCKET', 'CLAUDE_CODE_MESSAGING_TOKEN', 'CLAUDE_CODE_SESSION_ATTENDED', 'CLAUDE_AFTER_LAST_COMPACT', 'CLAUDE_PID']) delete env[k];
  // Claude Code's task list (TaskCreate / TaskUpdate), shown live in Crew.
  if (env.CLAUDE_CODE_ENABLE_TASKS == null) env.CLAUDE_CODE_ENABLE_TASKS = '1';
  if (chrome.bin) env.CREW_CHROME = chrome.bin;
  return env;
}

function claudeRun(entry, { w, c, t, a, prompt, mode, allow = [] }) {
  return new Promise(resolve => {
    const { msg } = entry;
    const key = `${t.id}:${a.id}`;
    const args = ['-p', prompt, '--output-format', 'stream-json', '--verbose', '--include-partial-messages',
      '--append-system-prompt', systemPromptFor(a, w, c, dirOf(w, t)),
      '--permission-mode', PERMISSION_MODES[mode] || 'auto'];
    if (a.model) args.push('--model', a.model);
    // Custom rules (saved with "Always allow") plus anything approved for this one turn.
    const allowed = [...new Set([...(state.rules?.[w.id] || []).map(r => r.rule), ...allow])];
    if (BROWSER_ON) chrome.ensure().catch(() => { });   // the browser tools connect to it on first use
    if (allowed.length) args.push('--allowedTools', ...allowed);
    const mcp = mcpConfigFor(w);
    if (mcp) args.push('--mcp-config', mcp);
    const existing = state.sessions[key];
    if (existing) args.push('--resume', existing);
    else if (t.forkFrom && !t.dir && state.sessions[`${t.forkFrom}:${a.id}`]) args.push('--resume', state.sessions[`${t.forkFrom}:${a.id}`], '--fork-session');
    // A brand-new conversation gets an id Crew picks, so no member can ever end up in another
    // member's (or the host Claude Code's) conversation, whatever the environment says.
    else { entry.newSession = crypto.randomUUID(); args.push('--session-id', entry.newSession); }
    const cwd = dirOf(w, t);
    ensureDir(cwd);
    const proc = track(spawn(CLAUDE_BIN, args, { cwd, env: childEnv(), stdio: ['ignore', 'pipe', 'pipe'], detached: POSIX }), 'member', true);
    entry.proc = proc;
    const parser = makeStreamParser(entry, t.id, key, cwd);
    let buf = '';
    let stderr = '';
    proc.stdout.on('data', d => {
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line) continue;
        try { parser(JSON.parse(line)); } catch { /* non-JSON noise */ }
      }
    });
    proc.stderr.on('data', d => { stderr += d; if (stderr.length > 20000) stderr = stderr.slice(-20000); });
    proc.on('error', err => { msg.status = 'error'; msg.error = err.message; resolve(); });
    proc.on('close', code => {
      if (buf.trim()) { try { parser(JSON.parse(buf.trim())); } catch { } }
      if (msg.status === 'working' && code !== 0) {
        msg.status = 'error';
        msg.error = (stderr.trim().split('\n').slice(-3).join('\n')) || `claude exited with code ${code}`;
      }
      resolve();
    });
  });
}

function makeStreamParser(entry, threadId, key, cwd) {
  const { msg } = entry;
  const streamed = new Set();      // api message ids we got deltas for
  const blockMap = new Map();      // `${apiId}:${index}` -> block
  const toolById = new Map();
  const rel = p => (p && p.startsWith(cwd + '/')) ? p.slice(cwd.length + 1) : p;
  const push = b => { msg.blocks.push(b); return b; };
  const ping = () => emitMessage(threadId, msg);

  return ev => {
    if (ev.session_id && !state.sessions[key]) claimSession(key, ev.session_id, entry.newSession);
    if (ev.session_id) msg.sessionId = ev.session_id;
    switch (ev.type) {
      case 'system':
        if (ev.subtype === 'init') { msg.model = ev.model; msg.permissionMode = ev.permissionMode; msg.envReadyMs = now() - (msg.startedAt || now()); noteClaudeInfo(findThread(threadId)?.w.id, ev); ping(); }
        if (ev.subtype === 'task_summary' && ev.detail) { msg.activity = ev.detail; ping(); }
        break;
      case 'stream_event': {
        if (ev.parent_tool_use_id) break; // subagent internals
        const e = ev.event || {};
        const apiId = ev.api_message_id || 'x';
        if (e.type === 'content_block_start') {
          const cb = e.content_block || {};
          streamed.add(apiId);
          if (cb.type === 'text') blockMap.set(`${apiId}:${e.index}`, push({ kind: 'text', text: '' }));
          else if (cb.type === 'tool_use') {
            const b = push({ kind: 'tool', id: cb.id, name: cb.name, input: {}, status: 'running', partial: '' });
            blockMap.set(`${apiId}:${e.index}`, b); toolById.set(cb.id, b);
          }
        } else if (e.type === 'content_block_delta') {
          const b = blockMap.get(`${apiId}:${e.index}`);
          if (!b) break;
          if (e.delta?.type === 'text_delta') { b.text += e.delta.text; ping(); }
          else if (e.delta?.type === 'input_json_delta') { b.partial += e.delta.partial_json || ''; }
        }
        break;
      }
      case 'assistant': {
        if (ev.parent_tool_use_id) break;
        const m = ev.message || {};
        const fromStream = streamed.has(m.id);
        for (const cb of m.content || []) {
          if (cb.type === 'text' && !fromStream && cb.text) push({ kind: 'text', text: cb.text });
          if (cb.type === 'tool_use') {
            let b = toolById.get(cb.id);
            if (!b) { b = push({ kind: 'tool', id: cb.id, name: cb.name, status: 'running' }); toolById.set(cb.id, b); }
            b.input = cb.input || {};
            delete b.partial;
            Object.assign(b, summarizeTool(cb.name, b.input, rel));
            if (applyTodos(msg, cb.name, b.input, cb.id)) b.todo = true;
            // Rewind: keep each file as it was before this turn first touches it.
            if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(cb.name)) checkpointFile(threadId, msg, b.input.file_path || b.input.notebook_path, cwd);
          }
        }
        ping();
        break;
      }
      case 'user': {
        if (ev.parent_tool_use_id) break;
        for (const cb of ev.message?.content || []) {
          if (cb.type !== 'tool_result') continue;
          const b = toolById.get(cb.tool_use_id);
          if (!b) continue;
          b.status = cb.is_error ? 'error' : 'done';
          const content = typeof cb.content === 'string' ? cb.content
            : Array.isArray(cb.content) ? cb.content.map(x => x.text || '').join('\n') : '';
          b.result = content.slice(0, 4000);
          if (b.name === 'TaskCreate') { const t = (msg.todos || []).find(x => x.toolUseId === cb.tool_use_id); const id = content.match(/Task #(\S+?)[: ]/)?.[1]; if (t && id) t.id = id; }
        }
        msg.canvas = canvasItems(msg, cwd, PORT);   // files and previews so far, for Canvas
        ping();
        break;
      }
      default:
        if (ev.type === 'result' || 'total_cost_usd' in ev) {
          msg.costUsd = ev.total_cost_usd;
          // Tools the permission mode refused become approval cards (Allow once / Always allow / Deny).
          for (const d of ev.permission_denials || []) {
            msg.approvals ||= [];
            if (msg.approvals.some(x => x.toolUseId === d.tool_use_id)) continue;
            msg.approvals.push(approvalFrom(d.tool_name, d.tool_input || {}, d.tool_use_id, cwd, msg.routineId));
          }
          msg.apiMs = ev.duration_ms;
          msg.turns = ev.num_turns;
          if (ev.is_error || (ev.subtype && ev.subtype !== 'success')) {
            msg.status = 'error';
            msg.error = typeof ev.result === 'string' && ev.result ? ev.result : (ev.subtype || 'error');
          } else {
            msg.status = 'done';
            if (!finalText(msg) && typeof ev.result === 'string' && ev.result) push({ kind: 'text', text: ev.result });
          }
          for (const b of msg.blocks) if (b.kind === 'tool' && b.status === 'running') b.status = 'done';
          ping();
        }
    }
  };
}

// ---------------------------------------------------------------- approvals, rules, connectors, routines
function approvalFrom(tool, input, toolUseId, cwd, routineId) {
  const rel = p => (p && cwd && p.startsWith(cwd + '/')) ? p.slice(cwd.length + 1) : p;
  const sum = summarizeTool(tool, input, rel);
  const cmd = String(input.command || '').trim();
  const first = cmd.split(/\s+/)[0] || '';
  const once = tool === 'Bash' && cmd ? `Bash(${cmd})` : tool;
  const always = tool === 'Bash' && first ? `Bash(${first}:*)` : tool;
  const warn = [];
  if (/\b(rm|drop|delete|truncate|reset --hard|push --force|-rf)\b/i.test(cmd)) warn.push("This can't be undone");
  if (/\b(curl|wget|scp|ssh|git push|npm publish|gh |mail|sendmail)\b/i.test(cmd) || tool === 'WebFetch') warn.push('This shares your data outside this chat');
  if (/(passwd|chmod|chown|sudo|\.ssh|credentials|\.env)/i.test(cmd + JSON.stringify(input))) warn.push('This changes sign-in or security settings');
  return { id: uid('ap_'), toolUseId, tool, title: sum.label, detail: cmd || sum.file || input.url || '', once, always,
    alwaysLabel: tool === 'Bash' ? `${first} commands` : `${tool} actions`, warn, status: 'pending', ts: now(),
    expiresAt: routineId ? now() + 30 * 60 * 1000 : null };
}
function mcpConfigFor(w) {
  const list = (state.connectors?.[w.id] || []).filter(c => c.enabled !== false);
  const browser = BROWSER_ON && !list.some(c => c.key === 'chrome') ? chrome.mcpServer() : null;
  if (!list.length && !browser) return null;
  const mcpServers = browser ? { chrome: browser } : {};
  for (const c of list) mcpServers[c.key] = c.kind === 'command' ? { command: c.command, args: c.args || [] } : { type: 'http', url: c.url, headers: c.headers || {} };
  const file = path.join(DATA_DIR, `mcp-${w.id}.json`);
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, JSON.stringify({ mcpServers }, null, 2), { mode: 0o600 });
  try { fs.chmodSync(file, 0o600); } catch { }
  return file;
}
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
// A schedule Crew can run, or the reason it can't: { schedule } | { error }.
function cleanSchedule(sch) {
  if (!sch || typeof sch !== 'object' || Array.isArray(sch)) return { error: 'Give the routine a schedule.' };
  const kind = String(sch.kind || '');
  if (kind === 'interval') {
    const every = Number(sch.every), unit = sch.unit === 'hours' ? 'hours' : 'minutes';
    if (!Number.isFinite(every) || every < (unit === 'hours' ? 1 : 5) || every > (unit === 'hours' ? 168 : 10080)) return { error: 'Repeat every 5 minutes to 7 days.' };
    return { schedule: { kind, every: Math.round(every), unit } };
  }
  if (!['daily', 'weekdays', 'weekly'].includes(kind)) return { error: 'Schedules are: every N minutes or hours, daily, weekdays, or weekly.' };
  const m = String(sch.time ?? '09:00').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m || +m[1] > 23 || +m[2] > 59) return { error: 'Use a time like 09:00 or 17:30.' };
  const out = { kind, time: `${m[1].padStart(2, '0')}:${m[2]}` };
  if (kind === 'weekly') { const day = Number(sch.day ?? 1); if (!Number.isInteger(day) || day < 0 || day > 6) return { error: 'Pick a day of the week.' }; out.day = day; }
  return { schedule: out };
}
function nextRunAt(sch, from = now()) {
  if (!sch || typeof sch !== 'object') return null;
  const d = new Date(from);
  if (sch.kind === 'interval') return from + Math.max(5, Number(sch.every) || 60) * 60 * 1000 * (sch.unit === 'hours' ? 60 : 1);
  const [h, m] = String(sch.time || '09:00').split(':').map(Number);
  for (let i = 0; i < 8; i++) {
    const c = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, h, m, 0, 0);
    if (+c <= from) continue;
    const wd = c.getDay();
    if (sch.kind === 'weekdays' && (wd === 0 || wd === 6)) continue;
    if (sch.kind === 'weekly' && wd !== Number(sch.day ?? 1)) continue;
    return +c;
  }
  return from + 86400000;
}
function routinesOf(wsId) { return (state.routines ||= {})[wsId] ||= []; }
function findRoutine(id) { for (const [wsId, list] of Object.entries(state.routines || {})) { const r = list.find(x => x.id === id); if (r) return { wsId, r }; } return null; }
function runRoutine(r, w, { test = false } = {}) {
  const c = w.channels.find(x => x.id === r.channelId) || w.channels.find(x => !x.dmAgentId);
  const a = agent(r.agentId);
  if (!c || !a) return null;
  const t = c.threads.find(x => x.main);
  const um = { id: uid('m_'), role: 'user', text: r.instruction, ts: now(), routine: { id: r.id, name: r.name, test } };
  state.messages[t.id].push(um); emitMessage(t.id, um, true);
  const m = enqueueTurn({ threadId: t.id, agentId: a.id, text: `(Routine "${r.name}"${test ? ', test run' : ''}) ${r.instruction}`, mode: r.mode || 'auto', triggerMsgId: um.id, routineId: r.id });
  r.runs = [{ id: uid('run_'), ts: now(), status: 'running', msgId: m?.id, threadId: t.id, test }, ...(r.runs || [])].slice(0, 20);
  save(); emitStructure();
  return m;
}
function noteRoutineRun(msg) {
  const f = findRoutine(msg.routineId); if (!f) return;
  const run = (f.r.runs || []).find(x => x.msgId === msg.id); if (!run) return;
  run.status = msg.status === 'error' ? 'failed' : msg.status === 'waiting' ? 'waiting' : 'succeeded';
  run.finishedAt = now();
}
setInterval(() => {
  for (const w of state?.workspaces || []) for (const r of routinesOf(w.id)) {
    if (!r.enabled) continue;
    try {
      // A routine saved before schedules were checked gets repaired or paused, never crashes Crew.
      const sc = cleanSchedule(r.schedule);
      if (sc.error) { r.enabled = false; r.error = 'Paused: ' + sc.error; save(); emitStructure(); continue; }
      r.schedule = sc.schedule;
      r.nextAt ||= nextRunAt(r.schedule);
      if (now() >= r.nextAt) { r.nextAt = nextRunAt(r.schedule, now() + 1000); runRoutine(r, w); }
    } catch (e) { r.enabled = false; r.error = 'Paused: ' + e.message; console.error('  routine', r.id, e.message); }
  }
  // Approvals raised by routines expire after 30 minutes.
  for (const [tid, list] of Object.entries(state?.messages || {})) for (const m of list) for (const ap of m.approvals || []) {
    if (ap.status === 'pending' && ap.expiresAt && now() > ap.expiresAt) { ap.status = 'expired'; if (m.status === 'waiting') m.status = 'done'; emitMessage(tid, m, true); }
  }
}, 20000);

function countLines(s) { return s ? String(s).split('\n').length : 0; }
function summarizeTool(name, input = {}, rel = x => x) {
  const f = rel(input.file_path || input.notebook_path || input.path || '');
  const short = (s, n = 80) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  switch (name) {
    case 'Read': return { verb: 'read', label: `Read ${f}`, file: f };
    case 'Edit': case 'MultiEdit': {
      const edits = input.edits || [input];
      let add = 0, del = 0;
      for (const e of edits) { add += countLines(e.new_string); del += countLines(e.old_string); }
      return { verb: 'edited', label: `Edited ${f}`, file: f, add, del };
    }
    case 'Write': return { verb: 'wrote', label: `Created ${f}`, file: f, add: countLines(input.content), del: 0 };
    case 'NotebookEdit': return { verb: 'edited', label: `Edited ${f}`, file: f };
    case 'Bash': return { verb: 'ran', label: input.description ? input.description : `Ran ${short(input.command, 60)}`, command: short(input.command, 400) };
    case 'Grep': return { verb: 'searched', label: `Searched for "${short(input.pattern, 50)}"` };
    case 'Glob': return { verb: 'searched', label: `Found files ${short(input.pattern, 50)}` };
    case 'WebSearch': return { verb: 'browsed', label: `Searched the web for "${short(input.query, 50)}"` };
    case 'WebFetch': return { verb: 'browsed', label: `Opened ${short(input.url, 60)}`, url: input.url };
    case 'Task': case 'Agent': return { verb: 'delegated', label: `Ran a subagent: ${short(input.description || input.prompt, 60)}` };
    case 'TodoWrite': case 'TaskCreate': case 'TaskUpdate': return { verb: 'planned', label: 'Updated the plan' };
    case 'Skill': return { verb: 'used', label: `Used skill ${input.skill || ''}` };
    default: {
      if (name.startsWith('mcp__chrome__')) {   // Crew's browser tools, said the way a person would
        const t = name.slice(13); const host = u => { try { return new URL(/^[a-z]+:/i.test(u) ? u : 'https://' + u).host; } catch { return short(u, 40); } };
        const label = { browser_navigate: `Opened ${host(input.url || '')} in Chrome`, browser_snapshot: 'Read the page', browser_click: `Clicked ${input.text ? '"' + short(input.text, 40) + '"' : 'on the page'}`,
          browser_type: `Typed "${short(input.text, 40)}"`, browser_select: `Chose "${short(input.option, 40)}"`, browser_press_key: `Pressed ${input.key || 'a key'}`, browser_scroll: 'Scrolled the page',
          browser_screenshot: 'Looked at the page', browser_wait: input.text ? `Waited for "${short(input.text, 40)}"` : 'Waited', browser_navigate_back: 'Went back', browser_reload: 'Reloaded the page',
          browser_evaluate: 'Ran a script on the page', browser_tabs: input.url ? `Opened a tab: ${host(input.url)}` : 'Checked the tabs' }[t] || `Used Chrome (${t})`;
        return { verb: 'browsed', label, url: input.url };
      }
      return { verb: 'used', label: name.startsWith('mcp__') ? `Used ${name.split('__').slice(1).join(' › ')}` : `Used ${name}` };
    }
  }
}

// Demo mode: no Claude CLI available. Simulates a session so the UI can be explored.
function demoRun(entry, prompt, allow = []) {
  const { msg, threadId } = entry;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const a = agent(entry.agentId);
  return (async () => {
    const lastLine = prompt.split('\n').filter(Boolean).pop() || '';
    msg.envReadyMs = 300 + Math.round(Math.random() * 200);
    // Risky asks pause for approval, the way a real session's permission mode would.
    const risky = lastLine.match(/\b(git push|deploy|publish|rm -rf|delete|send (?:the )?email)\b/i);
    if (risky && !allow.length) {
      const cmd = /push/i.test(risky[0]) ? 'git push origin main' : /deploy|publish/i.test(risky[0]) ? 'npm run deploy' : /email/i.test(risky[0]) ? 'node scripts/send-email.js' : 'rm -rf dist';
      msg.blocks.push({ kind: 'tool', id: uid('t_'), name: 'Bash', status: 'error', ...summarizeTool('Bash', { command: cmd, description: `Run ${cmd}` }), result: 'Permission to use Bash has been denied.' });
      msg.approvals = [approvalFrom('Bash', { command: cmd }, uid('tu_'), null, msg.routineId)];
      msg.blocks.push({ kind: 'text', text: `I need your OK before running \`${cmd}\`.` });
      return;
    }
    const steps = [
      summarizeTool('Glob', { pattern: '**/*.md' }),
      summarizeTool('Read', { file_path: 'docs/decisions.md' }),
      summarizeTool('Edit', { file_path: 'docs/decisions.md', old_string: 'a', new_string: 'a\nb\nc' }),
    ];
    for (const s of steps) {
      if (msg.status !== 'working') return;
      const b = { kind: 'tool', id: uid('t_'), name: 'demo', status: 'running', ...s };
      msg.blocks.push(b); emitMessage(threadId, msg);
      await sleep(700);
      b.status = 'done'; emitMessage(threadId, msg);
    }
    const reply = `(${a?.name || 'Agent'} · demo mode — install the Claude Code CLI to run real sessions)\n\nGot it: "${lastLine.slice(0, 160)}". Recorded in docs/decisions.md.`;
    const tb = { kind: 'text', text: '' };
    msg.blocks.push(tb);
    for (const word of reply.split(/(\s+)/)) {
      if (msg.status !== 'working') return;
      tb.text += word; emitMessage(threadId, msg);
      await sleep(18);
    }
    msg.status = 'done';
  })();
}


// ---------------------------------------------------------------- live to-do list
// Claude Code's task list: TaskCreate / TaskUpdate (or the older TodoWrite). Kept on the reply as
// msg.todos = [{ id, content, activeForm, status: pending | in_progress | completed }].
function applyTodos(msg, name, input = {}, toolUseId) {
  if (name === 'TodoWrite' && Array.isArray(input.todos)) {
    msg.todos = input.todos.map((t, i) => ({ id: String(i + 1), content: String(t.content || ''), activeForm: String(t.activeForm || t.content || ''), status: t.status || 'pending' }));
    return true;
  }
  if (name === 'TaskCreate') {
    msg.todos ||= [];
    msg.todos.push({ id: null, toolUseId, content: String(input.subject || input.content || input.description || 'Task'), activeForm: String(input.activeForm || input.subject || ''), status: 'pending' });
    return true;
  }
  if (name === 'TaskUpdate') {
    msg.todos ||= [];
    const id = String(input.taskId ?? '');
    const t = msg.todos.find(x => x.id === id) || (/^\d+$/.test(id) && !msg.todos.some(x => x.id) ? msg.todos[Number(id) - 1] : null);
    if (!t) return true;
    if (input.status === 'deleted') msg.todos.splice(msg.todos.indexOf(t), 1);
    else { if (input.status) t.status = input.status; if (input.subject) t.content = input.subject; if (input.activeForm) t.activeForm = input.activeForm; }
    return true;
  }
  return false;
}

// ---------------------------------------------------------------- rewind (checkpoints)
// Like Claude Code: before a turn first edits or creates a file, its content is saved against the
// owner's message that started the turn. Rewinding to a message puts every file touched since back
// the way it was (created files are removed). Changes made by shell commands aren't tracked.
const CP_FILE = path.join(DATA_DIR, 'checkpoints.json');
let checkpoints = {};
try { checkpoints = JSON.parse(fs.readFileSync(CP_FILE, 'utf8')); } catch { }
let cpTimer = null;
function saveCheckpointsNow() { try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(CP_FILE + '.tmp', JSON.stringify(checkpoints), { mode: 0o600 }); fs.renameSync(CP_FILE + '.tmp', CP_FILE); } catch { } }
function saveCheckpoints() { clearTimeout(cpTimer); cpTimer = setTimeout(saveCheckpointsNow, 300); }
function turnOwnerMessage(threadId, msg) {
  const list = state.messages[threadId] || [];
  const i = list.indexOf(msg);
  for (let k = (i < 0 ? list.length : i) - 1; k >= 0; k--) if (list[k].role === 'user') return list[k];
  return null;
}
function checkpointFile(threadId, msg, file, cwd) {
  if (!file) return;
  const abs = path.resolve(cwd, file);
  try { safeJoin(cwd, path.relative(path.resolve(cwd), abs)); } catch { return; }   // outside the workspace: not Crew's to restore
  const owner = turnOwnerMessage(threadId, msg); if (!owner) return;
  const cp = checkpoints[owner.id] ||= { threadId, ts: owner.ts, files: {} };
  if (abs in cp.files) return;
  try { const st = fs.statSync(abs); cp.files[abs] = st.size <= 2 * 1024 * 1024 ? fs.readFileSync(abs, 'utf8') : { tooLarge: true }; }
  catch { cp.files[abs] = null; }   // didn't exist: rewinding removes it
  saveCheckpoints();
}
function lineDiff(a, b) {
  const A = a == null ? [] : String(a).split('\n'), B = b == null ? [] : String(b).split('\n');
  if (a != null && A.at(-1) === '') A.pop(); if (b != null && B.at(-1) === '') B.pop();
  if (A.length * B.length > 4e6) { const m = new Map(); for (const x of A) m.set(x, (m.get(x) || 0) + 1); let common = 0; for (const x of B) if (m.get(x) > 0) { common++; m.set(x, m.get(x) - 1); } return { add: B.length - common, del: A.length - common }; }
  const prev = new Array(B.length + 1).fill(0), cur = new Array(B.length + 1).fill(0);
  for (let i = 1; i <= A.length; i++) { for (let j = 1; j <= B.length; j++) cur[j] = A[i - 1] === B[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]); prev.splice(0, prev.length, ...cur); }
  const lcs = prev[B.length];
  return { add: B.length - lcs, del: A.length - lcs };
}
const readNow = abs => { try { return fs.readFileSync(abs, 'utf8'); } catch { return null; } };
function rewindPoints(threadId, cwd) {
  const list = (state.messages[threadId] || []).filter(m => m.role === 'user');
  const rel = p => p.startsWith(cwd + '/') ? p.slice(cwd.length + 1) : p;
  return list.map((m, i) => {
    const cp = checkpoints[m.id];
    const files = [];
    if (cp) for (const [abs, before] of Object.entries(cp.files)) {
      if (before && before.tooLarge) continue;
      // after = this file as the next owner message found it, or as it is now
      let after; for (const n of list.slice(i + 1)) { const c2 = checkpoints[n.id]; if (c2 && abs in c2.files) { after = c2.files[abs]; break; } }
      if (after === undefined) after = readNow(abs);
      const d = lineDiff(before, after); if (d.add || d.del) files.push({ path: rel(abs), ...d });
    }
    // what restoring to before this message changes (everything from here on, back to the earliest copy)
    const restore = {}; for (const n of list.slice(i)) { const c2 = checkpoints[n.id]; if (c2) for (const [abs, before] of Object.entries(c2.files)) if (!(abs in restore) && !(before && before.tooLarge)) restore[abs] = before; }
    const back = []; for (const [abs, before] of Object.entries(restore)) { const d = lineDiff(readNow(abs), before); if (d.add || d.del) back.push({ path: rel(abs), ...d }); }
    return { mid: m.id, text: m.text, ts: m.ts, files, add: files.reduce((s, f) => s + f.add, 0), del: files.reduce((s, f) => s + f.del, 0), restore: back };
  });
}

function stopThread(threadId) {
  let n = 0;
  for (const [k, r] of running) if (r.threadId === threadId) {
    r.msg.status = 'stopped';
    try { r.proc?.kill('SIGINT'); } catch { }
    n++;
  }
  for (const m of state.messages[threadId] || []) if (m.status === 'queued') { m.status = 'stopped'; emitMessage(threadId, m, true); n++; }
  return n;
}

// ---------------------------------------------------------------------------
// Terminal (Claude Code REPL-style; lines starting with ! run in the shell)
// ---------------------------------------------------------------------------
const terms = new Map(); // wsId -> { lines: [], proc, sessionId, mode }
function term(wsId) {
  if (!terms.has(wsId)) terms.set(wsId, { lines: [], proc: null, sessionId: null, mode: 'auto' });
  return terms.get(wsId);
}
function termOut(wsId, kind, text) {
  const t = term(wsId);
  const line = { kind, text, ts: now() };
  t.lines.push(line);
  if (t.lines.length > 800) t.lines.splice(0, t.lines.length - 800);
  broadcast('term', { wsId, line });
}
function termInput(w, input, mode) {
  const t = term(w.id);
  if (t.proc) { termOut(w.id, 'warn', 'Busy — press Esc (stop) first.'); return; }
  t.mode = mode || t.mode;
  ensureDir(w.dir);
  if (input.startsWith('!')) {
    const cmd = input.slice(1).trim();
    termOut(w.id, 'cmd', '! ' + cmd);
    // Its own process group, so Esc stops the whole command line ("cmd1; cmd2", pipes, sub-shells).
    const proc = track(spawn(process.env.SHELL || 'bash', ['-lc', cmd], { cwd: w.dir, env: childEnv(), detached: POSIX }), 'shell', true);
    t.proc = proc;
    const out = k => d => String(d).replace(/\r/g, '').split('\n').forEach((l, i, arr) => { if (l || i < arr.length - 1) termOut(w.id, k, l); });
    proc.stdout.on('data', out('out'));
    proc.stderr.on('data', out('err'));
    proc.on('close', code => { t.proc = null; if (code) termOut(w.id, 'dim', `exit ${code}`); broadcast('termStatus', { wsId: w.id, busy: false }); });
    broadcast('termStatus', { wsId: w.id, busy: true });
    return;
  }
  termOut(w.id, 'prompt', '> ' + input);
  if (DEMO) { termOut(w.id, 'text', 'Demo mode: the Claude Code CLI was not found. Lines starting with ! still run in your shell.'); return; }
  const args = ['-p', input, '--output-format', 'stream-json', '--verbose', '--permission-mode', PERMISSION_MODES[t.mode] || 'auto'];
  if (t.sessionId) args.push('--resume', t.sessionId);
  const proc = track(spawn(CLAUDE_BIN, args, { cwd: w.dir, env: childEnv(), stdio: ['ignore', 'pipe', 'pipe'], detached: POSIX }), 'cli', true);
  t.proc = proc;
  broadcast('termStatus', { wsId: w.id, busy: true });
  let buf = '';
  const rel = p => (p && p.startsWith(w.dir + '/')) ? p.slice(w.dir.length + 1) : p;
  proc.stdout.on('data', d => {
    buf += d; let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line) continue;
      let ev; try { ev = JSON.parse(line); } catch { continue; }
      if (ev.session_id) t.sessionId = ev.session_id;
      if (ev.type === 'system' && ev.subtype === 'init') t.model = ev.model;
      if (ev.type === 'assistant' && !ev.parent_tool_use_id) for (const cb of ev.message?.content || []) {
        if (cb.type === 'text' && cb.text) cb.text.split('\n').forEach(l => termOut(w.id, 'text', l));
        if (cb.type === 'tool_use') termOut(w.id, 'tool', summarizeTool(cb.name, cb.input, rel).label);
      }
      if (ev.type === 'user' && !ev.parent_tool_use_id) for (const cb of ev.message?.content || []) {
        if (cb.type === 'tool_result') {
          const s = typeof cb.content === 'string' ? cb.content : Array.isArray(cb.content) ? cb.content.map(x => x.text || '').join('\n') : '';
          const lines = s.split('\n').filter(Boolean);
          if (lines.length) termOut(w.id, cb.is_error ? 'err' : 'result', lines[0].slice(0, 200) + (lines.length > 1 ? `  … +${lines.length - 1} lines` : ''));
        }
      }
      if (ev.type === 'result' && ev.is_error) termOut(w.id, 'err', String(ev.result || ev.subtype));
    }
  });
  let stderr = '';
  proc.stderr.on('data', d => { stderr += d; });
  proc.on('close', code => {
    t.proc = null;
    if (code && stderr.trim()) termOut(w.id, 'err', stderr.trim().split('\n').slice(-2).join(' '));
    broadcast('termStatus', { wsId: w.id, busy: false, model: t.model });
  });
}

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg' };

function send(res, code, body, type = 'application/json') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}
async function readBody(req, limit = 25 * 1024 * 1024) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > limit) throw new Error('Body too large'); chunks.push(c); }
  return Buffer.concat(chunks);
}
async function json(req) { const b = await readBody(req, 2 * 1024 * 1024); if (!b.length) return {}; const v = JSON.parse(b.toString('utf8')); return v && typeof v === 'object' ? v : {}; }
function safeJoin(root0, p) {
  const root = path.resolve(root0);
  const full = path.resolve(root, p || '.');
  if (full !== root && !full.startsWith(root + path.sep)) throw new Error('Path outside workspace');
  // Follow symlinks too: a link inside the workspace that points outside it is refused.
  let realRoot; try { realRoot = fs.realpathSync(root); } catch { return full; }
  let probe = full, rest = '';
  while (true) {
    try { const real = path.join(fs.realpathSync(probe), rest); if (real !== realRoot && !real.startsWith(realRoot + path.sep)) throw Object.assign(new Error('Path outside workspace'), { outside: true }); return full; }
    catch (e) { if (e.outside) throw e; const up = path.dirname(probe); if (up === probe) return full; rest = path.join(path.basename(probe), rest); probe = up; }
  }
}
const slug = s => String(s || '').trim().toLowerCase().replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);

const routes = [];
const route = (method, pattern, fn) => routes.push({ method, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn });

route('GET', '/api/state', (req, res) => send(res, 200, publicState()));

route('GET', '/api/events', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
  res.write(`retry: 1500\n\n`);
  clients.add(res);
  const ka = setInterval(() => res.write(': ka\n\n'), 20000);
  req.on('close', () => { clearInterval(ka); clients.delete(res); });
});

route('GET', '/api/threads/:tid/messages', (req, res, p) => send(res, 200, state.messages[p.tid] || []));

route('POST', '/api/threads/:tid/messages', async (req, res, p) => {
  const body = await json(req);
  const found = findThread(p.tid);
  if (!found) return send(res, 404, { error: 'thread not found' });
  const text = String(body.text || '').trim();
  if (!text) return send(res, 400, { error: 'empty' });
  const list = state.messages[p.tid];
  const dmAgent = found.c.dmAgentId && agent(found.c.dmAgentId);
  if (dmAgent && !dmAgent.role) { dmAgent.role = text.replace(/\s+/g, ' ').slice(0, 600); save(); }
  const replied = body.replyTo ? list.find(m => m.id === body.replyTo) : null;
  const userMsg = { id: uid('m_'), role: 'user', text, ts: now(), attachments: body.attachments || [], replyTo: replied?.id || null };
  list.push(userMsg);
  emitMessage(p.tid, userMsg, true);
  // A new thread takes its name from its first message.
  if (!found.t.main && /^New thread( \d+)?$/.test(found.t.title) && list.filter(m => m.role === 'user').length === 1) {
    found.t.title = text.replace(/\s+/g, ' ').replace(/^@\S+\s*/, '').slice(0, 40) + (text.length > 40 ? '…' : '');
  }
  // Route: a message that *starts* with @mentions goes to those members ("@Frontend @Designer …").
  // Otherwise the selected member handles it and can hand work to anyone mentioned in the text.
  let targets = leadingMentions(text, found.w.id);
  if (!targets.length && replied?.role === 'agent' && agent(replied.agentId)) targets = [agent(replied.agentId)];
  const quote = replied ? `(Replying to ${replied.role === 'user' ? 'my earlier message' : agent(replied.agentId)?.name + "'s message"}: "${(replied.role === 'user' ? replied.text : finalText(replied)).replace(/\s+/g, ' ').slice(0, 400)}")\n\n` : '';
  if (!targets.length) {
    const a = agent(body.agentId) || agent(found.t.agentId) || agent(found.c.dmAgentId) || agent(found.c.agentId)
      || state.agents.find(x => x.wsId === found.w.id);
    if (a) targets = [a];
  }
  for (const a of targets) enqueueTurn({ threadId: p.tid, agentId: a.id, text: quote + text, mode: body.mode, triggerMsgId: userMsg.id });
  state.reads[found.c.id] = now();
  save(); emitStructure();
  send(res, 200, { ok: true, message: userMsg });
});

route('GET', '/api/inbox', (req, res, p, q) => {
  const w = ws(q.get('wsId')); if (!w) return send(res, 404, {});
  const out = [];
  for (const c of w.channels) for (const t of c.threads) for (const m of state.messages[t.id] || []) {
    if (m.role !== 'agent' || m.status === 'working' || m.status === 'queued') continue;
    out.push({ channelId: c.id, threadId: t.id, threadTitle: t.title, agentId: m.agentId, ts: m.ts, status: m.status, costUsd: m.costUsd || 0, durationMs: m.durationMs || 0,
      files: (m.blocks || []).filter(b => b.kind === 'tool' && (b.verb === 'edited' || b.verb === 'wrote') && b.file).map(b => ({ file: b.file, add: b.add || 0, del: b.del || 0 })), text: (finalText(m) || m.error || '').replace(/\s+/g, ' ').slice(0, 300) });
  }
  out.sort((a, b) => b.ts - a.ts);
  send(res, 200, out.slice(0, 80));
});

// Every Claude Code session in a workspace: one per member per chat (a chat keeps one session per member).
route('GET', '/api/sessions', (req, res, p, q) => {
  const w = ws(q.get('wsId')); if (!w) return send(res, 404, {});
  const out = [];
  for (const c of w.channels) for (const t of c.threads) {
    const last = new Map();
    for (const m of state.messages[t.id] || []) if (m.role === 'agent' && m.agentId) last.set(m.agentId, m);
    for (const k of Object.keys(state.sessions || {})) if (k.startsWith(t.id + ':')) { const aid = k.slice(t.id.length + 1); if (!last.has(aid)) last.set(aid, null); }
    for (const [agentId, m] of last) {
      if (!state.agents.some(a => a.id === agentId)) continue;
      out.push({ channelId: c.id, threadId: t.id, threadTitle: t.title, main: !!t.main, agentId, dir: tildify(dirOf(w, t)), ts: m?.ts || t.createdAt || 0, status: m?.status || 'idle',
        text: m ? (finalText(m) || m.error || '').replace(/\s+/g, ' ').slice(0, 160) : '' });
    }
  }
  out.sort((a, b) => b.ts - a.ts);
  send(res, 200, out.slice(0, 300));
});

route('POST', '/api/threads/:tid/stop', (req, res, p) => { const n = stopThread(p.tid); emitStructure(); send(res, 200, { stopped: n }); });
route('GET', '/api/threads/:tid/rewind', (req, res, p) => {
  const f = findThread(p.tid); if (!f) return send(res, 404, {});
  send(res, 200, { points: rewindPoints(p.tid, dirOf(f.w, f.t)) });
});
route('POST', '/api/threads/:tid/rewind', async (req, res, p) => {
  const b = await json(req); const f = findThread(p.tid); if (!f) return send(res, 404, {});
  const list = state.messages[p.tid] || [];
  const at = list.findIndex(m => m.id === b.mid && m.role === 'user'); if (at < 0) return send(res, 400, { error: 'That message is gone' });
  stopThread(p.tid);
  const mode = ['both', 'code', 'conversation'].includes(b.mode) ? b.mode : 'both';
  const owners = list.slice(at).filter(m => m.role === 'user');
  const restored = [];
  if (mode !== 'conversation') {
    const target = {};
    for (const m of owners) { const cp = checkpoints[m.id]; if (cp) for (const [abs, before] of Object.entries(cp.files)) if (!(abs in target) && !(before && before.tooLarge)) target[abs] = before; }
    for (const [abs, before] of Object.entries(target)) {
      try { const root = dirOf(f.w, f.t); safeJoin(root, path.relative(path.resolve(root), path.resolve(abs))); } catch { continue; }   // only inside the workspace (no "..", no symlinks out)
      try { if (before == null) { if (fs.existsSync(abs)) fs.unlinkSync(abs); } else { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, before); } restored.push(path.relative(f.w.dir, abs)); } catch { }
    }
  }
  const text = list[at].text;
  if (mode !== 'code') {
    // The conversation goes back to before this message; members start fresh sessions with what's left as context.
    state.messages[p.tid] = list.slice(0, at);
    for (const m of owners) delete checkpoints[m.id];
    for (const k of Object.keys(state.sessions)) if (k.startsWith(p.tid + ':')) delete state.sessions[k];
    for (const k of Object.keys(state.seen)) if (k.startsWith(p.tid + ':')) state.seen[k] = 0;
    saveCheckpoints();
  }
  save(); emitStructure(); broadcast('threadReset', { threadId: p.tid });
  send(res, 200, { ok: true, text, restored, mode });
});

route('POST', '/api/channels/:cid/threads', async (req, res, p) => {
  const body = await json(req);
  const found = findChannel(p.cid);
  if (!found) return send(res, 404, { error: 'channel not found' });
  const main = found.c.threads.find(t => t.main) || found.c.threads[0];
  // A chat can work in its own folder (Claude Code works in one folder per session). Then, or when
  // asked for a fresh start, it begins new Claude Code sessions instead of continuing the main chat's.
  let dir = null;
  if (body.dir) { const d = cleanDir(body.dir); if (d.error) return send(res, 400, { error: d.error }); if (d.dir !== found.w.dir) dir = d.dir; }
  const t = { id: uid('th_'), title: String(body.title || 'New thread').slice(0, 60), main: false, createdAt: now() };
  if (dir) { t.dir = dir; ensureDir(dir); rememberDir(dir); }
  if (!dir && !body.fresh) { t.forkFrom = main.id; t.forkAt = (state.messages[main.id] || []).length; }
  found.c.threads.push(t);
  state.messages[t.id] = [];
  // The forked sessions already know everything said in the main chat.
  if (t.forkFrom) for (const k of Object.keys(state.seen)) if (k.startsWith(main.id + ':')) state.seen[t.id + k.slice(main.id.length)] = 0;
  save(); emitStructure();
  send(res, 200, t);
});
// "Launch 3" / "Launch 5": that many fresh Claude Code sessions at once, each its own chat in this channel,
// in one folder, ready for you to talk to (the page opens them side by side in Grid).
route('POST', '/api/channels/:cid/launch', async (req, res, p) => {
  const b = await json(req); const found = findChannel(p.cid);
  if (!found) return send(res, 404, { error: 'channel not found' });
  const n = Math.round(Number(b.count));
  if (!(n >= 1 && n <= 8)) return send(res, 400, { error: 'Launch between 1 and 8 sessions.' });
  const a = agent(b.agentId) || agent(found.c.dmAgentId) || agent(found.c.agentId);
  if (!a || a.wsId !== found.w.id) return send(res, 400, { error: 'Pick a member for the sessions.' });
  let dir = null;
  if (b.dir) { const d = cleanDir(b.dir); if (d.error) return send(res, 400, { error: d.error }); dir = d.dir; ensureDir(dir); rememberDir(dir); }
  const used = new Set(found.c.threads.map(t => t.title));
  let k = 1; const threads = [];
  for (let i = 0; i < n; i++) {
    while (used.has(`${a.name} ${k}`)) k++;
    const t = { id: uid('th_'), title: `${a.name} ${k}`, main: false, createdAt: now(), agentId: a.id, launch: true };
    used.add(t.title);
    if (dir && dir !== found.w.dir) t.dir = dir;
    found.c.threads.push(t); state.messages[t.id] = []; threads.push(t);
  }
  save(); emitStructure();
  send(res, 200, { agentId: a.id, threads });
});
route('PATCH', '/api/threads/:tid', async (req, res, p) => {
  const body = await json(req); const f = findThread(p.tid);
  if (!f) return send(res, 404, {});
  if (body.title) f.t.title = String(body.title).slice(0, 60);
  if ('pinned' in body) f.t.pinned = !!body.pinned;
  if ('dir' in body) {
    let dir = null;
    if (body.dir) { const d = cleanDir(body.dir); if (d.error) return send(res, 400, { error: d.error }); if (d.dir !== f.w.dir) dir = d.dir; }
    if ((dir || null) !== (f.t.dir || null)) {
      if ([...running.values()].some(r => r.threadId === f.t.id)) return send(res, 409, { error: 'Stop the members working in this chat first.' });
      // Claude Code keeps a session in the folder it started in: members here start new sessions,
      // with this chat's messages so far as context.
      for (const k of Object.keys(state.sessions)) if (k.startsWith(f.t.id + ':')) delete state.sessions[k];
      for (const k of Object.keys(state.seen)) if (k.startsWith(f.t.id + ':')) state.seen[k] = 0;
      delete f.t.forkFrom; delete f.t.forkAt;
      if (dir) { f.t.dir = dir; ensureDir(dir); rememberDir(dir); } else delete f.t.dir;
    }
  }
  save(); emitStructure(); send(res, 200, f.t);
});
route('DELETE', '/api/threads/:tid', (req, res, p) => {
  const f = findThread(p.tid);
  if (!f || f.t.main) return send(res, 400, { error: 'cannot delete' });
  stopThread(p.tid);
  f.c.threads = f.c.threads.filter(t => t.id !== p.tid);
  delete state.messages[p.tid];
  save(); emitStructure(); send(res, 200, { ok: true });
});

route('POST', '/api/channels', async (req, res) => {
  const b = await json(req); const w = ws(b.wsId);
  if (!w) return send(res, 404, {});
  const raw = String(b.name || '').trim();
  if (raw.length > 60) return send(res, 400, { error: 'Channel names can be up to 60 characters.' });
  const name = slug(raw);
  if (!name) return send(res, 400, { error: 'Give the channel a name, using letters or numbers.' });
  const main = { id: uid('th_'), title: 'Main chat', main: true, createdAt: now() };
  const c = { id: uid('ch_'), catId: b.catId || w.categories[0]?.id || null, name, agentId: b.agentId || state.agents.find(a => a.wsId === w.id)?.id, threads: [main], createdAt: now() };
  // Work room: a channel that several members join, like a Discord voice channel. The host splits
  // each task and hands pieces to the others.
  if (b.kind === 'room') {
    c.kind = 'room';
    c.members = [...new Set((Array.isArray(b.members) ? b.members : []).filter(id => state.agents.some(a => a.id === id && a.wsId === w.id)))];
    if (!c.members.length && c.agentId) c.members = [c.agentId];
    if (!c.members.includes(c.agentId)) c.agentId = c.members[0];
  }
  if (/^[a-z0-9-]{1,32}$/.test(b.icon || '')) c.icon = b.icon;
  w.channels.push(c); state.messages[main.id] = [];
  save(); emitStructure(); send(res, 200, c);
});
route('PATCH', '/api/channels/:cid', async (req, res, p) => {
  const b = await json(req); const f = findChannel(p.cid);
  if (!f) return send(res, 404, {});
  if ('name' in b) {
    const raw = String(b.name || '').trim();
    if (raw.length > 60) return send(res, 400, { error: 'Channel names can be up to 60 characters.' });
    if (!slug(raw)) return send(res, 400, { error: 'Give the channel a name, using letters or numbers.' });
    f.c.name = slug(raw);
  }
  if (b.agentId) f.c.agentId = b.agentId;
  if ('catId' in b) f.c.catId = b.catId;
  if (f.c.kind === 'room' && Array.isArray(b.members)) {
    const ids = [...new Set(b.members.filter(id => state.agents.some(a => a.id === id && a.wsId === f.w.id)))];
    if (ids.length) { f.c.members = ids; if (!ids.includes(f.c.agentId)) f.c.agentId = ids[0]; }
  }
  if ('icon' in b) { if (/^[a-z0-9-]{1,32}$/.test(b.icon || '')) f.c.icon = b.icon; else delete f.c.icon; }
  save(); emitStructure(); send(res, 200, f.c);
});
route('DELETE', '/api/channels/:cid', (req, res, p) => {
  const f = findChannel(p.cid); if (!f) return send(res, 404, {});
  for (const t of f.c.threads) { stopThread(t.id); delete state.messages[t.id]; }
  f.w.channels = f.w.channels.filter(c => c.id !== p.cid);
  save(); emitStructure(); send(res, 200, { ok: true });
});
route('POST', '/api/channels/:cid/read', async (req, res, p) => { const b = await json(req); state.reads[p.cid] = Number(b.ts) || now(); save(); emitStructure(); send(res, 200, { ok: true }); });

// Message actions: react, pin, delete, retry.
function findMessage(mid) {
  for (const [tid, list] of Object.entries(state.messages)) { const i = list.findIndex(m => m.id === mid); if (i >= 0) return { tid, list, i, m: list[i] }; }
  return null;
}
route('POST', '/api/messages/:mid/react', async (req, res, p) => {
  const b = await json(req); const f = findMessage(p.mid); if (!f) return send(res, 404, {});
  const e = String(b.emoji || '').slice(0, 16); if (!e) return send(res, 400, {});
  f.m.reactions ||= {};
  if (f.m.reactions[e]) delete f.m.reactions[e]; else f.m.reactions[e] = 1;
  emitMessage(f.tid, f.m, true); save(); send(res, 200, f.m.reactions);
});
route('POST', '/api/messages/:mid/pin', (req, res, p) => {
  const f = findMessage(p.mid); if (!f) return send(res, 404, {});
  f.m.pinned = f.m.pinned ? null : now();
  emitMessage(f.tid, f.m, true); save(); send(res, 200, { pinned: f.m.pinned });
});
route('DELETE', '/api/messages/:mid', (req, res, p) => {
  const f = findMessage(p.mid); if (!f) return send(res, 404, {});
  if (f.m.status === 'working' || f.m.status === 'queued') return send(res, 400, { error: 'Stop it first' });
  f.list.splice(f.i, 1);
  broadcast('messageDeleted', { threadId: f.tid, id: p.mid }); save(); emitStructure(); send(res, 200, { ok: true });
});
route('POST', '/api/messages/:mid/approve', async (req, res, p) => {
  const b = await json(req); const f = findMessage(p.mid); if (!f) return send(res, 404, {});
  const ap = (f.m.approvals || []).find(x => x.id === b.aid);
  if (!ap || ap.status !== 'pending') return send(res, 400, { error: ap?.status === 'expired' ? 'This request expired' : 'Already answered' });
  const ft = findThread(f.tid);
  if (b.decision === 'deny') ap.status = 'denied';
  else {
    ap.status = b.decision === 'always' ? 'always' : 'allowed';
    if (b.decision === 'always' && ft) {
      const rules = (state.rules ||= {})[ft.w.id] ||= [];
      if (!rules.some(r => r.rule === ap.always)) rules.unshift({ id: uid('rule_'), rule: ap.always, label: ap.alwaysLabel, createdAt: now() });
      rules.splice(20);
    }
  }
  if (!(f.m.approvals || []).some(x => x.status === 'pending') && f.m.status === 'waiting') f.m.status = 'done';
  emitMessage(f.tid, f.m, true);
  if (ap.status !== 'denied' && ft) {
    enqueueTurn({ threadId: f.tid, agentId: f.m.agentId, text: `The owner approved: ${ap.title}${ap.detail ? ` (${ap.detail})` : ''}. Go ahead with it now and continue where you left off.`, mode: b.mode, triggerMsgId: f.m.id, allow: [ap.once] });
  }
  save(); emitStructure(); send(res, 200, ap);
});
route('GET', '/api/rules', (req, res, p, q) => send(res, 200, state.rules?.[q.get('wsId')] || []));
route('DELETE', '/api/rules/:id', (req, res, p) => {
  for (const list of Object.values(state.rules || {})) { const i = list.findIndex(r => r.id === p.id); if (i >= 0) list.splice(i, 1); }
  save(); send(res, 200, { ok: true });
});
route('GET', '/api/connectors', (req, res, p, q) => send(res, 200, (state.connectors?.[q.get('wsId')] || []).map(({ headers, ...c }) => ({ ...c, headers: Object.keys(headers || {}) }))));
route('POST', '/api/connectors', async (req, res) => {
  const b = await json(req); const w = ws(b.wsId); if (!w) return send(res, 404, {});
  const name = String(b.name || '').trim().slice(0, 40); if (!name) return send(res, 400, { error: 'Name required' });
  const kind = b.kind === 'command' ? 'command' : 'http';
  if (kind === 'http' && !/^https:\/\/\S+$/i.test(b.url || '')) return send(res, 400, { error: 'Server URL must start with https://' });
  if (kind === 'command' && !String(b.command || '').trim()) return send(res, 400, { error: 'Command required' });
  const headers = {};
  for (const line of String(b.headers || '').split('\n')) { const m = line.match(/^\s*([\w-]+)\s*:\s*(.+)$/); if (m) headers[m[1]] = m[2].trim(); }
  const c = { id: uid('cn_'), key: slug(name) || 'app', name, kind, url: b.url || '', headers, command: String(b.command || '').trim(), args: String(b.args || '').split(/\s+/).filter(Boolean), enabled: true, createdAt: now() };
  ((state.connectors ||= {})[w.id] ||= []).push(c);
  save(); emitStructure(); send(res, 200, c);
});
route('PATCH', '/api/connectors/:id', async (req, res, p) => {
  const b = await json(req);
  for (const list of Object.values(state.connectors || {})) { const c = list.find(x => x.id === p.id); if (c) { if ('enabled' in b) c.enabled = !!b.enabled; save(); emitStructure(); return send(res, 200, c); } }
  send(res, 404, {});
});
route('DELETE', '/api/connectors/:id', (req, res, p) => {
  for (const list of Object.values(state.connectors || {})) { const i = list.findIndex(c => c.id === p.id); if (i >= 0) list.splice(i, 1); }
  save(); emitStructure(); send(res, 200, { ok: true });
});
route('GET', '/api/routines', (req, res, p, q) => send(res, 200, routinesOf(q.get('wsId'))));
route('POST', '/api/routines', async (req, res) => {
  const b = await json(req); const w = ws(b.wsId); if (!w) return send(res, 404, {});
  if (routinesOf(w.id).filter(r => r.agentId === b.agentId).length >= 50) return send(res, 400, { error: 'A member can have up to 50 routines' });
  const sc = cleanSchedule(b.schedule || { kind: 'daily', time: '09:00' }); if (sc.error) return send(res, 400, { error: sc.error });
  if (!agent(b.agentId) || agent(b.agentId).wsId !== w.id) return send(res, 400, { error: 'Pick a member of this workspace.' });
  const r = { id: uid('rt_'), name: String(b.name || 'Routine').slice(0, 60), agentId: b.agentId, channelId: b.channelId, instruction: String(b.instruction || '').slice(0, 4000), schedule: sc.schedule, mode: b.mode || 'auto', enabled: true, createdAt: now(), runs: [] };
  if (!r.instruction.trim()) return send(res, 400, { error: 'Instruction required' });
  r.nextAt = nextRunAt(r.schedule);
  routinesOf(w.id).push(r);
  // An inline "Created Routine" card in the channel, like Grok Bot.
  const c = w.channels.find(x => x.id === r.channelId);
  if (c) { const t = c.threads.find(x => x.main); const ev = { id: uid('m_'), role: 'event', kind: 'routine-created', routineId: r.id, agentId: r.agentId, text: r.name, ts: now() }; state.messages[t.id].push(ev); emitMessage(t.id, ev, true); }
  save(); emitStructure(); send(res, 200, r);
});
route('PATCH', '/api/routines/:id', async (req, res, p) => {
  const b = await json(req); const f = findRoutine(p.id); if (!f) return send(res, 404, {});
  // Check everything first, change nothing until it's all valid.
  let sched = f.r.schedule;
  if ('schedule' in b) { const sc = cleanSchedule(b.schedule); if (sc.error) return send(res, 400, { error: sc.error }); sched = sc.schedule; }
  if ('instruction' in b && !String(b.instruction || '').trim()) return send(res, 400, { error: 'Instruction required' });
  if ('agentId' in b && !agent(b.agentId)) return send(res, 400, { error: 'No such member' });
  for (const k of ['name', 'instruction', 'agentId', 'channelId', 'mode']) if (k in b) f.r[k] = k === 'name' ? String(b[k] || 'Routine').slice(0, 60) : k === 'instruction' ? String(b[k]).slice(0, 4000) : b[k];
  f.r.schedule = sched;
  if ('enabled' in b) f.r.enabled = !!b.enabled;
  f.r.nextAt = nextRunAt(f.r.schedule);
  save(); emitStructure(); send(res, 200, f.r);
});
route('DELETE', '/api/routines/:id', (req, res, p) => {
  for (const list of Object.values(state.routines || {})) { const i = list.findIndex(r => r.id === p.id); if (i >= 0) list.splice(i, 1); }
  save(); emitStructure(); send(res, 200, { ok: true });
});
route('POST', '/api/routines/:id/test', (req, res, p) => {
  const f = findRoutine(p.id); if (!f) return send(res, 404, {});
  const m = runRoutine(f.r, ws(f.wsId), { test: true });
  if (!m) return send(res, 400, { error: "Couldn't start a test run" });
  send(res, 200, { ok: true });
});

// A reply that stopped when Crew or the computer closed: the member picks it up in the same session.
route('POST', '/api/messages/:mid/continue', async (req, res, p) => {
  const b = await json(req); const f = findMessage(p.mid); if (!f || f.m.role !== 'agent') return send(res, 404, {});
  f.m.interrupted = false; f.m.continued = true; emitMessage(f.tid, f.m, true);
  enqueueTurn({ threadId: f.tid, agentId: f.m.agentId, text: 'Crew was closed while you were working on this, so your last reply stopped part way. Check what you had already done, then continue from there.', mode: b.mode, triggerMsgId: f.m.replyTo || null });
  save(); send(res, 200, { ok: true });
});
// Your layout (Grid, the open channel, Canvas, drafts) is kept here too, so it survives a new browser,
// a cleared cache, or the desktop app opening on another port.
route('PUT', '/api/prefs', async (req, res) => {
  const b = await json(req);
  if (!b || typeof b !== 'object' || Array.isArray(b)) return send(res, 400, { error: 'Expected an object' });
  state.prefs ||= {};
  for (const [k, v] of Object.entries(b)) { if (!/^[\w:.-]{1,80}$/.test(k)) continue; if (v === null) delete state.prefs[k]; else state.prefs[k] = v; }
  save(); send(res, 200, { ok: true });
});
route('POST', '/api/prefs', async (req, res) => {   // the same, for the save sent while the page closes
  const b = await json(req); state.prefs ||= {};
  if (b && typeof b === 'object') for (const [k, v] of Object.entries(b)) { if (!/^[\w:.-]{1,80}$/.test(k)) continue; if (v === null) delete state.prefs[k]; else state.prefs[k] = v; }
  save(); send(res, 200, { ok: true });
});
// Is a member's dev server still there? (It stops when the computer restarts.)
route('GET', '/api/preview/alive', (req, res, p, q) => {
  const port = Number(q.get('port'));
  if (!(port >= 1 && port <= 65535)) return send(res, 400, { error: 'Bad port' });
  const sock = net.connect(port, '127.0.0.1');
  const done = alive => { sock.destroy(); if (!res.headersSent) send(res, 200, { alive }); };
  sock.setTimeout(900, () => done(false)); sock.on('connect', () => done(true)); sock.on('error', () => done(false));
});
route('POST', '/api/messages/:mid/retry', async (req, res, p) => {
  const b = await json(req); const f = findMessage(p.mid); if (!f || f.m.role !== 'agent') return send(res, 404, {});
  const trigger = f.list.slice(0, f.i).reverse().find(m => m.role === 'user');
  if (!trigger) return send(res, 400, { error: 'Nothing to retry' });
  enqueueTurn({ threadId: f.tid, agentId: f.m.agentId, text: trigger.text, mode: b.mode, triggerMsgId: trigger.id });
  send(res, 200, { ok: true });
});

route('POST', '/api/dm', async (req, res) => {
  const b = await json(req); const a = agent(b.agentId);
  if (!a) return send(res, 404, {});
  const w = ws(a.wsId);
  let c = w.channels.find(c => c.dmAgentId === a.id);
  if (!c) {
    const main = { id: uid('th_'), title: 'Main chat', main: true, createdAt: now() };
    c = { id: uid('ch_'), catId: null, dmAgentId: a.id, agentId: a.id, name: a.name.toLowerCase(), threads: [main], createdAt: now() };
    w.channels.push(c); state.messages[main.id] = [];
    save(); emitStructure();
  }
  send(res, 200, c);
});

route('POST', '/api/categories', async (req, res) => {
  const b = await json(req); const w = ws(b.wsId); if (!w) return send(res, 404, {});
  const colors = Object.keys(CATEGORY_COLORS);
  const cat = { id: uid('cat_'), name: String(b.name || 'New category').slice(0, 40), color: b.color || colors[w.categories.length % colors.length], collapsed: false };
  w.categories.push(cat); save(); emitStructure(); send(res, 200, cat);
});
route('PATCH', '/api/categories/:id', async (req, res, p) => {
  const b = await json(req);
  for (const w of state.workspaces) { const cat = w.categories.find(c => c.id === p.id); if (cat) {
    if ('collapsed' in b) cat.collapsed = !!b.collapsed;
    if (b.name) cat.name = String(b.name).slice(0, 40);
    if (b.color) cat.color = b.color;
    save(); emitStructure(); return send(res, 200, cat);
  } }
  send(res, 404, {});
});
route('DELETE', '/api/categories/:id', (req, res, p) => {
  for (const w of state.workspaces) if (w.categories.some(c => c.id === p.id)) {
    w.categories = w.categories.filter(c => c.id !== p.id);
    for (const c of w.channels) if (c.catId === p.id) c.catId = w.categories[0]?.id || null;
    save(); emitStructure(); return send(res, 200, { ok: true });
  }
  send(res, 404, {});
});

const BLOUB_SHAPES = ['cercle', 'galet', 'squircle', 'capsule', 'triangle', 'hexagone', 'nuage', 'goutte'];
const BLOUB_FACES = ['neutre', 'attentif', 'surpris', 'excite', 'heureux', 'hilare', 'colere', 'triste', 'effraye', 'mefiant', 'confus', 'curieux', 'fier', 'timide', 'blase', 'somnolent'];
route('POST', '/api/agents', async (req, res) => {
  const b = await json(req); const w = ws(b.wsId); if (!w) return send(res, 404, {});
  const name = String(b.name || '').trim().replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 24);
  if (!name) return send(res, 400, { error: 'Name required (letters, numbers, - or _)' });
  if (state.agents.some(a => a.wsId === w.id && a.name.toLowerCase() === name.toLowerCase())) return send(res, 400, { error: 'A member with that name exists' });
  const a = { id: uid('ag_'), wsId: w.id, name, role: String(b.role || '').trim().slice(0, 600), instructions: String(b.instructions || '').slice(0, 4000), color: b.color || '#8a8af0', model: b.model || 'sonnet', createdAt: now() };
  if (BLOUB_SHAPES.includes(b.shape)) a.shape = b.shape;
  if (BLOUB_FACES.includes(b.expression)) a.expression = b.expression;
  state.agents.push(a); save(); emitStructure(); send(res, 200, a);
});
route('PATCH', '/api/agents/:id', async (req, res, p) => {
  const b = await json(req); const a = agent(p.id); if (!a) return send(res, 404, {});
  for (const k of ['role', 'instructions', 'color', 'model']) if (k in b) a[k] = String(b[k]);
  if (BLOUB_SHAPES.includes(b.shape)) a.shape = b.shape;
  if (BLOUB_FACES.includes(b.expression)) a.expression = b.expression;
  if (b.name) a.name = String(b.name).replace(/[^\p{L}\p{N}_-]/gu, '').slice(0, 24) || a.name;
  save(); emitStructure(); send(res, 200, a);
});
route('DELETE', '/api/agents/:id', (req, res, p) => {
  const a = agent(p.id); if (!a) return send(res, 404, {});
  if (state.agents.filter(x => x.wsId === a.wsId).length <= 1) return send(res, 400, { error: 'A workspace needs at least one member' });
  state.agents = state.agents.filter(x => x.id !== a.id);
  const w = ws(a.wsId);
  const fallback = state.agents.find(x => x.wsId === a.wsId);
  w.channels = w.channels.filter(c => c.dmAgentId !== a.id);
  for (const c of w.channels) if (c.agentId === a.id) c.agentId = fallback.id;
  save(); emitStructure(); send(res, 200, { ok: true });
});
route('POST', '/api/agents/:id/reset', (req, res, p) => {
  for (const k of Object.keys(state.sessions)) if (k.endsWith(':' + p.id)) delete state.sessions[k];
  save(); send(res, 200, { ok: true });
});

route('POST', '/api/workspaces', async (req, res) => {
  const b = await json(req);
  const name = String(b.name || 'New workspace').trim().slice(0, 40) || 'New workspace';
  const folder = name.normalize('NFC').replace(/[^\p{L}\p{N}._ -]+/gu, '').trim().replace(/\s+/g, '-') || 'workspace';
  const dir = cleanDir(b.dir || path.join(os.homedir(), folder));
  if (dir.error) return send(res, 400, { error: dir.error });
  const palette = ['#e06c47', '#c94f87', '#8a5cf0', '#4f8de0', '#3fae7a', '#d9a23a', '#5a5a5a'];
  const w = { id: uid('ws_'), name, initials: initials(name), color: b.color || palette[state.workspaces.length % palette.length], dir: dir.dir, categories: [], channels: [], createdAt: now() };
  ensureDir(w.dir);
  const cat = { id: uid('cat_'), name: 'Company', color: 'blue', collapsed: false };
  w.categories.push(cat);
  const lead = { id: uid('ag_'), wsId: w.id, name: 'Ops', role: 'Operations lead. Coordinates the team and delegates to the right member.', instructions: '', color: '#e06c47', model: 'sonnet', createdAt: now() };
  state.agents.push(lead);
  const main = { id: uid('th_'), title: 'Main chat', main: true, createdAt: now() };
  w.channels.push({ id: uid('ch_'), catId: cat.id, name: 'general', agentId: lead.id, threads: [main], createdAt: now() });
  state.messages[main.id] = [];
  state.workspaces.push(w); state.activeWs = w.id;
  save(); emitStructure(); send(res, 200, w);
});
route('PATCH', '/api/workspaces/:id', async (req, res, p) => {
  const b = await json(req); const w = ws(p.id); if (!w) return send(res, 404, {});
  if (b.name) { w.name = String(b.name).slice(0, 40); w.initials = initials(w.name); }
  if (b.dir) {
    const d = cleanDir(b.dir); if (d.error) return send(res, 400, { error: d.error });
    if (d.dir !== w.dir) {
      // Chats that follow the workspace folder start new Claude Code sessions there (a session lives in one folder).
      const follow = new Set(w.channels.flatMap(c => c.threads).filter(t => !t.dir).map(t => t.id + ':'));
      for (const k of Object.keys(state.sessions)) if (follow.has(k.slice(0, k.indexOf(':') + 1))) { delete state.sessions[k]; state.seen[k] = 0; }
      w.dir = d.dir; ensureDir(w.dir); rememberDir(w.dir);
    }
  }
  if (b.color) w.color = b.color;
  if ('agentsCollapsed' in b) w.agentsCollapsed = !!b.agentsCollapsed;
  save(); emitStructure(); send(res, 200, w);
});
route('POST', '/api/active', async (req, res) => { const b = await json(req); if (ws(b.wsId)) state.activeWs = b.wsId; save(); send(res, 200, { ok: true }); });
route('PATCH', '/api/user', async (req, res) => {
  const b = await json(req);
  if (b.name) state.user.name = String(b.name).slice(0, 32);
  if (b.status) state.user.status = String(b.status).slice(0, 32);
  save(); emitStructure(); send(res, 200, state.user);
});
// A workspace folder: an absolute path without a trailing slash, and not your home folder or the disk's root.
// The folder picker: folders on this computer (not hidden ones), recent picks and workspace folders.
route('GET', '/api/dirs', (req, res, p, q) => {
  const home = os.homedir();
  const abs = path.resolve(untildify(String(q.get('path') || '~')));
  let dirs = [], error = null;
  try {
    dirs = fs.readdirSync(abs, { withFileTypes: true })
      .filter(e => !e.name.startsWith('.') && (e.isDirectory() || (e.isSymbolicLink() && (() => { try { return fs.statSync(path.join(abs, e.name)).isDirectory(); } catch { return false; } })())))
      .map(e => e.name).filter(n => !['node_modules', '__pycache__'].includes(n))
      .sort((x, y) => x.localeCompare(y, undefined, { sensitivity: 'base', numeric: true })).slice(0, 500);
  } catch (e) { error = e.code === 'ENOENT' ? 'This folder does not exist yet. Crew creates it when you pick it.' : e.message; }
  const parent = path.dirname(abs) !== abs ? tildify(path.dirname(abs)) : null;
  const isProject = n => { try { return fs.existsSync(path.join(abs, n, '.git')) || fs.existsSync(path.join(abs, n, 'package.json')) || fs.existsSync(path.join(abs, n, 'CLAUDE.md')); } catch { return false; } };
  send(res, 200, {
    path: tildify(abs), parent, home: tildify(home), error,
    dirs: dirs.map(n => ({ name: n, project: dirs.length <= 200 && isProject(n) })),
    recent: (state.recentDirs || []).filter(d => fs.existsSync(d)).map(tildify),
    workspaces: [...new Set(state.workspaces.map(w => tildify(w.dir)))],
  });
});
// ---------------------------------------------------------------- the computer's own folder window
// "Select folder" opens the real folder window of the computer Crew runs on (File Explorer on Windows,
// Finder on a Mac, the desktop's dialog on Linux), as Claude Code's desktop app does. Only for a page
// opened on that same computer: from a phone, the window would pop up on a screen nobody is looking at.
const WIN_PICKER = String.raw`
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false   # UTF-8 without a BOM
$title = $env:CREW_PICK_TITLE; $start = $env:CREW_PICK_START
Add-Type -AssemblyName System.Windows.Forms
$owner = New-Object System.Windows.Forms.Form
$owner.TopMost = $true; $owner.ShowInTaskbar = $false; $owner.Opacity = 0
$owner.StartPosition = 'CenterScreen'; $owner.Size = New-Object System.Drawing.Size(1, 1)
$owner.Show(); $owner.Activate()
$picked = $null
try {
  Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class CrewFolderPicker {
  [ComImport, Guid("DC1C5A9C-E88A-4dde-A5A1-60F82A20AEF7")] class FileOpenDialogCls {}
  [ComImport, Guid("42f85136-db7e-439c-85f1-e4075d135fc8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IFileDialog {
    [PreserveSig] int Show(IntPtr parent);
    void SetFileTypes(uint c, IntPtr specs); void SetFileTypeIndex(uint i); void GetFileTypeIndex(out uint i);
    void Advise(IntPtr sink, out uint cookie); void Unadvise(uint cookie);
    void SetOptions(uint fos); void GetOptions(out uint fos);
    void SetDefaultFolder(IShellItem si); void SetFolder(IShellItem si); void GetFolder(out IShellItem si);
    void GetCurrentSelection(out IShellItem si);
    void SetFileName([MarshalAs(UnmanagedType.LPWStr)] string name); void GetFileName([MarshalAs(UnmanagedType.LPWStr)] out string name);
    void SetTitle([MarshalAs(UnmanagedType.LPWStr)] string title); void SetOkButtonLabel([MarshalAs(UnmanagedType.LPWStr)] string text);
    void SetFileNameLabel([MarshalAs(UnmanagedType.LPWStr)] string label); void GetResult(out IShellItem si);
  }
  [ComImport, Guid("43826D1E-E718-42EE-BC55-A1E261C37BFE"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IShellItem {
    void BindToHandler(IntPtr pbc, ref Guid bhid, ref Guid riid, out IntPtr ppv); void GetParent(out IShellItem si);
    void GetDisplayName(uint sigdn, [MarshalAs(UnmanagedType.LPWStr)] out string name);
  }
  [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = false)]
  static extern void SHCreateItemFromParsingName([MarshalAs(UnmanagedType.LPWStr)] string path, IntPtr pbc, ref Guid riid, out IShellItem si);
  public static string Pick(string title, string start, IntPtr owner) {
    IFileDialog d = (IFileDialog)new FileOpenDialogCls();
    uint o; d.GetOptions(out o); d.SetOptions(o | 0x20 | 0x40 | 0x800);   // pick folders, file system only, must exist
    if (!string.IsNullOrEmpty(title)) d.SetTitle(title);
    d.SetOkButtonLabel("Select Folder");
    if (!string.IsNullOrEmpty(start) && System.IO.Directory.Exists(start)) {
      try { Guid g = typeof(IShellItem).GUID; IShellItem si; SHCreateItemFromParsingName(start, IntPtr.Zero, ref g, out si); d.SetFolder(si); } catch { }
    }
    if (d.Show(owner) != 0) return null;   // cancelled
    IShellItem r; d.GetResult(out r); string p; r.GetDisplayName(0x80058000, out p); return p;
  }
}
'@
  $picked = [CrewFolderPicker]::Pick($title, $start, $owner.Handle)
} catch {
  # Older Windows or a locked-down PowerShell: the classic folder window instead.
  $fb = New-Object System.Windows.Forms.FolderBrowserDialog
  $fb.Description = $title; $fb.ShowNewFolderButton = $true
  if ($start -and (Test-Path -LiteralPath $start)) { $fb.SelectedPath = $start }
  if ($fb.ShowDialog($owner) -eq [System.Windows.Forms.DialogResult]::OK) { $picked = $fb.SelectedPath }
}
$owner.Close()
if ($picked) { [Console]::Out.Write('PICKED:' + $picked) } else { [Console]::Out.Write('CANCELLED') }
`;
const hasCmd = c => { try { execFileSync(process.platform === 'win32' ? 'where' : 'which', [c], { stdio: 'ignore' }); return true; } catch { return false; } };
// Which folder window this computer can show, decided once at start (null: none, the page uses its own).
const NATIVE_PICKER = process.env.CREW_NATIVE_PICKER === '0' ? null
  : process.env.CREW_NATIVE_PICKER_CMD ? 'custom'   // tests: a stand-in command that prints a folder
  : process.platform === 'win32' ? 'windows'
  : process.platform === 'darwin' ? 'mac'
  : (process.env.DISPLAY || process.env.WAYLAND_DISPLAY) ? (hasCmd('zenity') ? 'zenity' : hasCmd('kdialog') ? 'kdialog' : null) : null;
let pickerOpen = null;
function nativePick(title, start) {
  return new Promise((resolve, reject) => {
    let cmd, args, env = { ...process.env, CREW_PICK_TITLE: title, CREW_PICK_START: start };
    if (NATIVE_PICKER === 'windows') { cmd = 'powershell.exe'; args = ['-NoProfile', '-NonInteractive', '-STA', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(WIN_PICKER, 'utf16le').toString('base64')]; }
    else if (NATIVE_PICKER === 'mac') { cmd = 'osascript'; args = ['-e', 'on run argv', '-e', 'activate', '-e', 'set f to choose folder with prompt (item 1 of argv) default location (POSIX file (item 2 of argv))', '-e', 'return "PICKED:" & POSIX path of f', '-e', 'end run', title, start]; }
    else if (NATIVE_PICKER === 'zenity') { cmd = 'zenity'; args = ['--file-selection', '--directory', '--title=' + title, '--filename=' + start.replace(/\/?$/, '/')]; }
    else if (NATIVE_PICKER === 'kdialog') { cmd = 'kdialog'; args = ['--getexistingdirectory', start, '--title', title]; }
    else if (NATIVE_PICKER === 'custom') { cmd = process.env.SHELL || 'sh'; args = ['-c', process.env.CREW_NATIVE_PICKER_CMD]; }
    else return reject(new Error('no folder window on this computer'));
    let out = '', err = '';
    const p = spawn(cmd, args, { env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: false });
    pickerOpen = p;
    const timer = setTimeout(() => { try { p.kill(); } catch { } }, 15 * 60 * 1000);   // nobody answered in 15 minutes
    p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
    p.on('error', e => { clearTimeout(timer); pickerOpen = null; reject(e); });
    p.on('close', code => {
      clearTimeout(timer); pickerOpen = null;
      const s = out.replace(/^\uFEFF/, '').replace(/\r?\n$/, '').trim();
      if (s.startsWith('PICKED:')) return resolve(s.slice(7).replace(/(.)[\\/]+$/, '$1'));
      if (s === 'CANCELLED' || (code === 1 && (NATIVE_PICKER !== 'windows')) || /-128|User canceled/i.test(err)) return resolve(null);
      if (code === 0 && s && NATIVE_PICKER !== 'windows') return resolve(s.replace(/(.)[\\/]+$/, '$1'));   // zenity/kdialog print the path
      reject(new Error((err || s || 'the folder window closed').trim().split('\n').slice(-1)[0].slice(0, 200)));
    });
  });
}
route('POST', '/api/dirs/native', async (req, res) => {
  const b = await json(req);
  if (!NATIVE_PICKER) return send(res, 200, { unsupported: true });
  if (!isLocalAddr(req.socket.remoteAddress)) return send(res, 200, { unsupported: true, reason: 'remote' });
  if (pickerOpen) return send(res, 409, { error: 'A folder window is already open on this computer.' });
  const start = path.resolve(untildify(String(b.start || '~')));
  try {
    const picked = await nativePick(String(b.title || 'Choose a folder').slice(0, 100), fs.existsSync(start) ? start : os.homedir());
    if (!picked) return send(res, 200, { cancelled: true });
    const d = cleanDir(picked); if (d.error) return send(res, 400, { error: d.error });
    rememberDir(d.dir); save();
    send(res, 200, { path: tildify(d.dir) });
  } catch (e) { send(res, 200, { unsupported: true, error: e.message }); }
});
route('POST', '/api/dirs', async (req, res) => {
  const b = await json(req);
  const name = String(b.name || '').trim();
  if (!name || /[\/\0]/.test(name) || name === '.' || name === '..') return send(res, 400, { error: 'Give the new folder a name (no slashes).' });
  const d = cleanDir(path.join(untildify(String(b.path || '~')), name)); if (d.error) return send(res, 400, { error: d.error });
  try { fs.mkdirSync(d.dir, { recursive: true }); } catch (e) { return send(res, 400, { error: e.message }); }
  send(res, 200, { path: tildify(d.dir) });
});
function cleanDir(d) {
  const dir = path.resolve(untildify(String(d || '').trim()));
  if (!String(d || '').trim()) return { error: 'Choose a folder for this workspace.' };
  const home = path.resolve(os.homedir());
  if (dir === home || dir === path.parse(dir).root) return { error: 'Pick a folder inside your home folder (members can change everything in it), not the home folder itself.' };
  return { dir };
}
function initials(name) {
  // "ال" is Arabic's "the": فريق التصميم → فت, not فا.
  const parts = name.trim().split(/\s+/).map(w => /^ال[\u0620-\u064a]{2}/.test(w) ? w.slice(2) : w);
  name = parts.join(' ');
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).replace(/^./, c => c.toUpperCase());
}

route('GET', '/api/files', async (req, res, p, q) => {
  const w = ws(q.get('wsId')); if (!w) return send(res, 404, {});
  const root = rootFor(w, q);
  let dir; try { dir = safeJoin(root, q.get('path') || '.'); } catch (e) { return send(res, 400, { error: e.message }); }
  try {
    const entries = await fsp.readdir(dir, { withFileTypes: true });
    const list = entries.filter(e => !['.git', 'node_modules', '.DS_Store'].includes(e.name))
      .map(e => ({ name: e.name, dir: e.isDirectory() }))
      .sort((a, b) => (b.dir - a.dir) || a.name.localeCompare(b.name));
    send(res, 200, { root: tildify(root), path: path.relative(root, dir), entries: list });
  } catch (e) { send(res, 200, { root: tildify(root), path: '', entries: [], error: e.message }); }
});
route('GET', '/api/file', async (req, res, p, q) => {
  const w = ws(q.get('wsId')); if (!w) return send(res, 404, {});
  try {
    const full = safeJoin(rootFor(w, q), q.get('path'));
    const st = await fsp.stat(full);
    if (st.size > 512 * 1024) return send(res, 200, { path: q.get('path'), tooLarge: true, size: st.size });
    send(res, 200, { path: q.get('path'), content: await fsp.readFile(full, 'utf8'), size: st.size });
  } catch (e) { send(res, 404, { error: e.message }); }
});
route('PUT', '/api/file', async (req, res, p, q) => {
  const w = ws(q.get('wsId')); if (!w) return send(res, 404, {});
  const b = await json(req);
  try {
    const full = safeJoin(rootFor(w, q), b.path);
    if (typeof b.content !== 'string' || b.content.length > 2 * 1024 * 1024) return send(res, 400, { error: 'Too large' });
    await fsp.mkdir(path.dirname(full), { recursive: true });
    await fsp.writeFile(full, b.content);
    send(res, 200, { ok: true, path: b.path, size: Buffer.byteLength(b.content) });
  } catch (e) { send(res, 400, { error: e.message }); }
});
route('POST', '/api/upload', async (req, res, p, q) => {
  const w = ws(q.get('wsId')); if (!w) return send(res, 404, {});
  // Keep names in any language (تقرير المبيعات.pdf → تقرير-المبيعات.pdf); only spaces and symbols change.
  const name = path.basename(String(q.get('name') || 'file').normalize('NFC')).replace(/\s+/g, '-').replace(/[^\p{L}\p{M}\p{N}._-]+/gu, '_').replace(/^\.+/, '').slice(0, 120) || 'file';
  const relPath = path.join('uploads', `${Date.now().toString(36)}-${name}`);
  const full = safeJoin(rootFor(w, q), relPath);
  ensureDir(path.dirname(full));
  await fsp.writeFile(full, await readBody(req));
  send(res, 200, { path: relPath });
});

route('GET', '/api/terminal', (req, res, p, q) => {
  const t = term(q.get('wsId'));
  send(res, 200, { lines: t.lines, busy: !!t.proc, model: t.model || null, mode: t.mode });
});
route('POST', '/api/terminal', async (req, res) => {
  const b = await json(req); const w = ws(b.wsId); if (!w) return send(res, 404, {});
  const input = String(b.input || '').trim();
  if (input === '/clear') { const t = term(w.id); t.lines = []; t.sessionId = null; broadcast('termClear', { wsId: w.id }); return send(res, 200, { ok: true }); }
  if (input) termInput(w, input, b.mode);
  send(res, 200, { ok: true });
});
route('POST', '/api/terminal/stop', async (req, res) => {
  const b = await json(req); const t = term(b.wsId);
  const pr = t.proc;
  if (pr?.pid) {
    killKid(pr.pid, POSIX, 'SIGINT');
    setTimeout(() => { if (t.proc === pr) { killKid(pr.pid, POSIX, 'SIGTERM'); setTimeout(() => { if (t.proc === pr) killKid(pr.pid, POSIX, 'SIGKILL'); }, 1500); } }, 1500);
  }
  send(res, 200, { ok: true });
});
route('GET', '/api/docx', async (req, res, p, q) => {
  const w = ws(q.get('wsId')); if (!w) return send(res, 404, {});
  try { send(res, 200, { html: await docxToHtml(safeJoin(rootFor(w, q), q.get('path'))) }); } catch (e) { send(res, 400, { error: e.message }); }
});
// A member's dev server, reachable from the device Crew is open on.
route('GET', '/api/preview', async (req, res, p, q) => {
  const port = Number(q.get('port'));
  if (!(port >= 1024 && port <= 65535) || port === PORT || port === chrome.port) return send(res, 400, { error: 'That port can\'t be previewed' });
  if (/^(127\.|localhost$|::1$)/.test(HOST)) return send(res, 200, { direct: true });
  // Only ports a member's dev server reported: never open some other local service to the network.
  const seen = Object.values(state.messages).some(list => list.some(m => (m.canvas || []).some(it => it.kind === 'web' && Number(new URL(it.url).port || 80) === port)));
  if (!seen) return send(res, 403, { error: 'Only a dev server a member started can be previewed from another device' });
  try { send(res, 200, { port: await mirrorPort(port, HOST) }); } catch (e) { send(res, 500, { error: e.message }); }
});
route('GET', '/api/chrome', (req, res) => send(res, 200, { ...chrome.info(), enabled: BROWSER_ON }));
route('GET', '/api/chrome/stream', (req, res) => BROWSER_ON ? chrome.watch(req, res) : (res.writeHead(200, { 'Content-Type': 'text/event-stream' }), res.write(`event: info\ndata: ${JSON.stringify({ running: false, reason: chrome.available ? 'The browser is turned off (CREW_BROWSER=0).' : 'Chrome was not found on this computer. Install Google Chrome, or set CREW_CHROME to its path.' })}\n\n`)));
route('POST', '/api/chrome/input', async (req, res) => {
  if (!BROWSER_ON) return send(res, 400, { error: 'The browser is off' });
  try { send(res, 200, await chrome.input(await json(req))); } catch (e) { send(res, 400, { error: e.message }); }
});
// ---------------------------------------------------------------- Claude Code's own commands and screens
// Claude Code says, every time a session starts, which "/" commands it has (built-ins, skills, plugins,
// your own) and which of them only work in its terminal. Crew keeps that list, so its "/" menu always
// matches the Claude Code you have installed, including commands added later.
const ccInfo = {};
function noteClaudeInfo(wsId, ev) {
  if (!wsId) return;
  ccInfo[wsId] = { slash: ev.slash_commands || [], terminal: ev.terminal_slash_commands || [], skills: ev.skills || [], agents: ev.agents || [],
    mcp: (ev.mcp_servers || []).map(m => ({ name: m.name, status: m.status })), plugins: (ev.plugins || []).map(p => p.name), version: ev.claude_code_version || claudeVersion, ts: now() };
}
const DEMO_CC = { slash: ['clear', 'compact', 'config', 'context', 'cost', 'init', 'mcp', 'model', 'review', 'security-review', 'usage', 'agents', 'memory', 'pr-comments', 'release-notes', 'simplify', 'code-review'], terminal: ['doctor', 'login', 'logout', 'permissions', 'hooks', 'plugin', 'resume', 'theme', 'vim'], skills: ['code-review', 'simplify'], agents: ['general-purpose', 'Explore', 'Plan'], mcp: [], plugins: [], version: claudeVersion || 'demo', ts: now() };
const probing = new Map();
function probeClaude(w) {
  if (probing.has(w.id)) return probing.get(w.id);   // one at a time, however often the page asks
  const pr = probeClaudeOnce(w).finally(() => probing.delete(w.id));
  probing.set(w.id, pr); return pr;
}
function probeClaudeOnce(w) {
  // Start Claude Code just long enough to hear its start-up report (before any model call), then stop it.
  return new Promise(resolve => {
    ensureDir(w.dir);
    const p = track(spawn(CLAUDE_BIN, ['-p', '/cost', '--output-format', 'stream-json', '--verbose'], { cwd: w.dir, env: childEnv(), stdio: ['ignore', 'pipe', 'ignore'] }), 'probe');
    let buf = ''; const done = () => { clearTimeout(t); try { p.kill(); } catch { } resolve(ccInfo[w.id] || null); };
    const t = setTimeout(done, 25000);
    p.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); try { const ev = JSON.parse(l); if (ev.type === 'system' && ev.subtype === 'init') { noteClaudeInfo(w.id, ev); return done(); } } catch { } } });
    p.on('error', done); p.on('close', done);
  });
}
route('GET', '/api/cc', async (req, res, p, q) => {
  const w = ws(q.get('wsId')); if (!w) return send(res, 404, {});
  if (DEMO) return send(res, 200, DEMO_CC);
  const have = ccInfo[w.id];
  if (have && now() - have.ts < 10 * 60 * 1000 && q.get('fresh') !== '1') return send(res, 200, have);
  send(res, 200, (await probeClaude(w)) || have || { slash: [], terminal: [] });
});

// The real Claude Code terminal, inside Crew: for the commands that open Claude Code's own screens
// (/login, /doctor, /permissions, /hooks, /plugin, …) and anything Claude Code adds later. It runs in a
// pseudo-terminal through pty-helper.py (Python 3, no packages) and continues the member's session as a fork,
// so Crew's own session is never written to by two programs at once.
const ptys = new Map();
let pythonBin;
function findPython() { if (pythonBin !== undefined) return pythonBin; for (const n of ['python3', 'python']) { try { execFileSync(n, ['-c', 'import pty'], { stdio: 'ignore' }); return (pythonBin = n); } catch { } } return (pythonBin = null); }
route('POST', '/api/pty', async (req, res) => {
  const b = await json(req); const w = ws(b.wsId); if (!w) return send(res, 404, { error: 'No such workspace' });
  if (DEMO) return send(res, 400, { error: 'Claude Code is not installed on this computer.' });
  const py = findPython();
  if (!py) return send(res, 400, { error: process.platform === 'win32' ? 'The Claude Code terminal inside Crew needs macOS or Linux (on Windows, use WSL).' : 'The Claude Code terminal inside Crew needs Python 3.' });
  const sid = b.threadId && b.agentId ? state.sessions[`${b.threadId}:${b.agentId}`] : null;
  const a = agent(b.agentId);
  const args = [path.join(__dirname, 'pty-helper.py'), String(Math.min(500, Math.max(20, b.cols | 0 || 100))), String(Math.min(300, Math.max(5, b.rows | 0 || 30))), '--', CLAUDE_BIN,
    ...(sid ? ['--resume', sid, '--fork-session'] : []), ...(a?.model ? ['--model', a.model] : [])];
  const ft = b.threadId && findThread(b.threadId);
  const cwd = ft && ft.w.id === w.id ? dirOf(w, ft.t) : w.dir;
  ensureDir(cwd);
  // At most 4 at once: opening another closes the oldest.
  const live = [...ptys.values()].filter(x => !x.exited);
  while (live.length >= 4) { const old = live.shift(); try { old.proc.kill('SIGTERM'); } catch { } }
  const proc = track(spawn(py, args, { cwd, env: { ...childEnv(), TERM: 'xterm-256color' }, stdio: ['pipe', 'pipe', 'pipe', 'pipe'] }), 'pty');
  for (const st of [proc.stdin, proc.stdio[3]]) st?.on('error', () => { });   // writes after it closed are ignored
  const id = uid('pty_');
  const t = { id, proc, chunks: [], size: 0, watchers: new Set(), exited: false, wsId: w.id, typed: false, idle: null };
  ptys.set(id, t);
  ptyIdle(t);
  const emit = (ev, data) => { for (const r of t.watchers) r.write(`event: ${ev}\ndata: ${data}\n\n`); };
  let quiet = null, seen = '';
  const started = now();
  proc.stdout.on('data', d => {
    t.chunks.push(d); t.size += d.length;
    while (t.size > 512 * 1024 && t.chunks.length > 1) t.size -= t.chunks.shift().length;
    emit('out', d.toString('base64'));
    // Type the command only once Claude Code's prompt is ready ("? for shortcuts" under the input box), never
    // into a question it asks first, like whether you trust the folder. That one is yours to answer.
    if (b.command && !t.typed && now() - started < 120000) {
      seen = (seen + d.toString().replace(/\x1b\[[0-9;?<>=]*[ -\/]*[@-~]|\x1b\][^\x07]*\x07|\s+/g, '')).slice(-4000);
      const low = seen.toLowerCase(), q = low.lastIndexOf('trustthisfolder');
      if (low.indexOf('forshortcuts', q + 1) > q) {
        clearTimeout(quiet);
        quiet = setTimeout(() => { if (t.typed) return; t.typed = true; proc.stdin.write(String(b.command).slice(0, 500)); setTimeout(() => proc.stdin.write('\r'), 150); }, 500);
      }
    }
  });
  proc.stderr.on('data', d => emit('out', Buffer.from(String(d).replace(/\n/g, '\r\n')).toString('base64')));
  proc.on('error', e => { t.exited = true; emit('exit', JSON.stringify({ error: e.message })); });
  proc.on('close', code => { t.exited = true; emit('exit', JSON.stringify({ code })); setTimeout(() => ptys.delete(id), 10 * 60 * 1000); });
  send(res, 200, { id, resumed: !!sid });
});
// Nobody has the panel open for 2 minutes (the page closed or reloaded and didn't come back): stop it.
function ptyIdle(t) { clearTimeout(t.idle); if (!t.exited && !t.watchers.size) t.idle = setTimeout(() => { if (!t.watchers.size && !t.exited) { try { t.proc.kill('SIGTERM'); } catch { } } }, 120000); }
route('GET', '/api/pty/:id/stream', (req, res, p) => {
  const t = ptys.get(p.id); if (!t) return send(res, 404, { error: 'This terminal has closed' });
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
  res.write('retry: 2000\n\n');
  if (t.chunks.length) res.write(`event: out\ndata: ${Buffer.concat(t.chunks).toString('base64')}\n\n`);
  if (t.exited) res.write('event: exit\ndata: {}\n\n');
  t.watchers.add(res); clearTimeout(t.idle);
  req.on('close', () => { t.watchers.delete(res); ptyIdle(t); });
});
route('POST', '/api/pty/:id/input', async (req, res, p) => {
  const t = ptys.get(p.id); if (!t || t.exited) return send(res, 404, { error: 'This terminal has closed' });
  const b = await json(req); t.proc.stdin.write(String(b.data || '')); send(res, 200, { ok: true });
});
route('POST', '/api/pty/:id/resize', async (req, res, p) => {
  const t = ptys.get(p.id); if (!t || t.exited) return send(res, 200, { ok: false });
  const b = await json(req); try { t.proc.stdio[3].write(`${Math.min(500, Math.max(20, b.cols | 0))} ${Math.min(300, Math.max(5, b.rows | 0))}\n`); } catch { }
  send(res, 200, { ok: true });
});
route('POST', '/api/pty/:id/close', (req, res, p) => {   // sent as the page closes
  const t = ptys.get(p.id); if (t && !t.exited) { try { t.proc.kill('SIGTERM'); } catch { } }
  send(res, 200, { ok: true });
});
route('DELETE', '/api/pty/:id', (req, res, p) => {
  const t = ptys.get(p.id); if (t && !t.exited) { try { t.proc.kill('SIGTERM'); } catch { } }
  send(res, 200, { ok: true });
});

route('POST', '/api/browser/history', async (req, res) => {
  const b = await json(req);
  if (b.url) {
    state.browserHistory = [{ title: String(b.title || b.url).slice(0, 120), url: String(b.url) }, ...state.browserHistory.filter(h => h.url !== b.url)].slice(0, 30);
    save();
  }
  send(res, 200, state.browserHistory);
});

// ---------------------------------------------------------------- who may use Crew
// On this computer (127.0.0.1 / localhost) Crew opens with no password. From anywhere else, like a phone on
// your Wi-Fi or over Tailscale, it needs the private access link Crew prints when it starts: the link sets a
// key cookie, and every request without the key is refused. Requests addressed to a host name Crew doesn't
// know are refused too, so a web page can't reach Crew through DNS rebinding, and changes must come from
// Crew's own page (a request from another site, or from a sandboxed page in Canvas, is blocked).
const KEY_FILE = path.join(DATA_DIR, 'access-key');
function loadKey() {
  try { const k = fs.readFileSync(KEY_FILE, 'utf8').trim(); if (k.length >= 20) return k; } catch { }
  const k = crypto.randomBytes(24).toString('base64url');
  fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(KEY_FILE, k + '\n', { mode: 0o600 });
  return k;
}
const ACCESS_KEY = process.env.CREW_KEY || loadKey();
const LOCAL_HOST = /^(localhost|127(\.\d{1,3}){3}|\[::1\])(:\d+)?$/i;
const isLocalAddr = a => /^(127\.|::1$|::ffff:127\.)/.test(a || '');
const keyOk = k => { if (!k) return false; const a = Buffer.from(String(k)), b = Buffer.from(ACCESS_KEY); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const cookieKey = req => { const m = (req.headers.cookie || '').match(/(?:^|;\s*)crew_key=([^;]+)/); try { return m ? decodeURIComponent(m[1]) : null; } catch { return null; } };
function lanLinks() {
  if (/^(127\.|localhost$|::1$)/.test(HOST)) return [];
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  return (HOST === '0.0.0.0' || HOST === '::' ? ips : [HOST]).map(ip => `http://${ip}:${PORT}/?key=${ACCESS_KEY}`);
}
function refuse(res, code, title, body) {
  res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><title>Crew</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#141414;color:#e8e8e8;font:16px/1.5 system-ui,sans-serif"><div style="max-width:420px;padding:24px;text-align:center"><h1 style="font-size:22px">${title}</h1><p style="color:#a8a8a8">${body}</p></div>`);
}
function gate(req, res, url) {
  // The access link: /?key=… stores the key in a cookie and takes it out of the address bar.
  const qk = url.searchParams.get('key');
  if (qk && keyOk(qk)) { res.writeHead(302, { 'Set-Cookie': `crew_key=${encodeURIComponent(ACCESS_KEY)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000`, Location: url.pathname || '/', 'Cache-Control': 'no-store' }); res.end(); return false; }
  const authed = keyOk(cookieKey(req)) || keyOk(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  const local = isLocalAddr(req.socket.remoteAddress) && LOCAL_HOST.test(req.headers.host || '');
  if (!authed && !local) {
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/raw/')) { send(res, 403, { error: 'Open Crew with its access link first.' }); return false; }
    refuse(res, 403, 'Crew needs its access link', 'Use the link Crew printed when it started on your computer (it ends in <code>?key=…</code>). On that computer, the link is also under You › Open on your phone.');
    return false;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const origin = req.headers.origin;
    let ok = !origin;
    if (origin && origin !== 'null') { try { ok = new URL(origin).host === req.headers.host; } catch { ok = false; } }
    if (!ok) { send(res, 403, { error: 'Blocked: this request came from another page.' }); return false; }
  }
  return true;
}
route('GET', '/api/access', (req, res) => send(res, 200, { links: lanLinks(), local: /^(127\.|localhost$|::1$)/.test(HOST) }));

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (!gate(req, res, url)) return;
    // Workspace files, served as-is for Canvas (PDFs, HTML pages with their assets, images).
    if (url.pathname.startsWith('/raw/')) {
      const [, , wsId, ...rest] = url.pathname.split('/');
      const w = ws(wsId); const ft = !w && findThread(wsId);
      if (!w && !ft) return send(res, 404, { error: 'not found' });
      return await serveRaw(res, w ? w.dir : dirOf(ft.w, ft.t), decodeURIComponent(rest.join('/')));
    }
    if (url.pathname.startsWith('/api/')) {
      for (const r of routes) {
        if (r.method !== req.method) continue;
        const m = r.re.exec(url.pathname);
        if (m) return await r.fn(req, res, m.groups || {}, url.searchParams);
      }
      return send(res, 404, { error: 'not found' });
    }
    let file = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    if (file === '/index.html') {
      const html = (await fsp.readFile(path.join(PUBLIC_DIR, 'index.html'), 'utf8'))
        .replace('</head>', `<script>window.__CREW_PREFS = ${JSON.stringify(state.prefs || {}).replace(/</g, '\\u003c')};</script></head>`);
      return send(res, 200, html, MIME['.html']);
    }
    const full = safeJoin(PUBLIC_DIR, '.' + file);
    const data = await fsp.readFile(full);
    send(res, 200, data, MIME[path.extname(full)] || 'application/octet-stream');
  } catch (e) {
    const big = e.message === 'Body too large';
    if (!res.headersSent) send(res, big ? 413 : e.code === 'ENOENT' ? 404 : e instanceof SyntaxError ? 400 : 500, { error: big ? 'That is too large to send.' : e instanceof SyntaxError ? 'That request was not valid JSON.' : e.message });
  }
});

loadState();
server.listen(PORT, HOST, () => {
  console.log(`\n  Crew  →  http://${/^(0\.0\.0\.0|::)$/.test(HOST) ? '127.0.0.1' : HOST}:${PORT}`);
  const links = lanLinks();
  if (links.length) console.log(`  From your phone (private, don't share):\n${links.map(l => '    ' + l).join('\n')}`);
  console.log(DEMO ? '  Demo mode (Claude Code CLI not found — agents are simulated)\n'
    : `  Claude Code ${claudeVersion} — every member runs as a real session\n`);
});
process.on('exit', () => { try { clearTimeout(saveTimer); saveTimer = null; saveNow(); saveCheckpointsNow(); } catch (e) { console.error('  Save on exit failed:', e.message); } killAllKids('SIGTERM'); try { fs.unlinkSync(KIDS_FILE); } catch { } });
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => {
  for (const r of running.values()) { try { r.proc?.kill('SIGINT'); } catch { } }
  chrome.shutdown();
  for (const t of ptys.values()) { try { t.proc.kill('SIGTERM'); } catch { } }
  process.exit(0);   // 'exit' saves and stops everything else
});
// One bad request or file must never take Crew down: log it and keep going.
process.on('uncaughtException', e => { console.error('  Unexpected error (Crew keeps running):', e && e.stack || e); });
process.on('unhandledRejection', e => { console.error('  Unexpected error (Crew keeps running):', e && e.stack || e); });
