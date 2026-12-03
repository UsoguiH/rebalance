(() => {
'use strict';

/* ================================================================
   Family tree editor, growing edition
   - tap anywhere: the circle / branch / leaf goes right there
   - if it would touch anything, the whole tree grows just enough:
     wood stretches (×g, so branches lengthen and thicken), leaves grow
     slower (×g^0.62) and circles slower still (×g^0.42), so gaps open
     everywhere while the silhouette keeps its exact shape
   - all geometry is stored in "base" coordinates (the drawing at g=1);
     world position = O + g·(p − O), O = foot of the trunk
   ================================================================ */

const T = window.TREE, W = T.W, H = T.H, NS = 'http://www.w3.org/2000/svg';
const S = 0.5, GW = Math.ceil(W * S), GH = Math.ceil(H * S), N = GW * GH;   // wood grid (half resolution, base coords)
const R = 21.9, RO = R + 1.7;                                                 // circle radius / outer radius (unit)
const TW0 = 5, TW1 = 3.4;                                                     // twig half-widths (unit)
const GAP = 5, GAP_T = 3;                                                     // world clearance between things / for a twig passing by
const OX = 808, OY = 2562, GROUND = 2548;                                     // trunk foot (growth origin)
const AL = 0.62, AC = 0.42;                                                    // leaf / circle growth exponents
const STEP_MAX = 3;                                                           // most one addition may grow the tree
const BASE_BOX = [20, 460, 1600, 2600];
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
    mode_name: 'الأسماء', mode_circle: 'دائرة', mode_branch: 'غصن', mode_leaf: 'ورقة',
    hint_name: 'اضغط على أي دائرة أو لوحة لكتابة اسم',
    hint_circle: 'اضغط أي مكان لإضافة دائرة، والشجرة تكبر لو احتاجت مكان',
    hint_branch: 'اضغط أي مكان لإنبات غصن جديد بأوراقه ودائرة في آخره',
    hint_leaf: 'اضغط أي مكان لإضافة ورقة، أو على دائرة لتطلع منها ورقة',
    add_leaf: 'أضف ورقة', t_leaf_added: 'طلعت ورقة جديدة',
    mode_del: 'حذف', hint_del: 'اضغط على ورقة أو دائرة أو غصن لحذفه مع كل ما عليه',
    t_trunk: 'الجذع ما ينحذف، اختر غصن', t_deleted: 'تم الحذف، تقدر تتراجع',
    size: 'حجم الشجرة', grew: 'كبرت الشجرة {n}٪ لتفسح مكان', fits: 'فيه مكان',
    will_grow: 'الشجرة بتكبر {n}٪', too_far: 'بعيد عن الأغصان، قرّب شوي', crowded: 'المكان هذا مزدحم مرة، جرّب جنبه',
    pop_node: 'اسم الشخص', pop_plq: 'نص اللوحة', ph_name: 'اكتب الاسم', ph_plq: 'مثال: عائلة …',
    ok: 'حفظ', clr: 'مسح', rm: 'حذف',
    undo: 'تراجع', redo: 'إعادة', zoom_in: 'تكبير', zoom_out: 'تصغير', fit: 'عرض الشجرة كاملة', menu: 'القائمة',
    m_png: 'تحميل صورة PNG', m_json: 'حفظ نسخة (JSON)', m_import: 'استيراد نسخة', m_lang: 'English',
    m_reset: 'البدء من جديد', m_reset2: 'اضغط مرة ثانية للتأكيد',
    t_bad: 'الملف غير صالح', t_png: 'جارِ تجهيز الصورة…', t_edit: 'اضغط للتعديل', plq_empty: 'اكتب هنا'
  },
  en: {
    mode_name: 'Names', mode_circle: 'Circle', mode_branch: 'Branch', mode_leaf: 'Leaf',
    hint_name: 'Tap any circle or plaque to write a name',
    hint_circle: 'Tap anywhere to add a circle. The tree grows if it needs room',
    hint_branch: 'Tap anywhere to sprout a branch with leaves and a circle',
    hint_leaf: 'Tap anywhere to add a leaf, or on a circle to grow a leaf out of it',
    add_leaf: 'Add a leaf', t_leaf_added: 'A new leaf grew',
    mode_del: 'Delete', hint_del: 'Tap a leaf, circle or branch to delete it with everything on it',
    t_trunk: 'The trunk can’t be deleted, pick a branch', t_deleted: 'Deleted. Undo brings it back',
    size: 'Tree size', grew: 'The tree grew {n}% to make room', fits: 'Fits here',
    will_grow: 'Tree will grow {n}%', too_far: 'Too far from the branches, come a bit closer', crowded: 'Too crowded right here, try next to it',
    pop_node: 'Name', pop_plq: 'Plaque text', ph_name: 'Write a name', ph_plq: 'e.g. The … family',
    ok: 'Save', clr: 'Clear', rm: 'Delete',
    undo: 'Undo', redo: 'Redo', zoom_in: 'Zoom in', zoom_out: 'Zoom out', fit: 'Show whole tree', menu: 'Menu',
    m_png: 'Download PNG', m_json: 'Save a copy (JSON)', m_import: 'Import a copy', m_lang: 'العربية',
    m_reset: 'Start over', m_reset2: 'Tap again to confirm',
    t_bad: 'That file is not a tree copy', t_png: 'Preparing image…', t_edit: 'Tap to edit', plq_empty: 'Write here'
  }
};
let lang = 'ar';
const tr = k => STR[lang][k] ?? k;
const AR = /[؀-ۿ]/;
const num = n => n.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en');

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
const f3 = v => (Math.round(v * 1000) / 1000).toString();
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sL = g => g ** AL, sC = g => g ** AC;
const sK = (k, g) => k === 'L' ? g ** AL : k === 'C' ? g ** AC : g;
const toW = (p, g) => [OX + g * (p[0] - OX), OY + g * (p[1] - OY)];
const toB = (p, g) => [OX + (p[0] - OX) / g, OY + (p[1] - OY) / g];
const woodM = g => `matrix(${f3(g)} 0 0 ${f3(g)} ${f1(OX * (1 - g))} ${f1(OY * (1 - g))})`;
let uid = 0;
function pathBBox(d) {
  const n = d.match(/-?\d*\.?\d+/g); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i + 1 < n.length; i += 2) { const x = +n[i], y = +n[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0, y0, x1, y1];
}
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
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const ease = t => 1 - Math.pow(1 - t, 3);

/* ---------------- leaf templates (real leaves cut from the drawing) ---------------- */
const TPL = T.templates.map(t => {
  const sm = chaikin(t.pts, 2);
  const len = Math.max(...sm.map(p => p[0])), wid = 2 * Math.max(...sm.map(p => Math.abs(p[1])));
  return { d: polyD(sm), len, wid, grad: t.grad, fill: t.fill, p2d: new Path2D(polyD(sm)) };
});
function axisDiscs(len, wid, ux, uy) {   // a leaf as five discs along its midrib (relative to its base)
  const F = [.12, .3, .5, .7, .88], K = [.55, .88, 1, .85, .5];
  return F.map((f, i) => [ux * len * f, uy * len * f, wid / 2 * K[i]]);
}

/* ---------------- build the SVG ---------------- */
const world = $('#world'), stage = $('#stage');
function buildSVG() {
  let s = `<svg xmlns="${NS}" id="tree" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  s += `<defs><filter id="sw" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="1.3"/></filter>`;
  s += `<clipPath id="cw"><path d="${T.wood.d}"/></clipPath>`;
  s += `<radialGradient id="glowG"><stop offset="0" stop-color="#d9f7b8" stop-opacity=".0"/><stop offset=".72" stop-color="#c9f19c" stop-opacity=".55"/><stop offset="1" stop-color="#c9f19c" stop-opacity="0"/></radialGradient>`;
  T.leaves.forEach((l, i) => {
    if (l.g) s += `<linearGradient id="g${i}" gradientUnits="userSpaceOnUse" x1="${l.g[0]}" y1="${l.g[1]}" x2="${l.g[2]}" y2="${l.g[3]}"><stop stop-color="${l.g[4]}"/><stop offset="1" stop-color="${l.g[5]}"/></linearGradient>`;
  });
  s += `</defs><defs id="ddefs"></defs><rect id="bg" width="${W}" height="${H}" fill="#fff"/><g id="fxback"></g>`;
  s += `<g id="woodT"><g id="wood"><path fill="${WOOD}" d="${T.wood.d}"/><g clip-path="url(#cw)"><g id="shade" filter="url(#sw)">`;
  for (const [c, d] of T.wood.bands) s += `<path fill="${c}" d="${d}"/>`;
  s += `</g><path fill="none" stroke="${RIM}" stroke-opacity=".55" stroke-width="3.2" d="${T.wood.d}"/></g></g>`;
  s += `<g id="nwood"></g><g id="plq"><path fill="#fff" stroke="#ece4dc" stroke-width="1.6" d="${T.plaquePath}"/>`;
  T.plaques.forEach((p, i) => {
    s += `<g class="plq" data-p="${i}"><rect class="ph" fill="transparent" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="18"/>` +
      `<text class="pt" x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 1}"></text><text class="pt plq-empty" x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 1}" font-size="22"></text></g>`;
  });
  s += `</g></g><g id="leaves">`;
  T.leaves.forEach((l, i) => { s += `<g class="lw" data-key="o${i}"><g><path data-i="${i}" fill="${l.g ? `url(#g${i})` : l.f}" d="${l.d}"/></g></g>`; });
  s += `</g><g id="nleaves"></g><g id="fxb"></g><g id="nodes">`;
  T.circles.forEach((c, j) => {
    s += `<g class="node" data-id="o${j}"><g class="sz"><g class="in"><circle r="${c.r}" fill="${c.f}" stroke="${c.s}" stroke-width="3.4"/><text class="nm" fill="${c.s}"></text></g></g></g>`;
  });
  s += `</g><g id="pv"></g><g id="fx"></g></svg>`;
  world.innerHTML = s;
}
buildSVG();
const svg = $('#tree'), ddefs = $('#ddefs'), woodT = $('#woodT'), nwood = $('#nwood'), nleaves = $('#nleaves');
const nodesG = $('#nodes'), pvG = $('#pv'), fx = $('#fx'), fxb = $('#fxb'), fxback = $('#fxback'), bgRect = $('#bg');
svg.style.position = 'absolute';

/* blurred wood grain → one raster image (identical look, much faster pan/zoom/growth) */
let SHADE_CV = null;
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
    const im = el('image', { href: data, x: 0, y: 0, width: W, height: H });
    $('#shade').replaceWith(im); im.id = 'shade';
    SHADE_CV = cv; await paintHoles(cv);
  } catch (e) { /* keep the vector version */ }
}
/* fill the circle holes with wood whose grain is borrowed from next door, with soft edges */
async function paintHoles(shadeCv) {
  if (!HOLES.length) return;
  const P = document.createElement('canvas'); P.width = W; P.height = H;
  const M = document.createElement('canvas'); M.width = W; M.height = H;
  const pc = P.getContext('2d'), mc = M.getContext('2d');
  const K = document.createElement('canvas'); K.width = W; K.height = H;
  const kc = K.getContext('2d'); kc.fill(new Path2D(T.wood.d));   // never paint outside the wood or its holes
  mc.filter = 'blur(3px)'; mc.fillStyle = '#000';
  for (const h of HOLES) {
    const path = new Path2D(h.d);
    pc.save(); pc.clip(path); pc.fillStyle = WOOD; pc.fillRect(h.bb[0], h.bb[1], h.bb[2], h.bb[3]);
    pc.drawImage(shadeCv, h.bb[0] + h.dx, h.bb[1] + h.dy, h.bb[2], h.bb[3], h.bb[0], h.bb[1], h.bb[2], h.bb[3]); pc.restore();
    mc.fill(path); kc.fill(new Path2D(h.hd));
  }
  mc.filter = 'none'; for (const h of HOLES) mc.fill(new Path2D(h.hd));   // the hole itself: solid, crisp edges
  pc.globalCompositeOperation = 'destination-in'; pc.drawImage(M, 0, 0); pc.drawImage(K, 0, 0);
  const blob = await new Promise(r => P.toBlob(r, 'image/png'));
  const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
  el('image', { id: 'holes', href: data, x: 0, y: 0, width: W, height: H, opacity: f3(clamp((gNow - 1) / .12, 0, 1)) }, $('#wood'));
}

/* ---------------- things that move when the tree grows ---------------- */
const leafNodes = new Map();   // key → { el (wrapper), b, rp (path to rustle) }
const circNodes = new Map();   // id  → { el, sz, c }
const nodeEls = {};
let gNow = 1;
function placeLeaf(n, g) {
  const s = sL(g), wx = OX + g * (n.b[0] - OX), wy = OY + g * (n.b[1] - OY);
  n.el.setAttribute('transform', `matrix(${f3(s)} 0 0 ${f3(s)} ${f1(wx - s * n.b[0])} ${f1(wy - s * n.b[1])})`);
}
function placeCirc(n, g) {
  n.el.setAttribute('transform', `translate(${f1(OX + g * (n.c[0] - OX))} ${f1(OY + g * (n.c[1] - OY))})`);
  n.sz.setAttribute('transform', `scale(${f3(sC(g))})`);
}
function setG(g) {
  gNow = g;
  const hi = document.getElementById('holes'); if (hi) hi.setAttribute('opacity', f3(clamp((g - 1) / .12, 0, 1)));
  woodT.setAttribute('transform', woodM(g));
  for (const n of leafNodes.values()) placeLeaf(n, g);
  for (const n of circNodes.values()) placeCirc(n, g);
}

/* ---------------- collision model ----------------
   Every leaf, circle and plaque is a few discs relative to an anchor.
   kind L/C scale with g^AL / g^AC, kind W (wood: plaques, twigs) with g. */
const ELS = new Set(), HC = 80, hmap = new Map(), CREG = new Map();
const hkey = (x, y) => Math.floor(x / HC) + ',' + Math.floor(y / HC);
function regEl(e) { ELS.add(e); const k = hkey(e.a[0], e.a[1]); if (!hmap.has(k)) hmap.set(k, []); hmap.get(k).push(e); return e; }
function unregEl(e) { ELS.delete(e); const a = hmap.get(hkey(e.a[0], e.a[1])); if (a) { const i = a.indexOf(e); if (i >= 0) a.splice(i, 1); } }
function hQuery(x0, y0, x1, y1) {
  const out = [];
  for (let cx = Math.floor(x0 / HC); cx <= Math.floor(x1 / HC); cx++) for (let cy = Math.floor(y0 / HC); cy <= Math.floor(y1 / HC); cy++) {
    const a = hmap.get(cx + ',' + cy); if (a) for (const e of a) out.push(e);
  }
  return out;
}
const turn = (c, b, rot) => { if (rot) { c.translate(b[0], b[1]); c.rotate(rot); c.translate(-b[0], -b[1]); } };
const rotDiscs = (D, a) => { const c = Math.cos(a), s = Math.sin(a); return D.map(([x, y, r]) => [x * c - y * s, x * s + y * c, r]); };
/* A leaf's pose: where its stem end sits (b) and how far it is turned (rot), relative to how it was
   drawn (b0). Leaves in the way of a new twig turn aside or move onto the new twig; they are never removed. */
function poseLeaf(n, b, rot) {
  n.b = b; n.rot = rot;
  n.rg.setAttribute('transform', `translate(${f1(b[0] - n.b0[0])} ${f1(b[1] - n.b0[1])})` + (rot ? ` rotate(${f1(rot * 180 / Math.PI)} ${f1(n.b0[0])} ${f1(n.b0[1])})` : ''));
  placeLeaf(n, gNow);
}
function setLeafPose(key, b, rot, anim, delay = 0) {
  const n = leafNodes.get(key); if (!n || !n.reg) return;
  const e = n.reg; unregEl(e); e.a = b; e.rot = rot; e.discs = rot ? rotDiscs(e.discs0, rot) : e.discs0; regEl(e);
  const fb = n.b, fr = n.rot || 0;
  if (anim && !REDUCED) tween(700, delay, u => { const k = easeIO(u); poseLeaf(n, [fb[0] + (b[0] - fb[0]) * k, fb[1] + (b[1] - fb[1]) * k], fr + (rot - fr) * k); });
  else poseLeaf(n, b, rot);
}
const leafDraw = (n, p2d, pre) => (c, g, pose) => {
  const b = pose ? pose[0] : n.b, rot = pose ? pose[1] : (n.rot || 0), s = sL(g), w = toW(b, g);
  c.save(); c.transform(s, 0, 0, s, w[0] - s * b[0], w[1] - s * b[1]); c.translate(b[0] - n.b0[0], b[1] - n.b0[1]); turn(c, n.b0, rot);
  if (pre) pre(c); c.fill(p2d); c.restore();
};
const leafEl0 = [...document.querySelectorAll('#leaves .lw')];
const hiddenLeaves = new Set();
T.leaves.forEach((l, i) => {
  const ux = l.t[0] - l.b[0], uy = l.t[1] - l.b[1], m = hypot(ux, uy) || 1, p2d = new Path2D(l.d);
  const path = leafEl0[i].firstChild.firstChild;
  path.style.transformBox = 'view-box'; path.style.transformOrigin = `${l.b[0]}px ${l.b[1]}px`;
  const n = { el: leafEl0[i], b0: l.b, b: l.b, rp: path, rg: leafEl0[i].firstChild, rot: 0, ang: Math.atan2(uy, ux) }; leafNodes.set('o' + i, n);
  const d0 = axisDiscs(m, l.wid, ux / m, uy / m);
  n.reg = regEl({ k: 'L', code: i + 1, key: 'o' + i, a: l.b, discs0: d0, discs: d0, rot: 0, draw: leafDraw(n, p2d) });
});
document.querySelectorAll('#nodes .node').forEach((nd, j) => {
  const c = T.circles[j], id = 'o' + j;
  nodeEls[id] = nd; circNodes.set(id, { el: nd, sz: nd.querySelector('.sz'), c: [c.x, c.y] });
  CREG.set(id, regEl({ k: 'C', a: [c.x, c.y], discs: [[0, 0, c.r + 1.7]], draw: (x, g) => { const w = toW([c.x, c.y], g); x.beginPath(); x.arc(w[0], w[1], sC(g) * (c.r + 1.7), 0, 7); x.fill(); } }));
});
T.plaques.forEach(p => {
  const a = [p.x + p.w / 2, p.y + p.h / 2], n = Math.ceil(p.w / p.h) + 1, discs = [];
  for (let i = 0; i < n; i++) discs.push([-p.w / 2 + p.h / 2 + (p.w - p.h) * i / (n - 1), 0, p.h / 2 + 2]);
  regEl({ k: 'W', a, discs, draw: (c, g) => { c.save(); c.transform(g, 0, 0, g, OX * (1 - g), OY * (1 - g)); c.beginPath(); c.roundRect ? c.roundRect(p.x, p.y, p.w, p.h, 18) : c.rect(p.x, p.y, p.w, p.h); c.fill(); c.restore(); } });
});

/* ---------------- wood grid (base coords; growth never changes wood-to-wood relations) ---------------- */
const woodG = new Int32Array(N);
let WOOD0 = null, CUT = null;   // the drawing's own wood, and which of it has been cut away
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
      if (clear) { if (grid[i] === val) grid[i] = (grid === woodG && WOOD0 && WOOD0[i] && !CUT[i]) ? 1 : 0; } else grid[i] = val;
    }
  }
}
stamp(c => c.fill(new Path2D(T.wood.d)), [0, 0, W, H], woodG, 1);
WOOD0 = Uint8Array.from(woodG); CUT = new Uint8Array(N);

/* Circles sit in holes cut into the wood, with a thin white ring. The wood grows faster than the
   circles, so a hole would open up into a wide white halo. Instead, as soon as the tree grows, each
   hole is filled with wood (grain borrowed from the wood next to it). At 100% nothing changes. */
const HOLES = [];
(function fillHoles() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.fill(new Path2D(T.wood.d));
  const px = cx.getImageData(0, 0, W, H).data, wd = (x, y) => { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < W && y < H && px[(y * W + x) * 4 + 3] > 127; };
  T.circles.forEach((c, j) => {
    const K = 120, rho = [], ds = []; let vx = 0, vy = 0;
    for (let k = 0; k < K; k++) {
      const a = k / K * Math.PI * 2, ux = Math.cos(a), uy = Math.sin(a); let d = null;
      for (let t = c.r - 3; t <= c.r + 4.5; t += .5) if (wd(c.x + ux * t, c.y + uy * t)) { d = t; break; }   // only wood that hugs the circle (the cut-out hole)
      if (d != null) { ds.push(d); vx += ux; vy += uy; rho.push(d); } else rho.push(null);
    }
    ds.sort((a, b) => a - b);
    if (ds.length < 3) return;
    // the hole itself, and a wider patch that also covers the drawn shadow ring around the hole
    const ring = add => rho.map((r, k) => { const a = k / K * Math.PI * 2, rr = r != null ? r + add : c.r * .55; return [c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr]; });
    const P = ring(10), Hh = ring(1.2);
    // borrow grain from the nearby spot with the most solid wood (no other holes)
    const sz = c.r + 26; let best = null;
    for (let k = 0; k < 16; k++) for (const dist of [2.2, 3]) {
      const a = k / 16 * Math.PI * 2, ox = Math.cos(a) * sz * dist, oy = Math.sin(a) * sz * dist; let n = 0;
      for (let yy = -sz; yy <= sz; yy += 4) for (let xx = -sz; xx <= sz; xx += 4) if (xx * xx + yy * yy <= sz * sz && wd(c.x + ox + xx, c.y + oy + yy)) n++;
      if (!best || n > best[0]) best = [n, ox, oy];
    }
    HOLES.push({ d: polyD(P), hd: polyD(Hh), dx: best[1], dy: best[2], bb: [Math.floor(c.x - sz - 4), Math.floor(c.y - sz - 4), Math.ceil(2 * sz + 8), Math.ceil(2 * sz + 8)] });
  });
})();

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
const FW = new Float32Array(N), FI = new Float32Array(N);
let edges = new Int32Array(0), buckets = null, gridDirty = true;
const BK = 25, BW = Math.ceil(GW / BK), BH = Math.ceil(GH / BK);
function fields() {
  if (!gridDirty) return; gridDirty = false;
  edt(i => woodG[i] !== 0, FW);
  edt(i => woodG[i] === 0, FI);
  const E = [];
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
    const i = y * GW + x;
    if (!woodG[i] || y / S > GROUND) continue;
    if (!woodG[i - 1] || !woodG[i + 1] || !woodG[i - GW] || !woodG[i + GW]) E.push(i);
  }
  edges = Int32Array.from(E);
  buckets = Array.from({ length: BW * BH }, () => []);
  for (const i of edges) { const x = i % GW, y = (i / GW) | 0; buckets[((y / BK) | 0) * BW + ((x / BK) | 0)].push(i); }
}
const gi = (x, y) => { const gx = (x * S) | 0, gy = (y * S) | 0; return (gx < 0 || gy < 0 || gx >= GW || gy >= GH) ? -1 : gy * GW + gx; };
const FWb = (x, y) => { const i = gi(x, y); return i < 0 ? 999 : FW[i] / S; };
const inWood = (x, y) => { const i = gi(x, y); return i >= 0 && woodG[i] !== 0; };
const ePt = i => [(i % GW + .5) / S, (((i / GW) | 0) + .5) / S];
function woodNormal(i) {
  const x = i % GW, y = (i / GW) | 0, sd = j => FW[j] - FI[j];
  if (x < 2 || y < 2 || x > GW - 3 || y > GH - 3) return null;
  const gx = sd(i + 2) - sd(i - 2), gy = sd(i + 2 * GW) - sd(i - 2 * GW), m = hypot(gx, gy);
  return m < 1e-6 ? null : [gx / m, gy / m];
}
function nearEdges(cx, cy, rad, fn) {
  const gcx = cx * S, gcy = cy * S, gr = rad * S;
  const bx0 = Math.max(0, ((gcx - gr) / BK) | 0), bx1 = Math.min(BW - 1, ((gcx + gr) / BK) | 0);
  const by0 = Math.max(0, ((gcy - gr) / BK) | 0), by1 = Math.min(BH - 1, ((gcy + gr) / BK) | 0);
  for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) for (const i of buckets[by * BW + bx]) fn(i);
}
function nearestEdge(p, rad) {
  let best = -1, bd = 1e18;
  nearEdges(p[0], p[1], rad, i => { const q = ePt(i), d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (d < bd) { bd = d; best = i; } });
  return best;
}
function parentHalfWidth(i, n) {   // how thick is the branch at this edge pixel (base units)
  const q = ePt(i); let m = 1;
  for (let k = 1; k < 40; k++) { const j = gi(q[0] - n[0] * k, q[1] - n[1] * k); if (j < 0 || !woodG[j]) break; m = Math.max(m, FI[j] / S); }
  return m;
}
const owner = (x, y) => { const i = gi(x, y); const v = i < 0 ? 0 : woodG[i]; return v >= 10 ? v - 10 : 0; };

/* ---------------- twig geometry (base coords) ---------------- */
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
  const L0 = hypot(q[0] - p[0], q[1] - p[1]) || 1, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
  const nx = -(q[1] - p[1]) / L0, ny = (q[0] - p[0]) / L0;
  const tw = { p: [p[0], p[1]], k: [mx + nx * bend * L0, my + ny * bend * L0], q: [q[0], q[1]], w0, w1, ext, seed };
  tw.L = twLen(tw); return tw;
}
function woodRouteOK(tw) {   // a new twig must not cross other wood (scale-invariant check)
  const n = Math.ceil(tw.L / 3);
  for (let i = 1; i <= n; i++) {
    const s = i / n, q = bez(tw, s);
    if (q[1] > GROUND) return false;
    if (hypot(q[0] - tw.p[0], q[1] - tw.p[1]) < tw.w0 + 5) continue;
    if (FWb(q[0], q[1]) < hwAt(tw, s) + 2.5) return false;
  }
  return true;
}

/* ---------------- colours from the neighbourhood ---------------- */
const leafColorSrc = T.leaves.filter(l => l.g);
function nearestLeafColors(x, y) {
  let best = null, bd = 1e18;
  for (const l of leafColorSrc) { const d = (l.c[0] - x) ** 2 + (l.c[1] - y) ** 2; if (d < bd) { bd = d; best = l; } }
  return best ? [best.g[4], best.g[5]] : [null, null];
}
function nearestCircleColors(x, y) {
  let best = T.circles[0], bd = 1e18;
  for (const c of T.circles) { const d = (c.x - x) ** 2 + (c.y - y) ** 2; if (d < bd) { bd = d; best = c; } }
  return { f: best.f, s: best.s };
}

/* ---------------- state ---------------- */
let state = { v: 2, g: 1, names: {}, plaques: ['', '', '', ''], groups: [], nextGid: 1, cut: null };
const GR = new Map();             // gid → { g, E (elements), regs }
const undoS = [], redoS = [];
function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { } }
function load() { try { const s = JSON.parse(localStorage.getItem(STORE)); if (s && (s.v === 1 || s.v === 2)) return s; } catch (e) { } return null; }
function circleData(id) {
  if (id[0] === 'o') { const c = T.circles[+id.slice(1)]; return { x: c.x, y: c.y, f: c.f, s: c.s, added: false }; }
  const [g, k] = id.slice(1).split('_').map(Number), gg = GR.get(g); if (!gg) return null;
  const c = gg.g.circles[k]; return { x: c.x, y: c.y, f: c.f, s: c.s, added: true, gid: g };
}
let bboxB = BASE_BOX.slice();
function growBox(x0, y0, x1, y1) { bboxB = [Math.min(bboxB[0], x0), Math.min(bboxB[1], y0), Math.max(bboxB[2], x1), Math.max(bboxB[3], y1)]; }
function recomputeBox() {
  bboxB = BASE_BOX.slice();
  for (const g of state.groups) { for (const c of g.circles) growBox(c.x - 30, c.y - 30, c.x + 30, c.y + 30); for (const L of g.leaves) growBox(L.x - 70, L.y - 70, L.x + 70, L.y + 70); }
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
function leafInner(L, parent) {   // template leaf in base coords at unit size
  const t = TPL[L.tp], id = ++uid, defs = [];
  let fill = t.fill;
  if (t.grad) {
    const gd = el('linearGradient', { id: 'lg' + id, gradientUnits: 'userSpaceOnUse', x1: t.grad[0], y1: t.grad[1], x2: t.grad[2], y2: t.grad[3] }, ddefs);
    el('stop', { 'stop-color': L.c0 || t.grad[4] }, gd); el('stop', { offset: 1, 'stop-color': L.c1 || t.grad[5] }, gd);
    fill = `url(#lg${id})`; defs.push(gd);
  }
  const g = el('g', { transform: `translate(${f1(L.x)} ${f1(L.y)}) rotate(${f1(L.a * 180 / Math.PI)}) scale(${f3(L.sc)})` }, parent);
  const p = el('path', { class: 'lf-in', d: t.d, fill }, g);
  return { g, p, defs };
}
function leafDiscs(L) { const t = TPL[L.tp]; return axisDiscs(t.len * L.sc, t.wid * L.sc, Math.cos(L.a), Math.sin(L.a)); }
function leafDrawW(L) {   // used for previews and plan checks (leaf in its drawn pose)
  const t = TPL[L.tp], b = [L.x, L.y];
  return (c, g) => { const s = sL(g), w = toW(b, g); c.save(); c.transform(s, 0, 0, s, w[0] - s * b[0], w[1] - s * b[1]); c.translate(L.x, L.y); c.rotate(L.a); c.scale(L.sc, L.sc); c.fill(t.p2d); c.restore(); };
}
function nodeEl(c, id) {
  const g = el('g', { class: 'node', 'data-id': id }, nodesG);
  const sz = el('g', { class: 'sz' }, g), inn = el('g', { class: 'in' }, sz);
  el('circle', { r: R, fill: c.f, stroke: c.s, 'stroke-width': 3.4 }, inn);
  el('text', { class: 'nm', fill: c.s }, inn);
  return { g, sz };
}

/* ---------------- animations ---------------- */
function tween(dur, delay, fn, done) {
  dur *= DUR; delay *= DUR; const t0 = performance.now() + delay;
  const step = now => { const t = clamp((now - t0) / dur, 0, 1); if (now >= t0) fn(t); if (t < 1) requestAnimationFrame(step); else done && done(); };
  requestAnimationFrame(step);
}
function popNode(g, delay) {
  g.querySelector('.in').animate([{ transform: 'scale(0)' }, { transform: 'scale(1.14)', offset: .62 }, { transform: 'scale(1)' }],
    { duration: 560 * DUR, delay: delay * DUR, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
}
function ripple(c, color, delay) {
  if (REDUCED) return;
  setTimeout(() => {
    const w = toW(c, gNow), r = R * sC(gNow);
    const g = el('g', { transform: `translate(${f1(w[0])} ${f1(w[1])})` }, fxb);
    const ring = el('circle', { r, fill: 'none', stroke: color, 'stroke-width': 2.5, class: 'lf-in' }, g);
    ring.animate([{ transform: 'scale(1)', opacity: .9 }, { transform: 'scale(2.1)', opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.7,.3,1)' });
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + Math.random() * .4, d = 38 + Math.random() * 26;
      const dot = el('circle', { r: 2.2 + Math.random() * 2, fill: i % 3 ? color : '#ffffff', stroke: i % 3 ? 'none' : color, 'stroke-width': 1 }, g);
      dot.animate([{ transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(1)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * (r + d)}px,${Math.sin(a) * (r + d)}px) scale(.3)`, opacity: 0 }],
        { duration: 650 + Math.random() * 250, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
    }
    setTimeout(() => g.remove(), 1000);
  }, delay * DUR);
}
function growLeaf(p, delay) {
  p.animate([{ transform: 'scale(.04) rotate(-28deg)' }, { transform: 'scale(1.08) rotate(5deg)', offset: .68 }, { transform: 'scale(1) rotate(0deg)' }],
    { duration: 620 * DUR, delay: delay * DUR, easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'backwards' });
}
function rustle(dur) {
  if (REDUCED) return;
  for (const n of leafNodes.values()) {
    if (!n.rp || n.el.style.display === 'none') continue;
    const a = (Math.random() * 2 - 1) * 8;
    n.rp.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${a}deg)`, offset: .3 }, { transform: `rotate(${-a * .55}deg)`, offset: .65 }, { transform: 'rotate(0deg)' }],
      { duration: dur, delay: Math.random() * 180, easing: 'ease-in-out' });
  }
}
function growthGlow(g) {
  if (REDUCED) return;
  const c = toW([808, 1500], g), r = 900 * g;
  const gl = el('circle', { cx: c[0], cy: c[1], r, fill: 'url(#glowG)' }, fxback);
  gl.style.transformBox = 'fill-box'; gl.style.transformOrigin = 'center';
  gl.animate([{ transform: 'scale(.25)', opacity: 0 }, { transform: 'scale(.8)', opacity: 1, offset: .4 }, { transform: 'scale(1.25)', opacity: 0 }],
    { duration: 1400, easing: 'cubic-bezier(.3,.6,.4,1)' }).onfinish = () => gl.remove();
}

/* apply / unapply a group of added things */
function applyGroup(g, anim, delay = 0) {
  const E = { twigs: [], leaves: [], nodes: [], defs: [] }, regs = [];
  GR.set(g.id, { g, E, regs });
  for (const code of g.remove || []) if (code >= 1 && code <= T.leaves.length) hideOrigLeaf(code - 1, true);
  g.twigs.forEach(tw => {
    const t = twigEl(tw, nwood); t.g.dataset.gid = g.id; E.twigs.push(t); E.defs.push(...t.defs);
    stamp(c => c.fill(new Path2D(twigD(tw, 1))), bbTw(tw, 14), woodG, 10 + g.id);
    if (anim) { t.set(0); const dur = tw.stem ? 220 : Math.min(950, 420 + tw.L * 2.2); tween(dur, delay, u => t.set(ease(u))); }
  });
  const twigDur = g.twigs.some(t => !t.stem) ? Math.min(950, 420 + Math.max(...g.twigs.map(t => t.L)) * 2.2) : 220;
  g.leaves.forEach((L, k) => {
    const key = `n${g.id}_${k}`, wrap = el('g', { class: 'lw', 'data-key': key }, nleaves), rg = el('g', {}, wrap), inner = leafInner(L, rg);
    E.leaves.push({ g: wrap, p: inner.p }); E.defs.push(...inner.defs);
    const n = { el: wrap, b0: [L.x, L.y], b: [L.x, L.y], rp: inner.p, rg, rot: 0, ang: L.a }; leafNodes.set(key, n); placeLeaf(n, gNow);
    const d0 = leafDiscs(L), t = TPL[L.tp];
    n.reg = regEl({ k: 'L', key, a: [L.x, L.y], discs0: d0, discs: d0, rot: 0, gid: g.id, free: !!g.host, draw: leafDraw(n, t.p2d, c => { c.translate(L.x, L.y); c.rotate(L.a); c.scale(L.sc, L.sc); }) }); regs.push(n.reg);
    if (CUTN.has(key)) hideLeafKey(key, true);
    else if (anim) growLeaf(inner.p, delay + (L.s != null ? 120 + L.s * twigDur : 160));
    growBox(L.x - 70, L.y - 70, L.x + 70, L.y + 70);
  });
  for (const [key, , , b1, r1] of g.poses || []) setLeafPose(key, b1, r1, anim, delay + 80);
  g.circles.forEach((c, k) => {
    const id = `n${g.id}_${k}`, n = nodeEl(c, id); nodeEls[id] = n.g; E.nodes.push(n.g);
    const cn = { el: n.g, sz: n.sz, c: [c.x, c.y] }; circNodes.set(id, cn); placeCirc(cn, gNow);
    const creg = regEl({ k: 'C', a: [c.x, c.y], discs: [[0, 0, RO]], draw: (x, gg) => { const w = toW([c.x, c.y], gg); x.beginPath(); x.arc(w[0], w[1], sC(gg) * RO, 0, 7); x.fill(); }, gid: g.id });
    regs.push(creg); CREG.set(id, creg);
    const d = delay + (g.twigs.some(t => !t.stem) ? twigDur - 80 : 0);
    if (anim) { popNode(n.g, d); ripple([c.x, c.y], c.s === '#430700' || c.s === '#351100' ? '#e8913f' : '#4f9a2a', d + 120); }
    renderName(id);
    growBox(c.x - 30, c.y - 30, c.x + 30, c.y + 30);
  });
  gridDirty = true;
}
const bbTw = (tw, m) => { const xs = [tw.p[0], tw.k[0], tw.q[0]], ys = [tw.p[1], tw.k[1], tw.q[1]]; return [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m]; };
function hideOrigLeaf(i, hide) {   // only for trees saved by an older version (see restoreFallen)
  const n = leafNodes.get('o' + i); if (!n) return;
  if (hide) { hiddenLeaves.add(i); n.el.style.display = 'none'; unregEl(n.reg); }
  else { hiddenLeaves.delete(i); n.el.style.display = ''; regEl(n.reg); }
}
function unapplyGroup(g, anim) {
  const rec = GR.get(g.id); if (!rec) return;
  const E = rec.E;
  const kill = () => { E.twigs.forEach(t => t.g.remove()); E.leaves.forEach(l => l.g.remove()); E.nodes.forEach(n => n.remove()); E.defs.forEach(d => d.remove()); };
  g.twigs.forEach(tw => stamp(c => c.fill(new Path2D(twigD(tw, 1))), bbTw(tw, 16), woodG, 10 + g.id, true));
  for (const [key, b0, r0] of [...(g.poses || [])].reverse()) setLeafPose(key, b0, r0, anim, 0);
  rec.regs.forEach(unregEl);
  g.leaves.forEach((_, k) => leafNodes.delete(`n${g.id}_${k}`));
  g.circles.forEach((_, k) => { circNodes.delete(`n${g.id}_${k}`); delete nodeEls[`n${g.id}_${k}`]; CREG.delete(`n${g.id}_${k}`); });
  if (anim && !REDUCED) {
    E.nodes.forEach(n => n.querySelector('.in').animate([{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }));
    E.leaves.forEach(l => l.p.animate([{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { duration: 280, easing: 'ease-in', fill: 'forwards' }));
    E.twigs.forEach(t => tween(320, 120, u => t.set(1 - ease(u))));
    setTimeout(kill, 480);
  } else kill();
  for (const code of g.remove || []) if (code >= 1 && code <= T.leaves.length) hideOrigLeaf(code - 1, false);
  GR.delete(g.id);
  gridDirty = true;
}

/* ---------------- growth ---------------- */
let vb = [0, 0, W, H];
function contentBoxW(g) {
  const a = toW([bboxB[0], bboxB[1]], g), b = toW([bboxB[2], bboxB[3]], g), pad = 30 * sL(g);
  return [a[0] - pad, a[1] - pad, b[0] + pad, b[1] + pad];
}
function setViewport(g) {
  const c = contentBoxW(g), m = 260;
  vb = [Math.floor(c[0] - m), Math.floor(c[1] - m), Math.ceil(c[2] - c[0] + 2 * m), Math.ceil(c[3] - c[1] + 2 * m)];
  svg.setAttribute('viewBox', vb.join(' ')); svg.setAttribute('width', vb[2]); svg.setAttribute('height', vb[3]);
  svg.style.left = vb[0] + 'px'; svg.style.top = vb[1] + 'px';
  bgRect.setAttribute('x', vb[0]); bgRect.setAttribute('y', vb[1]); bgRect.setAttribute('width', vb[2]); bgRect.setAttribute('height', vb[3]);
}
let growing = false;
function growTo(g1, focusB, done) {
  const g0 = gNow;
  if (Math.abs(g1 - g0) < 1e-4) { done && done(); return 0; }
  growing = true;
  const wasFit = Math.abs(view.k - fitK) / fitK < .06;
  setViewport(Math.max(g0, g1));
  let sx = 0, sy = 0;
  if (focusB) { const w = toW(focusB, g0); sx = view.tx + view.k * w[0]; sy = view.ty + view.k * w[1]; }
  const dur = g1 > g0 ? 1150 : 700;
  if (g1 > g0) { rustle(dur * DUR); growthGlow(g1); }
  tween(dur, 0, u => {
    const g = g0 + (g1 - g0) * easeIO(u); setG(g); sizeChip(g);
    if (focusB && !wasFit) { const w = toW(focusB, g); view.tx = sx - view.k * w[0]; view.ty = sy - view.k * w[1]; applyView(); }
  }, () => {
    growing = false; setViewport(g1);
    if (wasFit) fitView(true);
    done && done();
  });
  return dur;
}
const sizeEl = $('#size');
function sizeChip(g) { sizeEl.innerHTML = `<svg viewBox="0 0 24 24"><path d="M5 19C5 10 10 5 20 4c0 10-5 15-15 15z"/><path d="M5 19l8-8"/></svg>${tr('size')} <b>${num(Math.round(g * 100))}٪</b>`.replace('٪', lang === 'ar' ? '٪' : '%'); }

/* ---------------- placement: build a plan, then find the smallest growth that fits it ---------------- */
function newDiscs(plan) {
  const nd = [];
  plan.circles.forEach(c => nd.push({ k: 'C', a: [c.x, c.y], dx: 0, dy: 0, r: RO, own: 'c' }));
  // a leaf growing out of a circle may lie in front of a branch, like leaves on a real tree
  plan.leaves.forEach((L, li) => leafDiscs(L).forEach(([dx, dy, r], j) => nd.push({ k: 'L', a: [L.x, L.y], dx, dy, r, own: 'l' + li, near: j === 0 || !!plan.host })));
  for (const [key, , , b1, r1] of plan.poses || []) {
    const e = leafNodes.get(key).reg;
    rotDiscs(e.discs0, r1).forEach(([dx, dy, r], j) => nd.push({ k: 'L', a: b1, dx, dy, r, own: key, near: j === 0, posed: true }));
  }
  plan.twigs.forEach(tw => {
    const n = Math.max(2, Math.ceil(tw.L / Math.max(2.5, tw.w1 * 1.1)));
    const hostE = tw.host ? CREG.get(tw.host) : null;
    for (let i = 0; i <= n; i++) { const s = i / n; nd.push({ k: 'W', a: bez(tw, s), dx: 0, dy: 0, r: hwAt(tw, s), own: 't', hostE }); }
  });
  return nd;
}
function neighbours(nd, plan) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const d of nd) { x0 = Math.min(x0, d.a[0]); y0 = Math.min(y0, d.a[1]); x1 = Math.max(x1, d.a[0]); y1 = Math.max(y1, d.a[1]); }
  const out = hQuery(x0 - 120, y0 - 120, x1 + 120, y1 + 120);
  const skip = plan && plan.poses && plan.poses.length ? new Set(plan.poses.map(p => p[0])) : null;
  return skip ? out.filter(e => !skip.has(e.key)) : out;
}
function feasible(nd, nb, g) {
  const sl = g ** AL, sc = g ** AC, sv = { L: sl, C: sc, W: g };
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const d of nd) {
    const s = sv[d.k]; d.wx = OX + g * (d.a[0] - OX) + s * d.dx; d.wy = OY + g * (d.a[1] - OY) + s * d.dy; d.wr = s * d.r;
    if (d.wx - d.wr < x0) x0 = d.wx - d.wr; if (d.wx + d.wr > x1) x1 = d.wx + d.wr; if (d.wy - d.wr < y0) y0 = d.wy - d.wr; if (d.wy + d.wr > y1) y1 = d.wy + d.wr;
  }
  for (const e of nb) {
    const se = sv[e.k], ex = OX + g * (e.a[0] - OX), ey = OY + g * (e.a[1] - OY);
    if (e.ext == null) e.ext = Math.max(...e.discs.map(q => hypot(q[0], q[1]) + q[2]));
    const reach = e.ext * se + GAP; if (ex + reach < x0 || ex - reach > x1 || ey + reach < y0 || ey - reach > y1) continue;
    for (const q of e.discs) {
      const cx = ex + se * q[0], cy = ey + se * q[1], cr = se * q[2];
      for (const d of nd) { if (d.hostE === e) continue; const m = d.wr + cr + (d.k === 'W' ? GAP_T : GAP), dx = cx - d.wx, dy = cy - d.wy; if (dx * dx + dy * dy < m * m) return false; }
    }
  }
  for (const d of nd) {   // new leaves must clear existing wood (except where they are attached)
    if (d.k !== 'L' || d.near) continue;
    const b = toB([d.wx, d.wy], g); if (FWb(b[0], b[1]) * g < d.wr + 2.5) return false;
  }
  for (let i = 0; i < nd.length; i++) {   // the new pieces must not touch each other
    const a = nd[i]; if (a.k === 'W') continue;
    for (let j = i + 1; j < nd.length; j++) {
      const b = nd[j]; if (b.k === 'W' || a.own === b.own) continue;
      const m = a.wr + b.wr + 3; if ((a.wx - b.wx) ** 2 + (a.wy - b.wy) ** 2 < m * m) return false;
    }
  }
  return true;
}
function solveG(plan, g) {
  const nd = newDiscs(plan), nb = neighbours(nd, plan);
  if (feasible(nd, nb, g)) return { g, nd, nb };
  // only what is in the way right now matters: growing never closes a gap that is already open
  const hit = nb.filter(e => !feasible(nd, [e], g)), all = nb;
  if (hit.length) { const sol = solveWith(nd, hit, g); return sol && { ...sol, nb: all }; }
  return solveWith(nd, nb, g);
}
function solveWith(nd, nb, g) {
  let lo = g, hi = g, ok = false;
  while (hi < g * STEP_MAX) { lo = hi; hi = Math.min(g * STEP_MAX, hi * 1.035); if (feasible(nd, nb, hi)) { ok = true; break; } if (hi >= g * STEP_MAX) break; }
  if (!ok) return null;
  for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (feasible(nd, nb, m)) hi = m; else lo = m; }
  return { g: hi * 1.004, nd, nb };
}
/* pixel-exact double check at the chosen size */
const vc = document.createElement('canvas'), vx = vc.getContext('2d', { willReadFrequently: true });
const fc = document.createElement('canvas'), fxc = fc.getContext('2d');
function rasterOK(plan, sol, g) {
  feasible(sol.nd, [], g);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const d of sol.nd) { x0 = Math.min(x0, d.wx - d.wr); y0 = Math.min(y0, d.wy - d.wr); x1 = Math.max(x1, d.wx + d.wr); y1 = Math.max(y1, d.wy + d.wr); }
  x0 -= 12; y0 -= 12; x1 += 12; y1 += 12;
  const sc = Math.min(1, 900 / Math.max(x1 - x0, y1 - y0)), w = Math.ceil((x1 - x0) * sc), h = Math.ceil((y1 - y0) * sc);
  vc.width = w; vc.height = h; fc.width = w; fc.height = h;
  vx.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc); vx.fillStyle = '#000';
  for (const e of sol.nb) e.draw(vx, g);
  fxc.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc); fxc.fillStyle = '#000'; fxc.strokeStyle = '#000'; fxc.lineJoin = 'round';
  for (const tw of plan.twigs) { fxc.save(); fxc.transform(g, 0, 0, g, OX * (1 - g), OY * (1 - g)); const p = new Path2D(twigD(tw, 1)); fxc.fill(p); fxc.lineWidth = 2 * (GAP_T - 1) / g; fxc.stroke(p); fxc.restore(); }
  for (const tw of plan.twigs) { const h = tw.host && CREG.get(tw.host); if (!h) continue;
    const w = toW(h.a, g); fxc.globalCompositeOperation = 'destination-out'; fxc.beginPath(); fxc.arc(w[0], w[1], sC(g) * h.discs[0][2] + GAP + 1, 0, 7); fxc.fill(); fxc.globalCompositeOperation = 'source-over'; }
  for (const c of plan.circles) { const p = toW([c.x, c.y], g); fxc.beginPath(); fxc.arc(p[0], p[1], sC(g) * RO + GAP - 1, 0, 7); fxc.fill(); }
  for (const L of plan.leaves) { const s = sL(g), b = toW([L.x, L.y], g), t = TPL[L.tp]; fxc.save(); fxc.transform(s, 0, 0, s, b[0] - s * L.x, b[1] - s * L.y); fxc.translate(L.x, L.y); fxc.rotate(L.a); fxc.scale(L.sc, L.sc); fxc.fill(t.p2d); fxc.lineWidth = 2 * (GAP - 1.5) / (s * L.sc); fxc.stroke(t.p2d); fxc.restore(); }
  vx.setTransform(1, 0, 0, 1, 0, 0); vx.globalCompositeOperation = 'destination-in'; vx.drawImage(fc, 0, 0); vx.globalCompositeOperation = 'source-over';
  const d = vx.getImageData(0, 0, w, h).data; let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 110) n++;
  return n <= 3;
}

let CLR = null;   // world-space discs of everything near the tap, used to thread new twigs between leaves
function buildClearance(tapB, g) {
  const rB = 700 / g, L = [];
  for (const e of hQuery(tapB[0] - rB, tapB[1] - rB, tapB[0] + rB, tapB[1] + rB)) {
    const se = sK(e.k, g), ex = OX + g * (e.a[0] - OX), ey = OY + g * (e.a[1] - OY);
    // leaves can turn aside on their stems, so only their stem end is a hard obstacle for a new twig
    const D = e.k === 'L' && e.key ? e.discs.slice(0, 1) : e.discs;
    for (const q of D) L.push(ex + se * q[0], ey + se * q[1], se * q[2] + GAP_T);
  }
  CLR = Float64Array.from(L);
}
function twigClearance(tw, g) {   // smallest free space along the twig (world px); negative = it touches something
  if (!CLR) return 0;
  let m = 1e9; const n = Math.max(4, Math.ceil(tw.L * g / 9));
  for (let i = 2; i <= n; i++) {
    const s = i / n, q = bez(tw, s), wx = OX + g * (q[0] - OX), wy = OY + g * (q[1] - OY), hw = hwAt(tw, s) * g;
    for (let j = 0; j < CLR.length; j += 3) {
      const dx = CLR[j] - wx, dy = CLR[j + 1] - wy, r = CLR[j + 2] + hw;
      if (Math.abs(dx) > r + 60 || Math.abs(dy) > r + 60) continue;
      const d = Math.sqrt(dx * dx + dy * dy) - r; if (d < m) m = d;
    }
  }
  return m;
}
function routesTo(p, g, minLW, maxN) {
  const rB = Math.min(600, 460 / g), C = [];
  let cnt = 0;
  nearEdges(p[0], p[1], rB, i => {
    if ((cnt++ % 2)) return;
    const e = ePt(i), L = hypot(p[0] - e[0], p[1] - e[1]);
    if (L * g < minLW || L > rB) return;
    const n = woodNormal(i); if (!n) return;
    const dx = (p[0] - e[0]) / L, dy = (p[1] - e[1]) / L, dot = dx * n[0] + dy * n[1];
    if (dot < .2) return;
    C.push({ i, e, n, L, cost: L * g + 70 * (1 - dot) + 30 * Math.max(0, dy) });
  });
  // attach to the branch nearest the tap, never to some other branch further away
  const dmin = C.reduce((m, c) => Math.min(m, c.L), 1e9);
  for (let k = C.length - 1; k >= 0; k--) if (C[k].L > dmin * 1.3 + 25 / g) C.splice(k, 1);
  C.sort((a, b) => a.cost - b.cost);
  const out = []; let pts = 0;
  for (const c of C) {
    if (pts >= maxN) break;
    if (out.some(o => hypot(o.p[0] - c.e[0], o.p[1] - c.e[1]) < 16)) continue;
    const phw = parentHalfWidth(c.i, c.n);
    const w0 = clamp(Math.min(TW0 + Math.max(0, c.L - 110) * .012, phw * .9), 2.6, 9), w1 = Math.min(TW1, w0 * .8);
    const start = [c.e[0] + c.n[0] * .5, c.e[1] + c.n[1] * .5], sd = hash(c.e[0], c.e[1]) * 6;
    const opts = [];
    for (const bend of [0, .06, -.06, .12, -.12, .18, -.18, .25, -.25, .32, -.32]) {
      const tw = mkTwig(start, p, w0, w1, bend, Math.min(5, phw), sd);
      if (!woodRouteOK(tw)) continue;
      tw.par = owner(c.e[0] - c.n[0] * 2, c.e[1] - c.n[1] * 2);
      opts.push([twigClearance(tw, g) - Math.abs(bend) * 8, tw]);
    }
    if (!opts.length) continue;
    opts.sort((a, b) => b[0] - a[0]);
    out.push(opts[0][1]); if (opts[1] && opts[0][0] < 0) out.push(opts[1][1]);
    pts++;
  }
  return out;
}
function mkLeaf(x, y, a, s) {
  const [c0, c1] = nearestLeafColors(x, y);
  return { x, y, a, sc: .86 + hash(y, x) * .12, tp: Math.floor(hash(x, y + (s || 0)) * TPL.length), c0, c1, s };
}
function plansAt(p, mode, g) {
  if (p[1] > GROUND - 10) return [];
  const iw = inWood(p[0], p[1]), d = iw ? 0 : FWb(p[0], p[1]);
  const P = [];
  if (mode === 'circle') {
    const c = { x: p[0], y: p[1], ...nearestCircleColors(p[0], p[1]) };
    if (iw || d * g < RO * sC(g) * .7) P.push({ kind: 'circle', twigs: [], leaves: [], circles: [c], parent: owner(p[0], p[1]) });
    else for (const tw of routesTo(p, g, RO * sC(g) + 16, 5)) P.push({ kind: 'circle', twigs: [tw], leaves: [], circles: [c], parent: tw.par });
  } else if (mode === 'leaf') {
    if (iw || d * g < 30 * sL(g)) {
      const i = nearestEdge(p, 90); if (i < 0) return P;
      const n = woodNormal(i); if (!n) return P;
      const e = ePt(i), ep = [e[0] + n[0] * .5, e[1] + n[1] * .5];
      let v = [p[0] - ep[0], p[1] - ep[1]]; const vm = hypot(...v);
      let dir = n;
      if (vm * g > 6) { v = [v[0] / vm, v[1] / vm]; const dt = v[0] * n[0] + v[1] * n[1]; if (dt > -.2) { const bx = v[0] + n[0] * .6, by = v[1] + n[1] * .6, bm = hypot(bx, by); dir = [bx / bm, by / bm]; } }
      for (const rot of [0, .4, -.4, .8, -.8]) {
        const a = Math.atan2(dir[1], dir[0]) + rot, u = [Math.cos(a), Math.sin(a)];
        if (u[0] * n[0] + u[1] * n[1] < .15) continue;
        const b = [ep[0] + u[0] * 4, ep[1] + u[1] * 4];
        const stem = mkTwig([ep[0] - u[0] * 1.5, ep[1] - u[1] * 1.5], [b[0] + u[0] * 2, b[1] + u[1] * 2], 2, 1.5, 0, 2, 1); stem.stem = true;
        P.push({ kind: 'leaf', twigs: [stem], leaves: [mkLeaf(b[0], b[1], a)], circles: [], parent: owner(e[0] - n[0] * 2, e[1] - n[1] * 2), rot: Math.abs(rot) });
      }
    } else for (const tw of routesTo(p, g, 18, 5)) {
      tw.w0 = Math.min(tw.w0, 4); tw.w1 = 2.3;
      const t = bezT(tw, 1);
      P.push({ kind: 'leaf', twigs: [tw], leaves: [mkLeaf(p[0], p[1], Math.atan2(t[1], t[0]), 1)], circles: [], parent: tw.par });
    }
  } else if (mode === 'branch') {
    // tapped on (or right by) a branch: the new one sprouts from that very spot; shorter ones too, for tight places
    let qs = [p];
    if (iw || d * g < 80) {
      const i = nearestEdge(p, 120); if (i < 0) return P;
      const n = woodNormal(i); if (!n) return P;
      const e = ePt(i);
      qs = [140, 100, 70, 50].map(L => [e[0] + n[0] * L / g, e[1] + n[1] * L / g - L * .28 / g]).filter(q => q[1] < GROUND - 10);
    }
    for (const q of qs)
    for (const tw of routesTo(q, g, 40, qs.length > 1 ? 2 : 5)) {
      const c = { x: q[0], y: q[1], ...nearestCircleColors(q[0], q[1]) };
      const worldLen = tw.L * g, S_ = worldLen > 150 ? [.3, .47, .63, .79] : [.4, .68];
      let side = hash(q[0], q[1]) > .5 ? 1 : -1; const leaves = [];
      for (const s of S_) {
        const pt = bez(tw, s), t = bezT(tw, s), h = hwAt(tw, s);
        const a = Math.atan2(t[1], t[0]) + side * .9;
        leaves.push(mkLeaf(pt[0] - t[1] * side * (h - .4), pt[1] + t[0] * side * (h - .4), a, s));
        side = -side;
      }
      // in a crowded spot a new branch may come with fewer leaves rather than make the whole tree grow
      const pl = { kind: 'branch', twigs: [tw], leaves, circles: [c], parent: tw.par, alts: [] };
      for (const keep of [leaves.filter((_, k) => k % 2 === 1), []]) if (keep.length < leaves.length) pl.alts.push({ kind: 'branch', twigs: [tw], leaves: keep, circles: [c], parent: tw.par, drop: leaves.length - keep.length });
      P.push(pl);
    }
  }
  return P;
}
function bestPlan(tapB, mode, g, quick, budget = 650) {
  // The new item goes where the finger is. It may shift by a few pixels (well inside the fingertip)
  // to clear something it would sit right on top of; otherwise, if there is no room, the tree grows.
  // Nothing already on the tree is ever moved off or removed to make space.
  const toBase = 1 / g, t0 = performance.now();   // offsets in drawing units: at most about a circle's width
  const ring = (rs) => { const o = []; for (const r of rs) { const n = Math.max(6, Math.round(r * .9)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r; o.push([Math.cos(a) * r, Math.sin(a) * r, r]); } } return o; };
  const passes = quick ? [[[0, 0, 0]]] : [[[0, 0, 0], ...ring([5, 10])], ring([16, 24, 32, 42])];
  buildClearance(tapB, g);
  let best = null;
  for (const offs of passes) {
    for (const [ox, oy, r] of offs) {
      if (performance.now() - t0 > budget && best) break;
      const p = [tapB[0] + ox * toBase, tapB[1] + oy * toBase];
      const todo = plansAt(p, mode, g);
      for (let pi = 0; pi < todo.length; pi++) {
        const plan = todo[pi];
        if (mode === 'branch') pruneOwnLeaves(plan, g);
        const base = r * 4 + (plan.drop || 0) * 22 + (plan.rot || 0) * 6 + plan.twigs.reduce((s, t) => s + (t.stem ? 0 : t.L * g * view.k * .03), 0);
        const sol = solveG(plan, g);
        if (sol) { const cost = 700 * Math.log(sol.g / g) + base; if (!best || cost < best.cost) best = { plan, sol, cost, r }; }
        if (sol && sol.g < g * 1.003) continue;
        if (plan.alts) todo.push(...plan.alts);   // a branch with fewer leaves may fit without growing
        const poses = relax(plan, g);   // or let the leaves in the way step aside (they are never removed)
        if (poses) {
          const pl = { ...plan, poses }, s2 = solveG(pl, g);
          const moved = poses.filter(p => p[3] !== p[1]).length;
          if (s2) { const cost = 700 * Math.log(s2.g / g) + base + 4 * poses.length + 8 * moved; if (!best || cost < best.cost) best = { plan: pl, sol: s2, cost, r }; }
        }
      }
    }
    if (best && best.sol.g < g * 1.02) break;   // look a little further out (never past about a circle's width) only when it saves growing
  }
  CLR = null;
  return best;
}
/* A circle is a parent: tapping it in leaf mode (or "add a leaf" in its card) grows a leaf out of the
   circle itself, on a little stem, on the side you tapped. Each tap adds one more around it. */
function circleUnder(cx, cy) {
  const t = document.elementFromPoint(cx, cy), nd = t && t.closest && t.closest('.node');
  return nd && nd.style.display !== 'none' && CREG.get(nd.dataset.id) ? nd.dataset.id : null;
}
function hostDirs(cid) {   // which way is "out" for this circle: away from the branch it sits on, a little upward
  const e = CREG.get(cid), [x, y] = e.a, r = e.discs[0][2] + 10;
  let wx = 0, wy = 0;
  for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (inWood(px, py)) { wx += Math.cos(a); wy += Math.sin(a); } }
  let ox = -wx, oy = -wy - .6; const m = hypot(ox, oy) || 1;
  return Math.atan2(oy / m, ox / m);
}
function hostPlans(cid, a, g) {   // a leaf out of the circle at angle a: close in, or on a longer stem, or a little smaller
  const e = CREG.get(cid); if (!e) return [];
  const c = e.a, rr = e.discs[0][2], u = [Math.cos(a), Math.sin(a)];
  const rim = rr * sC(g) / g;   // the circle's radius right now, in drawing units
  const tilt = (hash(c[0] + a * 97, c[1]) - .5) * .3, gid = cid[0] === 'n' ? +cid.slice(1).split('_')[0] : 0;
  const out = [];
  let g0 = null;
  for (let gap = 4; gap <= 13 && g0 == null; gap += 3) {
    const b = [c[0] + u[0] * (rim + gap / g), c[1] + u[1] * (rim + gap / g)], L = mkLeaf(b[0], b[1], a + tilt); L.sc *= .8;
    if (feasible(leafDiscs(L).map(([dx, dy, r]) => ({ k: 'L', a: b, dx, dy, r, own: 'l0', near: true })), [e], g)) g0 = gap;   // clear of its own circle
  }
  if (g0 == null) return out;
  for (const [ext, sz, pen] of [[0, .8, 0], [14, .8, 14], [0, .64, 30], [28, .8, 30], [14, .64, 40]]) {
    const d = rim + (g0 + ext) / g, b = [c[0] + u[0] * d, c[1] + u[1] * d];
    if (b[1] > GROUND - 10) continue;
    // the stem must not run across any branch on its way out
    let ok = true;
    for (let t = Math.max(rim + 1 / g, rr + 5); t <= d + 2 && ok; t += 1.5) if (FWb(c[0] + u[0] * t, c[1] + u[1] * t) * g < 2.5) ok = false;
    if (!ok) continue;
    const L = mkLeaf(b[0], b[1], a + tilt); L.sc *= sz;   // a young leaf
    const stem = mkTwig([c[0] + u[0] * rr * .45, c[1] + u[1] * rr * .45], [b[0] + u[0] * 2, b[1] + u[1] * 2], 2.7, 1.8, 0, 4, hash(b[0], b[1]) * 6);
    stem.stem = true; stem.host = cid;
    out.push({ kind: 'leaf', host: cid, twigs: [stem], leaves: [L], circles: [], parent: gid, pen });
  }
  return out;
}
function bestHostPlan(cid, prefA, g, budget = 650) {
  const t0 = performance.now(), out = hostDirs(cid);
  const a0 = prefA == null ? out : prefA, steps = [0];
  for (let k = 1; k <= 18; k++) steps.push(k * Math.PI / 18, -k * Math.PI / 18);
  let best = null;
  const take = (plan, sol, cost) => { if (sol && (!best || cost < best.cost)) best = { plan, sol, cost, r: 0 }; };
  for (const da of steps) {
    if (best && (performance.now() - t0 > budget || (best.sol.g < g * 1.003 && best.cost < Math.abs(da) * (prefA == null ? 60 : 100)))) break;
    const a = a0 + da;
    // stay on the side that was tapped; the further round, the more it has to save in growth
    const away = Math.abs(Math.atan2(Math.sin(a - out), Math.cos(a - out)));
    for (const plan of hostPlans(cid, a, g)) {
      let onWood = 0; for (const [dx, dy] of leafDiscs(plan.leaves[0])) if (inWood(plan.leaves[0].x + dx, plan.leaves[0].y + dy)) onWood++;
      const base = Math.abs(da) * (prefA == null ? 60 : 100) + (prefA == null ? 0 : away * 8) + onWood * 12 + plan.pen;
      const sol = solveG(plan, g);
      if (sol) take(plan, sol, 700 * Math.log(sol.g / g) + base);
      if (sol && sol.g < g * 1.003) break;   // the simplest form fits as it is
      const poses = relax(plan, g);   // the leaves around the circle turn a little on their stems to let it in
      if (poses) { const pl = { ...plan, poses }, s2 = solveG(pl, g); if (s2) take(pl, s2, 700 * Math.log(s2.g / g) + base + 4 * poses.length); }
    }
  }
  return best;
}
function planAt(cx, cy, quick, budget) {
  if (mode === 'leaf') {
    const cid = circleUnder(cx, cy);
    if (cid) {
      const e = CREG.get(cid), b = clientToBase(cx, cy), dx = b[0] - e.a[0], dy = b[1] - e.a[1];
      const near = hypot(dx, dy) * gNow < e.discs[0][2] * sC(gNow) * .35;   // tapped the middle: pick the best side
      return bestHostPlan(cid, near ? null : Math.atan2(dy, dx), gNow, budget);
    }
  }
  return bestPlan(clientToBase(cx, cy), mode, gNow, quick, budget);
}

/* Leaves in the way of a new twig first try to turn on their stems; if there is no room for that,
   they move onto the new twig itself. Either way the leaf stays on the tree. */
const BEND_A = [14, -14, 26, -26, 40, -40].map(d => d * Math.PI / 180);
function relax(plan, g) {
  const main = plan.twigs.find(t => !t.stem); if (!main && !plan.host) return null;
  const nd = newDiscs(plan); if (!feasible(nd, [], g)) return null;
  const nb = neighbours(nd), blockers = [];
  for (const e of nb) if (!feasible(nd, [e], g)) { if (e.k !== 'L' || !e.key) return null; blockers.push(e); }
  if (!blockers.length || blockers.length > 6) return null;
  const poses = [], skip = new Set(blockers);
  const posedNd = () => newDiscs({ ...plan, poses });
  for (const e of blockers) {
    const n = leafNodes.get(e.key), around = hQuery(e.a[0] - 160, e.a[1] - 160, e.a[0] + 160, e.a[1] + 160).filter(x => !skip.has(x));
    const tryPose = (b1, r1) => {
      const test = { ...plan, poses: [...poses, [e.key, n.b, n.rot || 0, b1, r1]] }, D = newDiscs(test);
      return feasible(D, around, g) ? test.poses : null;
    };
    let got = null;
    for (const da of BEND_A) { const r1 = (n.rot || 0) + da; if (Math.abs(r1) > .8) continue; if ((got = tryPose(n.b, r1))) break; }
    if (!got && main) {   // ride on the new twig: like the leaves a new branch grows with
      let side = hash(e.a[0], e.a[1]) > .5 ? 1 : -1;
      outer: for (const s of [.5, .35, .65, .25, .78, .42, .58, .3, .7, .85]) for (let k = 0; k < 2; k++, side = -side) {
        const pt = bez(main, s), t = bezT(main, s), h = hwAt(main, s);
        const a = Math.atan2(t[1], t[0]) + side * .9, b1 = [pt[0] - t[1] * side * (h - .4), pt[1] + t[0] * side * (h - .4)];
        if ((got = tryPose(b1, a - n.ang))) break outer;
      }
    }
    if (!got) return null;
    poses.length = 0; poses.push(...got);
  }
  return poses;
}
function pruneOwnLeaves(plan, g) {   // drop leaves of a new branch that would touch each other or its circle
  const keep = [];
  for (const L of plan.leaves) {
    const test = { ...plan, twigs: [], leaves: [...keep, L] };
    const nd = newDiscs(test); if (feasible(nd, [], g * 1.0001)) keep.push(L);
  }
  plan.leaves = keep;
}
function finalize(best, g) {
  let g1 = best.sol.g;
  for (let k = 0; k < 12 && !rasterOK(best.plan, best.sol, g1); k++) g1 *= 1.025;
  return g1;
}

/* ---------------- preview while hovering ---------------- */
let mode = 'name', pvT = 0, pvLast = null;
function clearPreview() { pvG.textContent = ''; pvLast = null; hideTip(); }
function drawPreview(best, cx, cy) {
  pvG.textContent = '';
  if (!best) { showTipAt(tr('too_far'), cx, cy); return; }
  const g = gNow, grow = best.sol.g / g - 1, plan = best.plan;
  const ok = grow < .002, col = ok ? '#3f8f22' : '#c98a12';
  const wg = el('g', { transform: woodM(g), opacity: .55 }, pvG);
  for (const tw of plan.twigs) el('path', { d: twigD(tw, 1), fill: TWIG }, wg);
  for (const L of plan.leaves) { const wrap = el('g', { opacity: .6 }, pvG), n = { el: wrap, b: [L.x, L.y] }; leafInner(L, wrap).defs.forEach(d => d.setAttribute('data-pv', 1)); placeLeaf(n, g); }
  for (const c of plan.circles) { const w = toW([c.x, c.y], g), s = sC(g); el('circle', { cx: w[0], cy: w[1], r: R * s, fill: c.f, 'fill-opacity': .55, stroke: col, 'stroke-width': 3 * s, 'stroke-dasharray': `${6 * s} ${4 * s}` }, pvG); }
  showTipAt(ok ? tr('fits') : tr('will_grow').replace('{n}', num(Math.max(1, Math.round(grow * 100)))), cx, cy, !ok);
}
function previewAt(cx, cy) {
  if (mode === 'name' || mode === 'del' || growing || gest) return;
  clearTimeout(pvT);
  pvT = setTimeout(() => {
    fields();
    ddefs.querySelectorAll('[data-pv]').forEach(n => n.remove());
    drawPreview(planAt(cx, cy, false, 140), cx, cy);
  }, 70);
}

/* ---------------- commit / undo ---------------- */
let autoPopT = 0, busy = false;
function addAt(cx, cy) {
  if (busy) return;
  clearTimeout(pvT); fields();
  const b = clientToBase(cx, cy), hostTap = mode === 'leaf' && circleUnder(cx, cy);
  const best = planAt(cx, cy, false);
  clearPreview(); ddefs.querySelectorAll('[data-pv]').forEach(n => n.remove());
  if (!best) { toast(hostTap || plansAt(b, mode, gNow).length ? tr('crowded') : tr('too_far')); return; }
  commitPlan(best);
}
function commitPlan(best) {
  const g0 = gNow, g1 = Math.max(g0, finalize(best, g0));
  const p = best.plan;
  const g = { id: state.nextGid++, kind: p.kind, parent: p.parent || 0, g0, g1, twigs: p.twigs, leaves: p.leaves, circles: p.circles, poses: p.poses || [] };
  if (p.host) g.host = p.host;
  doAdd(g, true);
  undoS.push({ type: 'add', g }); redoS.length = 0; syncUndo();
  if (g1 > g0 * 1.001) toast(tr('grew').replace('{n}', num(Math.max(1, Math.round((g1 / g0 - 1) * 100)))));
  if (g.circles.length) {
    const id = `n${g.id}_0`, delay = ((g1 > g0 ? 1150 : 0) + (g.twigs.some(t => !t.stem) ? 1500 : 750)) * DUR;
    clearTimeout(autoPopT); autoPopT = setTimeout(() => { if (nodeEls[id] && !gest) openPop({ kind: 'node', id }); }, delay);
  }
  return g;
}
function addLeafTo(cid) {   // "add a leaf" from a circle's card
  if (busy || growing) return null;
  fields();
  const best = bestHostPlan(cid, null, gNow);
  if (!best) { toast(tr('crowded')); return null; }
  return commitPlan(best);
}
function doAdd(g, anim) {
  busy = true;
  state.groups.push(g);
  const focus = g.circles[0] ? [g.circles[0].x, g.circles[0].y] : g.leaves[0] ? [g.leaves[0].x, g.leaves[0].y] : null;
  const d = g.g1 > gNow + 1e-4 ? growTo(g.g1, focus) : 0;
  state.g = Math.max(state.g, g.g1);
  applyGroup(g, anim, d);
  setTimeout(() => { busy = false; }, Math.min(d, 400));
  save();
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
  undoS.push({ type: 'remove', gs: list }); redoS.length = 0; syncUndo(); save();
}

/* ---------------- deleting: a leaf, a circle, or a whole branch with everything on it ----------------
   Cutting the drawing's own wood works on the wood grid: a breadth-first walk from the foot of the
   trunk gives every bit of wood its way back to the root. Tapping a branch cuts it across at that
   spot, and everything whose way to the root passes the cut goes: the wood beyond, its leaves and
   circles, and any new twigs growing from it. Nothing else moves or changes size. */
const CUTL = new Set(), CUTC = new Set(), CUTN = new Set();
let cutVer = 0, BFS = null;
function hideLeafKey(key, hide) {
  const n = leafNodes.get(key); if (!n) return;
  n.el.style.display = hide ? 'none' : '';
  if (n.reg) { if (hide) unregEl(n.reg); else if (!ELS.has(n.reg)) regEl(n.reg); }
}
function hideCirc(id, hide) {
  const nd = nodeEls[id], e = CREG.get(id); if (!nd) return;
  nd.style.display = hide ? 'none' : '';
  if (e) { if (hide) unregEl(e); else if (!ELS.has(e)) regEl(e); }
}
let PASS = null;   // wood plus the plaques (they sit across the trunk, so the walk must step over them)
function woodBFS() {
  if (BFS && BFS.ver === cutVer) return BFS;
  if (!PASS) {
    PASS = Uint8Array.from(WOOD0);
    for (const q of T.plaques) for (let y = Math.floor((q.y - 6) * S); y <= Math.ceil((q.y + q.h + 6) * S); y++) for (let x = Math.floor((q.x - 6) * S); x <= Math.ceil((q.x + q.w + 6) * S); x++) PASS[y * GW + x] = 1;
    // circles sit in holes that often cut a twig right across, so a circle counts as part of its branch
    for (const c of T.circles) { const r = (c.r + 5) * S, cx = c.x * S, cy = c.y * S;
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if (x >= 0 && y >= 0 && x < GW && y < GH && (x - cx) ** 2 + (y - cy) ** 2 <= r * r) PASS[y * GW + x] = 1; }
  }
  const D = new Int32Array(N).fill(-1), par = new Int32Array(N).fill(-1), order = new Int32Array(N);
  let h = 0, t = 0;
  for (let y = Math.floor(2380 * S); y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; if (PASS[i] && !CUT[i]) { D[i] = 0; order[t++] = i; } }
  while (h < t) {
    const i = order[h++], x = i % GW, y = (i / GW) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue;
      const j = yy * GW + xx; if (!PASS[j] || CUT[j] || D[j] >= 0) continue;
      D[j] = D[i] + 1; par[j] = i; order[t++] = j;
    }
  }
  let nw = 0; for (let k = 0; k < t; k++) nw += WOOD0[order[k]];
  return (BFS = { ver: cutVer, D, par, order, n: t, nw });
}
function nearWoodCell(x, y, rr) {   // nearest still-standing cell of the drawing's wood
  const gx = Math.round(x * S), gy = Math.round(y * S), R0 = Math.ceil(rr * S); let best = -1, bd = 1e9;
  for (let yy = gy - R0; yy <= gy + R0; yy++) for (let xx = gx - R0; xx <= gx + R0; xx++) {
    if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue;
    const j = yy * GW + xx; if (!WOOD0[j] || CUT[j]) continue;
    const d = (xx - gx) ** 2 + (yy - gy) ** 2; if (d < bd && d <= R0 * R0) { bd = d; best = j; }
  }
  return best;
}
function woodCut(b) {   // everything beyond a cut across the branch at base point b
  const c0 = nearWoodCell(b[0], b[1], 8); if (c0 < 0) return null;
  const { D, par, order, n, nw } = woodBFS(); if (D[c0] < 0) return null;
  fields();
  // the cut follows the wavefront through the tapped spot, so it always goes right across the branch
  const d0 = D[c0], x0 = c0 % GW, y0 = (c0 / GW) | 0, seed = new Uint8Array(N), st = [c0];
  let hw = 4;
  for (let yy = y0 - 12; yy <= y0 + 12; yy++) for (let xx = x0 - 12; xx <= x0 + 12; xx++) if (xx >= 0 && yy >= 0 && xx < GW && yy < GH) hw = Math.max(hw, FI[yy * GW + xx]);
  const lim = (2.5 * hw + 12) ** 2; seed[c0] = 1;
  while (st.length) {
    const i = st.pop(), x = i % GW, y = (i / GW) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue;
      const j = yy * GW + xx; if (seed[j] || D[j] < d0 || D[j] > d0 + 1 || (xx - x0) ** 2 + (yy - y0) ** 2 > lim) continue;
      seed[j] = 1; st.push(j);
    }
  }
  const sub = new Uint8Array(N), cells = [];
  for (let k = 0; k < n; k++) {
    const i = order[k], p = par[i];
    if ((p >= 0 && sub[p]) || seed[i]) { sub[i] = 1; if (WOOD0[i]) cells.push(i); }
  }
  if (!cells.length) return null;
  const rec = { type: 'cut', cells, L: [], C: [], N: [], gs: [], at: b, big: cells.length > nw * .3 || (b[1] > 1880 && Math.abs(b[0] - OX) < 230) };
  const inSub = (x, y, rr) => { const j = nearWoodCell(x, y, rr); return j >= 0 && sub[j]; };
  // new twigs growing from the cut wood (and everything growing from those)
  const gone = new Set();
  for (const g of state.groups) {
    const tw = g.twigs[0];
    if (tw ? inSub(tw.p[0], tw.p[1], 6) : (g.circles[0] && inSub(g.circles[0].x, g.circles[0].y, RO + 4))) gone.add(g);
  }
  for (const g of [...gone]) dependents(g.id).forEach(x => gone.add(x));
  rec.gs = state.groups.filter(g => gone.has(g));
  const posedBy = new Map();
  for (const g of state.groups) for (const ps of g.poses || []) posedBy.set(ps[0], g);
  T.leaves.forEach((l, i) => {
    const key = 'o' + i, nd = leafNodes.get(key); if (CUTL.has(i) || hiddenLeaves.has(i) || !nd) return;
    const pg = posedBy.get(key), at = pg && !gone.has(pg) ? null : l.b;   // a leaf riding a new twig goes with that twig
    if (at && inSub(at[0], at[1], 6)) rec.L.push(i);
  });
  T.circles.forEach((c, j) => { if (!CUTC.has(j) && inSub(c.x, c.y, c.r + 6)) rec.C.push(j); });
  for (const x of hostedBy(rec.C.map(j => 'o' + j))) if (!rec.gs.includes(x)) rec.gs.push(x);
  return rec;
}
let CUTMASK = null;
function updateCutMask() {
  const wood = $('#wood');
  if (!CUTVIEW()) { wood.removeAttribute('mask'); return; }
  const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH;
  const c = cv.getContext('2d'), im = c.createImageData(GW, GH), d = im.data;
  for (let i = 0; i < N; i++) {
    let off = CUT[i];
    if (!off && !WOOD0[i]) { const x = i % GW, y = (i / GW) | 0;   // swallow the anti-aliased rim of cut wood
      off = (x > 0 && CUT[i - 1]) || (x < GW - 1 && CUT[i + 1]) || (y > 0 && CUT[i - GW]) || (y < GH - 1 && CUT[i + GW]); }
    const v = off ? 0 : 255, o = i * 4; d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = 255;
  }
  c.putImageData(im, 0, 0);
  if (!CUTMASK) { CUTMASK = el('mask', { id: 'cutM', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, ddefs); el('image', { x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none' }, CUTMASK); }
  CUTMASK.firstChild.setAttribute('href', cv.toDataURL());
  wood.setAttribute('mask', 'url(#cutM)');
}
const CUTVIEW = () => { for (let i = 0; i < N; i++) if (CUT[i]) return true; return false; };
function cutBBox(cells) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const i of cells) { const x = i % GW, y = (i / GW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [Math.floor(x0 / S) - 3, Math.floor(y0 / S) - 3, Math.ceil((x1 + 1) / S) + 3, Math.ceil((y1 + 1) / S) + 3];
}
function cellsImage(cells, paint) {   // full-res picture of some wood cells: real wood, or a flat tint
  const bb = cutBBox(cells), w = bb[2] - bb[0], h = bb[3] - bb[1];
  const m = document.createElement('canvas'); m.width = GW; m.height = GH;
  const mc = m.getContext('2d'), im = mc.createImageData(GW, GH);
  for (const i of cells) im.data[i * 4 + 3] = 255;
  mc.putImageData(im, 0, 0);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'); c.translate(-bb[0], -bb[1]);
  if (paint) { c.fillStyle = paint; c.fillRect(bb[0], bb[1], w, h); }
  else { c.fillStyle = WOOD; c.fill(new Path2D(T.wood.d)); if (SHADE_CV) c.drawImage(SHADE_CV, 0, 0); }
  c.globalCompositeOperation = 'destination-in'; c.imageSmoothingEnabled = true; c.drawImage(m, 0, 0, W, H);
  if (!paint) { c.globalCompositeOperation = 'destination-in'; c.fill(new Path2D(T.wood.d)); }
  return { href: cv.toDataURL(), bb };
}
function fallAway(rec) {   // the cut piece drops and fades, leaves and circles with it
  if (REDUCED) return;
  const g = el('g', {}, fx);
  if (rec.cells.length) { const { href, bb } = cellsImage(rec.cells); const wg = el('g', { transform: woodM(gNow) }, g); el('image', { href, x: bb[0], y: bb[1], width: bb[2] - bb[0], height: bb[3] - bb[1] }, wg); }
  for (const i of rec.L) { const n = leafNodes.get('o' + i); if (n) g.appendChild(n.el.cloneNode(true)); }
  for (const j of rec.C) { const nd = nodeEls['o' + j]; if (nd) g.appendChild(nd.cloneNode(true)); }
  for (const k of rec.N) { const n = leafNodes.get(k); if (n) g.appendChild(n.el.cloneNode(true)); }
  const pv = rec.at ? toW(rec.at, gNow) : [W / 2, H / 2], dir = rec.at && rec.at[0] < OX ? -1 : 1;
  g.style.transformBox = 'view-box'; g.style.transformOrigin = `${pv[0]}px ${pv[1]}px`;
  const drop = 260 * Math.sqrt(gNow);
  g.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
             { transform: `translate(${dir * 14}px,${drop * .18}px) rotate(${dir * 9}deg)`, opacity: 1, offset: .25 },
             { transform: `translate(${dir * 40}px,${drop}px) rotate(${dir * 28}deg)`, opacity: 0 }],
    { duration: 1100, easing: 'cubic-bezier(.45,0,.75,.6)' }).onfinish = () => g.remove();
}
function applyCut(rec, anim) {
  if (anim) fallAway(rec);
  for (const x of rec.gs) unapplyGroup(x, anim && !REDUCED);
  state.groups = state.groups.filter(x => !rec.gs.includes(x));
  for (const i of rec.cells) { CUT[i] = 1; if (woodG[i] === 1) woodG[i] = 0; }
  if (rec.cells.length) { cutVer++; gridDirty = true; updateCutMask(); }
  for (const i of rec.L) { CUTL.add(i); hideLeafKey('o' + i, true); }
  for (const j of rec.C) { CUTC.add(j); hideCirc('o' + j, true); }
  for (const k of rec.N) { CUTN.add(k); hideLeafKey(k, true); }
  syncCutState();
}
function revertCut(rec, anim) {
  for (const i of rec.cells) { CUT[i] = 0; if (woodG[i] === 0) woodG[i] = 1; }
  if (rec.cells.length) { cutVer++; gridDirty = true; updateCutMask(); }
  for (const i of rec.L) { CUTL.delete(i); hideLeafKey('o' + i, false); }
  for (const j of rec.C) { CUTC.delete(j); hideCirc('o' + j, false); }
  for (const k of rec.N) { CUTN.delete(k); hideLeafKey(k, false); }
  [...rec.gs].reverse().forEach(x => { state.groups.push(x); applyGroup(x, anim); });
  syncCutState();
}
function syncCutState() {
  const w = []; let i = 0;
  while (i < N) { if (CUT[i]) { let j = i; while (j < N && CUT[j]) j++; w.push(i, j - i); i = j; } else i++; }
  state.cut = { w, L: [...CUTL], C: [...CUTC], N: [...CUTN] };
}
function loadCut(c) {
  CUT.fill(0); for (let i = 0; i < N; i++) if (WOOD0[i] && woodG[i] === 0) woodG[i] = 1;
  for (const i of CUTL) hideLeafKey('o' + i, false); for (const j of CUTC) hideCirc('o' + j, false);
  CUTL.clear(); CUTC.clear(); CUTN.clear();
  if (c) {
    const w = c.w || []; for (let k = 0; k + 1 < w.length; k += 2) for (let i = w[k]; i < w[k] + w[k + 1]; i++) { CUT[i] = 1; if (woodG[i] === 1) woodG[i] = 0; }
    (c.L || []).forEach(i => { CUTL.add(i); hideLeafKey('o' + i, true); });
    (c.C || []).forEach(j => { CUTC.add(j); hideCirc('o' + j, true); });
    (c.N || []).forEach(k => CUTN.add(k));
  }
  cutVer++; gridDirty = true; updateCutMask(); syncCutState();
}
/* what a tap in delete mode would take away */
function delTarget(x, y) {
  const t = document.elementFromPoint(x, y); if (!t || !svg.contains(t)) return null;
  const nd = t.closest('.node');
  if (nd) { const id = nd.dataset.id; return id[0] === 'o' ? { type: 'cut', cells: [], L: [], C: [+id.slice(1)], N: [], gs: hostedBy(['o' + id.slice(1)]), at: null } : { group: +id.slice(1).split('_')[0] }; }
  const lw = t.closest('.lw');
  if (lw && lw.dataset.key) {
    const key = lw.dataset.key;
    if (key[0] === 'o') return { type: 'cut', cells: [], L: [+key.slice(1)], N: [], C: [], gs: [], at: null };
    const gid = +key.slice(1).split('_')[0], gr = state.groups.find(g => g.id === gid);
    return gr && gr.kind === 'leaf' ? { group: gid } : { type: 'cut', cells: [], L: [], C: [], N: [key], gs: [], at: null };
  }
  const tw = t.closest('#nwood > g'); if (tw && tw.dataset.gid) return { group: +tw.dataset.gid };
  if (t.closest('#wood')) return woodCut(clientToBase(x, y));
  return null;
}
function doomEls(tg) {
  const out = [];
  if (tg.group != null) { const gr = state.groups.find(g => g.id === tg.group); if (gr) for (const x of [gr, ...dependents(gr.id)]) { const r = GR.get(x.id); if (r) out.push(...r.E.twigs.map(t => t.g), ...r.E.leaves.map(l => l.g), ...r.E.nodes); } return out; }
  for (const i of tg.L) { const n = leafNodes.get('o' + i); if (n) out.push(n.el); }
  for (const k of tg.N) { const n = leafNodes.get(k); if (n) out.push(n.el); }
  for (const j of tg.C) if (nodeEls['o' + j]) out.push(nodeEls['o' + j]);
  for (const x of tg.gs) { const r = GR.get(x.id); if (r) out.push(...r.E.twigs.map(t => t.g), ...r.E.leaves.map(l => l.g), ...r.E.nodes); }
  return out;
}
function hostedBy(ids) {   // leaf groups growing out of these circles, with everything growing from them
  const out = [];
  for (const g of state.groups) if (g.host && ids.includes(g.host) && !out.includes(g)) { out.push(g); for (const x of dependents(g.id)) if (!out.includes(x)) out.push(x); }
  return out;
}
let doomed = [], delT = 0;
function clearDoom() { doomed.forEach(e => e.classList.remove('doom')); doomed = []; pvG.textContent = ''; hideTip(); }
function previewDel(x, y) {
  clearTimeout(delT);
  delT = setTimeout(() => {
    clearDoom(); const tg = delTarget(x, y); if (!tg) return;
    if (tg.big) { showTipAt(tr('t_trunk'), x, y, true); return; }
    doomed = doomEls(tg); doomed.forEach(e => e.classList.add('doom'));
    if (tg.cells && tg.cells.length) { const { href, bb } = cellsImage(tg.cells, 'rgba(214,58,34,.55)'); const wg = el('g', { transform: woodM(gNow) }, pvG); el('image', { href, x: bb[0], y: bb[1], width: bb[2] - bb[0], height: bb[3] - bb[1] }, wg); }
  }, 50);
}
function deleteAt(x, y) {
  clearTimeout(delT); clearDoom();
  const tg = delTarget(x, y);
  if (!tg) return;
  if (tg.big) { toast(tr('t_trunk')); return; }
  if (tg.group != null) { removeGroup(tg.group); toast(tr('t_deleted')); return; }
  applyCut(tg, true);
  undoS.push(tg); redoS.length = 0; syncUndo(); save();
  toast(tr('t_deleted'));
}
function doUndo() {
  const a = undoS.pop(); if (!a) return; closePop(); clearPreview();
  if (a.type === 'add') {
    const list = [...dependents(a.g.id), a.g]; list.forEach(x => unapplyGroup(x, true)); state.groups = state.groups.filter(x => !list.includes(x)); a.gs = list;
    if (a.g.g1 > a.g.g0 && Math.abs(gNow - a.g.g1) < 1e-4) { state.g = a.g.g0; setTimeout(() => { growTo(a.g.g0, null, () => { recomputeBox(); setViewport(gNow); }); }, 250); }
  }
  else if (a.type === 'remove') [...a.gs].reverse().forEach(x => { state.groups.push(x); applyGroup(x, true); });
  else if (a.type === 'cut') revertCut(a, true);
  else if (a.type === 'name') setName(a.id, a.from, true);
  else if (a.type === 'color') setColor(a.id, a.from, true);
  else if (a.type === 'plaque') setPlaque(a.i, a.from, true);
  redoS.push(a); syncUndo(); save();
}
function doRedo() {
  const a = redoS.pop(); if (!a) return; closePop(); clearPreview();
  if (a.type === 'add') (a.gs ? [...a.gs].reverse() : [a.g]).forEach((x, i) => i === 0 ? doAdd(x, true) : (state.groups.push(x), applyGroup(x, true)));
  else if (a.type === 'remove') { a.gs.forEach(x => unapplyGroup(x, true)); state.groups = state.groups.filter(x => !a.gs.includes(x)); }
  else if (a.type === 'cut') applyCut(a, true);
  else if (a.type === 'name') setName(a.id, a.to, true);
  else if (a.type === 'color') setColor(a.id, a.to, true);
  else if (a.type === 'plaque') setPlaque(a.i, a.to, true);
  undoS.push(a); syncUndo(); save();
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
  const [g, k] = id.slice(1).split('_').map(Number), c = GR.get(g).g.circles[k];
  const from = { f: c.f, s: c.s }; c.f = col.f; c.s = col.s;
  const n = nodeEls[id]; n.querySelector('circle:not(.ring)').setAttribute('fill', col.f); n.querySelector('circle:not(.ring)').setAttribute('stroke', col.s); n.querySelector('.nm').setAttribute('fill', col.s);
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
    val = state.names[ctx.id] || ''; rect = nodeEls[ctx.id].querySelector('circle:not(.ring)').getBoundingClientRect();
    popSw.textContent = '';
    if (d.added) FAM.forEach(c => {
      const b = document.createElement('button'); b.style.background = c.f; b.style.borderColor = c.s;
      b.setAttribute('aria-pressed', c.f === circleData(ctx.id).f); b.setAttribute('aria-label', c.f);
      b.onclick = () => { setColor(ctx.id, c); popSw.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
      popSw.appendChild(b);
    });
    $('#popRm').hidden = !d.added; $('#popLeaf').hidden = false;
  } else {
    $('#popLeaf').hidden = true;
    $('#popTitle').textContent = tr('pop_plq'); popIn.placeholder = tr('ph_plq');
    val = state.plaques[ctx.i] || ''; rect = document.querySelector(`.plq[data-p="${ctx.i}"] rect`).getBoundingClientRect();
    popSw.textContent = ''; $('#popRm').hidden = true;
  }
  ctx.orig = val; popIn.value = val;
  $('#popOk').textContent = tr('ok'); $('#popClr').textContent = tr('clr'); $('#popRm').textContent = tr('rm');
  $('#popLeaf span').textContent = tr('add_leaf');
  pop.hidden = false;
  placePop(rect);
  setTimeout(() => { popIn.focus(); popIn.select(); }, 30);
}
function placePop(rect) {
  const pw = pop.offsetWidth, ph = pop.offsetHeight, cx = rect.left + rect.width / 2;
  let top = rect.top - ph - 14; if (top < 10) top = rect.bottom + 14;
  if (top + ph > innerHeight - 10) top = Math.max(10, innerHeight - ph - 110);
  pop.style.left = clamp(cx - pw / 2, 10, innerWidth - pw - 10) + 'px'; pop.style.top = top + 'px';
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
$('#popLeaf').onclick = () => {   // the card stays open, so leaves can be added one after another
  if (!popCtx || popCtx.kind !== 'node') return;
  const id = popCtx.id, v = popIn.value;
  if (v.trim() !== (state.names[id] || '')) { setName(id, v); popCtx.orig = v; }
  const g = addLeafTo(id); if (!g) return;
  const follow = () => { if (popCtx && popCtx.id === id && nodeEls[id]) placePop(nodeEls[id].querySelector('circle').getBoundingClientRect()); };
  follow(); setTimeout(follow, g.g1 > g.g0 * 1.001 ? 1300 * DUR + 60 : 40);
};
$('#popRm').onclick = () => {
  if (!popCtx || popCtx.kind !== 'node') return;
  const d = circleData(popCtx.id); popCtx = null; pop.hidden = true;
  if (d && d.added) removeGroup(d.gid);
};

/* ---------------- tooltip / toast ---------------- */
const tip = $('#tip'); tip.classList.add('glass');
const hint = $('#hint'), toastEl = $('#toast');
hint.classList.add('glass'); toastEl.classList.add('glass'); sizeEl.classList.add('glass');
function showTip(text, rect) { tip.textContent = text; tip.classList.remove('warn'); tip.hidden = false; tip.style.left = (rect.left + rect.width / 2) + 'px'; tip.style.top = rect.top + 'px'; }
function showTipAt(text, x, y, warn) { tip.textContent = text; tip.classList.toggle('warn', !!warn); tip.hidden = false; tip.style.left = x + 'px'; tip.style.top = (y - 18) + 'px'; }
function hideTip() { tip.hidden = true; }
svg.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse' || gest || mode !== 'name') return;
  const n = e.target.closest('.node');
  if (n && !popCtx) { const nm = state.names[n.dataset.id]; showTip(nm || tr('t_edit'), n.querySelector('circle:not(.ring)').getBoundingClientRect()); }
});
svg.addEventListener('pointerout', e => {
  if (mode !== 'name') return;
  if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.node')) hideTip();
});
function updateHint() { hint.innerHTML = tr('hint_' + mode); }
let toT = 0;
function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toT); toT = setTimeout(() => toastEl.hidden = true, 2600); }

/* ---------------- pan / zoom ---------------- */
const view = { k: 1, tx: 0, ty: 0 }; let fitK = 1, liveT = 0;
function applyView(smooth) {
  world.classList.toggle('ease', !!smooth);
  world.style.transform = `translate(${view.tx}px,${view.ty}px) scale(${view.k})`;
  world.classList.add('live'); clearTimeout(liveT);
  liveT = setTimeout(() => world.classList.remove('live'), smooth ? 500 : 220);
}
function fitView(smooth) {
  const c = contentBoxW(gNow), vw = innerWidth, vh = innerHeight, top = 70, bot = 128, cw = c[2] - c[0], ch = c[3] - c[1];
  const k = Math.min((vw - 24) / cw, (vh - top - bot) / ch);
  fitK = k; view.k = k; view.tx = (vw - cw * k) / 2 - c[0] * k; view.ty = top + ((vh - top - bot) - ch * k) / 2 - c[1] * k;
  applyView(smooth);
}
const clientToBase = (cx, cy) => toB([(cx - view.tx) / view.k, (cy - view.ty) / view.k], gNow);
function zoomAt(sx, sy, f, smooth) {
  const k2 = clamp(view.k * f, fitK * .6, 6 / Math.sqrt(gNow)), r = k2 / view.k;
  view.tx = sx - (sx - view.tx) * r; view.ty = sy - (sy - view.ty) * r; view.k = k2; applyView(smooth);
}
stage.addEventListener('wheel', e => {
  e.preventDefault(); closePop(); clearPreview();
  const mouseWheel = e.deltaMode !== 0 || (Math.abs(e.deltaX) < .5 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 4);
  if ((e.ctrlKey || mouseWheel) && !e.shiftKey) zoomAt(e.clientX, e.clientY, Math.exp(-clamp(e.deltaY, -120, 120) * (e.ctrlKey ? .012 : .0022)));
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
  if (!ptrs.has(e.pointerId)) { if (e.pointerType === 'mouse') { if (mode === 'del') previewDel(e.clientX, e.clientY); else previewAt(e.clientX, e.clientY); } return; }
  ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!gest) return;
  if (gest.type === 'tap' && hypot(e.clientX - gest.sx, e.clientY - gest.sy) > 6) { gest.type = 'pan'; clearTimeout(autoPopT); stage.classList.add('panning'); clearPreview(); }
  if (gest.type === 'pan') { view.tx = gest.tx + e.clientX - gest.sx; view.ty = gest.ty + e.clientY - gest.sy; applyView(); }
  else if (gest.type === 'pinch' && ptrs.size >= 2) {
    const [a, b] = [...ptrs.values()], d = hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const k2 = clamp(gest.k * d / gest.d, fitK * .6, 6 / Math.sqrt(gNow)), r = k2 / gest.k;
    view.k = k2; view.tx = mx - (gest.mx - gest.tx) * r; view.ty = my - (gest.my - gest.ty) * r; applyView();
  }
});
stage.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !ptrs.size) { clearPreview(); clearDoom(); } });
const endPtr = e => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  const g0 = gest;
  if (ptrs.size === 1) { const [a] = [...ptrs.values()]; gest = { type: 'pan', sx: a.x, sy: a.y, tx: view.tx, ty: view.ty }; }
  else if (!ptrs.size) { gest = null; stage.classList.remove('panning'); }
  if (g0 && g0.type === 'tap' && e.type === 'pointerup') tapAt(g0.target, e.clientX, e.clientY);
};
stage.addEventListener('pointerup', endPtr); stage.addEventListener('pointercancel', endPtr);
function tapAt(target, x, y) {
  if (mode === 'del') { if (!growing) deleteAt(x, y); return; }
  if (mode !== 'name') { if (!growing) addAt(x, y); return; }
  const n = target.closest && target.closest('.node');
  if (n) { openPop({ kind: 'node', id: n.dataset.id }); return; }
  const pq = target.closest && target.closest('.plq');
  if (pq) { openPop({ kind: 'plq', i: +pq.dataset.p }); return; }
  if (popCtx) commitPop();
}

/* ---------------- toolbar, menu, keys ---------------- */
function setMode(m) {
  mode = m; clearTimeout(autoPopT); closePop(); clearPreview(); clearDoom();
  document.querySelectorAll('#dock [data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  document.body.className = 'm-' + m;
  if (m !== 'name') setTimeout(fields, 0);
  updateHint();
}
document.querySelectorAll('#dock [data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode === mode && mode !== 'name' ? 'name' : b.dataset.mode));
$('#undo').onclick = doUndo; $('#redo').onclick = doRedo;
$('#zin').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, 1.5, true);
$('#zout').onclick = () => zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.5, true);
$('#zfit').onclick = () => fitView(true);
const menu = $('#menu'); menu.classList.add('glass');
document.querySelectorAll('#dock, #zoom, #menuBtn').forEach(n => n.classList.add('glass'));
let resetArm = false;
$('#menuBtn').onclick = e => { e.stopPropagation(); menu.hidden = !menu.hidden; resetArm = false; menu.querySelector('[data-act=reset]').textContent = tr('m_reset'); };
document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !$('#menuBtn').contains(e.target)) menu.hidden = true; });
menu.addEventListener('click', e => {
  const act = e.target.dataset.act; if (!act) return;
  if (act === 'reset') {
    if (!resetArm) { resetArm = true; e.target.textContent = tr('m_reset2'); return; }
    resetArm = false; menu.hidden = true; loadState({ v: 2, g: 1, names: {}, plaques: ['', '', '', ''], groups: [], nextGid: 1 }); undoS.length = redoS.length = 0; syncUndo(); save(); fitView(true); return;
  }
  menu.hidden = true;
  if (act === 'png') exportPNG();
  if (act === 'json') download(new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' }), 'family-tree.json');
  if (act === 'import') $('#file').click();
  if (act === 'lang') { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem(STORE + '.lang', lang); } catch (_) { } applyLang(); }
});
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const s = JSON.parse(await f.text()); if (!s || !(s.v === 1 || s.v === 2) || !Array.isArray(s.groups)) throw 0; loadState(s); undoS.length = redoS.length = 0; syncUndo(); save(); fitView(true); }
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
  T.plaques.forEach((_, i) => renderPlaque(i)); updateHint(); sizeChip(gNow);
}

/* ---------------- load / reset ---------------- */
function loadState(s) {
  closePop(); clearPreview();
  [...state.groups].reverse().forEach(g => unapplyGroup(g, false));
  state = { v: 2, g: s.g || 1, names: s.names || {}, plaques: (s.plaques || []).concat(['', '', '', '']).slice(0, 4), groups: [], nextGid: s.nextGid || 1, cut: null };
  setG(state.g);
  loadCut(s.cut);
  for (const g of s.groups || []) {
    g.twigs.forEach(tw => { tw.L = twLen(tw); });
    if (g.g1 == null) { g.g0 = 1; g.g1 = 1; }
    state.groups.push(g); applyGroup(g, false);
    state.nextGid = Math.max(state.nextGid, g.id + 1);
  }
  restoreFallen();
  recomputeBox(); setViewport(gNow); sizeChip(gNow);
  refitAll();
}
/* Earlier versions let a new twig replace a fringe leaf. Nothing may ever be deleted, so every such
   leaf comes back and the twig that pushed it out is re-grown along a path around it (the tree grows
   if it has to). Names, colours and children of that group stay as they were. */
function restoreFallen() {
  const todo = state.groups.filter(gr => gr.remove && gr.remove.length);
  if (!todo.length) return;
  for (const gr of todo) {
    const target = gr.circles[0] ? [gr.circles[0].x, gr.circles[0].y] : gr.leaves.length ? [gr.leaves[gr.leaves.length - 1].x, gr.leaves[gr.leaves.length - 1].y] : null;
    unapplyGroup(gr, false);            // also brings its hidden leaves back
    const kept = [];
    if (target) {
      fields();
      const mode = gr.kind === 'person' ? 'circle' : gr.kind;
      let best = null;
      // same spot first, then a little around it; a branch may also come back as a plain twig to its circle
      search: for (const m of mode === 'branch' ? ['branch', 'circle'] : [mode]) for (const [rr, nn] of [[0, 1], [10, 8], [20, 10], [32, 12], [46, 14]]) {
        for (let k = 0; k < nn; k++) {
          const a = k / nn * Math.PI * 2, p = [target[0] + Math.cos(a) * rr, target[1] + Math.sin(a) * rr];
          buildClearance(p, gNow);
          for (const plan of plansAt(p, m, gNow)) {
            if (m === 'branch') pruneOwnLeaves(plan, gNow);
            const sol = solveG(plan, gNow);
            if (sol && (!best || sol.g < best.sol.g)) best = { plan, sol };
            const poses = relax(plan, gNow);
            if (poses) { const pl = { ...plan, poses }, s2 = solveG(pl, gNow); if (s2 && (!best || s2.g < best.sol.g)) best = { plan: pl, sol: s2 }; }
          }
        }
        if (best) break search;
      }
      CLR = null;
      if (best) {
        const g1 = Math.max(gNow, finalize(best, gNow));
        gr.twigs = best.plan.twigs; gr.poses = best.plan.poses || [];
        if (best.plan.kind !== 'circle' || mode === 'circle') gr.leaves = best.plan.leaves;
        if (gr.circles[0]) { gr.circles[0].x = best.plan.circles[0].x; gr.circles[0].y = best.plan.circles[0].y; }
        if (g1 > gNow) { state.g = g1; setG(g1); }
      } else kept.push(...gr.remove);   // could not be re-routed: keep the old shape rather than lose a person
    }
    gr.remove = kept;
    applyGroup(gr, false);
  }
  save();
}

/* ---------------- export PNG ---------------- */
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
async function exportPNG() {
  toast(tr('t_png'));
  try {
    const texts = [];
    svg.querySelectorAll('text.nm, text.pt:not(.plq-empty)').forEach(t => {
      const m = t.getCTM(), fs = +t.getAttribute('font-size') || 16, fill = t.getAttribute('fill') || '#5b2c0c';
      const at = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
      const spans = t.querySelectorAll('tspan');
      const add = (s, x, y) => { const p = at(x, y); texts.push({ s, x: p[0], y: p[1], fs: fs * m.a, fill }); };
      if (spans.length) spans.forEach(sp => add(sp.textContent, +sp.getAttribute('x') || 0, +sp.getAttribute('y') || 0));
      else if (t.textContent) add(t.textContent, +t.getAttribute('x') || 0, +t.getAttribute('y') || 0);
    });
    const clone = svg.cloneNode(true);
    ['#pv', '#fx', '#fxb', '#fxback'].forEach(s => { const n = clone.querySelector(s); if (n) n.textContent = ''; });
    clone.querySelectorAll('text').forEach(t => t.remove());
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
    const img = new Image(); img.src = url; await img.decode();
    const c0 = contentBoxW(gNow), cw = c0[2] - c0[0], ch = c0[3] - c0[1], sc = Math.min(2, 4200 / Math.max(cw, ch)), cv = document.createElement('canvas');
    cv.width = Math.round(cw * sc); cv.height = Math.round(ch * sc);
    const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
    c.setTransform(sc, 0, 0, sc, -c0[0] * sc, -c0[1] * sc); c.drawImage(img, vb[0], vb[1], vb[2], vb[3]); URL.revokeObjectURL(url);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const t of texts) { c.font = `700 ${t.fs}px Caveat, "Aref Ruqaa", cursive`; c.fillStyle = t.fill; c.fillText(t.s, t.x, t.y); }
    cv.toBlob(b => download(b, 'family-tree.png'), 'image/png');
  } catch (e) { toast('PNG ✕'); }
}

/* ---------------- boot ---------------- */
if (window.claude) menu.querySelectorAll('[data-act=png],[data-act=json]').forEach(b => { b.hidden = true; });
try { const l = localStorage.getItem(STORE + '.lang'); if (l === 'en' || l === 'ar') lang = l; } catch (_) { }
setG(1); setViewport(1);
const saved = load();
if (saved) loadState(saved); else syncCutState();
fitView(false);
applyLang(); syncUndo(); setMode('name');
refitAll();
document.fonts && document.fonts.ready.then(refitAll);
requestAnimationFrame(() => setTimeout(() => { rasterShade(); fields(); }, 50));

window.__tree = {
  delTarget, deleteAt, addLeafTo, get cutCount() { let n = 0; for (let i = 0; i < N; i++) n += CUT[i]; return n; },
  get state() { return state; }, get g() { return gNow; }, view, fields, addAt, doUndo, doRedo, removeGroup, setMode, bestPlan, clientToBase,
  audit() {   // pixel overlap audit of everything at the current size
    const g = gNow, all = [...ELS], c0 = contentBoxW(g), sc = Math.min(.5, 2400 / Math.max(c0[2] - c0[0], c0[3] - c0[1]));
    const cv = document.createElement('canvas'); cv.width = Math.ceil((c0[2] - c0[0]) * sc); cv.height = Math.ceil((c0[3] - c0[1]) * sc);
    const c = cv.getContext('2d', { willReadFrequently: true });
    const run = list => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(sc, 0, 0, sc, -c0[0] * sc, -c0[1] * sc); c.fillStyle = 'rgba(0,0,0,.5)'; list.forEach(e => e.draw(c, g)); const d = c.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 160) n++; return n; };
    const base = run(all.filter(e => !e.gid)), tot = run(all);
    let twigHits = 0;
    for (const gr of state.groups) for (const tw of gr.twigs) {
      if (tw.stem) continue;
      const mine = new Set((gr.poses || []).map(p => p[0])), others = all.filter(e => e.gid !== gr.id && !mine.has(e.key) && !e.free);   // a circle's own leaves may lie in front of wood
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(sc, 0, 0, sc, -c0[0] * sc, -c0[1] * sc); c.fillStyle = 'rgba(0,0,0,.5)';
      others.forEach(e => e.draw(c, g)); c.save(); c.transform(g, 0, 0, g, OX * (1 - g), OY * (1 - g)); c.fill(new Path2D(twigD(tw, 1))); c.restore();
      const d = c.getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 160) n++;
      twigHits += Math.max(0, n - base);
    }
    return { g, groups: state.groups.length, baseOverlap: base, newOverlap: tot - base, twigOverlap: twigHits };
  }
};
})();
