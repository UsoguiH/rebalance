// Buddy's rig, unchanged in how it moves, carrying the gradient pal (geometry.js): his traced outline
// filled with his own gradient, his mouth line, and Grok-style pill eyes. Only the drawing differs.
// Buddy rig: turns the traced character (geometry.js) into a posable, animatable SVG puppet.
//
// Model:
//  - the body is a closed outline sampled into N points; every point keeps its polar angle and
//    radius around the body circle, so the body can squash, breathe and smear into a capsule
//    and always comes back to the exact outline (the engine can also morph silhouettes, but no
//    state uses that: he always keeps his own shape);
//  - the two eyes are the exact traced eye shapes, glued onto a virtual sphere: a gaze
//    (yaw / pitch / roll + split) slides them across the face with 3D foreshortening; the rest
//    gaze puts them back on their original pixels with an identity transform;
//  - poses are blended with easeOutQuint morphs, with idle wander, breathing and
//    blinks layered on top.
(function () {
  'use strict';
  const G = window.BUDDY_GEO;
  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const N = 540; // body outline samples
  const U = 100; // body units: radius of the body circle = 100

  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rad = (d) => (d * Math.PI) / 180;
  const r2 = (v) => Math.round(v * 100) / 100;
  // his clock (seconds): page time that stops while he is paused (tab hidden / scrolled off screen),
  // so every animation picks up exactly where it left off instead of jumping ahead
  const Clock = {
    off: 0, at: null,
    now() { return (this.at ?? performance.now() / 1000) - this.off; },
    stop() { if (this.at == null) this.at = performance.now() / 1000; },
    start() { if (this.at != null) { this.off += performance.now() / 1000 - this.at; this.at = null; } },
    get running() { return this.at == null; },
  };
  // set an attribute only when its value changes: unchanged writes still cost the browser a
  // style recalc, and most of his parts sit still in any given frame
  const setA = (node, k, v) => {
    const c = node.__a || (node.__a = Object.create(null));
    if (c[k] === v) return;
    c[k] = v; node.setAttribute(k, v);
  };
  const remA = (node, k) => { if (node.__a && k in node.__a) { delete node.__a[k]; node.removeAttribute(k); } };
  const Ease = {
    outCubic: (t) => 1 - (1 - t) ** 3,
    inOutCubic: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
    outQuint: (t) => 1 - (1 - t) ** 5,
    inQuad: (t) => t * t,
    outBack: (t, s = 1.70158) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,
    inCubic: (t) => t * t * t,
    inBack: (t, s = 1.70158) => (s + 1) * t ** 3 - s * t ** 2,
    inOutSine: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
  };

  // ---------------------------------------------------------------- noise, rng, blinks
  // smooth looping noise: sum of three sines
  function wave(t, period, phase = 0) {
    const a = (t / period) * TAU;
    return 0.55 * Math.sin(a + phase) + 0.3 * Math.sin(2 * a + phase * 1.7 + 1.1) + 0.15 * Math.sin(3 * a + phase * 2.3 + 2.4);
  }
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let x = Math.imul(s ^ (s >>> 15), 1 | s);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  // blink schedule: every 1.9-4.6s, sometimes a quick double blink
  const BLINKS = (() => {
    const r = rng(24301), out = [];
    let t = 1.4;
    while (t < 2000) {
      out.push(t);
      t += 1.9 + r() * 2.7;
      if (r() < 0.18) { out.push(t); t += 0.24; }
    }
    return out;
  })();
  // blink shape: measured from the reference animation when available (close ~0.11s, open ~0.13s)
  const CAPTURED_BLINK = (window.BUDDY_MOTION && window.BUDDY_MOTION.clips.blink.samples) || null;
  const BLINK_LEN = CAPTURED_BLINK ? CAPTURED_BLINK[CAPTURED_BLINK.length - 1][0] : 0.18;
  function blinkCurve(p) {
    if (!CAPTURED_BLINK) return p < 0.45 ? 1 - p / 0.45 : (p - 0.45) / 0.55;
    const t = p * BLINK_LEN, S = CAPTURED_BLINK;
    let i = 0;
    while (i < S.length - 2 && S[i + 1][0] <= t) i++;
    const a = S[i], b = S[i + 1], f = clamp((t - a[0]) / (b[0] - a[0] || 1));
    return lerp(a[11], b[11], f);
  }
  function lidAt(t) {
    // binary search for the last blink start <= t
    let lo = 0, hi = BLINKS.length - 1, k = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (BLINKS[m] <= t) { k = m; lo = m + 1; } else hi = m - 1; }
    for (let j = Math.max(0, k - 1); j <= k; j++) {
      const p = (t - BLINKS[j]) / BLINK_LEN;
      if (p >= 0 && p <= 1) return blinkCurve(p);
    }
    return 1;
  }
  function idleLayer(t, wander, blink, float) {
    return {
      dYaw: (wave(t, 11.3, 0.4) * 5.5 + wave(t, 3.7, 2.1) * 1.6) * wander,
      dPitch: (wave(t, 9.1, 1.3) * 4.2 + wave(t, 4.3, 0.7) * 1.3) * wander,
      dRoll: wave(t, 13.7, 3.2) * 2.2 * wander,
      lid: blink ? lidAt(t) : 1,
      driftX: float ? wave(t, 7.9, 1.9) * 0.006 : 0,
      driftY: float ? wave(t, 5.3, 0.3) * 0.007 : 0,
      breath: float ? 1 + Math.sin((t / 3.4) * TAU) * 0.006 : 1,
    };
  }

  // ---------------------------------------------------------------- sphere gaze
  function rot2(e, t, n) {
    const c = Math.cos(n), s = Math.sin(n);
    return [
      [e[0] * c + t[0] * s, e[1] * c + t[1] * s, e[2] * c + t[2] * s],
      [t[0] * c - e[0] * s, t[1] * c - e[1] * s, t[2] * c - e[2] * s],
    ];
  }
  // projected eye anchors on a unit sphere: position, tangent frame and depth
  const apply3 = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  function quatToMat(q) {
    const [x, y, z, w] = q;
    return [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w),
      2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w),
      2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
  }
  function gazeFrames(g, split, spin) {
    let fwd = [0, 0, 1], right = [1, 0, 0], up = [0, 1, 0];
    [fwd, right] = rot2(fwd, right, rad(g.yaw));
    [up, fwd] = rot2(up, fwd, rad(g.pitch));
    [right, up] = rot2(right, up, rad(g.roll));
    const one = (side) => {
      let [o, s] = rot2(fwd, right, rad(split * side));
      let u = up;
      if (spin) { o = apply3(spin, o); s = apply3(spin, s); u = apply3(spin, up); }
      return { x: o[0], y: o[1], a: s[0], b: s[1], c: u[0], d: u[1], depth: o[2] };
    };
    return [one(-1), one(1)];
  }
  const REST = G.restGaze;
  const REST_FRAMES = gazeFrames(REST, REST.split);
  const REST_INV = REST_FRAMES.map((f) => {
    const det = f.a * f.d - f.c * f.b;
    return { a: f.d / det, b: -f.b / det, c: -f.c / det, d: f.a / det };
  });
  const mul = (m, n) => ({
    a: m.a * n.a + m.c * n.b, b: m.b * n.a + m.d * n.b,
    c: m.a * n.c + m.c * n.d, d: m.b * n.c + m.d * n.d,
  });

  // ---------------------------------------------------------------- outline sampling
  const GEO = { ready: false };
  function initGeometry() {
    if (GEO.ready) return GEO;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', G.body);
    svg.appendChild(p);
    document.body.appendChild(svg);
    const L = p.getTotalLength();
    const M = 4096, raw = [];
    for (let i = 0; i < M; i++) {
      const q = p.getPointAtLength((i / M) * L);
      raw.push([(q.x - G.center.x) / G.radius, (q.y - G.center.y) / G.radius]);
    }
    svg.remove();
    // orientation: make the angle increase along the outline (clockwise on screen)
    let area = 0;
    for (let i = 0; i < M; i++) { const a = raw[i], b = raw[(i + 1) % M]; area += a[0] * b[1] - b[0] * a[1]; }
    if (area < 0) raw.reverse();
    // start at the top of the circle
    let s = 0, best = 1e9;
    for (let i = 0; i < M; i++) { const d = Math.hypot(raw[i][0], raw[i][1] + 1); if (d < best) { best = d; s = i; } }
    // resample evenly by arc length
    const pts = [];
    for (let i = 0; i < M; i++) pts.push(raw[(s + i) % M]);
    const cum = [0];
    for (let i = 1; i <= M; i++) { const a = pts[i - 1], b = pts[i % M]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const total = cum[M];
    const theta = new Float64Array(N), rho = new Float64Array(N);
    let k = 0;
    for (let i = 0; i < N; i++) {
      const target = (i / N) * total;
      while (cum[k + 1] < target) k++;
      const f = (target - cum[k]) / (cum[k + 1] - cum[k] || 1);
      const a = pts[k], b = pts[(k + 1) % M];
      const x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f);
      theta[i] = Math.atan2(y, x);
      rho[i] = Math.hypot(x, y);
    }
    GEO.theta = theta; GEO.rho = rho; GEO.cos = theta.map(Math.cos); GEO.sin = theta.map(Math.sin);
    GEO.shapes = buildShapes(theta);
    GEO.ready = true;
    return GEO;
  }

  // ---------------------------------------------------------------- silhouettes
  // every silhouette is a radial function r(theta) built by ray-casting a polygon
  function radialOf(poly, cx = 0, cy = 0) {
    return (th) => {
      const dx = Math.cos(th), dy = Math.sin(th);
      let best = 0;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const ex = b[0] - a[0], ey = b[1] - a[1];
        const den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-12) continue;
        const px = a[0] - cx, py = a[1] - cy;
        const t = (px * ey - py * ex) / den, u = (px * dy - py * dx) / den;
        if (t > best && u >= 0 && u <= 1) best = t;
      }
      return best;
    };
  }
  // convex hull of two circles (capsules, tapered stems)
  function twoCircles(x1, y1, r1, x2, y2, r2c, n = 96) {
    const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy) || 1e-6;
    const base = Math.atan2(dy, dx), w = Math.acos(clamp((r1 - r2c) / d, -1, 1));
    const out = [];
    for (let i = 0; i <= n / 2; i++) { const a = base + w + ((TAU - 2 * w) * i) / (n / 2); out.push([x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1]); }
    for (let i = 0; i <= n / 2; i++) { const a = base - w + (2 * w * i) / (n / 2); out.push([x2 + Math.cos(a) * r2c, y2 + Math.sin(a) * r2c]); }
    return out;
  }
  function roundedPolygon(sides, R, corner, rotDeg) {
    const out = [], r0 = rad(rotDeg);
    for (let k = 0; k < sides; k++) {
      const a = r0 + (k / sides) * TAU;
      const vx = Math.cos(a) * (R - corner), vy = Math.sin(a) * (R - corner);
      for (let j = 0; j <= 16; j++) {
        const b = a - Math.PI / sides + ((TAU / sides) * j) / 16;
        out.push([vx + Math.cos(b) * corner, vy + Math.sin(b) * corner]);
      }
    }
    return out;
  }
  function roundedRect(hw, hh, c, n = 12) {
    const out = [], corners = [[hw - c, hh - c, 0], [-hw + c, hh - c, 90], [-hw + c, -hh + c, 180], [hw - c, -hh + c, 270]];
    for (const [x, y, a0] of corners) for (let j = 0; j <= n; j++) { const a = rad(a0 + (90 * j) / n); out.push([x + Math.cos(a) * c, y + Math.sin(a) * c]); }
    return out;
  }
  function egg() {
    const out = [];
    for (let i = 0; i < 128; i++) {
      const a = (i / 128) * TAU, s = Math.sin(a);
      out.push([Math.cos(a) * 0.84 * (1 + 0.1 * s), s * 0.95 + 0.0]);
    }
    return out;
  }
  function normalise(arr, to) { const m = Math.max(...arr); return arr.map((v) => (v * to) / m); }
  function buildShapes(theta) {
    const sample = (fn) => Float64Array.from(theta, fn);
    const lib = {
      circle: null,
      egg: sample(radialOf(egg())),
      hexagon: Float64Array.from(normalise(Array.from(theta, radialOf(roundedPolygon(6, 1.04, 0.26, 0))), 1.04)),
      triangle: Float64Array.from(normalise(Array.from(theta, radialOf(roundedPolygon(3, 1.12, 0.34, -90))), 1.12)),
      // "!" stem, centred on its own origin, and the alert capsule
      stem: sample(radialOf(twoCircles(0, -0.505 + 0.1875, 0.132, 0, 0.13 + 0.1875, 0.075))),
      capsuleV: sample(radialOf(twoCircles(0, -0.2535, 0.1345, 0, 0.2535, 0.1345))),
      // morph targets: the lock's body, the "!" stem and the light bulb
      lock: sample(radialOf(roundedRect(0.98, 0.74, 0.3))),
      bang: sample(radialOf(twoCircles(0, -0.5, 0.47, 0, 0.62, 0.19))), // (head wide enough for his own eyes)
      folder: sample(radialOf(roundedRect(1.02, 0.66, 0.16))),
      bulb: sample(radialOf(twoCircles(0, -0.1, 0.86, 0, 0.6, 0.3))),
      mic: sample(radialOf(roundedRect(0.7, 0.9, 0.7, 24))), // the mic's head: a capsule (wide enough for his own eyes)
      phone: sample(radialOf(roundedRect(0.64, 1.06, 0.26, 16))), // a smartphone standing up (his eyes on its face)
      note: sample(radialOf(roundedRect(0.8, 1.0, 0.24, 16))), // a notepad, softly rounded all round
    };
    return lib;
  }

  // ---------------------------------------------------------------- poses
  // lid: 0 = open .. 1 = shut from the top (flat cut), lidAngle: slant of the cut (deg, mirrored on
  // the right eye), lidBar: flat lid line (focused), chev: 0..1 morph into a chevron, chevDir: -1 '<', +1 '>',
  // arch: 0..1 morph into a smiling arc (^ ^, happy), cross: 0..1 morph into an X (dizzy)
  const EYE_HALF = G.eyeHalf || 157; // half the height of his eyes in the source drawing
  // every eye glyph (lids, bar, ^, >, X) is drawn at Buddy's eye size (half height 38.1 body units)
  // and the whole eye is then scaled by FK, so expressions keep their proportions on smaller eyes
  const FK = ((EYE_HALF / G.radius) * 100) / 38.1;
  // one eye: both eyes sit on one spot (no split) and only the first is drawn
  const ONE_EYE = !!G.oneEye;
  // one eye stays put: wherever Usogui's gaze, your pointer, a spin or a nod would take an eye, it only
  // goes EYE_MOVE of the way from its own spot (and turns that little), always facing you; and it does
  // not slide onto the leading half when he stretches
  const EYE_MOVE = G.eyeMove ?? (ONE_EYE ? 0.12 : 1);
  const calmFrames = (fr) => (EYE_MOVE >= 1 ? fr : fr.map((f, i) => {
    const r = REST_FRAMES[i], m = (k) => lerp(r[k], f[k], EYE_MOVE);
    return { x: m('x'), y: m('y'), a: m('a'), b: m('b'), c: m('c'), d: m('d'), depth: r.depth };
  }));
  // a round eye is twice as wide as Buddy's: its ^ > X marks are drawn bigger to fill it
  const GK = G.glyphScale || (ONE_EYE ? 1.55 : 1);
  const NEUTRAL_EYE = { sx: 1, sy: 1, tilt: 0, open: 1, lid: 0, lidAngle: 0, lidBar: 0, lidLow: 0, chev: 0, chevDir: -1, arch: 0, cross: 0, bend: 0, lean: 0, leanAmt: 0 };
  // bend: the eye curves like jelly, its middle pushed sideways (+ = middle to the left, a "("), as a
  // fraction of its length; lean / leanAmt: tip the eye to lean degrees from upright on screen
  function pose(o = {}) {
    return {
      sil: { shape: null, k: 1, tail: 1, rot: 0, cx: 0, cy: 0, sx: 1, sy: 1, ...(o.sil || {}) },
      gaze: o.gaze || { yaw: REST.yaw, pitch: REST.pitch, roll: REST.roll },
      split: o.split ?? REST.split,
      eyes: o.eyes || [NEUTRAL_EYE, NEUTRAL_EYE],
      eyeAlpha: o.eyeAlpha ?? 1,
      // lookAdd: 0..1, how far your pointer only nudges his eyes from where the pose puts them
      // (instead of taking them over): flat faces (the phone, the notepad) keep their eyes centred
      lookAdd: o.lookAdd || 0,
      dots: o.dots || [],
      arcs: o.arcs || [],
      notif: o.notif || null,
      dotsBehind: !!o.dotsBehind,
      // extra parts drawn with the body (shackle, hook, bulb base, laptop...), in body units
      props: o.props || [],
      // whole-figure transform: rotate / scale about (px, py), then move by (tx, ty)
      xf: { rot: 0, s: 1, sx: 1, sy: 1, tx: 0, ty: 0, px: 0, py: 0, ...(o.xf || {}) },
      keyhole: o.keyhole || 0,
      // level: he fills up from the bottom like a gauge ({ a: visibility 0..1, v: level 0..1, t })
      level: o.level || null,
      // lens: a round hole through him ({ x, y, r } in body units): he becomes a magnifier's ring
      lens: o.lens || null,
      // pause: two bars cut out of him where his eyes were (0..1); tint: fade his colour toward another
      pause: o.pause || 0,
      // slash: a line cut through him and his props ({ d: path in body units x 100, w: width of the
      // gap, bar: width of the bar drawn in it (0: none), dash: 0..1 drawn })
      slash: o.slash || null,
      // face2d: eyes drawn flat, straight from a clip ({ shape: 'his' | 'clip', eyes: [eye, eye] }, an eye:
      // { x, y, hl, q, ang, bend } in body radii, or null); his usual eyes are hidden meanwhile
      face2d: o.face2d || null,
      tint: { amt: 0, color: '#000000', ...(o.tint || {}) },
    };
  }

  // the expression set; neutral is the untouched reference art. Eyes keep their real size.
  const EXPRESSIONS = [
    { id: 'neutral', label: 'Neutral', face: { gaze: { ...REST }, split: REST.split, eyes: [NEUTRAL_EYE, NEUTRAL_EYE] } },
    { id: 'focused', label: 'Focused', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, lid: 0.56, lidBar: 1 }, { ...NEUTRAL_EYE, lid: 0.56, lidBar: 1 }] } },
    { id: 'determined', label: 'Determined', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, lid: 0.2, lidAngle: 20 }, { ...NEUTRAL_EYE, lid: 0.2, lidAngle: 20 }] } },
    { id: 'excited', label: 'Excited', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, chev: 1, chevDir: 1 }, { ...NEUTRAL_EYE, chev: 1, chevDir: -1 }] } },
    // happy: each eye squeezes shut into a smiling arc (^ ^), the face lifted a touch
    { id: 'happy', label: 'Happy', face: { gaze: { ...REST, pitch: REST.pitch + 3 }, split: REST.split + 0.6, eyes: [{ ...NEUTRAL_EYE, arch: 1, tilt: 7 }, { ...NEUTRAL_EYE, arch: 1, tilt: -7 }] } },
    // dizzy: X X (after a hard spin)
    { id: 'dizzy', label: 'Dizzy', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, cross: 1 }, { ...NEUTRAL_EYE, cross: 1 }] } },
    // surprised: his own eyes opened a little taller (still his size), glancing up
    { id: 'surprised', label: 'Surprised', face: { gaze: { ...REST, pitch: REST.pitch + 5 }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, sx: 0.97, sy: 1.17 }, { ...NEUTRAL_EYE, sx: 0.97, sy: 1.17 }] } },
    { id: 'wink', label: 'Wink', face: { gaze: { ...REST }, split: REST.split, eyes: [NEUTRAL_EYE, { ...NEUTRAL_EYE, chev: 1, chevDir: -1 }] } },
    // more moods, all with the regular eye size: only lids change
    { id: 'sleepy', label: 'Sleepy', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, lid: 0.5, lidAngle: -8 }, { ...NEUTRAL_EYE, lid: 0.5, lidAngle: -8 }] } },
    { id: 'sad', label: 'Sad', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, lid: 0.24, lidAngle: -20 }, { ...NEUTRAL_EYE, lid: 0.24, lidAngle: -20 }] } },
    { id: 'suspicious', label: 'Suspicious', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, lid: 0.46, lidBar: 1 }, { ...NEUTRAL_EYE, lid: 0.14 }] } },
    { id: 'closed', label: 'Eyes closed', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, lid: 0.94, lidBar: 1 }, { ...NEUTRAL_EYE, lid: 0.94, lidBar: 1 }] } },
  ];
  const EXPR = new Map(EXPRESSIONS.map((e) => [e.id, e]));

  // the animation states: his own body, his own eyes (no shape morphs, no resized eyes)
  const STATES = [
    { id: 'idle', label: 'Idle', duration: 2.4, morph: 0.45, baseFace: true, baseBody: true, pose: () => pose() },
    {
      // eyes drift up and from side to side while he ponders (seamless loop)
      id: 'thinking', label: 'Thinking', duration: 3.2, morph: 0.5, baseBody: true,
      pose: (t) => { const u = (t / 3.2) * TAU; return pose({ gaze: { yaw: REST.yaw + Math.sin(u) * 14, pitch: REST.pitch + 6 + Math.sin(u * 2) * 2, roll: Math.sin(u) * 3 } }); },
    },
    {
      id: 'wink', label: 'Wink', duration: 1.6, morph: 0.3, blinkIn: true, baseBody: true,
      pose: () => pose({ eyes: [NEUTRAL_EYE, { ...NEUTRAL_EYE, chev: 1, chevDir: -1 }] }),
    },
    {
      // a notification badge pops onto his shoulder; his face stays his own
      id: 'notify', label: 'Notification', duration: 2.2, morph: 0.5, blinkIn: true, baseFace: true, baseBody: true,
      pose: (t) => {
        const p = clamp(t / 0.45), bounce = 1 + 0.14 * Math.sin(p * Math.PI) * (1 - p * 0.35), r = 0.15 * (p < 1 ? bounce : 1);
        const a = rad(-42);
        return pose({ notif: { x: Math.cos(a) * 1.003, y: Math.sin(a) * 1.003, r, notch: r + 0.054 } });
      },
    },
  ];

  // ---------------------------------------------------------------- morph states
  // His body flows into a symbol (the radial morph, like bloub) and the extra parts grow out of it.
  // Each one then keeps its own little animation.
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const pop = (t, a, b) => (t <= a ? 0 : Ease.outBack(seg(t, a, b), 2.2));
  const f2 = (v) => (Math.round(v * 10) / 10).toString();
  const P = (pts) => 'M' + pts.map((q) => f2(q[0] * U) + ' ' + f2(q[1] * U)).join('L') + 'Z';
  // a rounded rectangle path in body units
  const rr = (x, y, w, h, r) => {
    const X = x * U, Y = y * U, W = w * U, H = h * U, R = r * U;
    return `M${f2(X + R)} ${f2(Y)}H${f2(X + W - R)}A${f2(R)} ${f2(R)} 0 0 1 ${f2(X + W)} ${f2(Y + R)}V${f2(Y + H - R)}A${f2(R)} ${f2(R)} 0 0 1 ${f2(X + W - R)} ${f2(Y + H)}H${f2(X + R)}A${f2(R)} ${f2(R)} 0 0 1 ${f2(X)} ${f2(Y + H - R)}V${f2(Y + R)}A${f2(R)} ${f2(R)} 0 0 1 ${f2(X + R)} ${f2(Y)}Z`;
  };
  const DARK = '#1c2508';
  // polygon with rounded corners (radius in body units)
  const PR = (pts, r) => {
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
      const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k1 = Math.min(r, la / 2) / la, k2 = Math.min(r, lc / 2) / lc;
      out.push([[b[0] + (a[0] - b[0]) * k1, b[1] + (a[1] - b[1]) * k1], b, [b[0] + (c[0] - b[0]) * k2, b[1] + (c[1] - b[1]) * k2]]);
    }
    const m = (q) => f2(q[0] * U) + ' ' + f2(q[1] * U);
    return 'M' + out.map(([p, q, r2_]) => m(p) + 'Q' + m(q) + ' ' + m(r2_)).join('L') + 'Z';
  };
  const SMALL_EYES = (k) => [{ ...NEUTRAL_EYE, sx: k, sy: k }, { ...NEUTRAL_EYE, sx: k, sy: k }];

  // the spinner: three positions on a circle; he is one of the three dots
  const SPIN = { cx: 0, cy: 0.12, r: 0.66, step: 0.62, k: 0.4 };
  // Loading / Waiting: he hops from dot to dot. He crouches, leaps in an arc onto the next dot (it
  // turns into him as he lands, with a squash) and a fresh dot pops out where he took off.
  // spots: dot positions; order(n): the spot he stands on after n hops
  function hopPose(t, spots, order, o) {
    const { k, r, step, start } = o;
    if (typeof spots === 'function') spots = spots(t);
    const tt = t - start, n = tt < 0 ? 0 : Math.floor(tt / step), f = tt < 0 ? -1 : (tt % step) / step;
    const A = order(n), Bi = order(n + 1), from = spots[A], to = spots[Bi];
    const CR = 0.2, UP = 0.66; // crouch until CR, in the air until UP, then land and settle
    const a = f < CR ? 0 : f < UP ? Ease.inOutSine(seg(f, CR, UP)) : 1;
    const air = f > CR && f < UP;
    const dx = to[0] - from[0], dy = to[1] - from[1], H = 0.34 + 0.22 * Math.hypot(dx, dy);
    let x = lerp(from[0], to[0], a), y = lerp(from[1], to[1], a) - (air ? 4 * a * (1 - a) * H : 0);
    // squash and stretch: crouch before take-off, stretch while fast, splat and wobble on landing
    const crouch = f < 0 ? 0 : f < CR ? 0.17 * Ease.inOutSine(seg(f, 0.03, CR)) : 0;
    const stretch = air ? 0.13 * (1 - Math.sin(Math.PI * a)) : 0;
    const L = f >= UP ? seg(f, UP, 1) : -1, land = L >= 0 ? 0.22 * Math.exp(-L * 4.5) * Math.cos(L * 13) : 0;
    const sy = (1 - crouch) * (1 + stretch) * (1 - land), sx = 1 + (1 - sy) * 0.85;
    // the dots: grow out of him at the start; the one he lands on is swallowed, a new one pops out behind him
    const intro = (j) => Ease.outBack(seg(t, 0.12 + j * 0.14, 0.5 + j * 0.14), 1.9);
    const dots = [];
    spots.forEach((q, j) => {
      if (tt < 0) {
        if (j === order(0)) return;
        const g = intro(dots.length);
        dots.push({ x: lerp(spots[order(0)][0], q[0], g), y: lerp(spots[order(0)][1], q[1], g), r: r * clamp(g * 1.3), opacity: clamp(g * 2) });
        return;
      }
      let rr = r;
      if (j === A) { if (f < CR + 0.04) return; rr = r * Ease.outBack(seg(f, CR + 0.04, CR + 0.3), 2.4); }
      if (j === Bi) rr *= 1 - seg(f, UP - 0.06, UP + 0.01);
      if (rr < 1e-3) return;
      // the dots wait their turn with a soft breath; the one he is aiming at leans in
      const aim = j === Bi && f < UP ? Math.sin(Math.PI * seg(f, 0, UP)) * 0.08 : 0;
      dots.push({ x: q[0], y: q[1], r: rr * (1 + 0.04 * Math.sin(t * 5 + j * 2.1) + aim), opacity: 1 });
    });
    // eyes: on the next dot before he jumps, wide in the air, a blink of a squint on landing
    const dir = Math.abs(dx) > 1e-3 ? Math.sign(dx) : 0;
    const look = f < 0 ? 0 : 1;
    const E = { ...NEUTRAL_EYE, sx: 1.45, sy: 1.45 * (1 + (air ? 0.08 : 0)) * (1 - (L >= 0 ? 0.3 * Math.exp(-L * 6) : 0)) };
    // every third hop is a flip: his face rolls right round him in the air
    const flip = o.flip && tt >= 0 && n % 3 === 2 ? 360 * Ease.inOutCubic(seg(f, CR - 0.04, UP + 0.04)) * (dir || 1) : 0;
    return pose({
      sil: { k, cx: x, cy: y + k * (1 - sy), sx, sy, tail: 1 },
      gaze: { yaw: REST.yaw + look * (dir * 16 - 4) + flip, pitch: REST.pitch - 2 - look * clamp(dy, -1, 1) * 10 + (air ? 5 : 0), roll: 0 },
      eyes: [E, E],
      dots,
    });
  }
  // Thinking: three dots on a ring that keeps turning; he hops round them, riding each one
  // (the ring speeds up a little while he is in the air and the dots breathe as they go)
  const spinSpots = (t) => {
    const turn = Math.max(0, t - 0.5) * 62 + 10 * Math.sin(Math.max(0, t - 0.5) * 3.1);
    const R = SPIN.r * (1 + 0.04 * Math.sin(t * 2.2));
    return [-90, 30, 150].map((d) => [SPIN.cx + Math.cos(rad(d + turn)) * R, SPIN.cy + Math.sin(rad(d + turn)) * R]);
  };
  function spinnerPose(t) {
    return hopPose(t, spinSpots, (n) => n % 3, { k: SPIN.k, r: 0.3, step: 0.62, start: 0.7, flip: true });
  }

  // "?": he shrinks into the hook's head, the hook draws itself out of him, the dot drops in
  // a smooth glyph: the arc flows into the stem with matching tangents (no corner)
  const HOOK = 'M-56 -42A56 56 0 1 1 50.8 -18.3C38.2 9 8 18 8 46';
  function questionPose(t) {
    const sway = t > 0.9 ? Math.sin((t - 0.9) * 2.4) * 7 * Math.min(1, (t - 0.9) / 0.6) : 0;
    return pose({
      sil: { k: 0.34, cx: -0.56, cy: -0.42, tail: 0 },
      gaze: { yaw: REST.yaw - 6, pitch: REST.pitch + 6, roll: 0 }, eyes: SMALL_EYES(1.15),
      props: [
        { id: 'hook', d: HOOK, stroke: 'body', sw: 66, dash: Ease.outCubic(seg(t, 0.08, 0.6)), back: true, cap: 'round' },
      ],
      dots: [{ x: 0.08, y: 1.18 - 0.5 * (1 - Ease.outBack(seg(t, 0.45, 0.85), 2.4)), r: 0.25 * Math.min(1, seg(t, 0.45, 0.6) * 1.5), opacity: 1 }],
      xf: { rot: sway, px: 0.08, py: 1.4 },
    });
  }

  // "!": he stretches up into the stem, the dot drops in, then a nudge every so often
  function bangPose(t) {
    const rise = Ease.outBack(seg(t, 0, 0.5), 2), dot = seg(t, 0.35, 0.8);
    const tt = Math.max(0, t - 1.1) % 1.6, jolt = tt < 0.45 ? Math.sin((tt / 0.45) * Math.PI) : 0;
    const wig = tt < 0.6 ? Math.sin(tt * 30) * 4 * (1 - tt / 0.6) : 0;
    return pose({
      sil: { shape: 'bang', k: 1, tail: 0, cy: -0.36 - 0.15 * (1 - rise) },
      gaze: { yaw: REST.yaw - 13, pitch: REST.pitch + 15, roll: 0 }, eyes: SMALL_EYES(0.74), // his own eyes, up in the head of the !
      dots: [{ x: 0, y: 0.98 - 0.7 * (1 - Ease.outBack(dot, 2.6)), r: 0.22 * clamp(dot * 2), opacity: 1 }],
      xf: { ty: -0.12 * jolt, sy: 1 + 0.06 * jolt, sx: 1 - 0.04 * jolt, rot: wig, py: 1.25 },
    });
  }

  // lock: he becomes the lock's body, the shackle comes down and clicks, the keyhole appears
  function lockPose(t) {
    const drop = seg(t, 0.35, 0.62), click = t > 0.62 ? Math.exp(-(t - 0.62) * 9) * Math.sin((t - 0.62) * 40) : 0;
    const lift = -0.42 * (1 - Ease.inQuad(drop)) + 0.03 * click;
    const tt = Math.max(0, t - 1.4) % 3, check = tt < 0.5 ? Math.sin(tt * 28) * 3 * (1 - tt / 0.5) : 0;
    return pose({
      sil: { shape: 'lock', k: 1, tail: 0, cy: 0.3 },
      gaze: { yaw: REST.yaw - 14, pitch: REST.pitch + 8, roll: 0 }, eyes: SMALL_EYES(0.86),
      props: [
        { id: 'shackle', d: 'M-56 -8V-62A56 56 0 0 1 56 -62V-8', stroke: 'body', sw: 26, cap: 'butt', back: true, y: lift, s: Ease.outBack(seg(t, 0.05, 0.4), 1.8), ax: 0, ay: -0.1 },
      ],
      keyhole: Ease.outBack(seg(t, 0.62, 0.9), 2.5),
      xf: { sy: 1 - 0.05 * click, sx: 1 + 0.03 * click, rot: check, py: 1.05 },
    });
  }

  // light bulb: he rounds into the bulb, the base screws on, then it lights up
  function bulbPose(t) {
    const on = t < 0.8 ? 0 : t < 0.88 ? 1 : t < 0.97 ? 0.15 : t < 1.05 ? 1 : 0.8 + 0.2 * Math.sin((t - 1.05) * 4.2);
    const rays = Array.from({ length: 7 }, (_, i) => {
      const a = rad(-170 + i * (160 / 6)), r0 = 1.06, len = 0.16 + 0.07 * on;
      const d = `M${f2(Math.cos(a) * r0 * U)} ${f2(Math.sin(a) * r0 * U)}L${f2(Math.cos(a) * (r0 + len) * U)} ${f2(Math.sin(a) * (r0 + len) * U)}`;
      return { id: 'ray' + i, d, stroke: 'body', sw: 9, y: -0.32, opacity: clamp(on * 1.2) * (t > 0.8 ? 1 : 0) };
    });
    return pose({
      sil: { shape: 'bulb', k: 1, tail: 0, cy: -0.32 },
      gaze: { yaw: REST.yaw, pitch: REST.pitch + 8 * clamp(on), roll: 0 },
      props: [
        { id: 'glow', d: 'M-150 0A150 150 0 1 0 150 0A150 150 0 1 0 -150 0Z', fill: 'glow', y: -0.36, opacity: on * 0.9, back: true, s: 0.9 + 0.1 * on },
        { id: 'bar1', d: rr(-0.33, 0.62, 0.66, 0.13, 0.065), fill: 'body', s: pop(t, 0.25, 0.5), ax: 0, ay: 0.68 },
        { id: 'bar2', d: rr(-0.3, 0.8, 0.6, 0.13, 0.065), fill: 'body', s: pop(t, 0.33, 0.58), ax: 0, ay: 0.86 },
        { id: 'cap', d: 'M-17 98A17 17 0 0 0 17 98Z', fill: 'body', s: pop(t, 0.41, 0.66), ax: 0, ay: 0.98 },
        ...rays,
      ],
    });
  }

  // coding (traced from the reference sheet, body radius = 1): the laptop seen from behind on his
  // right, a thin deck reaching towards him, and two soft arms typing on it
  const C = (x, y) => [(x - 180) / 150, (y - 170) / 150]; // reference pixels -> body units
  const LID = [C(418, 168), C(632, 146), C(584, 330), C(366, 357)];
  const LID_EDGE = [C(405, 162), C(630, 139), C(586, 334), C(358, 364)];
  const DECK = [C(210, 323), C(368, 301), C(356, 347), C(209, 331)];
  const DECK_EDGE = [C(206, 326), C(357, 348), C(362, 364), C(211, 341)];
  const KEYS = [C(277, 327), C(367, 311), C(354, 341)];
  const HINGE = C(475, 345), LOGO = C(505, 255);
  const ARM = '#97dc20', ARM_EDGE = '#78b515';
  const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const ellipse = (cx, cy, rx, ry, ang, n = 20) => P(Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry, c = Math.cos(ang), sn = Math.sin(ang);
    return [cx + x * c - y * sn, cy + x * sn + y * c];
  }));
  const sparkle = (cx, cy, r) => {
    const q = (x, y) => f2((cx + x) * U) + ' ' + f2((cy + y) * U);
    return `M${q(0, -r)}Q${q(0, 0)} ${q(r, 0)}Q${q(0, 0)} ${q(0, r)}Q${q(0, 0)} ${q(-r, 0)}Q${q(0, 0)} ${q(0, -r)}Z`;
  };
  // a soft arm (tapered tube that fades out of his body) ending in a little mitten
  function limb(id, p0, p1, p2, tip, w0, w1, grow, squash) {
    const n = 22, L = [], Rr = [], end = Math.max(0.02, grow);
    const bz = (u, i) => (1 - u) ** 3 * p0[i] + 3 * (1 - u) ** 2 * u * p1[i] + 3 * (1 - u) * u * u * p2[i] + u ** 3 * tip[i];
    let last = null;
    for (let j = 0; j <= n; j++) {
      const u = (j / n) * end, x = bz(u, 0), y = bz(u, 1);
      const dx = bz(Math.min(1, u + 0.01), 0) - bz(Math.max(0, u - 0.01), 0), dy = bz(Math.min(1, u + 0.01), 1) - bz(Math.max(0, u - 0.01), 1);
      const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = lerp(w0, w1, Ease.outCubic(u)) / 2;
      L.push([x + nx * w, y + ny * w]); Rr.push([x - nx * w, y - ny * w]);
      last = { x, y, ang: Math.atan2(dy, dx) };
    }
    const op = grow > 0.02 ? 1 : 0, mw = w1 * 0.95 * clamp(grow * 1.6);
    return [
      { id, d: P([...L, ...Rr.reverse()]), fill: 'arm', opacity: op },
      // mitten: a little round hand that squashes when it presses a key
      { id: id + 'Hand', d: ellipse(last.x, last.y, mw * (1 + 0.25 * squash), mw * (0.82 - 0.25 * squash), last.ang), fill: 'armHand', opacity: op },
    ];
  }

  // the lid on a real hinge: closed it lies flat over the deck pointing at him (GROUND), open it
  // stands at LID. In between it turns about the hinge edge (LID[3]-LID[2]) through an angle th
  // (0 = shut, LID_OPEN = open): its far edge is hinge + cos(th) GROUND + sin(th) UP
  const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]], sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]], mul2 = (a, k) => [a[0] * k, a[1] * k];
  const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  const LID_OPEN = rad(105), GROUND = add2(mul2(sub2(DECK[3], LID[3]), 0.7), [0, -0.09]); // shut, it reaches just short of him
  const LID_UP = [sub2(LID[0], LID[3]), sub2(LID[1], LID[2])].map((h) => mul2(sub2(h, mul2(GROUND, Math.cos(LID_OPEN))), 1 / Math.sin(LID_OPEN)));
  const lidRise = (th, i) => add2(mul2(GROUND, Math.cos(th)), mul2(LID_UP[i], Math.sin(th)));
  // the logo's place on the lid (across the hinge, up the lid)
  const LOGO_UV = (() => {
    const e = sub2(LID[2], LID[3]), h = sub2(LID[0], LID[3]), q = sub2(LOGO, LID[3]), det = cross2(e, h);
    return [cross2(q, h) / det, cross2(e, q) / det];
  })();
  // a convex hull (for a slab: its top face plus the same face dropped by its thickness)
  function hull(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), lo = [], up = [];
    const turn = (o, a, b) => cross2(sub2(a, o), sub2(b, o));
    for (const q of p) { while (lo.length > 1 && turn(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (up.length > 1 && turn(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  const slab = (face, t) => hull([...face, ...face.map((q) => [q[0], q[1] + t])]);
  // shut, the laptop is two layers: the lid (top face + its side) on the base (its side below a
  // seam). As the lid lifts, the base flattens into the deck he types on and the sides thin out
  function basePose(open) {
    const a = LID[3], b = LID[2], k = Ease.inOutCubic(seg(open, 0.15, 0.75));
    // the base always shares the hinge edge with the lid (they're joined); open, it reaches out
    // towards him the full depth of the deck, the width of the screen
    const shut = [add2(a, GROUND), add2(b, GROUND), b, a], ground = sub2(DECK[3], LID[3]);
    const opened = [add2(a, ground), add2(b, ground), b, a];
    const face = shut.map((q, i) => lerp2(q, opened[i], k)).map((q) => [q[0], q[1] + 0.08 * (1 - k)]);
    return { face, side: slab(face, lerp(0.095, 0.035, k)) };
  }
  function lidPose(th) {
    const a = LID[3], b = LID[2], ha = lidRise(th, 0), hb = lidRise(th, 1);
    const quad = [add2(a, ha), add2(b, hb), b, a];
    const c = mul2(quad.reduce((s, q) => add2(s, q), [0, 0]), 0.25);
    // the dark rim: the same quad a touch bigger and a touch lower (the lid's thickness)
    const rim = quad.map((q) => add2(add2(c, mul2(sub2(q, c), 1.045)), [-0.015, 0.03]));
    const [u, w] = LOGO_UV, hu = lerp2(ha, hb, u);
    const logo = add2(add2(a, mul2(sub2(b, a), u)), mul2(hu, w));
    const flat = Math.abs(cross2(sub2(b, a), hu)) / Math.abs(cross2(sub2(b, a), lerp2(sub2(LID[0], LID[3]), sub2(LID[1], LID[2]), u)));
    return { quad, rim, logo, flat, edge: (k) => lerp2(quad[0], quad[1], k) };
  }
  function codingPose(t) {
    // 1. the closed laptop hops in from the right and lands
    const sl = seg(t, 0, 0.45), slide = Ease.outBack(sl, 1.2);
    const lx = 0.9 * (1 - slide), ly = -0.32 * Math.sin(Math.PI * Math.min(1, sl * 1.05)) * (1 - sl * 0.3);
    const land = t > 0.45 ? Math.exp(-(t - 0.45) * 10) * Math.sin((t - 0.45) * 30) : 0;
    // 2. hands pop out, the right one catches the front edge of the shut lid and swings it up on its
    // hinge, riding the edge most of the way; the lid overshoots a touch, wobbles and settles
    const grow = Ease.outCubic(seg(t, 0.42, 0.68));
    // (a little crack first as he gets his hand under it, then one smooth swing up)
    const crack = rad(14) * Ease.outCubic(seg(t, 0.62, 0.74));
    let th = crack + (LID_OPEN - rad(14)) * Ease.inOutCubic(seg(t, 0.78, 1.2));
    if (t > 1.2) th *= 1 + 0.03 * Math.sin((t - 1.2) * 22) * Math.exp(-(t - 1.2) * 6);
    const open = th / LID_OPEN, L = lidPose(th), Bs = basePose(open);
    const grip = clamp(seg(t, 0.46, 0.62) - Ease.inOutCubic(seg(t, 1.04, 1.3)));
    // 3. the screen flickers on
    const st = t - 1.22;
    const on = st < 0 ? 0 : st < 0.06 ? 1 : st < 0.13 ? 0.25 : st < 0.2 ? 1 : 0.86 + 0.14 * Math.sin(st * 3.1);
    // 4. typing: two bursts, a pause to read, then a big "enter" with sparkles (3.4 s loop)
    const tt = Math.max(0, t - 1.3), cyc = tt % 3.4, typing = t > 1.3 && (cyc < 1.2 || (cyc > 1.5 && cyc < 2.6)) ? 1 : 0;
    const phase = (ph) => (tt * 22 + ph) / TAU;
    const tap = (ph) => typing * Math.max(0, Math.sin(tt * 22 + ph));
    const enterLift = t > 1.3 ? Ease.outCubic(seg(cyc, 2.6, 2.85)) * (1 - Ease.inQuad(seg(cyc, 2.85, 2.93))) : 0;
    const enterHit = t > 1.3 && cyc > 2.93 ? Math.exp(-(cyc - 2.93) * 9) : 0;
    const tl = tap(0), tr = tap(Math.PI * 0.9);

    const onLid = (q) => [q[0] + lx, q[1] + ly];
    const keyL = C(292, 312), keyR = C(360, 300);
    const tipL = [keyL[0] + lx, keyL[1] + ly - tl * 0.09 - enterLift * 0.04];
    const restR = [keyR[0] + lx, keyR[1] + ly - tr * 0.09 - enterLift * 0.36];
    // his right hand sits on the lid's free edge (a third of the way along) and rides it up
    const edgePt = onLid(L.edge(0.34)), target = [edgePt[0] - 0.02, edgePt[1] - 0.17];
    const tipR = lerp2(restR, target, Ease.inOutCubic(grip));
    // his hands: the round floating hands (as in the wave), popping out of him with the same
    // overshoot, then the right one grabs the lid and both tap the keys, left and right in turn
    const pop2 = Ease.outBack(seg(t, 0.42, 0.68), 2.2), hr = 0.235 * (0.55 + 0.45 * Ease.outCubic(seg(t, 0.42, 0.6)));
    const hand = (id, from, tip, press) => {
      const p = lerp2(from, tip, pop2);
      return { id, d: circ(1), fill: 'body', x: p[0], y: p[1] - 0.03 + 0.03 * press, s: hr, sx: 1 + 0.12 * press, sy: 1 - 0.14 * press, opacity: grow > 0.02 ? 1 : 0 };
    };
    const arms = [hand('handL', C(232, 272), tipL, tl), hand('handR', C(300, 250), tipR, Math.max(tr, enterHit))];
    // tiny key taps popping up under each hand
    const taps = [[tipL, 0], [restR, Math.PI * 0.9]].map(([tp, ph], i) => {
      const u = phase(ph) % 1, v = u < 0.25 ? 0 : (u - 0.25) / 0.6;
      return { id: 'tick' + i, d: rr(-0.025, -0.012, 0.05, 0.024, 0.012), fill: DARK, x: tp[0] + 0.02, y: tp[1] - 0.12 - v * 0.14, opacity: typing && v < 1 ? (1 - v) * 0.7 : 0 };
    });
    const sp = enterHit > 0.02 ? [0, 1, 2].map((i) => {
      const top = onLid(L.edge(0.25 + i * 0.25)), k = 1 - enterHit;
      return { id: 'spark' + i, d: sparkle(top[0], top[1] - 0.12 - k * 0.25 - (i === 1 ? 0.08 : 0), 0.07 + 0.03 * (i === 1)), fill: DARK, opacity: enterHit, s: 1 };
    }) : [];

    // eyes: watch it arrive, widen when the screen lights up, then read along while typing
    const wide = Ease.outCubic(seg(st, 0, 0.15)) * (1 - seg(st, 0.35, 0.7));
    const read = t > 1.3 ? Math.sin(tt * 4.2) * 3 * typing + (cyc > 1.2 && cyc < 1.5 ? -4 : 0) : 0;
    const E = { ...NEUTRAL_EYE, sx: 1 + 0.06 * wide, sy: 1 + 0.12 * wide };
    const lean = t < 0.72 ? 2.5 * Ease.outCubic(seg(t, 0.1, 0.5)) : t < 1.08 ? -2.5 * Math.sin(seg(t, 0.72, 1.08) * Math.PI) : 2 + 1.2 * typing * Math.abs(Math.sin(tt * 11));
    return pose({
      sil: { k: 1, tail: 1 },
      gaze: { yaw: REST.yaw + 10 + read, pitch: REST.pitch - 6 - 4 * (1 - grow), roll: 0 },
      eyes: [E, E],
      props: [
        { id: 'screenGlow', d: 'M-150 0A150 150 0 1 0 150 0A150 150 0 1 0 -150 0Z', fill: 'glow', x: 2.15 + lx, y: 0.5 + ly, opacity: on * 0.85 * open, s: 0.9 + 0.12 * on, back: true },
        // base: its side (a darker band) under its top face, both edged dark; the lid sits on it
        { id: 'baseSide', d: PR(Bs.side, 0.03), fill: open > 0.6 ? DARK : 'deep', stroke: DARK, sw: 2.4, x: lx, y: ly, opacity: clamp(sl * 3), sy: 1 - 0.08 * land, ax: 0.8, ay: 1.2 },
        { id: 'deck', d: PR(Bs.face, 0.03), fill: 'body', stroke: DARK, sw: 2.4, x: lx, y: ly, opacity: clamp(sl * 3), sy: 1 - 0.08 * land, ax: 0.8, ay: 1.2 },
        { id: 'keys', d: P(KEYS), fill: DARK, x: lx, y: ly, opacity: clamp(sl * 3) * clamp((open - 0.3) * 3) },
        { id: 'lidSide', d: PR(slab(L.quad, 0.08), 0.03), fill: 'deep', stroke: DARK, sw: 2.4, x: lx, y: ly, opacity: clamp(sl * 3) * clamp(1 - open * 4), sy: 1 - 0.08 * land, ax: 0.8, ay: 1.2 },
        { id: 'lidEdge', d: PR(L.rim, 0.08), fill: DARK, x: lx, y: ly, opacity: clamp(sl * 3), sy: 1 - 0.08 * land, ax: 0.8, ay: 1.2 },
        { id: 'lid', d: PR(L.quad, 0.07), fill: 'body', stroke: DARK, sw: 2.4 * clamp(1 - open * 3), x: lx, y: ly, opacity: clamp(sl * 3), sy: 1 - 0.08 * land, ax: 0.8, ay: 1.2 },
        { id: 'logo', d: `M${f2(-0.11 * U)} 0A${f2(0.11 * U)} ${f2(0.11 * U)} 0 1 0 ${f2(0.11 * U)} 0A${f2(0.11 * U)} ${f2(0.11 * U)} 0 1 0 ${f2(-0.11 * U)} 0Z`, fill: DARK, x: L.logo[0] + lx, y: L.logo[1] + ly, opacity: clamp(sl * 3), sy: Math.max(0.12, L.flat) },
        ...arms,
        ...taps,
        ...sp,
      ],
      xf: { tx: -0.95, rot: lean, px: -0.2, py: 1, sy: 1 - 0.02 * enterHit - 0.01 * typing * Math.abs(Math.sin(tt * 11)) },
    });
  }

  // ---------------------------------------------------------------- agent states (round 2)
  // colour mix for tints (#rrggbb)
  function mixHex(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = (sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, clamp(t)));
    return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
  }
  // an arc around (cx, cy) in body units, from angle a0 to a1 (radians, clockwise on screen)
  const arcD = (R, a0, a1, cx = 0, cy = 0) => {
    const x0 = (cx + Math.cos(a0) * R) * U, y0 = (cy + Math.sin(a0) * R) * U, x1 = (cx + Math.cos(a1) * R) * U, y1 = (cy + Math.sin(a1) * R) * U;
    return `M${f2(x0)} ${f2(y0)}A${f2(R * U)} ${f2(R * U)} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f2(x1)} ${f2(y1)}`;
  };
  // where his eyes sit across when he looks straight ahead (the pause bars grow from there)
  const PAUSE_X = Math.max(0.24, Math.sin(rad(REST.split)) * 1.02);

  // ---- voice: a live level fed by the app (buddy.voice), else a made-up speech rhythm
  const VOICE = { now: 0, level: 0, at: -10, onsets: [], armed: true, lastOn: -10, n: 0 };
  // syllables [start, length, stress]: words of 1-4 syllables, short gaps, now and then a breath
  const SYL = (() => {
    const r = rng(7781), out = [];
    let t = 0.3;
    while (t < 900) {
      const n = 1 + Math.floor(r() * 4);
      for (let i = 0; i < n; i++) { const len = 0.12 + r() * 0.1; out.push([t, len, 0.5 + r() * 0.5]); t += len + 0.025 + r() * 0.05; }
      t += r() < 0.22 ? 0.45 + r() * 0.45 : 0.1 + r() * 0.16;
    }
    return out;
  })();
  function sylAt(t) {
    let lo = 0, hi = SYL.length - 1, k = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (SYL[m][0] <= t) { k = m; lo = m + 1; } else hi = m - 1; }
    return k;
  }
  // level 0..1 and the stressed syllables of the last second (each one sends a ripple)
  function voiceAt(t, offset) {
    const V = VOICE;
    if (V.now - V.at < 0.3) return { level: V.level, beats: V.onsets.map((o) => ({ id: 'e' + o.n, age: V.now - o.t })) };
    const tt = t + offset, k = sylAt(tt), beats = [];
    let level = 0;
    if (k >= 0) { const [s0, len, amp] = SYL[k], p = (tt - s0) / len; if (p < 1) level = amp * Math.pow(Math.sin(Math.PI * p), 0.6); }
    for (let j = k; j >= 0 && beats.length < 4; j--) {
      const age = tt - SYL[j][0];
      if (age > 1.1 || SYL[j][0] < offset) break;
      if (SYL[j][2] > 0.62) beats.push({ id: 's' + j, age });
    }
    return { level, beats };
  }

  // Speaking: he talks with his whole bubble (a springy pulse from his base on every syllable)
  // and each stressed syllable sends a ripple out from his face
  function speakingPose(t) {
    const { level: v, beats } = voiceAt(t, 0);
    const c = rad(-18);
    const props = [];
    for (const b of beats) {
      const a = b.age / 0.85;
      if (a < 0 || a >= 1) continue;
      const R = 1.22 + 0.62 * Ease.outCubic(a), half = rad(19 + 13 * a);
      props.push({ id: 'say' + b.id, d: arcD(R, c - half, c + half), stroke: 'body', sw: 14 - 8 * a, opacity: Math.pow(1 - a, 1.3), back: true });
    }
    return pose({
      sil: { k: 1 + 0.02 * v },
      gaze: { yaw: REST.yaw + 2, pitch: REST.pitch + 2 + 4 * v, roll: 0 },
      eyes: [{ ...NEUTRAL_EYE, sy: 1 + 0.08 * v }, { ...NEUTRAL_EYE, sy: 1 + 0.08 * v }],
      props,
      xf: { sy: 1 + 0.05 * v, sx: 1 - 0.018 * v, rot: -1.6 * v, py: 1 },
    });
  }

  // Listening (as Grok Bot does: attentive, present but not prominent): he turns to face you,
  // tilts his head a little and leans in, eyes open and soft-reacting to your voice, and gives a
  // small "mm-hm" nod now and then. No extra symbols around him.
  function listeningPose(t) {
    const { level: v } = voiceAt(t, 41.7);
    const intro = Ease.inOutSine(seg(t, 0, 0.6));
    const nc = (t + 0.9) % 2.8, nod = nc < 0.55 ? Math.sin((Math.PI * nc) / 0.55) : 0;
    const tilt = intro * (4 + 1 * Math.sin(t * 0.8));
    const E = { ...NEUTRAL_EYE, sx: 1 + 0.03 * intro, sy: 1 + (0.07 + 0.06 * v) * intro };
    return pose({
      gaze: { yaw: lerp(REST.yaw, 1.5 + 2 * Math.sin(t * 0.55), intro), pitch: lerp(REST.pitch, 3, intro) - 8 * nod + 2 * v, roll: 0 },
      eyes: [E, E],
      xf: { rot: tilt, s: 1 + 0.035 * intro + 0.008 * v, ty: 0.035 * nod, py: 1 },
    });
  }


  // Waiting (typing): he shrinks into the first of three dots, the other two pop out of him,
  // and a wave runs along them; his eyes follow the wave
  const TYPE = { y: 0.1, gap: 0.68, r: 0.31, k: 0.39, period: 1.3, lift: 0.18 };
  // Waiting: a row of three dots, he hops along them and back
  const TYPE_SPOTS = [0, 1, 2].map((i) => [-TYPE.gap + i * TYPE.gap, TYPE.y]);
  function typingPose(t) {
    // the dots bob in a little wave while they wait for him
    const spots = TYPE_SPOTS.map((q, i) => [q[0], q[1] - 0.05 * Math.max(0, Math.sin(t * 5.2 - i * 0.9)) * seg(t, 0.6, 1)]);
    return hopPose(t, spots, (n) => [0, 1, 2, 1][n % 4], { k: TYPE.k, r: TYPE.r * 0.92, step: 0.56, start: 0.7, flip: true });
  }

  // Connecting: a comet runs round him on a faint ring and his eyes chase its head
  function connectingPose(t) {
    const R = 1.3, head = t * 4.1 + 1.1 * Math.sin(t * 2.05), len = rad(75 + 55 * Math.sin(t * 2.05 + 1.2));
    const grow = Ease.outBack(seg(t, 0, 0.45), 1.7);
    const props = [{ id: 'track', d: arcD(R, 0, TAU - 1e-3), stroke: 'body', sw: 8, opacity: 0.18, back: true, s: grow }];
    const n = 7;
    for (let j = 0; j < n; j++) {
      const a1 = head - (len * j) / n, a0 = head - (len * (j + 1)) / n;
      props.push({ id: 'comet' + j, d: arcD(R, a0, a1 + 0.02), stroke: 'body', sw: 10 - j * 0.9, opacity: Math.pow(1 - j / n, 1.4), back: true, s: grow, cap: j === 0 ? 'round' : 'butt' });
    }
    return pose({
      sil: { k: 0.86 + 0.015 * Math.sin(t * 4.1) },
      gaze: { yaw: REST.yaw * 0.3 + Math.cos(head) * 15, pitch: 2 - Math.sin(head) * 10, roll: 0 },
      props,
    });
  }

  // Paused: his eyes stretch into the two bars of a pause sign cut through him, his colour
  // calms down and he breathes very slowly
  function pausedPose(t) {
    const p = Ease.inOutCubic(seg(t, 0.05, 0.5)), fade = seg(t, 0.27, 0.4);
    const br = 1 + 0.014 * Math.sin((t - 0.7) * 1.6) * seg(t, 0.7, 1.6);
    return pose({
      sil: { k: br },
      gaze: { yaw: lerp(REST.yaw, 0, p), pitch: lerp(REST.pitch, 0, p), roll: 0 },
      eyes: [{ ...NEUTRAL_EYE, sx: 1 - 0.3 * p, sy: 1 + 0.55 * p }, { ...NEUTRAL_EYE, sx: 1 - 0.3 * p, sy: 1 + 0.55 * p }],
      eyeAlpha: 1 - fade,
      pause: Ease.outBack(seg(t, 0.25, 0.62), 1.7),
      tint: { color: '#c9d6a6', amt: 0.42 * p },
    });
  }

  // Offline: he greys out and droops; a wifi sign over his head keeps trying: the bars light up one
  // by one while he looks up hopefully, then it fails, the slash draws back across and he sighs
  const WIFI = { x: 0.2, y: -1.32, r: [0.15, 0.29, 0.43], dim: '#bcc3b0', slash: '#6b7360' };
  function offlinePose(t) {
    const cyc = t < 1.1 ? -1 : (t - 1.1) % 3.8;
    const lit = (i) => (cyc < 0 || cyc > 1.25 ? 0 : seg(cyc, 0.15 + i * 0.24, 0.3 + i * 0.24) * (cyc > 1.1 ? 1 - seg(cyc, 1.1, 1.25) : 1));
    const slash = cyc < 0 ? Ease.outCubic(seg(t, 0.45, 0.8)) : cyc < 0.2 ? 1 - seg(cyc, 0, 0.2) : cyc < 1.15 ? 0 : Ease.outCubic(seg(cyc, 1.15, 1.4));
    const hope = cyc < 0 ? 0 : Math.min(seg(cyc, 0.05, 0.4), 1 - seg(cyc, 1.2, 1.6));
    const sigh = cyc < 0 ? 0 : Math.sin(Math.PI * seg(cyc, 1.45, 2.4));
    const pop = Ease.outBack(seg(t, 0.15, 0.5), 2.2);
    const fail = cyc > 1.15 && cyc < 1.6 ? Math.sin((cyc - 1.15) * 40) * 2.5 * (1 - seg(cyc, 1.15, 1.6)) : 0;
    const props = [];
    const at = { x: WIFI.x, y: WIFI.y, s: pop, ax: WIFI.x, ay: WIFI.y + 0.2, rot: fail };
    props.push({ id: 'wdot', d: arcD(0.055, 0, TAU - 1e-3, WIFI.x, WIFI.y), fill: WIFI.dim, ...at, x: 0, y: 0 });
    WIFI.r.forEach((r, i) => {
      const d = arcD(r, rad(-135), rad(-45), WIFI.x, WIFI.y);
      props.push({ id: 'wbar' + i, d, stroke: WIFI.dim, sw: 8, ...at, x: 0, y: 0 });
      const L = lit(i + 1);
      if (L > 0.01) props.push({ id: 'wlit' + i, d, stroke: 'body', sw: 8.5, opacity: L, ...at, x: 0, y: 0 });
    });
    const s0 = WIFI.r[2] * 0.95;
    props.push({ id: 'wslash', d: `M${f2((WIFI.x - s0 * 0.8) * U)} ${f2((WIFI.y - s0 * 1.05) * U)}L${f2((WIFI.x + s0 * 0.8) * U)} ${f2((WIFI.y + s0 * 0.25) * U)}`, stroke: WIFI.slash, sw: 8, dash: slash, ...at, x: 0, y: 0 });
    return pose({
      sil: { k: 1 },
      gaze: { yaw: REST.yaw - 4 + 4 * hope, pitch: REST.pitch - 9 + 24 * hope, roll: 0 },
      eyes: [{ ...NEUTRAL_EYE, lid: 0.42 - 0.3 * hope + 0.12 * sigh, lidAngle: -12 }, { ...NEUTRAL_EYE, lid: 0.42 - 0.3 * hope + 0.12 * sigh, lidAngle: -12 }],
      props,
      xf: { sy: 0.975 - 0.03 * sigh + 0.02 * hope, sx: 1.012 + 0.015 * sigh, py: 1 },
      tint: { color: '#c3c8b8', amt: 0.62 - 0.18 * hope },
    });
  }

  // Blocked / needs help: he looks out at you, worried, and bounces on tiptoe in little bursts to
  // get your attention (wiggling side to side); between bursts a sweat drop slides down his head and
  // he glances around for someone... and tries again. (The orange status dot is set by the app.)
  const sweat = (r) => {
    const q = (x, y) => f2(x * r * U) + ' ' + f2(y * r * U);
    return `M${q(0, -1.75)}C${q(0.42, -1.05)} ${q(1, -0.5)} ${q(1, 0)}C${q(1, 0.56)} ${q(0.56, 1)} ${q(0, 1)}C${q(-0.56, 1)} ${q(-1, 0.56)} ${q(-1, 0)}C${q(-1, -0.5)} ${q(-0.42, -1.05)} ${q(0, -1.75)}Z`;
  };
  function blockedPose(t) {
    const T = 2.9, cyc = t < 0.55 ? -1 : (t - 0.55) % T;
    const wu = cyc < 0 ? 0 : seg(cyc, 0, 1.35), env = cyc >= 0 && cyc < 1.35 ? Math.sqrt(Math.sin(Math.PI * wu)) : 0;
    const wv = Math.sin(wu * 3 * TAU) * env; // side-to-side wiggle
    const bounce = env * Math.abs(Math.sin(wu * 3 * Math.PI)); // a little tiptoe hop on every wiggle
    const props = [];
    // the sweat drop: pops on at the top of his head while he waits, slides down and fades
    const dU = cyc < 0 ? -1 : seg(cyc, 1.45, 2.75);
    if (dU > 0 && dU < 1) {
      props.push({ id: 'sweat', d: sweat(0.1), fill: '#a8dcff', stroke: '#4fa3dc', sw: 2.4, x: -0.5, y: -0.86 + 0.16 * Ease.inQuad(dU), s: Ease.outBack(seg(dU, 0, 0.18), 2.6), opacity: 1 - seg(dU, 0.75, 1) });
    }
    // eyes: wide and hopeful at you while bouncing; worried glances around while waiting
    const hopeful = env, look = cyc < 0 ? 0 : -15 * Math.sin(Math.PI * seg(cyc, 1.6, 2.05)) + 17 * Math.sin(Math.PI * seg(cyc, 2.05, 2.55));
    const sigh = cyc < 0 ? 0 : Math.sin(Math.PI * seg(cyc, 1.4, 2.0));
    const E1 = { ...NEUTRAL_EYE, lid: 0.2 - 0.14 * hopeful + 0.06 * sigh, lidAngle: -18, sy: 1 + 0.07 * hopeful, sx: 1 + 0.02 * hopeful };
    return pose({
      sil: { k: 1, tail: 1 },
      gaze: { yaw: REST.yaw - 9 + look + 3 * wv, pitch: REST.pitch - 3 + 6 * hopeful - 4 * sigh, roll: 0 },
      eyes: [E1, E1],
      props,
      xf: { ty: -0.05 * bounce, sy: 1 + 0.03 * bounce - 0.02 * sigh, sx: 1 - 0.015 * bounce + 0.012 * sigh, rot: 3.2 * wv, py: 1 },
    });
  }

  // ---------------------------------------------------------------- agentic states (his own body, with
  // a few parts beside him). INK: a soft black for tools held in front of him (reads on every colour).
  const INK = '#1d1d22';
  const circ = (r) => { const R = f2(r * U); return `M${'-' + R} 0A${R} ${R} 0 1 0 ${R} 0A${R} ${R} 0 1 0 ${'-' + R} 0Z`; };
  const HAPPY = [{ ...NEUTRAL_EYE, arch: 1, tilt: 7 }, { ...NEUTRAL_EYE, arch: 1, tilt: -7 }];
  // a gear: n teeth, outer / root radius, with a hole (drawn the other way round, so it stays open)
  function gearPath(n, ro, ri, hole) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, w = TAU / n;
      pts.push([Math.cos(a) * ri, Math.sin(a) * ri], [Math.cos(a + w * 0.12) * ro, Math.sin(a + w * 0.12) * ro],
        [Math.cos(a + w * 0.45) * ro, Math.sin(a + w * 0.45) * ro], [Math.cos(a + w * 0.57) * ri, Math.sin(a + w * 0.57) * ri]);
    }
    const h = f2(hole * U);
    return PR(pts, 0.025) + `M${h} 0A${h} ${h} 0 1 0 -${h} 0A${h} ${h} 0 1 0 ${h} 0Z`;
  }

  // Searching: he becomes the magnifying glass (as on the symbol sheet): his body is the ring, his
  // eyes look out through the lens and the handle grows out of him. The glass sweeps in a slow figure
  // of eight; every few seconds it stops, leans in and peers (lens a touch bigger)
  function searchingPose(t) {
    const m = Ease.outBack(seg(t, 0.05, 0.5), 1.5), mh = Ease.outCubic(seg(t, 0.25, 0.65));
    const u = Math.max(0, t - 0.55), cyc = u % 4.2, peer = Math.sin(Math.PI * seg(cyc, 3.0, 4.0));
    const ph = 1.5 * (Math.floor(u / 4.2) * 3.2 + Math.min(cyc, 3.0) + Math.max(0, cyc - 4.0)); // stops while he peers
    const sx = Math.sin(ph), sy = Math.sin(ph * 2);
    const K = 0.76, cx = -0.14, cy = -0.18, hole = 0.5 * clamp(m), a = rad(45);
    const h0 = [cx + Math.cos(a) * K * 0.9, cy + Math.sin(a) * K * 0.9], h1 = [h0[0] + Math.cos(a) * 0.62, h0[1] + Math.sin(a) * 0.62];
    const E = { ...NEUTRAL_EYE, sx: 0.72 * (1 + 0.04 * peer), sy: 0.72 * (1 + 0.08 * peer) };
    return pose({
      sil: { k: K, cx, cy, tail: 0 },
      gaze: { yaw: REST.yaw - 9 + 9 * sx, pitch: REST.pitch - 8 + 4 * sy, roll: 0 }, eyes: [E, E],
      lens: { x: cx, y: cy, r: hole },
      props: [
        { id: 'glass', d: circ(1), fill: 'glass', x: cx, y: cy, s: hole + 0.03, back: true, opacity: hole > 0.01 ? 1 : 0 },
        { id: 'grip', d: `M${f2(h0[0] * U)} ${f2(h0[1] * U)}L${f2(h1[0] * U)} ${f2(h1[1] * U)}`, stroke: 'body', sw: 34, cap: 'round', dash: mh, back: true },
        { id: 'shine', d: 'M-30 -14A33 33 0 0 1 -12 -31', stroke: '#ffffff', sw: 7, cap: 'round', x: cx, y: cy, opacity: 0.85 * clamp(seg(t, 0.4, 0.7)), s: hole / 0.5 },
      ],
      xf: { tx: 0.1 * sx, ty: 0.05 * sy - 0.04 * peer, rot: 7 * sx, s: 1 + 0.07 * peer, px: cx, py: cy },
    });
  }

  // Files: he becomes a folder (as on the symbol sheet): his body is the front, the back with its tab
  // stands up behind him. A sheet slides up out of him, he looks up at it, it drops back in (a little
  // bounce of the folder) and the next one comes up
  function filesPose(t) {
    const m = Ease.outBack(seg(t, 0.05, 0.45), 1.8), u = Math.max(0, t - 0.6), cyc = u % 3.2;
    const up = t < 0.6 ? 0 : cyc < 0.5 ? Ease.outBack(seg(cyc, 0, 0.5), 1.6) : cyc < 2.2 ? 1 : 1 - Ease.inCubic(seg(cyc, 2.2, 2.6));
    const flap = cyc > 2.55 && cyc < 2.95 ? Math.sin(Math.PI * seg(cyc, 2.55, 2.95)) : 0;
    const py = -0.42 - 0.62 * up, lines = [0, 1, 2].map((j) => ({ id: 'fl' + j, d: `M${f2(-0.42 * U)} 0L${f2((0.42 - 0.18 * (j === 2)) * U)} 0`, stroke: '#c9c9d2', sw: 6, cap: 'round', y: py + 0.2 + j * 0.17, back: true, opacity: clamp(m * 2) }));
    return pose({
      sil: { shape: 'folder', k: 1, tail: 0, cy: 0.18 },
      gaze: { yaw: REST.yaw - 3, pitch: REST.pitch + 2 + 9 * up, roll: 0 },
      props: [
        { id: 'folderBack', d: PR([[-1.02, -0.9], [-0.34, -0.9], [-0.2, -0.74], [1.02, -0.74], [1.02, 0.5], [-1.02, 0.5]], 0.12), fill: 'soft', back: true, s: m, ax: 0, ay: 0.5 },
        { id: 'sheet', d: rr(-0.62, 0, 1.24, 1.0, 0.07), fill: '#ffffff', stroke: '#dcdce4', sw: 3, y: py, back: true, opacity: clamp(m * 2) },
        ...lines,
      ],
      xf: { sy: 1 - 0.05 * flap, sx: 1 + 0.03 * flap, py: 1 },
    });
  }

  // Reading: an open book in front of him. His eyes run along a line and flick back for the next,
  // three lines a page, then the page turns
  function readingPose(t) {
    const g = Ease.outBack(seg(t, 0.05, 0.5), 1.8), u = Math.max(0, t - 0.5);
    const LINE = 1.15, PAGE = LINE * 3 + 0.7, pc = u % PAGE, line = Math.min(2, Math.floor(pc / LINE)), lu = (pc % LINE) / LINE;
    const turning = pc > LINE * 3, tu = seg(pc, LINE * 3, LINE * 3 + 0.55);
    // along the line (slow), then a quick flick back
    const along = turning ? 1 - Ease.inOutSine(seg(pc, LINE * 3, LINE * 3 + 0.25)) : lu < 0.82 ? Ease.inOutSine(lu / 0.82) : 1 - Ease.inOutSine((lu - 0.82) / 0.18);
    const yaw = REST.yaw - 15 + 30 * along, pitch = REST.pitch - 9 - 3.5 * line;
    const E = { ...NEUTRAL_EYE, lid: 0.14, lidAngle: 4 };
    const by = 0.58 + 0.5 * (1 - g);
    const page = (sgn) => [[0, 0.36], [sgn * 0.6, 0.28], [sgn * 0.6, 0.82], [0, 0.9]];
    const lines = [];
    for (let j = 0; j < 3; j++) for (const sgn of [-1, 1]) {
      const y = 0.44 + j * 0.13, x0 = sgn < 0 ? -0.5 : 0.1, x1 = sgn < 0 ? -0.1 : 0.5;
      const read = sgn < 0 && (j < line || (j === line && !turning)) ? 1 : 0;
      lines.push({ id: `ln${j}${sgn}`, d: `M${f2(x0 * U)} ${f2(y * U)}L${f2(x1 * U)} ${f2(y * U)}`, stroke: read ? '#9a9aa6' : '#c9c9d2', sw: 5, cap: 'round', y: by - 0.58, opacity: clamp(g * 2) * (turning && sgn > 0 ? 1 - tu : 1) });
    }
    const flip = turning ? Math.cos(Math.PI * Ease.inOutSine(tu)) : 1; // the right page swings over to the left
    return pose({
      gaze: { yaw, pitch, roll: 0 }, eyes: [E, E],
      props: [
        { id: 'cover', d: PR([[0, 0.3], [0.68, 0.21], [0.68, 0.9], [0, 0.98], [-0.68, 0.9], [-0.68, 0.21]], 0.06), fill: INK, y: by - 0.58, s: g, ax: 0, ay: 0.6 },
        { id: 'pageL', d: PR(page(-1), 0.04), fill: '#ffffff', y: by - 0.58, s: g, ax: 0, ay: 0.6 },
        { id: 'pageR', d: PR(page(1), 0.04), fill: '#ffffff', y: by - 0.58, s: g, ax: 0, ay: 0.6 },
        ...lines,
        { id: 'pageTurn', d: PR(page(1), 0.04), fill: '#f1f1f5', stroke: '#d6d6de', sw: 2, y: by - 0.58, sx: flip, opacity: turning ? 1 : 0, ax: 0, ay: 0.6 },
      ],
      xf: { rot: -2 + 3 * along, py: 1 },
    });
  }

  // Using a tool: two gears turn beside him, meshed; now and then they catch, he gives them a
  // determined shove and they spin up again
  function toolPose(t) {
    const g1 = pop(t, 0.1, 0.5), g2 = pop(t, 0.25, 0.65), u = Math.max(0, t - 0.4);
    const cyc = u % 3.6, jam = cyc > 2.5 && cyc < 3.0, shove = Math.sin(Math.PI * seg(cyc, 2.85, 3.25));
    // angle: steady, slowing to a stop for the jam, a burst after the shove
    const base = Math.floor(u / 3.6) * 3.6 * 70 + (cyc < 2.5 ? cyc * 70 : cyc < 3.0 ? 2.5 * 70 + (1 - Math.pow(1 - seg(cyc, 2.5, 3.0), 2)) * 12 : 2.5 * 70 + 12 + (cyc - 3.0) * 130);
    const wob = jam ? Math.sin(cyc * 60) * 1.5 : 0;
    const E = { ...NEUTRAL_EYE, lid: 0.3 + 0.15 * shove, lidBar: 1 - shove, lidAngle: 16 * shove };
    return pose({
      gaze: { yaw: REST.yaw + 14 - 4 * shove, pitch: REST.pitch + 9, roll: 0 }, eyes: [E, E],
      props: [
        { id: 'gearA', d: gearPath(9, 0.38, 0.29, 0.1), fill: 'body', x: 1.0, y: -0.92, rot: base + wob, s: g1 },
        { id: 'gearB', d: gearPath(7, 0.28, 0.2, 0.075), fill: 'body', x: 1.5, y: -0.38, rot: -base * (9 / 7) + 20 + wob, s: g2 },
      ],
      xf: { rot: 5 * shove, tx: 0.05 * shove, py: 1 },
    });
  }

  // Progress: he fills up from the bottom like a gauge (a deeper shade of himself) and watches it rise;
  // full, he cheers (^ ^ and a bounce), then it empties and starts again. Buddy.progress (0..1) sets it.
  function progressPose(t) {
    const u = Math.max(0, t - 0.3), cyc = u % 6.2;
    const stall = (x) => x + 0.04 * Math.sin(x * 14); // small pauses on the way up, like a real download
    const v = cyc < 4.4 ? clamp(stall(Ease.inOutSine(cyc / 4.4))) : cyc < 5.5 ? 1 : 1 - Ease.inQuad(seg(cyc, 5.5, 6.2));
    const full = cyc >= 4.4 && cyc < 5.5, cheer = full ? Math.sin(Math.PI * seg(cyc, 4.4, 5.5)) : 0;
    const hop = full ? Math.abs(Math.sin(seg(cyc, 4.4, 5.2) * Math.PI * 2)) * (cyc < 5.2 ? 1 : 0) : 0;
    const E = full ? HAPPY : [NEUTRAL_EYE, NEUTRAL_EYE];
    return pose({
      gaze: { yaw: REST.yaw - 4, pitch: REST.pitch - 10 + 16 * v + 3 * cheer, roll: 0 }, eyes: E,
      level: { a: clamp(t / 0.3), v, t },
      xf: { ty: -0.12 * hop, sy: 1 + 0.03 * hop, sx: 1 - 0.02 * hop, py: 1 },
    });
  }

  // Muted: your mic is off, and he becomes the microphone. His body stretches up into the mic's
  // head (his own eyes stay on it), the holder swings up around him, the stand and base drop in
  // under it, then a slash cuts right through him like a mute sign. Now and then he peeks down at
  // the slash and gives a tiny shake, "still muted".
  // the slash: a 45 degree bar from above the holder's left tip down past its right side, under
  // his eyes, with an even gap cut round it through his head and the holder (classic mic-off sign)
  const MIC_CY = -0.2, MIC_SLASH = 'M-92 -58L70 104', MIC_BAR = 14, MIC_GAP = 8;
  function mutedPose(t) {
    const hold = Ease.outBack(seg(t, 0.18, 0.5), 1.6), stem = Ease.outBack(seg(t, 0.3, 0.58), 2), base = Ease.outBack(seg(t, 0.38, 0.66), 2.2);
    const cut = Ease.inOutCubic(seg(t, 0.62, 0.9));
    const hit = t > 0.9 ? Math.exp(-(t - 0.9) * 8) * Math.sin((t - 0.9) * 34) : 0;
    const cyc = t < 1.6 ? -1 : (t - 1.6) % 4;
    const peek = cyc < 0 ? 0 : Math.sin(Math.PI * seg(cyc, 2.2, 3.3));
    const shake = cyc < 0 ? 0 : Math.sin(seg(cyc, 2.75, 3.15) * Math.PI * 4) * Math.sin(Math.PI * seg(cyc, 2.75, 3.15));
    const br = 0.008 * Math.sin(t * 1.9);
    const yH = MIC_CY + 0.2; // the holder hugs the lower half of the head
    return pose({
      sil: { shape: 'mic', k: 1 + br, tail: 0, cy: MIC_CY },
      gaze: { yaw: REST.yaw - 11 - 4 * peek, pitch: REST.pitch + 19 - 7 * peek, roll: 0 },
      eyes: SMALL_EYES(0.8),
      props: [
        { id: 'micHold', d: 'M-84 -36V0A84 84 0 0 0 84 0V-36', stroke: 'body', sw: 15, cap: 'round', back: true, y: yH, s: hold, ax: 0, ay: 0.84 },
        { id: 'micStem', d: 'M0 0V30', stroke: 'body', sw: 15, cap: 'round', y: yH + 0.84, s: stem, ax: 0, ay: 0 },
        { id: 'micBase', d: 'M-46 0H46', stroke: 'body', sw: 15, cap: 'round', y: yH + 1.18, s: base, ax: 0, ay: 0 },
      ],
      slash: { d: MIC_SLASH, w: MIC_BAR + 2 * MIC_GAP, bar: MIC_BAR, dash: cut },
      xf: { rot: 2.5 * shake + 2 * hit, sy: 1 - 0.03 * hit, sx: 1 + 0.02 * hit, py: 1.3 },
    });
  }

  // Interrupted: you cut in while he was talking. He stops mid-word: his last ripple pulls back
  // into him, he jolts back with wide eyes, blinks, and settles to listen (Listening follows).
  function interruptedPose(t) {
    const jolt = Math.sin(Math.PI * seg(t, 0, 0.22)) * (1 - seg(t, 0.22, 0.5) * 0.4);
    const wide = Math.sin(Math.PI * seg(t, 0.02, 0.55));
    const blink = Math.sin(Math.PI * seg(t, 0.55, 0.75));
    const pull = seg(t, 0, 0.3), c = rad(-18), half = rad(28 - 12 * pull);
    const props = pull < 1 ? [{ id: 'cut', d: arcD(1.7 - 0.5 * Ease.inCubic(pull), c - half, c + half), stroke: 'body', sw: 9, opacity: 1 - pull, back: true }] : [];
    const E = { ...NEUTRAL_EYE, sx: 1 + 0.06 * wide, sy: 1 + 0.16 * wide, open: 1 - 0.9 * blink };
    return pose({
      gaze: { yaw: REST.yaw - 3 * wide, pitch: REST.pitch + 5 * wide, roll: 0 },
      eyes: [E, E],
      props,
      xf: { rot: -3.5 * jolt, ty: -0.03 * jolt, sy: 1 + 0.035 * jolt, sx: 1 - 0.02 * jolt, py: 1 },
    });
  }

  // Stopped: you stopped his task (over, not paused). A stop badge pops onto his shoulder, he
  // lets out a breath and closes his eyes for a beat, then the badge goes and he is back (Idle follows).
  function stoppedPose(t) {
    const a = rad(-40), bx = Math.cos(a) * 0.98, by = Math.sin(a) * 0.98;
    const b = Ease.outBack(seg(t, 0.1, 0.4), 2.6) * (1 - Ease.inBack(seg(t, 1.85, 2.2), 1.6));
    const sq = Ease.outBack(seg(t, 0.25, 0.5), 2);
    const sigh = Math.sin(Math.PI * seg(t, 0.45, 1.5));
    const shut = Math.sin(Math.PI * seg(t, 0.6, 1.3));
    const E = { ...NEUTRAL_EYE, open: 1 - 0.92 * shut };
    return pose({
      sil: { k: 1 - 0.015 * sigh },
      gaze: { yaw: REST.yaw, pitch: REST.pitch - 7 * sigh, roll: 0 },
      eyes: [E, E],
      props: [
        { id: 'stopBadge', d: circ(0.27), fill: 'body', stroke: '#ffffff', sw: 7, x: bx, y: by, s: Math.max(0, b) },
        { id: 'stopSq', d: 'M-7.5 -11.5H7.5A4 4 0 0 1 11.5 -7.5V7.5A4 4 0 0 1 7.5 11.5H-7.5A4 4 0 0 1 -11.5 7.5V-7.5A4 4 0 0 1 -7.5 -11.5Z', fill: 'eye', x: bx, y: by, s: Math.max(0, b) * sq },
      ],
      xf: { sy: 1 - 0.04 * sigh, sx: 1 + 0.015 * sigh, ty: 0.02 * sigh, py: 1 },
    });
  }

  // a round badge on his shoulder (like Got it's check), holding a small glyph
  const BADGE_AT = [Math.cos(rad(-40)) * 0.98, Math.sin(rad(-40)) * 0.98];
  const badge = (id, glyph, s, glyphS = s) => [
    { id: id + 'B', d: circ(0.27), fill: 'body', stroke: '#ffffff', sw: 7, x: BADGE_AT[0], y: BADGE_AT[1], s: Math.max(0, s) },
    { ...glyph, id: id + 'G', x: BADGE_AT[0], y: BADGE_AT[1], s: Math.max(0, glyphS) },
  ];

  // Saved to memory: a little note pops up beside him, he looks at it, gulps it down (it flies into
  // his head), blinks happily, and a bookmark badge pops onto his shoulder. (Idle follows.)
  const NOTE_LINES = 'M-11 -12H11M-11 0H11M-11 12H3';
  const BOOKMARK = 'M-8 -11H8V12L0 5.5L-8 12Z';
  function memoryPose(t) {
    const pop = Ease.outBack(seg(t, 0.05, 0.35), 2.2), fly = Ease.inOutCubic(seg(t, 0.62, 0.98));
    const hover = 0.03 * Math.sin(t * 6) * (1 - fly);
    const nx = lerp(1.12, 0.12, fly), ny = lerp(-0.92, -0.62, fly) + hover - 0.18 * Math.sin(Math.PI * fly);
    const ns = pop * (1 - 0.85 * fly), gone = t > 0.98;
    const gulp = Math.sin(Math.PI * seg(t, 0.95, 1.3));
    const happy = t > 1.05 && t < 1.75;
    const b = Ease.outBack(seg(t, 1.2, 1.5), 2.6) * (1 - Ease.inBack(seg(t, 2.25, 2.6), 1.6));
    const props = gone ? [] : [
      { id: 'note', d: rr(-0.24, -0.3, 0.48, 0.6, 0.08), fill: 'body', x: nx, y: ny, s: ns, rot: 8 - 20 * fly },
      { id: 'noteL', d: NOTE_LINES, stroke: 'eye', sw: 5, cap: 'round', x: nx, y: ny, s: ns, rot: 8 - 20 * fly, opacity: 1 - fly },
    ];
    return pose({
      gaze: { yaw: lerp(REST.yaw + 12, REST.yaw, seg(t, 0.75, 1.05)), pitch: lerp(REST.pitch + 14, REST.pitch, seg(t, 0.75, 1.05)), roll: 0 },
      eyes: happy ? HAPPY : [NEUTRAL_EYE, NEUTRAL_EYE],
      props: [...props, ...badge('mem', { d: BOOKMARK, fill: 'eye' }, b, b * Ease.outBack(seg(t, 1.3, 1.55), 2))],
      xf: { sy: 1 - 0.07 * gulp, sx: 1 + 0.04 * gulp, py: 1 },
    });
  }

  // Handing off: a small box (the other agent or tool, not a character) pops up to his right and a
  // dotted path draws out to it; he tosses a little parcel along it, the box takes it with a bump,
  // then he waits, watching it: the box's sparkle turns while it works and a dot runs along the path now and then.
  const HAND = { p0: [0.98, -0.28], c: [1.32, -0.92], p1: [1.72, -0.12] };
  const handPt = (u) => [0, 1].map((i) => (1 - u) * (1 - u) * HAND.p0[i] + 2 * (1 - u) * u * HAND.c[i] + u * u * HAND.p1[i]);
  function handoffPose(t) {
    const box = Ease.outBack(seg(t, 0.05, 0.38), 2.2);
    const path = seg(t, 0.25, 0.65);
    const toss = seg(t, 0.7, 1.2), land = Math.sin(Math.PI * seg(t, 1.18, 1.42));
    const props = [];
    const ND = 7;
    for (let i = 1; i < ND; i++) {
      const u = i / ND, [x, y] = handPt(u);
      props.push({ id: 'hd' + i, d: circ(0.035), fill: 'body', x, y, s: clamp((path - u * 0.9) * 8), opacity: 0.55 });
    }
    // the parcel: out of his side, along the path, into the box
    if (t > 0.45 && toss < 1) {
      const u = Ease.inOutSine(toss), [x, y] = handPt(u), s0 = Ease.outBack(seg(t, 0.45, 0.68), 2.4);
      props.push({ id: 'parcel', d: rr(-0.11, -0.11, 0.22, 0.22, 0.05), fill: 'body', x, y, s: s0 * (1 - 0.5 * u), rot: 200 * u });
    }
    // a ping running along the path while he waits
    const pc = t < 1.5 ? -1 : (t - 1.5) % 1.8;
    if (pc >= 0 && pc < 0.9) { const [x, y] = handPt(Ease.inOutSine(pc / 0.9)); props.push({ id: 'ping', d: circ(0.06), fill: 'body', x, y, opacity: Math.sin(Math.PI * pc / 0.9) }); }
    const [bx, by] = HAND.p1, bs = box * (1 + 0.14 * land);
    props.push({ id: 'box', d: rr(-0.25, -0.25, 0.5, 0.5, 0.11), stroke: 'body', sw: 9, x: bx, y: by, s: bs });
    props.push({ id: 'boxS', d: sparkle(0, 0, 0.13), fill: 'body', x: bx, y: by, s: bs * (t > 1.2 ? 1 : 0.6), rot: t > 1.3 ? (t - 1.3) * 120 : 0 });
    const watch = Ease.inOutSine(seg(t, 0.3, 0.8));
    const nod = Math.sin(Math.PI * seg(t, 1.2, 1.55));
    return pose({
      gaze: { yaw: lerp(REST.yaw, REST.yaw + 16, watch), pitch: REST.pitch + 6 * watch - 7 * nod, roll: 0 },
      eyes: [NEUTRAL_EYE, NEUTRAL_EYE],
      props,
      xf: { rot: -4 * Math.sin(Math.PI * seg(t, 0.62, 0.95)) + 2 * watch, py: 1 },
    });
  }

  // Reminder set: a bell pops up over his shoulder and rings (ding, ding), little rings flashing out
  // on each swing while he looks up at it; then it tucks into a badge on his shoulder. (Idle follows.)
  const BELL = 'M0 0C-15 0 -21 13 -21 27V37L-27 45H27L21 37V27C21 13 15 0 0 0Z'; // hangs from (0, 0), where it swings
  function reminderPose(t) {
    const pop = Ease.outBack(seg(t, 0.05, 0.35), 2.2);
    const rt = t - 0.4, swing = rt > 0 && rt < 1.3 ? Math.sin(rt * 19) * 24 * Math.exp(-rt * 1.9) : 0;
    const tuck = Ease.inOutCubic(seg(t, 1.75, 2.1));
    const bx = lerp(0.95, BADGE_AT[0], tuck), by = lerp(-1.05, BADGE_AT[1], tuck), s = pop * lerp(1.25, 0.62, tuck);
    const ring = rt > 0 && rt < 1.3 ? Math.abs(Math.sin(rt * 19)) * Math.exp(-rt * 1.6) : 0;
    const props = [
      // (the badge is always listed, so it is drawn first, under the bell)
      { id: 'remB', d: circ(0.27), fill: 'body', stroke: '#ffffff', sw: 7, x: BADGE_AT[0], y: BADGE_AT[1], s: Math.max(0.001, Ease.outBack(seg(t, 1.85, 2.15), 2.2) * (1 - Ease.inBack(seg(t, 2.45, 2.8), 1.6))) },
      { id: 'bell', d: BELL, fill: tuck > 0.6 ? 'eye' : 'body', x: bx, y: by - 0.26 * s, s: s * (1 - Ease.inBack(seg(t, 2.45, 2.8), 1.6)), rot: swing },
      { id: 'clap', d: circ(0.065), fill: tuck > 0.6 ? 'eye' : 'body', x: bx - Math.sin(rad(swing * 1.3)) * 0.5 * s, y: by + 0.25 * s, s: s * (1 - Ease.inBack(seg(t, 2.45, 2.8), 1.6)) },
      ...[-1, 1].map((k) => ({ id: 'ring' + k, d: arcD(0.42, k > 0 ? rad(-40) : rad(140), k > 0 ? rad(40) : rad(220)), stroke: 'body', sw: 6, x: 0.95, y: -1.05, opacity: ring * (1 - tuck), s: 1 + 0.15 * ring })),
    ];
    const look = Ease.inOutSine(seg(t, 0.15, 0.5)) * (1 - Ease.inOutSine(seg(t, 1.6, 2)));
    return pose({
      gaze: { yaw: REST.yaw + 6 * look, pitch: REST.pitch + 20 * look, roll: 0 },
      eyes: t > 2.05 && t < 2.6 ? HAPPY : [NEUTRAL_EYE, NEUTRAL_EYE],
      props,
      xf: { ty: -0.03 * Math.sin(Math.PI * seg(t, 0.4, 0.7)), py: 1 },
    });
  }

  // Got it: a nod, ^ ^, and a check badge pops onto his shoulder
  function gotitPose(t) {
    const b = Ease.outBack(seg(t, 0.15, 0.45), 2.6), dash = Ease.outCubic(seg(t, 0.35, 0.7));
    const a = rad(-40), bx = Math.cos(a) * 0.98, by = Math.sin(a) * 0.98;
    return pose({
      gaze: { yaw: REST.yaw, pitch: REST.pitch + 3, roll: 0 }, split: REST.split + 0.6,
      eyes: t > 0.1 && t < 1.7 ? HAPPY : [NEUTRAL_EYE, NEUTRAL_EYE],
      props: [
        { id: 'okBadge', d: circ(0.27), fill: 'body', stroke: '#ffffff', sw: 7, x: bx, y: by, s: b },
        { id: 'okTick', d: 'M-12 1L-3 10L13 -8', stroke: 'eye', sw: 7.5, cap: 'round', dash, x: bx, y: by, s: b },
      ],
    });
  }

  // Celebrate: jumping for joy, ^ ^ and > < in turn, sparkles popping round him
  function celebratePose(t) {
    const cyc = t % 1.5, j = (c0) => { const q = seg(cyc, c0, c0 + 0.42); return q > 0 && q < 1 ? Math.sin(Math.PI * q) : 0; };
    const up = j(0.08) * 0.32 + j(0.58) * 0.22;
    const land = (c0) => { const q = cyc - c0; return q > 0 && q < 0.25 ? Math.sin((q / 0.25) * Math.PI) : 0; };
    const squash = 0.08 * (land(0.5) + land(1.0)) + 0.06 * (cyc < 0.08 ? Math.sin((cyc / 0.08) * Math.PI) : 0);
    const excited = Math.floor(t / 1.5) % 2 === 1;
    const E = excited ? [{ ...NEUTRAL_EYE, chev: 1, chevDir: 1 }, { ...NEUTRAL_EYE, chev: 1, chevDir: -1 }] : HAPPY;
    const sp = [[-1.15, -0.75, 0], [1.2, -0.95, 0.35], [-1.3, 0.15, 0.7], [1.3, 0.05, 1.05]].map(([x, y, d], i) => {
      const q = ((t + 1.4 - d) % 1.4) / 1.4, s = q < 0.5 ? Ease.outBack(q * 2, 2.5) : 1 - Ease.inQuad((q - 0.5) * 2);
      return { id: 'party' + i, d: sparkle(0, 0, 0.13 + 0.04 * (i % 2)), fill: i % 2 ? 'body' : '#ffd23f', x, y: y - 0.1 * q, s: s * clamp(t * 3), rot: 40 * q };
    });
    return pose({
      gaze: { yaw: REST.yaw, pitch: REST.pitch + 6 + 4 * up, roll: 0 }, split: REST.split + 0.6, eyes: E,
      props: sp,
      xf: { ty: -up, sy: 1 - squash + 0.06 * up, sx: 1 + squash * 0.8 - 0.03 * up, rot: 5 * Math.sin(t * 4.2) * (up > 0.02 ? 1 : 0.3), py: 1 },
    });
  }

  // Confused: head tilts one way, then the other, eyes not quite agreeing; a squiggle winds above him
  function confusedPose(t) {
    const u = Math.max(0, t - 0.2), cyc = u % 3.4;
    const side = cyc < 1.7 ? 1 : -1, tw = Ease.inOutSine(seg(cyc % 1.7, 0, 0.45)), tilt = side * (cyc < 1.7 ? tw : tw) * 11;
    const blinkish = Math.sin(Math.PI * seg(cyc % 1.7, 0.9, 1.25));
    const E1 = { ...NEUTRAL_EYE, lid: 0.32 + 0.1 * blinkish, lidAngle: 18 * side }, E2 = { ...NEUTRAL_EYE, sy: 1.08, sx: 0.98 };
    const spiral = [];
    for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU * 2.1, r = 0.04 + 0.22 * (i / 48); spiral.push([Math.cos(a) * r, Math.sin(a) * r]); }
    const sd = 'M' + spiral.map((q) => f2(q[0] * U) + ' ' + f2(q[1] * U)).join('L');
    return pose({
      gaze: { yaw: REST.yaw - 12 * side, pitch: REST.pitch + 5, roll: -tilt * 0.4 }, eyes: side > 0 ? [E1, E2] : [E2, E1],
      props: [{ id: 'swirl', d: sd, stroke: 'body', sw: 8, cap: 'round', dash: Ease.outCubic(seg(t, 0.15, 0.7)), x: 0.7, y: -1.3, rot: t * 90, s: pop(t, 0.05, 0.4) }],
      xf: { rot: tilt, py: 1 },
    });
  }

  // Summon, measured frame by frame from the reference clip (60 fps; t = 0 at clip frame 190). This
  // part is his face and hands; the page (app.js) moves and sizes him (the giant dome rising from the
  // bottom of the screen, its dive back out of sight, his jumping entry).
  // SUMMON_FACE: his eyes replayed straight off the clip, every frame from 207 to 445 (60 fps), each
  // eye as the clip drew it: [x, y (centre, in body radii from the middle of the round body), half
  // length (body radii), squash (width / length against the clip's resting eye), axis angle (degrees,
  // 90 = upright), bend (sideways sag / length)] x 2 (left, right); half length 0 = not seen (over his
  // top, round the back). That is the look right, the jelly swing left with the "((" bend, the spring
  // back through "))", the wink that squashes to a dash, the roll over his top as he collapses and
  // the peek back round, all as measured. Frames 216-298 were measured again against the clip, eye by
  // eye: position, length, thickness through the whip, and the bend solved through the exact bend
  // drawn below, so the jelly sway (the deep "((" whip and the "))" spring back) is the clip's own.
  const SUMMON_FACE = (() => { const a = [0.092,-0.817,0.124,0.88,70.2,-0.065,0.23,-0.811,0.126,0.6,70.9,-0.06,0.092,-0.817,0.124,0.88,70.2,-0.065,0.23,-0.811,0.126,0.6,70.9,-0.06,0.092,-0.817,0.124,0.88,70.2,-0.065,0.23,-0.811,0.126,0.6,70.9,-0.06,0.092,-0.817,0.124,0.88,70.1992,-0.065,0.23,-0.811,0.126,0.6,70.9029,-0.06,0.0918,-0.8171,0.124,0.88,70.1948,-0.065,0.2298,-0.8111,0.126,0.6,70.9172,-0.06,0.0911,-0.8176,0.124,0.8801,70.1757,-0.0653,0.229,-0.8113,0.1262,0.6001,70.9715,-0.06,0.0891,-0.8191,0.1239,0.8806,70.1158,-0.0662,0.2266,-0.8122,0.1265,0.6006,71.1203,-0.0599,0.0845,-0.8222,0.1237,0.882,69.9745,-0.0688,0.2216,-0.8141,0.1273,0.602,71.4057,-0.0597,0.077,-0.8271,0.1234,0.8855,69.7239,-0.0742,0.2134,-0.8174,0.1282,0.6053,71.7647,-0.0596,0.0675,-0.8327,0.1231,0.892,69.3916,-0.0826,0.2038,-0.822,0.1289,0.6115,71.9937,-0.0596,0.0587,-0.8373,0.1227,0.9016,69.0734,-0.0923,0.1954,-0.8269,0.129,0.6205,71.8903,-0.0598,0.0524,-0.8399,0.1227,0.9122,68.8786,-0.1004,0.1901,-0.8314,0.1286,0.6307,71.4463,-0.0601,0.0491,-0.8404,0.1231,0.9206,68.8478,-0.1053,0.1877,-0.8348,0.128,0.6397,70.8482,-0.0602,0.0481,-0.8398,0.1238,0.9248,68.9262,-0.1071,0.1871,-0.8369,0.1277,0.6454,70.3014,-0.0599,0.0483,-0.8387,0.1246,0.9247,69.0197,-0.1069,0.1875,-0.8379,0.1276,0.6475,69.9011,-0.0592,0.049,-0.8378,0.1253,0.9228,69.0685,-0.1059,0.1882,-0.8381,0.1275,0.6469,69.6403,-0.0584,0.0497,-0.8372,0.1258,0.9209,69.0684,-0.1046,0.1889,-0.8381,0.1275,0.645,69.4748,-0.0575,0.0503,-0.8369,0.126,0.9201,69.043,-0.1034,0.1895,-0.838,0.1276,0.6429,69.3699,-0.0568,0.0508,-0.8366,0.126,0.9199,69.0135,-0.1023,0.19,-0.8379,0.1277,0.6415,69.3062,-0.0561,0.051,-0.8362,0.1259,0.9203,68.987,-0.1013,0.1904,-0.8376,0.1278,0.6415,69.2717,-0.0553,0.0513,-0.8357,0.1257,0.921,68.9629,-0.1004,0.1907,-0.8372,0.1279,0.6427,69.2551,-0.0545,0.0515,-0.8354,0.1256,0.9218,68.9416,-0.0996,0.191,-0.8368,0.128,0.6442,69.2476,-0.0538,0.0518,-0.8354,0.1256,0.9228,68.9327,-0.0986,0.1912,-0.8367,0.128,0.6454,69.251,-0.053,0.0522,-0.8355,0.1256,0.9241,68.9577,-0.0967,0.1914,-0.8368,0.128,0.6466,69.2807,-0.052,0.0527,-0.8359,0.1257,0.926,69.0504,-0.0932,0.1915,-0.837,0.1279,0.6484,69.3651,-0.0503,0.0532,-0.8365,0.1257,0.9278,69.2578,-0.087,0.1914,-0.8374,0.1277,0.6515,69.5445,-0.0474,0.0537,-0.8377,0.1254,0.9288,69.6405,-0.0767,0.1909,-0.8382,0.1272,0.6563,69.8704,-0.0424,0.0538,-0.8395,0.1247,0.9286,70.272,-0.0608,0.1898,-0.8396,0.1267,0.6634,70.4054,-0.0344,0.0533,-0.8422,0.1239,0.9271,71.2298,-0.0382,0.1881,-0.8417,0.126,0.6737,71.214,-0.0221,0.0521,-0.8454,0.1231,0.9242,72.5768,-0.0081,0.1855,-0.8444,0.1253,0.6875,72.3504,-0.0044,0.0502,-0.8487,0.1229,0.9167,74.3535,0.0288,0.1821,-0.8474,0.1249,0.7024,73.8585,0.0195,0.0468,-0.8513,0.1234,0.8997,76.613,0.0698,0.1775,-0.8503,0.1248,0.7141,75.809,0.049,0.0402,-0.8525,0.1245,0.8732,79.458,0.1097,0.1703,-0.8522,0.1252,0.7226,78.33,0.0822,0.0274,-0.8521,0.1257,0.8449,82.9771,0.1416,0.1583,-0.853,0.126,0.7348,81.5458,0.1159,0.0068,-0.8503,0.1265,0.8237,87.0893,0.1605,0.1399,-0.8524,0.1268,0.7587,85.4305,0.1461,-0.0205,-0.8479,0.1267,0.8098,91.4822,0.1654,0.1151,-0.8509,0.1273,0.7936,89.7348,0.1692,-0.0509,-0.8458,0.1265,0.7957,95.7392,0.1593,0.0864,-0.8492,0.1273,0.8312,94.0752,0.1828,-0.0806,-0.8445,0.1262,0.7762,99.5116,0.1471,0.0572,-0.8475,0.1268,0.8628,98.082,0.1865,-0.1069,-0.8438,0.1259,0.7539,102.598,0.1327,0.0306,-0.8459,0.1259,0.8858,101.489,0.1825,-0.1288,-0.8433,0.1254,0.7349,104.944,0.1181,0.0079,-0.8445,0.1248,0.9031,104.165,0.174,-0.1466,-0.843,0.1249,0.7221,106.611,0.1045,-0.0102,-0.843,0.1239,0.9176,106.119,0.1629,-0.1608,-0.8427,0.1245,0.7143,107.729,0.0922,-0.0242,-0.8416,0.1233,0.9305,107.46,0.1504,-0.1721,-0.8424,0.1242,0.7097,108.45,0.0816,-0.0348,-0.8402,0.1231,0.9418,108.337,0.1375,-0.1811,-0.842,0.124,0.7074,108.902,0.0729,-0.0426,-0.8387,0.1229,0.9516,108.884,0.1251,-0.1881,-0.8416,0.1238,0.7071,109.177,0.0659,-0.0483,-0.8373,0.1226,0.9594,109.204,0.1146,-0.1931,-0.8411,0.1237,0.7082,109.338,0.0607,-0.0521,-0.836,0.1222,0.9645,109.381,0.1068,-0.1962,-0.8408,0.1236,0.7096,109.425,0.0573,-0.0545,-0.8352,0.1218,0.9667,109.474,0.102,-0.1978,-0.8411,0.1234,0.7106,109.464,0.0552,-0.0559,-0.8352,0.1215,0.9675,109.522,0.0994,-0.1986,-0.8423,0.1233,0.711,109.456,0.0536,-0.057,-0.8363,0.1214,0.9679,109.522,0.0973,-0.1993,-0.8446,0.1232,0.7109,109.36,0.0505,-0.0586,-0.8388,0.1213,0.967,109.412,0.0922,-0.2004,-0.8481,0.123,0.7099,109.065,0.0423,-0.0617,-0.8426,0.1211,0.9617,109.049,0.0782,-0.2013,-0.8527,0.1227,0.7095,108.403,0.0241,-0.0659,-0.8477,0.1208,0.9499,108.229,0.0483,-0.2007,-0.8577,0.1223,0.7154,107.212,-0.0056,-0.0691,-0.8532,0.1204,0.9357,106.775,0.0011,-0.1966,-0.8619,0.1216,0.7361,105.452,-0.0413,-0.0677,-0.8577,0.1201,0.9297,104.678,-0.0537,-0.1879,-0.8642,0.1209,0.776,103.266,-0.073,-0.0595,-0.8599,0.1199,0.9398,102.154,-0.0994,-0.1755,-0.8644,0.1201,0.8291,100.918,-0.093,-0.0451,-0.8598,0.1198,0.963,99.5518,-0.1247,-0.1611,-0.8632,0.1193,0.8846,98.6517,-0.1004,-0.027,-0.858,0.1199,0.9894,97.1562,-0.1301,-0.1461,-0.8613,0.1189,0.9351,96.597,-0.0985,-0.0079,-0.8554,0.1201,1.0122,95.0784,-0.1224,-0.1314,-0.8591,0.1189,0.9781,94.7928,-0.0908,0.0103,-0.8527,0.1207,1.0302,93.3086,-0.1078,-0.1179,-0.857,0.1194,1.0122,93.2567,-0.0794,0.0265,-0.8503,0.1217,1.0423,91.8218,-0.0897,-0.106,-0.8552,0.1203,1.0346,92.0086,-0.0657,0.04,-0.8483,0.1229,1.0456,90.6153,-0.0706,-0.0961,-0.8537,0.1214,1.0438,91.0561,-0.0511,0.0506,-0.8469,0.1243,1.0384,89.691,-0.0525,-0.0885,-0.8525,0.1226,1.0421,90.385,-0.0372,0.0586,-0.8458,0.1256,1.0239,89.0376,-0.0366,-0.083,-0.8517,0.1236,1.0347,89.964,-0.0247,0.0644,-0.8452,0.1267,1.0088,88.6274,-0.0236,-0.0793,-0.851,0.1244,1.0266,89.7556,-0.0138,0.0684,-0.8448,0.1276,0.9984,88.4207,-0.0133,-0.0771,-0.8505,0.1249,1.0209,89.7234,-0.0048,0.0709,-0.8446,0.1281,0.9941,88.3758,-0.0053,-0.0761,-0.8501,0.1251,1.0183,89.8304,0.0024,0.072,-0.8446,0.1283,0.9948,88.4567,0.0009,-0.0761,-0.8499,0.125,1.0182,90.0329,0.0077,0.0721,-0.8446,0.1282,0.9987,88.6311,0.0055,-0.0768,-0.8499,0.1247,1.02,90.2807,0.011,0.0714,-0.8447,0.128,1.0043,88.8649,0.0086,-0.078,-0.8499,0.1243,1.023,90.5275,0.0123,0.0699,-0.8448,0.1276,1.0109,89.1206,0.0101,-0.0797,-0.8501,0.1239,1.0264,90.7411,0.0115,0.0682,-0.8449,0.1274,1.0173,89.3637,0.0097,-0.0815,-0.8503,0.1237,1.0295,90.9075,0.0091,0.0664,-0.845,0.1272,1.0225,89.569,0.0078,-0.083,-0.8505,0.1237,1.0317,91.0277,0.006,0.0649,-0.8451,0.1272,1.0254,89.7222,0.0051,-0.0841,-0.8507,0.1237,1.0323,91.112,0.0032,0.0639,-0.8451,0.1273,1.0253,89.8204,0.0027,-0.0847,-0.8508,0.1239,1.0314,91.1734,0.0015,0.0635,-0.8451,0.1275,1.0229,89.8725,0.0012,-0.0848,-0.8509,0.124,1.03,91.2235,0.0007,0.0635,-0.8451,0.1276,1.0197,89.8969,0.0006,-0.0848,-0.851,0.1241,1.0255,91.2676,0.0003,0.0638,-0.8452,0.1277,1.0171,89.9134,0.0006,-0.0848,-0.8511,0.1241,1.0257,91.3033,0,0.064,-0.8453,0.1278,1.0156,89.9341,0.0007,-0.0848,-0.8513,0.1241,1.0256,91.3236,-0.0002,0.0642,-0.8455,0.1278,1.0148,89.9599,0.0008,-0.0848,-0.8516,0.1241,1.0255,91.3236,-0.0004,0.0644,-0.8456,0.1278,1.0144,89.9851,0.0008,-0.0847,-0.852,0.1217,1.0465,91.3059,-0.0005,0.0645,-0.8457,0.1278,1.0143,90.0035,0.0006,-0.0846,-0.8525,0.0856,1.4822,91.2831,-0.0004,0.0645,-0.8458,0.1278,1.0145,90.0134,0.0005,-0.0846,-0.8531,0.0076,16.3354,91.2722,-0.0003,0.0644,-0.8459,0.1277,1.015,90.0161,0.0002,-0.0846,-0.8538,0.0075,16.5008,91.2813,-0.0002,0.0643,-0.846,0.1276,1.0154,90.0129,0,-0.0847,-0.8542,0.0529,2.4038,91.2981,-0.0001,0.0642,-0.8461,0.1276,1.0154,90.003,-0.0002,-0.0847,-0.8542,0.0984,1.2839,91.2963,-0.0003,0.064,-0.8461,0.1275,1.0148,89.9846,-0.0004,-0.0849,-0.8537,0.1153,1.1013,91.2535,-0.0008,0.0637,-0.8461,0.1275,1.0134,89.9529,-0.0011,-0.0851,-0.8529,0.1236,1.029,91.1554,-0.0023,0.0634,-0.8461,0.1275,1.0114,89.8895,-0.0029,-0.0855,-0.8523,0.1237,1.0205,90.9926,-0.0053,0.0629,-0.8461,0.1274,1.009,89.7655,-0.0062,-0.0859,-0.8518,0.1237,1.0223,90.7695,-0.0098,0.0625,-0.8462,0.1271,1.0065,89.5669,-0.0108,-0.0864,-0.8515,0.1241,0.998,90.5144,-0.015,0.062,-0.8464,0.1268,1.0044,89.3169,-0.016,-0.0869,-0.8513,0.1236,1.0016,90.2664,-0.02,0.0616,-0.8465,0.1265,1.0027,89.0604,-0.0207,-0.077,-0.823,0.127,1.02,87.2,-0.029,0.086,-0.822,0.128,0.98,85.8,-0.029,-0.07,-0.822,0.127,1.02,85.3,-0.035,0.092,-0.823,0.128,0.97,83.9,-0.034,-0.064,-0.821,0.127,1.02,83.4,-0.039,0.098,-0.824,0.128,0.97,81.9,-0.037,-0.058,-0.82,0.128,1.03,81.5,-0.04,0.103,-0.825,0.129,0.96,80.1,-0.037,-0.052,-0.818,0.128,1.03,79.7,-0.037,0.108,-0.826,0.129,0.94,78.4,-0.034,-0.049,-0.817,0.129,1.02,78.4,-0.033,0.111,-0.827,0.13,0.93,77.2,-0.03,-0.047,-0.816,0.129,1.01,77.6,-0.026,0.112,-0.827,0.13,0.91,76.5,-0.023,-0.054,-0.813,0.129,1.01,77.3,-0.02,0.112,-0.824,0.13,0.91,76.2,-0.019,-0.061,-0.799,0.135,1.01,77.1,-0.018,0.118,-0.811,0.136,0.91,75.9,-0.016,-0.068,-0.764,0.147,1.08,76.8,-0.021,0.144,-0.779,0.148,0.97,75.5,-0.018,-0.068,-0.721,0.173,1.12,76.5,-0.024,0.183,-0.739,0.175,1,74.9,-0.02,-0.072,-0.667,0.193,1.17,76,-0.028,0.237,-0.689,0.195,1.04,74.2,-0.022,-0.076,-0.635,0.22,1.24,75.6,-0.032,0.285,-0.659,0.224,1.09,73.4,-0.025,-0.08,-0.619,0.22,1.3,73.7,-0.04,0.323,-0.645,0.224,1.16,72,-0.031,-0.08,-0.628,0.204,1.45,71.4,-0.048,0.342,-0.655,0.205,1.27,70.1,-0.036,-0.08,-0.656,0.197,1.5,69.1,-0.055,0.346,-0.681,0.199,1.3,67.1,-0.038,-0.081,-0.701,0.189,1.56,63.7,-0.051,0.348,-0.722,0.196,1.28,61.7,-0.03,-0.084,-0.762,0.154,1.85,56.1,-0.044,0.346,-0.772,0.16,1.39,53.1,-0.013,-0.087,-0.822,0.148,1.86,39.2,-0.037,0.345,-0.818,0.149,1.33,41,0.002,-0.089,-0.875,0.13,1.89,18.9,-0.028,0.34,-0.851,0.122,1.16,30.8,0.017,-0.097,-0.911,0.112,1.09,1.3,-0.024,0.338,-0.867,0.106,0.81,25.2,0.02,-0.101,-0.929,0.102,0.74,-6.8,-0.017,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0,0,0,0,90,0,0.155,-0.925,0.028,9.93,104.1,0,-0.302,-0.889,0.097,0.77,164.9,-0.023,0.144,-0.917,0.038,7.57,104.8,0,-0.311,-0.881,0.1,0.97,162.5,-0.025,0.123,-0.9,0.065,4.66,106.3,-0.002,-0.329,-0.863,0.11,1.1,157.5,-0.027,0.101,-0.878,0.081,3.73,111.7,-0.005,-0.348,-0.844,0.12,1.2,150.5,-0.025,0.079,-0.855,0.097,3.02,119.8,-0.01,-0.367,-0.824,0.129,1.29,143.4,-0.022,0.056,-0.831,0.113,2.5,127.9,-0.014,-0.386,-0.805,0.139,1.37,137.1,-0.018,0.035,-0.808,0.129,2.13,132.6,-0.002,-0.401,-0.785,0.147,1.34,132.3,-0.012,0.017,-0.786,0.136,2.02,132.4,0.019,-0.414,-0.77,0.15,1.32,129.2,-0.004,0.002,-0.769,0.14,1.99,130,0.046,-0.425,-0.756,0.152,1.31,127.4,0.003,-0.01,-0.754,0.143,1.95,126.9,0.059,-0.433,-0.746,0.155,1.28,126,0.007,-0.02,-0.744,0.146,1.89,124.7,0.066,-0.439,-0.735,0.156,1.28,125,0.009,-0.028,-0.733,0.147,1.87,123.4,0.066,-0.443,-0.727,0.157,1.27,124.2,0.011,-0.033,-0.725,0.149,1.84,122.5,0.067,-0.446,-0.723,0.157,1.27,123.7,0.014,-0.035,-0.72,0.15,1.83,121.9,0.067,-0.447,-0.72,0.158,1.25,123.4,0.017,-0.037,-0.716,0.151,1.81,121.4,0.065,-0.449,-0.719,0.158,1.25,123.2,0.017,-0.039,-0.715,0.151,1.81,121.1,0.064,-0.45,-0.717,0.159,1.24,123.1,0.018,-0.04,-0.713,0.151,1.81,121,0.062,-0.45,-0.716,0.158,1.25,122.9,0.018,-0.04,-0.712,0.151,1.8,120.9,0.062,-0.45,-0.714,0.158,1.25,122.8,0.019,-0.04,-0.711,0.151,1.79,121,0.06,-0.45,-0.714,0.158,1.25,122.8,0.019,-0.04,-0.711,0.151,1.79,121,0.061,-0.449,-0.716,0.158,1.25,122.8,0.018,-0.039,-0.712,0.151,1.79,120.9,0.062,-0.448,-0.718,0.158,1.24,122.9,0.016,-0.039,-0.715,0.151,1.79,120.8,0.062,-0.448,-0.719,0.158,1.24,122.9,0.015,-0.039,-0.715,0.151,1.78,120.9,0.062,-0.448,-0.719,0.158,1.24,123,0.015,-0.039,-0.716,0.151,1.78,121,0.062,-0.448,-0.718,0.158,1.24,122.9,0.015,-0.039,-0.715,0.151,1.78,121.1,0.061,-0.448,-0.717,0.158,1.24,123,0.015,-0.039,-0.714,0.151,1.78,121,0.061,-0.448,-0.717,0.158,1.24,123,0.016,-0.039,-0.714,0.151,1.78,121,0.06,-0.448,-0.717,0.158,1.24,123,0.017,-0.039,-0.713,0.151,1.78,121,0.061,-0.448,-0.718,0.158,1.24,123.1,0.017,-0.039,-0.715,0.151,1.78,121,0.063,-0.448,-0.719,0.158,1.24,123.1,0.016,-0.039,-0.715,0.151,1.78,120.9,0.064,-0.448,-0.719,0.159,1.24,123.1,0.016,-0.039,-0.716,0.151,1.78,120.9,0.064,-0.449,-0.718,0.159,1.24,123.1,0.016,-0.039,-0.715,0.152,1.78,120.9,0.064,-0.449,-0.719,0.159,1.24,123.1,0.017,-0.039,-0.716,0.152,1.78,120.9,0.064,-0.448,-0.72,0.159,1.24,123.1,0.017,-0.039,-0.717,0.152,1.78,121,0.063,-0.448,-0.722,0.159,1.24,123.1,0.018,-0.038,-0.719,0.151,1.79,120.9,0.062,-0.447,-0.721,0.159,1.24,123.1,0.017,-0.037,-0.718,0.151,1.79,120.9,0.061,-0.447,-0.719,0.159,1.24,123,0.017,-0.037,-0.717,0.151,1.79,120.7,0.06,-0.446,-0.717,0.159,1.24,122.5,0.017,-0.036,-0.714,0.152,1.76,120.4,0.059,-0.445,-0.715,0.159,1.24,121.9,0.017,-0.034,-0.711,0.152,1.76,120,0.058,-0.443,-0.713,0.158,1.26,121.1,0.018,-0.031,-0.709,0.152,1.75,119.3,0.056,-0.439,-0.711,0.158,1.26,120.7,0.018,-0.027,-0.706,0.152,1.75,118.4,0.053,-0.433,-0.708,0.158,1.26,119.9,0.017,-0.021,-0.703,0.152,1.74,116.9,0.05,-0.428,-0.703,0.158,1.27,119,0.017,-0.014,-0.698,0.152,1.74,115.7,0.048,-0.424,-0.698,0.158,1.3,118,0.016,-0.008,-0.692,0.152,1.73,114.2,0.046,-0.418,-0.692,0.158,1.31,117.1,0.014,-0.001,-0.686,0.153,1.73,112.8,0.041,-0.412,-0.686,0.158,1.32,116.2,0.012,0.007,-0.68,0.153,1.73,111.4,0.034,-0.404,-0.68,0.158,1.34,115.1,0.01,0.016,-0.673,0.153,1.73,109.8,0.028,-0.398,-0.673,0.159,1.35,114,0.01,0.025,-0.666,0.155,1.7,108.3,0.023,-0.391,-0.666,0.16,1.36,112.8,0.009,0.034,-0.658,0.156,1.69,106.7,0.018,-0.383,-0.658,0.161,1.37,111.5,0.009,0.043,-0.65,0.157,1.7,105.1,0.013,-0.375,-0.65,0.161,1.4,110.2,0.006,0.052,-0.642,0.157,1.7,103.6,0.009,-0.366,-0.641,0.162,1.42,108.8,0.003,0.064,-0.632,0.159,1.69,102,0.005,-0.355,-0.632,0.163,1.44,107.6,0,0.076,-0.624,0.16,1.68,100.3,0.001,-0.344,-0.625,0.164,1.44,106.3,-0.001,0.088,-0.616,0.161,1.67,98.9,-0.004,-0.333,-0.616,0.164,1.44,105.1,-0.003,0.1,-0.608,0.161,1.66,97.5,-0.006,-0.323,-0.608,0.164,1.46,103.7,-0.006,0.111,-0.599,0.163,1.64,96.2,-0.011,-0.312,-0.599,0.166,1.47,102.5,-0.008,0.123,-0.59,0.163,1.63,95,-0.014,-0.3,-0.588,0.167,1.47,101.3,-0.01,0.136,-0.578,0.166,1.6,94.1,-0.017,-0.289,-0.578,0.169,1.47,100.2,-0.013,0.148,-0.569,0.167,1.59,93.2,-0.019,-0.279,-0.569,0.169,1.49,99.2,-0.015,0.159,-0.559,0.168,1.59,92.3,-0.019,-0.269,-0.562,0.169,1.5,98.1,-0.017,0.169,-0.553,0.168,1.58,91.3,-0.02,-0.261,-0.555,0.17,1.49,97.4,-0.018,0.178,-0.545,0.17,1.56,90.4,-0.021,-0.252,-0.548,0.171,1.5,96.5,-0.019,0.187,-0.539,0.172,1.54,89.6,-0.021,-0.244,-0.541,0.172,1.49,95.9,-0.019,0.194,-0.532,0.172,1.53,89.1,-0.019,-0.237,-0.536,0.173,1.49,95.3,-0.018,0.202,-0.527,0.172,1.53,88.8,-0.018,-0.232,-0.531,0.174,1.49,94.9,-0.016,0.207,-0.522,0.173,1.52,88.6,-0.017,-0.227,-0.528,0.174,1.49,94.4,-0.014,0.212,-0.519,0.174,1.51,88.3,-0.017,-0.222,-0.525,0.174,1.49,94.1,-0.013,0.217,-0.515,0.174,1.51,88,-0.013,-0.218,-0.524,0.174,1.5,94,-0.011,0.22,-0.515,0.174,1.51,87.9,-0.01,-0.216,-0.521,0.174,1.48,93.7,-0.009,0.222,-0.512,0.174,1.5,88,-0.006,-0.216,-0.519,0.175,1.48,93.4,-0.006,0.222,-0.51,0.175,1.49,88,-0.004,-0.217,-0.517,0.175,1.48,93.1,-0.005,0.222,-0.509,0.175,1.51,87.8,-0.001,-0.217,-0.517,0.175,1.48,93.2,-0.002,0.221,-0.509,0.175,1.51,87.7,0.001,-0.217,-0.517,0.175,1.48,93.2,0,0.221,-0.509,0.175,1.5,87.5,0,-0.215,-0.518,0.174,1.49,93.2,0.001,0.222,-0.509,0.175,1.5,87.5,-0.001,-0.215,-0.518,0.174,1.48,93.3,0,0.222,-0.509,0.175,1.47,87.5,-0.003,-0.216,-0.518,0.174,1.48,93.9,-0.003,0.218,-0.51,0.175,1.47,86.7,-0.002,-0.222,-0.522,0.159,1.62,94.5,-0.007,0.214,-0.515,0.16,1.61,85.9,0.001,-0.23,-0.526,0.159,1.65,95,-0.005,0.206,-0.519,0.16,1.63,85.4,0.003,-0.237,-0.528,0.164,1.6,94.4,-0.002,0.201,-0.521,0.165,1.59,86.1,0.002,-0.241,-0.527,0.176,1.49,93.8,0.001,0.197,-0.519,0.177,1.48,86.8,0,-0.242,-0.521,0.176,1.49,93.6,0,0.198,-0.514,0.177,1.48,87.2,-0.002,-0.242,-0.52,0.172,1.52,94.2,0.001,0.198,-0.513,0.173,1.52,86.8,-0.003,-0.239,-0.519,0.162,1.62,94.8,0.002,0.198,-0.512,0.163,1.62,86.5,-0.003,-0.235,-0.521,0.162,1.6,95.2,0.003,0.202,-0.513,0.163,1.61,85.8,-0.001,-0.228,-0.519,0.158,1.62,95.3,0,0.206,-0.512,0.158,1.63,85.8,0.002,-0.223,-0.516,0.162,1.61,95.4,0.001,0.214,-0.509,0.162,1.59,85.8,0.004,-0.218,-0.514,0.162,1.64,95.1,0.003,0.219,-0.507,0.162,1.59,86.2,0.004,-0.216,-0.511,0.165,1.61,94.7,0.007,0.223,-0.504,0.167,1.56,86.6,0,-0.212,-0.515,0.168,1.53,94.3,0.006,0.227,-0.508,0.168,1.56,87,-0.003,-0.208,-0.518,0.173,1.48,93.7,0.003,0.232,-0.511,0.174,1.5,87.2,-0.007,-0.204,-0.521,0.174,1.47,93.5,0.001,0.236,-0.513,0.174,1.49,87.1,-0.005,-0.202,-0.521,0.173,1.47,93.2,0.001,0.237,-0.513,0.173,1.5,87.1,-0.007,-0.202,-0.521,0.173,1.47,93.2,-0.004,0.236,-0.513,0.173,1.5,87,-0.009,-0.202,-0.521,0.173,1.48,93.1,-0.009,0.235,-0.514,0.173,1.49,86.8,-0.012,-0.203,-0.526,0.172,1.51,93,-0.011,0.234,-0.52,0.172,1.51,86.5,-0.007,-0.204,-0.536,0.172,1.52,93,-0.006,0.233,-0.53,0.172,1.52,86.2,0,-0.208,-0.549,0.168,1.56,93.1,-0.001,0.231,-0.543,0.169,1.54,86,0.005,-0.211,-0.562,0.167,1.57,93.2,0.002,0.228,-0.556,0.169,1.55,85.6,0.003,-0.215,-0.574,0.166,1.57,93.2,0.001,0.225,-0.568,0.165,1.58,85.4,0,-0.217,-0.596,0.165,1.55,94.6,0.001,0.22,-0.59,0.164,1.59,85.9,-0.001,-0.223,-0.614,0.138,1.82,97.6,0.002,0.214,-0.608,0.139,1.75,87.3,0.003,-0.227,-0.628,0.124,1.95,100.5,0.004,0.209,-0.621,0.125,1.89,88.6,0.009,-0.231,-0.629,0.124,1.95,102,0.006,0.205,-0.622,0.125,1.89,89.4,0.014,-0.231,-0.629,0.124,1.95,102,0.006,0.205,-0.622,0.125,1.89,89.4,0.014,-0.231,-0.629,0.124,1.95,102,0.006,0.205,-0.622,0.125,1.89,89.4,0.014], o = []; for (let i = 0; i < a.length; i += 12) o.push(a.slice(i, i + 12)); return o; })();
  const SUMMON_F0 = 190, SUMMON_LEN = (298 + 32 - 190) / 60;
  const tableAt = (tab, i0, f) => {
    const x = clamp(f - i0, 0, tab.length - 1), i = Math.min(Math.floor(x), tab.length - 2), u = x - i;
    return tab[i].map((v, j) => lerp(v, tab[i + 1][j], u));
  };
  // one eye of the clip at frame f: interpolated, and when it is out of sight on one side it just
  // shrinks away where it was (nothing slides in from the middle)
  function summonEye(f, i) {
    const x = clamp(f - 207, 0, SUMMON_FACE.length - 1), j = Math.min(Math.floor(x), SUMMON_FACE.length - 2), u = x - j;
    const A = SUMMON_FACE[j].slice(6 * i, 6 * i + 6), B = SUMMON_FACE[j + 1].slice(6 * i, 6 * i + 6);
    if (!A[2] && !B[2]) return null;
    if (!A[2]) return { x: B[0], y: B[1], hl: B[2] * u, q: B[3], ang: B[4], bend: B[5] };
    if (!B[2]) return { x: A[0], y: A[1], hl: A[2] * (1 - u), q: A[3], ang: A[4], bend: A[5] };
    const L = (k) => lerp(A[k], B[k], u);
    return { x: L(0), y: L(1), hl: L(2), q: L(3), ang: L(4), bend: L(5) };
  }
  // the outlines face2d draws, centred, long axis down, half length 1: his own two eyes (as traced),
  // and the clip's eye, a plain capsule 0.362 as wide as long, in many short pieces so it bends smoothly
  let FACE_SRC = null;
  function faceSrc() {
    if (FACE_SRC) return FACE_SRC;
    const his = G.eyes.map((d, i) => {
      const pv = G.eyePivots[i], out = []; let xn = true, xv = 0;
      for (const tk of d.match(/[MCZ]|-?[0-9.]+/g)) {
        if (tk === 'M' || tk === 'C' || tk === 'Z') { out.push(tk); continue; }
        if (xn) { xv = +tk; xn = false; continue; }
        out.push([(xv - pv.x) / EYE_HALF, (+tk - pv.y) / EYE_HALF]); xn = true;
      }
      return out;
    });
    const a = 0.362, s0 = 1 - a, clip = [], pt = (x, y) => clip.push(clip.length ? 'L' : 'M', [x, y]);
    for (let k = 0; k < 12; k++) pt(a, -s0 + (2 * s0 * k) / 12);
    for (let k = 0; k < 18; k++) { const t = (Math.PI * k) / 18; pt(a * Math.cos(t), s0 + a * Math.sin(t)); }
    for (let k = 0; k < 12; k++) pt(-a, s0 - (2 * s0 * k) / 12);
    for (let k = 0; k < 18; k++) { const t = Math.PI + (Math.PI * k) / 18; pt(a * Math.cos(t), -s0 + a * Math.sin(t)); }
    clip.push('Z');
    return (FACE_SRC = { his, clip });
  }
  // Summon's face stops at clip frame SUMMON_CUT, just after the wink, looking at you: there the dome
  // dives back down out of sight and he swoops straight back in with his jumping entry (app.js)
  const SUMMON_CUT = 298;
  // the dive (app.js plays it on the dome): from clip frame f0, n frames (60 fps), an ease-in-back
  // with overshoot c: a small lift, then the plunge out of the bottom edge
  const SUMMON_DIVE = { f0: 298, n: 32, c: 1.35 };
  // shape: 'his' (his own eyes, notch and all) or 'clip' (the clip's plain rounded eyes)
  function summonPose(t, shape) {
    const fr = SUMMON_F0 + t * 60, f = Math.min(fr, SUMMON_CUT);
    const eyes = [summonEye(f, 0), summonEye(f, 1)];
    // through the dive the eyes stay jelly: they squash a touch as the dome lifts, then lag behind
    // and stretch as it plunges away
    if (fr > SUMMON_DIVE.f0) {
      const u = clamp((fr - SUMMON_DIVE.f0) / SUMMON_DIVE.n);
      const sm = (a, b, x) => { const v = clamp((x - a) / (b - a)); return v * v * (3 - 2 * v); };
      const lift = Math.sin(Math.PI * clamp(u / 0.42)) * (u < 0.42 ? 1 : 0), drop = sm(0.38, 0.85, u);
      for (const e of eyes) {
        if (!e) continue;
        e.hl *= (1 - 0.07 * lift) * (1 + 0.2 * drop);
        e.q *= (1 + 0.12 * lift) * (1 - 0.14 * drop);
        e.y += 0.012 * lift - 0.05 * drop;
      }
    }
    // his own eyes are fuller than the clip's: through the jelly whip (the deep "((" bend) they sit a
    // little further apart, so the bent eyes never run into each other
    if (shape === 'his' && eyes[0] && eyes[1]) {
      const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
      const k = 1 + 0.24 * sm(236, 241, f) * (1 - sm(250, 260, f)), mx = (eyes[0].x + eyes[1].x) / 2;
      for (const e of eyes) e.x = mx + (e.x - mx) * k;
    }
    return pose({ face2d: { shape, eyes }, eyeAlpha: 0 });
  }

  // the wave, measured frame by frame from the reference clip (60 fps, 195 frames, 3.25 s):
  // he dips and looks down, two round hands pop out from under him, he squints, then holds a wave
  // (his left hand bobs, the right one tilted), squints again, tucks the hands back under him and
  // blinks while he rises back. Per frame, in body units (y down) and degrees from his rest gaze:
  // [ty, lx, ly, lr, rx, ry, rr, r sy, r rot, d yaw, d pitch, roll, eye size, eye open].
  // While he holds the wave his eyes sit where the clip's eyes sit (centre of him), in his own shape.
  const WAVE_HANDS = (() => { const a = [0,-0.342,0.848,0,0.432,0.714,0,0.77,195.624,0,0,0,1,1,0,-0.342,0.848,0,0.432,0.714,0,0.77,195.624,0.204,0,-0.105,1,1,0.041,-0.342,0.848,0,0.432,0.714,0,0.77,195.624,0.299,0.267,0.034,1,0.998,0.163,-0.342,0.848,0,0.432,0.714,0,0.77,195.624,0.204,-0.078,0.077,1,1,0.306,-0.342,0.848,0,0.432,0.714,0,0.77,195.624,0.139,-1.32,0.313,0.93,1,0.531,-0.342,0.848,0,0.432,0.714,0,0.77,195.624,-0.907,-3.307,1.41,0.86,0.943,0.633,-0.342,0.848,0,0.432,0.714,0,0.77,195.624,-1.391,-8.073,1.933,0.79,0.974,0.653,-0.342,0.848,0,0.432,0.714,0,0.77,195.624,-2.034,-14.394,2.549,0.72,1,0.633,-0.342,0.848,0,0.432,0.714,0,0.77,195.624,-2.919,-22.413,2.549,0.72,1,0.531,-0.342,0.848,0.34,0.432,0.714,0.35,0.77,195.624,-4.439,-37.897,1.373,0.72,1,0.429,-0.428,0.916,0.34,0.534,0.748,0.35,0.77,195.624,-5.854,-45.893,1.373,0.72,1,0.327,-0.673,1.041,0.34,0.749,0.813,0.35,0.77,195.624,-5.854,-45.893,1.982,0.72,1,0.204,-1.04,1.071,0.34,1.009,0.771,0.35,0.77,195.624,-5.678,-44.412,2.871,0.72,1,0.163,-1.207,1.024,0.34,1.079,0.725,0.35,0.77,195.624,-6.471,-43.802,3.761,0.72,1,0.122,-1.305,0.978,0.34,1.166,0.628,0.35,0.77,195.624,-7.265,-43.193,4.65,0.72,1,0.102,-1.364,0.929,0.34,1.245,0.531,0.35,0.77,195.624,-8.059,-42.583,5.54,0.72,1,0.082,-1.389,0.918,0.34,1.265,0.533,0.35,0.77,195.624,-8.852,-41.973,6.429,0.72,1,0.082,-1.409,0.894,0.34,1.283,0.5,0.35,0.77,195.624,-9.646,-41.363,7.319,0.72,1,0.061,-1.422,0.866,0.34,1.302,0.501,0.35,0.77,195.624,-10.44,-40.753,8.208,0.72,1,0.02,-1.448,0.773,0.34,1.355,0.425,0.35,0.77,195.624,-11.233,-40.143,9.098,0.72,1,0,-1.473,0.675,0.34,1.407,0.367,0.35,0.77,182.166,-12.027,-39.533,9.987,0.72,1,-0.02,-1.479,0.611,0.34,1.437,0.343,0.35,0.77,173.365,-12.821,-38.923,10.877,0.72,1,-0.041,-1.483,0.585,0.34,1.461,0.322,0.35,0.77,165.4,-13.61,-39.416,10.896,0.72,1,-0.041,-1.483,0.606,0.34,1.483,0.288,0.35,0.77,159.95,-13.75,-40.287,10.896,0.72,0.713,-0.061,-1.479,0.678,0.34,1.502,0.276,0.35,0.77,154.816,-14.043,-41.157,10.898,0.72,0.558,-0.082,-1.474,0.794,0.34,1.512,0.275,0.35,0.77,147.628,-15,-40.85,10.908,0.72,0.519,-0.082,-1.468,0.849,0.34,1.516,0.263,0.35,0.77,145.984,-15.983,-39.112,10.966,0.72,0.532,-0.082,-1.467,0.87,0.34,1.517,0.256,0.35,0.77,144.593,-17.156,-37.444,11.009,0.72,0.607,-0.082,-1.466,0.846,0.34,1.516,0.248,0.35,0.77,144.356,-17.622,-34.647,11.166,0.72,0.716,-0.082,-1.464,0.751,0.34,1.51,0.237,0.35,0.77,143.226,-17.979,-30.531,11.567,0.72,0.874,-0.102,-1.463,0.702,0.34,1.5,0.252,0.35,0.77,141.596,-18.301,-28.557,11.846,0.72,1,-0.102,-1.46,0.67,0.34,1.491,0.248,0.35,0.77,143.078,-18.457,-26.214,12.166,0.72,1,-0.102,-1.456,0.686,0.34,1.479,0.245,0.35,0.77,141.409,-18.474,-24.126,12.348,0.72,1,-0.102,-1.448,0.771,0.34,1.47,0.251,0.35,0.77,143.808,-18.487,-22.745,12.409,0.72,1,-0.102,-1.441,0.852,0.34,1.463,0.255,0.35,0.77,142.665,-18.474,-21.413,12.409,0.72,1,-0.102,-1.436,0.912,0.34,1.455,0.26,0.35,0.77,142.099,-18.471,-20.203,12.297,0.72,1,-0.102,-1.436,0.929,0.34,1.451,0.26,0.35,0.77,143.183,-18.454,-19.378,12.108,0.72,1,-0.102,-1.437,0.888,0.34,1.445,0.267,0.35,0.77,142.31,-18.371,-18.827,12.082,0.72,1,-0.102,-1.441,0.829,0.34,1.443,0.27,0.35,0.77,142.745,-18.356,-18.025,12.013,0.72,1,-0.102,-1.447,0.756,0.34,1.441,0.275,0.35,0.77,143.309,-18.345,-17.064,11.963,0.72,0.993,-0.102,-1.452,0.694,0.34,1.434,0.279,0.35,0.77,142.98,-18.345,-15.947,11.851,0.72,0.988,-0.102,-1.455,0.656,0.34,1.43,0.284,0.35,0.77,145.205,-18.373,-14.86,11.779,0.72,0.983,-0.102,-1.454,0.675,0.34,1.427,0.291,0.35,0.77,145.45,-18.373,-13.619,11.658,0.72,0.979,-0.102,-1.445,0.777,0.34,1.423,0.295,0.35,0.77,145.227,-18.373,-12.36,11.384,0.72,0.983,-0.102,-1.441,0.851,0.34,1.419,0.3,0.35,0.77,146.403,-18.757,-11.608,11.312,0.72,0.974,-0.102,-1.437,0.895,0.34,1.414,0.305,0.35,0.77,147.143,-19.964,-10.642,11.312,0.72,0.967,-0.102,-1.438,0.89,0.34,1.413,0.308,0.35,0.77,148.237,-20.679,-9.954,11.195,0.72,0.985,-0.102,-1.441,0.833,0.34,1.413,0.313,0.35,0.77,148.616,-20.679,-9.477,11.069,0.72,0.971,-0.102,-1.448,0.761,0.34,1.411,0.315,0.35,0.77,148.442,-20.592,-8.825,10.757,0.72,0.986,-0.102,-1.454,0.691,0.34,1.411,0.321,0.35,0.77,149.837,-20.592,-8.09,10.667,0.72,0.963,-0.102,-1.457,0.637,0.34,1.41,0.323,0.35,0.77,150.449,-20.553,-7.325,10.649,0.72,0.971,-0.102,-1.457,0.642,0.34,1.41,0.327,0.35,0.77,150.614,-20.52,-6.726,10.424,0.72,0.967,-0.102,-1.451,0.725,0.34,1.41,0.329,0.35,0.77,152.159,-20.496,-6.145,10.424,0.72,0.97,-0.102,-1.447,0.77,0.34,1.41,0.331,0.35,0.77,152.996,-20.481,-5.708,10.332,0.72,0.967,-0.102,-1.443,0.801,0.34,1.41,0.332,0.35,0.77,153.248,-20.481,-5.571,10.281,0.72,0.974,-0.102,-1.439,0.882,0.34,1.41,0.334,0.35,0.77,153.206,-20.481,-5.033,10.225,0.72,0.97,-0.102,-1.439,0.877,0.34,1.41,0.336,0.35,0.77,154.43,-20.479,-4.336,9.974,0.72,0.973,-0.102,-1.447,0.754,0.34,1.413,0.339,0.35,0.77,155.909,-20.479,-3.488,9.847,0.72,0.968,-0.102,-1.454,0.679,0.34,1.414,0.341,0.35,0.77,155.959,-20.492,-3.107,9.798,0.72,0.969,-0.102,-1.456,0.654,0.34,1.413,0.342,0.35,0.77,156.35,-20.492,-3.089,9.728,0.72,0.971,-0.102,-1.46,0.608,0.34,1.412,0.343,0.35,0.77,156.44,-19.779,-2.693,9.566,0.72,0.959,-0.102,-1.465,0.537,0.34,1.412,0.344,0.35,0.77,156.504,-18.452,-2.093,9.458,0.72,0.966,-0.102,-1.47,0.48,0.34,1.411,0.346,0.35,0.77,157.998,-17.467,-1.558,9.299,0.72,0.964,-0.102,-1.472,0.453,0.34,1.412,0.347,0.35,0.77,158.104,-17.453,-1.281,9.062,0.72,0.987,-0.102,-1.472,0.433,0.34,1.412,0.348,0.35,0.77,158.728,-17.45,-0.94,9.053,0.72,0.977,-0.102,-1.474,0.427,0.34,1.412,0.349,0.35,0.77,158.958,-17.432,-0.66,9.052,0.72,0.964,-0.082,-1.473,0.41,0.34,1.412,0.331,0.35,0.77,159.463,-17.395,0.601,8.963,0.72,0.963,-0.082,-1.472,0.432,0.34,1.412,0.338,0.35,0.77,158.982,-17.372,0.601,8.912,0.72,0.962,-0.082,-1.471,0.449,0.34,1.411,0.34,0.35,0.77,159.359,-17.395,0.545,8.912,0.72,0.963,-0.082,-1.469,0.497,0.34,1.412,0.34,0.35,0.77,158.588,-17.688,-0.532,9.01,0.72,0.963,-0.082,-1.462,0.592,0.34,1.412,0.331,0.35,0.77,155.916,-18.532,-2.799,9.617,0.72,0.961,-0.082,-1.461,0.649,0.34,1.41,0.32,0.35,0.77,152.549,-19.368,-4.822,10.029,0.72,0.966,-0.082,-1.459,0.652,0.34,1.411,0.307,0.35,0.77,151.025,-20.182,-6.265,10.311,0.72,0.974,-0.102,-1.457,0.643,0.34,1.41,0.324,0.35,0.77,150.357,-20.635,-6.742,10.43,0.72,0.974,-0.102,-1.456,0.644,0.34,1.41,0.325,0.35,0.77,150.655,-20.635,-6.742,10.43,0.72,0.965,-0.102,-1.45,0.728,0.34,1.41,0.329,0.35,0.77,151.986,-20.599,-6.067,10.415,0.72,0.97,-0.102,-1.447,0.769,0.34,1.409,0.33,0.35,0.77,152.3,-20.539,-5.811,10.413,0.72,0.972,-0.102,-1.444,0.804,0.34,1.41,0.332,0.35,0.77,153.167,-20.53,-5.594,10.209,0.72,0.966,-0.102,-1.439,0.877,0.34,1.41,0.334,0.35,0.77,153.67,-20.53,-5.077,10.149,0.72,0.969,-0.102,-1.439,0.877,0.34,1.41,0.336,0.35,0.77,154.503,-20.447,-4.408,10.147,0.72,0.971,-0.102,-1.448,0.752,0.34,1.411,0.339,0.35,0.77,155.799,-20.447,-3.519,10.088,0.72,0.976,-0.102,-1.453,0.678,0.34,1.412,0.342,0.35,0.77,155.963,-20.498,-3.078,9.905,0.72,0.959,-0.102,-1.455,0.655,0.34,1.412,0.341,0.35,0.77,155.653,-20.498,-3.056,9.812,0.72,0.958,-0.102,-1.459,0.613,0.34,1.413,0.342,0.35,0.77,156.664,-19.911,-2.739,9.758,0.72,0.96,-0.102,-1.464,0.535,0.34,1.411,0.344,0.35,0.77,156.567,-18.316,-2.061,9.601,0.72,0.971,-0.102,-1.469,0.478,0.34,1.411,0.347,0.35,0.77,158.442,-17.391,-1.586,9.597,0.72,0.962,-0.102,-1.472,0.452,0.34,1.412,0.347,0.35,0.77,158.472,-17.387,-1.293,9.075,0.72,0.968,-0.102,-1.472,0.433,0.34,1.412,0.349,0.35,0.77,159.455,-17.339,-0.932,9.075,0.72,0.971,-0.102,-1.474,0.427,0.34,1.411,0.349,0.35,0.77,159.27,-17.339,-0.662,9.216,0.72,0.97,-0.082,-1.473,0.41,0.34,1.412,0.331,0.35,0.77,159.463,-17.369,0.557,9.216,0.72,0.967,-0.082,-1.472,0.431,0.34,1.412,0.336,0.35,0.77,159.046,-17.369,0.557,9.131,0.72,0.969,-0.082,-1.472,0.449,0.34,1.411,0.341,0.35,0.77,159.46,-17.369,0.529,8.891,0.72,0.961,-0.082,-1.468,0.498,0.34,1.412,0.338,0.35,0.77,158.628,-17.716,-0.472,8.891,0.72,0.964,-0.082,-1.465,0.585,0.34,1.413,0.331,0.35,0.77,157.544,-18.415,-2.552,9.628,0.72,0.964,-0.082,-1.46,0.65,0.34,1.409,0.32,0.35,0.77,152.336,-19.328,-4.811,10.02,0.72,0.967,-0.082,-1.459,0.653,0.34,1.412,0.307,0.35,0.77,151.093,-20.34,-6.194,10.438,0.72,0.97,-0.102,-1.457,0.641,0.34,1.41,0.322,0.35,0.77,150.238,-20.523,-6.701,10.438,0.72,0.983,-0.102,-1.457,0.645,0.34,1.41,0.327,0.35,0.77,151.254,-20.523,-6.701,10.374,0.72,0.968,-0.102,-1.452,0.72,0.34,1.41,0.328,0.35,0.77,151.936,-20.504,-6.098,10.34,0.72,0.976,-0.102,-1.448,0.771,0.34,1.409,0.331,0.35,0.77,152.661,-20.502,-5.693,10.291,0.72,0.969,-0.102,-1.444,0.804,0.34,1.41,0.332,0.35,0.77,152.882,-20.482,-5.557,10.275,0.72,0.969,-0.102,-1.439,0.878,0.34,1.41,0.333,0.35,0.77,153.201,-20.482,-4.945,10.154,0.72,0.967,-0.102,-1.439,0.873,0.34,1.41,0.336,0.35,0.77,154.116,-20.482,-4.293,10.081,0.72,0.97,-0.102,-1.447,0.76,0.34,1.412,0.34,0.35,0.77,155.217,-20.486,-3.614,9.951,0.72,0.966,-0.102,-1.454,0.677,0.34,1.412,0.341,0.35,0.77,155.229,-20.481,-3.093,9.823,0.72,0.973,-0.102,-1.455,0.654,0.34,1.412,0.342,0.35,0.77,155.969,-20.481,-3.057,9.775,0.72,0.972,-0.102,-1.459,0.612,0.34,1.413,0.342,0.35,0.77,156.241,-19.809,-2.741,9.728,0.72,0.965,-0.102,-1.464,0.533,0.34,1.413,0.343,0.35,0.77,156.023,-18.332,-2.032,9.728,0.72,0.976,-0.102,-1.469,0.481,0.34,1.412,0.345,0.35,0.77,157.302,-17.439,-1.624,9.509,0.72,0.966,-0.102,-1.472,0.453,0.34,1.412,0.346,0.35,0.77,157.42,-17.427,-1.291,9.187,0.72,0.984,-0.102,-1.472,0.433,0.34,1.413,0.349,0.35,0.77,159.262,-17.409,-0.903,9.11,0.72,0.97,-0.102,-1.474,0.428,0.34,1.412,0.349,0.35,0.77,158.905,-17.397,-0.662,9.021,0.72,0.963,-0.082,-1.473,0.41,0.34,1.412,0.332,0.35,0.77,159.46,-17.397,0.525,9.021,0.72,0.965,-0.082,-1.472,0.431,0.34,1.413,0.337,0.35,0.77,159.086,-17.389,0.525,8.926,0.72,0.962,-0.082,-1.472,0.45,0.34,1.412,0.34,0.35,0.77,158.931,-17.399,0.476,8.764,0.72,0.962,-0.082,-1.472,0.461,0.34,1.411,0.344,0.35,0.77,160.482,-17.399,0.341,8.715,0.72,0.97,-0.082,-1.476,0.479,0.34,1.411,0.351,0.35,0.77,160.014,-17.399,0.341,8.715,0.72,0.97,-0.061,-1.482,0.485,0.34,1.412,0.339,0.35,0.77,159.347,-17.335,0.386,8.66,0.72,0.96,-0.061,-1.502,0.51,0.34,1.415,0.349,0.35,0.77,161.144,-17.335,0.493,8.518,0.72,0.971,-0.041,-1.55,0.52,0.34,1.417,0.347,0.35,0.77,162.884,-17.315,0.493,8.41,0.72,0.971,-0.02,-1.573,0.517,0.34,1.42,0.336,0.35,0.77,161.532,-17.344,0.493,8.181,0.72,0.966,-0.02,-1.585,0.518,0.34,1.426,0.34,0.35,0.77,162.464,-17.344,0.122,8.181,0.72,0.962,0,-1.617,0.511,0.34,1.456,0.346,0.35,0.77,163.961,-17.344,-3.186,8.598,0.72,0.964,0.041,-1.638,0.481,0.34,1.495,0.327,0.35,0.77,166.221,-17.298,-5.399,8.598,0.72,0.965,0.061,-1.642,0.474,0.34,1.531,0.323,0.35,0.77,168.232,-17.274,-7.233,8.666,0.72,0.977,0.061,-1.643,0.49,0.34,1.563,0.336,0.35,0.77,169.747,-17.274,-9.404,8.723,0.72,0.981,0.082,-1.641,0.493,0.34,1.598,0.337,0.35,0.77,171.192,-17.102,-12.49,8.754,0.72,0.877,0.122,-1.634,0.49,0.34,1.621,0.324,0.35,0.77,172.581,-16.71,-17.014,8.78,0.72,0.644,0.143,-1.623,0.508,0.34,1.631,0.336,0.35,0.77,174.491,-16.577,-21.426,8.981,0.72,0.516,0.184,-1.607,0.52,0.34,1.625,0.338,0.35,0.77,176.761,-16.398,-24.153,9.006,0.72,0.41,0.204,-1.59,0.548,0.34,1.617,0.357,0.35,0.77,177.081,-15.489,-25.69,9.006,0.72,0.405,0.245,-1.548,0.605,0.34,1.572,0.381,0.35,0.77,180.765,-14.934,-24.874,9.074,0.72,0.52,0.306,-1.49,0.679,0.34,1.505,0.397,0.35,0.77,182.965,-14.046,-23.698,8.979,0.72,0.742,0.327,-1.466,0.714,0.34,1.476,0.406,0.35,0.77,183.99,-13.293,-22.574,8.979,0.743,0.772,0.327,-1.466,0.714,0.34,1.476,0.406,0.35,0.77,183.99,-12.384,-21.758,8.979,0.767,0.716,0.327,-1.434,0.761,0.34,1.422,0.429,0.35,0.77,184.526,-11.49,-22.525,8.919,0.79,0.694,0.367,-1.37,0.812,0.34,1.348,0.435,0.35,0.77,184.526,-10.581,-22.448,8.896,0.813,0.718,0.388,-1.294,0.87,0.34,1.209,0.444,0.262,0.77,184.526,-9.652,-24.043,8.855,0.837,0.793,0.408,-1.223,0.892,0.34,1.053,0.466,0.175,0.77,184.526,-8.641,-25.284,8.51,0.86,0.911,0.429,-1.176,0.912,0.34,0.941,0.506,0.087,0.77,184.526,-7.699,-26.267,8.286,0.883,0.976,0.469,-0.845,0.95,0.34,0.881,0.506,0,0.77,184.526,-6.659,-27.515,8.099,0.907,1,0.469,-0.863,0.952,0.34,0.821,0.506,0,0.77,184.526,-5.701,-26.929,7.919,0.93,1,0.49,-0.823,0.911,0.34,0.761,0.506,0,0.77,184.526,-4.84,-26.75,7.878,0.953,1,0.51,-0.647,0.888,0.34,0.701,0.506,0,0.77,184.526,-3.977,-27.327,6.082,0.977,1,0.531,-0.509,0.851,0.34,0.641,0.506,0,0.77,184.526,-3.131,-26.904,5.749,1,1,0.531,-0.458,0.825,0.255,0.641,0.506,0,0.77,184.526,-2.221,-26.868,5.454,1,1,0.551,-0.3,0.804,0.17,0.641,0.506,0,0.77,184.526,-2.017,-27.329,4.697,1,1,0.551,-0.237,0.777,0.085,0.641,0.506,0,0.77,184.526,-2.013,-28.044,4.378,1,1,0.551,-0.177,0.777,0,0.641,0.506,0,0.77,184.526,-2.013,-28.487,3.93,1,1,0.551,-0.117,0.777,0,0.641,0.506,0,0.77,184.526,-2.037,-28.487,3.652,1,1,0.571,-0.057,0.777,0,0.641,0.506,0,0.77,184.526,-2.061,-27.382,3.652,1,1,0.571,0.003,0.777,0,0.641,0.506,0,0.77,184.526,-2.059,-27.382,3.053,1,1,0.571,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-2.061,-27.382,2.923,1,1,0.571,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-2.059,-27.219,2.619,1,1,0.571,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-2.06,-26.944,2.428,1,1,0.571,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-2.003,-26.944,2.317,1,1,0.571,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-2.043,-27.197,2.317,1,0.969,0.571,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.974,-29.493,2.377,1,0.535,0.551,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.957,-32.431,2.8,1,0.347,0.551,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.85,-33.463,3.341,1,0.346,0.551,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.705,-34.185,3.966,1,0.339,0.531,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.705,-35.361,4.249,1,0.316,0.51,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.678,-36.043,4.256,1,0.322,0.49,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.654,-36.127,4.487,1,0.307,0.49,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.654,-36.127,4.742,1,0.313,0.469,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.669,-35.982,4.742,1,0.308,0.449,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.673,-35.102,4.523,1,0.301,0.429,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.725,-33.82,4.307,1,0.318,0.408,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.705,-32.179,4.26,1,0.379,0.388,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.725,-30.474,4.029,1,0.509,0.367,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.705,-27.865,3.957,1,0.777,0.347,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.632,-25.513,3.501,1,0.946,0.306,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.562,-24.172,3.37,1,1,0.286,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.528,-22.134,3.199,1,1,0.265,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.528,-20.096,3.129,1,1,0.265,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.528,-18.255,2.897,1,1,0.245,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.512,-17.644,2.782,1,1,0.224,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.485,-14.382,2.146,1,1,0.204,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.396,-9.907,1.453,1,1,0.163,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.394,-3.744,1.182,1,1,0.122,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.396,-1.562,0.609,1,1,0.122,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.394,-0.819,0.478,1,1,0.122,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.382,0.819,0.459,1,0.998,0.102,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.379,1.094,-0.009,1,1,0.082,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.379,1.12,-0.026,1,1,0.082,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.367,1.824,-0.009,1,0.998,0.082,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.358,1.824,0.06,1,0.997,0.061,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.358,1.928,0.278,1,0.999,0.061,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.397,2.248,0.278,1,1,0.041,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.474,2.248,0.046,1,1,0.02,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.481,2.181,-0.098,1,1,0,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.474,2.181,-0.098,1,1,-0.02,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.481,2.985,0.019,1,1,-0.061,0.063,0.777,0,0.641,0.506,0,0.77,184.526,-1.45,3.053,0.019,1,1,0,0.063,0.777,0,0.641,0.506,0,0.77,184.526,0,0,0,1,1], out = []; for (let i = 0; i < a.length; i += 14) out.push(a.slice(i, i + 14)); return out; })();
  // played a little tighter than the clip: one of the three big bobs is skipped (clip frames 176-198,
  // the cut lands on the same point of the bob) and the last settle is played a bit faster.
  // WAVE_MAP: [output frame, clip frame] (60 fps), linear between
  const WAVE_MAP = [[0, 87], [88, 175], [89, 199], [150, 260], [163, 281]];
  const waveSrc = (t) => {
    const o = clamp(t * 60, 0, 163);
    for (let i = 1; i < WAVE_MAP.length; i++) {
      const [o0, s0] = WAVE_MAP[i - 1], [o1, s1] = WAVE_MAP[i];
      if (o <= o1) return s0 + ((s1 - s0) * (o - o0)) / (o1 - o0);
    }
    return 281;
  };
  const WAVE_LEN = 163 / 60;
  const WAVE_TUCK = (235 - 110) / 60; // both hands are tucked away under him by here
  function handsAt(table, t) {
    const f = clamp(t * 60, 0, table.length - 1), i = Math.floor(f), u = f - i, A = table[i], B = table[Math.min(table.length - 1, i + 1)];
    return A.map((v, j) => lerp(v, B[j], u));
  }
  // the clip's right hand: a capsule 0.70 long and 0.53 thick (body units), tilted
  const CAPSULE = 'M-8.5 -26.5H8.5A26.5 26.5 0 0 1 8.5 26.5H-8.5A26.5 26.5 0 0 1 -8.5 -26.5Z';
  const WAVE_TUCK_R = 223; // (clip frame) from here the right hand goes in behind him
  // (both come out from behind him; the left one tucks back across his front)
  function wavePose(t) {
    const f = waveSrc(t);
    const [ty, lx, ly, lr, rx, ry, rr, , rrot, dyaw, dpitch, roll, , eo] = handsAt(WAVE_HANDS, (f - 87) / 60);
    // happy while he waves: his own eyes, regular size, with the bottom cut into a flat line (a happy
    // squint), from the clip's first squint to its second, before the hands tuck away
    const hap = Ease.inOutSine(seg(f, 108, 114)) * (1 - Ease.inOutSine(seg(f, 214, 221)));
    const E = { ...NEUTRAL_EYE, open: lerp(eo, 1, hap), lidLow: 0.42 * hap };
    const kr = rr / 0.35;
    return pose({
      gaze: { yaw: REST.yaw + dyaw, pitch: REST.pitch + dpitch, roll },
      eyes: [E, E],
      props: [
        { id: 'handL', d: circ(1), fill: 'body', x: lx, y: ly, s: Math.max(0, lr), back: f < 99, opacity: lr > 0.01 ? 1 : 0 },
        { id: 'handR', d: CAPSULE, fill: 'body', x: rx, y: ry, s: Math.max(0, kr), rot: rrot, back: f < 102 || f > WAVE_TUCK_R, opacity: rr > 0.01 ? 1 : 0 },
      ],
      xf: { ty, py: 1 },
    });
  }




  // ---------------------------------------------------------------- more agent states
  // The things around him here are plain objects (a screen, a clock, a phone, boxes for other agents);
  // he stays exactly himself.
  const FOCUS = [{ ...NEUTRAL_EYE, lid: 0.32, lidBar: 1 }, { ...NEUTRAL_EYE, lid: 0.32, lidBar: 1 }];
  const CURSOR = 'M0 0L0 27L7.5 20.5L12.5 31L17.5 28.7L12.6 18.5H22Z'; // a pointer arrow, its tip at (0, 0)
  const TICK = 'M-12 1L-3 10L13 -8';
  const okBadge = (t0, t1) => (t) => {
    const b = Ease.outBack(seg(t, t0, t0 + 0.3), 2.6) * (1 - Ease.inBack(seg(t, t1, t1 + 0.35), 1.6));
    return badge('ok', { d: TICK, stroke: 'eye', sw: 7.5, cap: 'round', dash: Ease.outCubic(seg(t, t0 + 0.15, t0 + 0.45)) }, b);
  };

  // Working (busy in general): heads down, a steady little working bounce, focused eyes glancing from
  // side to side, and three dots orbiting him (behind him across the top, in front across the bottom)
  function busyPose(t) {
    const on = Ease.outCubic(seg(t, 0.05, 0.5));
    const beat = (t * 1.6) % 1, up = beat < 0.5 ? Math.sin(Math.PI * beat / 0.5) : 0;
    const land = beat > 0.5 && beat < 0.7 ? Math.sin(Math.PI * seg(beat, 0.5, 0.7)) : 0;
    const props = [];
    for (let i = 0; i < 3; i++) {
      // (a tilted ring round him: high on the left behind him, low on the right in front)
      const a = t * 2.4 + (i * TAU) / 3, sn = Math.sin(a), cs = Math.cos(a), x = cs * 1.4, y = sn * 0.36;
      props.push({ id: 'orb' + i, d: circ(0.1), fill: 'body', x: x * 0.985 - y * 0.17, y: -0.08 + x * 0.17 + y * 0.985, s: on * (0.78 + 0.28 * sn), back: sn < 0 });
    }
    const g = Math.sin(t * 1.15);
    return pose({
      gaze: { yaw: REST.yaw + 9 * g, pitch: REST.pitch - 5, roll: 0 }, eyes: FOCUS, props,
      xf: { ty: -0.06 * up * on, sy: 1 + (0.03 * up - 0.05 * land) * on, sx: 1 + 0.04 * land * on, py: 1 },
    });
  }

  // You took over: your pointer comes in (a ring pulsing round it) and he leans back out of the way,
  // relaxed, watching you work.
  function takeoverPose(t) {
    const inn = Ease.outCubic(seg(t, 0.1, 0.75)), lean = Ease.inOutSine(seg(t, 0.3, 0.9));
    const wx = Math.sin(t * 0.9) * 0.2, wy = Math.sin(t * 1.3 + 1) * 0.12;
    const px = lerp(2.6, 1.18, inn) + wx * inn, py = lerp(-1.9, -1.0, inn) + wy * inn, ring = (t * 0.8) % 1;
    return pose({
      gaze: { yaw: REST.yaw + (13 + 16 * wx) * inn, pitch: REST.pitch + (10 + 18 * wy) * inn, roll: 0 },
      eyes: [{ ...NEUTRAL_EYE, lid: 0.2 * lean }, { ...NEUTRAL_EYE, lid: 0.2 * lean }],
      props: [
        { id: 'tkRing', d: circ(0.14 + 0.2 * ring), stroke: 'body', sw: 6, x: px, y: py, opacity: inn * (1 - ring) },
        { id: 'tkPtr', d: CURSOR, fill: INK, stroke: '#ffffff', sw: 3, x: px, y: py, s: 1.45 * Math.max(0.02, inn) },
      ],
      xf: { rot: -6 * lean, tx: -0.08 * lean, py: 1 },
    });
  }
  // Handed back: your pointer zips off, he hops back to his spot, ^ ^, and a check badge. (Idle follows.)
  const handbackOk = okBadge(0.75, 1.9);
  function handbackPose(t) {
    const out = Ease.inCubic(seg(t, 0.05, 0.45)), back = 1 - Ease.outBack(seg(t, 0.25, 0.65), 2);
    const hop = Math.sin(Math.PI * seg(t, 0.4, 0.8)), look = 1 - seg(t, 0.25, 0.6);
    const props = out < 1 ? [{ id: 'tkPtr', d: CURSOR, fill: INK, stroke: '#ffffff', sw: 3, x: lerp(1.18, 2.9, out), y: lerp(-1.0, -2.1, out), s: 1.45 }] : [];
    return pose({
      gaze: { yaw: REST.yaw + 14 * look, pitch: REST.pitch + 12 * look + 3, roll: 0 },
      eyes: t > 0.7 && t < 1.9 ? HAPPY : [NEUTRAL_EYE, NEUTRAL_EYE],
      props: [...props, ...handbackOk(t)],
      xf: { rot: -6 * back, tx: -0.08 * back, ty: -0.12 * hop, py: 1 },
    });
  }

  // Huddle: two other agents (plain boxes with a sparkle, like the one he hands off to) pop up on
  // either side, dotted links draw out to them, and pings pass back and forth while he looks from
  // one to the other and nods along; whoever is "talking" gets three little dots over it.
  const HUD_PATH = (side) => (u) => {
    const p0 = [0.98 * side, -0.3], c = [1.32 * side, -0.88], p1 = [1.7 * side, -0.16];
    return [0, 1].map((i) => (1 - u) * (1 - u) * p0[i] + 2 * (1 - u) * u * c[i] + u * u * p1[i]);
  };
  function huddlePose(t) {
    const props = [], turn = Math.floor(Math.max(0, t - 0.9) / 1.6), talk = turn % 2 ? -1 : 1, ct = Math.max(0, t - 0.9) % 1.6;
    for (const side of [-1, 1]) {
      const pt = HUD_PATH(side), k = side > 0 ? 'R' : 'L', d0 = side > 0 ? 0 : 0.12;
      const box = Ease.outBack(seg(t, 0.05 + d0, 0.4 + d0), 2.2), path = seg(t, 0.3 + d0, 0.7 + d0);
      for (let i = 1; i < 7; i++) { const u = i / 7, [x, y] = pt(u); props.push({ id: 'hu' + k + i, d: circ(0.035), fill: 'body', x, y, s: clamp((path - u * 0.9) * 8), opacity: 0.55 }); }
      const speaking = t > 0.9 && talk === side, bump = speaking ? Math.sin(Math.PI * seg(ct, 0, 0.25)) : 0;
      const [bx, by] = pt(1), bob = 0.03 * Math.sin(t * 2.6 + side);
      props.push({ id: 'hub' + k, d: rr(-0.25, -0.25, 0.5, 0.5, 0.11), stroke: 'body', sw: 9, x: bx, y: by + bob, s: box * (1 + 0.1 * bump) });
      props.push({ id: 'hus' + k, d: sparkle(0, 0, 0.13), fill: 'body', x: bx, y: by + bob, s: box, rot: t * 60 * side });
      // a little chat pill over whoever is talking, its three dots bobbing
      const chat = speaking ? Ease.outBack(seg(ct, 0.05, 0.3), 2.2) * (1 - Ease.inBack(seg(ct, 1.3, 1.5), 1.6)) : 0, cy = by + bob - 0.52;
      props.push({ id: 'huc' + k, d: rr(-0.27, -0.12, 0.54, 0.24, 0.12), fill: '#ffffff', stroke: 'body', sw: 5, x: bx, y: cy, s: chat, ax: 0, ay: 0.12 });
      for (let j = 0; j < 3; j++) props.push({ id: 'hut' + k + j, d: circ(0.04), fill: INK, x: bx - 0.13 + j * 0.13, y: cy - 0.03 * Math.max(0, Math.sin(t * 9 - j * 0.9)), s: chat });
      // a ping along the link: from whoever just talked to him, then from him to the other
      if (t > 0.9 && ct < 0.8) {
        const u = Ease.inOutSine(ct / 0.8), toHim = talk === side, [x, y] = pt(toHim ? 1 - u : u);
        if (toHim || talk !== side) props.push({ id: 'hup' + k, d: circ(0.06), fill: 'body', x, y, opacity: Math.sin(Math.PI * ct / 0.8) * (toHim ? 1 : 0.6) });
      }
    }
    const look = t < 0.9 ? 0 : talk, lk = Ease.inOutSine(seg(ct, 0, 0.35)), prev = turn > 0 ? -talk : 0;
    const yaw = lerp(prev, look, lk), nod = Math.sin(Math.PI * seg(ct, 0.6, 0.95));
    return pose({
      gaze: { yaw: REST.yaw + 17 * yaw, pitch: REST.pitch + 5 - 6 * nod, roll: 0 }, eyes: [NEUTRAL_EYE, NEUTRAL_EYE],
      props, xf: { rot: 3 * yaw, py: 1 },
    });
  }

  // Work came back: the box he handed off to pops up, a parcel flies back out of it along the dotted
  // path and he catches it (a squash), ^ ^, then a check badge on his shoulder. (Idle follows.)
  const workbackOk = okBadge(1.25, 2.4);
  function workbackPose(t) {
    const box = Ease.outBack(seg(t, 0.05, 0.38), 2.2) * (1 - Ease.inBack(seg(t, 1.45, 1.75), 1.6));
    const path = seg(t, 0.2, 0.5) * (1 - seg(t, 1.25, 1.5)), fly = seg(t, 0.6, 1.02), got = Math.sin(Math.PI * seg(t, 1.0, 1.3));
    const props = [];
    for (let i = 1; i < 7; i++) { const u = i / 7, [x, y] = handPt(u); props.push({ id: 'hd' + i, d: circ(0.035), fill: 'body', x, y, s: clamp((path - (1 - u) * 0.9) * 8), opacity: 0.55 }); }
    const [bx, by] = HAND.p1, out = Math.sin(Math.PI * seg(t, 0.5, 0.75));
    props.push({ id: 'box', d: rr(-0.25, -0.25, 0.5, 0.5, 0.11), stroke: 'body', sw: 9, x: bx, y: by, s: box * (1 + 0.14 * out) });
    props.push({ id: 'boxS', d: sparkle(0, 0, 0.13), fill: 'body', x: bx, y: by, s: box, rot: t * 120 });
    if (t > 0.5 && fly < 1) {
      const u = Ease.inOutSine(fly), [x, y] = handPt(1 - u);
      props.push({ id: 'parcel', d: rr(-0.11, -0.11, 0.22, 0.22, 0.05), fill: 'body', x, y, s: Ease.outBack(seg(t, 0.5, 0.68), 2.4) * (1 - 0.4 * u * u), rot: -200 * u });
    }
    const watch = Ease.inOutSine(seg(t, 0.15, 0.5)) * (1 - Ease.inOutSine(seg(t, 0.9, 1.2)));
    return pose({
      gaze: { yaw: REST.yaw + 16 * watch, pitch: REST.pitch + 6 * watch + 3 * got, roll: 0 },
      eyes: t > 1.05 && t < 2.3 ? HAPPY : [NEUTRAL_EYE, NEUTRAL_EYE],
      props: [...props, ...workbackOk(t)],
      xf: { sy: 1 - 0.08 * got, sx: 1 + 0.05 * got, rot: 4 * got, py: 1 },
    });
  }

  // The phone (On a call, Calling for you): his body flows into a smartphone standing up, his eyes
  // on its face. A deeper rim runs round it, side buttons stick out, a speaker slit at the top and a
  // home bar at the bottom grow out of him.
  //   On a call: it rings first (shakes in bursts, rings flash out of both sides, his eyes go wide and
  //     look up), he answers (a hop, ^ ^, a green call badge pops on the corner), then talks: sound
  //     waves roll out of the speaker in the rhythm of the talk, his body pulsing with his own words
  //     and holding still while he listens, a nod now and then.
  //   Calling for you: three dots light up in turn under his eyes as it dials, then it rings out
  //     (rings from both sides, a little shake) while he waits, hopeful.
  const PHONE_CY = -0.04, PHONE_HW = 0.64, PHONE_HH = 1.06;
  // where his eyes sit on the phone's screen: straight on, centred, a little above the middle
  const PH_FACE = { yaw: 0, pitch: 12, split: REST.split + 1 };
  const CALL_GLYPH = 'M-10.5 -12.5C-14 -9 -13.5 -2 -6.5 5.5C1 13 8.5 14 12 10.5L13 8.5L6.5 3L2.5 5.5C0 4 -2.5 1.5 -4 -1L-1.5 -5L-6.5 -12Z';
  const CALL_GLYPH_S = CALL_GLYPH.replace(/-?[0-9.]+/g, (v) => f2(+v * 0.6)); // (sized for the call pill's button)
  function phoneParts(t, k) {
    const top = PHONE_CY - PHONE_HH, bot = PHONE_CY + PHONE_HH, g = Ease.outBack(seg(t, 0.2, 0.5), 2), g2 = Ease.outBack(seg(t, 0.28, 0.58), 2);
    return [
      { id: 'phRim', d: rr(-PHONE_HW - 0.045, top - 0.045, 2 * PHONE_HW + 0.09, 2 * PHONE_HH + 0.09, 0.3), fill: 'deep', back: true, opacity: clamp(k * 1.6 - 0.4), y: 0, s: 1 },
      { id: 'phBtnR', d: rr(-0.03, -0.17, 0.06, 0.34, 0.03), fill: 'deep', back: true, x: PHONE_HW + 0.06, y: PHONE_CY - 0.38, s: g },
      { id: 'phBtnL1', d: rr(-0.03, -0.1, 0.06, 0.2, 0.03), fill: 'deep', back: true, x: -PHONE_HW - 0.06, y: PHONE_CY - 0.52, s: g },
      { id: 'phBtnL2', d: rr(-0.03, -0.1, 0.06, 0.2, 0.03), fill: 'deep', back: true, x: -PHONE_HW - 0.06, y: PHONE_CY - 0.24, s: g },
      { id: 'phSpk', d: rr(-0.15, -0.03, 0.3, 0.06, 0.03), fill: 'eye', x: 0, y: top + 0.17, s: g2 },
      { id: 'phHome', d: rr(-0.2, -0.025, 0.4, 0.05, 0.025), fill: 'eye', x: 0, y: bot - 0.13, s: g2, opacity: 0.85 },
    ];
  }
  // rings flashing out of both sides (q: 0..1 through one ring)
  const sideRings = (q, a) => [-1, 1].flatMap((side) => [0, 1].map((i) => {
    const u = seg(q, i * 0.18, 0.55 + i * 0.18);
    return { id: 'phR' + side + i, d: arcD(0.9 + 0.16 * i + 0.12 * u, side > 0 ? rad(-32) : rad(148), side > 0 ? rad(32) : rad(212)), stroke: 'body', sw: 7, cap: 'round', y: PHONE_CY - 0.25, opacity: a * Math.sin(Math.PI * u) };
  }));
  const ANSWER = 1.55;
  function callPose(t) {
    const k = Ease.inOutCubic(seg(t, 0, 0.45));
    const props = phoneParts(t, k);
    // ringing: three bursts, then he answers
    const ringing = t > 0.35 && t < ANSWER - 0.05, rq = ((t - 0.35) % 0.4) / 0.4;
    const shake = ringing ? Math.sin(t * 60) * 5.5 * Math.sin(Math.PI * rq) : 0;
    if (ringing) props.push(...sideRings(rq, 1));
    const ans = t - ANSWER, hop = ans > 0 && ans < 0.45 ? Math.sin(Math.PI * ans / 0.45) : 0;
    // talking: who speaks swaps every few seconds; his words push waves out of the speaker
    const tt = Math.max(0, ans - 0.6), mine = Math.floor(tt / 2.6) % 2 === 1, lv = tt > 0 ? clamp(0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 2.3 + 1)) : 0;
    // he answers: a live call pill pops up over the phone (a dark capsule, a green call button with
    // the handset on the left, then green voice bars dancing to whoever is talking: taller and
    // busier while he talks, calmer while he listens)
    if (ans > 0) {
      const pv = Ease.outBack(seg(ans, 0.05, 0.4), 2.2), py = PHONE_CY - PHONE_HH - 0.38, at = { y: py, s: pv, ax: 0, ay: 0.19 };
      props.push({ id: 'phPill', d: rr(-0.56, -0.19, 1.12, 0.38, 0.19), fill: '#1d1d22', ...at });
      props.push({ id: 'phCall', d: circ(0.14), fill: '#34c759', x: -0.37, ...at, ax: 0.37 });
      props.push({ id: 'phCallG', d: CALL_GLYPH_S, fill: '#ffffff', x: -0.37, ...at, ax: 0.37 });
      const on = clamp((ans - 0.35) * 3);
      for (let i = 0; i < 7; i++) {
        const w = Math.abs(Math.sin(t * (8.5 + i * 1.9) + i * 1.3) * (0.55 + 0.45 * Math.sin(t * 2.9 + i * 0.8)));
        const h = 0.045 + (mine ? 0.22 * (0.35 + 0.65 * lv) : 0.11) * w * on;
        props.push({ id: 'phV' + i, d: rr(-0.022, -h / 2, 0.044, h, 0.022), fill: '#34c759', x: -0.15 + i * 0.085, ...at, ax: 0.15 - i * 0.085 });
      }
    }
    // his eyes, centred on the screen: wide while it rings (a startled glance toward each ring),
    // ^ ^ as he picks up, then lively: little squints on the beats of his own words, and while he
    // listens a soft, attentive look with a nod now and then. Your pointer nudges them around.
    const wide = ringing ? 1 : 1 - seg(ans, 0, 0.3), happy = ans > 0.05 && ans < 0.85;
    const nod = Math.sin(Math.PI * seg(tt % 2.6, 1.7, 2.2)) * (mine ? 0 : 1);
    const burst = Math.floor(Math.max(0, t - 0.35) / 0.4), glance = ringing ? (burst % 2 ? 1 : -1) * Ease.outCubic(seg(rq, 0, 0.35)) : 0;
    const talk = tt > 0 ? clamp(tt * 2) : 0, beat = mine ? lv * talk : 0, listen = mine ? 0 : talk;
    const E = { ...NEUTRAL_EYE, sx: 0.8 + 0.05 * wide, sy: 0.84 + 0.12 * wide - 0.1 * beat, lid: 0.1 * listen };
    return pose({
      sil: { shape: 'phone', k: 1, tail: 0, cy: PHONE_CY },
      gaze: { yaw: PH_FACE.yaw + 7 * glance - 3 * listen * Math.sin(tt * 0.9), pitch: PH_FACE.pitch + 2 * wide - 5 * nod + 1.5 * beat, roll: 0 },
      split: happy ? PH_FACE.split + 3 : PH_FACE.split,
      eyes: happy ? [{ ...HAPPY[0], sx: 0.84, sy: 0.84 }, { ...HAPPY[1], sx: 0.84, sy: 0.84 }] : [E, E],
      lookAdd: 1,
      props,
      xf: { rot: shake, ty: -0.14 * hop, s: 1 + (mine ? 0.018 * lv : 0), sy: 1 - 0.05 * Math.sin(Math.PI * seg(ans, 0.38, 0.55)), py: 1.1 },
    });
  }
  function callingPose(t) {
    const k = Ease.inOutCubic(seg(t, 0, 0.45)), props = phoneParts(t, k);
    const lt = Math.max(0, t - 0.5), cyc = lt % 2.2, dialing = cyc < 1.1;
    for (let j = 0; j < 3; j++) {
      const lit = dialing ? (Math.floor(cyc / 0.22) % 4 > j ? 1 : 0.3) : 0.3;
      props.push({ id: 'phD' + j, d: circ(0.065), fill: 'eye', x: -0.22 + j * 0.22, y: PHONE_CY + 0.5, s: Ease.outBack(seg(t, 0.4, 0.7), 2), opacity: lit });
    }
    const rq = seg(cyc, 1.1, 2.0), ring = !dialing && rq < 1;
    if (ring) props.push(...sideRings(rq, 1));
    const shake = ring ? Math.sin(t * 60) * 4 * Math.sin(Math.PI * rq) : 0;
    // his eyes, centred on the screen: they watch the dots light up, then while it rings out they
    // perk up, hopeful, and glance from side to side as he waits; your pointer nudges them around
    const hope = Ease.inOutSine(seg(t, 0.3, 0.7)), down = dialing ? Ease.inOutSine(seg(cyc, 0, 0.25)) * (1 - Ease.inOutSine(seg(cyc, 0.9, 1.1))) : 0;
    const perk = ring ? Math.sin(Math.PI * rq) : 0;
    const E = { ...NEUTRAL_EYE, sx: 0.8 + 0.03 * perk, sy: 0.86 + 0.06 * hope + 0.08 * perk };
    return pose({
      sil: { shape: 'phone', k: 1, tail: 0, cy: PHONE_CY },
      gaze: { yaw: PH_FACE.yaw + 6 * Math.sin(t * 1.6) * hope * (1 - down), pitch: PH_FACE.pitch + 2 * hope - 6 * down, roll: 0 },
      split: PH_FACE.split,
      lookAdd: 1,
      eyes: [E, E],
      props,
      xf: { rot: shake, ty: ring ? -0.02 * Math.abs(Math.sin(rq * 18)) : 0, py: 1.1 },
    });
  }

  // Voice memo: a red record light pulses on his shoulder and a waveform scrolls out beside him
  // while he listens, eyes on you
  const WAVE_N = 9, WAVE_X = 1.2;
  function memoPose(t) {
    const on = Ease.outCubic(seg(t, 0.05, 0.45)), rec = Ease.outBack(seg(t, 0.1, 0.4), 2.4), pulse = 0.5 + 0.5 * Math.cos(t * 4.2);
    const props = [
      { id: 'recHalo', d: circ(0.27), fill: '#f2433a', x: BADGE_AT[0], y: BADGE_AT[1], s: rec * (1 + 0.35 * (1 - pulse)), opacity: 0.25 * pulse },
      { id: 'recB', d: circ(0.2), fill: '#f2433a', stroke: '#ffffff', sw: 6, x: BADGE_AT[0], y: BADGE_AT[1], s: rec },
    ];
    const step = 0.11, sh = (t * 3.2) % 1;
    for (let i = 0; i < WAVE_N; i++) {
      const n = Math.floor(t * 3.2) - i, v = 0.5 + 0.5 * Math.sin(n * 2.39) * Math.cos(n * 0.73 + 1.1);
      const h = (0.06 + 0.36 * v) * on * clamp(1.6 - (i + sh) / WAVE_N * 1.2), x = WAVE_X + (i + sh) * step;
      props.push({ id: 'wv' + i, d: rr(-0.03, -h / 2, 0.06, Math.max(0.06, h), 0.03), fill: 'body', x, y: -0.12, opacity: on * clamp((WAVE_N - i - sh) / 2) });
    }
    const lean = Ease.inOutSine(seg(t, 0.1, 0.5));
    return pose({
      gaze: { yaw: REST.yaw - 4 * lean, pitch: REST.pitch + 4 * lean, roll: 0 },
      eyes: [{ ...NEUTRAL_EYE, sy: 1.05 }, { ...NEUTRAL_EYE, sy: 1.05 }],
      props, xf: { s: 1 + 0.012 * Math.sin(t * 9) * lean, py: 1 },
    });
  }

  // Taking notes (in a meeting): his body flows into a spiral notepad page (rings along the top, a
  // folded corner, ruled lines drawing themselves across), his eyes up top. A pen flies in with a
  // spin and writes on him in joined-up handwriting, line by line (lifting between words, a jump
  // back for each new line) while his eyes follow its tip. When the page is full he gives it a
  // little satisfied nod; the page flips up over the rings, taking the writing with it, and the pen
  // starts on the fresh page.
  const NOTE = { cy: 0.12, hw: 0.8, hh: 1.0, r: 0.24, band: 0.27, lines: [0.38, 0.62, 0.86], x0: -0.5, x1: 0.56 };
  // where his eyes sit on the page: straight on, centred, between the header band and the writing
  const NT_FACE = { yaw: 0, pitch: 15, split: REST.split - 0.5 };
  NOTE.top = NOTE.cy - NOTE.hh; NOTE.bot = NOTE.cy + NOTE.hh; NOTE.hinge = NOTE.top + NOTE.band;
  // a box with rounded top corners (rt) and rounded bottom corners (rb), in body units
  const boxD = (x0, y0, x1, y1, rt, rb) => {
    const q = (v) => f2(v * U), A = (r, x, y) => (r > 0 ? `A${q(r)} ${q(r)} 0 0 1 ${q(x)} ${q(y)}` : '');
    return `M${q(x0)} ${q(y0 + rt)}${A(rt, x0 + rt, y0)}H${q(x1 - rt)}${A(rt, x1, y0 + rt)}V${q(y1 - rb)}${A(rb, x1 - rb, y1)}H${q(x0 + rb)}${A(rb, x0, y1 - rb)}Z`;
  };
  // handwriting for one line: words of looped strokes (a trochoid: each turn is a letter), letters of
  // varying height and now and then a tall one; returns the pen's path: [x, y, down] points
  const HAND_STEP = 0.0078;
  function handLine(seed, base, x0, x1) {
    const r = rng(seed), pts = [], W = 0.062, k = TAU / W;
    let x = x0;
    while (x < x1 - 0.14) {
      // a word: its own letter shapes (loopy "e l", or rounder "u n" when the loops close up), a tall letter or two
      const L = Math.min(x1 - x, 0.15 + r() * 0.24), h = 0.062 + r() * 0.012, a = 0.012 + r() * 0.012, tall = [Math.floor(r() * 5)];
      const n = Math.max(8, Math.round(L / HAND_STEP));
      for (let i = 0; i <= n; i++) {
        const s = (i / n) * L, loop = Math.floor(s / W), hh = tall.includes(loop) ? h * 1.9 : h * (0.88 + 0.16 * Math.sin(loop * 2.7 + seed));
        const y = base - 0.014 - hh * 0.5 * (1 - Math.cos(k * s));
        pts.push([x + s - a * Math.sin(k * s) + (base - y) * 0.22, y, 1]); // (slanted, like handwriting)
      }
      const gx = x + L + 0.06 + r() * 0.03;
      for (let i = 1; i <= 4; i++) pts.push([lerp(x + L, gx, i / 4), base - 0.05 - 0.03 * Math.sin(Math.PI * i / 4), 0]); // pen up across the gap
      x = gx;
    }
    return pts;
  }
  const SCRIPT = [0, 1, 2].map((j) => handLine(311 + j * 97, NOTE.lines[j], NOTE.x0, j === 2 ? NOTE.x1 - 0.3 : NOTE.x1));
  // the path of the first m points of a line, ink only where the pen was down
  function inkD(pts, m) {
    let d = '', down = false;
    for (let i = 0; i < m && i < pts.length; i++) {
      const [x, y, dn] = pts[i];
      if (dn && !down) d += `M${f2(x * U)} ${f2(y * U)}`; else if (dn) d += `L${f2(x * U)} ${f2(y * U)}`;
      down = !!dn;
    }
    return d;
  }
  // a pen, its tip at (0, 0) and its barrel going up (turned to write)
  const PEN = {
    barrel: 'M-6.5 -16L-6.5 -70A6.5 6.5 0 0 1 6.5 -70L6.5 -16Z',
    cone: 'M-6.5 -16L-1.6 -2.5Q0 0 1.6 -2.5L6.5 -16Z',
    band: 'M-6.8 -56H6.8V-49H-6.8Z',
    clip: 'M2.5 -70V-44Q2.5 -40 4.5 -40',
  };
  const LINE_T = 1.45, PAGE_T = 0.95 + 3 * LINE_T + 1.35;
  function notesPose(t) {
    const k = Ease.inOutCubic(seg(t, 0, 0.5)), props = [], top = NOTE.top;
    // the page: rim, rings, folded corner, ruled lines
    const hw = NOTE.hw, R0 = NOTE.r, rim = clamp(k * 1.6 - 0.4), grow = Ease.outBack(seg(t, 0.3, 0.6), 1.8);
    // the pages under it (two soft edges peeking out below), a soft rim, the header band with the
    // rings on it, and the margin line
    props.push({ id: 'ntUnder2', d: boxD(-hw + 0.1, top + 0.2, hw - 0.1, NOTE.bot + 0.13, R0, R0), fill: 'deep', back: true, opacity: 0.45 * rim, s: grow, ax: 0, ay: NOTE.bot });
    props.push({ id: 'ntUnder1', d: boxD(-hw + 0.05, top + 0.1, hw - 0.05, NOTE.bot + 0.07, R0, R0), fill: 'soft', stroke: 'deep', sw: 3, back: true, opacity: rim, s: grow, ax: 0, ay: NOTE.bot });
    props.push({ id: 'ntRim', d: boxD(-hw - 0.035, top - 0.035, hw + 0.035, NOTE.bot + 0.035, R0 + 0.035, R0 + 0.035), fill: 'deep', back: true, opacity: rim });
    const band = Ease.outCubic(seg(t, 0.25, 0.55));
    props.push({ id: 'ntBand', d: boxD(-hw, top, hw, NOTE.hinge, R0, 0), fill: 'deep', opacity: band });
    props.push({ id: 'ntMargin', d: `M${f2((NOTE.x0 - 0.1) * U)} ${f2((NOTE.hinge + 0.1) * U)}V${f2((NOTE.bot - 0.12) * U)}`, stroke: '#ff7b6b', sw: 3, cap: 'round', dash: Ease.outCubic(seg(t, 0.45, 0.85)), opacity: 0.7 });
    // the page cycle (after the pen arrives): three lines written, a nod, the flip
    const lt = t - 0.95, cyc = lt < 0 ? -1 : lt % PAGE_T, page = lt < 0 ? 0 : Math.floor(lt / PAGE_T);
    const flipU = seg(cyc, 3 * LINE_T + 0.5, 3 * LINE_T + 0.98), flipping = cyc >= 0 && flipU > 0 && flipU < 1;
    const lineA = clamp(seg(t, 0.4, 0.9) * 1.2);
    for (let j = 0; j < 3; j++) {
      const L = Ease.outCubic(clamp(lineA * 3 - j * 0.6));
      props.push({ id: 'ntL' + j, d: `M${f2((-NOTE.hw + 0.12) * U)} ${f2(NOTE.lines[j] * U)}H${f2((NOTE.hw - 0.12) * U)}`, stroke: 'deep', sw: 3, cap: 'round', dash: L, opacity: L > 0.01 ? 0.75 : 0 });
    }
    // the ink so far (or the full page, riding the sheet as it flips)
    // (it folds up toward the rings; past upright it is behind the pad, out of sight)
    const sy = flipping ? Math.cos(Math.PI * Ease.inCubic(flipU)) : 1, over = sy < 0;
    const sheet = flipping ? { sy: Math.max(0.02, Math.abs(sy)), ax: 0, ay: NOTE.hinge } : {};
    if (flipping) {
      if (!over) props.push({ id: 'ntSheet', d: boxD(-NOTE.hw, NOTE.hinge, NOTE.hw, NOTE.bot, 0, NOTE.r), fill: 'body', stroke: 'deep', sw: 3, ...sheet });
      // a soft shadow line under the lifting edge
      if (!over) props.push({ id: 'ntShade', d: `M${f2((-NOTE.hw + 0.1) * U)} 0H${f2((NOTE.hw - 0.1) * U)}`, stroke: 'deep', sw: 6, cap: 'round', y: NOTE.hinge + (NOTE.bot - NOTE.hinge) * sheet.sy, opacity: 0.6 * (1 - sheet.sy) });
      if (!over) for (let j = 0; j < 3; j++) props.push({ id: 'ntSL' + j, d: `M${f2((-NOTE.hw + 0.12) * U)} ${f2(NOTE.lines[j] * U)}H${f2((NOTE.hw - 0.12) * U)}`, stroke: 'deep', sw: 3, cap: 'round', opacity: 0.75, ...sheet });
      if (!over) props.push({ id: 'ntSM', d: `M${f2((NOTE.x0 - 0.1) * U)} ${f2((NOTE.hinge + 0.1) * U)}V${f2((NOTE.bot - 0.12) * U)}`, stroke: '#ff7b6b', sw: 3, cap: 'round', opacity: 0.7, ...sheet });
    }
    let pen = null;
    if (cyc >= 0) {
      for (let j = 0; j < 3; j++) {
        const u = seg(cyc, j * LINE_T, (j + 1) * LINE_T - 0.18), pts = SCRIPT[j];
        const m = cyc >= 3 * LINE_T + 0.5 ? pts.length : Math.floor(u * pts.length);
        if (m > 1 && !(flipping && over) && !(flipU >= 1)) props.push({ id: 'ntInk' + j, d: inkD(pts, m), stroke: 'eye', sw: 3.6, cap: 'round', ...sheet });
        if (cyc >= j * LINE_T && cyc < (j + 1) * LINE_T) {
          const i = Math.min(pts.length - 1, Math.floor(u * (pts.length - 1)));
          if (u < 1) pen = { x: pts[i][0], y: pts[i][1], down: pts[i][2], line: j };
          else { // back to the start of the next line, lifted
            const nx = j < 2 ? SCRIPT[j + 1][0] : [NOTE.x1 + 0.2, NOTE.lines[2] - 0.35], v = Ease.inOutSine(seg(cyc, (j + 1) * LINE_T - 0.18, (j + 1) * LINE_T));
            const e = pts[pts.length - 1];
            pen = { x: lerp(e[0], nx[0], v), y: lerp(e[1], nx[1], v) - 0.12 * Math.sin(Math.PI * v), down: 0, line: j };
          }
        }
      }
      if (!pen) { // the page is full: the pen hops up out of the way, then back for the next page
        const away = Math.sin(Math.PI * seg(cyc, 3 * LINE_T, PAGE_T)), back = seg(cyc, PAGE_T - 0.35, PAGE_T);
        pen = { x: lerp(NOTE.x1 + 0.2 + 0.35 * away, SCRIPT[0][0][0], Ease.inOutSine(back)), y: lerp(NOTE.lines[2] - 0.35 - 0.6 * away, SCRIPT[0][0][1], Ease.inOutSine(back)) - 0.1 * Math.sin(Math.PI * back), down: 0, line: 3 };
      }
    }
    // the pen: flies in from the right with a spin, then writes
    const arrive = Ease.outBack(seg(t, 0.45, 0.95), 1.4), start = SCRIPT[0][0];
    let px = start[0], py = start[1], rot = 52, lift = 0;
    if (pen) { px = pen.x; py = pen.y; lift = pen.down ? 0 : 0.04; rot = 52 + (pen.down ? 4 * Math.sin(t * 40) : -5); }
    if (t < 0.95) { px = lerp(1.9, start[0], arrive); py = lerp(-0.9, start[1], arrive); rot = 52 - 360 * (1 - arrive); }
    const ps = Ease.outBack(seg(t, 0.45, 0.7), 2), pat = { x: px, y: py - lift, rot, s: ps * 1.15, ax: 0, ay: 0 };
    props.push(
      { id: 'pnBarrel', d: PEN.barrel, fill: '#2b2d33', ...pat },
      { id: 'pnBand', d: PEN.band, fill: '#ff8a1f', ...pat },
      { id: 'pnClip', d: PEN.clip, stroke: '#c9ccd3', sw: 2.6, cap: 'round', ...pat },
      { id: 'pnCone', d: PEN.cone, fill: '#d9dce2', ...pat },
      { id: 'pnNib', d: circ(0.018), fill: '#2b2d33', ...pat },
    );
    // the rings over the top edge, drawn last so they sit over the flipping sheet
    for (let i = 0; i < 5; i++) {
      const x = -0.48 + i * 0.24, rs = Ease.outBack(seg(t, 0.3 + i * 0.05, 0.55 + i * 0.05), 2.4);
      props.push({ id: 'ntHole' + i, d: circ(0.038), fill: 'body', x, y: top + 0.135, s: rs });
      props.push({ id: 'ntRing' + i, d: rr(-0.04, -0.14, 0.08, 0.25, 0.04), stroke: 'eye', sw: 5, x, y: top + 0.03, s: rs });
    }
    // his eyes: up top, following the pen; a nod when the page is full, a blink as it flips
    const look = pen ? 1 : 0, nod = cyc < 0 ? 0 : Math.sin(Math.PI * seg(cyc, 3 * LINE_T - 0.05, 3 * LINE_T + 0.45));
    // (centred on the page between the header band and the first line; they glance along with the
    // pen in a small range so they never slide off the page, a blink as the page flips over, and
    // your pointer nudges them around)
    const happy = cyc >= 0 && cyc > 3 * LINE_T && cyc < 3 * LINE_T + 0.5;
    const blinkF = cyc < 0 ? 0 : Math.sin(Math.PI * seg(cyc, 3 * LINE_T + 0.52, 3 * LINE_T + 0.8));
    const E = { ...NEUTRAL_EYE, sx: 0.64, sy: 0.66, open: 1 - 0.85 * blinkF };
    return pose({
      sil: { shape: 'note', k: 1, tail: 0, cy: NOTE.cy },
      gaze: { yaw: NT_FACE.yaw + look * clamp(px / 0.6, -1, 1) * 7, pitch: NT_FACE.pitch - look * 2.5 * clamp((py - 0.6) / 0.3, -1, 1) - 4 * nod, roll: 0 },
      split: happy ? NT_FACE.split + 3 : NT_FACE.split,
      lookAdd: 1,
      eyes: happy ? [{ ...HAPPY[0], sx: 0.66, sy: 0.66 }, { ...HAPPY[1], sx: 0.66, sy: 0.66 }] : [E, E],
      props,
      xf: { rot: 1.5 * Math.sin(t * 0.8), sy: 1 - 0.025 * nod, py: 1.1 },
    });
  }



  // ---------------------------------------------------------------- accessories (optional, off by default)
  // Little things he can wear on top of himself: drawn over him, never changing him. They fade away
  // while he is a symbol (the lock, ?, the mic...) and come back when he is himself again.
  // Each is a list of props for a pop-in scale s (0..1); the top of his head is at (0, -1).
  const ACC_LIST = [
    { id: 'party', label: 'Party hat' }, { id: 'cap', label: 'Cap' }, { id: 'crown', label: 'Crown' },
    { id: 'headset', label: 'Headset' }, { id: 'flower', label: 'Flower' },
  ];
  const dotD = (cx, cy, r) => { const a = f2((cx - r) * U), b = f2((cx + r) * U), y = f2(cy * U), R = f2(r * U); return `M${a} ${y}A${R} ${R} 0 1 0 ${b} ${y}A${R} ${R} 0 1 0 ${a} ${y}Z`; };
  const ellD = (rx, ry) => { const a = f2(rx * U), b = f2(ry * U); return `M-${a} 0A${a} ${b} 0 1 0 ${a} 0A${a} ${b} 0 1 0 -${a} 0Z`; };
  const HS_GREEN = '#008c60';
  // move a set of props as one piece: turned by rot degrees and scaled by k about his centre, then shifted
  const asOne = (props, rot, k, dx, dy) => {
    const c = Math.cos(rad(rot)), sn = Math.sin(rad(rot));
    return props.map((q) => { const x = q.x || 0, y = q.y || 0; return { ...q, x: (x * c - y * sn) * k + dx, y: (x * sn + y * c) * k + dy, rot: (q.rot || 0) + rot, s: (q.s ?? 1) * k }; });
  };
  // putting it on, as in the reference: it pops up small over his head, tilted, grows as it floats,
  // drops onto him; he swells with it (a third bigger) and settles back, blinking
  const HS_LAND = 0.62;
  function headsetOn(age) {
    const pop = Ease.outBack(seg(age, 0, 0.14), 2.2), grow = Ease.inOutSine(seg(age, 0.12, 0.5)), drop = Ease.inQuad(seg(age, 0.5, HS_LAND));
    const k = lerp(lerp(0.5, 0.78, grow), 1, drop) * pop;
    const rot = lerp(lerp(-30, -18, grow), 0, drop), dy = lerp(lerp(-1.12, -1.0, grow), 0, drop);
    const after = age - HS_LAND, swell = after < 0 ? 0 : after < 0.07 ? Ease.outCubic(after / 0.07) : 1 - Ease.inOutSine(seg(after, 0.07, 0.65));
    return { k, rot, dy, swell: 0.32 * swell };
  }
  const ACCESSORIES = {
    party: (s) => {
      const at = { x: 0.16, y: -0.9, s, rot: 14, ax: 0, ay: 0 };
      return [
        { id: 'acHat', d: PR([[-0.3, 0.02], [0.3, 0.02], [0, -0.66]], 0.04), fill: '#ff8a1f', ...at },
        { id: 'acHatS', d: 'M-20 -10L14 -24M-27 2L25 -20M-12 -32L8 -41', stroke: '#ffd23f', sw: 6, cap: 'round', ...at },
        { id: 'acPom', d: dotD(0, -0.66, 0.09), fill: '#2496e8', ...at },
      ];
    },
    cap: (s) => {
      const at = { x: 0, y: -0.62, s, rot: -6, ax: 0, ay: 0.1 };
      return [
        { id: 'acCap', d: 'M-74 0C-74 -44 -40 -50 0 -50C40 -50 74 -44 74 0Z', fill: '#f2433a', ...at },
        { id: 'acBrim', d: 'M40 -6Q90 -16 128 0Q92 12 40 6Z', fill: '#c92d25', ...at },
        { id: 'acBtn', d: dotD(0, -0.5, 0.07), fill: '#c92d25', ...at },
      ];
    },
    crown: (s) => {
      const at = { x: 0.06, y: -0.93, s, rot: 8, ax: 0, ay: 0.05 };
      const pts = [[-0.34, 0.06], [-0.4, -0.3], [-0.17, -0.12], [0, -0.38], [0.17, -0.12], [0.4, -0.3], [0.34, 0.06]];
      return [
        { id: 'acCrown', d: PR(pts, 0.035), fill: '#ffd23f', stroke: '#e5a800', sw: 4, ...at },
        { id: 'acGems', d: dotD(-0.4, -0.3, 0.05) + dotD(0.4, -0.3, 0.05), fill: '#2496e8', ...at },
        { id: 'acGem', d: dotD(0, -0.38, 0.055), fill: '#f2433a', ...at },
      ];
    },
    // the headset from the reference: a thick green band hugging the top of his head (a thin light
    // gap under it), a big ear cup on the near side with a short boom to a round mic, the far cup just
    // peeking out behind him
    headset: (s) => [
      { id: 'acCupB', d: ellD(0.17, 0.35), fill: HS_GREEN, x: 0.99, y: -0.02, rot: -6, s, back: true },
      { id: 'acGap', d: arcD(1.0, rad(198), rad(342)), stroke: '#f8f8fc', sw: 17, cap: 'round', s },
      { id: 'acBand', d: arcD(1.04, rad(194), rad(346)), stroke: HS_GREEN, sw: 17, cap: 'round', s },
      { id: 'acBoom', d: 'M0 0Q8 18 34 17', stroke: HS_GREEN, sw: 7.5, cap: 'round', x: -0.93, y: 0.4, s },
      { id: 'acMic', d: ellD(0.15, 0.095), fill: HS_GREEN, x: -0.5, y: 0.57, rot: -8, s },
      { id: 'acCupF', d: ellD(0.21, 0.4), fill: HS_GREEN, x: -0.98, y: 0.1, rot: 8, s },
    ],
    flower: (s) => {
      const at = { x: -0.62, y: -0.86, s, ax: 0, ay: 0 };
      return [
        ...Array.from({ length: 6 }, (_, i) => ({ id: 'acPet' + i, d: `M0 0C-10 -10 -8 -24 0 -27C8 -24 10 -10 0 0Z`, fill: '#ffffff', stroke: '#e8e8ee', sw: 2, ...at, rot: i * 60 + 10 })),
        { id: 'acCore', d: circ(0.08), fill: '#ffd23f', ...at },
      ];
    },
  };

  STATES.push(
    { id: 'blocked', label: 'Needs help', duration: 2.9, morph: 0.45, hold: true, pose: blockedPose },
    { id: 'lock', label: 'Lock', duration: 3, morph: 0.55, hold: true, pose: lockPose },
    { id: 'question', label: 'Question', duration: 3, morph: 0.5, hold: true, pose: questionPose },
    { id: 'exclaim', label: 'Exclamation', duration: 3, morph: 0.45, hold: true, pose: bangPose },
    { id: 'spinner', label: 'Loading', duration: 3, morph: 0.5, hold: true, pose: spinnerPose },
    { id: 'idea', label: 'Light bulb', duration: 3, morph: 0.55, hold: true, pose: bulbPose },
    { id: 'coding', label: 'Coding', duration: 3, morph: 0.5, hold: true, pose: codingPose },
    { id: 'typing', label: 'Typing dots', duration: 3, morph: 0.5, hold: true, pose: typingPose },
    { id: 'speaking', label: 'Speaking', duration: 3, morph: 0.4, hold: true, pose: speakingPose },
    { id: 'listening', label: 'Listening', duration: 3, morph: 0.45, hold: true, pose: listeningPose },
    { id: 'connecting', label: 'Connecting', duration: 3, morph: 0.5, hold: true, pose: connectingPose },
    { id: 'paused', label: 'Paused', duration: 3, morph: 0.5, hold: true, pose: pausedPose },
    { id: 'offline', label: 'Offline', duration: 3.8, morph: 0.6, hold: true, pose: offlinePose },
    { id: 'searching', label: 'Searching', duration: 4.2, morph: 0.45, hold: true, pose: searchingPose },
    { id: 'files', label: 'Files', duration: 3.2, morph: 0.45, hold: true, pose: filesPose },
    { id: 'reading', label: 'Reading', duration: 4.2, morph: 0.45, hold: true, pose: readingPose },
    { id: 'tool', label: 'Using a tool', duration: 3.6, morph: 0.45, hold: true, pose: toolPose },
    { id: 'progress', label: 'Progress', duration: 6.2, morph: 0.4, hold: true, pose: progressPose },
    { id: 'gotit', label: 'Got it', duration: 2, morph: 0.25, hold: true, pose: gotitPose },
    { id: 'celebrate', label: 'Celebrate', duration: 3, morph: 0.3, hold: true, pose: celebratePose },
    { id: 'confused', label: 'Confused', duration: 3.4, morph: 0.45, hold: true, pose: confusedPose },
    { id: 'muted', label: 'Muted', duration: 3, morph: 0.45, hold: true, pose: mutedPose },
    { id: 'interrupted', label: 'Interrupted', duration: 1.2, morph: 0.08, hold: true, pose: interruptedPose },
    { id: 'stopped', label: 'Stopped', duration: 2.4, morph: 0.3, hold: true, pose: stoppedPose },
    { id: 'memory', label: 'Saved to memory', duration: 2.7, morph: 0.3, hold: true, pose: memoryPose },
    { id: 'handoff', label: 'Handing off', duration: 3.3, morph: 0.35, hold: true, pose: handoffPose },
    { id: 'reminder', label: 'Reminder set', duration: 2.9, morph: 0.3, hold: true, pose: reminderPose },
    { id: 'busy', label: 'Working', duration: 3, morph: 0.4, hold: true, pose: busyPose },
    { id: 'takeover', label: 'You took over', duration: 3, morph: 0.4, hold: true, pose: takeoverPose },
    { id: 'handback', label: 'Handed back', duration: 2.4, morph: 0.25, hold: true, pose: handbackPose },
    { id: 'huddle', label: 'Huddle', duration: 4.1, morph: 0.4, hold: true, pose: huddlePose },
    { id: 'workback', label: 'Work came back', duration: 2.8, morph: 0.3, hold: true, pose: workbackPose },
    { id: 'call', label: 'On a call', duration: 7.3, morph: 0.45, hold: true, pose: callPose },
    { id: 'calling', label: 'Calling', duration: 2.7, morph: 0.45, hold: true, pose: callingPose },
    { id: 'memo', label: 'Voice memo', duration: 3, morph: 0.4, hold: true, pose: memoPose },
    { id: 'notes', label: 'Taking notes', duration: 7.6, morph: 0.5, hold: true, pose: notesPose },
    { id: 'summon', label: 'Summon', duration: SUMMON_LEN, morph: 0.05, hold: true, scripted: true, pose: (t) => summonPose(t, 'his') },
    { id: 'summonClip', label: 'Summon (clip eyes)', duration: SUMMON_LEN, morph: 0.05, hold: true, scripted: true, pose: (t) => summonPose(t, 'clip') },
    { id: 'wave', label: 'Wave', duration: 2.72, morph: 0.12, hold: true, scripted: true, pose: wavePose },
  );
  for (const s of STATES) { s.baseFace = !!s.baseFace; s.baseBody = !!s.baseBody; s.blinkIn = !!s.blinkIn; }
  const STATE = new Map(STATES.map((s) => [s.id, s]));

  // ---------------------------------------------------------------- pose blending
  const lerpEye = (a, b, t) => ({
    sx: lerp(a.sx, b.sx, t), sy: lerp(a.sy, b.sy, t), tilt: lerp(a.tilt, b.tilt, t), open: lerp(a.open, b.open, t),
    lid: lerp(a.lid || 0, b.lid || 0, t), lidLow: lerp(a.lidLow || 0, b.lidLow || 0, t), lidAngle: lerp(a.lidAngle || 0, b.lidAngle || 0, t), lidBar: lerp(a.lidBar || 0, b.lidBar || 0, t),
    chev: lerp(a.chev || 0, b.chev || 0, t), chevDir: (b.chev || 0) > 0 ? b.chevDir : a.chevDir ?? -1,
    arch: lerp(a.arch || 0, b.arch || 0, t), cross: lerp(a.cross || 0, b.cross || 0, t),
    bend: lerp(a.bend || 0, b.bend || 0, t), lean: lerp(a.lean || 0, b.lean || 0, t), leanAmt: lerp(a.leanAmt || 0, b.leanAmt || 0, t),
  });
  const lerpGaze = (a, b, t) => ({ yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t), roll: lerp(a.roll, b.roll, t) });
  function radiiOf(sil) {
    const g = GEO, out = new Float64Array(N);
    const shape = sil.shape ? g.shapes[sil.shape] : null, mix = sil.mix ?? 1;
    for (let i = 0; i < N; i++) {
      const base = 1 + (g.rho[i] - 1) * sil.tail;
      const f = shape ? lerp(1, shape[i], mix) : 1;
      out[i] = base * f * sil.k;
    }
    return out;
  }
  function withRadii(p) { if (!p.sil.radii) p.sil.radii = radiiOf(p.sil); return p; }
  function blend(a, b, t) {
    withRadii(a); withRadii(b);
    const ra = a.sil.radii, rb = b.sil.radii, radii = new Float64Array(N);
    for (let i = 0; i < N; i++) radii[i] = lerp(ra[i], rb[i], t);
    let dr = b.sil.rot - a.sil.rot;
    while (dr > Math.PI) dr -= TAU; while (dr < -Math.PI) dr += TAU;
    const u = 1 - t;
    return {
      sil: { radii, rot: a.sil.rot + dr * t, cx: lerp(a.sil.cx, b.sil.cx, t), cy: lerp(a.sil.cy, b.sil.cy, t), sx: lerp(a.sil.sx, b.sil.sx, t), sy: lerp(a.sil.sy, b.sil.sy, t), k: lerp(a.sil.k, b.sil.k, t) },
      gaze: lerpGaze(a.gaze, b.gaze, t),
      split: lerp(a.split, b.split, t),
      eyes: [lerpEye(a.eyes[0], b.eyes[0], t), lerpEye(a.eyes[1], b.eyes[1], t)],
      eyeAlpha: lerp(a.eyeAlpha, b.eyeAlpha, t),
      lookAdd: lerp(a.lookAdd || 0, b.lookAdd || 0, t),
      dots: [...a.dots.map((d) => ({ ...d, r: d.r * u, opacity: d.opacity * clamp(u * 3) })), ...b.dots.map((d) => ({ ...d, r: d.r * Ease.outCubic(t), opacity: d.opacity * clamp(t * 3) }))],
      arcs: [...a.arcs.map((d) => ({ ...d, id: 'a' + d.id, opacity: d.opacity * u })), ...b.arcs.map((d) => ({ ...d, id: 'b' + d.id, opacity: d.opacity * t }))],
      notif: t < 0.5 ? a.notif : b.notif,
      dotsBehind: t < 0.5 ? a.dotsBehind : b.dotsBehind,
      props: [
        ...a.props.map((q) => ({ ...q, id: 'a' + q.id, opacity: (q.opacity ?? 1) * u, s: (q.s ?? 1) * (0.5 + 0.5 * u) })),
        ...b.props.map((q) => ({ ...q, opacity: (q.opacity ?? 1) * clamp(t * 1.6) })),
      ],
      xf: Object.fromEntries(Object.keys(a.xf).map((k) => [k, lerp(a.xf[k], b.xf[k], t)])),
      keyhole: lerp(a.keyhole, b.keyhole, t),
      lens: a.lens || b.lens ? { x: (b.lens || a.lens).x, y: (b.lens || a.lens).y, r: lerp(a.lens ? a.lens.r : 0, b.lens ? b.lens.r : 0, Ease.inOutSine(t)) } : null,
      level: a.level || b.level ? { v: (b.level || a.level).v, t: (b.level || a.level).t, a: lerp(a.level ? a.level.a : 0, b.level ? b.level.a : 0, t) } : null,
      pause: lerp(a.pause || 0, b.pause || 0, t),
      // (the flat eyes fade out as his own fade in, and back)
      face2d: a.face2d || b.face2d ? { ...(b.face2d || a.face2d), alpha: lerp(a.face2d ? a.face2d.alpha ?? 1 : 0, b.face2d ? b.face2d.alpha ?? 1 : 0, t) } : null,
      slash: a.slash || b.slash ? { ...(b.slash || a.slash), dash: lerp(a.slash ? a.slash.dash : 0, b.slash ? b.slash.dash : 0, t) } : null,
      tint: { amt: lerp(a.tint.amt, b.tint.amt, t), color: b.tint.amt > 1e-3 ? b.tint.color : a.tint.color },
    };
  }
  function blendFace(a, b, t) {
    return { gaze: lerpGaze(a.gaze, b.gaze, t), split: lerp(a.split, b.split, t), eyes: [lerpEye(a.eyes[0], b.eyes[0], t), lerpEye(a.eyes[1], b.eyes[1], t)] };
  }

  // ---------------------------------------------------------------- arcs
  function hsl(h, s = 0.55, l = 0.62) {
    const hh = ((h % 360) + 360) % 360, c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((hh / 60) % 2) - 1)), m = l - c / 2;
    const [r, g, b] = hh < 60 ? [c, x, 0] : hh < 120 ? [x, c, 0] : hh < 180 ? [0, c, x] : hh < 240 ? [0, x, c] : hh < 300 ? [x, 0, c] : [c, 0, x];
    const f = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
    return '#' + f(r) + f(g) + f(b);
  }
  function arcPaths(s, t, scale) {
    const start = s.phase + t * s.speed * TAU, ct = Math.cos(s.tilt), st = Math.sin(s.tilt);
    const depthK = Math.sqrt(Math.max(0, 1 - s.k * s.k)), sweep = s.sweep * TAU;
    let front = '', back = '', prev = null;
    for (let i = 0; i <= 64; i++) {
      const a = start + (i / 64) * sweep, c = Math.cos(a), sn = Math.sin(a);
      const x = s.a * (c * ct + sn * -st * s.k) + s.cx, y = s.a * (c * st + sn * ct * s.k) + s.cy;
      const behind = s.a * sn * depthK < 0, cmd = behind === prev ? 'L' : 'M';
      const seg = cmd + r2(x * scale) + ' ' + r2(y * scale);
      if (behind) back += seg; else front += seg;
      prev = behind;
    }
    const gx = ct * s.a * scale, gy = st * s.a * scale;
    return {
      front, back, width: s.width * scale,
      grad: { x1: s.cx * scale - gx, y1: s.cy * scale - gy, x2: s.cx * scale + gx, y2: s.cy * scale + gy, stops: [hsl(s.hue), hsl(s.hue + s.hueSpan * 0.5), hsl(s.hue + s.hueSpan)] },
    };
  }

  // ---------------------------------------------------------------- the puppet
  let UID = 0;
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  const THEMES = {
    lime: G.theme || { body: '#a4f025', eye: '#010101', deep: '#84cf12', glass: '#ffffff', soft: '#d2f78c', arm: '#97dc20', armEdge: '#78b515', glow: ['#f4ffd2', '#dcff8f', '#c8f560'] },
    blue: { body: '#4d9bff', eye: '#ffffff', deep: '#2f7fe9', glass: '#1f5fcf', soft: '#a9cfff', arm: '#428ff5', armEdge: '#2b6fd6', glow: ['#e6f1ff', '#a8ccff', '#7fb2ff'] },
  };

  class Buddy {
    // host: an <svg> or <g> to draw into. Units: the body circle has radius 100 around (0,0);
    // call place() to position/scale it.
    constructor(host, opts = {}) {
      initGeometry();
      this.id = 'bd' + ++UID;
      this.colors = { ...G.colors, ...(opts.colors || {}) };
      // compact: for small sizes (an avatar, a header icon): calmer motion, bolder lines and badge
      this.compact = !!opts.compact;
      // form: tail 0 = a plain round dot, eyes 0 = no face (the pop-in grows him out of a dot)
      this.form = { tail: 1, eyes: 1 };
      this.root = el('g', { class: 'buddy' }, host);
      const defs = el('defs', {}, this.root);
      this.mask = el('mask', { id: this.id + 'm', maskUnits: 'userSpaceOnUse', x: -400, y: -400, width: 800, height: 800 }, defs);
      el('rect', { x: -400, y: -400, width: 800, height: 800, fill: '#fff' }, this.mask);
      this.notch = el('circle', { r: 0, fill: '#000' }, this.mask);
      this.lensHole = el('circle', { r: 0, fill: '#000' }, this.mask); // the magnifier: a hole through him
      this.keyholeEl = el('path', { d: KEYHOLE, fill: '#000', opacity: 0 }, this.mask);
      this.pauseEls = [0, 1].map(() => el('rect', { width: 0, height: 0, fill: '#000' }, this.mask));
      this.slashEl = el('path', { d: '', fill: 'none', stroke: '#000', 'stroke-linecap': 'round', pathLength: 1 }, this.mask);
      // the same slash gap, cut through his props too (the mic's holder) while a slash is on
      this.propMask = el('mask', { id: this.id + 'pm', maskUnits: 'userSpaceOnUse', x: -400, y: -400, width: 800, height: 800 }, defs);
      el('rect', { x: -400, y: -400, width: 800, height: 800, fill: '#fff' }, this.propMask);
      this.propSlashEl = el('path', { d: '', fill: 'none', stroke: '#000', 'stroke-linecap': 'round', pathLength: 1 }, this.propMask);
      this.gradDefs = defs;
      this.motionG = el('g', {}, this.root);
      // soft light for the bulb
      const glow = (this.glowGrad = el('radialGradient', { id: this.id + 'glow' }, defs));
      el('stop', { offset: 0, 'stop-color': '#f4ffd2', 'stop-opacity': 1 }, glow);
      el('stop', { offset: 0.45, 'stop-color': '#dcff8f', 'stop-opacity': 0.55 }, glow);
      el('stop', { offset: 1, 'stop-color': '#c8f560', 'stop-opacity': 0 }, glow);
      // arms fade in out of his body (left -> right along the arm)
      const ag = (this.armGrad = el('linearGradient', { id: this.id + 'arm', x1: 0, y1: 0, x2: 1, y2: 0 }, defs));
      el('stop', { offset: 0, 'stop-color': '#97dc20', 'stop-opacity': 0 }, ag);
      el('stop', { offset: 0.4, 'stop-color': '#97dc20', 'stop-opacity': 1 }, ag);
      el('stop', { offset: 1, 'stop-color': '#97dc20', 'stop-opacity': 1 }, ag);
      const ae = (this.armEdgeGrad = el('linearGradient', { id: this.id + 'armEdge', x1: 0, y1: 0, x2: 1, y2: 0 }, defs));
      el('stop', { offset: 0, 'stop-color': '#78b515', 'stop-opacity': 0 }, ae);
      el('stop', { offset: 0.45, 'stop-color': '#78b515', 'stop-opacity': 0.9 }, ae);
      el('stop', { offset: 1, 'stop-color': '#78b515', 'stop-opacity': 1 }, ae);
      this.propsBack = el('g', {}, this.motionG);
      this.backArcs = el('g', {}, this.motionG);
      this.dotsBack = el('g', {}, this.motionG);
      // the outline is written in whole tenths (integers print much faster than decimals), so the
      // path sits in a 1/10 scale group; the mask goes on the group, in the normal units
      this.bodyG = el('g', {}, this.motionG);
      this.bodyPath = el('path', { id: this.id + 'body', fill: this.colors.body, transform: 'scale(0.1)' }, this.bodyG);
      // his own gradient, in the outline's units (tenths of body units around his centre), so it moves,
      // squashes and turns with him; props in his colour get the same stops across their own box
      this.grad = null; this.propGrad = null;
      if (G.gradient) {
        const gk = (1000 / G.radius), gp = (q) => [(q[0] - G.center.x) * gk, (q[1] - G.center.y) * gk];
        const [a0, a1] = [gp(G.gradient.p0), gp(G.gradient.p1)];
        this.grad = el('linearGradient', { id: this.id + 'bg', gradientUnits: 'userSpaceOnUse', x1: r2(a0[0]), y1: r2(a0[1]), x2: r2(a1[0]), y2: r2(a1[1]) }, defs);
        this.propGrad = el('linearGradient', { id: this.id + 'pg', x1: 0.75, y1: 0, x2: 0.25, y2: 1 }, defs);
        for (const g of [this.grad, this.propGrad]) for (const [o, c] of G.gradient.stops) el('stop', { offset: o, 'stop-color': c }, g);
      }
      // the gauge (Progress): a deeper shade of him filling up from the bottom, clipped to his outline
      const lc = el('clipPath', { id: this.id + 'lv', clipPathUnits: 'userSpaceOnUse' }, defs);
      el('use', { href: '#' + this.id + 'body' }, lc);
      this.levelEl = el('path', { d: '', fill: this.colors.deep || '#84cf12', 'clip-path': `url(#${this.id}lv)`, opacity: 0 }, this.bodyG);
      // his mouth line (the drawing's darker crescent), riding on his body and clipped to it
      this.mouthEl = null;
      if (G.mouth) {
        const mg = el('linearGradient', { id: this.id + 'mg' }, defs);
        for (const [o, c] of G.mouth.stops) el('stop', { offset: o, 'stop-color': c }, mg);
        const mk = U / G.radius;
        this.mouthEl = el('path', { d: G.mouth.d, fill: `url(#${this.id}mg)`, transform: `scale(${mk.toFixed(6)}) translate(${-G.center.x} ${-G.center.y})`, opacity: 0 }, el('g', { 'clip-path': `url(#${this.id}lv)` }, this.bodyG));
      }
      this.progress = null; // set 0..1 to drive the Progress gauge yourself (null: it plays a demo loop)
      this.masked = false;
      this.notifDot = el('circle', { r: 0, fill: '#2496e8' }, this.motionG);
      this.dotsFront = el('g', {}, this.motionG);
      // each eye: the exact traced shape (cut by a lid clip), a flat lid bar, and a chevron
      // speed trails for a fast spin: faded copies of each eye a few milliseconds back along the
      // roll (live <use> copies, so they show whatever the eye shows: X X, ^ ^ ...)
      const ghostG = el('g', {}, this.motionG);
      this.ghostEls = [0, 1, 2].map((j) => [0, 1].map((i) => el('use', { href: `#${this.id}eye${i}`, opacity: 0 }, ghostG)));
      this.spinGhosts = null; this.eyeM = [null, null];
      this.eyeEls = G.eyes.map((d, i) => {
        const g = el('g', { id: `${this.id}eye${i}` }, this.motionG);
        const pv = G.eyePivots[i], k = U / G.radius;
        const clip = el('clipPath', { id: `${this.id}lid${i}`, clipPathUnits: 'userSpaceOnUse' }, defs);
        const clipPath = el('path', { d: lidClip(0, 0) }, clip);
        const gs = el('g', { transform: `scale(${FK.toFixed(5)})` }, g);
        const shape = el('g', {}, gs);
        const gm = el('g', { transform: `scale(${GK})` }, gs);
        const cut = el('g', { 'clip-path': `url(#${this.id}lid${i})` }, shape);
        const shapeEl = el('path', { d, fill: this.colors.eye, transform: `scale(${k / FK}) translate(${-pv.x} ${-pv.y})` }, cut);
        const bar = el('rect', { x: -21, y: -2.6, width: 42, height: 5.2, rx: 2.6, fill: this.colors.eye, opacity: 0 }, shape);
        const chev = el('path', { d: CHEVRON, fill: 'none', stroke: this.colors.eye, 'stroke-width': 12.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, gm);
        const arch = el('path', { d: ARCH, fill: 'none', stroke: this.colors.eye, 'stroke-width': 12.5, 'stroke-linecap': 'round', opacity: 0 }, gm);
        const cross = el('path', { d: CROSS, fill: 'none', stroke: this.colors.eye, 'stroke-width': 12.5, 'stroke-linecap': 'round', opacity: 0 }, gm);
        g._p = { shape, clipPath, bar, chev, arch, cross, lidKey: '', shapeEl, src: d, toks: d.match(/[MCZ]|-?[0-9.]+/g), pv, bendKey: 0 };
        return g;
      });
      // face2d: eyes drawn flat off a clip (Summon)
      this.face2dEls = [0, 1].map(() => el('path', { d: '' }, this.motionG));
      this.frontArcs = el('g', {}, this.motionG);
      this.propsFront = el('g', {}, this.motionG);
      // the slash bar itself sits over everything, in the gap it cuts
      this.slashBar = el('path', { d: '', fill: 'none', stroke: '#010101', 'stroke-linecap': 'round', pathLength: 1 }, this.motionG);
      this.propPool = new Map();
      this.arcPool = new Map();
      this.dotPool = [];

      this.state = opts.state || 'idle';
      this.prev = null; this.frozen = null; this.tState = 0; this.tPrev = 0; this.blinkAt = -10;
      this.expr = EXPR.get(opts.expression || 'neutral'); this.exprPrev = null; this.exprAt = -10;
      this.look = { yaw: 0, pitch: 0, mix: 0, spin: 0, wander: 1 }; this.lookPrev = this.look; this.lookAt = -10; this.lookMorph = 0.24;
      this.wander = opts.wander ?? 1; // 0 = hold perfectly still (exact reference pose)
      this.blinking = opts.blink ?? true;
      this.floating = opts.float ?? true;
      // physical layer (squash & stretch), driven from outside or by the built-in spring
      // stretch: >1 = longer along stretchAngle (deg); rot: whole-body rotation (deg)
      this.deform = { ox: 0, oy: 0, rot: 0, stretch: 1, stretchAngle: 90, pivotY: 1, smear: 0, smearAngle: 0, capSide: null };
      this.eyeRide = [{ x: 0, y: 0, t: null }, { x: 0, y: 0, t: null }];
      // extra rotation of the face sphere (quaternion x,y,z,w), e.g. the rolling captured from the reference
      this.spin = null;
      // eye openness multiplier driven from outside (captured blinks / squints)
      this.eyeOpen = 1;
      this.spring = { v: 0, x: 0, vel: 0 };
      this.press = 0; // 0..1: pressed down from above (a finger holding him), squashes him at his base
      // breathing: amplitude (fraction of height) and period in seconds; 0 = off
      this.breath = opts.breath ?? 0; this.breathPeriod = 3.6;
    }

    // ---- control
    setExpression(id, t, dur = 0.45) {
      const e = EXPR.get(id);
      if (!e || e === this.expr) return;
      this.exprPrev = this.faceAt(t);
      this.expr = e; this.exprAt = t; this.exprDur = dur;
    }
    faceAt(t) {
      const cur = this.expr.face;
      if (!this.exprPrev) return cur;
      const p = (t - this.exprAt) / (this.exprDur || 0.45);
      return p >= 1 ? cur : blendFace(this.exprPrev, cur, Ease.outQuint(clamp(p)));
    }
    setState(id, t) {
      if (!STATE.has(id)) return;
      if (id === this.state) { if (id !== 'idle') { this.tState = t; } return; }
      const morph = STATE.get(this.state).morph;
      this.frozen = this.prev !== null && t - this.tState < morph ? this.compose(t) : null;
      this.prev = this.state; this.tPrev = this.tState; this.state = id; this.tState = t;
      if (STATE.get(id).blinkIn) this.blinkAt = t;
    }
    // play the current state again from its start, morphing from wherever it is now
    restart(t) {
      this.frozen = this.compose(t);
      this.prev = this.state; this.tPrev = this.tState; this.tState = t;
      if (STATE.get(this.state).blinkIn) this.blinkAt = t;
    }
    blink(t) { this.blinkAt = t; }
    useMask(on) {
      if (on === this.masked) return;
      this.masked = on;
      if (on) setA(this.bodyG, 'mask', `url(#${this.id}m)`); else remA(this.bodyG, 'mask');
    }
    // a status dot on his shoulder that stays on through any state (null = off)
    // colour theme: 'lime' (his own, black eyes) or 'blue' (white eyes). Shape and motion stay.
    // accessories: setAccessory('party' | 'cap' | 'crown' | 'headset' | 'flower' | null)
    // intro: play the putting-on (the headset's drop-on); the mini mirrors skip it
    setAccessory(id, t, intro = true) { id = ACCESSORIES[id] ? id : null; if (id === this.accessory) return; this.accessory = id; this.accAt = t; this.accIntro = intro; this.accLanded = false; }
    wear(p, t, dt) {
      const id = this.accessory || this.accWas;
      const want = this.accessory && !this.shaped && this.form.eyes > 0.5 ? 1 : 0;
      this.accA = (this.accA || 0) + (want - (this.accA || 0)) * (1 - Math.exp(-dt * (want ? 6 : 12)));
      if (this.accessory) this.accWas = this.accessory;
      if (!id || this.accA < 0.01) { if (!this.accessory) this.accWas = null; return; }
      const age = t - (this.accAt || 0);
      if (id === 'headset' && this.accessory && this.accIntro && age < 1.4) {
        const h = headsetOn(age);
        p.props = [...p.props, ...asOne(ACCESSORIES.headset(this.accA), h.rot, h.k, 0, h.dy)];
        if (h.swell > 0) p.xf = { ...p.xf, s: p.xf.s * (1 + h.swell) };
        if (age >= HS_LAND && !this.accLanded) { this.accLanded = true; this.kick(-45); this.blink(t); }
        return;
      }
      const pop = this.accessory ? Ease.outBack(clamp(age / 0.38), 2.4) : 1;
      p.props = [...p.props, ...ACCESSORIES[id](pop * this.accA)];
    }
    setTheme(name) {
      const th = THEMES[name] || THEMES.lime;
      this.theme = THEMES[name] ? name : 'lime';
      this.colors.body = th.body; this.colors.deep = th.deep; this.colors.glass = th.glass; this.colors.soft = th.soft; this.colors.arm = th.arm; this.colors.armEdge = th.armEdge;
      if (this.colors.eye !== th.eye) {
        this.colors.eye = th.eye;
        for (const node of this.eyeEls) node.querySelectorAll('path, rect').forEach((e) => {
          if (e.getAttribute('fill') && e.getAttribute('fill') !== 'none') e.setAttribute('fill', th.eye);
          if (e.getAttribute('stroke')) e.setAttribute('stroke', th.eye);
        });
      }
      const st = (g, cs) => g.querySelectorAll('stop').forEach((e, i) => e.setAttribute('stop-color', cs[Math.min(i, cs.length - 1)]));
      st(this.glowGrad, th.glow); st(this.armGrad, [th.arm]); st(this.armEdgeGrad, [th.armEdge]);
      for (const d of this.dotPool || []) d.setAttribute('fill', this.dotFill());
      this.bodyPath.setAttribute('fill', th.body); // (re-set every frame anyway, tints included)
    }
    // his loose dots (loading, the ? and ! dots): his own gradient across each dot, or the blue
    dotFill() { return this.propGrad && this.theme !== 'blue' ? `url(#${this.id}pg)` : this.colors.body; }
    setBadge(color, t) {
      const b = this.badge;
      if (!color) { if (b && b.on) { b.on = false; b.offAt = t; b.kOff = this.badgeK(t); } return; }
      if (b && b.on && b.color === color) return;
      this.badge = { color, on: true, at: t, swap: !!(b && b.on) };
    }
    // badge scale at time t: springy pop in, quick shrink out
    badgeK(t) {
      const b = this.badge;
      if (!b) return 0;
      if (!b.on) return b.kOff * (1 - Ease.inOutCubic(clamp((t - b.offAt) / 0.22)));
      const p = clamp((t - b.at) / (b.swap ? 0.32 : 0.5));
      return p >= 1 ? 1 : Ease.outBack(p, b.swap ? 1.6 : 3);
    }
    setLook(look, t, morph = 0.24) {
      this.lookPrev = this.lookAt_(t);
      this.look = look ? { yaw: 0, pitch: 0, mix: 1, spin: 0, wander: 0.25, ...look } : { yaw: 0, pitch: 0, mix: 0, spin: 0, wander: 1 };
      this.lookAt = t; this.lookMorph = morph;
    }
    lookAt_(t) {
      const p = (t - this.lookAt) / this.lookMorph;
      if (p >= 1) return this.look;
      const e = Ease.outQuint(clamp(p)), a = this.lookPrev, b = this.look;
      return { yaw: lerp(a.yaw, b.yaw, e), pitch: lerp(a.pitch, b.pitch, e), mix: lerp(a.mix, b.mix, e), spin: lerp(a.spin, b.spin, e), wander: lerp(a.wander, b.wander, e) };
    }
    // squash/stretch impulse: positive = stretch tall, negative = squash wide
    kick(amount) { this.spring.vel += amount; }
    // feed a live voice level 0..1 (TTS output while Speaking, the microphone while Listening);
    // with no feed for 0.3 s those states play a made-up speech rhythm instead
    voice(level, t = Clock.now()) {
      const V = VOICE, v = clamp(level);
      V.level += (v - V.level) * (v > V.level ? 0.6 : 0.2);
      if (V.armed && V.level > 0.34 && t - V.lastOn > 0.2) { V.onsets.push({ t, n: ++V.n }); V.lastOn = t; V.armed = false; }
      if (V.level < 0.2) V.armed = true;
      V.onsets = V.onsets.filter((o) => t - o.t < 1.2);
      V.at = t;
    }

    // ---- pose evaluation
    posed(def, t, face) {
      const p = def.pose(t);
      if (def.baseFace && face) { p.gaze = face.gaze; p.split = face.split; p.eyes = face.eyes; }
      return p;
    }
    compose(t) {
      const def = STATE.get(this.state), face = this.faceAt(t);
      const cur = this.posed(def, Math.max(0, t - this.tState), face);
      this.shaped = !!cur.sil.shape || !!cur.face2d || !!cur.lens || !!def.scripted || cur.pause > 0.05;
      const age = t - this.tState;
      if (age >= def.morph) return cur;
      const from = this.frozen || (this.prev ? this.posed(STATE.get(this.prev), Math.max(0, t - this.tPrev), face) : null);
      return from ? blend(from, cur, Ease.outQuint(clamp(age / def.morph))) : cur;
    }

    // ---- frame
    update(t, dt = 1 / 60) {
      // built-in squash spring (critically-underdamped, wobbly like jelly)
      this.breathPhase = ((this.breathPhase || 0) + dt / this.breathPeriod) % 1;
      const sp = this.spring, kS = 260, dS = 11;
      sp.vel += (-kS * sp.x - dS * sp.vel) * dt; sp.x += sp.vel * dt;
      VOICE.now = t;
      const p = this.formed(withRadii(this.compose(t)));
      this.wear(p, t, dt);
      const showEyes = p.eyeAlpha > 0.01;
      const look = this.lookAt_(t);
      // scripted states (the wave from the clip) carry their own eyes: no idle blinks or eye wander on top
      const scripted = !!STATE.get(this.state).scripted;
      const idle = idleLayer(t, (showEyes && !scripted ? look.wander : 0) * this.wander * (this.compact ? 0.55 : 1), showEyes && this.blinking && !scripted, this.floating && this.wander > 0);
      // (on a flat face your pointer only nudges his eyes, a gentle range round where the pose has them)
      const la = scripted ? 0 : clamp(p.lookAdd || 0), mixA = scripted ? 0 : look.mix * (1 - la), nudge = la * look.mix * 0.5;
      const gaze = {
        yaw: lerp(p.gaze.yaw, look.yaw, mixA) + nudge * look.yaw + idle.dYaw * (1 - 0.6 * la) - look.spin,
        pitch: lerp(p.gaze.pitch, look.pitch, mixA) + nudge * look.pitch + idle.dPitch * (1 - 0.6 * la),
        roll: p.gaze.roll + idle.dRoll,
      };
      const bp = (t - this.blinkAt) / BLINK_LEN, forced = bp >= 0 && bp < 1 ? blinkCurve(bp) : 1;
      // his own blinks keep clear of a called one (no accidental double blink) and of a spin
      const since = t - this.blinkAt, own = this.spin || (since > -0.3 && since < 0.6) ? 1 : idle.lid;
      const lid = Math.min(own, forced);
      this.render(p, gaze, lid, idle, t);
    }

    formed(p) {
      const fm = this.form;
      if (fm.tail < 0.999) {
        const r = p.sil.radii, k = p.sil.k ?? 1, out = new Float64Array(N), w = clamp(fm.tail);
        for (let i = 0; i < N; i++) out[i] = k + (r[i] - k) * w;
        p.sil = { ...p.sil, radii: out };
      }
      if (fm.eyes < 0.999) p.eyeAlpha *= clamp(fm.eyes);
      return p;
    }

    render(p, gaze, lid, idle, t) {
      const g = GEO, sil = p.sil, d = this.deform;
      const ox = idle ? idle.driftX : 0, oy = idle ? idle.driftY : 0, breath = idle ? idle.breath : 1;
      // body outline
      const cr = Math.cos(sil.rot), sr = Math.sin(sil.rot), pts = this._pts || (this._pts = new Float64Array(N * 2));
      for (let i = 0; i < N; i++) {
        const r = sil.radii[i], x = r * g.cos[i], y = r * g.sin[i];
        pts[2 * i] = ((x * cr - y * sr) * sil.sx + sil.cx + ox) * U;
        pts[2 * i + 1] = ((x * sr + y * cr) * sil.sy * breath + sil.cy + oy) * U;
      }
      // smear: split the outline across the travel axis and pull the halves apart -> capsule
      const sm = d.smear || 0, sAng = rad(d.smearAngle || 0), ux = Math.cos(sAng), uy = Math.sin(sAng);
      if (sm > 1e-4) {
        for (let i = 0; i < N; i++) {
          const px = pts[2 * i], py = pts[2 * i + 1];
          const dd = (px * ux + py * uy) / U, w = smoothSign(dd / 0.07) * sm * U;
          pts[2 * i] = px + ux * w; pts[2 * i + 1] = py + uy * w;
        }
      }
      setA(this.bodyPath, 'd', smoothPath(pts));
      const own = this.grad && this.theme !== 'blue';
      setA(this.bodyPath, 'fill', p.tint && p.tint.amt > 0.004 ? mixHex(this.colors.body, p.tint.color, p.tint.amt) : own ? `url(#${this.id}bg)` : this.colors.body);
      if (this.mouthEl) {
        // only on his own shape, with his face (not while he is a lock, a mic, a dot...)
        const ma = own && !this.shaped && !(p.tint && p.tint.amt > 0.05) ? clamp(this.form.eyes) * clamp(this.form.tail) : 0;
        this.mouthA = (this.mouthA ?? ma) + (ma - (this.mouthA ?? ma)) * 0.25;
        setA(this.mouthEl, 'opacity', this.mouthA < 0.01 ? 0 : this.mouthA > 0.99 ? 1 : this.mouthA.toFixed(3));
      }
      // the gauge: level from the bottom of his tail to the top of his head, with a little wave on top
      const L = p.level;
      if (L && L.a > 0.01) {
        const v = this.progress != null ? clamp(this.progress) : L.v, k = sil.k, cx = sil.cx + ox;
        const bot = sil.cy + oy + 1.1 * k, top = sil.cy + oy - 1.06 * k, y = lerp(bot, top, v);
        const amp = 0.035 * k * (v > 0.02 && v < 0.98 ? 1 : 0.2), pts = [];
        for (let i = 0; i <= 14; i++) { const x = -1.3 + (2.6 * i) / 14; pts.push(f2((cx + x * k) * U) + ' ' + f2((y + amp * Math.sin(x * 5 + L.t * 5.5)) * U)); }
        setA(this.levelEl, 'd', 'M' + pts.join('L') + `L${f2((cx + 1.3 * k) * U)} ${f2((bot + 0.3) * U)}L${f2((cx - 1.3 * k) * U)} ${f2((bot + 0.3) * U)}Z`);
        setA(this.levelEl, 'fill', this.colors.deep || '#84cf12');
        setA(this.levelEl, 'opacity', L.a >= 0.999 ? 1 : L.a.toFixed(3));
      } else if (this.levelOn !== false) setA(this.levelEl, 'opacity', 0);
      this.levelOn = !!(L && L.a > 0.01);
      // squash & stretch around the contact point
      // spring squash is anchored at the contact point (bottom), velocity stretch at the centre
      const br = this.breath ? 1 + Math.sin((this.breathPhase || 0) * TAU) * this.breath : 1;
      const q = clamp((1 + this.spring.x * 0.012) * br * (1 - 0.24 * this.press), 0.55, 1.6), py = d.pivotY * U;
      const st = d.stretch, sa = r2(d.stretchAngle);
      let tf = `translate(${r2(d.ox)} ${r2(d.oy)}) rotate(${r2(d.rot)}) translate(0 ${py}) scale(${(1 / Math.sqrt(q)).toFixed(4)} ${q.toFixed(4)}) translate(0 ${-py})`;
      if (Math.abs(st - 1) > 1e-3) tf += ` rotate(${sa}) scale(${st.toFixed(4)} ${(1 / st).toFixed(4)}) rotate(${-sa})`;
      const X = this.compact && p.xf ? { ...p.xf, rot: p.xf.rot * 0.5 } : p.xf;
      if (X && (X.rot || X.s !== 1 || X.sx !== 1 || X.sy !== 1 || X.tx || X.ty)) {
        const px = X.px * U, py2 = X.py * U;
        tf = `translate(${r2(X.tx * U)} ${r2(X.ty * U)}) translate(${r2(px)} ${r2(py2)}) rotate(${r2(X.rot)}) scale(${(X.s * X.sx).toFixed(4)} ${(X.s * X.sy).toFixed(4)}) translate(${r2(-px)} ${r2(-py2)}) ` + tf;
      }
      setA(this.motionG, 'transform', tf);
      setA(this.keyholeEl, 'opacity', p.keyhole > 0.01 ? 1 : 0);
      if (p.keyhole > 0.01) {
        const kh = p.keyhole, kx = (sil.cx + ox) * U, ky = (sil.cy + 0.3 + oy) * U;
        setA(this.keyholeEl, 'transform', `translate(${r2(kx)} ${r2(ky)}) scale(${(kh * 0.9).toFixed(3)})`);
      }

      // pause bars: grow out of where his eyes are, cut through him like a pause sign
      const pz = p.pause || 0;
      this.pauseEls.forEach((r, i) => {
        if (pz <= 0.01) { setA(r, 'width', 0); return; }
        const w = 0.2 * U * Math.min(1, pz * 1.4), h = 0.62 * U * pz, bx = (sil.cx + ox + (i ? 1 : -1) * PAUSE_X) * U, by = (sil.cy + oy) * U;
        setA(r, 'x', r2(bx - w / 2)); setA(r, 'y', r2(by - h / 2)); setA(r, 'width', r2(w)); setA(r, 'height', r2(h)); setA(r, 'rx', r2(w / 2));
      });

      // slash: a line cut through him (a mute sign)
      const sl = p.slash && p.slash.dash > 0.005 ? p.slash : null;
      if (sl) {
        const tr = `translate(${r2(ox * U)} ${r2(oy * U)})`, da = `${sl.dash.toFixed(4)} 2`;
        for (const [e, w] of [[this.slashEl, sl.w], [this.propSlashEl, sl.w], [this.slashBar, sl.bar || 0]]) {
          setA(e, 'd', w ? sl.d : ''); setA(e, 'stroke-width', w); setA(e, 'stroke-dasharray', da); setA(e, 'transform', tr);
        }
        setA(this.slashBar, 'stroke', '#010101'); // the mute line is always black
        if (!this.slashOn) for (const g of [this.propsBack, this.propsFront]) setA(g, 'mask', `url(#${this.id}pm)`);
      } else if (this.slashOn) {
        for (const e of [this.slashEl, this.propSlashEl, this.slashBar]) setA(e, 'd', '');
        for (const g of [this.propsBack, this.propsFront]) remA(g, 'mask');
      }
      this.slashOn = !!sl;

      // eyes
      const frames = calmFrames(gazeFrames(gaze, ONE_EYE ? 0 : p.split, this.spin ? quatToMat(this.spin) : null));
      const kAvg = sil.k;
      const fd = p.face2d;
      for (let i = 0; i < 2; i++) {
        const fe = fd && fd.eyes[i] && !(ONE_EYE && i === 1) ? fd.eyes[i] : null, fel = this.face2dEls[i];
        if (!fe || fe.hl < 0.002) { if (fel._on) { setA(fel, 'd', ''); fel._on = false; } continue; }
        // each point of the outline: squashed across, bent along an arc (sag 3.4 x the clip's measure,
        // which averages over thirds), sized, turned to the clip's axis and put where the clip had it
        const src = fd.shape === 'clip' ? faceSrc().clip : faceSrc().his[i];
        const Bd = 3.4 * fe.bend, th0 = rad(fe.ang - 90), cs = Math.cos(th0), sn = Math.sin(th0), hl = fe.hl * U, q = fe.q;
        const bent = Math.abs(Bd) > 1e-4, rho = bent ? 1 / (2 * Bd) : 0, Xc = -Bd + rho;
        const cx = (fe.x + (sil.cx || 0) + ox) * U, cy = (fe.y + (sil.cy || 0) + oy) * U;
        let out = '';
        for (const tk of src) {
          if (typeof tk === 'string') { out += tk; continue; }
          let u = tk[0] * q, v = tk[1];
          if (bent) { const an = v / rho, rr = rho - u; u = Xc - rr * Math.cos(an); v = rr * Math.sin(an); }
          const X = u * hl, Y = v * hl;
          out += r2(cx + X * cs - Y * sn) + ' ' + r2(cy + X * sn + Y * cs) + ' ';
        }
        setA(fel, 'd', out); setA(fel, 'fill', this.colors.eye); fel._on = true;
        const fa = fd.alpha ?? 1; setA(fel, 'opacity', fa >= 0.999 ? 1 : fa.toFixed(3));
      }
      for (let i = 0; i < 2; i++) {
        const f = frames[i], e = p.eyes[i], node = this.eyeEls[i];
        if (ONE_EYE && i === 1) { setA(node, 'opacity', 0); this.eyeM[i] = null; continue; }
        if (fd && (fd.alpha ?? 1) >= 0.999) { setA(node, 'opacity', 0); this.eyeM[i] = null; continue; }
        const alpha = p.eyeAlpha * clamp(f.depth / 0.12);
        if (alpha <= 0.01) { setA(node, 'opacity', 0); this.eyeM[i] = null; continue; }
        const rel = mul({ a: f.a, b: f.b, c: f.c, d: f.d }, REST_INV[i]);
        // lean: tip the eye so its long axis sits lean degrees off upright on screen
        let tilt = e.tilt;
        if (e.leanAmt > 1e-3) {
          let dl = 90 + e.lean - (Math.atan2(rel.d, rel.c) * 180) / Math.PI;
          while (dl > 180) dl -= 360; while (dl < -180) dl += 360;
          tilt += e.leanAmt * dl;
        }
        const ta = rad(tilt), c = Math.cos(ta), sn = Math.sin(ta);
        const open = 0.06 + 0.94 * clamp(Math.min(lid, e.open) * this.eyeOpen);
        // M = rel * R(tilt) * S(sx, sy) * k ; openness is applied inside (eye shape and chevron separately)
        const R = { a: c, b: sn, c: -sn, d: c };
        const S = { a: e.sx * kAvg, b: 0, c: 0, d: e.sy * kAvg };
        const m = mul(mul(rel, R), S);
        const rad_ = radiusAt(sil, Math.atan2(f.y, f.x));
        let x = (f.x * rad_ * sil.sx + (sil.cx || 0) + ox) * U, y = (f.y * rad_ * sil.sy + (sil.cy || 0) + oy) * U;
        // eyes ride on the cap they face; the ride is eased a little (~45 ms) so a cap flip or a smear
        // that starts or stops at once slides the face instead of popping it
        let offX = 0, offY = 0;
        if (sm > 1e-4 && !ONE_EYE) {
          const side = d.capSide == null ? smoothSign((f.x * ux + f.y * uy) / 0.12) : d.capSide;
          offX = ux * side * sm * U; offY = uy * side * sm * U;
        }
        const eo = this.eyeRide[i], k = eo.t == null || !(t >= eo.t) ? 1 : 1 - Math.exp(-Math.max(0, Math.min(0.1, t - eo.t)) / 0.045);
        eo.x += (offX - eo.x) * k; eo.y += (offY - eo.y) * k; eo.t = t;
        x += eo.x; y += eo.y;
        this.eyeM[i] = { a: m.a, b: m.b, c: m.c, d: m.d, e: x, f: y, alpha, RS: mul(R, S) };
        setA(node, 'opacity', alpha >= 0.999 ? 1 : alpha.toFixed(3));
        setA(node, 'transform', `matrix(${m.a.toFixed(5)},${m.b.toFixed(5)},${m.c.toFixed(5)},${m.d.toFixed(5)},${r2(x)},${r2(y)})`);
        // jelly bend: his own outline curved like a bending pill, its middle pushed sideways
        { const P = node._p, B = Math.round((e.bend || 0) * 3.4 * EYE_HALF * 2) / 2;
          if (B !== P.bendKey) {
            P.bendKey = B;
            if (!B) setA(P.shapeEl, 'd', P.src);
            else {
              let out = '', xNext = true, xv = 0;
              const rho = (EYE_HALF * EYE_HALF) / (2 * B), Xc = P.pv.x - B + rho;
              for (const tk of P.toks) {
                if (tk === 'M' || tk === 'C' || tk === 'Z') { out += tk; continue; }
                if (xNext) { xv = +tk; xNext = false; continue; }
                // true bend: the centre line becomes an arc of sagitta B, every point keeps its
                // distance along it and across it, so the rounded ends turn with the bend
                const s = +tk - P.pv.y, n = xv - P.pv.x, th = s / rho;
                out += f2(Xc - (rho - n) * Math.cos(th)) + ' ' + f2(P.pv.y + (rho - n) * Math.sin(th)) + ' '; xNext = true;
              }
              setA(P.shapeEl, 'd', out);
            }
          } }
        // eye shape: lid cut + bar, closes first when morphing into a chevron
        const P = node._p, ch = clamp(e.chev || 0), ar = clamp(e.arch || 0), cr = clamp(e.cross || 0), mir = i === 0 ? 1 : -1;
        const eyeY = open * clamp(1 - 2 * Math.max(ch, ar, cr)), chY = open * clamp(2 * ch - 1);
        // the X pops out of the squeezed eye
        const crK = cr > 0.5 ? Ease.outBack(clamp(2 * cr - 1), 2.6) : 0;
        // the arc rises out of the squeezed eye with a little spring
        const arY = ar > 0.5 ? open * Ease.outBack(clamp(2 * ar - 1), 2.2) : 0;
        setA(P.shape, 'transform', `scale(1 ${eyeY.toFixed(4)})`);
        setA(P.shape, 'opacity', eyeY < 0.02 ? 0 : 1);
        const lidV = clamp(e.lid || 0), lidA = (e.lidAngle || 0) * mir, lidL = clamp(e.lidLow || 0), key = lidV.toFixed(3) + '|' + lidA.toFixed(2) + '|' + lidL.toFixed(3);
        if (key !== P.lidKey) {
          P.lidKey = key;
          setA(P.clipPath, 'd', lidClip(lidV, lidA, lidL));
          const yl = LID_TOP + lidV * LID_SPAN;
          setA(P.bar, 'transform', `rotate(${r2(lidA)} 0 ${r2(yl)}) translate(0 ${r2(yl)})`);
        }
        setA(P.bar, 'opacity', clamp(e.lidBar || 0).toFixed(3));
        setA(P.chev, 'opacity', chY < 0.02 ? 0 : 1);
        setA(P.chev, 'transform', `scale(${(e.chevDir || -1) < 0 ? 1 : -1} ${chY.toFixed(4)})`);
        setA(P.cross, 'opacity', crK < 0.02 ? 0 : 1);
        if (crK >= 0.02) setA(P.cross, 'transform', `scale(${(crK * (0.6 + 0.4 * open)).toFixed(4)})`);
        setA(P.arch, 'opacity', arY < 0.02 ? 0 : 1);
        if (arY >= 0.02) setA(P.arch, 'transform', `scale(${(0.85 + 0.15 * clamp(arY)).toFixed(4)} ${arY.toFixed(4)})`);
      }

      // spin trails: each copy is the live eye moved to where it was a moment ago (use = T * eye)
      const gh = this.spin && this.spinGhosts;
      for (let j = 0; j < 3; j++) {
        const g = gh && gh[j], fr = g && g.o > 0.01 && !ONE_EYE ? gazeFrames(gaze, p.split, quatToMat(g.q)) : null;
        for (let i = 0; i < 2; i++) {
          const use = this.ghostEls[j][i], M = this.eyeM[i];
          if (!fr || !M || M.alpha < 0.05) { setA(use, 'opacity', 0); continue; }
          const f = fr[i], ga = p.eyeAlpha * clamp(f.depth / 0.12);
          const det = M.a * M.d - M.b * M.c;
          if (ga < 0.02 || Math.abs(det) < 1e-6) { setA(use, 'opacity', 0); continue; }
          const gm = mul(mul({ a: f.a, b: f.b, c: f.c, d: f.d }, REST_INV[i]), M.RS);
          const rr = radiusAt(sil, Math.atan2(f.y, f.x));
          const gx = (f.x * rr * sil.sx + (sil.cx || 0) + ox) * U + this.eyeRide[i].x, gy = (f.y * rr * sil.sy + (sil.cy || 0) + oy) * U + this.eyeRide[i].y;
          // T = ghost * inverse(eye)
          const ia = M.d / det, ib = -M.b / det, ic = -M.c / det, id = M.a / det;
          const ie = -(ia * M.e + ic * M.f), iff = -(ib * M.e + id * M.f);
          const Ta = gm.a * ia + gm.c * ib, Tb = gm.b * ia + gm.d * ib, Tc = gm.a * ic + gm.c * id, Td = gm.b * ic + gm.d * id;
          const Te = gm.a * ie + gm.c * iff + gx, Tf = gm.b * ie + gm.d * iff + gy;
          setA(use, 'opacity', clamp((g.o * ga) / M.alpha).toFixed(3));
          setA(use, 'transform', `matrix(${Ta.toFixed(5)},${Tb.toFixed(5)},${Tc.toFixed(5)},${Td.toFixed(5)},${r2(Te)},${r2(Tf)})`);
        }
      }

      // notification dot + notch: from the pose (the notify state), else the persistent badge
      let n = p.notif, color = '#2496e8';
      const bk = !n && this.badge ? this.badgeK(t) : 0;
      if (bk > 0.002) {
        const a = rad(-42), b = this.badge, r = (this.compact ? 0.21 : 0.15) * bk;
        n = { x: Math.cos(a) * 1.003, y: Math.sin(a) * 1.003, r: Math.max(0, r), notch: Math.max(0, r + 0.054 * Math.min(1, bk)) };
        color = b.color;
      }
      if (n) {
        const rr = radiusAt(sil, Math.atan2(n.y, n.x));
        const x = (n.x * rr + ox) * U, y = (n.y * rr + oy) * U;
        setA(this.notifDot, 'cx', r2(x)); setA(this.notifDot, 'cy', r2(y)); setA(this.notifDot, 'r', r2(n.r * U));
        setA(this.notifDot, 'fill', color);
        setA(this.notch, 'cx', r2(x)); setA(this.notch, 'cy', r2(y)); setA(this.notch, 'r', r2(n.notch * U));
      } else { setA(this.notifDot, 'r', 0); setA(this.notch, 'r', 0); }
      // the mask is only attached while something is cut out of him (it costs a lot to paint)
      const lens = p.lens && p.lens.r > 0.004 ? p.lens : null;
      if (lens) { setA(this.lensHole, 'cx', r2((lens.x + ox) * U)); setA(this.lensHole, 'cy', r2((lens.y + oy) * U)); setA(this.lensHole, 'r', r2(lens.r * U)); }
      else if (this.lensOn) setA(this.lensHole, 'r', 0);
      this.lensOn = !!lens;
      this.useMask(!!n || p.keyhole > 0.01 || (p.pause || 0) > 0.01 || !!lens || this.slashOn);

      // dots
      const dots = p.dots.filter((q) => q.opacity > 0.01 && q.r > 5e-4);
      const parent = p.dotsBehind ? this.dotsBack : this.dotsFront, other = p.dotsBehind ? this.dotsFront : this.dotsBack;
      while (this.dotPool.length < dots.length) this.dotPool.push(el('circle', { fill: this.dotFill() }));
      this.dotPool.forEach((c, i) => {
        if (i < dots.length) {
          const q = dots[i];
          if (c.parentNode !== parent) parent.appendChild(c);
          setA(c, 'cx', r2((q.x + ox) * U)); setA(c, 'cy', r2((q.y + oy) * U)); setA(c, 'r', r2(q.r * U)); setA(c, 'opacity', q.opacity.toFixed(3));
        } else if (c.parentNode) c.remove();
      });
      void other;

      // arcs
      const live = new Set();
      for (const a of p.arcs) {
        if (a.opacity <= 0.01) continue;
        live.add(a.id);
        let rec = this.arcPool.get(a.id);
        if (!rec) {
          const gid = this.id + 'g' + a.id;
          const grad = el('linearGradient', { id: gid, gradientUnits: 'userSpaceOnUse' }, this.gradDefs);
          const stops = [0, 0.5, 1].map((o) => el('stop', { offset: o }, grad));
          const common = { fill: 'none', stroke: `url(#${gid})`, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
          rec = { grad, stops, front: el('path', common, this.frontArcs), back: el('path', common, this.backArcs) };
          this.arcPool.set(a.id, rec);
        }
        const ap = arcPaths(a.seed, a.t, U);
        setA(rec.grad, 'x1', r2(ap.grad.x1 + ox * U)); setA(rec.grad, 'y1', r2(ap.grad.y1 + oy * U));
        setA(rec.grad, 'x2', r2(ap.grad.x2 + ox * U)); setA(rec.grad, 'y2', r2(ap.grad.y2 + oy * U));
        ap.grad.stops.forEach((c, i) => setA(rec.stops[i], 'stop-color', c));
        for (const [node, dd] of [[rec.front, ap.front], [rec.back, ap.back]]) {
          setA(node, 'd', dd); setA(node, 'stroke-width', r2(ap.width)); setA(node, 'opacity', a.opacity.toFixed(3));
          setA(node, 'transform', `translate(${r2(ox * U)} ${r2(oy * U)})`);
        }
      }
      for (const [id, rec] of this.arcPool) if (!live.has(id)) { rec.grad.remove(); rec.front.remove(); rec.back.remove(); this.arcPool.delete(id); }

      // props
      const seen = new Set(), lastIn = new Map();
      for (const q of p.props || []) {
        const op = q.opacity ?? 1, sc = q.s ?? 1;
        if (op <= 0.01 || sc <= 0.01) continue;
        seen.add(q.id);
        let node = this.propPool.get(q.id);
        const parent = q.back ? this.propsBack : this.propsFront;
        if (!node) {
          node = el('path', { 'stroke-linecap': q.cap || 'round', 'stroke-linejoin': 'round' }, parent);
          this.propPool.set(q.id, node);
        }
        // drawn in the order the pose lists them (a part that shows up later still goes where it is listed)
        const after = lastIn.get(parent), want = after ? after.nextSibling : parent.firstChild;
        if (node !== want) parent.insertBefore(node, want);
        lastIn.set(parent, node);
        const col = (c) => (c === 'body' ? (this.propGrad && this.theme !== 'blue' ? `url(#${this.id}pg)` : this.colors.body) : c === 'eye' ? this.colors.eye : c === 'glow' ? `url(#${this.id}glow)` : c === 'arm' ? `url(#${this.id}arm)` : c === 'armEdge' ? `url(#${this.id}armEdge)` : c === 'glass' ? this.colors.glass || '#ffffff' : c === 'soft' ? this.colors.soft || '#d2f78c' : c === 'deep' ? this.colors.deep || '#84cf12' : c === 'armHand' ? this.colors.arm || ARM : c === 'armHandEdge' ? this.colors.armEdge || ARM_EDGE : c);
        setA(node, 'd', q.d);
        setA(node, 'fill', q.fill ? col(q.fill) : 'none');
        setA(node, 'stroke', q.stroke ? col(q.stroke) : 'none');
        if (q.sw) setA(node, 'stroke-width', this.compact ? r2(q.sw * 1.6) : q.sw);
        if (q.dash != null) { setA(node, 'pathLength', 1); setA(node, 'stroke-dasharray', `${Math.max(0, q.dash).toFixed(4)} 2`); }
        else { remA(node, 'pathLength'); remA(node, 'stroke-dasharray'); }
        setA(node, 'opacity', op >= 0.999 ? 1 : op.toFixed(3));
        const ax = (q.ax || 0) * U, ay = (q.ay || 0) * U;
        setA(node, 'transform', `translate(${r2(((q.x || 0) + ox) * U)} ${r2(((q.y || 0) + oy) * U)}) translate(${r2(ax)} ${r2(ay)}) rotate(${r2(q.rot || 0)}) scale(${(sc * (q.sx ?? 1)).toFixed(4)} ${(sc * (q.sy ?? 1)).toFixed(4)}) translate(${r2(-ax)} ${r2(-ay)})`);
      }
      for (const [id, node] of this.propPool) if (!seen.has(id)) { node.remove(); this.propPool.delete(id); }
    }

    // render one frozen frame (thumbnails): state at time t, expression, no idle noise
    snapshot(stateId, t = 0, exprId) {
      if (exprId) { this.expr = EXPR.get(exprId); this.exprPrev = null; }
      const def = STATE.get(stateId) || STATE.get('idle');
      const p = withRadii(this.posed(def, t, this.expr.face));
      this.render(p, p.gaze, 1, null, t);
    }
  }

  // radius of the silhouette at angle th (for gluing eyes and the badge to the surface)
  function radiusAt(sil, th) {
    if (Math.abs(sil.k - 1) < 1e-6 && !sil.shape && !sil.rot) return 1;
    // average the radii of samples on the circle part near this angle
    const g = GEO; let best = 0, bd = 1e9;
    const a = th - sil.rot;
    for (let i = 0; i < N; i += 3) {
      if (Math.abs(g.rho[i] - 1) > 0.02) continue;
      let dd = Math.abs(g.theta[i] - a); dd = Math.min(dd, TAU - dd);
      if (dd < bd) { bd = dd; best = i; }
    }
    return sil.radii[best];
  }

  // eye-local units (body radius = 100): the traced eye spans y -38.1..38.1, x -18..18
  // keyhole cut out of the lock (body units x 100, centred on the hole)
  const KEYHOLE = 'M-11 -4A13 13 0 1 1 11 -4L15 30H-15Z';
  const LID_TOP = -40, LID_SPAN = 78;
  // keep everything below a (possibly slanted) lid line
  // low: a lower lid, cutting the eye flat from the bottom (0..1), for the happy squint
  function lidClip(lid, angDeg, low = 0) {
    const yl = LID_TOP + lid * LID_SPAN, a = rad(angDeg), c = Math.cos(a), s = Math.sin(a);
    const P = [[-70, 0], [70, 0], [70, 140], [-70, 140]].map(([x, y]) => [x * c - y * s, yl + x * s + y * c]);
    if (low > 0.001) { const yb = LID_TOP + LID_SPAN - low * LID_SPAN; P[2] = [70, yb]; P[3] = [-70, yb]; }
    return 'M' + P.map((p) => r2(p[0]) + ' ' + r2(p[1])).join('L') + 'Z';
  }
  // '<' chevron, ~0.5 radius tall, stroke ~0.125 radius (matches the reference wink/excited eyes)
  const CHEVRON = 'M16 -24L-14 0L16 24';
  // happy arc: a soft upside-down U the width of his eye, the same stroke as the chevron
  const ARCH = 'M-21 13C-17 -17 17 -17 21 13';
  // dizzy X, the eye's width, same stroke
  const CROSS = 'M-15 -15L15 15M15 -15L-15 15';
  const smoothSign = (v) => (v <= -1 ? -1 : v >= 1 ? 1 : v * (1.5 - 0.5 * v * v));

  // Catmull-Rom through the samples -> cubic Bezier path
  // Smooth closed path through the outline. The outline has far more points than the eye needs
  // (under a pixel apart), so it keeps every 3rd point plus the sharp spots (drip tips and corners)
  // with their neighbours, and joins them with a Catmull-Rom curve in index space: the same shape
  // as the full curve, about a third of the path to build, parse and paint every frame.
  const KEEP = new Uint8Array(N), IDX = new Int32Array(N);
  const SHARP2 = 0.04; // squared bend (units of U) that marks a point as sharp: curvature radius under ~6 U
  const f1 = (v) => Math.round(v * 10); // tenths of a unit, as an integer
  function smoothPath(p) {
    const n = p.length / 2;
    KEEP.fill(0);
    for (let i = 0; i < n; i += 3) KEEP[i] = 1;
    for (let i = 0; i < n; i++) {
      const a = (i + n - 1) % n, b = (i + 1) % n;
      const dx = p[2 * a] + p[2 * b] - 2 * p[2 * i], dy = p[2 * a + 1] + p[2 * b + 1] - 2 * p[2 * i + 1];
      if (dx * dx + dy * dy > SHARP2) { KEEP[a] = KEEP[i] = KEEP[b] = 1; }
    }
    let m = 0;
    for (let i = 0; i < n; i++) if (KEEP[i]) IDX[m++] = i;
    const at = (j) => IDX[(j + m) % m] + (j < 0 ? -n : j >= m ? n : 0); // unwrapped index
    const X = (j) => p[2 * IDX[(j + m) % m]], Y = (j) => p[2 * IDX[(j + m) % m] + 1];
    const parts = new Array(m + 2);
    parts[0] = 'M' + f1(X(0)) + ' ' + f1(Y(0));
    for (let j = 0; j < m; j++) {
      const t0 = at(j - 1), t1 = at(j), t2 = at(j + 1), t3 = at(j + 2), h = (t2 - t1) / 3;
      const k1 = h / (t2 - t0), k2 = h / (t3 - t1);
      const c1x = X(j) + (X(j + 1) - X(j - 1)) * k1, c1y = Y(j) + (Y(j + 1) - Y(j - 1)) * k1;
      const c2x = X(j + 1) - (X(j + 2) - X(j)) * k2, c2y = Y(j + 1) - (Y(j + 2) - Y(j)) * k2;
      parts[j + 1] = 'C' + f1(c1x) + ' ' + f1(c1y) + ' ' + f1(c2x) + ' ' + f1(c2y) + ' ' + f1(X(j + 1)) + ' ' + f1(Y(j + 1));
    }
    parts[m + 1] = 'Z';
    return parts.join('');
  }

  window.Buddy = Buddy;
  // tip of his speech-bubble tail (the outline point furthest from his centre), in body radii
  function tailTip() {
    const g = initGeometry();
    if (G.tailTip) return [(G.tailTip.x - G.center.x) / G.radius, (G.tailTip.y - G.center.y) / G.radius];
    let k = 0;
    for (let i = 1; i < N; i++) if (g.rho[i] > g.rho[k]) k = i;
    return [g.rho[k] * g.cos[k], g.rho[k] * g.sin[k]];
  }
  window.BuddyRig = { ACC_LIST, SUMMON_LEN, SUMMON_CUT, SUMMON_DIVE, WAVE_LEN, WAVE_TUCK, THEMES, EXPRESSIONS, STATES, Ease, clamp, lerp, U, initGeometry, tailTip, Clock };
})();
