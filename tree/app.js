(() => {
'use strict';

/* ================================================================
   Family tree editor
   - the original drawing is fixed vector data (data.js)
   - every new circle / branch / leaf is placed only where an
     occupancy grid proves it touches nothing and stays inside the
     canopy outline, so the silhouette never changes
   ================================================================ */

const T = window.TREE, W = T.W, H = T.H, NS = 'http://www.w3.org/2000/svg';
const S = 0.5, GW = Math.ceil(W * S), GH = Math.ceil(H * S), N = GW * GH;   // collision grid (half resolution)
const R = 21.9, RO = R + 1.7, GAP_C = 6, NEED_C = RO + GAP_C;              // circle radius, outer radius, clearance
const TW0 = 5, TW1 = 3.4, GAP_T = 5, GAP_L = 3.5;                           // twig half-widths, clearances
const CB = [30, 470, 1590, 2600];                                            // content box for "fit"
const WOOD = T.wood.f, TWIG = '#5e2b0b', RIM = '#3d1a06', HI = '#8a4e1c';
const STORE = 'familyTree.v1';
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DUR = REDUCED ? 0.01 : 1;
const FAM = [
  { f: '#a6eb63', s: '#0a2100' }, { f: '#80d45c', s: '#082700' }, { f: '#74d08b', s: '#022301' },
  { f: '#fed76b', s: '#351100' }, { f: '#feb27b', s: '#430700' }
];

/* ---------------- strings ---------------- */
const STR = {
  ar: {
    mode_name: 'الأسماء', mode_person: 'دائرة', mode_branch: 'غصن', mode_leaf: 'ورقة',
    hint_name: 'اضغط على أي دائرة أو لوحة لكتابة اسم',
    hint_person: '<b>{n}</b> مكان متاح لدائرة جديدة، اختر حلقة مضيئة',
    hint_branch: '<b>{n}</b> مكان متاح لغصن جديد، اختر حلقة مضيئة',
    hint_leaf: '<b>{n}</b> مكان متاح لورقة جديدة، اختر نقطة',
    hint_full: 'ما بقى مكان بدون ما يتغير شكل الشجرة أو تتداخل العناصر',
    computing: 'جارِ البحث عن أماكن مناسبة…',
    pop_node: 'اسم الشخص', pop_plq: 'نص اللوحة', ph_name: 'اكتب الاسم', ph_plq: 'مثال: عائلة …',
    ok: 'حفظ', clr: 'مسح', rm: 'حذف',
    undo: 'تراجع', redo: 'إعادة', zoom_in: 'تكبير', zoom_out: 'تصغير', fit: 'عرض الشجرة كاملة', menu: 'القائمة',
    m_png: 'تحميل صورة PNG', m_json: 'حفظ نسخة (JSON)', m_import: 'استيراد نسخة', m_lang: 'English',
    m_reset: 'البدء من جديد', m_reset2: 'اضغط مرة ثانية للتأكيد',
    t_pick: 'اختر أحد الأماكن المضيئة', t_bad: 'الملف غير صالح', t_png: 'جارِ تجهيز الصورة…',
    t_swap: 'ورقة داخلية تتحول لدائرة', t_edit: 'اضغط للتعديل', plq_empty: 'اكتب هنا'
  },
  en: {
    mode_name: 'Names', mode_person: 'Circle', mode_branch: 'Branch', mode_leaf: 'Leaf',
    hint_name: 'Tap any circle or plaque to write a name',
    hint_person: '<b>{n}</b> spots for a new circle. Pick a glowing ring',
    hint_branch: '<b>{n}</b> spots for a new branch. Pick a glowing ring',
    hint_leaf: '<b>{n}</b> spots for a new leaf. Pick a dot',
    hint_full: 'No room left without changing the outline or overlapping',
    computing: 'Finding spots that fit…',
    pop_node: 'Name', pop_plq: 'Plaque text', ph_name: 'Write a name', ph_plq: 'e.g. The … family',
    ok: 'Save', clr: 'Clear', rm: 'Delete',
    undo: 'Undo', redo: 'Redo', zoom_in: 'Zoom in', zoom_out: 'Zoom out', fit: 'Show whole tree', menu: 'Menu',
    m_png: 'Download PNG', m_json: 'Save a copy (JSON)', m_import: 'Import a copy', m_lang: 'العربية',
    m_reset: 'Start over', m_reset2: 'Tap again to confirm',
    t_pick: 'Pick one of the glowing spots', t_bad: 'That file is not a tree copy', t_png: 'Preparing image…',
    t_swap: 'An inner leaf turns into a circle', t_edit: 'Tap to edit', plq_empty: 'Write here'
  }
};
let lang = 'ar';
const tr = k => STR[lang][k] ?? k;
const AR = /[\u0600-\u06FF]/;

/* ---------------- helpers ---------------- */
const $ = s => document.querySelector(s);
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hypot = Math.hypot;
const f1 = v => (Math.round(v * 10) / 10).toString();
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
let uid = 0;
function pathBBox(d) {
  const n = d.match(/-?\d*\.?\d+/g); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i + 1 < n.length; i += 2) { const x = +n[i], y = +n[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1, y1];
}
function ptsBBox(P) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; }
const polyD = P => 'M' + P.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
function chaikin(P, it) {
  for (let k = 0; k < it; k++) {
    const Q = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      Q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]);
    }
    P = Q;
  }
  return P;
}
function resample(P, step) {
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], L = hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step));
    for (let j = 0; j < n; j++) out.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]);
  }
  return out;
}

/* ---------------- leaf templates (real leaves from the drawing) ---------------- */
const TPL = T.templates.map(t => {
  const sm = chaikin(t.pts, 2);
  const len = Math.max(...sm.map(p => p[0]));
  const pts = resample(sm, 3);
  for (let x = len * .12; x < len * .9; x += 4) pts.push([x, 0]);
  return { d: polyD(sm), pts, len, grad: t.grad, fill: t.fill, p2d: new Path2D(polyD(sm)) };
});

/* ---------------- build the SVG ---------------- */
const world = $('#world'), stage = $('#stage');
function buildSVG() {
  let s = `<svg xmlns="${NS}" id="tree" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  s += `<defs><filter id="sw" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="1.3"/></filter>`;
  s += `<clipPath id="cw"><path d="${T.wood.d}"/></clipPath>`;
  T.leaves.forEach((l, i) => {
    if (l.g) s += `<linearGradient id="g${i}" gradientUnits="userSpaceOnUse" x1="${l.g[0]}" y1="${l.g[1]}" x2="${l.g[2]}" y2="${l.g[3]}"><stop stop-color="${l.g[4]}"/><stop offset="1" stop-color="${l.g[5]}"/></linearGradient>`;
  });
  s += `</defs><defs id="ddefs"></defs><rect width="${W}" height="${H}" fill="#fff"/>`;
  s += `<g id="wood"><path fill="${WOOD}" d="${T.wood.d}"/><g clip-path="url(#cw)"><g id="shade" filter="url(#sw)">`;
  for (const [c, d] of T.wood.bands) s += `<path fill="${c}" d="${d}"/>`;
  s += `</g><path fill="none" stroke="${RIM}" stroke-opacity=".55" stroke-width="3.2" d="${T.wood.d}"/></g></g>`;
  s += `<g id="nwood"></g><g id="leaves">`;
  T.leaves.forEach((l, i) => { s += `<path data-i="${i}" fill="${l.g ? `url(#g${i})` : l.f}" d="${l.d}"/>`; });
  s += `</g><g id="nleaves"></g><g id="plq"><path fill="#fff" stroke="#ece4dc" stroke-width="1.6" d="${T.plaquePath}"/>`;
  T.plaques.forEach((p, i) => {
    s += `<g class="plq" data-p="${i}"><rect class="ph" fill="transparent" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="18"/>` +
      `<text class="pt" x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 1}"></text><text class="pt plq-empty" x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 1}" font-size="22"></text></g>`;
  });
  s += `</g><g id="fxb"></g><g id="nodes">`;
  T.circles.forEach((c, j) => {
    s += `<g class="node" data-id="o${j}" transform="translate(${c.x} ${c.y})"><g class="in"><circle r="${c.r}" fill="${c.f}" stroke="${c.s}" stroke-width="3.4"/><text class="nm" fill="${c.s}"></text></g></g>`;
  });
  s += `</g><g id="ghosts"></g><g id="fx"></g></svg>`;
  world.innerHTML = s;
}
buildSVG();
const svg = $('#tree'), ddefs = $('#ddefs'), nwood = $('#nwood'), nleaves = $('#nleaves'), nodesG = $('#nodes'), ghostsG = $('#ghosts'), fx = $('#fx'), fxb = $('#fxb');
const leafEls = [...document.querySelectorAll('#leaves path')];
const nodeEls = {};
document.querySelectorAll('#nodes .node').forEach(n => { nodeEls[n.dataset.id] = n; });

/* blurred wood grain → one raster image (identical look, much faster pan/zoom) */
async function rasterShade() {
  try {
    let s = `<svg xmlns="${NS}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><filter id="b" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="1.3"/></filter><clipPath id="c"><path d="${T.wood.d}"/></clipPath></defs><g clip-path="url(#c)"><g filter="url(#b)">`;
    for (const [c, d] of T.wood.bands) s += `<path fill="${c}" d="${d}"/>`;
    s += `</g></g></svg>`;
    const url = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' }));
    const img = new Image(); img.src = url; await img.decode();
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    cv.getContext('2d').drawImage(img, 0, 0); URL.revokeObjectURL(url);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
    const shade = $('#shade'); const im = el('image', { href: data, x: 0, y: 0, width: W, height: H });
    shade.replaceWith(im); im.id = 'shade';
  } catch (e) { /* keep the vector version */ }
}

/* ---------------- occupancy grids ---------------- */
const solid = new Int32Array(N);    // leaves, circles, plaques (id codes)
const woodG = new Int32Array(N);    // 1 = original wood, 10+gid = added twig
const out = new Uint8Array(N);      // 1 = outside the canopy outline
const rc = document.createElement('canvas'); rc.width = GW; rc.height = GH;
const rx = rc.getContext('2d', { willReadFrequently: true });
function stamp(draw, bb, grid, val, clear) {
  const gx0 = Math.max(0, Math.floor(bb[0] * S) - 2), gy0 = Math.max(0, Math.floor(bb[1] * S) - 2);
  const gx1 = Math.min(GW, Math.ceil(bb[2] * S) + 2), gy1 = Math.min(GH, Math.ceil(bb[3] * S) + 2);
  const w = gx1 - gx0, h = gy1 - gy0; if (w <= 0 || h <= 0) return;
  rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, GW, GH);
  rx.setTransform(S, 0, 0, S, -gx0, -gy0); rx.fillStyle = '#000'; draw(rx);
  const im = rx.getImageData(0, 0, w, h).data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (im[(y * w + x) * 4 + 3] > 60) {
      const i = (gy0 + y) * GW + gx0 + x;
      if (clear) { if (grid[i] === val) grid[i] = 0; } else grid[i] = val;
    }
  }
}
const leafInfo = new Map();   // code → { el, draw, bb, b, t, bw }
function initGrids() {
  stamp(c => c.fill(new Path2D(T.wood.d)), [0, 0, W, H], woodG, 1);
  T.leaves.forEach((l, i) => {
    const p = new Path2D(l.d), bb = pathBBox(l.d), draw = c => c.fill(p);
    stamp(draw, bb, solid, 1 + i);
    leafInfo.set(1 + i, { el: leafEls[i], draw, bb, b: l.b, t: l.t, bw: l.bw, edge: l.edge });
  });
  T.circles.forEach((c, j) => stamp(x => { x.beginPath(); x.arc(c.x, c.y, c.r + 1.7, 0, 7); x.fill(); }, [c.x - 26, c.y - 26, c.x + 26, c.y + 26], solid, 1000 + j));
  stamp(c => c.fill(new Path2D(T.plaquePath)), pathBBox(T.plaquePath), solid, 900);
  // canopy: allowed polygon
  rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, GW, GH); rx.setTransform(S, 0, 0, S, 0, 0);
  rx.beginPath(); T.allowed.forEach(([x, y], i) => i ? rx.lineTo(x, y) : rx.moveTo(x, y)); rx.closePath(); rx.fill();
  const im = rx.getImageData(0, 0, GW, GH).data;
  for (let i = 0; i < N; i++) out[i] = im[i * 4 + 3] > 200 ? 0 : 1;
}

/* exact euclidean distance transform (Felzenszwalb) */
const ftmp = new Float64Array(Math.max(GW, GH)), dtmp = new Float64Array(Math.max(GW, GH));
const vtmp = new Int32Array(Math.max(GW, GH)), ztmp = new Float64Array(Math.max(GW, GH) + 1);
function edt1(n) {
  let k = 0; vtmp[0] = 0; ztmp[0] = -Infinity; ztmp[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = ((ftmp[q] + q * q) - (ftmp[vtmp[k]] + vtmp[k] * vtmp[k])) / (2 * q - 2 * vtmp[k]);
    while (s <= ztmp[k]) { k--; s = ((ftmp[q] + q * q) - (ftmp[vtmp[k]] + vtmp[k] * vtmp[k])) / (2 * q - 2 * vtmp[k]); }
    k++; vtmp[k] = q; ztmp[k] = s; ztmp[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) { while (ztmp[k + 1] < q) k++; dtmp[q] = (q - vtmp[k]) * (q - vtmp[k]) + ftmp[vtmp[k]]; }
}
function edt(occ, outArr) {
  const BIG = 1e12;
  for (let x = 0; x < GW; x++) {
    for (let y = 0; y < GH; y++) ftmp[y] = occ(y * GW + x) ? 0 : BIG;
    edt1(GH);
    for (let y = 0; y < GH; y++) outArr[y * GW + x] = dtmp[y];
  }
  for (let y = 0; y < GH; y++) {
    const o = y * GW;
    for (let x = 0; x < GW; x++) ftmp[x] = outArr[o + x];
    edt1(GW);
    for (let x = 0; x < GW; x++) outArr[o + x] = Math.sqrt(dtmp[x]);
  }
}
const FA = new Float32Array(N), FS = new Float32Array(N), FW = new Float32Array(N), FI = new Float32Array(N);
let edges = new Int32Array(0), buckets = null;
const BK = 25, BW = Math.ceil(GW / BK), BH = Math.ceil(GH / BK);
let gridDirty = true;
function fields() {
  if (!gridDirty) return; gridDirty = false;
  edt(i => solid[i] !== 0 || woodG[i] !== 0 || out[i] === 1, FA);
  edt(i => solid[i] !== 0 || out[i] === 1, FS);
  edt(i => woodG[i] !== 0, FW);
  edt(i => woodG[i] === 0, FI);
  const E = [];
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
    const i = y * GW + x;
    if (!woodG[i] || out[i]) continue;
    if (!woodG[i - 1] || !woodG[i + 1] || !woodG[i - GW] || !woodG[i + GW]) E.push(i);
  }
  edges = Int32Array.from(E);
  buckets = Array.from({ length: BW * BH }, () => []);
  for (const i of edges) { const x = i % GW, y = (i / GW) | 0; buckets[((y / BK) | 0) * BW + ((x / BK) | 0)].push(i); }
}
const gi = (x, y) => { const gx = (x * S) | 0, gy = (y * S) | 0; return (gx < 0 || gy < 0 || gx >= GW || gy >= GH) ? -1 : gy * GW + gx; };
const dA = (x, y) => { const i = gi(x, y); return i < 0 ? 0 : FA[i] / S; };
const dS = (x, y) => { const i = gi(x, y); return i < 0 ? 0 : FS[i] / S; };
const isOut = (x, y) => { const i = gi(x, y); return i < 0 || out[i] === 1; };
function woodNormal(i) {   // outward normal of the wood surface at grid index i
  const x = i % GW, y = (i / GW) | 0, sd = j => FW[j] - FI[j];
  if (x < 2 || y < 2 || x > GW - 3 || y > GH - 3) return null;
  const gx = sd(i + 2) - sd(i - 2), gy = sd(i + 2 * GW) - sd(i - 2 * GW), m = hypot(gx, gy);
  return m < 1e-6 ? null : [gx / m, gy / m];
}

/* ---------------- twig geometry ---------------- */
function bez(tw, s) { const u = 1 - s; return [u * u * tw.p[0] + 2 * u * s * tw.k[0] + s * s * tw.q[0], u * u * tw.p[1] + 2 * u * s * tw.k[1] + s * s * tw.q[1]]; }
function bezT(tw, s) {
  const u = 1 - s, dx = 2 * u * (tw.k[0] - tw.p[0]) + 2 * s * (tw.q[0] - tw.k[0]), dy = 2 * u * (tw.k[1] - tw.p[1]) + 2 * s * (tw.q[1] - tw.k[1]);
  const m = hypot(dx, dy) || 1; return [dx / m, dy / m];
}
function twLen(tw) { let L = 0, pr = bez(tw, 0); for (let i = 1; i <= 16; i++) { const q = bez(tw, i / 16); L += hypot(q[0] - pr[0], q[1] - pr[1]); pr = q; } return L; }
function hwAt(tw, s) { const e = s * s * (3 - 2 * s); return (tw.w0 + (tw.w1 - tw.w0) * e) * (1 + 0.07 * Math.sin(s * tw.L * 0.11 + tw.seed)); }
function twigSides(tw, tEnd, withExt) {
  const n = Math.max(3, Math.ceil(tw.L * tEnd / 3.5)), Lf = [], Rt = [];
  const add = (p, t, h) => { Lf.push([p[0] - t[1] * h, p[1] + t[0] * h]); Rt.push([p[0] + t[1] * h, p[1] - t[0] * h]); };
  if (withExt) { const t0 = bezT(tw, 0); add([tw.p[0] - t0[0] * tw.ext, tw.p[1] - t0[1] * tw.ext], t0, tw.w0); }
  for (let i = 0; i <= n; i++) { const s = tEnd * i / n; add(bez(tw, s), bezT(tw, s), hwAt(tw, s)); }
  const pe = bez(tw, tEnd), te = bezT(tw, tEnd), he = hwAt(tw, tEnd), tip = [];
  for (let a = 1; a < 6; a++) { const th = Math.PI / 2 - Math.PI * a / 6, c = Math.cos(th) * he, sn = Math.sin(th) * he; tip.push([pe[0] + te[0] * c - te[1] * sn, pe[1] + te[1] * c + te[0] * sn]); }
  return { Lf, Rt, tip };
}
function twigD(tw, tEnd) { const { Lf, Rt, tip } = twigSides(tw, tEnd, true); return polyD([...Lf, ...tip, ...Rt.reverse()]); }
function rimD(tw, tEnd) { const { Lf, Rt, tip } = twigSides(tw, tEnd, false); const P = [...Lf, ...tip, ...Rt.reverse()]; return 'M' + P.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L'); }
function hiD(tw, tEnd) {
  const a = .14, b = Math.min(tEnd, .9); if (b - a < .05) return '';
  const P = []; for (let i = 0; i <= 10; i++) P.push(bez(tw, a + (b - a) * i / 10));
  return 'M' + P.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');
}
function mkTwig(p, q, w0, w1, bend, ext, seed) {
  const L0 = hypot(q[0] - p[0], q[1] - p[1]), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
  const nx = -(q[1] - p[1]) / L0, ny = (q[0] - p[0]) / L0;
  const tw = { p: [p[0], p[1]], k: [mx + nx * bend * L0, my + ny * bend * L0], q: [q[0], q[1]], w0, w1, ext, seed };
  tw.L = twLen(tw); return tw;
}
function twigOK(tw, cc) {
  const n = Math.ceil(tw.L / 3);
  for (let i = 1; i <= n; i++) {
    const s = i / n, q = bez(tw, s);
    if (cc && hypot(q[0] - cc[0], q[1] - cc[1]) < RO - 1) continue;
    if (isOut(q[0], q[1])) return false;
    const need = hwAt(tw, s) + GAP_T;
    if (dS(q[0], q[1]) < need) return false;
    if (hypot(q[0] - tw.p[0], q[1] - tw.p[1]) > tw.w0 + GAP_T + 3 && dA(q[0], q[1]) < need) return false;
  }
  return true;
}

/* ---------------- leaf geometry ---------------- */
function leafPts(L) {
  const t = TPL[L.tp], ca = Math.cos(L.a), sa = Math.sin(L.a);
  return t.pts.map(([x, y]) => [L.x + (x * ca - y * sa) * L.sc, L.y + (x * sa + y * ca) * L.sc]);
}
function leafOK(L, attach, extra) {
  const P = leafPts(L);
  for (const q of P) {
    if (isOut(q[0], q[1])) return false;
    if (hypot(q[0] - attach[0], q[1] - attach[1]) < 12) { if (dS(q[0], q[1]) < GAP_L) return false; }
    else if (dA(q[0], q[1]) < GAP_L) return false;
    if (extra && !extra(q)) return false;
  }
  return P;
}
let leafColorSrc = null;
function nearestLeafColors(x, y) {
  if (!leafColorSrc) leafColorSrc = T.leaves.map((l, i) => ({ c: l.c, g: l.g, f: l.f })).filter(l => l.g);
  let best = null, bd = 1e18;
  for (const l of leafColorSrc) { const d = (l.c[0] - x) ** 2 + (l.c[1] - y) ** 2; if (d < bd) { bd = d; best = l; } }
  return best ? [best.g[4], best.g[5]] : null;
}
function nearestCircleColors(x, y) {
  let best = T.circles[0], bd = 1e18;
  for (const c of T.circles) { const d = (c.x - x) ** 2 + (c.y - y) ** 2; if (d < bd) { bd = d; best = c; } }
  return { f: best.f, s: best.s };
}

/* ---------------- state ---------------- */
let state = { names: {}, plaques: ['', '', '', ''], groups: [], nextGid: 1 };
const removed = new Set();       // leaf codes currently removed
const G = new Map();             // gid → { g, els }
const undoS = [], redoS = [];
function save() { try { localStorage.setItem(STORE, JSON.stringify({ v: 1, ...state })); } catch (e) { } }
function load() { try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && s.v === 1) return s; } catch (e) { } return null; }

const circCode = (gid, k) => 100000 + gid * 16 + k;
const leafCode = (gid, k) => 200000 + gid * 16 + k;
const groupOfCode = c => c >= 200000 ? ((c - 200000) / 16) | 0 : c >= 100000 ? ((c - 100000) / 16) | 0 : 0;
function circleData(id) {
  if (id[0] === 'o') { const c = T.circles[+id.slice(1)]; return { x: c.x, y: c.y, r: c.r, f: c.f, s: c.s, added: false }; }
  const [g, k] = id.slice(1).split('_').map(Number), gg = G.get(g); if (!gg) return null;
  const c = gg.g.circles[k]; return { x: c.x, y: c.y, r: R, f: c.f, s: c.s, added: true, gid: g };
}

/* ---------------- rendering added things ---------------- */
function twigEl(tw, parent) {
  const id = ++uid, t0 = bezT(tw, 0), ex = [tw.p[0] - t0[0] * tw.ext, tw.p[1] - t0[1] * tw.ext];
  const re = [tw.p[0] + t0[0] * Math.min(7, tw.L * .2), tw.p[1] + t0[1] * Math.min(7, tw.L * .2)];
  const gf = el('linearGradient', { id: 'tf' + id, gradientUnits: 'userSpaceOnUse', x1: ex[0], y1: ex[1], x2: tw.p[0] - t0[0] * 1.5, y2: tw.p[1] - t0[1] * 1.5 }, ddefs);
  el('stop', { 'stop-color': TWIG, 'stop-opacity': 0 }, gf); el('stop', { offset: 1, 'stop-color': TWIG }, gf);
  const gr = el('linearGradient', { id: 'tr' + id, gradientUnits: 'userSpaceOnUse', x1: tw.p[0], y1: tw.p[1], x2: re[0], y2: re[1] }, ddefs);
  el('stop', { 'stop-color': RIM, 'stop-opacity': 0 }, gr); el('stop', { offset: 1, 'stop-color': RIM, 'stop-opacity': 1 }, gr);
  const g = el('g', {}, parent);
  const fill = el('path', { fill: `url(#tf${id})` }, g);
  const hi = el('path', { fill: 'none', stroke: HI, 'stroke-opacity': .28, 'stroke-width': f1(tw.w1 * .8), 'stroke-linecap': 'round' }, g);
  const rim = el('path', { fill: 'none', stroke: `url(#tr${id})`, 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, g);
  const set = t => { if (t <= 0.001) { fill.setAttribute('d', ''); rim.setAttribute('d', ''); hi.setAttribute('d', ''); return; } fill.setAttribute('d', twigD(tw, t)); rim.setAttribute('d', rimD(tw, t)); hi.setAttribute('d', hiD(tw, t)); };
  set(1);
  return { g, set, defs: [gf, gr] };
}
function leafEl(L, parent, opacity) {
  const t = TPL[L.tp], id = ++uid, defs = [];
  let fill = t.fill;
  if (t.grad) {
    const gd = el('linearGradient', { id: 'lg' + id, gradientUnits: 'userSpaceOnUse', x1: t.grad[0], y1: t.grad[1], x2: t.grad[2], y2: t.grad[3] }, ddefs);
    el('stop', { 'stop-color': L.c0 || t.grad[4] }, gd); el('stop', { offset: 1, 'stop-color': L.c1 || t.grad[5] }, gd);
    fill = `url(#lg${id})`; defs.push(gd);
  }
  const g = el('g', { transform: `translate(${f1(L.x)} ${f1(L.y)}) rotate(${f1(L.a * 180 / Math.PI)}) scale(${L.sc.toFixed(3)})` }, parent);
  if (opacity != null) g.setAttribute('opacity', opacity);
  const p = el('path', { class: 'lf-in', d: t.d, fill }, g);
  return { g, p, defs };
}
function nodeEl(c, id, parent) {
  const g = el('g', { class: 'node', 'data-id': id, transform: `translate(${f1(c.x)} ${f1(c.y)})` }, parent);
  const inn = el('g', { class: 'in' }, g);
  el('circle', { r: R, fill: c.f, stroke: c.s, 'stroke-width': 3.4 }, inn);
  el('text', { class: 'nm', fill: c.s }, inn);
  return g;
}
function leafDraw(L) { const t = TPL[L.tp]; return c => { c.save(); c.translate(L.x, L.y); c.rotate(L.a); c.scale(L.sc, L.sc); c.fill(t.p2d); c.restore(); }; }

/* animations */
const ease = t => 1 - Math.pow(1 - t, 3);
function tween(dur, delay, fn, done) {
  dur *= DUR; delay *= DUR; const t0 = performance.now() + delay;
  const step = now => { const t = clamp((now - t0) / dur, 0, 1); if (now >= t0) fn(t); if (t < 1) requestAnimationFrame(step); else done && done(); };
  requestAnimationFrame(step);
}
function popNode(g, delay) {
  g.querySelector('.in').animate([{ transform: 'scale(0)' }, { transform: 'scale(1.14)', offset: .62 }, { transform: 'scale(1)' }],
    { duration: 560 * DUR, delay: delay * DUR, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
}
function ripple(x, y, color, delay) {
  if (REDUCED) return;
  setTimeout(() => {
    const g = el('g', { transform: `translate(${x} ${y})` }, fxb);
    const ring = el('circle', { r: R, fill: 'none', stroke: color, 'stroke-width': 2.5, class: 'lf-in' }, g);
    ring.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(2.1)', opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' });
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + Math.random() * .4, d = 38 + Math.random() * 26;
      const dot = el('circle', { r: 2.2 + Math.random() * 2, fill: i % 3 ? color : '#ffffff', stroke: i % 3 ? 'none' : color, 'stroke-width': 1 }, g);
      dot.animate([{ transform: `translate(${Math.cos(a) * R}px,${Math.sin(a) * R}px) scale(1)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * (R + d)}px,${Math.sin(a) * (R + d)}px) scale(.3)`, opacity: 0 }],
        { duration: 650 + Math.random() * 250, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
    }
    setTimeout(() => g.remove(), 1000);
  }, delay);
}
function growLeaf(p, delay) {
  p.animate([{ transform: 'scale(.04) rotate(-28deg)' }, { transform: 'scale(1.08) rotate(5deg)', offset: .68 }, { transform: 'scale(1) rotate(0deg)' }],
    { duration: 620 * DUR, delay: delay * DUR, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'backwards' });
}
function tinted(node) {
  const c = node.cloneNode(true); c.removeAttribute('style'); c.removeAttribute('opacity');
  [c, ...c.querySelectorAll('path')].forEach(p => { if (p.tagName === 'path') { p.setAttribute('fill', '#f2c14e'); p.removeAttribute('style'); } });
  return c;
}
function fallLeaf(leafEl) {
  const g = el('g', {}, fx), a = leafEl.cloneNode(true), b = tinted(leafEl);
  a.removeAttribute('style'); b.style.opacity = 0; g.append(a, b);
  leafEl.style.display = 'none';
  if (REDUCED) { g.remove(); return; }
  g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
  b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, fill: 'forwards', easing: 'ease-out' });
  const an = g.animate([
    { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 },
    { transform: 'translate(-16px,46px) rotate(-28deg)', opacity: 1, offset: .45 },
    { transform: 'translate(12px,120px) rotate(32deg)', opacity: 0 }
  ], { duration: 1200, delay: 300, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
  an.onfinish = () => g.remove();
}

/* apply / unapply a group of added things */
function removeLeafCode(code, anim) {
  const info = leafInfo.get(code); if (!info || removed.has(code)) return;
  removed.add(code); stamp(info.draw, info.bb, solid, code, true);
  if (anim) fallLeaf(info.el); else info.el.style.display = 'none';
}
function restoreLeafCode(code, anim) {
  const info = leafInfo.get(code); if (!info || !removed.has(code)) return;
  removed.delete(code); stamp(info.draw, info.bb, solid, code);
  info.el.style.display = '';
  info.el.style.transformBox = 'fill-box'; info.el.style.transformOrigin = 'center';
  if (anim) info.el.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }],
    { duration: 420 * DUR, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = null;
}
function applyGroup(g, anim) {
  const E = { twigs: [], leaves: [], nodes: [], defs: [] };
  G.set(g.id, { g, els: E });
  for (const code of g.remove) removeLeafCode(code, anim);
  const base = g.kind === 'swap' ? 480 : 0;
  g.twigs.forEach((tw, k) => {
    const t = twigEl(tw, nwood); E.twigs.push(t); E.defs.push(...t.defs);
    stamp(c => c.fill(new Path2D(twigD(tw, 1))), ptsBBox([tw.p, tw.k, tw.q]).map((v, i) => v + (i < 2 ? -12 : 12)), woodG, 10 + g.id);
    if (anim) { t.set(0); const dur = tw.stem ? 200 : 720; tween(dur, base + (tw.stem ? (g.kind === 'leaf' ? 0 : 300) : 0), u => t.set(ease(u))); }
  });
  g.leaves.forEach((L, k) => {
    const l = leafEl(L, nleaves); E.leaves.push(l); E.defs.push(...l.defs);
    const code = leafCode(g.id, k), draw = leafDraw(L), P = leafPts(L), bb = ptsBBox(P);
    const tip = [L.x + Math.cos(L.a) * TPL[L.tp].len * L.sc, L.y + Math.sin(L.a) * TPL[L.tp].len * L.sc];
    leafInfo.set(code, { el: l.g, draw, bb, b: [L.x, L.y], t: tip, bw: 1, edge: false });
    stamp(draw, bb, solid, code);
    if (anim) growLeaf(l.p, g.kind === 'leaf' ? 150 : 200 + (L.s || .5) * 720);
  });
  g.circles.forEach((c, k) => {
    const id = `n${g.id}_${k}`, n = nodeEl(c, id, nodesG); nodeEls[id] = n; E.nodes.push(n);
    stamp(x => { x.beginPath(); x.arc(c.x, c.y, RO, 0, 7); x.fill(); }, [c.x - 26, c.y - 26, c.x + 26, c.y + 26], solid, circCode(g.id, k));
    if (anim) { const d = g.kind === 'branch' ? 640 : base; popNode(n, d); ripple(c.x, c.y, c.s === '#430700' || c.s === '#351100' ? '#e8913f' : '#4f9a2a', d * DUR + 120); }
    renderName(id);
  });
  gridDirty = true;
}
function unapplyGroup(g, anim) {
  const rec = G.get(g.id); if (!rec) return;
  const E = rec.els;
  const kill = () => { E.twigs.forEach(t => t.g.remove()); E.leaves.forEach(l => l.g.remove()); E.nodes.forEach(n => n.remove()); E.defs.forEach(d => d.remove()); };
  g.twigs.forEach(tw => stamp(c => c.fill(new Path2D(twigD(tw, 1))), ptsBBox([tw.p, tw.k, tw.q]).map((v, i) => v + (i < 2 ? -14 : 14)), woodG, 10 + g.id, true));
  g.leaves.forEach((L, k) => { const code = leafCode(g.id, k), info = leafInfo.get(code); if (info) { stamp(info.draw, info.bb, solid, code, true); leafInfo.delete(code); removed.delete(code); } });
  g.circles.forEach((c, k) => { stamp(x => { x.beginPath(); x.arc(c.x, c.y, RO + 1, 0, 7); x.fill(); }, [c.x - 27, c.y - 27, c.x + 27, c.y + 27], solid, circCode(g.id, k), true); delete nodeEls[`n${g.id}_${k}`]; });
  if (anim && !REDUCED) {
    E.nodes.forEach(n => n.querySelector('.in').animate([{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }));
    E.leaves.forEach(l => l.p.animate([{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 280, easing: 'ease-in', fill: 'forwards' }));
    E.twigs.forEach(t => tween(320, 120, u => t.set(1 - ease(u))));
    setTimeout(kill, 480);
  } else kill();
  for (const code of g.remove) restoreLeafCode(code, anim);
  G.delete(g.id);
  gridDirty = true;
}

/* ---------------- proposals (where new things can go) ---------------- */
const ALLOWED_BB = ptsBBox(T.allowed);
function proposePerson() {
  const C = [];
  // a) on an existing branch
  const gx0 = (ALLOWED_BB[0] * S) | 0, gx1 = (ALLOWED_BB[2] * S) | 0, gy0 = (ALLOWED_BB[1] * S) | 0, gy1 = (ALLOWED_BB[3] * S) | 0;
  for (let gy = gy0; gy < gy1; gy += 2) for (let gx = gx0; gx < gx1; gx += 2) {
    const i = gy * GW + gx;
    if (!woodG[i] || out[i] || FI[i] < 1.5 || FI[i] / S > 10.5) continue;
    const ds = FS[i] / S; if (ds < NEED_C) continue;
    const x = (gx + .5) / S, y = (gy + .5) / S, v = woodG[i];
    C.push({ kind: 'person', x, y, score: 10 + FI[i], parent: v >= 10 ? v - 10 : 0 });
  }
  // b) an inner leaf becomes a circle (the leaf falls, the circle grows on its twig)
  for (const [code, L] of leafInfo) {
    if (removed.has(code) || L.edge || L.bw > 7) continue;
    const ux = L.t[0] - L.b[0], uy = L.t[1] - L.b[1], m = hypot(ux, uy); if (m < 10) continue;
    for (const off of [R - 6, R - 2, R + 2]) {
      const cx = L.b[0] + ux / m * off, cy = L.b[1] + uy / m * off;
      if (discClear(cx, cy, NEED_C, code)) {
        C.push({ kind: 'swap', x: cx, y: cy, score: 5 - off / 40, code, b: L.b, u: [ux / m, uy / m], off, parent: groupOfCode(code) });
        break;
      }
    }
  }
  C.sort((a, b) => b.score - a.score);
  const pick = [];
  for (const c of C) {
    if (pick.some(p => hypot(p.x - c.x, p.y - c.y) < 2 * RO + GAP_C)) continue;
    pick.push(c); if (pick.length > 160) break;
  }
  return pick.map(c => {
    const col = nearestCircleColors(c.x, c.y);
    if (c.kind === 'person') return { kind: 'person', anchor: [c.x, c.y], parent: c.parent, twigs: [], leaves: [], remove: [], circles: [{ x: c.x, y: c.y, ...col }] };
    const twigs = [];
    if (c.off - RO > -4) {
      const p = [c.b[0] - c.u[0] * 3, c.b[1] - c.u[1] * 3], tw = mkTwig(p, [c.x, c.y], 3.4, 3.2, 0, 2, hash(c.x, c.y) * 6);
      tw.stem = true; twigs.push(tw);
    }
    return { kind: 'swap', anchor: [c.x, c.y], parent: c.parent, twigs, leaves: [], remove: [c.code], circles: [{ x: c.x, y: c.y, ...col }] };
  });
}
function discClear(cx, cy, rad, ignore) {
  const gr = Math.ceil(rad * S), gcx = cx * S, gcy = cy * S, r2 = (rad * S) ** 2;
  for (let gy = Math.floor(gcy - gr); gy <= gcy + gr; gy++) for (let gx = Math.floor(gcx - gr); gx <= gcx + gr; gx++) {
    if ((gx + .5 - gcx) ** 2 + (gy + .5 - gcy) ** 2 > r2) continue;
    if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return false;
    const i = gy * GW + gx; if (out[i]) return false;
    const v = solid[i]; if (v !== 0 && v !== ignore) return false;
  }
  return true;
}
function nearEdges(cx, cy, rad, fn) {
  const gcx = cx * S, gcy = cy * S, gr = rad * S;
  const bx0 = Math.max(0, ((gcx - gr) / BK) | 0), bx1 = Math.min(BW - 1, ((gcx + gr) / BK) | 0);
  const by0 = Math.max(0, ((gcy - gr) / BK) | 0), by1 = Math.min(BH - 1, ((gcy + gr) / BK) | 0);
  for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) for (const i of buckets[by * BW + bx]) fn(i);
}
function proposeBranch() {
  const C = [];
  const gx0 = (ALLOWED_BB[0] * S) | 0, gx1 = (ALLOWED_BB[2] * S) | 0, gy0 = (ALLOWED_BB[1] * S) | 0, gy1 = (ALLOWED_BB[3] * S) | 0;
  for (let gy = gy0; gy < gy1; gy += 2) for (let gx = gx0; gx < gx1; gx += 2) {
    const i = gy * GW + gx; if (out[i] || FA[i] / S < NEED_C + 1) continue;
    C.push({ x: (gx + .5) / S, y: (gy + .5) / S, d: FA[i] });
  }
  C.sort((a, b) => b.d - a.d);
  const res = [];
  for (const c of C) {
    if (res.some(r => hypot(r.anchor[0] - c.x, r.anchor[1] - c.y) < 2 * RO + GAP_C + 4)) continue;
    let best = null, bc = 1e9, cnt = 0;
    nearEdges(c.x, c.y, 200, i => {
      if ((cnt++ & 1)) return;
      const px = (i % GW + .5) / S, py = (((i / GW) | 0) + .5) / S, L = hypot(c.x - px, c.y - py);
      if (L < RO + 18 || L > 200) return;
      const n = woodNormal(i); if (!n) return;
      const dx = (c.x - px) / L, dy = (c.y - py) / L, dot = dx * n[0] + dy * n[1];
      if (dot < .35) return;
      const mx = (c.x + px) / 2, my = (c.y + py) / 2; if (dA(mx, my) < TW1 + GAP_T) return;
      const cost0 = L + 70 * Math.max(0, dy) + 40 * (1 - dot);
      if (cost0 - 30 > bc) return;
      const p = [px + n[0] * .5, py + n[1] * .5];
      for (const bend of [.12, -.12, 0]) {
        const tw = mkTwig(p, [c.x, c.y], TW0, TW1, bend, 5, hash(px, py) * 6);
        if (!twigOK(tw, [c.x, c.y])) continue;
        // circles of other proposals must stay clear of this twig
        const cost = cost0 - (bend ? 30 : 0);
        if (cost < bc) { bc = cost; best = tw; }
        break;
      }
    });
    if (!best) continue;
    if (res.some(r => twigHitsCircle(best, r.anchor) || twigHitsCircle(r.twigs[0], [c.x, c.y]))) continue;
    const v = woodG[gi(best.p[0] - (best.q[0] - best.p[0]) / best.L * 2, best.p[1] - (best.q[1] - best.p[1]) / best.L * 2)] || 0;
    const col = nearestCircleColors(c.x, c.y);
    const leaves = twigLeaves(best, [c.x, c.y]);
    res.push({ kind: 'branch', anchor: [c.x, c.y], parent: v >= 10 ? v - 10 : 0, twigs: [best], leaves, remove: [], circles: [{ x: c.x, y: c.y, ...col }] });
    if (res.length >= 40) break;
  }
  return res;
}
function twigHitsCircle(tw, c) {
  const n = Math.ceil(tw.L / 4);
  for (let i = 0; i <= n; i++) { const q = bez(tw, i / n); if (hypot(q[0] - c[0], q[1] - c[1]) < RO + hwAt(tw, i / n) + GAP_C) return true; }
  return false;
}
function twigLeaves(tw, cc) {
  const out_ = [], placed = [];
  const centre = []; for (let i = 0; i <= 24; i++) centre.push([bez(tw, i / 24), hwAt(tw, i / 24)]);
  for (const s of [.55, .32, .75]) for (const side of [1, -1]) {
    if (out_.length >= 2) break;
    if (out_.some(l => l.s === s)) continue;
    const q = bez(tw, s), t = bezT(tw, s), nx = -t[1] * side, ny = t[0] * side, h = hwAt(tw, s);
    const a = [q[0] + nx * (h - .5), q[1] + ny * (h - .5)];
    const ang = Math.atan2(t[1], t[0]) + side * .9;
    const tp = Math.floor(hash(a[0], a[1] + s) * TPL.length), sc = .86 + hash(a[1], a[0]) * .1;
    const L = { x: a[0], y: a[1], a: ang, sc, tp, s };
    const P = leafOK(L, a, p => {
      if (hypot(p[0] - cc[0], p[1] - cc[1]) < RO + GAP_L) return false;
      if (hypot(p[0] - a[0], p[1] - a[1]) > 9) for (const [c, hw] of centre) if (hypot(p[0] - c[0], p[1] - c[1]) < hw + GAP_L) return false;
      for (const Q of placed) for (const r of Q) if (hypot(p[0] - r[0], p[1] - r[1]) < GAP_L + 1) return false;
      return true;
    });
    if (!P) continue;
    const col = nearestLeafColors(a[0], a[1]); if (col) { L.c0 = col[0]; L.c1 = col[1]; }
    out_.push(L); placed.push(P);
  }
  return out_;
}
function proposeLeaf() {
  const C = [], CX = 808, CY = 1500;
  for (let e = 0; e < edges.length; e += 3) {
    const i = edges[e], n = woodNormal(i); if (!n) continue;
    const px = (i % GW + .5) / S + n[0], py = (((i / GW) | 0) + .5) / S + n[1];
    if (dA(px + n[0] * 22, py + n[1] * 22) < 6) continue;
    const rx_ = px - CX, ry_ = py - CY, rm = hypot(rx_, ry_) || 1;
    const base = Math.atan2(n[1], n[0]);
    const tp = Math.floor(hash(px, py) * TPL.length), sc = .86 + hash(py, px) * .12;
    let best = null, bs = -1e9;
    for (const off of [0, .45, -.45, .85, -.85]) {
      const a = base + off, dx = Math.cos(a), dy = Math.sin(a);
      let score = (dx * rx_ + dy * ry_) / rm - Math.abs(off) * .15 - (dy > .55 ? .6 : 0);
      if (score <= bs) continue;
      const b = [px + dx * 4, py + dy * 4];
      const L = { x: b[0], y: b[1], a, sc, tp };
      const P = leafOK(L, [px, py]); if (!P) continue;
      best = { L, P, p: [px, py] }; bs = score;
    }
    if (best) C.push({ ...best, score: bs });
  }
  C.sort((a, b) => b.score - a.score);
  const taken = new Uint8Array(N), res = [];
  const mark = P => { for (const [x, y] of P) { const gx = (x * S) | 0, gy = (y * S) | 0; for (let yy = gy - 3; yy <= gy + 3; yy++) for (let xx = gx - 3; xx <= gx + 3; xx++) if (xx >= 0 && yy >= 0 && xx < GW && yy < GH) taken[yy * GW + xx] = 1; } };
  for (const c of C) {
    if (c.P.some(([x, y]) => taken[gi(x, y)])) continue;
    mark(c.P);
    const col = nearestLeafColors(c.L.x, c.L.y); if (col) { c.L.c0 = col[0]; c.L.c1 = col[1]; }
    const stem = mkTwig([c.p[0] - Math.cos(c.L.a) * 1.5, c.p[1] - Math.sin(c.L.a) * 1.5], [c.L.x + Math.cos(c.L.a) * 2, c.L.y + Math.sin(c.L.a) * 2], 2, 1.5, 0, 2, 1);
    stem.stem = true;
    const v = woodG[gi(c.p[0] - Math.cos(c.L.a) * 3, c.p[1] - Math.sin(c.L.a) * 3)] || 0;
    const P = c.P, cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length;
    res.push({ kind: 'leaf', anchor: [cx, cy], parent: v >= 10 ? v - 10 : 0, twigs: [stem], leaves: [{ ...c.L, st: 0 }], remove: [], circles: [] });
    if (res.length >= 140) break;
  }
  return res;
}

/* ---------------- ghosts & previews ---------------- */
let mode = 'name', props = [], computing = false;
function clearGhosts() { ghostsG.textContent = ''; clearPreview(); }
function drawGhosts() {
  clearGhosts();
  props.forEach((p, i) => {
    const g = el('g', { class: 'ghost' + (p.kind === 'swap' ? ' swap' : ''), 'data-k': i, transform: `translate(${f1(p.anchor[0])} ${f1(p.anchor[1])})` }, ghostsG);
    const gi_ = el('g', { class: 'gi' }, g);
    gi_.style.animationDelay = (-(i * 137) % 2200) + 'ms';
    if (p.kind === 'leaf') el('circle', { class: 'gd', r: dotR(), 'stroke-width': 2 }, gi_);
    else { el('circle', { class: 'gr', r: R }, gi_); el('path', { class: 'gp', d: 'M-7 0H7M0 -7V7' }, gi_); }
  });
  updateHint();
}
const dotR = () => clamp(5.5 / view.k, 5, 16);
function updateGhostScale() { const r = dotR(); ghostsG.querySelectorAll('.gd').forEach(c => c.setAttribute('r', r)); }
let pvKey = -1;
function clearPreview() { fx.querySelectorAll('.pv').forEach(n => n.remove()); pvKey = -1; }
function showPreview(i) {
  if (pvKey === i) return; clearPreview(); pvKey = i;
  const p = props[i]; if (!p) return;
  const g = el('g', { class: 'pv' }, fx);
  for (const code of p.remove) { const info = leafInfo.get(code); if (info) g.appendChild(tinted(info.el)); }
  for (const tw of p.twigs) el('path', { d: twigD(tw, 1), fill: TWIG }, g);
  for (const L of p.leaves) leafEl(L, g);
  for (const c of p.circles) el('circle', { cx: c.x, cy: c.y, r: R, fill: c.f, stroke: c.s, 'stroke-width': 3.4 }, g);
  fx.appendChild(g);
}

function setMode(m) {
  mode = m; clearTimeout(autoPopT); closePop();
  document.querySelectorAll('#dock [data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  document.body.className = 'm-' + m;
  props = []; clearGhosts();
  if (m !== 'name') recompute(); else updateHint();
}
let rcT = 0;
function recompute() {
  if (mode === 'name') { fieldsLater(); updateHint(); return; }
  computing = true; updateHint(); clearTimeout(rcT);
  rcT = setTimeout(() => requestAnimationFrame(() => setTimeout(() => {
    fields();
    props = mode === 'person' ? proposePerson() : mode === 'branch' ? proposeBranch() : proposeLeaf();
    computing = false; drawGhosts();
  }, 0)), 60);
}
let flT = 0;
function fieldsLater() { clearTimeout(flT); flT = setTimeout(() => { fields(); }, 400); }

/* ---------------- hint / toast ---------------- */
const hint = $('#hint'), toastEl = $('#toast');
hint.classList.add('glass'); toastEl.classList.add('glass');
function updateHint() {
  if (mode === 'name') hint.innerHTML = tr('hint_name');
  else if (computing) hint.innerHTML = `<span class="dotty"></span>${tr('computing')}`;
  else hint.innerHTML = props.length ? tr('hint_' + mode).replace('{n}', props.length.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en')) : tr('hint_full');
}
let toT = 0;
function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toT); toT = setTimeout(() => toastEl.hidden = true, 2200); }

/* ---------------- commit / undo ---------------- */
let autoPopT = 0;
function commit(i) {
  const p = props[i]; if (!p) return;
  clearPreview();
  const g = { id: state.nextGid++, kind: p.kind, parent: p.parent, twigs: p.twigs, leaves: p.leaves, remove: p.remove, circles: p.circles };
  state.groups.push(g); applyGroup(g, true);
  undoS.push({ type: 'add', g }); redoS.length = 0; syncUndo(); save();
  // remove the used ghost right away, then search again
  props = []; clearGhosts(); recompute();
  if (g.circles.length) {
    const id = `n${g.id}_0`, delay = (g.kind === 'branch' ? 900 : g.kind === 'swap' ? 800 : 450) * DUR;
    clearTimeout(autoPopT); autoPopT = setTimeout(() => { if (nodeEls[id] && !gest) openPop({ kind: 'node', id }); }, delay);
  }
}
function dependents(gid) {
  const list = [], walk = id => { for (const g of state.groups) if (g.parent === id && !list.includes(g)) { walk(g.id); list.push(g); } };
  walk(gid); return list;
}
function removeGroup(gid) {
  const g = state.groups.find(x => x.id === gid); if (!g) return;
  const list = [...dependents(gid), g];
  for (const x of list) unapplyGroup(x, true);
  state.groups = state.groups.filter(x => !list.includes(x));
  undoS.push({ type: 'remove', gs: list }); redoS.length = 0; syncUndo(); save(); recompute();
}
function doUndo() {
  const a = undoS.pop(); if (!a) return; closePop();
  if (a.type === 'add') { const list = [...dependents(a.g.id), a.g]; list.forEach(x => unapplyGroup(x, true)); state.groups = state.groups.filter(x => !list.includes(x)); a.gs = list; }
  else if (a.type === 'remove') { [...a.gs].reverse().forEach(x => { state.groups.push(x); applyGroup(x, true); }); }
  else if (a.type === 'name') setName(a.id, a.from, true);
  else if (a.type === 'color') setColor(a.id, a.from, true);
  else if (a.type === 'plaque') setPlaque(a.i, a.from, true);
  redoS.push(a); syncUndo(); save(); recompute();
}
function doRedo() {
  const a = redoS.pop(); if (!a) return; closePop();
  if (a.type === 'add') { (a.gs ? [...a.gs].reverse() : [a.g]).forEach(x => { state.groups.push(x); applyGroup(x, true); }); }
  else if (a.type === 'remove') { a.gs.forEach(x => unapplyGroup(x, true)); state.groups = state.groups.filter(x => !a.gs.includes(x)); }
  else if (a.type === 'name') setName(a.id, a.to, true);
  else if (a.type === 'color') setColor(a.id, a.to, true);
  else if (a.type === 'plaque') setPlaque(a.i, a.to, true);
  undoS.push(a); syncUndo(); save(); recompute();
}
function syncUndo() { $('#undo').disabled = !undoS.length; $('#redo').disabled = !redoS.length; }

/* ---------------- names ---------------- */
function fitText(t, str, maxW, base) {
  while (t.firstChild) t.firstChild.remove();
  if (!str) return;
  t.setAttribute('font-size', base); t.textContent = str;
  const w = t.getComputedTextLength() || str.length * base * .45;
  let fs = w > maxW ? base * maxW / w : base;
  const words = str.trim().split(/\s+/);
  if (fs < base * .62 && words.length > 1) {
    const a = words[0], b = words.slice(1).join(' ');
    t.textContent = a; const wa = t.getComputedTextLength() || a.length * base * .45;
    t.textContent = b; const wb = t.getComputedTextLength() || b.length * base * .45;
    t.textContent = '';
    fs = Math.min(base * .9, base * maxW * .86 / Math.max(wa, wb));
    const x = t.getAttribute('x') || 0, y = +(t.getAttribute('y') || 0);
    el('tspan', { x, y: f1(y - fs * .5), 'dominant-baseline': 'central' }, t).textContent = a;
    el('tspan', { x, y: f1(y + fs * .55), 'dominant-baseline': 'central' }, t).textContent = b;
  }
  t.setAttribute('font-size', f1(Math.max(fs, 5)));
}
function renderName(id) {
  const n = nodeEls[id]; if (!n) return;
  const nm = state.names[id] || '';
  fitText(n.querySelector('.nm'), nm, 2 * R - 9, AR.test(nm) ? 19 : 16);
}
function renderPlaque(i) {
  const g = document.querySelector(`.plq[data-p="${i}"]`), p = T.plaques[i];
  const [t, e] = g.querySelectorAll('text');
  fitText(t, state.plaques[i] || '', p.w - 36, p.h * .66);
  e.textContent = state.plaques[i] ? '' : tr('plq_empty');
}
function setName(id, v, silent) {
  const from = state.names[id] || ''; v = (v || '').trim();
  if (v) state.names[id] = v; else delete state.names[id];
  renderName(id);
  if (!silent && from !== v) { undoS.push({ type: 'name', id, from, to: v }); redoS.length = 0; syncUndo(); }
  save();
}
function setPlaque(i, v, silent) {
  const from = state.plaques[i] || ''; v = (v || '').trim(); state.plaques[i] = v; renderPlaque(i);
  if (!silent && from !== v) { undoS.push({ type: 'plaque', i, from, to: v }); redoS.length = 0; syncUndo(); }
  save();
}
function setColor(id, col, silent) {
  const d = circleData(id); if (!d || !d.added) return;
  const [g, k] = id.slice(1).split('_').map(Number), c = G.get(g).g.circles[k];
  const from = { f: c.f, s: c.s }; c.f = col.f; c.s = col.s;
  const n = nodeEls[id]; n.querySelector('circle').setAttribute('fill', col.f); n.querySelector('circle').setAttribute('stroke', col.s); n.querySelector('.nm').setAttribute('fill', col.s);
  if (!silent && from.f !== col.f) { undoS.push({ type: 'color', id, from, to: { ...col } }); redoS.length = 0; syncUndo(); }
  save();
}
function refitAll() { Object.keys(nodeEls).forEach(renderName); T.plaques.forEach((_, i) => renderPlaque(i)); }

/* ---------------- popover editor ---------------- */
const pop = $('#pop'), popIn = $('#popIn'), popSw = $('#popSw');
pop.classList.add('glass');
let popCtx = null;
function openPop(ctx) {
  popCtx = ctx; hideTip();
  let rect, val;
  if (ctx.kind === 'node') {
    const d = circleData(ctx.id); if (!d) return;
    $('#popTitle').textContent = tr('pop_node'); popIn.placeholder = tr('ph_name');
    val = state.names[ctx.id] || ''; rect = nodeEls[ctx.id].querySelector('circle').getBoundingClientRect();
    popSw.textContent = '';
    if (d.added) FAM.forEach(c => {
      const b = document.createElement('button'); b.style.background = c.f; b.style.borderColor = c.s;
      b.setAttribute('aria-pressed', c.f === circleData(ctx.id).f); b.setAttribute('aria-label', c.f);
      b.onclick = () => { setColor(ctx.id, c); popSw.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
      popSw.appendChild(b);
    });
    $('#popRm').hidden = !d.added;
  } else {
    $('#popTitle').textContent = tr('pop_plq'); popIn.placeholder = tr('ph_plq');
    val = state.plaques[ctx.i] || ''; rect = document.querySelector(`.plq[data-p="${ctx.i}"] rect`).getBoundingClientRect();
    popSw.textContent = ''; $('#popRm').hidden = true;
  }
  ctx.orig = val; popIn.value = val;
  $('#popOk').textContent = tr('ok'); $('#popClr').textContent = tr('clr'); $('#popRm').textContent = tr('rm');
  pop.hidden = false;
  const pw = pop.offsetWidth, ph = pop.offsetHeight, cx = rect.left + rect.width / 2;
  let top = rect.top - ph - 14; if (top < 10) top = rect.bottom + 14;
  if (top + ph > innerHeight - 10) top = Math.max(10, innerHeight - ph - 110);
  pop.style.left = clamp(cx - pw / 2, 10, innerWidth - pw - 10) + 'px'; pop.style.top = top + 'px';
  setTimeout(() => { popIn.focus(); popIn.select(); }, 30);
}
function livePreview() {
  if (!popCtx) return;
  if (popCtx.kind === 'node') { const n = nodeEls[popCtx.id], v = popIn.value.trim(); if (n) fitText(n.querySelector('.nm'), v, 2 * R - 9, AR.test(v) ? 19 : 16); }
  else { const g = document.querySelector(`.plq[data-p="${popCtx.i}"]`), p = T.plaques[popCtx.i]; fitText(g.querySelector('text'), popIn.value.trim(), p.w - 36, p.h * .66); g.querySelectorAll('text')[1].textContent = popIn.value.trim() ? '' : tr('plq_empty'); }
}
function commitPop() {
  if (!popCtx) return;
  const c = popCtx; popCtx = null; pop.hidden = true;
  if (c.kind === 'node') setName(c.id, popIn.value); else setPlaque(c.i, popIn.value);
}
function closePop() {
  if (!popCtx) { pop.hidden = true; return; }
  const c = popCtx; popCtx = null; pop.hidden = true;
  if (c.kind === 'node') renderName(c.id); else renderPlaque(c.i);
}
popIn.addEventListener('input', livePreview);
popIn.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); commitPop(); } if (e.key === 'Escape') { e.preventDefault(); closePop(); } });
$('#popOk').onclick = commitPop;
$('#popClr').onclick = () => { popIn.value = ''; livePreview(); popIn.focus(); };
$('#popRm').onclick = () => {
  if (!popCtx || popCtx.kind !== 'node') return;
  const d = circleData(popCtx.id); popCtx = null; pop.hidden = true;
  if (d && d.added) removeGroup(d.gid);
};

/* ---------------- tooltip ---------------- */
const tip = $('#tip'); tip.classList.add('glass');
function showTip(text, rect) { tip.textContent = text; tip.hidden = false; tip.style.left = (rect.left + rect.width / 2) + 'px'; tip.style.top = rect.top + 'px'; }
function hideTip() { tip.hidden = true; }
svg.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse' || gest) return;
  const gh = e.target.closest('.ghost');
  if (gh) { showPreview(+gh.dataset.k); if (props[+gh.dataset.k]?.kind === 'swap') showTip(tr('t_swap'), gh.getBoundingClientRect()); return; }
  const n = e.target.closest('.node');
  if (n && !popCtx) { const nm = state.names[n.dataset.id]; showTip(nm || tr('t_edit'), n.querySelector('circle').getBoundingClientRect()); }
});
svg.addEventListener('pointerout', e => {
  const gh = e.target.closest('.ghost'); if (gh && !gh.contains(e.relatedTarget)) clearPreview();
  if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.node,.ghost')) hideTip();
});

/* ---------------- pan / zoom ---------------- */
const view = { k: 1, tx: 0, ty: 0 }; let fitK = 1, liveT = 0;
function applyView(smooth) {
  world.classList.toggle('ease', !!smooth);
  world.style.transform = `translate(${view.tx}px,${view.ty}px) scale(${view.k})`;
  world.classList.add('live'); clearTimeout(liveT);
  liveT = setTimeout(() => { world.classList.remove('live'); updateGhostScale(); }, smooth ? 500 : 220);
}
function fitView(smooth) {
  const vw = innerWidth, vh = innerHeight, top = 64, bot = 128, cw = CB[2] - CB[0], ch = CB[3] - CB[1];
  const k = Math.min((vw - 24) / cw, (vh - top - bot) / ch);
  fitK = k; view.k = k; view.tx = (vw - cw * k) / 2 - CB[0] * k; view.ty = top + ((vh - top - bot) - ch * k) / 2 - CB[1] * k;
  applyView(smooth);
}
function zoomAt(sx, sy, f, smooth) {
  const k2 = clamp(view.k * f, fitK * .7, 4.5), r = k2 / view.k;
  view.tx = sx - (sx - view.tx) * r; view.ty = sy - (sy - view.ty) * r; view.k = k2; applyView(smooth);
}
stage.addEventListener('wheel', e => {
  e.preventDefault(); closePop();
  const mouseWheel = e.deltaMode !== 0 || (Math.abs(e.deltaX) < .5 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 4);
  if ((e.ctrlKey || mouseWheel) && !e.shiftKey)
    zoomAt(e.clientX, e.clientY, Math.exp(-clamp(e.deltaY, -120, 120) * (e.ctrlKey ? .012 : .0022)));
  else { view.tx -= e.deltaX; view.ty -= e.deltaY; applyView(); }
}, { passive: false });
const ptrs = new Map(); let gest = null;
stage.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try { stage.setPointerCapture(e.pointerId); } catch (_) { }
  if (ptrs.size === 1) gest = { type: 'tap', sx: e.clientX, sy: e.clientY, tx: view.tx, ty: view.ty, target: e.target };
  else if (ptrs.size === 2) {
    const [a, b] = [...ptrs.values()];
    gest = { type: 'pinch', d: hypot(a.x - b.x, a.y - b.y), k: view.k, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, tx: view.tx, ty: view.ty };
  }
});
stage.addEventListener('pointermove', e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!gest) return;
  if (gest.type === 'tap' && hypot(e.clientX - gest.sx, e.clientY - gest.sy) > 6) { gest.type = 'pan'; clearTimeout(autoPopT); stage.classList.add('panning'); hideTip(); clearPreview(); }
  if (gest.type === 'pan') { view.tx = gest.tx + e.clientX - gest.sx; view.ty = gest.ty + e.clientY - gest.sy; applyView(); }
  else if (gest.type === 'pinch' && ptrs.size >= 2) {
    const [a, b] = [...ptrs.values()], d = hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const k2 = clamp(gest.k * d / gest.d, fitK * .7, 4.5), r = k2 / gest.k;
    view.k = k2; view.tx = mx - (gest.mx - gest.tx) * r; view.ty = my - (gest.my - gest.ty) * r; applyView();
  }
});
const endPtr = e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  if (gest && gest.type === 'tap' && e.type === 'pointerup') tapAt(gest.target, e.clientX, e.clientY);
  if (ptrs.size === 1) { const [a] = [...ptrs.values()]; gest = { type: 'pan', sx: a.x, sy: a.y, tx: view.tx, ty: view.ty }; }
  else if (!ptrs.size) { gest = null; stage.classList.remove('panning'); }
};
stage.addEventListener('pointerup', endPtr); stage.addEventListener('pointercancel', endPtr);

function tapAt(target, x, y) {
  const gh = target.closest && target.closest('.ghost');
  if (gh) { commit(+gh.dataset.k); return; }
  if (mode !== 'name' && props.length) {
    let best = -1, bd = 46;
    ghostsG.querySelectorAll('.ghost').forEach(g => { const r = g.getBoundingClientRect(), d = hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if (d < bd) { bd = d; best = +g.dataset.k; } });
    if (best >= 0) { commit(best); return; }
  }
  const n = target.closest && target.closest('.node');
  if (n) { openPop({ kind: 'node', id: n.dataset.id }); return; }
  const pq = target.closest && target.closest('.plq');
  if (pq) { openPop({ kind: 'plq', i: +pq.dataset.p }); return; }
  if (popCtx) { commitPop(); return; }
  if (mode !== 'name') toast(props.length ? tr('t_pick') : tr('hint_full'));
}

/* ---------------- toolbar, menu, keys ---------------- */
document.querySelectorAll('#dock [data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode === mode && mode !== 'name' ? 'name' : b.dataset.mode));
$('#undo').onclick = doUndo; $('#redo').onclick = doRedo;
$('#zin').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, 1.5, true);
$('#zout').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.5, true);
$('#zfit').onclick = () => fitView(true);
const menu = $('#menu'); menu.classList.add('glass');
document.querySelectorAll('#dock, #zoom, #menuBtn').forEach(n => n.classList.add('glass'));
$('#menuBtn').onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; resetArm = false; menu.querySelector('[data-act=reset]').textContent = tr('m_reset'); };
document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && e.target !== $('#menuBtn') && !$('#menuBtn').contains(e.target)) menu.hidden = true; });
let resetArm = false;
menu.addEventListener('click', e => {
  const act = e.target.dataset.act; if (!act) return;
  if (act === 'reset') {
    if (!resetArm) { resetArm = true; e.target.textContent = tr('m_reset2'); return; }
    resetArm = false; menu.hidden = true; loadState({ names: {}, plaques: ['', '', '', ''], groups: [], nextGid: 1 }); undoS.length = redoS.length = 0; syncUndo(); save(); recompute(); return;
  }
  menu.hidden = true;
  if (act === 'png') exportPNG();
  if (act === 'json') download(new Blob([JSON.stringify({ v: 1, ...state }, null, 1)], { type: 'application/json' }), 'family-tree.json');
  if (act === 'import') $('#file').click();
  if (act === 'lang') { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(STORE + '.lang', lang); } catch (_) { } applyLang(); }
});
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const s = JSON.parse(await f.text()); if (!s || s.v !== 1 || !Array.isArray(s.groups)) throw 0; loadState(s); undoS.length = redoS.length = 0; syncUndo(); save(); recompute(); }
  catch (_) { toast(tr('t_bad')); }
};
document.addEventListener('keydown', e => {
  if (e.target === popIn) return;
  const z = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z';
  if (z && !e.shiftKey) { e.preventDefault(); doUndo(); }
  else if ((z && e.shiftKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y')) { e.preventDefault(); doRedo(); }
  else if (e.key === 'Escape') { if (popCtx) closePop(); else if (mode !== 'name') setMode('name'); menu.hidden = true; }
});
addEventListener('resize', () => fitView(false));

function applyLang() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(n => n.textContent = tr(n.dataset.t));
  document.querySelectorAll('[data-tt]').forEach(n => { n.title = tr(n.dataset.tt); n.setAttribute('aria-label', tr(n.dataset.tt)); });
  T.plaques.forEach((_, i) => renderPlaque(i)); updateHint();
}

/* ---------------- load / reset ---------------- */
function loadState(s) {
  closePop();
  [...state.groups].reverse().forEach(g => unapplyGroup(g, false));
  state = { names: s.names || {}, plaques: (s.plaques || []).concat(['', '', '', '']).slice(0, 4), groups: [], nextGid: s.nextGid || 1 };
  for (const g of s.groups || []) {
    g.twigs.forEach(tw => { tw.L = twLen(tw); });
    state.groups.push(g); applyGroup(g, false);
    state.nextGid = Math.max(state.nextGid, g.id + 1);
  }
  refitAll();
}

/* ---------------- export PNG ---------------- */
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
async function exportPNG() {
  toast(tr('t_png'));
  try {
    const texts = [];
    svg.querySelectorAll('text.nm, text.pt:not(.plq-empty)').forEach(t => {
      const m = t.getCTM(), fs = +t.getAttribute('font-size') || 16, fill = t.getAttribute('fill') || '#5b2c0c';
      const spans = t.querySelectorAll('tspan');
      if (spans.length) spans.forEach(sp => texts.push({ s: sp.textContent, x: m.e + (+sp.getAttribute('x') || 0), y: m.f + (+sp.getAttribute('y') || 0), fs, fill }));
      else if (t.textContent) texts.push({ s: t.textContent, x: m.e + (+t.getAttribute('x') || 0), y: m.f + (+t.getAttribute('y') || 0), fs, fill });
    });
    const clone = svg.cloneNode(true);
    clone.querySelector('#ghosts').textContent = ''; clone.querySelector('#fx').textContent = '';
    clone.querySelectorAll('text').forEach(t => t.remove());
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
    const img = new Image(); img.src = url; await img.decode();
    const sc = 1.6, cw = CB[2] - CB[0], ch = CB[3] - CB[1], cv = document.createElement('canvas');
    cv.width = Math.round(cw * sc); cv.height = Math.round(ch * sc);
    const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
    c.setTransform(sc, 0, 0, sc, -CB[0] * sc, -CB[1] * sc); c.drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const t of texts) { c.font = `700 ${t.fs}px Caveat, "Aref Ruqaa", cursive`; c.fillStyle = t.fill; c.fillText(t.s, t.x, t.y); }
    cv.toBlob(b => download(b, 'family-tree.png'), 'image/png');
  } catch (e) { toast('PNG ✕'); }
}

/* ---------------- boot ---------------- */
if (window.claude) menu.querySelectorAll('[data-act=png],[data-act=json]').forEach(b => { b.hidden = true; });
try { const l = localStorage.getItem(STORE + '.lang'); if (l === 'en' || l === 'ar') lang = l; } catch (_) { }
initGrids();
fitView(false);
const saved = load();
if (saved) loadState(saved);
applyLang(); syncUndo(); setMode('name');
refitAll();
document.fonts && document.fonts.ready.then(refitAll);
requestAnimationFrame(() => setTimeout(() => { rasterShade(); fieldsLater(); }, 50));

window.__tree = { stamp, leafInfo, removed, twigD, solid, woodG, GW, GH, get state() { return state; }, props: () => props, setMode, commit, fields, doUndo, doRedo, view, removeGroup, G };
})();
