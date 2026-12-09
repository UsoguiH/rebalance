// Island launch film. The film is a pure function of time: render(t) sets every style from t alone
// (no CSS animations, no state carried between frames), so it plays live, scrubs both ways, and is
// captured frame by frame to exactly the same picture.
//
// Three acts, each a beat-for-beat rebuild of one reference animation. Each act is drawn on its
// reference's own clock (`r`), so every key below is the time and place it had in the reference.
//   A  (reference clock) "Give your [bot] an island"  (light, the island takes a call); the cut lives in cut.js
//   B 11.70 - 26.25   "Meet Bl●ub"                (wordmark, dive into the eyes, laptop, chat, "Bloubs")
//   C 26.25 - 40.90   "GLANCE"                    (tab dots + lens, terminal, build meter, NATIVE, logo)
const W = 1920, H = 1080, DUR = 34.05;
const stage = document.getElementById('stage');

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  lin: x => x,
  in2: x => x * x, in3: x => x * x * x,
  out2: x => 1 - (1 - x) * (1 - x), out3: x => 1 - Math.pow(1 - x, 3), out4: x => 1 - Math.pow(1 - x, 4), out5: x => 1 - Math.pow(1 - x, 5),
  io2: x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2,
  io3: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  back: (x, s = 1.7) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
  bump: x => Math.sin(Math.PI * clamp(x)),
  // a damped spring settling on 1 (overshoot ~8%)
  spring: x => x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9.5 * x),
};
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (n, s = 0) => { const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

// Keyframes. keys: [[t, v, ease?], ...] where v is a number or an array; the ease on key i shapes the
// segment that ends at key i. K is piecewise (linear unless eased); KS is a smooth cubic through all keys
// (Catmull-Rom tangents, time-aware) and is used for paths traced from the reference frame by frame.
function K(t, keys, ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e] = keys[i];
      let p = (t - t0) / (t1 - t0);
      const f = e || ease; if (f) p = E[f](p);
      return Array.isArray(v0) ? v0.map((a, j) => lerp(a, v1[j], p)) : lerp(v0, v1, p);
    }
  }
  return keys[keys.length - 1][1];
}
function KS(t, keys) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 1; while (t > keys[i][0]) i++;
  const arr = Array.isArray(keys[0][1]);
  const V = k => { const q = keys[clamp(k, 0, n - 1)]; return arr ? q[1] : [q[1]]; };
  const T = k => keys[clamp(k, 0, n - 1)][0];
  const tan = (k, j) => { const dt = T(k + 1) - T(k - 1) || 1; return (V(k + 1)[j] - V(k - 1)[j]) / dt; };
  const t0 = T(i - 1), h = T(i) - t0, p = (t - t0) / h, v0 = V(i - 1), v1 = V(i);
  const h00 = 2 * p * p * p - 3 * p * p + 1, h10 = p * p * p - 2 * p * p + p, h01 = -2 * p * p * p + 3 * p * p, h11 = p * p * p - p * p;
  const out = v0.map((_, j) => h00 * v0[j] + h10 * h * tan(i - 1, j) + h01 * v1[j] + h11 * h * tan(i, j));
  return arr ? out : out[0];
}

function el(cls, parent, html, css) {
  const d = document.createElement('div');
  if (cls) d.className = cls;
  if (html != null) d.innerHTML = html;
  if (css) d.style.cssText = css;
  if (parent) parent.appendChild(d);
  return d;
}
// position (top-left in px) / scale / rotate / fade / blur in one call
function put(e, o) {
  const x = o.x || 0, y = o.y || 0, s = o.s == null ? 1 : o.s, sx = o.sx == null ? s : o.sx, sy = o.sy == null ? s : o.sy, r = o.r || 0;
  e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)` + (r ? ` rotate(${r.toFixed(3)}deg)` : '') + (sx !== 1 || sy !== 1 ? ` scale(${sx.toFixed(5)},${sy.toFixed(5)})` : '');
  if (o.o != null) e.style.opacity = o.o <= .001 ? 0 : o.o.toFixed(4);
  if (o.blur != null) e.style.filter = o.blur > .2 ? `blur(${o.blur.toFixed(2)}px)` : 'none';
}
// place an element by its centre (needs e.w / e.h, set by text() or by hand)
function putC(e, cx, cy, o = {}) { put(e, Object.assign({}, o, { x: cx - e.w / 2, y: cy - e.h / 2 })); }
function show(e, on) { const v = on ? '' : 'none'; if (e.style.display !== v) e.style.display = v; }

// text: a positioned run measured once (fonts are loaded before any scene is built)
function text(parent, str, css) {
  const e = el('w', parent, null, css);
  e.textContent = str;
  e.w = e.offsetWidth; e.h = e.offsetHeight;
  return e;
}
const mctx = document.createElement('canvas').getContext('2d');
function measure(str, font, ls = 0) { mctx.font = font; mctx.letterSpacing = ls + 'px'; return mctx.measureText(str).width; }

// a string changing into another one letter at a time: each old letter drops out, then the new one lands
function morphStr(a, b, p, seed) {
  const n = Math.max(a.length, b.length); let s = '';
  for (let i = 0; i < n; i++) {
    const t0 = .05 + hash(i, seed) * .55, t1 = t0 + .12 + hash(i, seed + 9) * .3;
    s += p < t0 ? (a[i] || ' ') : p < t1 ? ' ' : (b[i] || ' ');
  }
  return s.replace(/\s+$/, '');
}

// ---------------------------------------------------------------- Bloub, the mascot rig
// One SVG whose parts are moved by attribute. The body is a circle of radius 48 in a 128-unit box.
// style 'allo': tilted capsule eyes, optional headset;  style 'grok': upright capsule eyes, wide apart.
const SVGNS = 'http://www.w3.org/2000/svg';
function sv(tag, parent, attrs) { const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
class Bot {
  constructor(parent, o = {}) {
    this.o = Object.assign({ body: '#000', eye: '#fff', acc: '#1F4FD8', style: 'allo', headset: false, gap: '#F7F8FD', shape: 'orb' }, o);
    this.e = el('bot', parent);
    const svg = this.svg = sv('svg', this.e, { viewBox: '-64 -64 128 128' });
    const A = this.o;
    this.micBack = sv('g', svg, {});
    sv('path', this.micBack, { d: 'M0 0', fill: 'none', stroke: A.acc, 'stroke-width': 5, 'stroke-linecap': 'round' });
    if (A.shape === 'drop') this.body = sv('path', svg, { d: 'M0 -54 C 18 -30 46 -8 46 14 A 46 40 0 0 1 -46 14 C -46 -8 -18 -30 0 -54 Z', fill: A.body });
    else if (A.shape === 'heart') this.body = sv('path', svg, { d: 'M0 46 C -30 26 -50 6 -50 -14 C -50 -36 -26 -48 0 -30 C 26 -48 50 -36 50 -14 C 50 6 30 26 0 46 Z', fill: A.body });
    else if (A.shape === 'cloud') {
      this.body = sv('g', svg, { fill: A.body });
      for (const [cx, cy, r] of [[-17, -10, 31], [16, -16, 30], [33, 8, 22], [-33, 13, 21], [-6, 14, 30], [18, 18, 22]]) sv('circle', this.body, { cx, cy, r });
    }
    else this.body = sv('circle', svg, { cx: 0, cy: 0, r: 48, fill: A.body });
    this.band = sv('g', svg, {});
    sv('path', this.band, { d: 'M-50 -4 A 52 54 0 0 1 50 -4', fill: 'none', stroke: A.gap, 'stroke-width': 16 });
    sv('path', this.band, { d: 'M-50 -4 A 52 54 0 0 1 50 -4', fill: 'none', stroke: A.acc, 'stroke-width': 9.5, 'stroke-linecap': 'round' });
    this.eyes = sv('g', svg, {});
    const ew = A.style === 'grok' ? 14 : 11.5, eh = A.style === 'grok' ? 28 : 23;
    this.ew = ew; this.eh = eh;
    this.eyeL = sv('rect', this.eyes, { width: ew, height: eh, rx: ew / 2, fill: A.eye });
    this.eyeR = sv('rect', this.eyes, { width: ew, height: eh, rx: ew / 2, fill: A.eye });
    this.cupL = sv('rect', svg, { width: 17, height: 34, rx: 8.5, fill: A.acc });
    this.cupR = sv('rect', svg, { width: 14, height: 28, rx: 7, fill: A.acc });
    this.mic = sv('g', svg, {});
    this.micPath = sv('path', this.mic, { d: 'M0 0', fill: 'none', stroke: A.acc, 'stroke-width': 5, 'stroke-linecap': 'round' });
    this.micTip = sv('ellipse', this.mic, { rx: 10, ry: 6, fill: A.acc });
    this.last = {};
  }
  // p: x, y (centre, px), d (body diameter px), s, sx/sy along dir, rot, look [dx,dy], blink 0..1, yaw (rad),
  //    tilt (eye tilt, deg), edge (eyes pushed toward the rotated top, units), hs (headset 0/1), o, blur
  set(p) {
    const A = this.o, box = p.d * 128 / 96, s = p.s == null ? 1 : p.s;
    const sx = p.sx == null ? 1 : p.sx, sy = p.sy == null ? 1 : p.sy, dir = p.dir || 0;
    this.e.style.width = this.e.style.height = box.toFixed(2) + 'px';
    this.e.style.transform = `translate(${(p.x - box / 2).toFixed(2)}px,${(p.y - box / 2).toFixed(2)}px) rotate(${dir.toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)}) rotate(${(-dir + (p.rot || 0)).toFixed(2)}deg) scale(${s.toFixed(4)})`;
    this.e.style.opacity = p.o == null ? 1 : p.o;
    this.e.style.filter = p.blur > .2 ? `blur(${p.blur.toFixed(1)}px)` : 'none';
    this.e.style.display = (p.o != null && p.o <= 0) ? 'none' : '';
    // eyes
    const yaw = p.yaw || 0, cy = Math.cos(yaw), sn = Math.sin(yaw);
    const [lx, ly] = p.look || [0, 0];
    const vis = clamp(cy * 4), fw = Math.pow(Math.max(0, cy), .6);
    const blink = clamp(p.blink || 0), edge = p.edge || 0;
    const gap = A.style === 'grok' ? 13 : 11.5, ey = A.style === 'grok' ? -2 : -5;
    const ew = this.ew * (1 - .35 * (1 - fw)) * (p.ew || 1), eh = Math.max(this.eh * (1 - blink) * (p.esy || 1), blink > .01 ? 3.2 : 0);
    const cx = sn * 30 + lx;
    const place = (r, ox, sc) => {
      const w = ew * sc, h = eh * sc;
      r.setAttribute('x', (ox - w / 2).toFixed(2)); r.setAttribute('y', (ey + ly - edge - h / 2).toFixed(2));
      r.setAttribute('width', w.toFixed(2)); r.setAttribute('height', h.toFixed(2)); r.setAttribute('rx', (Math.min(w, h) / 2).toFixed(2));
    };
    const small = A.style === 'grok' ? .97 : .9;
    place(this.eyeL, cx - gap * fw, 1); place(this.eyeR, cx + gap * fw, small);
    this.eyes.setAttribute('transform', `rotate(${(p.tilt == null ? (A.style === 'grok' ? 0 : 9) : p.tilt).toFixed(2)} ${cx.toFixed(1)} ${ey})`);
    this.eyes.style.opacity = vis;
    // headset
    const hs = p.hs ? 1 : 0;
    this.band.style.display = this.cupL.style.display = this.cupR.style.display = hs ? '' : 'none';
    this.mic.style.display = this.micBack.style.display = hs ? '' : 'none';
    if (hs) {
      const lX = -51 * cy + sn * 4, rX = 51 * cy + sn * 4;
      const big = cy >= 0;
      this.cupL.setAttribute('x', (lX - 8.5 - (big ? 2 : 0)).toFixed(2)); this.cupL.setAttribute('y', -10);
      this.cupR.setAttribute('x', (rX - 7).toFixed(2)); this.cupR.setAttribute('y', -7);
      this.cupL.setAttribute('width', (17 * (.55 + .45 * Math.abs(cy))).toFixed(2));
      this.cupR.setAttribute('width', (14 * (.55 + .45 * Math.abs(cy))).toFixed(2));
      const tipX = -24 + sn * 40, tipY = 34;
      const d = `M${(lX + 2).toFixed(1)} 20 Q ${(lX + 4).toFixed(1)} 36 ${tipX.toFixed(1)} ${tipY}`;
      this.micPath.setAttribute('d', d); this.micTip.setAttribute('cx', tipX + 4); this.micTip.setAttribute('cy', tipY);
      this.mic.style.opacity = clamp((cy + .15) * 4);
      this.micBack.firstChild.setAttribute('d', d); this.micBack.style.opacity = clamp((-cy + .15) * 4);
    }
  }
}

// ---------------------------------------------------------------- traced tracks (tracks/*.js, made from the references)
// A track holds one entry per source frame; t[i] is the reference time frame i appears. The film shows, at r,
// the last source frame that appeared at or before r: the reference's own cadence, frame for frame.
// ---------------------------------------------------------------- traced tracks, played continuously
// A track holds one entry per unique reference frame. At load every traced outline is resampled to NPT points,
// turned to start where its previous frame's outline starts, and lightly smoothed over time; at play time
// two neighbouring frames are blended, so the motion runs at the film's frame rate instead of the reference's.
const NPT = 80;
const isPath = v => typeof v === 'string' && v[0] === 'M' && v.indexOf('L') > 0;
function pathPts(d) {
  const n = d.match(/-?\d+(?:\.\d+)?/g).map(Number), p = [];
  for (let i = 0; i + 1 < n.length; i += 2) p.push(n[i], n[i + 1]);
  return p;
}
function resample(d) {
  const p = pathPts(d), m = p.length / 2;
  if (m < 3) return d;
  let area = 0; for (let i = 0; i < m; i++) { const j = (i + 1) % m; area += p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]; }
  const q = []; for (let i = 0; i < m; i++) { const k = area < 0 ? m - 1 - i : i; q.push(p[2 * k], p[2 * k + 1]); }
  const L = [0]; for (let i = 1; i <= m; i++) { const a = (i - 1) % m, b = i % m; L.push(L[i - 1] + Math.hypot(q[2 * b] - q[2 * a], q[2 * b + 1] - q[2 * a + 1])); }
  const tot = L[m] || 1, out = new Float32Array(2 * NPT); let j = 0;
  for (let k = 0; k < NPT; k++) {
    const s = k * tot / NPT; while (j < m - 1 && L[j + 1] < s) j++;
    const f = (s - L[j]) / ((L[j + 1] - L[j]) || 1), a = j % m, b = (j + 1) % m;
    out[2 * k] = lerp(q[2 * a], q[2 * b], f); out[2 * k + 1] = lerp(q[2 * a + 1], q[2 * b + 1], f);
  }
  return out;
}
const isPts = v => v instanceof Float32Array;
function cen(v) { let x = 0, y = 0; for (let k = 0; k < NPT; k++) { x += v[2 * k]; y += v[2 * k + 1]; } return [x / NPT, y / NPT]; }
// turn cur so that its points follow prev's (the cyclic shift with the least squared distance, centroids aside)
function alignPts(prev, cur) {
  const [px, py] = cen(prev), [cx, cy] = cen(cur); let best = 0, be = Infinity;
  for (let s = 0; s < NPT; s++) {
    let e = 0; for (let k = 0; k < NPT && e < be; k++) { const q = (k + s) % NPT; const dx = cur[2 * q] - cx - prev[2 * k] + px, dy = cur[2 * q + 1] - cy - prev[2 * k + 1] + py; e += dx * dx + dy * dy; }
    if (e < be) { be = e; best = s; }
  }
  if (!best) return cur;
  const out = new Float32Array(2 * NPT); for (let k = 0; k < NPT; k++) { const q = (k + best) % NPT; out[2 * k] = cur[2 * q]; out[2 * k + 1] = cur[2 * q + 1]; }
  return out;
}
function pathD(v) {
  if (!v) return '';
  if (!isPts(v)) return v;
  let d = 'M' + v[0].toFixed(1) + ' ' + v[1].toFixed(1);
  for (let k = 1; k < NPT; k++) d += 'L' + v[2 * k].toFixed(1) + ' ' + v[2 * k + 1].toFixed(1);
  return d + 'Z';
}
// eyes left to right, so frame to frame the same eye meets the same eye
// convex hull of a traced outline (monotone chain): fills bites the tracker took where something overlapped the body
function hullD(v) {
  if (!isPts(v)) return v;
  const P = []; for (let i = 0; i < v.length; i += 2) P.push([v[i], v[i + 1]]);
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  const H = lo.slice(0, -1).concat(up.slice(0, -1));
  return 'M' + H.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
}
const eyeSort = ys => ys.slice().sort((a, b) => cen(a)[0] - cen(b)[0]);
function prepVal(v) {
  if (v == null) return v;
  if (isPath(v)) return resample(v);
  if (Array.isArray(v)) return v.map(prepVal);
  if (typeof v === 'object') { const o = {}; for (const k in v) o[k] = k === 'y' ? eyeSort(v[k].map(prepVal).filter(isPts)) : prepVal(v[k]); return o; }
  return v;
}
// same shape of data (so it can be blended); loose: eye lists may differ in count (blend() matches them)
function same(a, b, loose) {
  if (a == null || b == null) return false;
  if (typeof a === 'number') return typeof b === 'number';
  if (isPts(a)) return isPts(b);
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i], loose) || (typeof x === 'string' && typeof b[i] === 'string'));
  if (typeof a === 'object') { const ka = Object.keys(a); return typeof b === 'object' && ka.length === Object.keys(b).length && ka.every(k => k in b && ((loose && k === 'y' && Array.isArray(a.y) && Array.isArray(b.y)) || same(a[k], b[k], loose) || (typeof a[k] === 'string' && typeof b[k] === 'string'))); }
  return false;
}
const loose = (a, b) => same(a, b, true);
// an outline scaled about its own centre
function scalePts(v, k) { const [cx, cy] = cen(v), o = new Float32Array(v.length); for (let i = 0; i < v.length; i += 2) { o[i] = cx + (v[i] - cx) * k; o[i + 1] = cy + (v[i + 1] - cy) * k; } return o; }
// two eye lists blended: eyes matched by position; one with no partner closes into (or opens from) its centre
// how far a body moved between two frames, read off the sides that are not cut by the frame edge
function bodyShift(a, b) {
  if (!isPts(a) || !isPts(b)) return [0, 0];
  const bx = v => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let k = 0; k < v.length; k += 2) { x0 = Math.min(x0, v[k]); x1 = Math.max(x1, v[k]); y0 = Math.min(y0, v[k + 1]); y1 = Math.max(y1, v[k + 1]); } return [x0, y0, x1, y1]; };
  const A = bx(a), B = bx(b), d = [];
  for (const [lo, hi, L, H] of [[0, 2, 10, 1910], [1, 3, 10, 1070]]) {
    const cutLo = A[lo] < L || B[lo] < L, cutHi = A[hi] > H || B[hi] > H;
    d.push(cutHi && !cutLo ? B[lo] - A[lo] : cutLo && !cutHi ? B[hi] - A[hi] : (B[lo] + B[hi] - A[lo] - A[hi]) / 2);
  }
  return d;
}
// two eye lists blended: eyes paired by where they sit on the moving body; one with no partner closes into
// (or opens from) its centre while riding along with the body
function blendEyes(A, B, p, d = [0, 0]) {
  if (A.length === B.length) return A.map((x, i) => blend(x, B[i], p));
  const usedA = new Set(), usedB = new Set(), cand = [], out = [];
  A.forEach((a, i) => B.forEach((b, j) => { const ca = cen(a), cb = cen(b); cand.push([Math.hypot(ca[0] + d[0] - cb[0], ca[1] + d[1] - cb[1]), i, j]); }));
  cand.sort((x, y) => x[0] - y[0]).forEach(([dd, i, j]) => { if (dd < 120 && !usedA.has(i) && !usedB.has(j)) { usedA.add(i); usedB.add(j); out.push(blend(A[i], alignPts(A[i], B[j]), p)); } });
  const ride = (e, s, dx, dy) => { const q = scalePts(e, s); for (let k = 0; k < q.length; k += 2) { q[k] += dx; q[k + 1] += dy; } return q; };
  A.forEach((a, i) => { if (!usedA.has(i)) out.push(ride(a, Math.max(.001, 1 - p), d[0] * p, d[1] * p)); });
  B.forEach((b, j) => { if (!usedB.has(j)) out.push(ride(b, Math.max(.001, p), -d[0] * (1 - p), -d[1] * (1 - p))); });
  return out;
}
function alignVal(prev, cur) {
  if (isPts(cur) && isPts(prev)) return alignPts(prev, cur);
  if (Array.isArray(cur) && Array.isArray(prev) && cur.length === prev.length) return cur.map((x, i) => alignVal(prev[i], x));
  if (cur && typeof cur === 'object' && !Array.isArray(cur) && !isPts(cur) && prev && typeof prev === 'object') { const o = {}; for (const k in cur) o[k] = k in prev ? alignVal(prev[k], cur[k]) : cur[k]; return o; }
  return cur;
}
// a and b blended by p (they have the same shape; anything that cannot blend is taken from a)
const isHex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
function blendHex(a, b, p) {
  let o = '#';
  for (let k = 1; k < 7; k += 2) { const x = parseInt(a.substr(k, 2), 16), y = parseInt(b.substr(k, 2), 16); o += Math.round(clamp(x + (y - x) * p, 0, 255)).toString(16).padStart(2, '0'); }
  return o;
}
function blend(a, b, p) {
  if (a == null) return b; if (b == null) return a;
  if (isHex(a) && isHex(b)) return blendHex(a, b, p);
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * p;
  if (isPts(a)) { if (!isPts(b)) return a; const o = new Float32Array(a.length); for (let k = 0; k < a.length; k++) o[k] = a[k] + (b[k] - a[k]) * p; return o; }
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length ? a.map((x, i) => blend(x, b[i], p)) : a;
  if (typeof a === 'object') {
    if (typeof b !== 'object') return a;
    const o = {};
    for (const k in a) {
      if (k === 'e' && a.e && b.e) { const e = b.e.slice(); while (e[4] - a.e[4] > 90) e[4] -= 180; while (a.e[4] - e[4] > 90) e[4] += 180; o.e = blend(a.e, e, p); }
      else if (k === 'y' && Array.isArray(a.y) && Array.isArray(b.y)) o.y = blendEyes(a.y, b.y, p, bodyShift(a.b, b.b));
      else o[k] = k in b ? blend(a[k], b[k], p) : a[k];
    }
    return o;
  }
  return a;
}
const cutIn = (tr, t0, t1) => (tr.cuts || []).some(c => c > t0 + 1e-4 && c <= t1 + 1e-4);
// The references are screen recordings: a frame of the animation lands 16, 32 or 48 ms after the last one,
// though the animation itself runs at an even rate. Following those timestamps makes the speed wobble every frame,
// so each run of frames is put back on an even clock (a running straight-line fit of time against frame number).
function retime(tr) {
  const t = tr.t, n = t.length, out = t.slice();
  const segs = []; let s = 0;
  for (let i = 1; i <= n; i++) if (i === n || t[i] - t[i - 1] > .07 || cutIn(tr, t[i - 1], t[i])) { segs.push([s, i - 1]); s = i; }
  for (const [a, b] of segs) {
    const U = []; for (let i = a; i <= b; i++) if (i === a || t[i] - t[i - 1] > .005) U.push(i);
    if (U.length < 5) continue;
    const nt = U.map((_, k) => {
      const lo = Math.max(0, k - 3), hi = Math.min(U.length - 1, k + 3);
      let sk = 0, st = 0, skk = 0, skt = 0, m = 0;
      for (let q = lo; q <= hi; q++) { const tq = t[U[q]]; sk += q; st += tq; skk += q * q; skt += q * tq; m++; }
      const sl = (m * skt - sk * st) / (m * skk - sk * sk), ic = (st - sl * sk) / m; return ic + sl * k;
    });
    U.forEach((i, k) => { const end = k + 1 < U.length ? U[k + 1] : b + 1; for (let j = i; j < end; j++) out[j] = nt[k]; });
    // the run keeps its first and last moments (cuts and holds stay where they were)
    const d0 = t[a] - out[a], d1 = t[b] - out[b];
    for (let j = a; j <= b; j++) out[j] += d0 + (d1 - d0) * (b > a ? (j - a) / (b - a) : 0);
  }
  for (let i = 1; i < n; i++) if (out[i] < out[i - 1]) out[i] = out[i - 1];
  tr.t = out;
}
// weighted sum of values with the same shape (null if they cannot be combined)
function lincomb(vs, ws) {
  const a = vs[1];
  if (typeof a === 'number') return vs.every(v => typeof v === 'number') ? vs.reduce((s, v, k) => s + v * ws[k], 0) : null;
  if (isHex(a)) { if (!vs.every(isHex)) return null; let o = '#'; for (let c = 1; c < 7; c += 2) o += Math.round(clamp(vs.reduce((s, v, k) => s + parseInt(v.substr(c, 2), 16) * ws[k], 0), 0, 255)).toString(16).padStart(2, '0'); return o; }
  if (typeof a === 'string') return a;
  if (isPts(a)) { if (!vs.every(isPts)) return null; const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { let x = 0; for (let k = 0; k < 4; k++) x += vs[k][i] * ws[k]; o[i] = x; } return o; }
  if (Array.isArray(a)) { if (!vs.every(v => Array.isArray(v) && v.length === a.length)) return null; const o = []; for (let i = 0; i < a.length; i++) { const c = lincomb(vs.map(v => v[i]), ws); if (c === null && a[i] !== null) return null; o.push(c); } return o; }
  if (a && typeof a === 'object') {
    if (!vs.every(v => v && typeof v === 'object' && !Array.isArray(v))) return null;
    const o = {};
    for (const k in a) {
      if (!vs.every(v => k in v)) return null;
      let col = vs.map(v => v[k]);
      if (k === 'e') col = col.map(e => { e = e.slice(); while (e[4] - a.e[4] > 90) e[4] -= 180; while (a.e[4] - e[4] > 90) e[4] += 180; return e; });
      const c = lincomb(col, ws); if (c === null && a[k] !== null) return null; o[k] = c;
    }
    return o;
  }
  return null;
}
// The round characters (balls, drops, Bloub): where an eye touched the edge the tracker cut a notch into the body.
// The body is always its full convex outline; a frame whose eyes went into the outline takes them from the nearest
// clean frame of the same shot, moved and scaled with the body.
const ROUND = new Set(['A.bot', 'A.av', 'B1.ball', 'B3.ball', 'B4.ball', 'B4.drop', 'B5.drop', 'B5.ball']);
function areaPts(v) { let a = 0; for (let i = 0, n = v.length; i < n; i += 2) { const j = (i + 2) % n; a += v[i] * v[j + 1] - v[j] * v[i + 1]; } return Math.abs(a) / 2; }
// least-squares circle through points (cx, cy, r), or null
function fitCircle(P) {
  if (P.length < 6) return null;
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sz = 0, sxz = 0, syz = 0; const n = P.length;
  for (const [x, y] of P) { const z = x * x + y * y; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; sz += z; sxz += x * z; syz += y * z; }
  // solve [sxx sxy sx; sxy syy sy; sx sy n] [D E F] = -[sxz syz sz]
  const M = [[sxx, sxy, sx, -sxz], [sxy, syy, sy, -syz], [sx, sy, n, -sz]];
  for (let c = 0; c < 3; c++) { let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; if (Math.abs(M[c][c]) < 1e-9) return null;
    for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; } }
  const D = M[0][3] / M[0][0], Ee = M[1][3] / M[1][1], Fv = M[2][3] / M[2][2], cx = -D / 2, cy = -Ee / 2, r2 = cx * cx + cy * cy - Fv;
  return r2 > 0 ? [cx, cy, Math.sqrt(r2)] : null;
}
function roundOrb(tr, arr) {
  const T = tr.t, info = arr.map(v => {
    if (!v || !isPts(v.b)) return null;
    let H = resample(hullD(v.b));
    const yTop = tr.name === 'A' ? 0 : -36, yBot = tr.name === 'A' ? 1080 : 1116;
    const off = (x, y) => x < 1.5 || x > 1918.5 || y < yTop + 1.5 || y > yBot - 1.5;
    let nOff = 0; for (let q = 0; q < v.b.length; q += 2) if (off(v.b[q], v.b[q + 1])) nOff++;
    if (nOff > 2) {                                              // cut off by the frame: the whole circle its visible edge belongs to
      const P = []; for (let q = 0; q < v.b.length; q += 2) if (!off(v.b[q], v.b[q + 1])) P.push([v.b[q], v.b[q + 1]]);
      const c = fitCircle(P);
      if (c) { let d = 'M'; for (let q = 0; q < NPT; q++) { const an = q / NPT * 2 * Math.PI; d += (q ? 'L' : '') + (c[0] + c[2] * Math.cos(an)).toFixed(1) + ' ' + (c[1] + c[2] * Math.sin(an)).toFixed(1); } H = resample(d + 'Z'); }
    }
    const aH = areaPts(H), r = areaPts(v.b) / aH;
    return { H, aH, c: cen(H), clean: r > .975 && Array.isArray(v.y) && v.y.length > 0 };
  });
  arr.forEach((v, i) => {
    const f = info[i]; if (!f) return;
    let y = v.y;
    if (!f.clean) {
      let best = -1, bd = 1e9;
      for (let j = 0; j < arr.length; j++) {
        const g = info[j]; if (!g || !g.clean || Math.abs(T[j] - T[i]) > .6) continue;
        if (cutIn(tr, Math.min(T[i], T[j]), Math.max(T[i], T[j]))) continue;
        if (y && arr[j].y.length < y.length) continue;
        const d = Math.abs(T[j] - T[i]); if (d < bd) { bd = d; best = j; }
      }
      if (best >= 0) {
        const g = info[best], k = Math.sqrt(f.aH / g.aH);
        y = arr[best].y.map(e => { const o = new Float32Array(e.length); for (let q = 0; q < e.length; q += 2) { o[q] = f.c[0] + (e[q] - g.c[0]) * k; o[q + 1] = f.c[1] + (e[q + 1] - g.c[1]) * k; } return o; });
      }
    }
    arr[i] = Object.assign({}, v, { b: f.H, y });
  });
}
function prepTrack(tr, cuts) {
  tr.cuts = cuts || [];
  retime(tr);
  const walk = (arr, name) => {
    if (!Array.isArray(arr) || arr.length !== tr.t.length) { if (arr && typeof arr === 'object') for (const k in arr) if (k !== 't' && k !== 'cuts') walk(arr[k], name + '.' + k); return; }
    for (let i = 0; i < arr.length; i++) arr[i] = prepVal(arr[i]);
    if (ROUND.has(tr.name + name)) roundOrb(tr, arr);
    for (let i = 1; i < arr.length; i++) if (arr[i] != null && loose(arr[i - 1], arr[i]) && !cutIn(tr, tr.t[i - 1], tr.t[i])) arr[i] = alignVal(arr[i - 1], arr[i]);
    // eyes the tracker lost for a frame or two (merged into the outline) are carried over from the frames either side
    const T = tr.t, ok = (i, j) => arr[i] && arr[j] && arr[i].y && arr[j].y && T[j] - T[i] < .2 && !cutIn(tr, T[i], T[j]);
    for (let i = 1; i < arr.length - 1; i++) {
      const v = arr[i]; if (!v || !Array.isArray(v.y)) continue;
      for (let a = i - 1; a >= Math.max(0, i - 3); a--) {
        let done = false;
        for (let b = i + 1; b <= Math.min(arr.length - 1, i + 3); b++) {
          if (!ok(a, b)) continue;
          const n = arr[a].y.length;
          if (n && n === arr[b].y.length && v.y.length < n) {
            const f = (T[i] - T[a]) / (T[b] - T[a]);
            const ya = arr[a].y.map((e, q) => blend(e, alignPts(e, arr[b].y[q]), f));
            // keep them riding on this frame's body
            if (v.b && arr[a].b && arr[b].b) { const ca = cen(blend(arr[a].b, alignPts(arr[a].b, arr[b].b), f)), cb = cen(v.b); ya.forEach(e => { for (let k = 0; k < e.length; k += 2) { e[k] += cb[0] - ca[0]; e[k + 1] += cb[1] - ca[1]; } }); }
            arr[i] = Object.assign({}, v, { y: ya }); done = true; break;
          }
        }
        if (done) break;
      }
    }
    // a light temporal smoothing (¼ ½ ¼) where both neighbours are there, near in time, and on the same shot
    const sm = arr.slice();
    for (let i = 1; i < arr.length - 1; i++) {
      const a = arr[i - 1], b = arr[i], c = arr[i + 1];
      if (b == null || !same(a, b) || !same(b, c) || typeof b === 'string') continue;
      if (tr.t[i + 1] - tr.t[i - 1] > .12 || cutIn(tr, tr.t[i - 1], tr.t[i + 1])) continue;
      sm[i] = blend(blend(a, c, .5), b, .5);
    }
    for (let i = 0; i < arr.length; i++) arr[i] = sm[i];
  };
  for (const k in tr) if (k !== 't' && k !== 'cuts' && k !== 'name') walk(tr[k], '.' + k);
}
function trkIdx(tr, r) {
  const t = tr.t; if (r < t[0] - 1e-4) return -1;
  let lo = 0, hi = t.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (t[m] <= r + 1e-4) lo = m; else hi = m - 1; }
  return lo;
}
// the value of one tracked element at r, blended between the reference frames either side; a short dropout is bridged
function trkAt(tr, arr, r, gap = .13) {
  const i = trkIdx(tr, r); if (i < 0) return null;
  const t = tr.t;
  if (arr[i] != null) {
    const j = i + 1;
    if (j < arr.length && arr[j] != null && t[j] - t[i] < .3 && !cutIn(tr, t[i], t[j]) && loose(arr[i], arr[j])) {
      const p = clamp((r - t[i]) / (t[j] - t[i]));
      // a smooth curve through the frames either side (speed carries across each traced frame instead of jumping)
      if (same(arr[i], arr[j])) {
        const h = t[j] - t[i], k0 = i - 1, k3 = j + 1;
        const has0 = k0 >= 0 && arr[k0] != null && t[i] - t[k0] < .3 && !cutIn(tr, t[k0], t[i]) && same(arr[k0], arr[i]);
        const has3 = k3 < arr.length && arr[k3] != null && t[k3] - t[j] < .3 && !cutIn(tr, t[j], t[k3]) && same(arr[j], arr[k3]);
        if (has0 || has3) {
          const p2 = p * p, p3 = p2 * p, h00 = 2 * p3 - 3 * p2 + 1, h10 = p3 - 2 * p2 + p, h01 = -2 * p3 + 3 * p2, h11 = p3 - p2;
          const w = [0, h00, h01, 0];
          if (has0) { const d = (t[j] - t[k0]) / h; w[0] -= h10 / d; w[2] += h10 / d; } else { w[1] -= h10; w[2] += h10; }
          if (has3) { const d = (t[k3] - t[i]) / h; w[3] += h11 / d; w[1] -= h11 / d; } else { w[1] -= h11; w[2] += h11; }
          const c = lincomb([has0 ? arr[k0] : arr[i], arr[i], arr[j], has3 ? arr[k3] : arr[j]], w);
          if (c !== null) return c;
        }
      }
      return blend(arr[i], arr[j], p);
    }
    // the last frame before a cut keeps moving the way it was moving, for up to one frame, instead of freezing
    const h = i - 1;
    if (j < arr.length && cutIn(tr, t[i], t[j]) && h >= 0 && arr[h] != null && t[i] - t[h] < .07 && !cutIn(tr, t[h], t[i]) && same(arr[h], arr[i]))
      return blend(arr[h], arr[i], 1 + clamp((r - t[i]) / (t[i] - t[h]), 0, 1));
    return arr[i];
  }
  // the frame where it first appears: on the even clock it may land a moment after the moment it was seen
  if (i + 1 < arr.length && arr[i + 1] != null && t[i + 1] - r < .045 && !cutIn(tr, r, t[i + 1])) return arr[i + 1];
  let a = i - 1; while (a >= 0 && arr[a] == null) a--;
  let b = i + 1; while (b < arr.length && arr[b] == null) b++;
  if (a < 0 || b >= arr.length || t[b] - t[a] > gap || cutIn(tr, t[a], t[b])) return null;
  return loose(arr[a], arr[b]) ? blend(arr[a], arr[b], clamp((r - t[a]) / (t[b] - t[a]))) : arr[a];
}
// detections with no identity (a list per frame) linked into identities: near(a, b) gives the distance between two
// detections; each returned track has one value (or null) per frame and blends like any other
function linkTrack(tr, lists, near, maxD) {
  const ids = [];
  for (let i = 0; i < tr.t.length; i++) {
    const L = (lists[i] || []).slice(), taken = new Set();
    const pairs = [];
    ids.forEach((id, k) => { const prev = id[i - 1]; if (prev == null) return; L.forEach((v, j) => { const d = near(prev, v); if (d < maxD) pairs.push([d, k, j]); }); });
    pairs.sort((a, b) => a[0] - b[0]);
    const usedId = new Set();
    for (const [, k, j] of pairs) { if (usedId.has(k) || taken.has(j)) continue; usedId.add(k); taken.add(j); ids[k][i] = L[j]; }
    L.forEach((v, j) => { if (!taken.has(j)) { const a = new Array(tr.t.length).fill(null); a[i] = v; ids.push(a); } });
  }
  return ids;
}
// a value that appears or disappears between two reference frames fades across that gap instead of popping:
// returns [value, k] with k in 0..1, or null
function trkFade(tr, arr, r, gap = .13) {
  const v = trkAt(tr, arr, r, gap); const i = trkIdx(tr, r), t = tr.t;
  if (v != null) {
    const j = i + 1;
    if (i >= 0 && j < arr.length && arr[i] != null && arr[j] == null && !cutIn(tr, t[i], t[j]) && t[j] - t[i] < .2) {
      // gone at the next frame (and not bridged): fade out across the gap
      let b = j; while (b < arr.length && arr[b] == null) b++;
      if (b >= arr.length || t[b] - t[i] > gap) return [v, 1 - clamp((r - t[i]) / (t[j] - t[i]))];
    }
    return [v, 1];
  }
  const j = i + 1;
  if (i >= 0 && j < arr.length && arr[j] != null && arr[i] == null && !cutIn(tr, t[i], t[j]) && t[j] - t[i] < .2) return [arr[j], clamp((r - t[i]) / (t[j] - t[i]))];
  return null;
}
// a traced orb: the body outline (or the ellipse fitted to it where the reference had it covered) and the eyes
class Orb {
  constructor(parent, fill, eyeFill) {
    this.g = sv('g', parent, {});
    this.p = sv('path', this.g, { fill }); this.el = sv('ellipse', this.g, { fill }); this.ey = sv('path', this.g, { fill: eyeFill });
  }
  set(rec, tf) {
    if (!rec) { this.g.style.display = 'none'; return; }
    this.g.style.display = '';
    if (rec.b) { this.p.setAttribute('d', pathD(rec.b)); this.p.style.display = ''; this.el.style.display = 'none'; }
    else {
      const [cx, cy, a, b, ang] = rec.e;
      this.el.setAttribute('cx', cx); this.el.setAttribute('cy', cy); this.el.setAttribute('rx', a / 2); this.el.setAttribute('ry', b / 2);
      this.el.setAttribute('transform', `rotate(${ang} ${cx} ${cy})`); this.el.style.display = ''; this.p.style.display = 'none';
    }
    this.ey.setAttribute('d', (rec.y || []).map(pathD).join(''));
    this.g.setAttribute('transform', tf || '');
  }
}
// where a text run's ink sits: the weighted centre of its glyphs, measured from the top of its line box
const inkCanvas = document.createElement('canvas');
function inkCY(str, font) {
  const c = inkCanvas, x = c.getContext('2d'); x.font = font;
  const m = x.measureText(str), w = Math.ceil(m.width) + 8, asc = m.fontBoundingBoxAscent, h = Math.ceil(asc + m.fontBoundingBoxDescent) + 8;
  c.width = w; c.height = h; x.font = font; x.textBaseline = 'alphabetic'; x.fillStyle = '#000'; x.fillText(str, 4, asc + 4);
  const d = x.getImageData(0, 0, w, h).data; let s = 0, sy = 0;
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const a = d[(y * w + i) * 4 + 3]; s += a; sy += a * y; }
  return sy / s - 4;
}

// ---------------------------------------------------------------- acts
const scenes = [];
// from/to: film seconds; off: the reference time at the scene's first frame (its own clock is r = t - from + off)
function scene(id, from, to, off, build) { scenes.push({ id, from, to, off, build, on: false, draw: () => {} }); }
// where each reference's shots cut (reference seconds): no blending across these
const CUTS = { A: [7.945, 10.33, 11.45], B1: [2.13], B2: [4.25], B3: [5.55] };
function buildAll() {
  if (window.TRK) for (const n in TRK) { TRK[n].name = n; prepTrack(TRK[n], CUTS[n]); }
  for (const s of scenes) {
    s.root = el('scene', stage); s.root.id = 's' + s.id;
    s.root.style.display = 'block';
    s.draw = s.build(s.root) || s.draw;
    s.root.style.display = 'none';
  }
}
function render(t) {
  for (const s of scenes) {
    const on = t >= s.from && t < s.to;
    if (on !== s.on) { s.root.style.display = on ? 'block' : 'none'; s.on = on; }
    if (on) s.draw(t - s.from + s.off);
  }
}

// Island colours (README: the black pill, the white Bloub, the "glance" blue)
const ACC = '#1F4FD8', INK = '#0b0b0f';
