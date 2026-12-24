// The menu, the chart and the haze, used the way a player does: node tools/front.mjs --out=dir --view=phone|desk [--part=play|marrow] [--only=forge,witch]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const out = arg('out', 'front'), url = arg('url', 'http://localhost:4173'), phone = arg('view', 'phone') === 'phone', part = arg('part', 'play'), only = arg('only', '');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext(phone ? { viewport: { width: +arg('w', 330), height: +arg('h', 580) }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: +arg('w', 720), height: +arg('h', 405) } })).newPage();
const errors = []; let bad = 0; page.on('pageerror', (e) => errors.push(e.stack ?? String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
const say = (name, ok, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${name}${note ? '  ' + note : ''}`); }, st = () => page.evaluate(() => window.front?.state), shot = (n) => page.screenshot({ path: `${out}/${n}.png` });
const until = (f, a, ms = 40000) => page.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false), on = (p, ms) => until((q) => window.front.state.page === q && !window.front.state.busy, p, ms), tap = (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)), press = (id) => (phone ? page.tap(id) : page.click(id));
const street = () => page.evaluate(() => window.probe?.()), board = async (i) => { const b = await page.evaluate((k) => { const r = document.querySelectorAll('#boards button')[k].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i); await tap(...b); };
const toMenu = async () => { await page.evaluate(() => document.querySelector('[data-code=Menu]').click()); return on('menu', 20000); };
await page.goto(url + '/?q=low&state', { waitUntil: 'commit' }); say('menu is up at once', await until(() => window.front?.state.page === 'menu')); await until(() => document.getElementById('picture').complete); if (!only && part === 'play') { await page.waitForTimeout(150); await shot('0-first'); }
say('no board is under another', await page.evaluate(() => [...document.querySelectorAll('#boards button')].every((b) => { const r = b.getBoundingClientRect(); return [0.06, 0.5, 0.94].every((k) => document.elementFromPoint(r.x + r.width / 2, r.y + r.height * k) === b); })));
if (part === 'play' && !only) { await board(2); await until(() => window.front.state.done > 0.6); await shot('1-loading'); say('a board can be asked for early', /MAP/.test(await page.textContent('#tell'))); say('and is answered when the street is ready', await until(() => window.front.state.page === 'chart' && window.front.state.up >= 1, null, 60000)); await press('#leave'); say('the map folds back to the signpost', await on('menu')); }
else say('the street is ready', await until(() => window.front.state.ready, null, 60000));
await until(() => !document.getElementById('still')); if (!only && part === 'play') await shot('2-menu');
if (only) {
  await board(2); say('map opens from the signpost', await until(() => window.front.state.up >= 1));
  for (const id of only.split(',')) { if ((await st()).page !== 'chart') { await (phone ? press('#t-map') : page.keyboard.press('KeyM')); await until(() => window.front.state.page === 'chart' && window.front.state.up >= 1); } await press(`#ports [data-place=${id}]`); await page.waitForTimeout(500); await press('#go'); await until(() => window.front.state.page === 'haze', null, 6000); say(`${id}: arrives`, await on('none')); const a = await street(); await page.waitForTimeout(700); await shot(`p-${id}`); say(`${id}: stands clear`, a.clear > 0.3, `s ${a.s} t ${a.t} clear ${a.clear}`); say(`${id}: no signpost left behind`, !a.post); }
} else if (part === 'marrow') {
  await board(1); say('down to Old Marrow', await on('none', 60000)); say('she is in the hall', (await street()).hall); await page.waitForTimeout(500); await shot('b-hall'); await (phone ? press('#t-map') : page.keyboard.press('KeyM')); await until(() => window.front.state.up >= 1); await shot('b-chart');
  say('the map below is the one in stones', (await st()).slab); await press('#leave'); say('and is folded away', await on('none')); // walking back and being hauled out: tools/slab.mjs
  say('back to the signpost', await toMenu()); await page.waitForTimeout(500); await shot('b-menu'); await board(1); say('down again', await on('none', 60000) && (await street()).hall); say('and from the hall to the signpost', await toMenu() && !(await street()).hall); await board(0); say('play', await on('none')); say('she starts at the signpost', Math.abs((await street()).s - 1.62) < 0.8);
} else {
  await board(4); say('settings open', await until(() => document.body.classList.contains('menu-sheet'))); await page.waitForTimeout(500); await shot('3-settings'); await (phone ? tap(page.viewportSize().width / 2, page.viewportSize().height - 20) : page.keyboard.press('Escape')); say('settings close', await until(() => !document.body.classList.contains('menu-sheet')));
  if (!phone) { await page.keyboard.press('ArrowUp'); say('arrows move the lantern', (await st()).board === 'oda'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); say('all the way up', (await st()).board === 'play'); await page.waitForTimeout(2500); await page.keyboard.press('Enter'); } else await board(0);
  say('play', await on('none')); await page.waitForTimeout(700); await shot('4-glide'); say('the lens settles behind her', await until(() => window.probe().still === 0, null, 60000)); await shot('5-street');
  await (phone ? press('#t-map') : page.keyboard.press('KeyM')); say('map opens in the street', await until(() => window.front.state.up >= 1)); await page.waitForTimeout(400); await shot('6-map');
  const s = (await st()).seals.home, w = page.viewportSize(); await tap(s[0] * w.width, s[1] * w.height); say('a tap on the seal picks it', await until(() => window.front.state.pick === 'home', null, 4000)); await page.waitForTimeout(900); await shot('7-picked'); await press('#go'); await page.waitForTimeout(650); await shot('8-haze'); say('home', await on('none'));
  say('back to the signpost', await toMenu()); await board(3); say('Oda up close', await on('none')); await until(() => window.probe().still === 0, null, 60000); await page.waitForTimeout(500); await shot('9-oda');
}
say('no errors', !errors.length, errors.join(' | ')); await browser.close(); process.exit(bad ? 1 : 0);
