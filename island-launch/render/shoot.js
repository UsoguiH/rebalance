// Renders the film to an MP4, frame by frame: node render/shoot.js [out.mp4] [fps] [workers]
// Each worker opens the page, seeks every frame of its share of the film (render(t) is a pure function of
// time, so frames are exact), and pipes JPEG screenshots into its own ffmpeg; the parts are then joined.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '../out/island-launch.mp4'));
const FPS = +(process.argv[3] || 60), N = +(process.argv[4] || 4), DUR = 42.25;
const total = Math.round(DUR * FPS);
const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'shoot-'));

async function worker(k) {
  const a = Math.floor(total * k / N), b = Math.floor(total * (k + 1) / N);
  const part = path.join(tmp, `part${k}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), part], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto('file://' + path.resolve(__dirname, '../film.html') + '?capture&t=0');
  await page.waitForFunction(() => window.__ready, null, { timeout: 20000 });
  for (let f = a; f < b; f++) {
    await page.evaluate(t => window.__seek(t), f / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 120 === 0) console.log(`worker ${k}: ${f - a}/${b - a}`);
  }
  ff.stdin.end(); await done; await browser.close();
  return part;
}

(async () => {
  const t0 = Date.now();
  const parts = await Promise.all(Array.from({ length: N }, (_, k) => worker(k)));
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, parts.map(p => `file '${p}'`).join('\n'));
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', OUT]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${OUT}  ${total} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
})().catch(e => { console.error(e); process.exit(1); });
