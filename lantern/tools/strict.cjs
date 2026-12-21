// Runs the scene the way a strict phone GPU does, and counts broken pixels.
// The GLSL spec leaves pow(x<0), sqrt(x<0), log(x<=0) undefined. Desktop software renderers often hide that,
// phones return NaN, and one NaN pixel can turn the whole frame black. Here those cases always return NaN.
//   NM=<node_modules> node tools/strict.cjs out.png [quality] [w] [h]      exit code 1 if any NaN or infinity is found
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , out, q = 'medium', w = 412, h = 724] = process.argv;
const HOOK = () => {
  const T = ['float', 'vec2', 'vec3', 'vec4'], c = 'xyzw', nan = 'uintBitsToFloat(0x7fc00000u)';
  let g = `float pow_s(float x,float y){ return x<0.||(x==0.&&y<=0.)?${nan}:pow(x,y); } float sqrt_s(float x){ return x<0.?${nan}:sqrt(x); } float log_s(float x){ return x<0.?${nan}:log(x); } float log2_s(float x){ return x<0.?${nan}:log2(x); }\n`;
  for (let i = 1; i < 4; i++) { const m = (f, two) => `${T[i]} ${f}_s(${T[i]} x${two ? `,${T[i]} y` : ''}){ return ${T[i]}(${[...c.slice(0, i + 1)].map(k => `${f}_s(x.${k}${two ? ',y.' + k : ''})`).join(',')}); }\n`; g += m('pow', 1) + m('sqrt') + m('log') + m('log2'); }
  g += '#define pow pow_s\n#define sqrt sqrt_s\n#define log log_s\n#define log2 log2_s\n';
  const P = WebGL2RenderingContext.prototype, o = P.shaderSource; window.__patched = 0;
  P.shaderSource = function (s, t) { const m = t.match(/precision \w+ sampler2D;|precision \w+ int;/g); if (m && t.startsWith('#version 300 es')) { const k = m[m.length - 1], i = t.indexOf(k) + k.length; t = t.slice(0, i) + '\n' + g + t.slice(i); window.__patched++; } return o.call(this, s, t); };
};
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +w, height: +h }, isMobile: true, hasTouch: true })).newPage(); let errs = 0;
  p.on('console', m => { if (/GPU stall/.test(m.text())) return; if (m.type() !== 'log') errs++; console.log(m.type(), m.text().slice(0, 600)); }); p.on('pageerror', e => { errs++; console.log('ERR', e.message); });
  await p.addInitScript(HOOK);
  if (process.env.NM) await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ body: fs.readFileSync(path.join(process.env.NM, r.request().url().replace(/^.*\/npm\//, '').replace(/@[\d.]+/, ''))), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  await p.route('http://game.local/**', r => r.fulfill({ body: fs.readFileSync(process.env.HTML || path.join(__dirname, '../index.html')), contentType: 'text/html' }));
  await p.goto('http://game.local/?still&q=' + q); await p.waitForFunction('window.__ready', null, { timeout: 100000 });
  const r = await p.evaluate(() => {
    window.__shot(8); const { renderer, pipe, U } = window.__gl, o = {}, env = U.tEnv.value;
    const scan = (n, rt) => { const W = rt.width, H = rt.height, a = new Uint16Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, a); let bad = 0; for (let i = 0; i < a.length; i++) if ((a[i] & 0x7c00) === 0x7c00) bad++; o[n] = bad; };
    for (const n of ['scene', 'a', 'b', 'ao', 'vol', 'half', 'br']) scan(n, pipe.rt[n]); pipe.ups.forEach((t, i) => scan('bloom' + i, t)); if (env.renderTarget) scan('env', env.renderTarget);
    return { shadersPatched: window.__patched, badValues: o };
  });
  await p.screenshot({ path: out, timeout: 60000 }); await b.close(); console.log(JSON.stringify(r)); const bad = Object.values(r.badValues).reduce((a, b) => a + b, 0);
  console.log(bad || errs || !r.shadersPatched ? `FAIL: ${bad} broken values, ${errs} console errors` : 'PASS: no NaN or infinity anywhere in the pipeline'); process.exit(bad || errs || !r.shadersPatched ? 1 : 0);
})();
