// =====================================================================
// 3. SHARED UNIFORMS AND THE GLSL LIGHTING LIBRARY
// =====================================================================
const MAX_LIGHTS = 6;
const U = {
  uTime: { value: 0 }, uCam: { value: V3() },
  uSunDir: { value: V3(0, 1, 0) }, uSunCol: { value: V3(1, 1, 1) },
  uSkyCol: { value: V3() }, uGndCol: { value: V3() }, uEnvI: { value: 1 }, uBounce: { value: 1 }, uAoPow: { value: 1 },
  uCloud: { value: 0 },
  tNoise: { value: null }, tNoiseN: { value: null }, tCaustic: { value: null }, tWave: { value: null }, tEnv: { value: null }, tShore: { value: null },
  uShoreRect: { value: new THREE.Vector4(-42, -11.6, 64, 48) },        // x0, z0, width, depth of the lagoon map
  tShadow: { value: null }, tShadowRaw: { value: null }, uShadowMat: { value: new THREE.Matrix4() }, uShadowView: { value: new THREE.Matrix4() },
  uShadowInfo: { value: new THREE.Vector4(40, 100, 4096, 0.02) },    // width m, depth range m, map size, softness
  uLPos: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector4(0, -999, 0, 1)) },
  uLCol: { value: Array.from({ length: MAX_LIGHTS }, () => V3()) },
  tLantern: { value: null }, uLanternShadow: { value: 0 },
  uFogWarm: { value: V3() }, uFogCool: { value: V3() }, uFog: { value: new THREE.Vector4() }, uMist: { value: 0 },
  tRipple: { value: null }, uRipRect: { value: new THREE.Vector4(-10.6, -1.9, 20.48, 10.24) }, tPrint: { value: null }, uPrintRect: { value: new THREE.Vector4(-5.8, -10.9, 18.4, 14.2) }, uJit: { value: 0 }, uHole: { value: new THREE.Vector4(0, -99, 0, 0) }, uHoleDir: { value: V3(0, 1, 0) },
  uWind: { value: new THREE.Vector3(1, 0, 1) }, uHero: { value: V3(0, -99, 0) },
};

const GLSL_COMMON = /* glsl */`
uniform float uTime; uniform vec3 uCam;
uniform vec3 uSunDir,uSunCol,uSkyCol,uGndCol; uniform float uEnvI,uBounce,uAoPow,uCloud;
uniform sampler2D tNoise,tNoiseN,tCaustic,tWave,tEnv,tShore,tShadowRaw; uniform highp sampler2DShadow tShadow;
uniform mat4 uShadowMat,uShadowView; uniform vec4 uShadowInfo,uShoreRect;
uniform vec4 uLPos[${MAX_LIGHTS}]; uniform vec3 uLCol[${MAX_LIGHTS}];
uniform samplerCube tLantern; uniform float uLanternShadow;
uniform vec3 uFogWarm,uFogCool; uniform vec4 uFog; uniform float uMist;
uniform sampler2D tRipple,tPrint; uniform vec4 uRipRect,uPrintRect; uniform float uJit;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
// Last line of defence: replace NaN and infinity by black (bit test, so no compiler can optimise it away)
vec3 finite(vec3 c){ uvec3 e=floatBitsToUint(c)&0x7f800000u; return vec3(e.x==0x7f800000u?0.:c.x,e.y==0x7f800000u?0.:c.y,e.z==0x7f800000u?0.:c.z); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))+uJit); }   // uJit turns the pattern every frame, the temporal filter averages it away
vec4 rippleAt(vec2 xz){ vec2 u=(xz-uRipRect.xy)/uRipRect.zw; vec2 e=min(u,1.-u); return e.x<0.||e.y<0.?vec4(0.):textureLod(tRipple,u,0.); }

// ---- air ------------------------------------------------------------
vec3 fogColor(vec3 dir,float y){
  vec2 s=normalize(uSunDir.xz), d=normalize(dir.xz+1e-5);
  float w=dot(s,d)*.5+.5;
  return mix(uFogCool,uFogWarm,smoothstep(.52,1.,w)*smoothstep(-62.,-12.,y));
}
float fogAmount(vec3 a,vec3 b){                      // analytic exponential height fog between two points
  float L=distance(a,b), H=uFog.z;
  float ea=exp(-(a.y-uFog.y)/H), eb=exp(-(b.y-uFog.y)/H), dy=a.y-b.y;
  float avg=abs(dy)<.05?ea:H*(eb-ea)/dy;
  float t=uFog.x*avg*L;
  float n=texture(tNoise,b.xz*.021+uTime*vec2(.0035,.002)).r;
  t+=uMist*exp(-max(b.y,0.)/.55)*smoothstep(.42,.72,n)*step(-6.,b.y);
  return 1.-exp(-t);
}
vec3 applyFog(vec3 c,vec3 P){ float f=fogAmount(uCam,P); return mix(c,fogColor(P-uCam,P.y)*uFog.w,f); }

// ---- sun ------------------------------------------------------------
float cloudShade(vec3 P){
  vec2 q=P.xz+uSunDir.xz/uSunDir.y*(-P.y);
  float n=texture(tNoise,q*.0075+uTime*vec2(.0021,.0012)).r;
  return 1.-uCloud*smoothstep(.45,.62,n);
}
#ifndef TAPS
#define TAPS 12
#endif
#define BTAPS (TAPS/2+3)
float sunShadow(vec3 P,vec3 N,float farVis,float jit){
  vec3 nl=mat3(uShadowView)*N;
  float texel=uShadowInfo.x/uShadowInfo.z;
  vec3 q=(uShadowMat*vec4(P+N*(texel*1.6+.006),1.)).xyz;
  vec2 e=abs(q.xy-.5);
  float edge=smoothstep(.46,.495,max(e.x,e.y));
  if(edge>=1.||q.z>1.||q.z<0.) return farVis;
  vec2 slope=clamp(nl.xy/max(nl.z,.12),-3.2,3.2)/uShadowInfo.y;   // receiver plane, so wide penumbrae never self-shadow
  float phi=jit*6.2831853, z0=q.z-.0004;
  float R=.34, blk=0., cnt=0.;
  for(int i=0;i<BTAPS;i++){
    float r=sqrt((float(i)+.5)/float(BTAPS))*R, a=float(i)*2.399963+phi; vec2 o=vec2(cos(a),sin(a))*r;
    float d=textureLod(tShadowRaw,q.xy+o/uShadowInfo.x,0.).r;
    float zc=z0+dot(slope,o)-.0006;
    if(d<zc){ blk+=zc-d; cnt+=1.; }
  }
  float s=1.;
  if(cnt>0.){
    float gap=blk/cnt*uShadowInfo.y;
    float pr=clamp(gap*uShadowInfo.w,texel*1.3,R);
    s=0.;
    for(int i=0;i<TAPS;i++){
      float r=sqrt((float(i)+.5)/float(TAPS))*pr, a=float(i)*2.399963+phi; vec2 o=vec2(cos(a),sin(a))*r;
      s+=texture(tShadow,vec3(q.xy+o/uShadowInfo.x,z0+dot(slope,o)));
    }
    s/=float(TAPS);
  }
  return mix(s,farVis,edge);
}
float sunShadowFast(vec3 P){
  vec3 q=(uShadowMat*vec4(P,1.)).xyz; vec2 e=abs(q.xy-.5);
  if(max(e.x,e.y)>.49||q.z>1.) return 1.;
  return texture(tShadow,vec3(q.xy,q.z-.0006));
}

// ---- caustics: two drifting layers, min-blended ----------------------
float caustic(vec3 P){
  vec2 q=P.xz+uSunDir.xz/uSunDir.y*P.y*.6;
  vec2 w=(texture(tWave,q*.05+uTime*.006).rg-.5)*.9;
  float a=texture(tCaustic,q*.17+w*.35+uTime*vec2(.013,.009)).r, b=texture(tCaustic,q*.143-w*.3-uTime*vec2(.011,-.012)+.37).r;
  float c=min(a,b); return c*c*2.6;
}
`;

const GLSL_LIGHT = /* glsl */`
#undef PI
#define ENVMAP_TYPE_CUBE_UV
#include <common>
#include <cube_uv_reflection_fragment>
float D_GGX2(float a,float nh){ float a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d); }
float V_S(float a,float nl,float nv){ float k=a*.5; return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k)+1e-4); }
struct Surf{ vec3 alb; float rough; float metal; vec3 N; float trans; vec3 transCol; float sheen; vec3 emit; float cav; float wet; };

vec3 shade(Surf s,vec3 P,vec3 Ng,vec4 bake,float farVis,out float sunLit){
  vec3 V=normalize(uCam-P), N=s.N;
  float nv=clamp(dot(N,V),.04,1.), a=max(s.rough*s.rough,.02);
  vec3 F0=mix(vec3(.04),s.alb,s.metal), dif=s.alb*(1.-s.metal);
  float jit=ign(gl_FragCoord.xy);
  vec3 col=vec3(0.);
  // key light
  float ngl=dot(Ng,uSunDir), nl=dot(N,uSunDir);
  float vis=0.;
  bool thin=s.trans>0.;
  if(ngl>-.05||thin) vis=sunShadow(P,thin?(ngl<0.?-Ng:Ng):Ng,farVis,jit)*cloudShade(P);
  vis-=dFdx(vis)*(mod(floor(gl_FragCoord.x),2.)-.5); vis-=dFdy(vis)*(mod(floor(gl_FragCoord.y),2.)-.5); vis=sat(vis);   // resolve penumbra noise across each 2x2 pixel quad
  float facing=smoothstep(-.02,.09,ngl);
  vec3 sun=uSunCol*vis;
  sunLit=vis*facing*sat(nl);
  vec3 H=normalize(V+uSunDir); float nh=sat(dot(N,H)),vh=sat(dot(V,H));
  vec3 F=F0+(1.-F0)*pow(1.-vh,5.);
  col+=sun*facing*sat(nl)*(dif*(1.-F)+F*min(D_GGX2(a,nh)*V_S(a,sat(nl),nv)*PI,60.)*.9);
  if(thin){
    float back=sat(-nl), fwd=pow(sat(dot(V,-uSunDir)*.5+.5),3.);
    col+=sun*s.transCol*s.trans*(back*.85+.35*fwd+.12);
  }
  // ambient: hemisphere + directional sky + baked bounce, all multiplied by baked occlusion only
  float ao=pow(sat(bake.a),uAoPow);
  vec3 hemi=mix(uGndCol,uSkyCol,N.y*.5+.5);
  vec3 irr=mix(hemi,textureCubeUV(tEnv,N,1.).rgb*1.6,uEnvI);
  vec3 amb=irr*ao+bake.rgb*uSunCol*uBounce;
  col+=dif*amb*s.cav;
  if(thin) col+=s.transCol*s.trans*amb*.35;
  col+=s.sheen*pow(1.-nv,3.)*amb*mix(vec3(1.),s.alb,.5);
  vec3 R=reflect(-V,N);
  vec3 Fe=F0+(max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.);
  float so=sat(pow(nv+ao,2.)-1.+ao)*s.cav;
  vec3 env=textureCubeUV(tEnv,R,s.rough).rgb;
  env=mix(env,(bake.rgb*uSunCol+uGndCol*.5),sat(-R.y*1.4+.1)*.8);   // downward reflections see lit ground, not sky
  col+=env*Fe*so*mix(1.,1.25,s.metal);
  // small lights near the camera
  for(int i=0;i<${MAX_LIGHTS};i++){
    vec3 L=uLPos[i].xyz-P; float d2=dot(L,L),r=uLPos[i].w; if(d2>r*r) continue;
    float d=sqrt(d2); L/=d; float x=d2/(r*r); float att=(1.-x)*(1.-x)/(d2+.55);
    if(i==0&&uLanternShadow>.5){
      float sd=0.; vec3 T=normalize(cross(L,vec3(.3,1.,.2))),B=cross(L,T);
      for(int k=0;k<5;k++){ float an=float(k)*2.4+jit*6.28; vec3 dv=-L+(T*cos(an)+B*sin(an))*.018*sqrt(float(k)+.3); sd+=step(d-.05-d*.012,textureLod(tLantern,dv,0.).r); }
      att*=mix(.38,1.,sd/5.);
    }
    
    #ifdef LSELF
    if(i==0) att*=LSELF;
    #endif
    float l=sat(dot(N,L)*.85+.15); vec3 h=normalize(V+L); float n2=sat(dot(N,h));
    vec3 Fp=F0+(1.-F0)*pow(1.-sat(dot(V,h)),5.);
    col+=uLCol[i]*att*l*(dif+Fp*min(D_GGX2(max(a,.05),n2)*V_S(a,l,nv)*PI,20.)+s.transCol*s.trans*.4);
  }
  // light dancing off the water onto nearby stone
  if(P.y<1.5&&P.y>-5.){
    vec2 suv=(P.xz-uShoreRect.xy)/uShoreRect.zw;
    if(all(greaterThan(suv,vec2(0.)))&&all(lessThan(suv,vec2(1.)))){
      float c=caustic(P);
      if(P.y<0.02){ float lens=clamp(-rippleAt(P.xz+uSunDir.xz/uSunDir.y*P.y*.6).a*230.,-.75,2.6); c=c*(1.+lens*.6)+max(lens,0.)*.34; }   // every ripple is a lens: crests draw moving lines of light on the steps below
      if(P.y<0.02) col+=dif*uSunCol*c*vis*.95*smoothstep(-.02,-.35,P.y)*exp(P.y*.35)*sat(N.y+.35);
      else{ float near=1.-smoothstep(0.,1.6,texture(tShore,suv).g*8.); col+=dif*uSunCol*c*.42*near*smoothstep(1.4,.0,P.y)*sat(1.1-N.y)*(.25+.75*bake.a); }
    }
  }
  return col+s.emit;
}
`;
