// HDR renderer: shadow maps, MSAA scene, marched volumetric light, particles, bloom, depth of field, film grade.
import * as T from '../vendor/three.module.min.js';
import * as G from './glsl.js';
import { lin } from './util.js';

const V3 = (a = [0, 0, 0]) => new T.Vector3(...a), V4 = (...a) => new T.Vector4(...a);
export const QUALITY = {
  low: { msaa: 0, steps: 10, vol: .34, sh: 1024, dens: .45, scale: .62, ao: 0, dof: 0 },
  medium: { msaa: 2, steps: 16, vol: .5, sh: 2048, dens: .75, scale: .85, ao: .0, dof: 1 },
  high: { msaa: 4, steps: 24, vol: .5, sh: 2048, dens: 1, scale: 1, ao: .85, dof: 1 },
};

// The look of each era. f: fog density, height falloff, base, uniform haze. g: mist clumping, phase, sun boost, light visibility beyond the shadow map
export const LOOK = [
  { name: 'PAST', sun: [.30, .46, -.84], sunCol: [9.2, 6.3, 3.35], up: [.62, .80, .82], dn: [.26, .26, .15], hor: [.85, .66, .40], f: [.026, 7, 0, .0022], g: [.8, .62, 1.9, .5], fa: [.100, .112, .098], grade: [.86, 1.02, 1.06, .012], tint: [1.05, 1.0, .92], shade: [.80, .98, 1.06], wind: 1, exp: 1 },
  { name: 'PRESENT', sun: [-.42, .55, -.72], sunCol: [.62, .86, 1.12], up: [.16, .23, .28], dn: [.05, .06, .064], hor: [.13, .16, .19], f: [.020, 9, 0, .0050], g: [.6, .5, 2.2, .6], fa: [.026, .043, .053], grade: [1.7, .95, 1.10, .010], tint: [1.04, 1.0, .95], shade: [.78, .98, 1.14], wind: 1.7, exp: 1 },
  { name: 'FUTURE', sun: [.12, .40, -.90], sunCol: [3.5, 1.35, 1.15], up: [.30, .24, .38], dn: [.18, .10, .11], hor: [.42, .16, .17], f: [.020, 3.2, 0, .0013], g: [.8, .58, 1.5, .55], fa: [.050, .022, .034], grade: [.86, 1.0, 1.12, .008], tint: [1.06, .98, .97], shade: [.90, .88, 1.18], wind: .5, exp: 1 },
];
export const WAVE_LIN = [[1, .62, .18], [.35, .85, 1], [1, .13, .22]];

export class Renderer {
  constructor(canvas, quality) {
    this.q = { ...QUALITY[quality] }; this.qName = quality;
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    r.autoClear = false; r.setPixelRatio(1); r.shadowMap.enabled = false; r.info.autoReset = false; r.debug.checkShaderErrors = true;
    this.scene = new T.Scene(); this.fxScene = new T.Scene();
    this.scene.matrixWorldAutoUpdate = true;
    this.cam = new T.PerspectiveCamera(72, 1, .08, 1400);
    this.white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.white.needsUpdate = true;
    this.noise = this.makeNoise();
    // shared uniforms
    this.w = { uTime: { value: 0 }, tNoise: { value: this.noise }, wC: { value: V3() }, wR: { value: 0 }, wStyle: { value: 0 }, wOn: { value: 0 }, wK: { value: 1 }, vmProj: { value: new T.Matrix4() } };
    this.dynP = [V4(0, 0, 0, 0), V4(0, 0, 0, 0)]; this.dynC = [V3(), V3()];
    this.eras = LOOK.map((L, i) => this.makeEra(L, i));
    this.active = [0]; this.shExtent = 46; this.shFocus = V3(); this.shDist = 160;
    this.casters = [[], [], []]; this.actors = [[], [], []];
    this.shCam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 400);
    this.post = { hurt: 0, lid: 1, glitch: 0, bar: 0, fade: 0, white: 0, dof: 0, focus: 8, grade: null };
    for (const E of this.eras) for (const t of [E.rt, E.ra]) { r.setRenderTarget(t); r.clear(true, true, false); } r.setRenderTarget(null); this.initPost(); this.resize();
  }
  makeNoise() { // tiling multi-octave value noise in all channels
    const n = 256, d = new Uint8Array(n * n * 4), R = (() => { let s = 1234567; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9E3779B9 | 0) >>> 0) / 4294967296; })();
    for (let ch = 0; ch < 2; ch++) {
      const acc = new Float32Array(n * n); let amp = 1;
      for (let p = 8; p <= 128; p *= 2, amp *= .52) {
        const g = Float32Array.from({ length: p * p }, R), c = n / p;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const fx = x / c, fy = y / c, xi = fx | 0, yi = fy | 0; let u = fx - xi, v = fy - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
          const a = g[yi * p + xi], b = g[yi * p + (xi + 1) % p], e = g[((yi + 1) % p) * p + xi], f = g[((yi + 1) % p) * p + (xi + 1) % p];
          acc[y * n + x] += amp * (a + (b - a) * u + (e - a) * v + (a - b - e + f) * u * v);
        }
      }
      let lo = 1e9, hi = -1e9; for (const v of acc) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      for (let i = 0; i < acc.length; i++) d[i * 4 + ch] = 255 * (acc[i] - lo) / (hi - lo);
    }
    for (let i = 0; i < n * n; i++) { d[i * 4 + 2] = R() * 255; d[i * 4 + 3] = 255; }
    const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  depthRT(size) {
    const rt = new T.WebGLRenderTarget(size, size, { generateMipmaps: false }); const d = rt.depthTexture = new T.DepthTexture(size, size, T.UnsignedIntType);
    d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; return rt;
  }
  makeEra(L, i) {
    const s = this.q.sh, rt = this.depthRT(s), ra = this.depthRT(s / 2), sun = V3(L.sun).normalize(), mat = new T.Matrix4();
    const pl = [...this.dynP, V4(), V4(), V4(), V4()], pc = [...this.dynC, V3(), V3(), V3(), V3()];
    const u = {
      sunDir: { value: sun }, sunCol: { value: V3(L.sunCol) }, ambUp: { value: V3(L.up) }, ambDn: { value: V3(L.dn) }, horCol: { value: V3(L.hor) },
      shM: { value: mat }, tSh: { value: rt.depthTexture }, tShA: { value: ra.depthTexture }, shP: { value: V4(1 / s, .0009, 1, L.g[3]) },
      uPL: { value: pl }, uPC: { value: pc }, wSide: { value: 0 }, uWind: { value: L.wind }, uFlash: { value: 0 },
    };
    return { L, i, rt, ra, sun, mat, u, dirty: true, focus: V3([1e9, 0, 0]), ext: 0, f: V4(...L.f), g: V4(...L.g), fa: V3(L.fa), lamps: [] };
  }
  // Build a surface material for one era. Uniform objects are shared, so lighting changes reach every material at once.
  mat(era, defs, own = {}, o = {}) {
    const E = this.eras[era], d = { ERA: era }; for (const k of defs.split(' ')) if (k) d[k] = 1;
    if (this.q.msaa && d.FOLI && !o.noA2C) d.A2C = 1;
    const u = { ...this.w, ...E.u, uTint: { value: V4(1, 1, 1, 0) }, uX: { value: V4(0, .85, 0, 0) }, uDiss: { value: 0 }, uGS: { value: V4(.5, .8, 0, 0) } };
    for (const k of ['tA', 'tAN', 'tB', 'tBN', 'tR', 'tRN', 'tMap']) u[k] = { value: this.white };
    for (const k in own) { const v = own[k]; u[k] = v && v.isUniform ? v : v && typeof v === 'object' && 'value' in v && !v.isTexture ? v : { value: Array.isArray(v) ? V4(...v) : v }; }
    const side = d.FOLI || d.CARD || o.double ? T.DoubleSide : T.FrontSide;
    const m = new T.ShaderMaterial({ defines: d, uniforms: u, vertexShader: G.VERT, fragmentShader: G.FRAG, side });
    if (d.A2C) m.alphaToCoverage = true;
    if (!o.noShadow) { const sd = { ...d, SHADOW: 1 }; delete sd.A2C; m.userData.sh = new T.ShaderMaterial({ defines: sd, uniforms: u, vertexShader: G.VERT, fragmentShader: G.FRAG, side: T.DoubleSide }); }
    return m;
  }
  dup(m, u) { // same program, different per-object uniforms
    const c = new T.ShaderMaterial({ defines: { ...m.defines }, uniforms: { ...m.uniforms, ...u }, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: m.side }); if (m.userData.sh) c.userData.sh = this.dup(m.userData.sh, u); return c;
  }
  initPost() {
    const cam = this.pcam = new T.Camera(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.tri = new T.Mesh(g); this.tri.frustumCulled = false; this.ps = new T.Scene(); this.ps.add(this.tri);
    const pm = (f, u, d) => new T.ShaderMaterial({ vertexShader: G.FSV, fragmentShader: f, uniforms: u, defines: d || {}, depthTest: false, depthWrite: false });
    const w = this.w, val = v => ({ value: v }); this.c = { iVP: val(new T.Matrix4()), uCam: val(V3()), uNF: val(new T.Vector2(.08, 1400)), tD: val(null), uRes: val(new T.Vector2()) };
    const c = this.c, e = this.eras, vu = { ...w, ...c, uPx: val(new T.Vector2()), uPL: val(null), uPC: val(null), uSkyL: val(230) };
    for (const k of 'AB') Object.assign(vu, { ['sd' + k]: val(null), ['sc' + k]: val(null), ['fa' + k]: val(null), ['ff' + k]: val(null), ['fg' + k]: val(null), ['m' + k]: val(null), ['s' + k]: val(null) });
    this.mVol = pm(G.VOL, vu, { STEPS: this.q.steps });
    const sm = this.mSky = pm(G.SKY, { ...w, ...c, sdA: val(null), sdB: val(null), eA: val(0), eB: val(0) }); sm.depthTest = true; sm.depthFunc = T.LessEqualDepth;
    this.sky = new T.Mesh(g, sm); this.sky.frustumCulled = false; this.sky.renderOrder = 1e4; this.scene.add(this.sky);
    this.mVB = pm(G.VBLUR, { ...c, tV: val(null), uPx: val(new T.Vector2()) });
    this.mCo = pm(G.COMBINE, { ...c, tC: val(null), tV: val(null), uPx: val(new T.Vector2()), uAO: val(this.q.ao) });
    this.mDn = pm(G.DOWN, { tC: val(null), uPx: val(new T.Vector2()), uF: val(0) }); this.mUp = pm(G.UP, { tC: val(null), uPx: val(new T.Vector2()) }); this.mUp.blending = T.CustomBlending; this.mUp.blendSrc = T.OneFactor; this.mUp.blendDst = T.OneFactor; this.mUp.transparent = true;
    this.mDof = pm(G.DOF, { ...c, tC: val(null), uPx: val(new T.Vector2()), uDof: val(new T.Vector2(8, 1)), uAsp: val(1) });
    this.mFin = pm(G.FINAL, { ...w, ...c, tC: val(null), tB: val(null), uGr: val(V4()), uTi: val(V3()), uSh: val(V3()), uAsp: val(1), uHurt: val(0), uLid: val(1), uGlitch: val(0), uBar: val(0), uFade: val(0), uWhite: val(0), uFocus: val(0) });
  }
  resize(scale) {
    if (scale) this.q.scale = scale;
    const cw = innerWidth, ch = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2), cap = this.qName === 'high' ? 2.4e6 : this.qName === 'medium' ? 1.5e6 : .8e6;
    let k = dpr * this.q.scale; k *= Math.min(1, Math.sqrt(cap / (cw * ch * k * k)));
    const w = Math.max(320, Math.round(cw * k)), h = Math.max(180, Math.round(ch * k)); if (w === this.W && h === this.H) return; this.W = w; this.H = h;
    this.r.setSize(w, h, false); const HF = { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: false };
    for (const t of [this.rtS, this.rtV, this.rtV2, this.rtC, this.rtF, ...(this.bl || [])]) if (t) { if (t.depthTexture) t.depthTexture.dispose(); t.dispose(); }
    this.rtS = new T.WebGLRenderTarget(w, h, { ...HF, depthBuffer: true, samples: this.q.msaa }); this.rtS.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
    const vw = Math.ceil(w * this.q.vol), vh = Math.ceil(h * this.q.vol); this.rtV = new T.WebGLRenderTarget(vw, vh, HF); this.rtV2 = new T.WebGLRenderTarget(vw, vh, HF);
    this.rtC = new T.WebGLRenderTarget(w, h, HF); this.rtF = new T.WebGLRenderTarget(w, h, HF);
    this.bl = []; for (let i = 1; i <= 6; i++) this.bl.push(new T.WebGLRenderTarget(Math.max(2, w >> i), Math.max(2, h >> i), HF));
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.c.tD.value = this.rtS.depthTexture; this.c.uRes.value.set(w, h);
  }
  pass(m, rt) { this.tri.material = m; this.r.setRenderTarget(rt); this.r.render(this.ps, this.pcam); }
  shadowFor(E, actorsOnly) {
    const f = this.shFocus, x = this.shExtent; const moved = E.dirty || E.ext !== x || E.focus.distanceTo(f) > x * .16;
    const sc = this.shCam, bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
    if (moved && !actorsOnly) { // aim, snapped to texels so shadows never swim
      E.dirty = false; E.ext = x; E.focus.copy(f); sc.left = sc.bottom = -x; sc.right = sc.top = x; sc.near = 1; sc.far = this.shDist * 2 + x; sc.updateProjectionMatrix();
      sc.position.copy(f).addScaledVector(E.sun, this.shDist); sc.up.set(0, 1, 0); sc.lookAt(f); sc.matrixWorldAutoUpdate = true; sc.updateMatrixWorld(true);
      E.camM = sc.matrixWorld.clone(); E.prj = sc.projectionMatrix.clone(); E.mat.multiplyMatrices(bias, sc.projectionMatrix).multiply(sc.matrixWorldInverse); E.u.shP.value.y = .05 / sc.far + .0004;
      this.drawShadow(E, this.casters[E.i], E.rt);
    }
    if (E.prj) { sc.projectionMatrix.copy(E.prj); sc.projectionMatrixInverse.copy(E.prj).invert(); sc.matrixWorld.copy(E.camM); sc.matrixWorldInverse.copy(E.camM).invert(); this.drawShadow(E, this.actors[E.i], E.ra); }
  }
  drawShadow(E, list, rt) {
    const r = this.r, sc = this.shCam; sc.matrixWorldAutoUpdate = false; if (!this.shScene) { this.shScene = new T.Scene(); this.shScene.matrixWorldAutoUpdate = false; }
    r.setRenderTarget(rt); r.clear(true, true, false); const S = this.shScene; const sv = []; S.children = [];
    for (const m of list) { if (!m.material.userData.sh || !m.visible) continue; let p = m.parent, ok = true; while (p && !E.groupSet?.has(p)) { if (!p.visible) { ok = false; break; } p = p.parent; } if (!ok) continue; sv.push([m, m.material]); m.material = m.material.userData.sh; S.children.push(m); }
    if (sv.length) r.render(S, sc); for (const [m, a] of sv) m.material = a; S.children = [];
  }
  // state: {a: era shown, b: era arriving or -1}
  frame(a, b, dt) {
    const r = this.r, w = this.w, on = b >= 0, A = this.eras[a], B = this.eras[on ? b : a], P = this.post; r.info.reset(); w.uTime.value += dt; w.wOn.value = on ? 1 : 0;
    for (const E of this.eras) { const vis = E === A || (on && E === B); E.group.visible = vis; E.u.wSide.value = !on ? 0 : E === A ? -1 : E === B ? 1 : 0; }
    this.scene.updateMatrixWorld(); const cam = this.cam; cam.updateMatrixWorld(); this.scene.matrixWorldAutoUpdate = false;
    this.shadowFor(A); if (on) this.shadowFor(B);
    const c = this.c; c.uCam.value.setFromMatrixPosition(cam.matrixWorld); c.iVP.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); c.uNF.value.set(cam.near, cam.far);
    this.mSky.uniforms.sdA.value = A.sun; this.mSky.uniforms.sdB.value = B.sun; this.mSky.uniforms.eA.value = A.i; this.mSky.uniforms.eB.value = B.i;
    r.setRenderTarget(this.rtS); r.clear(true, true, false); r.render(this.scene, cam); this.scene.matrixWorldAutoUpdate = true;
    const v = this.mVol.uniforms; for (const [k, E] of [['A', A], ['B', B]]) { v['sd' + k].value = E.sun; v['sc' + k].value = E.u.sunCol.value; v['fa' + k].value = E.fa; v['ff' + k].value = E.f; v['fg' + k].value = E.g; v['m' + k].value = E.mat; v['s' + k].value = E.rt.depthTexture; }
    const main = on && w.wR.value > 25 ? B : A; v.uPL.value = main.u.uPL.value; v.uPC.value = main.u.uPC.value;
    v.uSkyL.value = main.i === 2 ? 60 : 200; this.pass(this.mVol, this.rtV); this.mVB.uniforms.tV.value = this.rtV.texture; this.mVB.uniforms.uPx.value.set(1 / this.rtV.width, 1 / this.rtV.height); this.pass(this.mVB, this.rtV2);
    const co = this.mCo.uniforms; co.tC.value = this.rtS.texture; co.tV.value = this.rtV2.texture; co.uPx.value.set(1 / this.rtV.width, 1 / this.rtV.height); this.pass(this.mCo, this.rtC);
    r.setRenderTarget(this.rtC); r.render(this.fxScene, cam);
    let src = this.rtC; if (P.dof > .02 && this.q.dof) { const d = this.mDof.uniforms; d.tC.value = src.texture; d.uDof.value.set(P.focus, P.focus * P.dof); d.uAsp.value = this.W / this.H; this.pass(this.mDof, this.rtF); src = this.rtF; }
    let s = src; this.bl.forEach((t, i) => { const d = this.mDn.uniforms; d.tC.value = s.texture; d.uPx.value.set(1 / s.width, 1 / s.height); d.uF.value = i ? 0 : 1; this.pass(this.mDn, t); s = t; });
    for (let i = this.bl.length - 1; i > 0; i--) { const u = this.mUp.uniforms; u.tC.value = this.bl[i].texture; u.uPx.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); this.pass(this.mUp, this.bl[i - 1]); }
    const f = this.mFin.uniforms, k = on ? Math.min(1, w.wR.value / 60) : 0, mix = (x, y) => x + (y - x) * k; f.tC.value = src.texture; f.tB.value = this.bl[0].texture; f.uAsp.value = this.W / this.H;
    const g = A.L.grade, h = B.L.grade; f.uGr.value.set(mix(g[0], h[0]), mix(g[1], h[1]), mix(g[2], h[2]), mix(g[3], h[3])); for (const [n, l] of [['uTi', 'tint'], ['uSh', 'shade']]) f[n].value.set(mix(A.L[l][0], B.L[l][0]), mix(A.L[l][1], B.L[l][1]), mix(A.L[l][2], B.L[l][2]));
    f.uHurt.value = P.hurt; f.uLid.value = P.lid; f.uGlitch.value = P.glitch; f.uBar.value = P.bar; f.uFade.value = P.fade; f.uWhite.value = P.white;
    this.pass(this.mFin, null);
  }
}
