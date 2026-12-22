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
let nav, motion, rig, traces, input, hint, hint2, life, fight, D, lamp, glint, halo; const sound = new Sound(), chunks = [], T1 = V3(), T2 = V3();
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
function placeCamera(s) {
  const c = CONFIG.camera, p = s.p * Math.PI / 180, y = c.yaw * Math.PI / 180, asp = cam.aspect;
  const d = s.d;
  const T = T1.set(s.x, s.y, s.z); if (window.__cam) { window.__cam(cam, motion); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); return; }
  cam.fov = c.fov; cam.position.set(T.x + Math.sin(y) * Math.cos(p) * d, T.y + Math.sin(p) * d, T.z + Math.cos(y) * Math.cos(p) * d); cam.lookAt(T); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position);
}
const SH = { size: 40, range: 90, centre: V3(), off: (() => { const f = F(3.0, -.6); return [f[0] - T0.x, f[1] - T0.z]; })() };
function setupShadow() {
  if (shadowRT) { shadowRT.depthTexture.dispose(); shadowRT.dispose(); }
  const n = Q.shadow, dt = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter;
  shadowRT = new THREE.WebGLRenderTarget(n, n, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: dt });
  U.tShadow.value = dt; U.tShadowRaw.value = shadowRT.texture; U.uShadowInfo.value.set(SH.size, SH.range, n, CONFIG.sun.softness);
  shadowCam = shadowCam || new THREE.OrthographicCamera(-SH.size / 2, SH.size / 2, SH.size / 2, -SH.size / 2, 0, SH.range);
}
const casters = [], hidden = [];
function withDepthMats(which, fn) { const back = casters.map(o => o.material); hidden.forEach(o => { o.userData.v = o.visible; o.visible = false; }); casters.forEach(o => { o.material = o.material.userData[which]; if (which === 'dist') { o.userData.v = o.visible; o.visible = !o.userData.noLantern && !!o.userData.near; } }); fn(); casters.forEach((o, i) => { o.material = back[i]; if (which === 'dist') o.visible = o.userData.v; }); hidden.forEach(o => { o.visible = o.userData.v; }); }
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
  baker = new Baker(); const geo = {}; for (const [k, alb, cell] of [['cut', ALB.cut, .42], ['cliff', ALB.cliff, .5], ['sand', ALB.sand, .56], ['wood', ALB.wood, .25], ['bark', ALB.bark, .3], ['clayP', ALB.cut, .22], ['brass', ALB.wood, .25], ['farCut', ALB.cut, 1.0], ['farRock', ALB.cliff, 1.7]]) geo[k] = baker.add(A[k].build(), alb, cell, k);
  await baker.build(32); setBar(.32, 'Letting the light settle'); const tb = performance.now(); await baker.run(t => setBar(.32 + .48 * t)); const bakeMs = performance.now() - tb;
  nav = new Nav(baker, HERO_POS); window.__nav = nav; window.__navdef = NAV;
  buildShoreMap(renderer, [geo.cut, geo.cliff, geo.sand, geo.wood]);

  // --- static batches ---
  const mats = { cut: makeMat('stone', { defines: { CUT: 1 } }), cliff: makeMat('stone'), sand: makeMat('stone', { defines: { SANDY: '.92' } }), wood: makeMat('wood'), bark: makeMat('bark'), brass: makeMat('brass'), clayP: makeMat('clay') };
  const holeU = { extra: { uHole: U.uHole, uHoleDir: U.uHoleDir } }, HO = d => ({ ...holeU, defines: { HOLE: 1, ...d } }), holed = { cut: makeMat('stone', HO({ CUT: 1 })), cliff: makeMat('stone', HO()), sand: mats.sand, wood: makeMat('wood', HO()), bark: makeMat('bark', HO()), brass: mats.brass, clayP: mats.clayP };
  mats.farCut = mats.cut; mats.farRock = mats.cliff;
  for (const k in geo) for (const g of chunk(geo[k], k.startsWith('far') ? 45 : 11)) { const m = new THREE.Mesh(g, mats[k]); m.name = k; if (!k.startsWith('far')) { m.userData.cast = true; m.userData.solid = mats[k]; m.userData.holed = holed[k]; chunks.push(m); } scene.add(m); }
  { const g = A.leaves.build(), n = g.attributes.position.count, b = new Float32Array(n * 4), p = g.attributes.position; let last = null; for (let i = 0; i < n; i++) { if (i % 9 === 0 || !last) last = baker.probe(p.getX(i), p.getY(i), p.getZ(i) + .15, 8); b.set(last, i * 4); } g.setAttribute('aBake', new THREE.BufferAttribute(b, 4)); g.setAttribute('aSun', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); const m = new THREE.Mesh(g, makeMat('leaf', { flex: 0, side: THREE.DoubleSide, ...HO() })); m.userData.cast = true; scene.add(m); }
  setBar(.84, 'Planting reeds'); await paint();

  // --- instanced life ---
  const addInst = (g, mat, list, cast = true) => { if (!list.length) return; const G0 = g.build(), n = list.length, bk = new Float32Array(n * 4), tn = new Float32Array(n * 4), m = new THREE.InstancedMesh(G0, mat, n), cache = new Map();
    list.forEach((e, i) => { let M = e.m, y = e.y; if (!M) { const h = baker.height(e.x, e.z, e.y == null ? 9 : 9); y = e.y != null ? e.y : h ? h.y : 0; const s = e.s; M = A.M4(e.x, y + (e.sink || 0), e.z, e.ry, s); }
      const p = e.p || V3().setFromMatrixPosition(M).add(V3(0, .12, 0)), key = `${Math.round(p.x * 3)},${Math.round(p.y * 3)},${Math.round(p.z * 3)}`; let b = cache.get(key); if (!b) { b = baker.probe(p.x, p.y, p.z, 20); cache.set(key, b); } bk.set(b, i * 4); const t = Array.isArray(e.t) ? e.t : [e.t, e.t, e.t]; tn.set([t[0] * 2, t[1] * 2, t[2] * 2, 1], i * 4); m.setMatrixAt(i, M); });
    G0.setAttribute('iBake', new THREE.InstancedBufferAttribute(bk, 4)); G0.setAttribute('iTint', new THREE.InstancedBufferAttribute(tn, 4)); m.frustumCulled = false; m.userData.cast = cast; scene.add(m); return m; };
  const leafM = (f, h) => makeMat('leaf', { bake: 'inst', flex: f, side: THREE.DoubleSide, ...(h ? HO() : {}) }), fr = leafM(1, true), gr = leafM(2, true), li = leafM(4), pb = makeMat('stone', { bake: 'inst', defines: { CUT: 1 } });
  A.inst.frond.forEach((l, i) => addInst(frond(i + 1), fr, l)); A.inst.grass.forEach((l, i) => addInst(blades(i + 1, { n: 30, h: .6, spread: .13, w: .010, bend: .75 }), gr, l)); A.inst.reed.forEach((l, i) => addInst(blades(i + 7, { n: 13, h: 1.15, spread: .15, w: .015, bend: .28 }), gr, l)); A.inst.lily.forEach((l, i) => addInst(lily(i + 1), li, l)); A.inst.pebble.forEach((l, i) => { l.forEach(e => { e.sink = e.s * .3; }); addInst(boulder(1, i + 60, { det: 3, flat: .62 }), pb, l); });
  // --- cloth ---
  A.cloths.forEach(c => { const g = c.build(), n = g.attributes.position.count, b = new Float32Array(n * 4), p = g.attributes.position; for (let i = 0; i < n; i++) { b.set(i % 5 ? b.subarray((i - 1) * 4, i * 4) : baker.probe(p.getX(i), p.getY(i) + .05, p.getZ(i) + .2, 10), i * 4); } g.setAttribute('aBake', new THREE.BufferAttribute(b, 4)); g.setAttribute('aSun', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1)); const m = new THREE.Mesh(g, makeMat('cloth', { flex: 3, side: THREE.DoubleSide, ...HO({ CLOTH_STRIPE: '.55' }) })); m.userData.cast = true; m.frustumCulled = false; scene.add(m); });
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
  hero = buildHero(); scene.add(hero.root); fx.add(hero.glass); U.uHero.value.copy(HERO_POS); hero.setBake(baker.probe(HERO_POS.x, HERO_POS.y + .55, HERO_POS.z, 32));
  motion = new Motion(hero, nav, HERO_POS, 1.30); { const d = V3(0, 3.9, 1.6).applyMatrix4(A.gm); motion.poi = [{ x: d.x, y: d.y, z: d.z, r: 500, k: .10 }, { x: -5.02, y: 2.5, z: 3.05, r: 4.5, k: 1 }, { x: -1.05, y: 2.7, z: -6.55, r: 2.6, k: 1 }, { x: 7.5, y: 1.0, z: -3.0, r: 3.6, k: 1 }, { x: 3.9, y: 2.0, z: -6.1, r: 2.4, k: .8 }, { x: -3.9, y: 2.7, z: -9.2, r: 2.2, k: .9 }, { x: 2.0, y: 5.4, z: -8.7, r: 3.0, k: .7 }]; }
  fight = new Fight(motion); lamp = new Lamp(); D = new Director(motion, nav, lamp); fight.D = D; D.add(new Sweeper(D, { x: -3.05, z: -5.75, yaw: .75 }, 11)); D.add(new Sentinel(D, { x: 2.55, z: -8.25, yaw: .45 }, 23)); for (const e of D.foes) scene.add(e.mesh); fx.add(D.arcs.o); glint = makeGlint(); fx.add(glint);
  traces = new Traces(renderer); traces.bits.nav = nav; fx.add(traces.bits.o); life = new Life(nav, baker); for (const f of life.all) scene.add(f.mesh); rig = new Rig(motion); rig.D = D; D.rig = rig; if (matchMedia('(prefers-reduced-motion:reduce)').matches) CONFIG.feel.shake = 0; input = new Input(canvas, () => sound.start()); hint = new Hint(); hint2 = new FightHint(); sound.vol = CONFIG.sound.volume;
  fx.add(makeWater(), makeFlame(), halo = makeHalo(heroLight, 2.0, lamp.halo, .20), makeDust(900));
  { const g = A.gate, m = A.gm, at = (x, y, z) => V3(x, y, z).applyMatrix4(m); fx.add(makeHalo(at(0, 3.9, 1.6), 12, V3(1, .50, .17), .60)); fx.add(makeWaterfall(at(-40, 33, 11), 3.0, 28, g.rotY, .2)); }
  // interior light of the drowned temple front stays dark on purpose: nothing glows without a reason
  scene.traverse(o => { if (o.userData.cast) { casters.push(o); } else if (o.isMesh && !hidden.includes(o)) hidden.push(o); });

  setBar(.92, 'Lighting the lantern'); await paint();
  pipe = new Pipeline(renderer); setupShadow(); resize(); addEventListener('resize', resize);
  for (let i = 0; i < 160; i++) { time += 1 / 60; tick(1 / 60, true); }
  chunks.forEach(m => { m.material = m.userData.holed; }); frame(1); await paint(); frame(1); motion.idle = 0;
  // (both versions of every material are compiled before the curtain opens)
  setBar(1, ' '); await paint();
  document.getElementById('load').classList.add('done'); buildDebug();
  window.__info = { bakeMs: Math.round(bakeMs), loadMs: Math.round(performance.now() - T), workers: baker.workers, points: baker.points, verts: baker.count, tris: baker.tris };
  window.__sim = (n, x = 0, z = 0) => { paused = true; for (let i = 0; i < n; i++) { window.__input = { x, y: z }; time += 1 / 60; tick(1 / 60); } }; window.__m = motion; window.__g = { rig, traces, sound, hero, input, life, fight, D, lamp };
  window.__shot = (t, n = 10) => { paused = true; if (t !== undefined) { while (time < t) { time += 1 / 60; tick(1 / 60); } } for (let i = 0; i < n - 1; i++) frame(1); renderer.info.reset(); frame(1); return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; };
  window.__gl = { renderer, pipe, U }; window.__cfg = (fn) => { fn(CONFIG); applyConfig(); }; window.__C = CONFIG;
  if (!params.has('still')) requestAnimationFrame(loop); window.__ready = true;
}

// --- one simulation step: always 1/60 s ---
let probeN = 0;
function tick(dt, warm = false) {
  const m = motion, frozen = D.stop > 0; for (const k of input.presses()) if (!warm) fight.press(k); D.ev.length = 0; lamp.step(dt);
  if (frozen) { D.stop--; m.begin(); m.ev.length = 0; hero.cape.hold(); D.step(dt, true); if (fight.buf) fight.buf.t = Math.max(0, fight.buf.t - dt * .5); life.step(dt, m); }      // both stand still for a few hundredths of a second while the sparks fly on
  else { m.begin(); m.step(dt, input.read()); hero.cape.floor = m.y; hero.cape.step(dt, m.chestM, time, m.caps); if (fight.strike || (fight.act === 'swing' && fight.t < FT.swing[fight.n][0] + FT.swing[fight.n][1] + .03 && fight.t > FT.swing[fight.n][0])) D.arcs.push(fight, m.edge[0], m.edge[1], ARC); D.step(dt, false); life.step(dt, m); }
  if (!warm) { traces.step(dt, m); traces.fight(dt, D); sound.life(life, m); if (!frozen) sound.events(m, m.p.x - m.p.z > 0 ? .12 : -.08); sound.fight(D, m); revive(dt); } warm ? rig.snap(cam.aspect) : rig.step(dt, cam.aspect);
  if (++probeN % 6 === 0) { hero.setBake(baker.probe(m.p.x, m.y + .55, m.p.z, 24), .3); { const e = D.foes[(probeN / 6) % D.foes.length]; if (e) e.bake(baker.probe(e.p.x, e.y + .6, e.p.z, 24), e.baked ? .4 : 1), e.baked = true; } const h = m.p; for (const c of chunks) { const g = c.geometry.boundingSphere; c.userData.near = c.name === 'cut' && Math.hypot(g.center.x - h.x, g.center.y - m.y, g.center.z - h.z) < g.radius + 4; } }
}
// --- the flame goes out, the world goes dark, and it is lit again on the stair ---
function revive(dt) {
  if (!D.down) return; const t = fight.deadT; if (t > 1.7 && !revive.on) { revive.on = true; document.getElementById('dark').classList.add('on'); } if (t > 2.6) { revive.on = false; D.down = false; D.embers.length = 0; lamp.hp = lamp.max; lamp.l.x = 0; lamp.l.v = 0; lamp.out = 1; lamp.flick = 0; fight.reset(); motion.place(HERO_POS.x, HERO_POS.z, 1.30, hero.cape); motion.s.pitch.x = .5; for (const e of D.foes) e.reset(); rig.snap(cam.aspect); setTimeout(() => document.getElementById('dark').classList.remove('on'), 120); }
}
const ARC = V3(1.0, .52, .17);
// --- one picture: anywhere between two steps ---
function frame(k = 1) {
  const m = motion, t = U.uTime.value = time - (1 - k) / 60; m.show(k); hero.cape.show(k); life.show(k); for (const e of D.foes) e.show(k, frameDt); D.arcs.show(k); lamp.show(t); hero.glass.matrix.copy(m.headM); hero.glass.matrixWorld.copy(m.headM); heroLight.setFromMatrixPosition(m.headM); U.uHero.value.set(lerp(m.prev.p[0], m.cur.p[0], k), m.y, lerp(m.prev.p[2], m.cur.p[2], k)); hero.wetLine.set(m.y + m.wetTop, m.wet);
  // organic flicker: three layers of smooth noise, never a jump. Running makes the flame lean back and gutter; warming hands makes it swell
  const n = (f, o) => noise3(t * f, o, 0), sp = m.sp / CONFIG.move.run, warm = m.warming, fl = (1 + .06 * n(1.3, 1) + (.05 + .03 * sp) * n(4.1, 2) + (.03 + .04 * sp) * n(9.7, 3)) * (1 + .13 * warm); FLAME.uLife.value = lamp.life; FLAME.uFlick.value = Math.min(1.12, fl) * (1 - lamp.out); FLAME.uPos.value.copy(heroLight).add(T2.set(0, .012, 0)); FLAME.uLean.value = m.s.lean.x + (.16 * n(.9, 5) - .12) * (1 - .6 * sp); FLAME.uSize.value.set(.275 * (1 + .06 * warm), .310 * (1 + .05 * n(2.3, 7) + .10 * warm - m.s.leanD.x - .10 * Math.abs(m.s.lean.x))).multiplyScalar(Math.max(.02, lamp.size));
  U.uLPos.value[0].set(heroLight.x, heroLight.y, heroLight.z, Math.max(.3, lamp.r)); U.uLCol.value[0].copy(lamp.col).multiplyScalar(CONFIG.lantern.intensity * fl * lamp.k); D.lights(k); glint.aim(D);
  const s = rig.show(k); placeCamera(s); const V = T2; cam.getWorldDirection(V); WATER_U.uGlintDir.value.set(V.x * .62 - .42, .70, V.z * .62 + .42).normalize();
  // whatever stands between the lens and the courier opens in a soft round hole
  { const h = holeAt; let x = 0, z = 0, far = 0, n = 0; for (const e of D.foes) if (e.awake && e.dist < 4) { const w = 1 - sstep(2.6, 4, e.dist); x += (e.p.x - m.p.x) * w * .5; z += (e.p.z - m.p.z) * w * .5; far = Math.max(far, e.dist * w); n++; } const s = 1 - Math.exp(-frameDt * 5); h.x += ((n ? x / n : 0) - h.x) * s; h.z += ((n ? z / n : 0) - h.z) * s; h.k += (1 + far * .42 - h.k) * s; T1.set(U.uHero.value.x + h.x, m.y + .60, U.uHero.value.z + h.z); U.uHoleK.value = h.k; }
  halo.material.uniforms.uK.value = .20 * (1 - .62 * D.heat); U.uHole.value.set(T1.x, T1.y, T1.z, 1); U.uHoleDir.value.copy(cam.position).sub(T1).normalize(); const hd = U.uHoleDir.value;
  if (!holdMats) for (const c of chunks) { const g = c.geometry.boundingSphere, x = g.center.x - T1.x, y = g.center.y - T1.y, z = g.center.z - T1.z, a = x * hd.x + y * hd.y + z * hd.z; c.material = a > -g.radius && Math.hypot(x - hd.x * a, y - hd.y * a, z - hd.z * a) < g.radius + 1.6 * holeAt.k ? c.userData.holed : c.userData.solid; }
  SH.centre.set(s.x + SH.off[0], 0, s.z + SH.off[1]); renderShadows();
  { const B = pipe.bodies, h = B[0] || (B[0] = { p: V3(), r: .66, h: 1.45 }); h.p.copy(U.uHero.value); h.r = fight.act === 'swing' ? .95 : .66; let i = 1; for (const e of D.foes) { if (i > 3) break; const q = e.tb || (e.tb = { p: V3(), r: 1.15, h: e.kind === 'sweeper' ? 1.75 : 2.6 }); q.p.set(lerp(e.prev.p[0], e.cur.p[0], k), e.y, lerp(e.prev.p[2], e.cur.p[2], k)); q.r = e.kind === 'sweeper' ? (e.attacking || e.st === 'recover' ? 1.75 : 1.0) : .9; B[i++] = q; } B.length = i; pipe.busy = fight.act === 'swing' || fight.act === 'roll' || D.foes.some(e => e.st === 'attack') ? 1 : 0; }
  pipe.render(scene, fx, cam, cam.position.distanceTo(T1));
}
let frameDt = 1 / 60; const holeAt = { x: 0, z: 0, k: 1 }; let holdMats = false; 
document.addEventListener('visibilitychange', () => { if (sound.ctx) document.hidden ? sound.ctx.suspend() : sound.ctx.resume(); });
let lastT = 0, acc = 0, fpsT = 0, fpsN = 0, fps = 0, autoQ = !params.has('q'), warm = 0;
function loop(t) {
  requestAnimationFrame(loop); if (paused) { lastT = t; return; } const raw = lastT ? (t - lastT) / 1000 : 0, dt = Math.min(.1, raw); lastT = t; acc += dt; let k = 0; while (acc >= 1 / 60 && k++ < 6) { time += 1 / 60; tick(1 / 60); acc -= 1 / 60; } if (k > 6) acc = 0;
  renderer.info.reset(); frameDt = raw; frame(clamp(acc * 60)); hint2.update(raw, input, motion, D, cam, innerWidth, innerHeight); acts(); hint.update(raw, input, motion, cam, innerWidth, innerHeight); sound.ambience(sstep(2.2, .1, motion.y), raw); if (document.hidden) fpsT = fpsN = 0; else { fpsT += raw; fpsN++; } if (fpsT > .75) { fps = fpsN / fpsT; fpsT = fpsN = 0; const e = document.getElementById('fps'); if (e) e.textContent = `${fps.toFixed(0)} fps, ${renderer.info.render.calls} draws, ${(renderer.info.render.triangles / 1e6).toFixed(2)}M tris`;
    if (autoQ && ++warm > 1) { if (fps < 45 && quality === 'high') { setQuality('medium'); warm = 0; } else if (fps < 34 && quality === 'medium') { setQuality('low'); autoQ = false; } else if (warm > 4) autoQ = false; }
    // a device with time to spare draws sharper, one careful step at a time; once a step costs too much it goes back down and stays there
    else if (autoS && !autoQ && fps > 0) { if (fps < 47 && sharp > 1) { sharp = Math.max(1, sharp - .25); calmN = -1e9; resize(); } else if (fps > 56 && sharp < Math.min(1.75, devicePixelRatio || 1)) { if (++calmN > 3) { calmN = 0; sharp += .25; resize(); } } else if (calmN > 0) calmN = 0; } }
}
let sharp = 1, autoS = !params.has('q') && !params.has('still'), calmN = 0;
function setQuality(q) { sharp = 1; calmN = 0; quality = q; Q = CONFIG.quality[q]; ALL_MATS.forEach(m => { m.defines.TAPS = Q.taps; m.needsUpdate = true; }); setupShadow(); resize(); document.querySelectorAll('#dbg [data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q)); }
function resize() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, quality === 'high' ? Math.max(1.5, sharp) : sharp) * Q.scale; renderer.setPixelRatio(1); const W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d)); renderer.setSize(W, H, false); cam.aspect = w / h; pipe.resize(W, H, Q); traces.bits.m.uniforms.uPx.value = H / (2 * Math.tan(CONFIG.camera.fov * Math.PI / 360)); }

const actsE = document.getElementById('acts'); let actsS = ''; function acts() { const s = input.device === 'touch' && motion.travel > 1.2 && !D.down ? (D.heat > .15 || D.near(3) ? 'on hot' : 'on') : ''; if (s !== actsS) actsE.className = actsS = s; }
const PLACES = { Stair: [-.85, -1.58, 1.3], Arch: [1.6, -7.4, 3.6], Beach: [9.6, -1.4, -.6], Water: [.8, 1.1, .8], Sweeper: [-1.0, -3.2, -2.6], Sentinel: [2.6, -4.6, 3.1] };
function addFoe(e) { D.add(e); scene.add(e.mesh); casters.push(e.mesh); e.bake(baker.probe(e.p.x, e.y + .6, e.p.z, 24), 1); }
function buildDebug() {
  const d = document.getElementById('dbg'), C = CONFIG; let h = `<div id="fps">measuring</div><h2>Quality</h2><div class="row">${['high', 'medium', 'low'].map(q => `<button data-q="${q}" aria-pressed="${q === quality}">${q[0].toUpperCase() + q.slice(1)}</button>`).join('')}</div><h2>Places</h2><div class="row">${Object.keys(PLACES).map(q => `<button data-go="${q}">${q}</button>`).join('')}</div><h2>Combat</h2><div class="row"><button data-shake aria-pressed="${CONFIG.feel.shake > 0}">Camera shake</button><button data-foe="again">Rebuild machines</button><button data-foe="heal">Full light</button><button data-foe="three">Add a sweeper</button></div><h2>Tone mapping</h2><div class="row">${[['aces', 'ACES'], ['agx', 'AgX'], ['neutral', 'Neutral']].map(([q, n]) => `<button data-tm="${q}" aria-pressed="${q === C.grade.tonemap}">${n}</button>`).join('')}</div>`;
  const G_ = [['Sound', [['sound', 'volume', 0, 1]]], ['Movement', [['move', 'run', 1.5, 5], ['move', 'accel', 4, 30], ['move', 'brake', 4, 34]]], ['Sun', [['sun', 'intensity', 0, 8], ['sun', 'elevation', 12, 50], ['sun', 'azimuth', 0, 120], ['sun', 'softness', .004, .08], ['sun', 'cloud', 0, .5]]], ['Ambient', [['ambient', 'skyI', 0, 1.5], ['ambient', 'groundI', 0, 1], ['ambient', 'env', 0, 1], ['ambient', 'bounce', 0, 3], ['ambient', 'aoPower', .5, 3]]], ['Air', [['fog', 'density', 0, .04], ['fog', 'height', 6, 60], ['fog', 'mist', 0, .3], ['shafts', 'strength', 0, 2]]], ['Image', [['grade', 'exposure', .3, 2.5], ['bloom', 'strength', 0, .6], ['bloom', 'threshold', .6, 4], ['grade', 'contrast', 0, 1], ['grade', 'saturation', .5, 1.6], ['grade', 'liftI', 0, .2], ['grade', 'gainI', 0, 1], ['ao', 'strength', 0, 1.5], ['dof', 'amount', 0, 1]]], ['Water and flame', [['water', 'waves', 0, 3], ['water', 'clarity', .2, 1.6], ['water', 'foam', 0, 1.5], ['water', 'glint', 0, 3], ['lantern', 'intensity', 0, 20], ['lantern', 'radius', 2, 9], ['wind', 'strength', 0, 2]]]];
  for (const [n, l] of G_) h += `<h2>${n}</h2>` + l.map(([a, b, lo, hi]) => `<label>${b.replace(/I$/, '').replace(/([A-Z])/g, ' $1').toLowerCase()}<input type="range" id="r-${a}-${b}" min="${lo}" max="${hi}" step="${(hi - lo) / 200}" value="${C[a][b]}"><output>${+C[a][b].toFixed(3)}</output></label>`).join('');
  d.innerHTML = h; d.addEventListener('input', e => { const [, a, b] = e.target.id.split('-'); C[a][b] = +e.target.value; e.target.nextElementSibling.textContent = +(+e.target.value).toFixed(3); applyConfig(); sound.setVol(C.sound.volume); });
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) { autoQ = false; setQuality(b.dataset.q); } if (b.dataset.go) { motion.place(...PLACES[b.dataset.go], hero.cape); motion.travel = 9; } if ('shake' in b.dataset) { C.feel.shake = C.feel.shake ? 0 : 1; b.setAttribute('aria-pressed', C.feel.shake > 0); } if (b.dataset.foe === 'again') for (const e of D.foes) e.reset(); if (b.dataset.foe === 'heal') { lamp.hp = lamp.max; lamp.warm = 1; } if (b.dataset.foe === 'three' && D.foes.length < 3) { addFoe(new Sweeper(D, { x: 3.4, z: -7.3, yaw: 1.4 }, 41)); b.disabled = true; } if (b.dataset.tm) { C.grade.tonemap = b.dataset.tm; d.querySelectorAll('[data-tm]').forEach(x => x.setAttribute('aria-pressed', x === b)); } });
  addEventListener('keydown', e => { if (e.key === 'F1') { e.preventDefault(); d.classList.toggle('on'); } });
  let taps = []; canvas.addEventListener('pointerup', e => { if (e.pointerType !== 'touch' || input.moved) return; const n = performance.now(); taps = [...taps.filter(t => n - t < 700), n]; if (taps.length > 2) { taps = []; d.classList.toggle('on'); } });   // no F1 key on a phone: triple tap
}
boot().catch(e => { console.error(e); document.getElementById('loadmsg').textContent = 'This scene needs WebGL 2 with floating-point render targets. ' + e.message; });
</script>
</body>
</html>
