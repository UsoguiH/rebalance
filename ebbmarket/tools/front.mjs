// The pages in front of the game, used the way a player does: node tools/front.mjs --out=dir --view=phone|desk [--part=film|play]
// film: gate, film, menu while loading. play: skips the film, then every order, the chart and each place on it.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const out = arg('out', 'front'), url = arg('url', 'http://localhost:4173'), phone = arg('view', 'phone') === 'phone', part = arg('part', 'play'), only = arg('only', '');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext(phone ? { viewport: { width: +arg('w', 330), height: +arg('h', 660) }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: +arg('w', 720), height: +arg('h', 405) } })).newPage();
const errors = []; let bad = 0; page.on('pageerror', (e) => errors.push(e.stack ?? String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
const say = (name, ok, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${name}${note ? '  ' + note : ''}`); }, st = () => page.evaluate(() => window.front?.state), shot = (n) => page.screenshot({ path: `${out}/${n}.png` });
const until = (f, a, ms = 40000) => page.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false), on = (p, ms) => until((q) => window.front.state.page === q, p, ms), tap = (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)), press = (id) => (phone ? page.tap(id) : page.click(id));
const street = () => page.evaluate(() => window.probe?.());
await page.goto(url + '/?q=low&state'); say('gate is up', await until(() => window.front?.state.page === 'gate')); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300); if (part === 'film') await shot('0-gate');
if (part === 'film') {
  await press('#begin'); say('film runs', await until(() => window.front.state.film > 0.8, null, 15000), `${(await st()).film}`); await page.waitForTimeout(1500); await shot('1-film'); say('film ends in the menu', await on('menu', 60000)); await page.waitForTimeout(900); await shot('2-menu'); say('music runs', (await st()).music); await page.waitForTimeout(13000); await shot('3-idle');
} else {
  await press('#quiet'); say('calm start goes to the menu', await on('menu')); say('steam is up', await until(() => window.front.state.ready, null, 60000)); await page.waitForTimeout(700); if (!only) await shot('4-ready');
  const w = page.viewportSize(), dial = (await page.evaluate(() => [1, 2, 3, 4, 5].map((i) => { for (let y = 0; y < 1; y += 0.01) for (let x = 0; x < 1; x += 0.02) { const m = window.front.menu; if (m.station(x, y) === i && m.station(x + 0.05, y + 0.03) === i && m.station(x - 0.05, y - 0.03) === i) return [x, y]; } return null; }))); say('every order can be reached on the dial', dial.every(Boolean));
  const order = (i) => tap(dial[i - 1][0] * w.width, dial[i - 1][1] * w.height);
  if (part === 'bath') {
    await order(2); say('down to the baths', await on('none', 60000)); say('she is in the hall', (await street()).hall); await shot('b-hall'); await (phone ? press('#t-map') : page.keyboard.press('KeyM')); await until(() => window.front.state.up >= 1, null); await page.waitForTimeout(400); await shot('b-chart');
    await press('#ports [data-place=forge]'); await page.waitForTimeout(500); await press('#go'); await until(() => window.front.state.page === 'tide', null, 6000); say('up to the forge', await on('none')); say('she is in the street', !(await street()).hall); await until(() => !document.getElementById('use').hidden, null, 3000); await shot('b-forge');
    await page.evaluate(() => document.querySelector('[data-code=Menu]').click()); say('back to the menu', await on('menu', 5000)); await order(1); say('ashore goes on where she stood', await on('none') && Math.abs((await street()).s - 27.6) < 1);
  } else if (!only) {
    await order(5); say('settings open', await until(() => document.body.classList.contains('menu-sheet'), null)); await page.waitForTimeout(500); await shot('5-settings'); await (phone ? tap(w.width / 2, w.height - 30) : page.keyboard.press('Escape')); say('settings close', await until(() => !document.body.classList.contains('menu-sheet'), null)); await page.waitForTimeout(400);
    await order(4); say('Oda up close', await on('none', 30000)); await page.waitForTimeout(700); await shot('6-oda'); await (phone ? press('#t-face') : page.keyboard.press('KeyF')); await page.waitForTimeout(300);
    await (phone ? press('#t-map') : page.keyboard.press('KeyM')); say('chart opens in the street', await until(() => window.front.state.up >= 1, null)); await page.waitForTimeout(500); await shot('7-chart');
    const s = (await st()).seals.home; await tap(s[0] * w.width, s[1] * w.height); say('a tap on the seal picks it', await until(() => window.front.state.pick === 'home', null, 4000)); await page.waitForTimeout(1500); await shot('8-picked'); await press('#go'); await page.waitForTimeout(650); await shot('9-tide'); say('home', await on('none')); await shot('9b-home');
    await (phone ? press('#t-map') : page.keyboard.press('KeyM')); await until(() => window.front.state.up >= 1, null); await press('#leave'); say('chart folds away', await on('none', 9000));
  } else {
    await order(3); say('chart opens from the menu', await until(() => window.front.state.up >= 1, null));
    for (const id of only.split(',')) { if ((await st()).page !== 'chart') { await (phone ? press('#t-map') : page.keyboard.press('KeyM')); await until(() => window.front.state.page === 'chart' && window.front.state.up >= 1, null); } await press(`#ports [data-place=${id}]`); await page.waitForTimeout(500); await press('#go'); await until(() => window.front.state.page === 'tide', null, 6000); say(`${id}: arrives`, await on('none')); const a = await street(); await page.waitForTimeout(700); await shot(`p-${id}`); say(`${id}: stands clear`, a.clear > 0.3, `s ${a.s} t ${a.t} clear ${a.clear}`); }
  }
}
say('no errors', !errors.length, errors.join(' | ')); await browser.close(); process.exit(bad ? 1 : 0);
