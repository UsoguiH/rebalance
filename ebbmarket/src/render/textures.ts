import {
  GLSL3, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, OrthographicCamera, PlaneGeometry,
  RepeatWrapping, RGBAFormat, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, UnsignedByteType, WebGLArrayRenderTarget,
  WebGLRenderer, WebGLRenderTarget, type Texture,
} from 'three';
import { FULLSCREEN_VS, NOISE } from './glsl';
import { LAYER_COUNT, LAYER_NAMES } from './layers';

/**
 * Each entry fills: A albedo (sRGB-ish values, linearised afterwards), H height 0..1, R roughness,
 * M metalness, O occlusion. `n` is normal strength, in texture-height units.
 * Plaster, paint, canvas and ceramic stay near neutral so that vertex tints can colour them.
 */
const SURFACES: { n: number; glsl: string }[] = [
  // 0 plaster: trowelled, patched, cracked
  { n: 9, glsl: `
    float t=fbm(uv*vec2(5,7),vec2(5,7),6), f=fbm(uv*40.,vec2(40),4), big=fbm(uv*2.+3.,vec2(2),4);
    vec2 w=uv+.16*vec2(fbm(uv*5.,vec2(5),6)-.5,fbm(uv*5.+9.,vec2(5),6)-.5);
    vec4 c1=vor(w*4.,vec2(4),1.), c2=vor(w*11.,vec2(11),1.);
    float mask=ss(.56,.68,big), crack=(1.-ss(.0,.012,c1.y))*mask*ss(.42,.60,f+.2*(t-.5))+(1.-ss(.0,.022,c2.y))*mask*ss(.56,.7,t)*.6;
    float patchE=fbm(uv*3.+vec2(1.7,4.1),vec2(3),5), patchM=ss(.565,.575,patchE);
    float pit=ss(.70,.78,fbm(uv*60.,vec2(60),2));
    H=.5+.30*(t-.5)+.10*(f-.5)+.05*patchM-.22*crack-.10*pit;
    A=vec3(.70,.655,.59)*(.80+.40*t)*(.93+.14*f);
    A=mix(A,A*vec3(1.13,1.10,1.06),patchM); A=mix(A,A*vec3(.72,.66,.58),ss(.52,.72,fbm(uv*vec2(4,3)+7.,vec2(4,3),5))*.6);
    A*=1.-.55*crack-.25*pit; R=.93-.10*t; O=1.-.6*crack-.3*pit;` },
  // 1 brick
  { n: 16, glsl: `
    vec2 g=uv*vec2(6,20); float row=floor(g.y); g.x+=.5*mod(row,2.)+.10*(h11(row)-.5);
    vec2 id=vec2(mod(floor(g.x),6.),row), f=fract(g); float wob=fbm(uv*30.,vec2(30),4)-.5, r1=h21(id+3.), r2=h21(id+17.);
    vec2 d=min(f,1.-f)*vec2(.25,.075); float e=min(d.x,d.y)+wob*.010; float b=ss(.003,.0105,e);
    float gr=fbm(uv*70.,vec2(70),3), spall=ss(.62,.72,fbm(uv*14.+id,vec2(14),4))*step(.6,r2);
    H=mix(.18+.12*gr,.62+.22*(r1-.5)+.18*(gr-.5)-.25*spall,b);
    vec3 c=mix(vec3(.50,.27,.19),vec3(.62,.40,.27),r1); c=mix(c,vec3(.36,.22,.18),step(.82,r2)); c=mix(c,vec3(.66,.50,.37),step(.9,r1)*.8);
    A=mix(vec3(.56,.50,.42)*(.8+.4*gr),c*(.78+.44*gr)*(1.+.25*spall),b); R=.92; O=mix(.55,1.,b);` },
  // 2 planks, grain along v
  { n: 10, glsl: `
    float n=9.; float x=uv.x*n, id=floor(x), fx=fract(x), r=h11(id+2.), r2=h11(id*3.1+5.);
    float jy=fract(uv.y+r); float joint=1.-ss(.0015,.005,min(jy,1.-jy)); float pid=id+step(.5,0.)+r;
    vec2 gu=vec2((uv.x+r2)*n*6., uv.y*3.+0.);
    float warp=fbm(vec2(uv.x*n*2.,uv.y*4.),vec2(n*2.,4),4)-.5;
    float grain=fbm(vec2(uv.x*n*14.+warp*7.,uv.y*5.),vec2(n*14.,5),4), fine=fbm(vec2(uv.x*n*44.+warp*9.,uv.y*9.),vec2(n*44.,9),3);
    vec4 k=vor(vec2(uv.x*n,uv.y*5.),vec2(n,5),.7); float knot=(1.-ss(.03,.13,k.x))*step(.72,h21(k.zw+.5));
    float edge=min(fx,1.-fx)+(.5-fine)*.03; float gap=1.-ss(.012,.045,edge), worn=ss(.16,.03,edge)*(1.-gap);
    vec2 nl=vec2(abs(fx-.5)-.32,min(jy,1.-jy)-.028); float nail=1.-ss(.0,.012,length(nl*vec2(.2,1.8))-.004);
    float check=ss(.71,.77,grain)*ss(.5,.7,fbm(vec2(uv.x*n*3.,uv.y*2.),vec2(n*3.,2),3));
    H=.62+.14*(r-.5)+.18*(grain-.5)+.10*(fine-.5)-.55*gap-.5*joint-.3*check-.12*knot+.05*nail;
    A=mix(vec3(.47,.36,.255),vec3(.60,.50,.39),r2)*(.70+.62*grain)*(.86+.28*fine);
    A=mix(A,vec3(.60,.545,.46)*(.7+.5*fine),ss(.45,.72,fbm(vec2(uv.x*n*1.,uv.y*3.),vec2(n,3),4))*.6);
    A*=1.-.45*worn*fine; A*=1.-.62*knot-.55*check; A=mix(A,vec3(.17,.10,.07),nail*.85); A*=1.-.80*max(gap,joint);
    R=.86+.1*fine; O=1.-.75*max(gap,joint)-.4*check;` },
  // 3 beam: heavy single timber
  { n: 9, glsl: `
    float warp=fbm(uv*vec2(4,3),vec2(4,3),4)-.5, grain=fbm(vec2(uv.x*34.+warp*9.,uv.y*4.),vec2(34,4),5), fine=fbm(vec2(uv.x*120.+warp*12.,uv.y*8.),vec2(120,8),3);
    float ck=fbm(vec2(uv.x*16.+warp*1.6,uv.y*1.),vec2(16,1),4), check=.6*(1.-ss(.0,.03,abs(ck-.5))); check*=ss(.5,.6,fbm(uv*vec2(5,2)+4.,vec2(5,2),3));
    float adze=vor(uv*vec2(5,9),vec2(5,9),.9).x;
    H=.6+.2*(grain-.5)+.1*(fine-.5)-.5*check+.12*adze;
    A=vec3(.42,.315,.225)*(.66+.68*grain)*(.86+.28*fine); A=mix(A,vec3(.55,.49,.41)*(.75+.4*fine),ss(.5,.75,fbm(uv*vec2(3,2),vec2(3,2),4))*.55);
    A*=1.-.7*check; R=.88; O=1.-.65*check;` },
  // 4 painted metal or wood, chipped to rust
  { n: 7, glsl: `
    float a=fbm(uv*vec2(6,6),vec2(6),6), b=fbm(uv*26.,vec2(26),4), run=fbm(vec2(uv.x*38.,uv.y*2.),vec2(38,2),4);
    float rust=ss(.56,.64,a+.18*(b-.5)); float halo=ss(.47,.60,a+.18*(b-.5)), chip=ss(.70,.74,fbm(uv*34.+5.,vec2(34),4));
    rust=max(rust,chip); float streak=ss(.50,.80,run)*ss(.38,.62,fbm(uv*vec2(5,2)+3.,vec2(5,2),4));
    vec3 paint=vec3(.66,.645,.61)*(.86+.28*b); vec3 ru=mix(vec3(.27,.13,.075),vec3(.52,.27,.13),b);
    A=mix(paint,paint*vec3(.80,.62,.46),max(halo*.7,streak*.75)); A=mix(A,ru,rust);
    H=.6+.05*(b-.5)-.16*rust*(.6+.8*b)+.05*halo; R=mix(.52+.2*b,.94,max(rust,.5*streak)); M=0.; O=1.-.25*rust;` },
  // 5 corrugated sheet
  { n: 26, glsl: `
    float w=.5+.5*cos(uv.x*20.*6.28318); float b=fbm(uv*24.,vec2(24),4), a=fbm(uv*vec2(5,4),vec2(5,4),5), run=fbm(vec2(uv.x*40.,uv.y*2.),vec2(40,2),4);
    float lap=fract(uv.y*2.), le=1.-ss(.0,.012,lap); float sx=fract(uv.x*2.), se=1.-ss(.0,.01,sx);
    float rust=ss(.50,.66,a+.22*(run-.5)+.10*(1.-w)+.12*ss(.75,1.,lap));
    vec3 z=vec3(.60,.605,.59)*(.82+.36*b); vec3 ru=mix(vec3(.30,.15,.09),vec3(.56,.31,.16),b);
    A=mix(z,z*vec3(.84,.66,.5),ss(.38,.6,a)*.7); A=mix(A,ru,rust*.92); A*=1.-.5*max(le,se);
    float nail=1.-ss(.0,.35,length((fract(uv*vec2(10,4))-vec2(.0,.06))*vec2(1.,3.))*6.); A*=1.-.4*nail;
    H=.25+.42*w+.05*b-.10*le; R=mix(.46+.2*b,.93,rust); M=.55*(1.-rust); O=.62+.38*w;` },
  // 6 canvas
  { n: 5, glsl: `
    vec2 g=uv*vec2(88.); vec2 f=fract(g); float over=mod(floor(g.x)+floor(g.y),2.); float th=h11(floor(g.x))*.5+h11(floor(g.y)+40.)*.5;
    float wv=mix(sin(f.x*3.1416),sin(f.y*3.1416),over); float a=fbm(uv*4.,vec2(4),5), b=fbm(uv*18.,vec2(18),4);
    float stain=ss(.52,.70,a), ring=1.-ss(.0,.03,abs(a-.56));
    H=.4+.3*wv+.12*th+.25*(a-.5); A=vec3(.70,.665,.60)*(.80+.24*wv)*(.88+.24*th)*(.84+.32*b);
    A=mix(A,A*vec3(.70,.60,.49),stain*.75); A*=1.-.22*ring; R=.95; O=.8+.2*wv;` },
  // 7 dressed stone, coursed
  { n: 14, glsl: `
    float v=uv.y*6.; float row=floor(v); float cols=3.+floor(h11(row+4.)*2.99); vec2 g=vec2(uv.x*cols+h11(row)*3.,v);
    vec2 id=vec2(mod(floor(g.x),cols),row), f=fract(g); float wob=fbm(uv*22.,vec2(22),4)-.5, r=h21(id+1.), r2=h21(id+8.);
    vec2 d=min(f,1.-f)*vec2(2.4/cols,.4); float e=min(d.x,d.y)+wob*.035; float b=ss(-.004,.020,e);
    float t=fbm(uv*16.,vec2(16),5), f2=fbm(uv*64.,vec2(64),3); float pit=ss(.66,.76,f2);
    H=mix(.15,.62+.2*(r-.5)+.30*(t-.5)+.12*(f2-.5)-.12*pit,b);
    A=mix(vec3(.50,.455,.39),vec3(.62,.565,.48),r)*(.72+.52*t)*(.86+.28*f2); A=mix(A,A*vec3(.84,.92,.88),step(.7,r2)*.8);
    A=mix(vec3(.46,.41,.34),A,b); R=.90-.08*r2; O=mix(.5,1.,b)*(1.-.25*pit);` },
  // 8 packed dirt with grit
  { n: 15, glsl: `
    float a=fbm(uv*4.,vec2(4),6), b=fbm(uv*20.,vec2(20),5), c=fbm(uv*90.,vec2(90),3);
    vec4 p=vor(uv*26.,vec2(26),1.), q=vor(uv*60.,vec2(60),1.); float ph=h21(p.zw+2.), qh=h21(q.zw+6.);
    float ps=.16+.22*ph; float peb=step(.70,ph)*ss(ps,ps*.45,p.x), gr=step(.62,qh)*ss(.34,.12,q.x);
    vec4 k=vor((uv+.02*vec2(b,a))*9.,vec2(9),1.); float crack=(1.-ss(.0,.035,k.y))*ss(.52,.66,a);
    H=.38+.42*(a-.5)+.26*(b-.5)+.10*(c-.5)+.24*peb+.10*gr-.10*crack;
    A=mix(vec3(.42,.315,.225),vec3(.555,.44,.325),b)*(.74+.52*a)*(.86+.28*c);
    A=mix(A,mix(vec3(.45,.40,.34),vec3(.66,.58,.47),h21(p.zw+9.)),peb*.85); A=mix(A,A*1.28,gr*.6); A*=1.-.3*crack;
    R=.95-.10*peb; O=.80+.28*(b-.2)-.25*crack; O=min(O,1.);` },
  // 9 cobbles
  { n: 12, glsl: `
    vec2 w=uv+.022*vec2(fbm(uv*8.,vec2(8),3)-.5,fbm(uv*8.+4.,vec2(8),3)-.5); vec2 g=w*vec2(13,16); g.x+=.5*mod(floor(g.y),2.);
    vec4 c=vor(vec2(w.x*13.,w.y*16.),vec2(13,16),.62); float r=h21(c.zw+3.), r2=h21(c.zw+11.), t=fbm(uv*48.,vec2(48),4);
    // Rounded shoulders from the joint distance, a low crown from the centre distance: never a ridge.
    float t2=fbm(uv*14.,vec2(14),4), sh=ss(-.01,.20,c.y+(t-.5)*.05), crown=1.-ss(.0,.78,c.x); float dome=sh*(.62+.38*crown);
    float chip=ss(.60,.72,t2)*sh; H=dome*(.70+.20*r)+.13*(t-.5)+.14*(t2-.5)-.07*chip; vec3 st=mix(vec3(.40,.36,.32),vec3(.60,.53,.45),r); st=mix(st,vec3(.44,.45,.43),step(.72,r2)); st=mix(st,vec3(.52,.36,.28),step(.92,r2));
    A=mix(vec3(.30,.225,.16)*(.8+.4*t),st*(.78+.44*t),ss(.06,.30,dome)); R=mix(.96,.74,dome); O=mix(.45,1.,ss(.0,.7,dome));` },
  // 10 clay roof tiles
  { n: 30, glsl: `
    vec2 g=uv*vec2(9,8); float row=floor(g.y); vec2 f=fract(g); vec2 id=vec2(mod(floor(g.x),9.),row); float r=h21(id+5.), r2=h21(id+23.), t=fbm(uv*40.,vec2(40),4);
    float sag=(r-.5)*.10; float fy=clamp(f.y+sag,0.,1.); float barrel=sqrt(max(0.,1.-pow(abs(f.x-.5)*2.,2.)*.98));
    float lip=1.-ss(.0,.09,fy); H=.12+.40*barrel+.34*(1.-fy)+.05*(t-.5)-.0*lip;
    A=mix(vec3(.55,.31,.21),vec3(.69,.46,.31),r)*(.76+.48*t); A=mix(A,vec3(.38,.25,.20),step(.84,r2)*.8);
    float moss=ss(.55,.72,fbm(uv*7.,vec2(7),5)); A=mix(A,vec3(.42,.39,.29)*(.7+.5*t),moss*.6);
    float gap=ss(.10,.0,1.-abs(f.x-.5)*2.); O=(1.-.65*gap)*mix(1.,.45,ss(.80,1.,fy)); A*=.55+.45*O; R=.88;` },
  // 11 rope: v along the length, one strand pitch per repeat
  { n: 26, glsl: `
    float s=fract(uv.x*3.+uv.y*2.); float bump=sin(s*3.14159); float fb=fbm(vec2(uv.x*24.+uv.y*48.,uv.y*8.),vec2(24,8),3);
    H=.1+.8*pow(bump,.6)+.12*(fb-.5); A=vec3(.60,.485,.345)*(.62+.42*bump)*(.7+.6*fb); R=.95; O=.45+.55*bump;` },
  // 12 wicker
  { n: 24, glsl: `
    vec2 g=uv*vec2(8,16); vec2 id=floor(g), f=fract(g); float o=mod(id.x+id.y,2.); float fb=fbm(uv*vec2(20,90),vec2(20,90),3), r=h21(mod(id,vec2(8,16))+2.);
    float strand=sqrt(max(0.,1.-pow(abs(f.y-.5)*2.,2.))); float arch=o>.5?sin(f.x*3.14159):.35*abs(cos(f.x*3.14159)); float stake=(1.-ss(.10,.2,abs(f.x-.5)))*(1.-o);
    H=strand*(.25+.6*arch)+.35*stake*(1.-strand*arch); A=mix(vec3(.54,.40,.245),vec3(.68,.54,.35),r)*(.55+.6*H)*(.75+.5*fb); R=.85; O=.30+.70*ss(.05,.6,H);` },
  // 13 glazed ceramic
  { n: 3, glsl: `
    float a=fbm(uv*5.,vec2(5),5), b=fbm(uv*30.,vec2(30),4); vec4 c=vor((uv+.02*a)*14.,vec2(14),1.); float cr=1.-ss(.0,.02,c.y); float drip=fbm(vec2(uv.x*14.,uv.y*2.),vec2(14,2),4);
    H=.5+.2*(a-.5)-.05*cr; A=vec3(.66,.63,.58)*(.78+.44*a)*(.9+.2*b); A=mix(A,A*vec3(.72,.62,.52),ss(.5,.7,drip)*.7); A*=1.-.25*cr; float sp=ss(.74,.80,b); A*=1.-.4*sp; R=.28+.25*b+.2*cr; O=1.;` },
  // 14 organic: fruit, fish, leather
  { n: 6, glsl: `
    float a=fbm(uv*5.,vec2(5),5), b=fbm(uv*36.,vec2(36),3); float pore=vor(uv*34.,vec2(34),1.).x; H=.5+.15*(a-.5)+.18*pore;
    A=vec3(.64,.61,.55)*(.70+.6*a)*(.88+.24*b); A=mix(A,A*vec3(.62,.50,.36),ss(.60,.74,fbm(uv*9.+2.,vec2(9),4))*.7); R=.50+.25*b; O=.8+.2*pore;` },
  // 15 brass
  { n: 4, glsl: `
    float a=fbm(uv*6.,vec2(6),6), b=fbm(vec2(uv.x*90.,uv.y*6.),vec2(90,6),3), s=ss(.70,.76,fbm(uv*40.,vec2(40),3)); float t=ss(.46,.66,a);
    H=.5+.08*(b-.5)+.12*(a-.5)-.06*s; A=mix(vec3(.80,.62,.33),vec3(.40,.30,.18),t); A=mix(A,vec3(.30,.40,.33),ss(.64,.74,a)*.6); A*=.85+.3*b; R=.30+.34*t+.12*b; M=1.-.55*t; O=1.-.2*s;` },
  // 16 iron
  { n: 8, glsl: `
    float a=fbm(uv*6.,vec2(6),6), b=fbm(uv*44.,vec2(44),4); float rust=ss(.47,.66,a+.2*(b-.5));
    H=.5+.22*(b-.5)+.2*(a-.5); A=mix(vec3(.30,.285,.27),mix(vec3(.29,.155,.095),vec3(.46,.26,.15),b),rust)*(.82+.36*b); R=mix(.50,.92,rust); M=.75*(1.-rust); O=.85+.15*b;` },
  // 17 window glass, salted and grimy
  { n: 1.6, glsl: `
    float a=fbm(uv*3.,vec2(3),5), b=fbm(uv*22.,vec2(22),4), run=fbm(vec2(uv.x*30.,uv.y*2.),vec2(30,2),4); float d=ss(.42,.72,a*.6+run*.4);
    H=.5+.5*(fbm(uv*2.+3.,vec2(2),3)-.5); A=mix(vec3(.10,.105,.10),vec3(.44,.38,.30),d*.55)*(.8+.4*b); R=.07+.55*d*b; O=1.;` },
  // 18 tidal mud, rippled
  { n: 20, glsl: `
    vec2 w=uv+.05*vec2(fbm(uv*3.,vec2(3),4)-.5,fbm(uv*3.+7.,vec2(3),4)-.5); float a=fbm(uv*3.+2.,vec2(3),6), b=fbm(uv*30.,vec2(30),4);
    float rp=.5+.5*sin((w.y*26.+w.x*4.+a*5.)*6.28318); float wet=ss(.54,.44,a); H=.3+.25*rp*(1.-wet)+.5*(a-.5)+.06*b;
    A=mix(vec3(.40,.345,.28),vec3(.52,.45,.36),a)*(.76+.3*rp)*(.85+.3*b); A*=mix(1.,.45,wet); R=mix(.70,.07,wet); O=.8+.2*rp;` },
  // 19 straw
  { n: 22, glsl: `
    H=0.; A=vec3(.30,.22,.13); for(int i=0;i<4;i++){ float an=float(i)*.8+.3; float fi=float(i); vec2 q=i==0?uv:i==1?uv.yx:i==2?vec2(uv.x+uv.y,uv.y-uv.x):vec2(uv.x-uv.y,uv.x+uv.y);
      vec2 g=q*vec2(26,3)+fi*7.; vec2 id=mod(floor(g),vec2(26,3)); float r=h21(id+fi*5.); float x=abs(fract(g.x)-.5); float st=ss(.30,.1,x)*step(.45,r); float h=(.35+.6*r)*st*(1.-.3*x);
      if(h>H){H=h; A=mix(vec3(.58,.45,.26),vec3(.80,.67,.42),r)*(.7+.5*(1.-x*2.));} } R=.85; O=.35+.65*H;` },
  // 20 painted timber: brush marks, flaking along the grain to grey wood
  { n: 7, glsl: `
    float warp=fbm(uv*vec2(4,3),vec2(4,3),4)-.5, grain=fbm(vec2(uv.x*30.+warp*8.,uv.y*4.),vec2(30,4),5), fine=fbm(vec2(uv.x*110.+warp*12.,uv.y*8.),vec2(110,8),3);
    float a=fbm(uv*vec2(7,3)+2.,vec2(7,3),5); float fl=ss(.545,.585,a*.55+grain*.45+.10*(fine-.5)), curl=ss(.50,.545,a*.55+grain*.45+.10*(fine-.5))*(1.-fl);
    float brush=fbm(vec2(uv.x*70.,uv.y*3.)+5.,vec2(70,3),3);
    vec3 paint=vec3(.66,.64,.60)*(.84+.22*brush+.12*a); vec3 wd=vec3(.47,.42,.36)*(.62+.72*grain)*(.85+.3*fine);
    A=mix(paint*(1.+.10*curl),wd,fl); H=.55+.10*(brush-.5)+.09*curl-.16*fl+.12*(grain-.5)*(.4+fl); R=mix(.62+.12*brush,.92,fl); O=1.-.22*fl;` },
  // 21 ribbed knit: columns of paired loops, every other pair sunk
  { n: 9, glsl: `
    float x=uv.x*24., id=floor(x), fx=fract(x)-.5; float wob=.10*(fbm(uv*9.,vec2(9),3)-.5); float y=uv.y*30.+abs(fx)*1.25+wob, fy=fract(y)-.5;
    float leg=1.-ss(.05,.30,abs(abs(fx)-.23)), loop=1.-pow(abs(fy)*2.,3.), rib=step(2.,mod(id,4.)); float fz=fbm(uv*90.,vec2(90),3), a=fbm(uv*4.,vec2(4),5);
    float st=leg*(.45+.55*loop); H=.18+.34*rib+.34*st+.10*(fz-.5); A=vec3(.66,.64,.60)*(.66+.28*st+.08*rib)*(.80+.40*fz)*(.86+.28*a); R=.97; O=.45+.35*st+.2*rib;` },
  // 22 waxed cloth: tight twill, worn pale along its creases, darker where the wax pooled
  { n: 9, glsl: `
    float a=fbm(uv*4.,vec2(4),6), b=fbm(uv*17.,vec2(17),4), c=fbm(uv*70.,vec2(70),3); float tw=.5+.5*sin((uv.x*150.+uv.y*150.)*6.28318);
    float k1=abs(fbm(uv*vec2(5,3)+3.,vec2(5,3),5)-.5), k2=abs(fbm(uv*vec2(8,6)+9.,vec2(8,6),4)-.5); float cr=(1.-ss(.0,.022,k1))*ss(.44,.60,b)+.7*(1.-ss(.0,.018,k2))*ss(.50,.62,a);
    float pool=ss(.52,.70,a); float w1=fbm(uv*vec2(3,7)+4.*vec2(a,b),vec2(3,7),4), w2=fbm(uv*vec2(9,5)+2.*vec2(b,a)+3.,vec2(9,5),3); H=.5+.016*tw+.42*(1.-abs(w1*2.-1.))+.22*(1.-abs(w2*2.-1.))+.10*(b-.5)-.05*cr; A=vec3(.635,.62,.59)*(.80+.30*a+.14*(b-.5))*(.95+.08*tw)*(.92+.16*c);
    A=mix(A,A*vec3(1.30,1.26,1.18),cr*.75); A*=1.-.24*pool; R=.60+.20*b-.14*pool+.18*cr; O=.90+.1*tw;` },
];

const surfaceShader = (i: number) => /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 o; uniform int uPass;
${NOISE}
vec3 A; float H,R,M,O;
void surf(vec2 uv){ A=vec3(.5);H=.5;R=.9;M=0.;O=1.; ${SURFACES[i]!.glsl} }
void main(){ surf(vUv); o=uPass==0?vec4(pow(clamp(A,0.,1.),vec3(2.2)),clamp(M,0.,1.)):vec4(H,clamp(R,.03,1.),clamp(O,0.,1.),1.); }
`;

const NORMAL_FS = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 o; uniform sampler2D uH; uniform float uN; uniform float uPx;
float h(vec2 d){ return texture(uH,fract(vUv+d*uPx)).r; }
void main(){
  float l=h(vec2(-1,0)),r=h(vec2(1,0)),b=h(vec2(0,-1)),t=h(vec2(0,1));
  vec3 n=normalize(vec3((l-r)*uN,(b-t)*uN,1.));
  vec4 c=texture(uH,vUv);
  // Height below its neighbourhood counts as cavity, on top of the authored occlusion.
  float wide=(h(vec2(5,0))+h(vec2(-5,0))+h(vec2(0,5))+h(vec2(0,-5)))*.25;
  float cav=clamp(1.-max(0.,wide-c.r)*1.6,.45,1.);
  o=vec4(n.xy*.5+.5,c.g,c.b*cav);
}`;

const COPY_FS = `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform float uKeepAlpha;
void main(){ vec4 t=texture(uT,vUv); o=vec4(t.rgb,t.a*uKeepAlpha); }`;

const MACRO_FS = `precision highp float; in vec2 vUv; out vec4 o; ${NOISE}
void main(){ vec2 u=vUv; o=vec4(fbm(u*4.,vec2(4),6), fbm(u*16.+3.,vec2(16),5), fbm(u*64.+9.,vec2(64),3), 1.-vor(u*10.,vec2(10),1.).x); o=clamp((o-.5)*vec4(1.7,1.6,1.5,1.)+.5,0.,1.); }`;

export interface MaterialTextures {
  albedo: Texture;
  nrm: Texture;
  macro: Texture;
  size: number;
}

/** Bakes every surface on the GPU into two array textures: albedo+metal, and normal.xy+roughness+occlusion. */
export async function bakeTextures(renderer: WebGLRenderer, size: number, files: string[]): Promise<MaterialTextures> {
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new Mesh(new PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const scene = new Scene();
  scene.add(quad);

  const arr = (srgb: boolean) => {
    const rt = new WebGLArrayRenderTarget(size, size, LAYER_COUNT, { depthBuffer: false, type: UnsignedByteType, format: RGBAFormat });
    const t = rt.texture;
    if (srgb) t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.magFilter = LinearFilter;
    t.minFilter = LinearMipmapLinearFilter;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    t.generateMipmaps = false;
    return rt;
  };
  const alb = arr(true);
  const nrm = arr(false);
  const temp = new WebGLRenderTarget(size, size, { type: HalfFloatType, depthBuffer: false, magFilter: LinearFilter, minFilter: LinearFilter });
  temp.texture.wrapS = temp.texture.wrapT = RepeatWrapping;

  const draw = (mat: ShaderMaterial, rt: WebGLRenderTarget, layer = 0) => {
    quad.material = mat;
    renderer.setRenderTarget(rt, layer);
    renderer.render(scene, cam);
  };
  const normalMat = new ShaderMaterial({
    glslVersion: GLSL3, vertexShader: FULLSCREEN_VS, fragmentShader: NORMAL_FS, depthTest: false,
    uniforms: { uH: { value: temp.texture }, uN: { value: 1 }, uPx: { value: 1 / size } },
  });

  const loader = new TextureLoader();
  const slot = async (name: string, kind: string) => {
    const f = files.find((p) => new RegExp(`textures/${name}_${kind}\\.(png|jpe?g|webp|avif)$`).test(p));
    if (!f) return null;
    const t = await loader.loadAsync(f);
    if (kind === 'color') t.colorSpace = SRGBColorSpace;
    return t;
  };

  for (let i = 0; i < LAYER_COUNT; i++) {
    // Mip chains are built once, when the last layer lands.
    if (i === LAYER_COUNT - 1) alb.texture.generateMipmaps = nrm.texture.generateMipmaps = true;
    const mat = new ShaderMaterial({ glslVersion: GLSL3, vertexShader: FULLSCREEN_VS, fragmentShader: surfaceShader(i), depthTest: false, uniforms: { uPass: { value: 1 } } });
    draw(mat, temp);
    normalMat.uniforms.uN!.value = SURFACES[i]!.n * (size / 1024);
    mat.uniforms.uPass!.value = 0;
    draw(mat, alb, i);
    draw(normalMat, nrm, i);
    // Files supplied by the user replace the procedural colour or normal/rough/occlusion of that layer.
    const [color, packed] = await Promise.all([slot(LAYER_NAMES[i]!, 'color'), slot(LAYER_NAMES[i]!, 'nro')]);
    for (const [tex, rt] of [[color, alb], [packed, nrm]] as const) {
      if (!tex) continue;
      const m = new ShaderMaterial({ glslVersion: GLSL3, vertexShader: FULLSCREEN_VS, fragmentShader: COPY_FS, depthTest: false, uniforms: { uT: { value: tex }, uKeepAlpha: { value: rt === nrm ? 1 : 0 } } });
      draw(m, rt, i);
      m.dispose();
      tex.dispose();
    }
    mat.dispose();
    if (i % 4 === 3) await new Promise((r) => setTimeout(r));
  }

  const macro = new WebGLRenderTarget(512, 512, { type: UnsignedByteType, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
  macro.texture.wrapS = macro.texture.wrapT = RepeatWrapping;
  const mm = new ShaderMaterial({ glslVersion: GLSL3, vertexShader: FULLSCREEN_VS, fragmentShader: MACRO_FS, depthTest: false });
  draw(mm, macro);
  mm.dispose();
  normalMat.dispose();
  temp.dispose();
  quad.geometry.dispose();
  renderer.setRenderTarget(null);
  return { albedo: alb.texture, nrm: nrm.texture, macro: macro.texture, size };
}
