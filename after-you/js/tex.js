// All textures are made here at load: GPU-baked height fields with normals and AO, and painted foliage sprites.
import * as T from '../vendor/three.module.min.js';
import { rng, TAU, lerp, clamp } from './util.js';

const BAKE = /* glsl */`precision highp float; varying vec2 vU; uniform float uN;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float pn(vec2 u,vec2 per){vec2 p=u*per,i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 o=vec2(1,0);return mix(mix(h(mod(i,per)),h(mod(i+o.xy,per)),f.x),mix(h(mod(i+o.yx,per)),h(mod(i+1.,per)),f.x),f.y);}
float fb(vec2 u,vec2 per){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*pn(u+float(i)*.37,per);per*=2.;a*=.5;}return s;}
vec2 vor(vec2 u,float per){vec2 p=u*per,i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,per);vec2 o=vec2(h(c+3.1),h(c+7.7));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}
#if KIND==0 // redwood bark: long fibrous interwoven ridges
float H(vec2 u){vec2 q=u;q.x+=(pn(u,vec2(3,3))-.5)*.16+(pn(u,vec2(7,9))-.5)*.05+(pn(u,vec2(20,24))-.5)*.012;float a=1.-abs(2.*pn(q,vec2(9,2))-1.),b=1.-abs(2.*pn(q+.31,vec2(19,4))-1.),c=pn(q,vec2(48,9)),d=pn(q,vec2(110,22));float f=smoothstep(.12,.75,a)*.55+smoothstep(.1,.9,b)*.28;return clamp(f*.86+c*.16+d*.10*f,0.,1.);}
vec3 C(vec2 u,float x){float m=pn(u,vec2(5,4)),g=pn(u,vec2(40,7));vec3 c=mix(vec3(.045,.026,.017),vec3(.36,.215,.135),smoothstep(.05,.85,x));c=mix(c,vec3(.36,.31,.26)*(.3+x*.8),smoothstep(.45,.8,m)*.6);return c*(.75+g*.5);}
#elif KIND==1 // rock
float H(vec2 u){vec2 q=u+.06*vec2(fb(u,vec2(4)),fb(u+.5,vec2(4)));vec2 v=vor(q,5.),w=vor(q+.3,13.);return clamp(smoothstep(.0,.22,v.y)*.45+smoothstep(0.,.2,w.y)*.12+fb(q,vec2(6,9))*.55,0.,1.);}
vec3 C(vec2 u,float x){return mix(vec3(.10,.095,.085),vec3(.36,.34,.31),x*x)*(.7+.6*pn(u,vec2(9)))+vec3(.02,.03,.0)*step(.6,pn(u+.2,vec2(6)));}
#elif KIND==2 // concrete
float H(vec2 u){vec2 b=abs(fract(u*vec2(2,2))-.5);float s=smoothstep(.492,.484,max(b.x,b.y));vec2 v=vor(u,38.);float p=smoothstep(.05,.22,v.x);vec2 t=abs(fract(u*4.+.25)-.5);float hole=smoothstep(.03,.045,length(fract(u*2.+.5)*1.-vec2(.5)+vec2(.25)));return s*(.72+.16*fb(u,vec2(14))+.12*p)*mix(.5,1.,hole);}
vec3 C(vec2 u,float x){float st=pn(u,vec2(26,3))*pn(u+.4,vec2(6,2));return vec3(.40,.41,.40)*(.55+.55*x)*(1.15-st*1.1)*(.8+.4*fb(u,vec2(6)));}
#elif KIND==3 // ash with cracks
float H(vec2 u){vec2 q=u+.05*vec2(fb(u,vec2(5)),fb(u+.4,vec2(5)));vec2 v=vor(q,6.);float c=smoothstep(.0,.07,v.y);float r=.5+.5*sin((u.y*14.+fb(u,vec2(3))*4.)*6.283);return clamp(c*(.62+r*.07+fb(u,vec2(24))*.32),0.,1.);}
vec3 C(vec2 u,float x){return mix(vec3(.05,.04,.045),vec3(.50,.47,.47),smoothstep(.1,.85,x))*(.75+.5*fb(u,vec2(8)));}
#else // wet gravel and mud
float H(vec2 u){vec2 v=vor(u,26.),w=vor(u+.37,60.);float m=smoothstep(.40,.62,fb(u,vec2(5)));return clamp(mix(fb(u,vec2(8))*.5,.35+.65*(1.-smoothstep(.1,.62,v.x))*.8+.12*(1.-w.x),m),0.,1.);}
vec3 C(vec2 u,float x){float g=h(floor(u*26.));return mix(vec3(.12,.092,.066),vec3(.25,.235,.21)*(.7+g*.5),smoothstep(.35,.7,x));}
#endif
void main(){float x=H(vU);
#ifdef NRM
 float e=1./uN;float a=H(vU+vec2(e,0))-H(vU-vec2(e,0)),b=H(vU+vec2(0,e))-H(vU-vec2(0,e));float s=0.;for(int i=0;i<8;i++){float an=float(i)*.785;s+=max(0.,H(vU+vec2(cos(an),sin(an))*e*7.)-x);}gl_FragColor=vec4(clamp(-a*NRM*.5+.5,0.,1.),clamp(-b*NRM*.5+.5,0.,1.),x,clamp(1.-s*.22,.25,1.));
#else
 gl_FragColor=vec4(sqrt(clamp(C(vU,x),0.,1.)),x);
#endif
}`;

const FERN = 1, SPRAY = 0;
export function makeTextures(R) {
  const r = R.r, out = {}, hi = R.qName !== 'low', N = hi ? 1024 : 512;
  const bake = (kind, n, nrm) => {
    const rt = new T.WebGLRenderTarget(n, n, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, depthBuffer: false, anisotropy: 8 });
    const d = { KIND: kind }; if (nrm) d.NRM = nrm.toFixed(1);
    const m = new T.ShaderMaterial({ defines: d, uniforms: { uN: { value: n } }, vertexShader: 'varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: BAKE, depthTest: false, depthWrite: false });
    R.pass(m, rt); m.dispose(); return rt.texture;
  };
  [['bark', 0, 5], ['rock', 1, 5], ['conc', 2, 5], ['ash', 3, 4], ['mud', 4, 4]].forEach(([k, i, s]) => { out[k] = bake(i, N); out[k + 'N'] = bake(i, N, s); });
  r.setRenderTarget(null);
  const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  // canvas -> texture; transparent texels take the mean colour so mip levels never get dark halos
  const tex = (c, x, rep) => {
    const im = x.getImageData(0, 0, c.width, c.height), d = im.data; let a = 0, b = 0, g = 0, n = 1;
    for (let i = 0; i < d.length; i += 64) if (d[i + 3] > 200) { a += d[i]; b += d[i + 1]; g += d[i + 2]; n++; }
    a /= n; b /= n; g /= n; for (let i = 0; i < d.length; i += 4) { const k = d[i + 3]; if (k < 90) { d[i] = a; d[i + 1] = b; d[i + 2] = g; } }
    const t = new T.DataTexture(new Uint8Array(d.buffer), c.width, c.height); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.wrapS = t.wrapT = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.needsUpdate = true; return t;
  };
  // ground canvases: colour in rgb, height in alpha; normal map derived from height
  const ground = (paint, k) => {
    const n = hi ? 1024 : 512, [c, x] = cv(n), [hc, hx] = cv(n); const s = n / 1024;
    const wrap = (X, Y, rad, f) => { for (const ox of [0, -1024, 1024]) for (const oy of [0, -1024, 1024]) { const a = X + ox, b = Y + oy; if (a > -rad && a < 1024 + rad && b > -rad && b < 1024 + rad) f(a, b); } };
    x.scale(s, s); hx.scale(s, s); paint(x, hx, wrap);
    const im = x.getImageData(0, 0, n, n), hd = hx.getImageData(0, 0, n, n).data, nd = new Uint8Array(n * n * 4), H = (a, b) => hd[(((b + n) % n) * n + (a + n) % n) * 4];
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const i = (b * n + a) * 4, h = H(a, b); im.data[i + 3] = h; let oc = 0; for (const [p, q] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) oc += Math.max(0, H(a + p, b + q) - h); nd[i] = clamp(128 - (H(a + 1, b) - H(a - 1, b)) * k, 0, 255); nd[i + 1] = clamp(128 - (H(a, b + 1) - H(a, b - 1)) * k, 0, 255); nd[i + 2] = h; nd[i + 3] = clamp(255 - oc * .42, 50, 255); }
    const mk = d => { const t = new T.DataTexture(new Uint8Array(d.buffer), n, n); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t; };
    return [mk(im.data), mk(nd)];
  };
  const rgb = (a, b, c) => `rgb(${a | 0},${b | 0},${c | 0})`, gy = v => rgb(v, v, v);
  // redwood litter: thousands of fallen needles, twigs and a few leaves
  [out.litter, out.litterN] = ground((x, h, wrap) => {
    const R = rng(5); x.fillStyle = '#4a3527'; x.fillRect(0, 0, 1024, 1024); h.fillStyle = gy(40); h.fillRect(0, 0, 1024, 1024); x.lineCap = h.lineCap = 'round';
    for (let i = 0; i < 9000; i++) { const t = i / 9000, X = R() * 1024, Y = R() * 1024, a = R() * TAU, l = 14 + R() * 34, w = 1.6 + R() * 2.6, cu = (R() - .5) * 14, v = .45 + t * .75, k = R(); const col = k < .55 ? [150, 98, 62] : k < .8 ? [122, 84, 60] : k < .93 ? [176, 134, 88] : [104, 112, 58];
      wrap(X, Y, 50, (p, q) => { const dx = Math.cos(a) * l, dy = Math.sin(a) * l; for (const [c, st] of [[x, rgb(col[0] * v, col[1] * v, col[2] * v)], [h, gy(50 + t * 150 + R() * 40)]]) { c.strokeStyle = st; c.lineWidth = w; c.beginPath(); c.moveTo(p - dx, q - dy); c.quadraticCurveTo(p + dy / l * cu, q - dx / l * cu, p + dx, q + dy); c.stroke(); } }); }
    for (let i = 0; i < 46; i++) { const X = R() * 1024, Y = R() * 1024, a = R() * TAU, l = 40 + R() * 90, w = 4 + R() * 6; wrap(X, Y, 140, (p, q) => { for (const [c, st, ww] of [[x, '#2a1c13', w + 3], [x, '#7d5c44', w], [h, gy(235), w]]) { c.strokeStyle = st; c.lineWidth = ww; c.beginPath(); c.moveTo(p, q); c.lineTo(p + Math.cos(a) * l, q + Math.sin(a) * l); c.stroke(); } }); }
  }, .9);
  // clover carpet, painted in layers from dark to lit
  [out.clover, out.cloverN] = ground((x, h, wrap) => {
    const R = rng(9); x.fillStyle = '#18200c'; x.fillRect(0, 0, 1024, 1024); h.fillStyle = gy(10); h.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2600; i++) { const t = i / 2600, X = R() * 1024, Y = R() * 1024, a = R() * TAU, s = 13 + R() * 15, v = .30 + t * .85, y = R(); wrap(X, Y, 60, (p, q) => { for (let j = 0; j < 3; j++) { const b = a + j * TAU / 3, cx = p + Math.cos(b) * s * .72, cy = q + Math.sin(b) * s * .72; x.fillStyle = rgb((84 + y * 42) * v, (112 + y * 22) * v, 40 * v); x.beginPath(); x.ellipse(cx, cy, s * .72, s * .60, b, 0, TAU); x.fill(); x.strokeStyle = rgb(120 * v, 165 * v, 72 * v); x.lineWidth = 1.4; x.beginPath(); x.moveTo(p, q); x.lineTo(cx + Math.cos(b) * s * .5, cy + Math.sin(b) * s * .5); x.stroke(); const g = h.createRadialGradient(cx, cy, 0, cx, cy, s * .75); const hh = 40 + t * 180; g.addColorStop(0, gy(hh + 25)); g.addColorStop(1, gy(hh)); h.fillStyle = g; h.beginPath(); h.ellipse(cx, cy, s * .72, s * .60, b, 0, TAU); h.fill(); } }); }
  }, .8);
  // foliage atlas, 2x2 cells, everything grows from the bottom centre of its cell
  {
    const C = hi ? 1024 : 512, [c, x] = cv(C * 2), R = rng(21); x.lineCap = 'round';
    const cell = (i, f) => { x.save(); x.setTransform(C / 1024, 0, 0, C / 1024, (i % 2) * C, (i >> 1) * C); x.beginPath(); x.rect(6, 0, 1012, 1018); x.clip(); f(); x.restore(); };
    // v=0 is the base: canvas y grows with v because the texture is not flipped
    const needle = (X, Y, a, l, w, col) => { const dx = Math.cos(a), dy = Math.sin(a); x.fillStyle = col; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + dx * l * .5 - dy * w, Y + dy * l * .5 + dx * w, X + dx * l, Y + dy * l); x.quadraticCurveTo(X + dx * l * .5 + dy * w, Y + dy * l * .5 - dx * w, X, Y); x.fill(); };
    const twig = (X, Y, a, len, w, nl) => { const bend = (R() - .5) * .5; let px = X, py = Y, ang = a; const st = Math.max(6, len / 12 | 0); for (let i = 0; i < st; i++) { const t = i / st, L = len / st; const nx = px + Math.cos(ang) * L, ny = py + Math.sin(ang) * L; x.strokeStyle = rgb(74, 52, 34); x.lineWidth = lerp(w, 1.2, t); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); const k = Math.sin(Math.min(1, t * 1.25 + .22) * Math.PI * .93) * nl + 5; for (const sd of [-1, 1]) { const v = .55 + t * .4 + R() * .32, y = R(); needle(nx, ny, ang + sd * (1.02 - t * .35 + (R() - .5) * .25), k * (.85 + R() * .3), 5.2, rgb((82 + y * 34) * v, (118 + y * 20) * v, (52 + y * 10) * v)); } px = nx; py = ny; ang += bend / st; } needle(px, py, ang, nl * .7, 3, rgb(140, 170, 78)); };
    cell(0, () => { // conifer spray
      for (let p = 1; p < 2; p++) for (let i = 0; i < 17; i++) { const t = i / 17, Y = 40 + t * 880, len = (Math.sin((t * .82 + .13) * Math.PI) * 440 + 40) * (.62 + R() * .5); for (const sd of [-1, 1]) if (R() > .07) twig(512 + Math.sin(t * 5) * 8, Y + R() * 18, Math.PI / 2 - sd * (1.0 - t * .42 + (R() - .5) * .22), len, 6, 36); }
      twig(512, 10, Math.PI / 2, 980, 13, 34);
    });
    cell(1, () => { // fern frond, twice pinnate
      for (let i = 0; i < 27; i++) { const t = i / 27, Y = 130 + t * 860, len = Math.pow(Math.sin(Math.pow(t, .55) * Math.PI * .94 + .16), .9) * 440 * (1 - t * .35) + 10; for (const sd of [-1, 1]) { const a = Math.PI / 2 - sd * (1.33 - t * .45), dx = Math.cos(a), dy = Math.sin(a), n = Math.max(4, len / 17 | 0), v = .62 + R() * .3; for (let j = 0; j < n; j++) { const u = j / n, w = ((1 - u * .85) * 20 + 4) * (1 - t * .55), X = 512 + dx * len * u, Yy = Y + dy * len * u + u * u * 16; for (const s2 of [-1, 1]) needle(X, Yy, a + s2 * .95, w * 1.1, w * .5, rgb((92 + u * 40) * v, (142 + u * 26) * v, (48 + u * 16) * v)); } x.strokeStyle = rgb(126, 160, 78); x.lineWidth = 2.4; x.beginPath(); x.moveTo(512, Y); x.quadraticCurveTo(512 + dx * len * .5, Y + dy * len * .5, 512 + dx * len, Y + dy * len + 14); x.stroke(); } }
      x.strokeStyle = rgb(134, 112, 62); x.lineWidth = 9; x.beginPath(); x.moveTo(512, 0); x.lineTo(512, 560); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(512, 560); x.lineTo(512, 985); x.stroke();
    });
    cell(2, () => { // broadleaf sprig (huckleberry)
      const leaf = (X, Y, a, s) => { const v = .7 + R() * .4, y = R(); x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = rgb((128 + y * 40) * v, (158 + y * 18) * v, 44 * v); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(s * .25, -s * .5, s * .85, -s * .42, s, 0); x.bezierCurveTo(s * .85, s * .42, s * .25, s * .5, 0, 0); x.fill(); x.strokeStyle = rgb(186 * v, 200 * v, 104 * v); x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(s * .9, 0); x.stroke(); x.restore(); };
      const br = (X, Y, a, len, w, d) => { let px = X, py = Y, an = a; const n = 9; for (let i = 0; i < n; i++) { const nx = px + Math.cos(an) * len / n, ny = py + Math.sin(an) * len / n; x.strokeStyle = rgb(92, 66, 42); x.lineWidth = w * (1 - i / n * .7); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; an += (R() - .5) * .34; if (d && i > 1 && i < 8) br(px, py, an + (i % 2 ? 1 : -1) * (.75 + R() * .3), len * (.62 - i * .04), w * .6, d - 1); else if (!d || i >= 7) leaf(px, py, an + (i % 2 ? 1 : -1) * (.6 + R() * .5), 44 + R() * 30); } leaf(px, py, an, 62); };
      br(512, 0, Math.PI / 2, 830, 13, 1); br(500, 30, Math.PI / 2 + .3, 560, 9, 1); br(520, 30, Math.PI / 2 - .34, 600, 9, 1);
    });
    cell(3, () => { // left half: grass tuft. right half: clover head seen from above
      x.save(); x.beginPath(); x.rect(0, 0, 505, 1024); x.clip(); for (let i = 0; i < 46; i++) { const X = 252 + (R() - .5) * 150, a = Math.PI / 2 + (R() - .5) * 1.0, l = 420 + R() * 540, b = (R() - .5) * 260, v = .45 + i / 46 * .6, w = 6 + R() * 6; const ex = X + Math.cos(a) * l * .6 + b * .5, ey = Math.sin(a) * l; x.fillStyle = rgb((104 + R() * 60) * v, 132 * v, 62 * v); x.beginPath(); x.moveTo(X - w, 0); x.quadraticCurveTo(X + Math.cos(a) * l * .2 - w * .6, ey * .6, ex, ey); x.quadraticCurveTo(X + Math.cos(a) * l * .2 + w * .6, ey * .6, X + w, 0); x.fill(); } x.restore();
      for (let k = 0; k < 9; k++) { const X = 768 + Math.cos(k * 2.4) * (k ? 130 : 0), Y = 512 + Math.sin(k * 2.4) * (k ? 300 : 0), s = 62 + R() * 24, a = R() * TAU, v = .7 + R() * .4; for (let j = 0; j < 3; j++) { const b = a + j * TAU / 3; x.fillStyle = rgb(92 * v, 146 * v, 46 * v); x.beginPath(); x.ellipse(X + Math.cos(b) * s * .7, Y + Math.sin(b) * s * .7, s * .72, s * .6, b, 0, TAU); x.fill(); x.strokeStyle = rgb(150 * v, 190 * v, 96 * v); x.lineWidth = 3; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(b) * s * 1.2, Y + Math.sin(b) * s * 1.2); x.stroke(); } }
    });
    out.atlasCanvas = c; out.atlas = tex(c, x);
  }
  // watch dial
  { const [c, x] = cv(512); x.fillStyle = '#e9e2cf'; x.fillRect(0, 0, 512, 512); const g = x.createRadialGradient(256, 256, 120, 256, 256, 256); g.addColorStop(0, 'rgba(120,90,50,0)'); g.addColorStop(1, 'rgba(92,60,28,.75)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.translate(256, 256); x.fillStyle = '#191512'; for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * TAU / 60); x.fillRect(i % 5 ? -1.5 : -5, -236, i % 5 ? 3 : 10, i % 5 ? 14 : 34); x.restore(); } x.font = '600 50px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * TAU / 12; x.fillText(String(i), Math.sin(a) * 172, -Math.cos(a) * 172); } x.font = 'italic 22px Georgia,serif'; x.fillText('after you', 0, 72); x.strokeStyle = '#6a5a48'; x.lineWidth = 2; for (const [a, b, l] of [[60, 80, 46], [-90, 40, 60], [10, 150, 40]]) { x.beginPath(); x.moveTo(a, b - 120); x.lineTo(a + l, b - 100); x.stroke(); } out.dial = tex(c, x); }
  return out;
}
