// Plays the page as a phone does, with real multi-touch events: --view=landscape or portrait, --part=street or marrow.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const out = arg('out', 'touch'), url = arg('url', 'http://localhost:4173'), view = arg('view', 'landscape'), part = arg('part', 'street');
mkdirSync(out, { recursive: true });
const [w, h] = view === 'portrait' ? [390, 760] : [844, 390];
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = []; let bad = 0;
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 400)); });
const say = (name, ok, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${view}: ${name}${note ? '  ' + note : ''}`); };
const fingers = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y, id]) => ({ x, y, id })) });
const shot = (n) => page.screenshot({ path: `${out}/${view}-${n}.png` });
const probe = () => page.evaluate(() => window.probe());
const wait = (ms) => page.waitForTimeout(ms);
// --slow=4 waits that much longer, for a machine that draws without a graphics card.
const slow = Number(arg('slow', 1)), until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms * slow) { if (f(await probe())) return true; await wait(150); } return false; };

await page.goto(url + '/?probe');
await page.waitForFunction(() => document.querySelector('#load.gone, #load.failed'), null, { timeout: 60000 });
const start = await probe();
say('starts on the light preset with touch controls', start.quality === 'low' && start.touch);
await page.touchscreen.tap(w * 0.7, h * 0.4); // skips the opening shot
await page.waitForFunction(() => !document.body.classList.contains('aside'), null, { timeout: 90000 });
await wait(500); await shot('0-ready');
const buttons = () => page.evaluate(() => [...document.querySelectorAll('#touch button, #t-menu, #t-face, #t-haul, #t-map, #t-leave, #t-swap, #p-heal, #p-use, #p-prev, #p-next')].filter((b) => getComputedStyle(b).display !== 'none' && getComputedStyle(b).visibility !== 'hidden').map((b) => { const r = b.getBoundingClientRect(); return [b.id || b.dataset.code, r.left, r.top, r.right, r.bottom]; }).filter((r) => r[3] > r[1]));
const gem = (q) => ['t-hit', 't-heavy', 't-dodge', 't-sprint', 't-lock', 't-swap'].includes(q[0]), corner = (g, q) => { const cx = (g[1] + g[3]) / 2, cy = (g[2] + g[4]) / 2; return Math.max(q[1] - cx, cx - q[3], 0) + Math.max(q[2] - cy, cy - q[4], 0) >= (g[3] - g[1]) / 2; };
const lay = async (want) => { const boxes = await buttons(); say('buttons on screen, in reach', boxes.length === want && boxes.every(([, l, t, r, b]) => l >= 0 && t >= 0 && r <= w && b <= h && b - t >= 40 && r - l >= 42), boxes.map((b) => b[0]).join(' '));
  const overlap = boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => a[1] < b[3] && b[1] < a[3] && a[2] < b[4] && b[2] < a[4] && (!gem(a) || !gem(b) || Math.abs(a[1] + a[3] - b[1] - b[3]) + Math.abs(a[2] + a[4] - b[2] - b[4]) < a[3] - a[1] + b[3] - b[1] - 1) && !(gem(a) !== gem(b) && corner(gem(a) ? a : b, gem(a) ? b : a))).map((b) => a[0] + '/' + b[0]));
say('no buttons overlap', !overlap.length, overlap.join(' ')); };
const mid = async (id) => { const r = await page.locator(id).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2, 3]; }, tap = async (id) => page.touchscreen.tap(...(await mid(id)).slice(0, 2));
if (part === 'marrow') {
  await tap('#t-menu'); await wait(700); await tap('#t-bath'); say('settings lead to the dungeon', await until((p) => p.hall, 120000)); await page.waitForFunction(() => !document.getElementById('dark').classList.contains('on'), null, { timeout: 90000 }); await wait(1500);
  await shot('4-hall'); await lay(Number(arg('jaws', 13)));
  let n = (await probe()).swings; await tap('#t-hit'); say('strike button', await until((p) => p.swings > n, 9000)); n = (await probe()).swings; await wait(1500); await tap('#t-heavy'); say('heavy button', await until((p) => p.swings > n, 9000));
  await wait(3500); await tap('#t-swap'); say('weapon button', await until((p) => p.weapon === 'blade', 9000)); await tap('#t-dodge'); say('dodge button', await until((p) => p.dodges > 0, 9000)); await shot('5-armed');
  await tap('#t-haul'); say('pack button opens the pack', await until((p) => p.hauling, 6000)); await wait(500); await shot('6-pack'); await tap('#haul-close'); say('and closes it', await until((p) => !p.hauling, 6000));
  say('no errors', !errors.length, errors.join(' | ')); await browser.close(); process.exit(bad ? 1 : 0);
}
await lay(4);

const a = await probe(), L = [90, h - 110, 1], R = [w * 0.72, h * 0.4, 2];
await fingers('touchStart', L); await fingers('touchMove', [90, h - 134, 1]);
say('light push walks', await until((p) => p.speed > 1.2 && p.speed < 2.2, 9000), (await probe()).speed + ' m/s');
await fingers('touchMove', [90, h - 200, 1]);
say('full push jogs', await until((p) => p.speed > 3, 9000), (await probe()).speed + ' m/s');
await fingers('touchStart', [90, h - 200, 1], R);
for (let i = 1; i <= 6; i++) await fingers('touchMove', [90, h - 200, 1], [R[0] - i * 12, R[1], 2]);
await wait(700); const b = await probe();
say('second thumb looks while the first moves', Math.abs(b.yaw - a.yaw) > 0.2 && b.speed > 2.5, `turned ${(b.yaw - a.yaw).toFixed(2)} rad at ${b.speed} m/s`);
// A move that leaves a finger out lifts that finger alone.
await fingers('touchMove', [90, h - 200, 1]);
await fingers('touchStart', [90, h - 200, 1], await mid('#t-sprint')); await fingers('touchMove', [90, h - 200, 1]);
say('sprint button', await until((p) => p.speed > 4.6, 9000), (await probe()).speed + ' m/s');
await shot('1-sprint');
// A new finger: the browser still counts number 3 as down.
const dodge = await mid('#t-dodge'); await fingers('touchStart', [90, h - 200, 1], [dodge[0], dodge[1], 4]);
say('dodge button', await until((p) => p.dodges > 0, 4000));
await fingers('touchEnd');
say('stops when the thumb lifts', await until((p) => p.speed < 0.1, 12000) && !(await probe()).sprint);
await page.touchscreen.tap(...(await mid('#t-menu')).slice(0, 2)); await wait(700); await shot('2-settings');
say('settings open', (await probe()).sheet);
const kg = (await probe()).kg; await page.evaluate(() => document.querySelector('[data-code=BracketRight]').scrollIntoView({ block: 'center' })); await wait(300);
await page.touchscreen.tap(...(await mid('[data-code=BracketRight]')).slice(0, 2)); say('pack weight in settings', await until((p) => p.kg > kg, 5000));
await page.touchscreen.tap(...(await mid('#more [data-code=KeyV]')).slice(0, 2)); await wait(900);
await page.touchscreen.tap(...(await mid('#t-next')).slice(0, 2)); await wait(1500); await shot('3-views');
say('free camera and next view', (await probe()).free && !(await probe()).sheet);
await page.touchscreen.tap(...(await mid('#t-back')).slice(0, 2)); await wait(500); say('back to Oda', !(await probe()).free);
await page.touchscreen.tap(...(await mid('#t-face')).slice(0, 2)); say('look at Oda', await until((p) => p.close, 9000));
await page.touchscreen.tap(...(await mid('#t-face')).slice(0, 2)); say('step back', await until((p) => !p.close, 9000));
const heard = await probe(); say('sound starts on a touch', heard.sound === 'running' && heard.voices?.shots > 5 && heard.voices.loops > 0, `${heard.sound}, ${JSON.stringify(heard.voices)}`);
say('people in the street', heard.people >= 30, heard.people);
say('no errors', !errors.length, errors.join(' | '));
await browser.close(); process.exit(bad ? 1 : 0);
