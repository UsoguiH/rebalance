import { AddEquation, CustomBlending, DoubleSide, FrontSide, MeshStandardMaterial, OneFactor, OneMinusSrcAlphaFactor, SrcAlphaFactor, Vector2, Vector4, ZeroFactor, type Texture } from 'three';
import { FRAG_AIR, FRAG_LIGHTS, U } from '../../render/materials';

/** Where each eye points (yaw, pitch), how far each lid is closed, how wide the pupils are, how hard she is working. */
export const FACE = {
  uGaze: { value: [new Vector2(), new Vector2()] },
  uLid: { value: new Vector2() },
  uPupil: { value: 0.3 },
  uSkin: { value: null as Texture | null },
  uRelief: { value: null as Texture | null },
  uHair: { value: null as Texture | null },
  uFringe: { value: null as Texture | null },
  /** x: flush from effort, y: sweat. */
  uBody: { value: new Vector4(0, 0, 0, 0) },
};

export type Flesh = 'skin' | 'eye' | 'hair' | 'fringe';
const DEF: Record<Flesh, string> = { skin: '#define SKIN\n', eye: '#define EYE\n', hair: '#define HAIR\n', fringe: '#define FRINGE\n' };

const VERT = /* glsl */ `
attribute vec2 fuv; varying vec2 vFuv; varying vec3 vWp, vRest;
#ifdef SKIN
attribute float aAo; varying float vAo; varying vec3 vSoft;
#endif
#ifdef EYE
attribute vec3 aCentre; attribute float aSide; uniform vec2 uGaze[2]; varying vec3 vE, vEn, vEv, vEs, vLocal; flat varying float vSide; uniform vec3 uSunDir;
mat3 eyeTurn(){ vec2 g=aSide<.5?uGaze[0]:uGaze[1]; float a=cos(g.x), b=sin(g.x), c=cos(g.y), d=sin(g.y); return mat3(a,0.,-b, 0.,1.,0., b,0.,a)*mat3(1.,0.,0., 0.,c,d, 0.,-d,c); }
#endif
`;

const FRAG = /* glsl */ `
varying vec2 vFuv; varying vec3 vWp, vRest; uniform float uFade; uniform float uRim; uniform vec2 uAmb; uniform vec3 uSunCol; uniform sampler2D uMacro; uniform vec4 uBody;
#ifdef SKIN
varying float vAo; varying vec3 vSoft; uniform sampler2D uSkin, uRelief;
#endif
#ifdef EYE
varying vec3 vE, vEn, vEv, vEs, vLocal; flat varying float vSide; uniform vec2 uLid; uniform float uPupil;
#endif
#ifdef HAIR
uniform sampler2D uHair;
#endif
#ifdef FRINGE
uniform sampler2D uFringe;
#endif
${FRAG_AIR}
vec3 soft=vec3(0.,1.,0.), strand=vec3(0.,1.,0.); float thin=0., cover=1., gloss=1., caustic=0.;
`;

/** Light on living tissue: red travels furthest under the skin, so shadow edges and thin parts glow. */
const LIGHT = /* glsl */ `
void RE_Direct_Flesh(const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cc, const in PhysicalMaterial m, inout ReflectedLight r){
  vec3 L=l.direction; vec3 base=BRDF_Lambert(m.diffuseContribution);
#if defined(HAIR)||defined(FRINGE)
  float tl=dot(strand,L), tv=dot(strand,v), sl=sqrt(max(0.,1.-tl*tl)), sv=sqrt(max(0.,1.-tv*tv));
  float wrap=saturate((dot(n,L)+.45)/1.45), a=max(0.,sl*sv-tl*tv);
  // Two highlights: a sharp one from the surface of each hair, a wide coloured one from inside it.
  r.directDiffuse+=l.color*base*sl*wrap*1.1;
  r.directSpecular+=l.color*wrap*gloss*(pow(a,90.)*.020+pow(max(0.,a-.02),18.)*m.diffuseContribution*.30);
#else
  float a=dot(n,L), b=dot(soft,L);
#ifdef EYE
  vec3 nl=vec3(mix(a,b,.5)), w=vec3(.30,.20,.18);
#else
  vec3 nl=vec3(mix(a,b,.72),mix(a,b,.46),mix(a,b,.34)), w=vec3(.20,.115,.09);
#endif
  vec3 d=saturate((nl+w)/(1.+w)); d*=d*(3.-2.*d)*.35+.65;
  r.directDiffuse+=l.color*base*d*(1.+caustic);
  // Light through the ears and the wings of the nose.
  r.directDiffuse+=l.color*vec3(1.,.27,.12)*m.diffuseContribution*RECIPROCAL_PI*thin*saturate(-b*.75+.35)*(.4+.6*pow(saturate(dot(v,-L)),3.))*1.6;
  float nn=saturate(a); PhysicalMaterial q=m; vec3 s=BRDF_GGX(L,v,n,q);
#ifdef SKIN
  // An oily film over a rougher layer.
  q.roughness=min(1.,m.roughness*1.55); s=s*.62+BRDF_GGX(L,v,n,q)*.75; q.roughness=m.roughness*.62; s+=BRDF_GGX(L,v,n,q)*.10;
#endif
  r.directSpecular+=l.color*nn*s*gloss;
#endif
}
#undef RE_Direct
#define RE_Direct RE_Direct_Flesh
`;

const SURFACE = /* glsl */ `
if(uFade<1.&&ign(gl_FragCoord.xy)>=uFade) discard;
vec3 col=vec3(.5); float rough=.5, ao=1.;
#ifdef SKIN
  bool inside=all(greaterThan(vFuv,vec2(.002)))&&all(lessThan(vFuv,vec2(.998))); vec2 uv=clamp(vFuv,.002,.998);
  // Nape and back of the neck lie off the picture: borrow a plain patch of it.
  if(!inside) uv=vec2(.86-.25*abs(fract((vRest.y-1.40)*3.)-.5),.50+.10*sin(atan(vRest.x,vRest.z)));
  col=texture(uSkin,uv).rgb; if(!inside) col=mix(col,vec3(.03,.018,.012),smoothstep(1.54,1.58,vRest.y)); col=pow(col,vec3(1.16))*vec3(.66,.70,.80); vec3 rel=texture(uRelief,uv).rgb;
  float close=1.-smoothstep(.7,2.6,distance(cameraPosition,vWp));
  // Below what the picture can hold: a last octave of skin grain.
  vec2 g=vec2(texture(uMacro,vFuv*23.).r-texture(uMacro,vFuv*23.+vec2(.004,0.)).r,texture(uMacro,vFuv*23.).r-texture(uMacro,vFuv*23.+vec2(0.,.004)).r);
  rough=rel.b; ao=vAo;
  float warm=smoothstep(.02,.07,vRest.z)*smoothstep(1.49,1.55,vRest.y)*(1.-smoothstep(1.565,1.60,vRest.y));
  col*=mix(vec3(1.),vec3(1.05,.86,.84),uBody.x*warm); rough=mix(rough,rough*.66,uBody.y*(.4+.6*rel.b));
  // Inside of the mouth and nostrils.
  float deep=smoothstep(.10,.03,ao); col=mix(col,vec3(.10,.028,.022),deep*.85);
  ao*=mix(.22,1.,smoothstep(1.660,1.612,vRest.y+.20*max(0.,.07-vRest.z)))*mix(.42,1.,smoothstep(1.440,1.500,vRest.y+max(0.,vRest.z)*.25));
  thin=smoothstep(.0705,.0815,abs(vRest.x))*smoothstep(1.535,1.55,vRest.y)*smoothstep(.052,.03,vRest.z)*.85;
#endif
#ifdef EYE
  vec3 V=normalize(vEv), N=normalize(vEn); float r=length(vE.xy); const float IR=.405;
  float up=vLocal.y+(vSide<.5?uLid.x:uLid.y)*.95, m3=texture(uMacro,vE.xy*.33+vSide*.4).r;
  // The white: never white. Warm at the corners, threaded with fine vessels.
  float corner=smoothstep(.35,.95,abs(vLocal.x));
  col=mix(vec3(.165,.152,.142),vec3(.14,.078,.062),corner*.9); col*=.93+.14*m3;
  vec2 vv=vE.xy*vec2(.42,.95)+.03*vec2(texture(uMacro,vE.yx*1.3).r,texture(uMacro,vE.xy*1.7).g); float vein=pow(1.-min(1.,abs(texture(uMacro,vv).g-.5)*13.),3.)+.6*pow(1.-min(1.,abs(texture(uMacro,vv*2.3+.4).b-.5)*15.),3.);
  col=mix(col,vec3(.17,.030,.022),vein*(.22+.55*corner));
  rough=.16;
  if(vE.z>.2&&r<IR*1.5){
    // Look through the cornea at the iris lying behind it.
    vec3 T=refract(-V,normalize(mix(N,normalize(vec3(vE.xy*1.25,.62)),smoothstep(IR*1.1,IR*.8,r))),1./1.336); float t=(vE.z-.835)/max(-T.z,.25); vec2 q=vE.xy+T.xy*max(0.,t); float ir=length(q)/IR, an=atan(q.y,q.x)/6.28318;
    float f1=texture(uMacro,vec2(an*5.+.1,ir*.055+vSide*.31)).r, f2=texture(uMacro,vec2(an*13.+.4,ir*.09+.2+vSide*.17)).g, f3=texture(uMacro,vec2(an*3.,ir*.5)).b, fib=smoothstep(.28,.72,f1*.5+f2*.5);
    float ring=smoothstep(.62,.40,ir+(f1-.5)*.30);
    vec3 iris=mix(vec3(.050,.054,.038),vec3(.090,.042,.0125),ring); iris*=.35+1.45*fib; iris*=mix(1.,.62,smoothstep(.55,.95,f3)); iris=mix(iris,iris*1.35+.008,smoothstep(.10,.0,abs(ir-.50-(f1-.5)*.12))*.55);
    float pupil=smoothstep(uPupil+.035,uPupil-.03,ir+(f2-.5)*.025); iris=mix(iris,vec3(.0025),pupil);
    iris*=1.-.80*smoothstep(.74,.99,ir);
    // The lid shades the top; the cornea throws a pool of light on the far side.
    vec2 sd=normalize(vEs.xy+1e-4); caustic=1.1*smoothstep(-.1,.8,dot(q/IR,-sd))*smoothstep(.95,.6,ir)*(1.-pupil)*smoothstep(-.1,.5,vEs.z);
    float k=smoothstep(1.07,.90,ir); col=mix(col,iris,k); rough=mix(rough,.055,smoothstep(1.25,.95,r/IR));
  }
  ao=mix(.16,1.,smoothstep(.66,.06,up))*mix(.45,1.,smoothstep(-.70,-.28,vLocal.y))*mix(1.,.42,smoothstep(.55,.98,abs(vLocal.x))); gloss=smoothstep(.62,.36,up)*smoothstep(-.75,-.50,vLocal.y);
#endif
#ifdef HAIR
  bool loose=vFuv.x>1.5; vec4 h=texture(uHair,vFuv-vec2(loose?2.:0.,0.)); cover=h.a; if(!loose) cover*=smoothstep(.052,.022,vRest.z-.30*(vRest.y-1.61)+(texture(uMacro,vec2(vRest.y*9.,vRest.z*2.)).g-.5)*.030); if(cover<.30+.30*ign(gl_FragCoord.xy)) discard;
  col=mix(vec3(.010,.0060,.0040),vec3(.060,.031,.0155),h.r*h.r)*(.75+.5*texture(uMacro,vRest.xy*3.).r); col=mix(col,col*vec3(1.45,1.3,1.15),smoothstep(1.56,1.48,vRest.y)*.55);
  rough=.6; ao=(.35+.65*h.r)*mix(.35,1.,smoothstep(1.675,1.615,vRest.y))*mix(.35,1.,smoothstep(1.43,1.50,vRest.y)); gloss=h.r*ao;
#endif
#ifdef FRINGE
  cover=texture(uFringe,vFuv).r; bool brow=vFuv.x>.5; cover=brow?smoothstep(.06,.95,cover)*.80:smoothstep(.10,.85,cover)*.92; if(cover<.01) discard;
  col=brow?vec3(.030,.017,.010):vec3(.007,.0045,.0035); rough=.6; gloss=brow?.5:.25;
#endif
diffuseColor.rgb=col;
`;

const NORMAL = /* glsl */ `
vec3 gN=inverseTransformDirection(normalize(vNormal),viewMatrix);
#if defined(HAIR)||defined(FRINGE)
  normal=normalize(vNormal); vec3 rad=vWp; strand=normalize((viewMatrix*vec4(normalize(vStrand),0.)).xyz);
#endif
soft=normalize(vNormal);
#ifdef SKIN
  { vec2 k=(rel.xy*2.-1.)*(.40+.45*close)+g*.35*close; if(!inside) k=vec2(0.); mat3 fr=surfaceFrame(-vViewPosition,normal,vFuv); normal=normalize(fr*vec3(k,sqrt(max(.05,1.-dot(k,k))))); }
#endif
#ifdef EYE
  gloss*=1.;
#endif
float sunVis=sunVisibility(vWp,gN,gl_FragCoord.xy);
#ifdef SKIN
  // Skin shows the grain of a cheap shadow, so where few samples are allowed it takes more of them.
  if(uShadowTaps<9) sunVis=(sunVis+sunVisibility(vWp,gN,gl_FragCoord.xy+vec2(2.,7.))+sunVisibility(vWp,gN,gl_FragCoord.xy+vec2(5.,3.))+sunVisibility(vWp,gN,gl_FragCoord.xy+vec2(9.,11.)))*.25;
#endif
`;

const AMBIENT = /* glsl */ `
vec4 vol=ambientVolume(vWp+gN*.42); float skyV=vol.r;
// Creases fill with red light rather than grey shade.
#if defined(SKIN)||defined(EYE)
  vec3 aoC=pow(vec3(ao),vec3(.62,.95,1.05));
#else
  vec3 aoC=vec3(ao);
#endif
reflectedLight.indirectDiffuse*=aoC*mix(uAmb.x*1.78,uAmb.y,skyV)*1.30;
reflectedLight.indirectDiffuse+=material.diffuseContribution*uBounce*(vol.g*(.62-.38*gN.y))*aoC*RECIPROCAL_PI;
vec3 vr=normalize(vWp-cameraPosition), wn=inverseTransformDirection(normal,viewMatrix); float edge=pow(1.-clamp(-dot(vr,gN),0.,1.),2.6);
reflectedLight.indirectDiffuse+=(material.diffuseContribution*.75+.04)*hazeSky(normalize(vr+gN*.9+vec3(0.,.35,0.)))*edge*(.30+.70*smoothstep(-.4,.7,gN.y))*mix(.35,1.3,skyV)*uRim*ao;
reflectedLight.directDiffuse*=mix(vec3(1.),aoC,.55); reflectedLight.directSpecular*=mix(.35,1.,ao);
#ifdef EYE
  // The street in her eyes: bright haze over a dark ground, broken by the lashes.
  vec3 rd=reflect(vr,wn); float fr2=.028+.97*pow(1.-saturate(-dot(vr,wn)),5.), sky=smoothstep(-.04,.22,rd.y+.03*sin(rd.x*23.));
  reflectedLight.indirectSpecular=hazeSky(rd)*fr2*mix(.05,1.,sky)*mix(.45,1.5,skyV)*gloss*1.1;
  // The sun itself, and the bright gap of sky between the roofs, as two small points of light.
  vec3 up2=normalize(-vr+normalize(cross(vec3(0.,1.,0.),-vr))*.30+vec3(0.,.26,0.)); float win=smoothstep(.9925,.9965,dot(wn,normalize(up2-vr*1.0)));
  reflectedLight.indirectSpecular+=(hazeSky(vec3(0.,.35,-.9))*.95*win*mix(.3,1.,skyV)+uSunCol*sunVis*.30*smoothstep(.9965,.9992,dot(rd,uSunDir)))*gloss;
  // Wet line where the lower lid meets the eye.
  reflectedLight.indirectSpecular+=hazeSky(vec3(0.,.6,.8))*.10*smoothstep(.05,.0,abs(vLocal.y+.40+.12*vLocal.x*vLocal.x))*skyV;
#else
  reflectedLight.indirectSpecular*=ao*mix(.05,1.,skyV)*gloss;
#endif
`;

/** Living materials, lit by the same sun, shadows, bounced light and haze as the street. */
export function flesh(kind: Flesh): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ side: kind === 'hair' || kind === 'fringe' ? DoubleSide : FrontSide });
  if (kind === 'fringe') Object.assign(m, { transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, FACE);
    const strand = kind === 'hair' || kind === 'fringe';
    s.vertexShader = DEF[kind] + s.vertexShader
      .replace('#include <common>', '#include <common>\n' + VERT + (strand ? 'varying vec3 vStrand;\n' : ''))
      .replace('#include <beginnormal_vertex>', kind === 'eye' ? 'mat3 et=eyeTurn(); vec3 objectNormal=et*normal;' : '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', kind === 'eye' ? 'vec3 transformed=aCentre+et*position;' : '#include <begin_vertex>')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vFuv=fuv; vWp=(modelMatrix*vec4(transformed,1.)).xyz; vRest=position;
        #ifdef SKIN
          vAo=aAo;
        #endif
        #ifdef EYE
          vRest=aCentre+et*position; vSide=aSide; vE=position*68.5; vEn=normal; vLocal=(et*position)*68.5; mat3 back=transpose(mat3(skinMatrix)*et); vEv=back*(cameraPosition-vWp); vEs=back*uSunDir;
        #endif
        ${strand ? 'vStrand=mat3(skinMatrix)*normalize(vec3(0.,1.54,-.125)-position+vec3(0.,-.05,0.));' : ''}`);
    s.fragmentShader = DEF[kind] + s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG + (strand ? 'varying vec3 vStrand;\n' : ''))
      .replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n' + LIGHT)
      .replace('#include <map_fragment>', SURFACE)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=0.;')
      .replace('#include <normal_fragment_maps>', NORMAL)
      .replace('#include <lights_fragment_begin>', FRAG_LIGHTS.replace('directLight.color*=sunVis;', kind === 'skin' ? 'directLight.color*=vec3(sqrt(sunVis)*.14+sunVis*.86,sunVis,sunVis);' : 'directLight.color*=sunVis;'))
      .replace('#include <aomap_fragment>', AMBIENT)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        gl_FragColor.rgb=mix(gl_FragColor.rgb,applyHaze(gl_FragColor.rgb,cameraPosition,vWp),smoothstep(1.5,9.,distance(cameraPosition,vWp))*.7+.3); gl_FragColor.a=${kind === 'fringe' ? 'cover' : '2.'};`);
  };
  m.customProgramCacheKey = () => 'ebb-flesh-' + kind;
  return m;
}
