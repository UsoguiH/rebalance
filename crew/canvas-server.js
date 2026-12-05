// Canvas, server side: everything a member can show beside the chat.
//   - workspace files served raw (PDF, HTML, images) under /raw/<wsId>/<path>, so relative links work
//   - Word files (.docx) turned into simple HTML (headings, bold/italic, lists, tables)
//   - which files and localhost URLs a turn produced, so the chat can offer them in Canvas
//   - a TCP mirror for a member's dev server, for when Crew is opened from another device
//   - a real Chrome the members drive (Playwright MCP over CDP), streamed live to Canvas
// Zero dependencies, like the rest of Crew.

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import net from 'node:net';
import zlib from 'node:zlib';
import { spawn, execFileSync } from 'node:child_process';

export const RAW_MIME = {
  '.pdf': 'application/pdf', '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.csv': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

// Which Canvas view a file opens in.
export function canvasKind(file) {
  const ext = path.extname(String(file || '')).toLowerCase();
  if (['.md', '.markdown', '.txt'].includes(ext)) return 'doc';
  if (ext === '.pdf') return 'pdf';
  if (ext === '.docx') return 'docx';
  if (['.html', '.htm'].includes(ext)) return 'html';
  if (['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'].includes(ext)) return 'image';
  return null;
}

// ---------------------------------------------------------------- raw files
export async function serveRaw(res, root0, rel) {
  const root = path.resolve(root0);
  const full = path.resolve(root, rel || '.');
  if (full !== root && !full.startsWith(root + path.sep)) { res.writeHead(403); return res.end('Path outside workspace'); }
  try { const real = await fsp.realpath(full), realRoot = await fsp.realpath(root); if (real !== realRoot && !real.startsWith(realRoot + path.sep)) { res.writeHead(403); return res.end('Path outside workspace'); } } catch { res.writeHead(404); return res.end('Not found'); }
  let st; try { st = await fsp.stat(full); } catch { res.writeHead(404); return res.end('Not found'); }
  if (!st.isFile()) { res.writeHead(404); return res.end('Not found'); }   // sockets, pipes, devices, folders
  const ext = path.extname(full).toLowerCase();
  const type = RAW_MIME[ext] || 'application/octet-stream';
  const headers = { 'Content-Type': type, 'Content-Length': st.size, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  // Pages a member wrote run sandboxed: scripts work, but they can't act as Crew.
  if (/html|svg/.test(type)) headers['Content-Security-Policy'] = 'sandbox allow-scripts allow-forms allow-popups allow-modals';
  const stream = fs.createReadStream(full);
  stream.once('error', () => { if (!res.headersSent) { res.writeHead(404); res.end('Not found'); } else res.destroy(); });
  stream.once('open', () => { res.writeHead(200, headers); stream.pipe(res); });
}

// ---------------------------------------------------------------- .docx → HTML
// Read in one pass over the XML (time grows with the file, never faster), and never unpack more than
// 25 MB, so a malformed or "zip bomb" document can't freeze Crew or fill its memory.
const DOCX_MAX = 25 * 1024 * 1024;
function unzip(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('Not a zip file');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = {};
  for (let n = 0; n < count && p + 46 <= buf.length && buf.readUInt32LE(p) === 0x02014b50; n++) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), full = buf.readUInt32LE(p + 24);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    files[name] = () => {
      if (full > DOCX_MAX) throw new Error('This document is too large to preview. Download it to open it.');
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
      const data = buf.subarray(start, start + size);
      if (method === 0) return data;
      if (method !== 8) throw new Error('This document uses a compression Crew can\'t read.');
      try { return zlib.inflateRawSync(data, { maxOutputLength: DOCX_MAX }); }
      catch (e) { throw new Error(/max|buffer|range/i.test(e.message) ? 'This document is too large to preview. Download it to open it.' : 'This document is damaged.'); }
    };
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}
const xmlText = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export async function docxToHtml(full) {
  const st = await fsp.stat(full);
  if (st.size > DOCX_MAX) throw new Error('This document is too large to preview. Download it to open it.');
  const files = unzip(await fsp.readFile(full));
  if (!files['word/document.xml']) throw new Error('Not a Word document');
  const xml = files['word/document.xml']().toString('utf8');
  // One pass over tags and text with a small state machine.
  const TOK = /<(\/?)([\w:]+)([^>]*?)(\/?)>|([^<]+)/g;
  const on = attrs => { const v = attrs.match(/w:val="([^"]*)"/)?.[1]; return v == null || !/^(0|false|none)$/i.test(v); };
  let out = '', list = null, inBody = false;
  let para = null, run = null, inRPr = false, inT = false;
  const tables = [];   // stack of { rows, row, cell }
  const closeList = () => { if (list) { out += `</${list}>`; list = null; } };
  const flushRun = () => {
    if (!run || !para || !run.text) { run = null; return; }
    let t = escHtml(run.text).replace(/\n/g, '<br>');
    if (run.b) t = `<strong>${t}</strong>`; if (run.i) t = `<em>${t}</em>`; if (run.u) t = `<u>${t}</u>`;
    para.html += t; run = null;
  };
  const emitPara = () => {
    if (!para) return; flushRun();
    const style = para.style, h = /^Title$/i.test(style) ? 1 : +(style.match(/^Heading(\d)$/i)?.[1] || 0);
    const tag = h ? `h${Math.min(h + (/^Title$/i.test(style) ? 0 : 1), 4)}` : para.list ? 'li' : 'p';
    const html = para.html; const ordered = /List ?Number/i.test(style); para = null;
    const tb = tables[tables.length - 1];
    if (tb) { if (tb.cell) tb.cell.push(html); return; }
    if (tag === 'li') { const want = ordered ? 'ol' : 'ul'; if (list !== want) { closeList(); out += `<${want}>`; list = want; } out += `<li>${html}</li>`; return; }
    closeList(); if (html) out += `<${tag}>${html}</${tag}>`;
  };
  let m;
  while ((m = TOK.exec(xml))) {
    if (m[5] != null) { if (inT && run) run.text += xmlText(m[5]); continue; }
    const close = m[1] === '/', name = m[2], attrs = m[3], self = m[4] === '/';
    if (name === 'w:body') { inBody = !close; continue; }
    if (!inBody) continue;
    switch (name) {
      case 'w:p': if (close) emitPara(); else { emitPara(); para = { style: '', list: false, html: '' }; if (self) emitPara(); } break;
      case 'w:pStyle': if (para) para.style = attrs.match(/w:val="([^"]+)"/)?.[1] || ''; break;
      case 'w:numPr': if (para && !close) para.list = true; break;
      case 'w:r': if (close) flushRun(); else if (!self) { flushRun(); run = { text: '', b: false, i: false, u: false }; } break;
      case 'w:rPr': inRPr = !close && !self; break;
      case 'w:b': if (run && inRPr) run.b = on(attrs); break;
      case 'w:i': if (run && inRPr) run.i = on(attrs); break;
      case 'w:u': if (run && inRPr) run.u = on(attrs); break;
      case 'w:t': inT = !close && !self; break;
      case 'w:tab': if (run) run.text += '\t'; break;
      case 'w:br': case 'w:cr': if (run) run.text += '\n'; break;
      case 'w:tbl':
        if (!close) { emitPara(); closeList(); tables.push({ rows: [], row: null, cell: null }); }
        else { emitPara(); const tb = tables.pop(); if (!tb) break; const html = `<table>${tb.rows.map((r, i) => `<tr>${r.map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table>`; const outer = tables[tables.length - 1]; if (outer?.cell) outer.cell.push(html); else out += html; }
        break;
      case 'w:tr': { const tb = tables[tables.length - 1]; if (!tb) break; if (!close) tb.row = []; else if (tb.row) { tb.rows.push(tb.row); tb.row = null; } break; }
      case 'w:tc': { const tb = tables[tables.length - 1]; if (!tb) break; if (!close) tb.cell = []; else { emitPara(); if (tb.row && tb.cell) tb.row.push(tb.cell.join('<br>')); tb.cell = null; } break; }
    }
  }
  emitPara(); closeList();
  return out;
}

// ---------------------------------------------------------------- what a turn produced
const LOCAL_URL = /\bhttps?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1?\])(?::\d{2,5})(?:\/[^\s'"`<>)\]]*)?/gi;
export function localUrls(text) {
  return [...new Set((String(text || '').match(LOCAL_URL) || []).map(u => u.replace(/[.,;:]+$/, '').replace('0.0.0.0', 'localhost').replace(/\[::1?\]/, 'localhost')))];
}
// File names in any language: "Saved تقرير.pdf" counts as much as "Saved report.pdf".
const OUT_FILE = /(?:^|[\s'"=(>])((?:\.{0,2}\/)?[\p{L}\p{M}\p{N}_@~.\/-]*[\p{L}\p{M}\p{N}_-]\.(?:pdf|docx|html?|png|jpe?g|gif|webp|svg|md))(?=$|[\s'")<;,&|،؛؟])/giu;
// Files and previews a turn made: written files, files a shell command produced (a PDF printed
// by a script, a simulator screenshot), localhost URLs from a dev server, and Chrome use.
export function canvasItems(msg, cwd, crewPort) {
  const items = []; const seen = new Set();
  const add = it => { const k = it.kind + ':' + (it.path || it.url || ''); if (!seen.has(k)) { seen.add(k); items.push(it); } };
  const since = (msg.startedAt || 0) - 2000;
  const relOf = p => { const full = path.resolve(cwd, p); return full.startsWith(cwd + path.sep) ? full.slice(cwd.length + 1) : null; };
  for (const b of msg.blocks || []) {
    if (b.kind !== 'tool' || b.status === 'error') continue;
    if ((b.verb === 'wrote' || b.verb === 'edited') && b.file && canvasKind(b.file) && !path.isAbsolute(b.file) && !b.file.startsWith('..')) add({ kind: canvasKind(b.file), path: b.file });
    if (b.name === 'Bash' || b.name === 'BashOutput') {
      for (const m of String((b.input?.command || '') + '\n' + (b.result || '')).matchAll(OUT_FILE)) {
        const rel = relOf(m[1].replace(/^~\//, '')); const kind = rel && canvasKind(rel);
        if (!kind || kind === 'doc') continue;
        try { if (fs.statSync(path.join(cwd, rel)).mtimeMs >= since) add({ kind, path: rel }); } catch { }
      }
    }
    if (b.name?.startsWith('mcp__chrome__')) {   // one Chrome card per reply, at the last page it opened
      const url = b.input?.url || String(b.result || '').match(/^URL: (\S+)/m)?.[1] || null;
      const it = items.find(x => x.kind === 'chrome');
      if (it) { if (url) it.url = url; } else add({ kind: 'chrome', url });
    }
    for (const u of localUrls(b.result)) if (!u.includes(':' + crewPort)) add({ kind: 'web', url: u });
  }
  for (const b of msg.blocks || []) if (b.kind === 'text') for (const u of localUrls(b.text)) if (!u.includes(':' + crewPort)) add({ kind: 'web', url: u });
  return items.slice(-6);
}

// ---------------------------------------------------------------- dev server mirror
// A member's dev server listens on this computer's localhost. When Crew is opened from a phone,
// "localhost" means the phone, so Crew forwards a port of its own to it (raw TCP: pages, assets
// and hot reload all work, with no path rewriting).
const mirrors = new Map();
export function mirrorPort(port, host) {
  if (mirrors.has(port)) return mirrors.get(port);
  const p = new Promise((resolve, reject) => {
    const srv = net.createServer(sock => {
      const up = net.connect(port, '127.0.0.1');
      sock.pipe(up).pipe(sock);
      up.on('error', () => sock.destroy()); sock.on('error', () => up.destroy());
    });
    srv.on('error', reject);
    srv.listen(0, host, () => resolve(srv.address().port));
  });
  mirrors.set(port, p);
  p.catch(() => mirrors.delete(port));
  return p;
}

// ---------------------------------------------------------------- Chrome
export function findChrome() {
  if (process.env.CREW_CHROME) return process.env.CREW_CHROME;
  const cands = process.platform === 'darwin'
    ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
    : process.platform === 'win32'
      ? [`${process.env['PROGRAMFILES']}\\Google\\Chrome\\Application\\chrome.exe`, `${process.env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`, `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`, `${process.env['PROGRAMFILES(X86)']}\\Microsoft\\Edge\\Application\\msedge.exe`]
      : [];
  for (const c of cands) if (c && fs.existsSync(c)) return c;
  if (process.platform !== 'win32') for (const n of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
    try { const p = execFileSync('which', [n], { encoding: 'utf8' }).trim(); if (p) return p; } catch { }
  }
  return null;
}

const KEYS = { Enter: 13, Backspace: 8, Tab: 9, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Delete: 46, Home: 36, End: 35, PageUp: 33, PageDown: 34 };

export function createChrome({ dataDir, log = () => { }, onSpawn = () => { } }) {
  const bin = findChrome();
  const port = Number(process.env.CREW_CDP_PORT || 9333);
  const base = `http://127.0.0.1:${port}`;
  const headless = process.env.CREW_CHROME_HEADLESS !== '0';
  const hasWS = typeof WebSocket === 'function';
  let proc = null, starting = null;
  const watchers = new Set();
  let cur = null;            // { id, ws, send, url, title }
  let frame = null;          // { data, w, h }
  let mobile = false;
  const knownIds = new Set();
  let poll = null, lastSent = 0, pendingFrame = null;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  const up = async () => { try { const r = await fetch(base + '/json/version'); return r.ok; } catch { return false; } };
  async function ensure() {
    if (!bin) return false;
    if (await up()) return true;
    if (starting) return starting;
    starting = (async () => {
      const args = [`--remote-debugging-port=${port}`, '--remote-debugging-address=127.0.0.1', `--user-data-dir=${path.join(dataDir, 'chrome')}`,
        '--no-first-run', '--no-default-browser-check', '--window-size=1280,860', '--disable-features=Translate', ...(headless ? ['--headless=new', '--hide-scrollbars'] : [])];
      if (process.getuid?.() === 0) args.push('--no-sandbox');
      if (process.platform === 'linux') args.push('--disable-dev-shm-usage');
      proc = spawn(bin, [...args, 'about:blank'], { stdio: 'ignore' });
      onSpawn(proc);
      proc.on('exit', () => { proc = null; });
      for (let i = 0; i < 60 && !(await up()); i++) await sleep(200);
      starting = null;
      const ok = await up();
      log(ok ? `Chrome ready on ${base}` : 'Chrome did not start');
      return ok;
    })();
    return starting;
  }
  // Crew's own browser tools (browser-mcp.js) drive this Chrome over CDP: nothing to download.
  const mcpServer = () => bin && hasWS ? { command: process.execPath, args: [new URL('./browser-mcp.js', import.meta.url).pathname], env: { CREW_CDP: base } } : null;

  function emit(ev, data) {
    const line = `event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const res of watchers) res.write(line);
  }
  function sendFrame() {
    if (!pendingFrame) return;
    lastSent = Date.now(); emit('frame', pendingFrame); pendingFrame = null;
  }
  function connect(wsUrl) {
    const ws = new WebSocket(wsUrl);
    let id = 0; const pending = new Map();
    const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); try { ws.send(JSON.stringify({ id: i, method, params })); } catch { r({}); } });
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.id) { pending.get(m.id)?.(m.result || m); pending.delete(m.id); return; }
      if (m.method === 'Page.screencastFrame') {
        send('Page.screencastFrameAck', { sessionId: m.params.sessionId });
        frame = { data: m.params.data, w: m.params.metadata.deviceWidth, h: m.params.metadata.deviceHeight };
        pendingFrame = frame;
        const wait = 110 - (Date.now() - lastSent);   // about 9 frames a second at most
        if (wait <= 0) sendFrame(); else setTimeout(sendFrame, wait);
      }
      if (m.method === 'Page.frameNavigated' && !m.params.frame.parentId) { cur.url = m.params.frame.url; emit('info', info()); }
    };
    return new Promise((resolve, reject) => { ws.onopen = () => resolve({ ws, send }); ws.onerror = () => reject(new Error('CDP connection failed')); ws.onclose = () => { if (cur?.ws === ws) cur = null; }; });
  }
  const info = () => ({ url: cur?.url || '', title: cur?.title || '', mobile, running: !!bin, w: frame?.w, h: frame?.h });
  async function pages() { try { return (await (await fetch(base + '/json/list')).json()).filter(t => t.type === 'page' && !t.url.startsWith('devtools://')); } catch { return []; } }
  async function attach(t) {
    try { cur?.ws.close(); } catch { }
    const c = await connect(t.webSocketDebuggerUrl);
    cur = { id: t.id, ...c, url: t.url, title: t.title };
    await c.send('Page.enable');
    if (mobile) await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await c.send('Page.startScreencast', { format: 'jpeg', quality: 62, maxWidth: 1280, maxHeight: 1000, everyNthFrame: 1 });
    emit('info', info());
  }
  // Follow the page the member is using: a new tab wins, a closed one falls back to the next.
  async function follow() {
    const list = await pages();
    if (!list.length) return;
    const fresh = list.find(t => !knownIds.has(t.id));
    list.forEach(t => knownIds.add(t.id));
    const still = cur && list.find(t => t.id === cur.id);
    const target = fresh || still || list[0];
    if (!cur || target.id !== cur.id) await attach(target).catch(e => log(e.message));
    else if (still && (still.title !== cur.title)) { cur.title = still.title; cur.url = still.url; emit('info', info()); }
  }
  async function watch(req, res) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write('retry: 2000\n\n');
    if (!bin) { res.write(`event: info\ndata: ${JSON.stringify({ running: false, reason: 'Chrome was not found on this computer. Install Google Chrome, or set CREW_CHROME to its path.' })}\n\n`); return; }
    if (!hasWS) { res.write(`event: info\ndata: ${JSON.stringify({ running: false, reason: 'The live view needs Node 22 or newer.' })}\n\n`); return; }
    watchers.add(res);
    req.on('close', () => { watchers.delete(res); if (!watchers.size) stop(); });
    await ensure();
    if (!poll) { poll = setInterval(() => follow().catch(() => { }), 1000); await follow().catch(() => { }); }
    res.write(`event: info\ndata: ${JSON.stringify(info())}\n\n`);
    if (frame) res.write(`event: frame\ndata: ${JSON.stringify(frame)}\n\n`);
  }
  function stop() {
    clearInterval(poll); poll = null;
    if (cur) { cur.send('Page.stopScreencast').catch(() => { }); try { cur.ws.close(); } catch { } cur = null; }
  }
  // What you do in the Canvas view goes to the same page the member is driving.
  async function input(b) {
    if (!cur) { await ensure(); await follow(); }
    if (!cur) throw new Error('Chrome is not running');
    const s = cur.send;
    const W = frame?.w || 1280, H = frame?.h || 860;
    const x = Math.round((+b.x || 0) * W), y = Math.round((+b.y || 0) * H);
    switch (b.type) {
      case 'click':
        await s('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
        await s('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
        await s('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
        break;
      case 'scroll': await s('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: +b.dx || 0, deltaY: +b.dy || 0 }); break;
      case 'text': await s('Input.insertText', { text: String(b.text || '').slice(0, 2000) }); break;
      case 'key': {
        const code = KEYS[b.key]; if (!code) break;
        const ev = { key: b.key, code: b.key, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code };
        await s('Input.dispatchKeyEvent', { type: 'keyDown', ...ev, ...(b.key === 'Enter' ? { text: '\r' } : {}) });
        await s('Input.dispatchKeyEvent', { type: 'keyUp', ...ev });
        break;
      }
      case 'navigate': {
        let u = String(b.url || '').trim(); if (!u) break;
        if (!/^[a-z]+:/i.test(u)) u = /^(localhost|127\.)/.test(u) ? 'http://' + u : (/\s/.test(u) || !/\./.test(u)) ? 'https://duckduckgo.com/?q=' + encodeURIComponent(u) : 'https://' + u;
        if (/^(javascript|file|chrome|devtools):/i.test(u)) throw new Error('That address can\'t be opened here');
        await s('Page.navigate', { url: u }); break;
      }
      case 'back': case 'forward': {
        const h = await s('Page.getNavigationHistory');
        const e = h.entries?.[h.currentIndex + (b.type === 'back' ? -1 : 1)];
        if (e) await s('Page.navigateToHistoryEntry', { entryId: e.id });
        break;
      }
      case 'reload': await s('Page.reload'); break;
      case 'mobile':
        mobile = !!b.on;
        if (mobile) await s('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
        else await s('Emulation.clearDeviceMetricsOverride');
        await s('Page.stopScreencast'); await s('Page.startScreencast', { format: 'jpeg', quality: 62, maxWidth: 1280, maxHeight: 1000 });
        emit('info', info());
        break;
    }
    return info();
  }
  function shutdown() { stop(); try { proc?.kill(); } catch { } }
  return { available: !!bin, bin, port, ensure, mcpServer, watch, input, shutdown, info };
}
