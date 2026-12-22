// Runs the scene the way a strict phone GPU does, and counts broken pixels.
// The GLSL spec leaves pow(x<0), sqrt(x<0), log(x<=0) undefined. Desktop software renderers often hide that,
// phones return NaN, and one NaN pixel can turn the whole frame black. Here those cases always return NaN.
//   NM=<node_modules> node tools/strict.cjs out.png [quality] [w] [h]      (PLACES=opening,wading,beach,arch picks a part)  exit code 1 if any NaN or infinity is found
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , out, q = 'medium', w = 412, h = 724] = process.argv;
const HOOK = () => {
  const T = ['float', 'vec2', 'vec3', 'vec4'], c = 'xyzw', nan = 'uintBitsToFloat(0x7fc00000u)';
  let g = `float pow_s(float x,float y){ return x<0.||(x==0.&&y<=0.)?${nan}:pow(x,y); } float sqrt_s(float x){ return x<0.?${nan}:sqrt(x); } float log_s(float x){ return x<0.?${nan}:log(x); } float log2_s(float x){ return x<0.?${nan}:log2(x); }\n`;
  for (let i = 1; i < 4; i++) { const m = (f, two) => `${T[i]} ${f}_s(${T[i]} x${two ? `,${T[i]} y` : ''}){ return ${T[i]}(${[...c.slice(0, i + 1)].map(k => `${f}_s(x.${k}${two ? ',y.' + k : ''})`).join(',')}); }\n`; g += m('pow', 1) + m('sqrt') + m('log') + m('log2'); }
  for (let i = 1; i < 4; i++) g += `${T[i]} normalize_s(${T[i]} x){ float l=dot(x,x); return l<=0.?${T[i]}(${nan}):x*inversesqrt(l); }\n`;
  g += '#define normalize normalize_s\n#define pow pow_s\n#define sqrt sqrt_s\n#define log log_s\n#define log2 log2_s\n';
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
  await p.goto('http://game.local/?still&rays=2&q=' + q + (process.env.ZONES ? '&zones=' + process.env.ZONES : '')); await p.waitForFunction('window.__ready', null, { timeout: 100000 }); await p.evaluate(() => window.__zones()); if (!process.env.ZONES) await p.waitForFunction('window.__w.gridDone', null, { timeout: 60000 });
  // opening picture, then running through water, over sand past reeds and animals, and under the arch: every shader must have been on screen
  const places = { opening: null, wading: [-1.6, .9, 1.57, 1, 0, 45], beach: [9.6, -2.6, .2, -.1, .9, 45], arch: [2.4, -7.0, 3.1, .3, .9, 30],
    // the other places, unlit and lit, and the moments a beacon wakes
    zoneB: { z: 'B' }, zoneC: { z: 'C' }, zoneD: { z: 'D' }, zoneE: { z: 'E' }, wake: { z: 'C', wake: true },
    // combat: a blow landing, the mirror flashing, an attack and its red trail reaching the courier, a machine coming apart, the lantern going out
    hit: 'hit', glint: 'glint', hurt: 'hurt', kill: 'kill', out: 'out',
    // the gatekeeper: a ring on wet stone, the dark with the core open, morning; and the burning line      (ZONES=E keeps this short)
    ring: { boss: 1 }, core: { boss: 2 }, dawn: { boss: 3 }, line: { boss: 4 },
    // the dead bowls calling, the echo that strikes one, and what looks out of the gate
    omen: { boss: 5 }, eye: { boss: 6 },
    // the menu made of light, the moment it is dark, and burning footprints on stone and on water
    night: { night: 1 }, steps: { steps: 1 } }, only = (process.env.PLACES || Object.keys(places).join()).split(','), r = { shadersPatched: 0, badValues: {} }; let img;
  for (const n of only) { const o = await p.evaluate(a => {
    if (a && a.night) { window.__ui.title(); window.__sim(90); window.__shot(undefined, 2); window.__menu.stage = 4; window.__menu.gutter('out'); window.__sim(40); window.__shot(undefined, 2); window.__sim(80); window.__shot(undefined, 1); window.__ui.begin(); window.__sim(40); window.__shot(undefined, 1); }
    else if (a && a.steps) { window.__ui.state = 'play'; window.__visit({ id: 'A', x: -1.6, z: 1.2, yaw: 2.6 }); const s = window.__g.steps; s.t = 9; s.cast(); for (let i = 0; i < 5; i++) { window.__sim(30); window.__shot(undefined, 1); } }
    else if (a && a.boss) { const w = window.__w, K = window.__g.keeper, at = (x, z) => { const o = K.toW(x, z, {}); window.__visit({ id: 'E', x: o.x, z: o.z, yaw: 1 }); }; for (const c of 'BCD') w.lit[c] = true; w.portal = () => {}; const god = n => { for (let i = 0; i < n; i++) { window.__g.lamp.hp = 5; window.__sim(1, 0, 0); } };
      if (a.boss === 1) { at(6, 15); K.reset(2); K.go('fight'); K.wake = 1; K.flood = 1; god(30); K.slam(0, { x: -4, z: 10, big: 1, tel: .5 }); god(28); window.__shot(undefined, 1); god(40); } else if (a.boss === 2) { at(5.4, 10.5); K.reset(3); K.go('fight'); K.wake = 1; god(60); K.relight(1); god(100); } else if (a.boss === 3) { at(0, 8); K.reset(4); K.doorK = 1; K.dawn = 1; god(600); } else if (a.boss === 5) { at(1, 16); K.reset(3); K.go('drink'); K.wake = 1; god(330); let k = 0; while (!w.tease && k++ < 600) { god(1); if (k % 60 === 0) window.__shot(undefined, 1); } god(12); if (!w.tease) throw new Error('no echo'); } else if (a.boss === 6) { at(0, 3.2); window.__ui.state = 'play'; K.reset(4); K.doorK = 1; K.dawn = 1; god(5); for (const t of [1.12, 2.6, 3.4, 4.9, 6.6, 7.9, 8.35]) { while (K.tw < t) god(1); window.__shot(undefined, 1); } } else { at(0, 17); K.reset(4); window.__g.D.ember = true; god(20); window.__g.fight.press('dash'); god(9); } window.__g.rig.snap(innerWidth / innerHeight); window.__shot(undefined, 2); }
    else if (a && a.z) { const w = window.__w, Z = w.z[a.z], q = Z.data.enter || {}, h = Z.data.beacon && Z.data.beacon.home; window.__visit(a.z === 'E' ? { id: 'E', ...q } : { id: a.z, x: h[0], z: h[1], yaw: h[2] }); a.z === 'E' ? window.__sim(100) : window.__sim(100, .3, .2); window.__g.rig.snap(innerWidth / innerHeight); window.__shot(undefined, 2); if (a.wake) { w.kindle(a.z); window.__sim(70); window.__shot(undefined, 2); } else { for (const k of a.z === 'E' ? 'BCD' : a.z) w.force(k); window.__sim(30); window.__shot(undefined, 2); } }
    else if (typeof a === 'string') { if (!window.__own) { window.__own = true; window.__foes([['sweeper', -3.05, -5.75, .75, 11], ['sentinel', 2.55, -8.25, .45, 23]]); } const g = window.__g, D = g.D, m = window.__m, f = a === 'glint' ? 1 : 0, e = D.foes[f], s = Math.sin(e.yaw), c = Math.cos(e.yaw), shot = n => window.__shot(undefined, n); m.travel = 9; if (e.dead) e.reset(); g.lamp.hp = 5; m.place(e.p.x + s * 1.1, e.p.z + c * 1.1, e.yaw + Math.PI, g.hero.cape); e.rise = 1; e.bury = .1; e.st = 'circle'; e.ts = 0; e.wait = 9; window.__sim(20); g.rig.snap(innerWidth / innerHeight);
      if (a === 'hit' || a === 'kill') { if (a === 'kill') e.hp = 1; g.fight.press('attack'); let k = 0; while (D.stop <= 0 && k++ < 30) window.__sim(1); shot(1); if (a === 'kill') { window.__sim(30); shot(1); } }
      else if (a === 'out') { g.lamp.hp = 1; D.hurt(1, .5, .8, null); shot(1); window.__sim(70); shot(1); }
      else { e.st = 'windup'; e.ts = 0; let k = 0; const h = g.lamp.hp; while (k++ < 120 && (a === 'glint' ? e.glint < .8 : g.lamp.hp === h)) window.__sim(1); if (k > 119) throw new Error(a + ' never happened'); shot(1); } }
    else if (a) { const m = window.__m; m.place(a[0], a[1], a[2], window.__g.hero.cape); m.travel = 9; window.__sim(120); window.__sim(a[5], a[3], a[4]); window.__shot(undefined, 2); } else window.__shot(3, 2);
    const { renderer, pipe, U } = window.__gl, o = {}, env = U.tEnv.value, img = document.querySelector('canvas').toDataURL();
    const scan = (n, rt) => { const W = rt.width, H = rt.height, a = new Uint16Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, a); let bad = 0; for (let i = 0; i < a.length; i++) if ((a[i] & 0x7c00) === 0x7c00) bad++; o[n] = bad; };
    for (const n of ['scene', 'a', 'b', 'ao', 'vol', 'half', 'br', 'h0', 'h1']) scan(n, pipe.rt[n]); pipe.ups.forEach((t, i) => scan('bloom' + i, t)); if (env.renderTarget) scan('env', env.renderTarget); scan('ripple', window.__g.traces.rip.a);
    return { p: window.__patched, o, img };
  }, places[n]); r.shadersPatched = o.p; for (const k in o.o) if (o.o[k] || n === only[0]) r.badValues[n + ' ' + k] = o.o[k]; img = o.img; fs.writeFileSync(out.replace(/\.png$/, `-${n}.png`), Buffer.from(img.split(',')[1], 'base64')); }
  await b.close(); console.log(only.join(), JSON.stringify(r)); const bad = Object.values(r.badValues).reduce((a, b) => a + b, 0);
  console.log(bad || errs || !r.shadersPatched ? `FAIL: ${bad} broken values, ${errs} console errors` : 'PASS: no NaN or infinity anywhere in the pipeline'); process.exit(bad || errs || !r.shadersPatched ? 1 : 0);
})();
