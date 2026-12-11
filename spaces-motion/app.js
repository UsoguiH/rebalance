/* Spaces — motion recreation.
   Timeline is expressed in source-video frames (60.83 fps): every keyframe table below
   was measured from the reference recording, frame by frame. */
(() => {
'use strict';

const FPS = 60.83;
const LOOP_END = 245;          // last frame before the loop restarts
const CUT = 148.5;             // hard cut from "Spaces" to "Your world"
const D2R = Math.PI / 180;

/* ------------------------------------------------------------------ helpers */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Monotone cubic (Fritsch–Carlson) interpolation over [[x,y],...]
function track(pts) {
  const n = pts.length, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0] || 0; m[n - 1] = d[n - 2] || 0;
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return x => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

/* ------------------------------------------------------------- keyframes */
// camera: [frame, phone width on stage (px), dynamic-island centre y (px)]
const CAM_A = [[1,552,111],[17,552,111],[21,560,110.5],[25,594,109],[29,620,109],[33,654,110.5],[37,683,112.5],[41,709,114.5],[45,742,116.5],[49,753,116],[53,756,114],[57,758,112],[61,760,110.5],[65,765,107.5],[69,768,104.5],[73,773,102],[77,778,99.5],[81,782,97.5],[85,786,96.5],[89,791,94.5],[93,793,94.5],[97,797,94],[101,799,93.5],[105,801,93],[109,803,93],[148.5,803,93]];
const CAM_B = [[148.5,517,116.5],[153,509,113.5],[157,528,95.5],[161,550,73.5],[165,568,57],[169,592,30.5],[173,613,11.7],[178,642,-15],[186,666,-33],[198,678,-41],[245,680,-42]];
const camAw = track(CAM_A.map(k => [k[0], k[1]])), camAy = track(CAM_A.map(k => [k[0], k[2]]));
const camBw = track(CAM_B.map(k => [k[0], k[1]])), camBy = track(CAM_B.map(k => [k[0], k[2]]));

// scene A — content block vertical offset (Studio heading measured per frame)
const kDelta = track([[1,312],[34,312],[37,309],[40,294],[43,285],[46,275],[49,268],[52,259],[55,249],[58,237],[61,229],[64,216],[67,201],[70,186],[73,170],[76,152],[79,134],[82,115],[85,95],[88,74],[91,51],[94,37],[97,21],[100,11],[103,5],[106,1.6],[109,0.3],[112,0]]);
// scene A — cards / ring
const kW    = track([[1,214],[37,214],[40,200],[43,175],[46,150],[49,130],[52,116],[55,106],[58,99],[61,96],[64,93],[67,88],[70,80],[73,72],[76,65],[79,58],[82,52],[85,47],[88,43],[91,40],[94,37],[97,35]]);
const kH    = track([[1,278],[37,278],[40,240],[43,205],[46,166],[49,140],[52,119],[55,104],[58,92],[61,84],[64,73],[67,64],[70,58],[73,53],[76,50],[79,47],[82,44],[85,41],[88,38],[91,36],[94,34],[97,34]]);
const kGap  = track([[1,8],[46,6.5],[58,4.5],[70,3.5],[90,3]]);
const kCurv = track([[1,0],[38,0],[41,1/900],[43,1/450],[46,1/200],[49,1/172],[52,1/150],[55,1/135],[58,1/128],[61,1/130],[64,1/128],[67,1/125],[70,1/122],[73,1/117],[76,1/112],[82,1/100],[88,1/90],[94,1/82]]); // 1/R
const kPhi  = track([[1,0],[43,0],[46,2],[49,6],[52,11.8],[55,17.6],[58,25],[61,26],[64,31.4],[67,37.7],[70,44.5],[73,51.3],[76,60.4],[79,68],[82,76],[85,84],[88,92],[94,106],[100,120]]);
const kZf   = track([[1,0],[42,0],[46,30],[49,70],[52,100],[58,120],[64,120],[76,105],[85,85],[94,60]]); // ring pushed toward camera
const kTilt = track([[1,0],[44,0],[52,5],[58,11],[66,15],[76,18],[86,19]]);
const kFront= track([[1,290],[43,288],[49,288],[55,290],[58,290],[61,279],[67,277],[73,266],[79,238],[85,196],[91,150],[97,118],[100,113.5]]); // y of the ring's front
const kRow  = track([[1,0],[80,0],[84,0.15],[88,0.5],[91,0.74],[94,0.91],[96,0.98],[98,1]]);
const kRad  = track([[1,22],[40,22],[50,17],[58,14],[70,11],[85,9],[90,10],[95,13]]);
const kTxt  = track([[1,1],[42,1],[50,0.7],[58,0.25],[64,0]]);
const kBlurY = track([[1,7],[12,6.2],[20,5],[30,3.6],[40,2.2],[46,0.9],[51,0]]);
const kBlurX = track([[1,3.5],[20,2.4],[30,1.8],[40,1.2],[46,0.5],[50,0]]);
// orbs
const SWAP = 96;
const kOrbD   = track([[96,34],[100,35.5],[104,37]]);
const kOrbDsel= track([[96,34],[100,37.5],[106,44]]);
const kOrbR   = track([[96,0.42],[99,0.5]]);
const kOrbSh  = track([[96,0.25],[103,1]]);
const kHalo   = track([[99,0],[110,1]]);
// touch indicator
const kTouchA = track([[1,1],[89,1],[95,0.55],[100,0]]);

// scene B — your world
const kColShift = track([[158,0],[166,-5],[171,-11],[174,-16],[178,-34],[186,-40],[200,-41]]);
const kTiltA   = track([[168,0],[171,0.25],[174,0.6],[178,1.0],[186,1.25],[200,1.3]]);
const kOBlur   = track([[154,0],[158,0.8],[162,2.5],[166,5],[170,8],[176,11],[186,13]]);
const kOAlpha  = track([[162,1],[167,0.8],[171,0.45],[175,0.22],[180,0.12],[190,0.08]]);
const kOScale  = track([[160,1],[185,0.94]]);
const kFBlur   = track([[158,0],[162,1.2],[165,1.6],[168,0.4],[170,0]]);
const kSelX    = track([[156,3.5],[166,71.5]]);
const kSelW    = track([[156,64],[160,74],[163,68],[166,60]]);
const kIcon    = track([[158,0],[165,1]]);

/* ---------------------------------------------------------------- noise */
function makeRng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function makeNoise(seed) {
  const rnd = makeRng(seed), p = new Uint8Array(512), v = new Float32Array(256);
  for (let i = 0; i < 256; i++) { p[i] = i; v[i] = rnd(); }
  for (let i = 255; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  const h = (x, y) => v[p[(p[x & 255] + y) & 255]];
  const n = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
  return (x, y) => { let s = 0, a = 0.5; for (let i = 0; i < 5; i++) { s += a * n(x, y); x = x * 2.02 + 17.3; y = y * 2.02 + 9.1; a *= 0.5; } return s / 0.97; };
}
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// fluid "ink marble" texture via domain-warped fbm
function marble(w, h, stops, seed, scale = 2.2, warp = 3.6) {
  const fbm = makeNoise(seed), c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h), cols = stops.map(hex);
  const ramp = t => {
    t = clamp(t, 0, 0.9999) * (cols.length - 1); const i = Math.floor(t), f = t - i, f2 = f * f * (3 - 2 * f);
    return [0, 1, 2].map(k => cols[i][k] + (cols[i + 1][k] - cols[i][k]) * f2);
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x / w * scale, py = y / w * scale;
    const qx = fbm(px, py), qy = fbm(px + 5.2, py + 1.3);
    const rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2), ry = fbm(px + warp * qx + 8.3, py + warp * qy + 2.8);
    let v = fbm(px + warp * rx, py + warp * ry);
    v = clamp((v - 0.22) / 0.56, 0, 1);
    const col = ramp(v * 0.85 + rx * 0.15);
    const o = (y * w + x) * 4; img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); return c;
}

/* ---------------------------------------------------------- card textures */
const W0 = 214, H0 = 278, NS = 16, SW = W0 / NS;
const FONT = 'Inter,"SF Pro Text",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif';
const CARDS = [ // arc index on the strip, palette, labels, slot in final orb row
  { id: 'pink',   i: -3, slot: 5, stops: ['#8f2a5c', '#c4507c', '#e47b97', '#f5aab2'], t: 'Music',   s: 'Done for today', n: '' ,        seed: 11 },
  { id: 'teal',   i: -2, slot: 4, stops: ['#064f63', '#0f7e95', '#1fa2b5', '#5fcbd5'], t: 'Reading', s: '2 left today',   n: 'Next at 19:30', seed: 23 },
  { id: 'lilac',  i: -1, slot: 3, stops: ['#7a6a8c', '#a090b0', '#c2b4ca', '#ddd3e0'], t: 'Body',    s: 'Done for today', n: '',         seed: 37 },
  { id: 'blue',   i:  0, slot: 2, stops: ['#0a3896', '#155ecb', '#2c8de6', '#79c6f7'], t: 'Studio',  s: '3 left today',   n: 'Next at 11:00', seed: 41 },
  { id: 'mag',    i:  1, slot: 1, stops: ['#7a1ea3', '#ad3dcc', '#d661e6', '#f297f1'], t: 'Writing', s: '3 left today',   n: 'Next at 10:00', seed: 53 },
  { id: 'orange', i:  2, slot: 0, stops: ['#a2311a', '#d2511f', '#ec7629', '#f7a547'], t: 'Cooking', s: '1 left today',   n: 'Next at 18:00', seed: 67 },
];
const TEX = {};
function buildCardTextures() {
  for (const c of CARDS) {
    const m = marble(44, 57, c.stops, c.seed, 1.4, 3.0);
    const base = document.createElement('canvas'); base.width = W0 * 2; base.height = H0 * 2;
    const b = base.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(m, 0, 0, base.width, base.height);
    const g = b.createLinearGradient(0, 0, 0, base.height);
    g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,.10)');
    b.fillStyle = g; b.fillRect(0, 0, base.width, base.height);
    const txt = document.createElement('canvas'); txt.width = W0 * 2; txt.height = H0 * 2;
    const t = txt.getContext('2d'); t.scale(2, 2); t.fillStyle = '#fff'; t.textBaseline = 'alphabetic';
    t.shadowColor = 'rgba(0,0,40,.18)'; t.shadowBlur = 3;
    t.font = `500 22px ${FONT}`; t.fillText(c.t, 13, 46);
    t.globalAlpha = .88; t.font = `400 12.5px ${FONT}`; t.fillText(c.s, 13.5, 64);
    if (c.n) { t.globalAlpha = .92; t.font = `400 12px ${FONT}`; t.fillText(c.n, 13.5, 248); }
    t.shadowBlur = 0;
    const done = c.id === 'lilac' || c.id === 'pink' ? 5 : (c.id === 'blue' ? 2 : 1);
    const sw = (W0 - 26 - 4 * 3) / 5;
    for (let k = 0; k < 5; k++) { t.globalAlpha = k < done ? .92 : .34; t.beginPath(); t.roundRect(13 + k * (sw + 3), 257, sw, 3.4, 1.7); t.fill(); }
    TEX[c.id] = { base: base.toDataURL('image/jpeg', 0.9), text: txt.toDataURL('image/png') };
  }
}

/* -------------------------------------------------------- disc thumbnails */
function paint(fn, size = 96) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  x.save(); fn(x, size); x.restore(); return c.toDataURL('image/jpeg', 0.88);
}
const lg = (x, x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(s[0], s[1])); return g; };
const rg = (x, cx, cy, r0, r1, stops) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; };
const blob = (x, cx, cy, rx, ry, rot, col) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); x.fillStyle = col; x.fill(); };
function petals(x, cx, cy, n, len, wid, c0, c1, rot = 0) {
  for (let k = 0; k < n; k++) {
    const a = rot + k / n * Math.PI * 2; x.save(); x.translate(cx, cy); x.rotate(a);
    x.beginPath(); x.ellipse(len * .5, 0, len * .5, wid, 0, 0, Math.PI * 2);
    x.fillStyle = lg(x, 0, 0, len, 0, [[0, c0], [1, c1]]); x.fill(); x.restore();
  }
}
const IMG = {
  citrus: (x, s) => { x.fillStyle = lg(x, 0, 0, 0, s, [[0, '#9a958f'], [1, '#6f6b66']]); x.fillRect(0, 0, s, s);
    [[22, '#e2552f'], [48, '#ea6a34'], [74, '#e4592e']].forEach(([cx, c]) => { blob(x, cx, 50, 15, 15, 0, '#f2b38a'); blob(x, cx, 50, 12.5, 12.5, 0, c); petals(x, cx, 50, 8, 11, 1.6, 'rgba(255,190,150,.65)', 'rgba(255,190,150,0)'); }); },
  dog: (x, s) => { x.fillStyle = lg(x, 0, 0, s, s, [[0, '#d8cdbf'], [1, '#b2a493']]); x.fillRect(0, 0, s, s);
    blob(x, 60, 58, 30, 22, -0.5, '#3a271c'); blob(x, 42, 40, 16, 13, 0.2, '#5b3c2a'); blob(x, 34, 36, 4, 3, 0, '#120c08'); blob(x, 70, 70, 18, 10, -0.4, '#6d4a33'); },
  room: (x, s) => { x.fillStyle = lg(x, 0, 0, s, s, [[0, '#f1a24c'], [.5, '#dc7a31'], [1, '#b8561f']]); x.fillRect(0, 0, s, s);
    x.fillStyle = '#7b3510'; x.fillRect(30, 28, 22, 52); x.fillStyle = '#ffd59a'; x.fillRect(58, 22, 18, 26); blob(x, 66, 72, 14, 6, 0, '#8c4318'); blob(x, 20, 20, 10, 10, 0, 'rgba(255,230,180,.6)'); },
  door: (x, s) => { x.fillStyle = lg(x, 0, 0, 0, s, [[0, '#d0602a'], [1, '#b2441b']]); x.fillRect(0, 0, s, s);
    x.beginPath(); x.moveTo(34, 0); x.lineTo(62, 0); x.lineTo(48, 46); x.closePath(); x.fillStyle = lg(x, 0, 0, 0, 46, [[0, '#2d66c4'], [1, '#5f8fd8']]); x.fill();
    x.fillStyle = 'rgba(80,20,0,.25)'; x.fillRect(0, 60, s, 36); },
  sunset: (x, s) => { x.fillStyle = lg(x, 0, 0, s * .3, s, [[0, '#a98bb0'], [.45, '#d9a3a8'], [.75, '#eab09a'], [1, '#c5a0b8']]); x.fillRect(0, 0, s, s); },
  pinkFlower: (x, s) => { x.fillStyle = '#5a2b33'; x.fillRect(0, 0, s, s); for (let r = 0; r < 4; r++) petals(x, 48, 48, 14 - r * 2, 44 - r * 10, 7 - r, ['#c42f58', '#d94068', '#e8638a', '#f28ab0'][r], ['#f07ba0', '#f597b6', '#f9b5cc', '#fcd0dc'][r], r * .2); blob(x, 48, 48, 6, 6, 0, '#a4204a'); },
  lotus: (x, s) => { x.fillStyle = rg(x, 48, 48, 4, 60, [[0, '#4a2f6a'], [1, '#231a3e']]); x.fillRect(0, 0, s, s);
    petals(x, 48, 50, 12, 38, 6, '#ff9cc6', '#e2337f', .1); petals(x, 48, 50, 10, 24, 5, '#ffc2dc', '#f0569a', .4); blob(x, 48, 50, 6, 6, 0, '#f6d35b'); },
  pinkFluffy: (x, s) => { x.fillStyle = '#f4c2d2'; x.fillRect(0, 0, s, s); for (let k = 0; k < 18; k++) { const r = makeRng(k + 5); blob(x, r() * s, r() * s, 10 + r() * 16, 8 + r() * 12, r() * 3, `rgba(255,${225 + (r() * 30) | 0},${235 + (r() * 20) | 0},.55)`); } },
  lavender: (x, s) => { x.fillStyle = lg(x, 0, 0, 0, s, [[0, '#b9c4e0'], [.3, '#cdb8de'], [1, '#6a4aa8']]); x.fillRect(0, 0, s, s);
    for (let k = 0; k < 9; k++) { x.strokeStyle = k % 2 ? '#7d5fc2' : '#55703c'; x.lineWidth = 6; x.beginPath(); x.moveTo(48, 30); x.lineTo(-40 + k * 22, s + 10); x.stroke(); } },
  coast: (x, s) => { x.fillStyle = lg(x, 0, 0, 0, s, [[0, '#7fc0dc'], [.45, '#2f8db3'], [1, '#1d6d90']]); x.fillRect(0, 0, s, s);
    const cols = ['#e9c890', '#d9835e', '#f2e2c6', '#c9a77a', '#e6b07c', '#b36a4c'];
    for (let k = 0; k < 16; k++) { const r = makeRng(k * 7 + 1); x.fillStyle = cols[k % cols.length]; x.fillRect(40 + r() * 50, 20 + r() * 40, 9, 8); } },
  coastWave: (x, s) => { x.fillStyle = lg(x, 0, 0, s, s, [[0, '#2a90a8'], [1, '#13617a']]); x.fillRect(0, 0, s, s);
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 7; x.beginPath(); x.moveTo(-5, 70); x.bezierCurveTo(30, 40, 60, 80, 100, 30); x.stroke();
    x.fillStyle = '#d9c7a6'; x.beginPath(); x.moveTo(0, 96); x.lineTo(0, 78); x.bezierCurveTo(30, 60, 60, 90, 96, 60); x.lineTo(96, 96); x.fill(); },
  water: (x, s) => { x.fillStyle = lg(x, 0, 0, s, s, [[0, '#7fd6e2'], [1, '#2fa8c4']]); x.fillRect(0, 0, s, s);
    x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 1.6; for (let k = 0; k < 12; k++) { x.beginPath(); x.ellipse(48, 48, 6 + k * 5, 3 + k * 3, 0.3, 0, Math.PI * 2); x.stroke(); } },
  silver: (x, s) => { x.fillStyle = '#2a2b30'; x.fillRect(0, 0, s, s); for (let k = 0; k < 9; k++) { x.strokeStyle = k % 2 ? '#e9eaee' : '#8b8d95'; x.lineWidth = 5 - k * .3; x.beginPath(); x.arc(50, 46, 6 + k * 6, k * .7, k * .7 + 3.6); x.stroke(); } },
  blueGrad: (x, s) => { x.fillStyle = rg(x, 40, 30, 4, 80, [[0, '#4b98d8'], [.6, '#2a72bd'], [1, '#1b579c']]); x.fillRect(0, 0, s, s); },
  night: (x, s) => { x.fillStyle = lg(x, 0, 0, 0, s, [[0, '#2a3a7a'], [1, '#121a3d']]); x.fillRect(0, 0, s, s);
    x.strokeStyle = 'rgba(210,140,255,.9)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 60); x.bezierCurveTo(30, 50, 60, 66, 96, 52); x.stroke();
    blob(x, 30, 40, 10, 18, 0, '#0d1230'); blob(x, 30, 22, 6, 6, 0, '#0d1230'); },
  olive: (x, s) => { x.fillStyle = rg(x, 48, 48, 4, 70, [[0, '#8c8d44'], [1, '#4c4f1e']]); x.fillRect(0, 0, s, s); for (let k = 0; k < 14; k++) { const r = makeRng(k + 40); blob(x, r() * s, r() * s, 3 + r() * 5, 3 + r() * 5, 0, `rgba(230,225,170,${.25 + r() * .4})`); } },
  green: (x, s) => { x.fillStyle = '#a7b52b'; x.fillRect(0, 0, s, s); for (let k = 0; k < 8; k++) { const r = makeRng(k + 70); blob(x, r() * s, r() * s, 6 + r() * 14, 3 + r() * 6, r() * 3, '#3e4b12'); } },
  holo: (x, s) => { x.fillStyle = lg(x, 0, 0, s, s, [[0, '#b7a6f2'], [.35, '#8fd3f0'], [.65, '#f2c4ee'], [1, '#9ea7f0']]); x.fillRect(0, 0, s, s);
    x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 6; x.beginPath(); x.moveTo(10, 90); x.bezierCurveTo(30, 20, 70, 80, 90, 6); x.stroke(); },
  sheep: (x, s) => { x.fillStyle = lg(x, 0, 0, 0, s, [[0, '#a8a27e'], [1, '#6f6a48']]); x.fillRect(0, 0, s, s); blob(x, 50, 58, 26, 20, 0, '#e6decb'); blob(x, 32, 44, 10, 12, 0.3, '#d8cdb5'); blob(x, 30, 42, 3, 3, 0, '#2b2418'); blob(x, 66, 32, 12, 14, 0, '#566a2c'); },
  pattern: (x, s) => { x.fillStyle = '#2b9c95'; x.fillRect(0, 0, s, s); const c = ['#f28c28', '#f2d14a', '#1c1c1c', '#e9e2d0'];
    for (let k = 0; k < 10; k++) { const r = makeRng(k + 90); x.fillStyle = c[k % 4]; x.save(); x.translate(r() * s, r() * s); x.rotate(r() * 3); x.fillRect(-10, -6, 20 + r() * 10, 12); x.restore(); } },
  vase: (x, s) => { x.fillStyle = '#d8cec2'; x.fillRect(0, 0, s, s); x.strokeStyle = '#5b7a3a'; x.lineWidth = 2; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(48, 80); x.lineTo(20 + k * 14, 30); x.stroke(); }
    for (let k = 0; k < 6; k++) blob(x, 18 + k * 12, 26 + (k % 2) * 8, 9, 8, 0, k % 2 ? '#e88fb0' : '#d8668f'); },
  peach: (x, s) => { x.fillStyle = '#efe3cf'; x.fillRect(0, 0, s, s); [[30, 40], [60, 34], [46, 66], [74, 62]].forEach(([a, b], k) => { blob(x, a, b, 14, 14, 0, '#ef9a3e'); blob(x, a, b, 9, 9, 0, '#f6c27a'); }); },
  plant: (x, s) => { x.fillStyle = '#dfe1dc'; x.fillRect(0, 0, s, s); for (let k = 0; k < 9; k++) { const r = makeRng(k + 120); blob(x, 30 + r() * 40, 20 + r() * 60, 5, 18, r() * 3, `rgba(150,160,150,${.5 + r() * .4})`); } },
  darkBottle: (x, s) => { x.fillStyle = '#121214'; x.fillRect(0, 0, s, s); x.fillStyle = '#e8e8ea'; x.beginPath(); x.roundRect(40, 18, 16, 14, 3); x.roundRect(34, 30, 28, 50, 8); x.fill(); },
  darkOrange: (x, s) => { x.fillStyle = '#1b1b1d'; x.fillRect(0, 0, s, s); x.fillStyle = '#e2671f'; x.fillRect(56, 0, 22, s); x.fillStyle = '#9b3a12'; x.fillRect(78, 0, 18, s); },
  redDark: (x, s) => { x.fillStyle = '#5c1b1b'; x.fillRect(0, 0, s, s); blob(x, 36, 52, 20, 26, .3, '#c0392b'); blob(x, 70, 30, 14, 20, 0, '#3e5a20'); },
  waveform: (x, s) => { x.fillStyle = '#fbfbfc'; x.fillRect(0, 0, s, s); x.fillStyle = '#e8432c'; const hs = [6, 12, 18, 26, 18, 24, 14, 8, 16, 10];
    hs.forEach((h, k) => { x.beginPath(); x.roundRect(27 + k * 4.4, 48 - h / 2, 2.4, h, 1.2); x.fill(); }); },
};
const DISC = {};
function buildDiscTextures() { for (const k in IMG) DISC[k] = paint(IMG[k]); }

/* --------------------------------------------------------------- DOM refs */
const $ = s => document.querySelector(s);
const stage = $('#stage'), phone = $('#phone'), sceneA = $('#sceneA'), sceneB = $('#sceneB');
const content = $('#content'), ring = $('#ring3d'), orbsEl = $('#orbs'), touch = $('#touch');
const touchTrail = touch.querySelector('.trail');
const mbY = $('#mbYb'), mbX = $('#mbXb');

/* ------------------------------------------------------------ build ring */
const slices = []; // {el, card, k}
function buildRing() {
  for (const c of CARDS) {
    for (let k = 0; k < NS; k++) {
      const el = document.createElement('div'); el.className = 'sl';
      el.style.width = (SW + 0.9) + 'px'; el.style.height = H0 + 'px';
      const pos = `${-k * SW}px 0px`;
      el.style.backgroundImage = `url(${TEX[c.id].base})`; el.style.backgroundSize = `${W0}px ${H0}px`; el.style.backgroundPosition = pos;
      el.style.webkitMaskSize = el.style.maskSize = `${W0}px ${H0}px`;
      el.style.webkitMaskPosition = el.style.maskPosition = pos;
      const b = document.createElement('b'); b.style.backgroundImage = `url(${TEX[c.id].text})`; b.style.backgroundSize = `${W0}px ${H0}px`; b.style.backgroundPosition = pos;
      el.appendChild(b); ring.appendChild(el); slices.push({ el, c, k });
    }
  }
}
const maskCache = new Map();
function cornerMask(rx, ry) {
  rx = Math.round(rx * 2) / 2; ry = Math.round(ry * 2) / 2; const key = rx + '|' + ry;
  let v = maskCache.get(key);
  if (!v) { v = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W0}' height='${H0}'><rect width='${W0}' height='${H0}' rx='${rx}' ry='${ry}'/></svg>`)}")`; maskCache.set(key, v); }
  return v;
}

const orbs = [];
function buildOrbs() {
  for (const c of CARDS) {
    const el = document.createElement('div'); el.className = 'orb';
    el.style.backgroundImage = `url(${TEX[c.id].base})`;
    if (c.id === 'blue') { const h = document.createElement('i'); h.className = 'halo'; el.appendChild(h); }
    const sh = document.createElement('i'); sh.className = 'sh'; el.appendChild(sh);
    orbsEl.appendChild(el); orbs.push({ el, c, sh, halo: el.querySelector('.halo') });
  }
  document.querySelectorAll('.orbTex').forEach(e => { e.style.backgroundImage = `url(${TEX.blue.base})`; e.style.backgroundSize = '160% auto'; e.style.backgroundPosition = '40% 40%'; });
}

/* ---------------------------------------------------------- build world */
const ROWS = { // r: items left→right (even rows: 7 centred, odd rows: 8 offset)
  '-1': ['coast','citrus','sunset','dog','sheep','waveform','silver','door'],
  0:  ['sheep','dog','citrus','night','darkOrange','waveform','silver'],
  1:  ['waveform','sheep','dog','citrus','sheep','dog','sheep','#Ferns'],
  2:  ['citrus','dog','#Leo','room','dog','room','citrus'],
  3:  ['sheep','dog','door','dog','#B22','door','sunset','pinkFlower'],
  4:  ['room','citrus','room','pinkFlower','room','pinkFlower','#Matisse'],
  5:  ['room','#Ferns','sheep','door','pinkFluffy','sunset','lotus','holo'],
  6:  ['door','sunset','lotus','waveform','lotus','silver','blueGrad'],
  7:  ['sunset','lotus','pinkFluffy','lavender','night','#Library','holo','water'],
  8:  ['#Lamp','lavender','night','coastWave','blueGrad','water','coast'],
  9:  ['lavender','silver','#Leo','coast','silver','coast','coastWave','silver'],
  10: ['night','coast','blueGrad','coast','waveform','olive','pattern'],
  11: ['coastWave','blueGrad','coast','water','olive','pattern','waveform','vase'],
  12: ['coast','waveform','pattern','vase','green','peach','redDark'],
  13: ['coast','pattern','vase','plant','plant','sheep','green','redDark'],
  14: ['olive','vase','plant','peach','darkBottle','#Ferns','plant'],
};
const RY0 = 158.9, RDY = 47.9, CDX = 55.05, DD = 39;
const focusDiscs = [];
function discFace(el, item) {
  if (item[0] === '#') { el.classList.add('txt'); if (item.length > 6) el.classList.add('sm'); el.textContent = item.slice(1); }
  else el.style.backgroundImage = `url(${DISC[item]})`;
}
function buildWorld() {
  const others = $('#others'), focus = $('#focus');
  for (const rk in ROWS) {
    const r = +rk, odd = Math.abs(r % 2) === 1, items = ROWS[rk], y = RY0 + r * RDY;
    items.forEach((item, idx) => {
      const x = odd ? 195 + (idx - 4 + 0.5) * CDX : 195 + (idx - 3) * CDX;
      const isFocus = idx === 4;
      if (isFocus) {
        const fd = document.createElement('div'); fd.className = 'fd';
        for (const z of [3, 2, 1]) { const rim = document.createElement('i'); rim.className = 'rim r' + z; rim.style.transform = `translateZ(${-z * 1.6}px)`; fd.appendChild(rim); }
        const face = document.createElement('div'); face.className = 'face'; discFace(face, item); fd.appendChild(face);
        focus.appendChild(fd); focusDiscs.push({ el: fd, x, y, r });
      } else {
        const d = document.createElement('div'); d.className = 'disc'; discFace(d, item);
        d.style.transform = `translate(${x - DD / 2}px,${y - DD / 2}px)`; others.appendChild(d);
      }
    });
  }
}

/* --------------------------------------------------------------- render */
let lastScene = '';
function setScene(s) {
  if (s === lastScene) return; lastScene = s;
  sceneA.style.display = s === 'A' ? 'block' : 'none';
  sceneB.style.display = s === 'B' ? 'block' : 'none';
  stage.classList.toggle('world', s === 'B');
}
function placePhone(w, iy) {
  const s = w / 423, left = 578 - w / 2, top = iy - 46 * s;
  phone.style.transform = `translate(${left}px,${top}px) scale(${s})`;
}

function m3(L, sx, sy, tx, ty, tz) { // column-major matrix3d string
  return `matrix3d(${L[0] * sx},${L[3] * sx},${L[6] * sx},0,${L[1] * sy},${L[4] * sy},${L[7] * sy},0,${L[2]},${L[5]},${L[8]},0,${tx},${ty},${tz},1)`;
}

let lastMask = '';
function renderA(f) {
  placePhone(camAw(f), camAy(f));

  // content block
  const delta = kDelta(f);
  content.style.transform = `translateY(${delta}px)`;
  const by = kBlurY(f), bx = kBlurX(f);
  if (by > 0.04) { mbY.setAttribute('stdDeviation', `0 ${by}`); content.style.filter = 'url(#mbY)'; } else content.style.filter = 'none';
  if (bx > 0.04) { mbX.setAttribute('stdDeviation', `${bx} 0`); ring.style.filter = 'url(#mbX)'; } else ring.style.filter = 'none';

  // touch indicator
  const ta = kTouchA(f);
  touch.style.opacity = ta;
  if (ta > 0) {
    const ty = 737 + (delta - 312), vel = Math.max(0, kDelta(f - 1) - delta);
    touch.style.transform = `translate(292px,${ty}px)`;
    touchTrail.style.height = (vel * 6.5) + 'px';
  }

  // ring / cards
  const showOrbs = f >= SWAP;
  ring.style.display = showOrbs ? 'none' : 'block';
  orbsEl.style.display = showOrbs ? 'block' : 'none';

  const W = kW(f), H = kH(f), gap = kGap(f), phi = kPhi(f) * D2R, tilt = kTilt(f) * D2R;
  const cx = 195, m = kRow(f), mo = clamp(m * 1.8, 0, 1);
  const p = W + gap, R1 = 6 * p / (2 * Math.PI), kappa = Math.min(kCurv(f), 1 / R1), R = kappa > 1e-6 ? 1 / kappa : 0, zc = -R;
  const ct = Math.cos(tilt), st = Math.sin(tilt), cy = kFront(f) - R * st, zf = kZf(f);
  const rowY = 113.5, rowDX = 52.4;

  if (!showOrbs) {
    ring.style.perspectiveOrigin = `${cx}px ${cy}px`;
    const rad = kRad(f), mk = cornerMask(rad * W0 / W, rad * H0 / H);
    if (mk !== lastMask) { ring.style.setProperty('--cm', mk); lastMask = mk; }
    ring.style.setProperty('--txt', kTxt(f).toFixed(3));
    const sx = W / W0, sy = H / H0;
    const ox = -(SW / 2) * sx, oy = -(H0 / 2) * sy, bendK = 1 - mo;
    for (const s of slices) {
      const ac = s.c.i * p, u = (s.k + 0.5) * W / NS - W / 2;
      // card centre + orientation on the ring
      let thC = 0, cX = cx + ac, cY = cy, cZ = 0;
      if (R) { thC = kappa * ac + phi; const dz = R * Math.cos(thC); cX = cx + R * Math.sin(thC); cY = cy + dz * st; cZ = zc + dz * ct; }
      // morph into the flat orb row: rigid card, unwinding its turn and its bend
      const k2 = Math.round(thC / (2 * Math.PI)) * 2 * Math.PI;
      const THc = thC + (k2 - thC) * mo, T = tilt * (1 - mo);
      cZ += zf;
      if (m > 0) { cX = lerp(cX, cx + (s.c.slot - 2.5) * rowDX, m); cY = lerp(cY, rowY, m); cZ = lerp(cZ, 0, m); }
      // slice offset in the card's own (bent) frame
      let lx = u, lz = 0, dth = 0;
      if (R && bendK > 1e-4) { const Rl = R / bendK; dth = u / Rl; lx = Rl * Math.sin(dth); lz = Rl * Math.cos(dth) - Rl; }
      const cT = Math.cos(T), sT = Math.sin(T), cc = Math.cos(THc), sc = Math.sin(THc);
      // rotate local offset by Rt·Ry(THc)
      const rx = cc * lx + sc * lz, rz = -sc * lx + cc * lz;
      const X = cX + rx, Yw = cY + sT * rz, Zw = cZ + cT * rz;
      const TH = THc + dth, c = Math.cos(TH), sn = Math.sin(TH);
      const L = [c, 0, sn, -sT * sn, cT, sT * c, -cT * sn, -sT, cT * c];
      const tx = X + L[0] * ox + L[1] * oy, ty = Yw + L[3] * ox + L[4] * oy, tz = Zw + L[6] * ox + L[7] * oy;
      s.el.style.transform = m3(L, sx, sy, tx, ty, tz);
    }
  } else {
    const dN = kOrbD(f), dS = kOrbDsel(f), rr = kOrbR(f), sh = kOrbSh(f), halo = kHalo(f);
    for (const o of orbs) {
      const sel = o.c.id === 'blue', d = sel ? dS : dN;
      const X = cx + (o.c.slot - 2.5) * rowDX, Y = rowY;
      o.el.style.width = o.el.style.height = d + 'px';
      o.el.style.borderRadius = (rr * 100).toFixed(1) + '%';
      o.el.style.transform = `translate(${X - d / 2}px,${Y - d / 2}px)`;
      o.sh.style.opacity = sh;
      if (o.halo) o.halo.style.opacity = halo;
    }
  }
}

const others = $('#others'), focusEl = $('#focus'), tabSel = $('#tabbar .sel');
const tDots = $('#tabbar .dots'), tWaves = $('#tabbar .waves'), tGhost = $('#tabbar .ghost'), tCube = $('#tabbar .cube');
function renderB(f) {
  placePhone(camBw(f), camBy(f));
  const ob = kOBlur(f), oa = kOAlpha(f), os = kOScale(f);
  others.style.filter = ob > 0.05 ? `blur(${ob}px)` : 'none';
  others.style.opacity = oa;
  others.style.transform = `scale(${os})`; others.style.transformOrigin = '230px 470px';
  const fb = kFBlur(f); focusEl.style.filter = fb > 0.05 ? `blur(${fb}px)` : 'none';
  const shift = kColShift(f), A = kTiltA(f), colX = 195 + 41.3 + shift;
  focusEl.style.perspectiveOrigin = `${colX}px 470px`;
  for (const d of focusDiscs) {
    const w = Math.exp(-(((d.r - 5.9) / 1.25) ** 2));
    const z = A * w * 250, rx = A * w * 38, dy = -(d.r - 5.9) * A * w * 20;
    d.el.style.transform = `translate3d(${d.x + shift - DD / 2}px,${d.y + dy - DD / 2}px,${z}px) rotateX(${rx}deg)`;
  }
  // tab bar
  tabSel.style.left = kSelX(f) + 'px'; tabSel.style.width = kSelW(f) + 'px';
  const ic = kIcon(f);
  tDots.style.opacity = 1 - ic; tWaves.style.opacity = ic; tGhost.style.opacity = 1 - ic; tCube.style.opacity = ic;
}

function render(f) {
  if (f < CUT) { setScene('A'); renderA(f); } else { setScene('B'); renderB(f); }
}

/* --------------------------------------------------------------- layout */
function fit() {
  const vp = $('#viewport'), r = vp.getBoundingClientRect();
  const s = Math.min(r.width / 1156, r.height / 1170);
  stage.style.transform = `scale(${s})`;
}

/* ------------------------------------------------------------- playback */
let frame = 1, playing = true, speed = 1, lastT = 0;
const scrub = $('#scrub'), fr = $('#fr'), bPlay = $('#bPlay');
function show(f) { frame = f; render(f); scrub.value = f; fr.textContent = 'f ' + Math.floor(f); }
function tick(t) {
  if (playing) {
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
    let f = frame + dt * FPS * speed; if (f > LOOP_END) f = 1;
    show(f);
  }
  lastT = t; requestAnimationFrame(tick);
}
function setPlaying(p) { playing = p; bPlay.textContent = p ? '❚❚' : '▶'; }

function init() {
  buildCardTextures(); buildDiscTextures(); buildRing(); buildOrbs(); buildWorld();
  fit(); addEventListener('resize', fit);
  const q = new URLSearchParams(location.search);
  if (q.has('clean')) document.body.classList.add('clean'), fit();
  bPlay.onclick = () => setPlaying(!playing);
  $('#bRestart').onclick = () => { show(1); setPlaying(true); };
  scrub.oninput = () => { setPlaying(false); show(+scrub.value); };
  $('#speed').onchange = e => { speed = +e.target.value; };
  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); }
    else if (e.code === 'ArrowRight') { setPlaying(false); show(Math.min(LOOP_END, Math.floor(frame) + 1)); }
    else if (e.code === 'ArrowLeft') { setPlaying(false); show(Math.max(1, Math.floor(frame) - 1)); }
    else if (e.key === 'r' || e.key === 'R') { show(1); setPlaying(true); }
  });
  window.__frame = f => { setPlaying(false); show(f); };
  if (q.has('f')) { setPlaying(false); show(+q.get('f')); }
  else show(1);
  requestAnimationFrame(tick);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else init();
})();
