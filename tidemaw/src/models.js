// Procedural creature models. Every model is built at length 1 (nose at z=+0.5,
// tail at z=-0.5) and animated in the vertex shader:
//   aSpine 0..1 nose->tail drives the swim wave and turn bend
//   aPart  0 body, 1 lower jaw, 2/3 left/right flipper, 4 tentacle, 5 bell pulse
//   aGlow  emissive mask (eyes, lures, aspect stripes)
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ---------------------------------------------------------------- material
const VERT_HEAD = /* glsl */`
attribute float aSpine;
attribute float aPart;
attribute float aGlow;
uniform float uTime, uPhase, uAmp, uFreq, uBend, uJaw, uFlap, uPulse;
uniform vec3 uHinge;
varying float vGlow;
varying vec3 vObj;
varying float vSp;
varying float vPart;
#ifdef USE_INSTANCING
attribute float aIPhase;
#endif
`;
const VERT_BEGIN = /* glsl */`
vec3 transformed = vec3(position);
float ph = uPhase;
#ifdef USE_INSTANCING
ph += aIPhase;
#endif
vGlow = aGlow;
vObj = position; vSp = aSpine; vPart = aPart;
if (aPart > 0.5 && aPart < 1.5) {
  vec3 p = transformed - uHinge;
  float c = cos(uJaw), s = sin(uJaw);
  transformed = uHinge + vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}
if (aPart > 1.5 && aPart < 3.5) {
  float f = sin(uTime * uFreq * 0.45 + ph + (aPart > 2.5 ? 0.0 : 0.0)) * uFlap;
  transformed.y += f * abs(transformed.x) * 1.4;
  transformed.z -= abs(f) * abs(transformed.x) * 0.3;
}
if (aPart > 4.5) {
  float pl = 1.0 + sin(uTime * uFreq * 0.5 + ph) * uPulse;
  transformed.xy *= pl;
}
float sp = clamp(aSpine, 0.0, 2.0);
float env = smoothstep(0.1, 1.0, sp);
env = env * env * 0.75 + env * 0.25;
float wave = sin(uTime * uFreq + ph - sp * 5.2);
transformed.x += wave * uAmp * env;
if (aPart > 3.5 && aPart < 4.5) {
  transformed.y += cos(uTime * uFreq * 0.7 + ph - sp * 6.0) * uAmp * 0.8 * env;
  transformed.x += sin(uTime * uFreq * 0.5 + ph * 1.7 - sp * 4.0 + position.y * 9.0) * uAmp * 0.6 * env;
}
float bs = sp - 0.32;
transformed.x += uBend * bs * bs * (bs > 0.0 ? 1.0 : 0.6);
`;
const FRAG_HEAD = /* glsl */`
uniform vec3 uGlowCol;
uniform vec3 uRim;
uniform float uHit;
uniform float uFreeze;
uniform float uGill, uDetail, uScar;
varying float vGlow;
varying vec3 vObj;
varying float vSp;
varying float vPart;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
// Surface height: skin wrinkles, fine denticles, gill slits, healed scars.
float skinH(vec3 p, out float slit) {
  float h = n3(p * 38.0) * 0.5 + n3(p * 90.0) * 0.25 + n3(p * vec3(30.0, 60.0, 10.0)) * 0.35;
  slit = 0.0;
  if (uGill > 0.5 && vPart < 0.5 && vSp > 0.235 && vSp < 0.34 && abs(p.x) > 0.02 && abs(p.y + 0.005) < 0.05) {
    float f = fract((vSp - 0.235) / 0.021);
    slit = smoothstep(0.3, 0.5, f) * smoothstep(0.7, 0.5, f) * smoothstep(0.05, 0.02, abs(p.y + 0.005));
    h -= slit * 2.2;
  }
  if (uScar > 0.0 && vPart < 0.5) {
    float sc = 0.0;
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      float d = abs(p.y - 0.02 + sin(p.z * 30.0 + fi * 2.0) * 0.006 - (fi - 1.0) * 0.018 + p.z * 0.15);
      sc += smoothstep(0.004, 0.0, d) * step(0.0, p.z - 0.05 - fi * 0.04) * step(p.z, 0.2 - fi * 0.03) * step(fi, uScar - 0.5);
    }
    h += sc * 1.4; slit += sc * 0.3;
  }
  return h;
}
vec3 skinBump(vec3 surf_pos, vec3 surf_norm, float h, float scale) {
  vec3 sx = dFdx(surf_pos), sy = dFdy(surf_pos);
  vec3 r1 = cross(sy, surf_norm), r2 = cross(surf_norm, sx);
  float det = dot(sx, r1);
  vec2 dh = vec2(dFdx(h), dFdy(h)) * scale;
  vec3 grad = sign(det) * (dh.x * r1 + dh.y * r2);
  return normalize(abs(det) * surf_norm - grad);
}
`;
const FRAG_EMIS = /* glsl */`
#include <emissivemap_fragment>
float rimT = 1.0 - abs(dot(normal, normalize(vViewPosition)));
totalEmissiveRadiance += uRim * pow(rimT, 3.0) * 0.9;
totalEmissiveRadiance += vGlow * uGlowCol;
totalEmissiveRadiance += uHit * vec3(1.0, 0.28, 0.22);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.92, 1.0), uFreeze * 0.7);
totalEmissiveRadiance += uFreeze * vec3(0.1, 0.25, 0.4);
`;

export function makeSwimMaterial(opts = {}) {
  const u = {
    uTime: { value: 0 }, uPhase: { value: Math.random() * 6.28 }, uAmp: { value: 0.06 }, uFreq: { value: 7 },
    uBend: { value: 0 }, uJaw: { value: 0 }, uFlap: { value: 0.35 }, uPulse: { value: 0 },
    uHinge: { value: new THREE.Vector3(0, -0.03, 0.3) },
    uGlowCol: { value: new THREE.Color(opts.glow ?? 0x000000) },
    uRim: { value: new THREE.Color(opts.rim ?? 0x2a6f9a) },
    uHit: { value: 0 }, uFreeze: { value: 0 },
    uGill: { value: opts.gill ? 1 : 0 }, uDetail: { value: opts.detail ?? 1 }, uScar: { value: 0 },
  };
  const base = {
    vertexColors: true, roughness: opts.rough ?? 0.48, metalness: opts.metal ?? 0.05, side: THREE.DoubleSide,
    transparent: !!opts.transparent, opacity: opts.opacity ?? 1, depthWrite: !opts.transparent,
  };
  const m = opts.physical
    ? new THREE.MeshPhysicalMaterial({ ...base, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.0 })
    : new THREE.MeshStandardMaterial(base);
  m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + VERT_HEAD)
      .replace('#include <begin_vertex>', VERT_BEGIN);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_HEAD)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float skSlit; float skH = skinH(vObj, skSlit);
        float skFade = 1.0 - smoothstep(0.004, 0.02, length(fwidth(vObj)));
        normal = skinBump(-vViewPosition, normal, skH * uDetail * skFade, 0.012);
        diffuseColor.rgb *= (0.9 + 0.2 * n3(vObj * 22.0)) * (1.0 - skSlit * 0.65);
        roughnessFactor = clamp(roughnessFactor + (n3(vObj * 14.0) - 0.5) * 0.25, 0.15, 1.0);`)
      .replace('#include <emissivemap_fragment>', FRAG_EMIS);
  };
  m.customProgramCacheKey = () => 'swim-v4' + (opts.transparent ? 't' : '') + (opts.physical ? 'p' : '');
  return m;
}

// ---------------------------------------------------------------- helpers
const C = (hex) => new THREE.Color(hex);
const mix = (a, b, t) => new THREE.Color().copy(a).lerp(b, Math.max(0, Math.min(1, t)));
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function spindle(u, peak, front, back, tail) {
  if (u < peak) return Math.pow(Math.sin((u / peak) * Math.PI / 2), front);
  const t = (u - peak) / (1 - peak);
  return tail + (1 - tail) * Math.pow(Math.cos(t * Math.PI / 2), back);
}

// Attach constant attributes (and strip uv) so geometries merge cleanly.
function prep(geo, { color, colorFn, part = 0, glow = 0 }) {
  geo.deleteAttribute('uv');
  if (geo.index === null) geo = geo; // all our sources are indexed
  if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  const n = geo.getAttribute('position').count;
  const col = new Float32Array(n * 3), pa = new Float32Array(n), gl = new Float32Array(n);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < n; i++) {
    const c = colorFn ? colorFn(pos.getX(i), pos.getY(i), pos.getZ(i)) : color;
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    pa[i] = part; gl[i] = typeof glow === 'function' ? glow(pos.getX(i), pos.getY(i), pos.getZ(i)) : glow;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aPart', new THREE.BufferAttribute(pa, 1));
  geo.setAttribute('aGlow', new THREE.BufferAttribute(gl, 1));
  return geo;
}

// Lofted body. prof(u) -> {w,h,cy}; colorFn(u, ca, sa) -> Color; glowFn optional.
function loft({ segs = 40, rings = 16, prof, colorFn, glowFn, u0 = 0, u1 = 1, a0 = 0, a1 = Math.PI * 2, closed = true, scale = 1, part = 0, yOff = 0 }) {
  const pos = [], col = [], gl = [], idx = [];
  const rc = closed ? rings : rings + 1;
  for (let i = 0; i <= segs; i++) {
    const u = u0 + (u1 - u0) * (i / segs);
    const s = prof(u);
    const z = 0.5 - u;
    for (let j = 0; j < rc; j++) {
      const a = a0 + (a1 - a0) * (j / rings);
      const sa = Math.sin(a), ca = Math.cos(a);
      pos.push(sa * s.w * scale, s.cy + yOff + ca * s.h * scale, z);
      const c = colorFn(u, ca, sa);
      col.push(c.r, c.g, c.b);
      gl.push(glowFn ? glowFn(u, ca, sa) : 0);
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < (closed ? rings : rings); j++) {
      const jn = closed ? (j + 1) % rings : j + 1;
      const a = i * rc + j, b = i * rc + jn, c = (i + 1) * rc + j, d = (i + 1) * rc + jn;
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aGlow', new THREE.Float32BufferAttribute(gl, 1));
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(new Array(pos.length / 3).fill(part), 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Flat fin from a 2D polygon (s,t) mapped into 3D by map(s,t)->[x,y,z].
function fin(pts, map, colorFn, part = 0, glow = 0) {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  const g = new THREE.ShapeGeometry(shape, 4);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = map(p.getX(i), p.getY(i));
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return prep(g, { colorFn: (x, y, z) => colorFn(x, y, z), part, glow });
}

// Smooth polygon through control points (Catmull-Rom-ish) for nicer fins.
function smoothPts(pts, steps = 4, closed = true) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  return out;
}

function sphereAt(r, x, y, z, color, sx = 1, sy = 1, sz = 1, part = 0, glow = 0, seg = 10) {
  const g = new THREE.SphereGeometry(r, seg, Math.max(6, seg - 2));
  g.scale(sx, sy, sz); g.translate(x, y, z);
  return prep(g, { color, part, glow });
}
function coneAt(r, h, x, y, z, rx, ry, rz, color, part = 0, glow = 0, seg = 6) {
  const g = new THREE.ConeGeometry(r, h, seg);
  g.translate(0, h / 2, 0);
  g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz);
  g.translate(x, y, z);
  return prep(g, { color, part, glow });
}
function tubeAlong(points, r0, r1, color, part = 4, radial = 5, glow = 0) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, Math.max(6, points.length * 4), 1, radial, false);
  // taper radius from r0 to r1
  const pos = g.getAttribute('position');
  const segs = Math.max(6, points.length * 4);
  const ring = radial + 1;
  const tmp = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const c = curve.getPointAt(t);
    const r = r0 + (r1 - r0) * t;
    for (let j = 0; j < ring; j++) {
      const k = i * ring + j;
      tmp.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c);
      pos.setXYZ(k, tmp.x, tmp.y, tmp.z);
    }
  }
  g.computeVertexNormals();
  return prep(g, { color, part, glow });
}

function finalize(parts) {
  const g = mergeGeometries(parts, false);
  const p = g.getAttribute('position');
  const sp = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) sp[i] = 0.5 - p.getZ(i);
  g.setAttribute('aSpine', new THREE.BufferAttribute(sp, 1));
  g.computeBoundingSphere();
  return g;
}

// ---------------------------------------------------------------- generic fish
// spec: {w:[amp,peak,front,back,tail], h:[...], cy(u), top, belly, pattern(u,ca,sa,base), jaw:{u, teeth}, eye:{u,ang,r,glow,color}, fins:[...], extras(parts, ctx)}
function buildFish(spec) {
  const W = spec.w, H = spec.h;
  const prof = (u) => ({
    w: W[0] * spindle(u, W[1], W[2], W[3], W[4]),
    h: H[0] * spindle(u, H[1], H[2], H[3], H[4]),
    cy: spec.cy ? spec.cy(u) : 0,
  });
  const top = C(spec.top), belly = C(spec.belly);
  const shade = (u, ca, sa) => {
    const t = sstep(spec.line ?? -0.25, (spec.line ?? -0.25) + 0.35, ca);
    let c = mix(belly, top, t);
    if (spec.pattern) c = spec.pattern(u, ca, sa, c) || c;
    return c;
  };
  const jawU = spec.jaw ? spec.jaw.u : 0;
  const mouthCol = C(0x4a0d12);
  const bodyColor = (u, ca, sa) => {
    if (spec.jaw && u < jawU * 0.97 && ca < -0.25) return mouthCol;
    return shade(u, ca, sa);
  };
  const parts = [];
  const glowFn = spec.glowFn || null;
  const body = loft({ segs: spec.segs || 40, rings: spec.rings || 16, prof, colorFn: bodyColor, glowFn });
  parts.push(body);

  const ctx = { prof, top, belly, shade };
  const topAt = (u) => { const s = prof(u); return s.cy + s.h; };
  const botAt = (u) => { const s = prof(u); return s.cy - s.h; };
  ctx.topAt = topAt; ctx.botAt = botAt;
  const finTop = C(spec.finCol ?? spec.top).multiplyScalar(spec.finMul ?? 0.85);
  const finTip = C(spec.finTip ?? spec.finCol ?? spec.top).multiplyScalar(0.55);
  const finShade = (h0, h1) => (x, y, z) => mix(finTop, finTip, sstep(h0, h1, Math.abs(y) + Math.abs(x) * 0.5));

  // ---- jaw
  if (spec.jaw) {
    const jU = spec.jaw.u;
    const jaw = loft({
      segs: 10, rings: 10, u0: 0.012, u1: jU, a0: Math.PI * 0.58, a1: Math.PI * 1.42, closed: false, scale: 1.07, part: 1,
      prof, colorFn: (u, ca, sa) => shade(u, ca, sa), yOff: -0.004,
    });
    parts.push(jaw);
    const s = prof(jU);
    ctx.hinge = new THREE.Vector3(0, s.cy - s.h * 0.35, 0.5 - jU);
    if (spec.jaw.teeth) {
      const tc = C(0xf4efe2);
      const n = spec.jaw.teeth;
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < n; i++) {
          const u = 0.025 + (jU * 0.85 - 0.025) * (i / (n - 1));
          const p = prof(u);
          const a = Math.PI * (0.5 + 0.13 + 0.05 * (1 - i / n));
          const x = Math.sin(a) * p.w * 0.94 * side, y = p.cy + Math.cos(a) * p.h * 0.94;
          const th = spec.jaw.tooth ?? 0.022;
          parts.push(coneAt(th * 0.38, th, x, y, 0.5 - u, Math.PI, 0, side * 0.25, tc, 0));
          const y2 = y - 0.012;
          parts.push(coneAt(th * 0.32, th * 0.85, x * 1.03, y2 - 0.004, 0.5 - u - 0.006, 0, 0, -side * 0.25, tc, 1));
        }
      }
    }
  }
  // ---- eyes
  if (spec.eye) {
    const e = spec.eye;
    const p = prof(e.u);
    for (let side = -1; side <= 1; side += 2) {
      const a = e.ang ?? 1.2;
      const x = Math.sin(a) * p.w * side * 0.98, y = p.cy + Math.cos(a) * p.h * 0.98;
      parts.push(sphereAt(e.r, x, y, 0.5 - e.u, C(e.color ?? 0x050608), 1, 1, 1, 0, e.glow ?? 0.35, 8));
    }
  }
  // ---- fins
  for (const f of spec.fins || []) {
    if (f.t === 'dorsal') {
      const z0 = 0.5 - f.u0, z1 = 0.5 - f.u1;
      const t0 = topAt(f.u0) - 0.012, t1 = topAt(f.u1) - 0.012;
      const hgt = f.h, sw = f.sweep ?? 0.08;
      const tipZ = z0 - (z0 - z1) * 0.55 - sw, tipY = Math.max(t0, t1) + hgt;
      const pts = f.low
        ? [[z0, t0], [z0 - (z0 - z1) * 0.15, t0 + hgt], [z1 + (z0 - z1) * 0.1, t1 + hgt * 0.9], [z1 - 0.01, t1]]
        : smoothPts([[z0, t0], [z0 - (z0 - z1) * 0.3, t0 + hgt * 0.55], [tipZ, tipY], [tipZ + 0.02, tipY - hgt * 0.3], [z1 + 0.004, t1 + hgt * 0.12], [z1 - 0.01, t1 - 0.004]], 3);
      parts.push(fin(pts, (s, t) => [0, t, s], finShade(t0, tipY), 0, f.glow ?? 0));
    } else if (f.t === 'ventral') {
      const z0 = 0.5 - f.u0, z1 = 0.5 - f.u1;
      const b0 = botAt(f.u0) + 0.01, b1 = botAt(f.u1) + 0.01;
      const pts = smoothPts([[z0, b0], [z0 - (z0 - z1) * 0.5 - (f.sweep ?? 0.03), Math.min(b0, b1) - f.h], [z1, b1]], 3);
      parts.push(fin(pts, (s, t) => [0, t, s], finShade(0, 1), 0));
    } else if (f.t === 'caudal') {
      const u = f.u ?? 0.95, z = 0.5 - u, y = prof(u).cy;
      const L = f.len ?? 0.16, Hh = f.h ?? 0.2;
      let pts;
      if (f.style === 'shark') {
        pts = smoothPts([[z + 0.05, y + 0.02], [z - L * 0.45, y + Hh * 0.55], [z - L, y + Hh], [z - L * 0.7, y + Hh * 0.55], [z - L * 0.32, y + 0.01], [z - L * 0.55, y - Hh * 0.55], [z - L * 0.3, y - Hh * 0.3], [z + 0.04, y - 0.02]], 3);
      } else if (f.style === 'fork') {
        pts = smoothPts([[z + 0.03, y + 0.015], [z - L, y + Hh], [z - L * 0.75, y + Hh * 0.5], [z - L * 0.45, y], [z - L * 0.75, y - Hh * 0.5], [z - L, y - Hh], [z + 0.03, y - 0.015]], 3);
      } else if (f.style === 'lunate') {
        pts = smoothPts([[z + 0.02, y + 0.01], [z - L * 0.6, y + Hh * 0.7], [z - L, y + Hh], [z - L * 0.55, y + Hh * 0.35], [z - L * 0.4, y], [z - L * 0.55, y - Hh * 0.35], [z - L, y - Hh], [z - L * 0.6, y - Hh * 0.7], [z + 0.02, y - 0.01]], 3);
      } else { // round fan
        pts = smoothPts([[z + 0.03, y + 0.02], [z - L * 0.6, y + Hh * 0.9], [z - L, y + Hh * 0.45], [z - L * 1.05, y], [z - L, y - Hh * 0.45], [z - L * 0.6, y - Hh * 0.9], [z + 0.03, y - 0.02]], 3);
      }
      if (f.style === 'fluke') {
        const fp = smoothPts([[z + 0.04, 0.02], [z - L * 0.5, Hh * 0.7], [z - L, Hh], [z - L * 0.75, Hh * 0.45], [z - L * 0.6, 0], [z - L * 0.75, -Hh * 0.45], [z - L, -Hh], [z - L * 0.5, -Hh * 0.7], [z + 0.04, -0.02]], 3);
        parts.push(fin(fp, (s, t) => [t, y, s], finShade(0, 1), 0));
      } else {
        parts.push(fin(pts, (s, t) => [0, t, s], finShade(0, Hh), 0, f.glow ?? 0));
      }
    } else if (f.t === 'pect') {
      const u = f.u, p = prof(u);
      const z = 0.5 - u, L = f.len, Wd = f.w ?? L * 0.45;
      const pts = smoothPts([[0.0, 0], [-Wd * 0.3, L * 0.45], [-Wd * 0.9, L], [-Wd * 0.75, L * 0.8], [-Wd * 0.9, L * 0.3], [-Wd * 0.7, 0]], 3);
      for (let side = -1; side <= 1; side += 2) {
        const bx = p.w * 0.82 * side, by = p.cy - p.h * (f.low ?? 0.45);
        const droop = f.droop ?? 0.45, back = f.back ?? 0.35;
        parts.push(fin(pts, (s, t) => [bx + side * t * (1 - droop * 0.4), by - t * droop, z + s - t * back], finShade(0, L), side < 0 ? 2 : 3, f.glow ?? 0));
      }
    }
  }
  if (spec.extras) spec.extras(parts, ctx);
  const geo = finalize(parts);
  return { geo, hinge: ctx.hinge || new THREE.Vector3(0, -0.03, 0.3) };
}

// ---------------------------------------------------------------- species specs
const SHARK_W = [0.082, 0.3, 0.55, 1.15, 0.09];
const SHARK_H = [0.098, 0.36, 0.72, 1.2, 0.11];

// The player's shark. aspect: null|'coral'|'storm'|'abyssal'|'glacial'
export function sharkSpec(aspect = null) {
  const pal = {
    null: { top: 0x4f6878, belly: 0xe9eef0, glow: 0x000000 },
    coral: { top: 0x7a5048, belly: 0xf2e2d6, glow: 0xff6a30 },
    storm: { top: 0x3c5a7a, belly: 0xe2f2ff, glow: 0x30d8ff },
    abyssal: { top: 0x2a2236, belly: 0xc9c0d6, glow: 0xa050ff },
    glacial: { top: 0x7c9cb0, belly: 0xf4fbff, glow: 0xaee6ff },
  }[aspect ?? 'null'];
  const stripe = (u, ca, sa) => {
    if (!aspect) return 0;
    if (aspect === 'storm') { const lat = Math.abs(ca - 0.05); return (lat < 0.07 && u > 0.2 && u < 0.92) ? 1.6 : 0; }
    if (aspect === 'abyssal') { return (ca > 0.55 && Math.sin(u * 46) > 0.75 && u > 0.25 && u < 0.85) ? 0.9 : 0; }
    if (aspect === 'coral') { return (ca > 0.2 && Math.sin(u * 30 + sa * 6) > 0.85 && u > 0.2) ? 0.5 : 0; }
    if (aspect === 'glacial') { return (ca > -0.1 && ca < 0.5 && Math.sin(u * 60) > 0.92) ? 0.7 : 0; }
    return 0;
  };
  return {
    w: SHARK_W, h: SHARK_H, cy: (u) => -0.012 * Math.sin(u * Math.PI),
    top: pal.top, belly: pal.belly, line: -0.28, glow: pal.glow,
    pattern: (u, ca, sa, c) => {
      // subtle mottling + darker snout top + faint pale crescent behind the gills (signature mark)
      const n = Math.sin(u * 37 + sa * 5) * Math.sin(u * 23 - ca * 7) * 0.05;
      c = c.clone().multiplyScalar(1 + n);
      if (u > 0.21 && u < 0.27 && ca > -0.1 && ca < 0.55) c.lerp(C(0x9aacb6), 0.25);
      return c;
    },
    glowFn: stripe, segs: 80, rings: 30,
    jaw: { u: 0.19, teeth: 9, tooth: 0.022 },
    eye: { u: 0.095, ang: 1.15, r: 0.014, glow: aspect === 'abyssal' ? 1.2 : aspect === 'storm' ? 0.8 : 0.15 },
    fins: [
      { t: 'dorsal', u0: 0.33, u1: 0.5, h: 0.15, sweep: 0.06 },
      { t: 'dorsal', u0: 0.74, u1: 0.79, h: 0.035, sweep: 0.01 },
      { t: 'ventral', u0: 0.6, u1: 0.66, h: 0.04 },
      { t: 'ventral', u0: 0.76, u1: 0.8, h: 0.03 },
      { t: 'pect', u: 0.27, len: 0.22, w: 0.11, droop: 0.5, back: 0.5 },
      { t: 'caudal', style: 'shark', u: 0.955, len: 0.17, h: 0.22 },
    ],
    finTip: pal.top,
    extras: (parts, ctx) => {
      if (aspect === 'coral') {
        const sc = C(0xff8a55);
        for (let i = 0; i < 9; i++) {
          const u = 0.16 + i * 0.075; const y = ctx.topAt(u);
          if (u > 0.31 && u < 0.52) continue;
          parts.push(coneAt(0.012, 0.035 - i * 0.002, 0, y - 0.006, 0.5 - u, -0.45, 0, 0, sc, 0, 0.35));
        }
        for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 5; i++) {
          const u = 0.35 + i * 0.08; const p = ctx.prof(u);
          parts.push(coneAt(0.008, 0.02, side * p.w * 0.9, p.cy + p.h * 0.3, 0.5 - u, -0.6, 0, -side * 1.1, sc, 0, 0.3));
        }
      }
      if (aspect === 'glacial') {
        const ic = C(0xdff6ff);
        for (let i = 0; i < 4; i++) parts.push(coneAt(0.01, 0.06 + i * 0.01, 0, ctx.topAt(0.37) + 0.03 + i * 0.02, 0.13 - i * 0.03, -0.9, 0, (i % 2 ? 0.3 : -0.3), ic, 0, 0.8));
        for (let side = -1; side <= 1; side += 2) parts.push(coneAt(0.012, 0.07, side * 0.2, -0.17, 0.08, -1.2, 0, side * 0.6, ic, side < 0 ? 2 : 3, 0.7));
      }
      if (aspect === 'storm') {
        const sc = C(0x9ff0ff);
        for (let i = 0; i < 3; i++) parts.push(coneAt(0.007, 0.05, 0, ctx.topAt(0.4) + 0.05 + i * 0.03, 0.09 - i * 0.025, -1.0, 0, 0, sc, 0, 1.4));
      }
      if (aspect === 'abyssal') {
        const vc = C(0x1a1424);
        for (let i = 0; i < 6; i++) { const u = 0.58 + i * 0.05; parts.push(coneAt(0.01, 0.03, 0, ctx.topAt(u) - 0.004, 0.5 - u, -0.7, 0, 0, vc, 0, 0.25)); }
      }
    },
  };
}

const SPECS = {
  minnow: () => ({
    w: [0.06, 0.32, 0.6, 1.1, 0.1], h: [0.1, 0.35, 0.7, 1.1, 0.12], top: 0x5f8fa6, belly: 0xe8f4ff, line: -0.1,
    pattern: (u, ca, sa, c) => (Math.abs(ca - 0.1) < 0.12 ? c.clone().lerp(C(0xcfe9ff), 0.6) : c),
    eye: { u: 0.1, r: 0.03, ang: 1.25 }, segs: 12, rings: 8,
    fins: [{ t: 'dorsal', u0: 0.38, u1: 0.52, h: 0.08 }, { t: 'caudal', style: 'fork', len: 0.16, h: 0.13 }],
  }),
  icefish: () => ({
    w: [0.05, 0.3, 0.6, 1.1, 0.1], h: [0.08, 0.33, 0.7, 1.1, 0.12], top: 0x9cd4ea, belly: 0xf2fbff, line: -0.1,
    glowFn: (u, ca) => (Math.abs(ca) < 0.12 && u > 0.2 && u < 0.85 ? 0.6 : 0), eye: { u: 0.09, r: 0.03, glow: 0.5 }, segs: 12, rings: 8,
    fins: [{ t: 'dorsal', u0: 0.35, u1: 0.62, h: 0.06, low: true }, { t: 'caudal', style: 'fork', len: 0.15, h: 0.12 }],
  }),
  parrot: () => ({
    w: [0.09, 0.35, 0.55, 1.0, 0.16], h: [0.17, 0.38, 0.6, 1.0, 0.16], top: 0x23b39a, belly: 0xff8fb3, line: -0.45,
    pattern: (u, ca, sa, c) => { const s = Math.sin(u * 60 + ca * 4) > 0.6 ? 0.82 : 1; let o = c.clone().multiplyScalar(s); if (u < 0.12) o.lerp(C(0x4ad4ff), 0.5); return o; },
    jaw: { u: 0.08 }, eye: { u: 0.13, r: 0.024, ang: 1.0 }, segs: 18, rings: 12,
    fins: [{ t: 'dorsal', u0: 0.22, u1: 0.8, h: 0.06, low: true }, { t: 'ventral', u0: 0.55, u1: 0.8, h: 0.05 }, { t: 'pect', u: 0.3, len: 0.14, droop: 0.2, back: 0.6 }, { t: 'caudal', style: 'round', len: 0.17, h: 0.18 }],
    finCol: 0xff6aa0, finMul: 1,
  }),
  barracuda: () => ({
    w: [0.05, 0.4, 0.7, 1.0, 0.12], h: [0.06, 0.42, 0.75, 1.0, 0.14], top: 0x5d6f78, belly: 0xe3eaee, line: -0.2,
    pattern: (u, ca, sa, c) => (ca > -0.2 && u > 0.2 && u < 0.85 && Math.sin(u * 70 - ca * 2) > 0.55 ? c.clone().multiplyScalar(0.55) : c),
    jaw: { u: 0.13, teeth: 7, tooth: 0.02 }, eye: { u: 0.1, r: 0.017, ang: 1.0 }, segs: 30, rings: 12,
    fins: [{ t: 'dorsal', u0: 0.36, u1: 0.44, h: 0.07 }, { t: 'dorsal', u0: 0.66, u1: 0.72, h: 0.05 }, { t: 'ventral', u0: 0.66, u1: 0.72, h: 0.04 }, { t: 'pect', u: 0.24, len: 0.1, droop: 0.3 }, { t: 'caudal', style: 'fork', len: 0.12, h: 0.13 }],
  }),
  grouper: () => ({
    w: [0.13, 0.33, 0.45, 1.0, 0.16], h: [0.15, 0.38, 0.5, 1.0, 0.16], top: 0x6b5236, belly: 0xc9b38f, line: -0.6,
    pattern: (u, ca, sa, c) => { const sp = Math.sin(u * 44) * Math.sin(ca * 9 + sa * 5); return sp > 0.55 ? c.clone().multiplyScalar(0.6) : sp < -0.75 ? c.clone().lerp(C(0xe8d7b0), 0.35) : c; },
    jaw: { u: 0.16, teeth: 5, tooth: 0.016 }, eye: { u: 0.12, r: 0.022, ang: 0.95 }, segs: 24, rings: 14,
    fins: [{ t: 'dorsal', u0: 0.3, u1: 0.82, h: 0.07, low: true }, { t: 'ventral', u0: 0.6, u1: 0.83, h: 0.07 }, { t: 'pect', u: 0.3, len: 0.17, droop: 0.15, back: 0.6 }, { t: 'caudal', style: 'round', len: 0.15, h: 0.17 }],
  }),
  redfin: () => ({
    w: [0.08, 0.35, 0.55, 1.0, 0.15], h: [0.21, 0.38, 0.6, 1.0, 0.14], top: 0x6f7c86, belly: 0xd8381f, line: -0.35,
    pattern: (u, ca, sa, c) => (Math.sin(u * 80 + ca * 12) > 0.8 ? c.clone().multiplyScalar(0.8) : c),
    jaw: { u: 0.12, teeth: 6, tooth: 0.024 }, eye: { u: 0.1, r: 0.03, ang: 0.9, color: 0xff2a10, glow: 1.0 }, segs: 18, rings: 12,
    fins: [{ t: 'dorsal', u0: 0.45, u1: 0.6, h: 0.08 }, { t: 'ventral', u0: 0.55, u1: 0.75, h: 0.08 }, { t: 'pect', u: 0.28, len: 0.12 }, { t: 'caudal', style: 'fork', len: 0.16, h: 0.16 }],
    finCol: 0xd83a22, finMul: 1, finTip: 0x501010,
  }),
  eel: () => ({
    w: [0.04, 0.12, 0.6, 0.35, 0.05], h: [0.045, 0.14, 0.6, 0.35, 0.05], top: 0x4a5a2a, belly: 0x8a9a4a, line: -0.6,
    pattern: (u, ca, sa, c) => { const m = Math.sin(u * 90 + sa * 6) * Math.sin(u * 37 - ca * 5); return m > 0.3 ? c.clone().lerp(C(0xc8c070), 0.45) : c; },
    jaw: { u: 0.06, teeth: 6, tooth: 0.012 }, eye: { u: 0.035, r: 0.008, ang: 0.8 }, segs: 60, rings: 10,
    fins: [{ t: 'dorsal', u0: 0.1, u1: 0.98, h: 0.03, low: true }, { t: 'ventral', u0: 0.5, u1: 0.98, h: 0.02 }],
  }),
  swordfish: () => ({
    w: [0.06, 0.32, 0.6, 1.1, 0.07], h: [0.08, 0.32, 0.7, 1.1, 0.08], top: 0x23395c, belly: 0xc6d2de, line: -0.15,
    eye: { u: 0.075, r: 0.016, ang: 1.0 }, segs: 32, rings: 14, jaw: { u: 0.07 },
    fins: [{ t: 'dorsal', u0: 0.2, u1: 0.3, h: 0.17, sweep: 0.02 }, { t: 'pect', u: 0.23, len: 0.16, droop: 0.6, back: 0.8 }, { t: 'caudal', style: 'lunate', len: 0.13, h: 0.2 }],
    extras: (parts) => { parts.push(coneAt(0.012, 0.36, 0, 0.005, 0.47, Math.PI / 2, 0, 0, C(0x2a3a52))); },
  }),
  hammer: () => ({
    w: [0.075, 0.32, 0.55, 1.15, 0.09], h: [0.095, 0.38, 0.72, 1.2, 0.11], top: 0x6c7a72, belly: 0xe6e8e0, line: -0.28,
    cy: (u) => -0.01 * Math.sin(u * Math.PI),
    jaw: { u: 0.17, teeth: 7, tooth: 0.016 }, segs: 38, rings: 14,
    fins: [{ t: 'dorsal', u0: 0.3, u1: 0.43, h: 0.2, sweep: 0.05 }, { t: 'dorsal', u0: 0.74, u1: 0.78, h: 0.04 }, { t: 'ventral', u0: 0.6, u1: 0.65, h: 0.04 }, { t: 'pect', u: 0.27, len: 0.19, droop: 0.5, back: 0.5 }, { t: 'caudal', style: 'shark', u: 0.955, len: 0.19, h: 0.24 }],
    extras: (parts) => {
      const col = C(0x6c7a72);
      const g = new THREE.SphereGeometry(0.5, 16, 8);
      g.scale(0.27, 0.035, 0.07); g.translate(0, 0.0, 0.45);
      parts.push(prep(g, { colorFn: (x, y) => (y < -0.005 ? C(0xe6e8e0) : col) }));
      for (let s = -1; s <= 1; s += 2) parts.push(sphereAt(0.016, s * 0.135, 0, 0.45, C(0x080808), 1, 1, 1, 0, 0.2, 8));
    },
  }),
  orca: () => ({
    w: [0.12, 0.38, 0.5, 1.2, 0.09], h: [0.13, 0.4, 0.55, 1.25, 0.09], top: 0x0d0f12, belly: 0xf4f6f6, line: -0.5,
    pattern: (u, ca, sa, c) => {
      if (u > 0.12 && u < 0.24 && ca > 0.05 && ca < 0.55) return C(0xf4f6f6); // eye patch
      if (u > 0.42 && u < 0.6 && ca > 0.8) return C(0x7d858c); // saddle
      if (u > 0.55 && u < 0.78 && ca < 0.0 && ca > -0.6 && Math.abs(sa) > 0.6) return C(0xf4f6f6); // flank
      return c;
    },
    jaw: { u: 0.14, teeth: 7, tooth: 0.016 }, eye: { u: 0.12, r: 0.01, ang: 1.3 }, segs: 36, rings: 16,
    fins: [{ t: 'dorsal', u0: 0.38, u1: 0.52, h: 0.22, sweep: 0.0 }, { t: 'pect', u: 0.27, len: 0.16, w: 0.12, droop: 0.6, back: 0.35 }, { t: 'caudal', style: 'fluke', u: 0.96, len: 0.13, h: 0.17 }],
    finCol: 0x0d0f12, finMul: 1, rim: 0x3a5a7a,
  }),
  seal: () => ({
    w: [0.13, 0.4, 0.45, 1.2, 0.1], h: [0.12, 0.42, 0.45, 1.25, 0.09], top: 0x5d625f, belly: 0xb8b4a6, line: -0.4,
    pattern: (u, ca, sa, c) => (Math.sin(u * 50 + sa * 9) * Math.sin(ca * 11) > 0.6 ? c.clone().multiplyScalar(0.6) : c),
    eye: { u: 0.07, r: 0.022, ang: 0.9 }, segs: 24, rings: 14,
    fins: [{ t: 'pect', u: 0.28, len: 0.13, droop: 0.4, back: 0.6 }, { t: 'caudal', style: 'fluke', u: 0.95, len: 0.14, h: 0.12 }],
  }),
  angler: () => ({
    w: [0.2, 0.28, 0.4, 1.0, 0.1], h: [0.2, 0.3, 0.4, 1.0, 0.1], top: 0x2a1c18, belly: 0x4a2e26, line: -0.5,
    pattern: (u, ca, sa, c) => (Math.sin(u * 70) * Math.sin(sa * 13 + ca * 7) > 0.5 ? c.clone().multiplyScalar(0.6) : c),
    jaw: { u: 0.22, teeth: 8, tooth: 0.06 }, eye: { u: 0.12, r: 0.018, ang: 0.7, glow: 0.8, color: 0x9aff80 }, segs: 20, rings: 14,
    fins: [{ t: 'dorsal', u0: 0.55, u1: 0.8, h: 0.06, low: true }, { t: 'pect', u: 0.4, len: 0.12, droop: 0.2 }, { t: 'caudal', style: 'round', len: 0.15, h: 0.15 }],
    extras: (parts) => {
      parts.push(tubeAlong([[0, 0.16, 0.3], [0, 0.32, 0.34], [0, 0.36, 0.48], [0, 0.3, 0.56]], 0.008, 0.005, C(0x2a1c18), 0));
      parts.push(sphereAt(0.04, 0, 0.29, 0.57, C(0xcfff9a), 1, 1, 1, 0, 3.0, 10));
    },
    glow: 0x9aff70,
  }),
};

function buildTurtle() {
  const parts = [];
  const shellTop = C(0x5a4a2a), shellLine = C(0x2e2414), plas = C(0xd9c690), skin = C(0x6f7a4a);
  const g = new THREE.SphereGeometry(0.5, 22, 14);
  g.scale(0.62, 0.26, 0.78);
  parts.push(prep(g, {
    colorFn: (x, y, z) => {
      if (y < -0.02) return plas;
      const cell = Math.abs(Math.sin(x * 22)) < 0.12 || Math.abs(Math.sin(z * 16 + x * 3)) < 0.1;
      return cell ? shellLine : shellTop.clone().multiplyScalar(0.9 + 0.2 * Math.sin(x * 9 + z * 7));
    },
  }));
  parts.push(sphereAt(0.1, 0, 0.02, 0.45, skin, 0.9, 0.75, 1.3));
  for (let s = -1; s <= 1; s += 2) {
    parts.push(sphereAt(0.014, s * 0.065, 0.05, 0.53, C(0x050505), 1, 1, 1, 0, 0.1, 6));
    const fp = smoothPts([[0, 0], [0.05, 0.12], [0.02, 0.48], [-0.04, 0.5], [-0.1, 0.2], [-0.08, 0]], 3);
    parts.push(fin(fp, (a, t) => [s * (0.22 + t * 0.9), -0.03 - t * 0.05, 0.2 + a - t * 0.25], () => skin, s < 0 ? 2 : 3));
    const rp = smoothPts([[0, 0], [0.03, 0.08], [-0.03, 0.18], [-0.08, 0.05]], 3);
    parts.push(fin(rp, (a, t) => [s * (0.2 + t * 0.6), -0.04, -0.28 + a - t * 0.25], () => skin, s < 0 ? 2 : 3));
  }
  return { geo: finalize(parts), hinge: new THREE.Vector3(0, 0, 0.45), noWave: true };
}

function buildCrab() {
  const parts = [];
  const shell = C(0xb5452a), dark = C(0x6a1f12), claw = C(0xd96a3a);
  const g = new THREE.SphereGeometry(0.5, 16, 10);
  g.scale(0.9, 0.38, 0.62);
  parts.push(prep(g, { colorFn: (x, y) => (y > 0.08 ? shell.clone().multiplyScalar(1.1) : y < -0.05 ? C(0xe8c9a0) : shell) }));
  for (let s = -1; s <= 1; s += 2) {
    parts.push(sphereAt(0.03, s * 0.1, 0.17, 0.27, C(0x101010), 1, 1, 1, 0, 0.1, 6));
    parts.push(sphereAt(0.12, s * 0.38, 0.0, 0.42, claw, 1.0, 0.7, 1.3, s < 0 ? 2 : 3));
    parts.push(coneAt(0.05, 0.16, s * 0.42, 0.0, 0.5, Math.PI / 2, 0, 0, dark, s < 0 ? 2 : 3));
    for (let i = 0; i < 3; i++) {
      const z = 0.15 - i * 0.18;
      parts.push(tubeAlong([[s * 0.35, 0, z], [s * 0.62, 0.12, z - 0.02], [s * 0.78, -0.18, z - 0.05]], 0.035, 0.015, shell, s < 0 ? 2 : 3));
    }
  }
  return { geo: finalize(parts), hinge: new THREE.Vector3(), noWave: true };
}

function buildJelly() {
  const parts = [];
  const bell = new THREE.SphereGeometry(0.5, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
  bell.scale(0.7, 0.7, 0.55);
  bell.rotateX(Math.PI / 2); // dome faces +z (forward = up after mesh rotation)
  bell.translate(0, 0, 0.25);
  parts.push(prep(bell, { color: C(0xd8b8ff), part: 5, glow: (x, y, z) => 0.4 + 0.6 * Math.max(0, 1 - Math.hypot(x, y) * 3) }));
  const rnd = (i) => Math.sin(i * 91.3) * 0.5 + 0.5;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, r = 0.2 + rnd(i) * 0.08;
    parts.push(tubeAlong([[Math.cos(a) * r, Math.sin(a) * r, 0.12], [Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, -0.2], [Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, -0.55 - rnd(i + 3) * 0.3]], 0.012, 0.004, C(0xf0d8ff), 4, 4, 0.6));
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    parts.push(tubeAlong([[Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0.15], [Math.cos(a) * 0.1, Math.sin(a) * 0.1, -0.1], [Math.cos(a) * 0.04, Math.sin(a) * 0.04, -0.4]], 0.03, 0.012, C(0xff9ad8), 4, 5, 0.9));
  }
  return { geo: finalize(parts), hinge: new THREE.Vector3(), jelly: true };
}

function buildSquid(pale = false) {
  const parts = [];
  const skin = C(pale ? 0xe8d8d0 : 0x9a2a2a), spot = C(pale ? 0xc89a90 : 0x5a1010);
  const prof = (u) => ({ w: 0.085 * spindle(u, 0.75, 0.55, 0.9, 0.55), h: 0.085 * spindle(u, 0.75, 0.55, 0.9, 0.55), cy: 0 });
  parts.push(loft({ segs: 24, rings: 14, u0: 0, u1: 0.42, prof: (u) => prof(u / 0.42 * 0.95), colorFn: (u, ca, sa) => (Math.sin(u * 80 + sa * 7) * Math.sin(ca * 9) > 0.5 ? spot : skin) }));
  // head
  parts.push(sphereAt(0.07, 0, 0, 0.06, skin, 1, 0.9, 1.1));
  for (let s = -1; s <= 1; s += 2) parts.push(sphereAt(0.03, s * 0.06, 0.01, 0.06, C(pale ? 0x9adfff : 0xffd040), 1, 1, 1, 0, pale ? 2.2 : 0.8, 8));
  // fins at the mantle tip
  for (let s = -1; s <= 1; s += 2) {
    const fp = smoothPts([[0.48, 0], [0.42, 0.11], [0.3, 0.05], [0.28, 0]], 3);
    parts.push(fin(fp, (a, t) => [s * (t + 0.02), 0, a], () => skin, 0));
  }
  // arms
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const cx = Math.cos(a) * 0.045, cy = Math.sin(a) * 0.045;
    parts.push(tubeAlong([[cx, cy, 0.0], [cx * 1.6, cy * 1.6, -0.14], [cx * 1.3, cy * 1.3, -0.3], [cx * 0.8, cy * 0.8, -0.42]], 0.022, 0.004, skin, 4, 5));
  }
  for (let s = -1; s <= 1; s += 2) {
    parts.push(tubeAlong([[s * 0.02, 0, 0], [s * 0.05, 0.02, -0.25], [s * 0.04, -0.02, -0.55], [s * 0.06, 0, -0.75], [s * 0.08, 0.01, -0.82]], 0.012, 0.03, skin, 4, 5));
  }
  return { geo: finalize(parts), hinge: new THREE.Vector3(), squid: true };
}

// ---------------------------------------------------------------- cache
const cache = new Map();
export function getModel(key) {
  if (cache.has(key)) return cache.get(key);
  let m;
  if (key === 'turtle') m = buildTurtle();
  else if (key === 'crab') m = buildCrab();
  else if (key === 'jelly') m = buildJelly();
  else if (key === 'squid') m = buildSquid(false);
  else if (key === 'palesquid') m = buildSquid(true);
  else if (key.startsWith('shark')) {
    const asp = key.split(':')[1] || null;
    const sp = sharkSpec(asp === 'none' ? null : asp);
    m = buildFish(sp); m.glow = sp.glow;
  } else {
    const sp = SPECS[key]();
    m = buildFish(sp); m.glow = sp.glow; m.rim = sp.rim;
  }
  cache.set(key, m);
  return m;
}

// Animation tuning per model
export const ANIM = {
  minnow: { amp: 0.09, freq: 13 }, icefish: { amp: 0.09, freq: 12 }, parrot: { amp: 0.07, freq: 7 },
  barracuda: { amp: 0.05, freq: 8 }, grouper: { amp: 0.05, freq: 5 }, redfin: { amp: 0.08, freq: 11 },
  eel: { amp: 0.09, freq: 6 }, swordfish: { amp: 0.04, freq: 7 }, hammer: { amp: 0.06, freq: 5.5 },
  orca: { amp: 0.0, freq: 3, flukeY: 0.05 }, seal: { amp: 0.03, freq: 6 }, angler: { amp: 0.04, freq: 4 },
  turtle: { amp: 0.0, freq: 5, flap: 0.6 }, crab: { amp: 0.0, freq: 18, flap: 0.25 }, jelly: { amp: 0.04, freq: 3, pulse: 0.12 },
  squid: { amp: 0.05, freq: 5 }, palesquid: { amp: 0.05, freq: 3.5 }, shark: { amp: 0.06, freq: 6.5 },
};

export function makeCreatureMesh(modelKey, opts = {}) {
  const m = getModel(modelKey);
  const kind = modelKey.split(':')[0];
  const sharky = kind === 'shark' || kind === 'hammer';
  const mat = makeSwimMaterial({ glow: opts.glow ?? m.glow ?? 0xffffff, rim: opts.rim ?? m.rim, rough: opts.rough, gill: sharky, physical: kind === 'shark' || opts.physical, detail: kind === 'jelly' ? 0.2 : 1 });
  if (m.hinge) mat.userData.u.uHinge.value.copy(m.hinge);
  const a = ANIM[modelKey.split(':')[0]] || ANIM.shark;
  mat.userData.u.uAmp.value = a.amp; mat.userData.u.uFreq.value = a.freq;
  mat.userData.u.uFlap.value = a.flap ?? 0.35; mat.userData.u.uPulse.value = a.pulse ?? 0;
  if (modelKey === 'jelly') { mat.transparent = true; mat.opacity = 0.75; mat.depthWrite = false; }
  const mesh = new THREE.Mesh(m.geo, mat);
  mesh.frustumCulled = true;
  mesh.castShadow = modelKey !== 'jelly';
  return mesh;
}
