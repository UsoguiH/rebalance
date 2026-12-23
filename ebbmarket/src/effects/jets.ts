import { AddEquation, CustomBlending, DoubleSide, DynamicDrawUsage, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, SrcAlphaFactor, Vector3, ZeroFactor } from 'three';
import { Rng } from '../assets/rng';
import type { Jet } from '../dungeon/plan';
import { HAZE, NOISE } from '../render/glsl';
import { U } from '../render/materials';

const N = 34;
/** Live steam: tight and fast where it leaves the pipe, a torn cloud where it ends. One draw for all of them. */
export class Jets {
  readonly mesh: Mesh; private k: InstancedBufferAttribute;
  constructor(readonly list: Jet[]) {
    const r = new Rng(77), n = list.length * N, a = new Float32Array(n * 4), b = new Float32Array(n * 3); list.forEach((j, i) => { for (let q = 0; q < N; q++) { a.set([j.at.x, j.at.y, j.at.z, (q + r.f(0, 0.7)) / N], (i * N + q) * 4); b.set([j.to.x - j.at.x, j.to.y - j.at.y, j.to.z - j.at.z], (i * N + q) * 3); } });
    const g = new InstancedBufferGeometry(), p = new PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.getAttribute('position')); g.setAttribute('aAt', new InstancedBufferAttribute(a, 4)); g.setAttribute('aGo', new InstancedBufferAttribute(b, 3)); this.k = new InstancedBufferAttribute(new Float32Array(n), 1).setUsage(DynamicDrawUsage); g.setAttribute('aK', this.k); g.instanceCount = n;
    this.mesh = new Mesh(g, new ShaderMaterial({ glslVersion: GLSL3, transparent: true, depthWrite: false, side: DoubleSide, uniforms: U, blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
      vertexShader: `precision highp sampler3D; in vec4 aAt; in vec3 aGo; in float aK; out vec2 vQ; out float vA, vS; out vec3 vWp; out vec3 vL; uniform float uTime; uniform vec3 uSunCol, uBounce, uVolMin, uVolInv; uniform sampler3D uVol; ${HAZE}
        float h(float n){ return fract(sin(n*91.7)*4375.5); }
        void main(){ float t=fract(uTime*1.35+aAt.w), s=h(floor(uTime*1.35+aAt.w)+aAt.w*7.), e=1.-pow(1.-t,1.7); vec3 w=aAt.xyz+aGo*e*(.86+.28*s); vec3 sd=normalize(cross(aGo,vec3(.13,1.,.21))), up=normalize(cross(sd,aGo)); float an=s*6.28; w+=(sd*cos(an)+up*sin(an))*t*t*.30; w.y+=t*t*t*.55;
          vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); float sz=mix(.06,.80,pow(t,.75)), c=cos(an+t*2.), q=sin(an+t*2.); vec2 r=mat2(c,q,-q,c)*position.xy; w+=(R*r.x+Up*r.y)*sz;
          vQ=position.xy; vS=s; vA=aK*smoothstep(0.,.05,t)*pow(1.-t,1.25)*mix(.85,.5,t); vWp=w; vec4 v=texture(uVol,(w-uVolMin)*uVolInv); vL=vec3(.10)+hazeSky(vec3(0.,1.,0.))*(1.4+3.*v.r)+uSunCol*.045*v.g+uBounce*.08; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: `precision highp float; precision highp sampler3D; in vec2 vQ; in float vA, vS; in vec3 vWp; in vec3 vL; out vec4 o; ${HAZE} ${NOISE}
        void main(){ if(vA<.004) discard; float d=length(vQ)*2., n=fbm(vQ*2.2+vS*17.,vec2(64.),3); float a=vA*smoothstep(1.,.15,d+(n-.5)*.9); if(a<.004) discard; o=vec4(applyHaze(vL*(.55+.7*n),cameraPosition,vWp),a); }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 8;
  }
  update(dt: number) { this.list.forEach((j, i) => { j.k += ((j.on ? 1 : 0) - j.k) * (1 - Math.exp(-dt * (j.on ? 5 : 3))); for (let q = 0; q < N; q++) this.k.array[i * N + q] = j.k; }); this.k.needsUpdate = true; }
  /** Is this spot in one of them? Returns where it comes from. */
  touches(p: Vector3, y: number): Vector3 | null {
    for (const j of this.list) { if (j.k < 0.5) continue; const dx = j.to.x - j.at.x, dy = j.to.y - j.at.y, dz = j.to.z - j.at.z, l = dx * dx + dy * dy + dz * dz, t = Math.max(0, Math.min(1, ((p.x - j.at.x) * dx + (y - j.at.y) * dy + (p.z - j.at.z) * dz) / l)), q = Math.hypot(p.x - j.at.x - dx * t, p.z - j.at.z - dz * t); if (q < 0.30 + 0.22 * t && Math.abs(y - j.at.y - dy * t) < 0.95) return j.at; } return null;
  }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose(); }
}
