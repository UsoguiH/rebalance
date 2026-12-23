import { AddEquation, CustomBlending, DoubleSide, DynamicDrawUsage, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, SrcAlphaFactor, Vector3, ZeroFactor } from 'three';
import { Rng } from '../assets/rng';
import { HAZE, NOISE } from '../render/glsl';
import { U } from '../render/materials';
import { SHADOW_GLSL } from '../render/shadows';
import { pool } from '../world/street';
import { toStreet } from '../world/collide';
import { windAt } from '../player/cloth';

const MAX = 520;
const enum Kind { Dust, Drop, Spark, Chip, Flash }
interface Puff { on: boolean; kind: Kind; p: Vector3; v: Vector3; t: number; life: number; size: number; grow: number; seed: number; alpha: number }

/** Dust and droplets thrown up by her boots. One draw call, lit by the sun, the shade and the haze around it. */
export class Puffs {
  readonly mesh: Mesh;
  private list: Puff[] = Array.from({ length: MAX }, () => ({ on: false, kind: Kind.Dust, p: new Vector3(), v: new Vector3(), t: 0, life: 1, size: 0.1, grow: 1, seed: 0, alpha: 1 }));
  private next = 0;
  private a = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
  private b = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
  private c = new InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
  private g = new InstancedBufferGeometry();
  /** What is underfoot where she is now: metres of standing water, and the height of the floor. */
  wet: (x: number, z: number) => boolean = (x, z) => { const [s, t] = toStreet(x, z); return pool(s, t) > 0.2 && t > -3.3 && t < 2.7; };
  floor: (x: number, z: number) => number = () => 0;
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
          else if(kind>2.5&&kind<3.5){ float a=aLook.w*14.*(aLook.y-.5)*step(.01,length(aVel))+aLook.y*40.; vec3 d=normalize(vec3(cos(a),sin(a*.83),sin(a*1.21))), e=normalize(cross(d,vec3(.31,.72,.62))); w+=(d*q.x+e*q.y*.8)*aPos.w; }
          else if(kind>3.5){ float s=sin(aLook.y*6.28), c=cos(aLook.y*6.28); vec2 r=mat2(c,s,-s,c)*(q.xy*vec2(1.,.11)); w+=(R*r.x+Up*r.y)*aPos.w; }
          else { vec3 f=normalize(cameraPosition-w), d=aVel; float l=length(d); d=l>.01?d/l:vec3(0,1,0); vec3 sd=normalize(cross(d,f)); w+=sd*q.x*aPos.w+d*q.y*aPos.w*(1.+min(l,2.6)*(kind>1.5?2.4:.62)); }
          vec3 c=aPos.xyz+vec3(0.,.06,0.); vec3 m=(uShadowM[0]*vec4(c,1.)).xyz; float sun=0.;
          vec2 e=abs(m.xy-.5); if(max(e.x,e.y)<.48){ for(int i=0;i<5;i++) sun+=.2*shadowTap(0,m,vec2(sin(float(i)*2.4),cos(float(i)*2.4))*.004*sqrt(float(i))); } else sun=shadowTap(3,(uShadowM[3]*vec4(c,1.)).xyz,vec2(0.));
          vec4 vol=texture(uVol,(c-uVolMin)*uVolInv); vec3 d=normalize(w-cameraPosition);
          float ph=.35+1.5*pow(max(dot(d,uSunDir)*.5+.5,0.),3.);
          vec3 amb=hazeSky(vec3(0.,1.,0.))*mix(.10,1.,vol.r)+uBounce*vol.g*.22;
          vCol=kind<.5?vec3(.52,.42,.31)*(uSunCol*.085*sun*ph+amb*.85):vec3(.9)*(uSunCol*.10*sun*ph+hazeSky(reflect(d,vec3(0.,1.,0.)))*.75+uSunCol*.012);
          if(kind>2.5&&kind<3.5){ int c0=int(aLook.y*5.); vec3 tone=c0==0?vec3(.05,.13,.14):c0==1?vec3(.40,.35,.25):c0==2?vec3(.34,.10,.05):c0==3?vec3(.28,.24,.19):vec3(.16,.22,.2); vCol=tone*(uSunCol*.22*sun+amb*1.6); }
          if(kind>1.5&&kind<2.5) vCol=mix(vec3(14.,7.2,2.4),vec3(5.,1.1,.18),aLook.w); if(kind>3.5) vCol=vec3(5.4,3.7,1.9);
          vQ=q.xy*2.; vL=aLook; vWp=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); vNear=smoothstep(.25,.9,gl_Position.w);
        }`,
      fragmentShader: /* glsl */ `
        precision highp float; in vec2 vQ; in vec4 vL; in vec3 vCol; in vec3 vWp; in float vNear; out vec4 o;
        ${HAZE}
        ${NOISE}
        void main(){
          float r=length(vQ), a;
          if(vL.z<.5){ float n=fbm(vQ*1.3+vL.y*37.,vec2(64.),5); a=smoothstep(.95,.05,r+(n-.5)*1.5+vL.w*.22); a*=a*(.6+.8*n); }
          else if(vL.z>2.5&&vL.z<3.5) a=step(max(abs(vQ.x),abs(vQ.y)),.92);
          else if(vL.z>3.5) { float n=fbm(vec2(vQ.x*5.+vL.y*31.,vQ.y*2.),vec2(64.),3); a=pow(max(0.,1.-abs(vQ.x)),2.2)*pow(max(0.,1.-abs(vQ.y)*(1.+1.6*abs(vQ.x))),2.6)*smoothstep(.25,.62,n+.22*(1.-abs(vQ.x))); }
          else a=smoothstep(1.,.3,r);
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
    const r = this.rng, wet = this.wet(p.x, p.z), c = p.clone().add(new Vector3(Math.sin(dir) * 0.08, 0.02, Math.cos(dir) * 0.08));
    if (wet) {
      const n = Math.round(6 + 13 * Math.min(1.6, force));
      for (let i = 0; i < n; i++) { const a = r.f(0, 6.283), k = r.f(0.4, 1.35) * (0.45 + force * 0.75); this.spawn(Kind.Drop, c, [Math.cos(a) * k + Math.sin(dir) * 0.5 * force, r.f(0.7, 1.9) * (0.45 + force * 0.6), Math.sin(a) * k + Math.cos(dir) * 0.5 * force], r.f(0.3, 0.6), r.f(0.010, 0.024), 0, r.f(0.6, 1)); }
      return true;
    }
    const n = Math.round(2 + 6 * Math.min(1.8, force));
    for (let i = 0; i < n; i++) { const a = r.f(0, 6.283), k = r.f(0.1, 0.45) * force; this.spawn(Kind.Dust, c, [Math.cos(a) * k - Math.sin(dir) * 0.35 * force, r.f(0.08, 0.30) * force, Math.sin(a) * k - Math.cos(dir) * 0.35 * force], r.f(0.9, 2.1), r.f(0.10, 0.20), r.f(0.40, 0.85) * (0.6 + force * 0.5), r.f(0.24, 0.46) * Math.min(1.6, 0.4 + force)); }
    return false;
  }

  /** Water thrown up in a crown, or dust if the floor is dry there. */
  burst(p: Vector3, k: number) {
    const r = this.rng, wet = this.wet(p.x, p.z), c = new Vector3(p.x, this.floor(p.x, p.z) + 0.03, p.z);
    for (let i = 0; i < Math.round((wet ? 46 : 16) * k); i++) { const a = r.f(0, 6.283), q = r.f(0.5, 2.3) * (0.5 + 0.5 * k); c.x = p.x + Math.cos(a) * 0.2 * k; c.z = p.z + Math.sin(a) * 0.2 * k; this.spawn(Kind.Drop, c, [Math.cos(a) * q, r.f(1.2, 3.6) * (0.45 + 0.45 * k), Math.sin(a) * q], r.f(0.4, 0.95), r.f(0.010, 0.034), 0, r.f(0.55, 1)); }
    for (let i = 0; i < Math.round((wet ? 5 : 12) * k); i++) { const a = r.f(0, 6.283), q = r.f(0.3, 1.3) * k; this.spawn(Kind.Dust, c, [Math.cos(a) * q, r.f(0.2, 0.8) * k, Math.sin(a) * q], r.f(0.8, 1.9), r.f(0.16, 0.34), r.f(0.6, 1.3), r.f(0.16, 0.36)); }
  }
  /** Bits of mosaic and mortar. */
  chips(p: Vector3, n: number, dx = 0, dz = 0) { const r = this.rng; for (let i = 0; i < n; i++) { const a = r.f(0, 6.283), q = r.f(0.4, 2.4); this.spawn(Kind.Chip, p, [Math.cos(a) * q + dx * r.f(0.5, 2.4), r.f(0.8, 3.6), Math.sin(a) * q + dz * r.f(0.5, 2.4)], r.f(0.9, 2.4), r.f(0.012, 0.034), 0, 1); } }
  /** A blow landing: (x, z) is the way it drives. */
  hit(p: Vector3, x: number, z: number, side: number, heavy: boolean, hard: boolean) {
    const r = this.rng, k = heavy ? 1.6 : 1, sx = z * side, sz = -x * side;
    this.spawn(Kind.Flash, p, [0, 0, 0], heavy ? 0.17 : 0.12, 1.25 * k, 1.1, 1); this.list[(this.next + MAX - 1) % MAX]!.seed = r.f(0.02, 0.12) * (side || 1) + (side ? 0 : 0.25); this.spawn(Kind.Flash, p, [0, 0, 0], heavy ? 0.12 : 0.09, 0.8 * k, 0.6, 1); this.list[(this.next + MAX - 1) % MAX]!.seed = r.f(0.3, 0.5);
    for (let i = 0; i < (hard ? 34 : 20) * k; i++) { const a = r.f(0, 6.283), q = r.f(0.5, 3.4) * k; this.spawn(Kind.Spark, p, [Math.cos(a) * q * 0.7 + sx * 2.6 - x * r.f(0, 1.5), r.f(-0.4, 3.0), Math.sin(a) * q * 0.7 + sz * 2.6 - z * r.f(0, 1.5)], r.f(0.16, hard ? 0.55 : 0.36), r.f(0.009, 0.020), 0, 1); }
    // Whatever it was wearing, wet: water, slime and grit come off it.
    for (let i = 0; i < (hard ? 8 : 34) * k; i++) { const a = r.f(0, 6.283), q = r.f(0.3, 1.8); this.spawn(Kind.Drop, p, [Math.cos(a) * q + (x * 1.7 + sx * 2.0) * k * r.f(0.4, 1.2), r.f(0.2, 2.8), Math.sin(a) * q + (z * 1.7 + sz * 2.0) * k * r.f(0.4, 1.2)], r.f(0.35, 0.8), r.f(0.012, 0.036), 0, r.f(0.6, 1)); }
    for (let i = 0; i < 7 * k; i++) this.spawn(Kind.Dust, p, [x * r.f(0.2, 1.1) + r.j(0.4), r.f(-0.1, 0.5), z * r.f(0.2, 1.1) + r.j(0.4)], r.f(0.5, 1.0), r.f(0.10, 0.2), r.f(0.4, 0.9), r.f(0.14, 0.30));
  }
  /** Water jumping where a thin stream lands. */
  bead(p: Vector3) { const r = this.rng; for (let i = 0; i < 2; i++) { const a = r.f(0, 6.283), q = r.f(0.1, 0.55); this.spawn(Kind.Drop, p, [Math.cos(a) * q, r.f(0.4, 1.3), Math.sin(a) * q], r.f(0.18, 0.34), r.f(0.006, 0.013), 0, r.f(0.4, 0.9)); } if (r.chance(0.12)) this.spawn(Kind.Dust, p, [r.j(0.2), 0.15, r.f(0, 0.25)], 1.6, 0.12, 0.6, 0.10); }
  drip(p: Vector3) { this.spawn(Kind.Drop, p, [0, -0.2, 0], 1.6, 0.011, 0, 0.9); }

  update(dt: number, t: number) {
    let n = 0;
    for (const q of this.list) {
      if (!q.on) continue;
      q.t += dt;
      const k = q.t / q.life;
      if (k >= 1) { q.on = false; continue; }
      if (q.kind === Kind.Dust) { windAt(this.wind, q.p.x, q.p.y, q.p.z, t, 0.28); const d = 1 - Math.exp(-3.2 * dt); q.v.x += (this.wind.x - q.v.x) * d; q.v.z += (this.wind.z - q.v.z) * d; q.v.y += (0.05 - q.v.y) * d; }
      else if (q.kind === Kind.Flash) { /* stays where it is */ }
      else {
        q.v.y -= 9.81 * dt * (q.kind === Kind.Spark ? 0.55 : 1); const low = this.floor(q.p.x, q.p.z);
        if (q.p.y < low + 0.01 && q.v.y < 0) {
          if (q.kind === Kind.Drop) { q.on = false; continue; }
          // Chips skitter and lie still; sparks skip once.
          if (this.wet(q.p.x, q.p.z) && q.kind === Kind.Chip) { q.on = false; continue; }
          q.p.y = low + 0.012; q.v.y = Math.abs(q.v.y) > 0.6 ? -q.v.y * 0.32 : 0; q.v.x *= 0.5; q.v.z *= 0.5; if (q.v.lengthSq() < 0.05) q.v.set(0, 0, 0);
        }
      }
      q.p.addScaledVector(q.v, dt);
      const size = q.kind !== Kind.Dust && q.kind !== Kind.Flash ? q.size : q.size + q.grow * (1 - (1 - k) ** 2), alpha = q.alpha * (q.kind === Kind.Drop || q.kind === Kind.Spark ? 1 - k * k : q.kind === Kind.Chip ? Math.min(1, (1 - k) * 5) : q.kind === Kind.Flash ? (1 - k) ** 1.2 : Math.min(1, k * 9) * (1 - k) ** 1.5);
      this.a.setXYZW(n, q.p.x, q.p.y, q.p.z, size); this.b.setXYZW(n, alpha, q.seed, q.kind, k); this.c.setXYZ(n, q.v.x, q.v.y, q.v.z); n++;
    }
    this.g.instanceCount = n; this.mesh.visible = n > 0;
    for (const x of [this.a, this.b, this.c]) x.needsUpdate = true;
  }
}
