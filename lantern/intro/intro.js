// =====================================================================
// 0. THE FIRST THING YOU SEE. It starts before anything else has arrived and needs nothing but itself.
//    It begins by itself. Where the browser gives sound only after a touch, it begins without, and the sound falls in on the beat at the first touch, wherever that is.
//    The picture is painted on a thread of its own, so the loading cannot make it stumble:
//    where it stumbles, it was told to.
// =====================================================================
%BEAT%
// what the picture does at time t of piece k. held = the time as the broken projector sees it: it only moves fifteen times a second
const INTRO_POSES = [   // yaw, pitch, roll, jaw | eyes, water, distance, seed
  [.42, .10, -.06, 0, 0, -.86, 5.6, 1], [-.38, .16, .12, 0, 0, -.78, 5.5, 2], [.12, .26, .05, .06, 0, -.70, 5.2, 2.6], [0, .04, .02, 0, 1, -.62, 5.2, 3], [.10, -.20, -.17, 1, 1, -.95, 4.7, 4], [0, .03, 0, 0, 1, -.24, 4.9, 5]];
function introState(S, k, t, turn, calm) {
  const T = S.T, H = Math.floor(t * 15) / 15, rnd = i => { const x = Math.sin((i + turn * 7 + k.charCodeAt(0)) * 91.7 + Math.floor(t * 15) * 12.9) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  const s = { a: 0, b: 0, mix: 0, size: 1, ox: 0, oy: 0, gx: 0, gy: 0, drag: 0, blur: 0, tear: 0, chroma: .0012, key: 1, fire: .85 + .15 * Math.sin(t * 9) * Math.sin(t * 5.3), wheel: 0, flash: 0, name: 0, full: 0, grain: 1, open: 1 };
  // which face, from which beat on
  const P = { a: [[0, 0], [3, 1], [3.75, 0]], b: [[0, 2], [1, 0], [2.25, 1], [3, 2], [3.75, 3]], d: [[0, 3], [1, 1], [1.12, 3], [2, 0], [3, 4], [3.16, 2], [3.5, 3]], c: [[0, 3], [1, 2], [1.5, 0], [2, 1], [2.25, 3], [2.5, 4], [2.75, 0], [3, 4], [3.125, 5], [4, 5]] }[k];
  let i = 0; while (i < P.length - 1 && t >= P[i + 1][0] * T) i++; s.a = P[i][1]; s.b = i ? P[i - 1][1] : k === 'a' ? 0 : 3; const since = t - P[i][0] * T; if (since < .20) s.mix = since < .07 ? .55 : .35;
  // never more than three bright flashes in a second, whatever the drum does: the ones in between shake the picture but do not light it
  let lastF = -9; for (const [b, w, g, m] of S[k]) { const lights = (w === 'slam' || w === 'snare' || w === 'last') && b * T - lastF > .36; if (lights) lastF = b * T; const u = H - Math.floor(b * T * 15) / 15; if (u < 0) continue; const e = Math.exp(-u * 7);
    if (w === 'slam' || w === 'snare' || w === 'last') { if (u < .5) { s.flash = Math.max(s.flash, (lights ? 1 : .10) * g * Math.exp(-u * 8.5) * .85); const n = u < .28 ? g * (1 - u / .28) : 0; s.gx += rnd(1) * .10 * n + .045 * n; s.gy += rnd(2) * .05 * n; s.ox += rnd(3) * .035 * n; s.blur = Math.max(s.blur, .020 * n); s.mix = Math.max(s.mix, .5 * Math.min(1, n * 1.6)); s.size += .035 * g * e; s.chroma += .010 * n; } }
    else if (w === 'kick') { s.size += .028 * g * e; s.oy -= .012 * g * e * (u < .2 ? 1 : 0); if (u < .10) { s.ox += rnd(4) * .018 * g; s.mix = Math.max(s.mix, .22 * g); s.gx += rnd(5) * .03; } }
    else if (w === 'tick') { if (u < .13) { s.tear = Math.max(s.tear, .55 * g); s.ox += rnd(6) * .02; } }
    else if (w === 'stut') { const d = m * T / 8; if (u < d + .07) { s.drag = Math.max(s.drag, .62 * g * (.55 + .45 * rnd(7) * rnd(8))); s.tear = Math.max(s.tear, .5 * g); s.oy += rnd(9) * .055 * g; s.gx += rnd(1) * .09; s.gy -= .05; s.mix = .5; s.blur = Math.max(s.blur, .012); } else if (u < d + .22) { s.blur = Math.max(s.blur, .016 * (1 - (u - d) / .22)); } } }
  s.size += t * .006; const bars = { a: 0, b: 1, d: 2, c: 3 }[k]; s.size *= 1 + .05 * bars;
  if (k === 'a') { s.key = Math.min(1, .35 + t * 1.4); }
  if (k === 'b' || k === 'd' || k === 'c') s.name = k === 'b' ? (t > 3 * T && t < 3.12 * T || t > 3.25 * T ? 1 : 0) : 1;
  if (k === 'c') { const b4 = 4 * T, climb = Math.min(1, t / b4); s.wheel = .02 + .22 * climb * climb; if (t > 3.125 * T && t < 3.625 * T) { s.key = .5; s.wheel = .45; } if (t >= 3.625 * T && t < b4) { s.key = 0; s.wheel = 0; s.fire = .28; s.flash = 0; s.name = 0; s.drag = s.blur = s.tear = 0; s.grain = .4; s.mix = 0; }
    // the last blow: the opening is gone, and so is the distance
    if (t >= b4) { const u = t - b4, d = Math.max(0, 1 - u / 1.35); s.full = 1; s.size = 1.02 + u * .05; s.key = .95 * d * d; s.wheel = (.9 * Math.exp(-u * 1.7) + .10 * d) * (u < 1.5 ? 1 : 0) * (u > .5 && Math.sin(u * 13) > .35 ? .5 : 1); s.fire = u < 2.25 ? .95 - .12 * u : Math.max(0, .68 - (u - 2.25) * 2.6); s.name = 0; if (u > 1.0) { s.drag = s.tear = 0; } if (u > .5 && u < 1.4 && rnd(4) > .55) { s.ox += rnd(5) * .02; s.mix = .4; s.gx = rnd(6) * .05; } } }
  if (calm) { s.flash *= .15; s.ox *= .15; s.oy *= .15; s.gx *= .3; s.gy *= .3; s.tear = 0; s.drag *= .2; s.chroma = 0; } return s;
}
// THE OTHER END. The same picture, but nothing in it is broken any more, and what was shut is open. t = seconds since it was touched again
const END_POSES = [[.42, .10, -.06, 0, 0, -.86, 5.6, 1], [0, .05, .02, 0, 0, -.55, 5.2, 3], [0, .03, 0, 0, 2.20, -.40, 4.9, 5], [0, .0, -.05, 0, 2.085, -.80, 3.15, 6], [.05, -.14, .10, 1, 2.085, -.95, 4.2, 4]], END_T = { said: [1.5, 5.0, 8.7], dark: 12.2, open: 12.75, shut: 16.05 };
function endState(S, k, t, n, calm) {
  const H = Math.floor(t * 15), rnd = i => { const x = Math.sin(i * 91.7 + H * 12.9) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }, s = { a: 0, b: 0, mix: 0, size: 1, ox: 0, oy: 0, gx: 0, gy: 0, drag: 0, blur: 0, tear: 0, chroma: .0008, key: .075, fire: .15, wheel: 0, flash: 0, name: 0, full: 0, grain: .8 }, E = END_T;
  if (t < 1.0) { const d = Math.max(0, 1 - t / .8); s.key *= d; s.fire = .35 * d; return s; } s.full = 1; if (t < 1.4) { s.key = s.fire = 0; return s; }
  // a heart, somewhere far down, and with every beat the sleeping face is a little nearer
  if (t < E.dark) { const u = t - 1.4, b = (u % 1.2) / 1.2, p = Math.exp(-b * 6) + .6 * Math.exp(-Math.abs(b - .24) * 14) * (b > .22 ? 1 : 0), g = Math.min(1, u / 9); s.a = s.b = 1; s.size = .94 + .30 * g; s.key = (.045 + .10 * g) * (.35 + .65 * p) * Math.min(1, u / .8); s.fire = .10 + .30 * g * p; s.wheel = .015 * p; return s; }
  if (t < E.open || t > E.shut) { s.key = s.fire = 0; s.grain = .3; return s; }
  const u = t - E.open, big = u < .95 ? 0 : 1; s.a = big ? 3 : 2; s.b = big ? 3 : 1; s.mix = u < .13 ? .30 : 0; s.key = (big ? .75 : .95) * (1 + .3 * Math.exp(-u * 6)); s.fire = 1.15; s.wheel = .35 * Math.exp(-u * 2) + (big ? 0 : .12); s.flash = .85 * Math.exp(-u * 9); s.size = big ? 1.04 + .32 * Math.pow((u - .95) / 2.35, 2) : 1.06 + .05 * u; s.oy = big ? -.04 * (u - .95) : 0; s.chroma = .003 + .012 * Math.exp(-u * 5) + (big ? .004 : 0);
  const sh = u < .5 ? 1 - u / .5 : u > .95 && u < 1.25 ? .8 : u > 1.9 ? .28 * (u - 1.9) : 0; s.ox += rnd(1) * .04 * sh; s.gx = rnd(2) * .10 * sh; s.gy = rnd(3) * .04 * sh; if (sh > .3 && u < 1.3) { s.mix = .4; s.tear = .5 * sh; } if (u > 1.95 && u < 2.09 || u > 2.62 && u < 2.72) { s.a = 4; s.b = 3; s.mix = .35; s.drag = .3; }
  if (calm) { s.flash *= .1; s.ox = s.gx = s.gy = s.tear = s.drag = s.chroma = 0; s.a = s.a === 4 ? 3 : s.a; s.mix = 0; } return s;
}
// runs in a worker with an OffscreenCanvas, or right here if there is none
function introPainter(canvas, say, last_) {
  const POSES = last_ ? END_POSES : INTRO_POSES, state = last_ ? endState : introState; let slow = 0;
  const g = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!g) { say('nogl'); return null; }
  const S = introScore(), V = '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }', sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, prog = f => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, V)); g.attachShader(p, sh(g.FRAGMENT_SHADER, f)); g.linkProgram(p); return p; };
  let W = 2, H = 2, dpr = 1, asp = 1, PW, PH, tall = false, name = null, face, scr, ta, tb, fb, U = {}, plan = null, off = 0, job = null, done = new Set(), calm = false, dead = false, progress = 0, last = 0;
  const loc = (p, n) => U[n] || (U[n] = g.getUniformLocation(p, n)), TEX = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D_ARRAY, t); g.texStorage3D(g.TEXTURE_2D_ARRAY, 1, g.RGBA8, PW, PH, POSES.length); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D_ARRAY, a, b); return t; };
  const now = () => performance.timeOrigin + performance.now();
  function init(o) {
    W = canvas.width = o.w; H = canvas.height = o.h; dpr = o.dpr; tall = W / H < 1; calm = o.calm; [PW, PH] = last_ ? (tall ? [640, 960] : [900, 720]) : tall ? [520, 780] : [760, 608]; if (o.small) { PW = PW * .5 | 0; PH = PH * .5 | 0; } asp = PW / PH; scr = prog(`%SCREEN%`); face = prog(`%PORTRAIT%`.replace('precision highp int;', 'precision highp int;\n#define AA ' + (o.fine ? 2 : 1))); g.bindVertexArray(g.createVertexArray());
    ta = TEX(); tb = TEX(); fb = g.createFramebuffer(); name = g.createTexture(); plate(o.name); job = { p: 0, y: 0, order: last_ ? [0, 2, 3, 1, 4] : [0, 3, 1, 5, 2, 4], n: 0 }; }
  function plate(b) { if (!b) return; g.bindTexture(g.TEXTURE_2D, name); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, b); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); }
  // the faces are painted in strips, one per picture, so no phone holds its breath
  function strip() {
    if (!job || job.n >= POSES.length) return; const l = job.order[job.n], P = POSES[l], h = Math.ceil(PH / (last_ ? 28 : 10)), k = Math.max(1, tall ? .92 / asp : .92); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, ta, 0, l); g.framebufferTextureLayer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT1, tb, 0, l); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]); g.viewport(0, 0, PW, PH); g.enable(g.SCISSOR_TEST); g.scissor(0, job.y, PW, h);
    g.useProgram(face); const u = (n, a) => g.uniform4f(g.getUniformLocation(face, n), ...a); u('uRect', [PW, PH, 0, 0]); u('uTurn', P.slice(0, 4)); u('uPose', P.slice(4, 8)); g.uniform1f(g.getUniformLocation(face, 'uFov'), .262 * k); g.drawArrays(g.TRIANGLES, 0, 3); g.disable(g.SCISSOR_TEST); g.bindFramebuffer(g.FRAMEBUFFER, null); job.y += h; if (job.y >= PH) { job.y = 0; job.n++; done.add(l); say('face', job.n); } }
  const near = l => done.has(l) ? l : last_ ? (done.has(2) && l > 1 ? 2 : 0) : done.has(3) && l > 2 ? 3 : 0;
  function draw() {
    const T0 = now(); let s, seg = null; if (plan) for (const q of plan) if (T0 >= q.at) seg = q; if (seg) s = state(S, seg.k, (T0 - seg.at) / 1000 + (seg.o || 0), seg.n, calm);
    else { const t = T0 / 1000, f = .5 + .5 * Math.sin(t * 2.1) * Math.sin(t * 3.7); s = { a: 0, b: 0, mix: 0, size: 1, ox: 0, oy: 0, gx: 0, gy: 0, drag: 0, blur: 0, tear: 0, chroma: .001, key: .075, fire: (.30 + .20 * f) * (plan ? .5 : 1), wheel: 0, flash: 0, name: 0, full: 0, grain: .8 }; if (!calm && Math.sin(t * 1.3) > .985) { s.gx = .04; s.mix = .4; s.tear = .3; } }
    if (!done.has(0)) { g.clearColor(0, 0, 0, 1); g.viewport(0, 0, W, H); g.clear(g.COLOR_BUFFER_BIT); return; }
    const hh = tall ? Math.min(H * .29, W * .5) : H * .33, hw = hh * (tall ? .82 : .92), full = s.full, cy = H * (tall ? .54 : .53); g.viewport(0, 0, W, H); g.useProgram(scr); const u4 = (n, a, b, c, d) => g.uniform4f(loc(scr, n), a, b, c, d); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D_ARRAY, ta); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D_ARRAY, tb); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, name); g.uniform1i(loc(scr, 'tA'), 0); g.uniform1i(loc(scr, 'tB'), 1); g.uniform1i(loc(scr, 'tName'), 2); g.uniform2f(loc(scr, 'uRes'), W, H); g.uniform1f(loc(scr, 'uAsp'), asp);
    if (full) u4('uPic', W * .5, H * .5, W * .5, H * .5); else u4('uPic', W * .5, cy, hw, hh); u4('uLay', near(s.a), near(s.b), s.mix, s.size * (full ? (tall ? 1.0 : 1.12) : tall ? 1.18 : 1.04)); u4('uOff', s.ox, s.oy, s.gx, s.gy); u4('uBad', s.drag, s.blur, s.tear, s.chroma); u4('uLight', s.key, s.fire, s.wheel, s.flash); u4('uName', s.name, Math.floor(T0 / 66) % 997, full, s.grain); g.drawArrays(g.TRIANGLES, 0, 3); if (seg && seg.k === 'c' && (T0 - seg.at) / 1000 + (seg.o || 0) > 4 * S.T + (seg.o ? 1.5 : 2.7)) { dead = true; say('end'); } }
  return { init, plate, set plan(p) { plan = p; }, size(o) { W = canvas.width = o.w; H = canvas.height = o.h; }, frame() { if (dead) return false; if (last_ && !plan) { if (job.n < POSES.length && ++slow % 2 === 0) strip(); else if (job.n >= POSES.length || slow % 8 === 1) draw(); return true; } if (!plan || done.size < POSES.length) strip(); draw(); return true; }, free() { dead = true; const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }, state: (k, t) => state(S, k, t, 0, calm), show(k, t) { plan = [{ k, n: 0, at: now() - t * 1000 }]; while (done.size < POSES.length) strip(); draw(); } };
}
const INTRO = (() => {
  const q = new URLSearchParams(location.search), box = document.getElementById('load'), $ = i => document.getElementById(i), off = q.has('still') || q.has('nointro'), SR = 44100, S = introScore(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let opt = {}; try { opt = JSON.parse(localStorage.getItem('lantern') || '{}'); } catch (e) {}
  const lang = opt.lang || ((navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en'), TX = { en: ['Lantern of the', 'Drowned Canyon'], ar: ['فانوس', 'الوادي الغارق'] }[lang], touch = matchMedia('(pointer: coarse)').matches;
  const I = { off, ctx: null, state: off ? 'off' : 'wait', ready: false, plan: [], ended: null }; const over = new Promise(r => { I.ended = r; }); let went; I.begun = off ? Promise.resolve() : new Promise(r => { went = r; }); document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  // --- the thread that paints. In a worker with an OffscreenCanvas if there is one, or right here ---
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1440 / Math.max(innerWidth, innerHeight), 2); return { w: Math.round(innerWidth * d), h: Math.round(innerHeight * d), dpr: d }; }, SRC = () => `${introScore};const INTRO_POSES=${JSON.stringify(INTRO_POSES)},END_POSES=${JSON.stringify(END_POSES)},END_T=${JSON.stringify(END_T)};${introState};${endState};${introPainter};`;
  function brush(cv, o, heard, last) {
    const here = () => { const L = introPainter(cv, heard, last); if (!L) return () => {}; L.init(o); I.local = L; const f = () => { if (L.frame()) requestAnimationFrame(f); }; f(); return (k, v) => { if (k === 'plan') L.plan = v; else if (k === 'size') L.size(v); else if (k === 'free') L.free(); }; };
    try { if (!cv.transferControlToOffscreen || typeof OffscreenCanvas === 'undefined' || !self.requestAnimationFrame) throw 0; const w = new Worker(URL.createObjectURL(new Blob([SRC() + `let P;const next=self.requestAnimationFrame?f=>requestAnimationFrame(f):f=>setTimeout(f,16);onmessage=e=>{const[k,v]=e.data;if(k==='go'){P=introPainter(v.canvas,(a,b)=>postMessage([a,b]),v.last);if(!P)return;P.init(v.o);const f=()=>{if(P.frame())next(f);};f();}else if(!P)return;else if(k==='plan')P.plan=v;else if(k==='size')P.size(v);else if(k==='free'){P.free();close();}};`], { type: 'text/javascript' }))); w.onmessage = e => heard(...e.data); w.onerror = e => { console.warn('intro thread', e.message); heard('nogl'); }; const oc = cv.transferControlToOffscreen(); w.postMessage(['go', { canvas: oc, o, last }], o.name ? [oc, o.name] : [oc]); return (k, v) => w.postMessage([k, v]); } catch (e) { return here(); }
  }
  // --- the other end of the game: this first screen once more, painted anew while the Gatekeeper kneels ---
  I.again = (() => {
    let el = null, post = null, cv, say = [], src = null; const sizes = () => post && post('size', size());
    const M = { faces: 0, get on() { return !!el; },
      make() { if (el) return; el = document.createElement('div'); el.id = 'load'; el.className = 'last'; el.style.visibility = 'hidden'; el.innerHTML = '<canvas id="face"></canvas>' + '<p class="say" role="status"></p>'.repeat(3); document.body.appendChild(el); cv = el.firstChild; say = [...el.querySelectorAll('.say')]; M.faces = 0; post = brush(cv, { ...size(), calm, fine: !touch, small: q.has('small') }, (k, v) => { if (k === 'nogl') cv.remove(); else if (k === 'face') M.faces = v; }, true); addEventListener('resize', sizes); },
      dark(lines, poke) { M.make(); if (document.documentElement.lang === 'ar') document.fonts.load('30px Amiri', lines[0]).catch(() => {}); el.style.visibility = ''; M.lines = lines; el.addEventListener('pointerup', poke); },
      rest() { el.classList.add('seen'); }, open(t) { el.classList.add('woken'); post('plan', [{ k: 'z', n: 0, o: 0, at: performance.timeOrigin + performance.now() - t * 1000 }]); },
      say(n) { say.forEach((p, i) => { if (i === n) p.textContent = M.lines[i]; p.classList.toggle('on', i === n); }); },
      // the last blow of the beat, s seconds from now
      blow(s, vol) { const c = I.ctx; if (!c || c.fake || c.state !== 'running' || !I.lastBlow) return false; const g = c.createGain(); g.gain.value = .95 * vol; g.connect(c.destination); src = c.createBufferSource(); src.buffer = I.lastBlow; src.connect(g); src.start(c.currentTime + Math.max(0, s - (c.outputLatency || c.baseLatency || 0)), 4 * S.T - .004); src.onended = () => g.disconnect(); g.gain.setTargetAtTime(0, c.currentTime + s + 3.2, .55); return true; },
      lift() { const e = el, p = post; removeEventListener('resize', sizes); el = post = null; e.classList.add('done'); setTimeout(() => { p('free'); e.remove(); }, 1300); } }; return M;
  })();
  I.fail = m => { box.className = 'failed'; $('loadmsg').textContent = m; I.state = 'failed'; if (I.kill) I.kill(); };
  I.finish = () => { I.ready = true; I.readyAt = performance.now() / 1000; if (off) { box.remove(); return Promise.resolve(); } if (I.state === 'play') aim(); return over; }; if (off) { box.classList.add('off'); return I; }
  const cv = $('face'); let post = () => {}, local = null; const heard = (k, v) => { if (k === 'end') end(); else if (k === 'nogl') { cv.remove(); I.blind = true; } else if (k === 'face') { I.faces = v; box.classList.add('seen'); } };
  const name = async () => { try { await document.fonts.load(lang === 'ar' ? '90px "Reem Kufi"' : '90px Marcellus', TX[1]); } catch (e) {} const c = document.createElement('canvas'), ar = lang === 'ar'; c.width = 900; c.height = 330; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = ar ? 'rtl' : 'ltr'; const F = s => s + 'px ' + (ar ? '"Reem Kufi"' : 'Marcellus') + ',Georgia,serif'; x.font = F(ar ? 84 : 62); x.fillText(TX[0], 450, ar ? 92 : 98); x.font = F(ar ? 124 : 100); x.fillText(TX[1], 450, ar ? 212 : 196); x.lineWidth = 5; x.beginPath(); for (const [X, Y, m] of [[40, 40, 1], [350, 40], [350, 28], [390, 28], [390, 16], [430, 16], [430, 5], [470, 5], [470, 16], [510, 16], [510, 28], [550, 28], [550, 40], [860, 40], [860, 290], [40, 290], [40, 38]]) m ? x.moveTo(X, Y) : x.lineTo(X, Y); x.stroke(); return createImageBitmap(c); };
  name().then(b => { const o = { ...size(), name: b, calm, fine: !touch, small: q.has('small') }; if (q.has('hold')) { local = introPainter(cv, heard, q.get('hold') === 'end'); local.init(o); I.local = local; return; } post = brush(cv, o, heard); if (I.plan.length) post('plan', I.plan.map(p => ({ k: p.k, n: p.n, o: p.o, at: wall(p.t) }))); });
  I.kill = () => { post('free'); }; const onSize = () => post('size', size()); addEventListener('resize', onSize);
  // --- the thread that drums ---
  let beat = null; const got = new Promise(r => { const slow = () => setTimeout(() => r(introBeat(SR)), 60); try { const b = new Worker(URL.createObjectURL(new Blob([`${introScore};${introBeat};const B=introBeat(${SR});postMessage(B,Object.values(B).flat().map(x=>x.buffer));close();`], { type: 'text/javascript' }))); b.onmessage = e => r(e.data); b.onerror = slow; } catch (e) { slow(); } }).then(b => { beat = b; I.beat = true; });
  // --- the clock: the page's own until there is sound, then the sound card's. The picture never notices the change ---
  const AC = window.AudioContext || window.webkitAudioContext, page = () => performance.now() / 1000, late = () => real.outputLatency || real.baseLatency || 0; let real = null, live = false, shift = 0, own = 0, buf = {}, out = null, timer = 0, gone = 0;
  try { real = AC ? new AC({ latencyHint: 'interactive' }) : null; } catch (e) {} I.ctx = real || { fake: true, state: 'none' };
  I.now = () => live ? real.currentTime + shift : page() + own; const wall = t => performance.timeOrigin + performance.now() + (t - I.now() + (live ? late() : 0)) * 1000;
  function voice(p) { if (p.s) { try { p.s.stop(); } catch (e) {} p.s = null; } if (!live) return; const b = buf[p.k], n = I.now() + .02, d = Math.max(0, n - p.t); if (p.o + d >= b.duration || p.x && p.x <= n) return; const s = p.s = real.createBufferSource(); s.buffer = b; s.connect(out); s.start(p.t + d - shift, p.o + d); if (p.x) s.stop(p.x - shift); }
  const stop = (p, x) => { p.x = x; if (p.s) try { p.s.stop(x - shift); } catch (e) {} };
  // sound has come: whatever is playing or laid ahead is heard from exactly where it is
  function join() { if (live || !buf.a || real.state !== 'running' || I.state === 'over') return; shift = page() + own + late() - real.currentTime; live = true; const g = out.gain, t = real.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(.80 * (opt.vol === undefined ? .8 : opt.vol), t + .05); I.plan.forEach(voice); tell(); }
  // and if the device takes it away again, the picture goes on without
  function part() { own = I.now() - page(); live = false; I.plan.forEach(p => { if (p.s) voice(p); }); tell(); }
  const free = () => { if (real && real.state !== 'running' && I.state !== 'over') real.resume().catch(() => {}); }; if (real) { real.onstatechange = () => { if (real.state === 'running') join(); }; free(); }
  function lay(k, at, o = 0) { const p = { k, t: at, o, n: lay.n = (lay.n || 0) + 1 }; I.plan.push(p); voice(p); tell(); return p; }
  const tell = () => post('plan', I.plan.map(p => ({ k: p.k, n: p.n, o: p.o, at: wall(p.t) })));
  // twelve pieces (30 s) are always laid ahead, so a busy moment of the loading cannot break the beat. This is the loading screen: it plays once from start to end if the canyon is ready by then.
  // If not, the beat goes on, and the moment the canyon is ready everything stops dead, one last blow falls on the next beat, and the game is there
  function aim() {
    const L = I.plan; if (!L.length || I.state !== 'play') return; if (live && real.state !== 'running' && !document.hidden) { if (++gone > 8) part(); } else gone = 0; const now = I.now(), e = I.last; if (e) { if (now > e.t + 4 * S.T - e.o + 3.4) end(); return; }      // the painter says when it is over; if there is none, the clock does
    const i = Math.max(0, L.filter(p => p.t <= now + .12).length - 1), cur = L[i];
    if (I.ready && i >= 2) { const T = S.T, x = cur.t + (Math.ceil((now + .15 - cur.t) / T - .625) + .625) * T; for (const p of L.splice(0)) if (p.t < x) { stop(p, x); L.push(p); } else stop(p, 0); I.last = lay('c', x, 3.625 * T); } else if (I.ready && i >= 1) { for (const p of L.splice(i + 1)) stop(p, 0); I.last = lay('c', cur.t + S.bar); } else while (L.length < i + 13) { const e = L[L.length - 1]; let t = e.t + S.bar; while (t < now + .05) t += S.bar; lay(e.k === 'b' ? 'd' : 'b', t); }
  }
  // it begins by itself: the drums are ready, and the faces are painted, or have had their time
  async function begin() {
    await got; if (real) try { for (const k in beat) { const b = real.createBuffer(2, beat[k][0].length, SR); beat[k].forEach((d, i) => b.copyToChannel(d, i)); buf[k] = b; } I.lastBlow = buf.c; out = I.out = real.createGain(); out.connect(real.destination); } catch (e) { buf = {}; }
    const t0 = page(); let seen = 0; await new Promise(r => { const f = () => { const t = page(); if (I.faces && !seen) seen = t; if (I.blind || seen && t - seen > 1.4 && (I.faces >= INTRO_POSES.length || t - seen > 3.6) || t - t0 > 12) r(); else setTimeout(f, 60); }; f(); });
    if (I.state !== 'wait') return; I.state = 'play'; box.classList.add('woken'); join(); lay('a', I.now() + .12); lay('b', I.plan[0].t + S.bar); aim(); timer = setInterval(aim, 120); I.t0 = page(); went();
  }
  begin();
  function end() { if (I.state === 'over') return; I.state = 'over'; I.took = +(performance.now() / 1000 - I.readyAt).toFixed(2); clearInterval(timer); I.ended(); }
  // called when the world behind the curtain is ready to be seen
  I.lift = () => { box.classList.add('done'); removeEventListener('resize', onSize); setTimeout(() => { post('free'); box.remove(); }, 900); };
  // nothing here answers to a touch or a key, and none of them reaches the game behind; each is only asked for the sound
  const key = e => { if (I.state === 'over' || I.state === 'failed') return; free(); if (e.type !== 'keydown' || e.ctrlKey || e.metaKey || e.altKey || e.key === 'F1' || e.key === 'Tab') return; e.preventDefault(); e.stopImmediatePropagation(); };
  for (const n of ['keydown', 'pointerup', 'touchend', 'click']) addEventListener(n, key, true); document.addEventListener('visibilitychange', () => { if (!real || I.state === 'over') return; if (document.hidden) { if (live) real.suspend(); } else real.resume().then(tell).catch(() => {}); });
  return I;
})();
