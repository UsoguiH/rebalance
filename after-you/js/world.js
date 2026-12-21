// One valley, three eras. Tree positions, terrain and landmarks are shared, so the same place is recognisable in every time.
import * as T from '../vendor/three.module.min.js';
import { rng, TAU, lerp, clamp, smooth, noise, fbm, lin } from './util.js';
import * as G from './geo.js';
import { buildProps } from './props.js';

export const pathX = z => 11 * Math.sin(z * .023 + .3) + 4 * Math.sin(z * .057);
const HF = (() => { const f = z => 11 * Math.cos(z * .023 + .3) * .023 + 4 * .057 * Math.cos(z * .057); return f; })();
export const pathDir = HF;
export const LEDGE = -42, UP = 5.6, RAV = [7.5, 22.5];
export const RING = { x: pathX(-158), z: -158, y: 0, r: 13 };
export const STUMP = { x: pathX(125) + .4, z: 125 };
// the line of fire in the last scene: nothing tall may grow between the two of you
const lane = (x, z) => { const ax = STUMP.x + 4, az = 133, bx = STUMP.x - 5.4, bz = 117, dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - ax - dx * t, z - az - dz * t) < 3; };
export const SEEDSPOT = { x: pathX(-33) + 1.2, z: -33 }, POD = { x: pathX(-18) - 7, z: -18 };
export const shelf = z => smooth(LEDGE + 1.2, LEDGE - 1.4, z) * UP;
export function height(x, z) {
  const d = x - pathX(z), ad = Math.abs(d), p = smooth(2, 9, ad);
  let h = shelf(z) + (fbm(x * .07 + 40, z * .07 + 90, 3) - .45) * lerp(.7, 3.0, p) + (noise(x * .5, z * .5) - .5) * .16 * p;
  h += smooth(20, 40, ad) * 6.5 + smooth(14, 26, ad) * 1.2;
  const r = smooth(RAV[1] + 1.2, RAV[1] - 1.8, z) * smooth(RAV[0] - 1.2, RAV[0] + 1.8, z); h -= r * (17 + 3 * noise(x * .2, 3));
  const flat = Math.max(smooth(25, 18, Math.hypot(d, (z + 78) * 1.0)), smooth(26, 18, Math.hypot(x - RING.x, z - RING.z + 0 - 12))); h = lerp(h, UP, flat * .92);
  const ax = Math.abs(x); if (ax > 60) h += smooth(60, 460, ax) * (38 + 190 * Math.pow(fbm(x * .0052, z * .0052 + 7, 5), 1.25) + 26 * fbm(x * .03, z * .03, 3)); if (z < -330) h += smooth(-330, -1000, z) * (50 + 210 * Math.pow(fbm(x * .0045 + 9, z * .0045, 5), 1.4)) * smooth(0, 260, ax + 60);
  return h;
}

export class World {
  constructor(R, tex) {
    this.R = R; this.tex = tex; this.lods = [];
    this.era = R.eras.map((E, i) => { const g = E.group = new T.Group(); E.groupSet = new Set([R.scene, g]); R.scene.add(g); return { i, g, E, circles: [], boxes: [], plats: [], lamps: [] }; });
    this.lookY = 0;
  }
  *build() { // generator so the loading screen can breathe
    this.sites(); yield 'Growing ten thousand years of forest'; this.terrain(); yield 'Letting the light in'; this.impostor(); this.materials(); this.trunks(); yield 'Rusting the present'; this.under(); yield 'Burning the future'; this.far(); buildProps(this); yield 'Winding the watch';
    for (const e of this.era) this.lampSet(e);
  }
  add(i, geo, mat, o = {}) { const m = new T.Mesh(geo, mat); if (o.p) m.position.set(...o.p); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.setScalar(o.s); (o.parent || this.era[i].g).add(m); if (o.cast !== false) this.R.casters[i].push(m); if (o.cull === false) m.frustumCulled = false; return m; }
  scatter(i, geo, mat, list, o = {}) {
    const cs = o.chunk || 34, ch = new Map(); for (const a of list) { const k = Math.floor(a.z / cs) + ':' + Math.floor(a.x / (cs * 1.6)); (ch.get(k) || ch.set(k, []).get(k)).push(a); }
    const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
    const make = (geo, L) => { const g = new T.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); const id = new Float32Array(L.length * 4), m = new T.InstancedMesh(g, mat, L.length); L.forEach((a, j) => { e.set(a.tx || 0, a.ry || 0, a.tz || 0); q.setFromEuler(e); const sx = a.s ?? 1; M.compose(p.set(a.x, a.y, a.z), q, s.set(sx, a.sy ?? sx, sx)); m.setMatrixAt(j, M); id.set([a.seed ?? 0, a.tint ?? 0, a.rep ?? 1, a.h ?? 1], j * 4); }); g.setAttribute('iD', new T.InstancedBufferAttribute(id, 4)); m.computeBoundingSphere(); m.boundingSphere.radius += 2; m.matrixAutoUpdate = false; this.era[i].g.add(m); if (o.cast !== false) this.R.casters[i].push(m); return m; };
    for (const L of ch.values()) { const hi = make(geo, L); if (o.lo || o.max) { const lo = o.lo ? make(o.lo, L) : null; if (lo) lo.visible = false; this.lods.push({ hi, lo, c: hi.boundingSphere.center, r: hi.boundingSphere.radius, max: o.max || 1e9, d: o.d || 52 }); } }
  }
  // distant chunks swap to light geometry; undergrowth disappears into the mist
  lod(p, k = 1) { for (const l of this.lods) { const d = Math.max(0, Math.hypot(p.x - l.c.x, p.y - l.c.y, p.z - l.c.z) - Math.min(l.r, 24)), near = d < l.d * k; if (l.lo) { l.hi.visible = near; l.lo.visible = !near && d < l.max; } else l.hi.visible = d < l.max * k; } }
  sites() {
    const R = rng(77), S = this.S = []; const ok = (x, z, r, big) => { const d = Math.abs(x - pathX(z)); if (z < RAV[1] + 3 && z > RAV[0] - 3) return false; if (z < LEDGE + 5 && z > LEDGE - 4 && d < 16) return false; if (Math.hypot(x - pathX(-78), z + 78) < 21) return false; if (Math.hypot(x - RING.x, z + 146) < 24) return false; if (z < -100 && z > -130 && d < 13) return false; if (d < (big ? 4.6 : 2.6) + r) return false; if (Math.hypot(x - STUMP.x, z - STUMP.z) < 4.2 + r) return false; if (Math.hypot(x - SEEDSPOT.x, z - SEEDSPOT.z) < 6 + r || Math.hypot(x - POD.x, z - POD.z) < 3 + r) return false; if (Math.abs(z - 86) < 3.4 + r && d < 40) return false; return true; };
    // hand-placed giants frame the opening shot
    for (const [dx, z, r] of [[-7.4, 113, 2.1], [6.9, 110, 1.9], [-4.9, 99, 1.5], [12.5, 119, 2.3], [-13, 121, 1.9], [8.4, 97, 1.7], [-15, 104, 2.2], [17, 104, 1.9]]) { const x = pathX(z) + dx; S.push({ x, z, r, h: 44 + R() * 10, seed: R(), a: R() * TAU }); }
    for (let n = 0; n < 9000 && S.length < 235; n++) { const x = R.range(-64, 64), z = R.range(-196, 168), d = Math.abs(x - pathX(z)), r = d < 30 ? 1.1 + R() * R() * 1.5 : .8 + R() * 1.1; if (!ok(x, z, r, true)) continue; let g = true; for (const s of S) if (Math.hypot(s.x - x, s.z - z) < 5.4 + s.r + r) { g = false; break; } if (g) S.push({ x, z, r, h: 38 + R() * 18, seed: R(), a: R() * TAU }); }
    const Y = this.Y = []; for (let n = 0; n < 6000 && Y.length < 300; n++) { const x = R.range(-60, 60), z = R.range(-190, 165); if (!ok(x, z, .4, false)) continue; let g = true; for (const s of S) if (Math.hypot(s.x - x, s.z - z) < s.r * 1.5 + 1) { g = false; break; } if (g) for (const s of Y) if (Math.hypot(s.x - x, s.z - z) < 2.6) { g = false; break; } if (g) Y.push({ x, z, h: 5 + R() * 10, seed: R(), a: R() * TAU }); }
    this.Y = Y.filter(s => !lane(s.x, s.z)); for (const s of [...S, ...Y]) s.y = height(s.x, s.z) - .18; this.okSite = ok; this.occ = (x, z) => { let a = 1; for (const s of S) { const d = Math.hypot(s.x - x, s.z - z) / s.r; if (d < 3.2) a = Math.min(a, smooth(.7, 3.2, d)); } return a; };
  }
  terrain() {
    const lo = this.R.qName === 'low', nx = lo ? 190 : 300, nz = lo ? 260 : 420, P = new Float32Array((nx + 1) * (nz + 1) * 3), N = new Float32Array(P.length), C = new Float32Array((nx + 1) * (nz + 1) * 4), I = new Uint32Array(nx * nz * 6);
    const wx = u => 60 * u + 900 * Math.pow(Math.abs(u), 7) * Math.sign(u), wz = v => -14 + 190 * v + (v < 0 ? 1100 : 420) * Math.pow(Math.abs(v), 9) * Math.sign(v); let a = 0, b = 0;
    // near-path canopy shade is baked into a coarse occupancy grid
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = wx(i / nx * 2 - 1), z = wz(j / nz * 2 - 1), h = height(x, z), e = .35, hx = height(x + e, z) - height(x - e, z), hz = height(x, z + e) - height(x, z - e), l = Math.hypot(hx, 2 * e, hz); P[a] = x; P[a + 1] = h; P[a + 2] = z; N[a] = -hx / l; N[a + 1] = 2 * e / l; N[a + 2] = -hz / l; a += 3; const d = Math.abs(x - pathX(z)); const near = Math.abs(x) < 62 && z > -200 && z < 172; C[b++] = smooth(3.2, 1.0, d + (noise(x * .8, z * .8) - .5) * 1.6); C[b++] = near ? .35 + .65 * this.occ(x, z) : .7; C[b++] = clamp((fbm(x * .11 + 5, z * .11, 3) - .42) * 4 + smooth(4.5, 2.0, Math.abs(d - 4)) * .7) * smooth(1.1, 2.6, d); C[b++] = 0; }
    let k = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; I.set([q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2], k); k += 6; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('aCol', new T.BufferAttribute(C, 4)); g.setIndex(new T.BufferAttribute(I, 1)); const t = this.tex, R = this.R, com = { tR: t.rock, tRN: t.rockN };
    this.add(0, g, R.mat(0, 'TERRAIN', { ...com, tA: t.litter, tAN: t.litterN, tB: t.clover, tBN: t.cloverN, uTint: [1.1, 1.05, 1, 0], uX: [.75, .85, .55, 1], uGS: [.55, .85, 0, 0] }), { cull: false });
    this.add(1, g, R.mat(1, 'TERRAIN', { ...com, tA: t.mud, tAN: t.mudN, tB: t.litter, tBN: t.litterN, uTint: [1, 1, 1, 0], uX: [.7, .8, .85, .9], uGS: [.4, .6, 0, 0] }), { cull: false });
    this.add(2, g, R.mat(2, 'TERRAIN', { ...com, tA: t.ash, tAN: t.ashN, tB: t.ash, tBN: t.ashN, uTint: [.62, .56, .60, 0], uX: [.30, .26, .30, 6], uGS: [.17, .21, 0, 0] }), { cull: false });
  }
  materials() {
    const R = this.R, t = this.tex, fol = (i, o, tint, x) => R.mat(i, 'FOLI GROW' + (o || ''), { tA: t.atlas, uTint: tint, uX: x }); this.m = [];
    this.m[0] = { bark: R.mat(0, 'BARK GROW', { tA: t.bark, tAN: t.barkN, uTint: [1, 1, 1, 0], uX: [.8, .85, .35, 0] }), can: fol(0, '', [.80, .92, .62, .55], [.3, .9, 0, 0]), low: fol(0, '', [.98, .90, .64, .85], [.75, .6, 0, 0]), hard: R.mat(0, 'HARD GROW', { tR: t.rock, tRN: t.rockN, uX: [1.3, 0, 0, 0] }) };
    this.m[1] = { bark: R.mat(1, 'BARK GROW', { tA: t.bark, tAN: t.barkN, uTint: [.60, .62, .66, 0], uX: [.9, .35, .3, 0] }), can: fol(1, '', [.42, .56, .52, .4], [0, .45, 0, 0]), low: fol(1, '', [.60, .62, .50, .6], [1, .35, 0, 0]), hard: R.mat(1, 'HARD', { tR: t.conc, tRN: t.concN, uX: [1.3, 0, 0, 0] }), rock: R.mat(1, 'HARD GROW', { tR: t.rock, tRN: t.rockN, uX: [1.3, 0, 0, 0] }) };
    this.m[2] = { bark: R.mat(2, 'BARK GROW', { tA: t.bark, tAN: t.barkN, uTint: [.13, .115, .13, 0], uX: [0, .45, 0, 1] }), hard: R.mat(2, 'HARD GROW', { tR: t.rock, tRN: t.rockN, uX: [1.3, 0, 0, 0] }), live: fol(2, '', [1.0, 1.35, .7, .9], [.2, .6, 0, 0]) };
  }
  impostor() { // render one young conifer to a sprite for the far forest
    const R = this.R, r = R.r, g = this.gY = G.coniferGeo(5, 10, .7, 74, 2.5, .32, { x: 1, pw: .85, e0: -.2 }); const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { t: { value: this.tex.atlas } }, vertexShader: 'attribute vec4 aCol;varying vec2 u;varying float s;void main(){u=uv;s=aCol.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;varying vec2 u;varying float s;void main(){vec4 c=texture2D(t,u);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb*sqrt(s)*.95,1.);}' });
    const sc = new T.Scene(), me = new T.Mesh(g, m), cam = new T.OrthographicCamera(-2.75, 2.75, 10.6, 0, -9, 9); sc.add(me); const rt = new T.WebGLRenderTarget(256, 512, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, depthBuffer: true }); r.setClearColor(0x2a3a16, 0); r.setRenderTarget(rt); r.clear(); r.render(sc, cam); r.setRenderTarget(null); r.setClearColor(0, 1); this.imp = rt.texture; m.dispose();
  }
  trunks() {
    const R = rng(4), big = [G.trunkGeo(1), G.trunkGeo(2), G.trunkGeo(3)], can = [G.coniferGeo(11, 1, .30, 78, .130, .028, { x: 1, sub: 1, e0: -.2 }), G.coniferGeo(12, 1, .36, 66, .118, .030, { x: 1, sub: 1, e0: -.15 })], stump = [G.trunkGeo(6, { cut: 1, hs: 7, taper: .05, flare: .35, fk: 3 }), G.trunkGeo(8, { cut: 1, hs: 7, taper: .05, flare: .3, fk: 3 })], burnt = [G.trunkGeo(9, { broken: 1, hs: 20, fk: 14, flare: .6 }), G.trunkGeo(10, { broken: 1, hs: 20, fk: 14, flare: .6 })], yt = G.trunkGeo(4, { rs: 9, hs: 6, flare: .5, taper: .85 });
    // crown geometry is unit height; wind weight was built for metres, so rescale it
    for (const g of can) { const c = g.attributes.aCol; for (let i = 0; i < c.count; i++) c.setW(i, c.getW(i) * 45); }
    const L = k => Array.from({ length: k }, () => []), pt = [L(3), L(2)], ps = [L(2), [], L(2)], pb = L(2); this.S.forEach((s, j) => {
      const e = { x: s.x, y: s.y, z: s.z, ry: s.a, seed: s.seed, rep: Math.max(2, Math.round(s.r * 2.2)), h: s.h, s: s.r, sy: s.h }; pt[0][j % 3].push(e); pt[1][j % 2].push({ ...e, s: s.h * .92, sy: s.h }); this.era[0].circles.push({ x: s.x, z: s.z, r: s.r * 1.12 + .1, h: 60 });
      const cut = s.seed < .58; if (cut) { const h = .8 + s.seed * 2.2; ps[0][j % 2].push({ ...e, h, sy: h, s: s.r * .95 }); this.era[1].circles.push({ x: s.x, z: s.z, r: s.r * 1.1, h }); } else { ps[1].push({ ...e, j }); this.era[1].circles.push({ x: s.x, z: s.z, r: s.r * 1.12 + .1, h: 60 }); }
      const hb = 5 + Math.pow(s.seed * 7.7 % 1, 2) * 30; pb[j % 2].push({ ...e, h: hb, sy: hb, s: s.r * .92, tx: (R() - .5) * .16, tz: (R() - .5) * .16 }); this.era[2].circles.push({ x: s.x, z: s.z, r: s.r * 1.05, h: hb * .7 });
    });
    const loT = G.trunkGeo(1, { rs: 14, hs: 7 }), loC = G.coniferGeo(11, 1, .30, 44, .150, .032, { e0: -.2 }), loS = G.trunkGeo(6, { cut: 1, hs: 4, rs: 14, taper: .05, flare: .35, fk: 3 }), loB = G.trunkGeo(9, { broken: 1, hs: 8, rs: 18, fk: 14, flare: .6 }), loY = G.coniferGeo(5, 10, .7, 40, 2.6, .34, { pw: .85, e0: -.2 }); { const c = loC.attributes.aCol; for (let i = 0; i < c.count; i++) c.setW(i, c.getW(i) * 45); }
    pt[0].forEach((l, k) => this.scatter(0, big[k], this.m[0].bark, l, { lo: loT })); pt[1].forEach((l, k) => this.scatter(0, can[k], this.m[0].can, l, { lo: loC })); ps[0].forEach((l, k) => this.scatter(1, stump[k], this.m[1].bark, l, { lo: loS })); this.scatter(1, big[0], this.m[1].bark, ps[1], { lo: loT }); this.scatter(1, can[1], this.m[1].can, ps[1].map(e => ({ ...e, s: e.h * .86 })), { lo: loC }); pb.forEach((l, k) => this.scatter(2, burnt[k], this.m[2].bark, l, { lo: loB }));
    this.g = { big, can, yt }; const y0 = this.Y.map(s => ({ x: s.x, y: s.y, z: s.z, ry: s.a, seed: s.seed, rep: 1, h: s.h, s: s.h * .011 + .05, sy: s.h })), c0 = y0.map((e, i) => ({ ...e, s: this.Y[i].h / 10, sy: this.Y[i].h / 10 }));
    this.scatter(0, yt, this.m[0].bark, y0); this.scatter(0, this.gY, this.m[0].can, c0, { lo: loY, d: 38 }); const f = (e, i) => i % 3; this.scatter(1, yt, this.m[1].bark, y0.filter((e, i) => f(e, i))); this.scatter(1, this.gY, this.m[1].can, c0.filter((e, i) => f(e, i)), { lo: loY, d: 38 }); this.scatter(2, yt, this.m[2].bark, y0.filter((e, i) => !f(e, i)).map(e => ({ ...e, tx: .1, sy: e.sy * .6 })));
    for (const s of this.Y) for (const i of [0, 1]) this.era[i].circles.push({ x: s.x, z: s.z, r: .32, h: s.h, soft: 1 });
  }
  under() {
    const R = rng(31), dn = this.R.q.dens, spot = (n, f, near = 1) => { const o = []; for (let k = 0; k < n; k++) { const z = R.range(-185, 158), sp = Math.pow(R(), 1.35) * 34 + near, x = pathX(z) + (R() < .5 ? -1 : 1) * sp; if (z < RAV[1] + 1.5 && z > RAV[0] - 1.5 || Math.abs(z - LEDGE) < 1.6) continue; const w = f(x, z, sp); if (!w) continue; let g = true; for (const s of this.S) if (Math.hypot(s.x - x, s.z - z) < s.r * 1.25) { g = false; break; } if (!g) continue; if (Math.hypot(x - STUMP.x, z - STUMP.z) < 1.5) continue; o.push({ x, z, y: height(x, z) - .04, ry: R() * TAU, seed: R(), s: w }); } return o; };
    const fern = [G.fernGeo(1), G.fernGeo(2, 9), G.fernGeo(3, 13)], sp = [G.sprigGeo(1), G.sprigGeo(2, 6)], tuft = G.sprigGeo(7, 5, .75, 3), clo = G.cloverGeo(3), m0 = this.m[0], arena = (x, z) => Math.hypot(x - pathX(-78), z + 78) < 17 || Math.hypot(x - RING.x, z + 146) < 19;
    const split = (l, k) => Array.from({ length: k }, (_, i) => l.filter((e, j) => j % k === i));
    split(spot(4200 * dn, (x, z, d) => { const n = noise(x * .16, z * .16); return d > 2.2 && !arena(x, z) && n > .36 && (.45 + n * .8 + R() * .25); }), 3).forEach((l, i) => this.scatter(0, fern[i], m0.low, l, { max: 62 }));
    split(spot(700 * dn, (x, z, d) => d > 3.2 && !lane(x, z) && !arena(x, z) && noise(x * .2 + 9, z * .2) > .45 && .7 + R() * .8), 2).forEach((l, i) => this.scatter(0, sp[i], m0.low, l, { max: 78 }));
    this.scatter(0, clo, m0.low, spot(6400 * dn, (x, z, d) => d < 13 && fbm(x * .11 + 5, z * .11, 3) > .44 && .8 + R() * .7, 1.3), { cast: false, max: 26, chunk: 17 });
    this.scatter(0, tuft, m0.low, spot(900 * dn, (x, z, d) => d < 22 && .5 + R() * .5), { cast: false, max: 50 });
    // present: wet grass, sparse dying ferns
    this.scatter(1, tuft, this.m[1].low, spot(5200 * dn, (x, z, d) => d > 1.6 && noise(x * .22, z * .22 + 4) > .38 && .55 + R() * .75), { cast: false, max: 58 }); this.scatter(1, fern[1], this.m[1].low, spot(620 * dn, (x, z, d) => d > 4 && !arena(x, z) && .4 + R() * .5), { max: 58 });
    // future: obsidian growths and boulders
    const cr = [G.crystalGeo(1), G.crystalGeo(2, 10), G.crystalGeo(3, 5)], ro = [G.rockGeo(1), G.rockGeo(2, .85), G.rockGeo(3, .55)]; this.rocks = ro;
    split(spot(760 * dn, (x, z, d) => d > 3 && !arena(x, z) && noise(x * .13, z * .13 + 8) > .5 && .3 + R() * R() * 1.7), 3).forEach((l, i) => this.scatter(2, cr[i], this.m[2].hard, l, { max: 95 }));
    const rk = split(spot(240, (x, z, d) => d > 4.5 && !arena(x, z) && .25 + R() * R() * 1.5), 3); rk.forEach((l, i) => { this.scatter(0, ro[i], m0.hard, l); this.scatter(1, ro[i], this.m[1].rock, l); this.scatter(2, ro[i], this.m[2].hard, l.map(e => ({ ...e, s: e.s * 1.15 }))); });
    const fl = []; for (let i = 0; i < 90; i++) { const z = R.range(-190, 150), x = pathX(z) + R.range(-34, 34), y = height(x, z) + 9 + R() * 26; fl.push({ x, y, z, ry: R() * TAU, tx: R() * 3, tz: R() * 3, s: .4 + R() * R() * 3.4, seed: R() }); } split(fl, 3).forEach((l, i) => this.scatter(2, ro[i], this.m[2].hard, l));
  }
  far() {
    const R = rng(8), n = this.R.qName === 'low' ? 3200 : 8600, g = new G.Buf(); for (let k = 0; k < 2; k++) { const a = k * Math.PI / 2, d = [Math.cos(a), Math.sin(a)], b = g.p.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) g.v(new T.Vector3((u - .5) * .53 * d[0], v, (u - .5) * .53 * d[1]), new T.Vector3((u - .5) * 1.6 * d[0], .35, (u - .5) * 1.6 * d[1]), [u, v], [1, 1, 1, 0]); g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); } const geo = g.geo();
    const L = []; for (let k = 0; k < n * 3 && L.length < n; k++) { const q = R(), z = q < .72 ? R.range(-520, 330) : R.range(-1150, -200), x = R.range(-1, 1), ex = (x < 0 ? -1 : 1) * Math.pow(Math.abs(x), 1.15) * (q < .72 ? 330 : 620); if (Math.abs(ex - pathX(z)) < 52 && z > -188 && z < 165) continue; if (Math.abs(ex) < 26 && z < -200 && R() < .8) continue; const h = 15 + R() * 15 + (Math.abs(ex) < 120 ? 9 * R() : 0); L.push({ x: ex, z, y: height(ex, z) - .6, ry: R() * TAU, seed: R(), s: h }); }
    const mk = (i, tint) => this.R.mat(i, 'CARD GROW', { tMap: this.imp, uTint: tint, uX: [0, 0, 0, 0] }); this.scatter(0, geo, mk(0, [.95, 1.0, .62, .35]), L, { chunk: 240 }); this.scatter(1, geo, mk(1, [.42, .56, .55, .2]), L.filter((e, i) => i % 5 < 3), { chunk: 240 });
    const sp = G.trunkGeo(13, { broken: 1, rs: 5, hs: 3, flare: .3 }); this.scatter(2, sp, this.m[2].bark, L.filter((e, i) => i % 3 === 0).map(e => ({ ...e, sy: e.s * .8, s: .6 + e.seed, h: e.s, rep: 2 })), { chunk: 240 });
  }
  lampSet(e) { e.E.lampsAll = e.lamps; }
  pickLamps(cam) { for (const e of this.era) { const u = e.E.u, l = e.lamps.map(a => [a, (a.p[0] - cam.x) ** 2 + (a.p[1] - cam.y) ** 2 + (a.p[2] - cam.z) ** 2]).filter(a => a[0].on !== false).sort((a, b) => a[1] - b[1]); for (let k = 0; k < 4; k++) { const P = u.uPL.value[k + 2], C = u.uPC.value[k + 2], a = l[k]; if (!a) { P.w = 0; continue; } const f = clamp(1.6 - Math.sqrt(a[1]) / 60) * (a[0].k ?? 1); P.set(...a[0].p, a[0].r); C.set(...a[0].c).multiplyScalar(f); } } }
  // --- collision ---
  floor(i, x, z, y = 1e9) { let h = height(x, z); for (const p of this.era[i].plats) { if (p.on === false) continue; const dx = x - p.x, dz = z - p.z, c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) > p.hx || Math.abs(lz) > p.hz) continue; const t = lerp(p.y0, p.y1 ?? p.y0, lz / p.hz * .5 + .5) - (p.round ? p.round * (1 - Math.sqrt(Math.max(0, 1 - (lx / p.hx) ** 2))) : 0); if (t > h && t <= y + .75) h = t; } return h; }
  push(i, P, r, y) { // resolve a circle against this era's solids
    const e = this.era[i]; for (const c of e.circles) { if (y > this.cy(c) + c.h) continue; const dx = P.x - c.x, dz = P.z - c.z, m = c.r + r, d2 = dx * dx + dz * dz; if (d2 < m * m && d2 > 1e-6) { const d = Math.sqrt(d2); P.x = c.x + dx / d * m; P.z = c.z + dz / d * m; } }
    for (const b of e.boxes) { if (b.on === false || y > b.y1 || y + 1.7 < b.y0) continue; const c = Math.cos(b.rot || 0), s = Math.sin(b.rot || 0), dx = P.x - b.x, dz = P.z - b.z; let lx = dx * c - dz * s, lz = dx * s + dz * c; const ox = b.hx + r - Math.abs(lx), oz = b.hz + r - Math.abs(lz); if (ox > 0 && oz > 0) { if (ox < oz) lx = Math.sign(lx || 1) * (b.hx + r); else lz = Math.sign(lz || 1) * (b.hz + r); P.x = b.x + lx * c + lz * s; P.z = b.z - lx * s + lz * c; } } }
  cy(c) { return c.y ?? (c.y = height(c.x, c.z)); }
  inside(i, x, z, y) { for (const c of this.era[i].circles) if (!c.soft && y < this.cy(c) + c.h && Math.hypot(x - c.x, z - c.z) < c.r * .8) return true; for (const b of this.era[i].boxes) { if (b.on === false || y > b.y1 || y + 1.6 < b.y0) continue; const c = Math.cos(b.rot || 0), s = Math.sin(b.rot || 0), dx = x - b.x, dz = z - b.z; if (Math.abs(dx * c - dz * s) < b.hx + .1 && Math.abs(dx * s + dz * c) < b.hz + .1) return true; } return false; }
  ray(i, o, d, max) { // distance to the first solid, plus a rough normal
    let best = max, n = [0, 1, 0]; const e = this.era[i]; for (let t = .5; t < max; t += Math.max(.35, t * .02)) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < this.floor(i, x, z, y + .3) ) { best = t; break; } }
    const a = d.x * d.x + d.z * d.z; for (const c of e.circles) { const ox = o.x - c.x, oz = o.z - c.z, b = ox * d.x + oz * d.z, q = ox * ox + oz * oz - (c.r * .92) ** 2, D = b * b - a * q; if (D < 0) continue; const t = (-b - Math.sqrt(D)) / a; if (t > 0 && t < best && o.y + d.y * t < this.cy(c) + c.h) { best = t; n = [(ox + d.x * t) / c.r, 0, (oz + d.z * t) / c.r]; } }
    for (const b of e.boxes) { if (b.on === false) continue; const c = Math.cos(b.rot || 0), s = Math.sin(b.rot || 0), ox = o.x - b.x, oz = o.z - b.z, L = [ox * c - oz * s, o.y, ox * s + oz * c], D = [d.x * c - d.z * s, d.y, d.x * s + d.z * c], lo = [-b.hx, b.y0, -b.hz], hi = [b.hx, b.y1, b.hz]; let t0 = 0, t1 = best, ax = 0; for (let k = 0; k < 3; k++) { let u = (lo[k] - L[k]) / (D[k] || 1e-9), v = (hi[k] - L[k]) / (D[k] || 1e-9); if (u > v) [u, v] = [v, u]; if (u > t0) { t0 = u; ax = k; } t1 = Math.min(t1, v); } if (t0 < t1 && t0 > 0 && t0 < best) { best = t0; n = ax === 1 ? [0, 1, 0] : ax === 0 ? [-Math.sign(D[0]) * c, 0, Math.sign(D[0]) * s] : [-Math.sign(D[2]) * s, 0, -Math.sign(D[2]) * c]; } } return { t: best, n, hit: best < max };
  }
}
