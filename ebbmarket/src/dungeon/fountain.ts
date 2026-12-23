import { AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, SrcAlphaFactor, Vector3, ZeroFactor } from 'three';
import { readSculpt, sculptMaterial, sheets } from '../enemies/sculpted';
import { HAZE, NOISE } from '../render/glsl';
import { U } from '../render/materials';
import type { SunShadows } from '../render/shadows';
import type { Hall } from './hall';
import colour from './mask/mask-colour.jpg';
import gloss from './mask/mask-gloss.jpg';
import relief from './mask/mask-relief.jpg';
import { APOTHEM, CX, CZ } from './shape';

const S = 0.98, AT = new Vector3(CX, 2.36, CZ - APOTHEM + 0.07);
/** Where the water leaves the lips and where it meets the basin. */
const LIP = new Vector3(CX, AT.y - 0.40, AT.z + 0.36), POOL = new Vector3(CX, 0.575, AT.z + 0.62);

/** The sleeping giant over the basin, and the thread of water that still runs out of it. */
export async function buildFountain(h: Hall, shadows: SunShadows, anisotropy: number) {
  const [data, t] = await Promise.all([import('./mask/shape').then((m) => m.shape()), sheets(colour, relief, gloss, anisotropy)]).catch(() => { throw new Error('The bathhouse did not load. Check the connection, then try the stair again.'); });
  const s = readSculpt(data), m = new Matrix4().makeScale(S, S, S).setPosition(AT), zero = () => ({ value: 0 }), mesh = new Mesh(s.geometry, sculptMaterial(t, false, { uHurt: zero(), uDead: zero(), uWarm: zero() })), cast = shadows.add(s.cast);
  for (const o of [mesh, cast]) { o.matrixAutoUpdate = false; o.matrix.copy(m); o.matrixWorld.copy(m); } h.group.add(mesh); h.casters.push(cast);
  h.group.add(stream(LIP, POOL)); return { triangles: s.triangles, pool: POOL, lip: LIP };
}

/** Three narrow sheets crossed on one falling curve. All its movement is in the shader. */
function stream(a: Vector3, b: Vector3): Mesh {
  const P: number[] = [], Q: number[] = [], I: number[] = [], N = 26; let n = 0;
  for (let k = 0; k < 3; k++) { const an = (k / 3) * Math.PI, c = Math.cos(an), s = Math.sin(an); for (let i = 0; i <= N; i++) { const v = i / N, f = Math.sqrt(v), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * v, z = a.z + (b.z - a.z) * f, w = 0.034 + 0.020 * v + (k ? 0 : 0.012); for (const e of [-1, 1]) { P.push(x + c * w * e, y, z + s * w * e); Q.push(e, v, k); } if (i < N) { const q = n + i * 2; I.push(q, q + 1, q + 3, q, q + 3, q + 2); } } n += (N + 1) * 2; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aQ', new BufferAttribute(new Float32Array(Q), 3)); g.setIndex(I);
  const mesh = new Mesh(g, new ShaderMaterial({
    glslVersion: GLSL3, transparent: true, depthWrite: false, side: DoubleSide, uniforms: U, blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    vertexShader: `in vec3 aQ; out vec3 vQ; out vec3 vWp; uniform float uTime; void main(){ vQ=aQ; vec3 w=position; w.x+=.012*sin(uTime*3.1-aQ.y*5.)*aQ.y; vWp=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `precision highp float; precision highp sampler3D; in vec3 vQ; in vec3 vWp; out vec4 o; ${HAZE} ${NOISE} uniform vec3 uSunCol; uniform float uTime;
      void main(){ float t=uTime*2.6, y=pow(vQ.y,.55)*3.4-t; float n=fbm(vec2(vQ.x*1.6+vQ.z*7.,y*1.5),vec2(64.),4), b=fbm(vec2(vQ.x*4.+vQ.z*3.,y*5.),vec2(64.),3); float e=1.-abs(vQ.x); float ragged=mix(.10,.75,vQ.y); float a=smoothstep(0.,.35,e-ragged*(1.-n)*.8)*mix(.62,.40,vQ.y)*(.55+.9*b); if(a<.01) discard;
        vec3 c=hazeSky(vec3(0.,1.,0.))*(1.1+2.6*smoothstep(.52,.78,b))+uSunCol*.030*smoothstep(.56,.80,b); o=vec4(applyHaze(c,cameraPosition,vWp),clamp(a,0.,.9)); }`,
  })); mesh.renderOrder = 9; mesh.matrixAutoUpdate = false; return mesh;
}
