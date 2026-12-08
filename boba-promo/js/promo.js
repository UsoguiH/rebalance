/* boba promo: frame-accurate recreation.
 * Everything is laid out in the source video's own pixel space (884 x 497) and scaled
 * up to the canvas, so positions measured on the reference frames can be used as-is.
 * render(t) is a pure function of time: scrub, pause or capture any frame.
 */
'use strict';

const W = 884, H = 497, CX = W / 2, CY = H / 2;
const DURATION = 11.8;
const PI = Math.PI, TAU = PI * 2;

/* ------------------------------------------------------------------ math -- */
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, p) => a + (b - a) * p;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const smooth = p => p * p * (3 - 2 * p);
const E = {
  lin: p => p,
  in2: p => p * p,
  in3: p => p * p * p,
  out2: p => 1 - (1 - p) * (1 - p),
  out3: p => 1 - Math.pow(1 - p, 3),
  out4: p => 1 - Math.pow(1 - p, 4),
  out5: p => 1 - Math.pow(1 - p, 5),
  io2: p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
  io3: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  back: p => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  back2: p => { const c = 3.2; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  inback: p => { const c = 1.7; return (c + 1) * p * p * p - c * p * p; },
  elastic: p => p === 0 ? 0 : p === 1 ? 1 : Math.pow(2, -9 * p) * Math.sin((p * 10 - .75) * (TAU / 3)) + 1,
};
/** damped spring 0 -> 1, dt in seconds */
const spring = (dt, f = 3.2, z = 5.5) => dt <= 0 ? 0 : 1 - Math.exp(-z * dt) * Math.cos(TAU * f * dt);
const mix = (a, b, p) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], p)) : lerp(a, b, p);
/** keyframes: [[time, value, ease?], ...]; ease belongs to the segment that ends at that key */
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (t <= k[0]) {
      const p0 = keys[i - 1];
      return mix(p0[1], k[1], (k[2] || E.io2)((t - p0[0]) / (k[0] - p0[0])));
    }
  }
  return keys[keys.length - 1][1];
}
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0; s ^= s >>> 13; s = Math.imul(s, 3266489917); s ^= s >>> 16; return (s >>> 0) / 4294967296; };
}
function hash2(x, y, seed) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function vnoise(x, y, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed), c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/* ---------------------------------------------------------------- canvas -- */
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
let K = 1;          // canvas px per design unit
let RES = 2;        // resolution used for pre-rendered textures
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || 960;
  const target = Math.round(clamp(cssW * dpr, 960, 2560));
  if (canvas.width !== target) {
    canvas.width = target; canvas.height = Math.round(target * H / W);
  }
  K = canvas.width / W;
}
const mk = (w, h, r = RES) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * r)); c.height = Math.max(1, Math.ceil(h * r));
  const g = c.getContext('2d'); g.scale(r, r);
  return [c, g];
};
const font = (w, s, fam = 'Plus Jakarta Sans') => `${w} ${s}px "${fam}"`;

/* ------------------------------------------------------- blob textures -- */
/** organic blob mask (white on transparent) from thresholded value noise */
function blobMask(w, h, { scale = 120, thr = .5, seed = 1, oct = 2, sx = 1, sy = 1, warp = 0 }) {
  const r = RES, pw = Math.ceil(w * r), ph = Math.ceil(h * r);
  const g = 2.5;                                       // field grid step (design units)
  const gw = Math.ceil(w / g) + 2, gh = Math.ceil(h / g) + 2;
  const F = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    let x = i * g / scale * sx, y = j * g / scale * sy;
    if (warp) { x += warp * (vnoise(x * .7, y * .7, seed + 91) - .5); y += warp * (vnoise(x * .7 + 5, y * .7, seed + 92) - .5); }
    let f = 0, a = 1, n = 0, fr = 1;
    for (let o = 0; o < oct; o++) { f += a * vnoise(x * fr, y * fr, seed + o * 17); n += a; a *= .42; fr *= 2.03; }
    F[j * gw + i] = f / n;
  }
  const [c, cg] = mk(w, h, 1);
  const img = cg.createImageData(pw, ph), d = img.data;
  const e = .006;
  for (let py = 0; py < ph; py++) {
    const fy = (py / r) / g, j = fy | 0, ty = fy - j;
    for (let px = 0; px < pw; px++) {
      const fx = (px / r) / g, i = fx | 0, tx = fx - i, o = j * gw + i;
      const f = (F[o] * (1 - tx) + F[o + 1] * tx) * (1 - ty) + (F[o + gw] * (1 - tx) + F[o + gw + 1] * tx) * ty;
      const al = clamp((f - thr + e) / (2 * e));
      const k = (py * pw + px) * 4;
      d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = al * 255;
    }
  }
  c.width = pw; c.height = ph;
  c.getContext('2d').putImageData(img, 0, 0);
  c.uw = w; c.uh = h;
  return c;
}
/** scattered rounded pebble shapes, like the light blobs on the blue and white scenes */
function pebbles(w, h, seed, n, rMin, rMax, color) {
  const [c, g] = mk(w, h);
  const r = rng(seed), placed = [];
  g.fillStyle = color;
  for (let tries = 0; placed.length < n && tries < n * 40; tries++) {
    const R = rMin + (rMax - rMin) * Math.pow(r(), 1.7), x = r() * w, y = r() * h;
    if (placed.some(q => Math.hypot(q[0] - x, q[1] - y) < (q[2] + R) * 1.15)) continue;
    placed.push([x, y, R]);
    const a1 = r() * TAU, a2 = r() * TAU, k1 = .12 + r() * .22, k2 = r() * .12, el = .6 + r() * .4, rot = r() * TAU;
    g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const th = i / 48 * TAU, rr = R * (1 + k1 * Math.sin(2 * th + a1) + k2 * Math.sin(3 * th + a2));
      const px = Math.cos(th) * rr, py = Math.sin(th) * rr * el;
      const X = x + px * Math.cos(rot) - py * Math.sin(rot), Y = y + px * Math.sin(rot) + py * Math.cos(rot);
      i ? g.lineTo(X, Y) : g.moveTo(X, Y);
    }
    g.closePath(); g.fill();
  }
  c.uw = w; c.uh = h; return c;
}
function tint(mask, color) {
  const c = document.createElement('canvas'); c.width = mask.width; c.height = mask.height;
  const g = c.getContext('2d');
  g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  c.uw = mask.uw; c.uh = mask.uh;
  return c;
}
/** draw a texture tiled-free layer at offset (design units) */
function layer(tex, ox = 0, oy = 0, s = 1, alpha = 1) {
  if (alpha <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.drawImage(tex, ox, oy, tex.uw * s, tex.uh * s);
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------- shapes -- */
function rrect(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
/** 4-point sparkle with concave sides; pinch: 0 thin .. 1 fat */
function starPath(g, x, y, r, rot = 0, pinch = .12) {
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = rot + i * PI / 2, b = a + PI / 4, c = a + PI / 2;
    if (i === 0) g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    g.quadraticCurveTo(x + Math.cos(b) * r * pinch, y + Math.sin(b) * r * pinch, x + Math.cos(c) * r, y + Math.sin(c) * r);
  }
  g.closePath();
}
function sparkle(x, y, r, color, rot = 0) {
  if (r <= .2) return;
  ctx.fillStyle = color; starPath(ctx, x, y, r, rot - PI / 2, .16); ctx.fill();
}
function circle(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); }
function capsule(g, x1, y1, x2, y2, r) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.beginPath(); g.arc(x2, y2, r, a - PI / 2, a + PI / 2); g.arc(x1, y1, r, a + PI / 2, a + PI * 1.5); g.closePath();
}

/* ------------------------------------------------------------ cat mark -- */
/** cat head on a 100 x 100 box (ears at top). eyes are holes (even-odd). blink 0..1 closes eyes */
function catPath(blink = 0, look = 0) {
  const p = new Path2D();
  p.moveTo(36.5, 17.5);
  p.quadraticCurveTo(50, 15.2, 63.5, 17.5);
  p.lineTo(75.5, 3.2);
  p.quadraticCurveTo(78.5, 0, 81, 3.5);
  p.quadraticCurveTo(91, 16, 94.5, 30);
  p.bezierCurveTo(98.5, 41, 100, 51, 100, 60);
  p.bezierCurveTo(100, 86, 80, 100, 50, 100);
  p.bezierCurveTo(20, 100, 0, 86, 0, 60);
  p.bezierCurveTo(0, 51, 1.5, 41, 5.5, 30);
  p.quadraticCurveTo(9, 16, 19, 3.5);
  p.quadraticCurveTo(21.5, 0, 24.5, 3.2);
  p.closePath();
  const ry = 15.8 * (1 - .72 * blink), al = .5;
  for (const cx of [29.6, 70.6]) {
    const ex = cx + look, ey = 51;
    p.moveTo(ex, ey);
    p.ellipse(ex, ey, 12.2, ry, 0, PI + al, PI - al + TAU);
    p.closePath();
  }
  p.moveTo(53.6, 71.3); p.arc(49.8, 71.3, 3.8, 0, TAU);
  return p;
}
/** draw cat centered at (x,y), width w; sx/sy squash */
function drawCat(g, x, y, w, color = '#fff', o = {}) {
  const { blink = 0, sx = 1, sy = 1, rot = 0, look = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx * w / 100, sy * w / 100); g.translate(-50, -50);
  g.fillStyle = color; g.fill(catPath(blink, look), 'evenodd');
  g.restore();
}

/* ------------------------------------------------------------- assets -- */
const IMG = {};
function loadImg(name, src) {
  return new Promise(res => { const i = new Image(); i.onload = () => { IMG[name] = i; res(); }; i.onerror = () => res(); i.src = src; });
}
const T = {};   // textures built at init

/* ------------------------------------------------- desk objects (S1) -- */
function buildKeyboard() {
  const w = 230, h = 80;
  const [c, g] = mk(w + 20, h + 20, RES * 1.5);
  g.translate(10, 10);
  g.shadowColor = 'rgba(60,50,50,.28)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
  rrect(g, 0, 0, w, h, 7);
  const al = g.createLinearGradient(0, 0, 0, h); al.addColorStop(0, '#e9e9eb'); al.addColorStop(1, '#cfd0d3');
  g.fillStyle = al; g.fill();
  g.shadowColor = 'transparent';
  // keys
  const pad = 6, rows = [[14, 1, .55], [14, 1, 1], [14, 1, 1], [13, 1, 1], [12, 1, 1], [11, 1, 1]];
  const kh = (h - pad * 2 - 4 * 1.6) / 5.55;
  let y = pad;
  const layouts = [
    [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6],
    [1.6, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.8],
    [2.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.4],
    [1, 1, 1, 1.25, 5.2, 1.25, 1, 1, 1],
  ];
  layouts.forEach((row, ri) => {
    const rh = ri === 0 ? kh * .55 : kh;
    const sum = row.reduce((a, b) => a + b, 0);
    const gap = 1.6, unit = (w - pad * 2 - gap * (row.length - 1)) / sum;
    let x = pad;
    row.forEach(u => {
      const kw = unit * u;
      g.fillStyle = 'rgba(120,120,128,.35)'; rrect(g, x, y + .6, kw, rh, 1.8); g.fill();
      const kg = g.createLinearGradient(0, y, 0, y + rh); kg.addColorStop(0, '#ffffff'); kg.addColorStop(1, '#f1f1f3');
      g.fillStyle = kg; rrect(g, x, y, kw, rh - .5, 1.8); g.fill();
      x += kw + gap;
    });
    y += rh + 1.6;
  });
  c.uw = w + 20; c.uh = h + 20; return c;
}
function buildNotebook() {
  const w = 132, h = 172;
  const [c, g] = mk(w + 24, h + 30, RES * 1.5);
  g.translate(12, 8);
  g.shadowColor = 'rgba(40,30,30,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
  g.fillStyle = '#111'; rrect(g, 0, 0, w, h, 3); g.fill();
  g.shadowColor = 'transparent';
  // marble
  const m = blobMask(w, h, { scale: 1.7, thr: .56, seed: 77, oct: 3, warp: 2.2 });
  g.save(); rrect(g, 0, 0, w, h, 3); g.clip();
  g.globalAlpha = .7; g.drawImage(m, 0, 0, w, h); g.globalAlpha = 1;
  // spine
  g.fillStyle = '#0c0c0c'; g.fillRect(0, 0, 14, h);
  g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(13, 0, 1.2, h);
  g.restore();
  // ribbon
  g.fillStyle = '#151515'; g.beginPath(); g.moveTo(6, h - 2); g.lineTo(10, h - 2); g.lineTo(9, h + 18); g.lineTo(4, h + 22); g.closePath(); g.fill();
  // label
  g.save(); g.translate(62, 16);
  g.fillStyle = '#f7f7f5'; rrect(g, 0, 0, 58, 38, 4); g.fill();
  g.strokeStyle = '#222'; g.lineWidth = .8; rrect(g, 2.5, 2.5, 53, 33, 3); g.stroke();
  g.fillStyle = '#222'; g.font = font(800, 5.3, 'Inter'); g.textAlign = 'center';
  g.fillText('COMPOSITION', 29, 11); g.fillText('BOOK', 29, 17);
  g.strokeStyle = '#999'; g.lineWidth = .5;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(8, 23 + i * 4.5); g.lineTo(50, 23 + i * 4.5); g.stroke(); }
  g.restore();
  c.uw = w + 24; c.uh = h + 30; c.ox = 12 + w / 2; c.oy = 8 + h / 2; return c;
}
/** iced matcha latte, upright, centered at its middle. size ~ 52 x 74 */
function buildCup(gray = false) {
  const w = 60, h = 84;
  const [c, g] = mk(w, h, RES * 2.4);
  g.translate(w / 2, h / 2);
  const top = -30, bot = 36, tw = 24, bw = 18;
  const body = new Path2D();
  body.moveTo(-tw, top); body.lineTo(tw, top); body.lineTo(bw, bot - 3); body.quadraticCurveTo(bw - .5, bot, bw - 4, bot);
  body.lineTo(-bw + 4, bot); body.quadraticCurveTo(-bw + .5, bot, -bw, bot - 3); body.closePath();
  g.save(); g.clip(body);
  const lg = g.createLinearGradient(0, top, 0, bot);
  lg.addColorStop(0, '#7c9a4c'); lg.addColorStop(.22, '#8fac5e'); lg.addColorStop(.42, '#c6d4a4');
  lg.addColorStop(.55, '#eeeee2'); lg.addColorStop(1, '#f6f5ee');
  g.fillStyle = lg; g.fillRect(-30, top, 60, bot - top);
  const r = rng(11);
  for (let i = 0; i < 46; i++) {
    const yy = lerp(top + 4, bot - 16, Math.pow(r(), 1.8)), xx = (r() - .5) * 44;
    g.fillStyle = `rgba(${40 + r() * 30 | 0},${70 + r() * 40 | 0},${25},${.35 + r() * .5})`;
    circle(g, xx, yy, .5 + r() * 1.1); g.fill();
  }
  const sh = g.createLinearGradient(-tw, 0, tw, 0);
  sh.addColorStop(0, 'rgba(255,255,255,.35)'); sh.addColorStop(.18, 'rgba(255,255,255,0)'); sh.addColorStop(.75, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,60,20,.16)');
  g.fillStyle = sh; g.fillRect(-30, top, 60, bot - top);
  g.restore();
  g.strokeStyle = 'rgba(140,150,130,.45)'; g.lineWidth = .7; g.stroke(body);
  // rim + lid
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(0, top, tw + 1, 3.2, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(200,210,190,.9)'; g.lineWidth = .8; g.stroke();
  g.fillStyle = 'rgba(245,248,240,.55)'; g.beginPath(); g.ellipse(0, top - 2, tw - 1, 6, 0, PI, TAU); g.fill();
  // straw
  g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(4, top - 14, 3.2, 20);
  g.strokeStyle = 'rgba(190,200,190,.8)'; g.lineWidth = .5; g.strokeRect(4, top - 14, 3.2, 20);
  if (gray) { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#000'; g.fillRect(-30, -42, 60, 84); }
  c.uw = w; c.uh = h; return c;
}
/** phone charm: string + beads, vertical, 20 x 70 */
function buildCharm() {
  const w = 22, h = 72;
  const [c, g] = mk(w, h, RES * 2.6);
  g.translate(w / 2, 4);
  g.strokeStyle = '#5a5050'; g.lineWidth = .9; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 9, 3.2, 9.5, 0, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(0, 18); g.lineTo(0, 30); g.stroke();
  const beads = [[33, 4.6, '#f2b5c3'], [42.5, 4.8, '#7aa65a'], [51.5, 4.6, '#d9e6a6'], [59.5, 4.2, '#b7c35b'], [66, 2.6, '#9aa86a']];
  for (const [y, r, col] of beads) {
    const bg = g.createRadialGradient(-r * .35, y - r * .4, r * .1, 0, y, r);
    bg.addColorStop(0, '#fff'); bg.addColorStop(.25, col); bg.addColorStop(1, shade(col, -.25));
    g.fillStyle = bg; circle(g, 0, y, r); g.fill();
  }
  c.uw = w; c.uh = h; return c;
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = n >> 8 & 255, b = n & 255;
  const m = v => clamp(Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f), 0, 255);
  return `rgb(${m(r)},${m(gg)},${m(b)})`;
}
function buildCalendar() {
  const s = 86;
  const [c, g] = mk(s + 20, s + 20, RES * 1.6);
  g.translate(10, 10);
  g.shadowColor = 'rgba(60,40,40,.18)'; g.shadowBlur = 7; g.shadowOffsetY = 2;
  g.fillStyle = '#fff'; rrect(g, 0, 0, s, s, 13); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = '#e8453c'; g.font = font(700, 14, 'Inter'); g.textAlign = 'center'; g.fillText('FRI', s / 2, 24);
  g.fillStyle = '#151515'; g.font = font(300, 47, 'Inter'); g.fillText('13', s / 2, 69);
  c.uw = s + 20; c.uh = s + 20; return c;
}
/** coiled white cable, flat (top view) ~ 120 x 100 */
function buildCoil() {
  const w = 150, h = 120;
  const [c, g] = mk(w, h, RES * 1.6);
  g.translate(62, 60);
  g.lineCap = 'round';
  const loop = (dx, dy, rx, ry, rot) => {
    g.beginPath(); g.ellipse(dx, dy, rx, ry, rot, 0, TAU);
    g.strokeStyle = 'rgba(150,150,155,.75)'; g.lineWidth = 6.2; g.stroke();
    g.strokeStyle = '#fbfbfb'; g.lineWidth = 4.4; g.stroke();
  };
  g.shadowColor = 'rgba(70,60,60,.25)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
  loop(-8, 2, 40, 36, .3); loop(2, 4, 41, 37, .2); loop(12, 6, 40, 36, .1);
  g.shadowColor = 'transparent';
  // tail to plug
  g.beginPath(); g.moveTo(40, 22); g.quadraticCurveTo(55, 32, 66, 30);
  g.strokeStyle = 'rgba(150,150,155,.75)'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#fbfbfb'; g.lineWidth = 4.2; g.stroke();
  g.save(); g.translate(70, 29.5); g.rotate(-.12);
  g.fillStyle = '#f5f5f5'; rrect(g, -6, -4, 12, 8, 2.5); g.fill(); g.strokeStyle = '#aaa'; g.lineWidth = .6; g.stroke();
  g.fillStyle = '#b8bcc2'; rrect(g, 5, -2.5, 6, 5, 1.6); g.fill();
  g.restore();
  // loose end
  g.beginPath(); g.moveTo(-40, -18); g.quadraticCurveTo(-55, -40, -62, -52);
  g.strokeStyle = 'rgba(150,150,155,.6)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#fbfbfb'; g.lineWidth = 3.4; g.stroke();
  c.uw = w; c.uh = h; c.ox = 62; c.oy = 60; return c;
}
/** cable coil seen edge-on: the inline "0" ring, ~ 34 x 56 */
function buildRing() {
  const w = 44, h = 62;
  const [c, g] = mk(w, h, RES * 2.4);
  g.translate(w / 2, h / 2);
  for (let i = 0; i < 4; i++) {
    const dx = -4.5 + i * 3;
    g.beginPath(); g.ellipse(dx, 0, 12.5, 25, 0, 0, TAU);
    g.strokeStyle = 'rgba(120,122,128,.85)'; g.lineWidth = 4.6; g.stroke();
    const lg = g.createLinearGradient(-15, 0, 15, 0); lg.addColorStop(0, '#d9dadd'); lg.addColorStop(.5, '#ffffff'); lg.addColorStop(1, '#c9cacd');
    g.strokeStyle = lg; g.lineWidth = 3; g.stroke();
  }
  c.uw = w; c.uh = h; return c;
}

/* ------------------------------------------------------------- apes -- */
/** original cartoon ape portraits (stand-ins for the NFT art in the reference) */
const APES = [
  { bg: '#ef8a3a', fur: '#7a4f30', face: '#c99a6d', shirt: '#2f6d58', hat: 'hair', hatc: '#e86fb4', eyes: 'bored' },
  { bg: '#e6d64a', fur: '#3e3127', face: '#a7835c', shirt: '#e8e2cf', hat: 'captain', hatc: '#f1efe6', eyes: 'bored', smoke: '#6be2c8' },
  { bg: '#ef8a3a', fur: '#8b6a3e', face: '#d8b88d', shirt: '#4c5a2c', hat: 'cap', hatc: '#3f6a2e', eyes: 'sleepy' },
  { bg: '#ef8a3a', fur: '#5e3e26', face: '#b98b62', shirt: '#2b2b2b', hat: 'beanie', hatc: '#3a3a3a', eyes: 'bored' },
  { bg: '#3f7489', fur: '#8a6440', face: '#d9b088', shirt: '#cfcfcf', hat: 'none', eyes: 'wide' },
  { bg: '#2e3478', fur: '#6f7a3a', face: '#c6c08a', shirt: '#2d2d2d', hat: 'cap', hatc: '#d8b440', eyes: 'bored' },
];
const HERO_APE = { bg: '#7b697b', fur: '#6a4a2f', face: '#c49c74', shirt: 'hawaii', hat: 'halo', eyes: 'bored' };
function drawApe(g, s, a) {
  g.fillStyle = a.bg; g.fillRect(-s / 2, -s / 2, s, s);
  const u = s / 100;
  g.save(); g.scale(u, u);
  // shirt / shoulders
  if (a.shirt === 'hawaii') {
    g.fillStyle = '#d8333a'; g.beginPath(); g.ellipse(0, 58, 40, 26, 0, 0, TAU); g.fill();
    const r = rng(5);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = ['#f4f1e6', '#3a7d44', '#f2c14e', '#1f4f9a'][i % 4];
      const x = (r() - .5) * 70, y = 38 + r() * 30;
      circle(g, x, y, 1.4 + r() * 2.2); g.fill();
    }
    g.fillStyle = '#c42a32'; g.beginPath(); g.moveTo(-8, 34); g.lineTo(0, 50); g.lineTo(8, 34); g.closePath(); g.fill();
  } else {
    g.fillStyle = a.shirt; g.beginPath(); g.ellipse(0, 58, 38, 24, 0, 0, TAU); g.fill();
  }
  // neck
  g.fillStyle = a.fur; g.beginPath(); g.ellipse(0, 30, 14, 12, 0, 0, TAU); g.fill();
  // ears
  for (const sx of [-1, 1]) {
    g.fillStyle = a.fur; circle(g, sx * 24, -2, 8); g.fill();
    g.fillStyle = a.face; circle(g, sx * 24, -2, 4.4); g.fill();
  }
  // head
  g.fillStyle = a.fur; g.beginPath(); g.ellipse(0, -4, 22, 26, 0, 0, TAU); g.fill();
  // face plates
  g.fillStyle = a.face;
  g.beginPath(); g.ellipse(0, -9, 16, 9, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(0, 9, 14, 12, 0, 0, TAU); g.fill();
  // eyes
  for (const sx of [-1, 1]) {
    const ex = sx * 7, ey = -9;
    g.fillStyle = '#f6f2ea'; g.beginPath(); g.ellipse(ex, ey, 5, 3.8, 0, 0, TAU); g.fill();
    g.fillStyle = '#1b1b1b'; circle(g, ex + .6, ey + .6, 1.9); g.fill();
    if (a.eyes !== 'wide') {
      g.fillStyle = a.face; g.beginPath(); g.ellipse(ex, ey - (a.eyes === 'sleepy' ? .8 : 1.8), 5.6, 3.4, 0, PI, TAU); g.fill();
      g.strokeStyle = '#2a1d14'; g.lineWidth = .9; g.beginPath(); g.moveTo(ex - 5, ey - (a.eyes === 'sleepy' ? .4 : 1.4)); g.lineTo(ex + 5, ey - (a.eyes === 'sleepy' ? .4 : 1.4)); g.stroke();
    }
  }
  // nose + mouth
  g.fillStyle = '#3a2a1e'; circle(g, -2, 3, 1); g.fill(); circle(g, 2, 3, 1); g.fill();
  g.strokeStyle = '#3a2a1e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-8, 13); g.quadraticCurveTo(0, 15.5, 8, 12.5); g.stroke();
  g.fillStyle = '#f0ece0'; g.fillRect(-5, 12.6, 10, 2.2);
  if (a.smoke) { g.fillStyle = a.smoke; g.globalAlpha = .85; circle(g, 12, 16, 5); g.fill(); circle(g, 17, 10, 4); g.fill(); g.globalAlpha = 1; }
  // headwear
  if (a.hat === 'halo') {
    g.strokeStyle = '#f3d34a'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(0, -36, 17, 4.2, 0, 0, TAU); g.stroke();
  } else if (a.hat === 'hair') {
    g.fillStyle = a.hatc;
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 5 - 4, -24); g.lineTo(i * 6, -40 + Math.abs(i) * 3); g.lineTo(i * 5 + 4, -24); g.fill(); }
    g.fillStyle = '#6ae06a'; g.fillRect(-16, -27, 32, 4);
  } else if (a.hat === 'cap') {
    g.fillStyle = a.hatc; g.beginPath(); g.ellipse(0, -22, 22, 12, 0, PI, TAU); g.fill(); g.fillRect(-4, -24, 30, 5);
  } else if (a.hat === 'captain') {
    g.fillStyle = a.hatc; g.fillRect(-20, -36, 40, 13); g.fillStyle = '#222'; g.fillRect(-22, -25, 44, 4); g.fillStyle = '#d9b43c'; circle(g, 0, -30, 3); g.fill();
  } else if (a.hat === 'beanie') {
    g.fillStyle = a.hatc; g.beginPath(); g.ellipse(0, -20, 22, 15, 0, PI, TAU); g.fill(); g.fillRect(-22, -22, 44, 6);
  }
  g.restore();
}
function buildApe(a, s = 100, res = RES * 2) {
  const [c, g] = mk(s, s, res); g.translate(s / 2, s / 2); drawApe(g, s, a); c.uw = s; c.uh = s; return c;
}
function buildHero(gray) {
  const w = 246, h = 178;
  const [c, g] = mk(w, h, RES * 1.6);
  g.fillStyle = HERO_APE.bg; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h / 2 + 30); drawApe(g, 236, HERO_APE); g.restore();
  if (gray) {
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 0, w, h);
  }
  c.uw = w; c.uh = h; return c;
}

/* -------------------------------------------------------------- dots -- */
function makeDots(seed, n, rMin, rMax, { bias = 2.2 } = {}) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) out.push({
    x: r() * (W + 80) - 40, y: r() * (H + 60) - 30, r: rMin + (rMax - rMin) * Math.pow(r(), bias),
    vx: (r() - .5) * 26, vy: (r() - .5) * 18, ph: r(), z: .6 + r() * .8,
  });
  return out;
}
function drawDots(dots, t, color, { appear = -1, span = .15, alpha = 1 } = {}) {
  ctx.fillStyle = color; ctx.globalAlpha = alpha;
  for (const d of dots) {
    let s = 1;
    if (appear >= 0) s = E.back(seg(t, appear + d.ph * span, appear + d.ph * span + .1));
    if (s <= 0) continue;
    circle(ctx, d.x + d.vx * t * d.z, d.y + d.vy * t * d.z, d.r * s); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------ helpers -- */
function textW(str, f) { ctx.font = f; return ctx.measureText(str).width; }
function fillBG(c) { ctx.fillStyle = c; ctx.fillRect(-2, -2, W + 4, H + 4); }
function camo(t, base, tex, sp = 1) {
  fillBG(base);
  layer(tex, -60 - t * 7 * sp, -50 - t * 3.2 * sp);
}
function place(img, x, y, rot, s, alpha = 1) {
  if (s <= 0 || alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot * PI / 180); ctx.scale(s, s);
  ctx.drawImage(img, -(img.ox ?? img.uw / 2), -(img.oy ?? img.uh / 2), img.uw, img.uh);
  ctx.restore();
}
const deg = d => d * PI / 180;

/* sizes, measured once fonts are ready */
const SZ = {};
function measure() {
  const fit = (str, w, wt, fam) => { const base = 100; return base * w / textW(str, font(wt, base, fam)); };
  SZ.desk = fit("I'm going to", 262, 500, 'Inter');
  SZ.cap = fit('We are going to fly', 418, 500, 'Inter');
  SZ.early = fit('Early', 112, 600);
  SZ.access = fit('Access', 540, 600);
  SZ.apes = fit('for Apes', 178, 600);
  SZ.join = fit('Join', 196, 600);
  SZ.discord = fit('Discord', 357, 600);
  SZ.pill = fit('Accept', 112, 500);
  SZ.verify = fit('Verify', 64, 600);
  SZ.verified = fit('Verified', 138, 600);
  SZ.start = fit('Start trading', 396, 600);
  ctx.font = font(800, 100);
  const m = ctx.measureText('b');
  SZ.boba = 100 * 54 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
}

/* ================================================================ SCENES == */

/* ---- 0.00 – 1.80  desk objects  "I'm going to" -> "figure ⟡ ▢ this ◯ out." */
function sceneDesk(t) {
  fillBG('#f6f1f0');
  const fl = ctx.createLinearGradient(0, 330, 0, H);
  fl.addColorStop(0, 'rgba(228,223,222,0)'); fl.addColorStop(1, '#e4dfde');
  ctx.fillStyle = fl; ctx.fillRect(0, 330, W, H - 330);

  const drift = (a, b) => [lerp(a[0], b[0], E.io2(seg(t, 0, .62))), lerp(a[1], b[1], E.io2(seg(t, 0, .62)))];
  // keyboard
  {
    const [x, y, r, s, al] = kf(t, [[0, [232, 248, 58, 1, 1]], [.62, [236, 252, 62, 1, 1]], [.73, [218, 292, 20, .9, 1], E.io2], [.8, [252, 322, -10, .78, 1], E.out2], [.85, [232, 335, -22, .5, 0], E.in2]]);
    place(T.keyboard, x, y, r, s, al);
  }
  // notebook
  {
    const [x, y, r, s, al] = kf(t, [[0, [662, 320, 33, 1, 1]], [.62, [659, 322, 31, 1, 1]], [.8, [646, 272, 20, .95, 1]], [.87, [651, 272, 9, .85, 1]], [.9, [646, 286, -5, .72, 1]], [.94, [640, 292, -16, .3, 0], E.in2]]);
    place(T.notebook, x, y, r, s, al);
  }
  // calendar
  {
    const [x, y, r, s] = kf(t, [[0, [540, 150, 12, 1]], [.62, [542, 148, 14, 1]], [.8, [526, 150, 8, 1]], [.835, [526, 150, 8, 0], E.in2]]);
    place(T.calendar, x, y, r, s);
  }
  // coil -> ring
  if (t < .8) {
    const [x, y, r, s] = kf(t, [[0, [375, 345, 0, 1]], [.62, [372, 342, -3, 1]], [.73, [366, 312, -12, .9]], [.8, [390, 306, -20, .8]]]);
    const sq = seg(t, .68, .8);
    ctx.save(); ctx.translate(x, y); ctx.scale(lerp(1, .45, E.in2(sq)), 1); ctx.translate(-x, -y);
    place(T.coil, x, y, r, s); ctx.restore();
  }
  if (t >= .74) {
    const [x, y, s] = kf(t, [[.74, [380, 310, .9]], [.8, [392, 306, 1.4]], [.87, [507, 286, 1.42], E.lin], [.95, [565, 247, 1.42], E.out3]]);
    const wob = t < .95 ? Math.cos((t - .74) * 70) : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(lerp(1, .55 + .45 * Math.abs(wob), seg(t, .74, .9) * (1 - seg(t, .9, .96))), 1);
    place(T.ring, 0, 0, 0, s, seg(t, .74, .78)); ctx.restore();
  }
  // cup
  {
    const [x, y, r, s] = kf(t, [[0, [328, 150, 38, 1.9]], [.62, [332, 148, 35, 1.9]], [.8, [356, 146, 6, 1.35]], [.835, [408, 152, 0, 1.0]], [.87, [404, 222, 0, .95]], [.95, [391, 243, 0, 1.1], E.out3]]);
    place(T.cup, x, y, r, s);
  }
  // charm
  {
    const [x, y, r, s] = kf(t, [[0, [443, 172, -40, 1.5]], [.62, [446, 170, -37, 1.5]], [.8, [420, 224, -14, 1.3]], [.9, [341, 246, 8, 1.1]], [1, [338, 245, 10, 1.1]]]);
    place(T.charm, x, y, r, s);
  }
  // copy
  ctx.fillStyle = '#383232'; ctx.textBaseline = 'alphabetic';
  if (t < .775) {
    const s = lerp(1, .9, E.in2(seg(t, .66, .775)));
    ctx.save(); ctx.translate(CX, 257); ctx.scale(s, s);
    ctx.font = font(500, SZ.desk, 'Inter'); ctx.textAlign = 'center'; ctx.fillText("I'm going to", 0, 11);
    ctx.restore();
  } else {
    ctx.font = font(500, SZ.desk, 'Inter'); ctx.textAlign = 'left';
    const y = 268;
    const tok = (str, t0, x0, x1) => {
      if (t < t0) return;
      const p = E.out3(seg(t, t0, t0 + .16)), s = lerp(.8, 1, E.back(seg(t, t0, t0 + .12)));
      ctx.save(); ctx.translate(lerp(x0, x1, p), y); ctx.scale(s, s); ctx.fillText(str, 0, 0); ctx.restore();
    };
    tok('figure', .775, 204, 181);
    tok('this', .825, 528, 432);
    tok('out', .915, 628, 607);
    if (t >= 1.1) ctx.fillText('.', 607 + textW('out', ctx.font), y);
  }
}

/* ---- 1.80 – 3.50  photo sequence with caption  "We are going to fly" */
function caption(t) {
  const words = [['We', 1.8], ['are', 2.233], ['going', 2.40], ['to', 2.70], ['fly', 2.967]];
  const str = words.filter(w => t >= w[1]).map(w => w[0]).join(' ');
  ctx.font = font(500, SZ.cap, 'Inter'); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 1;
  ctx.fillStyle = '#fff'; ctx.fillText(str, CX, 262);
  ctx.shadowColor = 'transparent';
}
function sceneCeiling(t) {
  const lt = t - 1.8, z = 1 + lt * .05;
  ctx.save(); ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY);
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#e9eae8'); bg.addColorStop(.5, '#dcdddb'); bg.addColorStop(1, '#c8cac9');
  fillBG(bg);
  // tile seams / beams
  ctx.strokeStyle = 'rgba(150,152,150,.55)'; ctx.lineWidth = 2;
  for (const [a, b, c, d] of [[300, -10, 560, 380], [-10, 236, 900, 120], [-10, 330, 260, 300], [600, 160, 884, 300]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(330, 0); ctx.lineTo(884, 0); ctx.lineTo(884, 90); ctx.lineTo(460, 200); ctx.closePath(); ctx.fill();
  // fluorescent fixture top-left
  ctx.save(); ctx.translate(0, 0); ctx.rotate(-.18);
  ctx.fillStyle = '#f3f6f2'; ctx.fillRect(-40, -10, 330, 52);
  ctx.strokeStyle = 'rgba(80,150,120,.55)'; ctx.lineWidth = 2;
  for (let x = -30; x < 290; x += 9) { ctx.beginPath(); ctx.moveTo(x, -8); ctx.lineTo(x + 6, 40); ctx.stroke(); }
  ctx.restore();
  // round diffuser
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.ellipse(160, 325, 100 - i * 14, 42 - i * 6, -.06, 0, TAU);
    ctx.fillStyle = i % 2 ? '#e6e7e6' : '#c3c5c4'; ctx.fill();
  }
  ctx.fillStyle = '#9fa2a1'; circle(ctx, 160, 325, 6); ctx.fill();
  // sprinkler
  ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.ellipse(117, 184, 12, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3d2a1a'; ctx.fillRect(111, 184, 12, 8);
  // dark underside band
  const ub = ctx.createLinearGradient(0, 380, 0, H);
  ub.addColorStop(0, '#5b5e60'); ub.addColorStop(1, '#2c2e30');
  ctx.fillStyle = ub; ctx.beginPath(); ctx.moveTo(0, 420); ctx.lineTo(884, 340); ctx.lineTo(884, H); ctx.lineTo(0, H); ctx.fill();
  // pipes
  const pipe = (x1, y1, x2, y2, w) => {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a), ny = Math.cos(a);
    const g = ctx.createLinearGradient(x1 + nx * w / 2, y1 + ny * w / 2, x1 - nx * w / 2, y1 - ny * w / 2);
    g.addColorStop(0, '#4c4f52'); g.addColorStop(.35, '#b9bcbd'); g.addColorStop(.55, '#e9ebeb'); g.addColorStop(1, '#6d7072');
    ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  pipe(-10, 432, 900, 322, 20); pipe(-10, 462, 900, 356, 15); pipe(300, 470, 900, 400, 10); pipe(560, 160, 900, 128, 12); pipe(700, 250, 700, 300, 14);
  pipe(690, 236, 900, 196, 12);
  ctx.fillStyle = '#52565a'; circle(ctx, 570, 368, 13); ctx.fill();
  // light fixture bottom
  ctx.save(); ctx.translate(230, 470); ctx.rotate(-.12);
  ctx.fillStyle = '#e6ece8'; ctx.fillRect(0, 0, 400, 40);
  ctx.fillStyle = 'rgba(120,190,160,.55)'; for (let x = 6; x < 396; x += 12) ctx.fillRect(x, 4, 7, 32);
  ctx.restore();
  ctx.restore();
  // butterfly
  const flap = 1 - .1 * Math.abs(Math.sin(lt * 9));
  const bw = 228;
  ctx.save(); ctx.translate(447, 232 - lt * 6); ctx.rotate(deg(-2)); ctx.scale(flap, 1);
  ctx.drawImage(IMG.monarch, -bw / 2, -bw * 264 / 620 / 2, bw, bw * 264 / 620); ctx.restore();
}
function sceneSky(t) {
  const lt = t - 2.233;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#2d6fae'); g.addColorStop(.45, '#2366a7'); g.addColorStop(1, '#1b5592');
  fillBG(g);
  const v = ctx.createRadialGradient(-60, 260, 10, -60, 260, 360);
  v.addColorStop(0, 'rgba(150,190,225,.55)'); v.addColorStop(1, 'rgba(150,190,225,0)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // plane
  const pw = 230;
  ctx.save(); ctx.translate(452 + lt * 40, 252 - lt * 34); ctx.rotate(deg(-36));
  ctx.drawImage(IMG.plane, -pw / 2, -pw * 517 / 545 / 2, pw, pw * 517 / 545); ctx.restore();
  // building corner
  ctx.fillStyle = '#3c4650'; ctx.beginPath(); ctx.moveTo(58, H); ctx.lineTo(200, 398); ctx.lineTo(242, H); ctx.fill();
  ctx.fillStyle = '#58646f'; ctx.beginPath(); ctx.moveTo(130, H); ctx.lineTo(200, 398); ctx.lineTo(242, H); ctx.fill();
  ctx.strokeStyle = 'rgba(30,35,40,.7)'; ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(200 - i * 25, 398 + i * 17); ctx.lineTo(200 + i * 7, 398 + i * 17); ctx.stroke(); }
  ctx.fillStyle = '#1e252c'; ctx.fillRect(330, H - 4, 80, 4);
}
function sceneShuttle(t) {
  const lt = t - 2.65, im = IMG.shuttle;
  const sw = 900, sh = 506, sx = 462, sy = 40 - lt * 46;
  ctx.filter = 'hue-rotate(14deg) saturate(1.55) contrast(1.08) brightness(.95)';
  ctx.drawImage(im, sx, sy, sw, sh, 0, 0, W, H);
  ctx.filter = 'none';
}
function scenePorthole(t) {
  const lt = t - 3.067;
  const z = lerp(1.3, 1, E.out3(seg(lt, 0, .3))) + lt * .02;
  ctx.save(); ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY);
  fillBG('#1c1d20');
  const C = [452, 252], R = 362;
  // window content
  ctx.save(); circle(ctx, C[0], C[1], R); ctx.clip();
  const sp = ctx.createLinearGradient(0, 0, 0, 340);
  sp.addColorStop(0, '#05060b'); sp.addColorStop(1, '#0d1220');
  ctx.fillStyle = sp; ctx.fillRect(0, -100, W, 700);
  const r = rng(3); ctx.fillStyle = '#fff';
  for (let i = 0; i < 120; i++) { ctx.globalAlpha = .2 + r() * .6; circle(ctx, 110 + r() * 680, -60 + r() * 380, r() * .9 + .2); ctx.fill(); }
  ctx.globalAlpha = 1;
  const ER = 880, ex = 452, ey = 350 + ER;
  const glow = ctx.createRadialGradient(ex, ey, ER - 6, ex, ey, ER + 26);
  glow.addColorStop(0, 'rgba(120,185,255,.85)'); glow.addColorStop(.35, 'rgba(90,150,255,.35)'); glow.addColorStop(1, 'rgba(60,110,255,0)');
  ctx.fillStyle = glow; circle(ctx, ex, ey, ER + 26); ctx.fill();
  ctx.save(); circle(ctx, ex, ey, ER); ctx.clip();
  const ew = 1000, eh = ew * 1275 / 1920;
  ctx.filter = 'brightness(1.25) saturate(1.2)'; ctx.drawImage(IMG.earth, 0, 150, 1920, 1125, ex - ew / 2, 335, ew, eh * 1125 / 1275); ctx.filter = 'none';
  const sh = ctx.createRadialGradient(ex, 345, 10, ex, 345, 420);
  sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(1, 'rgba(10,20,50,.25)');
  ctx.fillStyle = sh; ctx.fillRect(0, 330, W, 200);
  ctx.restore();
  // sun + flare
  const sx = 615, sy = 105;
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 90);
  sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(.08, 'rgba(255,250,235,.95)'); sg.addColorStop(.3, 'rgba(255,220,170,.25)'); sg.addColorStop(1, 'rgba(255,220,170,0)');
  ctx.fillStyle = sg; circle(ctx, sx, sy, 90); ctx.fill();
  ctx.strokeStyle = 'rgba(255,245,230,.5)'; ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2, l = i % 2 ? 40 : 75; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); ctx.stroke(); }
  for (const [f, rr, col] of [[.35, 14, 'rgba(255,190,120,.25)'], [.55, 24, 'rgba(140,190,255,.18)'], [.78, 40, 'rgba(255,170,110,.12)']]) {
    ctx.fillStyle = col; circle(ctx, lerp(sx, 330, f), lerp(sy, 300, f), rr); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,170,90,.16)'; ctx.lineWidth = 10; circle(ctx, 330, 290, 95); ctx.stroke();
  ctx.restore();
  // ring
  const rings = [[364, 4, '#f1f3f5'], [369, 5, '#7f858c'], [376, 6, '#f4f6f7'], [383, 5, '#9ca1a7'], [390, 6, '#5e636a'], [399, 10, '#c9cdd2'], [411, 12, '#43474c'], [426, 18, '#2a2c30']];
  for (const [rr, w, c] of rings) { ctx.strokeStyle = c; ctx.lineWidth = w; circle(ctx, C[0], C[1], rr); ctx.stroke(); }
  const hl = ctx.createLinearGradient(100, 0, 790, 0);
  hl.addColorStop(0, 'rgba(255,255,255,.35)'); hl.addColorStop(.3, 'rgba(255,255,255,0)'); hl.addColorStop(.8, 'rgba(0,0,0,0)'); hl.addColorStop(1, 'rgba(255,255,255,.25)');
  ctx.strokeStyle = hl; ctx.lineWidth = 60; circle(ctx, C[0], C[1], 395); ctx.stroke();
  ctx.fillStyle = '#8c9197';
  for (let i = 0; i < 24; i++) { const a = i * TAU / 24; circle(ctx, C[0] + Math.cos(a) * 444, C[1] + Math.sin(a) * 444, 3.2); ctx.fill(); }
  ctx.restore();
}

/* ---- 3.50 – 4.63  flat porthole -> blue "Early Access" */
function sceneFlatPort(t) {
  fillBG('#312e34');
  layer(T.camoPort, -80 - t * 10, -60);
  const s = lerp(1, 1.05, seg(t, 3.5, 3.73)) * lerp(1, 2.6, E.in3(seg(t, 3.73, 3.78)));
  ctx.fillStyle = '#7bc0ee'; ctx.beginPath(); ctx.ellipse(410, 250, 380 * s, 262 * s, 0, 0, TAU); ctx.fill();
}
function sceneBlue(t) {
  fillBG('#7bc0ee');
  const bp = seg(t, 3.95, 4.12);
  if (bp > 0) {
    ctx.save(); ctx.translate(CX, CY); const s = lerp(.85, 1, E.out3(bp)); ctx.scale(s, s); ctx.translate(-CX, -CY);
    layer(T.blueBlobs, -50 - t * 10, -40 + t * 2, 1, E.out2(bp)); ctx.restore();
  }
  drawDots(T.dotsBlue, t - 3.8, '#25272c', { appear: .02, span: .18 });
  // white comet
  if (t > 3.77 && t < 4.36) {
    const [x, y, r, L, ang] = kf(t, [[3.77, [660, 330, 280, 0, 0]], [3.8, [640, 300, 232, 0, 0]], [3.87, [690, 242, 190, 0, 0]], [3.93, [640, 192, 118, 160, -.05]], [4.0, [455, 172, 26, 48, -.1]], [4.13, [282, 160, 11, 58, -.08]], [4.27, [20, 230, 12, 70, -.35], E.lin], [4.36, [-90, 260, 12, 70, -.4], E.lin]]);
    ctx.fillStyle = '#fff';
    const tr = r * (t < 3.95 ? .45 : 1);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    if (L > 0) { capsule(ctx, x - Math.cos(ang) * (L + r * .6), y - Math.sin(ang) * (L + r * .6), x, y, tr); ctx.fill(); }
  }
  // "Early"
  if (t > 3.84 && t < 4.2) {
    const s = kf(t, [[3.84, .55], [3.93, 1, E.back], [4.13, 1.16], [4.2, 1.5, E.in2]]);
    const rot = kf(t, [[3.84, -.1], [3.93, 0], [4.13, .06], [4.2, .02]]);
    const al = 1 - seg(t, 4.17, 4.2);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(452, 249); ctx.rotate(rot); ctx.scale(s, s);
    ctx.font = font(600, SZ.early); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1b2939';
    ctx.fillText('Early', 0, 0); ctx.restore();
  }
  // "Access"
  if (t >= 4.19 && t < 4.515) {
    const [sx, sy] = kf(t, [[4.19, [1.7, .55]], [4.27, [1.16, .96], E.out3], [4.33, [1.12, 1.02]], [4.4, [1, 1], E.io2], [4.44, [1, 1]], [4.47, [.89, .95], E.in2], [4.5, [.7, .72], E.in2], [4.56, [.3, .3], E.in2]]);
    ctx.save(); ctx.translate(CX, 250); ctx.scale(sx, sy);
    ctx.font = font(600, SZ.access); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#24272c';
    ctx.fillText('Access', 0, 0); ctx.restore();
  }
  // dark iris opening into "for Apes"
  if (t >= 4.48) {
    const [x, y, r] = kf(t, [[4.48, [300, 190, 0]], [4.5, [300, 190, 26]], [4.53, [475, 255, 140], E.out2], [4.57, [445, 250, 338], E.out2], [4.6, [442, 250, 380]], [4.635, [441, 250, 560], E.in2]]);
    ctx.save(); circle(ctx, x, y, r); ctx.clip(); sceneApes(t); ctx.restore();
  }
}

/* ---- 4.50 – 5.60  "for Apes" with orbiting ape cards */
const CARDS = [
  { a: -162.5, r: 223, rot: -8, s: 84, sq: 1, img: 0, t0: 4.57 },
  { a: -94.5, r: 166, rot: -6, s: 80, sq: 1, img: 1, t0: 4.66 },
  { a: -30.3, r: 242, rot: 9, s: 80, sq: 1, img: 2, t0: 4.62 },
  { a: 146.4, r: 236, rot: -11, s: 82, sq: .72, img: 3, t0: 4.6 },
  { a: 78.4, r: 168, rot: -14, s: 74, sq: .94, img: 4, t0: 4.57 },
  { a: 13, r: 246, rot: -26, s: 72, sq: .9, img: 5, t0: 4.6 },
];
const OMEGA = -42;   // deg/s, counter-clockwise drift of the constellation
function cardPos(c, t) {
  const p = seg(t, c.t0, c.t0 + .34);
  const rr = c.r * (0.12 + .88 * E.back(p)) * (1 + (t - 5.3) * .03);
  const a = deg(c.a + OMEGA * (t - 5.3) + (1 - E.out3(p)) * 150);
  return [CX + Math.cos(a) * rr, 250 + Math.sin(a) * rr * .98, p];
}
function sceneApes(t) {
  camo(t, '#222124', T.camoApes);
  const tilt = E.io2(seg(t, 5.32, 5.62));
  ctx.save(); ctx.translate(CX, CY - 70 * tilt); ctx.rotate(deg(-9 * tilt)); ctx.scale(1 + .08 * tilt, 1 + .08 * tilt); ctx.translate(-CX, -CY);
  // trails
  ctx.lineCap = 'round';
  for (const c of [CARDS[3], CARDS[4], CARDS[1]]) {
    const p = seg(t, c.t0, c.t0 + .34);
    if (p <= .02 || p >= .98) continue;
    ctx.beginPath();
    for (let k = 0; k <= 12; k++) {
      const tt = t - .22 * k / 12; if (tt < c.t0) break;
      const [x, y] = cardPos(c, tt); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = `rgba(255,255,255,${.95 * (1 - p)})`; ctx.lineWidth = 4.5; ctx.stroke();
  }
  // "for Apes"
  {
    const s = lerp(1.75, 1, spring(t - 4.5, 2.2, 7)) + Math.sin(t * 3) * .01;
    const gap = lerp(.15, 1, E.out3(seg(t, 4.55, 4.72)));
    const apesCol = t < 4.78 ? '#f3dba6' : '#e4f0d4';
    ctx.save(); ctx.translate(CX, 252); ctx.scale(s, s);
    ctx.font = font(600, SZ.apes); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const wf = textW('for', ctx.font), ws = textW(' ', ctx.font) * gap, wa = textW('Apes', ctx.font), tot = wf + ws + wa;
    ctx.fillStyle = '#f8f6f8'; ctx.fillText('for', -tot / 2, 0);
    ctx.fillStyle = apesCol; ctx.fillText('Apes', -tot / 2 + wf + ws, 0);
    ctx.restore();
  }
  // cards
  CARDS.forEach((c, i) => {
    const [x, y, p] = cardPos(c, t);
    if (t < c.t0) return;
    const grow = E.back(seg(t, c.t0, c.t0 + .2));
    const blob = 1 - seg(p, .18, .42);
    const wob = Math.sin(t * 2.4 + i) * 4;
    const s = c.s * grow;
    ctx.save(); ctx.translate(x, y); ctx.rotate(deg(c.rot + wob + blob * 40)); ctx.scale(1 + blob * .25, c.sq * (1 - blob * .25));
    // thickness
    ctx.fillStyle = '#e7f2cf';
    for (let k = 6; k > 0; k--) { rrect(ctx, -s / 2 + k * .9, -s / 2 + k * 1.1, s, s, lerp(9, s * .45, blob)); ctx.fill(); }
    ctx.fillStyle = blob > 0 ? `rgb(${lerp(238, 246, blob) | 0},${lerp(244, 224, blob) | 0},${lerp(214, 168, blob) | 0})` : '#eef5dc';
    rrect(ctx, -s / 2, -s / 2, s, s, lerp(9, s * .45, blob)); ctx.fill();
    if (blob < 1) {
      ctx.globalAlpha = 1 - blob; ctx.save(); rrect(ctx, -s / 2 + 2.5, -s / 2 + 2.5, s - 5, s - 5, 7); ctx.clip();
      ctx.drawImage(T.apes[c.img], -s / 2 + 2.5, -s / 2 + 2.5, s - 5, s - 5); ctx.restore(); ctx.globalAlpha = 1;
    }
    ctx.restore();
  });
  drawDots(T.dotsApes, t - 4.5, 'rgba(255,255,255,.9)', { alpha: 1 - seg(t, 4.6, 4.9) });
  ctx.restore();
}

/* ---- 5.47 – 5.93  colour waves */
function waveClip(base, amp, ph, tilt = 0) {
  ctx.beginPath(); ctx.moveTo(-10, H + 10);
  for (let x = -10; x <= W + 10; x += 12) {
    const y = base + amp * Math.sin(x / 150 + ph) + amp * .45 * Math.sin(x / 63 + ph * 1.7) + (CX - x) * tilt;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W + 10, H + 10); ctx.closePath();
}
function waves(t) {
  const L = [
    { k: [[5.47, 580], [5.53, 420, E.out2], [5.6, 150], [5.66, -120, E.in2]], amp: 30, tilt: .28, draw: () => { fillBG('#f4bc6c'); layer(T.orangeBlobs, -80 - t * 40, -60 - t * 30); } },
    { k: [[5.575, 580], [5.64, 200, E.out2], [5.74, -120, E.in2]], amp: 26, tilt: -.06, draw: () => fillBG('#ccf4d4') },
    { k: [[5.66, 580], [5.73, 250, E.out2], [5.82, -140, E.in2]], amp: 34, tilt: .1, draw: () => { fillBG('#c86cf0'); layer(T.purpleBlobs, -70 - t * 50, -50 - t * 20); } },
    { k: [[5.8, 600], [5.86, 210, E.out2], [5.93, -160, E.in2]], amp: 30, tilt: .12, draw: () => sceneDiscord(t) },
  ];
  L.forEach((l, i) => {
    const b = kf(t, l.k);
    if (t < l.k[0][0] || b > H + 60) return;
    ctx.save(); waveClip(b, l.amp, t * 9 + i * 1.3, l.tilt * seg(b, -100, 500)); ctx.clip(); l.draw(); ctx.restore();
  });
}

/* ---- 5.80 – 7.16  "Join Discord" invite card */
const SPARKS_D = [
  [348, 80, 12, 5.93, .45], [352, 100, 9, 6.12, .3], [78, 268, 18, 6.02, .42], [72, 255, 6, 6.0, .2],
  [358, 420, 12, 6.1, .42], [357, 411, 7, 6.35, .25], [90, 272, 7, 6.3, .22], [360, 414, 12, 6.37, .28],
  [170, 465, 6, 6.55, .25], [330, 70, 6, 6.6, .3],
];
function sceneDiscord(t, bg = true) {
  if (bg) camo(t, '#242124', T.camoDiscord);
  const enter = seg(t, 5.8, 5.95);
  const rot = deg(lerp(-13, 0, E.out3(enter)));
  const ty = lerp(260, 0, E.out3(enter));
  const drift = (t - 6) * 9;
  ctx.save(); ctx.translate(CX + drift, CY + ty); ctx.rotate(rot); ctx.scale(lerp(1.12, 1, E.out2(enter)), lerp(1.12, 1, E.out2(enter))); ctx.translate(-CX, -CY);
  // card
  ctx.fillStyle = '#333336'; rrect(ctx, 92, 85, 268, 340, 22); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.04)'; ctx.lineWidth = 1.5; ctx.stroke();
  // icon
  ctx.fillStyle = '#ba90f3'; rrect(ctx, 145, 101, 160, 162, 34); ctx.fill();
  drawCat(ctx, 225, 186, 104, '#fff', { blink: t > 6.82 && t < 6.88 ? 1 : 0 });
  // pills
  const pressed = seg(t, 6.6, 6.68);
  const pw = lerp(215, 230, E.back(pressed)), px = 222 - pw / 2;
  ctx.fillStyle = pressed > 0 ? mixHex('#ffffff', '#e1ccfc', E.out2(pressed)) : '#211e21';
  if (pressed > 0 && pressed < .4) ctx.fillStyle = '#f6efff';
  rrect(ctx, px, 284, pw, 50, 25); ctx.fill();
  ctx.font = font(500, SZ.pill); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = pressed > .3 ? '#2b2433' : '#fff';
  ctx.fillText(pressed > .3 ? 'Accepted' : 'Accept', 222, 310);
  ctx.fillStyle = '#211e21'; rrect(ctx, 118, 351, 214, 50, 25); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText('Decline', 225, 377);
  // headline
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const jIn = E.out3(seg(t, 5.84, 5.96));
  ctx.save(); ctx.translate(lerp(40, 0, jIn), 0);
  ctx.font = font(600, SZ.join); ctx.fillStyle = '#fbfbfb'; ctx.fillText('Join', 453, 255); ctx.restore();
  const dIn = E.out3(seg(t, 5.88, 6.06));
  ctx.save(); ctx.translate(458, 338); ctx.transform(1, 0, lerp(-.28, 0, dIn), 1, 0, 0); ctx.rotate(deg(lerp(9, 0, dIn)));
  ctx.scale(lerp(1.15, 1, dIn), lerp(1.15, 1, dIn));
  ctx.font = font(600, SZ.discord); ctx.fillStyle = '#7172ee'; ctx.fillText('Discord', 0, 0); ctx.restore();
  // sparkles
  for (const [x, y, r, t0, d] of SPARKS_D) {
    const p = seg(t, t0, t0 + d); if (p <= 0 || p >= 1) continue;
    sparkle(x, y, r * Math.sin(p * PI), '#c9a8f5', p * .6);
  }
  // press splash
  if (t > 6.6 && t < 6.74) {
    const p = seg(t, 6.6, 6.74);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .3; circle(ctx, 224 + Math.cos(a) * 26 * E.out2(p), 306 + Math.sin(a) * 18 * E.out2(p), 4 * (1 - p)); ctx.fill(); }
  }
  ctx.restore();
}
function mixHex(a, b, p) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = s => Math.round(lerp(pa >> s & 255, pb >> s & 255, p));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}
/** the blue cursor blob that presses Accept, then grows into the dark circle */
function cursor(t) {
  if (t < 6.33 || t > 7.12) return;
  const drift = (t - 6) * 9;
  const [x, y, r, L, a] = kf(t, [[6.33, [600, 600, 40, 120, -2.55]], [6.45, [400, 425, 36, 110, -2.5], E.out2], [6.56, [232, 318, 18, 30, -2.4], E.out2], [6.6, [224, 306, 12, 0, 0]], [6.68, [226, 300, 7, 0, 0]], [6.8, [186, 309, 9, 0, 0]], [6.93, [171, 309, 11, 0, 0]], [7.0, [165, 303, 14, 0, 0]], [7.07, [162, 278, 74, 0, 0], E.out2], [7.12, [165, 272, 92, 0, 0], E.out2]]);
  const dx = t < 7.0 ? drift : 0;
  ctx.fillStyle = t < 7.08 ? '#5b63ee' : mixHex('#5b63ee', '#2c2533', seg(t, 7.08, 7.11));
  if (L > 1) { capsule(ctx, x + dx, y, x + dx - Math.cos(a) * L, y - Math.sin(a) * L, r); ctx.fill(); }
  else { circle(ctx, x + dx, y, r); ctx.fill(); }
}

/* ---- 7.03 – 8.50  white "Verify" -> "Verified" */
function sceneWhite(t) {
  fillBG('#fefefe');
  { const bp = E.out2(seg(t, 7.1, 7.22)); ctx.save(); ctx.translate(CX, CY); ctx.scale(lerp(.8, 1, bp), lerp(.8, 1, bp)); ctx.translate(-CX, -CY);
    layer(T.lavBlobs, -60 - t * 8, -50 + Math.sin(t) * 4, 1, bp); ctx.restore(); }
  drawDots(T.dotsWhite, t - 7.05, '#2c2a31', { appear: 0, span: .25 });
  drawDots(T.dotsWhiteG, t - 7.05, '#a9a5ad', { appear: .05, span: .25 });
  const morph = seg(t, 7.63, 7.76);
  if (morph < 1 && t >= 7.13) {
    // "Verify" card (portrait, grayscale)
    const s = E.back(seg(t, 7.13, 7.24));
    const [sx, sy] = kf(t, [[7.5, [1, 1]], [7.58, [.9, 1.14], E.out2], [7.63, [.95, 1.08]]]);
    ctx.save(); ctx.translate(444, 255); ctx.scale(s * sx, s * sy); ctx.rotate(deg(kf(t, [[7.13, 6], [7.24, 1], [7.47, 0]])));
    ctx.fillStyle = '#3e3545'; rrect(ctx, -106, -152, 212, 306, 14); ctx.fill();
    ctx.fillStyle = '#d6cfd8'; rrect(ctx, -78, -133, 160, 200, 5); ctx.fill();
    ctx.save(); rrect(ctx, -76, -131, 156, 196, 4); ctx.clip();
    ctx.drawImage(T.heroGray, -76 - 30, -131, 216, 196 * 1.0 * 216 / 156 * .72);
    ctx.restore();
    // pill + presser
    const [prx, pry, prr, ps] = kf(t, [[7.13, [-4, 140, -38, .8]], [7.2, [-4, 98, -10, 1], E.out2], [7.27, [-10, 96, -28, 1.05]], [7.33, [-6, 102, -20, 1]], [7.47, [-6, 108, 0, 1]], [7.53, [-6, 110, 0, .9]]]);
    if (t < 7.32) {
      ctx.fillStyle = '#fff'; ctx.save(); ctx.translate(prx + 6, pry + 24); ctx.rotate(deg(prr));
      rrect(ctx, -46, -26, 92, 64, 22); ctx.fill(); ctx.restore();
    }
    ctx.save(); ctx.translate(prx, pry); ctx.rotate(deg(prr)); ctx.scale(ps, ps);
    ctx.fillStyle = '#ece4f6'; rrect(ctx, -54, -23, 108, 46, 23); ctx.fill();
    ctx.fillStyle = '#2d2833'; ctx.font = font(600, SZ.verify); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Verify', 0, 1);
    ctx.restore();
    ctx.restore();
  }
  if (morph > 0) {
    // "Verified" card (landscape, colour)
    const s = lerp(.82, 1, E.back(morph)) * lerp(1, .97, seg(t, 8.0, 8.33));
    ctx.save(); ctx.translate(445, 255); ctx.scale(s * lerp(.75, 1, E.back2(morph)), s * lerp(1.1, 1, E.out3(morph)));
    ctx.fillStyle = '#3e3545'; rrect(ctx, -145, -155, 290, 310, 20); ctx.fill();
    ctx.fillStyle = '#d8d0dc'; rrect(ctx, -125, -124, 250, 181, 7); ctx.fill();
    ctx.save(); rrect(ctx, -123, -122, 246, 177, 6); ctx.clip();
    ctx.drawImage(T.hero, -123, -122, 246, 177);
    ctx.globalAlpha = 1 - seg(t, 7.66, 7.74); ctx.drawImage(T.heroGray, -123, -122, 246, 177); ctx.globalAlpha = 1;
    // shine sweep
    const u1 = kf(t, [[7.64, -150], [7.95, 170, E.io2]]), u0 = kf(t, [[7.85, -150], [8.1, 170, E.io2]]);
    if (u1 > u0) {
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath();
      const sl = .55;
      ctx.moveTo(u0 + 122 * sl, -122); ctx.lineTo(u1 + 122 * sl, -122); ctx.lineTo(u1 - 55 * sl, 55); ctx.lineTo(u0 - 55 * sl, 55); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#f3e6fe'; rrect(ctx, -84, 79, 168, 46, 23); ctx.fill();
    ctx.fillStyle = '#2d2833'; ctx.font = font(600, SZ.verified); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Verified', 0, 103);
    ctx.restore();
  }
  // dark circle travelling into the card
  if (t >= 7.1 && t < 7.56) {
    const [x, y, r] = kf(t, [[7.1, [165, 272, 92]], [7.2, [183, 247, 102]], [7.27, [208, 205, 112]], [7.33, [232, 202, 120]], [7.47, [325, 213, 58], E.in2], [7.56, [410, 235, 0], E.in2]]);
    ctx.fillStyle = '#2c2533'; circle(ctx, x, y, r); ctx.fill();
  }
}
function bandOverDiscord(t) {
  // discord scene squeezed into a closing vertical band
  const hw = kf(t, [[7.03, 470], [7.07, 262, E.out2], [7.1, 112, E.out2], [7.13, 60], [7.165, 0, E.in2]]);
  if (hw <= 0) return;
  ctx.save(); ctx.beginPath();
  for (let y = -5; y <= H + 5; y += 10) { const k = (y - CY) / CY; ctx.lineTo(CX - hw * (.8 + .2 * k * k) + 2, y); }
  for (let y = H + 5; y >= -5; y -= 10) { const k = (y - CY) / CY; ctx.lineTo(CX + hw * (.8 + .2 * k * k) + 2, y); }
  ctx.closePath(); ctx.clip();
  camo(t, '#242124', T.camoDiscord);
  const sx = clamp(hw / 580, .2, 1) * (hw > 400 ? lerp(1, 1.25, seg(hw, 400, 470)) : 1), sy = lerp(.7, 1, seg(hw, 100, 470));
  ctx.translate(CX, CY); ctx.scale(Math.min(1, sx), sy); ctx.translate(-CX, -CY);
  sceneDiscord(t, false);
  ctx.restore();
}

/* ---- 8.33 – 8.72  nested star iris */
function sceneStars(t) {
  sceneStartBG(t);
  const Rb = kf(t, [[8.33, 1700], [8.47, 900, E.lin], [8.53, 430, E.lin], [8.57, 330], [8.6, 230], [8.63, 110], [8.67, 82], [8.71, 0, E.in2]]);
  const Ro = kf(t, [[8.33, 1250], [8.4, 950, E.lin], [8.47, 600, E.lin], [8.53, 235, E.lin], [8.57, 110], [8.6, 20], [8.62, 0]]);
  const Rh = kf(t, [[8.33, 950], [8.4, 560, E.lin], [8.47, 255, E.lin], [8.53, 22, E.lin], [8.55, 0]]);
  const rot = kf(t, [[8.33, .55], [8.71, -.35, E.lin]]);
  const star = (R, rr) => starPath(ctx, CX, 250, R, rr - PI / 4, .5);
  if (Rb > 0) {
    ctx.save(); star(Rb, rot); ctx.clip();
    fillBG('#4587e1'); layer(T.blueStarBlobs, -100 + t * 30, -80);
    if (t > 8.615 && t < 8.69) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(CX - 18, 240, 7, 9, .3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(CX - 22, 258, 6, 5, .2, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  if (Ro > 0) {
    ctx.save(); star(Ro, rot + .28); ctx.clip();
    fillBG('#e77e4b'); layer(T.orangeStarBlobs, -100 - t * 30, -80);
    ctx.restore();
  }
  if (Rh > 0) {
    ctx.save(); star(Rh, rot + .1); ctx.clip();
    const s = Math.min(1, Rh / 285);
    ctx.translate(CX, 250); ctx.scale(s, s); ctx.translate(-CX, -250);
    sceneWhite(t);
    ctx.restore();
  }
}

/* ---- 8.68 – 9.63  "Start trading" */
function sceneStartBG(t) { camo(t, '#242124', T.camoCat); }
function sceneStart(t) {
  sceneStartBG(t);
  const zoom = kf(t, [[9.33, 1], [9.5, .8, E.io2], [9.6, .45, E.in2]]);
  const big = kf(t, [[8.69, 2.4], [8.74, 2.08, E.out2], [8.8, 1.2, E.io2], [8.93, .93, E.out2], [9.0, 1]]);
  ctx.font = font(600, SZ.start); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const full = textW('Start trading', ctx.font), wS = textW('Start ', ctx.font);
  const letters = 'trading'.split('');
  const shown = seg(t, 8.95, 9.02);
  const lineW = lerp(wS * .82, full, E.out3(shown));
  const ax = lerp(434 + (wS - textW('Start', ctx.font)) / 2 * big, 468, E.out3(shown)) * (1 - seg(t, 9.33, 9.6)) + 443 * seg(t, 9.33, 9.6);
  ctx.save(); ctx.translate(ax, 249); ctx.scale(zoom * big, zoom * big);
  const x0 = -lineW / 2, y = SZ.start * .36;
  ctx.fillStyle = '#fbfbfb';
  ctx.fillText('Start', x0, y);
  // ink splash on "Start" at the start of the scene
  if (t < 8.86) {
    const p = seg(t, 8.69, 8.86);
    for (const [dx, dy, r] of [[.62, -.45, 3.4], [.7, .15, 2.6], [.4, .3, 2.2]]) {
      circle(ctx, x0 + wS * dx + dx * 18 * p, y * dy * 2 - SZ.start * .25 + dy * 30 * p, r * (1 - p)); ctx.fill();
    }
  }
  let x = x0 + wS;
  letters.forEach((ch, i) => {
    const t0 = 8.955 + i * .003;
    const p = E.back(seg(t, t0, t0 + .045)), gap = 26 * (1 - E.out3(seg(t, 8.98, 9.2)));
    const cw = textW(ch, ctx.font);
    if (p > 0) {
      ctx.save(); ctx.translate(x + gap + cw / 2, y - SZ.start * .3); ctx.scale(p, p); ctx.fillText(ch, -cw / 2, SZ.start * .3); ctx.restore();
    }
    x += cw;
  });
  // sparkles
  const twk = (x, y, r, a, b) => { const p = seg(t, a, b); if (p > 0 && p < 1) sparkle(x, y, r * Math.sin(p * PI), '#ffffff'); };
  const ex = x;
  twk(x0 + wS + 18, -38, 9, 9.0, 9.5);
  twk(ex + 6, -24, 9, 9.0, 9.42);
  twk(x0 + wS + 60, 28, 4, 9.1, 9.5);
  twk(ex - 34, 40, 4, 9.15, 9.55);
  twk(ex - 18, -46, 3, 9.25, 9.6);
  ctx.restore();
}

/* ---- 9.63 – 11.80  cat mark -> "boba" wordmark */
function sceneCat(t) {
  sceneStartBG(t);
  const w = kf(t, [[9.633, 392], [9.667, 340, E.out2], [9.7, 280, E.out2], [9.73, 232, E.out2], [9.8, 198, E.out2], [9.87, 176, E.out2], [9.93, 165, E.out2], [10.0, 158, E.out2], [10.1, 152], [10.78, 152], [10.9, 74, E.io3], [11.8, 75]]);
  const [sx, sy] = kf(t, [[9.98, [1, 1]], [10.02, [1.12, .9]], [10.07, [.92, 1.08]], [10.13, [1, 1]], [10.23, [1, 1]], [10.27, [1.12, .9]], [10.33, [1, 1]], [10.75, [1, 1]], [10.8, [1.08, .94]], [10.86, [.94, 1.06]], [10.95, [1, 1]]]);
  const blink = kf(t, [[10.03, 0], [10.07, 1, E.lin], [10.11, 0, E.lin], [10.6, 0], [10.64, 1, E.lin], [10.68, 0, E.lin]]);
  const look = kf(t, [[10.3, 0], [10.4, 2.4], [10.55, 2.4], [10.62, -1.5], [10.85, 0]]);
  const rot = kf(t, [[10.7, 0], [10.78, -.12], [10.92, .05], [11.05, 0]]);
  const x = kf(t, [[10.78, 443], [10.92, 341, E.out3]]);
  const y = kf(t, [[9.633, 252], [10.78, 255], [10.92, 255]]);
  drawCat(ctx, x, y, w, '#fff', { blink, sx, sy, rot, look });
  // wordmark letters
  if (t > 10.78) {
    ctx.font = font(800, SZ.boba); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
    const L = [
      { ch: 'b', x: 403, w: 44, t0: 10.79, d: .16, from: [470, 0, .22] },
      { ch: 'o', x: 451, w: 45, t0: 10.86, d: .2, from: [452, -36, 0], o: true },
      { ch: 'b', x: 500, w: 44, t0: 10.88, d: .27, from: [625, 0, .2] },
      { ch: 'a', x: 546, w: 37, t0: 10.97, d: .23, from: [660, 0, .16] },
    ];
    for (const l of L) {
      if (t < l.t0) continue;
      const lt = t - l.t0;
      const p = E.back(seg(lt, 0, l.d)), app = E.back(seg(lt, 0, .1));
      const m = ctx.measureText(l.ch), ink = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, fx = l.w / ink;
      let lx = lerp(l.from[0], l.x, p), ly = 282 + lerp(l.from[1], 0, p), r = lerp(l.from[2], 0, p), s = app;
      if (l.o) {
        const drop = E.back(seg(t, 11.33, 11.5));
        s = app * lerp(.7, 1, drop); ly = lerp(282 - 16, 282 - 4, drop); lx = l.x;
      }
      ctx.save(); ctx.translate(lx + l.w / 2, ly - SZ.boba * .26); ctx.rotate(r); ctx.scale(s * fx, s);
      ctx.fillText(l.ch, -m.actualBoundingBoxRight + ink / 2, SZ.boba * .26); ctx.restore();
    }
    // bubbles around the "o"
    for (const [bx, by, br, a, b] of [[438, 222, 3, 10.86, 11.3], [445, 231, 2.4, 10.9, 11.3], [437, 238, 2, 10.95, 11.25]]) {
      const p = seg(t, a, b); if (p <= 0 || p >= 1) continue;
      circle(ctx, bx, by - p * 14, br * Math.sin(p * PI)); ctx.fill();
    }
  }
}

/* ============================================================= RENDER == */
function render(t) {
  t = clamp(t, 0, DURATION - 1e-4);
  ctx.setTransform(K, 0, 0, K, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'transparent';
  ctx.imageSmoothingQuality = 'high';
  if (t < 1.8) sceneDesk(t);
  else if (t < 3.5) {
    if (t < 2.233) sceneCeiling(t); else if (t < 2.65) sceneSky(t); else if (t < 3.067) sceneShuttle(t); else scenePorthole(t);
    caption(t);
  }
  else if (t < 3.775) sceneFlatPort(t);
  else if (t < 4.635) sceneBlue(t);
  else if (t < 5.47) sceneApes(t);
  else if (t < 5.93) { sceneApes(t); waves(t); }
  else if (t < 7.03) { sceneDiscord(t); cursor(t); }
  else if (t < 8.33) { sceneWhite(t); bandOverDiscord(t); cursor(t); }
  else if (t < 8.71) sceneStars(t);
  else if (t < 9.633) sceneStart(t);
  else sceneCat(t);
}

/* ================================================================ INIT == */
async function init() {
  resize();
  RES = Math.min(2.6, Math.max(1.2, K));
  await Promise.all([
    loadImg('monarch', 'assets/img/monarch.png'), loadImg('plane', 'assets/img/plane.png'),
    loadImg('shuttle', 'assets/img/shuttle.jpg'), loadImg('earth', 'assets/img/earth.jpg'),
    document.fonts.load(font(600, 40)), document.fonts.load(font(800, 40)), document.fonts.load(font(500, 40)),
    document.fonts.load(font(500, 40, 'Inter')), document.fonts.load(font(300, 40, 'Inter')), document.fonts.load(font(700, 40, 'Inter')),
  ]);
  measure();
  const camoMask = blobMask(1000, 640, { scale: 120, thr: .52, seed: 4, oct: 3, warp: 1.1, sx: 1, sy: 1.25 });
  T.camoApes = tint(camoMask, '#2b2a2c');
  T.camoDiscord = tint(camoMask, '#313033');
  T.camoCat = tint(camoMask, '#2b2a2b');
  T.camoPort = tint(blobMask(1000, 640, { scale: 140, thr: .55, seed: 9, oct: 2, warp: 1 }), '#29262b');
  T.blueBlobs = pebbles(1000, 620, 21, 46, 9, 60, '#a2cff1');
  T.lavBlobs = pebbles(1000, 620, 33, 46, 9, 62, '#e8ddfb');
  T.orangeBlobs = tint(blobMask(1100, 700, { scale: 110, thr: .55, seed: 41, oct: 2, warp: 1 }), '#f8d09c');
  T.purpleBlobs = tint(blobMask(1100, 700, { scale: 105, thr: .6, seed: 52, oct: 2, warp: 1 }), '#e4a8fc');
  T.blueStarBlobs = tint(blobMask(1100, 700, { scale: 120, thr: .54, seed: 63, oct: 2, warp: 1 }), '#459ce1');
  T.orangeStarBlobs = tint(blobMask(1100, 700, { scale: 110, thr: .52, seed: 74, oct: 2, warp: 1 }), '#e4964b');
  T.dotsBlue = makeDots(5, 22, 1.8, 9.5, { bias: 1.6 });
  T.dotsApes = makeDots(6, 8, 1, 2.5);
  T.dotsWhite = makeDots(7, 13, 1.8, 9, { bias: 1.6 });
  T.dotsWhiteG = makeDots(8, 8, 2, 6);
  T.keyboard = buildKeyboard(); T.notebook = buildNotebook(); T.calendar = buildCalendar();
  T.coil = buildCoil(); T.ring = buildRing(); T.cup = buildCup(); T.charm = buildCharm();
  T.apes = APES.map(a => buildApe(a));
  T.hero = buildHero(false); T.heroGray = buildHero(true);
  start();
}

/* =========================================================== PLAYBACK == */
const ui = { play: document.getElementById('play'), icon: document.getElementById('playIcon'), scrub: document.getElementById('scrub'), time: document.getElementById('time') };
let playing = true, clock = 0, last = 0;
const params = new URLSearchParams(location.search);
function setPlaying(p) {
  playing = p; ui.icon.setAttribute('d', p ? 'M3 2h3v10H3zM8 2h3v10H8z' : 'M3 1.5l9 5.5-9 5.5z');
}
function frame(now) {
  const dt = last ? (now - last) / 1000 : 0; last = now;
  if (playing) { clock += Math.min(dt, .1); if (clock >= DURATION) clock = params.has('once') ? DURATION - 1e-3 : clock % DURATION; }
  render(clock);
  ui.scrub.value = Math.round(clock * 1000);
  ui.time.textContent = `${clock.toFixed(2)} / ${DURATION.toFixed(2)}`;
  requestAnimationFrame(frame);
}
function start() {
  if (params.has('clean')) document.getElementById('bar').classList.add('hidden');
  if (params.has('t')) { clock = parseFloat(params.get('t')) || 0; setPlaying(false); }
  window.__render = t => { clock = t; setPlaying(false); render(t); };
  window.__ready = true;
  requestAnimationFrame(frame);
}
ui.play.addEventListener('click', () => setPlaying(!playing));
ui.scrub.addEventListener('input', () => { clock = ui.scrub.value / 1000; setPlaying(false); });
addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); }
  if (e.code === 'ArrowRight') { clock = Math.min(DURATION, clock + (e.shiftKey ? 1 : 1 / 30)); setPlaying(false); }
  if (e.code === 'ArrowLeft') { clock = Math.max(0, clock - (e.shiftKey ? 1 : 1 / 30)); setPlaying(false); }
  if (e.code === 'Home') clock = 0;
});
addEventListener('resize', () => { const k = K; resize(); if (K !== k) render(clock); });
init();
