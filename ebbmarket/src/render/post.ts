import {
  DepthTexture, FloatType, GLSL3, HalfFloatType, LinearFilter, Matrix4, Mesh, NearestFilter, OrthographicCamera, PerspectiveCamera, PlaneGeometry, RGBAFormat,
  Scene, ShaderMaterial, UnsignedByteType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget, type IUniform,
} from 'three';
import { FULLSCREEN_VS, HAZE } from './glsl';
import { U } from './materials';
import { SHADOW_GLSL } from './shadows';
import type { Quality } from './quality';
import type { Mood } from './mood';

const RINGS_MAX = 6;
const COMMON = /* glsl */ `
precision highp float; in vec2 vUv; out vec4 o;
uniform highp sampler2D uDepth; uniform mat4 uInvVP; uniform vec3 uCam; uniform vec2 uRes; uniform vec2 uNF;
vec3 worldAt(vec2 uv, float d){ vec4 p=uInvVP*vec4(vec3(uv,d)*2.-1.,1.); return p.xyz/p.w; }
float linZ(float d){ float z=d*2.-1.; return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); }
float ign2(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
`;

/** Obscurance from depth alone, half resolution. Second channel carries linear depth for the blur. */
const AO_FS = /* glsl */ `${COMMON}
uniform float uProj; uniform int uSamples;
void main(){
  float d=texture(uDepth,vUv).r; if(d>=1.){ o=vec4(1.,1e4,0.,1.); return; }
  vec3 p=worldAt(vUv,d); float z=linZ(d); vec2 px=1./uRes;
  vec3 r=worldAt(vUv+vec2(px.x,0.),texture(uDepth,vUv+vec2(px.x,0.)).r)-p, l=p-worldAt(vUv-vec2(px.x,0.),texture(uDepth,vUv-vec2(px.x,0.)).r);
  vec3 t=worldAt(vUv+vec2(0.,px.y),texture(uDepth,vUv+vec2(0.,px.y)).r)-p, b=p-worldAt(vUv-vec2(0.,px.y),texture(uDepth,vUv-vec2(0.,px.y)).r);
  vec3 dx=dot(r,r)<dot(l,l)?r:l, dy=dot(t,t)<dot(b,b)?t:b; vec3 n=normalize(cross(dx,dy)); 
  float radius=.55, rp=min(uProj*radius/z,.16); float ph=ign2(gl_FragCoord.xy)*6.28318, s=0.;
  for(int i=0;i<uSamples;i++){
    float a=(float(i)+.5)/float(uSamples), an=a*6.28318*3.+ph; vec2 u=vUv+vec2(cos(an)*uRes.y/uRes.x,sin(an))*rp*a;
    vec3 v=worldAt(u,texture(uDepth,u).r)-p; float vv=dot(v,v), vn=dot(v,n);
    float f=max(radius*radius-vv,0.); s+=f*f*f*max(0.,(vn-.012-.0012*z)/(vv+.01));
  }
  float R=radius*radius; float ao=max(0.,1.-1.9*s*5./(R*R*R*float(uSamples))*radius);
  o=vec4(ao,z,0.,1.);
}`;

/** Sun shafts: march the view ray through the fixed sun shadow tile, adding light only where the sun reaches. */
const SHAFT_FS = /* glsl */ `${COMMON}
${HAZE}
${SHADOW_GLSL}
uniform sampler2D uMacro; uniform float uTime; uniform int uSteps; uniform vec2 uReach;
void main(){
  float d=texture(uDepth,vUv).r; vec3 p=worldAt(vUv,min(d,.99999)); vec3 v=p-uCam; float len=length(v); vec3 dir=v/len;
  float L=min(len,uReach.x); float st=L/float(uSteps); float j=ign2(gl_FragCoord.xy); float acc=0.;
  for(int i=0;i<uSteps;i++){
    // Shorter steps near the lens, where shafts are widest on screen.
    float a=(float(i)+j)/float(uSteps), t=L*a*a, w=2.*a*st; vec3 q=uCam+dir*t;
    vec3 s=(uShadowM[3]*vec4(q,1.)).xyz; vec2 e=abs(s.xy-.5); if(max(e.x,e.y)>.495) continue;
    float vis=shadowTap(3,s,vec2(0.));
    float n=texture(uMacro,q.xz*.045+vec2(uTime*.0045,q.y*.06)).r*.65+texture(uMacro,q.zy*.13+vec2(0.,-uTime*.006)).g*.5;
    float den=exp(-max(q.y,0.)/uReach.y)*(.25+1.5*n*n);
    acc+=vis*den*w*exp(-t*.034);
  }
  float c=dot(dir,uSunDir); float ph=.16+.95*pow(max(.5+.5*c,0.),5.)+1.1*pow(max(c,0.),24.);
  o=vec4(acc*ph,linZ(d),0.,1.);
}`;

const BLUR_FS = /* glsl */ `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec2 uDir;
void main(){ vec4 c=texture(uT,vUv); float s=c.r, w=1.;
  for(int i=1;i<=4;i++) for(int k=-1;k<=1;k+=2){ vec4 t=texture(uT,vUv+uDir*float(i*k)); float g=exp(-float(i*i)*.11)*max(0.,1.-abs(t.g-c.g)/(.06*c.g+.05)); s+=t.r*g; w+=g; }
  o=vec4(s/w,c.g,0.,1.); }`;

const COMBINE_FS = /* glsl */ `${COMMON}
uniform sampler2D uT, uAO, uShaft; uniform vec3 uShaftCol; uniform float uAOAmt, uTime; uniform mat4 uVP; uniform vec4 uRip[${RINGS_MAX}];
// Depth-aware upsample keeps half-resolution results from haloing around silhouettes.
float up(sampler2D t, float z){ vec2 r=vec2(textureSize(t,0)); vec2 p=vUv*r-.5, i=floor(p), f=fract(p); float s=0.,w=0.;
  for(int k=0;k<4;k++){ vec2 g=vec2(float(k&1),float(k>>1)); vec4 c=texture(t,(i+g+.5)/r); float b=mix(1.-f.x,f.x,g.x)*mix(1.-f.y,f.y,g.y)/(1e-3+abs(c.g-z)/z); s+=c.r*b; w+=b; } return s/max(w,1e-5); }
/** Standing water. The ground writes its wetness into alpha; the ray walks the depth buffer to find what it mirrors. */
vec3 puddle(vec3 c, float wet, float d){
  vec3 p=worldAt(vUv,d), v=normalize(p-uCam);
  vec2 w=p.xz; vec3 n=normalize(vec3(sin(w.x*11.+w.y*5.+uTime*.9)*.0035+sin(w.x*19.-w.y*13.-uTime*1.3)*.0015,1.,sin(w.y*9.-w.x*4.+uTime*.7)*.0035));
  // Rings spreading from her last few steps: xy where, z when, w how hard.
  for(int i=0;i<${RINGS_MAX};i++){ float a=uTime-uRip[i].z; if(a>2.2) continue; vec2 q=w-uRip[i].xy; float l=length(q), e=(l-a*.75)/.11; n.xz+=q/max(l,.02)*sin(e*3.14159)*exp(-e*e*.35)*.085*uRip[i].w*(1.-a/2.2)*smoothstep(1.6,.2,l); }
  n=normalize(n);
  vec3 r=reflect(v,n); r.y=max(r.y,.01); float t=.08, was=0.; vec2 hit=vec2(-1.);
  for(int i=0;i<30;i++){
    vec4 q=uVP*vec4(p+r*t,1.); if(q.w<=0.) break; vec2 u=q.xy/q.w*.5+.5; if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))) break;
    float s=linZ(texture(uDepth,u).r), gap=q.w-s;
    if(gap>0.&&gap<.35+t*.45){
      float a=was,b=t; for(int k=0;k<5;k++){ float m=(a+b)*.5; vec4 h=uVP*vec4(p+r*m,1.); vec2 hu=h.xy/h.w*.5+.5; if(h.w>linZ(texture(uDepth,hu).r)) b=m; else a=m; hit=hu; if(k==4&&abs(h.w-linZ(texture(uDepth,hu).r))>.12+t*.06) hit=vec2(-1.); }
      break;
    }
    was=t; t+=.10+t*.18;
  }
  if(hit.x<0.) return c;
  vec2 e=smoothstep(vec2(0.),vec2(.07),hit)*smoothstep(vec2(0.),vec2(.07),1.-hit);
  float f=.16+.84*pow(1.-max(dot(-v,n),0.),3.2);
  return mix(c,min(texture(uT,hit).rgb,vec3(12.))*.92,f*wet*e.x*e.y);
}
void main(){
  vec4 px=texture(uT,vUv); vec3 c=px.rgb; float zd=texture(uDepth,vUv).r, z=linZ(zd);
  float wet=clamp(1.-px.a,0.,1.); if(wet>.03) c=puddle(c,wet,zd);
  float ao=mix(1.,up(uAO,z),uAOAmt*exp(-z*.035));
  c*=mix(vec3(1.),vec3(ao*.96+.04,ao*.98+.02,ao),1.); c*=mix(vec3(1.10,1.03,.96),vec3(1.),ao);
  // The air between the lens and her is thinned a little, so that she stays the darkest thing nearby.
  c+=uShaftCol*up(uShaft,z)*mix(1.,.45,clamp(px.a-1.,0.,1.)*smoothstep(12.,4.,z));
  // A stray NaN would spread through the bloom chain as a black square.
  if(!(c.r+c.g+c.b<1e9)) c=vec3(.05);
  // Alpha above one marks people, who stay sharp while the world streaks past them.
  o=vec4(clamp(c,0.,60.),clamp(px.a,1.,2.));
}`;

const DOWN_FS = /* glsl */ `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uThr;
vec3 s(vec2 d){ return min(texture(uT,vUv+d*uPx).rgb,vec3(24.)); }
void main(){
  vec3 a=s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)); vec3 b=s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2));
  vec3 e=s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)); vec3 c=s(vec2(0));
  c=a*.125+b*.03125+e*.0625+c*.125;
  if(uThr>0.){ float l=max(c.r,max(c.g,c.b)); float k=max(0.,l-uThr); c*=k*k/(k+.6)/max(l,1e-4); }
  o=vec4(c,1.); }`;
const UP_FS = /* glsl */ `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT, uBase; uniform vec2 uPx; uniform float uMix;
void main(){ vec3 c=vec3(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ float w=(2.-abs(float(x)))*(2.-abs(float(y)))/16.; c+=w*texture(uT,vUv+vec2(x,y)*uPx).rgb; }
  o=vec4(mix(texture(uBase,vUv).rgb,c,uMix),1.); }`;

const MOTION_FS = /* glsl */ `${COMMON}
uniform sampler2D uT, uBloom; uniform mat4 uPrevVP; uniform float uBlur, uBloomAmt;
void main(){
  vec2 v=vec2(0.); 
  if(uBlur>.001){ vec3 p=worldAt(vUv,texture(uDepth,vUv).r); vec4 q=uPrevVP*vec4(p,1.); v=(vUv-(q.xy/q.w*.5+.5))*uBlur; float l=length(v); v*=min(1.,.045/max(l,1e-5)); }
  vec4 me=texture(uT,vUv); v*=1.-smoothstep(1.05,1.6,me.a);
  vec3 c=me.rgb+texture(uBloom,vUv).rgb*uBloomAmt;
  if(dot(v,v)>1e-7){ float j=ign2(gl_FragCoord.xy), n=1.; for(int i=0;i<9;i++){ vec2 u=vUv+v*((float(i)+j)/9.-.5); vec4 s=texture(uT,u); float k=1.-smoothstep(1.02,1.3,s.a); c+=(s.rgb+texture(uBloom,u).rgb*uBloomAmt)*k; n+=k; } c/=n; }
  o=vec4(c,1.);
}`;

/**
 * Light meter, one texel. Leans the exposure part of the way toward a key value, so shade opens up and glare
 * closes down, but a dark place still reads as darker than a bright one. The eye takes about a second to adjust.
 */
const METER_FS = /* glsl */ `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT, uPrev; uniform float uExposure, uRate, uKey;
void main(){
  float s=0.,w=0.;
  for(int j=0;j<16;j++) for(int i=0;i<28;i++){ vec2 u=(vec2(float(i),float(j))+.5)/vec2(28.,16.); vec2 q=u-vec2(.5,.42); float g=exp(-dot(q,q)*3.2);
    float l=dot(texture(uT,u).rgb,vec3(.3,.55,.15))*uExposure; s+=g*log2(clamp(l,.004,6.)); w+=g; }
  float want=clamp(exp2((log2(uKey)-s/w)*.5),.72,1.75);
  float was=texelFetch(uPrev,ivec2(0),0).r; o=vec4(was>0.?mix(was,want,uRate):want, exp2(s/w),0.,1.);
}`;

/** Filmic curve, then a grade that pulls each luminance toward the street palette. */
const GRADE_FS = /* glsl */ `precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uT, uMeter; uniform float uExposure, uTime, uGrain, uVignette; uniform vec2 uRes; uniform vec3 uShadow, uMid, uHigh; uniform float uGradeAmt; uniform vec3 uLift, uCeil, uHot;
vec3 film(vec3 x){ x=max(vec3(0.),x); const float A=.22,B=.30,C=.10,D=.20,E=.012,F=.30; vec3 c=((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F; const float W=9.; float w=((W*(A*W+C*B)+D*E)/(W*(A*W+B)+D*F))-E/F; return c/w; }
vec3 srgb(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,c)); }
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){
  vec3 c=texture(uT,vUv).rgb*uExposure*texelFetch(uMeter,ivec2(0),0).r;
  // Very bright colour drifts to white before the curve, as film does.
  float pk=max(c.r,max(c.g,c.b)); c=mix(c,vec3(dot(c,vec3(.3,.55,.15))),smoothstep(1.5,14.,pk)*.45);
  c=srgb(clamp(film(c),0.,1.));
  float l=dot(c,vec3(.2126,.7152,.0722));
  float ls=dot(uShadow,vec3(.2126,.7152,.0722)), lm=dot(uMid,vec3(.2126,.7152,.0722)), lh=dot(uHigh,vec3(.2126,.7152,.0722));
  vec3 ramp=l<lm?mix(uShadow*(l/ls),uMid*(l/lm),smoothstep(ls,lm,l)):mix(uMid*(l/lm),uHigh*(l/lh),smoothstep(lm,lh,l));
  float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
  c=mix(c,ramp,uGradeAmt*(1.-.35*smoothstep(.10,.35,sat)));
  // Lifted, warm blacks and a soft ceiling.
  c=mix(c,c*c*(3.-2.*c),.72);
  c=uLift+c*(1.-uLift);
  // Shoulder toward the palette's highlight colour, so bright haze stays peach; only the sun itself goes whiter.
  vec3 M=uCeil, K=M*.68; c=mix(c,K+(M-K)*(1.-exp(-(c-K)/(M-K))),step(K,c));
  c=mix(c,uHot,smoothstep(5.,22.,pk));
  vec2 q=(vUv-.5)*vec2(uRes.x/uRes.y*.72,1.); c*=1.-uVignette*smoothstep(.28,.95,length(q)*1.25);
  float g=h(gl_FragCoord.xy+fract(uTime)*vec2(317.,191.))+h(gl_FragCoord.xy*1.31+fract(uTime*1.7)*vec2(97.,53.))-1.;
  c+=g*uGrain*(.45+.40*(1.-abs(l*2.-1.)))*.5;
  o=vec4(clamp(c,0.,1.),dot(c,vec3(.299,.587,.114)));
}`;

const AA_FS = /* glsl */ `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uSharp;
float L(vec2 d){ return texture(uT,vUv+d*uPx).a; }
void main(){
  vec4 m=texture(uT,vUv); float n=L(vec2(0,1)),s=L(vec2(0,-1)),e=L(vec2(1,0)),w=L(vec2(-1,0));
  float hi=max(m.a,max(max(n,s),max(e,w))), lo=min(m.a,min(min(n,s),min(e,w))), r=hi-lo;
  vec3 c=m.rgb;
  if(r>max(.075,hi*.15)){
    float ne=L(vec2(1,1)),nw=L(vec2(-1,1)),se=L(vec2(1,-1)),sw=L(vec2(-1,-1));
    float eh=abs(n+s-2.*m.a)*2.+abs(ne+se-2.*e)+abs(nw+sw-2.*w), ev=abs(e+w-2.*m.a)*2.+abs(ne+nw-2.*n)+abs(se+sw-2.*s);
    bool hz=eh>=ev; float a=hz?s:w, b=hz?n:e; float ga=abs(a-m.a), gb=abs(b-m.a); float sg=ga>=gb?-1.:1.; vec2 step1=hz?vec2(uPx.x,0.):vec2(0.,uPx.y); vec2 off=(hz?vec2(0.,uPx.y):vec2(uPx.x,0.))*sg;
    float avg=.5*((ga>=gb?a:b)+m.a), g=.25*max(ga,gb); vec2 p=vUv+off*.5; vec2 p1=p,p2=p; float d1=0.,d2=0.; bool f1=false,f2=false; float k1=0.,k2=0.;
    for(int i=0;i<9;i++){ float q=i<4?1.:2.; if(!f1){ p1-=step1*q; k1+=q; d1=texture(uT,p1).a-avg; f1=abs(d1)>=g; } if(!f2){ p2+=step1*q; k2+=q; d2=texture(uT,p2).a-avg; f2=abs(d2)>=g; } if(f1&&f2) break; }
    float mn=min(k1,k2); bool ok=((k1<k2?d1:d2)<0.)!=(m.a-avg<0.); float edge=ok?.5-mn/(k1+k2):0.;
    float sub=clamp(abs((2.*(n+s+e+w)+ne+nw+se+sw)/12.-m.a)/r,0.,1.); sub=sub*sub*(3.-2.*sub); sub=sub*sub*.6;
    c=texture(uT,vUv+off*max(edge,sub)).rgb;
  } else if(uSharp>0.){ vec3 b=(texture(uT,vUv+vec2(uPx.x,0.)).rgb+texture(uT,vUv-vec2(uPx.x,0.)).rgb+texture(uT,vUv+vec2(0.,uPx.y)).rgb+texture(uT,vUv-vec2(0.,uPx.y)).rgb)*.25; c+=clamp(c-b,-.06,.06)*uSharp; }
  o=vec4(c,1.); }`;

const srgbVec = (hex: string) => new Vector3(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]);

export class Post {
  exposure = 0.62;
  motionBlur = 1;
  /** Where standing water was last disturbed. */
  readonly ripples = Array.from({ length: RINGS_MAX }, () => new Vector4(0, 0, -99, 0));
  private rip = 0;
  ripple(x: number, z: number, t: number, k: number) { this.ripples[this.rip]!.set(x, z, t, k); this.rip = (this.rip + 1) % RINGS_MAX; }
  /** Cost of the visible picture alone, without shadows and full-screen passes. */
  viewTriangles = 0;
  viewCalls = 0;
  aoAmount = 0.85;
  private quad = new Mesh(new PlaneGeometry(2, 2));
  private scene = new Scene();
  private cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private hdr!: WebGLRenderTarget;
  private lit!: WebGLRenderTarget;
  private blurred!: WebGLRenderTarget;
  private ldr!: WebGLRenderTarget;
  private ao!: [WebGLRenderTarget, WebGLRenderTarget];
  private shaft!: [WebGLRenderTarget, WebGLRenderTarget];
  private mips: WebGLRenderTarget[] = [];
  private meter = [0, 1].map(() => new WebGLRenderTarget(1, 1, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, minFilter: NearestFilter, magFilter: NearestFilter })) as [WebGLRenderTarget, WebGLRenderTarget];
  private ups: WebGLRenderTarget[] = [];
  private prevVP = new Matrix4();
  private vp = new Matrix4();
  private invVP = new Matrix4();
  private mats: Record<string, ShaderMaterial> = {};
  private blur = 0;

  constructor(private renderer: WebGLRenderer, private quality: Quality) {
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
    const view = { uDepth: { value: null }, uInvVP: { value: this.invVP }, uCam: { value: new Vector3() }, uRes: { value: new Vector2() }, uNF: { value: new Vector2() } };
    const make = (name: string, fs: string, uniforms: Record<string, IUniform>) => {
      this.mats[name] = new ShaderMaterial({ glslVersion: GLSL3, vertexShader: FULLSCREEN_VS, fragmentShader: fs, depthTest: false, depthWrite: false, uniforms });
    };
    make('ao', AO_FS, { ...view, uRes: { value: new Vector2() }, uProj: { value: 1 }, uSamples: { value: 12 } });
    make('shaft', SHAFT_FS, { ...view, ...U, uSteps: { value: 18 }, uReach: { value: new Vector2(46, 5.5) } });
    make('blur', BLUR_FS, { uT: { value: null }, uDir: { value: new Vector2() } });
    make('combine', COMBINE_FS, { ...view, uT: { value: null }, uAO: { value: null }, uShaft: { value: null }, uShaftCol: { value: new Vector3(1.0, 0.6, 0.31).multiplyScalar(0.10) }, uAOAmt: { value: 1 }, uVP: { value: this.vp }, uTime: U.uTime, uRip: { value: this.ripples } });
    make('down', DOWN_FS, { uT: { value: null }, uPx: { value: new Vector2() }, uThr: { value: 0 } });
    make('up', UP_FS, { uT: { value: null }, uBase: { value: null }, uPx: { value: new Vector2() }, uMix: { value: 0.6 } });
    make('motion', MOTION_FS, { ...view, uT: { value: null }, uBloom: { value: null }, uPrevVP: { value: this.prevVP }, uBlur: { value: 0 }, uBloomAmt: { value: 0.35 } });
    make('meter', METER_FS, { uT: { value: null }, uPrev: { value: null }, uExposure: { value: 1 }, uRate: { value: 1 }, uKey: { value: 0.19 } });
    make('grade', GRADE_FS, { uT: { value: null }, uMeter: { value: null }, uExposure: { value: 1 }, uTime: U.uTime, uGrain: { value: 0.06 }, uVignette: { value: 0.3 }, uRes: { value: new Vector2() }, uShadow: { value: srgbVec('#1A1310') }, uMid: { value: srgbVec('#6B5140') }, uHigh: { value: srgbVec('#D8BC98') }, uGradeAmt: { value: 0.26 }, uLift: { value: new Vector3(0.050, 0.037, 0.030) }, uCeil: { value: new Vector3(0.875, 0.755, 0.610) }, uHot: { value: new Vector3(0.985, 0.90, 0.76) } });
    make('aa', AA_FS, { uT: { value: null }, uPx: { value: new Vector2() }, uSharp: { value: 0.25 } });
  }

  /** Colours of the place she is in. */
  mood(m: Mood) {
    const g = this.mats.grade!.uniforms, s = this.mats.shaft!.uniforms;
    g.uShadow!.value = srgbVec(m.shadow); g.uMid!.value = srgbVec(m.middle); g.uHigh!.value = srgbVec(m.high); g.uLift!.value = m.lift; g.uCeil!.value = m.ceiling; g.uHot!.value = m.hot; g.uGradeAmt!.value = m.grade; g.uVignette!.value = m.vignette;
    s.uReach!.value = m.reach; this.mats.combine!.uniforms.uShaftCol!.value = m.shaft; this.mats.meter!.uniforms.uKey!.value = m.key;
  }
  setQuality(q: Quality) {
    this.quality = q;
  }

  setSize(w: number, h: number) {
    this.dispose();
    const rt = (x: number, y: number, o = {}) => new WebGLRenderTarget(Math.max(1, x | 0), Math.max(1, y | 0), { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, ...o });
    const depth = new DepthTexture(w | 0, h | 0, FloatType);
    depth.minFilter = depth.magFilter = NearestFilter;
    this.hdr = rt(w, h, { depthBuffer: true, depthTexture: depth, samples: this.quality.msaa });
    this.lit = rt(w, h);
    this.blurred = rt(w, h);
    this.ldr = rt(w, h, { type: UnsignedByteType });
    const half = () => [rt(w / 2, h / 2), rt(w / 2, h / 2)] as [WebGLRenderTarget, WebGLRenderTarget];
    this.ao = half();
    this.shaft = half();
    let x = w / 2, y = h / 2;
    for (let i = 0; i < 6 && Math.min(x, y) > 8; i++, x /= 2, y /= 2) {
      this.mips.push(rt(x, y));
      this.ups.push(rt(x, y));
    }
  }

  private dispose() {
    for (const t of [this.hdr, this.lit, this.blurred, this.ldr, ...(this.ao ?? []), ...(this.shaft ?? []), ...this.mips, ...this.ups]) t?.dispose();
    this.hdr?.depthTexture?.dispose();
    this.mips = [];
    this.ups = [];
  }

  private pass(name: string, to: WebGLRenderTarget | null, set: Record<string, unknown> = {}) {
    const m = this.mats[name]!;
    for (const k in set) m.uniforms[k]!.value = set[k];
    this.quad.material = m;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.scene, this.cam);
  }

  render(scene: Scene, cam: PerspectiveCamera, dt: number, speed: number, cut = false) {
    const r = this.renderer, { width: w, height: h } = this.hdr;
    cam.updateMatrixWorld();
    r.setRenderTarget(this.hdr);
    const before = r.info.render.triangles, calls = r.info.render.calls;
    r.render(scene, cam);
    this.viewTriangles = r.info.render.triangles - before;
    this.viewCalls = r.info.render.calls - calls;

    this.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.invVP.copy(this.vp).invert();
    const v = this.mats.ao!.uniforms;
    v.uDepth!.value = this.hdr.depthTexture;
    (v.uCam!.value as Vector3).copy(cam.position);
    (v.uNF!.value as Vector2).set(cam.near, cam.far);
    for (const m of ['shaft', 'combine', 'motion']) {
      const u = this.mats[m]!.uniforms;
      u.uDepth!.value = this.hdr.depthTexture;
      (u.uRes!.value as Vector2).set(w, h);
    }
    const hw = this.ao[0].width, hh = this.ao[0].height;
    const smooth = (p: [WebGLRenderTarget, WebGLRenderTarget], reach: number) => {
      const d = this.mats.blur!.uniforms.uDir!.value as Vector2;
      d.set(reach / hw, 0);
      this.pass('blur', p[1], { uT: p[0].texture });
      d.set(0, reach / hh);
      this.pass('blur', p[0], { uT: p[1].texture });
    };
    (v.uRes!.value as Vector2).set(hw, hh);
    this.pass('ao', this.ao[0], { uProj: 0.5 / Math.tan((cam.fov * Math.PI) / 360), uSamples: this.quality.aoSamples });
    smooth(this.ao, 1);
    this.pass('shaft', this.shaft[0], { uSteps: this.quality.shaftSteps });
    smooth(this.shaft, 1.5);
    this.pass('combine', this.lit, { uT: this.hdr.texture, uAO: this.ao[0].texture, uShaft: this.shaft[0].texture, uAOAmt: this.aoAmount });

    let src = this.lit;
    this.mips.forEach((m, i) => {
      (this.mats.down!.uniforms.uPx!.value as Vector2).set(1 / src.width, 1 / src.height);
      this.pass('down', m, { uT: src.texture, uThr: i ? 0 : 2.1 });
      src = m;
    });
    for (let i = this.mips.length - 2; i >= 0; i--) {
      (this.mats.up!.uniforms.uPx!.value as Vector2).set(1 / src.width, 1 / src.height);
      this.pass('up', this.ups[i]!, { uT: src.texture, uBase: this.mips[i]!.texture, uMix: 0.62 });
      src = this.ups[i]!;
    }

    // Blur is for speed: nothing below a brisk run, a 1/48 s shutter at full pace.
    const want = this.motionBlur * Math.min(1, Math.max(0, (speed - 3) / 6));
    this.blur += (want - this.blur) * Math.min(1, dt * 8);
    this.pass('motion', this.blurred, { uT: this.lit.texture, uBloom: src.texture, uBlur: this.blur * Math.min(2, 1 / 48 / Math.max(dt, 1e-3)) });
    this.prevVP.copy(this.vp);

    (this.mats.grade!.uniforms.uRes!.value as Vector2).set(w, h);
    // The coarse end of the chain is thresholded for bloom, so the meter reads the lit image itself.
    this.pass('meter', this.meter[1], { uT: this.lit.texture, uPrev: this.meter[0].texture, uExposure: this.exposure, uRate: cut ? 1 : 1 - Math.exp(-dt * 3) });
    this.meter.reverse();
    this.pass('grade', this.ldr, { uT: this.blurred.texture, uMeter: this.meter[0].texture, uExposure: this.exposure });
    (this.mats.aa!.uniforms.uPx!.value as Vector2).set(1 / w, 1 / h);
    this.pass('aa', null, { uT: this.ldr.texture });
  }
}
