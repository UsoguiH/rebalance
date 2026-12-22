// =====================================================================
// 11p. THE MENU IS LIGHT. At night the courier's lantern throws the words of the menu onto the stair, where the steps break them.
//      Things stand in the water. They only move while the light is out.
// =====================================================================
const MENU_R = V3(Math.SQRT1_2, 0, -Math.SQRT1_2), MENU_IN = V3(-Math.SQRT1_2, 0, -Math.SQRT1_2);
class NightMenu {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = 1024; this.c.height = 1536; this.x = this.c.getContext('2d'); this.tex = new THREE.CanvasTexture(this.c); this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; this.tex.colorSpace = THREE.NoColorSpace; U.tCast.value = this.tex;
    this.k = 0; this.on = false; this.hot = 0; this.items = []; this.o = V3(); this.up = V3(); this.d = V3(); this.t = 0; this.gut = 9; this.dead = 0; this.stage = 0; this.flash = 0; this.heat = []; this.beatT = 0; this.ev = [];
  }
  // words: [{ a, t, s: size in metres, y: metres from the middle, x, al }]
  set(words, wide) {
    this.words = words; this.wide = wide; const C = wide ? CONFIG.menu.wide : CONFIG.menu.tall, H = HERO_POS; this.hw = C.half; this.hh = C.half * 1.5; this.o.set(H.x + C.at[0], H.y + C.at[1], H.z + C.at[2]); const e = C.fall * Math.PI / 180; this.d.copy(MENU_IN).multiplyScalar(Math.cos(e)).addScaledVector(V3(0, -1, 0), Math.sin(e)).applyAxisAngle(V3(0, 1, 0), C.turn * Math.PI / 180).normalize();
    this.r = MENU_R.clone(); this.up.crossVectors(this.r, this.d).normalize(); this.r.crossVectors(this.d, this.up).normalize(); const a = this.r, b = this.up, o = this.o; U.uCastM.value.set(a.x / this.hw, a.y / this.hw, a.z / this.hw, -a.dot(o) / this.hw, b.x / this.hh, b.y / this.hh, b.z / this.hh, -b.dot(o) / this.hh, 0, 0, 0, 0, 0, 0, 0, 1); U.uCastD.value.copy(this.d).negate(); this.draw(); this.places();
  }
  font(s) { const ar = document.documentElement.lang === 'ar'; return `${Math.round(s)}px ${ar ? '"Reem Kufi"' : 'Marcellus'},Georgia,serif`; }
  draw() {
    const x = this.x, W = 1024, H = 1536, px = W / (2 * this.hw), ar = document.documentElement.lang === 'ar'; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.translate(W / 2, H / 2); x.textBaseline = 'alphabetic'; x.globalCompositeOperation = 'lighter'; let n = 0;
    for (const w of this.words) { const i = w.a ? n++ : -1, hot = i === this.hot, s = w.s * px * (hot ? 1.10 : 1); x.font = this.font(s); x.direction = ar && !w.ltr || w.rtl ? 'rtl' : 'ltr'; x.font = w.rtl ? x.font.replace('Marcellus', '"Reem Kufi"') : w.ltr ? x.font.replace('"Reem Kufi"', 'Marcellus') : x.font; x.textAlign = 'center'; const X = (w.x || 0) * px, Y = -w.y * px, L = w.a ? hot ? 1 : .40 : w.k || 1; const v = Math.round(255 * L); 
      // light from a flame has a hard core and a soft edge
      x.filter = `blur(${(s * .10).toFixed(1)}px)`; x.fillStyle = `rgb(${v * .42 | 0},${v * .42 | 0},${v * .42 | 0})`; x.fillText(w.t, X, Y); x.filter = hot || !w.a ? 'none' : 'blur(1.5px)'; x.fillStyle = `rgb(${v},${v},${v})`; x.fillText(w.t, X, Y); x.filter = 'none'; w.w = x.measureText(w.t).width / px;
      if (hot) { const hw = Math.max(w.w * .5 + .10, .5) * px, y = Y + s * .30, q = s * .085; x.lineWidth = Math.max(2.5, s * .045); x.strokeStyle = 'rgb(235,235,235)'; x.beginPath(); x.moveTo(X - hw, y); x.lineTo(X - q * 5, y); for (const [a, b] of [[-5, 1], [-3, 1], [-3, 2], [-1, 2], [-1, 3], [1, 3], [1, 2], [3, 2], [3, 1], [5, 1], [5, 0]]) x.lineTo(X + a * q, y - b * q * .9); x.lineTo(X + hw, y); x.stroke(); }
      if (w.line) { const hw = w.line * .5 * px, y = Y + s * .52, q = s * .11; x.lineWidth = Math.max(2, s * .035); x.strokeStyle = `rgb(${v * .8 | 0},${v * .8 | 0},${v * .8 | 0})`; x.beginPath(); x.moveTo(X - hw, y); x.lineTo(X - q * 5, y); for (const [a, b] of [[-5, 1], [-3, 1], [-3, 2], [-1, 2], [-1, 3], [1, 3], [1, 2], [3, 2], [3, 1], [5, 1], [5, 0]]) x.lineTo(X + a * q, y - b * q * .8); x.lineTo(X + hw, y); x.stroke(); } }
    this.tex.needsUpdate = true;
  }
  // where a point of the light picture meets the stair
  land(X, Y) { const p = T1.copy(this.o).addScaledVector(this.r, X).addScaledVector(this.up, Y).addScaledVector(this.d, -5), g = world.grid || nav; for (let s = 0; s < 120; s++) { p.addScaledVector(this.d, .09); const h = g.ok[nav.idx.call(g, p.x, p.z)] ? nav.bil.call(g, g.body, p.x, p.z) : -.05; if (p.y < h) break; } return p.clone(); }
  places() { this.items = this.words.filter(w => w.a).map(w => ({ a: w.a, c: [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => this.land((w.x || 0) + a * (w.w * .5 + .12), w.y + w.s * (b > 0 ? .95 : -.45))) })); }
  // the same places on the screen, for fingers and pointers
  rects(W, H) { return this.items.map(it => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const c of it.c) { const p = T2.copy(c).project(cam), x = (p.x * .5 + .5) * W, y = (.5 - p.y * .5) * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { a: it.a, x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; }); }
  pick(i) { if (i === this.hot || i < 0) return; this.hot = i; this.draw(); this.flash = 1; }
}
// clay people who did not get out. Hollow eyes, a piece of the skull gone; they stand on the bottom, so the nearer the stair the more of them there is
function drowned(seed, o = {}) {
  const g = new G(), R = RNG(seed), n = (x, y, z) => noise3(x * 5 + seed, y * 5, z * 5), jaw = o.jaw || 0;
  g.add(lathe([[.01, .70], [.130, .70, .2], [.118, .84], [.112, .92], [.142, 1.06], [.172, 1.18], [.178, 1.26, .2], [.140, 1.335, .3], [.062, 1.385], [.047, 1.42], [.047, 1.52], [.01, 1.54]], 34, { rough: .014, seed }).map((x, y, z) => { const rib = .008 * Math.sin(y * 62) * sstep(.86, .98, y) * sstep(1.24, 1.16, y) * (z > 0 ? 1 : .4); return [x * 1.26 + n(x, y, z) * .016, y, z * .70 + rib * 1.5 + .03 * sstep(1.0, 1.4, y)]; }).normals());
  // the cloth they were buried in, soaked and hanging
  g.add(lathe([[.120, .985, .3], [.139, .95, .6], [.146, .86], [.162, .70], [.176, .45], [.192, .20], [.214, -.10], [.230, -.60]], 72, { rough: .006, seed: seed + 5 }).map((x, y, z) => { const a = Math.atan2(z, x), d = sstep(.96, .30, y), f = Math.sin(a * 9 + 2.2 * Math.sin(y * 3 + seed) + seed) * .5 + Math.sin(a * 5 - y * 4 + seed * 2) * .5, r = 1 + .15 * d * f + .03 * Math.sin(a * 2 + seed); return [x * 1.18 * r, y + .035 * Math.sin(a + seed) * sstep(.8, .95, y), z * .86 * r]; }).normals());
  for (const s of [-1, 1]) { const d = s * .030 * R(); g.add(tube(curve([V3(s * .20, 1.275, .01), V3(s * .262, 1.12, .0 + d), V3(s * .262, .86, .03 + d), V3(s * .236, .60, .085 + d), V3(s * .225, .42, .11 + d)], 18), t => .046 - .022 * t + .010 * Math.sin(t * 9 + 1) * (1 - t) + (t > .9 ? .010 : 0), 12)); for (let f = 0; f < 4; f++) g.add(tube(curve([V3(s * (.205 + f * .014), .44, .10 + d + f * .004), V3(s * (.200 + f * .017), .37, .115 + d + f * .006), V3(s * (.202 + f * .016), .30, .10 + d + f * .006)], 6), t => .0105 - .005 * t, 7)); }
  const H = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (1 - i / 40); H.push([Math.max(.0006, Math.sin(a)), Math.cos(a)]); } const b = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
  const head = lathe(H, 56).map((x, y, z) => { const f = sstep(-.05, .45, z), low = sstep(.1, -.9, y); let X = x * (.128 - .036 * low), Y = y * .182, Z = z * (.150 - .018 * low); const ax = Math.abs(X), eye = b(ax, Y, .050, .018, .024, .021), brow = b(ax, Y, .046, .056, .034, .014), nose = b(X, Y, 0, -.018, .013, .034), ck = b(ax, Y, .070, -.040, .026, .022), mo = b(X, Y, 0, -.094 - .012 * jaw, .032, .009 + .026 * jaw), hol = b(ax, Y, .066, -.088, .022, .034); Z += f * (-.062 * eye + .011 * brow + .024 * nose + .008 * ck - (.014 + .060 * jaw) * mo - .016 * hol); Y -= .022 * jaw * low * f;
    const cut = X * .72 + Y * .80 - Z * .10 - .118 - .012 * noise3(X * 60, Z * 60, seed); if (cut > 0) { X -= .72 * cut * 1.25; Y -= .80 * cut * 1.25; } return [X + n(X * 3, Y * 3, Z * 3) * .005, Y, Z]; }).normals();
  g.add(head.scale(1.22).rot(o.nod || 0, o.turn || 0, o.tilt || 0).move(0, 1.675, .045)); return g.normals().tint(.5).build();
}
const EYE_AT = [V3(-.061, 1.697, .165), V3(.061, 1.697, .165)];
class Drowned {
  constructor(scene, fx) {
    const D = { bake: 'uni', defines: { LSELF: '.35', PALE: 1 } }, G2 = [drowned(3, { tilt: .20, nod: .10 }), drowned(8, { tilt: -.12, jaw: 1, nod: -.10 }), drowned(13, { tilt: .02, nod: .16 })]; this.mat = makeMat('clay', D); this.mat.uniforms.uObjBake.value.set(.030, .040, .062, .85); this.mat.uniforms.uObjLit.value.set(1, 0, 0, 0); this.mat.uniforms.uWetLine.value.set(U.uWaterY.value + .42, .9);
    this.all = Array.from({ length: 7 }, (_, i) => { const o = new THREE.Mesh(G2[i % 3], this.mat); o.userData.cast = true; o.userData.near = true; o.visible = false; scene.add(o); casters.push(o); return { o, k: 0, e: 0 }; }); const n = this.all.length * 2, g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(n), 1));
    const m = new THREE.ShaderMaterial({ ...FXBASE, blending: THREE.AdditiveBlending, uniforms: { ...U, ...S }, vertexShader: `attribute float k; varying float vK; uniform vec2 uRes; void main(){ vK=k; vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=k<=0.?0.:projectionMatrix[1][1]*uRes.y*.5/-p.z*.24; }`, fragmentShader: `varying float vK; void main(){ if(vK<=0.) discard; vec2 q=gl_PointCoord*2.-1.; float r=length(q); if(r>1.) discard; float a=smoothstep(.22,.08,r)*2.6+pow(1.-r,3.)*.55; gl_FragColor=vec4(vec3(1.,.16,.42)*a*vK,1.); }` }); this.eyes = new THREE.Points(g, m); this.eyes.frustumCulled = false; this.eyes.renderOrder = 8; this.eyes.visible = false; fx.add(this.eyes); this.mat.uniforms.uObjDir.value.set(0, 1, 0);
  }
  put(i, x, z, yaw, tilt = 0) { const f = this.all[i], y = Math.max(ST.y(-z / .46) - .05, U.uWaterY.value - 1.50); f.o.position.set(x, y, z); f.o.rotation.set(0, yaw, tilt); f.o.updateMatrixWorld(true); f.o.visible = true; f.out = y + 1.7 - U.uWaterY.value; }
  hide() { for (const f of this.all) f.o.visible = false; this.eyes.visible = false; }
  show(k) { const P = this.g.attributes.position, K = this.g.attributes.k; let any = false; this.all.forEach((f, i) => { for (const e of [0, 1]) { const p = T1.copy(EYE_AT[e]).applyMatrix4(f.o.matrixWorld), v = T2.copy(cam.position).sub(p).normalize(), n = T3.set(0, 0, 1).transformDirection(f.o.matrixWorld), s = f.o.visible ? k * sstep(-.05, .45, v.dot(n)) : 0; P.setXYZ(i * 2 + e, p.x, p.y, p.z); K.setX(i * 2 + e, s); if (s > 0) any = true; } }); P.needsUpdate = K.needsUpdate = true; this.eyes.visible = any; }
}
Object.assign(NightMenu.prototype, {
  // the words of the page, sized for the stair they fall on
  words1() { /* positions in metres on the light picture */ const s = k => ui.s(k), ar = ui.o.lang === 'ar', w = innerWidth >= innerHeight, [a, b] = ar ? ['فانوس', 'الوادي الغارق'] : ['Lantern of the', 'Drowned Canyon']; return w ? [{ t: a, s: ar ? .56 : .44, y: 2.0 }, { t: b, s: ar ? .76 : .61, y: 1.26, line: 3.2 }, { a: 'begin', t: s('begin'), s: .66, y: -.36, x: -.35 }, { a: 'options', t: s('options'), s: .50, y: -1.24, x: -.60 }, { a: ar ? 'lang:en' : 'lang:ar', t: ar ? 'English' : 'العربية', rtl: !ar, ltr: ar, s: .46, y: -1.96, x: -.95 }] : [{ t: a, s: ar ? .46 : .36, y: 1.86 }, { t: b, s: ar ? .62 : .455, y: 1.26, line: 2.5 }, { a: 'begin', t: s('begin'), s: .60, y: .14 }, { a: 'options', t: s('options'), s: .48, y: -.66, x: -.05 }, { a: ar ? 'lang:en' : 'lang:ar', t: ar ? 'English' : 'العربية', rtl: !ar, ltr: ar, s: .46, y: -1.38, x: -.15 }]; },
  lay() { const w = innerWidth >= innerHeight, k = `${ui.o.lang}${w}${!!world.grid}`; if (k === this.key) return; this.key = k; this.set(this.words1(), w); if (this.on) this.crowd(); },
  open(first) { this.on = true; this.hot = 0; this.key = ''; this.t = 0; this.k = 0; this.stage = 0; this.next = 7.5; this.q = first ? 'wake' : 'idle'; this.qt = 0; lamp.gut = first ? 0 : 1; if (!this.D) this.D = new Drowned(scene, fx); this.lay(); this.crowd(); },
  // where they are standing now. Nobody sees them get there
  crowd() {
    const w = this.wide, s = this.stage, P = w ? [[-3.3, 5.6, -1.5, 3.3], [-1.0, 6.9, -.1, 4.7], [-3.9, 3.7, -3.1, 2.1], [1.2, 7.4, 2.75, 3.5], [-3.9, 6.6, -3.3, 4.5], [-2.6, 7.4, -1.8, 5.9], [0, 0, 0, 0]] : [[-2.4, 6.8, -1.75, 2.3], [2.2, 8.0, 1.85, 5.2], [-1.4, 8.8, -1.95, 4.5], [.6, 9.4, .2, 6.6], [2.4, 10.2, 2.0, 7.2], [-2.6, 10.0, -1.2, 6.4], [0, 0, 0, 0]], N = [2, 3, 5, 6, 6, 6][Math.min(5, s)], k = Math.min(1, s / 4), H = HERO_POS, C = T3.copy(cam.position);
    this.D.hide(); for (let i = 0; i < N; i++) { const [a0, b0, a1, b1] = P[i], j = (hash3(i, s, 5) - .5) * .35, q = clamp(k + (hash3(i, 2, 7) - .5) * .25), a = lerp(a0, a1, s ? q : 0) + j, b = lerp(b0, b1, s ? q : 0), x = H.x + (a + b) * Math.SQRT1_2, z = H.z + (b - a) * Math.SQRT1_2, you = s >= 4; this.D.put(i, x, z, Math.atan2((you ? C.x : H.x) - x, (you ? C.z : H.z) - z) + (hash3(i, s, 9) - .5) * .3, (hash3(i, s, 3) - .5) * .10); }
    if (s >= 5) this.D.put(6, H.x - .62, H.z - .92, Math.atan2(.62, .92), .05);      // and one is right behind
    this.near = k;
  },
  // light gone: the time in which things move
  gutter(q) { this.q = q; this.qt = 0; this.moved = false; sound.play('gutter', .55, .9, 0); },
  begin() { if (!this.on) return; this.q = 'go'; this.qt = 0; this.moved = false; sound.play('gutter', .6, 1.1, 0); },
  step(dt) {
    if (!this.on) return; this.t += dt; const t = this.qt += dt, calm = rig.calm, saw = (...w) => { let g = 1; for (const [a, b, v] of w) if (t >= a && t < b) g = Math.min(g, v); return g; }; let g = 1, move = -1;
    if (this.q === 'wake') { g = calm ? sstep(.5, 1.3, t) : t < .55 ? 0 : t < .62 ? .55 : t < .95 ? .06 : t < 1.02 ? .8 : t < 1.12 ? .25 : 1; if (t > .55 && !this.moved) { this.moved = true; sound.play('swell', .22, .8, 0); } if (t > 1.6) { this.q = 'idle'; } }
    else if (this.q === 'out') { g = calm ? 1 - sstep(0, .5, t) * (1 - sstep(.9, 1.5, t)) : saw([.0, .06, .35], [.16, .20, .5], [.30, .82, .0], [.90, .95, .3]); move = calm ? .7 : .5; if (t > 1.55) { this.q = 'idle'; } }
    else if (this.q === 'go') { g = t < .10 ? 1 - t * 10 : t < .42 ? 0 : 1; move = .25; }
    if (move >= 0 && t > move && !this.moved) { this.moved = true; if (this.q === 'go') { this.D.hide(); world.eve = false; world.mood(); world.slow = 3.6; this.gone = true; } else { this.stage++; this.crowd(); for (let i = 0; i < Math.min(3, 1 + this.stage); i++) setTimeout(() => sound.play(i % 2 ? 'stone' : 'water', .10 + .05 * this.stage, .55 + .1 * i, (i - 1) * .4), i * 130); if (this.stage >= 4) sound.play('horn', .10, .72, 0); } }
    if (this.q === 'go' && t > .42 && this.gone) { this.gone = false; lamp.warm = 1.0; sound.play('swell', .5, 1, 0); this.on = false; lamp.gut = 1; this.k = 0; this.stage = 0; return; }
    if (this.q === 'idle' && this.t > this.next && !ui.view && this.stage < 9) { this.gutter('out'); this.next = this.t + 6.5 + 4 * hash3(this.stage, 4, 4); }
    lamp.gut = g; this.k += ((this.q === 'go' ? 0 : ui.view ? .16 : 1) - this.k) * (1 - Math.exp(-dt * (this.q === 'go' ? 22 : 7))); this.lit = g; this.flash = Math.max(0, this.flash - dt * 5);
    const bad = this.q !== 'idle' && !calm ? 1 : 0, tick = Math.floor(time * 15), n = i => hash3(tick, i, 3) - .5; U.uCastJ.value.set(bad * n(1) * .10 + this.flash * n(2) * .02, bad * n(3) * .05 + this.flash * n(4) * .02, tick * .37 % 1, 5 + 9 * hash3(tick, 5, 1));
  },
  show() { const c = U.uCastC.value; if (!this.on) { if (c.x) c.set(0, 0, 0); if (this.D && this.D.eyes.visible) this.D.hide(); return; } if (this.dirty) this.draw(); const b = CONFIG.menu.light * this.k * lamp.k * (1 + .5 * this.flash); c.set(b, b * .50, b * .155); this.D.show(.16 + .10 * this.near + (1 - lamp.gut) * (.75 + .5 * this.near)); }
});
