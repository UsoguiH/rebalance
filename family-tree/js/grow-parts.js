/* The tree's building blocks, rebuilt from measurements of assets/tree.png.
   Scripts that measured them: tools/study/*.py   (numbers below are their output) */
window.TreeParts = (() => {
  "use strict";

  // ---------- leaf ----------
  // 221 leaves measured: length 35 px (p10 33.9, p90 36.6), width 19.2 px (ratio 0.544).
  // Width along the leaf, base -> tip, as a fraction of the widest point (20 slices):
  const LEAF_PROFILE = [0.298, 0.475, 0.618, 0.728, 0.822, 0.888, 0.93, 0.968, 0.976, 0.98,
    0.964, 0.931, 0.887, 0.829, 0.749, 0.66, 0.564, 0.444, 0.326, 0.167];
  const LEAF = { L: 35, W: 19.2 };
  // 336 leaves: flat fills (inner std 4.5), six shades with these shares
  const LEAF_COLORS = [["#79d035", 0.28], ["#6dc80e", 0.22], ["#a7ee6e", 0.18], ["#90df57", 0.12], ["#71d38b", 0.11], ["#55cb74", 0.08]];

  // unit outline: base at (0,0), tip at (0,-1); x = half-width in units of length
  const LEAF_OUTLINE = (() => {
    const half = LEAF.W / LEAF.L / 2, side = [];
    // base is blunt (0.30 wide): start with a small rounded base
    for (let i = 0; i < LEAF_PROFILE.length; i++) side.push([LEAF_PROFILE[i] * half, -(i + 0.5) / LEAF_PROFILE.length]);
    return side;
  })();
  // smooth closed path through the profile (Catmull-Rom -> cubic Bézier)
  function leafD(x, y, ang, scale = 1) {
    const L = LEAF.L * scale, s = Math.sin(ang), c = Math.cos(ang);
    const T = (u, v) => [x + (u * c - v * s) * L, y + (u * s + v * c) * L];   // rotate unit (u,v), v<0 = towards tip
    const pts = [[0, 0.004], ...LEAF_OUTLINE, [0, -1], ...LEAF_OUTLINE.slice().reverse().map(([u, v]) => [-u, v])].map(([u, v]) => T(u, v));
    const n = pts.length, P = (i) => pts[(i + n) % n];
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const sharp = i === LEAF_OUTLINE.length || i + 1 === LEAF_OUTLINE.length + 1;   // keep the tip pointed
      const k = sharp ? 0 : 1 / 6;
      d += `C${f(p1[0] + (p2[0] - p0[0]) * k)} ${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)} ${f(p2[1] - (p3[1] - p1[1]) * k)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + "Z";
  }
  function leafColor(r) { let acc = 0; for (const [c, p] of LEAF_COLORS) { acc += p; if (r < acc) return c; } return LEAF_COLORS[0][0]; }

  // ---------- medallion ----------
  // flat fill out to r 10.5, a 2 px dark ring centred at r 12 (outer edge 13). No shading (TL = BR brightness).
  const BEAD = { r: 12.3, ring: 2.3 };
  const BEAD_TONES = {
    orange: { fill: "#fcb27f", ring: "#33170a" },
    yellow: { fill: "#fdda6e", ring: "#3a2a0e" },
    green:  { fill: "#a6ec6c", ring: "#122606" },
    teal:   { fill: "#73d28c", ring: "#0e2610" },
    white:  { fill: "#fcfcfc", ring: "#3e3f1c" },
  };

  // ---------- branches ----------
  // Thickness follows distance to the farthest tip beyond that point (traced on 11 branches):
  //   0px:7  120:11  240:15  360:24  480:28  600:34  trunk:45-50   ->  w = 6.5 + 0.047·reach
  // Leaf stems 4-5 px. Bark: centre #6c360d, edge #60340d, median #61330c.
  const BRANCH = { tip: 6.5, perPx: 0.047, stem: 4.5, fill: "#6a360d", edge: "#4e2a0a", light: "#86522a" };
  const branchWidth = (reach) => BRANCH.tip + BRANCH.perPx * reach;
  // Thickness mix of every branch pixel in the picture (9,384 skeleton px, stems excluded):
  // the width at each 5% step, thinnest to thickest. The tree's branches are mapped onto this.
  const BRANCH_QUANTILES = [5.6, 5.6, 6.0, 6.0, 6.0, 6.4, 7.2, 8.0, 8.0, 8.8, 10.0, 10.4, 11.6, 12.4, 14.0, 15.6, 18.0, 22.0, 27.2, 33.6, 50];
  // Heading (degrees outward from vertical) along limbs, every 80 px from the trunk:
  //   centre limbs  6, 1, 3, 10, 14  then forks of 25-40°
  //   side limbs   10, 24, 41, 73, 84  (a steady arc, +15-20° per 80 px)
  const CURVE = { forkDeg: [25, 40], sideTurnPer80: [15, 20] };

  const f = (v) => Math.round(v * 10) / 10;
  return { LEAF, LEAF_PROFILE, LEAF_COLORS, leafD, leafColor, BEAD, BEAD_TONES, BRANCH, branchWidth, BRANCH_QUANTILES, CURVE };
})();
