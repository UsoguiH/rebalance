import { AddEquation, BufferGeometry, CustomBlending, DoubleSide, GLSL3, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry, ShaderMaterial, SrcAlphaFactor, Vector3, ZeroFactor, BufferAttribute } from 'three';
import { Rng } from '../assets/rng';
import { HAZE, NOISE } from '../render/glsl';
import { U } from '../render/materials';
import { SHADOW_GLSL } from '../render/shadows';

const enum Kind { Smoke, Steam, Spark, Straw, Sand, Grit, Flame }
export interface Sources { chimneys: Vector3[]; fires: Vector3[]; steam: Vector3[]; eaves: Vector3[] }

/**
 * Everything the wind carries: chimney smoke, steam, sparks from the brazier, loose straw, ribbons of sand along the
 * ground and grit from the eaves. The graphics card works each one out from the clock alone, in a single draw.
 */
export function buildAirs(src: Sources, amount: number, indoors = false): Mesh {
  const r = new Rng(31), list: number[][] = [];
  // from (xyz), kind; seed, size, life, strength
  const put = (k: Kind, p: Vector3 | [number, number, number], size: number, life: number, power: number, seed = r.next()) => { const [x, y, z] = Array.isArray(p) ? p : [p.x, p.y, p.z]; list.push([x, y, z, k, seed, size, life, power]); };
  for (const p of src.chimneys) { const n = r.i(20, 26), life = r.f(10, 15), k = r.f(0.55, 0.95); for (let i = 0; i < n; i++) put(Kind.Smoke, p, r.f(0.30, 0.45), life, k, (i + r.f(0, 0.7)) / n); }
  for (const p of src.fires) { for (let i = 0; i < 18; i++) put(Kind.Smoke, [p.x + r.j(0.08), p.y + 0.12, p.z + r.j(0.08)], r.f(0.10, 0.17), r.f(3.5, 5.5), 0.85); for (let i = 0; i < 9; i++) put(Kind.Flame, [p.x + r.j(0.10), p.y, p.z + r.j(0.10)], r.f(0.10, 0.17), r.f(0.45, 0.85), 0.9); for (let i = 0; i < 34; i++) put(Kind.Spark, [p.x + r.j(0.14), p.y, p.z + r.j(0.14)], r.f(0.009, 0.017), r.f(1.8, 5), 1); }
  for (const p of src.steam) for (let i = 0; i < 22; i++) put(Kind.Steam, [p.x + r.j(0.10), p.y, p.z + r.j(0.10)], r.f(0.05, 0.10), r.f(2.2, 4.2), 1.05);
  for (const p of src.eaves) for (let i = 0; i < 7; i++) put(Kind.Grit, [p.x + r.j(0.30), p.y, p.z + r.j(0.30)], r.f(0.006, 0.016), 5 + 9 * (((p.x * 7.3 + p.z * 3.1) % 1) + 1) / 2, r.f(0.6, 1));
  const fixed = list.length;
  if (!indoors) for (let i = 0; i < 70; i++) put(Kind.Straw, [r.next(), r.next(), r.next()], r.f(0.030, 0.065), r.f(0.5, 1.4), 1);
  if (!indoors) for (let i = 0; i < 34; i++) put(Kind.Sand, [r.next(), r.next(), r.next()], r.f(0.55, 1.25), r.f(0.7, 1.3), 0.55);
  // Thinned evenly for slower machines.
  const kept = list.filter((_, i) => (i < fixed ? (i * 0.618) % 1 < amount : r.next() < amount)), n = kept.length, a = new Float32Array(n * 4), b = new Float32Array(n * 4);
  kept.forEach((q, i) => { a.set(q.slice(0, 4), i * 4); b.set(q.slice(4), i * 4); });
  const g = new InstancedBufferGeometry(), q = new PlaneGeometry(1, 1);
  g.index = q.index; g.setAttribute('position', q.getAttribute('position')); g.setAttribute('aFrom', new InstancedBufferAttribute(a, 4)); g.setAttribute('aLook', new InstancedBufferAttribute(b, 4)); g.instanceCount = n;
  const m = new ShaderMaterial({
    glslVersion: GLSL3, transparent: true, depthWrite: false, side: DoubleSide, uniforms: U,
    // Alpha in the picture marks wet ground and people, so it is left alone.
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    vertexShader: /* glsl */ `
      precision highp sampler2DShadow; precision highp sampler3D;
      ${HAZE}
      ${SHADOW_GLSL}
      uniform sampler3D uVol; uniform vec3 uVolMin, uVolInv, uSunCol, uBounce; uniform float uTime;
      in vec4 aFrom, aLook; out vec2 vQ; out vec4 vL; out vec3 vCol; out vec3 vWp; out float vA;
      float h(float n){ return fract(sin(n*91.7)*4375.5); }
      void main(){
        float kind=aFrom.w, seed=aLook.x, size=aLook.y, life=aLook.z, T=uTime, a=0.; vec3 w, q=position, emit=vec3(0.), tone=vec3(.4,.35,.29);
        vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), Up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
        float t=fract(T/life+seed), turn=floor(T/life+seed), gust=.55+.45*sin(T*.43)*sin(T*.19+1.3), s1=h(seed+turn), s2=h(seed*3.1+turn);
        bool soft=kind<1.5||(kind>3.5&&kind<4.5)||kind>5.5;
        if(kind<1.5){ // smoke, steam
          float st=step(.5,kind), up=mix(size>.2?3.4:1.5,.62,st), blow=mix(size>.2?3.6:.8,.22,st);
          w=aFrom.xyz+vec3(0.,up*pow(t,.75),0.)+vec3(.42,0.,.88)*blow*pow(t,1.35)*(.7+.3*sin(T*.21+aFrom.z))+size*1.6*t*vec3(sin(T*.9+seed*40.),.4*sin(T*1.3+seed*9.),cos(T*.7+seed*23.));
          float sz=size*(size>.2?1.4+t*6.4:1.+t*mix(4.4,3.4,st)), an=seed*6.28+t*(s1-.5)*2.; vec2 r=mat2(cos(an),sin(an),-sin(an),cos(an))*q.xy; w+=(R*r.x+Up*r.y)*sz;
          a=aLook.w*smoothstep(0.,.10,t)*pow(1.-t,size>.2?1.15:1.4); tone=mix(size>.2?vec3(.155,.145,.14):vec3(.42,.37,.32),vec3(.85,.82,.78),st);
        } else if(kind<2.5){ // sparks: a short bright climb, then nothing until the next
          float k=clamp(t*life/mix(.7,1.7,s1),0.,1.); vec3 c=aFrom.xyz+vec3(0.,1.7*k-.35*k*k,0.)+vec3(.30,0.,.62)*k*k*(.6+s2)+.09*k*vec3(sin(k*11.+seed*50.),0.,cos(k*9.+seed*70.));
          vec3 v=normalize(vec3(.2,1.2,.4)); vec3 f=normalize(cameraPosition-c), sd=normalize(cross(v,f)); w=c+sd*q.x*size+v*q.y*size*2.6;
          a=smoothstep(1.,.55,k)*step(k,.999)*(.6+.4*sin(T*31.+seed*60.)); emit=mix(vec3(9.,3.2,.7),vec3(4.,.7,.08),k)*1.3;
        } else if(kind<3.5){ // straw, wrapped round the lens
          vec3 box=vec3(13.,1.,13.); float go=T*.55+1.4*sin(T*.23)*sin(T*.11+1.3); vec3 dr=vec3(.42,0.,.88)*go*life*1.5;
          vec3 c=cameraPosition+mod(aFrom.xyz*box+dr-cameraPosition,box)-box*.5; float hop=abs(sin(T*life*2.1+seed*40.)), lift=max(0.,gust-.45+.5*s2*0.);
          c.y=.035+(.05+.65*aFrom.y*aFrom.y)*hop*lift; float an=T*life*(3.+4.*lift)+seed*50.; vec3 d=normalize(vec3(cos(an),.6*sin(an*.7)*lift+.05,sin(an*.83))); vec3 f=normalize(cameraPosition-c), sd=normalize(cross(d,f)+1e-4); w=c+d*q.x*size*1.6+sd*q.y*.006;
          float dist=length(c-cameraPosition); a=smoothstep(6.4,4.6,dist)*smoothstep(.3,.7,dist); tone=vec3(.78,.60,.30);
        } else if(kind<4.5){ // sand running along the ground
          vec3 box=vec3(18.,1.,18.), wd=normalize(vec3(.42,0.,.88)); vec3 dr=wd*(T*1.5*life+1.9*sin(T*.23)*sin(T*.11+1.3));
          vec3 c=cameraPosition+mod(aFrom.xyz*box+dr-cameraPosition,box)-box*.5; c.y=.05+.10*aFrom.y; vec3 sd=normalize(cross(wd,normalize(cameraPosition-c)));
          w=c+wd*q.x*size*2.6+sd*q.y*size*.42; float dist=length(c-cameraPosition); a=aLook.w*smoothstep(9.,6.,dist)*smoothstep(1.,2.4,dist)*smoothstep(.45,.95,gust+.35*sin(T*.6+seed*30.)); tone=vec3(.66,.52,.36);
        } else if(kind>5.5){ // flame licking out of the coals
          vec3 c=aFrom.xyz+vec3(.10,.26,.20)*t*vec3(t,1.,t)+.03*vec3(sin(T*6.+seed*30.),0.,cos(T*5.+seed*50.)); vec3 f=normalize(cameraPosition-c); vec3 up=normalize(vec3(.12*sin(T*3.+seed*9.),1.,.2)); vec3 sd=normalize(cross(up,f)); w=c+sd*q.x*size*(1.-.45*t)+up*q.y*size*1.9*(1.-.3*t);
          a=aLook.w*smoothstep(0.,.18,t)*pow(1.-t,1.1)*(.75+.25*sin(T*17.+seed*60.)); emit=mix(vec3(5.2,2.3,.55),vec3(2.6,.55,.07),t); tone=vec3(0.);
        } else { // grit let go by an eave: falls together, once in a while
          float k=t*life-seed*.5, y=min(4.9*k*k,aFrom.y-.03); vec3 c=aFrom.xyz+vec3((s1-.5)*.2*k,-y,(s2-.5)*.2*k); w=c+(R*q.x+Up*q.y*(1.+1.2*min(k,1.)))*size; a=aLook.w*step(0.,k)*step(4.9*k*k,aFrom.y+1.5); tone=vec3(.5,.36,.26);
        }
        vec3 c=soft?w:w+vec3(0.,.03,0.); c.y=max(c.y,.12); vec3 m=(uShadowM[0]*vec4(c,1.)).xyz; vec2 e=abs(m.xy-.5); float sun=max(e.x,e.y)<.48?.5*shadowTap(0,m,vec2(.004,.002))+.5*shadowTap(0,m,vec2(-.003,-.004)):shadowTap(3,(uShadowM[3]*vec4(c,1.)).xyz,vec2(0.));
        vec4 vol=texture(uVol,(c-uVolMin)*uVolInv); vec3 d=normalize(w-cameraPosition); float ph=.35+1.5*pow(max(dot(d,uSunDir)*.5+.5,0.),3.);
        vec3 amb=hazeSky(vec3(0.,1.,0.))*mix(.10,1.,vol.r)+uBounce*vol.g*.22;
        vCol=tone*(uSunCol*.085*sun*ph+amb*.85)+emit; vQ=q.xy*2.; vL=vec4(seed,t,kind,soft?1.:0.); vWp=w;
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); vA=a*(soft?smoothstep(.3,1.6,gl_Position.w):smoothstep(.12,.4,gl_Position.w)); if(vA<.004) gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader: /* glsl */ `
      precision highp float; in vec2 vQ; in vec4 vL; in vec3 vCol; in vec3 vWp; in float vA; out vec4 o; uniform float uTime;
      ${HAZE}
      ${NOISE}
      void main(){
        float a;
        if(vL.z>3.5&&vL.z<4.5){ float n=fbm(vec2(vQ.x*1.4-uTime*.9,vQ.y*3.+vL.x*31.),vec2(64.),4), e=(1.-vQ.x*vQ.x)*(1.-vQ.y*vQ.y); a=smoothstep(.42,.78,n+.12*e)*e; }
        else if(vL.z>5.5){ vec2 p=vQ; p.x*=1.+.7*max(0.,p.y); float n=fbm(vec2(p.x*1.5+vL.x*31.,p.y*1.1-uTime*2.2+vL.x*9.),vec2(64.),3); a=smoothstep(.92,.12,length(p)+(n-.5)*1.1); }
        else if(vL.w>.5){ float n=fbm(vQ*1.3+vL.x*37.+vL.y*.6,vec2(64.),4); a=vL.z<.5?smoothstep(1.,.10,length(vQ)+(n-.45)*.95)*smoothstep(1.,.8,length(vQ)):smoothstep(.98,.05,length(vQ)+(n-.5)*1.5+vL.y*.12); a*=(vL.z<.5?.62:a)*(.6+.8*n); }
        else if(vL.z<2.5) a=smoothstep(1.,.1,length(vQ));
        else a=smoothstep(1.,.7,max(abs(vQ.x),abs(vQ.y)));
        a*=vA; if(a<.003) discard; vec3 c=applyHaze(vCol,cameraPosition,vWp); if(vL.z<.5) c=mix(c,vCol,.42); /* smoke is thicker than the haze it rises into */ o=vec4(c,a);
      }`,
  });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 11; return mesh;
}

/** Where a gull is at a given time. Slow wheels over the basin, now and then a pass along the street. The shader below says the same thing. */
export function gullAt(i: number, t: number, out: Vector3): Vector3 {
  const f = (n: number) => { const v = Math.sin(i * 12.9 + n * 78.2) * 43758.5; return v - Math.floor(v); }, R = 9 + 16 * f(1), w = (0.16 + 0.10 * f(2)) * (f(3) > 0.5 ? 1 : -1), a = t * w + f(4) * 6.283;
  return out.set(-26 + 22 * (f(5) - 0.5) + Math.cos(a) * R, 13 + 9 * f(6) + 2.2 * Math.sin(t * 0.23 + i), -22 - 34 * (f(7) - 0.2) + Math.sin(a) * R * 0.75);
}
export const GULLS = 11;
/** Gulls: two bent wings and a body each, flapping in bursts between glides. */
export class Gulls {
  readonly mesh: Mesh;
  private at = new InstancedBufferAttribute(new Float32Array(GULLS * 4), 4);
  private p = new Vector3(); private q = new Vector3();
  constructor() {
    const v: number[] = [], w: number[] = [], id: number[] = [], add = (x: number, y: number, z: number, wing: number) => { v.push(x, y, z); w.push(wing); return w.length - 1; };
    // Body as a slim diamond, wings as three-panel blades; the last number is how far out the joint is.
    const n = add(0, 0.02, 0.24, 0), b = add(0, 0.05, -0.02, 0), u = add(0, -0.05, 0, 0), l = add(0.055, 0, 0, 0), k = add(-0.055, 0, 0, 0), tl = add(0.05, 0.01, -0.27, 0), tr = add(-0.05, 0.01, -0.27, 0);
    id.push(n, l, b, n, b, k, n, u, l, n, k, u, b, l, tl, b, tl, tr, b, tr, k, u, tl, l, u, k, tr, u, tr, tl);
    for (const s of [1, -1]) { const r = [[0.03, 0.09, -0.07], [0.28, 0.12, -0.05], [0.62, -0.02, -0.12], [0.66, -0.05, -0.09]].map(([x, f, t]) => [add(s * x!, 0.02, f!, x!), add(s * x!, 0.02, t!, x!)]); for (let i = 0; i < 3; i++) { const [a, c] = r[i]!, [d, e] = r[i + 1]!; id.push(a!, d!, c!, c!, d!, e!); } }
    const g = new InstancedBufferGeometry(); g.setIndex(id); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); g.setAttribute('aWing', new BufferAttribute(new Float32Array(w), 1)); g.setAttribute('aAt', this.at); g.instanceCount = GULLS;
    this.at.setUsage(35048); this.head.setUsage(35048); g.setAttribute('aHead', this.head);
    const m = new ShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, uniforms: U, vertexShader: /* glsl */ `
      uniform float uTime; in vec4 aAt; in vec2 aHead; in float aWing; out vec3 vWp; out float vT;
      void main(){ float s=aAt.w, beat=smoothstep(-.25,.35,sin(uTime*.7+s*9.)), f=sin(uTime*(8.+s*2.)+s*40.)*mix(.10,.62,beat)+.16; vec3 p=position; float b=max(0.,abs(aWing)-.05);
        p.y+=b*sin(f)-max(0.,b-.27)*.35*(1.+f); p.x*=1.-.12*abs(f)*step(.06,b); float r=aHead.y; p.xy=vec2(p.x*cos(r)-p.y*sin(r),p.x*sin(r)+p.y*cos(r)); p*=1.15;
        float c=cos(aHead.x), d=sin(aHead.x); vec3 w=aAt.xyz+vec3(c*p.x+d*p.z,p.y,-d*p.x+c*p.z); vWp=w; vT=abs(aWing); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: /* glsl */ `precision highp float; in vec3 vWp; in float vT; out vec4 o; uniform vec3 uSunCol; ${HAZE}
      void main(){ vec3 n=normalize(cross(dFdx(vWp),dFdy(vWp))); if(dot(n,cameraPosition-vWp)<0.) n=-n; float s=dot(n,uSunDir); vec3 c=mix(vec3(.62,.60,.56),vec3(.10),smoothstep(.55,.62,vT)); c*=uSunCol*.11*(max(s,0.)+.55*max(-s,0.))+hazeSky(vec3(0.,1.,0.))*.5; o=vec4(applyHaze(c,cameraPosition,vWp),1.); }` });
    this.mesh = new Mesh(g as BufferGeometry, m); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
  }
  private head = new InstancedBufferAttribute(new Float32Array(GULLS * 2), 2);
  update(t: number) {
    const { p, q } = this;
    for (let i = 0; i < GULLS; i++) { gullAt(i, t, p); gullAt(i, t + 0.3, q).sub(p); const h = Math.atan2(q.x, q.z), v = gullAt(i, t + 0.6, new Vector3()).sub(p).sub(q), side = (v.x * Math.cos(h) - v.z * Math.sin(h)); this.at.setXYZW(i, p.x, p.y, p.z, (i * 0.618) % 1); this.head.setXY(i, h, Math.max(-0.7, Math.min(0.7, -side * 0.55))); }
    this.at.needsUpdate = this.head.needsUpdate = true;
  }
}
