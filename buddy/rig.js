// Buddy rig: turns the traced character (geometry.js) into a posable, animatable SVG puppet.
//
// Model (same idea as bloub.vercel.app's avatar engine):
//  - the body is a closed outline sampled into N points; every point keeps its polar angle and
//    radius around the body circle, so the body can squash, breathe, and morph into other
//    silhouettes (dot, "!", egg, hexagon, triangle) and always comes back to the exact outline;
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
  const Ease = {
    outCubic: (t) => 1 - (1 - t) ** 3,
    inOutCubic: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
    outQuint: (t) => 1 - (1 - t) ** 5,
    inQuad: (t) => t * t,
    outBack: (t, s = 1.70158) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,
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
    };
    return lib;
  }

  // ---------------------------------------------------------------- poses
  // lid: 0 = open .. 1 = shut from the top (flat cut), lidAngle: slant of the cut (deg, mirrored on
  // the right eye), lidBar: flat lid line (focused), chev: 0..1 morph into a chevron, chevDir: -1 '<', +1 '>'
  const NEUTRAL_EYE = { sx: 1, sy: 1, tilt: 0, open: 1, lid: 0, lidAngle: 0, lidBar: 0, chev: 0, chevDir: -1 };
  // convert bloub-style eye sizes (fractions of the radius) into scale factors for our eyes
  const BW = 0.186, BH = 0.412;
  function eye(w, h, tilt = 0, open = 1) {
    // our eyes are much bigger than bloub's, so sizes are compressed and tilts softened
    return { ...NEUTRAL_EYE, sx: clamp((w / BW) ** 0.3, 0.78, 1.14), sy: clamp((h / BH) ** 0.85, 0.22, 1.28), tilt: tilt * 0.6, open };
  }
  const SPLIT_K = REST.split / 15.46;
  function pose(o = {}) {
    return {
      sil: { shape: null, k: 1, tail: 1, rot: 0, cx: 0, cy: 0, sx: 1, sy: 1, ...(o.sil || {}) },
      gaze: o.gaze || { yaw: REST.yaw, pitch: REST.pitch, roll: REST.roll },
      split: o.split ?? REST.split,
      eyes: o.eyes || [NEUTRAL_EYE, NEUTRAL_EYE],
      eyeAlpha: o.eyeAlpha ?? 1,
      dots: o.dots || [],
      arcs: o.arcs || [],
      notif: o.notif || null,
      dotsBehind: !!o.dotsBehind,
    };
  }
  const pair = (w, h, tilt = 0, open = 1) => [eye(w, h, tilt, open), eye(w, h, -tilt, open)];

  // the expression set (same 16 moods as bloub); neutral is the untouched reference art
  const EXPRESSIONS = [
    { id: 'neutral', label: 'Neutral', face: { gaze: { ...REST }, split: REST.split, eyes: [NEUTRAL_EYE, NEUTRAL_EYE] } },
    { id: 'focused', label: 'Focused', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, lid: 0.56, lidBar: 1 }, { ...NEUTRAL_EYE, lid: 0.56, lidBar: 1 }] } },
    { id: 'determined', label: 'Determined', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, lid: 0.2, lidAngle: 20 }, { ...NEUTRAL_EYE, lid: 0.2, lidAngle: 20 }] } },
    { id: 'excited', label: 'Excited', face: { gaze: { ...REST }, split: REST.split, eyes: [{ ...NEUTRAL_EYE, chev: 1, chevDir: 1 }, { ...NEUTRAL_EYE, chev: 1, chevDir: -1 }] } },
    { id: 'wink', label: 'Wink', face: { gaze: { ...REST }, split: REST.split, eyes: [NEUTRAL_EYE, { ...NEUTRAL_EYE, chev: 1, chevDir: -1 }] } },
    { id: 'attentive', label: 'Attentive', face: { gaze: { yaw: 4, pitch: 5, roll: -4 }, split: 16, eyes: pair(0.21, 0.44) } },
    { id: 'surprised', label: 'Surprised', face: { gaze: { yaw: 3, pitch: -3, roll: 0 }, split: 19, eyes: pair(0.45, 0.47) } },
    { id: 'laughing', label: 'Laughing', face: { gaze: { yaw: 4, pitch: 14, roll: 0 }, split: 18, eyes: pair(0.34, 0.13, 20) } },
    { id: 'angry', label: 'Angry', face: { gaze: { yaw: 3, pitch: 7, roll: 0 }, split: 17, eyes: pair(0.34, 0.15, 30) } },
    { id: 'sad', label: 'Sad', face: { gaze: { yaw: 3, pitch: -13, roll: 0 }, split: 16, eyes: pair(0.22, 0.4, -28) } },
    { id: 'scared', label: 'Scared', face: { gaze: { yaw: 2, pitch: -20, roll: 0 }, split: 20.5, eyes: pair(0.4, 0.6) } },
    { id: 'suspicious', label: 'Suspicious', face: { gaze: { yaw: 12, pitch: 6, roll: -6 }, split: 16, eyes: [eye(0.21, 0.4), eye(0.22, 0.15)] } },
    { id: 'confused', label: 'Confused', face: { gaze: { yaw: -14, pitch: 3, roll: 8 }, split: 16.5, eyes: [eye(0.2, 0.44, -18), eye(0.28, 0.17, 14)] } },
    { id: 'curious', label: 'Curious', face: { gaze: { yaw: 16, pitch: -9, roll: -15 }, split: 16.5, eyes: [eye(0.24, 0.46, -8), eye(0.2, 0.38, -8)] } },
    { id: 'proud', label: 'Proud', face: { gaze: { yaw: 5, pitch: 17, roll: 0 }, split: 17, eyes: pair(0.3, 0.15, 18) } },
    { id: 'shy', label: 'Shy', face: { gaze: { yaw: -19, pitch: -14, roll: -7 }, split: 14, eyes: pair(0.17, 0.3) } },
    { id: 'unimpressed', label: 'Unimpressed', face: { gaze: { yaw: -22, pitch: 2, roll: 0 }, split: 16, eyes: pair(0.3, 0.12) } },
    { id: 'sleepy', label: 'Sleepy', face: { gaze: { yaw: 6, pitch: -9, roll: -3 }, split: 16, eyes: pair(0.2, 0.42, 0, 0.42) } },
  ];
  for (const e of EXPRESSIONS) if (e.face.split !== REST.split) e.face.split *= SPLIT_K;
  const EXPR = new Map(EXPRESSIONS.map((e) => [e.id, e]));

  // ring arcs (orbit, swirl, play, comet): tilted ellipses whose back half hides behind the body
  function seeded(seed, count, make) { const r = rng(seed); return Array.from({ length: count }, (_, i) => make(i, r)); }
  const RINGS = seeded(659918, 6, (t, r) => ({
    a: 1.3 + r() * 0.1, k: 0.05 + r() * 0.4, tilt: (t / 6) * Math.PI + r() * 0.5, speed: 3 + r() * 0.7,
    phase: r() * TAU, sweep: 0.6 + r() * 0.25, hue: (t * 360) / 6 + r() * 30, hueSpan: 60 + r() * 60,
    width: 0.05 + r() * 0.012, cx: 0, cy: 0.1,
  }));
  const SWOOSH = Array.from({ length: 4 }, (_, t) => ({
    a: 0.78 + t * 0.2, k: 0.05 + t * 0.02, tilt: -0.62 + t * 0.05, speed: 0.3, phase: 0.06 * t, sweep: 0.4,
    hue: 95 + t * 62, hueSpan: 100, width: 0.05, cx: 0, cy: -0.12,
  }));
  const COMET = seeded(49383, 4, (t, r) => {
    const n = t - 1.5;
    return {
      a: 0.85 * (1 + n * 0.03), k: (0.15 / 0.85) * (1 + n * 0.16), tilt: rad(34) + n * 0.035, speed: 210 / 360,
      phase: -t * 0.045 + r() * 0.012, sweep: 0.34, hue: t * 85 + r() * 20, hueSpan: 80, width: 0.095, cx: 0, cy: 0,
    };
  });
  const SPARKS = seeded(48879, 5, (t, r) => ({ birth: t * 0.2, angle: r() * TAU, rho: 0.58 + r() * 0.18 }));
  function sparks(t) {
    const out = [];
    for (const s of SPARKS) {
      const age = t - s.birth;
      if (age < 0 || age > 0.62) continue;
      const d = s.rho * 0.75 ** (age * 10), a = s.angle + rad(age * 100);
      out.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.04 + 0.028 * clamp(age / 0.55), opacity: clamp(age / 0.06) * clamp((0.62 - age) / 0.08) });
    }
    return out;
  }
  const THINK_X = [-0.557, -0.013, 0.532], DOT = 0.165, PULSE = 1.25;
  function pulse(t, i) {
    const p = ((((t - i * 0.5) / 1.5) % 1) + 1) % 1;
    return clamp((p < 0.5 ? 0.5 - 0.5 * Math.cos(p * TAU) : 0) * 2);
  }
  const triangleAt = (r) => ({ shape: 'triangle', tail: 0.12, rot: r, cx: -0.213 * Math.sin(r), cy: 0.213 * Math.cos(r) });

  // the animation states (bloub's set: idle, thinking, wink, wide, alert, notify, exclaim, sleep,
  // egg, hexagon, play, orbit, swirl, burst, comet)
  const STATES = [
    { id: 'idle', label: 'Idle', duration: 2.4, morph: 0.45, baseFace: true, baseBody: true, pose: () => pose() },
    {
      id: 'thinking', label: 'Thinking', duration: 2.6, morph: 0.4, blinkIn: true,
      pose: (t) => {
        const p = pulse(t, 1), spread = 0.3 + 0.7 * Ease.outCubic(clamp(t / 0.3));
        return pose({
          sil: { k: DOT * (1 + (PULSE - 1) * p), cx: THINK_X[1] },
          eyeAlpha: 0,
          dots: [0, 2].map((i) => { const q = pulse(t, i); return { x: THINK_X[i] * spread, y: 0, r: DOT * (1 + (PULSE - 1) * q), opacity: 0.55 + 0.45 * q }; }),
        });
      },
    },
    {
      id: 'wink', label: 'Wink', duration: 1.6, morph: 0.3, blinkIn: true, baseBody: true,
      pose: () => pose({ gaze: { yaw: -5.37, pitch: 4.55, roll: 6.7 }, split: 16.25 * SPLIT_K, eyes: [NEUTRAL_EYE, { ...NEUTRAL_EYE, chev: 1, chevDir: -1 }] }),
    },
    {
      id: 'wide', label: 'Wide eyes', duration: 1.8, morph: 0.55, blinkIn: true, baseBody: true,
      pose: () => pose({ gaze: { yaw: 6.92, pitch: -21.96, roll: 11.6 }, split: 18.43 * SPLIT_K, eyes: pair(0.356, 0.875) }),
    },
    {
      id: 'alert', label: 'Alert', duration: 2.4, minDuration: 2, morph: 0.45,
      pose: (t) => {
        const slide = Ease.inOutCubic(clamp(t / 1.5)) * 0.82 - 0.087, back = t > 1.6 ? clamp((t - 1.6) / 0.4) : 0;
        const x = slide * (1 - back) + 0.1 * back, wob = Math.sin(t * 2.5 * TAU) * 0.005, a = rad(17.7);
        return pose({
          sil: { shape: 'capsuleV', tail: 0.25, rot: a, cx: x, cy: -0.325 - wob },
          eyeAlpha: 0,
          dots: [{ x: x - Math.sin(a) * 0.58, y: -0.325 + Math.cos(a) * 0.58 + wob * 2.8, r: 0.118, opacity: 1 }],
        });
      },
    },
    {
      id: 'notify', label: 'Notification', duration: 2.2, morph: 0.5, blinkIn: true, baseBody: true,
      pose: (t) => {
        const p = clamp(t / 0.45), bounce = 1 + 0.14 * Math.sin(p * Math.PI) * (1 - p * 0.35), r = 0.15 * (p < 1 ? bounce : 1);
        const a = rad(-42);
        return pose({
          gaze: { yaw: -21.94, pitch: -5.82, roll: -12.2 }, split: 18.89 * SPLIT_K, eyes: pair(0.36, 0.42),
          notif: { x: Math.cos(a) * 1.003, y: Math.sin(a) * 1.003, r, notch: r + 0.054 },
        });
      },
    },
    {
      id: 'exclaim', label: 'Exclamation', duration: 2, morph: 0.45,
      pose: () => pose({ sil: { shape: 'stem', tail: 0.25, cy: -0.1875 }, eyeAlpha: 0, dots: [{ x: -0.012, y: 0.526, r: 0.113, opacity: 1 }] }),
    },
    {
      id: 'sleep', label: 'Sleep', duration: 2.4, morph: 0.5,
      pose: (t) => pose({ sil: { k: 0.1585, cy: 0.11 + Math.sin((TAU / 0.6) * t) * 0.19 }, eyeAlpha: 0 }),
    },
    {
      id: 'egg', label: 'Egg', duration: 1.8, morph: 0.4, blinkIn: true,
      pose: () => pose({ sil: { shape: 'egg', tail: 0.55 }, gaze: { yaw: 19.97, pitch: 22, roll: -6 }, split: 13.5, eyes: pair(0.17, 0.36) }),
    },
    {
      id: 'hexagon', label: 'Hexagon', duration: 1.6, morph: 0.4, blinkIn: true,
      pose: () => pose({ sil: { shape: 'hexagon', tail: 0.35 }, gaze: { yaw: 18, pitch: 18, roll: -4 }, split: 14.5, eyes: pair(0.18, 0.4) }),
    },
    {
      id: 'play', label: 'Play', duration: 2, morph: 0.5, blinkIn: true,
      pose: (t) => {
        const fade = clamp(t / 0.35) * clamp((2.2 - t) / 0.5);
        return pose({
          sil: triangleAt(0), gaze: { yaw: 12, pitch: -8, roll: -6 }, split: 15, eyes: pair(0.17, 0.3),
          arcs: SWOOSH.map((s, i) => ({ id: 'sw' + i, seed: { ...s, cx: 0.45 - t * 0.42 }, t, opacity: fade * clamp((t - i * 0.08) / 0.3) })),
        });
      },
    },
    {
      id: 'orbit', label: 'Orbit', duration: 3.4, minDuration: 2.5, morph: 0.6,
      pose: (t) => {
        const spinIn = Ease.inOutCubic(clamp(t / 0.35)), r = -TAU * 1.25 * t * spinIn;
        const back = Ease.inOutCubic(clamp((t - 1.6) / 0.9)), tri = triangleAt(r);
        const vis = clamp(t / 0.8) * clamp((3.6 - t) / 0.9);
        return pose({
          sil: { shape: 'triangle', mix: 1 - back, tail: lerp(0.12, 1, back), rot: r, cx: tri.cx * (1 - back), cy: tri.cy * (1 - back) },
          gaze: { yaw: REST.yaw + Math.sin(t * 6.5) * 65 * (1 - back), pitch: lerp(-4, REST.pitch, back), roll: -6 * (1 - back) },
          eyes: pair(0.18, lerp(0.34, 0.41, back)),
          arcs: RINGS.map((s, i) => ({ id: 'rg' + i, seed: s, t, opacity: vis * clamp((t - i * 0.13) / 0.3) })),
        });
      },
    },
    {
      id: 'swirl', label: 'Swirl', duration: 1.3, minDuration: 1.3, morph: 0.3, blinkIn: true, baseFace: true, baseBody: true,
      pose: (t) => pose({ arcs: RINGS.slice(0, 3).map((s, i) => ({ id: 'sw' + i, seed: s, t, opacity: clamp((t - i * 0.06) / 0.14) * clamp((1.22 - t) / 0.34) })) }),
    },
    {
      id: 'burst', label: 'Burst', duration: 2.6, minDuration: 2.4, morph: 0.4,
      pose: (t) => {
        const shrink = 1 - 0.834 * Ease.outQuint(clamp(t / 0.7)), grow = Ease.outQuint(clamp((t - 1.7) / 0.7));
        return pose({ sil: { k: shrink + (1 - shrink) * grow }, eyeAlpha: clamp((t - 1.85) / 0.4), dots: sparks(t), dotsBehind: true });
      },
    },
    {
      id: 'comet', label: 'Comet', duration: 2.4, minDuration: 2.4, morph: 0.45,
      pose: (t) => {
        const shrink = 1 - (1 - 0.129) * Ease.outQuint(clamp(t / 0.55)), grow = Ease.outQuint(clamp((t - 1.85) / 0.6));
        const vis = clamp((t - 0.15) / 0.25) * clamp((1.95 - t) / 0.3);
        return pose({
          sil: { k: shrink + (1 - shrink) * grow, cy: Math.sin(clamp(t / 1.7) * Math.PI) * 0.035 },
          eyeAlpha: clamp((t - 2) / 0.35),
          arcs: COMET.map((s, i) => ({ id: 'cm' + i, seed: s, t, opacity: vis })),
        });
      },
    },
  ];
  for (const s of STATES) { s.baseFace = !!s.baseFace; s.baseBody = !!s.baseBody; s.blinkIn = !!s.blinkIn; }
  const STATE = new Map(STATES.map((s) => [s.id, s]));

  // ---------------------------------------------------------------- pose blending
  const lerpEye = (a, b, t) => ({
    sx: lerp(a.sx, b.sx, t), sy: lerp(a.sy, b.sy, t), tilt: lerp(a.tilt, b.tilt, t), open: lerp(a.open, b.open, t),
    lid: lerp(a.lid || 0, b.lid || 0, t), lidAngle: lerp(a.lidAngle || 0, b.lidAngle || 0, t), lidBar: lerp(a.lidBar || 0, b.lidBar || 0, t),
    chev: lerp(a.chev || 0, b.chev || 0, t), chevDir: (b.chev || 0) > 0 ? b.chevDir : a.chevDir ?? -1,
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
      dots: [...a.dots.map((d) => ({ ...d, opacity: d.opacity * u })), ...b.dots.map((d) => ({ ...d, opacity: d.opacity * t }))],
      arcs: [...a.arcs.map((d) => ({ ...d, id: 'a' + d.id, opacity: d.opacity * u })), ...b.arcs.map((d) => ({ ...d, id: 'b' + d.id, opacity: d.opacity * t }))],
      notif: t < 0.5 ? a.notif : b.notif,
      dotsBehind: t < 0.5 ? a.dotsBehind : b.dotsBehind,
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

  class Buddy {
    // host: an <svg> or <g> to draw into. Units: the body circle has radius 100 around (0,0);
    // call place() to position/scale it.
    constructor(host, opts = {}) {
      initGeometry();
      this.id = 'bd' + ++UID;
      this.colors = { ...G.colors, ...(opts.colors || {}) };
      this.root = el('g', { class: 'buddy' }, host);
      const defs = el('defs', {}, this.root);
      this.mask = el('mask', { id: this.id + 'm', maskUnits: 'userSpaceOnUse', x: -400, y: -400, width: 800, height: 800 }, defs);
      el('rect', { x: -400, y: -400, width: 800, height: 800, fill: '#fff' }, this.mask);
      this.notch = el('circle', { r: 0, fill: '#000' }, this.mask);
      this.gradDefs = defs;
      this.motionG = el('g', {}, this.root);
      this.backArcs = el('g', {}, this.motionG);
      this.dotsBack = el('g', {}, this.motionG);
      this.bodyPath = el('path', { fill: this.colors.body, mask: `url(#${this.id}m)` }, this.motionG);
      this.notifDot = el('circle', { r: 0, fill: '#2496e8' }, this.motionG);
      this.dotsFront = el('g', {}, this.motionG);
      // each eye: the exact traced shape (cut by a lid clip), a flat lid bar, and a chevron
      this.eyeEls = G.eyes.map((d, i) => {
        const g = el('g', {}, this.motionG);
        const pv = G.eyePivots[i], k = U / G.radius;
        const clip = el('clipPath', { id: `${this.id}lid${i}`, clipPathUnits: 'userSpaceOnUse' }, defs);
        const clipPath = el('path', { d: lidClip(0, 0) }, clip);
        const shape = el('g', {}, g);
        const cut = el('g', { 'clip-path': `url(#${this.id}lid${i})` }, shape);
        el('path', { d, fill: this.colors.eye, transform: `scale(${k}) translate(${-pv.x} ${-pv.y})` }, cut);
        const bar = el('rect', { x: -21, y: -2.6, width: 42, height: 5.2, rx: 2.6, fill: this.colors.eye, opacity: 0 }, shape);
        const chev = el('path', { d: CHEVRON, fill: 'none', stroke: this.colors.eye, 'stroke-width': 12.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, g);
        g._p = { shape, clipPath, bar, chev, lidKey: '' };
        return g;
      });
      this.frontArcs = el('g', {}, this.motionG);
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
      // extra rotation of the face sphere (quaternion x,y,z,w), e.g. the rolling captured from the reference
      this.spin = null;
      // eye openness multiplier driven from outside (captured blinks / squints)
      this.eyeOpen = 1;
      this.spring = { v: 0, x: 0, vel: 0 };
    }

    // ---- control
    setExpression(id, t) {
      const e = EXPR.get(id);
      if (!e || e === this.expr) return;
      this.exprPrev = this.faceAt(t);
      this.expr = e; this.exprAt = t;
    }
    faceAt(t) {
      const cur = this.expr.face;
      if (!this.exprPrev) return cur;
      const p = (t - this.exprAt) / 0.45;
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

    // ---- pose evaluation
    posed(def, t, face) {
      const p = def.pose(t);
      if (def.baseFace && face) { p.gaze = face.gaze; p.split = face.split; p.eyes = face.eyes; }
      return p;
    }
    compose(t) {
      const def = STATE.get(this.state), face = this.faceAt(t);
      const cur = this.posed(def, Math.max(0, t - this.tState), face);
      const age = t - this.tState;
      if (age >= def.morph) return cur;
      const from = this.frozen || (this.prev ? this.posed(STATE.get(this.prev), Math.max(0, t - this.tPrev), face) : null);
      return from ? blend(from, cur, Ease.outQuint(clamp(age / def.morph))) : cur;
    }

    // ---- frame
    update(t, dt = 1 / 60) {
      // built-in squash spring (critically-underdamped, wobbly like jelly)
      const sp = this.spring, kS = 260, dS = 11;
      sp.vel += (-kS * sp.x - dS * sp.vel) * dt; sp.x += sp.vel * dt;
      const p = withRadii(this.compose(t));
      const showEyes = p.eyeAlpha > 0.01;
      const look = this.lookAt_(t);
      const idle = idleLayer(t, (showEyes ? look.wander : 0) * this.wander, showEyes && this.blinking, this.floating && this.wander > 0);
      const gaze = {
        yaw: lerp(p.gaze.yaw, look.yaw, look.mix) + idle.dYaw - look.spin,
        pitch: lerp(p.gaze.pitch, look.pitch, look.mix) + idle.dPitch,
        roll: p.gaze.roll + idle.dRoll,
      };
      const bp = (t - this.blinkAt) / BLINK_LEN, forced = bp >= 0 && bp < 1 ? blinkCurve(bp) : 1;
      const lid = Math.min(idle.lid, forced);
      this.render(p, gaze, lid, idle, t);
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
      this.bodyPath.setAttribute('d', smoothPath(pts));
      // squash & stretch around the contact point
      // spring squash is anchored at the contact point (bottom), velocity stretch at the centre
      const q = clamp(1 + this.spring.x * 0.012, 0.55, 1.6), py = d.pivotY * U;
      const st = d.stretch, sa = r2(d.stretchAngle);
      let tf = `translate(${r2(d.ox)} ${r2(d.oy)}) rotate(${r2(d.rot)}) translate(0 ${py}) scale(${(1 / Math.sqrt(q)).toFixed(4)} ${q.toFixed(4)}) translate(0 ${-py})`;
      if (Math.abs(st - 1) > 1e-3) tf += ` rotate(${sa}) scale(${st.toFixed(4)} ${(1 / st).toFixed(4)}) rotate(${-sa})`;
      this.motionG.setAttribute('transform', tf);

      // eyes
      const frames = gazeFrames(gaze, p.split, this.spin ? quatToMat(this.spin) : null);
      const kAvg = sil.k;
      for (let i = 0; i < 2; i++) {
        const f = frames[i], e = p.eyes[i], node = this.eyeEls[i];
        const alpha = p.eyeAlpha * clamp(f.depth / 0.12);
        if (alpha <= 0.01) { node.setAttribute('opacity', 0); continue; }
        const rel = mul({ a: f.a, b: f.b, c: f.c, d: f.d }, REST_INV[i]);
        const ta = rad(e.tilt), c = Math.cos(ta), sn = Math.sin(ta);
        const open = 0.06 + 0.94 * clamp(Math.min(lid, e.open) * this.eyeOpen);
        // M = rel * R(tilt) * S(sx, sy) * k ; openness is applied inside (eye shape and chevron separately)
        const R = { a: c, b: sn, c: -sn, d: c };
        const S = { a: e.sx * kAvg, b: 0, c: 0, d: e.sy * kAvg };
        const m = mul(mul(rel, R), S);
        const rad_ = radiusAt(sil, Math.atan2(f.y, f.x));
        let x = (f.x * rad_ * sil.sx + ox) * U, y = (f.y * rad_ * sil.sy + oy) * U;
        if (sm > 1e-4) {
          // eyes ride on the cap they face
          const side = d.capSide == null ? smoothSign((f.x * ux + f.y * uy) / 0.12) : d.capSide;
          x += ux * side * sm * U; y += uy * side * sm * U;
        }
        node.setAttribute('opacity', alpha >= 0.999 ? 1 : alpha.toFixed(3));
        node.setAttribute('transform', `matrix(${m.a.toFixed(5)},${m.b.toFixed(5)},${m.c.toFixed(5)},${m.d.toFixed(5)},${r2(x)},${r2(y)})`);
        // eye shape: lid cut + bar, closes first when morphing into a chevron
        const P = node._p, ch = clamp(e.chev || 0), mir = i === 0 ? 1 : -1;
        const eyeY = open * clamp(1 - 2 * ch), chY = open * clamp(2 * ch - 1);
        P.shape.setAttribute('transform', `scale(1 ${eyeY.toFixed(4)})`);
        P.shape.setAttribute('opacity', eyeY < 0.02 ? 0 : 1);
        const lidV = clamp(e.lid || 0), lidA = (e.lidAngle || 0) * mir, key = lidV.toFixed(3) + '|' + lidA.toFixed(2);
        if (key !== P.lidKey) {
          P.lidKey = key;
          P.clipPath.setAttribute('d', lidClip(lidV, lidA));
          const yl = LID_TOP + lidV * LID_SPAN;
          P.bar.setAttribute('transform', `rotate(${r2(lidA)} 0 ${r2(yl)}) translate(0 ${r2(yl)})`);
        }
        P.bar.setAttribute('opacity', clamp(e.lidBar || 0).toFixed(3));
        P.chev.setAttribute('opacity', chY < 0.02 ? 0 : 1);
        P.chev.setAttribute('transform', `scale(${(e.chevDir || -1) < 0 ? 1 : -1} ${chY.toFixed(4)})`);
      }

      // notification dot + notch
      if (p.notif) {
        const n = p.notif, rr = radiusAt(sil, Math.atan2(n.y, n.x));
        const x = (n.x * rr + ox) * U, y = (n.y * rr + oy) * U;
        this.notifDot.setAttribute('cx', r2(x)); this.notifDot.setAttribute('cy', r2(y)); this.notifDot.setAttribute('r', r2(n.r * U));
        this.notch.setAttribute('cx', r2(x)); this.notch.setAttribute('cy', r2(y)); this.notch.setAttribute('r', r2(n.notch * U));
      } else { this.notifDot.setAttribute('r', 0); this.notch.setAttribute('r', 0); }

      // dots
      const dots = p.dots.filter((q) => q.opacity > 0.01 && q.r > 5e-4);
      const parent = p.dotsBehind ? this.dotsBack : this.dotsFront, other = p.dotsBehind ? this.dotsFront : this.dotsBack;
      while (this.dotPool.length < dots.length) this.dotPool.push(el('circle', { fill: this.colors.body }));
      this.dotPool.forEach((c, i) => {
        if (i < dots.length) {
          const q = dots[i];
          if (c.parentNode !== parent) parent.appendChild(c);
          c.setAttribute('cx', r2((q.x + ox) * U)); c.setAttribute('cy', r2((q.y + oy) * U)); c.setAttribute('r', r2(q.r * U)); c.setAttribute('opacity', q.opacity.toFixed(3));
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
        rec.grad.setAttribute('x1', r2(ap.grad.x1 + ox * U)); rec.grad.setAttribute('y1', r2(ap.grad.y1 + oy * U));
        rec.grad.setAttribute('x2', r2(ap.grad.x2 + ox * U)); rec.grad.setAttribute('y2', r2(ap.grad.y2 + oy * U));
        ap.grad.stops.forEach((c, i) => rec.stops[i].setAttribute('stop-color', c));
        for (const [node, dd] of [[rec.front, ap.front], [rec.back, ap.back]]) {
          node.setAttribute('d', dd); node.setAttribute('stroke-width', r2(ap.width)); node.setAttribute('opacity', a.opacity.toFixed(3));
          node.setAttribute('transform', `translate(${r2(ox * U)} ${r2(oy * U)})`);
        }
      }
      for (const [id, rec] of this.arcPool) if (!live.has(id)) { rec.grad.remove(); rec.front.remove(); rec.back.remove(); this.arcPool.delete(id); }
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
  const LID_TOP = -40, LID_SPAN = 78;
  // keep everything below a (possibly slanted) lid line
  function lidClip(lid, angDeg) {
    const yl = LID_TOP + lid * LID_SPAN, a = rad(angDeg), c = Math.cos(a), s = Math.sin(a);
    const P = [[-70, 0], [70, 0], [70, 140], [-70, 140]].map(([x, y]) => [x * c - y * s, yl + x * s + y * c]);
    return 'M' + P.map((p) => r2(p[0]) + ' ' + r2(p[1])).join('L') + 'Z';
  }
  // '<' chevron, ~0.5 radius tall, stroke ~0.125 radius (matches the reference wink/excited eyes)
  const CHEVRON = 'M16 -24L-14 0L16 24';
  const smoothSign = (v) => (v <= -1 ? -1 : v >= 1 ? 1 : v * (1.5 - 0.5 * v * v));

  // Catmull-Rom through the samples -> cubic Bezier path
  function smoothPath(p) {
    const n = p.length / 2, k = 1 / 6;
    const X = (i) => p[2 * ((i + n) % n)], Y = (i) => p[2 * ((i + n) % n) + 1];
    let d = 'M' + r2(X(0)) + ' ' + r2(Y(0));
    for (let i = 0; i < n; i++) {
      const c1x = X(i) + (X(i + 1) - X(i - 1)) * k, c1y = Y(i) + (Y(i + 1) - Y(i - 1)) * k;
      const c2x = X(i + 1) - (X(i + 2) - X(i)) * k, c2y = Y(i + 1) - (Y(i + 2) - Y(i)) * k;
      d += 'C' + r2(c1x) + ' ' + r2(c1y) + ' ' + r2(c2x) + ' ' + r2(c2y) + ' ' + r2(X(i + 1)) + ' ' + r2(Y(i + 1));
    }
    return d + 'Z';
  }

  window.Buddy = Buddy;
  window.BuddyRig = { EXPRESSIONS, STATES, Ease, clamp, lerp, U, initGeometry };
})();
