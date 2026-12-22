// =====================================================================
// 12c. ONLY WHAT CAN BE SEEN. Grass, pebbles, reeds and palm leaves are drawn as many copies of one shape. Before a picture is drawn the copies
//      that can appear in it are moved to the front of their list: first the ones whose shadow falls into it, then the rest. Nothing changes on screen.
// =====================================================================
class Scatter {
  constructor() { this.all = []; this.f = new THREE.Frustum(); this.M = new THREE.Matrix4(); this.s = new THREE.Sphere(); this.at = new Float64Array(12).fill(1e9); this.off = false; }
  add(m) {
    const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const list = [m.instanceMatrix, g.attributes.iBake, g.attributes.iTint, g.attributes.iLit], n = m.count, c = new Float32Array(n * 4), a = m.instanceMatrix.array, b = g.boundingSphere;
    for (let i = 0; i < n; i++) { const k = i * 16, s = Math.hypot(a[k], a[k + 1], a[k + 2]), t = Math.hypot(a[k + 4], a[k + 5], a[k + 6]), u = Math.hypot(a[k + 8], a[k + 9], a[k + 10]), p = T1.copy(b.center); c[i * 4] = a[k] * p.x + a[k + 4] * p.y + a[k + 8] * p.z + a[k + 12]; c[i * 4 + 1] = a[k + 1] * p.x + a[k + 5] * p.y + a[k + 9] * p.z + a[k + 13]; c[i * 4 + 2] = a[k + 2] * p.x + a[k + 6] * p.y + a[k + 10] * p.z + a[k + 14]; c[i * 4 + 3] = b.radius * Math.max(s, t, u); }
    if (m.userData.kind === 'pebble') { const v = pebbleNo[m.userData.variant] || (pebbleNo[m.userData.variant] = INST_GEO.pebbleLow(m.userData.variant).build()); m.userData.fine = { a: { ...g.attributes }, i: g.index }; m.userData.rough = { a: v.attributes, i: v.index }; this.detail(m); }
    for (const l of list) l.setUsage(THREE.DynamicDrawUsage); m.userData.sc = { list, src: list.map(l => l.array.slice()), c, n, near: n, now: new Int32Array(n).fill(-1), sway: m.userData.kind === 'frond' ? 1.2 : .4 }; this.all.push(m); this.at.fill(1e9);
  }
  // a pebble is ten to twenty dots wide on a phone: below the highest quality it has a quarter of the triangles
  detail(m) { for (const o of m ? [m] : this.all) if (o.userData.fine) { const q = quality === 'high' ? o.userData.fine : o.userData.rough, g = o.geometry; for (const k in o.userData.rough.a) g.setAttribute(k, q.a[k]); g.setIndex(q.i); } }
  // the camera, the light and the middle of the shadow, as numbers: while they hardly move the lists stay as they are
  moved(cam, S, sun) { const q = cam.quaternion, e = cam.projectionMatrix.elements, v = [cam.position.x, cam.position.y, cam.position.z, S.x, S.y, S.z, sun.x * 60, sun.y * 60, sun.z * 60, e[0] * 40, e[5] * 40, (q.x + q.y * 2) * 160]; let d = 0; for (let i = 0; i < 12; i++) d = Math.max(d, Math.abs(v[i] - this.at[i])); if (d < .7) return false; for (let i = 0; i < 12; i++) this.at[i] = v[i]; return true; }
  cull(cam, S, sun, reach) {
    if (this.off || !this.moved(cam, S, sun)) return; cam.updateMatrixWorld(); this.f.setFromProjectionMatrix(this.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const s = this.s, pl = this.f.planes;
    for (const m of this.all) {
      const q = m.userData.sc, c = q.c, A = Scatter.a, B = Scatter.b; let a = 0, b = 0;
      for (let i = 0; i < q.n; i++) { const x = c[i * 4], y = c[i * 4 + 1], z = c[i * 4 + 2], r = c[i * 4 + 3] + q.sway + 1.2, dx = x - S.x, dy = y - S.y, dz = z - S.z, k = dx * sun.x + dy * sun.y + dz * sun.z, ex = dx - sun.x * k, ey = dy - sun.y * k, ez = dz - sun.z * k; if (ex * ex + ey * ey + ez * ez < (reach + r) * (reach + r)) A[a++] = i; else { s.center.set(x, y, z); let inn = true; for (let p = 0; p < 4 && inn; p++) inn = pl[p].distanceToPoint(s.center) > -r; if (inn) B[b++] = i; } }
      const n = a + b, now = q.now; let same = q.near === a && m.count === n; if (same) for (let i = 0; i < n && same; i++) same = now[i] === (i < a ? A[i] : B[i - a]); q.near = a; m.count = n; if (same) continue;
      for (let i = 0; i < n; i++) now[i] = i < a ? A[i] : B[i - a]; q.list.forEach((l, j) => { const w = l.itemSize, src = q.src[j], d = l.array; for (let i = 0; i < n; i++) { const f = now[i] * w, t = i * w; for (let e = 0; e < w; e++) d[t + e] = src[f + e]; } l.clearUpdateRanges(); if (n) { l.addUpdateRange(0, n * w); l.needsUpdate = true; } });
    }
  }
}
Scatter.a = new Int32Array(4096); Scatter.b = new Int32Array(4096);
const scatter = new Scatter(), pebbleNo = {};
// The same for the shadow of the lantern. The carved stone is a few very large pieces, and that shadow is drawn six times, once for every side. Each large piece is
// sorted into cells once, and a list of the triangles the lantern can reach is rebuilt when it has gone a step further.
class Near {
  constructor() { this.all = []; this.off = false; this.reach = 0; this.lamp = V3(1e9, 0, 0); }
  add(m) {
    const g = m.geometry, I = g.index && g.index.array; if (!I || I.length < 9000) return; const P = g.attributes.position.array, n = I.length / 3, S = 2.5, map = new Map(), of = new Int32Array(n), cells = [];
    for (let t = 0; t < n; t++) { const a = I[t * 3] * 3, k = Math.floor(P[a] / S) + 4096 + (Math.floor(P[a + 1] / S) + 512) * 8192 + (Math.floor(P[a + 2] / S) + 4096) * 8388608; let c = map.get(k); if (c === undefined) { map.set(k, c = cells.length); cells.push({ n: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }); } of[t] = c; const q = cells[c]; q.n += 3; for (let e = 0; e < 3; e++) { const v = I[t * 3 + e] * 3; for (let d = 0; d < 3; d++) { const x = P[v + d]; if (x < q.lo[d]) q.lo[d] = x; if (x > q.hi[d]) q.hi[d] = x; } } }
    let o = 0; for (const c of cells) { c.at = o; o += c.n; c.w = 0; c.x = (c.lo[0] + c.hi[0]) / 2; c.y = (c.lo[1] + c.hi[1]) / 2; c.z = (c.lo[2] + c.hi[2]) / 2; c.r = Math.hypot(c.hi[0] - c.lo[0], c.hi[1] - c.lo[1], c.hi[2] - c.lo[2]) / 2; } const T = new I.constructor(I.length); for (let t = 0; t < n; t++) { const c = cells[of[t]], w = c.at + c.w; T[w] = I[t * 3]; T[w + 1] = I[t * 3 + 1]; T[w + 2] = I[t * 3 + 2]; c.w += 3; }
    const twin = () => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new THREE.BufferAttribute(new I.constructor(I.length), 1).setUsage(THREE.DynamicDrawUsage)); q.boundingSphere = g.boundingSphere; q.setDrawRange(0, 0); return q; };
    this.all.push({ m, g, T, cells, lamp: null, twin }); this.lamp.x = 1e9;
  }
  fill(e, q, test) { const A = q.index.array; let n = 0; for (const c of e.cells) if (test(c)) { A.set(e.T.subarray(c.at, c.at + c.n), n); n += c.n; } q.setDrawRange(0, n); q.index.clearUpdateRanges(); if (n) { q.index.addUpdateRange(0, n); q.index.needsUpdate = true; } }
  forLamp(L, reach) {
    if (this.off) return; if (this.lamp.distanceToSquared(L) > .25 || reach !== this.reach) { this.lamp.copy(L); this.reach = reach; for (const e of this.all) { if (!e.m.userData.near) { if (e.lamp) e.lamp.setDrawRange(0, 0); continue; } this.fill(e, e.lamp || (e.lamp = e.twin()), c => { const d = reach + .6 + c.r; return (c.x - L.x) ** 2 + (c.y - L.y) ** 2 + (c.z - L.z) ** 2 < d * d; }); } }
    for (const e of this.all) if (e.lamp && e.lamp.drawRange.count) e.m.geometry = e.lamp;
  }
  back() { for (const e of this.all) e.m.geometry = e.g; }
}
const nearby = new Near();
