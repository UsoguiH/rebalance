#!/usr/bin/env node
// Crew's browser tools: a small MCP server (stdio) that drives the Chrome Crew started, over the
// Chrome DevTools Protocol. Members get mcp__chrome__* tools; the owner watches the same page live
// in Canvas. No dependencies (needs Node 22+ for the built-in WebSocket).
//
//   CREW_CDP=http://127.0.0.1:9333 node browser-mcp.js

const CDP = process.env.CREW_CDP || 'http://127.0.0.1:9333';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------------------------------------------------------------- CDP
let page = null;   // { id, send, ws }
async function targets() { return (await (await fetch(CDP + '/json/list')).json()).filter(t => t.type === 'page' && !t.url.startsWith('devtools://')); }
async function waitForChrome() {
  for (let i = 0; i < 50; i++) { try { if ((await fetch(CDP + '/json/version')).ok) return; } catch { } await sleep(200); }
  throw new Error('Chrome is not running. Open Canvas in Crew, or restart Crew.');
}
function connect(t) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    let id = 0; const pending = new Map(); const waiters = new Set();
    const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.id) { const p = pending.get(m.id); pending.delete(m.id); if (m.error) p?.rej(new Error(m.error.message)); else p?.res(m.result); return; }
      for (const w of waiters) w(m);
    };
    ws.onopen = () => resolve({ id: t.id, ws, send, on: f => { waiters.add(f); return () => waiters.delete(f); } });
    ws.onerror = () => reject(new Error('Could not connect to Chrome'));
    ws.onclose = () => { if (page?.ws === ws) page = null; };
  });
}
async function cur() {
  if (page) return page;
  await waitForChrome();
  let list = await targets();
  if (!list.length) { await fetch(CDP + '/json/new?about:blank', { method: 'PUT' }); list = await targets(); }
  page = await connect(list[0]);
  await page.send('Page.enable'); await page.send('Runtime.enable');
  return page;
}
async function evaluate(expr) {
  const p = await cur();
  const r = await p.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function settle(ms = 8000) {
  const end = Date.now() + ms;
  await sleep(250);
  while (Date.now() < end) {
    try { if (await evaluate('document.readyState') === 'complete') break; } catch { }
    await sleep(200);
  }
  await sleep(150);
}
async function where() { const v = await evaluate('({ url: location.href, title: document.title })'); return `Page: ${v.title || '(no title)'}\nURL: ${v.url}`; }

// The page as text: headings and text, plus every control with a ref ([e12]) to click or type into.
const SNAPSHOT = String.raw`(() => {
  const vis = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const name = el => (el.getAttribute('aria-label') || el.labels?.[0]?.innerText || el.getAttribute('placeholder') || el.getAttribute('title') || el.innerText || el.value || el.getAttribute('alt') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  let n = 0; const out = [];
  document.querySelectorAll('[data-crew-ref]').forEach(e => e.removeAttribute('data-crew-ref'));
  const CTRL = 'a[href],button,input:not([type=hidden]),textarea,select,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=switch],[contenteditable=""],[contenteditable=true],[onclick]';
  const walk = el => {
    if (out.length > 600) return;
    for (const c of el.children) {
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'SVG'].includes(c.tagName.toUpperCase())) continue;
      if (!vis(c)) continue;
      if (c.matches(CTRL)) {
        const ref = 'e' + (++n); c.setAttribute('data-crew-ref', ref);
        const t = c.tagName.toLowerCase();
        const kind = t === 'a' ? 'link' : t === 'input' ? (['checkbox', 'radio', 'submit', 'button'].includes(c.type) ? c.type : 'textbox') : t === 'textarea' ? 'textbox' : t === 'select' ? 'select' : c.getAttribute('role') || 'button';
        let line = '[' + ref + '] ' + kind + ' "' + name(c) + '"';
        if (kind === 'textbox') line += ' value="' + String(c.value || c.innerText || '').slice(0, 60) + '"';
        if (kind === 'checkbox' || kind === 'radio') line += c.checked ? ' (checked)' : '';
        if (kind === 'select') line += ' options: ' + [...c.options].slice(0, 12).map(o => o.text.trim()).join(' | ');
        if (kind === 'link') { const h = c.getAttribute('href'); if (h && !h.startsWith('javascript')) line += ' -> ' + h.slice(0, 80); }
        out.push(line);
        continue;
      }
      const t = c.tagName;
      if (/^H[1-6]$/.test(t)) { out.push('#'.repeat(+t[1]) + ' ' + c.innerText.replace(/\s+/g, ' ').trim().slice(0, 140)); continue; }
      if (['P', 'LI', 'TD', 'TH', 'LABEL', 'BLOCKQUOTE', 'PRE', 'FIGCAPTION', 'DT', 'DD'].includes(t) && !c.querySelector(CTRL)) {
        const s = c.innerText.replace(/\s+/g, ' ').trim(); if (s) out.push((t === 'LI' ? '- ' : '') + s.slice(0, 300)); continue;
      }
      if (!c.children.length) { const s = (c.innerText || '').replace(/\s+/g, ' ').trim(); if (s) out.push(s.slice(0, 200)); continue; }
      walk(c);
    }
  };
  walk(document.body || document.documentElement);
  return out.join('\n').slice(0, 14000);
})()`;

async function pointAt(ref, text) {
  const sel = ref ? JSON.stringify(`[data-crew-ref="${ref}"]`) : null;
  const r = await evaluate(`(() => {
    let el = ${sel ? `document.querySelector(${sel})` : 'null'};
    if (!el && ${JSON.stringify(text || '')}) {
      const want = ${JSON.stringify((text || '').toLowerCase())};
      el = [...document.querySelectorAll('a,button,input,textarea,select,summary,[role],label,[onclick]')].find(e => (e.innerText || e.value || e.getAttribute('aria-label') || e.getAttribute('placeholder') || '').toLowerCase().includes(want));
    }
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const b = el.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2, tag: el.tagName.toLowerCase() };
  })()`);
  if (!r) throw new Error(ref ? `No element ${ref}. Take a new browser_snapshot; refs change when the page changes.` : `Nothing on the page matches "${text}".`);
  return r;
}
async function click(x, y) {
  const p = await cur();
  await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await p.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await p.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
const KEYS = { Enter: 13, Backspace: 8, Tab: 9, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Delete: 46, Home: 36, End: 35, PageUp: 33, PageDown: 34, Space: 32 };
async function key(k) {
  const p = await cur(); const code = KEYS[k];
  if (!code) { await p.send('Input.insertText', { text: k }); return; }
  const ev = { key: k === 'Space' ? ' ' : k, code: k, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code };
  await p.send('Input.dispatchKeyEvent', { type: 'keyDown', ...ev, ...(k === 'Enter' ? { text: '\r' } : k === 'Space' ? { text: ' ' } : {}) });
  await p.send('Input.dispatchKeyEvent', { type: 'keyUp', ...ev });
}

// ---------------------------------------------------------------- tools
const S = (props, req = []) => ({ type: 'object', properties: props, required: req });
const TOOLS = [
  ['browser_navigate', 'Open a URL in the shared Chrome (the owner watches it live in Crew\'s Canvas).', S({ url: { type: 'string' } }, ['url']), async a => {
    let u = String(a.url).trim(); if (!/^[a-z]+:/i.test(u)) u = (/^(localhost|127\.)/.test(u) ? 'http://' : 'https://') + u;
    if (/^(file|chrome|devtools|javascript):/i.test(u)) throw new Error('That address can\'t be opened');
    await (await cur()).send('Page.navigate', { url: u }); await settle(); return where();
  }],
  ['browser_snapshot', 'Read the current page as text. Controls have refs like [e12] to use with browser_click and browser_type.', S({}), async () => `${await where()}\n\n${await evaluate(SNAPSHOT)}`],
  ['browser_click', 'Click an element by its ref from browser_snapshot, or by visible text.', S({ ref: { type: 'string' }, text: { type: 'string', description: 'Visible text, when you have no ref' } }), async a => {
    const r = await pointAt(a.ref, a.text); await sleep(120); await click(r.x, r.y); await settle(4000); return `Clicked ${a.ref || '"' + a.text + '"'}.\n${await where()}`;
  }],
  ['browser_type', 'Type into a text field (by ref). Replaces what is there; set submit to press Enter after.', S({ ref: { type: 'string' }, text: { type: 'string' }, submit: { type: 'boolean' } }, ['ref', 'text']), async a => {
    const r = await pointAt(a.ref); await click(r.x, r.y);
    await evaluate(`(() => { const el = document.querySelector('[data-crew-ref="${a.ref}"]'); if (!el) return; el.focus(); if ('value' in el) { el.select?.(); } else { const s = getSelection(); s.selectAllChildren(el); } })()`);
    await (await cur()).send('Input.insertText', { text: String(a.text) });
    if (a.submit) { await key('Enter'); await settle(4000); }
    return `Typed into ${a.ref}.${a.submit ? '\n' + await where() : ''}`;
  }],
  ['browser_select', 'Choose an option in a <select> by its ref and the option text.', S({ ref: { type: 'string' }, option: { type: 'string' } }, ['ref', 'option']), async a => {
    const ok = await evaluate(`(() => { const el = document.querySelector('[data-crew-ref="${a.ref}"]'); if (!el) return false; const o = [...el.options].find(o => o.text.trim().toLowerCase() === ${JSON.stringify(String(a.option).toLowerCase())} || o.value === ${JSON.stringify(String(a.option))}); if (!o) return false; el.value = o.value; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    if (!ok) throw new Error('Option not found'); return `Selected "${a.option}".`;
  }],
  ['browser_press_key', 'Press a key: Enter, Tab, Escape, Backspace, ArrowUp/Down/Left/Right, PageUp/PageDown, Home, End, Space.', S({ key: { type: 'string' } }, ['key']), async a => { await key(a.key); await sleep(200); return `Pressed ${a.key}.`; }],
  ['browser_scroll', 'Scroll the page. Positive dy scrolls down (pixels).', S({ dy: { type: 'number' } }, ['dy']), async a => {
    const p = await cur(); await p.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 400, y: 300, deltaX: 0, deltaY: +a.dy || 600 }); await sleep(300); return 'Scrolled.';
  }],
  ['browser_screenshot', 'See the page as an image (what the owner sees in Canvas).', S({ full_page: { type: 'boolean' } }), async a => {
    const p = await cur();
    const r = await p.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!a.full_page });
    return [{ type: 'image', data: r.data, mimeType: 'image/png' }, { type: 'text', text: await where() }];
  }],
  ['browser_wait', 'Wait for text to appear on the page, or for a number of seconds.', S({ text: { type: 'string' }, seconds: { type: 'number' } }), async a => {
    const end = Date.now() + Math.min(30, a.seconds || (a.text ? 15 : 2)) * 1000;
    while (Date.now() < end) { if (a.text && await evaluate(`document.body.innerText.includes(${JSON.stringify(a.text)})`)) return `"${a.text}" is on the page.`; await sleep(300); }
    if (a.text) throw new Error(`"${a.text}" did not appear`); return 'Waited.';
  }],
  ['browser_navigate_back', 'Go back.', S({}), async () => { await evaluate('history.back()'); await settle(); return where(); }],
  ['browser_reload', 'Reload the page.', S({}), async () => { await (await cur()).send('Page.reload'); await settle(); return where(); }],
  ['browser_evaluate', 'Run JavaScript in the page and get the result (JSON).', S({ expression: { type: 'string' } }, ['expression']), async a => JSON.stringify(await evaluate(a.expression), null, 1)?.slice(0, 8000) ?? 'undefined'],
  ['browser_tabs', 'List tabs, open a new one (url), switch to one (index), or close one (close: index).', S({ url: { type: 'string' }, index: { type: 'number' }, close: { type: 'number' } }), async a => {
    let list = await targets();
    if (a.url) { const t = await (await fetch(CDP + '/json/new?' + encodeURI(a.url), { method: 'PUT' })).json(); page?.ws.close(); page = null; page = await connect(t); await page.send('Page.enable'); await page.send('Runtime.enable'); await settle(); list = await targets(); }
    else if (a.close != null && list[a.close]) { await fetch(CDP + '/json/close/' + list[a.close].id); if (page?.id === list[a.close].id) { page.ws.close(); page = null; } await sleep(300); list = await targets(); }
    else if (a.index != null && list[a.index]) { page?.ws.close(); page = await connect(list[a.index]); await page.send('Page.enable'); await page.send('Runtime.enable'); await fetch(CDP + '/json/activate/' + list[a.index].id); }
    return list.map((t, i) => `${i}: ${t.title || '(no title)'} — ${t.url}${page?.id === t.id ? '  (current)' : ''}`).join('\n');
  }],
];

// ---------------------------------------------------------------- MCP over stdio
const reply = (id, result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
const fail = (id, code, message) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
async function handle(m) {
  if (m.method === 'initialize') return reply(m.id, { protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'crew-chrome', version: '1.0.0' } });
  if (m.method === 'ping') return reply(m.id, {});
  if (m.method === 'tools/list') return reply(m.id, { tools: TOOLS.map(([name, description, inputSchema]) => ({ name, description, inputSchema })) });
  if (m.method === 'tools/call') {
    const t = TOOLS.find(x => x[0] === m.params?.name);
    if (!t) return fail(m.id, -32602, 'Unknown tool');
    try {
      const out = await t[3](m.params.arguments || {});
      return reply(m.id, { content: Array.isArray(out) ? out : [{ type: 'text', text: String(out) }] });
    } catch (e) { return reply(m.id, { content: [{ type: 'text', text: String(e.message || e) }], isError: true }); }
  }
  if (m.id != null) fail(m.id, -32601, 'Method not found');
}
if (typeof WebSocket !== 'function') { process.stderr.write('crew browser tools need Node 22 or newer\n'); }
let buf = '';
process.stdin.on('data', d => {
  buf += d; let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
    if (!line) continue;
    let m; try { m = JSON.parse(line); } catch { continue; }
    handle(m).catch(e => m.id != null && fail(m.id, -32603, e.message));
  }
});
