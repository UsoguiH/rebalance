// Geometry kit: a merge builder for hard-surface props, a surface-nets mesher for organic shapes, and plant generators.
import * as T from '../vendor/three.module.min.js';
import { rng, TAU, lerp, clamp, smooth, lin } from './util.js';
const V = (x, y, z) => new T.Vector3(x, y, z);

export class Buf { // growing vertex buffer
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.m = []; this.i = []; this.k = []; }
  v(p, n, u, c, m) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u[0], u[1]); this.c.push(...c); if (m) this.m.push(...m); return this.p.length / 3 - 1; }
  geo() { const g = new T.BufferGeometry(), f = (n, a, s) => a.length && g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('aCol', this.c, 4); f('aMat', this.m, 4); f('aSkin', this.k, 4); g.setIndex(this.p.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(this.i), 1) : new T.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); return g; }
}
// Hard-surface builder: .add(geometry, {p,r,s, c:hex, ro, me, em, tex, ao})
export class Builder {
  constructor() { this.b = new Buf(); this.stack = [new T.Matrix4()]; }
  push(p = [0, 0, 0], r = [0, 0, 0], s = 1) { const m = new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? V(...s) : V(s, s, s)); this.stack.push(this.top().clone().multiply(m)); return this; }
  pop() { this.stack.pop(); return this; }
  top() { return this.stack[this.stack.length - 1]; }
  add(g, o = {}) {
    const m = this.top().clone().multiply(new T.Matrix4().compose(V(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]), o.ord || 'XYZ')), Array.isArray(o.s) ? V(...o.s) : V(o.s || 1, o.s || 1, o.s || 1)));
    const nm = new T.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, c = [...lin(o.c ?? 0x888888), o.ro ?? .6], mt = [o.me || 0, o.em || 0, o.tex || 0, o.ao ?? 1], a = V(), n = V(), base = this.b.p.length / 3;
    for (let i = 0; i < P.count; i++) { a.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.b.v(a, n, U ? [U.getX(i), U.getY(i)] : [0, 0], c, mt); if (o.k) this.b.k.push(...o.k); }
    const I = g.index; if (I) for (let i = 0; i < I.count; i++) this.b.i.push(I.getX(i) + base); else for (let i = 0; i < P.count; i++) this.b.i.push(i + base); return this;
  }
  box(w, h, d, o = {}) { return this.add(rbox(w, h, d, o.b ?? Math.min(w, h, d) * .12), o); }
  cyl(r0, r1, h, o = {}) { return this.add(new T.CylinderGeometry(r1, r0, h, o.seg || 20, 1), o); }
  sph(r, o = {}) { return this.add(new T.SphereGeometry(r, o.seg || 20, (o.seg || 20) * .7 | 0), o); }
  tor(r, t, o = {}) { return this.add(new T.TorusGeometry(r, t, o.ts || 10, o.seg || 40, o.arc || TAU), o); }
  lathe(pts, o = {}) { return this.add(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), o.seg || 32), o); }
  tube(pts, r, o = {}) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), o.n || 24, r, o.seg || 8), o); }
  geo() { return this.b.geo(); }
}
export function rbox(w, h, d, b) { // chamfered box
  if (b <= .0001) return new T.BoxGeometry(w, h, d); const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x - b * .0, -h / 2 + b * .0); s.moveTo(-w / 2 + b, -h / 2 + 0); s.lineTo(w / 2 - b, -h / 2); s.lineTo(w / 2, -h / 2 + b); s.lineTo(w / 2, h / 2 - b); s.lineTo(w / 2 - b, h / 2); s.lineTo(-w / 2 + b, h / 2); s.lineTo(-w / 2, h / 2 - b); s.lineTo(-w / 2, -h / 2 + b); s.closePath();
  const bz = Math.min(b, d * .3); const g = new T.ExtrudeGeometry(s, { depth: d - bz * 2, bevelEnabled: true, bevelThickness: bz, bevelSize: -0, bevelOffset: 0, bevelSegments: 1, steps: 1 });
  // pull the cap ring inwards for a real chamfer
  const P = g.attributes.position; g.translate(0, 0, -(d - bz * 2) / 2); for (let i = 0; i < P.count; i++) { const z = P.getZ(i); if (Math.abs(z) > d / 2 - bz * .5) { P.setX(i, P.getX(i) * (1 - 2 * bz / w)); P.setY(i, P.getY(i) * (1 - 2 * bz / h)); } } g.computeVertexNormals(); return g;
}

// ---------- signed distance helpers + naive surface nets ----------
export const sd = {
  sphere: (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r,
  ell: (x, y, z, cx, cy, cz, a, b, c) => { const px = (x - cx) / a, py = (y - cy) / b, pz = (z - cz) / c, k = Math.hypot(px, py, pz); return (k - 1) * Math.min(a, b, c); },
  cap: (x, y, z, a, b, r0, r1 = r0) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - lerp(r0, r1, t); },
  box: (x, y, z, cx, cy, cz, a, b, c, r = 0) => { const qx = Math.abs(x - cx) - a + r, qy = Math.abs(y - cy) - b + r, qz = Math.abs(z - cz) - c + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; },
  su: (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); },
  ss: (a, b, k) => { const h = clamp(.5 - .5 * (a + b) / k); return lerp(a, -b, h) + k * h * (1 - h); }, // a minus b
};
// f(x,y,z)->distance. attr(x,y,z,n)->{c:[r,g,b,rough], m:[metal,emis,tex,ao], k:[b0,b1,w,0]}
export function nets(f, lo, hi, step, attr) {
  const nx = Math.ceil((hi[0] - lo[0]) / step) + 1, ny = Math.ceil((hi[1] - lo[1]) / step) + 1, nz = Math.ceil((hi[2] - lo[2]) / step) + 1, D = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[id(i, j, k)] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
  const vi = new Int32Array(nx * ny * nz).fill(-1), B = new Buf(), e = step * .5;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0, g = []; for (let c = 0; c < 8; c++) { const d = D[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; g.push(d); if (d < 0) mask |= 1 << c; } if (!mask || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) { const q = a | b; if ((g[a] < 0) !== (g[q] < 0)) { const t = g[a] / (g[a] - g[q]); sx += (a & 1) + (b === 1 ? t : 0); sy += (a >> 1 & 1) + (b === 2 ? t : 0); sz += (a >> 2) + (b === 4 ? t : 0); n++; } }
    const x = lo[0] + (i + sx / n) * step, y = lo[1] + (j + sy / n) * step, z = lo[2] + (k + sz / n) * step; const N = V(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize(); const A = attr(x, y, z, N);
    vi[id(i, j, k)] = B.v(V(x, y, z), N, [x, y], A.c, A.m || [0, 0, 0, 1]); if (A.k) B.k.push(...A.k);
  }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? B.i.push(a, b, c, a, c, d) : B.i.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const d = D[id(i, j, k)] < 0;
    if (d !== D[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], d);
    if (d !== D[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], d);
    if (d !== D[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], d);
  }
  return B;
}

// ---------- plants ----------
const CELL = [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [0, .5, .25, .5], [.75, .5, .25, .5]]; CELL[3] = [.5, .5, .25, .5];
// a bent card: from o along dir d (len L), side s, sagging by droop. shade(t)->[r,g,b,wind]
function strip(B, o, d, s, L, W, droop, cell, shade, nrm, seg = 3) {
  const [u0, v0, du, dv] = CELL[cell]; let base = B.p.length / 3; for (let i = 0; i <= seg; i++) { const t = i / seg, p = o.clone().addScaledVector(d, L * t); p.y -= droop * L * t * t; const c = shade(t), n = nrm ? nrm(p, t) : V(0, 1, 0); for (const q of [-.5, .5]) B.v(p.clone().addScaledVector(s, q * W), n, [u0 + du * (q + .5) * .98 + du * .01, v0 + dv * (t * .985 + .005)], c); if (i) { const a = base + (i - 1) * 2; B.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
}
export function fernGeo(seed, n = 11, len = 1) {
  const R = rng(seed), B = new Buf(); for (let i = 0; i < n; i++) { const a = i / n * TAU + R() * .5, el = .72 + R() * .55, L = len * (.75 + R() * .5), d = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), s = V(-Math.sin(a), (R() - .5) * .3, Math.cos(a)).normalize(), v = .85 + R() * .3; strip(B, V(0, 0, 0), d, s, L, L * .36, .62 + R() * .4, 1, t => { const k = (.22 + .78 * Math.min(1, t * 1.5)) * v; return [k, k, k, t * .10]; }, (p, t) => V(d.x * .35, 1, d.z * .35).normalize(), 5); } return B.geo();
}
export function sprigGeo(seed, n = 5, L = 1.6, cell = 2) {
  const R = rng(seed), B = new Buf(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI + R() * .6, lean = (R() - .5) * .7, d = V(Math.cos(a + 1.57) * lean, 1, Math.sin(a + 1.57) * lean).normalize(), s = V(Math.cos(a), 0, Math.sin(a)), l = L * (.7 + R() * .5); strip(B, V((R() - .5) * .3, 0, (R() - .5) * .3), d, s, l, l * (cell === 3 ? .55 : .95), .08, cell, t => { const k = .35 + .65 * t; return [k, k, k, t * (cell === 3 ? .16 : .12)]; }, p => V(p.x, .8, p.z).normalize(), 2); } return B.geo();
}
export function cloverGeo(seed, n = 30, R0 = .75) {
  const R = rng(seed), B = new Buf(); for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * R0, y = .05 + R() * .09, s = .11 + R() * .07, b = R() * TAU, d = V(Math.cos(b), (R() - .5) * .3, Math.sin(b)).normalize(), k = .6 + y * 3.5; strip(B, V(Math.cos(a) * r, y, Math.sin(a) * r).addScaledVector(d, -s), d, V(-d.z, 0, d.x), s * 2, s, 0, 4, () => [k, k, k, .015], null, 1); } return B.geo();
}
// Conifer foliage. big: tall redwood crown that starts high; otherwise a young tree clothed to the ground
export function coniferGeo(seed, h, base, n, l0, l1, o = {}) {
  const R = rng(seed), B = new Buf(); for (let i = 0; i < n; i++) { const t = i / n, y = lerp(base, h * .985, Math.pow(t, o.pw || .9)), a = i * 2.39996 + R() * .7, k = (y - base) / (h - base), L = lerp(l0, l1, Math.pow(k, .85)) * (.7 + R() * .55) * smooth(-.12, .12, k + .02), el = lerp(o.e0 ?? -.12, .75, k * k) + (R() - .5) * .3, dir = V(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)), side = V(-Math.sin(a), 0, Math.cos(a)); const lo = .55 + .45 * k, sh = t => { const v = (.28 + .72 * t) * lo * (.85 + R() * .3); return [v, v, v, t * L * .022]; };
    const N = (p, t) => V(dir.x * .75 + side.x * 0, .55 + k * .4, dir.z * .75).normalize(); const O = V(0, y, 0); const roll = (R() - .5) * .7; const s1 = side.clone().multiplyScalar(Math.cos(roll)).add(V(0, Math.sin(roll), 0)); strip(B, O, dir, s1, L, L * .74, .30, 0, sh, N, 3);
    if (o.x) { const s2 = side.clone().multiplyScalar(Math.cos(roll + 1.15)).add(V(0, Math.sin(roll + 1.15), 0)); strip(B, O.clone().addScaledVector(dir, L * .12), dir, s2, L * .85, L * .5, .34, 0, sh, N, 2); }
    if (o.sub) for (const sg of [-1, 1]) { const dd = dir.clone().addScaledVector(side, sg * .75).normalize(); strip(B, O.clone().addScaledVector(dir, L * .32), dd, V(-dd.z, sg * .4, dd.x).normalize(), L * .62, L * .46, .42, 0, sh, N, 2); }
  }
  for (let j = 0; j < 3; j++) { const a = j * 1.05; strip(B, V(0, h * .93, 0), V(0, 1, 0), V(Math.cos(a), 0, Math.sin(a)), h * .09, h * .05, 0, 0, () => [.6, .6, .6, .05], p => V(0, 1, 0), 1); }
  return B.geo();
}
// Unit trunk (radius 1, height 1). flare: root buttresses; broken: snapped jagged top; cut: flat sawn stump
export function trunkGeo(seed, o = {}) {
  const R = rng(seed), rs = o.rs || 36, hs = o.hs || 18, B = new Buf(), ph = [R() * 9, R() * 9, R() * 9], prof = (y, a) => { const fl = (o.flare ?? .75) * Math.exp(-y * (o.fk || 26)), lobes = .5 + .5 * Math.sin(a * 5 + ph[0]) * Math.sin(a * 3 + ph[1]); let r = 1 - (o.taper ?? .62) * y + fl * (.35 + lobes); r *= 1 + .045 * Math.sin(a * 7 + ph[2]) + .03 * Math.sin(a * 13 + ph[1]) + .012 * Math.sin(a * 29 + y * 8); return r; };
  const top = a => o.broken ? 1 - .28 * Math.abs(Math.sin(a * 2.5 + ph[0])) - .16 * Math.abs(Math.sin(a * 7 + ph[1])) - .07 * Math.abs(Math.sin(a * 17)) : 1;
  for (let j = 0; j <= hs; j++) for (let i = 0; i <= rs; i++) { const t = Math.pow(j / hs, 1.7), a = i / rs * TAU, y = t * top(a), r = prof(y, a), e = .01, r2 = prof(y + e, a), ra = prof(y, a + .03), drdy = (r2 - r) / e, drda = (ra - r) / .03; const n = V(Math.cos(a) + drda / r * Math.sin(a), -drdy * .02, Math.sin(a) - drda / r * Math.cos(a)).normalize(), ao = o.cut ? .9 : clamp(.45 + y * 40, .45, 1); B.v(V(Math.cos(a) * r, y, Math.sin(a) * r), n, [i / rs, y], [ao, ao, ao, 0]); if (j < hs && i < rs) { const q = j * (rs + 1) + i; B.i.push(q, q + rs + 1, q + 1, q + 1, q + rs + 1, q + rs + 2); } }
  if (o.broken || o.cut) { const c = B.v(V(0, o.cut ? 1 : .62, 0), V(0, 1, 0), [.5, .5], [1.6, 1.4, 1.2, 0]), b0 = B.p.length / 3; for (let i = 0; i <= rs; i++) { const a = i / rs * TAU, y = top(a), r = prof(y, a); B.v(V(Math.cos(a) * r * .97, y, Math.sin(a) * r * .97), V(0, 1, 0), [.5 + Math.cos(a) * .1, .5 + Math.sin(a) * .1], o.cut ? [2.6, 2.3, 1.9, 0] : [1, 1, 1, 0]); if (i < rs) B.i.push(c, b0 + i + 1, b0 + i); } }
  return B.geo();
}
export function crystalGeo(seed, n = 7) { // obsidian shards, flat shaded
  const R = rng(seed), B = new Buf(); for (let i = 0; i < n; i++) { const a = R() * TAU, tilt = R() * .75, h = .5 + R() * 1.3, r = .06 + R() * .16, d = V(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)), s = V(-Math.sin(a), 0, Math.cos(a)), q = d.clone().cross(s), m = 5, o = V(Math.cos(a) * .22 * R(), -.1, Math.sin(a) * .22 * R()), ring = (t, rr) => Array.from({ length: m }, (_, j) => { const b = j / m * TAU; return o.clone().addScaledVector(d, h * t).addScaledVector(s, Math.cos(b) * rr).addScaledVector(q, Math.sin(b) * rr); }), A = ring(0, r * .8), C = ring(.72, r), tip = o.clone().addScaledVector(d, h).addScaledVector(s, r * .4); const tri = (x, y, z, em) => { const N = y.clone().sub(x).cross(z.clone().sub(x)).normalize(), c = lin(em ? 0xff3040 : 0x1a141c); const b = B.p.length / 3; for (const p of [x, y, z]) B.v(p, N, [0, 0], [...c, .12], [.2, em ? 1.8 : 0, 0, 1]); B.i.push(b, b + 1, b + 2); }; for (let j = 0; j < m; j++) { const k = (j + 1) % m, em = false; tri(A[j], C[j], A[k], em); tri(A[k], C[j], C[k], em); tri(C[j], tip, C[k], i % 5 === 0); } } return B.geo();
}
export function rockGeo(seed, sq = .7) { const g = new T.IcosahedronGeometry(1, 4), P = g.attributes.position, R = rng(seed), pl = Array.from({ length: 13 }, () => [V(R() - .5, R() - .5, R() - .5).normalize(), .62 + R() * .3]), v = V(); const B = new Buf(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); for (const [n, d] of pl) { const k = v.dot(n); if (k > d) v.addScaledVector(n, -(k - d) * .93); } v.y *= sq; P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < P.count; i++) { B.v(V().fromBufferAttribute(P, i), V().fromBufferAttribute(N, i), [0, 0], [...lin(0xb0aca4), .85], [0, 0, 1, clamp(.55 + P.getY(i) * .6 + .3, .35, 1)]); B.i.push(i); } return B.geo(); }
