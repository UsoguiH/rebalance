/* Draws a family tree in the style of assets/tree.png, sized to the family.
   Every number marked "measured" was taken from that picture (984x1598 px,
   ~160 medallions) by tools/detect.py and tools/measure notes in the README. */
window.TreeGen = (() => {
  "use strict";

  // ---- measured from the reference picture ----
  // canopy half-width / canopy height, from top (t=0) to bottom (t=1)
  const CANOPY = [[0, 0], [0.016, 0.089], [0.06, 0.171], [0.103, 0.234], [0.147, 0.277], [0.19, 0.324],
    [0.234, 0.36], [0.277, 0.395], [0.32, 0.424], [0.364, 0.445], [0.408, 0.455], [0.451, 0.467],
    [0.516, 0.486], [0.58, 0.492], [0.625, 0.495], [0.668, 0.489], [0.712, 0.478], [0.755, 0.47],
    [0.8, 0.455], [0.842, 0.426], [0.886, 0.375], [0.929, 0.32], [0.973, 0.213], [1, 0.11]];
  // trunk half-width / trunk width, by height above the ground in trunk widths
  const TRUNK = [[0, 1.85], [0.1, 1.56], [0.3, 1.12], [0.5, 0.9], [0.7, 0.77], [0.9, 0.68], [1.1, 0.62],
    [1.3, 0.58], [1.5, 0.55], [2.0, 0.51], [2.5, 0.5], [99, 0.5]];
  const AREA_PER_PERSON = 3950;      // canopy px² per medallion (608k px² / 160 in the picture)
  const TRUNK_K = 7.7;               // trunk width = 7.7·√people (100 px at 160)
  const GENS = [                     // medallion fill + outline, by generation
    { fill: "#fcb37f", rim: "#3e1504", label: "الجيل الأول" },
    { fill: "#fdda6e", rim: "#3e2005", label: "الجيل الثاني" },
    { fill: "#a5eb6a", rim: "#1f3a0a", label: "الجيل الثالث" },
    { fill: "#73d18c", rim: "#0f2509", label: "الجيل الرابع" },
    { fill: "#cdeeb0", rim: "#2b4a14", label: "الجيل الخامس" },
    { fill: "#fcfcfc", rim: "#3e3f1c", label: "الجيل السادس وما بعده" },
  ];
  const LEAF_WARM = ["#77cc35", "#6cc50f", "#8dda56", "#a8eb71"];
  const LEAF_COOL = ["#70d38a", "#53c470"];
  const BARK = { fill: "#6b380c", edge: "#3e1e04", light: "#8a623b", mid: "#7e4a1b", dark: "#572e0a" };
  const BEAD_R = [15.5, 13.2, 12];   // depth 1, 2, 3+ (measured: 15-17 near trunk, ~12 elsewhere)
  const GAP = 10;                    // space between medallions (measured nn distance 35 px)

  // ---- small helpers ----
  const lerpTable = (tab, v) => {
    if (v <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i++) {
      if (v <= tab[i][0]) { const [a, fa] = tab[i - 1], [b, fb] = tab[i]; return fa + (fb - fa) * (v - a) / (b - a); }
    }
    return tab[tab.length - 1][1];
  };
  function rng(seed) {               // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const f1 = (v) => Math.round(v * 10) / 10;
  const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

  class Grid {
    constructor(cell) { this.cell = cell; this.m = new Map(); }
    key(x, y) { return (Math.floor(x / this.cell) * 73856093) ^ (Math.floor(y / this.cell) * 19349663); }
    add(x, y, v) { const k = this.key(x, y); let a = this.m.get(k); if (!a) this.m.set(k, (a = [])); a.push(v); }
    near(x, y, out = []) {
      out.length = 0;
      const cx = Math.floor(x / this.cell), cy = Math.floor(y / this.cell);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const a = this.m.get(((cx + i) * 73856093) ^ ((cy + j) * 19349663)); if (a) for (const v of a) out.push(v);
      }
      return out;
    }
  }

  /**
   * model: { rootId, people: {id: {father, ...}}, plaqueCount }
   * returns { svg, nodes: Map(id -> {x,y,r,depth,gen}), edges: Map(id -> pathD), view: {x,y,w,h}, plaques: [...] }
   */
  function build(model) {
    const { people, rootId } = model;
    // ---- structure ----
    const kids = new Map();
    for (const id in people) { const f = people[id].father; if (f != null && people[f]) { if (!kids.has(f)) kids.set(f, []); kids.get(f).push(id); } }
    const order = [], depth = new Map([[rootId, 0]]);
    for (let q = [rootId], i = 0; i < q.length; i++) {
      const id = q[i]; order.push(id);
      for (const c of kids.get(id) || []) { depth.set(c, depth.get(id) + 1); q.push(c); }
    }
    const weight = new Map();
    for (let i = order.length - 1; i >= 0; i--) {
      const id = order[i]; let w = 1; for (const c of kids.get(id) || []) w += weight.get(c); weight.set(id, w);
    }
    const N = order.length - 1;                       // medallions (root sits on the trunk plaque)
    const R = rng(1234567 + N * 7919);

    // ---- canopy size ----
    const asp = Math.min(1.25, 1 + 0.06 * Math.max(0, Math.log2(Math.max(N, 1) / 160)));
    const UNIT_AREA = 0.78;
    const S = Math.sqrt(Math.max(N, 30) * AREA_PER_PERSON / (asp * UNIT_AREA));
    const Hc = S * asp;
    const hwAt = (y) => { const t = y / Hc; return t < 0 || t > 1 ? -1 : lerpTable(CANOPY, t) * S; };
    const inside = (x, y, m = 0) => { const h = hwAt(y); return h >= 0 && Math.abs(x) <= h - m && y >= m * 0.6; };
    const trunkW = Math.max(56, TRUNK_K * Math.sqrt(Math.max(N, 30)));
    const O = { x: 0, y: Hc * 0.955 };                // where the limbs leave the trunk

    // ---- polar fill: angle spans by family weight, area-corrected ----
    const A = 1.62, STEPS = 720;
    const dist = new Float64Array(STEPS + 1), cdf = new Float64Array(STEPS + 1);
    for (let k = 0; k <= STEPS; k++) {
      const th = -A + 2 * A * k / STEPS, dx = Math.sin(th), dy = -Math.cos(th);
      let r = 0, step = S * 0.02;
      while (r < Hc * 1.6 && inside(O.x + dx * (r + step), O.y + dy * (r + step))) r += step;
      for (let b = 0; b < 8; b++) { step /= 2; if (inside(O.x + dx * (r + step), O.y + dy * (r + step))) r += step; }
      dist[k] = r;
      if (k) cdf[k] = cdf[k - 1] + (dist[k] ** 2 + dist[k - 1] ** 2) / 2;
    }
    for (let k = 0; k <= STEPS; k++) cdf[k] /= cdf[STEPS];
    const angleOf = (u) => { let lo = 0, hi = STEPS; while (hi - lo > 1) { const m = (lo + hi) >> 1; cdf[m] < u ? (lo = m) : (hi = m); }
      const f = (u - cdf[lo]) / ((cdf[hi] - cdf[lo]) || 1); return -A + 2 * A * (lo + f) / STEPS; };
    const distAt = (th) => dist[Math.max(0, Math.min(STEPS, Math.round((th + A) / (2 * A) * STEPS)))];

    const span = new Map([[rootId, [0, 1]]]);
    for (const id of order) {
      const [a, b] = span.get(id), ch = kids.get(id) || []; let acc = a;
      const tot = ch.reduce((s, c) => s + weight.get(c), 0);
      for (const c of ch) { const w = (b - a) * weight.get(c) / tot; span.set(c, [acc, acc + w]); acc += w; }
    }

    // ---- medallion targets ----
    // Polar treemap: each person owns a wedge of canopy from its parent outwards.
    // It keeps an inner band worth 1/weight of that area and hands the rest to its
    // children, so every family branch fills its share evenly (no rings by generation).
    const nodes = new Map();
    const r0 = 0.09, MARGIN = 34;
    // Each lineage is spread evenly from its father out to the canopy edge:
    // a child sits 1/height of the remaining way out (height = generations below the father).
    const height = new Map();
    for (let i = order.length - 1; i >= 0; i--) {
      const id = order[i]; let h = 0; for (const c of kids.get(id) || []) h = Math.max(h, height.get(c) + 1); height.set(id, h);
    }
    const rhoOf = new Map([[rootId, r0]]);
    for (const id of order) {
      const rp = rhoOf.get(id), hp = Math.max(1, height.get(id));
      for (const c of kids.get(id) || []) {
        const step = (1 - rp) / hp;
        const leafy = !(kids.get(c) || []).length;
        rhoOf.set(c, id === rootId ? r0 + (1 - r0) * 0.6 / hp + R() * 0.02 : rp + step * (leafy ? 0.75 + R() * 0.3 : 0.9 + R() * 0.15));
      }
      if (id === rootId) continue;
      const [a, b] = span.get(id), d = depth.get(id);
      const th = angleOf(a + (b - a) * (0.35 + R() * 0.3));
      const rho = Math.min(1, rhoOf.get(id));
      const len = rho * Math.max(10, distAt(th) - MARGIN);
      const x = O.x + Math.sin(th) * len, y = O.y - Math.cos(th) * len;
      nodes.set(id, { id, x, y, tx: x, ty: y, r: BEAD_R[Math.min(d - 1, 2)], depth: d, gen: Math.min(d - 1, GENS.length - 1) });
    }

    // ---- relax so medallions never overlap and stay inside the canopy ----
    const list = [...nodes.values()];
    const buf = [];
    for (let it = 0; it < 90; it++) {
      const g = new Grid(2 * 16 + GAP);
      for (const n of list) g.add(n.x, n.y, n);
      for (const n of list) {
        for (const m of g.near(n.x, n.y, buf)) {
          if (m === n || m.id < n.id) continue;
          let dx = m.x - n.x, dy = m.y - n.y; const dd = Math.hypot(dx, dy), want = n.r + m.r + GAP;
          if (dd < want) {
            if (dd < 1e-6) { dx = R() - 0.5; dy = R() - 0.5; }
            const [ux, uy] = norm(dx, dy), push = (want - dd) / 2;
            n.x -= ux * push; n.y -= uy * push; m.x += ux * push; m.y += uy * push;
          }
        }
      }
      const k = it < 60 ? 0.05 : 0.01;
      for (const n of list) {
        n.x += (n.tx - n.x) * k; n.y += (n.ty - n.y) * k;
        for (let s = 0; s < 12 && !inside(n.x, n.y, n.r + 20); s++) { n.x += (O.x - n.x) * 0.06; n.y += (O.y - 40 - n.y) * 0.06; }
        if (n.y > O.y - 12) n.y = O.y - 12;
      }
    }

    // ---- branches ----
    // A parent's children are reached through forking stems: the group splits in two
    // (by family weight), each half splits again, ... so limbs divide like a real tree.
    const wFor = (w) => 3 + 3 * Math.pow(w, 0.6);
    const wOf = (id) => wFor(weight.get(id));
    const dirIn = new Map([[rootId, [0, -1]]]);
    const edges = new Map();               // child id -> {pts (all segments), trail: [curve d...]}
    let branchD = "", lightD = "";
    const samples = new Grid(48);
    const rootKids = kids.get(rootId) || [], segList = [];

    function seg(S, dS, E, wa, wb, keep) {
      const vx = E[0] - S[0], vy = E[1] - S[1], L = Math.hypot(vx, vy) || 1, u = [vx / L, vy / L];
      const d0 = norm(dS[0] * keep + u[0] * (1 - keep), dS[1] * keep + u[1] * (1 - keep));
      const c1 = [S[0] + d0[0] * L * 0.42, S[1] + d0[1] * L * 0.42];
      const bend = (R() - 0.5) * 0.3;
      const d1 = norm(u[0] * 0.8 + d0[0] * 0.2 - u[1] * bend, u[1] * 0.8 + d0[1] * 0.2 + u[0] * bend);
      const c2 = [E[0] - d1[0] * L * 0.3, E[1] - d1[1] * L * 0.3];
      const pts = [], SEG = Math.max(5, Math.min(16, Math.round(L / 12)));
      for (let k = 0; k <= SEG; k++) {
        const t = k / SEG, mt = 1 - t;
        pts.push([mt * mt * mt * S[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t * t * t * E[0],
          mt * mt * mt * S[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t * t * t * E[1], (wa + (wb - wa) * t) / 2]);
      }
      const left = [], right = [];
      for (let k = 0; k < pts.length; k++) {
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
        const [nx, ny] = norm(-(b[1] - a[1]), b[0] - a[0]), [x, y, h] = pts[k];
        left.push(`${f1(x + nx * h)} ${f1(y + ny * h)}`); right.push(`${f1(x - nx * h)} ${f1(y - ny * h)}`);
        samples.add(x, y, { x, y, h });
      }
      // round the joint so forks look grown, not glued
      branchD += `M${left.join("L")}L${right.reverse().join("L")}Z` +
        `M${f1(S[0] - wa / 2)} ${f1(S[1])}a${f1(wa / 2)} ${f1(wa / 2)} 0 1 0 ${f1(wa)} 0a${f1(wa / 2)} ${f1(wa / 2)} 0 1 0 ${f1(-wa)} 0Z`;
      if (wa > 8) {
        const o = wa * 0.17, [nx, ny] = norm(-(c1[1] - S[1]), c1[0] - S[0]);
        lightD += `M${f1(S[0] + nx * o)} ${f1(S[1] + ny * o)}C${f1(c1[0] + nx * o)} ${f1(c1[1] + ny * o)} ${f1(c2[0] + nx * o * 0.7)} ${f1(c2[1] + ny * o * 0.7)} ${f1(E[0] + nx * o * 0.5)} ${f1(E[1] + ny * o * 0.5)}`;
      }
      segList.push(pts);
      return { pts, d: `M${f1(S[0])} ${f1(S[1])}C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(E[0])} ${f1(E[1])}`,
        dir: norm(E[0] - c2[0], E[1] - c2[1]) };
    }
    function grow(S, dS, group, trail, wa, keep) {
      if (group.length === 1) {
        const c = group[0], C = nodes.get(c);
        const sg = seg(S, dS, [C.x, C.y], wa, Math.max(2.2, wOf(c) * 0.85), keep);
        dirIn.set(c, sg.dir);
        const all = [...trail, sg];
        edges.set(c, { pts: all.flatMap((t) => t.pts), trail: all.map((t) => t.d), w: wOf(c) });
        return;
      }
      let tot = 0, gx = 0, gy = 0, minD = Infinity;
      for (const c of group) { const n = nodes.get(c), w = weight.get(c); tot += w; gx += n.x * w; gy += n.y * w; minD = Math.min(minD, Math.hypot(n.x - S[0], n.y - S[1])); }
      gx /= tot; gy /= tot;
      const toG = Math.hypot(gx - S[0], gy - S[1]) || 1;
      const f = Math.min(0.5, (0.8 * minD) / toG);
      const F = [S[0] + (gx - S[0]) * f, S[1] + (gy - S[1]) * f];
      const wg = wFor(tot);
      const sg = seg(S, dS, F, wa, wg * 0.96, keep);
      // split where the family weight is halved
      let acc = 0, cut = 1;
      for (let i = 0; i < group.length - 1; i++) { acc += weight.get(group[i]); cut = i + 1; if (acc >= tot / 2) break; }
      for (const half of [group.slice(0, cut), group.slice(cut)]) {
        const hw = half.reduce((s2, c) => s2 + weight.get(c), 0);
        grow(F, sg.dir, half, [...trail, sg], Math.min(wg, wFor(hw) * 1.02), 0.55);
      }
    }
    // limbs rise out of the trunk side by side, then each person forks to their children
    rootKids.forEach((c, i) => {
      const slot = (i + 0.5) / rootKids.length - 0.5;
      const S = [O.x + slot * trunkW * 0.7, O.y + trunkW * 0.9];
      grow(S, norm(slot * 0.4, -1), [c], [], Math.min(trunkW * 0.55, wOf(c) * 1.25), 0.85);
    });
    for (const id of order) {
      if (id === rootId) continue;
      const ch = kids.get(id) || [];
      if (ch.length) { const P = nodes.get(id); grow([P.x, P.y], dirIn.get(id), ch, [], wFor(weight.get(id) - 1), 0.75); }
    }

    // ---- leaves ----
    const beadGrid = new Grid(48);
    for (const n of list) beadGrid.add(n.x, n.y, n);
    const leafPaths = {}; let twigD = "";
    const leafSpots = [];
    const addLeaf = (x, y, ang, L, W, color) => {
      leafSpots.push([x + Math.sin(ang) * L * 0.5, y - Math.cos(ang) * L * 0.5]);
      // almond leaf, base at (x,y), pointing along ang (radians, 0 = up)
      const s = Math.sin(ang), c = -Math.cos(ang), px = -c, py = s;   // along (s,c), across (px,py)
      const P = (a, b) => `${f1(x + s * a * L + px * b * W)} ${f1(y + c * a * L + py * b * W)}`;
      leafPaths[color] = (leafPaths[color] || "") + `M${P(0, 0)}C${P(0.25, 0.55)} ${P(0.75, 0.5)} ${P(1, 0)}C${P(0.75, -0.5)} ${P(0.25, -0.55)} ${P(0, 0)}Z`;
    };
    const pickColor = (x) => {
      const cool = 0.12 + 0.4 * Math.max(0, Math.min(1, -x / (S * 0.5)));
      if (R() < cool) return LEAF_COOL[(R() * LEAF_COOL.length) | 0];
      const r = R(); return LEAF_WARM[r < 0.36 ? 0 : r < 0.66 ? 1 : r < 0.86 ? 2 : 3];
    };
    const nearestSample = (x, y, maxD) => {
      let best = null, bd = maxD;
      for (const v of samples.near(x, y, buf)) { const d = Math.hypot(v.x - x, v.y - y) - v.h; if (d < bd) { bd = d; best = v; } }
      return best;
    };
    const blocked = (x, y, pad) => {
      for (const n of beadGrid.near(x, y, buf)) if (Math.hypot(n.x - x, n.y - y) < n.r + pad) return true;
      for (const v of samples.near(x, y, buf)) if (Math.hypot(v.x - x, v.y - y) < v.h + 3) return true;
      return false;
    };
    const twig = (v, x, y) => {
      const [ux, uy] = norm(x - v.x, y - v.y);
      twigD += `M${f1(v.x + ux * v.h * 0.6)} ${f1(v.y + uy * v.h * 0.6)}L${f1(x)} ${f1(y)}`;
    };

    const okSpot = (x, y, pad) => inside(x, y, 8) && !blocked(x, y, pad);
    // 1) leafy side-twigs along every branch, alternating sides (like the picture)
    for (const pts of segList) {
      let side = R() < 0.5 ? 1 : -1, run = 10 + R() * 14;
      for (let s = 1; s < pts.length; s++) {
        const [x0, y0] = pts[s - 1], [x1, y1, h] = pts[s];
        run -= Math.hypot(x1 - x0, y1 - y0); if (run > 0) continue;
        run = 24 + R() * 16; side = -side;
        const [tx, ty] = norm(x1 - x0, y1 - y0);
        const a = Math.atan2(tx, -ty) + side * (0.6 + R() * 0.35);
        const len = 18 + R() * 20, ex = x1 + Math.sin(a) * (h + len), ey = y1 - Math.cos(a) * (h + len);
        if (!okSpot(ex, ey, 10)) continue;
        twigD += `M${f1(x1 + Math.sin(a) * h * 0.5)} ${f1(y1 - Math.cos(a) * h * 0.5)}Q${f1((x1 + ex) / 2 + tx * 4)} ${f1((y1 + ey) / 2 + ty * 4)} ${f1(ex)} ${f1(ey)}`;
        addLeaf(ex, ey, a + (R() - 0.5) * 0.3, 29 + R() * 6, 16 + R() * 2.5, pickColor(ex));
        // a pair of leaves halfway along the twig
        const mx = (x1 + ex) / 2, my = (y1 + ey) / 2;
        for (const k of [-1, 1]) if (R() < 0.8 && okSpot(mx + Math.cos(a) * k * 9, my + Math.sin(a) * k * 9, 9))
          addLeaf(mx, my, a + k * (0.75 + R() * 0.3), 25 + R() * 5, 14.5 + R() * 2, pickColor(mx));
      }
    }
    // 2) fill whatever is still bare with leaves on short twigs (Poisson-disk spacing)
    const LR = 19, pts = [], pg = new Grid(LR);
    for (const sv of leafSpots) pg.add(sv[0], sv[1], sv);
    const tryAdd = (x, y) => {
      if (!inside(x, y, 14)) return false;
      for (const p of pg.near(x, y, buf)) if (Math.hypot(p[0] - x, p[1] - y) < LR) return false;
      const p = [x, y]; pg.add(x, y, p); pts.push(p); return true;
    };
    const active = [];
    for (let s = 0; s < 40; s++) { const x = (R() - 0.5) * S * 0.8, y = Hc * (0.1 + R() * 0.8); if (tryAdd(x, y)) active.push(pts[pts.length - 1]); }
    while (active.length) {
      const i = (R() * active.length) | 0, [ax, ay] = active[i]; let ok = false;
      for (let k = 0; k < 18; k++) {
        const a = R() * Math.PI * 2, d = LR * (1 + R());
        if (tryAdd(ax + Math.cos(a) * d, ay + Math.sin(a) * d)) { active.push(pts[pts.length - 1]); ok = true; }
      }
      if (!ok) active.splice(i, 1);
    }
    for (const [x, y] of pts) {
      if (blocked(x, y, 10)) continue;
      const v = nearestSample(x, y, 40);
      if (!v) continue;                     // a leaf always hangs on a twig
      const ang = Math.atan2(x - v.x, v.y - y) + (R() - 0.5) * 0.6;
      if (!inside(x + Math.sin(ang) * 28, y - Math.cos(ang) * 28, 4)) continue;
      twig(v, x, y);
      addLeaf(x, y, ang, 27 + R() * 6, 15 + R() * 2.5, pickColor(x));
    }
    // rim: a continuous ring of leaves pointing outward
    const ring = [];
    for (let t = 0; t <= 1.0001; t += 0.002) ring.push([lerpTable(CANOPY, t) * S, t * Hc]);
    const outline = [...ring, ...ring.slice().reverse().map(([x, y]) => [-x, y])];
    let acc = 0;
    for (let i = 1; i < outline.length; i++) {
      const [x0, y0] = outline[i - 1], [x1, y1] = outline[i];
      acc += Math.hypot(x1 - x0, y1 - y0);
      if (acc < 15.5) continue; acc = 0;
      if (Math.abs(x1) < trunkW * 0.9 && y1 > Hc * 0.95) continue;
      let [nx, ny] = norm(y1 - y0, -(x1 - x0)); if (nx * x1 < 0 && Math.abs(x1) > 5) { nx = -nx; ny = -ny; }
      if (y1 > Hc * 0.97 && ny < 0) { nx = -nx; ny = -ny; }
      const bx = x1 - nx * 12, by = y1 - ny * 12;
      const ang = Math.atan2(nx, -ny) + (R() - 0.5) * 0.45;
      const v = nearestSample(bx, by, 60);
      if (v) twig(v, bx, by);
      addLeaf(bx, by, ang, 31 + R() * 5, 15.5 + R() * 2, pickColor(bx));
    }

    // ---- trunk ----
    const plaqueCount = Math.max(4, model.plaqueCount || 4);
    const pitch = trunkW * 0.55, pH = trunkW * 0.25;
    const yB = O.y + trunkW * 0.29 + plaqueCount * pitch + trunkW * 0.06 + trunkW * 0.55;
    const trunkHW = (y) => lerpTable(TRUNK, (yB - y) / trunkW) * trunkW;
    const tTop = O.y - trunkW * 0.15, tl = [], tr = [];
    for (let y = tTop; y <= yB; y += Math.max(2, trunkW * 0.04)) { const h = trunkHW(y); tl.push(`${f1(-h)} ${f1(y)}`); tr.push(`${f1(h)} ${f1(y)}`); }
    tl.push(`${f1(-trunkHW(yB))} ${f1(yB)}`); tr.push(`${f1(trunkHW(yB))} ${f1(yB)}`);
    const trunkD = `M${tl.join("L")}L${tr.reverse().join("L")}Z`;
    let grainD = "", grainLightD = "";
    const lines = Math.round(trunkW / 6);
    for (let i = 0; i < lines; i++) {
      const f = -0.95 + 1.9 * (i + R() * 0.6) / lines, ph = R() * 6, amp = 0.012 + R() * 0.02;
      let d = "";
      for (let y = tTop; y <= yB; y += 6) {
        const h = trunkHW(y), x = (f + Math.sin(y / (trunkW * 0.35) + ph) * amp) * h;
        d += (d ? "L" : "M") + `${f1(x)} ${f1(y)}`;
      }
      if (i % 3 === 1) grainLightD += d; else grainD += d;
    }
    const plaques = [];
    for (let i = 0; i < plaqueCount; i++) {
      const y = O.y + trunkW * 0.29 + i * pitch, cy = y + pH / 2, hw = trunkHW(cy) * 0.9;
      const jag = (x, yy, k) => `${f1(x)} ${f1(yy + (R() - 0.5) * k)}`;
      const d = `M${jag(-hw + pH * 0.25, y, 1)}L${jag(hw - pH * 0.3, y, 1)}L${f1(hw + pH * 0.12)} ${f1(y + pH * 0.35)}L${f1(hw - pH * 0.08)} ${f1(cy)}L${f1(hw + pH * 0.15)} ${f1(y + pH * 0.7)}` +
        `L${jag(hw - pH * 0.25, y + pH, 1)}L${jag(-hw + pH * 0.3, y + pH, 1)}L${f1(-hw - pH * 0.12)} ${f1(y + pH * 0.62)}L${f1(-hw + pH * 0.06)} ${f1(cy)}L${f1(-hw - pH * 0.1)} ${f1(y + pH * 0.25)}Z`;
      plaques.push({ index: i, x: -hw, y, w: hw * 2, h: pH, d });
    }

    // ---- assemble SVG (static layers) ----
    const view = { x: -S * 0.56, y: -S * 0.04, w: S * 1.12, h: yB + S * 0.06 };
    let svg = `<defs>
      <linearGradient id="tg-bark" x1="${f1(-trunkHW(yB))}" x2="${f1(trunkHW(yB))}" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="${BARK.edge}"/><stop offset=".3" stop-color="${BARK.fill}"/><stop offset=".5" stop-color="${BARK.mid}"/>
        <stop offset=".72" stop-color="${BARK.fill}"/><stop offset="1" stop-color="${BARK.edge}"/></linearGradient>
      <radialGradient id="tg-glow"><stop offset="0" stop-color="#fff4a8" stop-opacity=".75"/><stop offset="1" stop-color="#fff4a8" stop-opacity="0"/></radialGradient>
      <clipPath id="tg-trunk"><path d="${trunkD}"/></clipPath></defs>`;
    svg += `<ellipse cx="${f1(-S * 0.3)}" cy="${f1(Hc * 0.6)}" rx="${f1(S * 0.2)}" ry="${f1(Hc * 0.17)}" fill="url(#tg-glow)"/>`;
    svg += `<ellipse cx="${f1(S * 0.18)}" cy="${f1(Hc * 0.7)}" rx="${f1(S * 0.12)}" ry="${f1(Hc * 0.1)}" fill="url(#tg-glow)" opacity=".7"/>`;
    svg += `<path d="${twigD}" stroke="${BARK.fill}" stroke-width="1.9" stroke-linecap="round" fill="none"/>`;
    for (const c in leafPaths) svg += `<path d="${leafPaths[c]}" fill="${c}"/>`;
    svg += `<path d="${trunkD}" fill="url(#tg-bark)"/>`;
    svg += `<g clip-path="url(#tg-trunk)"><path d="${grainD}" stroke="${BARK.edge}" stroke-opacity=".35" stroke-width="1.3" fill="none"/>` +
      `<path d="${grainLightD}" stroke="${BARK.light}" stroke-opacity=".45" stroke-width="1.1" fill="none"/></g>`;
    svg += `<path d="${branchD}" fill="${BARK.fill}" stroke="${BARK.dark}" stroke-width=".6" stroke-linejoin="round"/>`;
    svg += `<path d="${lightD}" stroke="${BARK.light}" stroke-opacity=".5" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    for (const p of plaques) svg += `<path d="${p.d}" fill="#fdfdfb" stroke="#e4e0d8" stroke-width=".8"/>`;

    return { svg, nodes, edges, plaques, view, gens: GENS, size: { S, Hc, trunkW, yB } };
  }

  return { build, GENS };
})();
