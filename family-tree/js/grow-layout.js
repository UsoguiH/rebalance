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
  const T = TreeParts.BEAD_TONES;    // medallion fill + outline by generation (measured)
  const GENS = [
    { ...T.orange, rim: T.orange.ring, label: "الجيل الأول" },
    { ...T.yellow, rim: T.yellow.ring, label: "الجيل الثاني" },
    { ...T.green, rim: T.green.ring, label: "الجيل الثالث" },
    { ...T.teal, rim: T.teal.ring, label: "الجيل الرابع" },
    { ...T.white, rim: T.white.ring, label: "الجيل الخامس وما بعده" },
  ];
  const BARK = { fill: TreeParts.BRANCH.fill, edge: "#3e1e04", light: TreeParts.BRANCH.light, mid: "#7e4a1b", dark: TreeParts.BRANCH.edge };
  const BEAD_R = [15.5, TreeParts.BEAD.r, TreeParts.BEAD.r];   // first generation bigger (measured 15-17 near the trunk)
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

    // ---- medallion positions: the family grows like the picture's branches ----
    // A father's biggest line carries on along his branch (bending outward like the measured
    // side limbs: +15-20° per 80 px), other lines fork off at 25-40°, childless children sit on
    // short side branches 45-70 px long. A medallion that would land on another is turned or
    // stretched a little until it fits.
    const nodes = new Map(), buf = [];
    const height = new Map();
    for (let i = order.length - 1; i >= 0; i--) { const id = order[i]; let h = 0; for (const c of kids.get(id) || []) h = Math.max(h, height.get(c) + 1); height.set(id, h); }
    const rayLen = (x, y, a) => { let r = 0; const dx = Math.sin(a), dy = -Math.cos(a); while (r < Hc * 1.5 && inside(x + dx * (r + 6), y + dy * (r + 6), 26)) r += 6; return r; };
    const placed = new Grid(48);
    const overlap = (x, y, r) => { let worst = 0; for (const n of placed.near(x, y, buf)) worst = Math.max(worst, n.r + r + GAP - Math.hypot(n.x - x, n.y - y)); return worst; };
    const heading = new Map();
    const put = (id, x, y, h) => {
      const d = depth.get(id), n = { id, x, y, tx: x, ty: y, r: BEAD_R[Math.min(d - 1, 2)], depth: d, gen: Math.min(d - 1, GENS.length - 1) };
      nodes.set(id, n); placed.add(x, y, n); heading.set(id, h);
    };
    const place = (id, x0, y0, a0, L0) => {
      const r = BEAD_R[Math.min(depth.get(id) - 1, 2)]; let best = null, bs = Infinity;
      for (const da of [0, 0.12, -0.12, 0.25, -0.25, 0.4, -0.4, 0.6, -0.6, 0.85, -0.85, 1.1, -1.1])
        for (const k of [1, 0.8, 1.25, 0.65, 1.55]) {
          const a2 = a0 + da, L = L0 * k, x = x0 + Math.sin(a2) * L, y = y0 - Math.cos(a2) * L;
          if (!inside(x, y, r + 16) || y > O.y - 14) continue;
          const sc = overlap(x, y, r) * 12 + Math.abs(da) * 14 + Math.abs(1 - k) * 8;
          if (sc < bs) { bs = sc; best = [x, y, a2]; }
        }
      if (!best) best = [x0 + Math.sin(a0) * 30, y0 - Math.cos(a0) * 30, a0];
      put(id, best[0], best[1], best[2]);
    };
    const growLen = (x, y, a, id) => Math.max(38, Math.min(260 * Math.max(1, S / 900), rayLen(x, y, a) / (height.get(id) + 0.75)));
    // limbs leave the trunk nearly upright, spread by family size
    {
      const rk = kids.get(rootId) || [], tot = rk.reduce((s2, c) => s2 + weight.get(c), 0); let acc = 0;
      rk.forEach((c, i) => {
        const u = (acc + weight.get(c) / 2) / tot; acc += weight.get(c);
        const a0 = (u - 0.5) * 1.5, x0 = O.x + ((i + 0.5) / rk.length - 0.5) * trunkW * 0.6, y0 = O.y - 6;
        place(c, x0, y0, a0, Math.min(growLen(x0, y0, a0, c) * 0.55, 90));
      });
    }
    for (const id of order) {
      if (id === rootId) continue;
      const ch = kids.get(id) || []; if (!ch.length) continue;
      const P = nodes.get(id), h = heading.get(id), wP = weight.get(id) - 1;
      const deep = ch.filter((c) => (kids.get(c) || []).length).sort((a2, b2) => weight.get(b2) - weight.get(a2));
      const leafy = ch.filter((c) => !(kids.get(c) || []).length);
      const turn = Math.sign(h) * Math.min(1, Math.abs(h) / 0.7) * 0.3;          // outward bend per 80 px
      // the side with more room gets the first fork
      let side = rayLen(P.x, P.y, h + 0.6) > rayLen(P.x, P.y, h - 0.6) ? 1 : -1;
      deep.forEach((c, i) => {
        if (i === 0) { const L = growLen(P.x, P.y, h, c); place(c, P.x, P.y, Math.max(-1.55, Math.min(1.55, h + turn * L / 80)), L); return; }
        const a2 = h + side * (0.44 + 0.26 * (1 - weight.get(c) / wP)); side = -side;
        place(c, P.x, P.y, a2, growLen(P.x, P.y, a2, c));
      });
      for (const c of leafy) { const a2 = h + side * (0.6 + R() * 0.3); side = -side; place(c, P.x, P.y, a2, 46 + R() * 24); }
    }

    // ---- relax so medallions never overlap and stay inside the canopy ----
    const list = [...nodes.values()];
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

    // ---- branches: geometry first, thickness after ----
    // Medallions are threaded on the branches: the branch arriving at a person carries on
    // through the medallion to that person's children (or ends in a leafy twig).
    const BR = TreeParts.BRANCH;
    const segs = [];                 // {pts:[[x,y]], arc:[], len, next:[], parent, tip, d}
    const endSeg = new Map(), leadsTo = new Map();
    const dirIn = new Map([[rootId, [0, -1]]]);
    const rootKids = kids.get(rootId) || [];
    function seg(S, dS, E, keep, parent, bendAmt = 0.3) {
      const vx = E[0] - S[0], vy = E[1] - S[1], L = Math.hypot(vx, vy) || 1, u = [vx / L, vy / L];
      const d0 = norm(dS[0] * keep + u[0] * (1 - keep), dS[1] * keep + u[1] * (1 - keep));
      const c1 = [S[0] + d0[0] * L * 0.42, S[1] + d0[1] * L * 0.42];
      const bend = (R() - 0.5) * bendAmt;
      const d1 = norm(u[0] * 0.8 + d0[0] * 0.2 - u[1] * bend, u[1] * 0.8 + d0[1] * 0.2 + u[0] * bend);
      const c2 = [E[0] - d1[0] * L * 0.3, E[1] - d1[1] * L * 0.3];
      const n = Math.max(6, Math.round(L / 4)), pts = [], arc = [0];
      for (let k = 0; k <= n; k++) {
        const t = k / n, mt = 1 - t;
        pts.push([mt * mt * mt * S[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t * t * t * E[0],
          mt * mt * mt * S[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t * t * t * E[1]]);
        if (k) arc.push(arc[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      }
      const idx = segs.length;
      segs.push({ pts, arc, len: arc[n], next: [], parent, tip: false,
        d: `M${f1(S[0])} ${f1(S[1])}C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(E[0])} ${f1(E[1])}` });
      if (parent != null) segs[parent].next.push(idx);
      return { idx, dir: norm(E[0] - c2[0], E[1] - c2[1]) };
    }
    function grow(S, dS, group, trail, keep, parent) {
      if (group.length === 1) {
        const c = group[0], C = nodes.get(c);
        const sg = seg(S, dS, [C.x, C.y], keep, parent);
        dirIn.set(c, sg.dir); endSeg.set(c, sg.idx); leadsTo.set(c, [...trail, sg.idx]);
        return;
      }
      // several children: one stem, then split the group in two where the family weight halves
      let tot = 0, gx = 0, gy = 0, minD = Infinity;
      for (const c of group) { const n = nodes.get(c), w = weight.get(c); tot += w; gx += n.x * w; gy += n.y * w; minD = Math.min(minD, Math.hypot(n.x - S[0], n.y - S[1])); }
      gx /= tot; gy /= tot;
      const toG = Math.hypot(gx - S[0], gy - S[1]) || 1, f = Math.min(0.5, (0.8 * minD) / toG);
      const sg = seg(S, dS, [S[0] + (gx - S[0]) * f, S[1] + (gy - S[1]) * f], keep, parent);
      const F = segs[sg.idx].pts[segs[sg.idx].pts.length - 1];
      let acc = 0, cut = 1;
      for (let i = 0; i < group.length - 1; i++) { acc += weight.get(group[i]); cut = i + 1; if (acc >= tot / 2) break; }
      for (const half of [group.slice(0, cut), group.slice(cut)]) grow(F, sg.dir, half, [...trail, sg.idx], 0.55, sg.idx);
    }
    // limbs rise out of the trunk side by side, nearly vertical
    rootKids.forEach((c, i) => {
      const slot = (i + 0.5) / rootKids.length - 0.5;
      grow([O.x + slot * trunkW * 0.7, O.y + trunkW * 0.9], norm(slot * 0.4, -1), [c], [], 0.85, null);
    });
    for (const id of order) {
      if (id === rootId) continue;
      const P = nodes.get(id), ch = kids.get(id) || [];
      if (ch.length) {
        // childless children hang on their own short side branch straight off the father;
        // the others are reached through shared forking stems
        for (const c of ch) {
          const C = nodes.get(c), leafy = !(kids.get(c) || []).length;
          const sg = seg([P.x, P.y], dirIn.get(id), [C.x, C.y], leafy ? 0.35 : 0.6, endSeg.get(id));
          dirIn.set(c, sg.dir); endSeg.set(c, sg.idx); leadsTo.set(c, [sg.idx]);
        }
        continue;
      }
      // childless: the branch runs on past the medallion and ends in a leaf fork
      const d = dirIn.get(id); let ext = 20 + R() * 10;
      while (ext > 14 && !inside(P.x + d[0] * ext, P.y + d[1] * ext, 6)) ext -= 4;
      const sg = seg([P.x, P.y], d, [P.x + d[0] * ext, P.y + d[1] * ext], 0.8, endSeg.get(id), 0.6);
      segs[sg.idx].tip = true; segs[sg.idx].dir = sg.dir;
    }

    const DBG = {};
    // ---- leafy branches without medallions fill the bare canopy (space colonisation) ----
    {
      const beadG = new Grid(48); for (const n of list) beadG.add(n.x, n.y, n);
      const nearBead = (x, y, pad) => { for (const n of beadG.near(x, y, buf)) if (Math.hypot(n.x - x, n.y - y) < n.r + pad) return true; return false; };
      const gGrid = new Grid(100), gn = [];
      const addGN = (n) => { gn.push(n); gGrid.add(n.x, n.y, n); return n; };
      segs.forEach((sg, i) => { if (sg.tip) return; for (let k = 0; k < sg.pts.length; k += 2) if (!nearBead(sg.pts[k][0], sg.pts[k][1], 12)) addGN({ x: sg.pts[k][0], y: sg.pts[k][1], seg: i, kids: [] }); });
      const occupied = (x, y, r) => { for (const n of gGrid.near(x, y, buf)) if (Math.hypot(n.x - x, n.y - y) < r) return true; return false; };
      // attractors: every bare spot of canopy, 26 px apart
      let attr = []; const ag = new Grid(26);
      const tryA = (x, y) => {
        if (!inside(x, y, 26) || occupied(x, y, 44) || !occupied(x, y, 160) || nearBead(x, y, 26) || y > O.y - 20) return false;
        for (const q of ag.near(x, y, buf)) if (Math.hypot(q.x - x, q.y - y) < 26) return false;
        const q = { x, y }; ag.add(x, y, q); attr.push(q); return true;
      };
      for (let y = 10; y < Hc; y += 13) for (let x = -S / 2; x < S / 2; x += 13) tryA(x + (R() - 0.5) * 12, y + (R() - 0.5) * 12);
      DBG.attr0 = attr.length;
      const STEP = 16, farGrid = new Grid(300);
      for (const n of gn) farGrid.add(n.x, n.y, n);
      const nearestGN = (x, y) => {
        let best = null, bd = Infinity;
        for (const n of gGrid.near(x, y, buf)) { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } }
        if (!best) for (const n of farGrid.near(x, y, buf)) { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } }
        return [best, bd];
      };
      for (let it = 0; it < 300 && attr.length; it++) {
        const pull = new Map();
        for (const a of attr) {
          const [best, bd] = nearestGN(a.x, a.y);
          if (!best) { a.dead = true; continue; }
          const v = pull.get(best) || { x: 0, y: 0, n: 0, list: [] };
          v.x += (a.x - best.x) / bd; v.y += (a.y - best.y) / bd; v.n++; v.list.push(a); pull.set(best, v);
        }
        for (const [n, v] of pull) {
          let [dx0, dy0] = norm(v.x, v.y - 0.15 * v.n);          // a slight pull upwards, like the picture
          if (n.parent) { const [px, py] = norm(n.x - n.parent.x, n.y - n.parent.y); [dx0, dy0] = norm(dx0 * 0.45 + px * 0.55, dy0 * 0.45 + py * 0.55); }   // no sharp turns
          let x, y, ok = false;
          for (const turn of [0, 0.45, -0.45, 0.9, -0.9]) {          // steer round medallions
            const c = Math.cos(turn), sn = Math.sin(turn);
            x = n.x + (dx0 * c - dy0 * sn) * STEP; y = n.y + (dx0 * sn + dy0 * c) * STEP;
            if (inside(x, y, 12) && !nearBead(x, y, 7)) { ok = true; break; }
          }
          if (!ok || n.kids.length > 3) {
            for (const a of v.list) if ((a.fail = (a.fail || 0) + 1) > 3) a.dead = true;   // unreachable: give up on it
            continue;
          }
          const c = addGN({ x, y, parent: n, kids: [] }); farGrid.add(x, y, c); n.kids.push(c);
          for (const a of v.list) if (Math.hypot(a.x - x, a.y - y) < 24) a.dead = true;
          for (const a of ag.near(x, y, buf)) if (Math.hypot(a.x - x, a.y - y) < 24) a.dead = true;
        }
        attr = attr.filter((a) => !a.dead);
        DBG.iters = it;
      }
      // turn chains of new nodes into smooth branch segments
      const chaikin = (pts) => {
        for (let r = 0; r < 2; r++) {
          const o = [pts[0]];
          for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
          o.push(pts[pts.length - 1]); pts = o;
        }
        return pts;
      };
      const makeChain = (from, first, parentSeg) => {
        const raw = [[from.x, from.y], [first.x, first.y]]; let cur = first;
        while (cur.kids.length === 1) { cur = cur.kids[0]; raw.push([cur.x, cur.y]); }
        const pts = chaikin(raw), arc = [0];
        for (let k = 1; k < pts.length; k++) arc.push(arc[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
        const idx = segs.length;
        segs.push({ pts, arc, len: arc[arc.length - 1], next: [], parent: parentSeg, tip: false, filler: true, d: "" });
        if (parentSeg != null && segs[parentSeg].filler) segs[parentSeg].next.push(idx);
        if (!cur.kids.length) {
          const a = pts[pts.length - 2], b = pts[pts.length - 1]; segs[idx].tip = true; segs[idx].dir = norm(b[0] - a[0], b[1] - a[1]);
        } else for (const k of cur.kids) makeChain(cur, k, idx);
      };
      for (const n of gn) if (n.seg != null) for (const k of n.kids) makeChain(n, k, n.seg);
      DBG.grown = gn.filter((n) => n.seg == null).length; DBG.left = attr.length;
    }

    // thickness = 6.5 px + 0.047 px per px of branch still to come beyond this point (measured)
    const reach = new Float64Array(segs.length);
    for (let i = segs.length - 1; i >= 0; i--) { let r = 0; for (const j of segs[i].next) r = Math.max(r, segs[j].len + reach[j]); reach[i] = r; }
    const maxW = trunkW * 0.55;
    const widthAt = (i, k) => {
      const sgm = segs[i];
      if (sgm.tip) { const w0 = TreeParts.branchWidth(sgm.len); return w0 + (BR.stem - w0) * (sgm.arc[k] / sgm.len); }
      return Math.min(maxW, TreeParts.branchWidth(reach[i] + sgm.len - sgm.arc[k]));
    };
    let branchD = "", lightD = "";
    const samples = new Grid(48);
    // raw thickness from reach, then mapped so the mix of thin/medium/thick branch length
    // equals the picture's (BRANCH_QUANTILES); order is kept, so thicker stays thicker
    segs.forEach((sgm, i) => { sgm.w = sgm.pts.map((_, k) => widthAt(i, k)); });
    {
      const Q = TreeParts.BRANCH_QUANTILES, all = [];
      segs.forEach((sgm) => { if (!sgm.tip) for (let k = 0; k < sgm.w.length; k++) all.push([sgm.w[k], k ? sgm.arc[k] - sgm.arc[k - 1] : 0, sgm, k]); });
      all.sort((a2, b2) => a2[0] - b2[0]);
      const tot = all.reduce((s2, e) => s2 + e[1], 0) || 1; let acc = 0;
      for (const e of all) {
        acc += e[1]; const q = (acc / tot) * (Q.length - 1), i0 = Math.min(Q.length - 2, Math.floor(q));
        e[2].w[e[3]] = Math.min(maxW, Q[i0] + (Q[i0 + 1] - Q[i0]) * (q - i0));
      }
      // ends past childless medallions: from the branch's width down to a 4.5 px stem
      segs.forEach((sgm) => { if (sgm.tip) { const w0 = sgm.parent != null ? segs[sgm.parent].w[segs[sgm.parent].w.length - 1] : 6.5;
        sgm.w = sgm.arc.map((a2) => w0 + (BR.stem - w0) * (a2 / sgm.len)); } });
    }
    segs.forEach((sgm, i) => {
      const left = [], right = [], pts = sgm.pts;
      for (let k = 0; k < pts.length; k++) {
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
        const [nx, ny] = norm(-(b[1] - a[1]), b[0] - a[0]), h = sgm.w[k] / 2, [x, y] = pts[k];
        void i;
        left.push(`${f1(x + nx * h)} ${f1(y + ny * h)}`); right.push(`${f1(x - nx * h)} ${f1(y - ny * h)}`);
        if (k % 2 === 0) samples.add(x, y, { x, y, h });
      }
      const h0 = sgm.w[0] / 2, [sx, sy] = pts[0];
      branchD += `M${left.join("L")}L${right.reverse().join("L")}Z` +
        `M${f1(sx - h0)} ${f1(sy)}a${f1(h0)} ${f1(h0)} 0 1 0 ${f1(h0 * 2)} 0a${f1(h0)} ${f1(h0)} 0 1 0 ${f1(-h0 * 2)} 0Z`;
      if (sgm.w[0] > 10) {          // soft light streak down big limbs
        let d = "";
        for (let k = 0; k < pts.length; k += 2) {
          const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
          const [nx, ny] = norm(-(b[1] - a[1]), b[0] - a[0]), o = sgm.w[k] * 0.18;
          d += (d ? "L" : "M") + `${f1(pts[k][0] + nx * o)} ${f1(pts[k][1] + ny * o)}`;
        }
        lightD += d;
      }
    });
    DBG.len = { main: 0, filler: 0, tip: 0 }; for (const sg of segs) DBG.len[sg.filler ? 'filler' : sg.tip ? 'tip' : 'main'] += Math.round(sg.len);
    const edges = new Map();
    for (const [c, trail] of leadsTo) edges.set(c, { trail: trail.map((i) => segs[i].d) });

    // ---- leaves: 35 x 19 px, on 4.5 px stems, in forks of 2-3 at twig ends ----
    const beadGrid = new Grid(48);
    for (const n of list) beadGrid.add(n.x, n.y, n);
    const leafPaths = {}; let twigD = "";
    const COOL = TreeParts.LEAF_COLORS.slice(4), WARM = TreeParts.LEAF_COLORS.slice(0, 4);
    const pickFrom = (arr) => { const tot = arr.reduce((s2, c) => s2 + c[1], 0); let r = R() * tot; for (const [c, p] of arr) { if ((r -= p) <= 0) return c; } return arr[0][0]; };
    const pickColor = (x) => (R() < 0.19 + 0.13 * Math.max(-1, Math.min(1, -x / (S * 0.5))) ? pickFrom(COOL) : pickFrom(WARM));
    const LL = TreeParts.LEAF.L, LW = TreeParts.LEAF.W, PROF = TreeParts.LEAF_PROFILE;
    // Leaves never touch: measured gap to the nearest leaf is >= 2 px (median 5 px) in both
    // pictures. Each leaf is tested with its real outline (7 discs along its length).
    const LEAF_GAP = 2.5, DISCS = 7;
    const discR = [];
    for (let j = 0; j < DISCS; j++) { const t = (j + 0.5) / DISCS, f = t * PROF.length - 0.5, i0 = Math.max(0, Math.floor(f)), i1 = Math.min(PROF.length - 1, i0 + 1);
      discR.push({ t, r: (PROF[i0] + (PROF[i1] - PROF[i0]) * Math.max(0, f - i0)) * LW / 2 }); }
    const leafDiscs = (x, y, ang, sc) => discR.map(({ t, r }) => ({ x: x + Math.sin(ang) * LL * sc * t, y: y - Math.cos(ang) * LL * sc * t, r: r * sc, t }));
    const leafGrid = new Grid(40);           // holds discs of placed leaves
    const hitsLeaf = (x, y, r, gap) => { for (const d of leafGrid.near(x, y, buf)) if (Math.hypot(d.x - x, d.y - y) < d.r + r + gap) return true; return false; };
    const leafOk = (discs, rim) => {
      const mid = discs[3], tip = discs[DISCS - 1];
      if (!rim && !(inside(mid.x, mid.y, 4) && inside(tip.x, tip.y, 0))) return false;
      for (const d of discs) {
        if (hitsLeaf(d.x, d.y, d.r, LEAF_GAP)) return false;
        for (const n of beadGrid.near(d.x, d.y, buf)) if (Math.hypot(n.x - d.x, n.y - d.y) < n.r + 1.2 + d.r + 2) return false;
        if (d.t > 0.3) for (const v of samples.near(d.x, d.y, buf)) if (Math.hypot(v.x - d.x, v.y - d.y) < v.h + d.r + 1.5) return false;
      }
      return true;
    };
    const addLeaf = (x, y, ang, rim = false) => {
      const sc = 0.97 + R() * 0.05, discs = leafDiscs(x, y, ang, sc);
      if (!leafOk(discs, rim)) return false;
      const c = pickColor(x);
      leafPaths[c] = (leafPaths[c] || "") + TreeParts.leafD(x, y, ang, sc);
      for (const d of discs) leafGrid.add(d.x, d.y, d);
      return true;
    };
    // a stem may not run underneath another leaf
    const stemClear = (x0, y0, x1, y1) => {
      for (let k = 1; k <= 4; k++) { const t = k / 5; if (hitsLeaf(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 2.2, 0.5)) return false; }
      return true;
    };
    const stem = (x0, y0, x1, y1) => { twigD += `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`; };
    // a twig end: a leaf straight on, and a short stem each side with a leaf
    const fork = (x, y, a) => {
      let any = addLeaf(x, y, a + (R() - 0.5) * 0.2);
      for (const k of [-1, 1]) {
        if (R() > 0.85) continue;
        const sa = a + k * (0.62 + R() * 0.2), sl = 8 + R() * 4, sx = x + Math.sin(sa) * sl, sy = y - Math.cos(sa) * sl;
        if (!stemClear(x, y, sx, sy)) continue;
        if (addLeaf(sx, sy, sa + k * 0.1)) { stem(x, y, sx, sy); any = true; }
      }
      return any;
    };
    const nearestSample = (x, y, maxD) => {
      let best = null, bd = maxD;
      for (const v of samples.near(x, y, buf)) { const d = Math.hypot(v.x - x, v.y - y) - v.h; if (d < bd) { bd = d; best = v; } }
      return best;
    };
    // 0) outer ring first, so the silhouette is one unbroken ring of leaves pointing out
    {
      const ring = [];
      for (let t = 0; t <= 1.0001; t += 0.001) ring.push([lerpTable(CANOPY, t) * S, t * Hc]);
      const outline = [...ring, ...ring.slice().reverse().map(([x, y]) => [-x, y])];
      let acc = 0;
      for (let i = 1; i < outline.length; i++) {
        const [x0, y0] = outline[i - 1], [x1, y1] = outline[i];
        acc += Math.hypot(x1 - x0, y1 - y0);
        if (acc < 22) continue; acc = 0;
        if (Math.abs(x1) < trunkW * 0.9 && y1 > Hc * 0.95) continue;
        let [nx, ny] = norm(y1 - y0, -(x1 - x0)); if (nx * x1 < 0 && Math.abs(x1) > 5) { nx = -nx; ny = -ny; }
        if (y1 > Hc * 0.97 && ny < 0) { nx = -nx; ny = -ny; }
        const bx = x1 - nx * 16, by = y1 - ny * 16, ang = Math.atan2(nx, -ny) + (R() - 0.5) * 0.25;
        if (!addLeaf(bx, by, ang, true)) continue;
        const v = nearestSample(bx, by, 55);
        if (v) { const [ux, uy] = norm(bx - v.x, by - v.y), sx = v.x + ux * v.h * 0.6, sy = v.y + uy * v.h * 0.6; if (stemClear(sx, sy, bx - ux * 2, by - uy * 2)) stem(sx, sy, bx, by); }
      }
    }
    // 1) side twigs along branches, alternating sides every 28-42 px
    segs.forEach((sgm) => {
      if (sgm.tip) return;
      const pts = sgm.pts; let side = R() < 0.5 ? 1 : -1, next = 14 + R() * 16;
      for (let k = 1; k < pts.length; k++) {
        if (sgm.arc[k] < next) continue;
        next = sgm.arc[k] + 22 + R() * 12; side = -side;
        if (sgm.w[k] > 30) continue;                       // the biggest limbs stay bare like the picture
        const [tx, ty] = norm(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
        const head = Math.atan2(tx, -ty), a = head + side * (0.7 + R() * 0.3);
        if (Math.cos(a) < -0.35) continue;                 // twigs don't hang down
        const h = sgm.w[k] / 2, len = 20 + R() * 16;
        const bx = pts[k][0] + Math.sin(a) * h * 0.7, by = pts[k][1] - Math.cos(a) * h * 0.7;
        const ex = bx + Math.sin(a) * len, ey = by - Math.cos(a) * len;
        if (!inside(ex, ey, 10)) continue;
        let hit = false; for (const n of beadGrid.near(ex, ey, buf)) if (Math.hypot(n.x - ex, n.y - ey) < n.r + 6) hit = true;
        if (hit) continue;
        if (!stemClear(bx, by, ex, ey)) continue;
        if (fork(ex, ey, a + (R() - 0.5) * 0.2)) stem(bx, by, ex, ey);
      }
    });
    // 2) branch ends past childless medallions
    for (const sgm of segs) if (sgm.tip) { const e = sgm.pts[sgm.pts.length - 1]; fork(e[0], e[1], Math.atan2(sgm.dir[0], -sgm.dir[1])); }
    // 4) pack every bare spot (the picture's leaves sit ~5 px apart, never touching):
    //    try dense candidate spots, hang a leaf on a short stem from the nearest branch or twig
    const stemGrid = new Grid(48);
    const addStemSamples = (d) => { const re = /M([-\d.]+) ([-\d.]+)L([-\d.]+) ([-\d.]+)/g; let m;
      while ((m = re.exec(d))) { const [x0, y0, x1, y1] = m.slice(1).map(Number); for (let t = 0.5; t <= 1; t += 0.25) stemGrid.add(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, h: 2.2 }); } };
    addStemSamples(twigD);
    const nearestAttach = (x, y, maxD) => {
      let best = null, bd = maxD;
      for (const v of samples.near(x, y, buf)) { const d = Math.hypot(v.x - x, v.y - y) - v.h; if (d < bd) { bd = d; best = v; } }
      for (const v of stemGrid.near(x, y, buf)) { const d = Math.hypot(v.x - x, v.y - y) - v.h; if (d < bd) { bd = d; best = v; } }
      return best;
    };
    const cand = [];
    for (let y = 6; y < Hc; y += 7) for (let x = -S / 2; x < S / 2; x += 7) { const px = x + (R() - 0.5) * 6, py = y + (R() - 0.5) * 6; if (inside(px, py, 10)) cand.push([px, py, R()]); }
    cand.sort((p, q) => p[2] - q[2]);
    for (const [x, y] of cand) {
      if (hitsLeaf(x, y, 3, 2)) continue;
      const v = nearestAttach(x, y, 26); if (!v) continue;
      const base = Math.atan2(x - v.x, v.y - y);
      const [ux, uy] = norm(x - v.x, y - v.y), sx = v.x + ux * v.h * 0.6, sy = v.y + uy * v.h * 0.6;
      for (const turn of [0, 0.35, -0.35, 0.7, -0.7]) {
        const ang = base + turn * 0.5 + (Math.cos(base + turn) < -0.3 ? 0 : 0) + (R() - 0.5) * 0.2;
        if (Math.cos(ang) < -0.55) continue;                 // leaves don't hang straight down
        if (!stemClear(sx, sy, x - ux * 2, y - uy * 2)) break;
        if (addLeaf(x, y, ang)) { const d = `M${f1(sx)} ${f1(sy)}L${f1(x)} ${f1(y)}`; twigD += d; addStemSamples(d); break; }
      }
    }

    // trunk-to-tip polylines, used to check the curve against the picture
    const paths = [];
    segs.forEach((sgm) => {
      if (sgm.next.length || sgm.filler) return;
      const chain = []; for (let k = segs.indexOf(sgm); k != null; k = segs[k].parent) chain.unshift(k);
      paths.push(chain.flatMap((k) => segs[k].pts.map((p) => [f1(p[0]), f1(p[1]), f1(segs[k].w[segs[k].pts.indexOf(p)])])));
    });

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
    svg += `<path d="${trunkD}" fill="url(#tg-bark)"/>`;
    svg += `<g clip-path="url(#tg-trunk)"><path d="${grainD}" stroke="${BARK.edge}" stroke-opacity=".35" stroke-width="1.3" fill="none"/>` +
      `<path d="${grainLightD}" stroke="${BARK.light}" stroke-opacity=".45" stroke-width="1.1" fill="none"/></g>`;
    svg += `<path d="${branchD}" fill="${BARK.fill}"/>`;
    svg += `<path d="${lightD}" stroke="${BARK.light}" stroke-opacity=".45" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    svg += `<path d="${twigD}" stroke="${BARK.fill}" stroke-width="${TreeParts.BRANCH.stem}" stroke-linecap="round" fill="none"/>`;
    for (const c in leafPaths) svg += `<path d="${leafPaths[c]}" fill="${c}"/>`;
    for (const p of plaques) svg += `<path d="${p.d}" fill="#fdfdfb" stroke="#e4e0d8" stroke-width=".8"/>`;

    return { svg, nodes, edges, plaques, view, gens: GENS, paths, debug: DBG, size: { S, Hc, trunkW, yB } };
  }

  return { build, GENS };
})();
