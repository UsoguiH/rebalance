// Every shader in the game. Surfaces share one lighting model and one "time wave" function,
// so any object can dissolve from one era to another as the wave front sweeps through it.
export const COMMON = /* glsl */`
precision highp float; precision highp sampler2DShadow;
uniform float uTime; uniform sampler2D tNoise;
float hash11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float hash31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){ // cheap 3D-ish noise out of a tiling 2D texture
  float a=texture2D(tNoise,p.xz*.11+p.y*vec2(.043,.071)).r, b=texture2D(tNoise,p.xy*.13+p.z*vec2(.051,-.037)+.37).r; return (a+b)*.5;}
`;
// signed distance to the (ragged) wave front. Style 0: organic, 1: glass shards, 2: voxels
export const WAVE = /* glsl */`
uniform vec3 wC; uniform float wR, wSide, wStyle, wK;
float waveD(vec3 p){
  vec3 q=p*wK; float d=length(p-wC)*wK, amp=min(1.,wR*wK/7.);
  float n;
  if(wStyle<.5){ n=(n3(q*1.4)-.5)*5.+(n3(q*4.7)-.5)*1.8; }
  else if(wStyle<1.5){ vec3 s=vec3(q.x+q.y*.6,q.y*1.1-q.z*.35,q.z+q.x*.45)*1.1; n=(hash31(floor(s))-.5)*3.4+(hash31(floor(s*2.7))-.5)*1.; }
  else { n=(hash31(floor(q*.8))-.5)*4.+(hash31(floor(q*2.6))-.5)*2.; }
  return d+n*amp-wR*wK;
}
vec3 waveCol(){ return wStyle<.5?vec3(1.,.62,.18):wStyle<1.5?vec3(.35,.85,1.):vec3(1.,.13,.22); }
`;
export const LIGHT = /* glsl */`
uniform vec3 sunDir,sunCol,ambUp,ambDn,horCol; uniform mat4 shM; uniform sampler2DShadow tSh,tShA; uniform vec4 shP; // texel,bias,strength,far visibility
uniform vec4 uPL[6]; uniform vec3 uPC[6];
float shadowAt(vec3 P){
  vec3 s=(shM*vec4(P,1.)).xyz; vec2 e=abs(s.xy-.5)*2.; float edge=smoothstep(.86,1.,max(e.x,e.y));
  if(edge>=1.||s.z>1.) return shP.w;
  s.z-=shP.y; float v=0.;
  v+=texture(tSh,vec3(s.xy+vec2(-.6,-1.1)*shP.x,s.z)); v+=texture(tSh,vec3(s.xy+vec2(1.1,-.5)*shP.x,s.z));
  v+=texture(tSh,vec3(s.xy+vec2(.6,1.2)*shP.x,s.z)); v+=texture(tSh,vec3(s.xy+vec2(-1.2,.5)*shP.x,s.z)); v*=.25;
  v=min(v,texture(tShA,s));
  return mix(v,shP.w,edge);
}
vec3 lit(vec3 P,vec3 N,vec3 V,vec3 alb,float rough,float metal,float ao,float trans){
  float sh=shadowAt(P+N*.05); float nl=dot(N,sunDir);
  vec3 dif=alb*(1.-metal);
  vec3 c=dif*sunCol*sh*mix(max(nl,0.),max(nl*.6+.4,0.)*.75,step(.01,trans));
  c+=dif*vec3(1.25,1.2,.55)*sunCol*sh*trans*(max(-nl,0.)*.55+pow(max(dot(-V,sunDir),0.),5.)*.9);
  float hemi=N.y*.5+.5; vec3 amb=mix(ambDn,ambUp,hemi)+horCol*.35*max(dot(N,normalize(vec3(sunDir.x,.15,sunDir.z))),0.);
  c+=dif*amb*ao*(1.+trans*.35);
  vec3 F0=mix(vec3(.04),alb,metal); vec3 H=normalize(V+sunDir); float nh=max(dot(N,H),0.),nv=max(dot(N,V),.02);
  float a=max(rough*rough,.02),a2=a*a,d=nh*nh*(a2-1.)+1.; float D=min(a2/(3.14159*d*d),60.);
  vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.);
  c+=F*D*.25*sunCol*sh*max(nl,0.)/max(nv+.15,.2);
  vec3 R=reflect(-V,N); vec3 env=mix(horCol,ambUp,clamp(R.y*1.6,0.,1.)); env=mix(ambDn*.6,env,smoothstep(-.25,.15,R.y));
  env+=sunCol*.25*pow(max(dot(R,sunDir),0.),mix(40.,4.,rough))*mix(1.,.2,rough)*mix(.3,1.,sh);
  c+=env*(F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.))*ao*(1.-rough*.75);
  for(int i=0;i<6;i++){ if(uPL[i].w<=0.)continue; vec3 l=uPL[i].xyz-P; float r=length(l); if(r>uPL[i].w)continue; l/=r;
    float k=1.-r/uPL[i].w; k*=k/(1.+r*r*.04); float q=max(dot(N,l),0.); vec3 h=normalize(l+V); float nn=max(dot(N,h),0.);
    c+=uPC[i]*k*(dif*mix(q,.5+.5*q,step(.01,trans))+F0*pow(nn,mix(120.,8.,rough))*mix(3.,.4,rough)*step(.001,q)); }
  return c;
}`;

export const VERT = /* glsl */`
${COMMON}${WAVE}
attribute vec4 aCol, aMat;
#ifdef USE_INSTANCING
attribute vec4 iD;
#endif
#ifdef SKIN
attribute vec4 aSkin; uniform mat4 uB[12];
#endif
uniform mat4 vmProj; uniform float uWind;
varying vec3 vP,vN,vO,vON; varying vec2 vU; varying vec4 vC,vM; varying float vSeed;
void main(){
  vec3 p=position,n=normal; vC=aCol; vM=aMat; vU=uv; vSeed=0.; vO=position; vON=normal;
  #ifdef SKIN
   mat4 B=uB[int(aSkin.x+.5)]*aSkin.z+uB[int(aSkin.y+.5)]*(1.-aSkin.z); p=(B*vec4(p,1.)).xyz; n=mat3(B)*n;
  #endif
  mat4 M=modelMatrix;
  #ifdef USE_INSTANCING
   M=modelMatrix*instanceMatrix; vSeed=iD.x;
   #ifdef BARK
    vU=vec2(uv.x*iD.z,uv.y*iD.w*.22+iD.x*7.);
   #endif
  #endif
  vec3 org=M[3].xyz;
  #if defined(GROW) && !defined(SHADOW)
  if(wSide>.5){ float g=smoothstep(0.,11.,wR-length(org.xz-wC.xz)-vSeed*2.); p.y*=g*(1.+sin(g*3.1416)*.22); p.xz*=mix(.1,1.,sqrt(g)); }
  #endif
  vec3 s2=vec3(dot(M[0].xyz,M[0].xyz),dot(M[1].xyz,M[1].xyz),dot(M[2].xyz,M[2].xyz));
  vec4 w=M*vec4(p,1.); vec3 N=normalize(mat3(M)*(n/s2));
  #ifdef FOLI
   float ph=org.x*.35+org.z*.27+vSeed*6.; float ww=aCol.a*uWind;
   float gust=texture2D(tNoise,org.xz*.006+uTime*.018).r; w.xz+=ww*(sin(uTime*1.3+ph)*.35+sin(uTime*2.9+ph*2.+position.y)*.18)*(.3+gust*1.6)*vec2(.8,.6);
   w.y+=ww*sin(uTime*2.1+ph+position.x*2.)*.12;
  #endif
  #ifndef SHADOW
  if(abs(wSide)>.5&&wK<1.5){ float fd=length(w.xz-wC.xz)-wR; w.y+=exp(-fd*fd*.06)*.7*min(1.,wR/10.); }
  #endif
  vP=w.xyz; vN=N;
  #ifdef VM
   gl_Position=vmProj*viewMatrix*w; gl_Position.z=(gl_Position.z/gl_Position.w*.02-.978)*gl_Position.w;
  #else
   gl_Position=projectionMatrix*viewMatrix*w;
  #endif
}`;

export const FRAG = /* glsl */`
${COMMON}${WAVE}${LIGHT}
uniform sampler2D tA,tAN,tB,tBN,tR,tRN,tMap; uniform vec4 uTint; uniform vec4 uX; // uX: per material extras
uniform float uFlash,uDiss; uniform vec4 uGS;
varying vec3 vP,vN,vO,vON; varying vec2 vU; varying vec4 vC,vM; varying float vSeed;
#ifdef A2C
#define ALPHA(a) a
#endif
mat3 cot(vec3 N,vec3 p,vec2 uv){ vec3 dp1=dFdx(p),dp2=dFdy(p); vec2 d1=dFdx(uv),d2=dFdy(uv); vec3 a=cross(dp2,N),b=cross(N,dp1);
  vec3 T=a*d1.x+b*d2.x,B=a*d1.y+b*d2.y; float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12)); return mat3(T*m,B*m,N); }
vec3 bump(vec3 N,vec2 xy,vec2 uv,float k){ return normalize(cot(N,vP,uv)*vec3(xy*k,1.)); }
vec4 tri(sampler2D t,vec3 p,vec3 w){ return texture2D(t,p.zy)*w.x+texture2D(t,p.xz)*w.y+texture2D(t,p.xy)*w.z; }
void main(){
  float edge=0.;
  #ifndef SHADOW
  if(abs(wSide)>.5){ float d=waveD(vP); if(d*wSide>0.) discard; edge=exp(-abs(d)*(wSide>0.?1.1:2.6)); }
  #endif
  vec3 N=normalize(vN); vec3 V=normalize(cameraPosition-vP); vec3 alb=vC.rgb,em=vec3(0.); float rough=.85,metal=0.,ao=1.,trans=0.,alpha=1.;
  #ifdef FOLI
   vec4 t=texture2D(tA,vU); vec2 ts=vec2(textureSize(tA,0)); vec2 dx=dFdx(vU*ts),dy=dFdy(vU*ts); float lod=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));
   alpha=t.a*(1.+lod*.10);
   #ifdef SHADOW
    if(t.a<.38) discard;
   #else
    #ifdef A2C
     alpha=clamp((alpha-.45)/max(fwidth(alpha),.02)+.5,0.,1.); if(alpha<.05) discard;
    #else
     if(alpha<.45) discard; alpha=1.;
    #endif
   #endif
   vec3 tc=t.rgb*t.rgb; float dn=fract(vSeed*7.13); alb=tc*vC.rgb*uTint.rgb*mix(.72,1.3,dn); alb=mix(alb,alb*vec3(1.35,1.12,.5),smoothstep(.6,1.,fract(vSeed*3.7))*uX.x);
   trans=uTint.a; ao=clamp(dot(vC.rgb,vec3(.34)),0.,1.); rough=uX.y; if(!gl_FrontFacing) N=mix(N,-N,.35); N=normalize(N);
  #endif
  #ifdef BARK
   vec4 t=texture2D(tA,vU),nn=texture2D(tAN,vU); vec4 t2=texture2D(tA,vU*vec2(1.,.31)+.37); alb=t.rgb*t.rgb*mix(.6,1.35,t2.a)*uTint.rgb*vC.rgb;
   N=bump(N,nn.xy*2.-1.,vU,1.5); ao=nn.a*vC.r; rough=uX.y;
   float ms=texture2D(tNoise,vP.xz*.21+vP.y*.09).r; float moss=smoothstep(.45,.7,ms+N.y*.25+uX.z*exp(-max(vO.y*20.,0.))*.5-.1)*uX.x; alb=mix(alb,vec3(.085,.115,.028)*(.4+t.a),moss);
   em=vec3(1.,.10,.06)*uX.w*smoothstep(.30,.08,t.a)*smoothstep(.5,.75,n3(vP*.7+vec3(0,-uTime*.12,0)))*7.;
  #endif
  #ifdef CARD // crossed impostors for the far forest
   vec4 t=texture2D(tMap,vU); alpha=t.a; if(alpha<.42) discard; alb=t.rgb*t.rgb*uTint.rgb*mix(.7,1.25,fract(vSeed*7.1)); alpha=1.; N=normalize(vN+vec3(0,.5,0)); trans=uTint.a; ao=.35+.65*smoothstep(0.,.7,vO.y); rough=1.;
  #endif
  #ifdef TERRAIN
   vec2 q=vP.xz; float sl=smoothstep(.80,.62,vN.y); vec4 a=texture2D(tA,q*uGS.x),an=texture2D(tAN,q*uGS.x),b=texture2D(tB,q*uGS.y),bn=texture2D(tBN,q*uGS.y);
   vec4 a2=texture2D(tA,q.yx*.083+.3); float big=texture2D(tNoise,q*.013).r,mid=texture2D(tNoise,q*.07+.4).r;
   float cov=smoothstep(.38,.62,vC.b*.9+(mid-.5)*.9+(b.a-.5)*.5); vec3 cA=a.rgb*a.rgb*(.55+a2.a*.9),cB=b.rgb*b.rgb*(.6+mid*.8);
   alb=mix(cA,cB,cov)*uTint.rgb; vec2 nx=mix(an.xy,bn.xy,cov)*2.-1.; ao=mix(an.a,bn.a,cov);
   alb*=mix(.7,1.2,big); rough=.92; float wet=0.;
   #if ERA==1
    wet=smoothstep(.56,.70,mid*.6+big*.55-vC.b*.12+vC.r*.12)*(1.-sl); alb*=mix(.62,.35,wet); rough=mix(.62,.05,wet); nx*=1.-wet; float rp=uTime*1.7; vec2 cell=floor(q*2.2); vec2 f=fract(q*2.2)-.5; float rr=hash11(dot(cell,vec2(17.,59.)));float tt=fract(rp+rr*9.); nx+=wet*normalize(f+1e-4)*sin((length(f)-tt*.5)*50.)*.22*smoothstep(.1,.0,abs(length(f)-tt*.5))*(1.-tt); ao=mix(ao,1.,wet);
   #endif
   #if ERA==2
    float cr=1.-a.a; em=vec3(1.,.09,.05)*smoothstep(.80,.97,cr)*smoothstep(.47,.72,mid)*3.2*(1.-sl)*(.7+.3*sin(uTime*1.5+big*20.)); 
   #endif
   vec3 wt=pow(abs(vN),vec3(5.));wt/=wt.x+wt.y+wt.z; vec4 r=tri(tR,vP*.16,wt),rn=tri(tRN,vP*.16,wt); alb=mix(alb,r.rgb*r.rgb*uX.xyz,sl); nx=mix(nx,(rn.xy*2.-1.)*1.4,sl); ao=mix(ao,rn.a,sl);
   N=normalize(N+vec3(nx.x,0.,nx.y)*1.05); ao*=vC.g; float far=smoothstep(90.,260.,length(vP-cameraPosition)); alb=mix(alb,uTint.rgb*vec3(.03,.045,.018)*uX.w,far); 
  #endif
  #ifdef HARD
   vec3 lp=vO,ln=abs(normalize(vON)); ln=pow(ln,vec3(5.)); ln/=ln.x+ln.y+ln.z; float ds=uX.x; metal=vM.x; rough=vC.a; alb=vC.rgb;
   if(vM.z>.5){ vec3 cp=vM.z>1.5?lp*.6:lp*.23; vec4 c=tri(tR,cp,ln),cn=tri(tRN,cp,ln); alb*=c.rgb*c.rgb*2.6; vec3 g=cn.xyz*2.-1.; N=normalize(N+(vec3(g.y,g.x,0.)*ln.z+vec3(g.x,0.,g.y)*ln.y+vec3(0.,g.x,g.y)*ln.x)*.8); ao=cn.a; }
   else { float g=tri(tNoise,lp*ds,ln).r,g2=tri(tNoise,lp*ds*4.3+.2,ln).r; rough=clamp(rough+(g-.5)*.35+(g2-.5)*.2,.06,1.); alb*=mix(.65,1.3,g)*mix(.85,1.15,g2); }
   ao*=vM.w; em=vC.rgb*vM.y*(1.+.12*sin(uTime*6.+vP.y*3.)); if(vM.y>.01) alb*=.1;
   #ifdef SKIN
    alb*=mix(vec3(1.),vec3(.55,.8,.35),smoothstep(.52,.62,n3(vO*9.))*uX.y*(1.-step(.01,vM.y))); 
    float cr=abs(n3(vO*5.+3.)-.5); em+=vec3(1.,.07,.09)*uX.z*smoothstep(.018,.0,cr)*3.;
   #endif
   #ifdef MAP
    vec4 mt=texture2D(tMap,vU); alb=mt.rgb*mt.rgb*vC.rgb; em=alb*vM.y; 
   #endif
  #endif
  #ifdef SKIN
   if(uDiss>0.){ float k=n3(vO*7.)*.75+hash31(floor(vO*28.))*.25; float e=k-uDiss*1.05+.02; if(e<0.) discard; 
   #ifndef SHADOW
    edge=max(edge,exp(-e*26.)*1.2); 
   #endif
   }
  #endif
  #ifdef SHADOW
   gl_FragColor=vec4(1.);
  #else
   vec3 c=lit(vP,N,V,alb,rough,metal,ao,trans)+em;
   #ifdef SKIN
    { float fr=pow(1.-max(dot(N,V),0.),2.6); vec3 side=normalize(cross(V,vec3(0,1,0))); c+=(horCol*1.7+ambUp*.6+sunCol*.10)*fr*(.35+.65*max(dot(N,normalize(sunDir+side*.6)),0.))*(alb*3.+.10)*ao; c+=alb*(1.-metal)*(ambUp*1.1+horCol*.7)*(max(dot(N,V),0.)*.8+.2)*ao; }
   #endif
   #ifdef VM
    vec3 up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]); vec3 K=normalize(up*1.1-rt*.55+V*.5); vec3 fl=(ambUp*1.5+horCol*.8+sunCol*.035); vec3 F=mix(vec3(.05),alb,metal); float hk=pow(max(dot(normalize(K+V),N),0.),mix(90.,8.,rough)); c+=fl*(alb*(max(dot(N,K),0.)*1.7+.35)+F*hk*mix(5.,.5,rough)+F*pow(1.-max(dot(N,V),0.),3.)*1.2);
   #endif
   c+=uFlash*vec3(3.,2.4,2.); c=mix(c,waveCol()*(5.+edge*5.),clamp(edge*.95,0.,1.));
   gl_FragColor=vec4(min(c,vec3(60.)),alpha);
  #endif
}`;

export const FSV = /* glsl */`varying vec2 vU; void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}`;

// ---------- sky, one function per era ----------
export const SKYF = /* glsl */`
float fb(vec2 p){float a=0.,k=.5;for(int i=0;i<4;i++){a+=k*texture2D(tNoise,p).r;p=p*2.03+.17;k*=.5;}return a;}
vec3 skyCol(int era,vec3 d,vec3 sd){
  float y=max(d.y,0.),m=max(dot(d,sd),0.); vec3 c;
  if(era==0){ c=mix(vec3(1.05,.72,.42),vec3(.20,.33,.46),pow(smoothstep(-.02,.75,y),.55)); c+=vec3(1.9,1.02,.42)*pow(m,7.)*.85+vec3(3.,2.1,1.2)*pow(m,60.)*1.3+vec3(40.,30.,18.)*smoothstep(.9994,.9998,m);
    vec2 q=d.xz/(y+.12)*.045+uTime*.0006; float cl=smoothstep(.42,.72,fb(q)); c=mix(c,vec3(1.35,.86,.56)*(.7+m*1.2),cl*.55*smoothstep(.02,.2,y)); }
  else if(era==1){ vec2 q=d.xz/(y+.18)*.06+uTime*vec2(.0021,.0009); float cl=fb(q),c2=fb(q*2.3+cl*.4); c=mix(vec3(.085,.135,.17),vec3(.018,.035,.055),smoothstep(0.,.6,y)); c*=.45+1.5*smoothstep(.25,.75,c2)*smoothstep(.2,.7,cl); c+=vec3(.32,.16,.07)*pow(1.-y,14.)*(.4+m); 
    c+=vec3(.5,.7,.9)*pow(m,10.)*.12*smoothstep(.65,.3,cl); }
  else { c=mix(vec3(.42,.20,.24),vec3(.018,.012,.035),pow(smoothstep(-.02,.55,y),.6));
    // eclipse: black disc, burning corona
    float a=acos(clamp(dot(d,sd),-1.,1.)); vec3 u=normalize(cross(sd,vec3(0,1,0))),v=cross(u,sd); vec2 e=vec2(dot(d,u),dot(d,v)); float an=atan(e.y,e.x),R=.135;
    float ray=texture2D(tNoise,vec2(an*.95,a*.25-uTime*.004)).r*texture2D(tNoise,vec2(an*.32+.3,uTime*.003)).r; float o=max(a-R,0.);
    c+=vec3(1.,.34,.26)*exp(-o*7.)*(.35+ray*3.2)+vec3(1.,.78,.70)*exp(-o*60.)*4.5; c=mix(c,vec3(.004,.002,.006),smoothstep(R+.002,R-.002,a));
    // broken sky: long glowing fractures
    vec2 q=d.xz/(y+.25); float f=abs(texture2D(tNoise,q*.07+.2).r+.35*texture2D(tNoise,q*.23).r-.62); c+=vec3(1.,.16,.30)*smoothstep(.016,.0,f)*smoothstep(.05,.3,y)*step(R,a)*(1.1+.5*sin(uTime*.7+q.x));
    c+=vec3(.9,.85,1.)*step(.9975,hash31(floor(d*210.)))*smoothstep(.12,.5,y)*step(R,a)*.8;
  }
  return c;
}`;
export const SKY = /* glsl */`
${COMMON}${SKYF}
varying vec2 vU; uniform mat4 iVP; uniform vec3 uCam,sdA,sdB,wC; uniform int eA,eB; uniform float wR,wOn;
void main(){ vec4 h=iVP*vec4(vU*2.-1.,1.,1.); vec3 d=normalize(h.xyz/h.w-uCam);
  vec3 c=skyCol(eA,d,sdA);
  if(wOn>.5){ float w=clamp(log(max(wR,1.)/60.)/2.1,0.,1.)*1.35-.12; float n=texture2D(tNoise,vec2(atan(d.x,-d.z)*.6,d.y*.6)).r*.3; float k=w-(d.y*.85+n)+.0; vec3 b=skyCol(eB,d,sdB); c=mix(c,b,smoothstep(0.,.03,k)); c+=(eB==0?vec3(1.,.6,.2):eB==1?vec3(.3,.8,1.):vec3(1.,.1,.2))*exp(-abs(k)*28.)*step(.001,w)*4.; }
  gl_FragColor=vec4(c,1.); }`;

// ---------- volumetric light: marched against the real shadow map ----------
export const VOL = /* glsl */`
${COMMON}
varying vec2 vU; uniform sampler2D tD; uniform mat4 iVP; uniform vec3 uCam; uniform vec2 uPx;
struct E{vec3 sd,sc,amb;vec4 f;vec4 g;}; // f: density,height,base,uniform  g: mist noise, phase g, sun boost, far visibility
uniform vec3 sdA,scA,faA,sdB,scB,faB; uniform vec4 ffA,fgA,ffB,fgB; uniform mat4 mA,mB; uniform sampler2DShadow sA,sB; uniform vec4 uPL[6]; uniform vec3 uPC[6];
uniform vec3 wC; uniform float wR,wOn,uSkyL;
float vis(int b,vec3 p,float fv){ vec3 s=((b==0?mA:mB)*vec4(p,1.)).xyz; vec2 e=abs(s.xy-.5); float o=max(e.x,e.y); if(o>.5||s.z>1.)return fv; float v=b==0?texture(sA,vec3(s.xy,s.z-.0008)):texture(sB,vec3(s.xy,s.z-.0008)); return mix(v,fv,smoothstep(.42,.5,o)); }
float hg(float c,float g){float g2=g*g;return (1.-g2)/pow(1.+g2-2.*g*c,1.5)*.0796;}
void main(){
  float z=texture2D(tD,vU).r; vec4 h=iVP*vec4(vU*2.-1.,z*2.-1.,1.); vec3 P=h.xyz/h.w; vec3 rd=P-uCam; float L=length(rd); rd/=L; if(z>=1.)L=uSkyL; L=min(L,900.);
  vec2 ip=mod(gl_FragCoord.xy,4.); float dj=fract(dot(floor(ip),vec2(.75487766,.56984029))); 
  float phA=hg(dot(rd,sdA),fgA.y)+.035, phB=hg(dot(rd,sdB),fgB.y)+.035;
  float T=1.; vec3 S=vec3(0.); float tp=0.; const float N=float(STEPS); float K=log(L*.5+1.);
  for(float i=0.;i<N;i++){
    float te=(exp(K*(i+1.)/N)-1.)*2.; float t=mix(tp,te,dj); float dt=te-tp; tp=te; vec3 p=uCam+rd*t;
    bool b=wOn>.5&&distance(p,wC)<wR; vec4 f=b?ffB:ffA,g=b?fgB:fgA;
    float n=texture2D(tNoise,p.xz*.0125+vec2(uTime*.004,p.y*.012)).r*.65+texture2D(tNoise,p.xz*.043-vec2(uTime*.009,p.y*.03)).r*.35; n=smoothstep(.32,.68,n);
    float de=f.x*exp(-max(p.y-f.z,0.)/f.y)*mix(1.,n*1.9,g.x)+f.w;
    float v=vis(b?1:0,p,g.w); vec3 Lc=(b?scB*phB:scA*phA)*v*g.z+(b?faB:faA);
    for(int j=0;j<6;j++){ if(uPL[j].w<=0.)continue; vec3 l=uPL[j].xyz-p; float r=length(l),k=max(1.-r/(uPL[j].w*1.2),0.); Lc+=uPC[j]*k*k/(1.+r*r*.18)*.55; }
    if(wOn>.5){ float sh=abs(distance(p,wC)-wR); Lc+=exp(-sh*.9)*vec3(.6)*min(1.,wR*.1); }
    float a=exp(-de*dt); S+=T*(1.-a)*Lc; T*=a; if(T<.01)break;
  }
  gl_FragColor=vec4(S,T);
}`;
export const VBLUR = /* glsl */`precision highp float; varying vec2 vU; uniform sampler2D tV,tD; uniform vec2 uPx; uniform vec2 uNF;
float ld(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){ float d=ld(texture2D(tD,vU).r); vec4 s=vec4(0.); float w=0.; for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){ vec2 u=vU+(vec2(x,y)+.5)*uPx; float dd=ld(texture2D(tD,u).r); float k=1./(.02+abs(dd-d)/max(d,.1)); s+=texture2D(tV,u)*k; w+=k; } gl_FragColor=s/w; }`;
export const COMBINE = /* glsl */`precision highp float; varying vec2 vU; uniform sampler2D tC,tV,tD; uniform vec2 uPx; uniform vec2 uNF; uniform float uAO;
float ld(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){ vec3 c=texture2D(tC,vU).rgb; float z=texture2D(tD,vU).r,d=ld(z); vec4 s=vec4(0.); float w=0.;
  for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec2 u=vU+(vec2(x,y)-.5)*uPx; float dd=ld(texture2D(tD,u).r); float k=1./(.01+abs(dd-d)/max(d,.1)); s+=texture2D(tV,u)*k; w+=k; } s/=w;
  if(uAO>0.&&z<1.&&d>1.1){ float o=0.; float a0=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283; float R=clamp(.55/d,.004,.09); for(int i=0;i<10;i++){ float fi=float(i),a=a0+fi*2.4; vec2 u=vU+vec2(cos(a),sin(a)*1.7)*R*sqrt((fi+.6)/10.); float q=d-ld(texture2D(tD,u).r); o+=smoothstep(.02,.25,q)*smoothstep(1.6,.5,q); } c*=1.-o/10.*uAO*smoothstep(60.,20.,d); }
  gl_FragColor=vec4(c*s.a+s.rgb,1.); }`;
export const DOWN = /* glsl */`precision highp float; varying vec2 vU; uniform sampler2D tC; uniform vec2 uPx; uniform float uF;
void main(){ vec3 a=texture2D(tC,vU+uPx*vec2(-1,-1)).rgb,b=texture2D(tC,vU+uPx*vec2(1,-1)).rgb,c=texture2D(tC,vU+uPx*vec2(-1,1)).rgb,d=texture2D(tC,vU+uPx*vec2(1,1)).rgb,e=texture2D(tC,vU).rgb;
 if(uF>.5){ a/=1.+max(a.r,max(a.g,a.b));b/=1.+max(b.r,max(b.g,b.b));c/=1.+max(c.r,max(c.g,c.b));d/=1.+max(d.r,max(d.g,d.b));e/=1.+max(e.r,max(e.g,e.b)); vec3 s=(a+b+c+d)*.15+e*.4; s/=max(1.-max(s.r,max(s.g,s.b)),.02); gl_FragColor=vec4(min(s,vec3(30.)),1.);} else gl_FragColor=vec4((a+b+c+d)*.15+e*.4,1.); }`;
export const UP = /* glsl */`precision highp float; varying vec2 vU; uniform sampler2D tC; uniform vec2 uPx; void main(){ vec3 s=texture2D(tC,vU).rgb*4.; s+=(texture2D(tC,vU+uPx*vec2(1,0)).rgb+texture2D(tC,vU+uPx*vec2(-1,0)).rgb+texture2D(tC,vU+uPx*vec2(0,1)).rgb+texture2D(tC,vU+uPx*vec2(0,-1)).rgb)*2.; s+=texture2D(tC,vU+uPx).rgb+texture2D(tC,vU-uPx).rgb+texture2D(tC,vU+uPx*vec2(1,-1)).rgb+texture2D(tC,vU+uPx*vec2(-1,1)).rgb; gl_FragColor=vec4(s/16.,1.); }`;
export const DOF = /* glsl */`precision highp float; varying vec2 vU; uniform sampler2D tC,tD; uniform vec2 uPx,uNF; uniform vec2 uDof; uniform float uAsp;
float ld(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
float coc(float d){return clamp((1./uDof.x-1./d)*uDof.y*sign(1.),-1.,1.);}
void main(){ float d=ld(texture2D(tD,vU).r); float c0=abs(coc(d)); vec3 s=texture2D(tC,vU).rgb; float w=1.; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.28;
 for(int i=1;i<40;i++){ float f=float(i),r=sqrt(f/40.),a=f*2.39996+j; vec2 u=vU+vec2(cos(a)/uAsp,sin(a))*r*.022; float dd=ld(texture2D(tD,u).r); float c=abs(coc(dd)); if(dd>d)c=min(c,c0*1.6); float k=smoothstep(r-.12,r+.06,c); s+=min(texture2D(tC,u).rgb,vec3(18.))*k; w+=k; } gl_FragColor=vec4(s/w,1.); }`;
export const FINAL = /* glsl */`
${COMMON}
varying vec2 vU; uniform sampler2D tC,tB,tD; uniform vec2 uRes,uNF; uniform mat4 iVP; uniform vec3 uCam; uniform vec3 wC; uniform float wR,wOn,wStyle;
uniform vec4 uGr; // exposure, saturation, contrast, lift
uniform vec3 uTi,uSh; uniform float uHurt,uLid,uGlitch,uBar,uFade,uWhite,uFocus,uAsp;
vec3 aces(vec3 x){ x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x; vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.4329510)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
void main(){
  vec2 u=vU,c=vU-.5; float r2=dot(c*vec2(uAsp,1.),c*vec2(uAsp,1.)); vec3 shell=vec3(0.); float ca=.0006+uHurt*.004;
  vec3 wc=wStyle<.5?vec3(1.,.62,.18):wStyle<1.5?vec3(.35,.85,1.):vec3(1.,.13,.22);
  if(wOn>.5){ // the wave is a refracting bubble: find where this ray leaves it
    vec4 h=iVP*vec4(vU*2.-1.,1.,1.); vec3 rd=normalize(h.xyz/h.w-uCam),oc=uCam-wC; float b=dot(oc,rd),q=dot(oc,oc)-wR*wR,di=b*b-q; vec4 hp=iVP*vec4(vU*2.-1.,texture2D(tD,vU).r*2.-1.,1.); float dist=length(hp.xyz/hp.w-uCam);
    if(di>0.){ float t=-b+sqrt(di); float k=1.-abs(dot(rd,normalize(oc+rd*t))); float near=exp(-wR*.05); if(t>0.&&t<dist+4.){ float rip=sin(t*3.-uTime*40.)*.5+.5; u+=c*near*(.05*rip*k-.03); shell=wc*near*(.10+k*.5+pow(rip,6.)*.10); } }
    float f=(dist-wR); float g=exp(-f*f*.10); u-=normalize(c+1e-5)*g*.016*exp(-wR*.012); ca+=.006*exp(-wR*.03)+g*.006; }
  if(uGlitch>0.){ float row=floor(vU.y*36.+floor(uTime*24.)*7.); float g=step(1.-uGlitch*.55,hash11(row))*(hash11(row+3.)-.5); u.x+=g*.12*uGlitch; ca+=.012*uGlitch; }
  vec2 o=c*ca*(1.+r2*6.);
  vec3 col=vec3(texture2D(tC,u+o).r,texture2D(tC,u).g,texture2D(tC,u-o).b);
  vec3 bl=texture2D(tB,u).rgb*.167; col=mix(col,bl,.07)+bl*.05+shell; col+=uWhite*vec3(1.3,1.25,1.15)*3.;
  col*=uGr.x; col=mix(col,col*vec3(1.),1.); col=aces(col);
  float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,uGr.y); col=mix(col*mix(uSh,vec3(1.),smoothstep(0.,.5,l)),col,.0)*mix(vec3(1.),uTi,smoothstep(.2,.9,l)); col=(col-.4)*uGr.z+.4; col=max(col,0.)+uGr.w*uSh*(1.-l);
  col*=1.-smoothstep(.12,.95,r2)*.42;
  col=mix(col,vec3(.5,.02,.01)*(l+.15),uHurt*smoothstep(.05,.7,r2)*.95);
  col=pow(max(col,0.),vec3(1./2.2));
  float gr=hash31(vec3(gl_FragCoord.xy,mod(floor(uTime*24.),64.)))-.5; col+=gr*.020*(1.-l*.6);
  if(uLid<1.){ float e=abs(c.y)*2.+c.x*c.x*1.1; col*=smoothstep(uLid*1.45,uLid*1.45-.28,e)*smoothstep(0.,.12,uLid); }
  col*=step(uBar,vU.y)*step(uBar,1.-vU.y); col*=1.-uFade; gl_FragColor=vec4(col,1.);
}`;

// ---------- particles: one instanced quad system for sparks, tracers, beams, smoke, leaves ----------
export const PV = /* glsl */`precision highp float; attribute vec4 iP,iA,iC,iT; varying vec2 vU; varying vec4 vC,vT; varying vec3 vW;
void main(){ vec3 cam=cameraPosition,p=iP.xyz; vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec2 q=position.xy; float s=iP.w;
 float al=length(iA.xyz); if(al>.0001){ vec3 ax=iA.xyz; vec3 v=normalize(cam-p); vec3 sd=normalize(cross(ax,v)); p+=sd*q.x*s+ax*q.y; } else { float c=cos(iA.w),n=sin(iA.w); q=vec2(q.x*c-q.y*n,q.x*n+q.y*c); p+=(r*q.x+u*q.y)*s; }
 vU=position.xy*.5+.5; vU=position.xy; vC=iC; vT=iT; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const PF = /* glsl */`${COMMON}
varying vec2 vU; varying vec4 vC,vT; varying vec3 vW; uniform sampler2D tD; uniform vec2 uRes,uNF; uniform vec3 uLit;
float ld(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){ float d=ld(texture2D(tD,gl_FragCoord.xy/uRes).r),m=ld(gl_FragCoord.z); float soft=clamp((d-m)/vT.z,0.,1.); if(soft<=0.)discard; float r=length(vU),a;
 int k=int(vT.x+.5); vec3 c=vC.rgb;
 if(k==0){ a=exp(-r*r*4.5)*smoothstep(1.,.7,r); }                                   // glow
 else if(k==1){ a=exp(-vU.x*vU.x*7.)*smoothstep(1.,.2,abs(vU.y)); c+=c*exp(-vU.x*vU.x*50.)*2.; } // streak
 else if(k==2){ float n=n3(vec3(vU*4.+vT.w*13.,vT.w*7.)); a=smoothstep(1.,.15,r+(n-.5)*1.3)*.8; c*=uLit*(.6+n); } // smoke
 else if(k==3){ a=smoothstep(.10,.0,abs(r-.86))+exp(-abs(r-.86)*9.)*.35; a*=smoothstep(1.,.96,r); } // ring
 else if(k==4){ vec2 q=vU; a=smoothstep(.0,.12,1.-abs(q.y)-abs(q.x)*(2.2+q.y)); c*=uLit*(1.-.5*step(0.,q.x)); }    // leaf / shard
 else { float an=atan(vU.y,vU.x); a=exp(-r*5.)*(.5+pow(abs(sin(an*2.5+vT.w*9.)),6.)*3.)*smoothstep(1.,.3,r); }     // muzzle star
 a*=vC.a*soft; gl_FragColor=vec4(c*a,a*(1.-vT.y)); }`;
// ambient weather box that wraps around the camera: pollen, rain, or rising ash
export const AV = /* glsl */`precision highp float; attribute vec4 iR; uniform float uTime,uKind; uniform vec3 uBox; varying vec2 vU; varying float vA,vS; varying vec3 vW;
void main(){ vS=iR.w; vec3 c=cameraPosition; vec3 v=uKind<.5?vec3(.25,-.06,.15):uKind<1.5?vec3(1.6,-17.,.8):vec3(.5,.65,-.3); vec3 b=uBox; vec3 p=iR.xyz*b+v*uTime*(.6+iR.w*.8); if(uKind<.5||uKind>1.5)p+=vec3(sin(uTime*.7+iR.w*40.),cos(uTime*.5+iR.x*30.),sin(uTime*.6+iR.y*50.))*.5; p=mod(p-c+b*.5,b)-b*.5+c;
 vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec2 q=position.xy; float s=uKind<.5?.007+iR.w*.009:.012+iR.w*.03;
 if(uKind>.5&&uKind<1.5) p+=r*q.x*.0045+normalize(v)*q.y*.30; else { float a=uTime*(iR.w-.5)*3.; q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a)); p+=(r*q.x+u*q.y)*s; }
 vec3 dc=p-c; vA=smoothstep(.4,1.4,length(dc))*smoothstep(b.x*.5,b.x*.25,length(dc)); vU=position.xy; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const AF = /* glsl */`${COMMON}
varying vec2 vU; varying float vA,vS; varying vec3 vW; uniform float uKind; uniform sampler2D tD; uniform vec2 uRes,uNF; uniform vec3 uLit; uniform mat4 shM; uniform sampler2DShadow tSh; uniform float uAmt;
float ld(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){ float d=ld(texture2D(tD,gl_FragCoord.xy/uRes).r),m=ld(gl_FragCoord.z); if(d<m)discard; vec3 s=(shM*vec4(vW,1.)).xyz; float v=texture(tSh,vec3(s.xy,s.z-.001)); float r=length(vU),a; vec3 c;
 if(uKind<.5){ a=smoothstep(1.,.1,r)*mix(.06,1.,v); c=vec3(2.6,1.9,.95); } else if(uKind<1.5){ a=smoothstep(1.,.0,abs(vU.x))*(1.-vU.y*vU.y)*.11; c=uLit*1.6+.1; } else { a=smoothstep(1.,.6,abs(vU.x)+abs(vU.y))*.8; c=mix(vec3(.05,.04,.05),vec3(5.,.7,.4),step(.8,vS)); }
 a*=vA*uAmt; gl_FragColor=vec4(c*a,a*(uKind<.5?0.:uKind<1.5?.2:.6)); }`;
