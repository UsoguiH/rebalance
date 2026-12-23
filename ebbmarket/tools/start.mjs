// Opens the page the way a player does, with its own clock: opening shot, HUD, keys, a stand-in gamepad.
// tools/shoot.mjs and tools/hero.mjs drive frames by hand and cannot see faults in this path.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const out = arg('out', 'start'), url = arg('url', 'http://localhost:4173');
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 480, height: 270 } });
const errors = []; let bad = 0;
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 400)); });
await page.addInitScript(() => {
  let pad = null;
  navigator.getGamepads = () => [pad];
  window.setPad = (axes, button) => { pad = axes && { axes, connected: true, mapping: 'standard', buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === button, value: i === button ? 1 : 0 })) }; };
});
const say = (name, ok, note = '') => { if (!ok) bad++; console.log(`${ok ? 'ok ' : 'BAD'} ${name}${note ? '  ' + note : ''}`); };
const aside = () => page.evaluate(() => document.body.classList.contains('aside'));
const shot = (n) => page.screenshot({ path: `${out}/${n}.png` });
const until = (f, ms) => page.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);

await page.goto(url + '/?street&q=low');
await page.waitForFunction(() => document.querySelector('#load.gone, #load.failed'), null, { timeout: 60000 });
say('loads', !(await page.$('#load.failed')));
say('HUD steps aside for the opening shot', await aside());
await shot('0-opening');
await page.keyboard.press('KeyC'); // any key skips to the swing behind her
say('HUD returns once the camera is behind her', await until(() => !document.body.classList.contains('aside'), 25000));
await page.waitForTimeout(1500); await shot('1-behind');
const kilos = () => page.evaluate(() => Number(document.getElementById('kilos').textContent));
const k0 = await kilos(); for (let i = 0; i < 4; i++) await page.keyboard.press('BracketRight');
await page.waitForTimeout(1200); const k1 = await kilos(); say('pack fills', k1 > k0, `${k0} to ${k1} kg`);
await page.evaluate(() => window.setPad([0, -1, 0, 0])); await page.waitForTimeout(5000); await shot('2-gamepad-jog');
await page.evaluate(() => window.setPad(null));
await page.keyboard.press('KeyP'); await page.waitForTimeout(700); await shot('3-settings'); await page.keyboard.press('Escape');
say('no errors', !errors.length, errors.join(' | '));
await browser.close();
process.exit(bad ? 1 : 0);
