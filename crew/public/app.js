import { icon } from './icons.js';
import './bloub-avatar.js';
import { appLogo } from './app-logos.js';

// ---------------------------------------------------------------- utilities
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// What you leave open (the channel, Grid, Canvas, drafts) is kept in this browser and also by Crew itself,
// so it comes back after a restart even in a new browser or when the desktop app opens on another port.
const SYNCED = /^(view|chan|thread|asker|grid:|cvWin|cvDevice|draft:|verbose|sounds|canvas|cvMin|mtab|dictLang)/;
let prefQ = null, prefT = null;
function flushPrefs(beacon) {
  if (!prefQ) return; const body = JSON.stringify(prefQ); prefQ = null; clearTimeout(prefT);
  if (beacon && navigator.sendBeacon) navigator.sendBeacon('/api/prefs', new Blob([body], { type: 'application/json' }));
  else fetch('/api/prefs', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body }).catch(() => { });
}
addEventListener('pagehide', () => { flushPrefs(true); if (S?.cc?.id && navigator.sendBeacon) navigator.sendBeacon(`/api/pty/${S.cc.id}/close`, new Blob(['{}'], { type: 'application/json' })); });
const store = {
  get(k, d) {
    try { const v = localStorage.getItem('crew:' + k); if (v != null) return JSON.parse(v); } catch { }
    const p = window.__CREW_PREFS; return p && Object.prototype.hasOwnProperty.call(p, k) ? p[k] : d;
  },
  set(k, v) {
    try { localStorage.setItem('crew:' + k, JSON.stringify(v)); } catch { }
    if (SYNCED.test(k)) { (prefQ ||= {})[k] = v === undefined ? null : v; clearTimeout(prefT); prefT = setTimeout(flushPrefs, 700); }
  },
};
async function api(method, url, body, raw) {
  const res = await fetch(url, {
    method, headers: raw ? {} : { 'Content-Type': 'application/json' },
    body: raw ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}
const fmtTime = ts => new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const fmtDay = ts => new Date(ts).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
function fmtDur(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return m < 60 ? `${m}m ${s % 60}s` : `${Math.floor(m / 60)}h ${m % 60}m`;
}
function ago(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
}
function toast(msg) { notify({ title: msg }); }
const CAT = {
  blue: ['#94b3f3', '#1b2a4e'], purple: ['#bc8cf2', '#2c1748'], pink: ['#f092c7', '#4a1532'],
  green: ['#91c698', '#173a1d'], yellow: ['#f2c86a', '#4a3510'], orange: ['#f3b07a', '#4a2810'],
  red: ['#f28b82', '#4a1512'], teal: ['#7fd1c7', '#11403a'], gray: ['#a6a6a6', '#262626'],
};
const catColor = c => CAT[c] || (c && c.startsWith('#') ? [c, '#151515'] : CAT.blue);
const AGENT_COLORS = ['#e06c47', '#6c8cf0', '#5bb98c', '#e57fbf', '#e8b850', '#a98af0', '#f0a060', '#4fb6c9', '#d95f5f', '#8a8a8a'];
const WS_COLORS = ['#e06c47', '#c94f87', '#8a5cf0', '#4f8de0', '#3fae7a', '#d9a23a', '#5a5a5a'];
const MODELS = [['opus', 'Opus'], ['sonnet', 'Sonnet'], ['haiku', 'Haiku'], ['fable', 'Fable']];
const MODES = [
  // value, label, what it means, risk level (drives the chip colour)
  ['auto', 'Auto', 'Safe actions run; risky commands are blocked', 'safe'],
  ['edits', 'Accept edits', 'File edits run without asking; other commands are blocked', 'edit'],
  ['plan', 'Plan', 'Read-only. Members propose a plan and change nothing', 'read'],
  ['bypass', 'Bypass permissions', 'Every tool runs with no checks. Use only in a sandbox', 'danger'],
];
const modeOf = m => MODES.find(x => x[0] === m) || MODES[0];
const modeLabel = m => (MODES.find(x => x[0] === m) || MODES[0])[1];
const initials = n => { const w = String(n || '?').trim(); return (/^ال[\u0620-\u064a]{2}/.test(w) ? w.slice(2) : w).slice(0, 2).replace(/^./, c => c.toUpperCase()); };

// ---------------------------------------------------------------- state
const S = {
  data: null,
  view: store.get('view', 'chat'),
  textSize: [14, 15, 16].includes(store.get('textSize', 15)) ? store.get('textSize', 15) : 15,   // chat text size in px
  sideOff: store.get('sideOff', false),   // side panel hidden on a computer (Ctrl B)
  chan: store.get('chan', {}),            // wsId -> channelId
  thread: store.get('thread', {}),        // channelId -> threadId
  asker: store.get('asker', {}),          // channelId -> agentId (composer selection)
  mode: store.get('mode', 'auto'),
  panel: store.get('panel', { browser: false, terminal: false, files: false, members: false, changes: false }),
  maxCard: null,
  messages: {},                           // threadId -> []
  open: new Set(),                        // expanded "Worked for" blocks
  attachments: [],
  cvDevice: store.get('cvDevice', 'desktop'),
  canvas: store.get('canvas', null),
  cvMin: store.get('cvMin', false),
  cvWin: store.get('cvWin', { w: 0, side: 'right', max: false }),
  browser: store.get('browser', { tabs: [{ id: 1, url: '', title: 'New tab' }], active: 1 }),
  term: { lines: [], busy: false, model: null, hist: [], hi: -1 },
  termMode: store.get('termMode', 'auto'),
  files: { path: '', file: null },
  inbox: [],
  status: new Map(),                      // message id -> last seen status
  closed: new Set(),                      // live step lists the user folded
  newSince: null, fu: [], jumpCount: 0, activityMenu: null, shownCards: new Set(),
  replyTo: null, changes: null, verbose: store.get('verbose', false), showFork: new Set(),
};
const D = () => S.data;
const W = () => D().workspaces.find(w => w.id === D().activeWs) || D().workspaces[0];
const agents = (wsId = W().id) => D().agents.filter(a => a.wsId === wsId);
const agentById = id => D().agents.find(a => a.id === id);
function curChannel() {
  const w = W();
  let c = w.channels.find(c => c.id === S.chan[w.id]);
  if (!c) { c = w.channels.find(c => !c.dmAgentId) || w.channels[0]; if (c) S.chan[w.id] = c.id; }
  return c;
}
function curThread() {
  const c = curChannel(); if (!c) return null;
  let t = c.threads.find(t => t.id === S.thread[c.id]);
  if (!t) { t = c.threads.find(t => t.main) || c.threads[0]; S.thread[c.id] = t.id; }
  return t;
}
const runningIn = (pred) => D().running.filter(pred);
const isAgentWorking = id => D().running.some(r => r.agentId === id);
const isChannelWorking = id => D().running.some(r => r.channelId === id);
const isThreadWorking = id => D().running.some(r => r.threadId === id);
function unreadChannels() {
  const w = W(); const cur = curChannel();
  return w.channels.filter(c => {
    const p = D().previews[c.id];
    if (!p || p.role !== 'agent' || p.status === 'working' || p.status === 'queued') return false;
    if (S.view === 'chat' && cur && c.id === cur.id && document.hasFocus()) return false;
    return p.ts > (D().reads[c.id] || 0);
  });
}
function persist() {
  store.set('view', S.view); store.set('chan', S.chan); store.set('thread', S.thread);
  store.set('asker', S.asker); store.set('panel', S.panel);
}

// ---------------------------------------------------------------- Arabic and other right-to-left text
// Which way a piece of text reads. Counts words rather than trusting the first letter, so an
// Arabic sentence that starts with an English name, @mention, file or `code` still reads right to left.
const RTL_CH = /[֐-ࣿיִ-﷿ﹰ-ﻼ]/;
function textDir(s) {
  const t = String(s || '').replace(/```[\s\S]*?```|`[^`\n]*`|https?:\/\/\S+|[@#][\p{L}\p{M}\p{N}_-]+|\S+\.[a-z]{1,5}\b/giu, ' ');
  let r = 0, l = 0;
  for (const w of t.split(/\s+/)) { if (RTL_CH.test(w)) r++; else if (/\p{L}/u.test(w)) l++; }
  return r && r >= l ? 'rtl' : l ? 'ltr' : 'auto';
}
// Search that ignores the ways Arabic is typed differently: أ إ آ ا, ة ه, ى ي, ؤ ئ, short vowels,
// the stretching ـ and Arabic-Indic digits. "اطلاق" finds "إطلاق", "ساره" finds "سارة".
function fold(s) {
  return String(s || '').normalize('NFC').toLowerCase()
    .replace(/[ً-ٰٟـۖ-ۭ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىی]/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ک/g, 'ك')
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x6f0));
}
const fhas = (hay, q) => fold(hay).includes(fold(q));
// Keeps a name in its own direction inside English text: "Ask in #إطلاق-المنتج" keeps the # next to the name's start.
const iso = s => '\u2068' + s + '\u2069';
// Text boxes follow what you type: Arabic flows right to left even when it starts with "@Frontend" or a file name.
document.addEventListener('input', e => { const t = e.target; if (t.matches?.('textarea[dir], input[dir]')) t.dir = textDir(t.value); }, true);
// Markdown marks don't belong in one-line previews ("## Plan", "**bold**").
const plainLine = s => String(s || '').replace(/```[\s\S]*?(```|$)/g, ' ').replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*•]\s+|\d+[.)]\s+|\|)/gm, '').replace(/\*\*|__|`|\|/g, '').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- markdown
function md(src, opts = {}) {
  const lines = String(src || '').replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  const para = [];
  const flush = () => { if (para.length) { out.push(`<p dir="${textDir(para.join('\n'))}">${inline(para.join('\n')).replace(/\n/g, '<br>')}</p>`); para.length = 0; } };
  while (i < lines.length) {
    const l = lines[i];
    const fence = l.match(/^\s*```(\w*)/);
    if (fence) {
      flush();
      const buf = []; i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }
    if (/^\s*$/.test(l)) { flush(); i++; continue; }
    const h = l.match(/^(#{1,4})\s+(.*)/);
    if (h) { flush(); out.push(`<h${h[1].length} dir="${textDir(h[2])}">${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (/^\s*(---|\*\*\*)\s*$/.test(l)) { flush(); out.push('<hr>'); i++; continue; }
    if (/^\s*>/.test(l)) {
      flush(); const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote dir="${textDir(buf.join('\n'))}">${md(buf.join('\n'))}</blockquote>`); continue;
    }
    if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      flush();
      const row = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = row(l); i += 2;
      const body = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) body.push(row(lines[i++]));
      out.push(`<table dir="${textDir([head, ...body].flat().join(' '))}"><thead><tr>${head.map(c => `<th dir="${textDir(c)}">${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td dir="${textDir(c)}">${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    }
    const li = l.match(/^(\s*)([-*•]|\d+[.)])\s+(.*)/);
    if (li) {
      flush();
      const ordered = /\d/.test(li[2]);
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(/^(\s*)([-*•]|\d+[.)])\s+(.*)/);
        if (m) { items.push(m[3]); i++; }
        else if (/^\s{2,}\S/.test(lines[i]) && items.length) { items[items.length - 1] += '\n' + lines[i].trim(); i++; }
        else break;
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag} dir="${textDir(items.join('\n'))}">${items.map(t => `<li dir="${textDir(t)}">${inline(t).replace(/\n/g, '<br>')}</li>`).join('')}</${tag}>`);
      continue;
    }
    para.push(l); i++;
  }
  flush();
  return out.join('');
}
function inline(s) {
  const codes = [];
  s = String(s).replace(/`([^`\n]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" data-url="${u}">${t}</a>`);
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (_, p, u) => `${p}<a href="${u}" data-url="${u}">${u}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/(^|[\s(])((?:[\p{L}\p{M}\p{N}_.-]+\/)*[\p{L}\p{M}\p{N}_.-]+\.(?:md|mdx|txt|js|jsx|ts|tsx|json|css|scss|html|py|rb|go|rs|java|kt|swift|yml|yaml|toml|sh|sql|csv|env|lock|svg|vue|svelte|c|h|cpp))(?=$|[\s,.;:)!?،؛؟])/gu,
    (_, p, f) => `${p}<span class="flink" data-file="${f}">${f}</span>`);
  // @Name, matched the way people type it: any case, and Arabic with or without hamza or short vowels (@احمد is أحمد).
  const byName = D() ? new Map(agents().map(a => [fold(a.name), a.name])) : new Map();
  if (byName.size) s = s.replace(/(^|[^\p{L}\p{N}_@&/]|(?<![\p{L}\p{N}])و)@([\p{L}\p{M}\p{N}_-]+)/gu, (m, p, n) => {
    let hit = n; while (hit && !byName.has(fold(hit))) hit = hit.replace(/[-_]?[^-_]*$/, '');   // "@Frontend-team" → Frontend
    return hit ? `${p}<span class="mention" dir="auto" data-agent="${esc(byName.get(fold(hit)))}">@${hit}</span>${n.slice(hit.length)}` : m;
  });
  s = s.replace(/(^|\s)#([\p{L}\p{N}][\p{L}\p{M}\p{N}_-]{0,59})(?![\p{L}\p{N}_-])/giu, (m, p, n) => (D() && W().channels.some(c => c.name === n.toLowerCase() && !c.dmAgentId)) ? `${p}<span class="chref" dir="auto" data-chan="${n.toLowerCase()}">#${n}</span>` : m);
  s = s.replace(/\u0000(\d+)\u0000/g, (_, k) => {
    const c = codes[k];
    if (/^(?:[\p{L}\p{M}\p{N}_.-]+\/)*[\p{L}\p{M}\p{N}_.-]+\.\w{1,6}$/u.test(c) && !c.includes('..')) return `<code class="flink" data-file="${esc(c)}">${esc(c)}</code>`;
    return `<code>${esc(c)}</code>`;
  });
  return s;
}

// ---------------------------------------------------------------- render: rail
function renderRail() {
  const unread = unreadChannels().length;
  // The side panel can be hidden on a computer for more room; the button stays here in the rail.
  const sideOff = !!S.sideOff && S.view !== 'grid';
  $('#app').classList.toggle('side-off', sideOff);
  $('#rail').innerHTML = `
    ${S.view === 'grid' ? '' : `<button class="rail-btn side-tg" data-act="side-toggle" title="${sideOff ? 'Show' : 'Hide'} side panel (Ctrl B)" aria-label="${sideOff ? 'Show' : 'Hide'} side panel" aria-pressed="${!sideOff}">${icon('sidebarLeft', 22)}</button>`}
    <button class="rail-btn ${S.view === 'home' ? 'active' : ''}" data-view="home" title="Home">${icon('home')}</button>
    <button class="rail-btn ${S.view === 'chat' ? 'active' : ''}" data-view="chat" title="Channels">${icon(S.view === 'chat' ? 'folderFill' : 'folder')}</button>
    <button class="rail-btn ${S.view === 'inbox' ? 'active' : ''}" data-view="inbox" title="Inbox">${icon('chat')}${unread ? `<span class="badge">${unread > 99 ? '99+' : unread}</span>` : ''}</button>
    <button class="rail-btn ${S.view === 'agents' ? 'active' : ''}" data-view="agents" title="Members">${icon('grid')}</button>
    <button class="rail-btn ${S.view === 'grid' ? 'active' : ''}" data-view="grid" title="Grid: sessions side by side">${icon('panes')}${(() => { const n = (S.grid?.[W().id] || store.get('grid:' + W().id, { panes: [] })).panes.filter(p => D().running.some(r => r.threadId === p.threadId)).length; return n ? `<span class="badge live">${n}</span>` : ''; })()}</button>
    <div class="rail-sep"></div>
    <button class="dc-dm m-only" data-mtab="messages" aria-label="Messages">${icon('message', 26)}${(() => { const n = unreadChannels().filter(c => c.dmAgentId).length; return n ? `<i class="dc-badge">${n}</i>` : ''; })()}</button>
    <div class="dc-sep m-only"></div>
    <button class="rail-add" data-act="new-ws" title="New workspace">${icon('plus', 22)}</button>
    ${D().workspaces.map(w => {
      // A workspace where members are working shows one of them, moving, on its tile.
      const live = D().running.find(r => w.channels.some(c => c.id === r.channelId));
      const la = live && agentById(live.agentId);
      const n = w.id === W().id ? unreadChannels().filter(c => !c.dmAgentId).length : 0;
      return `
      <div class="ws-wrap ${w.id === W().id ? 'active' : ''} ${la ? 'live' : ''}" title="${esc(w.name)}">
        <span class="ws-pill"></span>
        <button class="ws-avatar" data-ws="${w.id}" style="background:${w.color}" aria-label="${esc(w.name)}${la ? ', members working' : ''}">${esc(w.initials)}</button>
        ${la ? `<span class="ws-live" aria-hidden="true">${bloub(la, 22, { state: 'busy', key: 'wslive:' + w.id })}</span>` : n ? `<i class="dc-badge">${n}</i>` : ''}
      </div>`; }).join('')}
    <div class="rail-spacer"></div>`;
}

// ---------------------------------------------------------------- render: sidebar
// Channel icons (Jiggicons, solid): each one stands for what the channel is about. A channel
// can pick its own in Edit channel; otherwise its name chooses one.
const CHAN_ICONS = [
  ['message', 'Chat'], ['handshake', 'Decisions'], ['map', 'Roadmap'], ['door', 'Onboarding'], ['laptop', 'Website'], ['palette', 'Design'],
  ['eye', 'Review'], ['bug', 'Bugs'], ['calendar', 'Calendar'], ['cube', 'Releases'], ['magnet', 'Growth'], ['money', 'Money'],
  ['rocket', 'Launch'], ['mail', 'Email'], ['headset', 'Support'], ['book', 'Docs'], ['lightbulb', 'Ideas'], ['megaphone', 'Announcements'],
  ['lock', 'Security'], ['receipt', 'Billing'], ['calculator', 'Finance'], ['briefcase', 'Hiring'], ['trophy', 'Wins'], ['bookmark', 'Links'],
  ['clock', 'Standup'], ['phone', 'Mobile'], ['puzzle-piece', 'Integrations'], ['flash', 'Performance'], ['cart', 'Shop'], ['building', 'Company'],
  ['earth', 'Global'], ['star', 'Favourites'], ['heart', 'Team'], ['gift', 'Rewards'], ['camera', 'Media'], ['key', 'Access'],
  ['airplane', 'Travel'], ['food', 'Lunch'], ['confetti', 'Celebrations'], ['headphones', 'Music'], ['toggle-left', 'Settings'], ['globe', 'Web'],
];
const CHAN_RULES = [
  [/general|chat|lounge|random|talk|hello/, 'message'], [/decision|decide|vote|agree/, 'handshake'], [/roadmap|plan|strategy|okr/, 'map'],
  [/onboard|welcome|intro|start/, 'door'], [/landing|website|site|homepage|frontend|web\b/, 'laptop'], [/brand|design|ui\b|logo|figma|art/, 'palette'],
  [/ux|audit|review|research|feedback|critique/, 'eye'], [/bug|issue|qa|test|crash|error/, 'bug'], [/calendar|schedule|sync|event|meeting/, 'calendar'],
  [/release|deploy|ship|changelog|version/, 'cube'], [/signup|growth|acquisition|lead|funnel|users?\b/, 'magnet'], [/pric|revenue|payment|stripe|money|sales/, 'money'],
  [/launch|go-?live/, 'rocket'], [/email|mail|newsletter|inbox/, 'mail'], [/support|help|customer|ticket|cs\b/, 'headset'], [/doc|wiki|guide|readme|knowledge|handbook/, 'book'],
  [/idea|brainstorm|innovation|experiment/, 'lightbulb'], [/announce|marketing|social|press|pr\b|news/, 'megaphone'], [/secur|auth|privacy|compliance|legal/, 'lock'],
  [/billing|invoice|expense|receipt/, 'receipt'], [/finance|account|budget|analytics|metric|data|stats/, 'calculator'], [/hiring|recruit|jobs?\b|career|hr\b/, 'briefcase'],
  [/win|goal|kpi|award/, 'trophy'], [/link|resource|bookmark|read/, 'bookmark'], [/standup|daily|weekly|status/, 'clock'], [/mobile|ios|android|app\b/, 'phone'],
  [/integrat|api|plugin|connector|mcp/, 'puzzle-piece'], [/perf|speed|infra|backend|server|ops\b|devops/, 'flash'], [/shop|store|order|cart|checkout/, 'cart'],
  [/company|office|team-?wide|all-?hands/, 'building'], [/global|international|i18n|locale/, 'earth'], [/team|people|culture|kudos/, 'heart'],
  [/reward|perk|gift/, 'gift'], [/media|photo|video|content/, 'camera'], [/access|permission|key/, 'key'], [/travel|trip/, 'airplane'],
  [/lunch|food|coffee/, 'food'], [/celebrat|party|birthday/, 'confetti'], [/music|playlist|audio/, 'headphones'], [/setting|config|admin/, 'toggle-left'],
];
function guessChanIcon(name) { const n = String(name || '').toLowerCase(); return (CHAN_RULES.find(([re]) => re.test(n)) || [0, 'tag'])[1]; }
function chanIcon(c) { return c?.dmAgentId ? 'bot' : c?.kind === 'room' ? (c.icon || 'headphones') : (c?.icon || guessChanIcon(c?.name)); }
function chanRow(c, opts = {}) {
  const cur = curChannel();
  const active = S.view === 'chat' && cur && c.id === cur.id;
  const working = isChannelWorking(c.id);
  const p = D().previews[c.id];
  const unread = !active && unreadChannels().some(x => x.id === c.id);
  let prev = '';
  let lead = opts.av ? bloub(opts.av, 24, { state: liveState(opts.av.id), key: 'sb:' + opts.av.id }) : icon(opts.dm ? 'bot' : chanIcon(c), 18);
  let live = '';
  if (c.kind === 'room') {
    const rs = D().running.filter(r => r.channelId === c.id);
    live = `<div class="live-sess room-sess">${(c.members || []).map(id => agentById(id)).filter(Boolean).map(a => {
      const r = rs.find(x => x.agentId === a.id);
      return `<button class="ls-row ${r ? 'on' : ''}" data-chan="${esc(c.name)}" data-room-open="${c.id}">${bloub(a, 22, { state: r ? 'busy' : 'idle', key: 'rs:' + c.id + ':' + a.id })}<span class="ls-name" style="color:${r ? a.color : ''}">${esc(a.name)}</span>${r ? `<span class="ls-act shimmer" data-live-act="${a.id}">${esc(r.activity || 'Working')}</span>` : ''}${a.id === c.agentId ? `<span class="ls-host" title="Hosts the room">host</span>` : ''}</button>`;
    }).join('')}</div>`;
  } else if (working) {
    // "Ops: working…" in the row, with a green dot.
    const r = D().running.find(r => r.channelId === c.id);
    const a = agentById(r?.agentId);
    prev = `<span class="prev"><span class="shimmer">${esc(a?.name || 'Agent')}: ${esc(r?.activity || 'working…')}</span></span>`;
    if (!opts.dot) opts = { ...opts, dot: '<span class="sdot working" title="Working"></span>' };
  } else if (p && !opts.dm) {
    // The last reply, "Ops: Frontend. The…"; a blue dot while it's unread.
    const a = agentById(p.agentId);
    const pt = plainLine(p.text);
    // Name and text are separate, so only the text is shortened with "…", whichever way it reads.
    prev = textDir(pt) === 'rtl'
      ? `<span class="prev pv2" dir="rtl">${a ? `<bdi class="pn">${esc(a.name)}</bdi><span class="pc">:</span>` : ''}<span class="pt">${esc(pt)}</span></span>`
      : `<span class="prev" dir="ltr">${a ? `<bdi>${esc(a.name)}</bdi>: ` : ''}${esc(pt)}</span>`;
    if (unread && !opts.dot) opts = { ...opts, dot: '<span class="sdot unread" title="Unread"></span>' };
  }
  return `<div class="chan ${active ? 'active' : ''} ${unread ? 'unread' : ''} ${working ? 'working' : ''} ${opts.cls || ''}" data-chan-id="${c.id}" title="${esc(c.name)}" role="link" tabindex="0" ${active ? 'aria-current="page"' : ''}>
      ${lead}<span class="name">${esc(opts.label || c.name)}</span>${prev}${opts.dot || ''}<button class="row-more" data-row-more="${c.id}" title="Channel options" aria-label="Options for ${esc(c.name)}">${icon('dots', 16)}</button>
    </div>${live}`;
}
function renderSidebar() {
  // Keep keyboard focus on the same row when the list redraws.
  const fk = document.activeElement?.closest?.('#sidebar [data-chan-id], #sidebar [data-cat-toggle], #sidebar [data-agent-dm]');
  const fsel = fk && (fk.dataset.chanId ? `[data-chan-id="${fk.dataset.chanId}"]` : fk.dataset.catToggle ? `[data-cat-toggle="${fk.dataset.catToggle}"]` : `[data-agent-dm="${fk.dataset.agentDm}"]`);
  renderSidebarNow();
  if (fsel) $('#sidebar ' + fsel)?.focus({ preventScroll: true });
}
function renderSidebarNow() {
  const w = W();
  const keep = $('#sidebar .tree')?.scrollTop || 0;
  const cats = w.categories.map(cat => {
    const [pill, ink] = catColor(cat.color);
    const chans = w.channels.filter(c => c.catId === cat.id && !c.dmAgentId);
    return `<div class="cat ${cat.collapsed ? 'collapsed' : ''}" data-cat="${cat.id}" style="--pill:${pill};--pill-ink:${ink}">
      <div class="cat-head" data-cat-toggle="${cat.id}" role="button" tabindex="0" aria-expanded="${!cat.collapsed}">
        <span class="icon-btn chev">${icon(cat.collapsed ? 'chevronRight' : 'chevronDown', 14)}</span>
        <span class="cat-pill">${esc(cat.name)}</span>${cat.collapsed && chans.some(c => unreadChannels().some(u => u.id === c.id)) ? '<span class="cat-dot"></span>' : ''}<span class="grow"></span>
        <button class="icon-btn add" data-add-chan="${cat.id}" title="New channel">${icon('plus', 15)}</button>
      </div>
      ${chans.length ? `<div class="cat-body">${chans.map(c => chanRow(c)).join('')}</div>` : ''}
    </div>`;
  }).join('');
  const orphan = w.channels.filter(c => !c.dmAgentId && !w.categories.some(k => k.id === c.catId));
  const ags = agents();
  const agentRows = ags.map(a => {
    const dm = w.channels.find(c => c.dmAgentId === a.id);
    const working = isAgentWorking(a.id);
    const dot = `<span class="dot ${working ? 'working' : 'idle'}"></span>`;
    if (dm) return chanRow(dm, { dm: true, label: a.name, dot, cls: 'agent-row', av: a });
    return `<div class="chan agent-row" data-agent-dm="${a.id}" role="link" tabindex="0">${bloub(a, 24, { state: liveState(a.id), key: 'sb:' + a.id })}<span class="name ${working ? 'shimmer' : ''}">${esc(a.name)}</span>${dot}</div>`;
  }).join('');
  $('#sidebar').innerHTML = `
    <div class="ws-head">
      <button class="ws-card" data-act="ws-menu" aria-label="${esc(w.name)}: workspace menu">
        <span class="ws-logo" style="--c:${w.color}"></span><span class="ws-name">${esc(w.name)}</span><span class="grow"></span>${icon('chevronUpDown', 16)}
      </button>
    </div>
    <button class="new-agent" data-act="new-agent">${icon('code', 17)}<span>new agent</span></button>
    <div class="tree">
      ${cats}
      ${orphan.length ? `<div class="cat" style="--pill:#a6a6a6;--pill-ink:#222"><div class="cat-head"><span class="cat-pill">Other</span></div><div class="cat-body">${orphan.map(c => chanRow(c)).join('')}</div></div>` : ''}
      <div class="agents-head" data-act="toggle-agents">Agents<span class="grow"></span>
        <button class="icon-btn" data-act="new-agent" title="New agent">${icon('plus', 14)}</button>
        <span class="icon-btn">${icon(w.agentsCollapsed ? 'chevronRight' : 'chevronDown', 15)}</span></div>
      ${w.agentsCollapsed ? '' : `<div class="agents-body">${agentRows}</div>`}
    </div>`;
  $('#sidebar .tree').scrollTop = keep;
}
function tilde(p) { const h = D().meta.home; return p && h && p.startsWith(h) ? '~' + p.slice(h.length) : p; }

function renderUserbar() {
  const u = D().user;
  const st = /disturb/i.test(u.status) ? 'dnd' : /idle|away/i.test(u.status) ? 'idle' : '';
  $('#userbar').innerHTML = `${callBarHtml()}<div class="userbox">
    <div class="uavatar">${icon('user', 20)}<span class="st ${st}"></span></div>
    <div class="umeta" data-act="user-status"><div class="uname">${esc(u.name)}</div><div class="ustatus">${esc(u.status)}</div></div>
    <button class="icon-btn" data-act="user-settings" title="Settings">${icon('gear', 18)}</button>
  </div>`;
}

// ---------------------------------------------------------------- render: main
function renderMain() {
  const main = $('#main');
  $('#app').classList.toggle('v-grid', S.view === 'grid');
  if (S.view === 'home') return renderHome(main);
  if (S.view === 'inbox') return renderInbox(main);
  if (S.view === 'agents') return renderAgentsPage(main);
  if (S.view === 'apps') return renderAppsPage(main);
  if (S.view === 'routines') return renderRoutinesPage(main);
  if (S.view === 'grid') return renderGrid(main);
  const c = curChannel(); const t = curThread();
  if (!c) { main.innerHTML = `<div class="view"><div class="empty"><h3>No channels yet</h3><p>Create a category and a channel from the sidebar.</p></div></div>`; return; }
  if (c.kind === 'room' && !S.roomChat?.[c.id]) return renderRoom(main, c);
  main.innerHTML = `
    <div class="tabbar" id="tabbar"></div>
    <div class="view">
      <div class="chan-head" id="chanhead"></div>
      <div class="scroll" id="scroll"><div class="feed" id="feed"></div></div>
      <div class="composer" id="composer"></div>
    </div>`;
  renderTabs(); renderHead(); renderComposer();
  loadThread(t.id);
}
function tabFades(tabs) {
  if (!tabs) return;
  tabs.classList.toggle('more-l', tabs.scrollLeft > 2);
  tabs.classList.toggle('more-r', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 2);
}
function renderTabs() {
  const el = $('#tabbar'); if (!el) return;
  requestAnimationFrame(() => { const tabs = el.querySelector('.tabs'); if (!tabs) return; el.querySelector('.tab.active')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); tabFades(tabs);
    if (!tabs.dataset.w) { tabs.dataset.w = 1; tabs.addEventListener('scroll', () => tabFades(tabs), { passive: true }); tabs.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { tabs.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false }); } });
  const c = curChannel(); const t = curThread();
  el.classList.toggle('single', c.threads.length === 1);
  el.innerHTML = `<span class="drag">${icon('drag', 16)}</span><div class="tabs">${c.threads.map(th => {
    const working = isThreadWorking(th.id);
    return `<div class="tab ${th.id === t.id ? 'active' : ''} ${working ? 'working' : ''}" data-thread="${th.id}" title="${esc(th.title + (th.dir ? ' · ' + tilde(th.dir) : ''))}" role="tab" tabindex="${th.id === t.id ? 0 : -1}" aria-selected="${th.id === t.id}">
      ${icon(th.main ? chanIcon(c) : th.dir ? 'folder' : 'branch', 16)}<span class="t ${working ? 'shimmer' : ''}">${esc(th.title)}</span>
      ${th.main ? `<span class="x" title="Pinned">${icon('pin', 13)}</span>` : `<button class="x" data-close-thread="${th.id}" title="Close thread">${icon('close', 13)}</button>`}
    </div>`;
  }).join('')}</div><button class="add-tab" data-act="new-chat" title="New chat: pick its folder">${icon('plus', 18)}</button><span class="tab-grow"></span><div id="activity">${activityHtml()}</div>`;
}
function renderHead() {
  const el = $('#chanhead'); if (!el) return;
  const w = W(); const c = curChannel(); const t = curThread();
  const cat = w.categories.find(k => k.id === c.catId);
  const [pill] = cat ? catColor(cat.color) : ['#8ea6f3'];
  const def = agentById(c.agentId) || agents()[0];
  const working = isThreadWorking(t.id) || isChannelWorking(c.id);
  const crumbColor = cat ? shade(pill) : '#8ea6f3';
  el.innerHTML = `
    <button class="icon-btn mobile-only navbtn" data-act="m-back" title="Back" aria-label="Back to channels">${icon('back', 22)}${unreadChannels().filter(x => x.id !== c.id).length ? '<span class="nav-dot"></span>' : ''}</button>
    <div class="crumb" style="--crumb:${crumbColor}">${icon('folder', 17)}<span class="cat-name">${esc(c.dmAgentId ? 'Direct' : (cat?.name || 'Channels'))}</span><span class="slash">/</span><span class="ch-name ${c.dmAgentId ? 'dm' : ''}">${c.dmAgentId ? esc(agentById(c.dmAgentId)?.name || c.name) : esc(c.name)}</span>${(() => { const a = agentById(S.asker[c.id]) || agentById(c.agentId); return `<button class="m-sub" data-act="m-composer-settings">${c.dmAgentId ? '' : `To ${esc(a?.name || '')} · `}${esc(modeOf(S.mode)[1])}${icon('chevronDown', 13)}</button>`; })()}</div>
    ${(() => { const r = D().running.find(r => r.threadId === t.id) || D().running.find(r => r.channelId === c.id);
      return r ? `<span class="status-pill working"><span class="pdot" style="--c:${agentById(r.agentId)?.color}"></span><span class="shimmer" id="headstatus">${esc(agentById(r.agentId)?.name)}: ${esc(r.activity || 'Working')}</span></span>` : '<span class="status-pill"><span class="pdot idle"></span>Available</span>'; })()}
    <span class="head-grow"></span>
    ${c.kind === 'room' ? `<button class="round-btn room-back" data-act="room-call" title="Back to the room" aria-label="Back to the room">${icon('headphones')}</button>` : ''}
    <button class="round-btn" data-act="pins" title="Pinned messages">${icon('pin')}${(S.messages[t.id] || []).some(m => m.pinned) ? '<span class="pin-dot"></span>' : ''}</button>
    <button class="round-btn wide-only ${S.panel.canvas ? 'on' : ''}" data-act="canvas-panel" title="Canvas" aria-label="Canvas">${icon('edit')}</button>
    <button class="round-btn wide-only ${S.panel.changes ? 'on' : ''}" data-panel="changes" title="Changes">${icon('diff')}</button>
    <button class="round-btn wide-only ${S.panel.terminal ? 'on' : ''}" data-panel="terminal" title="Terminal">${icon('terminal')}</button>
    <button class="round-btn wide-only ${S.panel.browser ? 'on' : ''}" data-panel="browser" title="Browser">${icon('globe')}</button>
    <button class="round-btn wide-only ${S.panel.files ? 'on' : ''}" data-panel="files" title="Files">${icon('folder')}</button>
    <button class="round-btn ${S.panel.members ? 'on' : ''}" data-panel="members" title="Members">${icon('users')}</button>
    <button class="round-btn" data-act="more" title="More">${icon('dots')}</button>`;
}
function shade(hex) {
  // Crumb text in the reference is a slightly deeper tone of the category colour.
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const k = 0.9;
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k + 10)})`;
}

// ---------------------------------------------------------------- feed
let feedThread = null;
async function loadThread(tid) {
  feedThread = tid;
  const t = curThread(); const c = curChannel();
  // Remember where you left off, so the feed can open at the first new reply.
  S.newSince = { threadId: tid, ts: D().reads[c.id] || 0 };
  const sig = list => (list || []).map(m => m.id + ':' + m.status + ':' + (m.blocks || []).length).join();
  // Already have it (prefetched on press, or seen before)? Show it now and refresh quietly.
  const cached = S.messages[tid] && (!t.forkFrom || S.messages[t.forkFrom]);
  const before = cached ? sig(S.messages[tid]) : null;
  if (cached) { for (const m of S.messages[tid]) S.status.set(m.id, m.status); renderFeed('open'); markRead(); }
  const need = [tid];
  if (t.forkFrom && !S.messages[t.forkFrom]) need.push(t.forkFrom);
  await Promise.all(need.map(async id => { if (!S.messages[id] || id === tid) S.messages[id] = await api('GET', `/api/threads/${id}/messages`); }));
  if (feedThread !== tid) return;
  for (const m of S.messages[tid]) S.status.set(m.id, m.status);
  if (cached && sig(S.messages[tid]) === before) return;
  renderFeed(cached ? 'refresh' : 'open');
  markRead();
}
function firstNewIndex(list) {
  if (!S.newSince || S.newSince.threadId !== curThread()?.id) return -1;
  return list.findIndex(m => m.role === 'agent' && m.ts > S.newSince.ts && m.status !== 'working' && m.status !== 'queued');
}
function readableOn(hex) {
  const n = parseInt(String(hex || '#888').replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  const [r, g, b] = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b > .42 ? '#15171a' : '#fff';
}
function renderFeed(mode) {
  const feed = $('#feed'); if (!feed) return;
  const c = curChannel(); const t = curThread();
  const list = S.messages[t.id] || [];
  // In a direct chat your bubbles take the member's colour, as in Grok Bot.
  const dmA = c.dmAgentId && agentById(c.dmAgentId);
  feed.classList.toggle('dm-tint', !!dmA);
  if (dmA) { feed.style.setProperty('--bubble', dmA.color); feed.style.setProperty('--bubble-text', readableOn(dmA.color)); }
  else { feed.style.removeProperty('--bubble'); feed.style.removeProperty('--bubble-text'); }
  let html = '';
  let lastTs = null;
  if (t.forkFrom) {
    const src = (S.messages[t.forkFrom] || []).slice(0, t.forkAt ?? undefined);
    if (S.showFork.has(t.id)) for (const m of src) { html += daySep(m.ts, lastTs) + `<div class="forked">${msgHtml(m, c, true)}</div>`; lastTs = m.ts; }
    html += `<div class="fork">${icon('branch', 14)}<span>Branched from #${esc(c.name)}, ${fmtTime(t.createdAt)}</span>${src.length ? `<button class="link" data-act="toggle-fork">${S.showFork.has(t.id) ? 'Hide' : 'Show'} ${src.length} earlier ${src.length === 1 ? 'message' : 'messages'}</button>` : ''}</div>`;
  }
  const firstNew = firstNewIndex(list);
  list.forEach((m, i) => {
    html += daySep(m.ts, lastTs);
    if (i === firstNew) html += `<div class="new-divider" id="newdiv"><span>New</span></div>`;
    html += msgHtml(m, c); lastTs = m.ts;
  });
  if (!list.length && !t.forkFrom) html = emptyState(c);
  const wasBottom = mode === 'refresh' && nearBottom();
  feed.innerHTML = html + followupsHtml();
  if (wasBottom) scrollToBottom();
  if (mode === 'open') {
    feed.classList.remove('fade'); void feed.offsetWidth; feed.classList.add('fade');
    const nd = $('#newdiv');
    const s = $('#scroll');
    if (nd && s && nd.offsetTop > s.clientHeight * 0.6) s.scrollTop = nd.offsetTop - 80;
    else scrollToBottom();
  }
}
function daySep(ts, last) { return (!last || !sameDay(ts, last)) ? `<div class="day">${fmtDay(ts)}</div>` : ''; }
// Empty chat follows Gemini's start screen: a big greeting, a few plain suggestion rows with
// line icons (Jiggicons outline), and a Chat | Plan switch right above the message box.
const SUGGEST = {
  Ops: [['calendar', 'Plan this week for the team'], ['lightbulb', 'What have we decided so far?'], ['rocket', 'What should we ship next?']],
  Frontend: [['bug', 'Find and fix a UI bug'], ['palette', 'Polish the week view'], ['clock', 'What changed in the client today?']],
  Backend: [['puzzle-piece', 'Speed up the calendar sync job'], ['bug', 'Check the error logs'], ['book', 'Explain the data model']],
  Designer: [['palette', 'Refresh the landing page'], ['feather', 'Write the onboarding copy'], ['lightbulb', 'Three ideas for the brand']],
  Growth: [['megaphone', 'Draft a launch plan'], ['lightbulb', 'Pricing experiments to try'], ['calendar', "Plan this week's emails"]],
  Writer: [['feather', 'Write the release notes'], ['book', 'Tidy up the README'], ['megaphone', 'Draft the launch announcement']],
  Support: [['bug', 'Triage the support inbox'], ['book', 'Update the help center'], ['clock', 'What broke today?']],
  Critic: [['puzzle-piece', 'Find the top 20 UX problems'], ['bug', 'What will confuse a new user?'], ['lightbulb', 'What should we cut?']],
};
const SUGGEST_DEFAULT = [['rocket', 'Set up the project'], ['lightbulb', 'What have we decided so far?'], ['calendar', 'Write a plan for this week']];
// Grok Bot onboarding (from the Grok Bot desktop recording): a new Bot greets you and asks
// "What do you mainly want me for?" with lettered choices and a "Type your own answer" row.
const JOB_CHOICES = [
  ['Code and GitHub', 'PR reviews, issues, and repository work'],
  ['Bugs and support', 'Triage, reproduce, and fix what users report'],
  ['Research and monitoring', 'Digests, alerts, and lookups on the web'],
  ['Docs and admin', 'Release notes, READMEs, plans, and paperwork'],
];
function jobIntro(c, a, name) {
  return `<div class="g-intro">
    <div class="m-agent gi-msg enter"><div class="gi-bubble">Hi${name ? ' ' + esc(name) : ''}, I'm ${esc(a?.name || 'your new member')}. I'm ready to take something off your plate, so let's figure out where I'll be most useful.</div></div>
    <div class="gi-card enter" style="--i:1" role="group" aria-labelledby="gi-q">
      <div class="gi-head"><div><b id="gi-q">What do you mainly want me for?</b><p>Pick one or type your own. You can always change my job later.</p></div></div>
      <div class="gi-opts">${JOB_CHOICES.map(([t, d], i) => `<button class="gi-opt" data-job="${esc(t + ': ' + d)}"><kbd>${'ABCD'[i]}</kbd><span><b>${esc(t)}</b><small>${esc(d)}</small></span></button>`).join('')}
        <form class="gi-own" data-job-form><kbd>${icon('edit', 13)}</kbd><input name="job" placeholder="Type your own answer" autocomplete="off" aria-label="Type your own answer"><button class="gi-go" aria-label="Send">${icon('arrowUpThin', 18)}</button></form>
      </div>
    </div>
  </div>`;
}
function emptyState(c) {
  const a = agentById(c.dmAgentId || S.asker[c.id] || c.agentId) || agents()[0];
  const first = (D().user.name || '').split(' ')[0];
  const name = /^(you|root|user|admin)?$/i.test(first) ? '' : first;
  if (c.dmAgentId && !a?.role) return jobIntro(c, a, name);
  const hints = SUGGEST[a?.name] || SUGGEST_DEFAULT;
  const plan = S.mode === 'plan';
  return `<div class="g-empty">
    <div class="g-hero enter">${avCircle(a, 44)}
      <h2 class="g-hello">What's next${name ? `, ${esc(name)}` : ''}?</h2>
      ${c.dmAgentId && !a?.role ? `<p class="g-who">Give <b style="color:${a?.color}">${esc(a?.name)}</b> its job: what to work on, which sources to use and what to ask you first.</p>` : ''}
      <p class="g-who" ${c.dmAgentId && !a?.role ? 'hidden' : ''}>${c.dmAgentId ? `A direct line to <b style="color:${a?.color}">${esc(a?.name)}</b>` : `<b style="color:${a?.color}">${esc(a?.name)}</b> answers in #${esc(c.name)}`} · ${esc((a?.role || '').split('.')[0])}</p>
    </div>
    <div class="g-sugs">${hints.map(([ic, t], i) => `<button class="g-sug fu" style="--i:${i}" data-hint="${esc(t)}">${icon('o-' + ic, 24)}<span>${esc(t)}</span></button>`).join('')}</div>
    <div class="g-seg" role="tablist" aria-label="How to answer">
      <button class="${plan ? '' : 'on'}" data-seg="auto" role="tab" aria-selected="${!plan}">Chat</button>
      <button class="${plan ? 'on' : ''}" data-seg="plan" role="tab" aria-selected="${plan}">Plan</button>
    </div>
  </div>`;
}
// Every member is a bloub (github.com/jeremy-prt/bloub): one shape whose motion shows its state,
// the way Grok Bot avatars do. Each member gets its own body and resting expression.
const BLOUB_LOOK = {
  Ops: ['cercle', 'neutre'], Frontend: ['squircle', 'curieux'], Backend: ['hexagone', 'attentif'], Designer: ['nuage', 'heureux'],
  Growth: ['goutte', 'excite'], Writer: ['galet', 'timide'], Support: ['capsule', 'attentif'], Critic: ['triangle', 'mefiant'],
};
const BLOUB_SHAPE_LIST = ['cercle', 'galet', 'squircle', 'capsule', 'triangle', 'hexagone', 'nuage', 'goutte'];
const BLOUB_EXPR_LIST = ['neutre', 'attentif', 'curieux', 'heureux', 'excite', 'fier', 'timide', 'mefiant', 'confus', 'surpris'];
function bloubLook(a) {
  if (!a) return ['cercle', 'neutre'];
  if (a.shape) return [a.shape, a.expression || 'neutre'];
  if (BLOUB_LOOK[a.name]) return BLOUB_LOOK[a.name];
  let h = 0; for (const ch of a.name || a.id || '') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return [BLOUB_SHAPE_LIST[h % BLOUB_SHAPE_LIST.length], BLOUB_EXPR_LIST[(h >> 3) % BLOUB_EXPR_LIST.length]];
}
/** Grok Bot states → bloub states. */
function liveState(agentId) {
  const r = D().running.find(r => r.agentId === agentId);
  if (!r) return 'idle';
  return 'busy';
}
function bloub(a, size, { state = 'idle', key, paper } = {}) {
  const [shape, expr] = bloubLook(a);
  // bloub's body fills ~63% of its canvas, so the canvas is drawn larger than the footprint.
  return `<crew-bloub class="blb" key="${esc(key || (a?.id || 'x') + ':' + size)}" state="${state}" ink="${a?.color || '#8a8a8a'}" shape="${shape}" expression="${expr}" paper="${paper || 'var-paper'}" size="${Math.round(size * 1.58)}" style="--s:${size}px"></crew-bloub>`;
}
function avHtml(a, size = 22, ring = false) {
  return bloub(a, size, { state: ring ? liveState(a?.id) : 'idle' });
}
function avHtmlOld(a, size = 22, ring = false) {
  return `<span class="avx ${ring ? 'ring' : ''}" style="--c:${a?.color || '#555'};--s:${size}px">${esc(initials(a?.name))}</span>`;
}
function currentActivity(m) {
  const b = (m.blocks || [])[m.blocks.length - 1];
  if (!b) return m.activity || 'Thinking';
  if (b.kind === 'tool' && b.status === 'running') return (b.label || b.name || 'Working').replace(/^Ran /, 'Running ');
  if (b.kind === 'text') return 'Writing a reply';
  return m.activity || 'Thinking';
}
function isOpen(m) { if (S.verbose && (m.blocks || []).some(b => b.kind === 'tool')) return true; return m.status === 'working' ? !S.closed.has(m.id) : S.open.has(m.id); }
function msgById(id) { for (const list of Object.values(S.messages)) { const m = list.find(x => x.id === id); if (m) return m; } return null; }
function plainText(m) { return m.role === 'user' ? (m.text || '') : (m.blocks || []).filter(b => b.kind === 'text').map(b => b.text).join('\n\n'); }
const QUICK = ['👍', '✅', '👀'];
function toolbarHtml(m) {
  const agentMsg = m.role === 'agent';
  return `<div class="mbar" role="toolbar" aria-label="Message actions">
    ${QUICK.map(e => `<button class="mb q" data-react="${m.id}" data-emoji="${e}" title="React ${e}">${e}</button>`).join('')}
    <span class="mb-sep"></span>
    <button class="mb" data-msg-act="react" data-mid="${m.id}" title="Add reaction">${icon('smilePlus', 17)}</button>
    <button class="mb" data-msg-act="reply" data-mid="${m.id}" title="Reply">${icon('reply', 17)}</button>
    <button class="mb" data-msg-act="handto" data-mid="${m.id}" title="Hand to a member">${icon('forward', 17)}</button>
    ${agentMsg ? `<button class="mb" data-msg-act="retry" data-mid="${m.id}" title="Retry">${icon('reset', 17)}</button>` : `<button class="mb" data-msg-act="edit" data-mid="${m.id}" title="Edit and resend">${icon('edit', 17)}</button><button class="mb" data-msg-act="rewind" data-mid="${m.id}" title="Rewind to before this">${icon('reload', 17)}</button>`}
    <button class="mb" data-msg-act="more" data-mid="${m.id}" title="More">${icon('dots', 17)}</button>
  </div>`;
}
function reactsHtml(m) {
  const r = m.reactions || {};
  const keys = Object.keys(r);
  if (!keys.length) return '';
  return `<div class="reacts">${keys.map(e => `<button class="rx mine" data-react="${m.id}" data-emoji="${esc(e)}">${esc(e)}<span>${r[e]}</span></button>`).join('')}<button class="rx add" data-msg-act="react" data-mid="${m.id}" title="Add reaction">${icon('smilePlus', 15)}</button></div>`;
}
function replyQuote(m) {
  if (!m.replyTo) return '';
  const q = msgById(m.replyTo);
  if (!q) return `<div class="rq gone">${icon('reply', 13)}Original message was deleted</div>`;
  const a = q.role === 'agent' ? agentById(q.agentId) : null;
  return `<button class="rq" data-jump="${q.id}">${icon('reply', 13)}${a ? avHtml(a, 16) : ''}<b style="${a ? `color:${a.color}` : ''}"><bdi>${esc(a ? a.name : 'You')}</bdi></b>${(t => `<span dir="${textDir(t) === 'rtl' ? 'rtl' : 'ltr'}">${esc(t)}</span>`)(plainText(q).replace(/\s+/g, ' ').slice(0, 120))}</button>`;
}
function relTime(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (sameDay(ts, Date.now())) return fmtTime(ts);
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
}
function costLabel(c) { return c >= 0.1 ? `$${c.toFixed(2)}` : c >= 0.01 ? `$${c.toFixed(3)}` : `$${c.toFixed(4)}`; }
function msgState(m) {
  if (m.status === 'queued') return 'wide';
  if (m.status === 'waiting') return 'notify';
  if (m.status === 'error') return 'exclaim';
  if (m.status === 'stopped') return 'sleep';
  if (m.status === 'working') return 'busy';
  return m.startedAt && Date.now() - (m.startedAt + (m.durationMs || 0)) < 2600 ? 'wink' : 'idle';
}
function approvalVerb(ap) { return ap.tool === 'Bash' ? 'run a command' : /Edit|Write/.test(ap.tool) ? 'change a file' : ap.tool === 'WebFetch' ? 'open a website' : `use ${ap.tool}`; }
function approvalHtml(m, ap) {
  const a = agentById(m.agentId);
  if (ap.status !== 'pending') {
    const t = ap.status === 'always' ? `Saved to Custom Rules · <b>${esc(ap.alwaysLabel)}</b> run without asking` : ap.status === 'allowed' ? 'Allowed once' : ap.status === 'denied' ? `Denied · ${esc(a?.name || 'The member')} won't retry until you send another message` : `Expired · ${esc(a?.name || 'The member')} did not act`;
    return `<div class="apv done ${ap.status}">${icon(ap.status === 'denied' || ap.status === 'expired' ? 'close' : 'check', 15)}<span>${t}</span><code>${esc(ap.detail || ap.title)}</code></div>`;
  }
  const mins = ap.expiresAt ? Math.max(1, Math.round((ap.expiresAt - Date.now()) / 60000)) : 0;
  return `<div class="apv" data-apv="${ap.id}" data-mid="${m.id}">
    <div class="apv-top">${bloub(a, 26, { state: 'notify', key: 'ap:' + ap.id })}<span><b>${esc(a?.name || 'A member')}</b> wants to ${approvalVerb(ap)}</span></div>
    <div class="apv-op"><span class="apv-k">${ap.tool === 'Bash' ? 'Run' : esc(ap.tool)}</span><code>${esc(ap.detail || ap.title)}</code></div>
    ${(ap.warn || []).map(w => `<div class="apv-warn">${icon('alert', 14)}${esc(w)}</div>`).join('')}
    <div class="apv-btns"><button class="apv-allow" data-approve="once">Allow once</button><button class="apv-always" data-approve="always" title="Save a rule: ${esc(ap.alwaysLabel)} run without asking">Always allow</button><button class="apv-deny" data-approve="deny">Deny</button></div>
    ${mins ? `<div class="apv-exp">${icon('o-clock', 13)}Started by a routine · expires in ${mins} min</div>` : ''}
  </div>`;
}
// Grok Bot's final design (x.ai/news/designing-grok-bot): the avatar's motion shows the Bot is
// active; a three-dot bubble sits beside it; hover (or tap on phones) to see the current action as
// a ticker where the newest step is bold with a light detail and earlier steps fade out upward.
function tickerLines(m) {
  const lines = [];
  if (m.envReadyMs) lines.push({ label: 'Environment ready', detail: `${m.envReadyMs}ms` });
  for (const b of m.blocks || []) {
    if (b.todo || b.verb === 'planned') continue;
    if (b.kind === 'text') { if (b.text.trim() && b !== (m.blocks || []).at(-1)) lines.push({ label: 'Thought briefly', detail: '' }); continue; }
    let label = b.label || b.name || 'Working';
    if (b.file && label.endsWith(b.file)) label = label.slice(0, label.length - b.file.length) + b.file.split('/').pop();
    const detail = b.add || b.del ? `+${b.add || 0} −${b.del || 0}` : b.command && b.verb === 'ran' ? b.command : '';
    lines.push({ label, detail, running: b.status === 'running', verb: b.verb, error: b.status === 'error' });
  }
  const last = (m.blocks || []).at(-1);
  if (last?.kind === 'text' && last.text.trim()) lines.push({ label: 'Writing a reply', detail: '', running: true });
  return lines.slice(-4);
}
// Grok Bot working row (frames from the Grok Bot desktop recording): the Bot's moving
// avatar, then a grey phrase with a light sweep that cycles "Making progress" ->
// "Getting it done" -> "Handling it" -> "Working on it". Tap or hover shows the current action.
const GW_PHRASES = ['Working on it', 'Making progress', 'Getting it done', 'Handling it'];
const GW_STEP = 3200;
function workingHtml(m) {
  const a = agentById(m.agentId);
  const queued = m.status === 'queued';
  const lines = queued ? [] : tickerLines(m);
  const open = S.gwOpen?.has(m.id);
  const since = Math.max(0, Date.now() - (m.startedAt || m.ts || Date.now()));
  const doing = (m.todos || []).find(t => t.status === 'in_progress');
  const phrases = queued ? ['Waiting for a turn'] : doing ? [(doing.activeForm || doing.content) + '…'] : GW_PHRASES;
  const words = phrases.map((w, i) => `<span class="gw-w" style="--i:${i};--n:${phrases.length}">${esc(w)}</span>`).join('');
  const tick = lines.map((l, i) => `<div class="tl ${i === lines.length - 1 ? 'now' : ''} ${l.error ? 'bad' : ''}" style="--d:${lines.length - 1 - i}">${i === lines.length - 1 && /search|browse/.test(l.verb || '') ? icon('search', 15) : ''}<b>${esc(l.label)}</b>${l.detail ? `<span>${esc(l.detail)}</span>` : ''}</div>`).join('');
  return `<div class="m-agent g-working ${open ? 'open' : ''} ${queued ? 'queued' : ''}" data-mid="${m.id}" style="--t:-${since}ms;--step:${GW_STEP}ms">
    <button class="gw-row" data-gw="${m.id}" aria-expanded="${!!open}" aria-label="${esc(a?.name || 'Member')} is working. Show current action">
      ${bloub(a, 32, { state: msgState(m), key: 'm:' + m.id })}
      <span class="gw-say ${phrases.length > 1 ? 'cycle' : ''} ${doing ? 'todo' : ''}" aria-hidden="${!!open}">${words}</span>
      <span class="gw-tick" data-sig="${lines.length}:${esc(lines.at(-1)?.label || '')}">${tick || `<div class="tl now"><b>${queued ? 'Waiting for a turn' : 'Thinking'}</b></div>`}</span>
    </button>
    ${(m.todos || []).length ? todosHtml(m, true) : ''}
    ${liveCanvasChip(m)}
  </div>`;
}
function liveCanvasChip(m) {
  const it = (m.canvas || []).filter(x => x.kind === 'chrome' || x.kind === 'web').at(-1);
  if (!it) return '';
  const a = agentById(m.agentId);
  return `<button class="cv-live" data-canvas-item="${esc(JSON.stringify(it))}" data-mid="${m.id}" data-sig="${esc(it.kind + (it.url || ''))}"><i class="cv-live-dot"></i>${it.kind === 'chrome' ? `Watch ${esc(a?.name || 'them')} in Chrome` : `Open ${esc(hostOf(it.url))}`}${icon('chevronRight', 14)}</button>`;
}
// A "/" command that neither Crew nor Claude Code has: ask before sending it as a plain message.
async function commandOk(text) {
  const cmd = String(text).match(/^\/([\w:.-]+)/)?.[1];
  if (!cmd || COMMANDS.some(x => x.cmd === cmd)) return true;
  const info = await ccInfo();
  const known = new Set([...(info.slash || []), ...(info.terminal || []), ...CC_TUI]);
  if (!(info.slash || []).length || known.has(cmd)) return true;
  return ask(`Claude Code has no /${cmd} command. Send "${firstLine(text, 60)}" to the member as a normal message?`, 'Send anyway');
}
// Very long messages fold to a few screens' worth, with Show more.
const isLong = (t, chars = 2500, lines = 40) => { t = String(t || ''); return t.length > chars || t.split('\n').length > lines; };
const moreBtn = () => `<button class="more-btn" data-more aria-expanded="false">${icon('chevronDown', 15)}<span class="more-t">Show more</span></button>`;
function msgHtml(m, c, forked = false) {
  if (!forked && (m.status === 'working' || m.status === 'queued') && m.role === 'agent') return workingHtml(m);
  if (m.role === 'event') {
    const a = agentById(m.agentId);
    return `<div class="ev-card enter" data-mid="${m.id}">${bloub(a, 24, { key: 'ev:' + m.id })}<span class="ev-k">Created Routine</span><b>${esc(m.text)}</b><button class="ev-open" data-routine-open="${m.routineId}">View</button></div>`;
  }
  const pinned = m.pinned ? `<span class="pinmark" title="Pinned">${icon('pin', 12)}</span>` : '';
  if (m.role === 'user') {
    const cvm = String(m.text || '').match(/^Canvas edit for (\S+?): ([^\n]+)(?:\n+Only this passage: "([\s\S]+)")?/);
    if (cvm) return `<div class="m-user cv-req" data-mid="${m.id}"><div class="bubble">${icon('edit', 14)}<span><b>Canvas</b> · ${esc(cvm[2].replace(/\.$/, ''))}${cvm[3] ? `<em>“${esc(firstLine(cvm[3], 80))}”</em>` : ''}</span></div><span class="when">${relTime(m.ts)}</span></div>`;
    const cvq = String(m.text || '').match(/^In Canvas \((.+?)\): ([\s\S]+)$/);
    if (cvq) return `<div class="m-user cv-req" data-mid="${m.id}"><div class="bubble">${icon('sparkle', 14)}<span><b>${esc(cvq[1])}</b> · ${esc(firstLine(cvq[2], 140))}</span></div><span class="when">${relTime(m.ts)}</span></div>`;
    if (CANVAS_ASK.test(m.text || '')) m = { ...m, text: m.text.replace(CANVAS_ASK, ''), canvasAsk: true };
    return `<div class="m-user ${m.pinned ? 'is-pinned' : ''}" data-mid="${m.id}">${forked ? '' : toolbarHtml(m)}${m.routine ? `<div class="rt-tag">${icon('o-clock', 14)}${m.routine.test ? 'Test run · ' : 'Routine · '}${esc(m.routine.name)}</div>` : ''}${replyQuote(m)}<div class="bubble md ${isLong(m.text) ? 'clamp' : ''}" dir="${textDir(m.text)}">${md(m.text)}</div>${isLong(m.text) ? moreBtn() : ''}${m.canvasAsk ? `<span class="cv-tag">${icon('edit', 12)}Canvas</span>` : ''}${reactsHtml(m)}<span class="when" title="${esc(new Date(m.ts).toLocaleString())}">${pinned}${relTime(m.ts)}</span></div>`;
  }
  const a = agentById(m.agentId);
  const blocks = m.blocks || [];
  let cut = blocks.length;
  while (cut > 0 && blocks[cut - 1].kind === 'text') cut--;
  const steps = blocks.slice(0, cut).filter(b => !b.todo && b.verb !== 'planned');   // the task list shows instead
  const tail = blocks.slice(cut).map(b => b.text).join('\n\n');
  const working = m.status === 'working';
  const queued = m.status === 'queued';
  const sum = summarize(steps);
  const name = a ? `<span class="who" style="color:${a.color}">${esc(a.name)}</span>` : '';
  const toggle = steps.length ? `data-toggle="${m.id}"` : '';
  const chev = steps.length ? icon('chevronRight', 14, 'chev') : '';
  const diff = sum.diff ? `<button class="diffbtn" data-changes="${m.id}" title="Review changes">${sum.diff}</button>` : '';
  let state = '';
  if (queued) state = `<span class="dots">Waiting for a turn<i></i><i></i><i></i></span>`;
  else if (working) state = `<span class="shimmer act" data-act-of="${m.id}">${esc(currentActivity(m))}</span><span class="sep">·</span><span data-start="${m.startedAt || m.ts}">${fmtDur(Date.now() - (m.startedAt || m.ts))}</span>${diff}`;
  else if (m.status === 'error') state = `<span class="bad">Blocked</span>`;
  else if (m.status === 'waiting') state = `<span class="needs">Waiting for you</span>`;
  else if (m.status === 'stopped' && m.interrupted) state = `<span class="intr">${icon('alert', 13)}Stopped when Crew closed</span>`;
  else if (m.status === 'stopped') state = `<span>Stopped</span>`;
  else if (steps.length || m.durationMs > 900) state = `<span class="done-check">${icon('check', 13)}</span><span>Worked for ${fmtDur(m.durationMs || 0)}</span>${sum.text ? `<span class="sep">·</span><span class="sum">${esc(sum.text)}</span>` : ''}${diff}${m.costUsd ? `<span class="cost" title="Cost of this reply">${costLabel(m.costUsd)}</span>` : ''}`;
  const header = `<div class="worked ${working || queued ? 'live' : ''}" ${toggle}>${bloub(a, 24, { state: msgState(m), key: 'm:' + m.id })}${name}${state}${chev}<span class="when" title="${esc(new Date(m.ts).toLocaleString())}">${pinned}${relTime(m.ts)}</span></div>`;
  const sumLine = sum.text && !working ? `<div class="sum-line">${esc(sum.text)}</div>` : '';
  const progress = working ? '<div class="progress"></div>' : '';
  const stepHtml = (m.envReadyMs ? `<div class="step">${icon('check', 15)}<div class="lbl">Environment ready<span class="sd">${m.envReadyMs}ms</span></div></div>` : '') + steps.map(stepHtml1).join('');
  const longTail = !working && isLong(tail, 6000, 80);
  const body = tail ? `<div class="md body ${longTail ? 'clamp' : ''}">${md(tail)}${working ? '<span class="cursor-blink"></span>' : ''}</div>${longTail ? moreBtn() : ''}` : '';
  const todos = (m.todos || []).length && !working ? todosHtml(m, false) : '';
  const canvasCard = canvasCardHtml(m);
  const needTui = m.status !== 'working' && tail.match(/^\s*(\/[\w:.-]+) isn't available in this environment/);
  const ccOpen = needTui ? `<button class="cc-open" data-cc-cmd="${esc(needTui[1])}" data-mid="${m.id}">${clawdHtml()}<span><b>Open ${esc(needTui[1])} in Claude Code</b><small>It has its own screen, so it runs in the Claude Code terminal</small></span>${icon('chevronRight', 16)}</button>` : '';
  const approvals = (m.approvals || []).map(ap => approvalHtml(m, ap)).join('');
  const limitNote = m.handoffLimit ? `<div class="handoff-limit">${icon('alert', 14)}<span>More hand-offs were held back: one message can wake up to 8 members in turn, so a chain of replies can't keep running up cost.</span></div>` : '';
  const resume = m.status === 'stopped' && m.interrupted ? `<div class="resume-row"><span>${esc(a?.name || 'The member')} was part way through this when Crew closed. Its session is saved.</span><button class="btn primary" data-continue="${m.id}">${icon('forward', 15)}Continue</button></div>` : '';
  const connected = m.connect && (D().connectors?.[W().id] || []).some(x => x.name.toLowerCase() === m.connect.toLowerCase());
  // Grok Bot's connect card: the app's logo and what it does; once connected it reads "Added" in place.
  const connect = !m.connect ? '' : `<div class="cn-card ${connected ? 'ok' : ''}">${appTile(m.connect, undefined, 40)}
    <span class="cn-b"><b>${esc(m.connect)}</b><span>${connected ? esc(appDesc(m.connect) || 'Connected') : `${esc(a?.name)} needs it for this`}</span></span>
    ${connected ? `<span class="cn-added">${icon('check', 15)}Added</span>` : `<button class="cn-go" data-connect-app="${esc(m.connect)}" data-mid="${m.id}">Connect</button>`}</div>`;
  const err = m.status === 'error' ? `<div class="err">${esc(m.error || 'Something went wrong')}<button class="err-retry" data-msg-act="retry" data-mid="${m.id}">${icon('reset', 14)}Try again</button></div>` : '';
  const meta = (!forked && m.status === 'done' && m.costUsd != null) ? `<div class="meta" title="${esc(m.model || '')}">${m.model ? esc(prettyModel(m.model)) + ' · ' : ''}${costLabel(m.costUsd)}${m.turns ? ` · ${m.turns} turn${m.turns > 1 ? 's' : ''}` : ''}</div>` : '';
  return `<div class="m-agent ${isOpen(m) ? 'open' : ''} ${working ? 'is-working' : ''} ${m.pinned ? 'is-pinned' : ''}" data-mid="${m.id}">${forked || working || queued ? '' : toolbarHtml(m)}${replyQuote(m)}${header}${sumLine}${progress}<div class="steps-wrap"><div class="steps">${stepHtml}${meta}</div></div>${body}${ccOpen}${limitNote}${todos}${canvasCard}${resume}${approvals}${connect}${err}${reactsHtml(m)}</div>`;
}

function prettyModel(id) { return id.replace(/^claude-/, '').replace(/-(\d)-(\d)$/, ' $1.$2').replace(/-(\d)$/, ' $1').replace(/^./, c => c.toUpperCase()); }
const STEP_ICON = { read: 'file', edited: 'edit', wrote: 'file', ran: 'terminal', searched: 'search', browsed: 'globe', delegated: 'bot', planned: 'check', used: 'sparkle' };
function stepHtml1(b) {
  if (b.kind === 'text') return b.text.trim() ? `<details class="step-note"><summary>${icon('o-lightbulb', 15)}<span>Thought briefly</span></summary><div class="md">${md(b.text)}</div></details>` : '';
  const cls = b.status === 'error' ? 'error' : b.status === 'running' ? 'running' : '';
  const diff = (b.add || b.del) ? `<span class="sd diffv"><span style="color:var(--green)">+${b.add || 0}</span> <span style="color:var(--red)">−${b.del || 0}</span></span>` : '';
  let label = esc(b.label || b.name);
  if (b.file && b.label?.endsWith(b.file)) label = esc(b.label.slice(0, b.label.length - b.file.length)) + `<span class="flink" data-file="${esc(b.file)}">${esc(b.file.split('/').pop())}</span>`;
  const cmd = b.command && b.verb === 'ran' ? `<span class="sd mono">${esc(b.command)}</span>` : '';
  const res = b.status === 'error' && b.result ? `<span class="res">${esc(b.result.slice(0, 600))}</span>` : '';
  const ic = b.status === 'running' ? '<span class="spin"></span>' : icon(b.status === 'error' ? 'alert' : STEP_ICON[b.verb] || 'sparkle', 15);
  return `<div class="step ${cls}">${ic}<div class="lbl">${b.status === 'running' ? `<span class="shimmer">${label}</span>` : label}${diff}${cmd}${res}</div></div>`;
}
function summarize(steps) {
  const tools = steps.filter(b => b.kind === 'tool');
  if (!tools.length) return { text: '', diff: '' };
  const names = verb => [...new Set(tools.filter(b => b.verb === verb).map(b => (b.file || '').split('/').pop()))].filter(Boolean);
  const created = names('wrote');
  const edited = names('edited').filter(f => !created.includes(f));
  const ran = tools.filter(b => b.verb === 'ran').length;
  const read = tools.filter(b => b.verb === 'read').length;
  const searched = tools.filter(b => b.verb === 'searched' || b.verb === 'browsed').length;
  const failed = tools.filter(b => b.status === 'error').length;
  const parts = [];
  const list = l => `${l.slice(0, 2).join(', ')}${l.length > 2 ? ` +${l.length - 2}` : ''}`;
  if (created.length) parts.push(`created ${list(created)}`);
  if (edited.length) parts.push(`edited ${list(edited)}`);
  if (ran) parts.push(`ran ${ran === 1 ? 'a command' : ran + ' commands'}`);
  if (!edited.length && !created.length && read) parts.push(`read ${read === 1 ? 'a file' : read + ' files'}`);
  if (!edited.length && !created.length && !ran && searched) parts.push(`searched ${searched === 1 ? 'once' : searched + ' times'}`);
  if (failed) parts.push(`${failed} failed`);
  const add = tools.reduce((s, b) => s + (b.add || 0), 0);
  const del = tools.reduce((s, b) => s + (b.del || 0), 0);
  const text = parts.join(', ');
  const diff = add || del ? `<span class="plus">+${add}</span>${del ? `<span class="minus">−${del}</span>` : ''}` : '';
  return { text, diff };
}

// One-tap next steps under the latest reply.
function followups() {
  const t = curThread(); if (!t) return [];
  const list = S.messages[t.id] || [];
  const last = list[list.length - 1];
  if (!last || last.role !== 'agent' || isThreadWorking(t.id)) return [];
  const a = agentById(last.agentId);
  const out = [];
  if (last.status === 'error' || last.status === 'stopped') {
    const u = [...list].reverse().find(m => m.role === 'user');
    if (u) out.push({ icon: 'reset', label: 'Try again', send: u.text, to: last.agentId });
    return out;
  }
  if (last.status !== 'done') return [];
  if ((last.approvals || []).some(x => x.status === 'pending')) return [];
  const files = changedFiles(last);
  if (!files.length) return out;
  out.push({ icon: 'diff', label: `Review ${files.length === 1 ? files[0].file.split('/').pop() : files.length + ' changed files'}`, changes: last.id });
  const reviewer = agents().find(x => x.id !== a?.id && x.name === 'Critic') || agents().find(x => x.id !== a?.id && x.name === 'Ops') || agents().find(x => x.id !== a?.id);
  if (reviewer) out.push({ icon: 'users', label: `Ask ${reviewer.name} to review`, send: `@${reviewer.name} review what ${a?.name} just changed in ${files.map(f => f.file).join(', ')} and list anything wrong.` });
  return out;
}
function followupsHtml() {
  const f = followups();
  if (!f.length) return '';
  S.fu = f;
  return `<div class="followups" id="followups">${f.map((x, i) => `<button class="fu" style="--i:${i}" data-fu="${i}">${icon(x.icon, 14)}${esc(x.label)}</button>`).join('')}</div>`;
}
function refreshFollowups() {
  const feed = $('#feed'); if (!feed) return;
  $('#followups')?.remove();
  feed.insertAdjacentHTML('beforeend', followupsHtml());
}

function nearBottom() { const s = $('#scroll'); return !s || s.scrollHeight - s.scrollTop - s.clientHeight < 160; }
function scrollToBottom(smooth) { const s = $('#scroll'); if (s) s.scrollTo({ top: s.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); hideJump(); }
function showJump() {
  const v = $('.view'); if (!v) return;
  S.jumpCount = (S.jumpCount || 0) + 1;
  let j = $('#jump');
  if (!j) { v.insertAdjacentHTML('beforeend', `<button class="jump" id="jump" data-act="jump">${icon('chevronDown', 15)}<span></span></button>`); j = $('#jump'); }
  j.querySelector('span').textContent = S.jumpCount > 1 ? `${S.jumpCount} new updates` : 'New update';
}
function hideJump() { S.jumpCount = 0; $('#jump')?.remove(); }

function upsertMessage(threadId, m) {
  const list = S.messages[threadId] || (S.messages[threadId] = []);
  const i = list.findIndex(x => x.id === m.id);
  const prevStatus = S.status.get(m.id);
  if (i >= 0) list[i] = m; else list.push(m);
  S.status.set(m.id, m.status);
  const finished = m.role === 'agent' && (prevStatus === 'working' || prevStatus === 'queued') && ['done', 'error'].includes(m.status);
  const here = ((S.view === 'chat' && curThread()?.id === threadId) || (S.view === 'grid' && G().panes.some(p => p.threadId === threadId))) && document.visibilityState === 'visible';
  if (finished && !here) notifyFinished(threadId, m);
  if (finished) bump(threadId);
  if (S.view !== 'chat') return;
  const t = curThread();
  if (!t || t.id !== threadId) return;
  const feed = $('#feed'); if (!feed) return;
  const stick = nearBottom();
  paintMsg(feed, m, curChannel(), { finished, prev: list[list.length - 2], onEmpty: () => renderFeed(), beforeInsert: () => $('#followups')?.remove() });
  if (finished || i < 0) refreshFollowups();
  if (stick || (m.role === 'user' && i < 0)) scrollToBottom(i < 0);
  else if (i < 0 || finished) showJump();
  if (m.role === 'agent' && m.status === 'done') markRead();
}
// Draw one message into a feed: patch a working row in place, swap a finished one, or append a new one.
// The channel view and every Grid pane use it.
function paintMsg(feed, m, c, { finished = false, prev, onEmpty, beforeInsert } = {}) {
  const node = feed.querySelector(`[data-mid="${m.id}"]`);
  if (node && node.classList.contains('g-working') && (m.status === 'working' || m.status === 'queued')) {
    // Patch the working row in place so the avatar keeps moving, the phrase keeps cycling
    // and a tap on it never lands on a node that was just swapped out.
    const tmp = document.createElement('div');
    tmp.innerHTML = msgHtml(m, c);
    const fresh = tmp.firstElementChild;
    const oldTick = node.querySelector('.gw-tick'), newTick = fresh.querySelector('.gw-tick');
    if (oldTick && newTick && oldTick.dataset.sig !== newTick.dataset.sig) { oldTick.replaceWith(newTick); node.classList.remove('still'); }
    else node.classList.add('still');
    const say = node.querySelector('.gw-say'), freshSay = fresh.querySelector('.gw-say');
    if (say && freshSay && say.textContent !== freshSay.textContent) { say.replaceWith(freshSay); node.style.cssText = fresh.style.cssText; }
    node.classList.toggle('queued', fresh.classList.contains('queued'));
    const td = node.querySelector('.cc-todos'), ftd = fresh.querySelector('.cc-todos');
    if (ftd && (!td || td.dataset.sig !== ftd.dataset.sig)) { if (td) td.replaceWith(ftd); else node.appendChild(ftd); }
    const lv = node.querySelector('.cv-live'), flv = fresh.querySelector('.cv-live');
    if (flv && (!lv || lv.dataset.sig !== flv.dataset.sig)) { if (lv) lv.replaceWith(flv); else node.appendChild(flv); }
    const bl = node.querySelector('crew-bloub'), fb = fresh.querySelector('crew-bloub');
    if (bl && fb && bl.getAttribute('state') !== fb.getAttribute('state')) bl.setAttribute('state', fb.getAttribute('state'));
  } else if (node) {
    const before = node.querySelectorAll('.step, .step-note').length;
    const hadBody = !!node.querySelector('.body');
    const tmp = document.createElement('div');
    const wasOpen = node.classList.contains('open');
    tmp.innerHTML = msgHtml(m, c);
    const fresh = tmp.firstElementChild;
    if (finished && wasOpen && !S.open.has(m.id)) {
      // Let the finished steps sit for a moment, then fold them away.
      fresh.classList.add('open');
      setTimeout(() => fresh.classList.remove('open'), 1400);
    }
    if (finished) fresh.classList.add('just-done');
    const oldSig = node.querySelector('.gw-tick')?.dataset.sig, newSig = fresh.querySelector('.gw-tick')?.dataset.sig;
    if (oldSig && oldSig === newSig) fresh.classList.add('still');
    if (node.classList.contains('g-working')) fresh.classList.remove('enter');
    fresh.querySelectorAll('.step, .step-note').forEach((s, k) => { if (k >= before) s.classList.add('enter'); });
    if (!hadBody) fresh.querySelector('.body')?.classList.add('enter');
    node.replaceWith(fresh);
  } else {
    if (onEmpty && feed.querySelector('.empty, .g-empty, .g-intro, .gp-empty')) { onEmpty(); }
    else {
      feed.querySelector('.gp-empty')?.remove();
      beforeInsert?.();
      feed.insertAdjacentHTML('beforeend', (prev !== undefined ? daySep(m.ts, prev?.ts) : '') + msgHtml(m, c));
      feed.lastElementChild.classList.add('enter');
    }
  }
}
let readTimer = null;
function markRead() {
  const c = curChannel(); if (!c || S.view !== 'chat') return;
  clearTimeout(readTimer);
  readTimer = setTimeout(() => {
    D().reads[c.id] = Date.now();
    api('POST', `/api/channels/${c.id}/read`).catch(() => { });
    renderRail(); renderSidebar();
  }, 300);
}
setInterval(() => {
  for (const el of $$('[data-start]')) el.textContent = fmtDur(Date.now() - Number(el.dataset.start));
}, 1000);

// ---------------------------------------------------------------- awareness: who is doing what
function chanOfThread(tid) {
  for (const c of W().channels) { const t = c.threads.find(t => t.id === tid); if (t) return { c, t }; }
  return null;
}
// ---------------------------------------------------------------- folders
// Claude Code works in one folder per session. Every chat works in a folder: its own, or the workspace's.
const threadById = tid => chanOfThread(tid)?.t || null;
const chatDir = t => (t && t.dir) || W().dir;
const tq = tid => (threadById(tid)?.dir ? `&t=${tid}` : '');      // file calls for a chat with its own folder
const folderName = d => String(d || '').replace(/[\\/]+$/, '').split(/[\\/]/).pop() || String(d || '');   // works for C:\\Users\\… too
function whereLabel(c, t) {
  if (!c) return '';
  const base = c.dmAgentId ? 'DM' : '#' + c.name;
  return t && !t.main ? `${base} › ${t.title}` : base;
}
function notifyFinished(threadId, m) {
  const a = agentById(m.agentId); const f = chanOfThread(threadId);
  if (!a || !f) return;
  const text = (m.blocks || []).filter(b => b.kind === 'text').map(b => b.text).join(' ').replace(/\s+/g, ' ').trim();
  notify({
    agent: a, kind: m.status === 'error' ? 'error' : 'done',
    title: m.status === 'error' ? `${a.name} hit an error in ${whereLabel(f.c, f.t)}` : `${a.name} finished in ${whereLabel(f.c, f.t)}`,
    body: m.status === 'error' ? (m.error || '') : text.slice(0, 140),
    action: { label: 'View', run: () => { S.chan[W().id] = f.c.id; S.thread[f.c.id] = threadId; persist(); setView('chat'); } },
  });
}
function bump(threadId) {
  // A small celebratory pulse on the sidebar row when work lands.
  const f = chanOfThread(threadId); if (!f) return;
  setTimeout(() => { const row = $(`.chan[data-chan-id="${f.c.id}"]`); if (row) { row.classList.remove('bump'); void row.offsetWidth; row.classList.add('bump'); } }, 60);
}
function activityHtml() {
  const run = D().running.filter(r => agents().some(a => a.id === r.agentId));
  if (!run.length) {
    const unread = unreadChannels().length;
    return unread ? `<button class="activity calm" data-view="inbox">${icon('chat', 14)}<span>${unread} unread</span></button>`
      : `<span class="activity idle">${icon('check', 14)}<span>All caught up</span></span>`;
  }
  const ids = [...new Set(run.map(r => r.agentId))];
  return `<button class="activity" data-act="activity" title="See who's working on what">
    <span class="stack">${ids.slice(0, 3).map(id => avHtml(agentById(id), 20, true)).join('')}</span>
    <span>${ids.length} working</span></button>`;
}
function renderActivity() { const el = $('#activity'); if (el) el.innerHTML = activityHtml(); }
function activityMenu(anchor) {
  const draw = () => {
    const run = D().running.filter(r => agents().some(a => a.id === r.agentId));
    if (!run.length) return `<div class="label">Nobody is working right now</div>`;
    return `<div class="label">Working now</div>` + run.map(r => {
      const a = agentById(r.agentId); const f = chanOfThread(r.threadId);
      return `<button class="mi live-row" data-go-thread="${r.threadId}">${avHtml(a, 26, true)}
        <span class="lr"><span class="lr1"><b style="color:${a?.color}">${esc(a?.name)}</b> <span class="muted">in ${esc(whereLabel(f?.c, f?.t))}</span></span>
        <span class="lr2 shimmer" data-live-act="${r.agentId}">${esc(r.activity || 'Working')}</span></span>
        <span class="sub" data-start="${r.startedAt || Date.now()}">${fmtDur(Date.now() - (r.startedAt || Date.now()))}</span></button>`;
    }).join('');
  };
  closeMenus();
  const m = document.createElement('div');
  m.className = 'menu pop activity-menu';
  m.innerHTML = draw();
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  m.style.top = r.bottom + 8 + 'px';
  m.style.left = Math.max(8, Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8)) + 'px';
  S.activityMenu = { el: m, draw };
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-go-thread]'); if (!b) return;
    const f = chanOfThread(b.dataset.goThread); m.remove();
    if (f) { S.chan[W().id] = f.c.id; S.thread[f.c.id] = f.t.id; persist(); setView('chat'); }
  });
  setTimeout(() => document.addEventListener('mousedown', function h(e) { if (!m.contains(e.target)) { m.remove(); S.activityMenu = null; document.removeEventListener('mousedown', h); } }), 0);
}
function applyRunning() {
  // Patch live labels in place: no re-render, so nothing flickers or loses scroll.
  for (const r of D().running) {
    const a = agentById(r.agentId);
    const row = $(`.chan[data-chan-id="${r.channelId}"] .prev .shimmer`);
    if (row) row.textContent = `${a?.name || 'Agent'}: ${r.activity || 'working…'}`;
    $$(`[data-live-act="${r.agentId}"]`).forEach(el => el.textContent = r.activity || 'Working');
  }
  const hs = $('#headstatus');
  if (hs) { const r = D().running.find(r => r.threadId === curThread()?.id) || D().running.find(r => r.channelId === curChannel()?.id); if (r) hs.textContent = `${agentById(r.agentId)?.name}: ${r.activity || 'Working'}`; }
  if (S.activityMenu?.el.isConnected) S.activityMenu.el.innerHTML = S.activityMenu.draw();
}


// ---------------------------------------------------------------- work rooms
// A Discord voice channel where members work instead of talk. Each member has a tile with their
// bloub; a member who is working lights up with the green ring Discord uses for speaking, with their
// current step as a live caption. Hand-offs between members scroll by like live captions.
function roomThread(c) { return c.threads.find(t => t.main) || c.threads[0]; }
function firstLine(s, max = 90) { const t = String(s || '').replace(/\s+/g, ' ').trim(); if (t.length <= max) return t; const cut = t.slice(0, max); return cut.slice(0, Math.max(cut.lastIndexOf(' '), max * .6)).replace(/[\s,.;:]+$/, '') + '…'; }
function roomEvents(c, list) {
  const ev = [];
  const host = agentById(c.agentId);
  for (const m of list.slice(-40)) {
    if (m.role === 'user') { ev.push({ from: null, to: host, text: m.text, ts: m.ts }); continue; }
    if (m.role !== 'agent' || m.status === 'working' || m.status === 'queued') continue;
    const a = agentById(m.agentId); const txt = plainText(m);
    const offs = txt.split('\n').map(l => l.match(/^\s*@([\p{L}\p{N}_-]+)[\s,:]+(.+)/u)).filter(Boolean)
      .map(x => ({ to: agents().find(o => o.name.toLowerCase() === x[1].toLowerCase()), ask: x[2] })).filter(x => x.to);
    if (offs.length) for (const o of offs) ev.push({ from: a, to: o.to, text: o.ask.replace(/^please\s+/i, ''), ts: m.ts });
    else if (txt.trim()) ev.push({ from: a, to: null, text: txt, ts: m.ts, done: true });
  }
  return ev.slice(-3);
}
// Joining a room plays the join sound, like connecting to a Discord voice channel. Moving between the
// room and its chat doesn't: you're still in the room.
const ROOM_JOIN_SOUND = 'sounds/room-join.mp3';
let joinAudio = null;
function playRoomJoin() {
  if (store.get('sounds') === 'off' || document.hidden) return;
  try {
    joinAudio ||= Object.assign(new Audio(ROOM_JOIN_SOUND), { preload: 'auto', volume: 0.7 });
    joinAudio.currentTime = 0;
    joinAudio.play().catch(() => { });
  } catch { }
}
async function renderRoom(main, c) {
  const t = roomThread(c);
  if (S.inRoom !== c.id) { S.inRoom = c.id; playRoomJoin(); renderCallBars(); }
  main.innerHTML = `<div class="view room-view" id="room" data-room="${c.id}"></div>`;
  drawRoom();
  if (!S.messages[t.id]) {
    S.messages[t.id] = await api('GET', `/api/threads/${t.id}/messages`).catch(() => []);
    for (const m of S.messages[t.id]) S.status.set(m.id, m.status);
  }
  drawRoom();
  // Mark it read only when something new is there (the read can trigger a state refresh).
  const newest = Math.max(0, ...(S.messages[t.id] || []).map(m => m.ts || 0));
  if (newest > (D().reads[c.id] || 0)) { D().reads[c.id] = Date.now(); api('POST', `/api/channels/${c.id}/read`).catch(() => { }); }
}
let roomRaf = 0;
function drawRoomSoon() { if (!roomRaf) roomRaf = requestAnimationFrame(() => { roomRaf = 0; drawRoom(); }); }
function drawRoom() {
  const el = $('#room'); if (!el) return;
  const c = W().channels.find(x => x.id === el.dataset.room); if (!c) return;
  const t = roomThread(c); const list = S.messages[t.id] || [];
  const members = (c.members || []).map(id => agentById(id)).filter(Boolean);
  const runs = D().running.filter(r => r.channelId === c.id);
  const nWorking = new Set(runs.map(r => r.agentId)).size;
  const tile = a => {
    const r = runs.find(x => x.agentId === a.id);
    const mine = list.filter(m => m.role === 'agent' && m.agentId === a.id);
    const queued = mine.some(m => m.status === 'queued');
    const last = [...mine].reverse().find(m => !['working', 'queued'].includes(m.status));
    const waiting = last?.status === 'waiting';
    const state = r ? 'busy' : waiting ? 'notify' : queued ? 'wide' : last && Date.now() - (last.startedAt || last.ts) - (last.durationMs || 0) < 6000 ? 'wink' : 'idle';
    const what = r ? 'working' : queued ? 'up next' : waiting ? 'needs your OK' : 'ready';
    const wm = mine.find(m => m.status === 'working'); const tl = wm?.todos || [];
    const prog = tl.length ? `<span class="rm-prog">${tl.filter(x => x.status === 'completed').length}/${tl.length}</span>` : '';
    return `<div class="rm-tile ${r ? 'live' : ''} ${waiting ? 'wait' : ''}" style="--c:${a.color}" data-room-agent="${a.id}" role="button" tabindex="0" aria-label="${esc(a.name)}, ${what}. Open their chat">
      <div class="rm-av">${bloub(a, 92, { state, key: 'room:' + c.id + ':' + a.id })}</div>
      <div class="rm-name">${r ? '<i class="rm-dot"></i>' : ''}${esc(a.name)}${prog}${a.id === c.agentId ? '<span class="rm-host">host</span>' : ''}</div>
    </div>`;
  };
  const ev = roomEvents(c, list);
  const capRow = e => `<div class="rc-row ${e.done ? 'done' : ''}">${e.from ? bloub(e.from, 20, { key: 'rc:' + e.from.id }) : `<span class="rc-you">${icon('user', 12)}</span>`}
    <b style="color:${e.from?.color || '#e8e8e8'}">${esc(e.from?.name || 'You')}</b>${e.to ? `${icon('forward', 13)}<b style="color:${e.to.color}">${esc(e.to.name)}</b>` : ''}<span>${esc(firstLine(e.text))}</span></div>`;
  el.innerHTML = `
    <div class="rm-top">
      <button class="rm-ib mobile-only" data-act="room-min" aria-label="Minimise the room">${icon('chevronDown', 22)}</button>
      <div class="rm-title"><b>${icon('headphones', 17)}${esc(c.name)}</b><span>${members.length} members${nWorking ? ` · <em>${nWorking} working</em>` : ''}</span></div>
      <button class="rm-ib" data-act="room-members" aria-label="Who's in the room" title="Who's in the room">${icon('users', 20)}</button>
      <button class="rm-ib" data-act="room-chat" aria-label="Room chat" title="Room chat">${icon('message', 20)}</button>
    </div>
    <div class="rm-grid" data-n="${members.length}">${members.map(tile).join('')}</div>
    <div class="rm-caps" aria-live="polite">${ev.length ? ev.map(capRow).join('') : `<div class="rc-empty">Give the room a task. ${esc(agentById(c.agentId)?.name || 'The host')} splits it and hands the pieces out.</div>`}</div>
    <div class="rm-bar">
      <button class="rm-btn" data-act="room-task" aria-label="Give the room a task">${icon('send', 22)}<span>Task</span></button>
      <button class="rm-btn" data-act="room-members" aria-label="Invite a member">${icon('bot', 22)}<i class="dc-plus">${icon('plus', 11)}</i><span>Invite</span></button>
      <button class="rm-btn" data-act="room-chat" aria-label="Open the room chat">${icon('message', 22)}<span>Chat</span></button>
      <button class="rm-btn" data-act="room-stop" aria-label="Stop everyone" ${nWorking ? '' : 'disabled'}>${icon('stop', 20)}<span>Stop</span></button>
      <button class="rm-btn leave" data-act="room-leave" aria-label="Leave the room">${icon('close', 22)}<span>Leave</span></button>
    </div>`;
}
// Tapping a tile opens that member's own chat in one smooth movement: the chat opens underneath a
// frozen copy of the room, then the member's bloub flies from its tile to its place above "What's next?"
// while the room fades away. Only transform and opacity animate.
let tileOpening = false;
async function openFromTile(tile) {
  const id = tile.dataset.roomAgent; if (!id || tileOpening) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !tile.animate) return openDM(id);
  tileOpening = true;
  const main = $('#main');
  const to = main.getBoundingClientRect();
  const src = tile.querySelector('.rm-av crew-bloub');
  const sb = (src.querySelector('svg') || src).getBoundingClientRect();
  const fix = (el, r) => Object.assign(el.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0 });
  const under = main.querySelector('.view').cloneNode(true);       // the room, frozen on screen
  under.classList.add('rm-under'); fix(under, to);
  under.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); under.removeAttribute('id');
  under.querySelector(`[data-room-agent="${id}"] .rm-av`)?.style.setProperty('visibility', 'hidden');
  const sfx = '-g' + Date.now().toString(36);
  const face = document.createElement('div');                       // a still frame of the bloub
  face.className = 'rm-ghost-av'; fix(face, sb);
  face.innerHTML = src.innerHTML.replace(/id="([^"]+)"/g, `id="$1${sfx}"`).replace(/url\(#([^)]+)\)/g, `url(#$1${sfx})`);
  document.body.append(under, face);
  const done = () => { under.remove(); face.remove(); tileOpening = false; };
  const safety = setTimeout(done, 1400);
  try {
    await openDM(id);
    const sel = '#main .g-hero crew-bloub, #main .gi-msg crew-bloub, #main .m-agent crew-bloub';
    let target = $(sel);
    for (let i = 0; !target && i < 20; i++) { await new Promise(r => requestAnimationFrame(r)); target = $(sel); }
    target?.closest('.enter')?.classList.remove('enter');
    const t = target && (target.querySelector('svg') || target).getBoundingClientRect();
    if (target) target.style.visibility = 'hidden';
    const ease = 'cubic-bezier(.22, 1, .36, 1)';                       // smooth ease-out, no overshoot
    const moves = [under.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out', fill: 'forwards' }).finished];
    if (t) {
      const dx = (t.left + t.width / 2) - (sb.left + sb.width / 2), dy = (t.top + t.height / 2) - (sb.top + sb.height / 2);
      moves.push(face.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${t.width / sb.width})` }], { duration: 440, easing: ease, fill: 'forwards' }).finished);
    } else moves.push(face.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished);
    await Promise.all(moves);
    if (target) target.style.visibility = '';
  } catch { }
  clearTimeout(safety); done();
}
document.addEventListener('keydown', e => { const t = e.target.closest?.('[data-room-agent]'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openFromTile(t); } });
function roomTaskSheet(c) {
  const host = agentById(c.agentId);
  modal(`<form class="modal rv-sheet" autocomplete="off">
    <span class="rv-glyph room-g" aria-hidden="true">${icon('headphones', 22)}</span>
    <h2 class="rv-title">Give #${esc(c.name)} a task</h2>
    <p class="rv-sub">${esc(host?.name || 'The host')} splits it between ${(c.members || []).length} members, and you watch them work.</p>
    <label class="rv-field tall"><textarea name="task" placeholder=" " rows="3" required></textarea><span>What should the room do?</span></label>
    <div class="rv-actions"><button class="rv-btn primary">Start</button><button type="button" class="rv-btn soft" data-cancel>Cancel</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form');
    f.querySelector('[data-cancel]').onclick = close;
    f.onsubmit = async e => {
      e.preventDefault();
      const text = f.task.value.trim(); if (!text) return;
      close();
      try { await api('POST', `/api/threads/${roomThread(c).id}/messages`, { text, agentId: c.agentId, mode: S.mode }); } catch (err) { toast(err.message); }
    };
  });
}
function roomMembersSheet(c) {
  let sel = new Set(c.members || []);
  modal(`<form class="modal rv-sheet" autocomplete="off">
    <h2 class="rv-title">Who's in #${esc(c.name)}</h2>
    <p class="rv-sub">Members in the room take pieces of each task. The host splits the work.</p>
    <div class="rm-pick">${agents().map(a => `<button type="button" class="rm-pk ${sel.has(a.id) ? 'on' : ''}" data-pk="${a.id}" aria-pressed="${sel.has(a.id)}">${bloub(a, 34, { key: 'pk:' + a.id })}<span><b>${esc(a.name)}</b><small>${esc((a.role || '').split('.')[0])}</small></span>${a.id === c.agentId ? '<span class="rm-host">host</span>' : ''}<i class="rm-check">${icon('check', 14)}</i></button>`).join('')}</div>
    <div class="rv-actions"><button class="rv-btn primary">Save</button><button type="button" class="rv-btn soft" data-cancel>Cancel</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form');
    f.querySelector('[data-cancel]').onclick = close;
    f.querySelector('.rm-pick').addEventListener('click', e => {
      const b = e.target.closest('[data-pk]'); if (!b) return;
      const id = b.dataset.pk;
      if (sel.has(id) && sel.size > 1) sel.delete(id); else sel.add(id);
      b.classList.toggle('on', sel.has(id)); b.setAttribute('aria-pressed', sel.has(id));
    });
    f.onsubmit = async e => {
      e.preventDefault(); close();
      await api('PATCH', `/api/channels/${c.id}`, { members: [...sel] }).catch(err => toast(err.message));
    };
  });
}
function roomModal(catId) {
  const w = W(); let sel = new Set();
  modal(`<form class="modal rv-sheet" autocomplete="off">
    <span class="rv-glyph room-g" aria-hidden="true">${icon('headphones', 22)}</span>
    <h2 class="rv-title">New work room</h2>
    <p class="rv-sub">Like a voice channel, but the members in it work together on your tasks.</p>
    <label class="rv-field"><input name="name" placeholder=" " maxlength="40" required><span>Room name</span></label>
    <div class="rv-label">Who's in it</div>
    <div class="rm-pick">${agents().map(a => `<button type="button" class="rm-pk" data-pk="${a.id}" aria-pressed="false">${bloub(a, 34, { key: 'pk:' + a.id })}<span><b>${esc(a.name)}</b><small>${esc((a.role || '').split('.')[0])}</small></span><i class="rm-check">${icon('check', 14)}</i></button>`).join('')}</div>
    <p class="rv-hint">The first one you pick hosts the room.</p>
    <div class="form-err" id="ferr"></div>
    <div class="rv-actions"><button class="rv-btn primary">Create room</button><button type="button" class="rv-btn soft" data-cancel>Cancel</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form'); const order = [];
    f.querySelector('[data-cancel]').onclick = close;
    f.querySelector('.rm-pick').addEventListener('click', e => {
      const b = e.target.closest('[data-pk]'); if (!b) return;
      const id = b.dataset.pk;
      if (sel.has(id)) { sel.delete(id); order.splice(order.indexOf(id), 1); } else { sel.add(id); order.push(id); }
      b.classList.toggle('on', sel.has(id)); b.setAttribute('aria-pressed', sel.has(id));
      f.querySelectorAll('.rm-pk .rm-host').forEach(x => x.remove());
      if (order[0]) f.querySelector(`[data-pk="${order[0]}"] span`).insertAdjacentHTML('afterend', '<span class="rm-host">host</span>');
    });
    f.onsubmit = async e => {
      e.preventDefault();
      if (order.length < 2) { $('#ferr').textContent = 'Pick at least two members.'; return; }
      const cat = catId || w.categories.find(k => /room/i.test(k.name))?.id || w.categories[0]?.id;
      try { const c = await api('POST', '/api/channels', { wsId: w.id, catId: cat, name: f.name.value, kind: 'room', members: order, agentId: order[0] }); close(); S.chan[w.id] = c.id; persist(); setView('chat'); phoneOpenChat(); }
      catch (err) { $('#ferr').textContent = err.message; }
    };
  });
}


// ---------------------------------------------------------------- Claude Code: live task list
// Drawn the way Claude Code's terminal draws it (studied from a recording of Claude Code 2.1):
//   ⎿  ✔ Fix add in math.js        green tick, struck-through grey text
//      ◼ Fix mul in math.js        salmon square, bold text (the task in progress)
//      ◻ Add line to notes.md      pending
// and, when the reply is done, "4/4 tasks done" over the same list.
function todosHtml(m, live) {
  const t = m.todos || []; if (!t.length) return '';
  const done = t.filter(x => x.status === 'completed').length;
  const glyph = s => s === 'completed' ? '✔' : s === 'in_progress' ? '◼' : '◻';
  const sig = t.map(x => x.status[0] + x.content).join('|');
  return `<div class="cc-todos ${live ? 'live' : 'sum'}" data-sig="${esc(sig)}" role="list" aria-label="Tasks, ${done} of ${t.length} done">
    ${live ? '' : `<div class="cct-head"><b>${done}/${t.length}</b> tasks done</div>`}
    ${t.map((x, i) => `<div class="cct ${x.status}" role="listitem"><span class="cct-l">${live && i === 0 ? '⎿' : ''}</span><span class="cct-g">${glyph(x.status)}</span><span class="cct-t">${esc(x.content)}</span></div>`).join('')}
  </div>`;
}

// ---------------------------------------------------------------- Claude Code: Rewind
// Recreates Claude Code's Esc-Esc Rewind: pick one of your messages, see what will change, then
// restore the code, the conversation, or both. Also on each of your messages, in the long-press
// menu, the + menu and /rewind.
async function openRewind(mid) {
  const t = curThread(); if (!t) return;
  let pts = [];
  try { pts = (await api('GET', `/api/threads/${t.id}/rewind`)).points || []; } catch (e) { return toast(e.message); }
  if (!pts.length) return toast('Nothing to rewind yet');
  const ago = ts => { const s = Math.max(1, Math.round((Date.now() - ts) / 1000)); return s < 60 ? `${s}s ago` : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`; };
  const say = txt => { const c = String(txt || '').replace(CANVAS_ASK, '').match(/^Canvas edit for (\S+?): ([^\n]+?)\.?(?:\n+Only this passage: "([\s\S]+)")?$/); return c ? `Canvas · ${c[2]}${c[3] ? ` · “${firstLine(c[3], 40)}”` : ''}` : String(txt || '').replace(CANVAS_ASK, ''); };
  const counts = (add, del) => `<i class="ccr-add">+${add}</i> <i class="ccr-del">-${del}</i>`;
  const fileList = fs => fs.length === 1 ? esc(fs[0].path.split('/').pop()) : fs.length === 2 ? `${esc(fs[0].path.split('/').pop())} and ${esc(fs[1].path.split('/').pop())}` : `${fs.length} files`;
  let sel = mid ? Math.max(0, pts.findIndex(p => p.mid === mid)) : pts.length;   // Claude Code starts on "(current)"
  let step = mid ? 2 : 1, opt = 0;
  const close = modal(`<div class="modal cc-rw" role="dialog" aria-label="Rewind" tabindex="-1"></div>`, (bg, closeFn) => {
    const box = bg.querySelector('.cc-rw');
    const draw = () => {
      if (step === 1) {
        box.innerHTML = `<h2 class="ccr-title">Rewind</h2><p class="ccr-sub">Restore the code and/or conversation to the point before…</p>
          <div class="ccr-list" role="listbox">${pts.map((p, i) => `<button class="ccr-item ${i === sel ? 'on' : ''}" data-i="${i}" role="option" aria-selected="${i === sel}"><span class="ccr-ptr">${i === sel ? '❯' : ''}</span><span class="ccr-main"><span class="ccr-t">${esc(firstLine(say(p.text), 110))}</span><span class="ccr-s">${p.files.length ? `${p.files.length} file${p.files.length > 1 ? 's' : ''} changed ${counts(p.add, p.del)}` : 'No code changes'}</span></span></button>`).join('')}
          <button class="ccr-item cur ${sel === pts.length ? 'on' : ''}" data-i="${pts.length}" role="option"><span class="ccr-ptr">${sel === pts.length ? '❯' : ''}</span><span class="ccr-main"><span class="ccr-t"><em>(current)</em></span></span></button></div>
          <p class="ccr-hint desk-only"><em>Enter to continue · Esc to cancel</em></p>`;
      } else {
        const p = pts[sel]; const back = p.restore || [];
        const ba = back.reduce((s2, f) => s2 + f.add, 0), bd = back.reduce((s2, f) => s2 + f.del, 0);
        const opts = [['both', 'Restore code and conversation'], ['conversation', 'Restore conversation'], ['code', 'Restore code'], ['cancel', 'Never mind']];
        box.innerHTML = `<h2 class="ccr-title">Rewind</h2><p class="ccr-sub">Restore to the point before you sent this message:</p>
          <blockquote class="ccr-q"><span>${esc(say(p.text))}</span><span class="ccr-ago">(${ago(p.ts)})</span></blockquote>
          <p class="ccr-note">The conversation goes back to before this message.</p>
          <p class="ccr-note">${back.length ? `The code will be restored ${counts(ba, bd)} in ${fileList(back)}.` : 'The code has no changes to restore.'}</p>
          <div class="ccr-opts" role="listbox">${opts.map(([k, l], i) => `<button class="ccr-opt ${i === opt ? 'on' : ''}" data-o="${k}" role="option" aria-selected="${i === opt}"><span class="ccr-ptr">${i === opt ? '❯' : ''}</span><span class="ccr-n">${i + 1}.</span><span>${l}</span></button>`).join('')}</div>
          <p class="ccr-warn">⚠ Restored files go back whole, losing later changes by anyone. Changes made by shell commands aren't undone.</p>`;
      }
    };
    const pick = async k => {
      if (k === 'cancel') { if (mid) return closeFn(); step = 1; opt = 0; return draw(); }
      const p = pts[sel]; closeFn();
      try {
        const r = await api('POST', `/api/threads/${t.id}/rewind`, { mid: p.mid, mode: k });
        if (k !== 'code') {
          S.messages[t.id] = await api('GET', `/api/threads/${t.id}/messages`);
          renderFeed('open');
          const ta = $('#input'); if (ta) { ta.value = (r.text || '').replace(CANVAS_ASK, ''); autosize(ta); updateSend(); ta.focus(); }   // your message comes back, ready to edit
        }
        notify({ title: k === 'code' ? 'Code restored' : k === 'conversation' ? 'Conversation restored' : 'Code and conversation restored', body: r.restored?.length ? `${r.restored.length} file${r.restored.length > 1 ? 's' : ''} put back` : '' });
      } catch (e) { toast(e.message); }
    };
    box.addEventListener('click', e => {
      const it = e.target.closest('[data-i]'), o = e.target.closest('[data-o]');
      if (it) { sel = +it.dataset.i; if (sel === pts.length) return closeFn(); step = 2; opt = 0; return draw(); }
      if (o) return pick(o.dataset.o);
    });
    box.addEventListener('keydown', e => {
      const n = step === 1 ? pts.length + 1 : 4;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const d = e.key === 'ArrowDown' ? 1 : -1; if (step === 1) sel = (sel + d + n) % n; else opt = (opt + d + n) % n; draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (step === 1) { if (sel === pts.length) return closeFn(); step = 2; opt = 0; draw(); } else pick(['both', 'conversation', 'code', 'cancel'][opt]); }
      else if (step === 2 && /^[1-4]$/.test(e.key)) pick(['both', 'conversation', 'code', 'cancel'][+e.key - 1]);
      else if (e.key === 'Escape' && step === 2 && !mid) { e.stopPropagation(); step = 1; draw(); }
    });
    draw(); setTimeout(() => box.focus(), 30);
  });
  return close;
}

// ---------------------------------------------------------------- Gemini: Canvas
// A document opens beside the chat as a live editor (studied from Google's Canvas demo video):
// a toolbar (title, saved, undo/redo, Normal text ⌄, B I lists, copy, share, Export, ×), the page,
// and a floating rail of Adjust length · Change tone · Suggest edits. Select text to ask the member
// about just that passage. Edits you type save to the file; edits you ask for go to the member who
// wrote it, and the paragraphs that change light up when they're done.
const CANVAS_ASK_TEXT = '\n\n(Show this in Canvas: put it in a workspace file, Markdown for writing or the format I asked for like PDF, Word, HTML or an image; for a website or app, run it and give me its localhost address.)';
const CANVAS_ASK = /\n\n\((?:Write this as a Markdown document in the workspace|Show this in Canvas)[^)]*\)\s*$/;
const isDoc = f => /\.(md|markdown|txt)$/i.test(f || '');
function canvasFileOf(m) {
  const b = [...(m.blocks || [])].reverse().find(x => x.kind === 'tool' && (x.verb === 'wrote' || x.verb === 'edited') && isDoc(x.file) && x.status !== 'error');
  return b?.file || null;
}
function docTitle(path, content) {
  const h = (content || '').match(/^#\s+(.+)$/m)?.[1];
  return h || path.split('/').pop().replace(/\.(md|markdown|txt)$/i, '').replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase());
}
const CV_KIND = {   // icon, what it is
  doc: ['file', 'Document'], pdf: ['file', 'PDF'], docx: ['file', 'Word document'], html: ['browser', 'Web page'],
  image: ['image', 'Image'], web: ['browser', 'Live preview'], chrome: ['globe', 'Chrome'],
};
const kindOfFile = f => { const e = (String(f || '').match(/\.([a-z0-9]+)$/i)?.[1] || '').toLowerCase(); return ({ md: 'doc', markdown: 'doc', txt: 'doc', pdf: 'pdf', docx: 'docx', html: 'html', htm: 'html', png: 'image', jpg: 'image', jpeg: 'image', gif: 'image', webp: 'image', svg: 'image' })[e] || null; };
// What a reply made that Canvas can show: the server lists files, previews and Chrome use;
// older replies fall back to the documents their steps wrote.
function canvasItemsOf(m) {
  if (m.canvas?.length) return m.canvas;
  const f = canvasFileOf(m); return f ? [{ kind: 'doc', path: f }] : [];
}
const hostOf = u => { try { const x = new URL(u); return x.host + (x.pathname !== '/' ? x.pathname : ''); } catch { return u || ''; } };
function canvasItemLabel(it, m) {
  const when = new Date(m.ts).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const made = (m.blocks || []).some(x => x.verb === 'wrote' && x.file === it.path);
  if (it.kind === 'web') return [hostOf(it.url), 'Live preview · opens beside the chat'];
  if (it.kind === 'chrome') return ['Chrome', it.url ? `Browsed ${hostOf(it.url)}` : 'Watch the browser live'];
  if (it.kind === 'doc') return [docTitle(it.path, S.canvasCache?.[it.path]), `${made ? 'Created' : 'Edited'} ${when}`];
  return [it.path.split('/').pop(), `${CV_KIND[it.kind][1]} · ${when}`];
}
function canvasChip(it, m) {
  const [title, sub] = canvasItemLabel(it, m);
  return `<button class="cv-chip k-${it.kind}" data-canvas-item="${esc(JSON.stringify(it))}" data-mid="${m.id}">${icon(CV_KIND[it.kind][0], 20)}<span class="cv-chip-t"><b>${esc(title)}</b><span>${esc(sub)}</span></span><span class="cv-chip-go">Open</span></button>`;
}
function canvasCardHtml(m) {
  if (m.role !== 'agent' || m.status === 'working') return '';
  const items = canvasItemsOf(m).filter(it => CV_KIND[it.kind]);
  // One chip per thing, newest last; the same preview shows once.
  return items.slice(-3).map(it => canvasChip(it, m)).join('');
}
function toggleCanvasMode() { S.canvasMode = !S.canvasMode; renderComposer(); notify({ title: S.canvasMode ? 'Canvas is on' : 'Canvas is off', body: S.canvasMode ? 'What members make opens beside the chat: documents, PDFs, pages, apps' : '' }); }
async function openCanvas(path, mid) {
  const m = mid && msgById(mid);
  const t = curThread(); const c = curChannel();
  S.cvMin = false; renderCvDock();
  S.canvas = { kind: 'doc', path, agentId: m?.agentId || S.canvas?.agentId || c.agentId, threadId: t.id, html: null, busy: null };
  if (innerWidth <= 900) { for (const k of Object.keys(S.panel)) S.panel[k] = false; $('#app').classList.add('mobile-panel'); }
  S.panel.canvas = true; S.maxCard = 'canvas'; persist(); renderPanel(); renderHead(); saveCanvasPref();
  await loadCanvas();
}
async function loadCanvas(highlight) {
  const cv = S.canvas; if (!cv) return;
  try {
    const r = await api('GET', `/api/file?wsId=${W().id}${tq(cv.threadId)}&path=${encodeURIComponent(cv.path)}`);
    const prev = cv.md;
    cv.md = r.content || ''; (S.canvasCache ||= {})[cv.path] = cv.md;
    renderCanvas();
    if (highlight && prev != null) markCanvasChanges(prev, cv.md);
  } catch (e) { cv.md = ''; cv.error = e.message; renderCanvas(); }
}
// Markdown <-> the editable page
function cvInline(t) {
  return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)([^*]+?)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
}
function cvMdToHtml(src) {
  const L = String(src || '').replace(/\r/g, '').split('\n'); const out = []; let para = [], list = null;
  const flushP = () => { if (para.length) { out.push(`<p dir="auto">${para.map(cvInline).join('<br>')}</p>`); para = []; } };
  const flushL = () => { if (list) { out.push(`<${list.t} dir="auto">${list.items.map(x => `<li dir="auto">${cvInline(x)}</li>`).join('')}</${list.t}>`); list = null; } };
  for (const line of L) {
    let m;
    if (!line.trim()) { flushP(); flushL(); continue; }
    if ((m = line.match(/^(#{1,3})\s+(.*)$/))) { flushP(); flushL(); out.push(`<h${m[1].length}>${cvInline(m[2])}</h${m[1].length}>`); continue; }
    if ((m = line.match(/^\s*[-*]\s+(.*)$/))) { flushP(); if (!list || list.t !== 'ul') { flushL(); list = { t: 'ul', items: [] }; } list.items.push(m[1]); continue; }
    if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushP(); if (!list || list.t !== 'ol') { flushL(); list = { t: 'ol', items: [] }; } list.items.push(m[1]); continue; }
    if ((m = line.match(/^>\s?(.*)$/))) { flushP(); flushL(); out.push(`<blockquote>${cvInline(m[1])}</blockquote>`); continue; }
    flushL(); para.push(line);
  }
  flushP(); flushL();
  return out.join('') || '<p><br></p>';
}
function cvHtmlToMd(root) {
  const inl = n => [...n.childNodes].map(x => {
    if (x.nodeType === 3) return x.textContent.replace(/ /g, ' ');
    const tag = x.tagName; const inner = inl(x);
    if (tag === 'B' || tag === 'STRONG') return inner.trim() ? `**${inner}**` : inner;
    if (tag === 'I' || tag === 'EM') return inner.trim() ? `*${inner}*` : inner;
    if (tag === 'CODE') return '`' + inner + '`';
    if (tag === 'A') return `[${inner}](${x.getAttribute('href') || ''})`;
    if (tag === 'BR') return '\n';
    return inner;
  }).join('');
  const blocks = [];
  for (const n of root.childNodes) {
    if (n.nodeType === 3) { if (n.textContent.trim()) blocks.push(n.textContent.trim()); continue; }
    const tag = n.tagName; const txt = inl(n).replace(/\n+$/, '');
    if (/^H[1-3]$/.test(tag)) blocks.push('#'.repeat(+tag[1]) + ' ' + txt.replace(/\n/g, ' '));
    else if (tag === 'UL' || tag === 'OL') blocks.push([...n.children].map((li, i) => `${tag === 'OL' ? (i + 1) + '.' : '-'} ${inl(li).replace(/\n/g, ' ').trim()}`).join('\n'));
    else if (tag === 'BLOCKQUOTE') blocks.push('> ' + txt);
    else if (txt.trim()) blocks.push(txt);
  }
  return blocks.join('\n\n') + '\n';
}
function renderCanvas() {
  const el = $('#card-canvas'); const cv = S.canvas;
  if (el && !cv) { S.panel.canvas = false; persist(); return renderPanel(); }   // nothing to show: no empty card
  if (!el || !cv) return;
  if ((cv.kind || 'doc') !== 'doc') return renderCanvasView(el, cv);
  if (cv.md == null && !cv.loading) { cv.loading = true; loadCanvas().finally(() => { cv.loading = false; }); }
  if (el.querySelector('.cv') && !el.querySelector('.cv[data-kind="doc"]')) { cvStopLive(); el.innerHTML = ''; }
  const a = agentById(cv.agentId);
  const busy = cv.busy && agentById(cv.busy);
  const tb = (act, ic, label, extra = '') => `<button class="cv-ib" data-cv="${act}" title="${label}" aria-label="${label}" ${extra}>${icon(ic, 18)}</button>`;
  if (!el.querySelector('.cv')) {
    el.innerHTML = `<div class="cv" data-kind="doc">
      <div class="cv-bar">
        <span class="cv-doc-ic">${icon('file', 18)}</span><b class="cv-title"></b><span class="cv-saved" title="Saved">${icon('check', 14)}</span>
        <span class="cv-gap"></span>
        <span class="desk-only cv-fmt">${tb('undo', 'back', 'Undo')}${tb('redo', 'forward', 'Redo')}</span><span class="cv-sep desk-only"></span>
        <button class="cv-style desk-only" data-cv="style">Normal text ${icon('chevronDown', 14)}</button><span class="cv-sep desk-only"></span>
        <span class="desk-only cv-fmt">${tb('bold', 'bold', 'Bold')}${tb('italic', 'italic', 'Italic')}${tb('ul', 'list', 'Bulleted list')}${tb('ol', 'listOl', 'Numbered list')}</span><span class="cv-sep desk-only"></span>
        <span class="desk-only cv-fmt">${tb('copy', 'copy', 'Copy')}</span><span class="mobile-only">${tb('more', 'dots', 'Format')}</span>
        <button class="cv-export" data-cv="export">Export</button>
        ${cvWinTools()}
      </div>
      <div class="cv-scroll"><article class="cv-page" spellcheck="true" dir="auto"></article></div>
      <div class="cv-rail" role="toolbar" aria-label="Edit with ${esc(a?.name || 'the member')}">
        <button class="cv-tool" data-cv="length" aria-label="Adjust length">${railIcon('length')}<span class="cv-tip">Adjust length</span></button>
        <button class="cv-tool" data-cv="tone" aria-label="Change tone">${railIcon('tone')}<span class="cv-tip">Change tone</span></button>
        <button class="cv-tool" data-cv="suggest" aria-label="Suggest edits">${railIcon('suggest')}<span class="cv-tip">Suggest edits</span></button>
      </div>
      <div class="cv-busy" hidden></div>
      <div class="cv-ask" hidden><button class="cv-ask-btn" data-cv="ask">${icon('sparkle', 15)}<span></span></button><form class="cv-ask-form" hidden><input name="q" dir="auto" autocomplete="off"><button aria-label="Send">${icon('arrowUpThin', 16)}</button></form></div>
    </div>`;
    wireCanvas(el);
  }
  el.querySelector('.cv-title').textContent = cv.md != null ? docTitle(cv.path, cv.md) : 'Loading…';
  el.querySelector('.cv-ask-btn span').textContent = `Ask ${a?.name || 'the member'}`;
  const page = el.querySelector('.cv-page');
  if (cv.md != null && page.dataset.loaded !== cv.md) { page.innerHTML = cvMdToHtml(cv.md); page.dataset.loaded = cv.md; }
  page.contentEditable = busy ? 'false' : 'true';
  const bz = el.querySelector('.cv-busy');
  bz.hidden = !busy;
  if (busy) bz.innerHTML = `${bloub(busy, 26, { state: 'busy', key: 'cvb:' + busy.id })}<span class="shimmer">${esc(busy.name)} is editing…</span>`;
  el.querySelector('.cv').classList.toggle('is-busy', !!busy);
}
function railIcon(k) {
  // Google's three Canvas tools, redrawn: adjust length, change tone, suggest edits.
  const p = {
    length: '<path d="M5 4h14M5 20h14" stroke-width="1.8"/><path d="M12 7.5v9M9 10l3-3 3 3M9 14l3 3 3-3" stroke-width="1.8"/>',
    tone: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9M4 12h5M13 12h7" stroke-width="1.8"/><path d="M15 5v4M9 15v4M11 10v4" stroke-width="1.8"/>',
    suggest: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H14M20 11v6.5a1.5 1.5 0 0 1-1.5 1.5H10l-4 3v-3H5.5A1.5 1.5 0 0 1 4 17.5V5.5" stroke-width="1.8"/><path d="M8 9h5M8 13h8" stroke-width="1.8"/><path d="M18.5 2.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none"/>',
  }[k];
  return `<svg class="ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
let cvSaveTimer = 0;
function wireCanvas(el) {
  const page = el.querySelector('.cv-page');
  const saved = el.querySelector('.cv-saved');
  page.addEventListener('focus', () => { try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch { } });
  page.addEventListener('input', () => {
    saved.classList.add('saving'); saved.title = 'Saving…';
    clearTimeout(cvSaveTimer);
    cvSaveTimer = setTimeout(async () => {
      const cv = S.canvas; if (!cv) return;
      const mdText = cvHtmlToMd(page);
      cv.md = mdText; page.dataset.loaded = mdText; (S.canvasCache ||= {})[cv.path] = mdText;
      try { await api('PUT', `/api/file?wsId=${W().id}${tq(cv.threadId)}`, { path: cv.path, content: mdText }); saved.classList.remove('saving'); saved.title = 'Saved'; el.querySelector('.cv-title').textContent = docTitle(cv.path, mdText); }
      catch (e) { saved.title = 'Not saved: ' + e.message; }
    }, 700);
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-cv]'); if (!b) return;
    const k = b.dataset.cv;
    const exec = (c2, v) => { page.focus(); document.execCommand(c2, false, v); };
    if (k === 'undo') return exec('undo'); if (k === 'redo') return exec('redo');
    if (k === 'bold') return exec('bold'); if (k === 'italic') return exec('italic');
    if (k === 'ul') return exec('insertUnorderedList'); if (k === 'ol') return exec('insertOrderedList');
    if (k === 'style' || k === 'more') return menu(b, [
      { label: 'Text' }, ...[['p', 'Normal text'], ['h1', 'Title'], ['h2', 'Heading'], ['h3', 'Subheading']].map(([v, l]) => ({ text: l, run: () => exec('formatBlock', v) })),
      ...(k === 'more' ? ['-', { text: 'Undo', icon: 'back', run: () => exec('undo') }, { text: 'Redo', icon: 'forward', run: () => exec('redo') }, { text: 'Copy', icon: 'copy', run: () => copyText(S.canvas?.md || '') }, '-', { text: 'Bold', icon: 'bold', run: () => exec('bold') }, { text: 'Italic', icon: 'italic', run: () => exec('italic') }, { text: 'Bulleted list', icon: 'list', run: () => exec('insertUnorderedList') }, { text: 'Numbered list', icon: 'listOl', run: () => exec('insertOrderedList') }] : []),
    ]);
    if (k === 'copy') return copyText(S.canvas?.md || '');
    if (k === 'export') { const blob = new Blob([S.canvas?.md || ''], { type: 'text/markdown' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = S.canvas.path.split('/').pop(); document.body.appendChild(a); a.click(); a.remove(); return; }
    if (cvWinAct(k)) return;
    if (k === 'length') return lengthPop(b);
    if (k === 'tone') return menu(b, [{ label: 'Change tone' }, ...['Casual', 'Formal', 'Confident', 'Friendly'].map(t => ({ text: t, run: () => canvasAsk(`make it more ${t.toLowerCase()}`) }))]);
    if (k === 'suggest') return canvasAsk('suggest edits to improve it, as a short list (don\'t change the file)');
    if (k === 'ask') { const f = el.querySelector('.cv-ask-form'); f.hidden = false; el.querySelector('.cv-ask-btn').hidden = true; f.q.placeholder = `Ask ${agentById(S.canvas?.agentId)?.name || 'the member'} about this`; f.q.focus(); }
  });
  el.querySelector('.cv-ask-form').addEventListener('submit', e => { e.preventDefault(); const q2 = e.target.q.value.trim(); if (q2) canvasAsk(q2, S.cvSel); });
  document.addEventListener('selectionchange', () => {
    const ask = el.querySelector('.cv-ask'); if (!ask || !el.isConnected) return;
    const sel = getSelection(); const inPage = sel.rangeCount && page.contains(sel.anchorNode) && !sel.isCollapsed;
    if (!inPage) { if (!ask.contains(document.activeElement)) { ask.hidden = true; } return; }
    S.cvSel = sel.toString().trim();
    const r = sel.getRangeAt(0).getBoundingClientRect(), box = el.querySelector('.cv').getBoundingClientRect();
    ask.hidden = false; ask.querySelector('.cv-ask-form').hidden = true; ask.querySelector('.cv-ask-btn').hidden = false;
    ask.style.left = Math.max(8, Math.min(box.width - 180, r.left - box.left)) + 'px';
    ask.style.top = Math.max(60, r.top - box.top - 44) + 'px';
  });
}
function lengthPop(anchor) {
  // Gemini's length slider: Shortest · Shorter · (current) · Longer · Longest
  closeMenus();
  const stops = [['longest', 'Longest'], ['longer', 'Longer'], ['', 'Current length'], ['shorter', 'Shorter'], ['shortest', 'Shortest']];
  const m = document.createElement('div');
  m.className = 'menu pop cv-len';
  m.innerHTML = `<div class="cv-len-track">${stops.map(([v, l]) => `<button class="cv-stop ${v ? '' : 'cur'}" data-len="${v}" aria-label="${l}"><i></i><span>${l}</span></button>`).join('')}</div>`;
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  if (innerWidth <= 640) { m.style.left = Math.min(innerWidth - m.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - m.offsetWidth / 2)) + 'px'; m.style.top = Math.max(8, r.top - m.offsetHeight - 14) + 'px'; }   // rail sits at the bottom on phones: open above it
  else { m.style.left = Math.max(8, r.left - m.offsetWidth - 10) + 'px'; m.style.top = Math.max(8, r.top + r.height / 2 - m.offsetHeight / 2) + 'px'; }
  m.addEventListener('click', e => { const b = e.target.closest('[data-len]'); if (!b) return; closeMenus(); if (b.dataset.len) canvasAsk(`make it ${b.dataset.len}`); });
  setTimeout(() => document.addEventListener('mousedown', function off(ev) { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('mousedown', off); } }), 0);
}
async function canvasAsk(instruction, passage = S.cvSel) {
  const cv = S.canvas; if (!cv || cv.busy) return;
  const sel = getSelection(); const page = $('#card-canvas .cv-page');
  const usePassage = passage && page && sel.rangeCount && page.contains(sel.anchorNode) && !sel.isCollapsed ? passage : (instruction.startsWith('suggest') ? null : (passage && $('#card-canvas .cv-ask:not([hidden])') ? passage : null));
  const text = `Canvas edit for ${cv.path}: ${instruction}.` + (usePassage ? `\n\nOnly this passage: "${usePassage}"` : '');
  cv.busy = cv.agentId; cv.before = cv.md; S.cvSel = '';
  const ask = $('#card-canvas .cv-ask'); if (ask) ask.hidden = true;
  renderCanvas();
  try { await api('POST', `/api/threads/${cv.threadId}/messages`, { text, agentId: cv.agentId, mode: S.mode }); }
  catch (e) { cv.busy = null; renderCanvas(); toast(e.message); }
}
function canvasOnMessage(threadId, message) {
  // Canvas mode: open the document as soon as the reply that wrote it is done.
  if (message.role !== 'agent') return;
  const fin = ['done', 'error', 'stopped', 'waiting'].includes(message.status);
  if (S.canvasPending === threadId && ['done', 'waiting'].includes(message.status)) {
    const items = canvasItemsOf(message);
    const best = items.find(x => x.kind === 'web') || [...items].reverse().find(x => x.kind !== 'chrome') || items.at(-1);
    if (best) { S.canvasPending = null; openCanvasItem(best, message.id); return; }
  }
  // A member starts using Chrome or a dev server in the thread you're looking at: on a computer
  // it opens beside the chat by itself, once per reply (on a phone, the chip in the reply opens it).
  if (message.status === 'working' && threadId === curThread()?.id && innerWidth > 900 && !(S.cvAuto ||= new Set()).has(message.id)) {
    const live = (message.canvas || []).find(x => x.kind === 'chrome') || (message.canvas || []).find(x => x.kind === 'web');
    const showing = S.panel.canvas && S.canvas && ['chrome', 'web'].includes(S.canvas.kind);
    if (live && !showing && !(S.panel.canvas && S.canvas?.kind === 'doc' && S.canvas.busy)) { S.cvAuto.add(message.id); openCanvasItem(live, message.id); }
  }
  if (S.cvMin) renderCvDock();
  const cv = S.canvas; if (!cv || cv.threadId !== threadId) return;
  if (cv.kind === 'chrome') cvChromeWho();
  if (cv.busy === message.agentId && fin) {
    cv.busy = null;
    if ((cv.kind || 'doc') === 'doc') loadCanvas(true); else renderCanvasView($('#card-canvas'), cv, true);
    return;
  }
  // Something the open preview shows changed: reload it once the member is done.
  if (fin && cv.kind && cv.kind !== 'doc' && cv.kind !== 'chrome') {
    const touched = (message.blocks || []).some(b => b.kind === 'tool' && (b.verb === 'edited' || b.verb === 'wrote' || b.name === 'Bash'));
    if (touched) renderCanvasView($('#card-canvas'), cv, true);
  }
}
function markCanvasChanges(before, after) {
  // The paragraphs that came back different glow for a moment, as in Gemini.
  const old = new Set(String(before).split(/\n{2,}/).map(x => x.trim()));
  const page = $('#card-canvas .cv-page'); if (!page) return;
  const blocks = String(after).split(/\n{2,}/).map(x => x.trim()).filter(Boolean);
  [...page.children].forEach((n, i) => { if (blocks[i] && !old.has(blocks[i])) { n.classList.remove('cv-new'); void n.offsetWidth; n.classList.add('cv-new'); } });
}

// ---------------------------------------------------------------- Canvas: anything a member makes
// Besides documents, Canvas opens PDFs, Word files, HTML pages and images from the workspace,
// a member's dev server live (in a desktop window or a phone frame, for mobile apps), and the
// real Chrome the members drive, streamed live, which you can click and type into yourself.
const rawUrl = (p, tid = S.canvas?.threadId) => `/raw/${threadById(tid)?.dir ? tid : W().id}/${String(p).split('/').map(encodeURIComponent).join('/')}`;
async function rawSrc(p, bust) {
  // The preview has no server behind it: files come through the mock as data: URLs.
  if (D().meta.preview) { const b = await (await fetch(rawUrl(p))).blob(); return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); }
  return rawUrl(p) + (bust ? `?v=${Date.now()}` : '');
}
async function previewUrl(u) {
  // A dev server listens on the computer Crew runs on. From another device, go through Crew's mirror.
  if (D().meta.preview || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return u;
  const x = new URL(u);
  const r = await api('GET', `/api/preview?port=${x.port || 80}`);
  return r.direct ? u : `${location.protocol}//${location.hostname}:${r.port}${x.pathname}${x.search}${x.hash}`;
}
function openCanvasItem(it, mid) {
  if (!it) return;
  if (it.kind === 'doc') return openCanvas(it.path, mid);
  const m = mid && msgById(mid);
  const t = curThread(); const c = curChannel();
  if (S.canvas?.kind === 'chrome' && it.kind !== 'chrome') cvStopLive();
  S.cvMin = false; renderCvDock();
  S.canvas = { kind: it.kind, path: it.path || null, url: it.url || null, agentId: m?.agentId || S.canvas?.agentId || c.agentId, threadId: t.id, busy: null };
  if (innerWidth <= 900) { for (const k of Object.keys(S.panel)) S.panel[k] = false; $('#app').classList.add('mobile-panel'); }
  S.panel.canvas = true; S.maxCard = 'canvas'; persist(); renderPanel(); renderHead(); saveCanvasPref();
}
function saveCanvasPref() {
  const cv = S.canvas;
  store.set('canvas', cv ? { kind: cv.kind || 'doc', path: cv.path || null, url: cv.url || null, agentId: cv.agentId, threadId: cv.threadId } : null);
  store.set('cvMin', !!S.cvMin);
}
function closeCanvas() {
  cvStopLive();
  if (S.canvas) S.cvLast = S.canvas;   // the Canvas button in the header opens it again
  S.cvMin = false;
  S.panel.canvas = false; if (S.maxCard === 'canvas') S.maxCard = null;
  store.set('canvas', null); store.set('cvMin', false);
  $('#app').classList.remove('mobile-panel'); persist(); renderPanel(); renderHead(); renderCvDock();
}
// ---- the Canvas window: minimize, maximize, left or right, drag to resize
function cvWinTools() {
  const w = S.cvWin;
  return `<span class="cv-win">
    <button class="cv-ib wide-only" data-cv="side" title="${w.side === 'left' ? 'Move to the right' : 'Move to the left'}" aria-label="${w.side === 'left' ? 'Move Canvas to the right' : 'Move Canvas to the left'}">${icon(w.side === 'left' ? 'sidebarRight' : 'sidebarLeft', 18)}</button>
    <button class="cv-ib" data-cv="min" title="Minimize" aria-label="Minimize Canvas">${icon('minus', 18)}</button>
    <button class="cv-ib wide-only" data-cv="max" title="${w.max ? 'Restore size' : 'Maximize'}" aria-label="${w.max ? 'Restore Canvas size' : 'Maximize Canvas'}" aria-pressed="${!!w.max}">${icon(w.max ? 'collapse' : 'expand', 17)}</button>
    <button class="cv-ib" data-cv="close" title="Close" aria-label="Close Canvas">${icon('close', 18)}</button></span>`;
}
function cvWinAct(k) {
  if (k === 'close') { closeCanvas(); return true; }
  if (k === 'min') { minimizeCanvas(); return true; }
  if (k !== 'max' && k !== 'side') return false;
  if (k === 'max') S.cvWin.max = !S.cvWin.max; else S.cvWin.side = S.cvWin.side === 'left' ? 'right' : 'left';
  store.set('cvWin', S.cvWin);
  const app = $('#app'); app.classList.add('cv-anim'); setTimeout(() => app.classList.remove('cv-anim'), 360);
  renderPanel();   // the grip moves to the other edge; the window tools change
  return true;
}
function applyCvWin() {
  const app = $('#app'); if (!app) return;
  const on = S.panel.canvas && S.maxCard === 'canvas' && innerWidth > 900;
  app.classList.toggle('cv-left', on && S.cvWin.side === 'left');
  app.classList.toggle('cv-max', on && !!S.cvWin.max);
  if (!on) { app.style.removeProperty('--panel-w'); app.classList.remove('cv-fold'); return; }
  const cs = getComputedStyle(app);
  const rail = parseFloat(cs.getPropertyValue('--rail-w')) || 68, side = S.sideOff ? 0 : parseFloat(cs.getPropertyValue('--side-w')) || 260;
  const most = innerWidth - rail - 380, least = Math.min(360, most);
  const w = Math.round(Math.max(least, Math.min(most, S.cvWin.w || Math.min(innerWidth * .64, innerWidth - rail - 400))));
  app.style.setProperty('--panel-w', w + 'px');
  // Gemini folds its side menu when Canvas needs the room; here it comes back when you make Canvas narrower.
  app.classList.toggle('cv-fold', innerWidth - rail - w < side + 420);
  return w;
}
function cvGrip() {
  const panel = $('#panel'); if (!panel || innerWidth <= 900 || S.cvWin.max || !$('#card-canvas')) return;
  const g = document.createElement('div');
  g.className = 'cv-grip'; g.tabIndex = 0; g.setAttribute('role', 'separator'); g.setAttribute('aria-orientation', 'vertical');
  g.setAttribute('aria-label', 'Resize Canvas. Drag, or use the arrow keys. Double-click to reset.'); g.title = 'Drag to resize · double-click to reset';
  panel.appendChild(g);
  const app = $('#app');
  g.addEventListener('pointerdown', e => {
    e.preventDefault(); g.setPointerCapture(e.pointerId); app.classList.add('cv-dragging');
    const r = panel.getBoundingClientRect();
    const move = ev => { S.cvWin.w = S.cvWin.side === 'left' ? ev.clientX - r.left : r.right - ev.clientX; S.cvWin.w = applyCvWin(); };
    const up = () => { app.classList.remove('cv-dragging'); g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); store.set('cvWin', S.cvWin); };
    g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  });
  g.addEventListener('dblclick', () => { S.cvWin.w = 0; applyCvWin(); store.set('cvWin', S.cvWin); });
  g.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); const grow = (e.key === 'ArrowLeft') === (S.cvWin.side === 'right');
    S.cvWin.w = applyCvWin() + (grow ? 40 : -40); S.cvWin.w = applyCvWin(); store.set('cvWin', S.cvWin);
  });
}
function minimizeCanvas() {
  if (!S.canvas) return;
  cvStopLive(); S.cvMin = true; store.set('cvMin', true);
  S.panel.canvas = false; if (S.maxCard === 'canvas') S.maxCard = null;
  $('#app').classList.remove('mobile-panel'); persist(); renderPanel(); renderHead(); renderCvDock();
}
function restoreCanvas(cv = S.canvas || S.cvLast) {
  if (!cv) return;
  S.canvas = cv; S.cvMin = false; saveCanvasPref();
  if (innerWidth <= 900) { for (const k of Object.keys(S.panel)) S.panel[k] = false; $('#app').classList.add('mobile-panel'); }
  S.panel.canvas = true; S.maxCard = 'canvas'; persist(); renderPanel(); renderHead(); renderCvDock();
  if ((cv.kind || 'doc') === 'doc' && cv.md == null) loadCanvas();
}
// A minimized Canvas waits as a small window in the corner: tap it to bring it back.
function renderCvDock() {
  let el = $('#cv-dock');
  const cv = S.cvMin && S.canvas;
  if (!cv) { el?.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'cv-dock'; document.body.appendChild(el); }
  const title = (cv.kind || 'doc') === 'doc' ? docTitle(cv.path, cv.md) : cvTitle(cv);
  const live = cv.kind === 'chrome' && Object.values(S.messages || {}).some(l => (l || []).some(m => m.status === 'working' && (m.blocks || []).some(b => b.name?.startsWith('mcp__chrome__'))));
  el.className = 'cv-dock';
  // On a computer it floats at the top corner of the chat, on the side Canvas was on.
  const mr = innerWidth > 900 && $('.main')?.getBoundingClientRect();
  const hb = mr && $('#chanhead')?.getBoundingClientRect();
  el.style.top = mr ? Math.round((hb?.bottom || mr.top + 100) + 10) + 'px' : '';
  el.style.left = mr && S.cvWin.side === 'left' ? Math.round(mr.left + 18) + 'px' : '';
  el.style.right = !mr ? '' : S.cvWin.side === 'left' ? 'auto' : Math.round(innerWidth - mr.right + 18) + 'px';
  el.innerHTML = `<button class="cv-dock-open" data-cv-restore aria-label="Open Canvas: ${esc(title)}">${live ? '<i class="cv-live-dot"></i>' : icon(CV_KIND[cv.kind || 'doc'][0], 18)}<span><b>${esc(title)}</b><small>${live ? 'Live in Chrome' : 'Canvas · minimized'}</small></span>${icon('expand', 15)}</button><button class="cv-dock-x" data-cv-dock-close aria-label="Close Canvas">${icon('close', 15)}</button>`;
}
function canvasRecents() {
  // Everything this chat made that Canvas can show, newest first.
  const t = curThread(); const seen = new Set(); const out = [];
  for (const m of [...(S.messages[t?.id] || [])].reverse()) {
    if (m.role !== 'agent') continue;
    for (const it of [...canvasItemsOf(m)].reverse()) { const k = it.kind + ':' + (it.path || it.url || ''); if (!seen.has(k) && CV_KIND[it.kind]) { seen.add(k); out.push({ it, m }); } }
  }
  return out.slice(0, 8);
}
function canvasMenu(anchor) {
  if (S.panel.canvas) return closeCanvas();
  const last = S.canvas || S.cvLast; const recents = canvasRecents();
  const items = [{ label: 'Canvas' }];
  if (last) items.push({ text: `Reopen ${(last.kind || 'doc') === 'doc' ? docTitle(last.path, last.md) : cvTitle(last)}`, icon: 'expand', run: () => restoreCanvas(last) });
  if (recents.length) { if (last) items.push('-'); items.push({ label: 'In this chat' }, ...recents.map(({ it, m }) => ({ text: canvasItemLabel(it, m)[0], sub: CV_KIND[it.kind][1], icon: CV_KIND[it.kind][0], run: () => { S.cvMin = false; renderCvDock(); openCanvasItem(it, m.id); } }))); }
  if (items.length === 1) items.push({ text: 'Nothing to show yet. Turn on the Canvas chip and ask for a document, a PDF or an app.', icon: 'edit', run: () => { if (!S.canvasMode) toggleCanvasMode(); } });
  menu(anchor, items, { alignRight: true });
}
function cvStopLive() { try { S.cvES?.close(); } catch { } S.cvES = null; }
const cvSig = cv => cv.kind + ':' + (cv.path || cv.url || '');
function cvTitle(cv) {
  if (cv.kind === 'web') return hostOf(cv.url);
  if (cv.kind === 'chrome') return S.chromeInfo?.title || 'Chrome';
  return cv.path.split('/').pop();
}
function renderCanvasView(el, cv, reload = false) {
  if (!el) return;
  const a = agentById(cv.agentId);
  const tb = (act, ic, label, extra = '') => `<button class="cv-ib" data-cv="${act}" title="${label}" aria-label="${label}" ${extra}>${icon(ic, 18)}</button>`;
  const box = el.querySelector('.cv');
  if (box && box.dataset.sig === cvSig(cv)) {
    // Same thing on screen: just refresh what changed.
    box.classList.toggle('is-busy', !!cv.busy);
    const bz = box.querySelector('.cv-busy'); const who = cv.busy && agentById(cv.busy);
    if (bz) { bz.hidden = !who; if (who) bz.innerHTML = `${bloub(who, 26, { state: 'busy', key: 'cvb:' + who.id })}<span class="shimmer">${esc(who.name)} is on it…</span>`; }
    if (reload) cvLoadBody(box, cv, true);
    return;
  }
  if (box && box.dataset.kind === 'chrome') cvStopLive();
  const dev = S.cvDevice || 'desktop';
  const canDevice = cv.kind === 'web' || cv.kind === 'html';
  const isFile = !!cv.path;
  const omni = cv.kind === 'web' || cv.kind === 'chrome';
  el.innerHTML = `<div class="cv cvx kind-${cv.kind} dev-${dev}" data-kind="${cv.kind}" data-sig="${esc(cvSig(cv))}">
    <div class="cv-bar">
      ${omni ? `${tb('back', 'back', 'Back')}${cv.kind === 'chrome' ? tb('fwd', 'forward', 'Forward') : ''}${tb('reload', 'reload', 'Reload')}
        <form class="cvx-omni">${cv.kind === 'chrome' ? `<span class="cvx-live" hidden><i></i><span></span></span>` : `<span class="cvx-port">${icon('browser', 14)}</span>`}<input name="u" value="${esc(cv.kind === 'web' ? cv.url : (S.chromeInfo?.url || ''))}" spellcheck="false" autocomplete="off" aria-label="Address"></form>`
        : `<span class="cv-doc-ic">${icon(CV_KIND[cv.kind][0], 18)}</span><b class="cv-title">${esc(cvTitle(cv))}</b><span class="cvx-kind">${esc(CV_KIND[cv.kind][1])}</span><span class="cv-gap"></span>${cv.kind === 'html' ? tb('reload', 'reload', 'Reload') : ''}`}
      ${canDevice || cv.kind === 'chrome' ? `<span class="cvx-seg" role="group" aria-label="Device">${tb('dev-desktop', 'monitor', 'Desktop', `aria-pressed="${dev === 'desktop'}"`)}${tb('dev-phone', 'device', 'Phone', `aria-pressed="${dev === 'phone'}"`)}</span>` : ''}
      ${isFile ? tb('download', 'download', 'Download') : ''}
      ${tb('ext', 'external', cv.kind === 'chrome' ? 'Open this page in your browser' : 'Open in a new tab')}
      ${cvWinTools()}
    </div>
    <div class="cvx-body"></div>
    <div class="cv-busy" hidden></div>
    <form class="cvx-ask"><span class="cvx-ask-av">${bloub(a, 22, { key: 'cva:' + (a?.id || '') })}</span><input name="q" dir="auto" autocomplete="off" placeholder="${esc(cv.kind === 'chrome' ? `Tell ${a?.name || 'the member'} what to do in Chrome…` : `Ask ${a?.name || 'the member'} about this ${CV_KIND[cv.kind][1].toLowerCase()}…`)}"><button aria-label="Send">${icon('arrowUpThin', 16)}</button></form>
  </div>`;
  const root = el.querySelector('.cv');
  wireCanvasView(root, cv);
  cvLoadBody(root, cv);
}
async function cvLoadBody(root, cv, reload) {
  const body = root.querySelector('.cvx-body'); if (!body) return;
  const keepScroll = body.querySelector('.cvx-scroll')?.scrollTop || 0;
  try {
    if (cv.kind === 'image') {
      body.innerHTML = `<div class="cvx-scroll cvx-img"><img alt="${esc(cv.path)}" src="${esc(await rawSrc(cv.path, reload))}"></div>`;
      body.querySelector('img').addEventListener('click', e => e.currentTarget.parentElement.classList.toggle('zoom'));
    } else if (cv.kind === 'pdf') {
      if (navigator.pdfViewerEnabled && !D().meta.preview) body.innerHTML = `<iframe class="cvx-frame" title="${esc(cv.path)}" src="${esc(await rawSrc(cv.path, reload))}#view=FitH"></iframe>`;
      else await cvPdf(body, cv);   // phones and browsers without a built-in PDF viewer
    } else if (cv.kind === 'docx') {
      const r = await api('GET', `/api/docx?wsId=${W().id}${tq(cv.threadId)}&path=${encodeURIComponent(cv.path)}`);
      body.innerHTML = `<div class="cvx-scroll"><article class="cv-page cvx-doc">${r.html || '<p><em>This document is empty.</em></p>'}</article></div>`;
    } else if (cv.kind === 'html') {
      const sb = 'allow-scripts allow-forms allow-popups allow-modals';
      const src = D().meta.preview ? null : await rawSrc(cv.path, true);
      body.innerHTML = cvDeviceWrap(`<iframe class="cvx-frame" title="${esc(cv.path)}" sandbox="${sb}" ${src ? `src="${esc(src)}"` : ''}></iframe>`);
      if (!src) body.querySelector('iframe').srcdoc = await (await fetch(rawUrl(cv.path))).text();
    } else if (cv.kind === 'web') {
      const prev = D().meta.preview;
      if (!prev) {
        const port = new URL(cv.url).port || 80;
        const up = await api('GET', `/api/preview/alive?port=${port}`).catch(() => ({ alive: true }));
        if (!up.alive) {
          const who = agentById(cv.agentId);
          body.innerHTML = `<div class="cvx-empty">${icon('browser', 26)}<b>${esc(hostOf(cv.url))} isn't running</b><span>Dev servers stop when Crew or your computer closes. ${esc(who?.name || 'The member')} can start it again.</span><button class="gd-btn primary" data-cv-restart>${icon('reload', 16)}<span>Ask ${esc(who?.name || 'them')} to start it</span></button></div>`;
          body.querySelector('[data-cv-restart]').onclick = () => cvAskAbout(cv, `Start the dev server for this again (it was at ${cv.url}) and tell me the address.`);
          return;
        }
      }
      const src = prev ? null : await previewUrl(cv.url);
      body.innerHTML = cvDeviceWrap(`<iframe class="cvx-frame" title="${esc(hostOf(cv.url))}" ${src ? `src="${esc(src)}"` : ''}></iframe>`);
      if (prev) body.querySelector('iframe').srcdoc = (await api('GET', `/api/mockpage?url=${encodeURIComponent(cv.url)}`)).html;
    } else if (cv.kind === 'chrome') {
      cvChrome(root, cv, body);
    }
    const sc = body.querySelector('.cvx-scroll'); if (sc && keepScroll) sc.scrollTop = keepScroll;
    cvFitDevice(root);
  } catch (e) {
    body.innerHTML = `<div class="cvx-empty">${icon('alert', 26)}<b>Can't show this here</b><span>${esc(e.message)}</span></div>`;
  }
}
// Desktop shows the page at full size; Phone puts it in a 390×844 frame scaled to fit.
function cvDeviceWrap(inner) { return `<div class="cvx-stage"><div class="cvx-device"><div class="cvx-status"><b>9:41</b><span>${icon('device', 12)}</span></div>${inner}</div></div>`; }
function cvFitDevice(root) {
  const stage = root.querySelector('.cvx-stage'); if (!stage) return;
  const fit = () => {
    const dev = stage.querySelector('.cvx-device'); if (!dev) return;
    if (!root.classList.contains('dev-phone')) { dev.style.transform = ''; return; }
    const s = Math.min(1, (stage.clientHeight - 28) / 868, (stage.clientWidth - 28) / 414);
    dev.style.transform = `scale(${Math.max(.3, s)})`;
  };
  fit(); (root._ro ||= new ResizeObserver(fit)).observe(stage);
}
function wireCanvasView(root, cv) {
  root.addEventListener('click', async e => {
    const b = e.target.closest('[data-cv]'); if (!b) return;
    const k = b.dataset.cv;
    if (cvWinAct(k)) return;
    if (k === 'dev-desktop' || k === 'dev-phone') {
      S.cvDevice = k === 'dev-phone' ? 'phone' : 'desktop'; store.set('cvDevice', S.cvDevice);
      root.classList.toggle('dev-phone', S.cvDevice === 'phone'); root.classList.toggle('dev-desktop', S.cvDevice === 'desktop');
      root.querySelectorAll('.cvx-seg [data-cv]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.cv === k)));
      if (cv.kind === 'chrome') return cvChromeInput({ type: 'mobile', on: S.cvDevice === 'phone' });
      return cvFitDevice(root);
    }
    if (k === 'download') { const a = document.createElement('a'); a.href = rawUrl(cv.path); a.download = cv.path.split('/').pop(); document.body.appendChild(a); a.click(); a.remove(); return; }
    if (k === 'ext') return openExternal(cv.kind === 'web' ? await previewUrl(cv.url) : cv.kind === 'chrome' ? (S.chromeInfo?.url || 'about:blank') : rawUrl(cv.path));
    if (cv.kind === 'chrome' && ['back', 'fwd', 'reload'].includes(k)) return cvChromeInput({ type: k === 'fwd' ? 'forward' : k });
    const fr = root.querySelector('iframe');
    if (k === 'reload') return cv.kind === 'web' || cv.kind === 'html' ? cvLoadBody(root, cv, true) : null;
    if (k === 'back') { try { fr?.contentWindow.history.back(); } catch { } }
  });
  root.querySelector('.cvx-omni')?.addEventListener('submit', async e => {
    e.preventDefault(); const u = e.target.u.value.trim(); if (!u) return;
    if (cv.kind === 'chrome') { e.target.u.blur(); return cvChromeInput({ type: 'navigate', url: u }); }
    cv.url = /^https?:\/\//.test(u) ? u : 'http://' + u; root.dataset.sig = cvSig(cv); cvLoadBody(root, cv, true);
  });
  root.querySelector('.cvx-ask').addEventListener('submit', e => {
    e.preventDefault(); const q2 = e.target.q.value.trim(); if (!q2) return;
    e.target.q.value = ''; cvAskAbout(cv, q2);
  });
}
async function cvAskAbout(cv, q2) {
  const what = cv.kind === 'web' ? hostOf(cv.url) : cv.kind === 'chrome' ? `Chrome, ${hostOf(S.chromeInfo?.url || '') || 'the open page'}` : cv.path;
  const text = `In Canvas (${what}): ${q2}`;
  cv.busy = cv.agentId; renderCanvasView($('#card-canvas'), cv);
  try { await api('POST', `/api/threads/${cv.threadId}/messages`, { text, agentId: cv.agentId, mode: S.mode }); }
  catch (e) { cv.busy = null; renderCanvasView($('#card-canvas'), cv); toast(e.message); }
}
// PDF pages drawn with pdf.js where the browser has no PDF viewer of its own (phones).
async function cvPdf(body, cv) {
  body.innerHTML = `<div class="cvx-scroll cvx-pdf"><div class="cvx-empty"><span class="shimmer">Opening ${esc(cv.path.split('/').pop())}…</span></div></div>`;
  if (!window.pdfjsLib) await new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'; sc.onload = res; sc.onerror = () => rej(new Error('Could not load the PDF viewer')); document.head.appendChild(sc); });
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const data = await (await fetch(rawUrl(cv.path))).arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data }).promise;
  const wrap = body.querySelector('.cvx-pdf'); wrap.innerHTML = '';
  const width = Math.min(860, wrap.clientWidth - 32);
  for (let i = 1; i <= Math.min(doc.numPages, 60); i++) {
    const pg = await doc.getPage(i);
    const v0 = pg.getViewport({ scale: 1 }); const scale = width / v0.width; const dpr = devicePixelRatio || 1;
    const vp = pg.getViewport({ scale: scale * dpr });
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.style.width = width + 'px'; c.className = 'cvx-pdfpage';
    wrap.appendChild(c);
    await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
  }
  if (doc.numPages > 60) wrap.insertAdjacentHTML('beforeend', `<p class="cvx-more">Showing 60 of ${doc.numPages} pages. Download it to see the rest.</p>`);
}
// Chrome, live: frames stream from Crew's Chrome; clicks, scrolls and typing go back to it.
function cvChrome(root, cv, body) {
  body.innerHTML = `<div class="cvx-chrome"><div class="cvx-screen" tabindex="0" aria-label="Chrome, live. Click to interact"><img class="cvx-shot" alt=""><div class="cvx-empty"><span class="shimmer">Starting Chrome…</span></div></div></div>`;
  const img = body.querySelector('.cvx-shot'), screen = body.querySelector('.cvx-screen');
  cvStopLive();
  if (D().meta.preview) return cvChromeMock(root, cv, body);
  const es = new EventSource('/api/chrome/stream'); S.cvES = es;
  es.addEventListener('frame', e => { const f = JSON.parse(e.data); img.src = 'data:image/jpeg;base64,' + f.data; S.chromeFrame = f; body.querySelector('.cvx-empty')?.remove(); });
  es.addEventListener('info', e => {
    const i = JSON.parse(e.data); S.chromeInfo = { ...(S.chromeInfo || {}), ...i };
    if (i.running === false) { es.close(); body.innerHTML = `<div class="cvx-empty">${icon('globe', 26)}<b>Chrome isn't available</b><span>${esc(i.reason || '')}</span></div>`; return; }
    const inp = root.querySelector('.cvx-omni input'); if (inp && document.activeElement !== inp) inp.value = i.url && i.url !== 'about:blank' ? i.url : '';
    root.classList.toggle('dev-phone', !!i.mobile); root.classList.toggle('dev-desktop', !i.mobile);
    root.querySelectorAll('.cvx-seg [data-cv]').forEach(x => x.setAttribute('aria-pressed', String((x.dataset.cv === 'dev-phone') === !!i.mobile)));
    cvChromeWho();
  });
  const pos = ev => { const r = img.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height }; };
  img.addEventListener('click', ev => { screen.focus(); cvChromeInput({ type: 'click', ...pos(ev) }); });
  let wheel = 0, wt = null;
  screen.addEventListener('wheel', ev => { ev.preventDefault(); wheel += ev.deltaY; const p = pos(ev); clearTimeout(wt); wt = setTimeout(() => { cvChromeInput({ type: 'scroll', dy: wheel, ...p }); wheel = 0; }, 60); }, { passive: false });
  let ty = '', tt = null;
  screen.addEventListener('keydown', ev => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key.length === 1) { ev.preventDefault(); ty += ev.key; clearTimeout(tt); tt = setTimeout(() => { cvChromeInput({ type: 'text', text: ty }); ty = ''; }, 80); }
    else if (['Enter', 'Backspace', 'Tab', 'Escape', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Delete', 'PageUp', 'PageDown', 'Home', 'End'].includes(ev.key)) { ev.preventDefault(); const k = ev.key; setTimeout(() => cvChromeInput({ type: 'key', key: k }), ty ? 100 : 0); }
  });
  // Touch: tap to click, drag to scroll.
  let ts = null;
  screen.addEventListener('touchstart', ev => { ts = { y: ev.touches[0].clientY, x: ev.touches[0].clientX, t: Date.now() }; }, { passive: true });
  screen.addEventListener('touchend', ev => {
    if (!ts) return; const t = ev.changedTouches[0]; const dy = ts.y - t.clientY;
    if (Math.abs(dy) > 12) { const r = img.getBoundingClientRect(); cvChromeInput({ type: 'scroll', dy: dy * (S.chromeFrame?.h || 800) / r.height, x: .5, y: .5 }); ev.preventDefault(); }
    ts = null;
  });
}
async function cvChromeInput(b) {
  if (D().meta.preview) return cvChromeMockInput(b);
  try { const i = await api('POST', '/api/chrome/input', b); S.chromeInfo = { ...(S.chromeInfo || {}), ...i }; }
  catch (e) { toast(e.message); }
}
// The web preview has no Chrome behind it: pages come from the mock, in a frame.
async function cvChromeMock(root, cv, body) {
  const u = S.chromeInfo?.url || cv.url || 'https://acme.example/pricing';
  S.chromeInfo = { url: u, title: hostOf(u) };
  const screen = body.querySelector('.cvx-screen');
  screen.innerHTML = `<iframe class="cvx-frame" title="Chrome" sandbox="allow-scripts"></iframe>`;
  screen.querySelector('iframe').srcdoc = (await api('GET', `/api/mockpage?url=${encodeURIComponent(u)}`)).html;
  const inp = root.querySelector('.cvx-omni input'); if (inp) inp.value = u;
  cvChromeWho();
}
async function cvChromeMockInput(b) {
  if (b.type === 'navigate') { S.chromeInfo = { url: /^https?:/.test(b.url) ? b.url : 'https://' + b.url }; const root = $('#card-canvas .cv'); if (root) cvChromeMock(root, S.canvas, root.querySelector('.cvx-body')); }
  if (b.type === 'mobile') { const root = $('#card-canvas .cv'); root?.classList.toggle('dev-phone', !!b.on); root?.classList.toggle('dev-desktop', !b.on); }
}
// Who is driving: the member whose running reply is using the browser tools right now.
function cvChromeWho() {
  const pill = $('#card-canvas .cvx-live'); if (!pill) return;
  let who = null;
  for (const list of Object.values(S.messages || {})) for (const m of list || []) {
    if (m.role === 'agent' && m.status === 'working' && (m.blocks || []).some(b => b.name?.startsWith('mcp__chrome__'))) who = agentById(m.agentId);
  }
  pill.hidden = !who;
  if (who) pill.querySelector('span').textContent = `${who.name} is browsing`;
}

// ---------------------------------------------------------------- Grid: many sessions side by side
// Put any members or sessions next to each other and work with all of them at once: each pane is a
// live chat with its own box; panes tile by themselves (3 + 2 for five), and you can drag the gaps
// to resize, drag a header to swap, maximize one, or message every pane from the bar at the bottom.
// On a phone the panes become cards you swipe through.
const gridNarrow = () => innerWidth <= 900;   // panes become swipeable cards
const gridKey = () => 'grid:' + W().id;
function G() { const all = (S.grid ||= {}); return all[W().id] ||= store.get(gridKey(), { panes: [], rowW: [], max: null }); }
function saveGrid() { store.set(gridKey(), G()); }
const paneById = id => G().panes.find(p => p.id === id);
function paneCtx(p) {
  const f = chanOfThread(p.threadId); if (!f) return null;
  const a = agentById(p.agentId) || agentById(f.c.dmAgentId) || agentById(f.c.agentId) || agents()[0];
  return { ...f, a };
}
function gridRows(n) {
  // How many panes per row: 1 · 2 · 3 · 2×2 · 3+2 · 3×2 · 4+3 · 4×2 · 3×3 …
  if (n <= 3) return n ? [n] : [];
  const cols = n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : n === 9 ? 3 : 4;
  const rows = Math.ceil(n / cols), base = Math.floor(n / rows), extra = n % rows;
  return Array.from({ length: rows }, (_, i) => base + (i < extra ? 1 : 0));
}
function paneState(p) {
  const r = D().running.find(x => x.threadId === p.threadId && x.agentId === p.agentId) || D().running.find(x => x.threadId === p.threadId);
  if (r) return { k: 'working', r };
  const last = [...(S.messages[p.threadId] || [])].reverse().find(m => m.role === 'agent');
  if (last?.status === 'waiting') return { k: 'waiting' };
  if (last?.status === 'error') return { k: 'error' };
  return { k: 'idle' };
}
async function gridAdd(threadId, agentId, { open = true } = {}) {
  const g = G();
  const have = g.panes.find(p => p.threadId === threadId && p.agentId === agentId);
  if (have) { S.gridFocus = have.id; if (open && S.view !== 'grid') setView('grid'); else gridFocusPane(have.id, true); return have; }
  const p = { id: uid(), threadId, agentId, w: 1 };
  g.panes.push(p); g.max = null; saveGrid(); S.gridFocus = p.id;
  if (!S.messages[threadId]) S.messages[threadId] = await api('GET', `/api/threads/${threadId}/messages`).catch(() => []);
  if (open && S.view !== 'grid') setView('grid');
  else if (S.view === 'grid') {
    if (g.panes.length === 1) return renderMain();   // the first pane replaces the welcome
    gridMountPane(p); gridLayout(true); gridChrome(); gridFocusPane(p.id, true);
  }
  return p;
}
function uid() { return Math.random().toString(36).slice(2, 9); }
function gridRemove(id) {
  const g = G(); const el = S.gridEls?.get(id);
  g.panes = g.panes.filter(p => p.id !== id); if (g.max === id) g.max = null; saveGrid();
  const done = () => { el?.remove(); S.gridEls?.delete(id); if (!g.panes.length) renderMain(); else { gridLayout(true); gridChrome(); } };
  if (el && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 170, easing: 'ease-in' }).onfinish = done;
  else done();
}
function renderGrid(main) {
  const g = G();
  g.panes = g.panes.filter(p => chanOfThread(p.threadId));   // a session that was deleted drops out
  S.gridEls = new Map();
  const working = g.panes.filter(p => paneState(p).k === 'working').length;
  main.innerHTML = `<div class="gd ${g.panes.length ? '' : 'empty'}" id="grid">
    <div class="gd-top">${gridTopHtml(working)}</div>
    <div class="gd-stage" id="gd-stage"></div>
    ${g.panes.length > 1 ? gridAllBar() : ''}
  </div>`;
  if (!g.panes.length) { $('#gd-stage').innerHTML = gridEmptyHtml(); return; }
  for (const p of g.panes) gridMountPane(p);
  gridLayout(false);
  gridWireStage();
  // Open each pane at its newest message.
  requestAnimationFrame(() => { for (const el of S.gridEls.values()) { const sc = el.querySelector('.gp-scroll'); sc.scrollTop = sc.scrollHeight; } if (S.gridFocus) gridFocusPane(S.gridFocus); });
}
function gridTopHtml(working = G().panes.filter(p => paneState(p).k === 'working').length) {
  const n = G().panes.length;
  return `<button class="icon-btn mobile-only navbtn" data-act="m-back" aria-label="Back">${icon('back', 22)}</button>
      <span class="gd-title">${icon('panes', 20)}<b>Grid</b><span class="gd-count" id="gd-count">${gridCountText(n, working)}</span></span>
      <span class="gd-dots mobile-only" id="gd-dots"></span>
      <span class="head-grow"></span>
      ${n > 1 ? `<button class="gd-btn wide-only" data-gd="even" title="Make every pane the same size">${icon('panes', 16)}<span>Even out</span></button>` : ''}
      <button class="gd-btn" data-gd="launch" title="Start several new Claude Code sessions at once">${icon('sparkle', 16)}<span>Launch</span></button>
      <button class="gd-btn primary" data-gd="add">${icon('plus', 16)}<span>Add</span></button>`;
}
// The toolbar and the bar for every pane follow the number of panes.
function gridChrome() {
  const top = $('.gd-top'); if (!top) return;
  top.innerHTML = gridTopHtml();
  const n = G().panes.length; const bar = $('#gd-all');
  if (n > 1) { const v = bar?.q.value || ''; if (bar) bar.outerHTML = gridAllBar(); else $('#gd-stage').insertAdjacentHTML('afterend', gridAllBar()); const nb = $('#gd-all'); if (nb && v) nb.q.value = v; }
  else bar?.remove();
  $('#grid')?.classList.toggle('empty', !n);
  gridDots();
}
const gridCountText = (n, w) => n ? `${n} session${n > 1 ? 's' : ''}${w ? ` · <em>${w} working</em>` : ''}` : '';
function gridEmptyHtml() {
  const list = agents().slice(0, 8);
  return `<div class="gd-empty">
    <div class="gd-hero" aria-hidden="true">${list.slice(0, 3).map((a, i) => `<span class="gd-hero-p" style="--i:${i};--ac:${a.color}">${bloub(a, 34, { key: 'gh:' + a.id })}<i></i><i></i><i></i></span>`).join('')}</div>
    <h2>Work with many at once</h2>
    <p>Put members or sessions side by side. Each one keeps working in its own pane while you talk to the others.</p>
    <div class="gd-quick">${list.map(a => `<button class="gd-q" data-gd-agent="${a.id}">${bloub(a, 26, { key: 'gq:' + a.id })}<span>${esc(a.name)}</span></button>`).join('')}</div>
    <div class="gd-acts"><button class="gd-btn primary" data-gd="launch">${icon('sparkle', 16)}<span>Launch 3 or 5 sessions</span></button><button class="gd-btn" data-gd="add">${icon('plus', 16)}<span>Add a channel or session</span></button></div>
  </div>`;
}
function gridAllBar() {
  const g = G(); const off = S.gridOff ||= new Set();
  const seen = new Set();
  const chips = g.panes.map(p => { const x = paneCtx(p); if (!x || seen.has(x.a.id + p.threadId)) return ''; seen.add(x.a.id + p.threadId);
    return `<button type="button" class="gd-to ${off.has(p.id) ? 'off' : ''}" data-gd-to="${p.id}" title="${off.has(p.id) ? 'Include' : 'Leave out'} ${esc(x.a.name)}" aria-pressed="${!off.has(p.id)}">${bloub(x.a, 22, { key: 'gt:' + p.id })}</button>`; }).join('');
  const n = g.panes.filter(p => !off.has(p.id)).length;
  return `<form class="gd-all" id="gd-all"><span class="gd-tos">${chips}</span><input name="q" dir="auto" autocomplete="off" placeholder="Message ${n === g.panes.length ? 'all ' + n : n + ' of ' + g.panes.length}…" aria-label="Message every pane"><button class="gd-all-go" aria-label="Send to every pane">${icon('arrowUpThin', 18)}</button></form>`;
}
function paneHeadHtml(p) {
  const x = paneCtx(p); if (!x) return '';
  const { a, c, t } = x; const st = paneState(p);
  const model = (MODELS.find(m => m[0] === a.model) || [0, a.model || 'Default'])[1];
  const where = (c.dmAgentId ? (t.main ? '' : t.title) : `#${c.name}${t.main ? '' : ' · ' + t.title}`) + (t.dir ? ` · ${folderName(tilde(t.dir))}` : '');
  const state = st.k === 'working' ? `<span class="gp-st on"><i></i><span class="shimmer">${esc(st.r.activity || 'Working')}</span><span class="gp-t" data-start="${st.r.startedAt || Date.now()}">${fmtDur(Date.now() - (st.r.startedAt || Date.now()))}</span></span>`
    : st.k === 'waiting' ? `<span class="gp-st wait">${icon('alert', 13)}Needs you</span>` : st.k === 'error' ? `<span class="gp-st bad">Blocked</span>` : '';
  return `${bloub(a, 22, { state: st.k === 'working' ? 'busy' : 'idle', key: 'gp:' + p.id })}
    <b class="gp-name" style="color:${a.color}">${esc(a.name)}</b><span class="gp-where">${esc(where)}</span>${state}
    <span class="gp-grow"></span>
    <button class="gp-model" data-gp="model" title="Model">${esc(model)}${icon('chevronDown', 12)}</button>
    <button class="gp-ib" data-gp="more" title="More" aria-label="More for ${esc(a.name)}">${icon('dots', 16)}</button>
    <button class="gp-ib wide-only" data-gp="max" title="${G().max === p.id ? 'Back to the grid' : 'Maximize'}" aria-label="${G().max === p.id ? 'Back to the grid' : 'Maximize'}">${icon(G().max === p.id ? 'collapse' : 'expand', 15)}</button>
    <button class="gp-ib" data-gp="close" title="Remove from Grid" aria-label="Remove ${esc(a.name)} from Grid">${icon('close', 15)}</button>`;
}
function gridMountPane(p) {
  const x = paneCtx(p); if (!x) return;
  const el = document.createElement('section');
  el.className = 'gp'; el.dataset.pane = p.id; el.style.setProperty('--ac', x.a.color);
  el.setAttribute('aria-label', `${x.a.name}, ${x.c.dmAgentId ? 'direct' : '#' + x.c.name}`);
  el.innerHTML = `<header class="gp-head" data-gp-drag>${paneHeadHtml(p)}</header>
    <div class="gp-scroll"><div class="feed gp-feed"></div></div>
    <form class="gp-comp"><textarea rows="1" dir="auto" maxlength="100000" placeholder="Message ${esc(iso(x.a.name))}…" aria-label="Message ${esc(x.a.name)}"></textarea><span class="gp-esc" hidden><kbd>Esc</kbd> stops</span><button class="gp-send" aria-label="Send">${icon('arrowUpThin', 17)}</button></form>`;
  S.gridEls.set(p.id, el);
  gridFillPane(p);
  gridPaneSend(p);
  const ta = el.querySelector('textarea');
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; gridPaneSend(p); });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); gridSend(p); }
    if (e.key === 'Escape' && paneState(p).k === 'working') { e.preventDefault(); e.stopPropagation(); gridStop(p); }
  });
  el.querySelector('.gp-comp').addEventListener('submit', e => { e.preventDefault(); paneState(p).k === 'working' && !ta.value.trim() ? gridStop(p) : gridSend(p); });
  el.addEventListener('pointerdown', () => gridFocusPane(p.id));
  return el;
}
function gridFillPane(p) {
  const el = S.gridEls.get(p.id); const x = paneCtx(p); if (!el || !x) return;
  const feed = el.querySelector('.gp-feed');
  const list = (S.messages[p.threadId] || []).slice(-60);
  feed.innerHTML = list.length ? list.map(m => msgHtml(m, x.c)).join('')
    : `<div class="gp-empty">${bloub(x.a, 54, { key: 'gpe:' + p.id })}<b>${esc(x.a.name)} is ready</b><span>${esc(firstLine(x.a.role || 'Ask anything.', 90))}</span></div>`;
}
function gridPaneSend(p) {
  const el = S.gridEls?.get(p.id); if (!el) return;
  const busy = paneState(p).k === 'working'; const typed = !!el.querySelector('textarea').value.trim();
  const b = el.querySelector('.gp-send');
  const stop = busy && !typed;
  b.classList.toggle('stop', stop); b.classList.toggle('ready', typed);
  b.innerHTML = stop ? icon('stop', 14) : icon('arrowUpThin', 17);
  b.setAttribute('aria-label', stop ? 'Stop' : 'Send');
  el.querySelector('.gp-esc').hidden = !busy;
  el.classList.toggle('working', busy);
}
async function gridSend(p, text, checked) {
  const el = S.gridEls?.get(p.id); const ta = el?.querySelector('textarea');
  text = text ?? ta?.value.trim(); if (!text) return;
  if (text.length > 100000) return toast('That message is over 100,000 characters. Put long text in a file and mention it instead.');
  if (!checked && !(await commandOk(text))) return;
  if (ta && text === ta.value.trim()) { ta.value = ''; ta.style.height = ''; gridPaneSend(p); }
  try { await api('POST', `/api/threads/${p.threadId}/messages`, { text, agentId: p.agentId, mode: S.mode }); }
  catch (e) { toast(e.message); if (ta && !ta.value) ta.value = text; }
}
async function gridStop(p) { try { await api('POST', `/api/threads/${p.threadId}/stop`); } catch (e) { toast(e.message); } }
function gridFocusPane(id, scroll) {
  S.gridFocus = id;
  for (const [k, el] of S.gridEls || []) el.classList.toggle('focus', k === id);
  const el = S.gridEls?.get(id); if (!el) return;
  if (scroll && gridNarrow()) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  gridDots();
}
// Lay the panes out in rows; with FLIP, panes glide to their new places instead of jumping.
function gridLayout(animate) {
  const stage = $('#gd-stage'); if (!stage) return;
  const g = G(); const els = g.panes.map(p => S.gridEls.get(p.id)).filter(Boolean);
  const first = new Map(animate ? els.map(el => [el, el.isConnected ? el.getBoundingClientRect() : null]) : []);
  for (const el of els) el.remove();
  stage.innerHTML = ''; stage.classList.toggle('maxed', !!g.max);
  const phone = gridNarrow();
  if (g.max && !phone && paneById(g.max)) {
    const row = document.createElement('div'); row.className = 'gd-row'; row.appendChild(S.gridEls.get(g.max)); S.gridEls.get(g.max).style.flex = '1 1 0';
    const strip = document.createElement('div'); strip.className = 'gd-strip';
    strip.innerHTML = g.panes.filter(p => p.id !== g.max).map(p => { const x = paneCtx(p); const st = paneState(p); return x ? `<button class="gd-mini ${st.k}" data-gd-mini="${p.id}" title="${esc(x.a.name)}">${bloub(x.a, 30, { state: st.k === 'working' ? 'busy' : 'idle', key: 'gm:' + p.id })}<span>${esc(x.a.name)}</span></button>` : ''; }).join('');
    row.appendChild(strip); stage.appendChild(row);
    for (const el of els) if (el !== S.gridEls.get(g.max)) { el.style.flex = ''; }
  } else {
    const rows = phone ? [els.length] : gridRows(els.length);
    let k = 0;
    rows.forEach((n, ri) => {
      if (ri) { const gr = document.createElement('div'); gr.className = 'gd-gut-r'; gr.dataset.row = ri; gr.setAttribute('role', 'separator'); gr.setAttribute('aria-orientation', 'horizontal'); stage.appendChild(gr); }
      const row = document.createElement('div'); row.className = 'gd-row';
      row.style.flex = `${g.rowW[ri] || 1} 1 0`;
      for (let j = 0; j < n; j++, k++) {
        if (j) { const gc = document.createElement('div'); gc.className = 'gd-gut-c'; gc.setAttribute('role', 'separator'); gc.setAttribute('aria-orientation', 'vertical'); row.appendChild(gc); }
        const el = els[k]; el.style.flex = phone ? '' : `${g.panes[k].w || 1} 1 0`; row.appendChild(el);
      }
      stage.appendChild(row);
    });
  }
  for (const p of g.panes) { const h = S.gridEls.get(p.id)?.querySelector('.gp-head'); if (h) h.innerHTML = paneHeadHtml(p); }
  if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return gridDots();
  for (const el of els) {
    if (!el.isConnected) continue;
    const a = first.get(el); const b = el.getBoundingClientRect();
    if (!a) { el.animate([{ opacity: 0, transform: 'translateY(10px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' }); continue; }
    const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
    if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(sx - 1) + Math.abs(sy - 1) < .01) continue;
    el.animate([{ transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  gridDots();
}
function gridDots() {
  const d = $('#gd-dots'); if (!d) return;
  d.innerHTML = G().panes.map(p => { const x = paneCtx(p); return x ? `<button class="gd-dot ${p.id === S.gridFocus ? 'on' : ''} ${paneState(p).k}" data-gd-mini="${p.id}" aria-label="${esc(x.a.name)}">${bloub(x.a, 22, { key: 'gd:' + p.id })}</button>` : ''; }).join('');
}
// Gaps between panes drag to resize; a pane's header drags to swap it with another.
function gridWireStage() {
  const stage = $('#gd-stage'); if (!stage || stage.dataset.wired) return; stage.dataset.wired = 1;
  stage.addEventListener('pointerdown', e => {
    const gc = e.target.closest('.gd-gut-c'), gr = e.target.closest('.gd-gut-r');
    if (gc || gr) return gridDragGutter(e, gc, gr);
    const h = e.target.closest('[data-gp-drag]');
    if (h && !e.target.closest('button') && !gridNarrow() && !G().max) gridDragPane(e, h.closest('.gp'));
  });
  stage.addEventListener('dblclick', e => { if (e.target.closest('.gd-gut-c, .gd-gut-r')) gridEven(); });
  if (gridNarrow()) stage.addEventListener('scroll', () => {
    clearTimeout(S.gdScrollT); S.gdScrollT = setTimeout(() => {
      const r = stage.getBoundingClientRect(); let best = null, bd = 1e9;
      for (const [id, el] of S.gridEls) { const d = Math.abs(el.getBoundingClientRect().left - r.left); if (d < bd) { bd = d; best = id; } }
      if (best && best !== S.gridFocus) gridFocusPane(best);
    }, 80);
  }, { passive: true });
}
function gridDragGutter(e, gc, gr) {
  e.preventDefault();
  const g = G(); const t = e.target; t.setPointerCapture(e.pointerId); $('#grid').classList.add('dragging', gc ? 'col' : 'row');
  const x0 = e.clientX, y0 = e.clientY;
  if (gc) {
    const L = gc.previousElementSibling, R = gc.nextElementSibling;
    const pl = paneById(L.dataset.pane), pr = paneById(R.dataset.pane);
    const wl = L.getBoundingClientRect().width, wr = R.getBoundingClientRect().width, tot = (pl.w || 1) + (pr.w || 1);
    const move = ev => { const nl = Math.max(240, Math.min(wl + wr - 240, wl + ev.clientX - x0)); pl.w = tot * nl / (wl + wr); pr.w = tot - pl.w; L.style.flex = `${pl.w} 1 0`; R.style.flex = `${pr.w} 1 0`; };
    return gridDragEnd(t, move);
  }
  const ri = +gr.dataset.row; const T = gr.previousElementSibling, B = gr.nextElementSibling;
  const ht = T.getBoundingClientRect().height, hb = B.getBoundingClientRect().height, tot = (g.rowW[ri - 1] || 1) + (g.rowW[ri] || 1);
  const move = ev => { const nt = Math.max(180, Math.min(ht + hb - 180, ht + ev.clientY - y0)); g.rowW[ri - 1] = tot * nt / (ht + hb); g.rowW[ri] = tot - g.rowW[ri - 1]; T.style.flex = `${g.rowW[ri - 1]} 1 0`; B.style.flex = `${g.rowW[ri]} 1 0`; };
  gridDragEnd(t, move);
}
function gridDragEnd(t, move) {
  const up = () => { t.removeEventListener('pointermove', move); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up); $('#grid')?.classList.remove('dragging', 'col', 'row'); saveGrid(); };
  t.addEventListener('pointermove', move); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
}
function gridDragPane(e, el) {
  const x0 = e.clientX, y0 = e.clientY; let on = false, over = null;
  const h = e.target.closest('[data-gp-drag]'); h.setPointerCapture(e.pointerId);
  const move = ev => {
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (!on && Math.hypot(dx, dy) < 6) return;
    if (!on) { on = true; el.classList.add('lifted'); $('#grid').classList.add('swapping'); }
    el.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.max(-2, Math.min(2, dx / 120))}deg)`;
    el.style.pointerEvents = 'none';
    const under = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.gp');
    el.style.pointerEvents = '';
    if (under !== over) { over?.classList.remove('drop'); over = under && under !== el ? under : null; over?.classList.add('drop'); }
  };
  const up = () => {
    h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up);
    $('#grid')?.classList.remove('swapping');
    if (!on) return;
    over?.classList.remove('drop');
    if (over) {
      // Swap the two panes, keeping each spot's size.
      const g = G(); const i = g.panes.findIndex(p => p.id === el.dataset.pane), j = g.panes.findIndex(p => p.id === over.dataset.pane);
      const wi = g.panes[i].w, wj = g.panes[j].w;
      [g.panes[i], g.panes[j]] = [g.panes[j], g.panes[i]]; g.panes[i].w = wi; g.panes[j].w = wj; saveGrid();
    }
    const r0 = el.getBoundingClientRect(); el.style.transform = ''; el.classList.remove('lifted');
    // Glide from where it was dropped.
    gridLayout(true);
    if (!over) el.animate([{ transform: `translate(${r0.left - el.getBoundingClientRect().left}px, ${r0.top - el.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
  h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
}
function gridEven() { const g = G(); g.panes.forEach(p => p.w = 1); g.rowW = []; saveGrid(); gridLayout(true); }
function gridToggleMax(id) { const g = G(); g.max = g.max === id ? null : id; saveGrid(); gridLayout(true); gridFocusPane(id); }
// What happens in a pane's thread shows up in the pane.
function gridOnMessage(threadId, m) {
  if (S.view !== 'grid' || !S.gridEls) return;
  for (const p of G().panes) {
    if (p.threadId !== threadId) continue;
    const el = S.gridEls.get(p.id); const x = paneCtx(p); if (!el || !x) continue;
    const sc = el.querySelector('.gp-scroll'); const stick = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 140;
    const prevStatus = el.dataset['st' + m.id];
    paintMsg(el.querySelector('.gp-feed'), m, x.c, { finished: m.role === 'agent' && ['working', 'queued'].includes(prevStatus) && ['done', 'error'].includes(m.status) });
    el.dataset['st' + m.id] = m.status;
    if (stick || m.role === 'user') { sc.scrollTo({ top: sc.scrollHeight, behavior: m.role === 'user' ? 'smooth' : 'auto' }); setTimeout(() => sc.scrollTo({ top: sc.scrollHeight, behavior: 'smooth' }), 360); }   // again once the new text has grown in
  }
  gridHeads();
}
function gridHeads() {
  if (S.view !== 'grid' || !S.gridEls) return;
  const g = G(); let w = 0;
  const dead = g.panes.filter(p => !paneCtx(p));
  if (dead.length) { dead.forEach(p => gridRemove(p.id)); notify({ title: dead.length > 1 ? `${dead.length} panes closed` : 'A pane closed', body: 'Its channel or thread was deleted.' }); return; }
  for (const p of g.panes) {
    const el = S.gridEls.get(p.id); if (!el) continue;
    const st = paneState(p); if (st.k === 'working') w++;
    const h = el.querySelector('.gp-head'); const sig = st.k + (st.r?.activity || '');
    if (h.dataset.sig !== sig) {
      const bl = h.querySelector('crew-bloub'); const fresh = document.createElement('div'); fresh.innerHTML = paneHeadHtml(p);
      // keep the moving avatar; swap the rest
      [...h.children].forEach(n => { if (n !== bl) n.remove(); });
      [...fresh.children].forEach(n => { if (n.tagName !== 'CREW-BLOUB') h.appendChild(n); });
      if (bl) bl.setAttribute('state', st.k === 'working' ? 'busy' : 'idle');
      h.dataset.sig = sig;
    }
    gridPaneSend(p);
  }
  const cnt = $('#gd-count'); if (cnt) cnt.innerHTML = gridCountText(g.panes.length, w);
  if (g.max) $$('.gd-mini').forEach(b => { const p = paneById(b.dataset.gdMini); if (p) b.classList.toggle('working', paneState(p).k === 'working'); });
}
function gridOpenChat(p) {
  const x = paneCtx(p); if (!x) return;
  S.chan[W().id] = x.c.id; S.thread[x.c.id] = x.t.id; if (!x.c.dmAgentId) S.asker[x.c.id] = x.a.id; persist();
  setView('chat');
}
// Add a member or a session.
function gridPicker(replace) {
  const g = G();
  const inGrid = (tid, aid) => g.panes.some(p => p.threadId === tid && p.agentId === aid);
  const chans = W().channels.filter(c => !c.dmAgentId);
  const close = modal(`<div class="modal gd-pick" role="dialog" aria-label="${replace ? 'Show another session' : 'Add to Grid'}">
    <h2>${replace ? 'Show another session' : 'Add to Grid'}</h2>
    <div class="gd-pick-q">${icon('search', 16)}<input id="gdq" placeholder="Search members and channels" autocomplete="off"></div>
    <div class="gd-pick-list" id="gdpl"></div></div>`, (bg, closeFn) => {
    const draw = () => {
      const q = ($('#gdq')?.value || '').trim().toLowerCase();
      const mem = agents().filter(a => !q || fhas(a.name, q) || fhas(a.role, q));
      const ch = chans.filter(c => !q || fhas(c.name, q));
      $('#gdpl').innerHTML = `${mem.length ? `<div class="gd-pick-l">Members</div>${mem.map(a => { const dm = W().channels.find(c => c.dmAgentId === a.id); const on = dm && inGrid(dm.threads.find(t => t.main)?.id, a.id);
        return `<div class="gd-pick-row"><button class="gd-pick-main" data-pk-agent="${a.id}">${bloub(a, 30, { key: 'pk:' + a.id })}<span><b style="color:${a.color}">${esc(a.name)}</b><small>${esc(firstLine(a.role || 'Member', 70))}</small></span>${on ? `<em>${icon('check', 15)}In Grid</em>` : ''}</button><button class="gd-pick-new" data-pk-new="${a.id}" title="A fresh session with ${esc(a.name)}">${icon('plus', 15)}<span>New session</span></button></div>`; }).join('')}` : ''}
        ${ch.length ? `<div class="gd-pick-l">Channels</div>${ch.map(c => { const ag = agentById(c.agentId);
          return c.threads.map(t => `<button class="gd-pick-main ${t.main ? '' : 'sub'}" data-pk-thread="${t.id}" data-pk-a="${c.agentId}">${t.main ? `<span class="gd-pick-ic">${icon(chanIcon(c), 18)}</span>` : `<span class="gd-pick-ic">${icon('branch', 15)}</span>`}<span><b>${t.main ? '#' + esc(c.name) : esc(t.title)}</b><small>${esc(ag?.name || '')}${t.main ? '' : ' · #' + esc(c.name)}</small></span>${inGrid(t.id, c.agentId) ? `<em>${icon('check', 15)}In Grid</em>` : ''}</button>`).join(''); }).join('')}` : ''}
        ${!mem.length && !ch.length ? '<p class="muted gd-pick-none">Nothing matches.</p>' : ''}`;
    };
    draw();
    $('#gdq').addEventListener('input', draw);
    setTimeout(() => !gridNarrow() && $('#gdq')?.focus(), 40);
    bg.addEventListener('click', async e => {
      const ag = e.target.closest('[data-pk-agent]'), nw = e.target.closest('[data-pk-new]'), th = e.target.closest('[data-pk-thread]');
      if (!ag && !nw && !th) return;
      closeFn();
      let tid, aid;
      try {
        if (th) { tid = th.dataset.pkThread; aid = th.dataset.pkA; }
        else {
          aid = (ag || nw).dataset.pkAgent || nw.dataset.pkNew;
          const c = await api('POST', '/api/dm', { agentId: aid }); await refreshState();
          tid = c.threads?.find(t => t.main)?.id || W().channels.find(x => x.id === c.id)?.threads.find(t => t.main)?.id;
          if (nw) { const n = (W().channels.find(x => x.id === c.id)?.threads || []).filter(t => !t.main).length; const t = await api('POST', `/api/channels/${c.id}/threads`, { title: `Session ${n + 2}` }); await refreshState(); tid = t.id; }
        }
        if (replace) {
          const p = paneById(replace); if (!p) return;
          p.threadId = tid; p.agentId = aid; saveGrid();
          if (!S.messages[tid]) S.messages[tid] = await api('GET', `/api/threads/${tid}/messages`).catch(() => []);
          const old = S.gridEls.get(p.id); const fresh = gridMountPane(p); old?.replaceWith(fresh); gridLayout(false); gridFocusPane(p.id);
          const sc = fresh.querySelector('.gp-scroll'); sc.scrollTop = sc.scrollHeight;
        } else await gridAdd(tid, aid);
      } catch (err) { toast(err.message); }
    });
  });
  return close;
}
function gridPaneMenu(btn, p) {
  const x = paneCtx(p); if (!x) return;
  menu(btn, [
    { text: 'Open in chat', icon: 'chat', run: () => gridOpenChat(p) },
    { text: 'Show another session here', icon: 'reload', run: () => gridPicker(p.id) },
    { text: 'Open in Claude Code', icon: 'terminal', run: () => { gridOpenChat(p); openClaudeCode({ agentId: p.agentId, threadId: p.threadId }); } },
    ...(x.c.dmAgentId ? [] : [{ label: 'Who answers here' }, ...agents().map(a => ({ text: a.name, av: a, checked: a.id === p.agentId, run: () => { p.agentId = a.id; saveGrid(); const old = S.gridEls.get(p.id); const fresh = gridMountPane(p); old.replaceWith(fresh); gridLayout(false); } }))]),
    '-',
    { text: 'Remove from Grid', icon: 'close', danger: true, run: () => gridRemove(p.id) },
  ], { alignRight: true });
}
function gridModelMenu(btn, p) {
  const a = paneCtx(p)?.a; if (!a) return;
  menu(btn, [{ label: `${a.name}'s model` }, ...MODELS.map(([v, l]) => ({ text: l, checked: a.model === v, run: async () => { try { await api('PATCH', `/api/agents/${a.id}`, { model: v }); a.model = v; for (const q of G().panes) if (q.agentId === a.id) { const h = S.gridEls.get(q.id)?.querySelector('.gp-head'); if (h) { h.dataset.sig = ''; } } gridHeads(); } catch (e) { toast(e.message); } } }))]);
}
async function gridSendAll(text) {
  const off = S.gridOff || new Set();
  const targets = G().panes.filter(p => !off.has(p.id));
  if (!targets.length) return toast('Pick at least one pane');
  if (!(await commandOk(text))) return;
  const seen = new Set();
  await Promise.all(targets.filter(p => { const k = p.threadId + ':' + p.agentId; if (seen.has(k)) return false; seen.add(k); return true; }).map(p => gridSend(p, text, true)));
}
// Clicks inside the Grid.
document.addEventListener('click', e => {
  if (S.view !== 'grid') return;
  const t = e.target;
  const gd = t.closest('[data-gd]'); if (gd) { const k = gd.dataset.gd; if (k === 'add') return gridPicker(); if (k === 'even') return gridEven(); if (k === 'launch') return launchSheet(); }
  const qa = t.closest('[data-gd-agent]'); if (qa) { const id = qa.dataset.gdAgent; return (async () => { const c = await api('POST', '/api/dm', { agentId: id }); await refreshState(); const ch = W().channels.find(x => x.id === c.id); await gridAdd(ch.threads.find(x => x.main).id, id); })().catch(err => toast(err.message)); }
  const mini = t.closest('[data-gd-mini]'); if (mini) { const id = mini.dataset.gdMini; if (G().max) { G().max = id; saveGrid(); gridLayout(true); } return gridFocusPane(id, true); }
  const to = t.closest('[data-gd-to]'); if (to) { const off = S.gridOff ||= new Set(); const id = to.dataset.gdTo; off.has(id) ? off.delete(id) : off.add(id); gridChrome(); $('#gd-all')?.q.focus(); return; }
  const gp = t.closest('[data-gp]'); if (gp) {
    const p = paneById(gp.closest('.gp')?.dataset.pane); if (!p) return;
    const k = gp.dataset.gp;
    if (k === 'close') return gridRemove(p.id);
    if (k === 'max') return gridToggleMax(p.id);
    if (k === 'more') return gridPaneMenu(gp, p);
    if (k === 'model') return gridModelMenu(gp, p);
  }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'gd-all') return;
  e.preventDefault(); const v = e.target.q.value.trim(); if (!v) return;
  e.target.q.value = ''; gridSendAll(v);
});
document.addEventListener('keydown', e => {
  if (S.view !== 'grid' || !(e.metaKey || e.ctrlKey) || e.shiftKey || !/^[1-9]$/.test(e.key)) return;
  const p = G().panes[+e.key - 1]; if (!p) return;
  e.preventDefault(); gridFocusPane(p.id, true); S.gridEls.get(p.id)?.querySelector('textarea')?.focus();
});

// ---------------------------------------------------------------- Claude Code's own commands and screens
// Claude Code has 100+ "/" commands and adds more often, so Crew doesn't copy them one by one: each session
// tells Crew which commands exist (built-ins, skills, plugins, your own) and which only work in Claude
// Code's terminal. The "/" menu lists them all. Ones that answer in text (/context, /mcp, /cost, /review …)
// go to the member like a message; ones with their own screen (/login, /doctor, /permissions, /hooks …)
// open the real Claude Code terminal right here, on that member's session, with the command typed in.
const CC_TUI = ['login', 'logout', 'permissions', 'hooks', 'plugin', 'plugins', 'resume', 'theme', 'vim', 'terminal-setup', 'ide', 'statusline', 'bug', 'feedback', 'status', 'upgrade', 'install-github-app', 'install-slack-app', 'export', 'privacy-settings', 'agents', 'memory', 'add-dir', 'rewind', 'exit'];
const CC_LABEL = { clear: 'Start a fresh conversation', compact: 'Summarize to free up context', config: 'Settings', context: 'What fills the context', cost: 'Cost of this session', init: 'Write CLAUDE.md for this project', mcp: 'MCP servers', model: 'Model', review: 'Review a pull request', 'security-review': 'Security review of your changes', usage: 'Plan usage', doctor: 'Check your installation', login: 'Sign in', logout: 'Sign out', permissions: 'Allowed and denied tools', hooks: 'Hooks', plugin: 'Plugins', agents: 'Subagents', memory: 'Edit memory files', resume: 'Resume a session', theme: 'Theme', status: 'Version, model, account', 'release-notes': 'What\'s new', 'output-style': 'Output style', effort: 'Thinking effort', fast: 'Fast mode', 'add-dir': 'Add a folder', export: 'Export the conversation', vim: 'Vim mode', 'pr-comments': 'Pull request comments', bug: 'Report a bug', ide: 'Connect your editor', 'terminal-setup': 'Terminal keys' };
async function ccInfo(fresh) {
  const w = W(); (S.ccInfo ||= {});
  if (!fresh && S.ccInfo[w.id]) return S.ccInfo[w.id];
  try { S.ccInfo[w.id] = await api('GET', `/api/cc?wsId=${w.id}${fresh ? '&fresh=1' : ''}`); } catch { S.ccInfo[w.id] = { slash: [], terminal: [] }; }
  return S.ccInfo[w.id];
}
function ccCommands() {
  const info = S.ccInfo?.[W().id]; if (!info) return [];
  const crew = new Set(COMMANDS.map(c => c.cmd));
  const tui = new Set([...(info.terminal || []), ...CC_TUI]);
  const skills = new Set(info.skills || []);
  const builtin = [], skill = [], plugin = [];
  for (const n of info.slash || []) {
    if (crew.has(n) || tui.has(n)) continue;
    if (n.includes(':')) plugin.push({ cmd: n, icon: 'o-puzzle-piece', label: CC_LABEL[n] || 'Plugin', sub: 'Plugin', cc: 'text', group: 'Plugins' });
    else if (skills.has(n)) skill.push({ cmd: n, icon: 'sparkle', label: CC_LABEL[n] || 'Skill', sub: 'Skill', cc: 'text', group: 'Skills' });
    else builtin.push({ cmd: n, icon: 'terminal', label: CC_LABEL[n] || 'Claude Code', sub: 'Claude Code', cc: 'text', group: 'Claude Code' });
  }
  for (const n of tui) if (!crew.has(n)) builtin.push({ cmd: n, icon: 'terminal', label: CC_LABEL[n] || 'Claude Code', sub: 'Opens Claude Code', cc: 'tui', group: 'Claude Code' });
  // The commands people reach for most come first; the rest stay in alphabetical order.
  const TOP = ['context', 'compact', 'clear', 'model', 'mcp', 'cost', 'usage', 'review', 'init', 'login', 'doctor', 'permissions', 'config', 'agents', 'memory', 'hooks', 'plugin', 'resume', 'status'];
  const rank = c => { const i = TOP.indexOf(c.cmd); return i < 0 ? 100 : i; };
  builtin.sort((a, b) => rank(a) - rank(b) || a.cmd.localeCompare(b.cmd));
  return [...builtin, ...skill, ...plugin];
}
const isTuiCommand = text => { const n = String(text).trim().match(/^\/([\w:.-]+)/)?.[1]; if (!n) return false; const info = S.ccInfo?.[W().id]; return CC_TUI.includes(n) || (info?.terminal || []).includes(n); };
const XTERM = 'https://cdn.jsdelivr.net/npm/@xterm/xterm@5.5.0/';
async function loadXterm() {
  if (window.Terminal && window.FitAddon) return;
  if (!$('#xterm-css')) document.head.insertAdjacentHTML('beforeend', `<link id="xterm-css" rel="stylesheet" href="${XTERM}css/xterm.css">`);
  const js = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load the terminal. Check your internet connection.')); document.head.appendChild(s); });
  if (!window.Terminal) await js(XTERM + 'lib/xterm.js');
  if (!window.FitAddon) await js('https://cdn.jsdelivr.net/npm/@xterm/addon-fit@0.10.0/lib/addon-fit.js');
}
function openClaudeCode({ command, agentId, threadId } = {}) {
  const c = curChannel(), t = curThread();
  if (S.cc?.id) api('DELETE', `/api/pty/${S.cc.id}`).catch(() => { });
  S.ccNode = null;
  S.cc = { command: command || '', agentId: agentId || c?.dmAgentId || S.asker[c?.id] || c?.agentId, threadId: threadId || t?.id, key: Date.now() };
  if (innerWidth <= 900) { for (const k of Object.keys(S.panel)) S.panel[k] = false; $('#app').classList.add('mobile-panel'); }
  if (S.view !== 'chat') setView('chat');
  S.panel.cc = true; S.maxCard = 'cc'; persist(); renderPanel(); renderHead();
}
function closeCC() {
  if (S.cc?.id) api('DELETE', `/api/pty/${S.cc.id}`).catch(() => { });
  S.ccES?.close(); S.ccRO?.disconnect(); try { S.ccTerm?.dispose(); } catch { }
  S.ccTerm = S.ccNode = S.cc = null;
  S.panel.cc = false; if (S.maxCard === 'cc') S.maxCard = null;
  $('#app').classList.remove('mobile-panel'); persist(); renderPanel(); renderHead();
}
function renderCC() {
  const el = $('#card-cc'); if (!el) return;
  // The live terminal moves with the card when the panel redraws, instead of starting over.
  if (S.ccNode && S.cc) { el.appendChild(S.ccNode); requestAnimationFrame(() => S.ccFit?.()); return; }
  const cc = S.cc; const a = agentById(cc?.agentId);
  el.innerHTML = `<div class="ccw">
    <div class="ccw-bar"><span class="ccw-ic">${clawdHtml()}</span><b>Claude Code</b><span class="ccw-sub">${cc ? (a ? `${esc(a.name)}'s session` : '') + (cc.command ? ` · ${esc(cc.command)}` : '') : ''}</span><span class="grow"></span>
      ${cc ? `<button class="cv-ib" data-ccw="restart" title="Start again" aria-label="Start Claude Code again">${icon('reload', 16)}</button>` : ''}
      <button class="cv-ib" data-ccw="close" title="Close" aria-label="Close Claude Code">${icon('close', 17)}</button></div>
    ${cc ? `<div class="ccw-term"></div><div class="ccw-note">This is Claude Code itself. Sign-ins, MCP servers and settings you change here are shared with every member.</div>`
      : `<div class="ccw-empty">${clawdHtml()}<b>Claude Code, inside Crew</b><span>For anything with its own screen: /login, /doctor, /permissions, /hooks, /plugin and the rest.</span><button class="gd-btn primary" data-ccw="start">${icon('terminal', 16)}<span>Open Claude Code</span></button></div>`}
  </div>`;
  if (cc) { S.ccNode = el.querySelector('.ccw'); startCC(S.ccNode, cc); }
}
async function startCC(node, cc) {
  const host = node.querySelector('.ccw-term');
  try { await loadXterm(); } catch (e) { host.innerHTML = `<div class="cvx-empty">${icon('alert', 24)}<b>Can't open the terminal</b><span>${esc(e.message)}</span></div>`; return; }
  if (S.cc !== cc) return;
  try { S.ccTerm?.dispose(); } catch { }
  const term = new Terminal({ fontFamily: '"JetBrains Mono", Menlo, Consolas, monospace', fontSize: innerWidth <= 640 ? 12 : 13, lineHeight: 1.12, cursorBlink: true, scrollback: 5000,
    theme: { background: '#141414', foreground: '#e6e6e6', cursor: '#d97757', cursorAccent: '#141414', selectionBackground: '#3a3d4199', black: '#1e1e1e', brightBlack: '#6b6b6b' } });
  const fit = new FitAddon.FitAddon(); term.loadAddon(fit); term.open(host);
  S.ccTerm = term; S.ccFit = () => { try { fit.fit(); } catch { } };
  S.ccFit();
  let r;
  try { r = await api('POST', '/api/pty', { wsId: W().id, threadId: cc.threadId, agentId: cc.agentId, cols: term.cols, rows: term.rows, command: cc.command }); }
  catch (e) { term.write(`\r\n  \x1b[38;5;174m${e.message}\x1b[0m\r\n\r\n  \x1b[90mIn your own terminal: cd ${tilde(W().dir)} && claude${cc.command ? ' then ' + cc.command : ''}\x1b[0m\r\n`); return; }
  cc.id = r.id;
  S.ccES?.close();
  const es = new EventSource(`/api/pty/${r.id}/stream`); S.ccES = es;
  es.addEventListener('out', e => term.write(Uint8Array.from(atob(e.data), ch => ch.charCodeAt(0))));
  es.addEventListener('exit', () => { es.close(); term.write('\r\n\x1b[90m  Claude Code closed. Press ↻ to start it again.\x1b[0m\r\n'); });
  // Keys go out in order, a few milliseconds' worth at a time.
  let q = '', qt = null, chain = Promise.resolve();
  term.onData(d => { q += d; clearTimeout(qt); qt = setTimeout(() => { const data = q; q = ''; chain = chain.then(() => api('POST', `/api/pty/${r.id}/input`, { data }).catch(() => { })); }, 6); });
  S.ccRO?.disconnect();
  S.ccRO = new ResizeObserver(() => { S.ccFit(); clearTimeout(S.ccRz); S.ccRz = setTimeout(() => api('POST', `/api/pty/${r.id}/resize`, { cols: term.cols, rows: term.rows }).catch(() => { }), 120); });
  S.ccRO.observe(host);
  term.focus();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ccw]');
  if (b) { const k = b.dataset.ccw; if (k === 'close') return closeCC(); if (k === 'restart') return openClaudeCode({ agentId: S.cc?.agentId, threadId: S.cc?.threadId, command: S.cc?.command }); if (k === 'start') return openClaudeCode(); }
  const o = e.target.closest('[data-cc-cmd]');
  if (o) { const m = msgById(o.dataset.mid); return openClaudeCode({ command: o.dataset.ccCmd, agentId: m?.agentId }); }
});

// ---------------------------------------------------------------- composer
function renderComposer() {
  const el = $('#composer'); if (!el) return;
  const c = curChannel(); const t = curThread();
  const asker = agentById(S.asker[c.id]) || agentById(c.agentId) || agents()[0];
  const placeholder = c.dmAgentId ? `Message ${iso(agentById(c.dmAgentId)?.name || '')}` : `Ask in ${iso(t.main ? '#' + c.name : t.title)}`;
  const [mv, ml, md2, risk] = modeOf(S.mode);
  el.innerHTML = `
    <div class="typing" id="typing" aria-live="polite"></div>
    <div class="replybar" id="replybar" hidden></div>
    <div class="gbox">
      <div class="chips" id="chips"></div>
      <div class="grow-row">
        <button class="gbtn" data-act="composer-plus" title="Upload &amp; tools" aria-label="Upload and tools">${icon('plusThin', 24)}</button>
        <textarea id="input" rows="1" dir="auto" maxlength="100000" placeholder="${esc(placeholder)}"></textarea>
        <div class="gtools">
          ${c.dmAgentId ? '' : `<button class="gpick desk-only" data-act="asker" title="Who answers your next message"><span class="to">To</span>${bloub(asker, 22)}${esc(asker?.name || '')}${icon('chevronDown', 14)}</button>`}
          ${chatDirChip(curThread())}
          ${S.canvasMode ? `<button class="gpick cv-mode on" data-act="canvas-mode" aria-pressed="true" title="Canvas is on: the answer is written as a document. Click to turn off.">${icon('edit', 14)}<span>Canvas</span></button>` : ''}
          ${risk === 'danger' ? `<button class="gpick mode-chip ${risk} desk-only" data-act="mode" title="${esc(md2)}">${icon(risk === 'danger' ? 'shieldAlert' : risk === 'safe' ? 'shieldCheck' : 'shield', 14)}${esc(ml)}${icon('chevronDown', 14)}</button>` : ''}
          <span id="sendslot" class="sendslot"></span>
        </div>
      </div>
    </div>
    <input type="file" id="filepick" multiple hidden>`;
  const ta = $('#input');
  const draftKey = 'draft:' + t.id;
  ta.value = store.get(draftKey, '');
  autosize(ta);
  ta.addEventListener('input', () => { autosize(ta); store.set(draftKey, ta.value); updateSend(); mentionPopup(ta); slashPopup(ta); });
  ta.addEventListener('keydown', e => {
    if (mention.open && handleMentionKey(e, ta)) return;
    if (slash.open && handleSlashKey(e)) return;
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
    if (e.key === 'Escape' && S.replyTo) { S.replyTo = null; renderReplyBar(); return; }
    // Esc Esc on an empty box opens Rewind, as in Claude Code.
    if (e.key === 'Escape' && !ta.value && !isThreadWorking(curThread().id)) { if (Date.now() - (S.lastEsc || 0) < 600) { S.lastEsc = 0; openRewind(); return; } S.lastEsc = Date.now(); }
    if (e.key === 'Escape' && isThreadWorking(curThread().id)) stop();
    if (e.key === 'ArrowUp' && !ta.value) {
      const last = [...(S.messages[curThread().id] || [])].reverse().find(m => m.role === 'user');
      if (last) { e.preventDefault(); editResend(last); }
    }
  });
  // Close the menus once focus has really left the box (not when you click straight back into it).
  ta.addEventListener('blur', () => setTimeout(() => { if (document.activeElement === ta) return; closeMention(); closeSlash(); }, 150));
  $('#filepick').addEventListener('change', e => upload([...e.target.files]));
  el.addEventListener('dragover', e => e.preventDefault());
  el.addEventListener('drop', e => { e.preventDefault(); upload([...e.dataTransfer.files]); });
  renderChips(); updateSend(); renderReplyBar(); renderTyping();
  if (window.matchMedia('(min-width: 641px)').matches) ta.focus();
}
function autosize(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 220) + 'px'; }
function updateSend() {
  const slot = $('#sendslot'); if (!slot) return;
  const has = ($('#input')?.value.trim() || S.attachments.length);
  const working = isThreadWorking(curThread().id);
  // Only rebuild when the state changes, so the send button animates once (on appearing), not on every keystroke.
  const key = (has ? 'send' : working ? 'stop' : 'mic') + (recog ? ':rec' : '');
  if (slot.dataset.state === key && slot.childElementCount) return;
  slot.dataset.state = key;
  const mic = `<button class="gbtn ${recog ? 'rec' : ''}" data-act="mic" title="Dictate · right-click to choose the language" aria-label="Dictate">${icon('micThin', 24)}</button>`;
  slot.innerHTML = has ? mic + `<button class="gsend" data-act="send" title="Send message (Enter)" aria-label="Send message">${icon('arrowUpThin', 22)}</button>`
    : working ? `<button class="gsend stop" data-act="stop" title="Stop (Esc)" aria-label="Stop">${icon('stop', 18)}</button>`
      : mic;
}
function renderChips() {
  const el = $('#chips'); if (!el) return;
  el.innerHTML = S.attachments.map((a, i) => `<span class="fchip">${icon('file', 13)}${esc(a.name)}<button data-rm-att="${i}">${icon('close', 12)}</button></span>`).join('');
  el.style.display = S.attachments.length ? 'flex' : 'none';
}
async function upload(files) {
  for (const f of files) {
    try {
      const r = await api('POST', `/api/upload?wsId=${W().id}${tq(curThread()?.id)}&name=${encodeURIComponent(f.name)}`, f, true);
      S.attachments.push({ name: f.name, path: r.path });
    } catch (e) { toast('Upload failed: ' + e.message); }
  }
  renderChips(); updateSend();
}
async function send(textOverride, agentOverride) {
  const ta = $('#input');
  let text = (textOverride ?? ta?.value ?? '').trim();
  if (!text && !S.attachments.length) return;
  const c = curChannel(); const t = curThread();
  const sched = !textOverride && parseSchedule(text);
  if (sched) {
    ta.value = ''; autosize(ta); store.set('draft:' + t.id, ''); updateSend();
    return routineModal(null, { ...sched, channelId: c.id, agentId: S.asker[c.id] || c.agentId });
  }
  if (S.attachments.length) text += `\n\nAttached files: ${S.attachments.map(a => '`' + a.path + '`').join(', ')}`;
  if (text.length > 100000) return toast(`That message is ${text.length.toLocaleString()} characters. The limit is 100,000; put long text in a file and mention it instead.`);
  if (!textOverride && !(await commandOk(text))) return;
  if (/^\/[\w:.-]+/.test(text) && isTuiCommand(text)) { if (ta && textOverride == null) { ta.value = ''; autosize(ta); store.set('draft:' + t.id, ''); updateSend(); } return openClaudeCode({ command: text, agentId: agentOverride || S.asker[c.id] || c.agentId }); }
  if (S.canvasMode && textOverride == null && !text.startsWith('/')) { text += CANVAS_ASK_TEXT; S.canvasPending = t.id; }
  const atts = S.attachments; S.attachments = [];
  const replyTo = S.replyTo; S.replyTo = null; renderReplyBar();
  if (ta && textOverride == null) { ta.value = ''; autosize(ta); store.set('draft:' + t.id, ''); }
  renderChips(); updateSend();
  try {
    await api('POST', `/api/threads/${t.id}/messages`, { text, agentId: agentOverride || S.asker[c.id] || c.agentId, mode: S.mode, attachments: atts, replyTo });
  } catch (e) { toast(e.message); }
}
async function stop() { await api('POST', `/api/threads/${curThread().id}/stop`).catch(() => { }); }

// @mention autocomplete
const mention = { open: false, items: [], sel: 0, start: 0 };
function mentionPopup(ta) {
  const pos = ta.selectionStart;
  const before = ta.value.slice(0, pos);
  const m = before.match(/(^|\s|(?<![\p{L}\p{N}])و)@([\p{L}\p{M}\p{N}_-]*)$/u);   // "و@سا…" is "and @Sa…"
  if (!m) return closeMention();
  const q = fold(m[2]);
  mention.items = agents().filter(a => fold(a.name).startsWith(q));
  if (!mention.items.length) return closeMention();
  mention.start = pos - m[2].length - 1;
  mention.sel = Math.min(mention.sel, mention.items.length - 1);
  mention.open = true;
  let pop = $('#mentionpop');
  if (!pop) { pop = document.createElement('div'); pop.id = 'mentionpop'; pop.className = 'menu mention-pop'; pop.style.position = 'absolute'; $('#composer').appendChild(pop); }
  pop.innerHTML = `<div class="label">Members</div>` + mention.items.map((a, i) => `<button class="mi ${i === mention.sel ? 'sel' : ''}" data-mention="${a.name}">${bloub(a, 22)}${esc(a.name)}<span class="sub">${isAgentWorking(a.id) ? 'working' : esc(a.model || '')}</span></button>`).join('');
}
function closeMention() { mention.open = false; mention.sel = 0; $('#mentionpop')?.remove(); }
function insertMention(name) {
  const ta = $('#input'); if (!ta) return;
  const pos = ta.selectionStart;
  ta.value = ta.value.slice(0, mention.start) + '@' + name + ' ' + ta.value.slice(pos);
  const p = mention.start + name.length + 2;
  ta.setSelectionRange(p, p); ta.focus(); closeMention(); autosize(ta); updateSend();
}
function handleMentionKey(e, ta) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    mention.sel = (mention.sel + (e.key === 'ArrowDown' ? 1 : -1) + mention.items.length) % mention.items.length;
    mentionPopup(ta); return true;
  }
  if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); insertMention(mention.items[mention.sel].name); return true; }
  if (e.key === 'Escape') { closeMention(); return true; }
  return false;
}

// dictation
let recog = null;
// Which language to listen for. "Auto" follows what you write: Arabic if your draft or your last
// messages here are Arabic, or if your browser's first language is Arabic. Right-click or long-press the mic to pick.
const DICT_LANGS = [['auto', 'Auto'], ['ar', 'العربية'], ['en-US', 'English']];
function dictLang() {
  const pick = store.get('dictLang') || 'auto';
  const arabic = () => (navigator.languages || []).find(l => /^ar\b/i.test(l)) || 'ar-SA';
  if (pick === 'ar') return arabic();
  if (pick !== 'auto') return pick;
  const mine = [$('#input')?.value, ...[...document.querySelectorAll('#feed .m-user .bubble')].slice(-5).map(e => e.textContent)].join(' ');
  if (textDir(mine) === 'rtl' || /^ar\b/i.test(navigator.language || '')) return arabic();
  return navigator.language || 'en-US';
}
function dictMenu(anchor) {
  const cur = store.get('dictLang') || 'auto';
  menu(anchor, [{ label: 'Dictation language' }, ...DICT_LANGS.map(([v, l]) => ({ text: l, icon: v === cur ? 'check' : undefined, run: () => { store.set('dictLang', v); toast(v === 'auto' ? 'Dictation follows the language you write in' : 'Dictation: ' + l); } }))]);
}
function toggleMic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast('Dictation is not supported in this browser');
  if (recog) { recog.stop(); return; }
  recog = new SR(); recog.interimResults = true; recog.continuous = true; recog.lang = dictLang();
  const ta = $('#input'); const base = ta.value;
  recog.onresult = e => { ta.value = base + [...e.results].map(r => r[0].transcript).join(''); autosize(ta); };
  recog.onend = () => { recog = null; updateSend(); };
  recog.start(); updateSend();
}

// ---------------------------------------------------------------- right panel
function renderPanel() {
  const app = $('#app');
  const on = Object.entries(S.panel).filter(([, v]) => v).map(([k]) => k);
  app.classList.toggle('no-panel', !on.length);
  app.classList.toggle('panel-wide', !!S.maxCard);
  const el = $('#panel');
  if (!on.length) { el.innerHTML = ''; S.shownCards = new Set(); applyCvWin(); return; }
  const order = ['cc', 'canvas', 'members', 'changes', 'files', 'browser', 'terminal'].filter(k => S.panel[k]);
  const show = S.maxCard && S.panel[S.maxCard] ? [S.maxCard] : order;
  el.innerHTML = show.map(k => `<div class="pcard ${k} ${S.maxCard === k ? 'max' : ''} ${S.shownCards.has(k) ? '' : 'enter-side'}" id="card-${k}"></div>`).join('');
  S.shownCards = new Set(show);
  for (const k of show) ({ browser: renderBrowser, terminal: renderTerminal, files: renderFiles, members: renderMembers, changes: renderChanges, canvas: renderCanvas, cc: renderCC })[k]();
  applyCvWin(); cvGrip();
}
function cardTools(k, extra = '') {
  return `${extra}<button class="icon-btn" data-max="${k}" title="${S.maxCard === k ? 'Restore' : 'Expand'}">${icon(S.maxCard === k ? 'collapse' : 'expand', 17)}</button>
    <button class="icon-btn" data-close-card="${k}" title="Close">${icon('close', 17)}</button>`;
}

// browser
function bt() { return S.browser.tabs.find(t => t.id === S.browser.active) || S.browser.tabs[0]; }
function renderBrowser() {
  const el = $('#card-browser'); if (!el) return;
  const tab = bt();
  el.innerHTML = `
    <div class="p-tabs">
      ${S.browser.tabs.map(t => `<div class="btab ${t.id === tab.id ? '' : 'inactive'}" data-btab="${t.id}">${icon('globe', 15)}<span class="t">${esc(t.title || 'New tab')}</span><button class="x" data-bclose="${t.id}">${icon('close', 12)}</button></div>`).join('')}
      <button class="icon-btn" data-act="btab-new" title="New tab">${icon('plus', 18)}</button>
      <span class="grow"></span>
      ${cardTools('browser')}
    </div>
    <div class="bbody" id="bbody"></div>`;
  const body = $('#bbody');
  if (tab.url && D().meta.preview) {
    body.innerHTML = `<div class="omni-wrap"><div class="empty" style="margin:0">
      <div class="big" style="background:#2a2a2a">${icon('globe', 26)}</div>
      <h3>${esc(tab.title)}</h3><p>Websites can't load inside this preview.</p>
      <div class="hints"><a class="hint" href="${esc(tab.url)}" target="_blank" rel="noopener">Open ${esc(tab.url.replace(/^https?:\/\//, ''))} ↗</a><button class="hint" data-act="b-back">Back</button></div></div></div>`;
  } else if (tab.url) {
    body.innerHTML = `<div class="urlbar">
        <button class="icon-btn" data-act="b-back">${icon('back')}</button>
        <button class="icon-btn" data-act="b-reload">${icon('reload')}</button>
        <input id="burl" value="${esc(tab.url)}" spellcheck="false">
        <button class="icon-btn" data-act="b-ext" title="Open in a new window">${icon('external')}</button>
      </div>
      <iframe class="frame" id="bframe" src="${esc(tab.url)}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"></iframe>
      <div class="frame-note">Some sites refuse to load inside other apps — use ${'↗'} to open them.</div>`;
    $('#burl').addEventListener('keydown', e => { if (e.key === 'Enter') navigate(e.target.value); });
    setTimeout(() => $('.frame-note')?.remove(), 4000);
  } else {
    const a = agentById(S.asker[curChannel()?.id]) || agentById(curChannel()?.agentId) || agents()[0];
    body.innerHTML = `<div class="omni-wrap"><div class="omni">
        <div class="omni-in">${icon('search', 17)}<input id="omni" placeholder="Ask ${esc(a?.name || 'Ops')}, search, or type an address" spellcheck="false" autocomplete="off"></div>
        <div id="sugg"></div></div></div>`;
    const inp = $('#omni');
    let sel = 0;
    const items = () => {
      const q = inp.value.trim();
      const hist = D().browserHistory.filter(h => !q || fhas(h.title + ' ' + h.url, q)).slice(0, 6)
        .map(h => ({ kind: 'url', title: h.title, url: h.url }));
      if (!q) return hist;
      const list = [];
      if (looksLikeUrl(q)) list.push({ kind: 'url', title: q, url: normalizeUrl(q) });
      else list.push({ kind: 'ask', title: `Ask ${a?.name}: ${q}` }, { kind: 'search', title: q, url: 'https://duckduckgo.com/?q=' + encodeURIComponent(q) });
      return [...list, ...hist];
    };
    const draw = () => {
      const it = items(); sel = Math.min(sel, Math.max(0, it.length - 1));
      $('#sugg').innerHTML = it.map((s, i) => `<div class="sugg ${i === sel ? 'sel' : ''}" data-sugg="${i}">
        <span class="fav" style="${s.kind === 'ask' ? `background:${a?.color};color:#fff` : ''}">${s.kind === 'ask' ? esc(initials(a?.name)) : s.kind === 'search' ? '⌕' : esc(favLetter(s.url))}</span>
        <span class="ttl">${esc(s.title)}</span>${s.url ? `<span class="url">· ${esc(s.kind === 'search' ? 'Search the web' : s.url.replace(/^https?:\/\//, ''))}</span>` : ''}
        ${i === sel ? icon('enter', 15, 'enter') : ''}</div>`).join('');
      $$('[data-sugg]').forEach(n => n.onmousedown = e => { e.preventDefault(); sel = +n.dataset.sugg; go(); });
    };
    const go = () => {
      const s = items()[sel]; const q = inp.value.trim();
      if (!s && !q) return;
      if (!s || s.kind === 'url') navigate(s ? s.url : q, s?.title);
      else if (s.kind === 'ask') { if (S.view !== 'chat') setView('chat'); send(q); inp.value = ''; draw(); }
      else openExternal(s.url);
    };
    inp.addEventListener('input', () => { sel = 0; draw(); });
    inp.addEventListener('keydown', e => {
      const n = items().length;
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(n, 1); draw(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + n) % Math.max(n, 1); draw(); }
      if (e.key === 'Enter') { e.preventDefault(); go(); }
    });
    draw();
  }
}
const looksLikeUrl = q => /^(https?:\/\/|localhost|127\.0\.0\.1)/i.test(q) || (/^[\w-]+(\.[\w-]+)+(:\d+)?(\/\S*)?$/.test(q) && !q.includes(' '));
const normalizeUrl = q => /^https?:\/\//i.test(q) ? q : (/^(localhost|127\.)/.test(q) ? 'http://' : 'https://') + q;
function favLetter(u) { try { return new URL(u).hostname.replace(/^www\./, '')[0].toUpperCase(); } catch { return '•'; } }
function navigate(url, title) {
  if (!url) return;
  url = looksLikeUrl(url) ? normalizeUrl(url) : 'https://duckduckgo.com/?q=' + encodeURIComponent(url);
  if (D().meta.preview || !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/.test(url)) {
    // Most sites refuse to load inside another app, so they open in a new tab; local dev servers preview here.
    api('POST', '/api/browser/history', { url, title: title || url.replace(/^https?:\/\//, '') }).then(h => { D().browserHistory = h; }).catch(() => { });
    return openExternal(url);
  }
  const tab = bt();
  tab.back = [...(tab.back || []), tab.url].filter(Boolean).slice(-20);
  tab.url = url;
  try { tab.title = title && title !== url ? title : new URL(url).hostname.replace(/^www\./, ''); } catch { tab.title = url; }
  store.set('browser', S.browser);
  api('POST', '/api/browser/history', { url, title: tab.title }).then(h => { D().browserHistory = h; }).catch(() => { });
  renderBrowser();
}

// terminal
function clawdHtml() {
  const rows = ['.ooooooo.', '.okoooko.', 'ooooooooo', '..oo.oo..'];
  return `<div class="clawd">${rows.join('').split('').map(ch => `<i class="${ch === 'o' ? 'o' : ch === 'k' ? 'k' : ''}"></i>`).join('')}</div>`;
}
function renderTerminal() {
  const el = $('#card-terminal'); if (!el) return;
  const w = W();
  const model = S.term.model ? prettyModel(S.term.model) : 'Default model';
  el.innerHTML = `
    <div class="t-head">${icon('terminal', 16)}<span class="ttl">Terminal</span><span class="sub">separate Claude session · ${esc(tilde(w.dir))}</span><span class="grow"></span>${cardTools('terminal')}</div>
    <div class="t-body" id="tbody">
      <div class="banner">${clawdHtml()}<div><div><b>Claude Code</b> <span class="d">${esc(D().meta.claudeVersion ? 'v' + D().meta.claudeVersion : 'not installed')}</span></div><div class="d">${esc(model)} · ${D().meta.preview ? 'Preview' : D().meta.demo ? 'Demo mode' : 'Headless session'}</div><div class="d">${esc(tilde(w.dir))}</div></div></div>
      <div class="tip">This terminal is its own Claude session: it doesn't see the channel conversations. Start a line with <b>!</b> to run it in your shell. <b>/clear</b> starts fresh.</div>
      <div id="tlines">${S.term.lines.map(termLine).join('')}</div>
    </div>
    <div class="t-input"><span class="gt">›</span><input id="tin" placeholder='Try "edit &lt;filepath&gt; to..."' spellcheck="false" autocomplete="off"></div>
    <div class="t-foot"><div><span class="${S.term.busy ? 'busy shimmer' : ''}">${S.term.busy ? '✻ Working… (esc to interrupt)' : `[${esc(model)}] | ${esc(tilde(w.dir))}`}</span></div><div class="mode">⏵⏵ ${esc(modeLabel(S.termMode).toLowerCase())} mode on <span style="color:#6b6b6b">(shift+tab to cycle)</span></div></div>`;
  const tin = $('#tin');
  tin.addEventListener('keydown', e => {
    if (e.key === 'Tab' && e.shiftKey) {
      e.preventDefault();
      const i = MODES.findIndex(m => m[0] === S.termMode);
      S.termMode = MODES[(i + 1) % 4][0]; store.set('termMode', S.termMode);
      $('.t-foot .mode').innerHTML = `⏵⏵ ${esc(modeLabel(S.termMode).toLowerCase())} mode on <span style="color:#6b6b6b">(shift+tab to cycle)</span>`;
    }
    if (e.key === 'Enter' && tin.value.trim()) {
      const v = tin.value.trim(); S.term.hist.push(v); S.term.hi = -1; tin.value = '';
      api('POST', '/api/terminal', { wsId: W().id, input: v, mode: S.termMode }).catch(err => toast(err.message));
    }
    if (e.key === 'Escape') api('POST', '/api/terminal/stop', { wsId: W().id });
    if (e.key === 'ArrowUp' && S.term.hist.length) {
      e.preventDefault(); S.term.hi = S.term.hi < 0 ? S.term.hist.length - 1 : Math.max(0, S.term.hi - 1); tin.value = S.term.hist[S.term.hi];
    }
    if (e.key === 'ArrowDown' && S.term.hi >= 0) {
      e.preventDefault(); S.term.hi++; if (S.term.hi >= S.term.hist.length) { S.term.hi = -1; tin.value = ''; } else tin.value = S.term.hist[S.term.hi];
    }
  });
  $('#tbody').addEventListener('click', () => { if (!getSelection().toString()) tin.focus(); });
  const tb = $('#tbody'); tb.scrollTop = tb.scrollHeight;
}
const termLine = l => `<div class="t-line ${l.kind}">${esc(l.text)}</div>`;
async function loadTerminal() {
  const r = await api('GET', `/api/terminal?wsId=${W().id}`);
  S.term.lines = r.lines; S.term.busy = r.busy; S.term.model = r.model;
  renderTerminal();
}

// files
async function renderFiles() {
  const el = $('#card-files'); if (!el) return;
  const w = W(); const ft = curThread(); const root = chatDir(ft);
  if (S.files.root !== root) { S.files.root = root; S.files.path = ''; S.files.file = null; }   // another chat, another folder
  el.innerHTML = `<div class="t-head">${icon('folder', 16)}<span class="ttl">Files</span><span class="sub">${esc(tilde(root))}</span><span class="grow"></span>${cardTools('files', `<button class="icon-btn" data-act="files-refresh" title="Refresh">${icon('reload', 16)}</button>`)}</div><div class="files-body" id="fbody"><div class="muted-note">Loading…</div></div>`;
  const body = $('#fbody');
  if (S.files.file) {
    const r = await api('GET', `/api/file?wsId=${w.id}${tq(ft?.id)}&path=${encodeURIComponent(S.files.file)}`).catch(e => ({ error: e.message }));
    const parts = S.files.file.split('/');
    body.innerHTML = `<div class="fcrumb"><button data-fpath="">${esc(tilde(root))}</button>${parts.map((p, i) => ` / ${i === parts.length - 1 ? `<span style="color:#eee">${esc(p)}</span>` : `<button data-fpath="${esc(parts.slice(0, i + 1).join('/'))}">${esc(p)}</button>`}`).join('')}</div>
      <div class="fview">${r.error ? `<div class="muted-note">${esc(r.error)}</div>` : r.tooLarge ? `<div class="muted-note">File is too large to preview.</div>` : /\.mdx?$/i.test(S.files.file) ? `<div class="md">${md(r.content)}</div>` : `<pre>${esc(r.content)}</pre>`}</div>`;
    return;
  }
  const r = await api('GET', `/api/files?wsId=${w.id}${tq(ft?.id)}&path=${encodeURIComponent(S.files.path)}`).catch(e => ({ entries: [], error: e.message }));
  const parts = S.files.path ? S.files.path.split('/') : [];
  body.innerHTML = `<div class="fcrumb"><button data-fpath="">${esc(tilde(root))}</button>${parts.map((p, i) => ` / <button data-fpath="${esc(parts.slice(0, i + 1).join('/'))}">${esc(p)}</button>`).join('')}</div>
    <div class="flist">${r.entries.length ? r.entries.map(e => {
      const p = (S.files.path ? S.files.path + '/' : '') + e.name;
      return `<button class="fitem" ${e.dir ? `data-fpath="${esc(p)}"` : `data-fopen="${esc(p)}"`}>${icon(e.dir ? 'folder' : 'file', 16)}${esc(e.name)}</button>`;
    }).join('') : `<div class="muted-note">${r.error ? esc(r.error) : 'Empty folder. Ask a member to create something.'}</div>`}</div>`;
}
function openFile(p) {
  S.files.file = p; S.panel.files = true; persist();
  renderPanel(); renderHead();
}

// members
function renderMembers() {
  const el = $('#card-members'); if (!el) return;
  const ags = agents();
  const working = ags.filter(a => isAgentWorking(a.id));
  const idle = ags.filter(a => !isAgentWorking(a.id));
  const row = a => {
    const r = D().running.find(r => r.agentId === a.id);
    const ch = r && W().channels.find(c => c.id === r.channelId);
    return `<button class="member" data-member="${a.id}">${bloub(a, 36, { state: r ? liveState(a.id) : 'idle' })}
      <span class="mmeta"><div class="mname" style="color:${a.color}">${esc(a.name)}</div><div class="mstat">${r ? `<span class="shimmer">working in ${ch?.dmAgentId ? 'DM' : '#' + esc(ch?.name || '')}</span>` : esc(a.role.split('.')[0])}</div></span></button>`;
  };
  el.innerHTML = `<div class="t-head">${icon('users', 16)}<span class="ttl">Members</span><span class="sub">${ags.length} Claude sessions</span><span class="grow"></span>${cardTools('members', `<button class="icon-btn" data-act="new-agent" title="New agent">${icon('plus', 17)}</button>`)}</div>
    <div class="mem-body">
      ${working.length ? `<div class="mem-group">WORKING — ${working.length}</div>${working.map(row).join('')}` : ''}
      <div class="mem-group">ONLINE — ${idle.length}</div>${idle.map(row).join('')}
    </div>`;
}

// ---------------------------------------------------------------- pages
async function loadInbox() {
  S.inbox = await api('GET', `/api/inbox?wsId=${W().id}`).catch(() => []);
}
function actRow(it) {
  const a = agentById(it.agentId);
  const ch = W().channels.find(c => c.id === it.channelId);
  const unread = it.ts > (D().reads[it.channelId] || 0);
  return `<div class="act ${unread ? 'unread' : ''}" data-goto="${it.channelId}" data-goto-thread="${it.threadId}">
    ${bloub(a, 32, { state: unread ? 'notify' : 'idle', key: (a?.id || '') + ':act' })}
    <div class="body"><div class="line1"><b style="color:${a?.color}">${esc(a?.name || 'Agent')}</b><span>in ${ch?.dmAgentId ? 'DM' : '#' + esc(ch?.name || '?')}${it.threadTitle && it.threadTitle !== 'Main chat' ? ' › ' + esc(it.threadTitle) : ''}</span><span>· ${ago(it.ts)}</span></div>
    <div class="txt">${esc(it.text || (it.status === 'error' ? 'Error' : '…'))}</div></div>${unread ? '<span class="dotu"></span>' : ''}</div>`;
}
const phoneBackBar = title => isPhone() ? `<div class="m-pagebar"><button class="icon-btn navbtn" data-act="m-back" aria-label="Back">${icon('back', 22)}</button><b>${esc(title)}</b></div>` : '';
async function renderHome(main) {
  const w = W();
  const hour = new Date().getHours();
  const hello = hour < 5 ? 'Working late' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const general = w.channels.find(c => c.name === 'general' && !c.dmAgentId) || w.channels.find(c => !c.dmAgentId);
  const lead = agentById(general?.agentId) || agents()[0];
  main.innerHTML = `<div class="view">${phoneBackBar('Overview')}<div class="page"><div class="page-inner home">
    ${D().meta.preview ? `<div class="banner-demo enter">This is a preview: members are simulated in your browser and the folder is a sample. Run Crew on your computer to give every member a real Claude Code session.</div>`
      : D().meta.demo ? `<div class="banner-demo enter">Demo mode — the <code>claude</code> CLI wasn't found, so members are simulated. Install Claude Code and restart the server to run real sessions.</div>` : ''}
    <div class="hello enter">${esc(hello)}, ${esc(D().user.name)}</div>
    <h1 class="headline enter" id="headline">&nbsp;</h1>
    <form class="quick enter" id="quick">
      ${avHtml(lead, 28)}
      <input id="quickin" placeholder="Give ${esc(lead?.name || 'the team')} a task — it lands in #${esc(general?.name || 'general')}" autocomplete="off">
      <button class="cbtn send" title="Send">${icon('send')}</button>
    </form>
    <div id="homebody"></div>
  </div></div></div>`;
  const go = async text => {
    if (!text.trim() || !general) return;
    S.chan[w.id] = general.id; S.thread[general.id] = general.threads.find(t => t.main).id; persist();
    setView('chat');
    await api('POST', `/api/threads/${S.thread[general.id]}/messages`, { text, agentId: general.agentId, mode: S.mode });
  };
  $('#quick').addEventListener('submit', e => { e.preventDefault(); go($('#quickin').value); });
  await refreshHome();
}
// Home shows three things, most urgent first (few choices: Hick's law): what needs you, every member,
// and every Claude Code session. Long lists show their first few with "Show all".
async function refreshHome() {
  if (S.view !== 'home' || !$('#homebody')) return;
  const w = W(); const ags = agents();
  const [, sess] = await Promise.all([loadInbox(), api('GET', `/api/sessions?wsId=${w.id}`).catch(() => [])]);
  if (S.view !== 'home' || !$('#homebody')) return;
  const run = D().running.filter(r => ags.some(a => a.id === r.agentId));
  const busy = new Set(run.map(r => r.agentId));
  const unread = S.inbox.filter(it => it.status === 'waiting' || it.ts > (D().reads[it.channelId] || 0));   // an OK still to give stays until you give it
  // Sessions: every member in every chat, working ones first (a session that is running may not have a reply yet).
  const key = x => x.threadId + ':' + x.agentId;
  const all = new Map((Array.isArray(sess) ? sess : []).map(x => [key(x), x]));
  for (const r of run) if (!all.has(key(r))) { const f = chanOfThread(r.threadId); if (f) all.set(key(r), { channelId: f.c.id, threadId: r.threadId, threadTitle: f.t.title, agentId: r.agentId, dir: tilde(chatDir(f.t)), ts: r.startedAt || Date.now(), status: 'working', text: '' }); }
  const list = [...all.values()].map(x => ({ ...x, live: run.find(r => r.threadId === x.threadId && r.agentId === x.agentId) }))
    .filter(x => agentById(x.agentId)).sort((a, b) => (!!b.live - !!a.live) || b.ts - a.ts);
  S.homeAll ??= false;
  const shown = S.homeAll ? list : list.slice(0, 6);
  const parts = [];
  parts.push(run.length ? `${busy.size} ${busy.size === 1 ? 'member is' : 'members are'} working` : 'Everyone is free');
  if (unread.length) parts.push(`${unread.length} ${unread.length === 1 ? 'reply needs' : 'replies need'} you`);
  parts.push(`${list.length} ${list.length === 1 ? 'session' : 'sessions'}`);
  const hl = $('#headline'); if (hl) hl.textContent = parts.join(' · ') + '.';
  const nSess = id => list.filter(x => x.agentId === id).length;
  const memberTile = (a, i) => {
    const r = run.find(r => r.agentId === a.id); const f = r && chanOfThread(r.threadId); const n = nSess(a.id);
    return `<button class="hm-tile" style="--i:${i}" data-home-dm="${a.id}" title="Message ${esc(a.name)}">
      ${bloub(a, 40, { state: r ? liveState(a.id) : 'idle', key: a.id + ':home' })}
      <span class="hm-n" style="color:${a.color}">${esc(a.name)}</span>
      <span class="hm-s ${r ? 'on' : ''}">${r ? `<span class="shimmer">${esc(whereLabel(f?.c, f?.t))}</span>` : n ? `${n} ${n === 1 ? 'session' : 'sessions'}` : 'Free'}</span>
    </button>`;
  };
  const sessRow = (x, i) => {
    const a = agentById(x.agentId); const f = chanOfThread(x.threadId);
    const line = x.live ? (x.live.activity || 'Working') : x.status === 'waiting' ? 'Needs your OK: ' + x.text : (x.text || 'No reply yet');
    return `<button class="hm-row" style="--i:${i}" data-go-thread="${x.threadId}">
      ${avHtml(a, 30, !!x.live)}
      <span class="hm-rb"><span class="hm-r1"><b style="color:${a.color}">${esc(a.name)}</b><span class="hm-where" dir="auto">${esc(whereLabel(f?.c, f?.t))}</span><span class="hm-dir">${icon('folder', 12)}<span dir="auto">${esc(folderName(x.dir || tilde(chatDir(f?.t))))}</span></span></span>
      <span class="hm-r2 ${x.live ? 'shimmer' : ''}" dir="auto">${esc(line)}</span></span>
      <span class="hm-t">${x.live ? '<span class="hm-dot"></span>' : esc(ago(x.ts))}</span>
    </button>`;
  };
  $('#homebody').innerHTML = `
    ${unread.length ? `<section class="hs">
      <div class="hs-head"><h2>Needs you</h2>${unread.length > 3 ? `<button class="link" data-view="inbox">See all ${unread.length}</button>` : ''}</div>
      ${unread.slice(0, 3).map(actRow).join('')}
    </section>` : ''}
    <section class="hs">
      <div class="hs-head"><h2>Members</h2><span class="muted">${ags.length}</span></div>
      <div class="hm-tiles">${ags.map(memberTile).join('')}</div>
    </section>
    <section class="hs">
      <div class="hs-head"><h2>Claude sessions</h2><span class="muted">${list.length}${run.length ? ` · ${run.length} working` : ''}</span></div>
      ${list.length ? `<div class="hm-list">${shown.map(sessRow).join('')}</div>
        ${list.length > 6 ? `<button class="hm-more" data-home-more>${S.homeAll ? 'Show fewer' : `Show all ${list.length}`}</button>` : ''}`
        : '<div class="idle-note">No sessions yet. Give someone a task above.</div>'}
    </section>`;
  document.querySelectorAll('#homebody [data-go-thread]').forEach(b => b.onclick = () => { const f = chanOfThread(b.dataset.goThread); if (f) { S.chan[w.id] = f.c.id; S.thread[f.c.id] = f.t.id; persist(); setView('chat'); } });
  document.querySelectorAll('#homebody [data-home-dm]').forEach(b => b.onclick = () => openDM(b.dataset.homeDm));
  document.querySelector('#homebody [data-home-more]')?.addEventListener('click', () => { S.homeAll = !S.homeAll; refreshHome(); });
}

// ---------------------------------------------------------------- notifications
// Snackbar (Material 3, as in Gemini and Android): one pill at a time, just above the composer or tab bar,
// leading logo/avatar/icon, one or two short lines, an optional text action. No close button and no
// progress bar: it leaves on its own after 4s (6s with an action), waits while you touch or hover it,
// and can be swiped away.
function snackBottom() {
  const vis = el => { if (!el || el.offsetParent === null) return false; const r = el.getBoundingClientRect(); return r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
  // The highest bar along the bottom of the screen: a message box, the call's captions and buttons,
  // Grid's "Message all" bar or a pane's box, Canvas's Ask box.
  const bars = [...document.querySelectorAll('.composer .gbox, #room .rm-caps, #room .rm-bar, .gd-all, .gp-comp, .cvx-ask')].filter(vis).map(el => el.getBoundingClientRect().top).filter(t => t > innerHeight * .45);
  const tab = document.querySelector('.mtabbar'), me = document.querySelector('#dcme:not(.empty)');
  const top = bars.length ? Math.min(...bars) : vis(me) ? me.getBoundingClientRect().top : vis(tab) ? tab.getBoundingClientRect().top : innerHeight - 8;
  return Math.max(12, innerHeight - top + 10);
}
const snackQ = [];
let snackNow = null;
function notify(n) {
  if (isPhone() && S.m.tab === 'activity' && !S.m.inChat && n.agent) { renderTabbar(); return; }
  // Material queues snackbars: the one showing stays at least 1.5s, then the next takes its place.
  if (snackNow && !snackNow.gone) {
    snackQ.push(n); if (snackQ.length > 2) snackQ.shift();
    snackNow.hurry(); return;
  }
  showSnack(n);
}
function showSnack({ agent: a, title, body = '', kind = 'info', action, logo }) {
  let box = $('#snacks');
  if (!box) { box = document.createElement('div'); box.id = 'snacks'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
  box.style.bottom = snackBottom() + 'px';
  const lead = (logo && appLogo(logo)) ? `<span class="sn-lead logo">${appLogo(logo, 18)}</span>`
    : a ? `<span class="sn-lead">${bloub(a, 26)}</span>`
    : `<span class="sn-lead ic ${kind}">${icon(kind === 'error' ? 'alert' : 'check', 15)}</span>`;
  const t = document.createElement('div');
  t.className = `snack ${kind}`;
  t.innerHTML = `${lead}<span class="sn-b"><b>${esc(title)}</b>${body ? `<span>${esc(body)}</span>` : ''}</span>${action ? `<button class="sn-a">${esc(action.label)}</button>` : ''}`;
  box.appendChild(t);
  let timer = 0;
  const born = performance.now();
  const me = { gone: false };
  const close = (quick) => {
    if (me.gone) return; me.gone = true; clearTimeout(timer);
    t.classList.add(quick ? 'swap' : 'out');
    setTimeout(() => { t.remove(); if (snackNow === me) snackNow = null; if (snackQ.length) showSnack(snackQ.shift()); }, quick ? 120 : 200);
  };
  const arm = ms => { clearTimeout(timer); timer = setTimeout(close, ms); };
  me.hurry = () => { if (!t.matches(':hover')) arm(Math.max(250, 1500 - (performance.now() - born))); };
  snackNow = me;
  arm(action ? 6000 : 4000);
  if (action) t.querySelector('.sn-a').onclick = () => { action.run(); close(); };
  t.addEventListener('mouseenter', () => clearTimeout(timer));
  t.addEventListener('mouseleave', () => arm(2500));
  // swipe sideways or down to dismiss
  let sx = null, sy = 0, dx = 0, dy = 0;
  t.addEventListener('pointerdown', e => { if (e.target.closest('.sn-a')) return; sx = e.clientX; sy = e.clientY; dx = dy = 0; clearTimeout(timer); t.style.transition = 'none'; t.setPointerCapture?.(e.pointerId); });
  t.addEventListener('pointermove', e => { if (sx === null) return; dx = e.clientX - sx; dy = Math.max(0, e.clientY - sy); t.style.transform = `translate(${dx}px, ${dy}px)`; t.style.opacity = String(Math.max(0, 1 - Math.max(Math.abs(dx) / 220, dy / 90))); });
  const up = () => { if (sx === null) return; sx = null; t.style.transition = ''; if (Math.abs(dx) > 90 || dy > 40) return close(true); t.style.transform = ''; t.style.opacity = ''; arm(2500); };
  t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
}

// ---------------------------------------------------------------- slash commands
const COMMANDS = [
  { cmd: 'catchup', icon: 'sparkle', label: 'Catch me up', sub: 'Summary of this channel', run: () => send('Catch me up: what was done here, what is still open, and what needs a decision from me. Keep it short.') },
  { cmd: 'status', icon: 'users', label: "Who's doing what", sub: 'Live activity', run: () => { const el = $('#activity .activity'); if (el && el.dataset.act === 'activity') activityMenu(el); else notify({ title: 'Nobody is working right now', body: 'Every member is free for a new task.' }); } },
  { cmd: 'plan', icon: 'check', label: 'Plan first', sub: 'Plan mode — nothing changes until you approve', run: () => { S.mode = 'plan'; store.set('mode', 'plan'); renderComposer(); const ta = $('#input'); ta.value = 'Make a plan for: '; ta.focus(); autosize(ta); updateSend(); notify({ title: 'Plan mode is on', body: 'Members will propose a plan and wait for you.' }); } },
  { cmd: 'handoff', icon: 'bot', label: 'Ask another member', sub: 'Pick who should do it', run: () => { const ta = $('#input'); ta.value = '@'; ta.focus(); ta.setSelectionRange(1, 1); mentionPopup(ta); } },
  { cmd: 'routine', icon: 'o-clock', label: 'New routine', sub: 'Run something on a schedule', run: () => routineModal() },
  { cmd: 'thread', icon: 'branch', label: 'New thread', sub: 'Branch off this conversation', run: () => newThread() },
  { cmd: 'rewind', icon: 'reload', label: 'Rewind', sub: 'Restore the code and/or conversation to an earlier point', run: () => openRewind() },
];
const slash = { open: false, items: [], sel: 0 };
function slashPopup(ta) {
  const m = ta.value.match(/^\/([\w:.-]*)$/);
  if (!m) return closeSlash();
  if (!S.ccInfo?.[W().id]) ccInfo().then(() => { if ($('#input')?.value === ta.value) slashPopup(ta); });
  const q = m[1].toLowerCase();
  const all = [...COMMANDS, ...ccCommands()];
  slash.items = [...all.filter(c => c.cmd.startsWith(q)), ...all.filter(c => !c.cmd.startsWith(q) && q.length > 1 && c.cmd.includes(q))].slice(0, 150);
  if (!slash.items.length) return closeSlash();
  slash.sel = Math.min(slash.sel, slash.items.length - 1); slash.open = true;
  let pop = $('#slashpop');
  if (!pop) { pop = document.createElement('div'); pop.id = 'slashpop'; pop.className = 'menu mention-pop'; pop.style.position = 'absolute'; $('#composer').appendChild(pop); }
  let lastGroup = null;
  pop.innerHTML = slash.items.map((c, i) => { const g = c.group || 'Commands'; const head = g !== lastGroup ? `<div class="label">${g}</div>` : ''; lastGroup = g;
    return head + `<button class="mi ${i === slash.sel ? 'sel' : ''} ${c.cc === 'tui' ? 'tui' : ''}" data-slash="${esc(c.cmd)}">${icon(c.icon, 16)}<span>/${esc(c.cmd)} <span class="muted">${esc(c.label)}</span></span><span class="sub">${c.cc === 'tui' ? `${icon('external', 12)}` : ''}${esc(c.sub)}</span></button>`; }).join('');
  pop.querySelector('.mi.sel')?.scrollIntoView({ block: 'nearest' });
}
function closeSlash() { slash.open = false; slash.sel = 0; $('#slashpop')?.remove(); }
function runSlash(cmd) {
  const cc = !COMMANDS.some(x => x.cmd === cmd) && ccCommands().find(x => x.cmd === cmd);
  if (cc) {
    const ta = $('#input');
    if (cc.cc === 'tui') { ta.value = ''; autosize(ta); store.set('draft:' + curThread().id, ''); closeSlash(); updateSend(); return openClaudeCode({ command: '/' + cmd }); }
    // Text commands go to the member; leave room for arguments ("/review 42").
    ta.value = '/' + cmd + ' '; autosize(ta); closeSlash(); updateSend(); ta.focus(); return;
  }
  const c = COMMANDS.find(x => x.cmd === cmd); if (!c) return;
  const ta = $('#input'); ta.value = ''; autosize(ta); store.set('draft:' + curThread().id, ''); closeSlash(); updateSend();
  c.run();
}
function handleSlashKey(e) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); slash.sel = (slash.sel + (e.key === 'ArrowDown' ? 1 : -1) + slash.items.length) % slash.items.length; slashPopup($('#input')); return true; }
  if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); runSlash(slash.items[slash.sel].cmd); return true; }
  if (e.key === 'Escape') { closeSlash(); return true; }
  return false;
}

function agentCard(a) {
  const r = D().running.find(r => r.agentId === a.id);
  return `<div class="acard" data-member="${a.id}">
    <div class="top">${bloub(a, 44, { state: r ? liveState(a.id) : 'idle' })}
      <div><div class="mname">${esc(a.name)}</div><div class="mstat">${r ? '<span class="shimmer">working…</span>' : 'online'}</div></div></div>
    <div class="role">${esc(a.role)}</div>
    <div class="foot"><span class="tagx">${esc((MODELS.find(m => m[0] === a.model) || [0, a.model])[1])}</span><span class="tagx">claude session</span></div>
  </div>`;
}
async function renderInbox(main) {
  await loadInbox();
  const unread = S.inbox.filter(it => it.status === 'waiting' || it.ts > (D().reads[it.channelId] || 0));   // an OK still to give stays until you give it
  main.innerHTML = `<div class="view"><div class="page"><div class="page-inner">
    <div style="display:flex;align-items:center;gap:12px"><h1 style="flex:1">Inbox</h1>${unread.length ? `<button class="btn" data-act="read-all">Mark all read</button>` : ''}</div>
    <p class="lead">Replies from your members across ${esc(W().name)}.</p>
    ${S.inbox.length ? S.inbox.map(actRow).join('') : '<div class="muted-note">No replies yet.</div>'}
  </div></div></div>`;
}
function renderAgentsPage(main) {
  main.innerHTML = `<div class="view"><div class="page"><div class="page-inner">
    <h1>Members</h1><p class="lead">Each member is its own Claude Code session per channel and thread — with a role, a model and instructions. They hand work to each other with @mentions.</p>
    <div class="cards">${agents().map(agentCard).join('')}<button class="acard new" data-act="new-agent">${icon('plus', 22)}<span>New agent</span></button></div>
  </div></div></div>`;
}

// ---------------------------------------------------------------- menus & modals
function closeMenus() { $$('.menu.pop').forEach(m => m.remove()); }
function menu(anchor, items, opts = {}) {
  if (isPhone()) return sheet(items, opts);
  closeMenus();
  const m = document.createElement('div');
  m.className = 'menu pop'; m.setAttribute('role', 'menu');
  m.innerHTML = items.map((it, i) => it === '-' ? '<div class="sep" role="separator"></div>' : it.label && !it.run ? `<div class="label" role="presentation">${esc(it.label)}</div>`
    : `<button class="mi ${it.danger ? 'danger' : ''}" data-i="${i}" role="${it.checked != null ? 'menuitemcheckbox' : 'menuitem'}" ${it.checked != null ? `aria-checked="${!!it.checked}"` : ''} tabindex="-1">${it.av ? bloub(it.av, 22) : it.icon ? icon(it.icon, 16) : ''}<span>${esc(it.text)}</span>${it.checked ? `<span class="check">${icon('check', 15)}</span>` : it.sub ? `<span class="sub">${esc(it.sub)}</span>` : ''}</button>`).join('');
  document.body.appendChild(m);
  const r = anchor instanceof Element ? anchor.getBoundingClientRect() : { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y };
  const mw = m.offsetWidth, mh = m.offsetHeight;
  let x = opts.alignRight ? r.right - mw : r.left;
  let y = opts.above ? r.top - mh - 6 : r.bottom + 6;
  if (y + mh > innerHeight - 8) y = Math.max(8, r.top - mh - 6);
  if (y < 8) y = 8;
  x = Math.max(8, Math.min(x, innerWidth - mw - 8));
  m.style.left = x + 'px'; m.style.top = y + 'px';
  const back = anchor instanceof Element ? anchor : document.activeElement;
  const done = (refocus) => { m.remove(); document.removeEventListener('mousedown', outside); removeEventListener('scroll', onScroll, true); if (refocus && back?.isConnected) back.focus(); };
  m.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { done(false); items[+b.dataset.i].run(); } });
  // Keyboard: arrows move, Home/End jump, Esc closes and returns to where you were, Tab leaves.
  const its = () => [...m.querySelectorAll('[role^="menuitem"]')];
  m.addEventListener('keydown', e => {
    const list = its(); const i = list.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus(); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); list[e.key === 'Home' ? 0 : list.length - 1]?.focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(true); }
    else if (e.key === 'Tab') done(true);
  });
  its()[0]?.focus({ preventScroll: true });
  const outside = e => { if (!m.contains(e.target)) done(false); };
  // The menu belongs to where it opened: if that scrolls away, the menu closes instead of pointing at the wrong row.
  const onScroll = e => { if (!m.contains(e.target)) done(false); };
  setTimeout(() => { document.addEventListener('mousedown', outside); addEventListener('scroll', onScroll, true); }, 0);
}
function modal(html, onMount) {
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.innerHTML = html;
  $('#overlay').appendChild(bg);
  const sheet = bg.querySelector('.modal');
  const phone = matchMedia('(max-width: 640px)').matches;
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    if (!phone || !sheet || matchMedia('(prefers-reduced-motion: reduce)').matches) return bg.remove();
    bg.classList.add('out'); sheet.style.transition = 'transform .24s cubic-bezier(.32,.72,0,1)'; sheet.style.transform = 'translateY(105%)';
    setTimeout(() => bg.remove(), 240);
  };
  if (phone && sheet) {
    // Grabber + swipe down to dismiss, like a native sheet.
    sheet.insertAdjacentHTML('afterbegin', '<div class="sheet-grab" aria-hidden="true"></div>');
    let y0 = null, t0 = 0, dy = 0;
    sheet.addEventListener('pointerdown', e => {
      if (e.button || sheet.scrollTop > 0 || !e.target.closest('.sheet-grab, .modal > h2, .rv-icon, .rv-sub, .bc-preview')) return;
      y0 = e.clientY; t0 = performance.now(); dy = 0; sheet.style.transition = 'none';
    });
    sheet.addEventListener('pointermove', e => {
      if (y0 === null) return;
      dy = Math.max(0, e.clientY - y0);
      if (dy > 4) sheet.setPointerCapture?.(e.pointerId);
      sheet.style.transform = `translateY(${dy}px)`; bg.style.setProperty('--dim', String(Math.max(0, 1 - dy / 400)));
    });
    const end = () => {
      if (y0 === null) return;
      const v = dy / Math.max(1, performance.now() - t0); y0 = null;
      if (dy > 110 || (dy > 30 && v > 0.6)) return close();
      sheet.style.transition = 'transform .3s cubic-bezier(.32,.72,0,1)'; sheet.style.transform = ''; bg.style.removeProperty('--dim');
    };
    sheet.addEventListener('pointerup', end); sheet.addEventListener('pointercancel', end);
  }
  bg.addEventListener('mousedown', e => { if (e.target === bg) close(); });
  bg.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  // Inline validation in Gemini's style (Material 3) instead of the browser's bubble: the field turns red,
  // a short message with an icon appears under it, and it clears as soon as you type.
  bg.querySelectorAll('form').forEach(f => { f.noValidate = true; });
  bg.addEventListener('submit', e => {
    const f = e.target; if (!(f instanceof HTMLFormElement)) return;
    const bad = [...f.elements].filter(el => el.willValidate && !el.checkValidity());
    if (!bad.length) return;
    e.preventDefault(); e.stopImmediatePropagation();
    bad.forEach(fieldError);
    bad[0].focus();
  }, true);
  bg.addEventListener('input', e => clearFieldError(e.target));
  onMount?.(bg, close);
  setTimeout(() => bg.querySelector('input,textarea')?.focus(), 30);
  return close;
}
const FIELD_MSG = { name: 'Give it a name', title: 'Give it a name', task: 'Describe what the room should do', url: 'Enter the server address', command: 'Enter the command', instruction: 'Say what to do', dir: 'Choose a folder' };
function fieldBox(el) { return el.closest('.rv-field, .field, .bc-folder, .gi-own') || el; }
function fieldError(el) {
  const box = fieldBox(el);
  box.classList.add('f-invalid'); el.setAttribute('aria-invalid', 'true');
  const msg = el.validity.typeMismatch ? 'That doesn\'t look right' : el.validity.tooShort ? 'That\'s too short' : (FIELD_MSG[el.name] || 'This can\'t be empty');
  let tip = box.nextElementSibling?.classList.contains('f-err') ? box.nextElementSibling : null;
  if (!tip) { tip = document.createElement('div'); tip.className = 'f-err'; tip.setAttribute('role', 'alert'); box.after(tip); }
  tip.id ||= 'ferr-' + Math.random().toString(36).slice(2, 8);
  el.setAttribute('aria-describedby', tip.id);
  tip.innerHTML = `${icon('alert', 15)}<span>${esc(msg)}</span>`;
  box.animate?.([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 220, easing: 'ease-out' });
}
function clearFieldError(el) {
  if (!el?.closest) return;
  const box = fieldBox(el);
  if (!box.classList.contains('f-invalid')) return;
  box.classList.remove('f-invalid'); el.removeAttribute('aria-invalid');
  if (box.nextElementSibling?.classList.contains('f-err')) box.nextElementSibling.remove();
}
// In-page confirmation (native confirm() is unavailable in some embeds).
function ask(text, okLabel = 'Delete') {
  return new Promise(resolve => {
    let done = false;
    // Revolut alert sheet: icon, centred title and line, white pill, dark pill.
    const close = modal(`<div class="modal rv-sheet rv-alert" role="alertdialog" aria-labelledby="rv-at" aria-describedby="rv-ad">
      <span class="rv-glyph" aria-hidden="true">${icon(/delete|remove|archive/i.test(okLabel) ? 'trash' : 'alert', 22)}</span>
      <h2 class="rv-title" id="rv-at">${esc(/delete/i.test(okLabel) ? 'Delete this?' : 'Are you sure?')}</h2>
      <p class="rv-sub" id="rv-ad">${esc(text)}</p>
      <div class="rv-actions"><button type="button" class="rv-btn primary" data-yes>${esc(okLabel)}</button><button type="button" class="rv-btn soft" data-no>Cancel</button></div></div>`, (bg, close) => {
      const finish = v => { if (done) return; done = true; close(); resolve(v); };
      bg.querySelector('[data-no]').onclick = () => finish(false);
      bg.querySelector('[data-yes]').onclick = () => finish(true);
      bg.addEventListener('mousedown', e => { if (e.target === bg) finish(false); });
      setTimeout(() => bg.querySelector('[data-yes]').focus(), 40);
    });
  });
}
function openExternal(url) {
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
}
function swatches(colors, sel, name) {
  return `<div class="swatches" data-swatches="${name}">${colors.map(c => `<button type="button" class="sw ${c === sel ? 'sel' : ''}" data-color="${c}" style="background:${catColor(c)[0]}"></button>`).join('')}</div>`;
}
function bindSwatches(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('.sw'); if (!b) return;
    b.parentElement.querySelectorAll('.sw').forEach(x => x.classList.toggle('sel', x === b));
  });
}
const swVal = (root, name) => root.querySelector(`[data-swatches="${name}"] .sw.sel`)?.dataset.color;

// Grok Bot's "Create New Bot": name it, pick a shape and colour for its picture, choose Create.
// Its job goes in your first message (docs.x.ai/grok-bot/bots), so role and model sit under More options.
const FACE_LIST = [['neutre', 'Calm'], ['heureux', 'Happy'], ['curieux', 'Curious'], ['attentif', 'Focused'], ['fier', 'Proud'], ['timide', 'Shy'], ['mefiant', 'Sceptical'], ['excite', 'Excited']];
const SHAPE_NAMES = { cercle: 'Circle', galet: 'Pebble', squircle: 'Squircle', capsule: 'Capsule', triangle: 'Triangle', hexagone: 'Hexagon', nuage: 'Cloud', goutte: 'Droplet' };
function agentModal(a) {
  const isNew = !a;
  const [shape0, face0] = a ? bloubLook(a) : [BLOUB_SHAPE_LIST[agents().length % 8], 'neutre'];
  const v = a || { name: '', role: '', instructions: '', model: 'sonnet', color: AGENT_COLORS[agents().length % AGENT_COLORS.length] };
  const pk = 'pv-' + Date.now().toString(36);
  const look = { shape: shape0, expression: face0, color: v.color };
  const tiny = (shape, face, key) => `<crew-bloub class="blb" key="${key}" state="idle" ink="${look.color}" shape="${shape}" expression="${face}" size="${Math.round(30 * 1.58)}" style="--s:30px"></crew-bloub>`;
  modal(`<form class="modal bot-create" autocomplete="off">
    <div class="bc-preview"><crew-bloub class="blb" key="${pk}" state="idle" ink="${look.color}" shape="${look.shape}" expression="${look.expression}" size="${Math.round(92 * 1.58)}" style="--s:92px"></crew-bloub></div>
    <h2>${isNew ? 'Create new member' : 'Edit ' + esc(v.name)}</h2>
    <input class="bc-name" name="name" value="${esc(v.name)}" placeholder="Name" maxlength="24" required aria-label="Name">
    <div class="bc-label">Shape</div>
    <div class="bc-pick" data-pick="shape">${BLOUB_SHAPE_LIST.map(sh => `<button type="button" class="bc-opt ${sh === look.shape ? 'on' : ''}" data-v="${sh}" title="${SHAPE_NAMES[sh]}" aria-label="${SHAPE_NAMES[sh]}">${tiny(sh, 'neutre', `${pk}-s-${sh}`)}</button>`).join('')}</div>
    <div class="bc-label">Colour</div>
    <div class="bc-pick colors" data-pick="color">${AGENT_COLORS.map(c => `<button type="button" class="bc-col ${c === look.color ? 'on' : ''}" data-v="${c}" style="--c:${c}" aria-label="Colour ${c}"></button>`).join('')}</div>
    <div class="bc-label">Face</div>
    <div class="bc-pick" data-pick="expression">${FACE_LIST.map(([e, n]) => `<button type="button" class="bc-opt ${e === look.expression ? 'on' : ''}" data-v="${e}" title="${n}" aria-label="${n}">${tiny(look.shape, e, `${pk}-e-${e}`)}</button>`).join('')}</div>
    <details class="bc-more" ${!isNew && (v.role || v.instructions) ? '' : ''}><summary>${icon('chevronRight', 15, 'chev')}More options</summary>
      <div class="field"><label for="bc-model">Model</label><select id="bc-model" name="model">${MODELS.map(([m, l]) => `<option value="${m}" ${v.model === m ? 'selected' : ''}>${l}</option>`).join('')}${MODELS.some(m => m[0] === v.model) ? '' : `<option value="${esc(v.model)}" selected>${esc(v.model)}</option>`}</select></div>
      <div class="field"><label for="bc-role">Job</label><textarea id="bc-role" name="role" rows="2" placeholder="Leave empty and tell them in your first message">${esc(v.role)}</textarea></div>
      <div class="field"><label for="bc-ins">Instructions</label><textarea id="bc-ins" name="instructions" rows="2" placeholder="Always run the tests before saying something is done.">${esc(v.instructions || '')}</textarea></div>
    </details>
    ${isNew ? `<p class="bc-note">Next, give them their job, sources and limits in your first message.</p>` : ''}
    <div class="form-err" id="ferr"></div>
    <div class="actions">${isNew ? '' : `<button type="button" class="btn danger" data-del>Remove</button><button type="button" class="btn" data-reset title="Start fresh sessions">Reset sessions</button>`}<button type="button" class="btn" data-cancel>Cancel</button><button class="btn primary">${isNew ? 'Create' : 'Save'}</button></div>
  </form>`, (bg, close) => {
    const f = bg.querySelector('form');
    const prev = bg.querySelector(`.bc-preview crew-bloub`);
    const paint = () => {
      prev.setAttribute('ink', look.color); prev.setAttribute('shape', look.shape); prev.setAttribute('expression', look.expression);
      bg.querySelectorAll('.bc-opt crew-bloub').forEach(el => el.setAttribute('ink', look.color));
      bg.querySelectorAll('[data-pick="expression"] crew-bloub').forEach(el => el.setAttribute('shape', look.shape));
    };
    bg.addEventListener('click', e => {
      const o = e.target.closest('[data-pick] > button'); if (!o) return;
      const key = o.parentElement.dataset.pick;
      look[key] = o.dataset.v;
      o.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === o));
      paint();
      if (key !== 'color') { prev.setAttribute('state', 'wink'); setTimeout(() => prev.setAttribute('state', 'idle'), 1100); }
    });
    f.querySelector('[data-cancel]').onclick = close;
    f.querySelector('[data-del]')?.addEventListener('click', async () => {
      if (!(await ask(`Remove ${v.name}? Their sessions stay on disk but they leave this workspace.`, 'Remove'))) return;
      try { await api('DELETE', `/api/agents/${v.id}`); close(); } catch (e) { $('#ferr').textContent = e.message; }
    });
    f.querySelector('[data-reset]')?.addEventListener('click', async () => { await api('POST', `/api/agents/${v.id}/reset`); toast(`${v.name} will start fresh sessions`); });
    f.onsubmit = async e => {
      e.preventDefault();
      const body = { ...Object.fromEntries(new FormData(f)), color: look.color, shape: look.shape, expression: look.expression };
      try {
        if (isNew) { const na = await api('POST', '/api/agents', { ...body, wsId: W().id }); close(); await refreshState(); openDM(na.id); }
        else { await api('PATCH', `/api/agents/${v.id}`, body); close(); }
      } catch (err) { $('#ferr').textContent = err.message; }
    };
  });
}
function channelModal(catId, ch) {
  const w = W();
  const isNew = !ch;
  modal(`<form class="modal"><h2>${isNew ? 'New channel' : 'Edit #' + esc(ch.name)}</h2>
    <div class="sub">Channels are shared rooms. Each member keeps its own Claude session per channel.</div>
    <div class="field"><label>Name</label><input name="name" value="${esc(ch?.name || '')}" placeholder="calendar-sync" required maxlength="60"></div>
    <div class="field"><label>Icon</label><input type="hidden" name="icon" value="${esc(ch?.icon || '')}">
      <div class="ic-pick" role="radiogroup" aria-label="Channel icon">
        <button type="button" class="ic-opt auto ${ch?.icon ? '' : 'on'}" data-icv="" role="radio" aria-checked="${!ch?.icon}" title="Match the name">${icon(guessChanIcon(ch?.name), 20)}<span>Auto</span></button>
        ${CHAN_ICONS.map(([n, l]) => `<button type="button" class="ic-opt ${ch?.icon === n ? 'on' : ''}" data-icv="${n}" role="radio" aria-checked="${ch?.icon === n}" title="${l}" aria-label="${l}">${icon(n, 20)}</button>`).join('')}
      </div></div>
    <div class="row"><div class="field"><label>Category</label><select name="catId">${w.categories.map(c => `<option value="${c.id}" ${(ch?.catId || catId) === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
    <div class="field"><label>Default member</label><select name="agentId">${agents().map(a => `<option value="${a.id}" ${(ch?.agentId) === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div></div>
    <div class="form-err" id="ferr"></div>
    <div class="actions">${isNew ? '' : '<button type="button" class="btn danger" data-del>Delete channel</button>'}<button type="button" class="btn" data-cancel>Cancel</button><button class="btn primary">${isNew ? 'Create' : 'Save'}</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form');
    const icIn = f.querySelector('[name=icon]'), autoBtn = f.querySelector('.ic-opt.auto');
    f.querySelector('.ic-pick').addEventListener('click', e => {
      const o = e.target.closest('.ic-opt'); if (!o) return;
      icIn.value = o.dataset.icv;
      f.querySelectorAll('.ic-opt').forEach(b => { b.classList.toggle('on', b === o); b.setAttribute('aria-checked', b === o); });
    });
    f.querySelector('[name=name]').addEventListener('input', e => { autoBtn.querySelector('svg').outerHTML = icon(guessChanIcon(e.target.value), 20); });
    f.querySelector('[data-cancel]').onclick = close;
    f.querySelector('[data-del]')?.addEventListener('click', async () => { if (await ask(`Delete #${ch.name} and its history?`)) { await api('DELETE', `/api/channels/${ch.id}`); close(); } });
    f.onsubmit = async e => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(f));
      try {
        if (isNew) { const c = await api('POST', '/api/channels', { ...body, wsId: w.id }); close(); S.chan[w.id] = c.id; setView('chat'); }
        else { await api('PATCH', `/api/channels/${ch.id}`, body); close(); }
      } catch (err) { $('#ferr').textContent = err.message; }
    };
  });
}
function categoryModal(cat) {
  const isNew = !cat;
  modal(`<form class="modal"><h2>${isNew ? 'New category' : 'Edit category'}</h2>
    <div class="field"><label>Name</label><input name="name" value="${esc(cat?.name || '')}" placeholder="Engineering" required></div>
    <div class="field"><label>Colour</label>${swatches(Object.keys(CAT), cat?.color || Object.keys(CAT)[W().categories.length % 9], 'color')}</div>
    <div class="actions">${isNew ? '' : '<button type="button" class="btn danger" data-del>Delete</button>'}<button type="button" class="btn" data-cancel>Cancel</button><button class="btn primary">${isNew ? 'Create' : 'Save'}</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form'); bindSwatches(f);
    f.querySelector('[data-cancel]').onclick = close;
    f.querySelector('[data-del]')?.addEventListener('click', async () => { if (await ask(`Delete ${cat.name}? Its channels move to another category.`)) { await api('DELETE', `/api/categories/${cat.id}`); close(); } });
    f.onsubmit = async e => {
      e.preventDefault();
      const body = { name: new FormData(f).get('name'), color: swVal(f, 'color') };
      if (isNew) await api('POST', '/api/categories', { ...body, wsId: W().id }); else await api('PATCH', `/api/categories/${cat.id}`, body);
      close();
    };
  });
}
function workspaceModal(w) {
  const isNew = !w;
  const home = D().meta.home;
  let color = w?.color || WS_COLORS[D().workspaces.length % WS_COLORS.length];
  const ini = n => { const p = String(n || '').trim().split(/\s+/); return ((p.length > 1 ? p[0][0] + p[1][0] : (p[0] || '').slice(0, 2)) || '··').replace(/^./, c => c.toUpperCase()); };
  // Revolut-style sheet: icon top-left, big left-aligned title, filled fields with floating
  // labels, colour row, full-width white pill. No borders, no shadows.
  modal(`<form class="modal rv-sheet" autocomplete="off">
    <span class="ws-tile rv-icon" id="ws-prev" style="--c:${color}" aria-hidden="true">${w?.name ? esc(ini(w.name)) : icon('folder', 24)}</span>
    <h2 class="rv-title">${isNew ? 'New workspace' : 'Workspace settings'}</h2>
    <p class="rv-sub">A folder on your computer. Every member works inside it.</p>
    <label class="rv-field"><input name="name" value="${esc(w?.name || '')}" placeholder=" " maxlength="40" required><span>Name</span></label>
    <label class="rv-field"><input name="dir" class="mono" value="${esc(w ? tilde(w.dir) : '')}" placeholder=" " spellcheck="false" autocapitalize="off"><span>Folder</span></label>
    <p class="rv-hint">Created if it doesn't exist.</p>
    <div class="rv-label">Colour</div>
    <div class="bc-pick colors rv-colors" data-pick="color">${WS_COLORS.map(c => `<button type="button" class="bc-col ${c === color ? 'on' : ''}" data-v="${c}" style="--c:${c}" aria-label="Colour ${c}" aria-pressed="${c === color}"></button>`).join('')}</div>
    <div class="rv-actions"><button class="rv-btn primary">${isNew ? 'Create workspace' : 'Save'}</button><button type="button" class="rv-btn soft" data-cancel>Cancel</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form');
    const nameIn = f.querySelector('[name=name]'), dirIn = f.querySelector('[name=dir]'), tile = bg.querySelector('#ws-prev');
    nameIn.addEventListener('input', () => { if (nameIn.value.trim()) tile.textContent = ini(nameIn.value); else tile.innerHTML = icon('folder', 24); if (isNew && !dirIn.dataset.touched) dirIn.value = nameIn.value.trim() ? '~/' + (nameIn.value.normalize('NFC').replace(/[^\p{L}\p{N}._ -]+/gu, '').trim().replace(/\s+/g, '-') || 'workspace') : ''; });
    dirIn.addEventListener('input', () => dirIn.dataset.touched = 1);
    bg.addEventListener('click', e => { const o = e.target.closest('[data-pick] > button'); if (!o) return; color = o.dataset.v; o.parentElement.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === o); b.setAttribute('aria-pressed', b === o); }); tile.style.setProperty('--c', color); });
    f.querySelector('[data-cancel]').onclick = close;
    f.onsubmit = async e => {
      e.preventDefault();
      const body = { name: nameIn.value, dir: dirIn.value, color };
      if (body.dir?.startsWith('~')) body.dir = home + body.dir.slice(1);
      if (!body.dir) delete body.dir;
      if (isNew) { await api('POST', '/api/workspaces', body); setView('chat'); } else await api('PATCH', `/api/workspaces/${w.id}`, body);
      close();
    };
  });
}
function userModal() {
  const u = D().user;
  modal(`<form class="modal"><h2>Your profile</h2>
    <div class="field"><label>Display name</label><input name="name" value="${esc(u.name)}"></div>
    <div class="field"><label>Status</label><select name="status">${['Online', 'Idle', 'Do not disturb'].map(s => `<option ${s === u.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
    <div class="field"><label id="ts-l">Text size</label><div class="ts-seg" role="radiogroup" aria-labelledby="ts-l">${TEXT_SIZES.map(([px, n]) => `<button type="button" role="radio" data-ts="${px}" aria-checked="${px === S.textSize}" style="font-size:${px}px">${n}<span>${px}</span></button>`).join('')}</div></div>
    <div class="sub" style="margin-top:8px">${D().meta.demo ? 'Demo mode: Claude Code CLI not found.' : `Claude Code ${esc(D().meta.claudeVersion)} · sessions run on this machine.`}</div>
    <div class="phone-link" id="phonelink"></div>
    <div class="actions"><button type="button" class="btn" data-cancel>Cancel</button><button class="btn primary">Save</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form');
    f.querySelector('[data-cancel]').onclick = close;
    f.querySelectorAll('[data-ts]').forEach(b => b.onclick = () => setTextSize(+b.dataset.ts));
    f.onsubmit = async e => { e.preventDefault(); await api('PATCH', '/api/user', Object.fromEntries(new FormData(f))); close(); };
    // Open on your phone: the private access link, when Crew is reachable from other devices.
    api('GET', '/api/access').then(a => {
      const box = bg.querySelector('#phonelink'); if (!box || D().meta.preview) return;
      box.innerHTML = a.links?.length
        ? `<b>Open on your phone</b><span>Private link. Anyone with it can use Crew, so don't share it.</span>${a.links.map(l => `<div class="pl-row"><code>${esc(l.replace(/key=.*/, 'key=•••'))}</code><button type="button" class="btn" data-copy-link="${esc(l)}">Copy</button></div>`).join('')}`
        : `<b>Open on your phone</b><span>Crew only answers on this computer now. Start it with <code>HOST=0.0.0.0 npm start</code> on your home Wi-Fi (or use Tailscale) and a private link appears here.</span>`;
      box.querySelectorAll('[data-copy-link]').forEach(b2 => b2.onclick = () => { copyText(b2.dataset.copyLink); });
    }).catch(() => { });
  });
}
function renameThreadModal(t) {
  modal(`<form class="modal"><h2>Rename thread</h2><div class="field"><input name="title" value="${esc(t.title)}" maxlength="60"></div>
    <div class="actions"><button type="button" class="btn" data-cancel>Cancel</button><button class="btn primary">Save</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form');
    f.querySelector('[data-cancel]').onclick = close;
    f.onsubmit = async e => { e.preventDefault(); await api('PATCH', `/api/threads/${t.id}`, { title: new FormData(f).get('title') }); close(); };
  });
}
function switcher() {
  const items = [];
  for (const w of D().workspaces) {
    for (const c of w.channels) {
      const cat = w.categories.find(k => k.id === c.catId);
      items.push({ wsId: w.id, c, label: c.dmAgentId ? '@' + (agentById(c.dmAgentId)?.name || c.name) : '#' + c.name, sub: `${w.name}${cat ? ' · ' + cat.name : ''}`, ic: chanIcon(c) });
    }
    for (const a of D().agents.filter(a => a.wsId === w.id)) if (!w.channels.some(c => c.dmAgentId === a.id)) items.push({ wsId: w.id, agent: a, label: '@' + a.name, sub: w.name + ' · member', ic: 'bot' });
  }
  modal(`<div class="modal switcher"><input placeholder="Jump to a channel or member…" id="swq"><div class="list" id="swl"></div></div>`, (bg, close) => {
    const q = $('#swq', bg); let sel = 0;
    const filtered = () => items.filter(i => fhas(i.label + ' ' + i.sub, q.value.replace(/^[#@]/, ''))).slice(0, 40);
    const draw = () => {
      const f = filtered(); sel = Math.min(sel, Math.max(f.length - 1, 0));
      $('#swl', bg).innerHTML = f.map((i, k) => `<button class="mi ${k === sel ? 'sel' : ''}" data-k="${k}">${icon(i.ic, 16)}${esc(i.label)}<span class="sub">${esc(i.sub)}</span></button>`).join('') || '<div class="muted-note">No matches</div>';
    };
    const go = async i => {
      close();
      if (!i) return;
      if (i.wsId !== W().id) await switchWs(i.wsId);
      if (i.agent) return openDM(i.agent.id);
      S.chan[i.wsId] = i.c.id; setView('chat');
    };
    q.addEventListener('input', () => { sel = 0; draw(); });
    q.addEventListener('keydown', e => {
      const f = filtered();
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % f.length; draw(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + f.length) % f.length; draw(); }
      if (e.key === 'Enter') go(f[sel]);
    });
    $('#swl', bg).addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) go(filtered()[+b.dataset.k]); });
    draw();
  });
}

// ---------------------------------------------------------------- folder picker
// Browse this computer's folders (recent ones and workspace folders first), or type a path.
// Resolves to the chosen path ("~/projects/app"), or null when cancelled.
function pickFolder({ title = 'Choose a folder', start, action = 'Use this folder' } = {}) {
  return new Promise(resolve => {
    let done = false, cur = start || '~', first = null;
    modal(`<div class="modal fp" role="dialog" aria-labelledby="fp-t">
      <h2 id="fp-t">${esc(title)}</h2>
      <p class="fp-sub">Claude Code works inside this folder.</p>
      <form class="fp-path"><input name="p" class="mono" dir="ltr" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Folder path"><button type="submit" class="icon-btn" title="Go" aria-label="Go">${icon('enter', 17)}</button></form>
      <div class="fp-bar"><button class="fp-up" data-fp="up">${icon('back', 16)}<span>Up</span></button><span class="fp-where" dir="ltr"></span><button class="fp-new" data-fp="new">${icon('folderPlus', 16)}<span>New folder</span></button></div>
      <div class="fp-list" role="listbox" aria-label="Folders"></div>
      <div class="fp-actions"><button class="btn" data-fp="cancel">Cancel</button><button class="btn primary" data-fp="use">${esc(action)}</button></div>
    </div>`, (bg, close) => {
      const finish = v => { if (done) return; done = true; close(); resolve(v); };
      const list = $('.fp-list', bg), inp = bg.querySelector('[name=p]'), where = $('.fp-where', bg), up = $('.fp-up', bg), useBtn = bg.querySelector('[data-fp="use"]');
      let data = null;
      const load = async p => {
        list.innerHTML = '<div class="muted-note">Loading…</div>';
        data = await api('GET', '/api/dirs?path=' + encodeURIComponent(p)).catch(e => ({ path: p, dirs: [], error: e.message }));
        cur = data.path; first ??= cur; inp.value = cur; if (action === 'Use this folder') useBtn.textContent = 'Use ' + (folderName(cur) === '~' ? 'Home' : folderName(cur)); where.textContent = folderName(cur) || cur; up.disabled = !data.parent;
        const row = (path, name, sub, ic = 'folder') => `<button class="fp-row" data-fp-go="${esc(path)}" role="option">${icon(ic, 19)}<span class="fp-n" dir="auto">${esc(name)}</span>${sub ? `<span class="fp-s" dir="ltr">${esc(sub)}</span>` : ''}${icon('chevronRight', 15)}</button>`;
        // Where you opened it, and your home folder, also list your recent and workspace folders and Home.
        // Few choices decide fastest (Hick's law): at most 4 recent and workspace folders, then this folder's own.
        const quick = [...new Set([...(data.recent || []), ...(data.workspaces || []), data.home || '~'])].filter(d => d !== cur).slice(0, 4);
        const showQuick = quick.length && (cur === first || cur === data.home);
        list.innerHTML = (showQuick ? `<div class="fp-l">Recent and workspace folders</div>` + quick.map(d => d === (data.home || '~') ? row(d, 'Home', d, 'home') : row(d, folderName(d), d.replace(/\/[^/]*$/, '') || '/', 'o-clock')).join('') + `<div class="fp-l">In ${esc(folderName(cur) || cur)}</div>` : '')
          + (data.error ? `<div class="muted-note">${esc(data.error)}</div>` : '')
          + (data.dirs || []).map(d => row((cur.replace(/\/$/, '')) + '/' + d.name, d.name, d.project ? 'project' : '')).join('')
          + (!data.error && !(data.dirs || []).length ? '<div class="muted-note">No folders inside. You can use this one, or make a new folder.</div>' : '');
      };
      list.addEventListener('click', e => { const b = e.target.closest('[data-fp-go]'); if (b) load(b.dataset.fpGo); });
      bg.querySelector('.fp-path').addEventListener('submit', e => { e.preventDefault(); if (inp.value.trim()) load(inp.value.trim()); });
      bg.addEventListener('click', async e => {
        const k = e.target.closest('[data-fp]')?.dataset.fp; if (!k) return;
        if (k === 'cancel') return finish(null);
        if (k === 'use') return finish(cur);
        if (k === 'up' && data?.parent) return load(data.parent);
        if (k === 'new') {
          const name = await promptText('New folder', 'Folder name', '');
          if (!name) return;
          try { const r = await api('POST', '/api/dirs', { path: cur, name }); await load(r.path); } catch (err) { toast(err.message); }
        }
      });
      bg.addEventListener('mousedown', e => { if (e.target === bg) finish(null); });
      bg.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); finish(null); } });
      load(cur);
    });
  });
}
// Choose a folder: on the computer Crew runs on, its own folder window (File Explorer, Finder…), as in
// Claude Code's desktop app. On a phone, or where there is no such window, Crew's own picker.
const nativeFolders = () => D().meta.nativeFolders && !S.noNativeFolders && !isPhone() && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
async function chooseFolder(opts = {}) {
  if (!nativeFolders()) return pickFolder(opts);
  const note = setTimeout(() => toast('Choose a folder in the window that opened on your computer'), 900);
  try {
    const r = await api('POST', '/api/dirs/native', { title: opts.title, start: opts.start || '~' });
    if (r.path) return r.path;
    if (r.cancelled) return null;
    S.noNativeFolders = true;   // no folder window here after all: use Crew's picker from now on
    return pickFolder(opts);
  } catch (e) { toast(e.message); return null; }
  finally { clearTimeout(note); }
}
// Where a new chat starts: one big "Browse folders…" button (File Explorer on the computer Crew runs on,
// Crew's own picker elsewhere), up to 4 recent folders with the current one picked, and a path box behind
// a small link. Resolves to the chosen path, or null.
function folderSheet({ title = 'New chat', start, action = 'Start' } = {}) {
  return new Promise(resolve => {
    let done = false, sel = start || '~', typing = false, rec = [];
    const native = nativeFolders();
    modal(`<div class="modal fs" role="dialog" aria-labelledby="fs-t">
      <h2 id="fs-t">${esc(title)}</h2>
      <p class="fp-sub">Pick the folder Claude Code works in.</p>
      <button class="fs-browse" data-fs="browse">
        <span class="fs-bi">${icon('folder', 30)}</span>
        <span class="fs-bt"><b>Browse folders…</b><span>${native ? 'Opens File Explorer' : 'Any folder on the computer Crew runs on'}</span></span>
        ${icon('chevronRight', 20)}
      </button>
      <div class="fs-l">Recent</div>
      <div class="fs-rec" role="radiogroup" aria-label="Recent folders"></div>
      <button class="fs-type" data-fs="type">${icon('code', 15)}<span>Type a path</span></button>
      <form class="fp-path fs-path" hidden><input name="p" class="mono" dir="ltr" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Folder path" placeholder="~/projects/my-app"><button type="submit" class="icon-btn" title="Use this path" aria-label="Use this path">${icon('enter', 17)}</button></form>
      <div class="fp-actions"><button class="btn" data-fs="cancel">Cancel</button><button class="btn primary" data-fs="go"></button></div>
    </div>`, (bg, close) => {
      const finish = v => { if (done) return; done = true; close(); resolve(v); };
      const recEl = $('.fs-rec', bg), go = bg.querySelector('[data-fs="go"]'), form = $('.fs-path', bg);
      const draw = () => {
        const list = [sel, ...rec.filter(d => d !== sel)].slice(0, 4);
        recEl.innerHTML = list.map(d => `<button class="fs-row" role="radio" aria-checked="${d === sel}" data-fs-pick="${esc(d)}">${icon(d === sel ? 'check' : 'folder', 17)}<span class="fp-n" dir="auto">${esc(folderName(d) === '~' ? 'Home' : folderName(d))}</span><span class="fp-s" dir="ltr">${esc(d)}</span></button>`).join('');
        go.textContent = `${action} in ${folderName(sel) === '~' ? 'Home' : folderName(sel)}`;
      };
      api('GET', '/api/dirs?path=' + encodeURIComponent(sel)).then(d => { rec = [...new Set([...(d.recent || []), ...(d.workspaces || [])])]; draw(); }).catch(() => { });
      draw(); setTimeout(() => bg.querySelector('[data-fs="browse"]')?.focus(), 40);
      recEl.addEventListener('click', e => { const b = e.target.closest('[data-fs-pick]'); if (b) { sel = b.dataset.fsPick; draw(); } });
      recEl.addEventListener('dblclick', e => { const b = e.target.closest('[data-fs-pick]'); if (b) finish(b.dataset.fsPick); });
      form.addEventListener('submit', async e => {
        e.preventDefault(); const v = form.p.value.trim(); if (!v) return;
        const r = await api('GET', '/api/dirs?path=' + encodeURIComponent(v)).catch(err => ({ error: err.message }));
        if (r.error) return toast(r.error);
        finish(r.path || v);
      });
      bg.addEventListener('click', async e => {
        const k = e.target.closest('[data-fs]')?.dataset.fs; if (!k) return;
        if (k === 'cancel') return finish(null);
        if (k === 'go') return finish(sel);
        if (k === 'type') { typing = !typing; form.hidden = !typing; if (typing) { form.p.value = sel; form.p.focus(); form.p.select(); } return; }
        if (k === 'browse') {
          // Browsing picks the folder and starts: no second click needed.
          bg.style.visibility = native ? 'hidden' : ''; 
          const d = await chooseFolder({ title, start: sel, action: `${action} here` });
          bg.style.visibility = '';
          if (d) finish(d);
        }
      });
      bg.addEventListener('mousedown', e => { if (e.target === bg) finish(null); });
      bg.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) { e.stopPropagation(); finish(null); } });
    });
  });
}
// A one-line text question in a small sheet. Resolves to the text, or null.
function promptText(title, label, value = '') {
  return new Promise(resolve => {
    let done = false;
    modal(`<div class="modal pt-sheet" role="dialog" aria-labelledby="pt-t"><h2 id="pt-t">${esc(title)}</h2>
      <form><input name="v" dir="auto" autocomplete="off" aria-label="${esc(label)}" placeholder="${esc(label)}" value="${esc(value)}">
      <div class="fp-actions"><button type="button" class="btn" data-no>Cancel</button><button class="btn primary">OK</button></div></form></div>`, (bg, close) => {
      const finish = v => { if (done) return; done = true; close(); resolve(v); };
      const f = bg.querySelector('form'); setTimeout(() => f.v.focus(), 40);
      f.addEventListener('submit', e => { e.preventDefault(); finish(f.v.value.trim() || null); });
      bg.querySelector('[data-no]').onclick = () => finish(null);
      bg.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); finish(null); } });
    });
  });
}
// The folder chip: which folder this chat's Claude Code sessions work in.
function chatDirChip(t) {
  const d = chatDir(t);
  return `<button class="gpick dir-chip ${t.dir ? 'own' : ''}" data-act="chat-dir" title="Claude Code works in ${esc(tilde(d))}${t.dir ? '' : ' (the workspace folder)'}">${icon('folder', 14)}<span dir="auto">${esc(folderName(tilde(d)))}</span></button>`;
}
async function changeChatDir(t) {
  const dir = await chooseFolder({ title: 'Folder for this chat', start: tilde(chatDir(t)) });
  if (dir) await setChatDir(t, dir);
}
async function setChatDir(t, dir) {
  const has = (S.messages[t.id] || []).some(m => m.role === 'agent');
  if (has && !(await ask('Members in this chat start new Claude Code sessions in the new folder (Claude Code keeps a session in one folder). They still see this chat\'s messages.', 'Change folder'))) return;
  try { await api('PATCH', `/api/threads/${t.id}`, { dir }); await refreshState(); renderMain(); if (S.panel.files) renderPanel(); toast(dir ? 'This chat now works in ' + folderName(dir) : 'Back to the workspace folder'); }
  catch (e) { toast(e.message); }
}
// A new chat (tab) that starts fresh Claude Code sessions in a folder you pick.
async function newThreadIn(dir) {
  dir ||= await folderSheet({ title: 'New chat in a folder', start: tilde(chatDir(curThread())), action: 'Start chat' });
  if (!dir) return;
  const c = curChannel();
  try {
    const t = await api('POST', `/api/channels/${c.id}/threads`, { title: folderName(dir), dir, fresh: true });
    await refreshState(); S.thread[c.id] = t.id; persist(); if (S.view !== 'chat') setView('chat'); else renderMain();
  } catch (e) { toast(e.message); }
}

// ---------------------------------------------------------------- launch
// One click: 3 or 5 fresh Claude Code sessions in one folder, side by side in Grid, ready for you.
function launchSheet() {
  const c = curChannel(); if (!c) return;
  const pickA = agentById(c.dmAgentId) || agentById(S.asker?.[c.id]) || agentById(c.agentId) || agents()[0];
  let n = store.get('launchN', 3), aId = pickA?.id, dir = tilde(chatDir(curThread()));
  modal(`<div class="modal ln" role="dialog" aria-labelledby="ln-t">
    <h2 id="ln-t">Launch sessions</h2>
    <p class="fp-sub">Pick the folder, then how many. The sessions open side by side in Grid, each ready for its own message.</p>
    <div class="ln-l">1 · Folder</div>
    <button class="ln-dir" data-ln="dir"><span class="gfo-i">${icon('folder', 24)}</span><span class="ln-dt"><b class="ln-dn" dir="auto"></b><span class="ln-dp" dir="ltr"></span></span><span class="ln-ch">Change</span></button>
    <div class="ln-l">2 · How many</div>
    <div class="ln-n" role="radiogroup" aria-label="How many sessions">${[2, 3, 4, 5].map(k => `<button role="radio" data-ln-n="${k}">${k}</button>`).join('')}</div>
    <div class="ln-l">3 · Member</div>
    <div class="ln-a">${agents().map(a => `<button data-ln-a="${a.id}" title="${esc(a.role || '')}">${bloub(a, 22, { key: 'ln:' + a.id })}<span>${esc(a.name)}</span></button>`).join('')}</div>
    <div class="fp-actions"><button class="btn" data-ln="cancel">Cancel</button><button class="btn primary" data-ln="go"></button></div>
  </div>`, (bg, close) => {
    const draw = () => {
      bg.querySelectorAll('[data-ln-n]').forEach(b => { const on = +b.dataset.lnN === n; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
      bg.querySelectorAll('[data-ln-a]').forEach(b => b.classList.toggle('on', b.dataset.lnA === aId));
      $('.ln-dn', bg).textContent = folderName(dir); $('.ln-dp', bg).textContent = dir;
      $('[data-ln="go"]', bg).textContent = `Launch ${n}`;
    };
    bg.addEventListener('click', async e => {
      const t = e.target;
      const nb = t.closest('[data-ln-n]'); if (nb) { n = +nb.dataset.lnN; store.set('launchN', n); return draw(); }
      const ab = t.closest('[data-ln-a]'); if (ab) { aId = ab.dataset.lnA; return draw(); }
      const k = t.closest('[data-ln]')?.dataset.ln;
      if (k === 'cancel') return close();
      if (k === 'dir') { const d = await chooseFolder({ title: 'Folder for the sessions', start: dir }); if (d) { dir = d; draw(); } return; }
      if (k === 'go') {
        const go = $('[data-ln="go"]', bg); go.disabled = true; go.textContent = 'Launching…';
        try {
          const r = await api('POST', `/api/channels/${c.id}/launch`, { count: n, agentId: aId, dir });
          await refreshState(); close();
          const g = G(); g.panes = []; g.max = null; g.rowW = []; saveGrid();
          for (const th of r.threads) { S.messages[th.id] = []; g.panes.push({ id: uid(), threadId: th.id, agentId: r.agentId, w: 1 }); }
          saveGrid(); S.gridFocus = g.panes[0]?.id;
          if (S.view === 'grid') renderMain(); else setView('grid');
          toast(`${n} sessions ready in ${folderName(dir)}`);
          setTimeout(() => S.gridEls?.get(S.gridFocus)?.querySelector('.gp-comp textarea')?.focus(), 350);
        } catch (err) { toast(err.message); go.disabled = false; draw(); }
      }
    });
    draw();
  });
}

// ---------------------------------------------------------------- navigation
function setView(v) {
  S.view = v; persist();
  if (isPhone()) { if (v === 'chat') S.m.tab = 'home'; S.m.inChat = true; S.m.sub = null; applyPhone(); }
  $('#app').classList.remove('mobile-nav');
  renderRail(); renderSidebar(); renderMain();
  if (S.panel.members) renderMembers();
}
function selectChannel(id) {
  if (S.roomChat) delete S.roomChat[id];   // a work room opens on the room screen
  S.chan[W().id] = id; S.view = 'chat'; persist();
  setView('chat');
}
async function switchWs(id) {
  D().activeWs = id;
  await api('POST', '/api/active', { wsId: id });
  S.files = { path: '', file: null };
  renderAll(); loadTerminal();
}
async function openDM(agentId) {
  const c = await api('POST', '/api/dm', { agentId });
  await refreshState();
  selectChannel(c.id);
}
// The + next to the tabs: choose where the new chat works first (the current folder is already picked).
async function newChatSheet() {
  const cur = curThread(), from = tilde(chatDir(cur));
  const dir = await folderSheet({ title: 'New chat', start: from, action: 'Start chat' });
  if (!dir) return;
  if (dir === from) return newThread();   // same folder: a thread that keeps this chat's context
  return newThreadIn(dir);               // another folder: fresh Claude Code sessions there
}
async function newThread() {
  const c = curChannel();
  const n = c.threads.filter(t => !t.main).length;
  const own = curThread()?.dir;   // a new tab stays in the folder of the chat you were in
  const t = await api('POST', `/api/channels/${c.id}/threads`, { title: n ? `New thread ${n + 1}` : 'New thread', ...(own ? { dir: own } : {}) });
  await refreshState();
  S.thread[c.id] = t.id; persist();
  renderMain();
}
async function refreshState() { S.data = await api('GET', '/api/state'); }
function renderAll() {
  renderRail(); renderSidebar(); renderUserbar(); renderMain(); renderPanel(); applyPhone();
}

// ---------------------------------------------------------------- events
// ---------------------------------------------------------------- touch feedback
// Gemini's ripple (measured on gemini.google.com): a circle from the touch point that covers the
// control in 225ms, then fades in 150ms once the finger lifts and the grow is done.
const RIPPLE_ON = 'button, a[href], [role="button"], [role="tab"], [data-act], [data-chan], [data-hint], [data-job], summary, .chan, .m-row, .n-row, .y-item, .h-row, .sheet-item, .mtb';
const RIPPLE_GROW = 225, RIPPLE_FADE = 150;
const ripples = new Map();
function rippleStart(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const el = e.target.closest(RIPPLE_ON);
  if (!el || el.disabled || el.closest('[data-no-ripple], .gbox textarea') || el.matches('input, textarea, select')) return;
  const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
  const cs = getComputedStyle(el);
  if (cs.position === 'static') el.style.position = 'relative';
  if (cs.isolation !== 'isolate') el.style.isolation = 'isolate';
  let box = el.querySelector(':scope > .rpl-box');
  if (!box) { box = document.createElement('span'); box.className = 'rpl-box'; box.setAttribute('aria-hidden', 'true'); el.prepend(box); }
  const x = e.clientX - r.left, y = e.clientY - r.top;
  const x0 = e.clientX, y0 = e.clientY;
  const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
  const dot = document.createElement('span');
  dot.className = 'rpl';
  dot.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px`;
  box.appendChild(dot);
  const ease = 'cubic-bezier(0, 0, .2, 1)';
  if (dot.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) dot.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: RIPPLE_GROW, easing: ease, fill: 'forwards' });
  else dot.style.transform = 'scale(1)';
  ripples.set(e.pointerId, { dot, t: performance.now(), x0, y0 });
}
// On touch, wait briefly (as Android does) so a scroll never leaves a ripple behind.
const pendingTouch = new Map();
function rippleDown(e) {
  if (e.pointerType !== 'touch') return rippleStart(e);
  const id = setTimeout(() => { pendingTouch.delete(e.pointerId); rippleStart(e); }, 70);
  pendingTouch.set(e.pointerId, { id, x: e.clientX, y: e.clientY, e });
}
function rippleMove(e) {
  const p = pendingTouch.get(e.pointerId);
  if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) { clearTimeout(p.id); pendingTouch.delete(e.pointerId); }
  const rp = ripples.get(e.pointerId);
  if (rp && rp.x0 !== undefined && Math.hypot(e.clientX - rp.x0, e.clientY - rp.y0) > 12) rippleEnd(e);
}
function rippleUp(e) {
  const p = pendingTouch.get(e.pointerId);
  if (p) { clearTimeout(p.id); pendingTouch.delete(e.pointerId); if (e.type === 'pointerup') { rippleStart(p.e); rippleEnd(e); } return; }
  rippleEnd(e);
}
function rippleEnd(e) {
  const rp = ripples.get(e.pointerId); if (!rp) return;
  ripples.delete(e.pointerId);
  const wait = Math.max(0, RIPPLE_GROW - (performance.now() - rp.t));
  setTimeout(() => { const a = rp.dot.animate?.([{ opacity: .1 }, { opacity: 0 }], { duration: RIPPLE_FADE, easing: 'ease', fill: 'forwards' }); if (a) a.onfinish = () => rp.dot.remove(); else rp.dot.remove(); }, wait);
}
document.addEventListener('pointerdown', rippleDown, { passive: true, capture: true });
// Prefetch: start loading a chat's messages on press, before the tap completes.
document.addEventListener('pointerdown', e => {
  const row = e.target.closest?.('[data-chan-id], [data-room-agent], [data-goto]'); if (!row || !D()) return;
  let c = null;
  if (row.dataset.chanId) c = W().channels.find(x => x.id === row.dataset.chanId);
  else if (row.dataset.goto) c = W().channels.find(x => x.id === row.dataset.goto);
  else if (row.dataset.roomAgent) c = W().channels.find(x => x.dmAgentId === row.dataset.roomAgent);
  const t = c && (c.threads.find(x => x.id === S.thread[c.id]) || c.threads.find(x => x.main) || c.threads[0]);
  if (t && !S.messages[t.id] && !S.prefetching?.has(t.id)) {
    (S.prefetching ||= new Set()).add(t.id);
    api('GET', `/api/threads/${t.id}/messages`).then(list => { if (!S.messages[t.id]) { S.messages[t.id] = list; for (const m of list) S.status.set(m.id, m.status); } }).catch(() => { }).finally(() => S.prefetching.delete(t.id));
  }
}, { passive: true, capture: true });
document.addEventListener('pointermove', rippleMove, { passive: true, capture: true });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, rippleUp, { passive: true, capture: true });
document.addEventListener('scroll', () => { for (const [id, p] of pendingTouch) { clearTimeout(p.id); pendingTouch.delete(id); } for (const id of [...ripples.keys()]) rippleEnd({ pointerId: id }); }, { passive: true, capture: true });
addEventListener('blur', () => { for (const id of [...ripples.keys()]) rippleEnd({ pointerId: id }); });
document.addEventListener('keydown', e => {
  const el = e.target.closest?.('.chan[tabindex], .cat-head[tabindex], .tab[role="tab"], [data-room-agent]');
  if (!el || e.target.closest('button, a, input, textarea, select') !== null && e.target !== el) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); return; }
  if (el.matches('.tab') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    const tabs = [...el.parentElement.querySelectorAll('.tab')]; const i = tabs.indexOf(el);
    const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n?.focus(); e.preventDefault();
  }
});

document.addEventListener('submit', e => {
  const f = e.target.closest('[data-job-form]'); if (!f) return;
  e.preventDefault(); const v = f.job.value.trim(); if (v) send(v);
});
document.addEventListener('keydown', e => {
  if (!document.querySelector('.gi-card') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable) return;
  const k = ['a', 'b', 'c', 'd'].findIndex(x => keyIs(e, x)); if (k < 0) return;
  const b = document.querySelectorAll('.gi-opt')[k]; if (b) { e.preventDefault(); b.click(); }
});
document.addEventListener('click', async e => {
  const t = e.target;
  const q = s => t.closest(s);
  let el;
  if ((el = q('[data-mtab]'))) return phoneGo(el.dataset.mtab);
  if ((el = q('[data-hero]'))) return heroAction(el);
  if ((el = q('[data-approve]'))) {
    const card = el.closest('[data-apv]');
    card.querySelectorAll('button').forEach(b => b.disabled = true);
    return api('POST', `/api/messages/${card.dataset.mid}/approve`, { aid: card.dataset.apv, decision: el.dataset.approve, mode: S.mode }).catch(err => { toast(err.message); card.querySelectorAll('button').forEach(b => b.disabled = false); });
  }
  if ((el = q('[data-room-agent]'))) return openFromTile(el);
  if ((el = q('[data-canvas-open]'))) return openCanvas(el.dataset.canvasOpen, el.dataset.mid);
  if ((el = q('[data-cv-restore]'))) return restoreCanvas();
  if ((el = q('[data-cv-dock-close]'))) return closeCanvas();
  if ((el = q('[data-canvas-item]')) && S.view === 'grid') { const p = paneById(el.closest('.gp')?.dataset.pane); if (p) { gridOpenChat(p); return openCanvasItem(JSON.parse(el.dataset.canvasItem), el.dataset.mid); } }
  if ((el = q('[data-canvas-item]'))) return openCanvasItem(JSON.parse(el.dataset.canvasItem), el.dataset.mid);
  if ((el = q('[data-connect-app]'))) return connectorModal(el.dataset.connectApp, { retryMid: el.dataset.mid });
  if ((el = q('[data-conn-add]'))) return connectorModal(el.dataset.connAdd);
  if ((el = q('[data-conn-toggle]'))) { const c = connectorsOf().find(x => x.id === el.dataset.connToggle); return api('PATCH', `/api/connectors/${c.id}`, { enabled: c.enabled === false }); }
  if ((el = q('[data-conn-del]'))) { const c = connectorsOf().find(x => x.id === el.dataset.connDel); if (await ask(`Remove ${c.name}? Members lose access to it.`, 'Remove')) api('DELETE', `/api/connectors/${c.id}`); return; }
  if ((el = q('[data-rt-toggle]'))) { e.stopPropagation(); const r = routinesOfWs().find(x => x.id === el.dataset.rtToggle); return api('PATCH', `/api/routines/${r.id}`, { enabled: !r.enabled }); }
  if ((el = q('[data-routine-open]'))) return routineDetail(el.dataset.routineOpen);
  if ((el = q('[data-view]'))) return setView(el.dataset.view);
  if ((el = q('[data-ws]'))) return switchWs(el.dataset.ws);
  if ((el = q('[data-add-chan]'))) { e.stopPropagation(); const cid = el.dataset.addChan; const inCat = W().channels.filter(x => x.catId === cid); return inCat.length && inCat.every(x => x.kind === 'room') ? roomModal(cid) : channelModal(cid); }
  if ((el = q('[data-cat-toggle]'))) {
    const cat = W().categories.find(c => c.id === el.dataset.catToggle);
    cat.collapsed = !cat.collapsed; renderSidebar();
    return api('PATCH', `/api/categories/${cat.id}`, { collapsed: cat.collapsed });
  }
  if ((el = q('[data-row-more]'))) { e.stopPropagation(); const r = el.getBoundingClientRect(); return openContext(el, { x: r.left, y: r.bottom }); }
  if ((el = q('[data-chan-id]'))) return selectChannel(el.dataset.chanId);
  if ((el = q('[data-agent-dm]'))) return openDM(el.dataset.agentDm);
  if ((el = q('[data-close-thread]'))) {
    e.stopPropagation();
    const tid = el.dataset.closeThread;
    const msgs = S.messages[tid] || await api('GET', `/api/threads/${tid}/messages`).catch(() => [{}]);   // not opened since the page loaded: check
    if (msgs.length && !(await ask('Close this thread? Its messages will be deleted.', 'Close thread'))) return;
    await api('DELETE', `/api/threads/${tid}`); return;
  }
  if ((el = q('[data-thread]'))) { S.thread[curChannel().id] = el.dataset.thread; persist(); return renderMain(); }
  if ((el = q('[data-changes]'))) { e.stopPropagation(); return openChanges(el.dataset.changes); }
  if ((el = q('[data-continue]'))) { el.disabled = true; return api('POST', `/api/messages/${el.dataset.continue}/continue`, { mode: S.mode }).catch(err => { el.disabled = false; toast(err.message); }); }
  if ((el = q('[data-more]'))) {
    const box = el.previousElementSibling; if (!box) return;
    const open = box.classList.toggle('open'); el.setAttribute('aria-expanded', open); el.querySelector('.more-t').textContent = open ? 'Show less' : 'Show more';
    if (!open) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  if ((el = q('[data-toggle]'))) {
    const id = el.dataset.toggle;
    const node = el.closest('[data-mid]');
    const m = Object.values(S.messages).flat().find(x => x.id === id);
    const opening = !node.classList.contains('open');
    if (m?.status === 'working') { opening ? S.closed.delete(id) : S.closed.add(id); }
    else { opening ? S.open.add(id) : S.open.delete(id); }
    node.classList.toggle('open', opening);
    return;
  }
  if ((el = q('[data-fu]'))) {
    const f = S.fu[+el.dataset.fu]; if (!f) return;
    if (f.file) return openFile(f.file);
    if (f.changes) return openChanges(f.changes);
    el.closest('.followups')?.classList.add('used');
    return send(f.send, f.to);
  }
  if ((el = q('[data-slash]'))) return runSlash(el.dataset.slash);
  if ((el = q('[data-gw]'))) { S.gwOpen ||= new Set(); const id = el.dataset.gw; const row = el.closest('.g-working'); const on = !S.gwOpen.has(id); on ? S.gwOpen.add(id) : S.gwOpen.delete(id); row.classList.toggle('open', on); el.setAttribute('aria-expanded', on); return; }
  if ((el = q('[data-react]'))) return react(el.dataset.react, el.dataset.emoji);
  if ((el = q('[data-jump]')) && !q('.pins-pop')) return jumpTo(el.dataset.jump);
  if ((el = q('[data-msg-act]'))) {
    const mid = el.dataset.mid; const act2 = el.dataset.msgAct;
    if (act2 === 'react') return emojiPicker(el, mid);
    if (act2 === 'reply') return startReply(mid);
    if (act2 === 'handto') return handTo(el, mid);
    if (act2 === 'retry') return retry(mid);
    if (act2 === 'edit') return editResend(msgById(mid));
    if (act2 === 'more') return messageMenu(el, mid);
    if (act2 === 'rewind') return openRewind(mid);
  }
  if ((el = q('[data-file]'))) return openFile(el.dataset.file);
  if ((el = q('[data-url]'))) { e.preventDefault(); S.panel.browser = true; persist(); renderPanel(); renderHead(); return navigate(el.dataset.url); }
  if ((el = q('.mention'))) { const a = agents().find(x => x.name.toLowerCase() === el.dataset.agent.toLowerCase()); if (a) return memberMenu(el, a); }
  if ((el = q('[data-chan]'))) { const c = W().channels.find(c => c.name === el.dataset.chan && !c.dmAgentId); if (c) return selectChannel(c.id); }
  if ((el = q('[data-hint]'))) return send(el.dataset.hint);
  if ((el = q('[data-job]'))) return send(el.dataset.job);
  if ((el = q('[data-seg]'))) { S.mode = el.dataset.seg; store.set('mode', S.mode); renderHead(); renderComposer(); el.parentElement.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-selected', b === el); }); return; }
  if ((el = q('[data-mention]'))) return insertMention(el.dataset.mention);
  if ((el = q('[data-rm-att]'))) { S.attachments.splice(+el.dataset.rmAtt, 1); renderChips(); return updateSend(); }
  if ((el = q('[data-panel]'))) {
    const k = el.dataset.panel;
    if (innerWidth <= 900) {
      // Phones and small windows show one panel at a time, full screen.
      const app = $('#app');
      const turnOn = !app.classList.contains('mobile-panel') || !S.panel[k];
      for (const o of Object.keys(S.panel)) S.panel[o] = turnOn && o === k;
      app.classList.toggle('mobile-panel', turnOn);
    } else S.panel[k] = !S.panel[k];
    if (S.maxCard && !S.panel[S.maxCard]) S.maxCard = null;
    if (k === 'files' && S.panel.files) S.files.file = null;
    persist(); renderPanel(); renderHead(); return;
  }
  if ((el = q('[data-close-card]'))) { S.panel[el.dataset.closeCard] = false; if (S.maxCard === el.dataset.closeCard) S.maxCard = null; persist(); renderPanel(); renderHead(); if (!Object.values(S.panel).some(Boolean)) $('#app').classList.remove('mobile-panel'); return; }
  if ((el = q('[data-max]'))) { S.maxCard = S.maxCard === el.dataset.max ? null : el.dataset.max; return renderPanel(); }
  if ((el = q('[data-btab]')) && !q('[data-bclose]')) { S.browser.active = +el.dataset.btab; store.set('browser', S.browser); return renderBrowser(); }
  if ((el = q('[data-bclose]'))) {
    const id = +el.dataset.bclose;
    S.browser.tabs = S.browser.tabs.filter(t => t.id !== id);
    if (!S.browser.tabs.length) S.browser.tabs = [{ id: Date.now(), url: '', title: 'New tab' }];
    if (!S.browser.tabs.some(t => t.id === S.browser.active)) S.browser.active = S.browser.tabs[S.browser.tabs.length - 1].id;
    store.set('browser', S.browser); return renderBrowser();
  }
  if ((el = q('[data-fpath]')) || (el = null)) { if (el) { S.files.path = el.dataset.fpath; S.files.file = null; return renderFiles(); } }
  if ((el = q('[data-fopen]'))) { S.files.file = el.dataset.fopen; return renderFiles(); }
  if ((el = q('[data-member]'))) { const a = agentById(el.dataset.member); return memberMenu(el, a); }
  if ((el = q('[data-goto]'))) { S.chan[W().id] = el.dataset.goto; S.thread[el.dataset.goto] = el.dataset.gotoThread; persist(); return setView('chat'); }

  const act = q('[data-act]')?.dataset.act;
  if (!act) return;
  const btn = q('[data-act]');
  switch (act) {
    case 'new-ws': return workspaceModal();
    case 'ws-settings': return workspaceModal(W());
    case 'ws-menu': return menu(btn, [
      { label: 'Workspaces' },
      ...D().workspaces.map(x => ({ text: x.name, icon: 'folder', checked: x.id === W().id, sub: tilde(x.dir), run: () => { if (x.id !== W().id) switchWs(x.id); } })),
      '-',
      { text: 'Search', icon: 'search', run: () => switcher() },
      { text: 'Grid', icon: 'panes', sub: 'Sessions side by side', run: () => setView('grid') },
      { text: 'Workspace settings', icon: 'gear', run: () => workspaceModal(W()) },
      { text: 'New category', icon: 'folderPlus', run: () => categoryModal() },
      { text: 'New channel', icon: 'tag', run: () => channelModal(W().categories[0]?.id) },
      { text: 'New work room', icon: 'headphones', run: () => roomModal() },
      { text: 'New agent', icon: 'code', run: () => agentModal() },
      '-',
      { text: 'Connect apps', icon: 'o-puzzle-piece', run: () => setView('apps') },
      { text: 'Routines', icon: 'o-clock', run: () => setView('routines') },
      { text: 'Open folder in Files', icon: 'folder', run: () => { S.panel.files = true; S.files = { path: '', file: null }; persist(); renderPanel(); renderHead(); } },
      { text: 'New workspace', icon: 'plus', run: () => workspaceModal() },
    ]);
    case 'search': return switcher();
    case 'new-cat': return categoryModal();
    case 'new-agent': return agentModal();
    case 'toggle-agents': { const w = W(); w.agentsCollapsed = !w.agentsCollapsed; renderSidebar(); return api('PATCH', `/api/workspaces/${w.id}`, { agentsCollapsed: w.agentsCollapsed }); }
    case 'user-settings': return userModal();
    case 'user-status': return menu(btn, ['Online', 'Idle', 'Do not disturb'].map(s => ({ text: s, checked: D().user.status === s, run: () => api('PATCH', '/api/user', { status: s }) })), { above: true });
    case 'new-thread': return newThread();
    case 'new-chat': return newChatSheet();
    case 'side-toggle': return toggleSide();
    case 'chat-dir': return changeChatDir(curThread());   // straight to the picker: one click
    case 'launch': return launchSheet();
    case 'chan-agent': {
      const c = curChannel();
      return menu(btn, [{ label: `Default member for #${c.name}` }, ...agents().map(a => ({ text: a.name, av: a, checked: a.id === c.agentId, run: () => { S.asker[c.id] = a.id; persist(); api('PATCH', `/api/channels/${c.id}`, { agentId: a.id }); } }))], { alignRight: true });
    }
    case 'asker': {
      const c = curChannel(); const cur = S.asker[c.id] || c.agentId;
      return menu(btn, [{ label: 'Ask' }, ...agents().map(a => ({ text: a.name, av: a, sub: isAgentWorking(a.id) ? 'working' : (MODELS.find(m => m[0] === a.model) || [0, a.model])[1], checked: a.id === cur, run: () => { S.asker[c.id] = a.id; persist(); renderComposer(); if (S.panel.browser) renderBrowser(); } })), '-', { text: 'New agent…', icon: 'plus', run: () => agentModal() }], { above: true });
    }
    case 'mode-sheet':
    case 'mode': return modeMenu(btn);
    case 'send': return send();
    case 'cancel-reply': S.replyTo = null; return renderReplyBar();
    case 'pins': return pinsMenu(btn);
    case 'more': return moreMenu(btn);
    case 'canvas-panel': return canvasMenu(btn);
    case 'toggle-fork': { const t = curThread(); S.showFork.has(t.id) ? S.showFork.delete(t.id) : S.showFork.add(t.id); return renderFeed(); }
    case 'jump': return scrollToBottom(true);
    case 'activity': return isPhone() ? phoneGo('activity') : activityMenu(btn);
    case 'm-back': return phoneBack();
    case 'm-apps': S.m.sub = 'apps'; return renderPhoneTab();
    case 'm-routines': S.m.sub = 'routines'; return renderPhoneTab();
    case 'm-sounds': store.set('sounds', store.get('sounds') === 'off' ? 'on' : 'off'); if (store.get('sounds') !== 'off') playRoomJoin(); return renderPhoneTab();
    case 'canvas-mode': return toggleCanvasMode();
    case 'room-task': { const c = curChannel(); if (c?.kind === 'room') roomTaskSheet(c); return; }
    case 'room-members': { const c = curChannel(); if (c?.kind === 'room') roomMembersSheet(c); return; }
    case 'room-chat': { const c = curChannel(); (S.roomChat ||= {})[c.id] = true; return renderMain(); }
    case 'room-call': { const c = curChannel(); if (S.roomChat) delete S.roomChat[c.id]; return renderMain(); }
    case 'room-stop': { const c = curChannel(); await api('POST', `/api/threads/${roomThread(c).id}/stop`).catch(() => { }); return; }
    case 'room-leave': { S.inRoom = null; renderCallBars(); if (isPhone() && S.m.inChat) return phoneBack(); const g = W().channels.find(x => !x.kind && !x.dmAgentId); if (g && curChannel()?.kind === 'room') selectChannel(g.id); return; }
    case 'room-min': return phoneBack();   // ⌄ minimises: you stay in the room
    case 'room-open': { const id = btn.dataset.room; if (id) { selectChannel(id); phoneOpenChat(); } return; }
    case 'new-room': return roomModal();
    case 'dc-routines': S.m.tab = 'you'; S.m.inChat = false; S.m.sub = 'routines'; store.set('mtab', 'you'); return applyPhone();
    case 'new-routine': return routineModal();
    case 'apps': return setView('apps');
    case 'routines': return setView('routines');
    case 'm-all-waiting': S.m.allWaiting = !S.m.allWaiting; return renderPhoneTab();
    case 'm-earlier': S.m.showEarlier = !S.m.showEarlier; return renderPhoneTab();
    case 'm-members': S.m.sub = 'members'; return renderPhoneTab();
    case 'm-subback': S.m.sub = null; return renderPhoneTab();
    case 'm-overview': return setView('home');
    case 'm-verbose': toggleVerbose(); return applyPhone();
    case 'm-welcome': store.set('welcomed', false); return welcome();
    case 'composer-plus': return menu(btn, [
      { text: 'Upload a file', icon: 'paperclip', run: () => $('#filepick').click() },
      { text: 'Commands', icon: 'sparkle', sub: '/catchup, /status, /plan…', run: () => { const ta = $('#input'); ta.value = '/'; ta.focus(); slashPopup(ta); } },
      { text: 'Hand to a member', icon: 'bot', run: () => { const ta = $('#input'); ta.value = '@'; ta.focus(); ta.setSelectionRange(1, 1); mentionPopup(ta); } },
      { text: 'Start a thread', icon: 'branch', run: () => newThread() },
      { text: 'Plan first', icon: 'shield', sub: 'Members propose a plan and change nothing', run: () => runSlash('plan') },
      { text: 'Safety mode', icon: modeOf(S.mode)[3] === 'danger' ? 'shieldAlert' : modeOf(S.mode)[3] === 'safe' ? 'shieldCheck' : 'shield', sub: modeOf(S.mode)[1], run: () => modeMenu(btn) },
      { text: S.canvasMode ? 'Canvas is on' : 'Canvas', icon: 'edit', sub: 'Write the answer as a document', checked: !!S.canvasMode, run: () => toggleCanvasMode() },
      { text: 'Rewind', icon: 'reload', sub: 'Go back to before an earlier message', run: () => openRewind() },
    ], { title: 'Add to your message', above: true });
    case 'm-composer-settings': {
      const c = curChannel(); const cur = S.asker[c.id] || c.agentId;
      return sheet([
        ...(c.dmAgentId ? [] : [{ label: 'Send to' }, ...agents().map(a => ({ text: a.name, av: a, checked: a.id === cur, sub: isAgentWorking(a.id) ? 'working' : '', run: () => { S.asker[c.id] = a.id; persist(); renderHead(); renderComposer(); } }))]),
        { label: 'Safety mode' },
        ...MODES.map(([v, l, d, risk]) => ({ text: l, sub: d, icon: risk === 'danger' ? 'shieldAlert' : risk === 'safe' ? 'shieldCheck' : 'shield', danger: risk === 'danger', checked: v === S.mode, run: async () => {
          if (risk === 'danger' && !(await ask('Bypass permissions lets every member run any command and change any file with no checks. Use it only in a sandbox or a throwaway folder.', 'Turn on Bypass'))) return;
          S.mode = v; store.set('mode', v); renderHead(); renderComposer();
        } })),
      ], { title: 'Message settings' });
    }
    case 'stop': return stop();
    case 'mic': return toggleMic();
    case 'attach': return $('#filepick').click();
    case 'btab-new': { const id = Date.now(); S.browser.tabs.push({ id, url: '', title: 'New tab' }); S.browser.active = id; store.set('browser', S.browser); return renderBrowser(); }
    case 'b-back': { const tab = bt(); const prev = (tab.back || []).pop(); tab.url = prev || ''; tab.title = prev ? tab.title : 'New tab'; store.set('browser', S.browser); return renderBrowser(); }
    case 'b-reload': { const f = $('#bframe'); if (f) f.src = f.src; return; }
    case 'b-ext': return openExternal(bt().url);
    case 'files-refresh': return renderFiles();
    case 'read-all': { for (const c of W().channels) D().reads[c.id] = Date.now(); await Promise.all(W().channels.map(c => api('POST', `/api/channels/${c.id}/read`))); renderRail(); renderSidebar(); if (isPhone()) { renderTabbar(); if (S.m.tab !== 'home') return renderPhoneTab(); } return renderMain(); }
    case 'mobile-nav': return $('#app').classList.toggle('mobile-nav');
  }
});
function memberMenu(anchor, a) {
  menu(anchor, [
    { label: `${a.name} · ${isAgentWorking(a.id) ? 'working' : 'online'}` },
    { text: 'Message', icon: 'chat', run: () => openDM(a.id) },
    { text: 'Ask in this channel', icon: 'tag', run: () => { const c = curChannel(); if (c) { S.asker[c.id] = a.id; persist(); setView('chat'); } } },
    { text: 'Edit member', icon: 'edit', run: () => agentModal(a) },
  ]);
}
document.addEventListener('contextmenu', e => {
  const msgEl = e.target.closest('#feed [data-mid]');
  if (msgEl && !e.target.closest('a, code, pre')) { e.preventDefault(); return messageMenu({ x: e.clientX, y: e.clientY }, msgEl.dataset.mid); }
  if (openContext(e.target, { x: e.clientX, y: e.clientY })) e.preventDefault();
});
function openContext(target, pos) {
  const mic = target.closest('[data-act="mic"]');
  if (mic) { dictMenu(mic); return true; }
  const e = { target, preventDefault() { } };
  const ch = e.target.closest('[data-chan-id]');
  const cat = e.target.closest('[data-cat-toggle]');
  const tab = e.target.closest('[data-thread]');
  const wsb = e.target.closest('[data-ws]');
  if (ch) {
    e.preventDefault();
    const c = W().channels.find(x => x.id === ch.dataset.chanId);
    if (c.dmAgentId) return !menu(pos, [{ text: 'Open in Grid', icon: 'panes', run: () => gridAdd(c.threads.find(t => t.main).id, c.dmAgentId) }, { text: 'Edit member', icon: 'edit', run: () => agentModal(agentById(c.dmAgentId)) }, { text: 'Delete conversation', icon: 'trash', danger: true, run: async () => (await ask('Delete this conversation?')) && api('DELETE', `/api/channels/${c.id}`) }]);
    return !menu(pos, [
      { text: 'Open in Grid', icon: 'panes', run: () => gridAdd(c.threads.find(t => t.main).id, c.agentId) },
      { text: 'Edit channel', icon: 'edit', run: () => channelModal(c.catId, c) },
      { text: 'Mark as read', icon: 'check', run: () => { D().reads[c.id] = Date.now(); api('POST', `/api/channels/${c.id}/read`); renderRail(); renderSidebar(); } },
      '-',
      { text: 'Delete channel', icon: 'trash', danger: true, run: async () => (await ask(`Delete #${c.name} and its history?`)) && api('DELETE', `/api/channels/${c.id}`) },
    ]);
  }
  if (cat) {
    e.preventDefault();
    const k = W().categories.find(x => x.id === cat.dataset.catToggle);
    return !menu(pos, [
      { text: 'New channel', icon: 'plus', run: () => channelModal(k.id) },
      { text: 'Edit category', icon: 'edit', run: () => categoryModal(k) },
      '-',
      { text: 'Delete category', icon: 'trash', danger: true, run: async () => (await ask(`Delete ${k.name}?`)) && api('DELETE', `/api/categories/${k.id}`) },
    ]);
  }
  if (tab) {
    e.preventDefault();
    const t = curChannel().threads.find(x => x.id === tab.dataset.thread);
    return !menu(pos, [
      { text: 'Rename', icon: 'edit', run: () => renameThreadModal(t) },
      { text: 'New thread', icon: 'branch', run: () => newThread() },
      { text: 'Change folder…', icon: 'folder', sub: folderName(tilde(chatDir(t))), run: () => changeChatDir(t) },
      ...(t.main ? [] : ['-', { text: 'Close thread', icon: 'close', danger: true, run: () => api('DELETE', `/api/threads/${t.id}`) }]),
    ]);
  }
  if (wsb) {
    e.preventDefault();
    const w = D().workspaces.find(x => x.id === wsb.dataset.ws);
    menu(pos, [{ text: 'Workspace settings', icon: 'gear', run: async () => { if (w.id !== W().id) await switchWs(w.id); workspaceModal(W()); } }]);
    return true;
  }
  return false;
}
document.addEventListener('dblclick', e => {
  const tab = e.target.closest('[data-thread]');
  if (tab) { const t = curChannel().threads.find(x => x.id === tab.dataset.thread); if (t) renameThreadModal(t); }
});
// Shortcuts match the physical key as well as the letter, so they work with an Arabic (or any) keyboard layout.
// The physical key counts only when the layout types a non-English letter, so Dvorak and AZERTY keep their own letters.
const keyIs = (e, k) => (e.key || '').toLowerCase() === k || (!/^[\x20-\x7e]$/.test(e.key || '') && e.code === (/^[a-z]$/.test(k) ? 'Key' + k.toUpperCase() : { '/': 'Slash', '`': 'Backquote' }[k]));
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && keyIs(e, 'k')) { e.preventDefault(); switcher(); }
  if ((e.metaKey || e.ctrlKey) && !e.altKey) {
    const c = e.code, k = e.key;
    const up = k === '+' || k === '=' || c === 'Equal' || c === 'NumpadAdd', down = k === '-' || k === '_' || c === 'Minus' || c === 'NumpadSubtract', reset = (k === '0' || c === 'Digit0' || c === 'Numpad0') && !e.shiftKey;
    if (up || down || reset) { e.preventDefault(); setTextSize(reset ? 15 : S.textSize + (up ? 1 : -1), true); }
  }
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && keyIs(e, 'b') && !isPhone() && innerWidth > 640 && S.view !== 'grid') { e.preventDefault(); toggleSide(); }
  const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '');
  if (((e.metaKey || e.ctrlKey) && keyIs(e, '/')) || ((e.key === '?' || e.key === '؟') && !typing)) { e.preventDefault(); shortcutsSheet(); }
  if (e.ctrlKey && !e.metaKey && keyIs(e, 'o') && S.view === 'chat') { e.preventDefault(); toggleVerbose(); }
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && keyIs(e, 'd')) { e.preventDefault(); togglePanel('changes'); }
  if ((e.metaKey || e.ctrlKey) && e.shiftKey && keyIs(e, 'p') && S.view === 'chat') { e.preventDefault(); const b = $('[data-act="pins"]'); if (b) pinsMenu(b); }
  if ((e.metaKey || e.ctrlKey) && keyIs(e, '`')) { e.preventDefault(); S.panel.terminal = !S.panel.terminal; persist(); renderPanel(); renderHead(); }
  if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && S.view === 'chat') {
    e.preventDefault();
    const list = W().channels.filter(c => !c.dmAgentId);
    const i = list.findIndex(c => c.id === curChannel()?.id);
    const n = list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length];
    if (n) selectChannel(n.id);
  }
});
window.addEventListener('focus', () => { if (S.view === 'chat') markRead(); });

// ---------------------------------------------------------------- message actions
const EMOJI = ['👍', '✅', '👀', '🎉', '🔥', '❤️', '😂', '🙏', '👏', '💯', '🚀', '🤔', '😅', '😮', '😢', '👎', '⚠️', '🐛', '✨', '📌', '🧠', '⏱️', '💡', '🛑'];
function react(mid, emoji) { return api('POST', `/api/messages/${mid}/react`, { emoji }).catch(e => toast(e.message)); }
function emojiPicker(anchor, mid) {
  if (isPhone()) return sheet([], { title: 'Add reaction', reactFor: mid, allEmoji: true });
  closeMenus();
  const m = document.createElement('div');
  m.className = 'menu pop emoji-pop';
  m.innerHTML = `<div class="label">Add reaction</div><div class="emoji-grid">${EMOJI.map(e => `<button data-e="${e}">${e}</button>`).join('')}</div>`;
  document.body.appendChild(m);
  placePop(m, anchor);
  m.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) { m.remove(); react(mid, b.dataset.e); } });
  dismissOnOutside(m);
}
function placePop(m, anchor) {
  const r = anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y };
  let x = r.right - m.offsetWidth, y = r.bottom + 6;
  if (y + m.offsetHeight > innerHeight - 8) y = r.top - m.offsetHeight - 6;
  m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = Math.max(8, y) + 'px';
}
function dismissOnOutside(m) {
  setTimeout(() => document.addEventListener('mousedown', function h(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('mousedown', h); } }), 0);
}
function startReply(mid) {
  S.replyTo = mid; renderReplyBar();
  $('#input')?.focus();
}
function renderReplyBar() {
  const slot = $('#replybar'); if (!slot) return;
  const m = S.replyTo && msgById(S.replyTo);
  if (!m) { slot.innerHTML = ''; slot.hidden = true; return; }
  const a = m.role === 'agent' ? agentById(m.agentId) : null;
  slot.hidden = false;
  slot.innerHTML = `${icon('reply', 14)}<span>Replying to <b style="${a ? `color:${a.color}` : ''}">${esc(a ? a.name : 'yourself')}</b></span><span class="rb-text">${esc(plainText(m).replace(/\s+/g, ' ').slice(0, 90))}</span><button data-act="cancel-reply" title="Cancel reply (Esc)">${icon('close', 14)}</button>`;
}
function handTo(anchor, mid) {
  const m = msgById(mid); if (!m) return;
  const from = m.role === 'agent' ? agentById(m.agentId)?.name : 'you';
  menu(anchor, [{ label: 'Hand this to' }, ...agents().filter(a => a.id !== m.agentId).map(a => ({
    text: a.name, av: a, sub: isAgentWorking(a.id) ? 'working' : '',
    run: () => send(`@${a.name} take this over from ${from}:\n\n> ${plainText(m).replace(/\n/g, '\n> ').slice(0, 1500)}`),
  }))], { alignRight: true });
}
async function messageMenu(anchor, mid) {
  const m = msgById(mid); if (!m) return;
  const c = curChannel();
  const agentMsg = m.role === 'agent';
  const files = changedFiles(m);
  menu(anchor, [
    { text: 'Add reaction', icon: 'smilePlus', run: () => emojiPicker(anchor, mid) },
    { text: 'Reply', icon: 'reply', run: () => startReply(mid) },
    { text: 'Hand to a member', icon: 'forward', run: () => handTo(anchor, mid) },
    { text: 'Start a thread from here', icon: 'branch', run: () => threadFrom(m) },
    ...(files.length ? [{ text: `Review changes (${files.length} ${files.length === 1 ? 'file' : 'files'})`, icon: 'diff', run: () => openChanges(mid) }] : []),
    '-',
    { text: 'Copy text', icon: 'copy', run: () => copyText(plainText(m)) },
    agentMsg ? { text: 'Retry', icon: 'reset', run: () => retry(mid) } : { text: 'Edit and resend', icon: 'edit', run: () => editResend(m) },
    ...(agentMsg ? [] : [{ text: 'Rewind to before this', icon: 'reload', run: () => openRewind(mid) }]),
    { text: m.pinned ? 'Unpin' : 'Pin message', icon: 'pin', run: () => api('POST', `/api/messages/${mid}/pin`) },
    { text: 'Mark unread from here', icon: 'bell', run: () => { D().reads[c.id] = m.ts - 1; api('POST', `/api/channels/${c.id}/read`, { ts: m.ts - 1 }); renderRail(); renderSidebar(); toast('Marked unread'); } },
    '-',
    { text: 'Delete message', icon: 'trash', danger: true, run: async () => { if (await ask('Delete this message? This cannot be undone.')) api('DELETE', `/api/messages/${mid}`).catch(e => toast(e.message)); } },
  ], { alignRight: true, reactFor: mid });
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('Copied'); }
  catch { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Copied'); } catch { toast('Select the text to copy it'); } ta.remove(); }
}
function retry(mid) { api('POST', `/api/messages/${mid}/retry`, { mode: S.mode }).catch(e => toast(e.message)); }
function editResend(m) {
  const ta = $('#input'); if (!ta) return;
  ta.value = m.text; ta.focus(); autosize(ta); updateSend();
  toast('Edit the message and press Enter to send it again');
}
async function threadFrom(m) {
  const c = curChannel();
  const title = plainText(m).replace(/\s+/g, ' ').replace(/^@\S+\s*/, '').slice(0, 40) || 'Thread';
  const t = await api('POST', `/api/channels/${c.id}/threads`, { title });
  await refreshState();
  S.thread[c.id] = t.id; persist(); renderMain();
}
function jumpTo(mid) {
  const node = $(`#feed [data-mid="${mid}"]`);
  if (!node) return toast('That message is in another thread');
  node.scrollIntoView({ behavior: 'smooth', block: 'center' });
  node.classList.remove('flash'); void node.offsetWidth; node.classList.add('flash');
}
function pinsMenu(anchor) {
  const t = curThread();
  const pins = (S.messages[t.id] || []).filter(m => m.pinned).sort((a, b) => b.pinned - a.pinned);
  closeMenus();
  const m = document.createElement('div');
  m.className = 'menu pop pins-pop';
  m.innerHTML = `<div class="label">Pinned in ${esc(t.main ? '#' + curChannel().name : t.title)}</div>` + (pins.length ? pins.map(p => {
    const a = p.role === 'agent' ? agentById(p.agentId) : null;
    return `<button class="mi pin-row" data-jump="${p.id}">${a ? avHtml(a, 22) : `<span class="avx" style="--c:#3a3a3a;--s:22px">${icon('user', 13)}</span>`}<span class="lr"><span class="lr1"><b style="${a ? `color:${a.color}` : ''}">${esc(a ? a.name : 'You')}</b> <span class="muted">${relTime(p.ts)}</span></span><span class="lr2">${esc(plainText(p).replace(/\s+/g, ' ').slice(0, 110))}</span></span></button>`;
  }).join('') : `<div class="pins-empty">${icon('pin', 18)}<div>Nothing pinned yet.<br>Pin a message from its ⋯ menu.</div></div>`);
  document.body.appendChild(m);
  placePop(m, anchor);
  m.addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) { m.remove(); jumpTo(b.dataset.jump); } });
  dismissOnOutside(m);
}

// ---------------------------------------------------------------- changes (diff) pane
function changedFiles(m) {
  const out = new Map();
  for (const b of m?.blocks || []) {
    if (b.kind !== 'tool' || !(b.verb === 'edited' || b.verb === 'wrote') || !b.file) continue;
    const f = out.get(b.file) || { file: b.file, add: 0, del: 0, hunks: [], created: false };
    f.add += b.add || 0; f.del += b.del || 0;
    const inp = b.input || {};
    if (b.verb === 'wrote') { f.created = true; f.hunks.push({ old: '', new: inp.content ?? '' }); }
    else for (const e of inp.edits || [inp]) if (e && (e.old_string != null || e.new_string != null)) f.hunks.push({ old: e.old_string || '', new: e.new_string || '' });
    out.set(b.file, f);
  }
  return [...out.values()];
}
function openChanges(mid) {
  S.changes = mid;
  if (innerWidth <= 900) { for (const k of Object.keys(S.panel)) S.panel[k] = false; $('#app').classList.add('mobile-panel'); }
  S.panel.changes = true; persist(); renderPanel(); renderHead();
}
function renderChanges() {
  const el = $('#card-changes'); if (!el) return;
  const m = msgById(S.changes) || [...(S.messages[curThread()?.id] || [])].reverse().find(x => changedFiles(x).length);
  const files = changedFiles(m);
  const a = m && agentById(m.agentId);
  const add = files.reduce((s, f) => s + f.add, 0), del = files.reduce((s, f) => s + f.del, 0);
  el.innerHTML = `<div class="t-head">${icon('diff', 16)}<span class="ttl">Changes</span><span class="sub">${a ? esc(a.name) + ' · ' : ''}${files.length} ${files.length === 1 ? 'file' : 'files'} <span style="color:var(--green)">+${add}</span> <span style="color:var(--red)">−${del}</span></span><span class="grow"></span>${cardTools('changes')}</div>
    <div class="chg-body">${files.length ? files.map((f, i) => `<details class="chg-file" ${i < 3 ? 'open' : ''}>
      <summary>${icon('chevronRight', 14, 'chev')}<span class="chg-name">${esc(f.file)}</span>${f.created ? '<span class="tagx">new</span>' : ''}<span class="diff"><span style="color:var(--green)">+${f.add}</span> <span style="color:var(--red)">−${f.del}</span></span><button class="icon-btn" data-file="${esc(f.file)}" title="Open file">${icon('external', 15)}</button></summary>
      ${f.hunks.length ? f.hunks.map(h => diffHtml(h)).join('<div class="hunk-sep">⋯</div>') : '<div class="muted-note">Line details aren\'t available for this change.</div>'}
    </details>`).join('') : '<div class="muted-note">No file changes in this conversation yet.</div>'}</div>`;
}
function diffHtml(h) {
  const o = h.old ? h.old.split('\n') : [], n = h.new ? h.new.split('\n') : [];
  // Trim common leading/trailing lines so the change stands out.
  let s = 0; while (s < o.length && s < n.length && o[s] === n[s]) s++;
  let e = 0; while (e < o.length - s && e < n.length - s && o[o.length - 1 - e] === n[n.length - 1 - e]) e++;
  const ctxBefore = o.slice(Math.max(0, s - 2), s), ctxAfter = o.slice(o.length - e, o.length - e + 2);
  const rows = [
    ...ctxBefore.map(l => ['ctx', l]),
    ...o.slice(s, o.length - e).map(l => ['del', l]),
    ...n.slice(s, n.length - e).map(l => ['add', l]),
    ...ctxAfter.map(l => ['ctx', l]),
  ].slice(0, 400);
  return `<pre class="diff-pre">${rows.map(([k, l]) => `<span class="dl ${k}"><i>${k === 'add' ? '+' : k === 'del' ? '−' : ' '}</i>${esc(l) || ' '}</span>`).join('')}</pre>`;
}

// ---------------------------------------------------------------- "is working…" line above the composer
function renderTyping() {
  const el = $('#typing'); if (!el) return;
  el.classList.remove('on'); el.innerHTML = ''; return;
  const t = curThread(); if (!t) return;
  const run = D().running.filter(r => r.threadId === t.id);
  if (!run.length) { el.classList.remove('on'); el.innerHTML = ''; return; }
  const names = [...new Set(run.map(r => agentById(r.agentId)?.name).filter(Boolean))];
  const r = run[0];
  el.classList.add('on');
  el.innerHTML = `<span class="tdots"><i></i><i></i><i></i></span><b>${esc(names.join(', '))}</b> ${names.length > 1 ? 'are' : 'is'} working <span class="muted">· ${esc(r.activity || 'Thinking')}</span>`;
}

// ---------------------------------------------------------------- long-press (touch) → same menus as right-click
let lp = null;
document.addEventListener('touchstart', e => {
  if (lp) { clearTimeout(lp.timer); lp = null; }   // a press whose touchend never arrived (its row was redrawn)
  const target = e.target.closest('[data-mid], [data-chan-id], [data-thread], [data-cat-toggle]');
  if (!target || e.target.closest('button:not(.chan):not(.tab), a, input, textarea')) return;
  const t = e.touches[0];
  lp = { x: t.clientX, y: t.clientY, timer: setTimeout(() => {
    lp.fired = true;
    // The finger lifting must not "click" the menu that just opened. If the row under it was redrawn
    // meanwhile, its touchend never reaches the document, so swallow that one click here instead.
    const swallow = ev => { if (Math.hypot(ev.clientX - t.clientX, ev.clientY - t.clientY) < 24) { ev.preventDefault(); ev.stopPropagation(); } };
    window.addEventListener('click', swallow, { capture: true, once: true });
    lp.unswallow = () => window.removeEventListener('click', swallow, { capture: true });
    setTimeout(lp.unswallow, 800);
    navigator.vibrate?.(10);
    if (target.matches('[data-mid]') && target.closest('#feed')) messageMenu({ x: t.clientX, y: t.clientY }, target.dataset.mid);
    else openContext(e.target, { x: t.clientX, y: t.clientY });
  }, 480) };
}, { passive: true });
document.addEventListener('touchmove', e => { if (lp && Math.hypot(e.touches[0].clientX - lp.x, e.touches[0].clientY - lp.y) > 10) { clearTimeout(lp.timer); lp = null; } }, { passive: true });
document.addEventListener('touchend', e => { if (!lp) return; clearTimeout(lp.timer); if (lp.fired) { e.preventDefault(); lp.unswallow?.(); } lp = null; });

// ---------------------------------------------------------------- welcome + shortcuts
function welcome() {
  if (store.get('welcomed', false)) return;
  const w = W();
  const steps = [
    { icon: 'folder', title: 'This is your folder', body: `Every member works inside <code>${esc(tilde(w.dir))}</code>. They can read and change files there, and run commands.` },
    { icon: 'users', title: 'Members are Claude Code sessions', body: `${agents().slice(0, 4).map(a => `<b style="color:${a.color}">${esc(a.name)}</b>`).join(', ')}${agents().length > 4 ? ` and ${agents().length - 4} more` : ''}. Ask in a channel, or start a message with <b>@Name</b>. They hand work to each other.` },
    { icon: 'shield', title: 'You choose how careful they are', body: `<b>Auto</b> (the default) blocks risky commands. <b>Plan</b> changes nothing until you approve. Change it under the message box. ${D().meta.preview ? 'In this preview members are simulated and nothing is charged.' : 'Real sessions use your Claude plan; each reply shows what it cost.'}` },
  ];
  let i = 0;
  const close = modal(`<div class="modal welcome"><div id="wstep"></div><div class="wdots">${steps.map((_, k) => `<i data-k="${k}"></i>`).join('')}</div>
    <div class="actions"><button class="btn" data-skip>Skip</button><button class="btn primary" data-next>Next</button></div></div>`, (bg, close) => {
    const draw = () => {
      const s = steps[i];
      $('#wstep', bg).innerHTML = `<div class="wicon enter">${icon(s.icon, 26)}</div><h2 class="enter">${s.title}</h2><p class="sub enter">${s.body}</p>`;
      bg.querySelectorAll('.wdots i').forEach((d, k) => d.classList.toggle('on', k === i));
      bg.querySelector('[data-next]').textContent = i === steps.length - 1 ? 'Get started' : 'Next';
    };
    const done = () => { store.set('welcomed', true); close(); };
    bg.querySelector('[data-next]').onclick = () => { if (i < steps.length - 1) { i++; draw(); } else done(); };
    bg.querySelector('[data-skip]').onclick = done;
    draw();
  });
}
// Text size for the chat: Small 14, Default 15, Large 16. Settings has the choice; Ctrl + / Ctrl − / Ctrl 0 change it quickly.
const TEXT_SIZES = [[14, 'Small'], [15, 'Default'], [16, 'Large']];
function applyTextSize() { document.getElementById('app')?.style.setProperty('--chat-fs', S.textSize + 'px'); }
function setTextSize(px, say) {
  px = Math.max(14, Math.min(16, px));
  const same = px === S.textSize; S.textSize = px; store.set('textSize', px); applyTextSize();
  document.querySelectorAll('[data-ts]').forEach(b => b.setAttribute('aria-checked', String(+b.dataset.ts === px)));
  if (say) toast(same ? `Text size is already ${TEXT_SIZES.find(t => t[0] === px)[1]}` : `Text size: ${TEXT_SIZES.find(t => t[0] === px)[1]} (${px})`);
}
applyTextSize();
function toggleSide() {
  S.sideOff = !S.sideOff; store.set('sideOff', S.sideOff);
  const app = $('#app'); app.classList.add('side-anim'); clearTimeout(toggleSide.t); toggleSide.t = setTimeout(() => app.classList.remove('side-anim'), 320);
  renderRail(); applyCvWin();
  $('[data-act="side-toggle"]')?.focus({ preventScroll: true });
}
function shortcutsSheet() {
  const rows = [
    ['⌘/Ctrl K', 'Jump to a channel or member'], ['⌘/Ctrl B', 'Hide or show the side panel'], ['⌘/Ctrl + / −', 'Bigger or smaller text (Ctrl 0: default)'], ['⌘/Ctrl /  or  ?', 'This list'], ['Alt ↑ / ↓', 'Previous / next channel'],
    ['Enter · Shift Enter', 'Send · new line'], ['Esc', 'Stop the member, or cancel a reply'], ['↑ (empty box)', 'Edit your last message'],
    ['/', 'Commands: /catchup /status /plan /handoff /thread'], ['@', 'Mention or hand to a member'],
    ['Ctrl O', 'Switch Normal / Verbose view'], ['⌘/Ctrl `', 'Terminal'], ['⌘/Ctrl Shift D', 'Changes'], ['⌘/Ctrl Shift P', 'Pinned messages'],
  ];
  modal(`<div class="modal"><h2>Keyboard shortcuts</h2><div class="sub">Long-press a message, channel or tab on a phone to get the same menus as right-click.</div>
    <div class="kbd-list">${rows.map(([k, d]) => `<div class="kr"><span>${esc(d)}</span><kbd>${esc(k)}</kbd></div>`).join('')}</div>
    <div class="actions"><button class="btn primary" data-ok>Done</button></div></div>`, (bg, close) => { bg.querySelector('[data-ok]').onclick = close; });
}
// How careful members are (Claude Code's permission mode). In the + menu; a chip shows only for Bypass.
function modeMenu(btn) {
  return menu(btn, [{ label: 'How careful should members be?' }, ...MODES.map(([v, l, d, risk]) => ({ text: l, sub: d, icon: risk === 'danger' ? 'shieldAlert' : risk === 'safe' ? 'shieldCheck' : 'shield', danger: risk === 'danger', checked: v === S.mode, run: async () => {
      if (risk === 'danger' && !(await ask('Bypass permissions lets every member run any command and change any file with no checks. Use it only in a sandbox or a throwaway folder.', 'Turn on Bypass'))) return;
      S.mode = v; store.set('mode', v); renderComposer(); if (isPhone()) applyPhone();
    } }))], { above: true, title: 'Safety mode' });
}
function moreMenu(anchor) {
  menu(anchor, [
    { text: 'Open in Claude Code', icon: 'terminal', sub: 'Its own screens: /login, /doctor…', run: () => openClaudeCode() },
    { text: 'Add to Grid', icon: 'panes', run: () => { const c = curChannel(); gridAdd(curThread().id, c.dmAgentId || S.asker[c.id] || c.agentId); } },
    { text: 'Launch sessions…', icon: 'sparkle', sub: '3 or 5 at once', run: () => launchSheet() },
    { text: 'Chat folder…', icon: 'folder', sub: folderName(tilde(chatDir(curThread()))), run: () => changeChatDir(curThread()) },
    ...(curThread()?.dir ? [{ text: 'Back to the workspace folder', icon: 'reset', sub: folderName(tilde(W().dir)), run: () => setChatDir(curThread(), '') }] : []),
    { text: 'New chat in another folder…', icon: 'folderPlus', run: () => newThreadIn() },
    '-',
    { label: 'Panels' },
    { text: 'Canvas', icon: 'edit', checked: !!S.panel.canvas, run: () => S.panel.canvas ? closeCanvas() : canvasMenu(anchor) },
    { text: 'Terminal', icon: 'terminal', checked: S.panel.terminal, run: () => togglePanel('terminal') },
    { text: 'Browser', icon: 'globe', checked: S.panel.browser, run: () => togglePanel('browser') },
    { text: 'Files', icon: 'folder', checked: S.panel.files, run: () => togglePanel('files') },
    { text: 'Changes', icon: 'diff', checked: S.panel.changes, run: () => togglePanel('changes') },
    { text: 'Members', icon: 'users', checked: S.panel.members, run: () => togglePanel('members') },
    '-',
    { text: S.verbose ? 'Normal view' : 'Verbose view', icon: 'list', sub: 'Ctrl O', run: () => toggleVerbose() },
    { text: 'Edit channel', icon: 'edit', run: () => channelModal(curChannel().catId, curChannel()) },
    { text: 'Routines', icon: 'o-clock', run: () => setView('routines') },
    { text: 'Connect apps', icon: 'o-puzzle-piece', run: () => setView('apps') },
    { text: 'Keyboard shortcuts', icon: 'keyboard', sub: '?', run: () => shortcutsSheet() },
  ], { alignRight: true });
}
function toggleVerbose() {
  S.verbose = !S.verbose; store.set('verbose', S.verbose);
  $$('#feed .m-agent').forEach(n => { const m = msgById(n.dataset.mid); if (m) n.classList.toggle('open', isOpen(m)); });
  toast(S.verbose ? 'Verbose view: every step is shown' : 'Normal view: steps are folded');
}
function togglePanel(k) {
  const fake = document.createElement('button'); fake.dataset.panel = k;
  document.body.appendChild(fake); fake.click(); fake.remove();
}

// ---------------------------------------------------------------- phone shell (Discord-style tabs, push navigation, bottom sheets)
const phoneMQ = window.matchMedia('(max-width: 640px)');
const isPhone = () => phoneMQ.matches;
S.m = { tab: store.get('mtab', 'home'), inChat: false, sub: null, q: '' };
function applyPhone() {
  navSync();
  const app = $('#app');
  const on = isPhone();
  app.classList.toggle('is-phone', on);
  for (const t of ['home', 'messages', 'activity', 'you']) app.classList.toggle('mt-' + t, on && S.m.tab === t);
  app.classList.toggle('m-chat', on && S.m.inChat);
  if (!on) return;
  if (!S.inboxLoaded) { S.inboxLoaded = true; loadInbox().then(renderTabbar); }
  renderTabbar();
  if (S.m.tab !== 'home') renderPhoneTab();
}
function phoneGo(tab) {
  if (S.m.tab === tab && !S.m.inChat && !S.m.sub) { $('#mtab')?.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  S.m.tab = tab; S.m.inChat = false; S.m.sub = null; store.set('mtab', tab);
  closeSheets(); applyPhone();
}
function phoneOpenChat() {
  if (!isPhone()) return;
  S.m.inChat = true; navSync();
  applyPhone();
}
function phoneBack() {
  navSync();
  if (S.panel && Object.values(S.panel).some(Boolean) && $('#app').classList.contains('mobile-panel')) {
    for (const k of Object.keys(S.panel)) S.panel[k] = false;
    $('#app').classList.remove('mobile-panel'); persist(); renderPanel(); return;
  }
  S.m.inChat = false;
  applyPhone();
  renderSidebar();
}
function renderTabbar() {
  let bar = $('#mtabbar');
  if (!bar) { bar = document.createElement('nav'); bar.id = 'mtabbar'; bar.className = 'mtabbar'; $('#app').appendChild(bar); }
  const unread = unreadChannels().length;
  const working = D().running.filter(r => agents().some(a => a.id === r.agentId)).length;
  const dmUnread = unreadChannels().filter(c => c.dmAgentId).length;
  const u = D().user;
  const tab = (id, ic, label, badge = '') => `<button class="mtb ${S.m.tab === id ? 'on' : ''}" data-mtab="${id}" aria-label="${label}">${ic}${badge}<span>${label}</span></button>`;
  bar.innerHTML =
    tab('home', icon('home', 24), W().name.length > 10 ? 'Home' : W().name, unread - dmUnread > 0 ? `<i class="mbadge">${unread - dmUnread}</i>` : '') +
    tab('messages', icon('chat', 24), 'Messages', dmUnread ? `<i class="mbadge">${dmUnread}</i>` : '') +
    tab('activity', icon('bell', 24), 'Activity', S.inbox.some(it => it.ts > (D().reads[it.channelId] || 0)) ? `<i class="mbadge">${S.inbox.filter(it => it.ts > (D().reads[it.channelId] || 0)).length}</i>` : working ? '<i class="mlive"></i>' : '') +
    tab('you', `<span class="mtb-av">${icon('user', 16)}<em class="st ${/disturb/i.test(u.status) ? 'dnd' : /idle/i.test(u.status) ? 'idle' : ''}"></em></span>`, 'You');
  renderMeCard();
}
// Floating bars above the phone's tab bar: Discord's "voice connected" bar while you're in a room but
// looking elsewhere, and the member waiting for your OK on Home.
function renderMeCard() { renderCallBars(); }
function callBarHtml() {
  const c = S.inRoom && W().channels.find(x => x.id === S.inRoom);
  if (!c) return '';
  const runs = D().running.filter(r => r.channelId === c.id);
  const ids = runs.length ? [...new Set(runs.map(r => r.agentId))] : (c.members || []);
  return `<div class="callbar" role="group" aria-label="In ${esc(c.name)}">
    <button class="cb-open" data-act="room-open" data-room="${c.id}"><span class="dc-stack">${ids.slice(0, 3).map(id => bloub(agentById(id), 22, { state: runs.some(r => r.agentId === id) ? 'busy' : 'idle', key: 'cb:' + id })).join('')}</span>
      <span class="cb-t"><b>${runs.length ? `${runs.length} working` : 'In the room'}</b><span>${icon('headphones', 12)}${esc(c.name)}</span></span></button>
    <button class="cb-leave" data-act="room-leave" aria-label="Leave ${esc(c.name)}">${icon('close', 18)}</button></div>`;
}
function renderCallBars() {
  renderUserbar();
  if (!isPhone()) return;
  let el = $('#dcme');
  if (!el) { el = document.createElement('div'); el.id = 'dcme'; el.className = 'dcme'; $('#app').appendChild(el); }
  const viewingRoom = S.m.inChat && curChannel()?.id === S.inRoom && !S.roomChat?.[S.inRoom];
  const need = S.m.tab === 'home' && S.inbox.find(it => it.status === 'waiting');   // waits for you until answered, read or not
  const na = need && agentById(need.agentId); const nf = need && chanOfThread(need.threadId);
  el.innerHTML = (viewingRoom ? '' : callBarHtml()) + (need ? `<button class="dc-need" data-goto="${need.channelId}" data-goto-thread="${need.threadId}">${bloub(na, 30, { state: 'notify', key: 'need:' + need.threadId })}
      <span class="dc-need-t"><b>${esc(na?.name || 'A member')} needs your OK</b><span>${esc(whereLabel(nf?.c, nf?.t))}</span></span><span class="dc-need-go">Review</span></button>` : '');
  el.classList.toggle('empty', !el.innerHTML.trim());
}

async function renderPhoneTab() {
  let el = $('#mtab');
  if (!el) { el = document.createElement('section'); el.id = 'mtab'; el.className = 'mtab'; $('#app').appendChild(el); }
  if (S.m.sub === 'apps') return renderAppsPage(el, { back: true });
  if (S.m.sub === 'routines') return renderRoutinesPage(el, { back: true });
  if (S.m.sub === 'members') { renderAgentsPage(el); el.querySelector('.page-inner')?.insertAdjacentHTML('afterbegin', `<button class="m-subback" data-act="m-subback">${icon('back', 20)}You</button>`); return; }
  if (S.m.tab === 'messages') return renderMessagesTab(el);
  if (S.m.tab === 'activity') return renderActivityTab(el);
  if (S.m.tab === 'you') return renderYouTab(el);
}
function dmPreview(a) {
  const c = W().channels.find(c => c.dmAgentId === a.id);
  const p = c && D().previews[c.id];
  return { c, p };
}
function renderMessagesTab(el) {
  const ags = agents();
  const q = S.m.q.toLowerCase();
  const rows = ags.filter(a => !q || fhas(a.name, q) || fhas(a.role, q))
    .map(a => ({ a, ...dmPreview(a) }))
    .sort((x, y) => (y.p?.ts || 0) - (x.p?.ts || 0));
  const run = new Map(D().running.map(r => [r.agentId, r]));
  el.innerHTML = `<div class="m-head"><h1>Messages</h1><button class="m-icon" data-act="new-agent" title="New agent">${icon('plus', 22)}</button></div>
    <div class="m-search">${icon('search', 18)}<input id="msearch" placeholder="Search members" value="${esc(S.m.q)}" autocomplete="off"></div>
    <div class="m-active">${ags.map(a => `<button class="m-act-av" data-agent-dm="${a.id}">${avCircle(a, 52, run.has(a.id))}<span>${esc(a.name)}</span></button>`).join('')}</div>
    <div class="m-list">${rows.map(({ a, c, p }) => {
      const r = run.get(a.id);
      const unread = c && unreadChannels().some(x => x.id === c.id);
      const line = r ? `<span class="shimmer">${esc(r.activity || 'Working')}</span>` : p ? esc((p.role === 'user' ? 'You: ' : '') + p.text) : `<span class="muted">${esc(a.role.split('.')[0])}</span>`;
      return `<button class="m-row ${unread ? 'unread' : ''}" data-agent-dm="${a.id}">${avCircle(a, 46, !!r)}
        <span class="m-row-b"><span class="m-row-1"><b>${esc(a.name)}</b><span class="m-time">${p ? relTime(p.ts) : ''}</span></span><span class="m-row-2">${line}</span></span>${unread ? '<i class="m-dot"></i>' : ''}</button>`;
    }).join('')}</div>`;
  const inp = $('#msearch');
  inp.addEventListener('input', () => { S.m.q = inp.value; const pos = inp.selectionStart; renderMessagesTab(el); const n = $('#msearch'); n.focus(); n.setSelectionRange(pos, pos); });
}
function avCircle(a, size, ring = false) {
  return bloub(a, size, { state: ring ? liveState(a?.id) : 'idle' });
}
function avCircleOld(a, size, ring = false) {
  return `<span class="avc ${ring ? 'ring' : ''}" style="--c:${a?.color || '#555'};--s:${size}px">${esc(initials(a?.name))}<i class="avc-st ${ring ? 'working' : ''}"></i></span>`;
}
// Activity follows Hick's law: decision time grows with the number of choices, so the screen
// leads with ONE next item and one primary action, keeps everything else to single lines,
// and folds the rest away until asked.
function nextUp(unread) {
  const score = it => (it.status === 'waiting' ? 500 : 0) + (it.status === 'error' ? 300 : 0) + ((it.files || []).length ? 200 : 0) + (it.ts / 1e13);
  return [...unread].sort((a, b) => score(b) - score(a))[0] || null;
}
function primaryFor(it) {
  if (it.status === 'waiting') return { label: 'Review request', act: 'open' };
  if (it.status === 'error') return { label: 'Try again', act: 'retry' };
  if ((it.files || []).length) return { label: 'Review changes', act: 'review' };
  return { label: 'Open', act: 'open' };
}
async function renderActivityTab(el) {
  await loadInbox();
  const run = D().running.filter(r => agents().some(a => a.id === r.agentId));
  const unread = S.inbox.filter(it => it.status === 'waiting' || it.ts > (D().reads[it.channelId] || 0));   // an OK still to give stays until you give it
  const next = nextUp(unread);
  const waiting = unread.filter(it => it !== next);
  const earlier = S.inbox.filter(it => !unread.includes(it));
  const showAllWaiting = S.m.allWaiting, showEarlier = S.m.showEarlier;
  const verbOf = it => it.status === 'waiting' ? 'needs your OK' : it.status === 'error' ? 'hit an error' : (it.files || []).length ? `changed ${it.files.length === 1 ? it.files[0].file.split('/').pop() : it.files.length + ' files'}` : 'replied';
  const line = it => {
    const a = agentById(it.agentId); const f = chanOfThread(it.threadId);
    return `<button class="h-row" data-goto="${it.channelId}" data-goto-thread="${it.threadId}">${avCircle(a, 30)}<span class="h-t"><b style="color:${a?.color}">${esc(a?.name || 'Agent')}</b> ${esc(verbOf(it))} <span class="muted">· ${esc(whereLabel(f?.c, f?.t))}</span></span><span class="m-time">${relTime(it.ts)}</span></button>`;
  };
  let hero = '';
  if (next) {
    const a = agentById(next.agentId); const f = chanOfThread(next.threadId); const pa = primaryFor(next);
    hero = `<div class="hero-card ${next.status === 'error' ? 'bad' : ''}">
      <div class="hero-k">Next up</div>
      <div class="hero-top">${avCircle(a, 40)}<div class="hero-who"><b style="color:${a?.color}">${esc(a?.name)}</b> ${esc(verbOf(next))}<span class="muted">${esc(whereLabel(f?.c, f?.t))} · ${relTime(next.ts)}</span></div></div>
      <div class="hero-text">${esc((next.text || '').slice(0, 160))}</div>
      <div class="hero-actions"><button class="hero-go" data-hero="${pa.act}" data-hero-thread="${next.threadId}" data-hero-chan="${next.channelId}">${esc(pa.label)}</button><button class="hero-skip" data-hero="skip" data-hero-chan="${next.channelId}">Mark read</button></div>
    </div>`;
  } else {
    hero = `<div class="hero-card calm"><div class="hero-k">Next up</div><div class="hero-calm">${icon('check', 22)}<div><b>You're all caught up.</b><span class="muted">${run.length ? 'Nothing needs you while the team works.' : 'Give someone a task from Home or Messages.'}</span></div></div></div>`;
  }
  const workingLine = run.length ? (() => {
    const ids = [...new Set(run.map(r => r.agentId))]; const first = run[0]; const a = agentById(first.agentId);
    const names = ids.map(id => agentById(id)?.name).filter(Boolean);
    return `<button class="h-working" data-go-thread="${first.threadId}"><span class="stack">${ids.slice(0, 3).map(id => avHtml(agentById(id), 22, true)).join('')}</span>
      <span class="h-t"><b>${esc(names.length > 2 ? `${names[0]}, ${names[1]} and ${names.length - 2} more` : names.join(' and '))}</b> ${names.length > 1 ? 'are' : 'is'} working<span class="muted shimmer" data-live-act="${first.agentId}">${esc(first.activity || 'Working')}</span></span>${icon('chevronRight', 18, 'y-chev')}</button>`;
  })() : '';
  const waitList = showAllWaiting ? waiting : waiting.slice(0, 3);
  el.innerHTML = `<div class="m-head"><h1>Activity</h1></div>
    ${hero}
    ${workingLine}
    ${waiting.length ? `<div class="m-sec">Waiting for you · ${waiting.length}</div><div class="h-list">${waitList.map(line).join('')}
      ${waiting.length > 3 ? `<button class="h-more" data-act="m-all-waiting">${showAllWaiting ? 'Show fewer' : `Show ${waiting.length - 3} more`}</button>` : ''}
      <button class="h-more" data-act="read-all">Mark everything read</button></div>` : ''}
    ${earlier.length ? `<button class="h-fold" data-act="m-earlier">${icon(showEarlier ? 'chevronDown' : 'chevronRight', 16)}Earlier · ${earlier.length}</button>${showEarlier ? `<div class="h-list">${earlier.slice(0, 30).map(line).join('')}</div>` : ''}` : ''}`;
  el.querySelectorAll('[data-go-thread]').forEach(b => b.onclick = () => { const f = chanOfThread(b.dataset.goThread); if (f) { S.chan[W().id] = f.c.id; S.thread[f.c.id] = f.t.id; persist(); setView('chat'); } });
}
async function heroAction(btn) {
  const act = btn.dataset.hero; const cid = btn.dataset.heroChan; const tid = btn.dataset.heroThread;
  if (act === 'skip') { D().reads[cid] = Date.now(); await api('POST', `/api/channels/${cid}/read`); renderTabbar(); return renderPhoneTab(); }
  S.chan[W().id] = cid; S.thread[cid] = tid; persist(); setView('chat');
  if (act === 'review' || act === 'retry') {
    await new Promise(r => setTimeout(r, 450));
    const last = [...(S.messages[tid] || [])].reverse().find(m => m.role === 'agent' && ['done', 'error'].includes(m.status));
    if (last && act === 'review') openChanges(last.id);
    if (last && act === 'retry') retry(last.id);
  }
}
function renderYouTab(el) {
  const u = D().user; const w = W();
  const st = /disturb/i.test(u.status) ? 'dnd' : /idle/i.test(u.status) ? 'idle' : '';
  const item = (ic, label, act, sub = '') => `<button class="y-item" data-act="${act}">${icon(ic, 20)}<span>${label}</span>${sub ? `<span class="muted">${esc(sub)}</span>` : ''}${icon('chevronRight', 18, 'y-chev')}</button>`;
  el.innerHTML = `<div class="y-banner" style="--c:${w.color}"></div>
    <div class="y-card">
      <div class="y-av">${icon('user', 40)}<em class="st ${st}"></em></div>
      <div class="y-name">${esc(u.name)}</div>
      <button class="y-status" data-act="user-status">${esc(u.status)} ${icon('chevronDown', 14)}</button>
      <button class="y-edit" data-act="user-settings">${icon('edit', 16)}Edit profile</button>
    </div>
    <div class="y-group"><div class="m-sec">Workspace</div>
      ${item('folder', esc(w.name), 'ws-settings', tilde(w.dir))}
      ${item('users', 'Members', 'm-members', `${agents().length} Claude sessions`)}
      ${item('code', 'New agent', 'new-agent')}
      ${item('o-puzzle-piece', 'Connect apps', 'm-apps', `${connectorsOf().length || 'No'} ${connectorsOf().length === 1 ? 'app' : 'apps'}`)}
      ${item('o-clock', 'Routines', 'm-routines', `${routinesOfWs().length || 'None'}`)}
    </div>
    <div class="y-group"><div class="m-sec">App</div>
      ${item('home', 'Overview', 'm-overview')}
      ${item('shield', 'Safety mode', 'mode-sheet', modeOf(S.mode)[1])}
      ${item('list', S.verbose ? 'Steps: Verbose' : 'Steps: Normal', 'm-verbose')}
      ${item('headphones', 'Room sounds', 'm-sounds', store.get('sounds') === 'off' ? 'Off' : 'On')}
      ${item('sparkle', 'Show welcome again', 'm-welcome')}
    </div>
    <div class="y-foot">${D().meta.preview ? 'Preview · members are simulated in your browser' : `Claude Code ${esc(D().meta.claudeVersion || '')}`}</div>`;
}

// Bottom sheets replace menus and popovers on phones.
function closeSheets() { $$('.sheet-bg').forEach(s => { s.classList.add('out'); setTimeout(() => s.remove(), 200); }); }
function sheet(items, opts = {}) {
  closeSheets(); closeMenus();
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog"><i class="grip"></i>${opts.title ? `<div class="sheet-title">${esc(opts.title)}</div>` : ''}
    ${opts.reactFor ? `<div class="sheet-react ${opts.allEmoji ? 'all' : ''}">${EMOJI.slice(0, opts.allEmoji ? 24 : 8).map(e => `<button data-sr="${e}">${e}</button>`).join('')}</div>` : ''}
    <div class="sheet-list">${items.map((it, i) => it === '-' ? '<div class="sheet-sep"></div>' : it.label && !it.run ? `<div class="sheet-label">${esc(it.label)}</div>`
      : `<button class="sheet-item ${it.danger ? 'danger' : ''}" data-i="${i}">${it.av ? bloub(it.av, 26) : it.icon ? icon(it.icon, 20) : '<span class="sheet-noic"></span>'}<span class="si-t">${esc(it.text)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>${it.checked ? icon('check', 18, 'si-check') : ''}</button>`).join('')}</div></div>`;
  document.body.appendChild(bg);
  const close = () => { bg.classList.add('out'); setTimeout(() => bg.remove(), 200); };
  bg.addEventListener('click', e => {
    if (e.target === bg) return close();
    const r = e.target.closest('[data-sr]'); if (r) { close(); react(opts.reactFor, r.dataset.sr); return; }
    const b = e.target.closest('[data-i]'); if (b) { close(); setTimeout(() => items[+b.dataset.i].run(), 60); }
  });
  // Drag the sheet down to dismiss it.
  const sh = bg.querySelector('.sheet'); let y0 = null, dy = 0;
  sh.addEventListener('touchstart', e => { if (sh.scrollTop <= 0) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
  sh.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; }, { passive: true });
  sh.addEventListener('touchend', () => { if (y0 == null) return; if (dy > 90) close(); else sh.style.transform = ''; y0 = null; });
}

// Swipe from the left edge of a chat to go back, like a native push screen.
(() => {
  let sx = null, sy = 0, dx = 0, main = null;
  document.addEventListener('touchstart', e => {
    if (!isPhone() || !S.m.inChat) return;
    const t = e.touches[0];
    if (t.clientX > 28) return;
    sx = t.clientX; sy = t.clientY; dx = 0; main = $('#main'); main.style.transition = 'none';
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (sx == null) return;
    const t = e.touches[0]; dx = Math.max(0, t.clientX - sx);
    if (Math.abs(t.clientY - sy) > 60 && dx < 20) { sx = null; main.style.transform = ''; main.style.transition = ''; return; }
    main.style.transform = `translateX(${dx}px)`;
  }, { passive: true });
  document.addEventListener('touchend', () => {
    if (sx == null) return;
    main.style.transition = ''; main.style.transform = '';
    if (dx > 90) phoneBack();
    sx = null;
  });
})();
phoneMQ.addEventListener('change', () => { applyPhone(); renderMain(); renderPanel(); });
addEventListener('resize', () => { applyCvWin(); if (S.cvMin) renderCvDock(); });

// ---------------------------------------------------------------- Grok Bot style: Connect apps + Routines
const SUGGESTED_APPS = [
  ['GitHub', 'Issues, pull requests and code', '#24292f'], ['Linear', 'Issues and projects', '#5e6ad2'], ['Slack', 'Channels and messages', '#4a154b'],
  ['Sentry', 'Errors and performance', '#362d59'], ['Notion', 'Docs and wikis', '#2f2f2f'], ['Figma', 'Design files', '#a259ff'],
  ['Gmail', 'Read, search and draft email', '#ea4335'], ['Google Calendar', 'Events and availability', '#4285f4'], ['Google Drive', 'Docs, Sheets and files', '#1a73e8'],
  ['Jira', 'Tickets and sprints', '#2684ff'], ['Stripe', 'Payments and customers', '#635bff'], ['Vercel', 'Deployments and logs', '#000000'],
  ['Supabase', 'Database and auth', '#3ecf8e'], ['Postgres', 'Query a database', '#336791'], ['Discord', 'Servers and messages', '#5865f2'],
  ['Docker', 'Containers and images', '#2496ed'],
];
const connectorsOf = () => D().connectors?.[W().id] || [];
const routinesOfWs = () => D().routines?.[W().id] || [];
const appColor = name => (SUGGESTED_APPS.find(x => x[0].toLowerCase() === String(name).toLowerCase()) || [0, 0, '#3a3a3a'])[2];
const appDesc = name => (SUGGESTED_APPS.find(x => x[0].toLowerCase() === String(name).toLowerCase()) || [0, ''])[1];
/** The app's real logo on a white tile, or its initial on its colour when there's no logo. */
function appTile(name, color = appColor(name), size = 40) {
  const logo = appLogo(name, Math.round(size * 0.58));
  return logo ? `<span class="app-tile logo" style="--s:${size}px">${logo}</span>` : `<span class="app-tile" style="--c:${color};--s:${size}px">${esc(String(name || '?')[0])}</span>`;
}
function renderAppsPage(el, opts = {}) {
  const q = (S.appsQ || '').toLowerCase();
  const installed = connectorsOf();
  const sugg = SUGGESTED_APPS.filter(([n, d]) => !installed.some(c => c.name.toLowerCase() === n.toLowerCase()) && (!q || fhas(n + ' ' + d, q)));
  el.innerHTML = `<div class="view">${opts.back ? '' : phoneBackBar('Connect apps')}<div class="page"><div class="page-inner apps">
    ${opts.back ? `<button class="m-subback" data-act="m-subback">${icon('back', 20)}You</button>` : ''}
    <h1>Connect apps</h1>
    <p class="lead">Connected apps reach every member as MCP tools, in every session in ${esc(tilde(W().dir))}.</p>
    <div class="m-search apps-search">${icon('search', 18)}<input id="appsq" placeholder="Search apps" value="${esc(S.appsQ || '')}" autocomplete="off"></div>
    <h2>Installed</h2>
    ${installed.length ? `<div class="y-group flat">${installed.map(c => `<div class="app-row">${appTile(c.name, (SUGGESTED_APPS.find(x => x[0].toLowerCase() === c.name.toLowerCase()) || [0, 0, '#3a3a3a'])[2])}
        <span class="app-b"><b>${esc(c.name)}</b><span class="muted">${esc(c.kind === 'command' ? [c.command, ...(c.args || [])].join(' ') : c.url)}</span></span>
        <span class="chip-state ${c.enabled === false ? 'off' : 'on'}">${c.enabled === false ? 'Disabled' : 'Added'}</span>
        <button class="switch ${c.enabled === false ? '' : 'on'}" data-conn-toggle="${c.id}" role="switch" aria-checked="${c.enabled !== false}" aria-label="Turn ${esc(c.name)} ${c.enabled === false ? 'on' : 'off'}"><i></i></button>
        <button class="icon-btn" data-conn-del="${c.id}" title="Remove">${icon('trash', 17)}</button></div>`).join('')}</div>`
      : '<div class="idle-note">No apps yet. Add one below, then ask a member to use it.</div>'}
    <h2>Suggested</h2>
    <div class="app-grid">${sugg.map(([n, d, col]) => `<button class="app-card" data-conn-add="${esc(n)}">${appTile(n, col)}<span class="app-b"><b>${esc(n)}</b><span class="muted">${esc(d)}</span></span><span class="app-add">Add</span></button>`).join('')}</div>
    <button class="btn wide-btn" data-conn-add="">${icon('plus', 16)}Add a custom connector</button>
  </div></div></div>`;
  const inp = el.querySelector('#appsq');
  inp.addEventListener('input', () => { S.appsQ = inp.value; const pos = inp.selectionStart; renderAppsPage(el, opts); const n = el.querySelector('#appsq'); n.focus(); n.setSelectionRange(pos, pos); });
}
function connectorModal(name = '', opts = {}) {
  modal(`<form class="modal cn-sheet">${name ? `<div class="cn-hero">${appTile(name, undefined, 56)}</div>` : ''}<h2>${name ? 'Connect ' + esc(name) : 'Add a custom connector'}</h2>
    <div class="sub">Crew passes connectors to each member's Claude Code session as MCP servers. Use the server details from the app's documentation.</div>
    <div class="field"><label for="cn-name">Name</label><input id="cn-name" name="name" value="${esc(name)}" required></div>
    <div class="field"><label for="cn-kind">Type</label><select id="cn-kind" name="kind"><option value="http">Remote HTTPS</option><option value="command">Command</option></select></div>
    <div data-k="http"><div class="field"><label for="cn-url">Server URL</label><input id="cn-url" name="url" placeholder="https://…" inputmode="url"></div>
      <div class="field"><label for="cn-h">HTTP headers</label><textarea id="cn-h" name="headers" rows="2" placeholder="Authorization: Bearer …"></textarea></div></div>
    <div data-k="command" hidden><div class="field"><label for="cn-cmd">Command</label><input id="cn-cmd" name="command" placeholder="npx"></div>
      <div class="field"><label for="cn-args">Arguments</label><input id="cn-args" name="args" placeholder="-y some-mcp-server"></div></div>
    <div class="form-err" id="ferr"></div>
    <div class="actions"><button type="button" class="btn" data-cancel>Cancel</button><button class="btn primary">${name ? 'Connect' : 'Add connector'}</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form');
    const kind = f.querySelector('[name=kind]');
    kind.onchange = () => f.querySelectorAll('[data-k]').forEach(d => d.hidden = d.dataset.k !== kind.value);
    f.querySelector('[data-cancel]').onclick = close;
    f.onsubmit = async e => {
      e.preventDefault();
      const nm = new FormData(f).get('name');
      try {
        await api('POST', '/api/connectors', { ...Object.fromEntries(new FormData(f)), wsId: W().id }); close();
        await refreshState(); if (S.view === 'chat') renderFeed(); else if (S.view === 'apps') renderMain();
        if (opts.retryMid) { notify({ logo: nm, title: `${nm} connected`, body: 'Picking your ask back up' }); retry(opts.retryMid); }
        else notify({ logo: nm, title: `${nm} connected`, body: 'Every member can use it now' });
      }
      catch (err) { $('#ferr').textContent = err.message; }
    };
  });
}

// schedules in plain words, like "Every weekday at 8:00 AM"
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function fmtClock(hhmm) { const [h, m] = String(hhmm || '09:00').split(':').map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
function describeSchedule(sch = {}) {
  if (sch.kind === 'interval') return `Every ${sch.every} ${sch.unit === 'hours' ? (Number(sch.every) === 1 ? 'hour' : 'hours') : 'minutes'}`;
  if (sch.kind === 'weekdays') return `Every weekday at ${fmtClock(sch.time)}`;
  if (sch.kind === 'weekly') return `Every ${DAY_NAMES[Number(sch.day ?? 1)]} at ${fmtClock(sch.time)}`;
  return `Every day at ${fmtClock(sch.time)}`;
}
function parseSchedule(text) {
  const m = text.match(/^\s*(?:every|each)\s+(weekday|day|morning|evening|night|monday|tuesday|wednesday|thursday|friday|saturday|sunday|(\d+)\s*(minutes?|mins?|hours?|hrs?|h))\b(?:\s+at\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?)?\s*[,:-]?\s*(.*)$/i);
  if (!m) return null;
  const w = m[1].toLowerCase(); const rest = m[7].trim();
  if (!rest) return null;
  let h = m[4] ? Number(m[4]) : w === 'morning' ? 9 : w === 'evening' ? 18 : w === 'night' ? 21 : 9;
  if (m[6]?.toLowerCase() === 'pm' && h < 12) h += 12;
  if (m[6]?.toLowerCase() === 'am' && h === 12) h = 0;
  const time = `${String(h).padStart(2, '0')}:${m[5] || '00'}`;
  let schedule;
  if (m[2]) schedule = { kind: 'interval', every: Math.max(5, Number(m[2])), unit: /^h/i.test(m[3]) ? 'hours' : 'minutes' };
  else if (w === 'weekday') schedule = { kind: 'weekdays', time };
  else if (DAY_NAMES.map(d => d.toLowerCase()).includes(w)) schedule = { kind: 'weekly', day: DAY_NAMES.map(d => d.toLowerCase()).indexOf(w), time };
  else schedule = { kind: 'daily', time };
  const name = rest.replace(/^(please\s+)?/i, '').split(/[.!?\n]/)[0].slice(0, 48).replace(/^./, ch => ch.toUpperCase());
  return { schedule, instruction: rest, name };
}
function routineModal(r = null, draft = {}) {
  const isNew = !r;
  const c = curChannel();
  const v = r || { name: draft.name || '', instruction: draft.instruction || '', agentId: draft.agentId || S.asker[c?.id] || c?.agentId || agents()[0]?.id, channelId: draft.channelId || c?.id, schedule: draft.schedule || { kind: 'weekdays', time: '08:00' } };
  const sch = v.schedule;
  modal(`<form class="modal"><h2>${isNew ? 'New routine' : 'Edit routine'}</h2>
    <div class="sub">A routine runs on its own. Its runs show up in the channel, and anything risky waits for you.</div>
    <div class="field"><label for="rt-name">Name</label><input id="rt-name" name="name" value="${esc(v.name)}" placeholder="Morning briefing" required></div>
    <div class="field"><label for="rt-ins">Instruction</label><textarea id="rt-ins" name="instruction" rows="3" placeholder="Summarize what changed yesterday and what's blocked." required>${esc(v.instruction)}</textarea></div>
    <div class="row"><div class="field"><label for="rt-ag">Member</label><select id="rt-ag" name="agentId">${agents().map(a => `<option value="${a.id}" ${a.id === v.agentId ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div>
      <div class="field"><label for="rt-ch">Posts in</label><select id="rt-ch" name="channelId">${W().channels.map(ch => `<option value="${ch.id}" ${ch.id === v.channelId ? 'selected' : ''}>${ch.dmAgentId ? '@' + esc(agentById(ch.dmAgentId)?.name || ch.name) : '#' + esc(ch.name)}</option>`).join('')}</select></div></div>
    <div class="field"><label for="rt-kind">When to run</label><div class="row">
      <select id="rt-kind" name="kind"><option value="weekdays" ${sch.kind === 'weekdays' ? 'selected' : ''}>Every weekday</option><option value="daily" ${sch.kind === 'daily' ? 'selected' : ''}>Every day</option><option value="weekly" ${sch.kind === 'weekly' ? 'selected' : ''}>Every week</option><option value="interval" ${sch.kind === 'interval' ? 'selected' : ''}>Repeat every…</option></select>
      <select name="day" data-s="weekly" aria-label="Day">${DAY_NAMES.map((d, i) => `<option value="${i}" ${Number(sch.day ?? 1) === i ? 'selected' : ''}>${d}</option>`).join('')}</select>
      <input type="time" name="time" value="${esc(sch.time || '08:00')}" data-s="time" aria-label="Time">
      <input type="number" name="every" min="5" value="${esc(sch.every || 30)}" data-s="interval" aria-label="Every">
      <select name="unit" data-s="interval" aria-label="Unit"><option value="minutes" ${sch.unit !== 'hours' ? 'selected' : ''}>minutes</option><option value="hours" ${sch.unit === 'hours' ? 'selected' : ''}>hours</option></select>
    </div><div class="muted" id="rt-words" style="margin-top:6px;font-size:.75rem"></div></div>
    <div class="form-err" id="ferr"></div>
    <div class="actions">${isNew ? '' : '<button type="button" class="btn danger" data-del>Delete routine</button>'}<button type="button" class="btn" data-cancel>Cancel</button><button class="btn primary">${isNew ? 'Create routine' : 'Save'}</button></div></form>`, (bg, close) => {
    const f = bg.querySelector('form');
    const read = () => { const d = Object.fromEntries(new FormData(f)); return d.kind === 'interval' ? { kind: 'interval', every: Number(d.every) || 30, unit: d.unit } : d.kind === 'weekly' ? { kind: 'weekly', day: Number(d.day), time: d.time } : { kind: d.kind, time: d.time }; };
    const sync = () => {
      const k = f.querySelector('[name=kind]').value;
      f.querySelectorAll('[data-s]').forEach(el => el.hidden = !(el.dataset.s === k || (el.dataset.s === 'time' && k !== 'interval')));
      $('#rt-words', bg).textContent = describeSchedule(read());
    };
    f.addEventListener('input', sync); sync();
    f.querySelector('[data-cancel]').onclick = close;
    f.querySelector('[data-del]')?.addEventListener('click', async () => { if (await ask(`Delete the routine "${r.name}"?`, 'Delete routine')) { await api('DELETE', `/api/routines/${r.id}`); close(); } });
    f.onsubmit = async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      const body = { name: d.name, instruction: d.instruction, agentId: d.agentId, channelId: d.channelId, schedule: read(), wsId: W().id };
      try { if (isNew) await api('POST', '/api/routines', body); else await api('PATCH', `/api/routines/${r.id}`, body); close(); toast(isNew ? `Routine created · ${describeSchedule(body.schedule)}` : 'Routine saved'); }
      catch (err) { $('#ferr').textContent = err.message; }
    };
  });
}
function routineDetail(id) {
  const r = routinesOfWs().find(x => x.id === id); if (!r) return toast('That routine was deleted');
  const a = agentById(r.agentId); const ch = W().channels.find(x => x.id === r.channelId);
  const runs = r.runs || [];
  const label = { running: 'Running', succeeded: 'Succeeded', failed: 'Failed', waiting: 'Waiting for you' };
  modal(`<div class="modal rt-detail">
    <div class="rt-head">${bloub(a, 36, { key: 'rt:' + r.id })}<div><h2>${esc(r.name)}</h2><div class="sub" style="margin:0">${esc(a?.name || '')} · ${ch ? (ch.dmAgentId ? 'DM' : '#' + esc(ch.name)) : ''} · <span class="chip-state ${r.enabled ? 'on' : 'off'}">${r.enabled ? 'Active' : 'Paused'}</span></div></div></div>
    <div class="rt-f"><span>Instruction</span><p>${esc(r.instruction)}</p></div>
    <div class="rt-f"><span>When to run</span><p>${esc(describeSchedule(r.schedule))}</p></div>
    <div class="rt-f"><span>Next run</span><p>${r.enabled && r.nextAt ? esc(new Date(r.nextAt).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })) : 'Paused'}</p></div>
    <div class="rt-btns"><button class="btn" data-rt="toggle">${r.enabled ? 'Pause' : 'Resume'}</button><button class="btn" data-rt="test">Test</button><button class="btn" data-rt="edit">Edit</button></div>
    <div class="rt-f"><span>Run history</span>${runs.length ? `<div class="rt-runs">${runs.map(x => `<button class="rt-run" data-run-thread="${x.threadId}"><span class="chip-state ${x.status}">${label[x.status] || x.status}</span><span>${x.test ? 'Test run · ' : ''}${esc(new Date(x.ts).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}</span>${icon('chevronRight', 16, 'y-chev')}</button>`).join('')}</div>` : '<p class="muted">No runs yet</p>'}</div>
    <div class="actions"><button class="btn danger" data-rt="delete">Delete routine</button><button class="btn primary" data-rt="close">Done</button></div></div>`, (bg, close) => {
    bg.addEventListener('click', async e => {
      const b = e.target.closest('[data-rt]'); const run = e.target.closest('[data-run-thread]');
      if (run) { close(); const f = chanOfThread(run.dataset.runThread); if (f) { S.chan[W().id] = f.c.id; S.thread[f.c.id] = f.t.id; persist(); setView('chat'); } return; }
      if (!b) return;
      const k = b.dataset.rt;
      if (k === 'close') return close();
      if (k === 'toggle') { await api('PATCH', `/api/routines/${r.id}`, { enabled: !r.enabled }); close(); return toast(r.enabled ? 'Routine paused' : 'Routine resumed'); }
      if (k === 'test') { b.textContent = 'Running…'; b.disabled = true; try { await api('POST', `/api/routines/${r.id}/test`); setTimeout(() => { close(); routineDetail(r.id); }, 700); } catch { b.textContent = "Couldn't start a test run"; } return; }
      if (k === 'edit') { close(); return routineModal(r); }
      if (k === 'delete') { if (await ask(`Delete the routine "${r.name}"?`, 'Delete routine')) { await api('DELETE', `/api/routines/${r.id}`); close(); } }
    });
  });
}
function renderRoutinesPage(el, opts = {}) {
  const list = routinesOfWs();
  el.innerHTML = `<div class="view">${opts.back ? '' : phoneBackBar('Routines')}<div class="page"><div class="page-inner">
    ${opts.back ? `<button class="m-subback" data-act="m-subback">${icon('back', 20)}You</button>` : ''}
    <div style="display:flex;align-items:center;gap:12px"><h1 style="flex:1">Routines</h1><button class="btn primary" data-act="new-routine">${icon('plus', 16)}New routine</button></div>
    <p class="lead">Work members do on a schedule. Or just type it: "every weekday at 8am, summarize yesterday's changes".</p>
    ${list.length ? `<div class="y-group flat">${list.map(r => { const a = agentById(r.agentId); return `<div class="app-row rt-row" data-routine-open="${r.id}">${bloub(a, 34, { key: 'rt:' + r.id })}<span class="app-b"><b>${esc(r.name)}</b><span class="muted">${r.enabled ? esc(describeSchedule(r.schedule)) : 'Paused'} · ${esc(a?.name || '')}</span></span><button class="switch ${r.enabled ? 'on' : ''}" data-rt-toggle="${r.id}" role="switch" aria-checked="${r.enabled}" aria-label="${r.enabled ? 'Pause' : 'Resume'} ${esc(r.name)}"><i></i></button></div>`; }).join('')}</div>`
      : `<div class="idle-note">${icon('o-clock', 18)} Ask in chat to set a routine.</div>`}
  </div></div></div>`;
}

// ---------------------------------------------------------------- live updates
function connect() {
  const es = new EventSource('/api/events');
  es.addEventListener('state', e => {
    const prevWs = W()?.id;
    S.data = JSON.parse(e.data);
    if (W().id !== prevWs) return renderAll();
    renderRail(); renderSidebar(); renderUserbar();
    if (S.view === 'chat') {
      const c = curChannel(); const t = curThread();
      const room = $('#room');
      if (room && c?.kind === 'room' && room.dataset.room === c.id && !S.roomChat?.[c.id]) drawRoomSoon();   // refresh the room in place
      else if (!$('#feed') || feedThread !== t?.id) renderMain();
      else { renderTabs(); renderHead(); updateSend(); renderTyping(); if (S.panel.changes) renderChanges(); if (!isThreadWorking(t.id) && !$('#followups')) refreshFollowups(); }
    } else if (S.view === 'home') refreshHome();
    else if (S.view === 'grid') gridHeads();
    else if (S.view === 'agents' || S.view === 'apps' || S.view === 'routines') { if (!$('.modal-bg') && document.activeElement?.id !== 'appsq') renderMain(); }
    renderActivity();
    if (isPhone()) { renderTabbar(); if (S.m.tab !== 'home' && !S.m.inChat && !['msearch', 'appsq'].includes(document.activeElement?.id)) renderPhoneTab(); }
    if (S.panel.members) renderMembers();
  });
  es.addEventListener('saveError', e => { const d = JSON.parse(e.data); notify({ title: 'Crew can\'t save right now', body: d.error, kind: 'error' }); });
  es.addEventListener('threadReset', async e => {
    const { threadId } = JSON.parse(e.data);
    S.messages[threadId] = await api('GET', `/api/threads/${threadId}/messages`).catch(() => S.messages[threadId] || []);
    if (curThread()?.id === threadId && $('#feed')) renderFeed('open');
  });
  es.addEventListener('messageDeleted', e => {
    const { threadId, id } = JSON.parse(e.data);
    S.messages[threadId] = (S.messages[threadId] || []).filter(m => m.id !== id);
    const node = $(`#feed [data-mid="${id}"]`);
    if (node) { node.classList.add('leaving'); setTimeout(() => { node.remove(); refreshFollowups(); }, 220); }
  });
  es.addEventListener('running', e => {
    D().running = JSON.parse(e.data).running;
    // Who is working changed: redraw the rail tiles and the live sessions under channels.
    const sig = D().running.map(r => r.threadId + ':' + r.agentId).sort().join();
    if (sig !== S.runSig) { S.runSig = sig; renderRail(); renderSidebar(); drawRoomSoon(); renderCallBars(); }
    applyRunning(); renderTyping(); gridHeads(); if (isPhone()) renderTabbar();
  });
  es.addEventListener('message', e => {
    const { threadId, message } = JSON.parse(e.data);
    upsertMessage(threadId, message);
    gridOnMessage(threadId, message);
    if ($('#room')) drawRoomSoon();
    canvasOnMessage(threadId, message);
    if (message.role === 'agent' && message.status !== 'working') { if (S.view === 'inbox') renderMain(); }
    if (S.view === 'home' && message.role === 'agent' && ['done', 'error'].includes(message.status)) refreshHome();
    if (isPhone() && message.role === 'agent' && ['done', 'error'].includes(message.status)) loadInbox().then(() => { renderTabbar(); if (S.m.tab === 'activity' && !S.m.inChat) renderPhoneTab(); });
  });
  es.addEventListener('term', e => {
    const { wsId, line } = JSON.parse(e.data);
    if (wsId !== W().id) return;
    S.term.lines.push(line);
    const box = $('#tlines');
    if (box) {
      const tb = $('#tbody'); const stick = tb.scrollHeight - tb.scrollTop - tb.clientHeight < 60;
      box.insertAdjacentHTML('beforeend', termLine(line));
      if (stick) tb.scrollTop = tb.scrollHeight;
    }
  });
  es.addEventListener('termStatus', e => {
    const d = JSON.parse(e.data);
    if (d.wsId !== W().id) return;
    S.term.busy = d.busy; if (d.model) S.term.model = d.model;
    const input = $('#tin'); const had = document.activeElement === input; const val = input?.value;
    renderTerminal();
    if (had) { $('#tin').value = val; $('#tin').focus(); }
  });
  es.addEventListener('termClear', e => { const d = JSON.parse(e.data); if (d.wsId === W().id) { S.term.lines = []; renderTerminal(); } });
  es.onerror = () => { /* EventSource retries on its own */ };
  es.onopen = async () => {
    // Re-sync after a reconnect.
    if (!S.data) return;
    await refreshState();
    const t = curThread(); if (t) S.messages[t.id] = await api('GET', `/api/threads/${t.id}/messages`);
    renderAll();
  };
}

// ---------------------------------------------------------------- phone: Back closes what's on top
// On a phone, the Back button or back gesture closes the top layer (a sheet, a dialog, a full-screen panel,
// the open chat) instead of leaving Crew. Crew keeps one history entry per open layer.
const nav = { depth: 0, silent: 0, raf: 0 };
function navLayers() {
  if (!isPhone()) return 0;
  return document.querySelectorAll('.sheet-bg:not(.out)').length + document.querySelectorAll('#overlay .modal-bg:not(.out)').length
    + ($('#app')?.classList.contains('mobile-panel') ? 1 : 0) + (S.m?.inChat ? 1 : 0);
}
function navSync() {
  cancelAnimationFrame(nav.raf);
  nav.raf = requestAnimationFrame(() => {
    const want = navLayers();
    while (nav.depth < want) { history.pushState({ crew: ++nav.depth }, ''); }
    if (nav.depth > want) { const n = nav.depth - want; nav.depth = want; nav.silent++; history.go(-n); }   // closed by a tap: drop those entries
  });
}
addEventListener('popstate', () => {
  if (nav.silent) { nav.silent--; return; }
  if (nav.depth > 0) nav.depth--;
  if (!isPhone()) return;
  const sh = [...document.querySelectorAll('.sheet-bg:not(.out)')].pop();
  if (sh) return closeSheets();
  const mb = [...document.querySelectorAll('#overlay .modal-bg:not(.out)')].pop();
  if (mb) return mb.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  if ($('#app').classList.contains('mobile-panel')) { if (S.panel.canvas) return closeCanvas(); if (S.panel.cc) return closeCC(); return phoneBack(); }
  if (S.m?.inChat) return phoneBack();
});
new MutationObserver(navSync).observe(document.body, { childList: true, subtree: false });
(function watchLayers() {
  const go = () => { const o = $('#overlay'), a = $('#app'); if (o) new MutationObserver(navSync).observe(o, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); if (a) new MutationObserver(navSync).observe(a, { attributes: true, attributeFilter: ['class'] }); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', go); else go();
})();

(async function boot() {
  S.data = await api('GET', '/api/state');
  // Canvas you left open, or minimized, comes back (for the conversation it belongs to).
  if (S.canvas && !chanOfThread(S.canvas.threadId)) { S.canvas = null; S.cvMin = false; }
  if (S.canvas && S.cvMin) S.panel.canvas = false;
  renderAll();
  if (S.cvMin) renderCvDock();
  loadTerminal();
  connect();
  setTimeout(welcome, 400);
})();
