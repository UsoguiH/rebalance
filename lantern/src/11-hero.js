// =====================================================================
// 11. THE COURIER
//     Local space: +z is forward, feet at y = 0, about 1.2 m to the top of the lantern.
// =====================================================================
const HEAD = V3(0, .905, .02);
function buildHero() {
  const root = new THREE.Group(), clay = new G(), brass = new G(), leather = new G(), bronze = new G(), headB = new G(), indigo = new G();
  // --- body: hand-thrown clay, pear shaped, slightly uneven ---
  clay.add(lathe([[.01, .275], [.07, .275], [.112, .295, .3], [.128, .34], [.124, .40], [.108, .47], [.098, .54], [.104, .60], [.110, .645], [.095, .685, .2], [.056, .71, .4], [.044, .735], [.01, .735]], 30, { rough: .010, seed: 2 }).map((x, y, z) => [x * 1.06, y, z * .90 + .012 * Math.sin((y - .27) * 7)]).normals());
  const limb = (pts, r0, r1, n = 16, bulge = .15) => tube(curve(pts, n), t => lerp(r0, r1, t) * (1 + bulge * Math.sin(Math.PI * Math.min(1, t * 1.6)) + .03 * noise3(t * 9, r0 * 90, 1)), 12, { edge: t => (t < .05 || t > .95 ? .6 : 0) });
  const foot = (x, z, yaw) => { const f = lathe([[.01, 0], [.050, 0, .3], [.060, .014, .5], [.058, .04], [.044, .070], [.030, .085], [.01, .09]], 20, { rough: .006, seed: x * 40 }); return f.map((a, b, c) => [a * .86, b * (c > 0 ? 1 - c * 2.2 : 1), c * 1.42 + (c > 0 ? .018 : 0)]).normals().rot(0, yaw, 0).move(x, 0, z); };
  clay.add(limb([V3(.062, .32, 0), V3(.070, .20, .018), V3(.074, .06, .002)], .042, .031)); clay.add(foot(.076, .012, .22));
  clay.add(limb([V3(-.060, .32, 0), V3(-.074, .20, .030), V3(-.084, .06, .030)], .042, .031)); clay.add(foot(-.088, .046, -.20));
  clay.add(limb([V3(-.108, .625, .0), V3(-.170, .54, .010), V3(-.180, .44, .030), V3(-.166, .352, .074)], .034, .025)); clay.add(boulder(.036, 3, { det: 2, flat: 1.1 }).move(-.165, .335, .082));            // right arm, hand on the hilt
  clay.add(limb([V3(.108, .625, .0), V3(.172, .55, .012), V3(.176, .47, .058), V3(.118, .435, .104)], .034, .025)); clay.add(boulder(.035, 5, { det: 2, flat: 1.1 }).move(.104, .432, .112));             // left hand on the satchel strap
  // --- brass fittings ---
  brass.add(lathe([[.052, .705, .6], [.066, .712, 1], [.066, .730, 1], [.050, .742, .6]], 28)); brass.add(lathe([[.118, .392, .2], [.128, .398, 1], [.126, .420, 1], [.115, .426, .2]], 34).map((x, y, z) => [x * 1.06, y, z * .93]).normals()); brass.add(block(.05, .042, .014, { b: .006, cell: .1 }).move(0, .409, .124));
  // --- head: round lantern. Shell is a sphere open to the front, with a heavy rim ---
  const R = .196, op = 1.18, sh = [], sh2 = []; for (let i = 0; i <= 18; i++) { const a = lerp(op, Math.PI - .001, i / 18); const ridge = (i === 7 || i === 12) ? .006 : 0; sh.push([Math.sin(a) * (R + ridge), Math.cos(a) * (R + ridge), ridge ? 1 : .12]); sh2.push([Math.sin(a) * (R - .012), Math.cos(a) * (R - .012), 0]); }
  const toFwd = g => g.rot(Math.PI / 2, 0, 0); headB.add(toFwd(lathe(sh.reverse(), 44))); headB.add(toFwd(lathe(sh2, 36)));
  const ry = Math.cos(op) * R, rr = Math.sin(op) * R; headB.add(toFwd(lathe([[rr - .014, ry - .010, .5], [rr + .012, ry - .012, .8], [rr + .020, ry, 1], [rr + .014, ry + .016, 1], [rr - .004, ry + .020, 1], [rr - .018, ry + .010, .8], [rr - .014, ry - .010, .5]], 48)));
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .2; headB.add(lathe([[.0075, 0, .8], [.0075, .006, 1], [.004, .010, 1], [.0005, .011, 1]], 8).rot(Math.PI / 2, 0, 0).move(Math.cos(a) * rr, Math.sin(a) * rr, ry + .016)); }
  headB.add(lathe([[.092, .160, .3], [.098, .172, 1], [.082, .186, .8], [.050, .196, .2], [.046, .222, .2], [.066, .232, 1], [.070, .240, 1], [.040, .258, .7], [.014, .268, .8], [.012, .280, .6], [.001, .282]], 32));
  { const p = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU; p.push(V3(Math.cos(a) * .038, .318 + Math.sin(a) * .038, 0)); } headB.add(tube(p, .0068, 8, { edge: () => .9, cap: false }).rot(0, .5, 0)); }
  for (const s of [-1, 1]) headB.add(lathe([[.001, 0, 0], [.034, 0, .6], [.038, .008, 1], [.032, .018, 1], [.014, .022, .5], [.012, .034, 1], [.001, .036, 1]], 20).rot(0, 0, -s * Math.PI / 2).move(s * (R - .006), .0, -.01));
  headB.add(lathe([[.060, -.205, .6], [.078, -.190, 1], [.070, -.170, .6], [.040, -.160, 0]], 28)); headB.add(lathe([[.001, -.150], [.042, -.150, .5], [.046, -.138, 1], [.018, -.128, .7], [.012, -.100, .7], [.001, -.098]], 20));                                // collar and burner
  const glass = []; for (let i = 0; i <= 14; i++) { const a = lerp(.001, op, i / 14); glass.push([Math.sin(a) * (R - .004), Math.cos(a) * (R - .004) * .93 + .004]); }
  const glassG = toFwd(lathe(glass.reverse(), 40)).build();
  // --- satchel, strap, blade ---
  { const s = block(.130, .105, .052, { b: .014, cell: .04, rough: .006 }); leather.add(s.clone().rot(.05, 1.28, .10).move(.148, .325, -.020)); leather.add(block(.136, .060, .060, { b: .012, cell: .04, rough: .005 }).rot(.05, 1.28, .10).move(.151, .355, -.020)); bronze.add(block(.018, .024, .010, { b: .003, cell: .1 }).rot(0, 1.28, .10).move(.184, .334, -.010));
    const st = curve([V3(.150, .375, -.030), V3(.130, .47, .062), V3(.060, .575, .098), V3(-.040, .668, .080), V3(-.082, .702, .010), V3(-.050, .66, -.082), V3(.050, .55, -.108), V3(.130, .42, -.075), V3(.150, .375, -.030)], 44); leather.add(tube(st, (t, a) => .0068 + .0075 * Math.abs(Math.cos(a)), 8, { cap: false })); }
  { const b = new G(), L = .36, n = 9; for (let i = 0; i <= n; i++) { const t = i / n, w = .026 * (1 - .15 * t) * (t > .8 ? 1 - Math.pow((t - .8) / .2, 1.6) * .96 : 1), c = .010 * t * t * 2; for (const [x, z, e] of [[-w + c, 0, 1], [c * .8 - .002, .0062, .1], [w * .8 + c, .001, .1], [c * .8 - .002, -.0062, .1]]) b.vert(x, -t * L - .02, z, e); } for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, d = i * 4 + (k + 1) % 4; b.quad(a, a + 4, d + 4, d); } b.normals();
    b.add(block(.074, .016, .020, { b: .005, cell: .05 }).move(0, -.018, 0)); b.add(lathe([[.001, -.012], [.010, -.012, .3], [.011, .05, .3], [.009, .07], [.014, .078, 1], [.012, .092, 1], [.001, .096]], 12)); bronze.add(b.rot(.62, .9, .0).move(-.166, .325, .092)); }
  const M = { clay: makeMat('clay', { bake: 'uni' }), brass: makeMat('brass', { bake: 'uni', side: THREE.DoubleSide }), leather: makeMat('leather', { bake: 'uni' }), bronze: makeMat('brass', { bake: 'uni', side: THREE.DoubleSide }), cape: makeMat('cloth', { bake: 'uni', side: THREE.DoubleSide, defines: { CLOTH_STRIPE: '0.' } }) };
  const head = new THREE.Group(); head.position.copy(HEAD); const body = new THREE.Group(); root.add(body); body.add(head);
  const mk = (g, m, p) => { const o = new THREE.Mesh(g.build(), m); o.userData.cast = true; p.add(o); return o; };
  mk(clay, M.clay, body); mk(brass, M.brass, body); mk(leather, M.leather, body); mk(bronze, M.bronze, body); mk(headB, M.brass, head).userData.noLantern = true;
  const glassM = makeGlass(glassG);
  return { root, body, head, glass: glassM, M, cape: new Cape(M.cape), setBake(b) { for (const k in M) M[k].uniforms.uObjBake.value.set(...b); } };
}
// Verlet cape, pinned round the shoulders, colliding with the body
class Cape {
  constructor(mat) {
    const W = this.W = 15, H = this.H = 13; this.p = new Float32Array(W * H * 3); this.q = new Float32Array(W * H * 3); this.first = true;
    const g = this.geo = new THREE.BufferGeometry(), col = new Float32Array(W * H * 4), uv = new Float32Array(W * H * 2), idx = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, hem = j === H - 1 ? 1 : 0, r = hash3(i, j, 5) * .012; const c = hem ? [.20, .12, .16] : [.024 + r, .024 + r, .098 + r * 2]; col.set([...c, 0], k * 4); uv.set([i / (W - 1) * .9, j / (H - 1) * .62], k * 2); if (i < W - 1 && j < H - 1) { if (j === H - 2 && hash3(i, 3, 9) < .34) continue; idx.push(k, k + W, k + W + 1, k, k + W + 1, k + 1); } }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(W * H * 3), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.userData.cast = true;
    this.rest = (i, j, out) => { const a = lerp(-1.95, 1.95, i / (W - 1)), t = j / (H - 1), r = lerp(.105, .300, Math.pow(t, .85)); return out.set(Math.sin(a) * r * 1.08, .712 - t * .545 - .035 * Math.abs(Math.sin(a)) * (1 - t), -Math.cos(a) * r * lerp(.82, 1.0, t)); };
  }
  step(dt, m, time) {
    const { W, H, p, q } = this, v = V3(), w = U.uWind.value; this.inv = this.inv || new THREE.Matrix4(); this.inv.copy(m).invert();
    if (this.first) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { this.rest(i, j, v).applyMatrix4(m); const k = (j * W + i) * 3; p.set([v.x, v.y, v.z], k); q.set([v.x, v.y, v.z], k); } this.first = false; const a = V3(), b = V3(); this.dx = []; this.dy = []; for (let j = 0; j < H; j++) { this.rest(3, j, a); this.rest(4, j, b); this.dx.push(a.distanceTo(b)); if (j < H - 1) { this.rest(7, j, a); this.rest(7, j + 1, b); this.dy.push(a.distanceTo(b)); } } }
    for (let j = 1; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 3, x = p[k], z = p[k + 2], s = x * w.x + z * w.y, g = (.55 + .3 * Math.sin(s * .32 - time * 1.05) + .22 * Math.sin(s * .11 - time * .47 + 1.7) + .3 * Math.sin(s * 5 - time * 5.2 + j * .5)) * w.z * (j / H); const ax = w.x * g * 4.2, az = w.y * g * 4.2, ay = -7.5 + g * .9; const f = .965; for (const [e, a] of [[0, ax], [1, ay], [2, az]]) { const c = p[k + e]; p[k + e] = c + (c - q[k + e]) * f + a * dt * dt; q[k + e] = c; } }
    for (let i = 0; i < W; i++) { this.rest(i, 0, v).applyMatrix4(m); p.set([v.x, v.y, v.z], i * 3); }
    const link = (a, b, L, k) => { const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.hypot(dx, dy, dz) || 1e-6, wa = a < W * 3 ? 0 : 1, wb = b < W * 3 ? 0 : 1, s = (d - L) / d * k / Math.max(1, wa + wb); p[a] += dx * s * wa; p[a + 1] += dy * s * wa; p[a + 2] += dz * s * wa; p[b] -= dx * s * wb; p[b + 1] -= dy * s * wb; p[b + 2] -= dz * s * wb; };
    for (let it = 0; it < 6; it++) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 3; if (j < H - 1) link(k, k + W * 3, this.dy[j], 1); if (i < W - 1) link(k, k + 3, this.dx[j], .8); if (i < W - 2) link(k, k + 6, this.dx[j] * 1.96, .25); if (j < H - 2) link(k, k + W * 6, this.dy[j] * 2, .3); }
      for (let j = 1; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 3; v.set(p[k], p[k + 1], p[k + 2]).applyMatrix4(this.inv); const r = v.y > .28 ? .142 : .125, d = Math.hypot(v.x * .92, v.z); if (d < r && v.y < .72) { const s = r / Math.max(d, .001); v.x *= s; v.z *= s; } if (v.y < .02) v.y = .02; if (v.z > .05 && Math.abs(v.x) < .16) v.z = .05; v.applyMatrix4(m); p[k] = v.x; p[k + 1] = v.y; p[k + 2] = v.z; } }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals();
  }
}
