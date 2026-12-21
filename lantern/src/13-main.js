// =====================================================================
// 13. BOOT, FRAME LOOP, QUALITY, DEBUG PANEL
// =====================================================================
const params = new URLSearchParams(location.search), canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false; renderer.info.autoReset = false;
const scene = new THREE.Scene(), fx = new THREE.Scene(), cam = new THREE.PerspectiveCamera(CONFIG.camera.fov, 1, 4, 420);
scene.matrixWorldAutoUpdate = true;
const setBar = (t, msg) => { document.getElementById('prog').style.strokeDashoffset = 100 * (1 - t); if (msg) document.getElementById('loadmsg').textContent = msg; };
const touch = matchMedia('(pointer: coarse)').matches;
let quality = params.get('q') || (touch ? 'medium' : 'high'), Q = CONFIG.quality[quality], pipe, shadowRT, shadowCam, lanternCube, hero, world, baker, heroLight = V3(), paused = false, time = 0;

function applyConfig() {
  const c = CONFIG, el = c.sun.elevation * Math.PI / 180, az = c.sun.azimuth * Math.PI / 180, b = -Math.SQRT1_2;
  const hx = b * Math.cos(az) + Math.SQRT1_2 * Math.sin(az), hz = b * Math.cos(az) - Math.SQRT1_2 * Math.sin(az);
  U.uSunDir.value.set(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
  U.uSunCol.value.copy(lin(c.sun.color)).multiplyScalar(c.sun.intensity); U.uCloud.value = c.sun.cloud;
  U.uSkyCol.value.copy(lin(c.ambient.sky)).multiplyScalar(c.ambient.skyI * 2); U.uGndCol.value.copy(lin(c.ambient.ground)).multiplyScalar(c.ambient.groundI * 2);
  U.uEnvI.value = c.ambient.env; U.uBounce.value = c.ambient.bounce; U.uAoPow.value = c.ambient.aoPower;
  U.uFogWarm.value.copy(lin(c.fog.warm)); U.uFogCool.value.copy(lin(c.fog.cool)); U.uFog.value.set(c.fog.density, c.fog.base, c.fog.height, c.fog.inscatter); U.uMist.value = c.fog.mist;
  U.uWind.value.set(...c.wind.dir, c.wind.strength); const wl = Math.hypot(...c.wind.dir); U.uWind.value.x /= wl; U.uWind.value.y /= wl;
  WATER_U.uShallow.value.copy(lin(c.water.shallow)); WATER_U.uDeep.value.copy(lin(c.water.deep)); WATER_U.uClar.value = c.water.clarity; WATER_U.uW.value.set(c.water.waves, c.water.reflect, c.water.glint, c.water.foam);
}
function placeCamera(dx = 0, dy = 0) {
  const c = CONFIG.camera, p = c.pitch * Math.PI / 180, y = c.yaw * Math.PI / 180 + dx, asp = cam.aspect;
  const d = c.dist * (asp < 1.5 ? Math.min(2.3, 1.5 / asp) ** .55 : 1);                                                  // narrow screens step back
  const T = V3(...c.target); if (asp < 1) { T.x = lerp(T.x, HERO_POS.x + 1.9, .6); T.z = lerp(T.z, HERO_POS.z - 3.3, .6); }
  cam.fov = c.fov; cam.position.set(T.x + Math.sin(y) * Math.cos(p + dy) * d, T.y + Math.sin(p + dy) * d, T.z + Math.cos(y) * Math.cos(p + dy) * d); cam.lookAt(T); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position);
}
const SH = { size: 40, range: 90, centre: V3(...(() => { const f = F(3.0, -.6); return [f[0], 0, f[1]]; })()) };
function setupShadow() {
  if (shadowRT) { shadowRT.depthTexture.dispose(); shadowRT.dispose(); }
  const n = Q.shadow, dt = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter;
  shadowRT = new THREE.WebGLRenderTarget(n, n, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: dt });
  U.tShadow.value = dt; U.tShadowRaw.value = shadowRT.texture; U.uShadowInfo.value.set(SH.size, SH.range, n, CONFIG.sun.softness);
  shadowCam = shadowCam || new THREE.OrthographicCamera(-SH.size / 2, SH.size / 2, SH.size / 2, -SH.size / 2, 0, SH.range);
}
const casters = [], hidden = [];
function withDepthMats(which, fn) { const back = casters.map(o => o.material); hidden.forEach(o => { o.visible = false; }); casters.forEach(o => { o.material = o.material.userData[which]; if (which === 'dist') { o.userData.v = o.visible; o.visible = !o.userData.noLantern && !!o.userData.near; } }); fn(); casters.forEach((o, i) => { o.material = back[i]; if (which === 'dist') o.visible = o.userData.v; }); hidden.forEach(o => { o.visible = true; }); }
function renderShadows() {
  // snap the frustum to whole texels in light space so edges never shimmer
  const s = U.uSunDir.value, texel = SH.size / Q.shadow, q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(s, V3(), V3(0, 1, 0))), iq = q.clone().invert(), c = SH.centre.clone().applyQuaternion(iq); c.x = Math.round(c.x / texel) * texel; c.y = Math.round(c.y / texel) * texel; c.applyQuaternion(q);
  shadowCam.quaternion.copy(q); shadowCam.position.copy(c).addScaledVector(s, SH.range * .55); shadowCam.updateMatrixWorld(); shadowCam.updateProjectionMatrix();
  U.uShadowView.value.copy(shadowCam.matrixWorldInverse); U.uShadowMat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(shadowCam.projectionMatrix).multiply(shadowCam.matrixWorldInverse); U.uShadowInfo.value.w = CONFIG.sun.softness;
  U.tShadow.value = null; U.tShadowRaw.value = null;
  withDepthMats('depth', () => { renderer.setRenderTarget(shadowRT); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(scene, shadowCam); });
  U.tShadow.value = shadowRT.depthTexture; U.tShadowRaw.value = shadowRT.texture;
  if (Q.lanternShadow) { if (!lanternCube) { const rt = new THREE.WebGLCubeRenderTarget(384, { type: THREE.HalfFloatType, format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); lanternCube = new THREE.CubeCamera(.06, 9, rt); scene.add(lanternCube); }
    lanternCube.position.copy(heroLight); U.tLantern.value = null; withDepthMats('dist', () => { renderer.setClearColor(0xffffff, 1); const ac = renderer.autoClear; renderer.autoClear = true; const g = 99; renderer.setClearColor(new THREE.Color(g, g, g), 1); lanternCube.update(renderer, scene); renderer.autoClear = ac; }); U.tLantern.value = lanternCube.renderTarget.texture; U.uLanternShadow.value = 1; } else U.uLanternShadow.value = 0;
}

// Split a merged batch into spatial chunks that share their vertex buffers, so every pass can cull
function chunk(geo, size) {
  const P = geo.attributes.position.array, I = geo.index.array, M = new Map(); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, k = `${Math.floor(P[a] / size)},${Math.floor(P[a + 2] / size)}`; let l = M.get(k); if (!l) M.set(k, l = []); l.push(I[t], I[t + 1], I[t + 2]); }
  return [...M.values()].map(l => { const g = new THREE.BufferGeometry(), b = new THREE.Box3(), v = V3(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.setIndex(new THREE.BufferAttribute(new Uint32Array(l), 1)); for (const i of l) b.expandByPoint(v.fromArray(P, i * 3)); g.boundingBox = b; g.boundingSphere = b.getBoundingSphere(new THREE.Sphere()); return g; });
}
async function boot() {
  const T = performance.now(); setBar(.02, 'Mixing pigments'); await paint();
  applyConfig(); buildTextures(renderer); buildSky(renderer);
  setBar(.08, 'Cutting stone'); await paint();
  const A = buildZoneA(); world = A;
  setBar(.24, 'Stacking the canyon'); await paint();
  baker = new Baker(); const geo = {}; for (const [k, alb, cell] of [['cut', ALB.cut, .42], ['cliff', ALB.cliff, .5], ['sand', ALB.sand, .56], ['wood', ALB.wood, .25], ['bark', ALB.bark, .3], ['clayP', ALB.cut, .22], ['brass', ALB.wood, .25], ['farCut', ALB.cut, 1.0], ['farRock', ALB.cliff, 1.7]]) geo[k] = baker.add(A[k].build(), alb, cell);
  await baker.build(32); setBar(.32, 'Letting the light settle'); const tb = performance.now(); await baker.run(t => setBar(.32 + .48 * t)); const bakeMs = performance.now() - tb;
  buildShoreMap(renderer, [geo.cut, geo.cliff, geo.sand, geo.wood]);

  // --- static batches ---
  const mats = { cut: makeMat('stone', { defines: { CUT: 1 } }), cliff: makeMat('stone'), sand: makeMat('stone', { defines: { SANDY: '.92' } }), wood: makeMat('wood'), bark: makeMat('bark'), brass: makeMat('brass'), clayP: makeMat('clay') };
  mats.farCut = mats.cut; mats.farRock = mats.cliff;
  for (const k in geo) for (const g of chunk(geo[k], k.startsWith('far') ? 45 : 11)) { const m = new THREE.Mesh(g, mats[k]), s = g.boundingSphere; m.name = k; if (!k.startsWith('far')) { m.userData.cast = true; m.userData.near = k === 'cut' && s.center.distanceTo(HERO_POS) < s.radius + 4; } scene.add(m); }
  { const g = A.leaves.build(), n = g.attributes.position.count, b = new Float32Array(n * 4), p = g.attributes.position; let last = null; for (let i = 0; i < n; i++) { if (i % 9 === 0 || !last) last = baker.probe(p.getX(i), p.getY(i), p.getZ(i) + .15, 8); b.set(last, i * 4); } g.setAttribute('aBake', new THREE.BufferAttribute(b, 4)); g.setAttribute('aSun', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); const m = new THREE.Mesh(g, makeMat('leaf', { flex: 0, side: THREE.DoubleSide })); m.userData.cast = true; scene.add(m); }
  setBar(.84, 'Planting reeds'); await paint();

  // --- instanced life ---
  const addInst = (g, mat, list, cast = true) => { if (!list.length) return; const G0 = g.build(), n = list.length, bk = new Float32Array(n * 4), tn = new Float32Array(n * 4), m = new THREE.InstancedMesh(G0, mat, n), cache = new Map();
    list.forEach((e, i) => { let M = e.m, y = e.y; if (!M) { const h = baker.height(e.x, e.z, e.y == null ? 9 : 9); y = e.y != null ? e.y : h ? h.y : 0; const s = e.s; M = A.M4(e.x, y + (e.sink || 0), e.z, e.ry, s); }
      const p = e.p || V3().setFromMatrixPosition(M).add(V3(0, .12, 0)), key = `${Math.round(p.x * 3)},${Math.round(p.y * 3)},${Math.round(p.z * 3)}`; let b = cache.get(key); if (!b) { b = baker.probe(p.x, p.y, p.z, 20); cache.set(key, b); } bk.set(b, i * 4); const t = Array.isArray(e.t) ? e.t : [e.t, e.t, e.t]; tn.set([t[0] * 2, t[1] * 2, t[2] * 2, 1], i * 4); m.setMatrixAt(i, M); });
    G0.setAttribute('iBake', new THREE.InstancedBufferAttribute(bk, 4)); G0.setAttribute('iTint', new THREE.InstancedBufferAttribute(tn, 4)); m.frustumCulled = false; m.userData.cast = cast; scene.add(m); return m; };
  const leafM = f => makeMat('leaf', { bake: 'inst', flex: f, side: THREE.DoubleSide }), fr = leafM(1), gr = leafM(2), li = leafM(0), pb = makeMat('stone', { bake: 'inst', defines: { CUT: 1 } });
  A.inst.frond.forEach((l, i) => addInst(frond(i + 1), fr, l)); A.inst.grass.forEach((l, i) => addInst(blades(i + 1, { n: 30, h: .6, spread: .13, w: .010, bend: .75 }), gr, l)); A.inst.reed.forEach((l, i) => addInst(blades(i + 7, { n: 13, h: 1.15, spread: .15, w: .015, bend: .28 }), gr, l)); A.inst.lily.forEach((l, i) => addInst(lily(i + 1), li, l)); A.inst.pebble.forEach((l, i) => { l.forEach(e => { e.sink = e.s * .3; }); addInst(boulder(1, i + 60, { det: 3, flat: .62 }), pb, l); });
  // --- cloth ---
  A.cloths.forEach(c => { const g = c.build(), n = g.attributes.position.count, b = new Float32Array(n * 4), p = g.attributes.position; for (let i = 0; i < n; i++) { b.set(i % 5 ? b.subarray((i - 1) * 4, i * 4) : baker.probe(p.getX(i), p.getY(i) + .05, p.getZ(i) + .2, 10), i * 4); } g.setAttribute('aBake', new THREE.BufferAttribute(b, 4)); g.setAttribute('aSun', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); const m = new THREE.Mesh(g, makeMat('cloth', { flex: 3, side: THREE.DoubleSide, defines: { CLOTH_STRIPE: '.55' } })); m.userData.cast = true; m.frustumCulled = false; scene.add(m); });
  // --- the gate's living light: gold through the door, the only gold beside the lantern ---
  const glowM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTime: U.uTime }, vertexShader: `varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec3 p; uniform float uTime; void main(){ gl_FragColor=vec4(vec3(1.,.55,.17)*(18.+2.*sin(uTime*.9+p.z*.7)),1.); }` }); const gm = new THREE.Mesh(A.glow.build(), glowM); gm.frustumCulled = false; scene.add(gm); hidden.push(gm);
  { // the drowned canyon floor: still, dark water that carries the light of the gate
    const g = new THREE.PlaneGeometry(420, 420); g.rotateX(-Math.PI / 2); const c = F(70, 0), door = V3(0, 0, 4).applyMatrix4(A.gm), m = new THREE.ShaderMaterial({ defines: ENV_DEFINES, uniforms: { ...U, uDoor: { value: door } }, toneMapped: false, vertexShader: `varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: `varying vec3 vP; uniform vec3 uDoor;` + GLSL_COMMON + GLSL_SKY + /* glsl */`void main(){ vec3 V=normalize(uCam-vP); vec2 w=(texture(tWave,vP.xz*.013+uTime*vec2(.0015,-.002)).rg-.5)*.22+(texture(tWave,vP.xz*.037-uTime*vec2(.003,.002)).ba-.5)*.16; vec3 N=normalize(vec3(-w.x,1.,-w.y)); float f=.03+.97*pow(1.-sat(dot(N,V)),5.); vec3 R=reflect(-V,N);
        float shoal=smoothstep(.50,.66,texture(tNoise,vP.xz*.011).r); vec3 c=mix(vec3(.012,.085,.090),vec3(.045,.240,.215),shoal)*(uSkyCol*1.2+uSunCol*.13); c+=skyDome(normalize(R+vec3(0.,.02,0.)),uSunDir)*vec3(.75,1.,.85)*sat(f*2.0+.05)*.7;
        vec2 q=vP.xz+w*16.-uDoor.xz, ax=normalize(uCam.xz-uDoor.xz); float al=dot(q,ax),cr=dot(q,vec2(-ax.y,ax.x)); float s=exp(-cr*cr*.045)*smoothstep(-1.,1.5,al)*exp(-al*.055); s*=.35+1.1*smoothstep(.35,.7,texture(tNoise,vP.xz*vec2(.06)+w*2.+uTime*.004).g); c+=vec3(1.,.50,.16)*s*1.5;
        gl_FragColor=vec4(c,1.); }` }); const o = new THREE.Mesh(g, m); o.position.set(c[0], A.floorY, c[1]); scene.add(o); }
  const birds = makeBirds(V3(F(46, 2)[0], -13, F(46, 2)[1])); scene.add(birds); hidden.push(birds);

  // --- hero ---
  hero = buildHero(); hero.root.position.copy(HERO_POS); hero.root.rotation.y = 1.30; scene.add(hero.root, hero.cape.mesh); fx.add(hero.glass); U.uHero.value.copy(HERO_POS); hero.setBake(baker.probe(HERO_POS.x, HERO_POS.y + .55, HERO_POS.z, 40));
  fx.add(makeWater(), makeFlame(), makeHalo(heroLight, 2.0, lin(CONFIG.lantern.color), .46), makeDust(900));
  { const g = A.gate, m = A.gm, at = (x, y, z) => V3(x, y, z).applyMatrix4(m); fx.add(makeHalo(at(0, 3.9, 1.6), 12, V3(1, .50, .17), .60)); fx.add(makeWaterfall(at(-40, 33, 11), 4.4, 28, g.rotY, .2)); }
  // interior light of the drowned temple front stays dark on purpose: nothing glows without a reason
  scene.traverse(o => { if (o.userData.cast) { casters.push(o); if (o.parent === hero.body || o.parent === hero.head || o === hero.cape.mesh) o.userData.near = true; } else if (o.isMesh && !hidden.includes(o)) hidden.push(o); });

  setBar(.92, 'Lighting the lantern'); await paint();
  pipe = new Pipeline(renderer); setupShadow(); resize(); addEventListener('resize', resize);
  for (let i = 0; i < 160; i++) { time += 1 / 60; tick(1 / 60); }
  frame(0); setBar(1, ' '); await paint();
  document.getElementById('load').classList.add('done'); buildDebug();
  window.__info = { bakeMs: Math.round(bakeMs), loadMs: Math.round(performance.now() - T), workers: baker.workers, points: baker.points, verts: baker.count, tris: baker.tris };
  window.__shot = (t) => { paused = true; if (t !== undefined) { while (time < t) { time += 1 / 60; tick(1 / 60); } } renderer.info.reset(); frame(0); return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; };
  window.__gl = { renderer, pipe, U }; window.__cfg = (fn) => { fn(CONFIG); applyConfig(); }; window.__C = CONFIG;
  if (!params.has('still')) requestAnimationFrame(loop); window.__ready = true;
}

// --- one simulation step ---
const look = { x: 0, y: 0, tx: 0, ty: 0 };
function tick(dt) {
  U.uTime.value = time; const h = hero, br = Math.sin(time * 1.7), sway = Math.sin(time * .53);
  h.body.position.y = br * .0035; h.body.rotation.z = sway * .012; h.body.rotation.x = .02 + br * .006; h.head.rotation.set(-.10 + .02 * Math.sin(time * .8), .10 + .16 * Math.sin(time * .31), .07 + .02 * sway); h.root.updateMatrixWorld(true);
  h.head.getWorldPosition(heroLight); h.glass.matrixAutoUpdate = false; h.glass.matrix.copy(h.head.matrixWorld); h.glass.matrixWorld.copy(h.head.matrixWorld); h.glass.matrixWorldAutoUpdate = false; h.cape.step(dt, h.body.matrixWorld, time);
  // organic flicker: three layers of smooth noise, never a jump
  const n = (f, o) => noise3(time * f, o, 0), fl = 1 + .06 * n(1.3, 1) + .05 * n(4.1, 2) + .03 * n(9.7, 3); FLAME.uFlick.value = fl; FLAME.uPos.value.copy(heroLight).add(V3(0, .012, 0)); FLAME.uLean.value = .16 * n(.9, 5) - .12; FLAME.uSize.value.set(.275, .310 * (1 + .05 * n(2.3, 7)));
  const c = lin(CONFIG.lantern.color).multiplyScalar(CONFIG.lantern.intensity * fl); U.uLPos.value[0].set(heroLight.x, heroLight.y, heroLight.z, CONFIG.lantern.radius); U.uLCol.value[0].copy(c);
  look.x += (look.tx - look.x) * Math.min(1, dt * 2.2); look.y += (look.ty - look.y) * Math.min(1, dt * 2.2);
}
function frame() {
  placeCamera(look.x, look.y); const V = V3(); cam.getWorldDirection(V); WATER_U.uGlintDir.value.set(V.x * .62 - .42, .70, V.z * .62 + .42).normalize();
  renderShadows(); pipe.render(scene, fx, cam, cam.position.distanceTo(HERO_POS));
}
let lastT = 0, acc = 0, fpsT = 0, fpsN = 0, fps = 0, autoQ = !params.has('q'), warm = 0;
function loop(t) {
  requestAnimationFrame(loop); if (paused) { lastT = t; return; } const raw = lastT ? (t - lastT) / 1000 : 0, dt = Math.min(.1, raw); lastT = t; acc += dt; let k = 0; while (acc >= 1 / 60 && k++ < 6) { time += 1 / 60; tick(1 / 60); acc -= 1 / 60; } if (k > 6) acc = 0;
  renderer.info.reset(); frame(); if (document.hidden) fpsT = fpsN = 0; else { fpsT += raw; fpsN++; } if (fpsT > .75) { fps = fpsN / fpsT; fpsT = fpsN = 0; const e = document.getElementById('fps'); if (e) e.textContent = `${fps.toFixed(0)} fps, ${renderer.info.render.calls} draws, ${(renderer.info.render.triangles / 1e6).toFixed(2)}M tris`;
    if (autoQ && ++warm > 1) { if (fps < 45 && quality === 'high') { setQuality('medium'); warm = 0; } else if (fps < 34 && quality === 'medium') { setQuality('low'); autoQ = false; } else if (warm > 4) autoQ = false; } }
}
function setQuality(q) { quality = q; Q = CONFIG.quality[q]; ALL_MATS.forEach(m => { m.defines.TAPS = Q.taps; m.needsUpdate = true; }); setupShadow(); resize(); document.querySelectorAll('#dbg [data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q)); }
function resize() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, quality === 'high' ? 1.5 : 1) * Q.scale; renderer.setPixelRatio(1); const W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d)); renderer.setSize(W, H, false); cam.aspect = w / h; pipe.resize(W, H, Q); }
addEventListener('pointermove', e => { look.tx = (e.clientX / innerWidth - .5) * -.07; look.ty = (e.clientY / innerHeight - .5) * .035; });

function buildDebug() {
  const d = document.getElementById('dbg'), C = CONFIG; let h = `<div id="fps">measuring</div><h2>Quality</h2><div class="row">${['high', 'medium', 'low'].map(q => `<button data-q="${q}" aria-pressed="${q === quality}">${q[0].toUpperCase() + q.slice(1)}</button>`).join('')}</div><h2>Tone mapping</h2><div class="row">${[['aces', 'ACES'], ['agx', 'AgX'], ['neutral', 'Neutral']].map(([q, n]) => `<button data-tm="${q}" aria-pressed="${q === C.grade.tonemap}">${n}</button>`).join('')}</div>`;
  const G_ = [['Sun', [['sun', 'intensity', 0, 8], ['sun', 'elevation', 12, 50], ['sun', 'azimuth', 0, 120], ['sun', 'softness', .004, .08], ['sun', 'cloud', 0, .5]]], ['Ambient', [['ambient', 'skyI', 0, 1.5], ['ambient', 'groundI', 0, 1], ['ambient', 'env', 0, 1], ['ambient', 'bounce', 0, 3], ['ambient', 'aoPower', .5, 3]]], ['Air', [['fog', 'density', 0, .04], ['fog', 'height', 6, 60], ['fog', 'mist', 0, .3], ['shafts', 'strength', 0, 2]]], ['Image', [['grade', 'exposure', .3, 2.5], ['bloom', 'strength', 0, .6], ['bloom', 'threshold', .6, 4], ['grade', 'contrast', 0, 1], ['grade', 'saturation', .5, 1.6], ['grade', 'liftI', 0, .2], ['grade', 'gainI', 0, 1], ['ao', 'strength', 0, 1.5], ['dof', 'amount', 0, 1]]], ['Water and flame', [['water', 'waves', 0, 3], ['water', 'clarity', .2, 1.6], ['water', 'foam', 0, 1.5], ['water', 'glint', 0, 3], ['lantern', 'intensity', 0, 20], ['wind', 'strength', 0, 2]]]];
  for (const [n, l] of G_) h += `<h2>${n}</h2>` + l.map(([a, b, lo, hi]) => `<label>${b.replace(/I$/, '').replace(/([A-Z])/g, ' $1').toLowerCase()}<input type="range" id="r-${a}-${b}" min="${lo}" max="${hi}" step="${(hi - lo) / 200}" value="${C[a][b]}"><output>${+C[a][b].toFixed(3)}</output></label>`).join('');
  d.innerHTML = h; d.addEventListener('input', e => { const [, a, b] = e.target.id.split('-'); C[a][b] = +e.target.value; e.target.nextElementSibling.textContent = +(+e.target.value).toFixed(3); applyConfig(); });
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) { autoQ = false; setQuality(b.dataset.q); } if (b.dataset.tm) { C.grade.tonemap = b.dataset.tm; d.querySelectorAll('[data-tm]').forEach(x => x.setAttribute('aria-pressed', x === b)); } });
  addEventListener('keydown', e => { if (e.key === 'F1') { e.preventDefault(); d.classList.toggle('on'); } });
  let taps = []; canvas.addEventListener('pointerup', e => { if (e.pointerType !== 'touch') return; const n = performance.now(); taps = [...taps.filter(t => n - t < 700), n]; if (taps.length > 2) { taps = []; d.classList.toggle('on'); } });   // no F1 key on a phone: triple tap
}
boot().catch(e => { console.error(e); document.getElementById('loadmsg').textContent = 'This scene needs WebGL 2 with floating-point render targets. ' + e.message; });
</script>
</body>
</html>
