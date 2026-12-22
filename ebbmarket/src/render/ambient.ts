import {
  AdditiveBlending, ClampToEdgeWrapping, Data3DTexture, DepthTexture, FloatType, GLSL3, HalfFloatType, LinearFilter, Matrix4, Mesh, NearestFilter,
  OrthographicCamera, PlaneGeometry, RedFormat, RGBAFormat, Scene, ShaderMaterial, UnsignedByteType, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { FULLSCREEN_VS } from './glsl';
import { U } from './materials';
import type { SunShadows } from './shadows';

/**
 * Light that direct sun cannot explain, baked once at load on the GPU.
 * The street is rendered as a depth map from many sky directions; every voxel counts how many of
 * them it can see. Red: open sky. Green: sunlight arriving nearby, blurred, which stands in for
 * one warm bounce. Blue: direct sun.
 */
const ACC_FS = /* glsl */ `
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uDepth; uniform mat4 uM; uniform vec3 uMin; uniform vec3 uCell; uniform vec3 uN; uniform float uCols; uniform vec4 uWeight;
void main(){
  vec2 px=floor(gl_FragCoord.xy); float sx=floor(px.x/uN.x), sy=floor(px.y/uN.z);
  vec3 cell=vec3(mod(px.x,uN.x), sx+sy*uCols, mod(px.y,uN.z));
  vec3 p=uMin+(cell+.5)*uCell; vec3 q=(uM*vec4(p,1.)).xyz;
  float s=0.; vec2 t=vec2(1./1024.);
  for(int i=0;i<4;i++){ vec2 u=q.xy+t*(vec2(float(i&1),float(i>>1))*3.-1.5); s+=step(q.z-.0008,texture(uDepth,u).r); }
  if(any(greaterThan(abs(q.xy-.5),vec2(.5)))) s=4.;
  o=uWeight*s*.25;
}`;

const BIAS = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

/** Looks up baked sky visibility on the CPU; the camera's light meter uses it. */
export type SkyMeter = (p: Vector3) => number;

export function bakeAmbient(renderer: WebGLRenderer, shadows: SunShadows, sun: Vector3, min: Vector3, max: Vector3, cell = 0.5, dirs = 44): SkyMeter {
  const nx = Math.round((max.x - min.x) / cell), ny = Math.round((max.y - min.y) / cell), nz = Math.round((max.z - min.z) / cell);
  const cols = Math.floor(2048 / nx) > 8 ? 8 : 4;
  const rows = Math.ceil(ny / cols);
  const acc = new WebGLRenderTarget(nx * cols, nz * rows, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter });
  const depth = new DepthTexture(1024, 1024, FloatType);
  depth.minFilter = depth.magFilter = NearestFilter;
  const view = new WebGLRenderTarget(1024, 1024, { depthTexture: depth, format: RedFormat, type: UnsignedByteType });

  const mat = new ShaderMaterial({
    glslVersion: GLSL3, vertexShader: FULLSCREEN_VS, fragmentShader: ACC_FS, depthTest: false, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true, transparent: true,
    uniforms: { uDepth: { value: depth }, uM: { value: new Matrix4() }, uMin: { value: min }, uCell: { value: new Vector3(cell, cell, cell) }, uN: { value: new Vector3(nx, ny, nz) }, uCols: { value: cols }, uWeight: { value: [0, 0, 0, 0] } },
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const qs = new Scene();
  qs.add(quad);
  const qc = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const auto = renderer.autoClear;
  renderer.setRenderTarget(acc);
  renderer.setClearColor(0, 0);
  renderer.clear();
  const centre = new Vector3().addVectors(min, max).multiplyScalar(0.5);
  const cam = new OrthographicCamera();
  const v = new Vector3();
  let total = 0;
  const shoot = (d: Vector3, w: number[]) => {
    cam.position.copy(centre).addScaledVector(d, 150);
    cam.up.set(0, Math.abs(d.y) > 0.95 ? 0 : 1, Math.abs(d.y) > 0.95 ? 1 : 0);
    cam.lookAt(centre);
    cam.updateMatrixWorld(true);
    let l = Infinity, r = -Infinity, b = Infinity, t = -Infinity;
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(cam.matrixWorldInverse);
      l = Math.min(l, v.x); r = Math.max(r, v.x); b = Math.min(b, v.y); t = Math.max(t, v.y);
    }
    Object.assign(cam, { left: l, right: r, bottom: b, top: t, near: 1, far: 300 });
    cam.updateProjectionMatrix();
    renderer.autoClear = true;
    renderer.setRenderTarget(view);
    renderer.render(shadows.scene, cam);
    mat.uniforms.uM!.value.multiplyMatrices(BIAS, cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    mat.uniforms.uWeight!.value = w;
    renderer.autoClear = false;
    renderer.setRenderTarget(acc);
    renderer.render(qs, qc);
  };
  for (let i = 0; i < dirs; i++) {
    // Even spread over the upper hemisphere, weighted a little toward the zenith.
    const y = 0.06 + 0.92 * ((i + 0.5) / dirs), a = i * 2.399963, s = Math.sqrt(1 - y * y);
    const w = 0.45 + 0.55 * y;
    total += w;
    shoot(new Vector3(Math.cos(a) * s, y, Math.sin(a) * s), [w, 0, 0, 1]);
  }
  shoot(sun.clone(), [0, 1, 1, 0]);
  renderer.autoClear = auto;

  // Read as 32-bit float: the one format every WebGL 2 device must allow here. Half floats are optional on phones.
  const raw = new Float32Array(acc.width * acc.height * 4), gl = renderer.getContext();
  renderer.setRenderTarget(acc);
  gl.readPixels(0, 0, acc.width, acc.height, gl.RGBA, gl.FLOAT, raw);
  renderer.setRenderTarget(null);
  const n = nx * ny * nz;
  const sky = new Float32Array(n), sunV = new Float32Array(n);
  const at = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  for (let y = 0; y < ny; y++) {
    const ox = (y % cols) * nx, oz = Math.floor(y / cols) * nz;
    for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) {
      const k = ((oz + z) * acc.width + ox + x) * 4, i = at(x, y, z);
      sky[i] = raw[k]! / total;
      sunV[i] = raw[k + 1]!;
    }
  }
  // Voxels buried in walls would darken the wall surface; give them their neighbours' light instead.
  for (let pass = 0; pass < 2; pass++) {
    const src = sky.slice();
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const i = at(x, y, z);
      if (src[i]! > 0.012) continue;
      let s = 0, c = 0;
      for (const o of [1, -1, nx, -nx, nx * ny, -nx * ny]) if (src[i + o]! > 0.012) { s += src[i + o]!; c++; }
      if (c) sky[i] = (s / c) * 0.9;
    }
  }
  const blur = (a: Float32Array<ArrayBuffer>, reps: number) => {
    let s = a, d = new Float32Array(n);
    for (let r = 0; r < reps; r++) for (const [o, len, idx] of [[1, nx, 0], [nx, ny, 1], [nx * ny, nz, 2]] as const) {
      for (let i = 0; i < n; i++) {
        const c = idx === 0 ? i % nx : idx === 1 ? Math.floor(i / nx) % ny : Math.floor(i / (nx * ny));
        d[i] = 0.5 * s[i]! + 0.25 * s[c > 0 ? i - o : i]! + 0.25 * s[c < len - 1 ? i + o : i]!;
      }
      [s, d] = [d, s === a ? new Float32Array(n) : s];
    }
    return s;
  };
  const bounce = blur(sunV, 9), skyS = blur(sky, 1);
  const out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    out[i * 4] = Math.min(255, skyS[i]! * 255);
    out[i * 4 + 1] = Math.min(255, bounce[i]! * 255);
    out[i * 4 + 2] = Math.min(255, sunV[i]! * 255);
    out[i * 4 + 3] = 255;
  }
  const tex = new Data3DTexture(out, nx, ny, nz);
  tex.format = RGBAFormat;
  tex.type = UnsignedByteType;
  tex.minFilter = tex.magFilter = LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = ClampToEdgeWrapping;
  tex.needsUpdate = true;
  U.uVol.value = tex;
  U.uVolMin.value.copy(min);
  U.uVolInv.value.set(1 / (nx * cell), 1 / (ny * cell), 1 / (nz * cell));
  mat.dispose();
  quad.geometry.dispose();
  acc.dispose();
  view.dispose();
  renderer.setRenderTarget(null);
  return (p) => {
    const x = Math.floor((p.x - min.x) / cell), y = Math.floor((p.y - min.y) / cell), z = Math.floor((p.z - min.z) / cell);
    return x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz ? 1 : skyS[at(x, y, z)]!;
  };
}
