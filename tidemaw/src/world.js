// The ocean: heightfield terrain across five regions, water surface, sky,
// light shafts, marine snow, props (coral, kelp, ruins, ice, abyss), colliders.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// Merge geometries that may mix indexed/non-indexed sources and stray uvs.
function mergeSafe(list) {
  const out = list.map((g) => {
    let n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k);
    if (!n.getAttribute('normal')) n.computeVertexNormals();
    return n;
  });
  return mergeGeometries(out, false);
}
import { makeNoise2D, fbm, ridged, mulberry32, smoothstep, clamp, lerp } from './noise.js';
import { ZONES, BOSSES } from './config.js';
import { A, modelMesh } from './assets.js';

export const HALF = 800;
export const WORLD_R = 740;
const nA = makeNoise2D(1337), nB = makeNoise2D(42), nC = makeNoise2D(9001);

export const SECTORS = { ruins: 0, abyss: Math.PI / 2, kelp: Math.PI, glacier: -Math.PI / 2 };
export const ISLANDS = [[95, -120, 30, 26], [-185, -45, 26, 22], [150, 135, 22, 20], [-60, 230, 18, 16]];
export const DEN = new THREE.Vector3(0, 0, 0);

export function zoneWeights(x, z) {
  const r = Math.hypot(x, z);
  const t = smoothstep(200, 330, r);
  const ang = Math.atan2(z, x);
  const w = { lagoon: 1 - t, ruins: 0, abyss: 0, kelp: 0, glacier: 0 };
  if (t > 0) {
    let sum = 0;
    for (const [k, a] of Object.entries(SECTORS)) {
      let d = ang - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      const c = Math.max(0, Math.cos(d)); const v = Math.pow(c, 4); w[k] = v; sum += v;
    }
    for (const k of Object.keys(SECTORS)) w[k] = (w[k] / (sum || 1)) * t;
  }
  return w;
}

export function zoneAt(x, z) {
  const w = zoneWeights(x, z);
  let best = 'lagoon', bv = -1;
  for (const [k, v] of Object.entries(w)) if (v > bv) { bv = v; best = k; }
  return best;
}

export function levelAt(x, z, rnd = Math.random) {
  const zid = zoneAt(x, z), Z = ZONES[zid];
  const r = Math.hypot(x, z);
  const t = zid === 'lagoon' ? clamp(r / 240, 0, 1) : clamp((r - 270) / 380, 0, 1);
  return Math.max(1, Math.round(lerp(Z.lv[0], Z.lv[1], t) + (rnd() - 0.5) * 2.4));
}

function hLagoon(x, z) {
  let h = -17 + fbm(nA, x * 0.008, z * 0.008, 4) * 6 + fbm(nB, x * 0.05, z * 0.05, 2) * 0.8;
  const d = Math.hypot(x, z);
  h -= 7 * Math.exp(-(d * d) / (2 * 16 * 16));
  h += 5 * Math.exp(-((d - 26) * (d - 26)) / (2 * 5 * 5)) * (0.6 + 0.4 * nB(x * 0.1, z * 0.1));
  for (const [ix, iz, s, a] of ISLANDS) {
    const dd = (x - ix) * (x - ix) + (z - iz) * (z - iz);
    h += a * Math.exp(-dd / (2 * s * s)) * (1 + 0.15 * nA(x * 0.05, z * 0.05));
  }
  return h;
}
const hKelp = (x, z) => -34 + fbm(nA, x * 0.01, z * 0.01, 4) * 9 + ridged(nC, x * 0.02, z * 0.02, 3) * 4;
function hRuins(x, z) {
  const h = -44 + fbm(nB, x * 0.009, z * 0.009, 4) * 6;
  const q = Math.round(h / 3) * 3;
  return lerp(h, q, 0.55) + fbm(nC, x * 0.08, z * 0.08, 2) * 0.5;
}
const hGlacier = (x, z) => -66 + ridged(nA, x * 0.011, z * 0.011, 4) * 30 + fbm(nB, x * 0.03, z * 0.03, 2) * 3;
function hAbyss(x, z) {
  const r = Math.hypot(x, z);
  return -58 - 125 * smoothstep(330, 520, r) + fbm(nC, x * 0.012, z * 0.012, 4) * 12 + ridged(nB, x * 0.03, z * 0.03, 2) * 6;
}

export function heightAt(x, z) {
  const w = zoneWeights(x, z);
  let h = 0;
  if (w.lagoon > 0) h += w.lagoon * hLagoon(x, z);
  if (w.kelp > 0.001) h += w.kelp * hKelp(x, z);
  if (w.ruins > 0.001) h += w.ruins * hRuins(x, z);
  if (w.glacier > 0.001) h += w.glacier * hGlacier(x, z);
  if (w.abyss > 0.001) h += w.abyss * hAbyss(x, z);
  const r = Math.hypot(x, z);
  if (r > 660) h = lerp(h, 16 + fbm(nA, x * 0.01, z * 0.01, 3) * 14, smoothstep(660, 770, r));
  return h;
}

// ---------------------------------------------------------------- shader patches
const CAUSTIC_GLSL = /* glsl */`
uniform float uTime;
uniform float uCaus;
varying vec3 vWPos;
float causticF(vec2 p, float t) {
  vec2 a = p + vec2(sin(p.y * 0.7 + t * 0.9), cos(p.x * 0.6 - t * 0.8)) * 1.3;
  float v = sin(a.x * 1.1 + t) * sin(a.y * 1.3 - t * 0.7);
  vec2 b = p * 1.7 + vec2(cos(p.y * 0.9 - t * 0.6), sin(p.x * 1.1 + t * 0.5)) * 1.1;
  float w = sin(b.x + t * 1.2) * sin(b.y * 1.1 + t * 0.4);
  float c = 1.0 - abs(v + w) * 0.5;
  return pow(c, 7.0);
}
`;
export const sharedUniforms = { uTime: { value: 0 }, uCaus: { value: 1 } };

const TRI_GLSL = /* glsl */`
varying vec3 vWN;
vec3 triW(vec3 n) { vec3 w = pow(abs(n), vec3(4.0)); return w / (w.x + w.y + w.z); }
vec4 triS(sampler2D t, vec3 p, vec3 w) { return texture2D(t, p.zy) * w.x + texture2D(t, p.xz) * w.y + texture2D(t, p.xy) * w.z; }
vec3 triN(sampler2D t, vec3 p, vec3 w, vec3 N, float k) {
  vec3 tx = texture2D(t, p.zy).xyz * 2.0 - 1.0, ty = texture2D(t, p.xz).xyz * 2.0 - 1.0, tz = texture2D(t, p.xy).xyz * 2.0 - 1.0;
  tx.xy *= k; ty.xy *= k; tz.xy *= k;
  tx = vec3(tx.xy + N.zy, abs(tx.z) * N.x);
  ty = vec3(ty.xy + N.xz, abs(ty.z) * N.y);
  tz = vec3(tz.xy + N.xy, abs(tz.z) * N.z);
  return normalize(tx.zyx * w.x + ty.xzy * w.y + tz.xyz * w.z);
}
vec3 planN(sampler2D t, vec2 uv, vec3 N, float k) {
  vec3 ty = texture2D(t, uv).xyz * 2.0 - 1.0; ty.xy *= k;
  ty = vec3(ty.xy + N.xz, abs(ty.z) * N.y);
  return ty.xzy;
}
`;
// Optional texturing for patchCaustics: { tex: set, scale, nrm, rough } triplanar PBR from a loaded set,
// { terrain: sets } splat blend driven by aW (sand, reef, gravel, snow) + aR (rock) + slope, { ao: height } contact darkening.
let texSets = null;
export function setTextureSets(t) { texSets = t; }

export function patchCaustics(mat, { sway = 0, swayH = 1, tex = null, scale = 0.25, nrm = 1, terrain = false, ao = 0, aoMin = 0.45 } = {}) {
  const T = texSets;
  const useTex = !!(tex && T && T[tex]);
  const useTer = !!(terrain && T);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = sharedUniforms.uTime;
    sh.uniforms.uCaus = sharedUniforms.uCaus;
    let vHead = '#include <common>\nuniform float uTime;\nvarying vec3 vWPos;\nvarying vec3 vWN;\nvarying float vAO;\n';
    let fHead = '#include <common>\n' + CAUSTIC_GLSL + TRI_GLSL + 'varying float vAO;\n';
    if (useTex) {
      sh.uniforms.tTD = { value: T[tex].d }; sh.uniforms.tTN = { value: T[tex].n }; sh.uniforms.tTA = { value: T[tex].arm };
      fHead += 'uniform sampler2D tTD, tTN, tTA;\n';
    }
    if (useTer) {
      for (const [k, key] of [['S', 'sand'], ['R', 'reef'], ['G', 'gravel'], ['W', 'snow'], ['K', 'rock']]) {
        sh.uniforms['t' + k + 'd'] = { value: T[key].d }; sh.uniforms['t' + k + 'n'] = { value: T[key].n };
        fHead += `uniform sampler2D t${k}d, t${k}n;\n`;
      }
      sh.uniforms.tKa = { value: T.rock.arm };
      fHead += 'uniform sampler2D tKa;\nvarying vec4 vW;\nvarying float vR;\n';
      vHead += 'attribute vec4 aW;\nattribute float aR;\nvarying vec4 vW;\nvarying float vR;\n';
    }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', vHead)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp0 = vec4(transformed, 1.0);
        vec3 wn0 = objectNormal;
        #ifdef USE_INSTANCING
        wp0 = instanceMatrix * wp0;
        wn0 = mat3(instanceMatrix) * wn0;
        #endif
        vec3 wpos = (modelMatrix * wp0).xyz;
        vWN = normalize(mat3(modelMatrix) * wn0);
        vAO = ${ao > 0 ? `mix(${aoMin.toFixed(2)}, 1.0, smoothstep(0.0, ${ao.toFixed(2)}, position.y))` : '1.0'};
        ${useTer ? 'vW = aW; vR = aR;' : ''}
        ${sway > 0 ? `float sh = pow(clamp(position.y / ${swayH.toFixed(2)}, 0.0, 1.0), 1.6);
        transformed.x += sin(uTime * 0.9 + wpos.x * 0.15 + wpos.z * 0.1) * ${sway.toFixed(2)} * sh;
        transformed.z += cos(uTime * 0.7 + wpos.z * 0.13) * ${(sway * 0.6).toFixed(2)} * sh;` : ''}
        vWPos = wpos;`);
    let mapCode = '#include <map_fragment>\n vec3 gN = normalize(vWN); vec3 nW = gN; float tRough = -1.0; float tAO = 1.0;\n';
    if (useTex) {
      mapCode += `{
        vec3 P = vWPos * ${scale.toFixed(4)}; vec3 w = triW(gN);
        vec3 a = triS(tTD, P, w).rgb; vec3 a2 = triS(tTD, P * 0.27 + 0.41, w).rgb;
        diffuseColor.rgb *= mix(a, a2, 0.35) * 1.15;
        vec3 arm = triS(tTA, P, w).rgb; tRough = arm.g; tAO = mix(1.0, arm.r, 0.8);
        nW = triN(tTN, P, w, gN, ${nrm.toFixed(2)});
      }\n`;
    }
    if (useTer) {
      mapCode += `{
        vec3 P = vWPos;
        float slopeR = smoothstep(0.86, 0.66, gN.y);
        float wr = max(slopeR, vR);
        vec4 W = vW * (1.0 - wr);
        vec3 alb = vec3(0.0); vec3 nn = vec3(0.0); float rg = 0.0;
        vec2 u1 = P.xz * 0.16, u2 = P.xz * 0.037 + 0.31;
        if (W.x > 0.01) { alb += mix(texture2D(tSd, u1).rgb, texture2D(tSd, u2).rgb, 0.4) * W.x; nn += planN(tSn, u1, gN, 1.0) * W.x; rg += 0.95 * W.x; }
        if (W.y > 0.01) { vec2 u = P.xz * 0.11; alb += mix(texture2D(tRd, u).rgb, texture2D(tRd, u * 0.29 + 0.17).rgb, 0.35) * W.y; nn += planN(tRn, u, gN, 1.2) * W.y; rg += 0.9 * W.y; }
        if (W.z > 0.01) { vec2 u = P.xz * 0.09; alb += mix(texture2D(tGd, u).rgb, texture2D(tGd, u * 0.31 + 0.53).rgb, 0.35) * W.z; nn += planN(tGn, u, gN, 1.2) * W.z; rg += 0.85 * W.z; }
        if (W.w > 0.01) { vec2 u = P.xz * 0.07; alb += mix(texture2D(tWd, u).rgb, texture2D(tWd, u * 0.3 + 0.7).rgb, 0.35) * W.w; nn += planN(tWn, u, gN, 1.0) * W.w; rg += 0.55 * W.w; }
        if (wr > 0.01) {
          vec3 Pk = P * 0.085; vec3 w3 = triW(gN);
          vec3 ka = mix(triS(tKd, Pk, w3).rgb, triS(tKd, Pk * 0.33 + 0.2, w3).rgb, 0.35);
          alb += ka * wr * 1.25; nn += triN(tKn, Pk, w3, gN, 1.4) * wr;
          vec3 arm = triS(tKa, Pk, w3).rgb; rg += arm.g * wr; tAO = mix(1.0, arm.r, 0.85 * wr);
        }
        diffuseColor.rgb *= alb * 1.45;
        tRough = rg; nW = normalize(nn + gN * 0.001);
      }\n`;
    }
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', fHead)
      .replace('#include <map_fragment>', mapCode)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if (tRough >= 0.0) roughnessFactor = clamp(tRough, 0.04, 1.0);\n diffuseColor.rgb *= tAO * vAO;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + ((useTex || useTer) ? ' normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);' : ''))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float cdep = clamp(exp(vWPos.y * 0.028), 0.0, 1.0) * step(vWPos.y, 0.5);
        float cup = clamp(gN.y * 0.5 + 0.6, 0.0, 1.0);
        float cs = causticF(vWPos.xz * 0.16, uTime * 0.9) * 0.7 + causticF(vWPos.xz * 0.31 + 3.7, uTime * 1.2) * 0.45;
        totalEmissiveRadiance += diffuseColor.rgb * cs * cdep * uCaus * 1.35 * cup;`);
  };
  mat.customProgramCacheKey = () => ['caus', sway, swayH, useTex ? tex : '', scale, nrm, useTer ? 'ter' : '', ao, aoMin].join('_');
  return mat;
}

// ---------------------------------------------------------------- colliders
export class Colliders {
  constructor() { this.cell = 40; this.map = new Map(); this.list = []; }
  key(ix, iz) { return ix * 73856093 ^ iz * 19349663; }
  add(c) {
    // c: {type:'s', x,y,z,r} | {type:'c', x,z,r,y0,y1}
    this.list.push(c);
    const r = c.r;
    const x0 = Math.floor((c.x - r) / this.cell), x1 = Math.floor((c.x + r) / this.cell);
    const z0 = Math.floor((c.z - r) / this.cell), z1 = Math.floor((c.z + r) / this.cell);
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) {
      const k = this.key(i, j); if (!this.map.has(k)) this.map.set(k, []); this.map.get(k).push(c);
    }
  }
  query(x, z) { return this.map.get(this.key(Math.floor(x / this.cell), Math.floor(z / this.cell))) || EMPTY; }
  // Push p (Vector3) out of colliders. Returns true if it collided. Optional normal out.
  resolve(p, rad, nOut) {
    let hit = false;
    const arr = this.query(p.x, p.z);
    for (let i = 0; i < arr.length; i++) {
      const c = arr[i];
      if (c.type === 's') {
        const dx = p.x - c.x, dy = p.y - c.y, dz = p.z - c.z;
        const d2 = dx * dx + dy * dy + dz * dz, R = c.r + rad;
        if (d2 < R * R && d2 > 1e-6) {
          const d = Math.sqrt(d2), k = (R - d) / d;
          p.x += dx * k; p.y += dy * k; p.z += dz * k; hit = true;
          if (nOut) nOut.set(dx / d, dy / d, dz / d);
        }
      } else {
        if (p.y < c.y0 - rad || p.y > c.y1 + rad) continue;
        const dx = p.x - c.x, dz = p.z - c.z;
        const d2 = dx * dx + dz * dz, R = c.r + rad;
        if (d2 < R * R && d2 > 1e-6) {
          const d = Math.sqrt(d2);
          if (p.y > c.y1) { p.y = c.y1 + rad; } else { const k = (R - d) / d; p.x += dx * k; p.z += dz * k; }
          hit = true; if (nOut) nOut.set(dx / d, 0, dz / d);
        }
      }
    }
    return hit;
  }
}
const EMPTY = [];

// ---------------------------------------------------------------- geometry builders
function displacedRock(seed, detail = 2, amt = 0.28) {
  let g = new THREE.IcosahedronGeometry(1, detail + 1);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g);
  const n = makeNoise2D(seed);
  const p = g.getAttribute('position'), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const d = 1 + amt * (n(v.x * 1.7 + v.y, v.z * 1.7 - v.y) * 0.7 + n(v.x * 4, v.z * 4 + v.y * 3) * 0.3);
    v.multiplyScalar(d); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function branchCoral(seed) {
  const rnd = mulberry32(seed);
  const parts = [];
  const add = (x, y, z, dir, len, r, depth) => {
    const g = new THREE.CylinderGeometry(r * 0.6, r, len, 5, 1);
    g.translate(0, len / 2, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    g.applyQuaternion(q); g.translate(x, y, z);
    parts.push(g);
    if (depth <= 0) { const t = new THREE.SphereGeometry(r * 0.75, 6, 4); const e = dir.clone().multiplyScalar(len); t.translate(x + e.x, y + e.y, z + e.z); parts.push(t); return; }
    const end = dir.clone().multiplyScalar(len).add(new THREE.Vector3(x, y, z));
    const n = 2 + (rnd() * 2) | 0;
    for (let i = 0; i < n; i++) {
      const nd = dir.clone().add(new THREE.Vector3((rnd() - 0.5) * 1.4, rnd() * 0.5, (rnd() - 0.5) * 1.4)).normalize();
      add(end.x, end.y, end.z, nd, len * (0.6 + rnd() * 0.25), r * 0.7, depth - 1);
    }
  };
  for (let i = 0; i < 3; i++) add((rnd() - 0.5) * 0.4, 0, (rnd() - 0.5) * 0.4, new THREE.Vector3((rnd() - 0.5) * 0.6, 1, (rnd() - 0.5) * 0.6).normalize(), 0.6, 0.12, 3);
  for (const g of parts) { g.deleteAttribute('uv'); }
  return mergeSafe(parts.map((g) => g.index ? g : g), false);
}

function brainCoral() {
  const g = new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.6);
  const p = g.getAttribute('position'), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const r = 1 + 0.05 * Math.sin(v.x * 18 + Math.sin(v.z * 9) * 3) * Math.cos(v.z * 17 + v.y * 6);
    v.multiplyScalar(r); v.y *= 0.75; p.setXYZ(i, v.x, v.y - 0.15, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function ballCluster(seed) {
  const rnd = mulberry32(seed);
  const parts = [];
  for (let i = 0; i < 9; i++) {
    const r = 0.22 + rnd() * 0.22;
    const g = new THREE.SphereGeometry(r, 10, 8);
    g.translate((rnd() - 0.5) * 1.3, r * 0.7 + (i > 5 ? r * 1.2 : 0), (rnd() - 0.5) * 1.3);
    parts.push(g);
  }
  return mergeSafe(parts, false);
}

function tubeSponge(seed) {
  const rnd = mulberry32(seed);
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const h = 0.6 + rnd() * 1.0, r = 0.1 + rnd() * 0.08;
    const g = new THREE.CylinderGeometry(r * 1.2, r, h, 8, 1, true);
    g.translate((rnd() - 0.5) * 0.6, h / 2, (rnd() - 0.5) * 0.6);
    parts.push(g);
  }
  return mergeSafe(parts, false);
}

function fanCoral() {
  const s = new THREE.Shape();
  s.moveTo(-0.08, 0);
  s.quadraticCurveTo(-1.1, 0.4, -0.9, 1.2);
  s.quadraticCurveTo(0, 1.7, 0.9, 1.2);
  s.quadraticCurveTo(1.1, 0.4, 0.08, 0);
  const g = new THREE.ShapeGeometry(s, 6);
  return g;
}

function grassClump(seed, blades = 7, H = 1) {
  const rnd = mulberry32(seed);
  const parts = [];
  for (let i = 0; i < blades; i++) {
    const g = new THREE.PlaneGeometry(0.08, H * (0.6 + rnd() * 0.6), 1, 4);
    g.translate(0, g.parameters.height / 2, 0);
    g.rotateY(rnd() * Math.PI);
    g.translate((rnd() - 0.5) * 0.6, 0, (rnd() - 0.5) * 0.6);
    parts.push(g);
  }
  return mergeSafe(parts, false);
}

function kelpStalk(seed, H) {
  const rnd = mulberry32(seed);
  const parts = [];
  const stem = new THREE.CylinderGeometry(0.06, 0.1, H, 4, 14);
  stem.translate(0, H / 2, 0); parts.push(stem);
  for (let y = 1.5; y < H - 0.5; y += 1.1 + rnd() * 0.8) {
    const g = new THREE.PlaneGeometry(0.45, 1.8, 1, 3);
    g.translate(0.25, 0.7, 0);
    g.rotateZ(-0.6 + (rnd() - 0.5) * 0.3);
    g.rotateY(rnd() * Math.PI * 2);
    g.translate(0, y, 0);
    parts.push(g);
  }
  return mergeSafe(parts.map((g) => { g.deleteAttribute('uv'); return g; }), false);
}

function flutedColumn() {
  const g = new THREE.CylinderGeometry(1, 1, 1, 24, 1);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const a = Math.atan2(z, x);
    const r = 1 - 0.06 * Math.max(0, Math.cos(a * 12));
    const len = Math.hypot(x, z);
    if (len > 0.01) { p.setX(i, (x / len) * r); p.setZ(i, (z / len) * r); }
  }
  g.translate(0, 0.5, 0);
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- world class
export class World {
  constructor(scene, quality = 'high') {
    this.scene = scene;
    this.q = quality;
    this.colliders = new Colliders();
    this.caches = [];   // positions for sunken caches
    this.crystals = []; // mutagen crystal positions
    this.vents = [];    // bubble vents
    this.group = new THREE.Group();
    scene.add(this.group);
    this.rnd = mulberry32(777);
    setTextureSets(A.tex);
    this.buildTerrain();
    this.buildWater();
    this.buildSky();
    this.buildLights();
    this.buildProps();
    this.buildRays();
    this.buildSnow();
  }

  buildTerrain() {
    const seg = this.q === 'low' ? 200 : 300;
    const g = new THREE.PlaneGeometry(HALF * 2, HALF * 2, seg, seg);
    g.rotateX(-Math.PI / 2);
    const p = g.getAttribute('position');
    const col = new Float32Array(p.count * 3);
    const aW = new Float32Array(p.count * 4), aR = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setY(i, heightAt(x, z));
    }
    g.computeVertexNormals();
    const tint = new THREE.Color(), tmp = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = p.getY(i);
      const w = zoneWeights(x, z);
      const patch = smoothstep(0.1, 0.45, nB(x * 0.018, z * 0.018));
      // sand, reef, gravel, snow weights + rock base
      let sand = w.lagoon * (1 - patch * 0.75) + w.kelp * 0.35 + w.ruins * 0.35;
      let reef = w.lagoon * patch * 0.75 + w.kelp * 0.65;
      let grav = w.ruins * 0.65 + w.abyss * 0.5;
      let snow = w.glacier;
      let rock = w.abyss * 0.5;
      if (h > 2.5) { const k = smoothstep(2.5, 5, h); sand *= 1 - k; reef = reef * (1 - k) + k; grav *= 1 - k; }
      const sum = sand + reef + grav + snow + rock || 1;
      aW[i * 4] = sand / sum; aW[i * 4 + 1] = reef / sum; aW[i * 4 + 2] = grav / sum; aW[i * 4 + 3] = snow / sum; aR[i] = rock / sum;
      // tint multiplies the textures
      tint.setRGB(0, 0, 0);
      tint.add(tmp.setRGB(1.05, 1.0, 0.9).multiplyScalar(w.lagoon));
      tint.add(tmp.setRGB(0.78, 0.84, 0.66).multiplyScalar(w.kelp));
      tint.add(tmp.setRGB(0.95, 0.92, 0.85).multiplyScalar(w.ruins));
      tint.add(tmp.setRGB(0.92, 1.0, 1.08).multiplyScalar(w.glacier));
      tint.add(tmp.setRGB(0.32, 0.3, 0.38).multiplyScalar(w.abyss));
      tint.multiplyScalar(lerp(1, 0.72, clamp(-h / 60, 0, 1)));
      if (h > -1.5) tint.lerp(tmp.setRGB(1.25, 1.18, 1.0), smoothstep(-1.5, 0.5, h));
      if (h > 2.5) tint.lerp(tmp.setRGB(0.55, 0.85, 0.4), smoothstep(2.5, 5, h));
      tint.multiplyScalar(1 + nB(x * 0.07, z * 0.07) * 0.1);
      col[i * 3] = tint.r; col[i * 3 + 1] = tint.g; col[i * 3 + 2] = tint.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aW', new THREE.BufferAttribute(aW, 4));
    g.setAttribute('aR', new THREE.BufferAttribute(aR, 1));
    const m = patchCaustics(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }), { terrain: true });
    this.terrain = new THREE.Mesh(g, m);
    this.terrain.receiveShadow = true;
    this.group.add(this.terrain);
  }

  buildWater() {
    const g = new THREE.PlaneGeometry(HALF * 2.6, HALF * 2.6, 160, 160);
    g.rotateX(-Math.PI / 2);
    this.waterU = {
      uTime: sharedUniforms.uTime, uFogColor: { value: new THREE.Color(0x1f86a8) }, uFogDensity: { value: 0.011 },
      uSunDir: { value: A.sunDir.clone() }, uAbove: { value: 0 }, tSky: { value: A.hdr },
    };
    const m = new THREE.ShaderMaterial({
      uniforms: this.waterU, transparent: true, side: THREE.DoubleSide, depthWrite: false,
      vertexShader: /* glsl */`
        uniform float uTime; varying vec3 vW; varying float vDepth;
        float wv(vec2 p, float t) { return sin(p.x * 0.05 + t * 0.8) * 0.35 + sin(p.y * 0.07 - t * 0.6) * 0.25 + sin((p.x + p.y) * 0.13 + t * 1.3) * 0.12; }
        void main() {
          vec3 p = position;
          vec4 w0 = modelMatrix * vec4(p, 1.0);
          p.y += wv(w0.xz, uTime);
          vW = (modelMatrix * vec4(p, 1.0)).xyz;
          vec4 mv = viewMatrix * vec4(vW, 1.0);
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform vec3 uFogColor; uniform float uFogDensity; uniform vec3 uSunDir; uniform float uAbove; uniform sampler2D tSky;
        varying vec3 vW; varying float vDepth;
        vec3 skyS(vec3 d){ d = normalize(d); d.y = max(d.y, 0.02); return texture2D(tSky, vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(d.y) / 3.14159265 + 0.5)).rgb; }
        float h(vec2 p, float t) {
          return sin(p.x * 0.05 + t * 0.8) * 0.35 + sin(p.y * 0.07 - t * 0.6) * 0.25 + sin((p.x + p.y) * 0.13 + t * 1.3) * 0.12
            + sin(p.x * 0.6 + p.y * 0.3 + t * 2.1) * 0.05 + sin(p.y * 0.8 - p.x * 0.4 - t * 2.6) * 0.04;
        }
        void main() {
          vec2 e = vec2(0.25, 0.0);
          float hx = h(vW.xz + e.xy, uTime) - h(vW.xz - e.xy, uTime);
          float hz = h(vW.xz + e.yx, uTime) - h(vW.xz - e.yx, uTime);
          vec3 N = normalize(vec3(-hx * 2.0, 1.0, -hz * 2.0));
          vec3 V = normalize(cameraPosition - vW);
          vec3 col; float a;
          if (gl_FrontFacing) {
            float fr = pow(1.0 - max(dot(N, V), 0.0), 4.0);
            vec3 deep = vec3(0.01, 0.13, 0.19), sky = skyS(reflect(-V, N));
            vec3 sss = vec3(0.05, 0.42, 0.45) * pow(max(dot(V, -uSunDir) * 0.5 + 0.5, 0.0), 3.0) * clamp((vW.y + 0.3) * 1.5, 0.0, 1.0);
            col = mix(deep + sss, sky, 0.06 + 0.9 * fr);
            float sp = pow(max(dot(reflect(-V, N), uSunDir), 0.0), 240.0);
            col += vec3(1.0, 0.95, 0.85) * sp * 4.0;
            float foam = smoothstep(0.55, 0.75, h(vW.xz * 1.7, uTime * 1.3));
            col += foam * 0.06;
            a = 0.78 + fr * 0.2;
            float f = 1.0 - exp(-pow(0.0014 * vDepth, 2.0));
            col = mix(col, vec3(0.7, 0.84, 0.95), f);
          } else {
            vec3 Nd = -N;
            float c = max(dot(V, -Nd), 0.0);
            float win = smoothstep(0.55, 0.82, c);
            vec3 tir = uFogColor * 1.35 + vec3(0.02, 0.06, 0.06);
            vec3 rd = refract(-V, Nd, 1.33);
            vec3 skyc = skyS(rd.y > 0.0 ? rd : vec3(0.0, 1.0, 0.0)) * 1.1 + vec3(0.05, 0.12, 0.12);
            col = mix(tir, skyc, win);
            float rip = pow(abs(sin(vW.x * 0.4 + hx * 30.0 + uTime) * sin(vW.z * 0.4 + hz * 30.0 - uTime * 0.8)), 3.0);
            col += rip * 0.25 * (0.4 + win);
            float sun = pow(max(dot(-V, uSunDir), 0.0), 60.0);
            col += vec3(1.0, 0.98, 0.9) * sun * 2.5;
            a = 0.96;
            float f = 1.0 - exp(-pow(uFogDensity * vDepth, 2.0));
            col = mix(col, uFogColor, f);
          }
          gl_FragColor = vec4(col, a);
          #include <colorspace_fragment>
        }`,
    });
    this.water = new THREE.Mesh(g, m);
    this.water.renderOrder = 5;
    this.water.frustumCulled = false;
    this.group.add(this.water);
  }

  buildSky() {
    const g = new THREE.SphereGeometry(3500, 48, 24);
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uSun: { value: A.sunDir.clone() }, tSky: { value: A.hdr }, uExp: { value: 1.0 } },
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 uSun; uniform sampler2D tSky; uniform float uExp; varying vec3 vD;
        #define PI 3.14159265
        void main(){
          vec3 d = normalize(vD);
          vec2 uv = vec2(atan(d.z, d.x) / (2.0 * PI) + 0.5, asin(clamp(max(d.y, 0.0), -1.0, 1.0)) / PI + 0.5);
          vec3 c = texture2D(tSky, uv).rgb * uExp;
          if (d.y < 0.0) c = mix(c, vec3(0.12, 0.38, 0.48), min(1.0, -d.y * 5.0));
          float s = max(dot(d, uSun), 0.0);
          c += vec3(1.0, 0.92, 0.75) * (pow(s, 1200.0) * 30.0 + pow(s, 40.0) * 0.35);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    m.toneMapped = true;
    this.sky = new THREE.Mesh(g, m);
    this.sky.renderOrder = -10;
    this.sky.frustumCulled = false;
    this.group.add(this.sky);
  }

  buildLights() {
    this.hemi = new THREE.HemisphereLight(0x9fdcff, 0x0a2a3a, 1.4);
    this.sun = new THREE.DirectionalLight(0xfff2dd, 2.4);
    // light direction follows the HDR sun, kept high enough to light the sea floor
    this.lightDir = A.sunDir.clone(); if (this.lightDir.y < 0.75) { this.lightDir.y = 0.75; this.lightDir.normalize(); }
    this.sun.position.copy(this.lightDir).multiplyScalar(300);
    if (this.q !== 'low' && !/shadows=0/.test(location.search)) {
      this.sun.castShadow = true;
      const S = this.sun.shadow;
      S.mapSize.set(this.q === 'high' ? 2048 : 1024, this.q === 'high' ? 2048 : 1024);
      S.camera.near = 10; S.camera.far = 700;
      S.camera.left = -60; S.camera.right = 60; S.camera.top = 60; S.camera.bottom = -60;
      S.bias = -0.0004; S.normalBias = 0.05; S.radius = 4;
      this.scene.add(this.sun.target);
    }
    this.shadowFocus = new THREE.Vector3();
    this.shadowSpan = 60;
    this.camLight = new THREE.PointLight(0x7fb8ff, 0, 60, 1.2);
    this.scene.add(this.hemi, this.sun, this.camLight);
  }

  // scatter helper: creates InstancedMesh
  scatter(geo, mat, count, place, opts = {}) {
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    let n = 0, tries = 0;
    const rnd = this.rnd;
    const colors = opts.colors;
    while (n < count && tries < count * 40) {
      tries++;
      const x = (rnd() * 2 - 1) * WORLD_R, z = (rnd() * 2 - 1) * WORLD_R;
      const r = place(x, z, rnd);
      if (!r) continue;
      const h = heightAt(x, z);
      pos.set(x, h + (r.dy || 0), z);
      const sc = r.s || 1;
      s.set(sc * (r.sx || 1), sc * (r.sy || 1), sc * (r.sz || 1));
      q.setFromAxisAngle(up, rnd() * Math.PI * 2);
      if (r.tilt) q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd() - 0.5) * r.tilt, 0, (rnd() - 0.5) * r.tilt)));
      m4.compose(pos, q, s);
      mesh.setMatrixAt(n, m4);
      if (colors) mesh.setColorAt(n, colors[(rnd() * colors.length) | 0]);
      if (r.col) this.colliders.add(r.col(pos, sc));
      n++;
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false;
    this.group.add(mesh);
    return mesh;
  }

  buildProps() {
    const Q = this.q === 'low' ? 0.5 : this.q === 'med' ? 0.75 : 1;
    const N = (n) => Math.round(n * Q);
    const zw = zoneWeights;
    const std = (o, p) => patchCaustics(new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.9 }, o)), p || { ao: 1.2 });
    const COL = (arr) => arr.map((c) => new THREE.Color(c));

    // rocks everywhere: scanned CC0 boulder, instanced
    const bm = modelMesh('boulder');
    const bGeo = bm.geometry.clone();
    bGeo.computeBoundingBox();
    { const b = bGeo.boundingBox; bGeo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); bGeo.scale(0.8, 0.8, 0.8); }
    const bMat = bm.material.clone();
    patchCaustics(bMat);
    const rocks = this.scatter(bGeo, bMat, N(900), (x, z, rnd) => {
      const h = heightAt(x, z); if (h > 1) return null;
      const w = zw(x, z);
      const s = 0.7 + Math.pow(rnd(), 3) * (w.glacier > 0.5 ? 9 : 6);
      return { s, sy: 0.9 + rnd() * 0.9, dy: -s * 0.12, tilt: 0.25, col: s > 2.2 ? (p, sc) => ({ type: 's', x: p.x, y: p.y + sc * 0.3, z: p.z, r: sc * 0.75 }) : null };
    }, { colors: COL([0xffffff, 0xe4e0d6, 0xcfcac0, 0xc4ccd0, 0xb0a89c]) });
    rocks.castShadow = true; rocks.receiveShadow = true;
    // scanned shells on the lagoon sand
    const sm = modelMesh('shell');
    const sGeo = sm.geometry.clone(); sGeo.scale(9, 9, 9);
    const sMat = patchCaustics(sm.material.clone());
    this.scatter(sGeo, sMat, N(420), (x, z, rnd) => { const w = zw(x, z); const h = heightAt(x, z); return h < -2 && w.lagoon + w.ruins * 0.5 > 0.5 ? { s: 0.6 + rnd() * 1.1, tilt: 0.5 } : null; });

    // coral (lagoon + ruins)
    const coralCols = COL([0xff6f61, 0xff9f43, 0xf368e0, 0xfeca57, 0x48dbfb, 0xff7eb3, 0x9b59b6]);
    const coralZone = (x, z) => { const w = zw(x, z); const h = heightAt(x, z); return h < -3 && (w.lagoon + w.ruins * 0.8 + w.kelp * 0.2) > 0.45; };
    for (let k = 0; k < 3; k++) {
      this.scatter(branchCoral(10 + k), std({ roughness: 0.7 }), N(380), (x, z, rnd) => coralZone(x, z) && rnd() < 0.8 ? { s: 0.8 + rnd() * 1.6 } : null, { colors: coralCols });
    }
    this.scatter(brainCoral(), std({ roughness: 0.8 }), N(320), (x, z, rnd) => coralZone(x, z) ? { s: 0.5 + rnd() * 1.6 } : null, { colors: COL([0xd9a066, 0xc9785a, 0x9fbf6a, 0xe0b0d0]) });
    this.scatter(ballCluster(3), std({ roughness: 0.6 }), N(260), (x, z, rnd) => coralZone(x, z) ? { s: 0.7 + rnd() * 1.5 } : null, { colors: COL([0xff9a3c, 0xffb347, 0xff7f50, 0xffa94d]) });
    this.scatter(tubeSponge(4), std({ roughness: 0.8, side: THREE.DoubleSide }), N(260), (x, z, rnd) => coralZone(x, z) ? { s: 0.8 + rnd() * 1.4 } : null, { colors: COL([0xb05cff, 0xffd166, 0x3ad1c2, 0xff5d8f]) });
    this.scatter(fanCoral(), std({ roughness: 0.7, side: THREE.DoubleSide }), N(200), (x, z, rnd) => coralZone(x, z) ? { s: 0.8 + rnd() * 1.6 } : null, { colors: COL([0xc0392b, 0x8e44ad, 0xe67e22, 0xf1c40f]) });

    // seagrass (lagoon) - swaying
    const grass = std({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8 }, {});
    patchCaustics(grass, { sway: 0.35, swayH: 1.4, ao: 1.0, aoMin: 0.35 });
    this.scatter(grassClump(7, 8, 1.4), grass, N(1400), (x, z, rnd) => { const w = zw(x, z); const h = heightAt(x, z); return h < -2 && (w.lagoon + w.kelp) > 0.6 ? { s: 0.8 + rnd() * 0.9 } : null; }, { colors: COL([0x5f9e3a, 0x7cb342, 0x4c8a40, 0x9ccc65]) });

    // kelp forest
    const kelpMat = std({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.7 }, {});
    patchCaustics(kelpMat, { sway: 1.6, swayH: 22, ao: 8, aoMin: 0.4 });
    const kh = 22;
    this.scatter(kelpStalk(11, kh), kelpMat, N(1300), (x, z, rnd) => {
      const w = zw(x, z); const h = heightAt(x, z);
      if (w.kelp < 0.5 && !(w.lagoon > 0.3 && w.kelp > 0.2) && !(w.glacier > 0.4 && rnd() < 0.05)) return null;
      const s = Math.min((-h - 4) / kh, 0.7 + rnd() * 0.7);
      return s > 0.3 ? { s, sx: 1, sz: 1 } : null;
    }, { colors: COL([0x7a8a2a, 0x8f9a35, 0x6b7a22, 0xa0a040]) });

    // ---- ruins: colonnades, temples, arches, fallen drums
    this.buildRuins();
    // ---- glacier ice
    this.buildIce();
    // ---- abyss
    this.buildAbyss();
    // ---- islands palms
    this.buildIslands();
    // ---- den grotto
    this.buildDen();
    // ---- caches + crystals placement (entities are created in game)
    const rnd = mulberry32(4242);
    const zonesCaches = { lagoon: 7, kelp: 7, ruins: 9, glacier: 8, abyss: 9 };
    for (const [zid, cnt] of Object.entries(zonesCaches)) {
      let n = 0, tries = 0;
      while (n < cnt && tries < 4000) {
        tries++;
        const x = (rnd() * 2 - 1) * 700, z = (rnd() * 2 - 1) * 700;
        if (zoneAt(x, z) !== zid || Math.hypot(x, z) < 40) continue;
        const h = heightAt(x, z); if (h > -6) continue;
        this.caches.push({ x, y: h, z, zone: zid }); n++;
      }
    }
    const crys = { kelp: 3, ruins: 4, glacier: 5, abyss: 7, lagoon: 2 };
    for (const [zid, cnt] of Object.entries(crys)) {
      let n = 0, tries = 0;
      while (n < cnt && tries < 4000) {
        tries++;
        const x = (rnd() * 2 - 1) * 700, z = (rnd() * 2 - 1) * 700;
        if (zoneAt(x, z) !== zid || Math.hypot(x, z) < 60) continue;
        const h = heightAt(x, z); if (h > -8) continue;
        this.crystals.push({ x, y: h, z, zone: zid }); n++;
      }
    }
  }

  buildRuins() {
    const stone = patchCaustics(new THREE.MeshStandardMaterial({ color: 0xe6ddc8, roughness: 0.85 }), { tex: 'stone', scale: 0.22, nrm: 1.3 });
    const stoneDark = patchCaustics(new THREE.MeshStandardMaterial({ color: 0xb8ae9a, roughness: 0.9 }), { tex: 'stone', scale: 0.16, nrm: 1.5 });
    const colGeo = flutedColumn();
    const parts = [], partsDark = [];
    const rnd = mulberry32(99);
    const addBox = (arr, w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => {
      const g = new THREE.BoxGeometry(w, h, d); g.rotateX(rx); g.rotateZ(rz); g.rotateY(ry); g.translate(x, y, z); g.deleteAttribute('uv'); arr.push(g);
    };
    const addCol = (x, z, base, H, r, broken) => {
      const g = colGeo.clone(); g.scale(r, H, r); g.translate(x, base, z); g.deleteAttribute('uv'); parts.push(g);
      addBox(partsDark, r * 2.6, r * 0.6, r * 2.6, x, base + r * 0.3, z);
      if (!broken) addBox(partsDark, r * 2.8, r * 0.7, r * 2.8, x, base + H + r * 0.35, z);
      this.colliders.add({ type: 'c', x, z, r: r * 1.05, y0: base - 5, y1: base + H + (broken ? 0 : r * 0.7) });
    };
    // temples
    const temples = [];
    let tries = 0;
    while (temples.length < 9 && tries < 3000) {
      tries++;
      const ang = (rnd() - 0.5) * 1.3, r = 300 + rnd() * 330;
      const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
      if (zoneAt(x, z) !== 'ruins') continue;
      if (temples.some((t) => Math.hypot(t.x - x, t.z - z) < 75)) continue;
      temples.push({ x, z, ry: rnd() * Math.PI });
    }
    // keep the boss lair clear-ish but frame it with a grand colonnade
    for (const t of temples) {
      const base = heightAt(t.x, t.z) - 0.5;
      const W = 18 + rnd() * 10, D = 28 + rnd() * 14, H = 11 + rnd() * 6, r = 0.95 + rnd() * 0.3;
      const c = Math.cos(t.ry), s = Math.sin(t.ry);
      const tx = (lx, lz) => [t.x + lx * c - lz * s, t.z + lx * s + lz * c];
      // stepped platform
      for (let i = 0; i < 3; i++) {
        const [px, pz] = tx(0, 0);
        addBox(partsDark, W + 6 - i * 2, 1.2, D + 6 - i * 2, px, base + 0.6 + i * 1.2, pz, -t.ry);
      }
      const top = base + 3.6;
      const nx = Math.round(W / 5.5), nz = Math.round(D / 5.5);
      const intact = rnd() < 0.6;
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
        if (i > 0 && i < nx && j > 0 && j < nz) continue;
        const lx = -W / 2 + (W * i) / nx, lz = -D / 2 + (D * j) / nz;
        const [px, pz] = tx(lx, lz);
        const broken = rnd() < (intact ? 0.25 : 0.55);
        const hh = broken ? H * (0.25 + rnd() * 0.5) : H;
        addCol(px, pz, top, hh, r, broken);
        if (broken && rnd() < 0.6) {
          // fallen drum nearby
          const [fx, fz] = tx(lx + (rnd() - 0.5) * 8, lz + (rnd() - 0.5) * 8);
          const g = colGeo.clone(); g.scale(r, 2.2 + rnd() * 2, r); g.translate(0, -1.2, 0); g.rotateZ(Math.PI / 2); g.rotateY(rnd() * Math.PI); g.translate(fx, heightAt(fx, fz) + r * 0.8, fz); g.deleteAttribute('uv'); parts.push(g);
        }
      }
      // architraves on intact long sides
      if (intact) {
        for (const side of [-1, 1]) {
          const [px, pz] = tx(side * W / 2, 0);
          addBox(partsDark, r * 2.4, 1.4, D + r * 2, px, top + H + r * 0.7 + 0.7, pz, -t.ry);
        }
        if (rnd() < 0.6) {
          for (const side of [-1, 1]) { const [px, pz] = tx(0, side * D / 2); addBox(partsDark, W + r * 2, 1.4, r * 2.4, px, top + H + r * 0.7 + 0.7, pz, -t.ry); }
        }
      }
      // tilted slabs
      for (let k = 0; k < 4; k++) {
        const [px, pz] = tx((rnd() - 0.5) * (W + 14), (rnd() - 0.5) * (D + 14));
        addBox(partsDark, 3 + rnd() * 4, 0.8, 2 + rnd() * 3, px, heightAt(px, pz) + 0.4, pz, rnd() * 3, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.5);
      }
    }
    // free-standing colonnade avenue to the ruins boss lair
    const lair = BOSSES.find((b) => b.id === 'ironhead').lair;
    for (let i = 0; i < 10; i++) {
      for (const side of [-1, 1]) {
        const x = lair[0] - 110 + i * 11, z = lair[1] + side * 13;
        addCol(x, z, heightAt(x, z) - 0.5, 14 + (i % 3 === 0 ? -6 : 0), 1.2, i % 3 === 0);
      }
    }
    // arches
    for (let k = 0; k < 10; k++) {
      const ang = (rnd() - 0.5) * 1.3, r = 300 + rnd() * 330;
      const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
      if (zoneAt(x, z) !== 'ruins') continue;
      const g = new THREE.TorusGeometry(7, 1.1, 8, 20, Math.PI);
      g.rotateY(rnd() * Math.PI); g.translate(x, heightAt(x, z) - 0.5, z); g.deleteAttribute('uv'); parts.push(g);
    }
    const sh = (m) => { m.castShadow = m.receiveShadow = true; this.group.add(m); };
    if (parts.length) sh(new THREE.Mesh(mergeSafe(parts, false), stone));
    if (partsDark.length) sh(new THREE.Mesh(mergeSafe(partsDark, false), stoneDark));
  }

  buildIce() {
    const ice = patchCaustics(new THREE.MeshStandardMaterial({ color: 0xbfe3f2, roughness: 0.22, metalness: 0.05, emissive: 0x0a3a55, emissiveIntensity: 0.55 }));
    const iceRock = displacedRock(21, 2, 0.42);
    const rnd = mulberry32(31);
    const floes = [], pillars = [];
    for (let i = 0; i < 70; i++) {
      const ang = -Math.PI / 2 + (rnd() - 0.5) * 1.5, r = 260 + rnd() * 450;
      const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
      if (zoneAt(x, z) !== 'glacier') continue;
      // hanging ice shelves at the surface (jagged undersides)
      const s = 10 + rnd() * 22;
      floes.push({ x, z, s, sy: 0.5 + rnd() * 0.9 });
    }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    const floeMesh = new THREE.InstancedMesh(iceRock, ice, floes.length);
    floes.forEach((f, i) => {
      p.set(f.x, -f.s * f.sy * 0.35, f.z); q.setFromEuler(new THREE.Euler(rnd() * 0.3, rnd() * 6, rnd() * 0.3)); sc.set(f.s, f.s * f.sy, f.s * (0.8 + rnd() * 0.4));
      m4.compose(p, q, sc); floeMesh.setMatrixAt(i, m4);
      this.colliders.add({ type: 's', x: f.x, y: p.y, z: f.z, r: f.s * f.sy * 0.85 });
    });
    floeMesh.frustumCulled = false;
    this.group.add(floeMesh);
    // ice pillars / spires rising from the floor
    const spire = new THREE.ConeGeometry(1, 1, 7, 4);
    const sp = spire.getAttribute('position');
    for (let i = 0; i < sp.count; i++) { const y = sp.getY(i); const k = 1 + 0.18 * Math.sin(i * 12.9898); sp.setX(i, sp.getX(i) * k); sp.setZ(i, sp.getZ(i) * k); sp.setY(i, y + 0.5); }
    spire.computeVertexNormals();
    this.scatter(spire, ice, 160, (x, z, rnd) => {
      if (zoneWeights(x, z).glacier < 0.6) return null;
      const s = 3 + rnd() * 6;
      return { s, sy: 3 + rnd() * 4, tilt: 0.3, dy: -1, col: (pp, ss) => ({ type: 'c', x: pp.x, z: pp.z, r: ss * 0.7, y0: pp.y, y1: pp.y + ss * 3.5 }) };
    });
    // a few icebergs poking out above the surface
    const berg = new THREE.InstancedMesh(displacedRock(77, 1, 0.35), ice, 14);
    let n = 0;
    for (const f of floes) { if (n >= 14 || rnd() > 0.3) continue; p.set(f.x + 4, 2, f.z - 3); sc.set(f.s * 0.5, f.s * 0.45, f.s * 0.5); q.identity(); m4.compose(p, q, sc); berg.setMatrixAt(n++, m4); }
    berg.count = n; berg.frustumCulled = false; this.group.add(berg);
  }

  buildAbyss() {
    const glowMat = new THREE.MeshStandardMaterial({ color: 0x102020, emissive: 0x30ffd0, emissiveIntensity: 1.6, roughness: 0.6 });
    const worm = new THREE.CylinderGeometry(0.12, 0.16, 1, 6);
    worm.translate(0, 0.5, 0);
    this.scatter(worm, patchCaustics(new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.6 })), 700, (x, z, rnd) => zoneWeights(x, z).abyss > 0.6 && heightAt(x, z) < -70 ? { s: 1, sy: 1 + rnd() * 3, tilt: 0.4 } : null);
    const bulb = new THREE.SphereGeometry(0.35, 8, 6);
    this.scatter(bulb, glowMat, 500, (x, z, rnd) => zoneWeights(x, z).abyss > 0.6 ? { s: 0.6 + rnd() * 1.6, dy: 0.2 } : null, { colors: [new THREE.Color(0x30ffd0), new THREE.Color(0x7a5cff), new THREE.Color(0xff4fd8)] });
    const glowTall = new THREE.MeshStandardMaterial({ color: 0x101018, emissive: 0x7a5cff, emissiveIntensity: 1.2, roughness: 0.6 });
    const stalk = kelpStalk(5, 10);
    this.scatter(stalk, glowTall, 260, (x, z, rnd) => zoneWeights(x, z).abyss > 0.55 ? { s: 0.6 + rnd() * 0.8 } : null);
    // hydrothermal vents
    const ventMat = patchCaustics(new THREE.MeshStandardMaterial({ color: 0x6a5a5a, roughness: 0.95, emissive: 0x401008, emissiveIntensity: 0.5 }), { tex: 'rock', scale: 0.3 });
    const vg = new THREE.CylinderGeometry(0.8, 2.6, 6, 8, 3, true); vg.translate(0, 3, 0);
    const rnd = mulberry32(55);
    let n = 0;
    const ventMesh = new THREE.InstancedMesh(vg, ventMat, 30);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 600 && n < 30; i++) {
      const x = (rnd() * 2 - 1) * 700, z = (rnd() * 2 - 1) * 700;
      if (zoneWeights(x, z).abyss < 0.7) continue;
      const h = heightAt(x, z); if (h > -90) continue;
      m4.makeTranslation(x, h - 0.5, z); ventMesh.setMatrixAt(n++, m4);
      this.vents.push(new THREE.Vector3(x, h + 6, z));
      this.colliders.add({ type: 'c', x, z, r: 2.2, y0: h - 2, y1: h + 6 });
    }
    ventMesh.count = n; ventMesh.frustumCulled = false; this.group.add(ventMesh);
    // titan skeleton near the abyss lair
    const bone = patchCaustics(new THREE.MeshStandardMaterial({ color: 0xfff6e0, roughness: 0.7 }), { tex: 'stone', scale: 0.4, nrm: 0.8 });
    const lair = BOSSES.find((b) => b.id === 'palecoil').lair;
    const bx = lair[0] - 60, bz = lair[1] - 70, by = heightAt(bx, bz);
    const parts = [];
    for (let i = 0; i < 16; i++) {
      const z = bz + i * 5.5;
      const yb = heightAt(bx, z) + 9 + Math.sin(i / 15 * Math.PI) * 6;
      const v = new THREE.SphereGeometry(1.6, 8, 6); v.translate(bx, yb, z); parts.push(v);
      if (i > 1 && i < 14) for (const s of [-1, 1]) {
        const len = 14 * Math.sin((i / 15) * Math.PI) + 4;
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(bx, yb, z), new THREE.Vector3(bx + s * len, yb + 4, z), new THREE.Vector3(bx + s * len * 0.9, heightAt(bx + s * len, z) + 0.5, z + 2));
        const t = new THREE.TubeGeometry(curve, 10, 0.55, 5, false); parts.push(t);
        this.colliders.add({ type: 's', x: bx + s * len * 0.8, y: yb - 2, z, r: 2.2 });
      }
    }
    const skull = new THREE.SphereGeometry(7, 14, 10); skull.scale(1, 0.7, 1.4); skull.translate(bx, by + 6, bz - 10); parts.push(skull);
    this.colliders.add({ type: 's', x: bx, y: by + 6, z: bz - 10, r: 7.5 });
    this.group.add(new THREE.Mesh(mergeSafe(parts.map((g) => { g.deleteAttribute('uv'); return g; }), false), bone));
  }

  buildIslands() {
    const trunk = new THREE.MeshStandardMaterial({ color: 0x8a6a45, roughness: 0.9 });
    const leaf = new THREE.MeshStandardMaterial({ color: 0x3f8f3a, roughness: 0.7, side: THREE.DoubleSide });
    const rnd = mulberry32(12);
    const tParts = [], lParts = [];
    for (const [ix, iz, s] of ISLANDS) {
      for (let k = 0; k < 6; k++) {
        const x = ix + (rnd() - 0.5) * s * 0.9, z = iz + (rnd() - 0.5) * s * 0.9;
        const h = heightAt(x, z); if (h < 1.5) continue;
        const H = 7 + rnd() * 5, lean = (rnd() - 0.5) * 3;
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, h - 0.5, z), new THREE.Vector3(x + lean * 0.3, h + H * 0.5, z), new THREE.Vector3(x + lean, h + H, z + lean * 0.4));
        tParts.push(new THREE.TubeGeometry(curve, 8, 0.28, 6, false));
        const top = curve.getPoint(1);
        for (let f = 0; f < 7; f++) {
          const a = (f / 7) * Math.PI * 2 + rnd();
          const g = new THREE.PlaneGeometry(1.2, 5.5, 1, 4);
          const pp = g.getAttribute('position');
          for (let i = 0; i < pp.count; i++) { const y = pp.getY(i) + 2.75; pp.setY(i, y); pp.setZ(i, -0.12 * y * y); pp.setX(i, pp.getX(i) * (1 - y / 6)); }
          g.rotateX(-Math.PI / 2 + 0.35); g.rotateY(a); g.translate(top.x, top.y, top.z);
          lParts.push(g);
        }
      }
    }
    if (tParts.length) this.group.add(new THREE.Mesh(mergeSafe(tParts.map((g) => { g.deleteAttribute('uv'); return g; }), false), trunk));
    if (lParts.length) this.group.add(new THREE.Mesh(mergeSafe(lParts.map((g) => { g.deleteAttribute('uv'); return g; }), false), leaf));
  }

  buildDen() {
    const rock = patchCaustics(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), { tex: 'rock', scale: 0.2, nrm: 1.6 });
    const parts = [];
    const rnd = mulberry32(8);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = 24 + rnd() * 4;
      const x = Math.cos(a) * r, z = Math.sin(a) * r, h = heightAt(x, z);
      const g = displacedRock(100 + i, 3, 0.3);
      const s = 4 + rnd() * 4;
      g.scale(s, s * (1.2 + rnd()), s); g.translate(x, h + s * 0.3, z);
      parts.push(g);
      this.colliders.add({ type: 's', x, y: h + s * 0.3, z, r: s * 0.95 });
    }
    // overhanging arches
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      const g = new THREE.TorusGeometry(10, 2.4, 8, 16, Math.PI);
      g.rotateY(a); const x = Math.cos(a) * 22, z = Math.sin(a) * 22;
      g.translate(x, heightAt(x, z) - 2, z); parts.push(g);
    }
    const denRock = new THREE.Mesh(mergeSafe(parts.map((g) => { g.deleteAttribute('uv'); return g; }), false), rock);
    denRock.castShadow = denRock.receiveShadow = true;
    this.group.add(denRock);
    // glowing anemones in the den
    const an = new THREE.ConeGeometry(0.08, 1, 4); an.translate(0, 0.5, 0);
    const anMat = new THREE.MeshStandardMaterial({ color: 0x103030, emissive: 0x40ffd0, emissiveIntensity: 0.7 });
    patchCaustics(anMat, { sway: 0.2, swayH: 1 });
    this.denAnemones = this.scatter(an, anMat, 600, (x, z, rnd) => Math.hypot(x, z) < 20 ? { s: 0.5 + rnd() * 0.6, tilt: 0.9 } : null, { colors: [new THREE.Color(0x40ffd0), new THREE.Color(0xff70c0), new THREE.Color(0xffd040)] });
    this.denY = heightAt(0, 0);
    // beacon column of light
    const bg = new THREE.CylinderGeometry(2.5, 6, 80, 16, 1, true); bg.translate(0, 40, 0);
    this.beacon = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: 0x40ffd0, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    this.beacon.position.set(0, this.denY, 0);
    this.group.add(this.beacon);
  }

  buildRays() {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256;
    const c = cv.getContext('2d');
    const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr; c.fillRect(0, 0, 64, 256);
    const hz = c.createLinearGradient(0, 0, 64, 0); hz.addColorStop(0, 'rgba(0,0,0,1)'); hz.addColorStop(0.5, 'rgba(0,0,0,0)'); hz.addColorStop(1, 'rgba(0,0,0,1)');
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = hz; c.fillRect(0, 0, 64, 256);
    const tex = new THREE.CanvasTexture(cv);
    this.rays = [];
    this.rayU = { uVis: { value: 1 } };
    for (let i = 0; i < 22; i++) {
      const m = new THREE.MeshBasicMaterial({ map: tex, color: 0xbfefff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
      const g = new THREE.PlaneGeometry(1, 1); g.translate(0, -0.5, 0);
      const mesh = new THREE.Mesh(g, m);
      mesh.userData = { ox: (Math.random() - 0.5) * 160, oz: (Math.random() - 0.5) * 160, w: 3 + Math.random() * 9, h: 50 + Math.random() * 50, ph: Math.random() * 6.28, base: 0.05 + Math.random() * 0.08 };
      mesh.frustumCulled = false; mesh.renderOrder = 6;
      this.rays.push(mesh); this.group.add(mesh);
    }
  }

  buildSnow() {
    const n = this.q === 'low' ? 1200 : 2600;
    const pos = new Float32Array(n * 3), sz = new Float32Array(n);
    for (let i = 0; i < n; i++) { pos[i * 3] = Math.random() * 70; pos[i * 3 + 1] = Math.random() * 70; pos[i * 3 + 2] = Math.random() * 70; sz[i] = 0.5 + Math.random() * 1.5; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
    this.snowU = { uCam: { value: new THREE.Vector3() }, uTime: sharedUniforms.uTime, uCol: { value: new THREE.Color(0xcfeaff) }, uAlpha: { value: 0.55 }, uPx: { value: 1 } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.snowU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform vec3 uCam; uniform float uTime; uniform float uPx; attribute float aSize; varying float vA;
        void main(){
          vec3 p = position + vec3(sin(uTime*0.3+position.y)*0.6, -uTime*0.25, cos(uTime*0.2+position.x)*0.6);
          p = mod(p - uCam + 35.0, 70.0) - 35.0 + uCam;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float d = -mv.z; vA = smoothstep(35.0, 6.0, d) * step(p.y, 0.0);
          gl_PointSize = aSize * uPx * 60.0 / max(d, 1.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform vec3 uCol; uniform float uAlpha; varying float vA;
        void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.1, d) * vA * uAlpha; gl_FragColor = vec4(uCol * a, a); }`,
    });
    this.snow = new THREE.Points(g, m);
    this.snow.frustumCulled = false;
    this.group.add(this.snow);
  }

  // per-frame environment update (fog, light, rays) based on camera
  update(dt, t, camera, scene, playerZoneW) {
    sharedUniforms.uTime.value = t;
    const cp = camera.position;
    const under = cp.y < 0.0;
    const w = zoneWeights(cp.x, cp.z);
    // blended zone fog
    const fog = new THREE.Color(0, 0, 0), fogD = new THREE.Color(0, 0, 0);
    let dens = 0;
    for (const [k, v] of Object.entries(w)) {
      if (v <= 0) continue;
      fog.add(new THREE.Color(ZONES[k].fog).multiplyScalar(v));
      fogD.add(new THREE.Color(ZONES[k].fogDeep).multiplyScalar(v));
      dens += ZONES[k].density * v;
    }
    const depth = Math.max(0, -cp.y);
    const dk = smoothstep(0, 120, depth);
    fog.lerp(fogD, dk);
    if (under) {
      scene.fog.color.copy(fog);
      scene.fog.density = dens * (1 + dk * 0.4);
      scene.background = fog;
      this.waterU.uFogColor.value.copy(fog);
      this.waterU.uFogDensity.value = scene.fog.density;
      this.hemi.intensity = lerp(1.25, 0.22, dk);
      this.hemi.color.copy(fog).lerp(new THREE.Color(0xffffff), 0.3);
      this.hemi.groundColor.setHex(0x061822);
      this.sun.intensity = lerp(1.9, 0.12, smoothstep(0, 90, depth)); this.sun.color.setHex(0xbfeeff);
      this.camLight.intensity = lerp(0, 900, smoothstep(50, 140, depth) * (w.abyss + w.glacier * 0.4));
      sharedUniforms.uCaus.value = 1 - w.abyss * 0.9;
      this.snow.visible = true;
      this.snowU.uCol.value.copy(fog).lerp(new THREE.Color(0xffffff), 0.6);
    } else {
      scene.fog.color.setHex(0xa9cfe6);
      scene.fog.density = 0.0016;
      scene.background = this.skyCol || (this.skyCol = new THREE.Color(0xa9cfe6));
      this.hemi.intensity = 1.6; this.hemi.color.setHex(0xcfe8ff); this.hemi.groundColor.setHex(0x2a5a6a);
      this.sun.intensity = 3.0; this.sun.color.setHex(0xfff2dd); this.camLight.intensity = 0;
      this.snow.visible = false;
    }
    this.snowU.uCam.value.copy(cp);
    if (this.sun.castShadow) {
      // keep the shadow frustum centred on the action and snapped to texels to avoid swimming
      const S = this.sun.shadow.camera, span = this.shadowSpan;
      if (S.right !== span) { S.left = S.bottom = -span; S.right = S.top = span; S.updateProjectionMatrix(); }
      const snap = (span * 2) / this.sun.shadow.mapSize.x;
      const f = this.shadowFocus;
      const fx = Math.round(f.x / snap) * snap, fz = Math.round(f.z / snap) * snap, fy = Math.round(f.y / snap) * snap;
      this.sun.target.position.set(fx, fy, fz);
      this.sun.position.set(fx, fy, fz).addScaledVector(this.lightDir, 350);
    }
    this.water.position.x = Math.round(cp.x / 20) * 20; this.water.position.z = Math.round(cp.z / 20) * 20;
    this.sky.position.copy(cp);
    // light shafts
    const rayVis = under ? (1 - smoothstep(10, 85, depth)) * (1 - w.abyss) : 0;
    for (const r of this.rays) {
      const u = r.userData;
      // world-fixed shafts that wrap in a 160u tile around the camera
      r.position.set(u.ox + 160 * Math.round((cp.x - u.ox) / 160), 0, u.oz + 160 * Math.round((cp.z - u.oz) / 160));
      r.scale.set(u.w, u.h, 1);
      r.rotation.set(0, Math.atan2(cp.x - r.position.x, cp.z - r.position.z), 0);
      r.rotateZ(0.18);
      const d = Math.hypot(cp.x - r.position.x, cp.z - r.position.z);
      r.material.opacity = rayVis * u.base * (0.6 + 0.4 * Math.sin(t * 0.5 + u.ph)) * smoothstep(90, 25, d) * smoothstep(3, 12, d);
      r.visible = r.material.opacity > 0.003;
    }
    if (this.beacon) this.beacon.material.opacity = 0.05 + 0.03 * Math.sin(t * 2);
  }
}
