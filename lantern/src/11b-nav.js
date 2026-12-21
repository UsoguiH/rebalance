// =====================================================================
// 11b. WHERE THE COURIER CAN STAND
//    Built from the real geometry at load: vertical rays find every floor with headroom,
//    a flood fill keeps only what can be reached on foot, and a distance field to the nearest
//    edge lets the courier slide along walls. There is nothing to get stuck in.
// =====================================================================
function edt2(f, W, H) {                                        // squared distance transform of f (0 = source, 1e9 = empty), in place
  const INF = 1e9, n = Math.max(W, H), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), g = new Float32Array(n);
  const line = (len, at) => { for (let q = 0; q < len; q++) g[q] = f[at(q)]; let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) { let s; do { const p = v[k]; s = (g[q] + q * q - g[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + g[v[k]]; } for (let q = 0; q < len; q++) f[at(q)] = d[q]; };
  for (let x = 0; x < W; x++) line(H, q => q * W + x); for (let y = 0; y < H; y++) line(W, q => y * W + q); return f;
}
const NAV = { x0: -10.4, z0: -10.7, x1: 13.4, z1: 6.4, cell: .08, step: .21, head: 1.32, deep: -.60, radius: .19 };
class Nav {
  constructor(baker, start) {
    const { x0, z0, cell: c } = NAV, W = this.W = Math.ceil((NAV.x1 - x0) / c), H = this.H = Math.ceil((NAV.z1 - z0) / c), K = this.K = baker.K, n = W * H, L = 3, lay = new Float32Array(n * L).fill(-99), rock = new Uint8Array(n * L); this.baker = baker;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, x = x0 + (i + .5 + (hash3(i, j, 1) - .5) * .7) * c, z = z0 + (j + .5 + (hash3(i, j, 2) - .5) * .7) * c; let y = 9, depth = 0, ceil = 99, m = 0;
      for (let q = 0; q < 16 && m < L && y > -1; q++) { if (!K.trace(x, y, z, 0, -1, 0, y + 1.2, false)) break; const h = K.hit(); y -= h.t; if (h.back) { if (depth > 0) depth--; if (!depth) ceil = y; } else { if (!depth && ceil - y > NAV.head) { rock[k * L + m] = this.kindOf(h.i) === 'cliff' ? 1 : 0; lay[k * L + m++] = y; } depth++; } y -= .002; } }
    const hgt = this.hgt = new Float32Array(n), ok = this.ok = new Uint8Array(n), on = new Uint8Array(n), q = new Int32Array(n * 2); let a = 0, b = 0; const s = this.idx(start.x, start.z); let sy = -99; for (let m = 0; m < L; m++) if (Math.abs(lay[s * L + m] - start.y) < Math.abs(sy - start.y)) sy = lay[s * L + m]; hgt[s] = sy; ok[s] = 1; q[b++] = s;
    while (a < b) { const k = q[a++], i = k % W, j = (k / W) | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + dx, w = j + dz; if (u < 0 || w < 0 || u >= W || w >= H) continue; const t = w * W + u; if (ok[t]) continue;
        for (let m = 0; m < L; m++) { const y = lay[t * L + m]; if (y < NAV.deep || Math.abs(y - hgt[k]) > (rock[t * L + m] || on[k] ? .075 : NAV.step)) continue; ok[t] = 1; hgt[t] = y; on[t] = rock[t * L + m]; q[b++] = t; break; } } }
    for (let pass = 0; pass < 3; pass++) { const add = []; for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (ok[k]) continue; let c2 = 0, sum = 0, lo = 9, hi = -9; for (const d of [-W - 1, -W, -W + 1, -1, 1, W - 1, W, W + 1]) if (ok[k + d]) { c2++; sum += hgt[k + d]; lo = Math.min(lo, hgt[k + d]); hi = Math.max(hi, hgt[k + d]); } if (c2 >= 5 && hi - lo < .24) { let solid = false; for (let m = 0; m < L; m++) if (lay[k * L + m] > sum / c2 + NAV.step) solid = true; if (!solid) add.push(k, sum / c2); } } for (let e = 0; e < add.length; e += 2) { ok[add[e]] = 1; hgt[add[e]] = add[e + 1]; } }   // joints between slabs
    // too steep to stand on: rises more than 0.34 m within 0.24 m
    { const bad = []; for (let j = 3; j < H - 3; j++) for (let i = 3; i < W - 3; i++) { const k = j * W + i; if (!ok[k]) continue; for (const d of [3, 3 * W]) if (ok[k + d] && ok[k - d] && Math.abs(hgt[k + d] - hgt[k - d]) > .50) { bad.push(k); break; } } for (const k of bad) ok[k] = 0; }
    const f = new Float32Array(n), g = new Float32Array(n); for (let k = 0; k < n; k++) { f[k] = ok[k] ? 1e9 : 0; g[k] = ok[k] ? 0 : 1e9; } edt2(f, W, H); edt2(g, W, H); this.sdf = new Float32Array(n); for (let k = 0; k < n; k++) this.sdf[k] = ok[k] ? (Math.sqrt(f[k]) - .5) * c : -(Math.sqrt(g[k]) - .5) * c;
    // body height: floor blurred over reachable cells, so steps become a ramp for the hips while the feet still find every tread
    let h = Float32Array.from(hgt), w = Float32Array.from(ok); const blur = (src, d) => { const o = new Float32Array(n); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let s = 0; for (let e = -3; e <= 3; e++) { const u = clamp(d ? i : i + e, 0, W - 1), v = clamp(d ? j + e : j, 0, H - 1); s += src[v * W + u]; } o[j * W + i] = s / 7; } return o; };
    for (let k = 0; k < n; k++) h[k] *= w[k]; for (const d of [0, 1, 0, 1]) { h = blur(h, d); w = blur(w, d); } this.body = new Float32Array(n); for (let k = 0; k < n; k++) this.body[k] = w[k] > .02 ? h[k] / w[k] : hgt[k];
    this.reach = b * c * c;
  }
  idx(x, z) { return clamp(Math.floor((z - NAV.z0) / NAV.cell), 0, this.H - 1) * this.W + clamp(Math.floor((x - NAV.x0) / NAV.cell), 0, this.W - 1); }
  bil(a, x, z) { const W = this.W, u = clamp((x - NAV.x0) / NAV.cell - .5, 0, W - 1.001), v = clamp((z - NAV.z0) / NAV.cell - .5, 0, this.H - 1.001), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j, k = j * W + i; return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + W] * (1 - s) + a[k + W + 1] * s) * t; }
  // push a circle out of everything; returns true if it touched, and leaves the wall normal in nx, nz
  resolve(p, r = NAV.radius) { let hit = false; for (let k = 0; k < 5; k++) { const d = this.bil(this.sdf, p.x, p.z); if (d >= r) break; const e = NAV.cell; let gx = this.bil(this.sdf, p.x + e, p.z) - this.bil(this.sdf, p.x - e, p.z), gz = this.bil(this.sdf, p.x, p.z + e) - this.bil(this.sdf, p.x, p.z - e); const l = Math.hypot(gx, gz); if (l < 1e-5) break; gx /= l; gz /= l; const m = Math.min(r - d, .1) + 1e-4; p.x += gx * m; p.z += gz * m; this.nx = gx; this.nz = gz; hit = true; } return hit; }
  // exact floor under a foot, and what it is made of
  floor(x, z, y) { if (this.K.trace(x, y + .42, z, 0, -1, 0, 1.1, false)) { const h = this.K.hit(); if (!h.back) { this.kind = this.kindOf(h.i); return y + .42 - h.t; } } this.kind = 'cut'; return this.bil(this.hgt, x, z); }
  kindOf(tri) { const v = this.baker.data.I[tri * 3]; let r = 'cut'; for (const it of this.baker.items) if (v >= it.start) r = it.name; return r; }
}
