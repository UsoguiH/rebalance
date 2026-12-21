// =====================================================================
// 8. BAKED LIGHT
//    Occlusion + one bounce of sunlit colour, cast against a three-mesh-bvh
//    tree of the whole static world. Nearby vertices with the same facing
//    share a sample point. The tree is walked by a small allocation-free
//    kernel that runs in worker threads (or on this thread if workers are
//    refused), so the load stays short without thinning vertices.
// =====================================================================
function bakeKernel(d) {
  const { P, N, A, I, pts, sunDir: s } = d, f = new Float32Array(d.nodes), u = new Uint32Array(d.nodes), h = new Uint16Array(d.nodes), stack = new Int32Array(128), dirs = d.dirs, nd = dirs.length / 3;
  let hitT = 0, hitI = -1, back = false; const K = {};
  const trace = K.trace = (ox, oy, oz, dx, dy, dz, far, any) => {
    const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let sp = 0, best = far; hitI = -1; stack[sp++] = 0;
    while (sp) { const n = stack[--sp];
      let a = (f[n] - ox) * ix, b = (f[n + 3] - ox) * ix, t0 = a < b ? a : b, t1 = a < b ? b : a; a = (f[n + 1] - oy) * iy; b = (f[n + 4] - oy) * iy; if (a > b) { const t = a; a = b; b = t; } if (a > t0) t0 = a; if (b < t1) t1 = b; a = (f[n + 2] - oz) * iz; b = (f[n + 5] - oz) * iz; if (a > b) { const t = a; a = b; b = t; } if (a > t0) t0 = a; if (b < t1) t1 = b;
      if (t1 < 0 || t0 > t1 || t0 > best) continue;
      if (h[n * 2 + 15] === 0xffff) { const o = u[n + 6], e = o + h[n * 2 + 14];
        for (let t = o; t < e; t++) { const i0 = I[t * 3] * 3, i1 = I[t * 3 + 1] * 3, i2 = I[t * 3 + 2] * 3, ax = P[i0], ay = P[i0 + 1], az = P[i0 + 2], e1x = P[i1] - ax, e1y = P[i1 + 1] - ay, e1z = P[i1 + 2] - az, e2x = P[i2] - ax, e2y = P[i2 + 1] - ay, e2z = P[i2 + 2] - az;
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (det > -1e-12 && det < 1e-12) continue; const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, U = (tx * px + ty * py + tz * pz) * inv; if (U < 0 || U > 1) continue;
          const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, V = (dx * qx + dy * qy + dz * qz) * inv; if (V < 0 || U + V > 1) continue; const T = (e2x * qx + e2y * qy + e2z * qz) * inv; if (T > 0 && T < best) { best = T; hitI = t; back = det < 0; if (any) return true; } } }
      else { const l = n + 8, r = u[n + 6], ax = u[n + 7], dd = ax === 0 ? dx : ax === 1 ? dy : dz; if (dd >= 0) { stack[sp++] = r; stack[sp++] = l; } else { stack[sp++] = l; stack[sp++] = r; } } }
    hitT = best; return hitI >= 0; };
  K.hit = () => ({ t: hitT, i: hitI, back }); K.setSun = (sun, pt) => { K.sun = sun; K.pt = pt; };
  K.sunAt = (x, y, z) => trace(x, y, z, s[0], s[1], s[2], 400, true) ? 0 : 1;
  K.gather = (x, y, z, nx, ny, nz, out, n = nd) => {                 // out: r g b ao; returns share of rays that began inside a solid
    const up = Math.abs(ny) > .9, a0 = up ? 1 : 0, a1 = up ? 0 : 1; let tx = a1 * nz, ty = -a0 * nz, tz = a0 * ny - a1 * nx; const l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l; const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx; let R = 0, G = 0, B = 0, ao = 0, inside = 0; const step = nd / n;
    for (let k = 0; k < n; k++) { const q = Math.floor(k * step) * 3, c = dirs[q], e = dirs[q + 1], g = dirs[q + 2], dx = tx * c + bx * e + nx * g, dy = ty * c + by * e + ny * g, dz = tz * c + bz * e + nz * g;
      if (!trace(x, y, z, dx, dy, dz, 160, false)) { ao += dy > -.02 ? 1 : .35; continue; } if (back) { inside++; continue; }
      let t = (hitT - 3) / 19; t = t < 0 ? 0 : t > 1 ? 1 : t; ao += .38 * t * t * (3 - 2 * t);
      const i0 = I[hitI * 3] * 3, i1 = I[hitI * 3 + 1] * 3, i2 = I[hitI * 3 + 2] * 3, ux = P[i1] - P[i0], uy = P[i1 + 1] - P[i0 + 1], uz = P[i1 + 2] - P[i0 + 2], vx = P[i2] - P[i0], vy = P[i2 + 1] - P[i0 + 1], vz = P[i2 + 2] - P[i0 + 2]; let wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx; const wl = Math.hypot(wx, wy, wz) || 1, nl = Math.max(0, (wx * s[0] + wy * s[1] + wz * s[2]) / wl), E = K.sun[K.pt[i0 / 3]] * nl + .035; R += A[i0] * E; G += A[i0 + 1] * E; B += A[i0 + 2] * E; }
    out[0] = R / n; out[1] = G / n; out[2] = B / n; out[3] = ao / n; return inside / n; };
  const E = .05, at = i => [P[i * 3] + N[i * 3] * E, P[i * 3 + 1] + N[i * 3 + 1] * E, P[i * 3 + 2] + N[i * 3 + 2] * E];
  K.job = (kind, a, b) => { if (kind === 'sun') { const o = new Float32Array(b - a); for (let p = a; p < b; p++) { const q = at(pts[p * 3]); o[p - a] = K.sunAt(q[0], q[1], q[2]); } return o; }
    const o = new Float32Array((b - a) * 5), t = [0, 0, 0, 0]; for (let p = a; p < b; p++) { let bi = 9; for (let k = 0; k < 3 && bi > .3; k++) { const i = pts[p * 3 + k]; if (i < 0) break; const q = at(i), ins = K.gather(q[0], q[1], q[2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], t); if (ins < bi) { bi = ins; const w = (p - a) * 5; o[w] = t[0]; o[w + 1] = t[1]; o[w + 2] = t[2]; o[w + 3] = t[3]; o[w + 4] = k ? K.sunAt(q[0], q[1], q[2]) : K.sun[p]; } } } return o; };
  return K;
}
class Baker {
  constructor() { this.items = []; }
  add(geo, albedo, cell, name) { this.items.push({ geo, albedo, cell, name }); return geo; }
  async build(rays) {
    let nv = 0, ni = 0; for (const { geo } of this.items) { nv += geo.attributes.position.count; ni += geo.index.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), A = new Float32Array(nv * 3), I0 = new Uint32Array(ni), cellOf = this.cellOf = new Float32Array(nv);
    let v = 0, q = 0; for (const it of this.items) { const g = it.geo, n = g.attributes.position.count, c = g.attributes.aCol.array; it.start = v; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); cellOf.fill(it.cell, v, v + n);
      for (let k = 0; k < n; k++) for (let e = 0; e < 3; e++) A[(v + k) * 3 + e] = it.albedo[e] * c[k * 4 + e] * 2; const ix = g.index.array; for (let k = 0; k < ix.length; k++) I0[q++] = ix[k] + v; v += n; }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setIndex(new THREE.BufferAttribute(I0, 1)); const bvh = new MeshBVH(m, { maxLeafSize: 6, maxLeafTris: 6 }), ser = MeshBVH.serialize(bvh, { cloneBuffers: false });
    const pt = this.pt = new Int32Array(nv), map = this.map = new Map(), pts = []; for (let i = 0; i < nv; i++) { const k = i * 3, c = cellOf[i], K = this.key(P[k], P[k + 1], P[k + 2], c, N[k], N[k + 1], N[k + 2]); let p = map.get(K); if (p === undefined) { p = pts.length / 3; pts.push(i, -1, -1); map.set(K, p); } else if (i % 3 === 0) { if (pts[p * 3 + 1] < 0) pts[p * 3 + 1] = i; else if (pts[p * 3 + 2] < 0) pts[p * 3 + 2] = i; } pt[i] = p; }
    const dirs = new Float32Array(rays * 3); for (let i = 0; i < rays; i++) { const u = (i + .5) / rays, a = i * 2.39996323, r = Math.sqrt(u); dirs.set([Math.cos(a) * r, Math.sin(a) * r, Math.sqrt(1 - u)], i * 3); }     // cosine-weighted, stratified, fixed, so gradients stay smooth
    this.count = nv; this.tris = ni / 3; this.points = pts.length / 3; this.data = { P, N, A, I: ser.index, nodes: ser.roots[0], pts: Int32Array.from(pts), dirs, sunDir: U.uSunDir.value.toArray() }; this.K = bakeKernel(this.data);
  }
  nc(n) { return Math.round(n * 1.3) + 1; }
  key(x, y, z, c, a, b, d) { return ((((Math.floor(x / c) + 4096) * 8192 + (Math.floor(y / c) + 4096)) * 8192 + (Math.floor(z / c) + 4096)) * 27 + this.nc(a) * 9 + this.nc(b) * 3 + this.nc(d)) * 2 + (c > .6 ? 1 : 0); }
  async run(progress) {
    const np = this.points, { P, N } = this.data, cellOf = this.cellOf, sun = this.sun = new Float32Array(np), res = new Float32Array(np * 4), workers = []; const nw = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4)));
    try { const url = URL.createObjectURL(new Blob([`${bakeKernel}\nlet K;onmessage=e=>{const m=e.data;if(m.data){K=bakeKernel(m.data);postMessage({ok:1})}else if(m.sun){K.setSun(m.sun,m.pt);postMessage({ok:1})}else{const r=K.job(m.kind,m.a,m.b);postMessage({r,a:m.a},[r.buffer])}}`], { type: 'text/javascript' }));
      for (let i = 0; i < nw; i++) workers.push(new Worker(url)); await Promise.race([Promise.all(workers.map(w => new Promise((ok, no) => { w.onerror = no; w.onmessage = ok; w.postMessage({ data: this.data }); }))), new Promise((_, no) => setTimeout(no, 6000))]); } catch (e) { workers.forEach(w => w.terminate()); workers.length = 0; }
    this.workers = workers.length;
    const pool = async (kind, put, p0, p1) => { const size = kind === 'sun' ? 8192 : 768; let next = 0, done = 0;
      if (!workers.length) { let t0 = performance.now(); for (let a = 0; a < np; a += 256) { put(this.K.job(kind, a, Math.min(np, a + 256)), a); if (performance.now() - t0 > 30) { progress(lerp(p0, p1, a / np)); await nextFrame(); t0 = performance.now(); } } return; }
      await Promise.all(workers.map(w => new Promise((ok, no) => { const go = () => { if (next >= np) return ok(); const a = next; next = Math.min(np, a + size); w.postMessage({ kind, a, b: next }); }; w.onerror = no; w.onmessage = e => { put(e.data.r, e.data.a); done += size; progress(lerp(p0, p1, Math.min(1, done / np))); go(); }; go(); }))); };
    await pool('sun', (r, a) => sun.set(r, a), 0, .08); this.K.setSun(sun, this.pt); await Promise.all(workers.map(w => new Promise(ok => { w.onmessage = ok; w.postMessage({ sun, pt: this.pt }); })));
    const sun2 = new Float32Array(np); await pool('gather', (r, a) => { for (let i = 0; i < r.length / 5; i++) { for (let e = 0; e < 4; e++) res[(a + i) * 4 + e] = r[i * 5 + e]; sun2[a + i] = r[i * 5 + 4]; } }, .08, .95); workers.forEach(w => w.terminate());
    // soften across neighbouring cells of equal facing
    const sm = new Float32Array(np * 4), ss = new Float32Array(np), pts = this.data.pts, NB = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (let p = 0; p < np; p++) { const i = pts[p * 3], c = cellOf[i], k = i * 3; let w = 2, s = sun2[p] * 2; const o = [res[p * 4] * 2, res[p * 4 + 1] * 2, res[p * 4 + 2] * 2, res[p * 4 + 3] * 2]; for (const [x, y, z] of NB) { const q = this.map.get(this.key(P[k] + x * c, P[k + 1] + y * c, P[k + 2] + z * c, c, N[k], N[k + 1], N[k + 2])); if (q === undefined) continue; w += .7; for (let e = 0; e < 4; e++) o[e] += res[q * 4 + e] * .7; s += sun2[q] * .7; } for (let e = 0; e < 4; e++) sm[p * 4 + e] = o[e] / w; ss[p] = s / w; }
    for (const it of this.items) { const n = it.geo.attributes.position.count, b = new Float32Array(n * 4), s = new Float32Array(n); for (let k = 0; k < n; k++) { const p = this.pt[it.start + k]; for (let e = 0; e < 4; e++) b[k * 4 + e] = sm[p * 4 + e]; s[k] = ss[p]; } it.geo.setAttribute('aBake', new THREE.BufferAttribute(b, 4)); it.geo.setAttribute('aSun', new THREE.BufferAttribute(s, 1)); }
    progress(1);
  }
  probe(x, y, z, n = 16) { const o = [0, 0, 0, 1]; this.K.gather(x, y, z, 0, 1, 0, o, n); return o; }
  height(x, z, y = 30) { return this.K.trace(x, y, z, 0, -1, 0, 100, false) ? { y: y - this.K.hit().t } : null; }
}
