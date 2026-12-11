/* Spaces — interactive recreation.
   Scrolling drives the motion timeline measured frame by frame from the reference clip
   (tables are in source-video frames, 60.83 fps): carousel -> bent 3D ring -> row of cloud orbs. */
(() => {
'use strict';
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
const kOrbD   = track([[96,34],[100,35.5],[104,37]]);
const kOrbDsel= track([[96,34],[100,37.5],[106,44]]);
const kOrbR   = track([[96,0.42],[99,0.5]]);
const kOrbSh  = track([[96,0.25],[103,1]]);
const kHalo   = track([[99,0],[110,1]]);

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

/* ================================================================ spaces */
const W0 = 214, H0 = 278, NS = 16, SW = W0 / NS, PITCH0 = 222;
const FONT = 'Inter,"SF Pro Text",-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif';
// arc index on the strip (i), slot in the orb row, card marble, cloud-orb palette
const CARDS = [
  { id: 'pink',   i: -3, slot: 5, seed: 11, stops: ['#8f2a5c', '#c4507c', '#e47b97', '#f5aab2'], orb: ['#a1265a', '#e2608f', '#f9b5cb', '#fff1f5'], glow: '226,96,143' },
  { id: 'teal',   i: -2, slot: 4, seed: 23, stops: ['#064f63', '#0f7e95', '#1fa2b5', '#5fcbd5'], orb: ['#065c6e', '#14a0b3', '#8ce4ea', '#effdfd'], glow: '22,160,179' },
  { id: 'lilac',  i: -1, slot: 3, seed: 37, stops: ['#7a6a8c', '#a090b0', '#c2b4ca', '#ddd3e0'], orb: ['#6a5a8a', '#a693c4', '#ddd0ee', '#fbf8ff'], glow: '150,130,190' },
  { id: 'blue',   i:  0, slot: 2, seed: 41, stops: ['#0a3896', '#155ecb', '#2c8de6', '#79c6f7'], orb: ['#0a3cae', '#2b7ff0', '#8cc8ff', '#eef8ff'], glow: '60,140,240' },
  { id: 'mag',    i:  1, slot: 1, seed: 53, stops: ['#7a1ea3', '#ad3dcc', '#d661e6', '#f297f1'], orb: ['#761cab', '#c84de8', '#f2a4fb', '#fdf0ff'], glow: '190,80,230' },
  { id: 'orange', i:  2, slot: 0, seed: 67, stops: ['#a2311a', '#d2511f', '#ec7629', '#f7a547'], orb: ['#b5320e', '#f0701f', '#ffb86b', '#fff2df'], glow: '240,112,31' },
];
const BY = Object.fromEntries(CARDS.map(c => [c.id, c]));
const SPACES = {
  pink:   { name: 'Music',   next: ['19:00', 'Piano practice', '25 min focus'],
            today: [['Scales warm-up', '07:30', 1], ['Learn bars 9–16', '12:30', 1], ['Record take 3', '17:00', 1], ['Mix the demo', '19:00', 1], ['Listen back', '21:30', 1]],
            later: [['Book studio time', 'Thu'], ['Send stems to Ava', 'Fri'], ['Restring guitar', 'Sat']] },
  teal:   { name: 'Reading', next: ['19:30', 'The Overstory', 'Chapter 12 · 40 min'],
            today: [['Finish chapter 11', '07:00', 1], ['Notes on essay', '12:15', 1], ['Library return', '13:00', 1], ['The Overstory', '19:30', 0], ['Journal', '22:00', 0]],
            later: [['Book club', 'Wed'], ['Pick next novel', 'Fri'], ['Reread notes', 'Sun']] },
  lilac:  { name: 'Body',    next: ['06:30', 'Morning run', '5 km easy · tomorrow'],
            today: [['Morning run', '06:30', 1], ['Stretch', '07:15', 1], ['Meal prep', '12:00', 1], ['Yoga class', '18:00', 1], ['Lights out', '23:00', 1]],
            later: [['Long run', 'Sat'], ['Physio', 'Mon'], ['Rest day', 'Tue']] },
  blue:   { name: 'Studio',  next: ['11:00', 'Northwind brand call', '30 min focus'],
            today: [['Inbox to zero', '08:30', 1], ['Review logo round 2', '09:00', 1], ['Export the icon set', '14:00', 0], ['Send invoice 214', '16:30', 0], ['Moodboard for Halden', '17:15', 0]],
            later: [['Pitch deck v3', 'Wed'], ['Type pairing tests', 'Thu'], ['Quarterly taxes', 'Fri']] },
  mag:    { name: 'Writing', next: ['10:00', 'Draft chapter 4', '45 min focus'],
            today: [['Outline essay', '07:45', 1], ['Edit the intro', '08:30', 1], ['Draft chapter 4', '10:00', 0], ['Reply to editor', '15:00', 0], ['Read 20 pages', '21:00', 0]],
            later: [['Submit short story', 'Thu'], ['Newsletter', 'Fri'], ['Writing group', 'Sun']] },
  orange: { name: 'Cooking', next: ['18:00', 'Slow-roast tomatoes', '2 h · oven 140°'],
            today: [['Feed the starter', '08:00', 1], ['Market run', '10:30', 1], ['Prep stock', '15:00', 1], ['Slow-roast tomatoes', '18:00', 0], ['Bake focaccia', '19:30', 1]],
            later: [['Pickle onions', 'Wed'], ['Dinner for six', 'Sat'], ['Sharpen knives', 'Sun']] },
};
const doneCount = sp => sp.today.filter(t => t[2]).length;

/* ---------------------------------------------------------- card textures */
const TEX = {};
function cardText(c) {
  const sp = SPACES[c.id], done = doneCount(sp), left = sp.today.length - done;
  const txt = document.createElement('canvas'); txt.width = W0 * 2; txt.height = H0 * 2;
  const t = txt.getContext('2d'); t.scale(2, 2); t.fillStyle = '#fff';
  t.shadowColor = 'rgba(0,0,40,.18)'; t.shadowBlur = 3;
  t.font = `500 22px ${FONT}`; t.fillText(sp.name, 13, 46);
  t.globalAlpha = .88; t.font = `400 12.5px ${FONT}`; t.fillText(left ? `${left} left today` : 'Done for today', 13.5, 64);
  const open = sp.today.find(x => !x[2]);
  if (open) { t.globalAlpha = .92; t.font = `400 12px ${FONT}`; t.fillText(`Next at ${open[1]}`, 13.5, 248); }
  t.shadowBlur = 0;
  const sw = (W0 - 26 - 4 * 3) / 5;
  for (let k = 0; k < 5; k++) { t.globalAlpha = k < done ? .92 : .34; t.beginPath(); t.roundRect(13 + k * (sw + 3), 257, sw, 3.4, 1.7); t.fill(); }
  return txt.toDataURL('image/png');
}
function buildCardTextures() {
  for (const c of CARDS) {
    const m = marble(44, 57, c.stops, c.seed, 1.4, 3.0);
    const base = document.createElement('canvas'); base.width = W0 * 2; base.height = H0 * 2;
    const b = base.getContext('2d'); b.imageSmoothingQuality = 'high'; b.drawImage(m, 0, 0, base.width, base.height);
    const g = b.createLinearGradient(0, 0, 0, base.height);
    g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,30,.10)');
    b.fillStyle = g; b.fillRect(0, 0, base.width, base.height);
    TEX[c.id] = { base: base.toDataURL('image/jpeg', 0.9), text: cardText(c) };
  }
}

/* ------------------------------------------------- cloud orb (WebGL shader) */
const OrbGL = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 320;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
  if (!gl) return null;
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
uniform vec2 uRes;uniform float uT,uE,uSeed;uniform vec3 c0,c1,c2,c3;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s/.94;}
void main(){
 vec2 uv=(gl_FragCoord.xy/uRes)*2.-1.;
 uv*=1.+uE*(.03*sin(uT*7.)+.018*sin(uT*11.3));
 float r=length(uv),px=2./uRes.x,a=1.-smoothstep(1.-px*1.6,1.,r);
 if(a<=0.){gl_FragColor=vec4(0.);return;}
 float z=sqrt(max(0.,1.-r*r));vec3 nrm=vec3(uv,z);
 float t=uT*(.22+.55*uE);
 vec2 sp=uv/(.6+.4*z);
 float ang=t*.18+uSeed*6.28;mat2 R=mat2(cos(ang),-sin(ang),sin(ang),cos(ang));
 vec3 p=vec3(R*(sp*.78)+uSeed*7.3,t*.3);
 vec2 q=vec2(fbm(p+vec3(0.,0.,t*.35)),fbm(p+vec3(5.2,1.3,-t*.28)));
 float v=fbm(p*.9+vec3(1.8*q,t*.2));
 float w=fbm(p*1.25+vec3(q*1.3,-t*.4)+4.);
 // airy base: light top, saturated lower body
 vec3 col=mix(c1,c2,smoothstep(-.55,.75,uv.y+.35*(v-.5)));
 col=mix(col,c0,smoothstep(.15,-1.05,uv.y-.5*(v-.5))*.55);
 // drifting soft clouds
 col=mix(col,c2,smoothstep(.38,.66,v)*.55);
 col=mix(col,c3,smoothstep(.46,.74,w)*.85);
 col=mix(col,c1,smoothstep(.55,.3,w)*smoothstep(.55,.75,v)*.35);
 // inner glow + soft shading
 col=mix(col,c3,smoothstep(.9,0.,length(uv-vec2(-.2,.38)))*.22);
 col*=.93+.1*z;
 col+=pow(max(0.,dot(nrm,normalize(vec3(-.4,.6,.7)))),22.)*.22;
 col=mix(col,c2+.12,pow(1.-z,2.6)*.5);
 col+=uE*.045;
 gl_FragColor=vec4(clamp(col,0.,1.)*a,a);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); } catch (e) { return null; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const u = { res: U('uRes'), t: U('uT'), e: U('uE'), seed: U('uSeed'), c: [U('c0'), U('c1'), U('c2'), U('c3')] };
  const rgb = h => hex(h).map(v => v / 255);
  gl.clearColor(0, 0, 0, 0);
  return {
    pal: pal => pal.map(rgb),
    draw(canvas, pal, time, energy, seed) {
      const px = Math.min(cv.width, canvas.width);
      gl.viewport(0, 0, px, px); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.res, px, px); gl.uniform1f(u.t, time); gl.uniform1f(u.e, energy); gl.uniform1f(u.seed, seed);
      pal.forEach((c, k) => gl.uniform3f(u.c[k], c[0], c[1], c[2]));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(cv, 0, cv.height - px, px, px, 0, 0, canvas.width, canvas.height);
    },
  };
})();
function drawOrbFallback(canvas, pal) { // no WebGL: static soft sphere
  const x = canvas.getContext('2d'), s = canvas.width; x.clearRect(0, 0, s, s);
  const g = x.createRadialGradient(s * .38, s * .3, s * .05, s * .5, s * .5, s * .5);
  g.addColorStop(0, pal[3]); g.addColorStop(.35, pal[2]); g.addColorStop(.75, pal[1]); g.addColorStop(1, pal[0]);
  x.fillStyle = g; x.beginPath(); x.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2); x.fill();
}

/* --------------------------------------------------------------- DOM refs */
const $ = s => document.querySelector(s);
const stage = $('#stage'), screenEl = $('#screen');
const content = $('#content'), ring = $('#ring3d'), orbsEl = $('#orbs'), touch = $('#touch'), topCover = $('#topCover');
const mbY = $('#mbYb'), mbX = $('#mbXb'), playBtn = $('#play'), playOrb = $('#playOrb'), hint = $('#hint');

/* ------------------------------------------------------------ build ring */
const slices = [];
function buildRing() {
  for (const c of CARDS) for (let k = 0; k < NS; k++) {
    const el = document.createElement('div'); el.className = 'sl';
    el.style.width = (SW + 0.9) + 'px'; el.style.height = H0 + 'px';
    const pos = `${-k * SW}px 0px`;
    el.style.backgroundImage = `url(${TEX[c.id].base})`; el.style.backgroundSize = `${W0}px ${H0}px`; el.style.backgroundPosition = pos;
    el.style.webkitMaskSize = el.style.maskSize = `${W0}px ${H0}px`;
    el.style.webkitMaskPosition = el.style.maskPosition = pos;
    const b = document.createElement('b'); b.style.backgroundImage = `url(${TEX[c.id].text})`; b.style.backgroundSize = `${W0}px ${H0}px`; b.style.backgroundPosition = pos;
    el.appendChild(b); ring.appendChild(el); slices.push({ el, b, c, k });
  }
}
function refreshCardText(id) {
  TEX[id].text = cardText(BY[id]);
  for (const s of slices) if (s.c.id === id) s.b.style.backgroundImage = `url(${TEX[id].text})`;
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
    el.style.setProperty('--glow', `rgba(${c.glow},.36)`); el.style.setProperty('--glow2', `rgba(${c.glow},.16)`);
    const h = document.createElement('i'); h.className = 'halo'; el.appendChild(h);
    const cv = document.createElement('canvas'); el.appendChild(cv);
    orbsEl.appendChild(el);
    orbs.push({ el, c, halo: h, cv, pal: OrbGL ? OrbGL.pal(c.orb) : null, sel: c.id === 'blue' ? 1 : 0, pulse: 0, seed: (c.seed % 17) / 17 });
  }
}

/* --------------------------------------------------------- content block */
let sel = 'blue', playing = false;
const ROW0 = 430, ROWDY = 54.5;
const CHECK = '<svg viewBox="0 0 20 20"><path d="M5.6 10.4l2.9 2.9 5.9-6.4" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let contentBottom = 844;
function fillContent() {
  const c = BY[sel], sp = SPACES[c.id], o = c.orb;
  content.style.setProperty('--seg', `linear-gradient(90deg,${o[0]},${o[1]} 55%,${o[0]})`);
  content.style.setProperty('--chk', `radial-gradient(circle at 35% 30%,${o[2]},${o[1]} 45%,${o[0]})`);
  $('#hTitle').textContent = sp.name;
  $('#n1').textContent = `Next · ${sp.next[0]}`; $('#n2').textContent = sp.next[1]; $('#n3').textContent = sp.next[2];
  let html = `<div class="today" style="top:395.2px">Today</div>`;
  sp.today.forEach((t, k) => {
    html += `<div class="row${t[2] ? ' done-row' : ''}" style="top:${ROW0 + k * ROWDY}px" data-k="${k}"><button class="chk" aria-label="Toggle ${t[0]}">${CHECK}</button><span class="t"></span><span class="tm"></span></div>`;
  });
  const y0 = ROW0 + sp.today.length * ROWDY + 8;
  html += `<div class="sec" style="top:${y0}px">This week</div>`;
  sp.later.forEach((t, k) => { html += `<div class="row" style="top:${y0 + 35 + k * ROWDY}px"><span class="chk"></span><span class="t"></span><span class="tm"></span></div>`; });
  const list = $('#list'); list.innerHTML = html;
  const rows = list.querySelectorAll('.row'), items = [...sp.today, ...sp.later];
  rows.forEach((r, k) => { r.querySelector('.t').textContent = items[k][0]; r.querySelector('.tm').textContent = items[k][1]; });
  contentBottom = y0 + 35 + (sp.later.length - 1) * ROWDY + 40;
  updateProgress();
}
function updateProgress() {
  const sp = SPACES[sel], d = doneCount(sp);
  $('#segs').innerHTML = sp.today.map((_, k) => `<i${k < d ? ' class="on"' : ''}></i>`).join('');
  $('#hDone').textContent = `${d} of ${sp.today.length} done`;
}
['#hTitle', '#segs', '#hDone', '.next .ntxt', '#list'].forEach(s => $(s).classList.add('swapable'));
let swapTimer = 0;
function select(id, fromCarousel) {
  if (id === sel) return;
  sel = id; playing = false; playBtn.classList.remove('on');
  for (const o of orbs) if (o.c.id === id) o.pulse = 1;
  if (!fromCarousel) coTarget = BY[id].i;
  clearTimeout(swapTimer); content.classList.add('fading');
  swapTimer = setTimeout(() => { fillContent(); content.classList.remove('fading'); }, 160);
}
function toggleTask(k) {
  const sp = SPACES[sel]; sp.today[k][2] = sp.today[k][2] ? 0 : 1;
  $(`#list .row[data-k="${k}"]`).classList.toggle('done-row', !!sp.today[k][2]);
  updateProgress(); refreshCardText(sel);
  for (const o of orbs) if (o.c.id === sel) o.pulse = 0.7;
}

/* ------------------------------------------------------- scroll timeline */
// scroll (pt) drives the measured timeline: the first 312pt of scroll are the collapse (frames 34→112)
const F0 = 34, F1 = 112, COLLAPSE = 312, SWAP = 96;
const LUT = []; for (let f = F0; f <= F1 + 1e-6; f += 0.05) LUT.push([f, kDelta(f)]);
function fForDelta(d) {
  if (d >= LUT[0][1]) return F0; if (d <= LUT[LUT.length - 1][1]) return F1;
  let lo = 0, hi = LUT.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (LUT[mid][1] > d) lo = mid; else hi = mid; }
  const a = LUT[lo], b = LUT[hi]; return a[0] + (b[0] - a[0]) * (a[1] - d) / (a[1] - b[1]);
}
const maxScroll = () => COLLAPSE + Math.max(0, contentBottom - 844);
const rubber = (x, d = 110) => d * (1 - 1 / (x / d + 1));

let scroll = 0, sTarget = null, vel = 0, co = 0, coTarget = 0, introF = 1;
let lastWheel = 0, pointer = null, hold = false;

/* ------------------------------------------------------------- ring render */
let lastMask = '';
function renderRing(f) {
  const W = kW(f), H = kH(f), gap = kGap(f), phi = kPhi(f) * D2R, tilt = kTilt(f) * D2R;
  const cx = 195, m = kRow(f), mo = clamp(m * 1.8, 0, 1);
  const p = W + gap, R1 = 6 * p / (2 * Math.PI), kappa = Math.min(kCurv(f), 1 / R1), R = kappa > 1e-6 ? 1 / kappa : 0, zc = -R;
  const ct = Math.cos(tilt), st = Math.sin(tilt), cy = kFront(f) - R * st, zf = kZf(f);
  const rowY = 113.5, rowDX = 52.4;
  ring.style.perspectiveOrigin = `${cx}px ${cy}px`;
  const rad = kRad(f), mk = cornerMask(rad * W0 / W, rad * H0 / H);
  if (mk !== lastMask) { ring.style.setProperty('--cm', mk); lastMask = mk; }
  ring.style.setProperty('--txt', kTxt(f).toFixed(3));
  const sx = W / W0, sy = H / H0, ox = -(SW / 2) * sx, oy = -(H0 / 2) * sy, bendK = 1 - mo;
  // flat carousel uses the real 222pt pitch so swiping tracks the finger
  const pitch = R ? p : lerp(PITCH0, p, clamp((f - F0) / 6, 0, 1));
  for (const s of slices) {
    const ac = (s.c.i - co) * pitch, u = (s.k + 0.5) * W / NS - W / 2;
    let thC = 0, cX = cx + ac, cY = cy, cZ = 0;
    if (R) { thC = kappa * ac + phi; const dz = R * Math.cos(thC); cX = cx + R * Math.sin(thC); cY = cy + dz * st; cZ = zc + dz * ct; }
    const k2 = Math.round(thC / (2 * Math.PI)) * 2 * Math.PI;
    const THc = thC + (k2 - thC) * mo, T = tilt * (1 - mo);
    cZ += zf;
    if (m > 0) { cX = lerp(cX, cx + (s.c.slot - 2.5) * rowDX, m); cY = lerp(cY, rowY, m); cZ = lerp(cZ, 0, m); }
    let lx = u, lz = 0, dth = 0;
    if (R && bendK > 1e-4) { const Rl = R / bendK; dth = u / Rl; lx = Rl * Math.sin(dth); lz = Rl * Math.cos(dth) - Rl; }
    const cT = Math.cos(T), sT = Math.sin(T), cc = Math.cos(THc), sc = Math.sin(THc);
    const rx = cc * lx + sc * lz, rz = -sc * lx + cc * lz;
    const X = cX + rx, Yw = cY + sT * rz, Zw = cZ + cT * rz;
    const TH = THc + dth, c = Math.cos(TH), sn = Math.sin(TH);
    const L = [c, 0, sn, -sT * sn, cT, sT * c, -cT * sn, -sT, cT * c];
    const tx = X + L[0] * ox + L[1] * oy, ty = Yw + L[3] * ox + L[4] * oy, tz = Zw + L[6] * ox + L[7] * oy;
    s.el.style.transform = `matrix3d(${L[0] * sx},${L[3] * sx},${L[6] * sx},0,${L[1] * sy},${L[4] * sy},${L[7] * sy},0,${L[2]},${L[5]},${L[8]},0,${tx},${ty},${tz},1)`;
  }
}

/* --------------------------------------------------------------- render */
let stageScale = 1, clock = 0;
const dpr = () => Math.min(2.5, window.devicePixelRatio || 1);
function sizeCanvas(cv, d) { const px = Math.max(8, Math.round(d * stageScale * dpr())); if (cv.width !== px) { cv.width = cv.height = px; } }

function render(dt) {
  // timeline position from scroll
  let delta, f, list = 0;
  if (scroll < 0) { delta = COLLAPSE + rubber(-scroll); f = F0; }
  else if (scroll <= COLLAPSE) { delta = COLLAPSE - scroll; f = fForDelta(delta); }
  else { delta = 0; f = F1; list = scroll - COLLAPSE; if (list > maxScroll() - COLLAPSE) { const ex = list - (maxScroll() - COLLAPSE); list = maxScroll() - COLLAPSE + rubber(ex, 90); } }
  content.style.transform = `translateY(${delta - list}px)`;
  topCover.style.opacity = clamp(list / 24, 0, 1);

  // load-in motion blur (the clip's opening frames)
  const by = kBlurY(introF), bx = kBlurX(introF);
  if (by > 0.04) { mbY.setAttribute('stdDeviation', `0 ${by}`); content.style.filter = 'url(#mbY)'; } else content.style.filter = 'none';
  if (bx > 0.04) { mbX.setAttribute('stdDeviation', `${bx} 0`); ring.style.filter = 'url(#mbX)'; } else ring.style.filter = 'none';

  const showOrbs = f >= SWAP;
  ring.style.display = showOrbs ? 'none' : 'block';
  orbsEl.style.display = showOrbs ? 'block' : 'none';
  if (!showOrbs) renderRing(f);
  else {
    const dN = kOrbD(f), dS = kOrbDsel(f), rr = kOrbR(f), halo = kHalo(f);
    for (const o of orbs) {
      o.sel += ((o.c.id === sel ? 1 : 0) - o.sel) * (1 - Math.exp(-dt * 10));
      o.pulse *= Math.exp(-dt * 2.2);
      const d = lerp(dN, dS, o.sel) * (1 + 0.12 * o.pulse * Math.sin(clock * 14) * o.pulse) * (1 + 0.012 * Math.sin(clock * 1.7 + o.seed * 9));
      const X = 195 + (o.c.slot - 2.5) * 52.4, Y = 113.5;
      o.el.style.width = o.el.style.height = d + 'px';
      o.el.style.borderRadius = (rr * 100).toFixed(1) + '%';
      o.el.style.transform = `translate(${X - d / 2}px,${Y - d / 2}px)`;
      o.halo.style.opacity = o.sel * halo;
      sizeCanvas(o.cv, 44);
      const e = 0.1 + 0.35 * o.sel + 0.8 * o.pulse + (playing && o.c.id === sel ? 0.55 : 0);
      if (OrbGL) OrbGL.draw(o.cv, o.pal, clock + o.seed * 40, e, o.seed); else if (!o.drawn) { drawOrbFallback(o.cv, o.c.orb); o.drawn = 1; }
    }
  }
  // the play button is a live orb of the selected space
  const playY = 267.3 + 47.3 + delta - list;
  if (playY > -40 && playY < 890) {
    sizeCanvas(playOrb, 62);
    const c = BY[sel];
    if (OrbGL) { if (playOrb.pal !== c.id) { playOrb._pal = OrbGL.pal(c.orb); playOrb.pal = c.id; } OrbGL.draw(playOrb, playOrb._pal, clock * 1.0 + 3, playing ? 1 : 0.18, 0.31); }
    else if (playOrb.pal !== c.id) { drawOrbFallback(playOrb, c.orb); playOrb.pal = c.id; }
  }
}

/* --------------------------------------------------------------- physics */
function step(dt) {
  if (introF < 52) introF = Math.min(52, introF + dt * 60.83);
  co += (coTarget - co) * (1 - Math.exp(-dt * 11));
  if (pointer || hold) return;
  if (sTarget !== null) {
    scroll += (sTarget - scroll) * (1 - Math.exp(-dt * 7.5));
    if (Math.abs(sTarget - scroll) < 0.2) { scroll = sTarget; sTarget = null; }
  } else if (performance.now() - lastWheel > 140) {
    const mx = maxScroll();
    if (scroll > COLLAPSE && Math.abs(vel) > 0.01) { // momentum in the list
      scroll += vel * dt * 1000; vel *= Math.exp(-dt * 3.2);
      if (scroll < COLLAPSE) { sTarget = vel < -0.25 ? 0 : COLLAPSE; vel = 0; }
      else if (scroll > mx) { sTarget = mx; vel = 0; }
    } else settle();
  }
}
function settle(v = 0) {
  const mx = maxScroll();
  if (scroll < 0) sTarget = 0;
  else if (scroll < COLLAPSE) sTarget = v > 0.25 ? COLLAPSE : v < -0.25 ? 0 : (scroll > COLLAPSE * 0.42 ? COLLAPSE : 0);
  else if (scroll > mx) sTarget = mx;
  if (sTarget === scroll) sTarget = null;
}

/* --------------------------------------------------------------- input */
function toScreen(e) { const r = screenEl.getBoundingClientRect(), k = r.width / 390; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; }
function firstUse() { hint.classList.add('gone'); }
screenEl.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  firstUse();
  const p = toScreen(e);
  pointer = { id: e.pointerId, x0: p.x, y0: p.y, s0: scroll, co0: co, mode: null, target: e.target, samples: [[performance.now(), p.x, p.y]] };
  sTarget = null; vel = 0;
  screenEl.setPointerCapture(e.pointerId); screenEl.classList.add('grabbing');
  touch.style.transform = `translate(${p.x}px,${p.y}px)`; touch.classList.add('on');
});
screenEl.addEventListener('pointermove', e => {
  if (!pointer || e.pointerId !== pointer.id) return;
  const p = toScreen(e), dx = p.x - pointer.x0, dy = p.y - pointer.y0;
  touch.style.transform = `translate(${p.x}px,${p.y}px)`;
  pointer.samples.push([performance.now(), p.x, p.y]); if (pointer.samples.length > 6) pointer.samples.shift();
  if (!pointer.mode && Math.hypot(dx, dy) > 6) {
    const expanded = scroll < 12, inCards = pointer.y0 > 140 && pointer.y0 < 440;
    pointer.mode = Math.abs(dx) > Math.abs(dy) && expanded && inCards ? 'carousel' : 'scroll';
  }
  if (pointer.mode === 'scroll') {
    let s = pointer.s0 - dy;
    if (s < 0) s = -rubber(-s * 1.0, 160) * 1.6;
    scroll = s;
  } else if (pointer.mode === 'carousel') {
    let c = pointer.co0 - dx / PITCH0;
    if (c < -3) c = -3 - rubber(-3 - c, 0.6); if (c > 2) c = 2 + rubber(c - 2, 0.6);
    co = coTarget = c;
  }
});
function release(e) {
  if (!pointer || e.pointerId !== pointer.id) return;
  const P = pointer; pointer = null; screenEl.classList.remove('grabbing'); touch.classList.remove('on');
  const sm = P.samples, a = sm[0], b = sm[sm.length - 1], dtm = Math.max(1, b[0] - a[0]);
  const vy = -(b[2] - a[2]) / dtm, vx = -(b[1] - a[1]) / dtm; // pt per ms, positive = content moving up / cards moving left
  if (!P.mode) return tap(P);
  if (P.mode === 'scroll') { vel = vy; if (scroll <= COLLAPSE || scroll > maxScroll()) settle(vy); }
  else {
    const idx = clamp(Math.round(co + clamp(vx * 0.35, -0.6, 0.6)), -3, 2);
    coTarget = idx; const c = CARDS.find(c => c.i === idx); select(c.id, true);
  }
}
screenEl.addEventListener('pointerup', release);
screenEl.addEventListener('pointercancel', release);
function tap(P) {
  const t = P.target;
  const chk = t.closest && t.closest('button.chk');
  if (chk) return toggleTask(+chk.parentElement.dataset.k);
  if (t.closest && t.closest('#play')) { playing = !playing; playBtn.classList.toggle('on', playing); return; }
  if (t.closest && t.closest('#plus')) { const pl = $('#plus'); pl.classList.toggle('spin'); return; }
  if (scroll >= COLLAPSE - 40 && Math.abs(P.y0 - 113.5) < 30) { // orb row
    let best = null, bd = 1e9; for (const o of orbs) { const d = Math.abs(195 + (o.c.slot - 2.5) * 52.4 - P.x0); if (d < bd) { bd = d; best = o; } }
    if (best && bd < 28) { if (best.c.id === sel) best.pulse = 1; select(best.c.id); }
    return;
  }
  if (scroll < 12 && P.y0 > 150 && P.y0 < 430) { // carousel card
    const idx = clamp(Math.round(co + (P.x0 - 195) / PITCH0), -3, 2);
    coTarget = idx; select(CARDS.find(c => c.i === idx).id, true);
  }
}
screenEl.addEventListener('wheel', e => {
  e.preventDefault(); firstUse();
  const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
  sTarget = null; vel = 0; lastWheel = performance.now();
  let s = scroll + d * 0.55;
  if (s < 0) s = Math.max(s, -60);
  scroll = Math.min(s, maxScroll() + 60);
  clearTimeout(screenEl._wt); screenEl._wt = setTimeout(() => settle(), 150);
}, { passive: false });
addEventListener('keydown', e => {
  if (e.code === 'ArrowDown' || e.code === 'Space') { e.preventDefault(); firstUse(); sTarget = scroll < COLLAPSE ? COLLAPSE : Math.min(maxScroll(), scroll + 120); }
  else if (e.code === 'ArrowUp') { e.preventDefault(); sTarget = scroll > COLLAPSE + 1 ? Math.max(COLLAPSE, scroll - 120) : 0; }
  else if (e.code === 'ArrowRight' && scroll < 12) { coTarget = Math.min(2, Math.round(coTarget) + 1); select(CARDS.find(c => c.i === coTarget).id, true); }
  else if (e.code === 'ArrowLeft' && scroll < 12) { coTarget = Math.max(-3, Math.round(coTarget) - 1); select(CARDS.find(c => c.i === coTarget).id, true); }
});

/* --------------------------------------------------------------- boot */
function fit() {
  const s = Math.min(innerWidth / 560, innerHeight / 1010);
  stageScale = s; stage.style.transform = `scale(${s})`;
}
let lastT = 0;
function frame(t) {
  const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0; lastT = t; clock += dt;
  step(dt); render(dt);
  requestAnimationFrame(frame);
}
function init() {
  buildCardTextures(); buildRing(); buildOrbs(); fillContent();
  fit(); addEventListener('resize', fit);
  window.__set = (s, c) => { scroll = s; sTarget = null; introF = 52; hold = true; if (c !== undefined) { co = coTarget = c; } render(0.016); };
  window.__select = id => select(id);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) introF = 52;
  requestAnimationFrame(frame);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else init();
})();
