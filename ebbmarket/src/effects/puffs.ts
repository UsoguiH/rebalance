import { AddEquation, CustomBlending, DoubleSide, DynamicDrawUsage, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, SrcAlphaFactor, Vector3, ZeroFactor } from 'three';
import { Rng } from '../assets/rng';
import { HAZE, NOISE } from '../render/glsl';
import { U } from '../render/materials';
import { SHADOW_GLSL } from '../render/shadows';
import { pool } from '../world/street';
import { toStreet } from '../world/collide';
import { windAt } from '../player/cloth';

const MAX = 220;
const enum Kind { Dust, Drop, Ring }
interface Puff { on: boolean; kind: Kind; p: Vector3; v: Vector3; t: number; life: number; size: number; grow: number; seed: number; alpha: number }

/** Dust, droplets and rings thrown up by her boots. One draw call, lit by the sun, the shade and the haze around it. */
export class Puffs {
  readonly mesh: Mesh;
  private list: Puff[] = Array.from({ length: MAX }, () => ({ on: false, kind: Kind.Dust, p: new Vector3(), v: new Vector3(), t: 0, life: 1, size: 0.1, grow: 1, seed: 0, alpha: 1 }));
  private next = 0;
  private a = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
  private b = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
  private c = new InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
  private g = new InstancedBufferGeometry();
  private rng = new Rng(3);
  private wind = new Vector3();

  constructor() {
    const q = new PlaneGeometry(1, 1);
    this.g.index = q.index; this.g.setAttribute('position', q.getAttribute('position'));
    for (const x of [this.a, this.b, this.c]) x.setUsage(DynamicDrawUsage);
    this.g.setAttribute('aPos', this.a); this.g.setAttribute('aLook', this.b); this.g.setAttribute('aVel', this.c);
    this.g.instanceCount = 0;
    const m = new ShaderMaterial({
      glslVersion: GLSL3, transparent: true, depthWrite: false, side: DoubleSide, uniforms: U,
      // Alpha in the picture marks wet ground and people, so it is left alone.
      blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
      vertexShader: /* glsl */ `
        precision highp sampler2DShadow; precision highp sampler3D;
        ${HAZE}
        ${SHADOW_GLSL}
        uniform sampler3D uVol; uniform vec3 uVolMin, uVolInv, uSunCol, uBounce;
        in vec4 aPos, aLook; in vec3 aVel; out vec2 vQ; out vec4 vL; out vec3 vCol; out vec3 vWp; out float vNear;
        void main(){
          vec3 w=aPos.xyz; float kind=aLook.z; vec3 q=position;
          vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
          if(kind<.5){ float s=sin(aLook.y*6.28), c=cos(aLook.y*6.28); vec2 r=mat2(c,s,-s,c)*q.xy; w+=(R*r.x+Up*r.y)*aPos.w; w.y=max(w.y,aPos.y-aPos.w*.32); }
          else if(kind<1.5){ vec3 f=normalize(cameraPosition-w), d=aVel; float l=length(d); d=l>.01?d/l:vec3(0,1,0); vec3 sd=normalize(cross(d,f)); w+=sd*q.x*aPos.w+d*q.y*aPos.w*(1.+l*1.4); }
          else w+=vec3(q.x,0.,q.y)*aPos.w;
          vec3 c=aPos.xyz+vec3(0.,.06,0.); vec3 m=(uShadowM[0]*vec4(c,1.)).xyz; float sun=0.;
          vec2 e=abs(m.xy-.5); if(max(e.x,e.y)<.48){ for(int i=0;i<5;i++) sun+=.2*shadowTap(0,m,vec2(sin(float(i)*2.4),cos(float(i)*2.4))*.004*sqrt(float(i))); } else sun=shadowTap(3,(uShadowM[3]*vec4(c,1.)).xyz,vec2(0.));
          vec4 vol=texture(uVol,(c-uVolMin)*uVolInv); vec3 d=normalize(w-cameraPosition);
          float ph=.35+1.5*pow(max(dot(d,uSunDir)*.5+.5,0.),3.);
          vec3 amb=hazeSky(vec3(0.,1.,0.))*mix(.10,1.,vol.r)+uBounce*vol.g*.22;
          vCol=kind<.5?vec3(.52,.42,.31)*(uSunCol*.085*sun*ph+amb*.85):vec3(.9)*(uSunCol*.10*sun*ph+hazeSky(reflect(d,vec3(0.,1.,0.)))*.75);
          vQ=q.xy*2.; vL=aLook; vWp=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); vNear=smoothstep(.25,.9,gl_Position.w);
        }`,
      fragmentShader: /* glsl */ `
        precision highp float; in vec2 vQ; in vec4 vL; in vec3 vCol; in vec3 vWp; in float vNear; out vec4 o;
        ${HAZE}
        ${NOISE}
        void main(){
          float r=length(vQ), a;
          if(vL.z<.5){ float n=fbm(vQ*1.6+vL.y*37.,vec2(64.),4); a=smoothstep(1.,.15,r+(n-.5)*.75); a*=a; }
          else if(vL.z<1.5) a=smoothstep(1.,.3,length(vQ*vec2(1.,1.)));
          else { float w=.10; a=smoothstep(w,0.,abs(r-.86))*.6+smoothstep(w*.8,0.,abs(r-.60))*.35; }
          a*=vL.x*vNear; if(a<.003) discard;
          o=vec4(applyHaze(vCol,cameraPosition,vWp),a);
        }`,
    });
    this.mesh = new Mesh(this.g, m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 10; this.mesh.matrixAutoUpdate = false;
  }

  private spawn(kind: Kind, p: Vector3, v: [number, number, number], life: number, size: number, grow: number, alpha: number) {
    const q = this.list[this.next]!; this.next = (this.next + 1) % MAX;
    q.on = true; q.kind = kind; q.p.copy(p); q.v.set(...v); q.t = 0; q.life = life; q.size = size; q.grow = grow; q.alpha = alpha; q.seed = this.rng.f(0, 1);
  }
  /** A boot coming down: water if there is any, otherwise dust. */
  step(p: Vector3, force: number, dir: number): boolean {
    const r = this.rng, [s, t] = toStreet(p.x, p.z), wet = pool(s, t) > 0.12 && t > -3.3 && t < 2.7, c = p.clone().add(new Vector3(Math.sin(dir) * 0.08, 0.02, Math.cos(dir) * 0.08));
    if (wet) {
      const n = Math.round(6 + 13 * Math.min(1.6, force));
      for (let i = 0; i < n; i++) { const a = r.f(0, 6.283), k = r.f(0.4, 1.35) * (0.45 + force * 0.75); this.spawn(Kind.Drop, c, [Math.cos(a) * k + Math.sin(dir) * 0.5 * force, r.f(0.7, 1.9) * (0.45 + force * 0.6), Math.sin(a) * k + Math.cos(dir) * 0.5 * force], r.f(0.3, 0.6), r.f(0.006, 0.015), 0, r.f(0.5, 0.9)); }
      c.y = p.y + 0.012; this.spawn(Kind.Ring, c, [0, 0, 0], 0.8, 0.12, 1.1 + force * 0.6, 0.30);
      return true;
    }
    const n = Math.round(1 + 4 * Math.min(1.8, force));
    for (let i = 0; i < n; i++) { const a = r.f(0, 6.283), k = r.f(0.1, 0.45) * force; this.spawn(Kind.Dust, c, [Math.cos(a) * k - Math.sin(dir) * 0.35 * force, r.f(0.08, 0.30) * force, Math.sin(a) * k - Math.cos(dir) * 0.35 * force], r.f(0.7, 1.5), r.f(0.09, 0.17), r.f(0.35, 0.65) * (0.6 + force * 0.5), r.f(0.06, 0.13) * Math.min(1.5, 0.5 + force)); }
    return false;
  }

  update(dt: number, t: number) {
    let n = 0;
    for (const q of this.list) {
      if (!q.on) continue;
      q.t += dt;
      const k = q.t / q.life;
      if (k >= 1) { q.on = false; continue; }
      if (q.kind === Kind.Dust) { windAt(this.wind, q.p.x, q.p.y, q.p.z, t, 0.28); const d = 1 - Math.exp(-3.2 * dt); q.v.x += (this.wind.x - q.v.x) * d; q.v.z += (this.wind.z - q.v.z) * d; q.v.y += (0.05 - q.v.y) * d; }
      else if (q.kind === Kind.Drop) { q.v.y -= 9.81 * dt; if (q.p.y < 0 && q.v.y < 0) { q.on = false; continue; } }
      q.p.addScaledVector(q.v, dt);
      const size = q.kind === Kind.Drop ? q.size : q.size + q.grow * (1 - (1 - k) ** 2), alpha = q.alpha * (q.kind === Kind.Drop ? 1 - k * k : Math.min(1, k * 9) * (1 - k) ** 1.5);
      this.a.setXYZW(n, q.p.x, q.p.y, q.p.z, size); this.b.setXYZW(n, alpha, q.seed, q.kind, k); this.c.setXYZ(n, q.v.x, q.v.y, q.v.z); n++;
    }
    this.g.instanceCount = n; this.mesh.visible = n > 0;
    for (const x of [this.a, this.b, this.c]) x.needsUpdate = true;
  }
}
