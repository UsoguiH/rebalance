import {
  Color, Data3DTexture, DoubleSide, FrontSide, Matrix4, MeshBasicMaterial, MeshStandardMaterial, ShaderChunk, Texture, Vector2, Vector3, Vector4,
  type IUniform, type WebGLProgramParametersWithUniforms,
} from 'three';
import { HAZE } from './glsl';
import { L, TILE_METRES } from './layers';
import { SUN_COLOR, SUN_DIR, SUN_INTENSITY } from './palette';
import { SHADOW_GLSL } from './shadows';

/** Uniforms shared by every world shader. Changing one here changes the whole image. */
export const U = {
  uTime: { value: 0 },
  uSunDir: { value: SUN_DIR },
  uSunCol: { value: new Vector3(SUN_COLOR.r, SUN_COLOR.g, SUN_COLOR.b).multiplyScalar(SUN_INTENSITY) },
  uHaze: { value: new Vector4(0.0092, 13, 0.0008, 0.85) },
  uHazeWarm: { value: new Color(1.42, 0.86, 0.47) },
  uHazeMid: { value: new Color(0.86, 0.60, 0.41) },
  uHazeCool: { value: new Color(0.275, 0.275, 0.27) },
  uBounce: { value: new Color(2.3, 1.45, 0.82) },
  uAlb: { value: null as Texture | null },
  uNrm: { value: null as Texture | null },
  uMacro: { value: null as Texture | null },
  uSigns: { value: null as Texture | null },
  uShadow: { value: null as Texture | null },
  uShadowM: { value: [new Matrix4(), new Matrix4(), new Matrix4(), new Matrix4()] },
  uShadowTexel: { value: new Vector4(1, 1, 1, 1) },
  uShadowPx: { value: 1 / 4096 },
  uShadowTaps: { value: 8 },
  uFade: { value: 1 },
  /** Her two boots and her body, then the same for whatever she is fighting, each with the radius it darkens. */
  uNear: { value: [0.2, 0.2, 0.6, 0.2, 0.2, 0.6, 0.6, 0.6, 0.6].map((r) => new Vector4(0, -99, 0, r)) },
  /** Least and most sky light a surface can get. */
  uAmb: { value: new Vector2(0.09, 1.45) },
  /** The bath hall: middle (x, z), water level, high-tide mark. */
  uRoom: { value: new Vector4(0, 0, -99, 0) },
  /** Which mosaic lies on the floor: 0 rings, 1 a field with a border (half width, half length), 2 bare flags, 3 a band between two radii. */
  uFloor: { value: new Vector4(0, 0, 0, 0) },
  /** Lamps that have gone out: where, and how dark. */
  uOut: { value: Array.from({ length: 8 }, () => new Vector4(0, -99, 0, 0)) },
  uRim: { value: 1 },
  /** One row per person: bones, dyes, lag. */
  uPose: { value: null as Texture | null },
  uVol: { value: null as Data3DTexture | null },
  uVolMin: { value: new Vector3() },
  uVolInv: { value: new Vector3(1, 1, 1) },
} satisfies Record<string, IUniform>;

const WIND = /* glsl */ `
uniform float uTime;
// Pushes cloth along its normal; returns the offset and tilts the normal to match.
vec3 windOffset(vec3 p, inout vec3 n, float w){
  float gust=.55+.45*sin(uTime*.43+p.z*.11+p.x*.07)*sin(uTime*.19+1.3);
  vec3 k1=vec3(1.7,1.1,1.5), k2=vec3(3.1,2.6,-3.4);
  float p1=dot(p,k1)+uTime*1.9, p2=dot(p,k2)+uTime*3.3, a=w*gust;
  float d=.62*sin(p1)+.26*sin(p2);
  n=normalize(n-a*.11*(.62*cos(p1)*k1+.26*cos(p2)*k2));
  return n*a*.10*d+vec3(.05,0.,.09)*a*(.6+.4*sin(uTime*.9+p.z*.4));
}
`;

/** Bends a body or anything it holds: bones come from one row of a texture, so a whole crowd is a single draw. */
export const CROWD_GLSL = /* glsl */ `
attribute vec4 skinIndex; attribute vec4 skinWeight; uniform highp sampler2D uPose;
flat varying float vFade; flat varying float vSeed;
int who; vec3 bodyBend(vec3 p, inout vec3 n, float loose, float time){
  who=int(getIndirectIndex(gl_DrawID)); vec4 a=vec4(0.), b=vec4(0.), c=vec4(0.);
  for(int i=0;i<4;i++){ float w=skinWeight[i]; if(w<=0.) continue; int k=int(skinIndex[i])*3; a+=w*texelFetch(uPose,ivec2(k,who),0); b+=w*texelFetch(uPose,ivec2(k+1,who),0); c+=w*texelFetch(uPose,ivec2(k+2,who),0); }
  vec4 q=vec4(p,1.); vec3 o=vec3(dot(a,q),dot(b,q),dot(c,q)); n=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n)));
  if(loose>0.){ vec2 lag=vec2(texelFetch(uPose,ivec2(80,who),0).a,texelFetch(uPose,ivec2(81,who),0).a); float t=time*2.3+p.x*7.+float(who)*1.7; o.xz+=lag*loose; o+=n*loose*.012*(sin(t)+.6*sin(t*1.7+p.z*9.)); }
  return o;
}`;

const VERT_PARS = /* glsl */ `
attribute vec4 aCol;   // tint (0.5 = neutral), baked occlusion
attribute vec4 aMat;   // layer, second layer, blend, emissive
attribute vec2 aExt;   // edge wear, wind weight
attribute vec2 uvm;    // metres
#ifdef USE_INSTANCING
attribute vec4 iTint;
#endif
flat varying vec2 vLay;
varying vec4 vTint; varying vec3 vMix; varying vec2 vUvM; varying vec3 vWp;
#ifdef ACTOR
varying vec3 vRest;
#endif
#ifdef REST
attribute vec3 aRest;
#endif
${WIND}
`;

const VERT_MAIN = /* glsl */ `
vLay=aMat.xy; vMix=vec3(aMat.z/255.,aMat.w/255.,aExt.x); vTint=vec4(aCol.rgb*2.,aCol.a); vUvM=uvm;
vec4 ebWp=vec4(transformed,1.);
#ifdef USE_INSTANCING
  ebWp=instanceMatrix*ebWp; vTint.rgb*=iTint.rgb; vUvM+=iTint.a*vec2(7.31,3.17)*step(aMat.y,30.5);
#endif
vWp=(modelMatrix*ebWp).xyz;
#ifdef REST
  vRest=aRest;
#elif defined(ACTOR)
  vRest=position;
#endif
#ifdef CROWD
  // Colours, wear and dissolve belong to the person, not to the cut of the clothes.
  if(aMat.y>.5) vTint.rgb*=texelFetch(uPose,ivec2(77+int(aMat.y+.5),who),0).rgb;
  vFade=texelFetch(uPose,ivec2(78,who),0).a; vSeed=texelFetch(uPose,ivec2(79,who),0).a; vRest.xz+=vSeed*vec2(7.3,3.1);
#endif
`;

/** What every shader needs to sit in the same air: light volume, haze and sun shadow. */
export const FRAG_AIR = /* glsl */ `
uniform highp sampler3D uVol; uniform vec3 uVolMin; uniform vec3 uVolInv; uniform vec3 uBounce; uniform float uTime;
${HAZE}
${SHADOW_GLSL}
vec4 ambientVolume(vec3 p){
  vec3 q=(p-uVolMin)*uVolInv; vec3 e=abs(q-.5); float inside=1.-smoothstep(.44,.5,max(e.x,max(e.y,e.z)));
  return mix(vec4(1.,.35,1.,1.),texture(uVol,q),inside);
}
mat3 surfaceFrame(vec3 p, vec3 n, vec2 uv){
  vec3 dp1=dFdx(p), dp2=dFdy(p); vec2 d1=dFdx(uv), d2=dFdy(uv);
  vec3 a=cross(dp2,n), b=cross(n,dp1); vec3 t=a*d1.x+b*d2.x, s=a*d1.y+b*d2.y;
  float m=max(dot(t,t),dot(s,s)); float k=m==0.?0.:inversesqrt(m); return mat3(t*k,s*k,n);
}
`;

/**
 * The floor of the hall, worked out tile by tile: rings of hand-cut mosaic round a compass star, scallops under the
 * water and worn flags by the walls. The same rings are baked onto the back of the thing that lies hidden among them.
 */
export const RINGS = /* glsl */ `
// Colour of a mosaic piece in ring k, and what is left of it. Metres from the middle, angle.
vec3 stoneOf(int c){ return c==0?vec3(.44,.40,.32):c==1?vec3(.045,.115,.125):c==2?vec3(.36,.105,.055):c==3?vec3(.17,.235,.225):vec3(.33,.225,.10); }
int ringCol(float r, float a){
  if(r<.55) return 0; if(r<1.22){ float s=abs(fract(a/6.28318*12.)-.5)*2., t=abs(fract(a/6.28318*12.+.5)-.5)*2.; return r<mix(.70,1.21,s*s)?(fract(a/6.28318*12.)<.5?1:3):r<mix(.60,.96,t*t)?2:0; }
  if(r<1.28) return 1; if(r<1.34) return 4; if(r<1.64){ float w=sin(a*18.+(r-1.49)*15.); return w>.2?1:w>-.15?3:0; }
  if(r<1.70) return 1; if(r<1.79) return 2; if(r<1.86) return 0; if(r<1.95) return 1;
  float q=r/.31, k=floor(q), n=floor(6.28318*(k+.5)*.31/.36), u=a/6.28318*n+.5*mod(k,2.); vec2 f=vec2(fract(u)-.5,fract(q)); float d=length(vec2(f.x*1.12,f.y)); return d>.94?0:d>.72?1:d>.50?3:d>.36?0:(mod(k+floor(u),3.)<.5?2:3);
}
// A field of scallops inside a border of running wave. p from the middle, d to the edge, s along it.
int fieldCol(vec2 p, float d, float s){
  if(d<.06) return 1; if(d<.12) return 2; if(d<.18) return 0; if(d<.48){ float w=sin(s*9.+(d-.33)*15.); return w>.2?1:w>-.15?3:0; } if(d<.54) return 1; if(d<.60) return 4;
  float q=p.y/.31, k=floor(q), u=p.x/.36+.5*mod(k,2.); vec2 f=vec2(fract(u)-.5,fract(q)); float e=length(vec2(f.x*1.12,f.y)); return e>.94?0:e>.72?1:e>.50?3:e>.36?0:(mod(k+floor(u),3.)<.5?2:3);
}`;

const FRAG_PARS = /* glsl */ `
#define SIGN 31
flat varying vec2 vLay;
varying vec4 vTint; varying vec3 vMix; varying vec2 vUvM; varying vec3 vWp;
// Wear is painted in the space the object was made in: people carry their stains with them.
#ifdef ACTOR
varying vec3 vRest;
#ifdef CROWD
flat varying float vFade; flat varying float vSeed;
#define uFade vFade
#else
uniform float uFade;
#endif
#define SP vRest
#else
#define SP vWp
#endif
uniform vec4 uNear[9]; uniform vec4 uOut[8]; uniform float uRim; uniform vec2 uAmb;
#ifdef BATH
#define NEAR 9
uniform vec4 uRoom, uFloor; uniform vec3 uSunCol; float caus=0.;
float hs(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
${RINGS}
#else
#define NEAR 3
#endif
uniform highp sampler2DArray uAlb;
uniform highp sampler2DArray uNrm; uniform sampler2D uMacro; uniform sampler2D uSigns;
const float TILE[${TILE_METRES.length}]=float[${TILE_METRES.length}](${TILE_METRES.map((t) => t.toFixed(2)).join(',')});
${FRAG_AIR}
`;

const MOSAIC = /* glsl */ `
  vec2 fq=vWp.xz-uRoom.xy; float rad=length(fq), fa=atan(fq.y,fq.x)+3.14159265; alb=vec4(.2,.2,.2,0.); nr=vec4(.5,.5,.6,1.);
  float WID=.0306, inner, px=max(length(dFdx(fq)),length(dFdy(fq))), fine=1.-smoothstep(.010,.034,px); vec2 mf, tid; int kc;
  if(uFloor.x<.5){ inner=step(rad,5.02); float rk=floor(rad/WID), cnt=max(5.,floor((rk+.5)*6.2)), off=hs(vec2(rk,5.)), uu=(fa/6.28318+off)*cnt, ci=floor(uu); mf=vec2(fract(rad/WID),fract(uu)); tid=vec2(rk,mod(ci,cnt)); float ta=(ci+.5)/cnt*6.28318-off*6.28318, tr=(rk+.5)*WID; kc=ringCol(mix(rad,tr,fine),mix(fa,ta,fine)); }
  else { float rk=floor(fq.y/WID), off=hs(vec2(rk,5.)), uu=fq.x/WID+off, ci=floor(uu); mf=vec2(fract(fq.y/WID),fract(uu)); tid=vec2(rk,ci); vec2 c=mix(fq,vec2(ci+.5-off,rk+.5)*WID,fine); float cr=length(c); vec2 e=uFloor.yz-abs(c); bool rd=uFloor.x>2.5; float d=rd?min(cr-uFloor.y,uFloor.z-cr):min(e.x,e.y); inner=uFloor.x>1.5&&!rd?0.:step(0.,d); kc=fieldCol(c,d,rd?atan(c.y,c.x)*cr:e.x<e.y?c.y:c.x); rad=3.; }
  float h1=hs(tid+3.), h2=hs(tid+31.7), h3=hs(tid+77.1);
  float e=min(min(mf.x,1.-mf.x),min(mf.y,1.-mf.y))*WID; float seamT=(1.-smoothstep(.0009,.0026,e+(h2-.5)*.0008));
  vec3 st=stoneOf(kc)*mix(1.,.66+.68*h1,fine); if(h3>.93) st=mix(st,vec3(.30,.27,.20),.6*fine);
  vec4 bedA=texture(uAlb,vec3(vUvM/2.4,7.)), bedN=texture(uNrm,vec3(vUvM/2.4,7.));
  float lost=smoothstep(.60,.66,m2.r*.62+m1.g*.30+.16*(h2-.5)*fine+.10*smoothstep(1.7,4.6,rad)-.06*smoothstep(1.7,.4,rad)), crackF=smoothstep(.014,.004,abs(texture(uMacro,fq*.07+.2).r-.5))*step(.5,texture(uMacro,fq*.05).g);
  vec3 mort=vec3(.155,.142,.118)*(.7+.6*m2.b);
  alb.rgb=mix(st,mort,max(seamT*.8*fine+.16*(1.-fine),lost)); alb.rgb*=1.-.6*crackF; nr.b=mix(.26+.22*h2,.90,max(seamT*fine,lost)); nr.a=1.-.35*seamT*fine-.25*lost*seamT;
  nr.xy=vec2(.5)+(vec2(h1,h2)-.5)*.13*fine*(1.-lost)+(vec2(m2.r,m2.g)-.5)*.35*lost;
  // Worn flags round the edge, with a gutter between.
  vec2 fg=vUvM/vec2(.78,.52); fg.x+=.5*mod(floor(fg.y),2.); vec2 ff=fract(fg), fe=min(ff,1.-ff)*vec2(.78,.52); float fj=1.-smoothstep(.006,.020,min(fe.x,fe.y)+(m2.r-.5)*.012), fh=hs(floor(fg));
  vec4 flag=vec4(bedA.rgb*vec3(.92,.98,.92)*(.68+.42*fh)*(1.-.7*fj),0.); float outer=1.-inner; alb=mix(alb,flag,outer); nr=mix(nr,vec4(bedN.xy,mix(bedN.b*.62,.95,fj),bedN.a*(1.-.5*fj)),outer);
  float slimeF=smoothstep(.50,.70,m2.g*.55+m1.b*.45+.22*fj*outer+.12*lost)*smoothstep(.5,1.6,rad); alb.rgb=mix(alb.rgb,vec3(.040,.056,.022)*(.6+.8*m2.b),slimeF*.66);
  // Standing water. Depth comes from the shape of the floor, a little less over proud tiles.
  float deep=uRoom.z-vWp.y-(1.-lost)*.004*(1.-seamT)-(m2.r-.5)*.014; wet=smoothstep(.000,.009,deep); float moist=smoothstep(-.055,.0,deep);
  alb.rgb*=mix(1.,.62,moist); nr.b=mix(nr.b,min(nr.b,.30),moist*.8);
  vec2 sh=normalize(cameraPosition-vWp).xz*deep*.6; float c1=texture(uMacro,(fq+sh)*.36+vec2(uTime*.017,uTime*.011)).r, c2=texture(uMacro,(fq+sh)*.47+vec2(-uTime*.014,uTime*.018)+.4).g; caus=wet*(pow(1.-min(1.,abs(c1-c2)*6.),5.)*2.4-.25);
  alb.rgb*=mix(vec3(1.),exp(-max(deep,0.)*vec3(13.,5.5,6.5)),wet); alb.rgb+=wet*vec3(.004,.011,.010)*smoothstep(.0,.08,deep);
  nr.b=mix(nr.b,.045,wet); nr.xy=mix(nr.xy,vec2(.5),wet*.985); nr.a=mix(nr.a,1.,wet); vTintOff
`.replace('vTintOff', '');

/** Samples the layer pair, then ages the surface: macro tone, streaks, grime, dust, worn edges. */
const FRAG_SURFACE = /* glsl */ `
int ly=int(vLay.x+.5), ly2=int(vLay.y+.5);
vec3 gN=inverseTransformDirection(normalize(vNormal),viewMatrix);
#ifdef DOUBLE_SIDED
  gN*=gl_FrontFacing?1.:-1.;
#endif
#ifdef ACTOR
  // A body too close to the lens dissolves instead of filling the screen.
  if(uFade<1.&&ign(gl_FragCoord.xy)>=uFade) discard;
  vec2 mp=vec2(SP.x+SP.z,SP.y)*3.;
#else
  vec2 mp=abs(gN.y)>.6?vWp.xz:vec2(vWp.x+vWp.z,vWp.y);
#endif
vec4 m1=texture(uMacro,mp*.057), m2=texture(uMacro,mp*.41+.37);
float seam=0., wet=0.;
#if defined(MOSAIC)
  vec4 alb, nr;
  MOSAIC_SURFACE
#elif defined(GROUND)
  vec2 gA=vUvM, gB=mat2(.82,.57,-.57,.82)*vUvM;
  float sw=smoothstep(.40,.60,m2.r);
  vec4 alb=mix(texture(uAlb,vec3(gA/2.7,8.)),texture(uAlb,vec3(gB/3.9+.3,8.)),sw);
  vec4 nr=mix(texture(uNrm,vec3(gA/2.7,8.)),texture(uNrm,vec3(gB/3.9+.3,8.)),sw);
  vec4 cA=texture(uAlb,vec3(gA/2.2,9.)), cN=texture(uNrm,vec3(gA/2.2,9.));
  float cover=clamp(vMix.x*1.25+(m1.g-.5)*.9+(m2.g-.5)*.55,0.,1.);
  float cob=smoothstep(.0,.22,cover-(1.-cN.a)*.95-.20);
  alb=mix(alb,cA,cob); nr=mix(nr,cN,cob);
  // Damp: vMix.z holds the low spots painted in by the street mesh.
  float damp=vMix.z*1.25+(m2.r-.5)*.55+(m1.b-.5)*.2-cob*cN.a*.18;
  wet=smoothstep(.62,.74,damp); float moist=smoothstep(.22,.62,damp);
  alb.rgb*=mix(1.,.50,moist); alb.rgb=mix(alb.rgb,vec3(.045,.032,.022),wet*.72);
  nr.b=mix(mix(nr.b,.52,moist*.65),.045,wet); nr.xy=mix(nr.xy,vec2(.5),wet*.97); nr.a=mix(nr.a,1.,wet);
  alb.a=0.;
#else
  vec4 alb=texture(uAlb,vec3(ly2==SIGN?vUvM*7.:vUvM/TILE[ly],float(ly)));
  vec4 nr=texture(uNrm,vec3(ly2==SIGN?vUvM*7.:vUvM/TILE[ly],float(ly)));
#ifdef CROWD
  // Skin and hair take no weave: smooth, a little uneven in tone.
  bool flesh=ly2==6||ly2==7; if(flesh){ alb=vec4(vec3(.36),0.); nr=vec4(.5,.5,ly2==6?.56:.80,1.); }
#endif
  if(ly==18){
    // Tidal mud: two rotated scales, with broad wet channels that catch the sun.
    vec2 g2=mat2(.70,.71,-.71,.70)*vUvM/11.7; vec4 bA=texture(uAlb,vec3(g2,18.)), bN=texture(uNrm,vec3(g2,18.));
    float k=smoothstep(.35,.65,texture(uMacro,vWp.xz*.021).r); alb=mix(alb,bA,k); nr=mix(nr,bN,k);
    float ch=texture(uMacro,vWp.xz*.0031+.13).r*.65+texture(uMacro,vWp.xz*.0127).r*.35; wet=smoothstep(.50,.42,ch);
    alb.rgb*=mix(1.1,.36,wet); nr.b=mix(nr.b,.13,wet); nr.xy=mix(nr.xy,vec2(.5),wet*.72+.1);
  }
#ifdef BATH
  bool glazed=ly2==30;
  if(glazed){
    // Wall tiles: ten centimetres square, hand cut, some of them long gone.
    vec2 g=vUvM/.104, id=floor(g), f=fract(g), e2=min(f,1.-f)*.104; float e=min(e2.x,e2.y), det=1.-smoothstep(.30,1.1,fwidth(g.x)+fwidth(g.y)), a=hs(id), b=hs(id+17.3);
    float gone=step(1.02-.62*smoothstep(.56,.74,m2.r*.8+m1.g*.3),b), grout=(1.-smoothstep(.0012,.0034,e+(m2.g-.5)*.002))*det;
    vec4 gl=vec4(vec3(.34)*mix(1.,.62+.72*a,det*.75+.1),0.); vec2 bev=(step(vec2(.5),f)*2.-1.)*(1.-smoothstep(vec2(.001),vec2(.011),e2))*.34*det+(vec2(b,a)-.5)*.10*det;
    float craze=smoothstep(.03,.0,abs(texture(uMacro,vUvM*2.3+a*7.).g-.5))*.35*det;
    gl.rgb*=1.-craze; gl.rgb=mix(gl.rgb,vec3(.30,.27,.22)/max(vTint.rgb,.08)*.7,grout);
    vec4 gn=vec4(.5+bev,mix(.13+.16*a,.92,grout),1.-.45*grout);
    vec4 bare=vec4(alb.rgb*.8/max(vTint.rgb,.08),0.); alb=mix(gl,bare,gone); nr=mix(gn,vec4(nr.xyz,nr.a*(.5+.5*smoothstep(.0,.012,e))),gone);
  } else
#endif
  if(ly2==SIGN){
    vec4 s=texture(uSigns,vUvM);
    float keep=smoothstep(.30,.46,nr.a*.55+m2.b*.5+.10*alb.g-.05)*smoothstep(.12,.34,m2.g+nr.a*.12);
    alb.rgb=mix(alb.rgb,s.rgb*(.62+.75*alb.g/.35*.35),s.a*keep*.94); nr.b=mix(nr.b,.62,s.a*keep);
  } else if(vMix.x>.004){
    vec4 a2=texture(uAlb,vec3(vUvM/TILE[ly2],float(ly2))), n2=texture(uNrm,vec3(vUvM/TILE[ly2],float(ly2)));
    float e=vMix.x+(m2.g-.5)*.62+(m2.b-.5)*.34;
    float m=smoothstep(.47,.53,e); seam=smoothstep(.40,.49,e)*(1.-smoothstep(.49,.62,e));
    alb=mix(alb,a2,m); nr=mix(nr,n2,m); nr.a*=1.-.40*seam*m*2.; alb.rgb*=1.+.22*seam*(1.-m);
  }
#endif
alb.rgb*=vTint.rgb;
bool shiny=ly==${L.glass}||ly==${L.ceramic};
#if defined(BATH)&&!defined(MOSAIC)
 shiny=shiny||glazed;
#endif
#ifdef CROWD
 shiny=shiny||flesh;
#endif
// Two scales of tone so that no repeat is readable.
alb.rgb*=(.70+.60*m1.r)*(.86+.28*m2.r);
alb.rgb*=mix(vec3(1.05,.99,.92),vec3(.95,1.,1.05),m1.g);
#ifndef GROUND
  float side=1.-smoothstep(.35,.75,abs(gN.y));
  float streak=texture(uMacro,vec2((SP.x+SP.z)*.27,SP.y*.022+m1.b*.02)).g;
  float s1=smoothstep(.52,.80,streak)*side*smoothstep(.3,.6,m1.r+.15);
  if(!shiny) alb.rgb*=1.-.34*s1;
  // Splash-back and grime in the first metre and a half.
#ifdef ACTOR
  float gr=1.-smoothstep(.04,.62,SP.y+(m2.r-.5)*.5);
#else
  float gr=side*(1.-smoothstep(.02,1.35,vWp.y+(m2.r-.5)*1.3))*step(-.6,vWp.y);
#endif
  alb.rgb=mix(alb.rgb,alb.rgb*vec3(.50,.42,.34)+vec3(.012,.008,.005),gr*.80); nr.b=mix(nr.b,.95,gr*.7);
  // Worn, bleached edges.
  float wear=smoothstep(.40,.62,vMix.z*.62+(m2.b-.5)*.8+(m2.g-.5)*.5);
  alb.rgb=mix(alb.rgb,alb.rgb*1.55+vec3(.035,.028,.02),wear*step(.01,vMix.z)); 
  // Dust settles on whatever faces up.
  float dust=(1.-wet)*smoothstep(.45,.92,gN.y)*(.40+.6*smoothstep(.25,.6,m2.r))*(shiny?.35:1.);
#ifdef ACTOR
  dust*=.45;
#endif
  alb.rgb=mix(alb.rgb,vec3(.335,.232,.148)*(.75+.5*m2.b),dust*.62); alb.a*=1.-dust*.8; nr.b=mix(nr.b,.95,dust*.8);
#if defined(BATH)&&!defined(ACTOR)
  // The sea comes in twice a day: weed and wet below its mark, a crust of salt above.
  float ty=vWp.y+(m2.r-.5)*.36+(m1.b-.5)*.30, below=smoothstep(uRoom.w+.05,uRoom.w-.09,ty);
  float weed=below*smoothstep(.40,.66,m2.g*.62+m1.r*.42+.22*smoothstep(.2,.9,gN.y)+.30*(1.-nr.a)+.12*smoothstep(.9,.0,vWp.y));
  alb.rgb*=mix(1.,.60,below); nr.b=mix(nr.b,min(nr.b,.20+.22*m2.b),below*.9);
  alb.rgb=mix(alb.rgb,vec3(.034,.050,.020)*(.5+1.1*m2.b),weed*.86); alb.a*=1.-weed*.9; nr.b=mix(nr.b,.34+.3*m2.r,weed*.8); nr.xy=mix(nr.xy,vec2(.5)+(vec2(m2.r,m2.b)-.5)*.5,weed*.6);
  float salt=smoothstep(uRoom.w-.06,uRoom.w+.05,ty)*smoothstep(uRoom.w+1.25,uRoom.w+.10,ty)*smoothstep(.40,.80,m2.b*.72+m1.g*.36+.10*(1.-nr.a));
  alb.rgb=mix(alb.rgb,vec3(.40,.385,.33)+alb.rgb*.25,salt*.55); alb.a*=1.-salt; nr.b=mix(nr.b,.96,salt*.85);
#endif
#else
  float dust=0.;
#endif
diffuseColor.rgb=min(alb.rgb,vec3(.92));
`;

// A flame is not a point: nothing within a hand's breadth of a lamp burns out to white.
ShaderChunk.lights_pars_begin = ShaderChunk.lights_pars_begin.replace('max( pow( lightDistance, decayExponent ), 0.01 )', 'max( pow( lightDistance, decayExponent ), 0.24 )');
export const FRAG_LIGHTS = ShaderChunk.lights_fragment_begin.replace(
  'getDirectionalLightInfo( directionalLight, directLight );',
  'getDirectionalLightInfo( directionalLight, directLight );\n directLight.color*=sunVis;',
);
if (!FRAG_LIGHTS.includes('sunVis')) throw new Error('three.js light chunk changed: sun shadow hook not found');

const FRAG_AMBIENT = /* glsl */ `
vec4 vol=ambientVolume(vWp+gN*.42);
float ao=vTint.a*nr.a;
float skyV=vol.r;
reflectedLight.indirectDiffuse*=ao*mix(uAmb.x,uAmb.y,skyV);
// Warm light returned by nearby sunlit ground and walls.
reflectedLight.indirectDiffuse+=material.diffuseContribution*uBounce*(vol.g*(.62-.38*gN.y))*ao*RECIPROCAL_PI;
float so=mix(ao*skyV,1.,0.);
#ifdef ACTOR
  // Sky wrapping round her from behind: keeps her edge legible against ground of the same tone.
  vec3 vr=normalize(vWp-cameraPosition); float edge=pow(1.-clamp(-dot(vr,gN),0.,1.),2.6);
  reflectedLight.indirectDiffuse*=.80;
  reflectedLight.indirectDiffuse+=(material.diffuseContribution*.75+.055)*hazeSky(normalize(vr+gN*.9+vec3(0.,.35,0.)))*edge*(.30+.70*smoothstep(-.4,.7,gN.y))*mix(.35,1.3,skyV)*uRim*ao;
#else
  // Ground and walls close to her lose some of their sky.
  float shade=1.; for(int i=0;i<NEAR;i++){ vec3 q=vWp-uNear[i].xyz; float r=uNear[i].w; shade*=1.-(i==2||i>4?.42:.62)*exp(-dot(q,q)/(r*r)); }
  reflectedLight.indirectDiffuse*=shade; so*=mix(1.,shade,.6);
#endif
#ifdef GROUND
#ifdef MOSAIC
  reflectedLight.directDiffuse*=1.+caus; reflectedLight.indirectDiffuse*=1.+.4*caus;
#endif
  // Puddles: walk the reflected ray through the ambient volume, so walls block the bright sky.
  vec3 vd=normalize(vWp-cameraPosition); vec3 rd=reflect(vd,inverseTransformDirection(normal,viewMatrix)); rd.y=abs(rd.y)+.02;
  float open=1.; for(int i=1;i<=6;i++){ float t=float(i)*float(i)*.42; open=min(open,.10+1.5*ambientVolume(vWp+rd*t+vec3(0.,.25,0.)).r); }
  so=mix(so,clamp(open,0.,1.),wet);
#endif
#if defined(BATH)&&!defined(ACTOR)
  // Sunlight thrown back up off the pool, wandering over walls and columns.
  { vec2 cp=(abs(gN.y)>.6?vWp.xz:vec2(vWp.x*gN.z-vWp.z*gN.x,vWp.y))*.30; float c1=texture(uMacro,cp+vec2(uTime*.011,uTime*.007)).r, c2=texture(uMacro,cp*1.27+vec2(-uTime*.009,uTime*.012)+.4).g, ca=pow(1.-min(1.,abs(c1-c2)*7.),4.);
    reflectedLight.indirectDiffuse+=material.diffuseContribution*uSunCol*ca*(vol.g*.34+.012)*CAUSTIC*ao; }
#endif
reflectedLight.indirectSpecular*=so;
reflectedLight.directDiffuse*=mix(.55,1.,nr.a)*mix(.8,1.,vTint.a);
#ifdef CLOTH
  // Backlit canvas glows with the colour of its own weave.
  float back=max(0.,-dot(gN,uSunDir)); 
  reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.80,.56)*uSunColC*back*sunVis*CLOTH*(.55+.45*nr.a);
#endif
{ float lit=vMix.y*vMix.y; if(lit>.001) for(int i=0;i<8;i++){ vec3 q=vWp-uOut[i].xyz; lit*=1.-uOut[i].w*step(dot(q,q),.36); } totalEmissiveRadiance+=lit*vTint.rgb*vec3(8.,4.1,1.55)*(.65+.7*m2.g); }
`;

export type WorldVariant = 'bath' | 'bathfloor' | 'solid' | 'ground' | 'cloth' | 'actor' | 'actorCloth' | 'crowd';
const DEFINES: Record<WorldVariant, string> = { bath: '#define BATH\n#define CAUSTIC smoothstep(4.6,.2,vWp.y)\n', bathfloor: '#define BATH\n#define GROUND\n#define MOSAIC\n#define CAUSTIC .35\n', solid: '', ground: '#define GROUND\n', cloth: '#define CLOTH .30\n', actor: '#define ACTOR\n', crowd: '#define ACTOR\n#define CROWD\n', actorCloth: '#define ACTOR\n#define REST\n#define CLOTH (ly==21?.26:.07)\n' };

function patch(shader: WebGLProgramParametersWithUniforms, variant: WorldVariant) {
  Object.assign(shader.uniforms, U, { uSunColC: U.uSunCol });
  const defs = DEFINES[variant];
  shader.vertexShader = defs + shader.vertexShader
    .replace('#include <common>', '#include <common>\n' + VERT_PARS)
    .replace('#include <batching_pars_vertex>', '#include <batching_pars_vertex>\n' + (variant === 'crowd' ? CROWD_GLSL : ''))
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 ebPos=position;\n#ifdef CLOTH\n ebPos+=windOffset(position,objectNormal,aExt.y);\n#endif\n#ifdef CROWD\n ebPos=bodyBend(position,objectNormal,aExt.y,uTime);\n#endif')
    .replace('#include <begin_vertex>', 'vec3 transformed=ebPos;')
    .replace('#include <project_vertex>', '#include <project_vertex>\n' + VERT_MAIN);
  shader.fragmentShader = defs + shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform vec3 uSunColC;\n' + FRAG_PARS)
    .replace('#include <map_fragment>', FRAG_SURFACE.replace('MOSAIC_SURFACE', variant === 'bathfloor' ? MOSAIC : ''))
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=nr.b;')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=alb.a;')
    .replace('#include <normal_fragment_maps>', `
      vec2 nxy=nr.xy*2.-1.; mat3 fr=surfaceFrame(-vViewPosition,normal,vUvM);
      normal=normalize(fr*vec3(nxy,sqrt(max(.05,1.-dot(nxy,nxy)))));
      float sunVis=sunVisibility(vWp,gN,gl_FragCoord.xy);
        #ifdef ACTOR
          // Knit and creases turned edge-on to the sun would sparkle; let the light arrive softly.
          sunVis*=smoothstep(.0,.16,dot(gN,uSunDir));
        #endif`)
    .replace('#include <lights_fragment_begin>', FRAG_LIGHTS)
    .replace('#include <aomap_fragment>', FRAG_AMBIENT)
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n#ifdef ACTOR\n gl_FragColor.rgb=mix(gl_FragColor.rgb,applyHaze(gl_FragColor.rgb,cameraPosition,vWp),smoothstep(1.5,9.,distance(cameraPosition,vWp))*.7+.3);\n#else\n gl_FragColor.rgb=applyHaze(gl_FragColor.rgb,cameraPosition,vWp);\n#endif\n#ifdef GROUND\n gl_FragColor.a=1.-wet;\n#endif\n#ifdef ACTOR\n gl_FragColor.a=2.;\n#endif');
}

export function worldMaterial(variant: WorldVariant): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ side: variant === 'cloth' || variant === 'actorCloth' || variant === 'crowd' ? DoubleSide : FrontSide });
  m.onBeforeCompile = (s) => patch(s, variant);
  m.customProgramCacheKey = () => 'ebb-' + variant;
  return m;
}

/** Gives a supplied .glb material the same sun shadows, ambient volume and haze as everything else. */
export function adoptMaterial(m: MeshStandardMaterial): MeshStandardMaterial {
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 ebWp=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          ebWp=instanceMatrix*ebWp;
        #endif
        vWp=(modelMatrix*ebWp).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWp; uniform highp sampler3D uVol; uniform vec3 uVolMin; uniform vec3 uVolInv; uniform vec3 uBounce;
        ${HAZE}${SHADOW_GLSL}
        vec4 ambientVolume(vec3 p){ vec3 q=(p-uVolMin)*uVolInv; vec3 e=abs(q-.5); float i=1.-smoothstep(.44,.5,max(e.x,max(e.y,e.z))); return mix(vec4(1.,.35,1.,1.),texture(uVol,q),i); }`)
      .replace('#include <normal_fragment_maps>', `vec3 gN=inverseTransformDirection(normal,viewMatrix);
        #include <normal_fragment_maps>
        float sunVis=sunVisibility(vWp,gN,gl_FragCoord.xy);
        #ifdef ACTOR
          // Knit and creases turned edge-on to the sun would sparkle; let the light arrive softly.
          sunVis*=smoothstep(.0,.16,dot(gN,uSunDir));
        #endif`)
      .replace('#include <lights_fragment_begin>', FRAG_LIGHTS)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        vec4 vol=ambientVolume(vWp+gN*.42); reflectedLight.indirectDiffuse*=mix(.035,1.,vol.r); reflectedLight.indirectSpecular*=vol.r;
        reflectedLight.indirectDiffuse+=material.diffuseContribution*uBounce*vol.g*(.62-.38*gN.y)*RECIPROCAL_PI;`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=applyHaze(gl_FragColor.rgb,cameraPosition,vWp);');
  };
  m.customProgramCacheKey = () => 'ebb-adopted';
  m.needsUpdate = true;
  return m;
}

/** Shadow caster for cloth: same wind as the visible mesh, so shadows move with it. */
export function clothCaster(): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ side: DoubleSide, colorWrite: false });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = U.uTime;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aExt;\n' + WIND)
      .replace('#include <begin_vertex>', 'vec3 wn=normal; vec3 transformed=position+windOffset(position,wn,aExt.y);');
  };
  m.customProgramCacheKey = () => 'ebb-cloth-caster';
  return m;
}

/** Shadow caster for the crowd: the same bend as the visible bodies. */
export function crowdCaster(): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ side: DoubleSide, colorWrite: false });
  m.onBeforeCompile = (s) => {
    s.uniforms.uPose = U.uPose;
    s.vertexShader = s.vertexShader
      .replace('#include <batching_pars_vertex>', '#include <batching_pars_vertex>\n' + CROWD_GLSL)
      .replace('#include <begin_vertex>', 'vec3 wn=vec3(0.,1.,0.); vec3 transformed=bodyBend(position,wn,0.,0.); vFade=1.; vSeed=0.;');
  };
  m.customProgramCacheKey = () => 'ebb-crowd-caster';
  return m;
}
