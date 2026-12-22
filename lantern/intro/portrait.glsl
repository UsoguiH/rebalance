#version 300 es
precision highp float; precision highp int;
// THE DROWNED ONE. A cracked clay face in black water, a fire still burning in its skull. Marched once per pose into a picture.
layout(location=0) out vec4 o0;      // the lit face (square root) and, in alpha, the fire
layout(location=1) out vec4 o1;      // the wheel behind it, its light on the back of the head, nearness, water
uniform vec4 uRect;                  // picture size, offset of this strip
uniform vec4 uTurn;                  // yaw, pitch, roll, how far the jaw has dropped
uniform float uFov;
uniform vec4 uPose;                  // eyes open, water height, camera distance, seed of the water
#define sat(x) clamp(x,0.,1.)
float h1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
vec3 h3(vec3 p){ return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453); }
float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }
// distance to the nearest border between shards
float shards(vec3 x){ vec3 n=floor(x),f=fract(x),mg=vec3(0.),mr=vec3(0.); float md=8.; for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec3 g=vec3(i,j,k),r=g+h3(n+g)-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } }
  md=8.; for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec3 g=mg+vec3(i,j,k),r=g+h3(n+g)-f; if(dot(mr-r,mr-r)>1e-5) md=min(md,dot(.5*(mr+r),normalize(r-mr))); } return md; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float ell(vec3 p,vec3 c,vec3 r){ p-=c; float k0=length(p/r),k1=length(p/(r*r)); return k0*(k0-1.)/max(k1,1e-4); }
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){ vec3 q=p-a,d=b-a; float h=sat(dot(q,d)/dot(d,d)); return length(q-d*h)-mix(r0,r1,h); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec3 headSpace(vec3 p){ p-=vec3(0.,-.75,-.12); p.xy*=rot(uTurn.z); p.yz*=rot(uTurn.y); p.xz*=rot(uTurn.x); return p-vec3(0.,.75,.12); }
const vec3 HOLE=vec3(-.44,.86,.40);
// the missing piece of the skull: a broken polygon, not a circle
float gone(vec3 q){ vec3 d=q-HOLE; float a=dot(d,normalize(vec3(1.,.25,-.1)))-.24, b=dot(d,normalize(vec3(-.75,.55,.5)))-.23, c=dot(d,normalize(vec3(.05,-.75,.8)))-.20, e=dot(d,normalize(vec3(-.55,-.85,.2)))-.25, f=dot(d,normalize(vec3(.55,.75,.3)))-.23; return max(max(max(a,b),max(c,e)),f); }
float skin(vec3 q){
  vec3 m=vec3(abs(q.x),q.yz); float J=uTurn.w;
  float d=ell(q,vec3(0.,.36,-.12),vec3(.79,.84,.95));                                         // skull
  d=smin(d,ell(q,vec3(0.,-.08,.20),vec3(.60,.72,.60)),.22);                                    // the face hangs from it
  d=smin(d,cap(m,vec3(.0,.215,.80),vec3(.42,.235,.62),.085,.075),.14);                          // brow
  d=smax(d,-ell(m,vec3(.275,.055,.86),vec3(.205,.150,.235)),.10);                              // sockets
  d=smin(d,cap(m,vec3(.34,-.115,.66),vec3(.62,.02,.28),.10,.08),.16);                           // cheekbones
  d=smax(d,-ell(m,vec3(.47,-.42,.62),vec3(.17,.30,.24)),.22);                                  // hollow cheeks
  d=smin(d,cap(q,vec3(0.,.20,.79),vec3(0.,-.125,.985),.046,.066),.10);                          // nose
  d=smin(d,ell(m,vec3(.078,-.150,.875),vec3(.050,.046,.075)),.075); d=smax(d,-ell(m,vec3(.044,-.205,.925),vec3(.024,.020,.050)),.022);
  d=smax(d,-cap(q,vec3(0.,-.215,.945),vec3(0.,-.315,.93),.020,.026),.05);
  vec3 j=q; j.y+=J*.30*smoothstep(-.30,-.52,q.y); j.z+=J*.06*smoothstep(-.30,-.6,q.y);
  d=smin(d,ell(j,vec3(0.,-.60,.42),vec3(.36,.25,.42)),.18); d=smin(d,length(j-vec3(0.,-.70,.72))-.135,.16);      // jaw and chin
  d=smin(d,cap(vec3(m.x,q.yz),vec3(0.,-.345,.862),vec3(.19,-.385,.735),.036,.012),.075);        // upper lip
  d=smin(d,cap(vec3(m.x,j.yz),vec3(0.,-.438,.850),vec3(.17,-.405,.742),.040,.012),.075);        // lower lip
  { float w=.175-.03*J; vec3 c=vec3(0.,-.390-.30*(q.x*q.x)*0.-.15*J,.86); d=smax(d,-ell(q,c,vec3(w,.0085+.165*J,.30+.25*J)),.016); }      // the mouth
  float lid=ell(m,vec3(.272,.045,.662),vec3(.175,.142,.150)); lid=smax(lid,-(abs(m.y+.030-2.0*(m.x-.27)*(m.x-.27))-.0035),.010);
  float d0=d; d=mix(smin(d,lid,.065),smax(d,-ell(m,vec3(.272,.040,.74),vec3(.135,.085+.02*J,.30)),.045),min(uPose.x,1.));            // shut: a swollen lid with a seam. Open: nothing behind it
  // awake: the lids have parted, and there is something behind them after all
  if(uPose.x>1.5){ d=d0; float lx=(m.x-.272)/.158, ap=abs(m.y-.044-.10*(m.x-.272))-.074*(1.-lx*lx); float l2=smax(ell(m,vec3(.272,.045,.662),vec3(.180,.150,.158)),-max(ap,.60-m.z),.014); d=min(smin(d,l2,.055),length(m-vec3(.272,.045,.664))-.139); }
  { vec3 e=m-vec3(.775,.02,-.06); e.xz*=rot(-.35); float a=length(vec2(length(e.yz*vec2(.72,1.))-.135,e.x))-.036; a=smin(a,ell(e,vec3(-.02,-.02,-.01),vec3(.03,.13,.09)),.05); d=smin(d,a,.045); }     // ears
  return d; }
float map(vec3 p){
  vec3 q=headSpace(p); float d=skin(q), hol=smax(d+.075,-(q.y+.55),.1);                        // a clay vessel: seven hundredths thick
  float g=gone(q)+(n3(q*9.)-.5)*.05; if(g<.25){ d=max(d,-max(g,-(d+.30))); }
  vec3 b=vec3(abs(p.x),p.yz); float nk=cap(p,vec3(0.,-.55,-.18),vec3(0.,-1.7,-.30),.35,.44); nk=smin(nk,cap(b,vec3(.30,-.45,-.05),vec3(.07,-1.32,.22),.07,.07),.13); nk=smin(nk,ell(p,vec3(0.,-1.95,-.35),vec3(1.75,.62,.70)),.35); nk=smin(nk,cap(b,vec3(.10,-1.40,.27),vec3(1.10,-1.36,.05),.065,.06),.12);
  return smin(d,nk,.10); }
vec3 nrm(vec3 p,float e){ vec2 k=vec2(1.,-1.); return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e)); }
float march(vec3 ro,vec3 rd,float t,float far,int n){ for(int i=0;i<n;i++){ float d=map(ro+rd*t); if(d<.0008*t) return t; t+=d*.82; if(t>far) break; } return -1.; }
float shadow(vec3 p,vec3 l,float k){ float r=1.,t=.03; for(int i=0;i<34;i++){ float h=map(p+l*t); r=min(r,k*h/t); t+=clamp(h,.018,.16); if(r<.004||t>3.2) break; } return sat(r); }
float occ(vec3 p,vec3 n){ float s=0.,k=1.; for(int i=1;i<6;i++){ float h=.055*float(i); s+=(h-map(p+n*h))*k; k*=.72; } return sat(1.-2.1*s); }
// the wheel of the gate, far behind the head
vec2 wheel(vec3 ro,vec3 rd){ float t=(-2.6-ro.z)/rd.z; vec2 q=(ro+rd*t).xy-vec2(0.,.42); float r=length(q),a=atan(q.y,q.x); float seg=16.,s=abs(fract(a/6.28318*seg)-.5); float w=smoothstep(.04,.065,s*r*6.2832/seg*.5);
  float ring=w*smoothstep(1.56,1.585,r)*smoothstep(2.16,2.13,r)*(.55+.45*smoothstep(1.55,2.1,r)), thin=smoothstep(.016,.004,abs(r-1.42))+smoothstep(.022,.006,abs(r-2.30)); return vec2(ring+thin*.8,exp(-max(0.,abs(r-1.86)-.3)*2.4)); }
void shadeAt(vec3 p,vec3 rd,out vec3 col,out float fire,out float back){
  vec3 q=headSpace(p), n=nrm(p,.0016), v=-rd; float in0=sat(-(skin(q)+.03)*24.), isHead=smoothstep(-.95,-.72,q.y);      // inside the vessel
  // clay: wet, stained, split into shards
  float sc[5]; for(int i=0;i<5;i++) sc[i]=shards(i==4?q*4.6+7.:(q+(i==0?vec3(0.):i==1?vec3(.012,0,0):i==2?vec3(0,.012,0):vec3(0,0,.012)))*1.75+vec3(3.1,.7,2.)); float s1=sc[0], s2=sc[4]; float g1=n3(q*2.3+4.), g2=n3(q*5.+1.); float big=(1.-smoothstep(.0,.020+.022*g1,s1))*smoothstep(.36,.60,g1+.28*smoothstep(.9,.1,length(q-HOLE))), hair=(1.-smoothstep(.0,.030,s2))*smoothstep(.55,.72,g2);
  float f0=fbm(q*3.2), f1=fbm(q*11.+f0*2.), f2=n3(q*70.); float g0=fbm(q*9.); vec3 g=vec3(fbm(q*9.+vec3(.03,0,0))-g0,fbm(q*9.+vec3(0,.03,0))-g0,fbm(q*9.+vec3(0,0,.03))-g0);
  { vec3 gc=vec3(sc[1]-s1,sc[2]-s1,sc[3]-s1)/.012; n=normalize(n-g*2.6-gc*.35*smoothstep(.075,.0,s1)*smoothstep(.36,.60,g1)); }
  float streak=n3(vec3(q.x*15.,q.y*1.1,q.z*15.)); float m=abs(q.x); float tear=smoothstep(.055,.012,abs(m-.27-.03*sin(q.y*9.)))*smoothstep(.02,-.12,q.y)*smoothstep(-1.,-.2,q.y)*step(.2,q.z);
  vec3 alb=mix(vec3(.300,.262,.215),vec3(.52,.470,.395),smoothstep(.30,.72,f0)); alb*=.74+.42*f1; alb=mix(alb,alb*vec3(.42,.47,.44),smoothstep(.45,.75,streak)*.55*smoothstep(-.9,.4,-n.y+.6)); alb=mix(alb,vec3(.045,.050,.045),tear*.78);
  alb=mix(alb,vec3(.055,.046,.038),big*.95); alb=mix(alb,alb*.42,hair*.8); alb=mix(alb,vec3(.16,.095,.062),in0);
  float low=smoothstep(.34,-.05,p.y-uPose.y); alb*=mix(1.,.42,low); float rough=mix(.44,.16,max(low,tear))+.24*f2*(1.-low);
  float ao=occ(p,n); vec3 L=normalize(vec3(-.34,1.,.50)); float nl=sat(dot(n,L)), sh=nl>0.?shadow(p+n*.012,L,7.):0.; vec3 H=normalize(L+v); float a=rough*rough,a2=a*a,nh=sat(dot(n,H)),D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.)); float fr=.045+.955*pow(1.-sat(dot(v,H)),5.);
  col=alb*vec3(1.,.93,.80)*nl*sh*2.1+vec3(1.,.95,.86)*min(D*fr*.25,7.)*nl*sh*1.9;
  vec3 L2=normalize(vec3(.9,.10,-.55)); col+=(alb*.7+.10*pow(1.-sat(dot(n,v)),3.))*vec3(.24,.40,.42)*sat(dot(n,L2))*.34*ao; col+=alb*vec3(.020,.034,.036)*(.5+.5*n.y)*ao*ao; col*=1.-.55*big;
  // the fire: seen where the vessel is open, licking the broken rim, leaking from the cracks near it
  float dh=length(q-HOLE), rim=smoothstep(.07,.0,abs(gone(q)))*smoothstep(.42,.24,dh); vec3 lf=vec3(-.05,.28,.10)-q; float il=1./(.35+dot(lf,lf)*2.2)*sat(dot(nrm(p,.004),normalize(p-p+lf))*.6+.4);
  float eyeIn=uPose.x*in0*smoothstep(.45,.75,q.z)*step(q.y,.3); fire=isHead*(in0*(1.1*il*(.45+1.1*f0)+.10)+rim*.55*(.4+.9*f0)+big*(1.25*smoothstep(1.25,.10,dh)*(.35+1.1*f0))*(1.-in0)+hair*.35*smoothstep(.8,.1,dh)); fire*=1.-.55*eyeIn; fire+=isHead*.045*smoothstep(.75,.2,dh);
  back=pow(1.-sat(dot(n,v)),2.2)*sat(.35-n.z)*ao*ao*(1.-in0)*2.2;
  // the same eye that stood behind the gate: black, wet, a ring of fire, and it looks at whoever is looking
  if(uPose.x>1.5){ vec3 c=vec3(sign(q.x)*.272,.045,.664),e=(q-c)/.139; if(length(e)<1.035&&q.z>.60){ vec3 g_=normalize(headSpace(vec3(0.,.03,uPose.z))-c),t1=normalize(cross(g_,vec3(0.,1.,0.))),t2=cross(t1,g_); e=normalize(e); float a_=acos(clamp(dot(e,g_),-1.,1.)),an=atan(dot(e,t2),dot(e,t1)),pu=uPose.x-2.,R0=.50;
    float fb=n3(vec3(cos(an)*9.,sin(an)*9.,a_*5.)),fc=n3(vec3(cos(an)*24.,sin(an)*24.,a_*3.+4.)); float ir=smoothstep(pu,pu+.030,a_)*smoothstep(R0,R0-.06,a_), u_=sat((a_-pu)/(R0-pu)); float lidS=smoothstep(.0,.05,.074*(1.-pow((abs(q.x)-.272)/.158,2.))-(q.y-.044)); vec3 r_=reflect(rd,normalize(nrm(p,.0016))); float sp=pow(sat(dot(r_,normalize(vec3(-.34,.85,.75)))),90.);
    col=vec3(.010,.009,.010)+vec3(.05,.012,.010)*smoothstep(R0,1.1,a_)*n3(vec3(an*7.,a_*9.,1.))+vec3(1.)*sp*2.2; fire=ir*(.55+1.9*fb*fc+1.3*exp(-u_*4.5)+.5*smoothstep(.75,.95,u_)*fb)*mix(.45,1.,lidS)*.80+.05*smoothstep(R0+.35,R0,a_)*(1.-ir)*step(pu,a_); back=0.; } } }
void main(){
  vec2 px=(gl_FragCoord.xy+uRect.zw)/uRect.xy; vec3 C=vec3(0.),ro=vec3(0.,.06,uPose.z); vec3 O=vec3(0.); vec4 A=vec4(0.); float F=0.;
  for(int s=0;s<AA;s++){ vec2 j=AA==1?vec2(0.):vec2(float(s&1)-.5+.25*float(s>>1),float(s>>1)-.5+.25*float(1-(s&1)))*.5/uRect.xy; vec2 u=(px+j)*2.-1.; u.x*=uRect.x/uRect.y; vec3 rd=normalize(vec3(u*uFov,-1.));
    vec3 c=vec3(0.),p0=ro,d0=rd,k=vec3(1.); float f=0.,bk=0.,wa=0.,near=0.; vec2 wh=vec2(0.);
    // first the eye, then, where it meets the black water, whatever stands in it
    for(int b=0;b<2;b++){ float t0=b==0?uPose.z-1.75:.02, t=march(p0,d0,t0,b==0?uPose.z+3.:5.,b==0?110:70), tw=b==0&&d0.y<-1e-4?(uPose.y-p0.y)/d0.y:-1.;
      if(t>0.&&(tw<0.||t<tw)){ vec3 hc; float hf,hb; shadeAt(p0+d0*t,d0,hc,hf,hb); c+=hc*k.x; f+=hf*k.y; bk+=hb*k.z; if(b==0) near=sat(1.-(t-uPose.z+1.2)*.5); break; }
      if(tw>0.&&tw<uPose.z+5.){ vec3 p=p0+d0*tw; float r=length(p.xz+vec2(0.,.05)); float rp=sin(r*15.-uPose.w*2.)*exp(-abs(r-1.0)*1.3)*.030; vec2 dn=vec2(fbm(vec3(p.xz*vec2(2.2,3.6),uPose.w))-.5,fbm(vec3(p.xz*vec2(2.4,3.2)+9.,uPose.w))-.5)*.11+normalize(p.xz+1e-4)*rp; vec3 n=normalize(vec3(dn.x,1.,dn.y)),rr=reflect(d0,n); rr.y=abs(rr.y);
        float fr=.05+.95*pow(1.-sat(dot(n,-d0)),4.); k=vec3(fr*1.25,fr*1.3,fr); c+=vec3(.0025,.0055,.0060); wa=1.; near=.3; p0=p+n*.02; d0=rr; continue; }
      wh=wheel(p0,d0)*(b==0?1.:k.z*1.2); if(b==0) c+=vec3(.0035,.0060,.0065)*exp(-abs(px.y-.55)*2.); break; }
    O+=min(c,vec3(6.)); F+=min(f,4.); A+=vec4(min(wh.x,2.),min(bk+wh.y*.10,2.),near,wa); }
  float k=1./float(AA); O*=k; O=O/(1.+O*.30); float dth=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.; o0=vec4(sqrt(sat(O))+dth,sqrt(sat(F*k*.4))); o1=vec4(sqrt(sat(A.x*k*.5)),sqrt(sat(A.y*k*.5)),A.z*k,A.w*k); }
