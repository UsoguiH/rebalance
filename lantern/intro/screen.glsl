#version 300 es
precision highp float; precision highp sampler2DArray;
// THE PROJECTOR THAT DOES NOT WORK. One still picture, shown twice at once, dragged down, burnt out, let go
uniform sampler2DArray tA,tB; uniform sampler2D tName; uniform vec2 uRes; uniform vec4 uPic;       // centre and half size of the opening, pixels
uniform vec4 uLay;      // picture now, picture shown through it, how much of it, size of the picture in the opening
uniform vec4 uOff;      // where each of them has jumped to
uniform vec4 uBad;      // drag, blur, torn lines, colours apart
uniform vec4 uLight;    // key light, fire, wheel, flash
uniform vec4 uName;     // name shown, seed of this instant, opening gone (1 = whole screen), grain
uniform float uAsp;     // of the pictures
out vec4 o;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+uName.y*17.13)*43758.5453); }
float sn(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(vec2(i,3.)),h(vec2(i+1.,3.)),f); }
// the opening: a stepped gable, cut like the tombs of the canyon
float gable(vec2 p,vec2 b){ vec2 q=vec2(abs(p.x),p.y); float s=b.x*.155, st=clamp(ceil((q.x-(b.x-s*3.))/s),0.,3.); float top=b.y-st*s*.62; return min(min(b.x-q.x,top-q.y),q.y+b.y); }
vec3 look(vec2 u,float l){ vec2 v=vec2(u.x/uAsp,u.y)*.5+.5; if(v.x<0.||v.x>1.||v.y<0.||v.y>1.) return vec3(0.); vec4 a=textureLod(tA,vec3(v,l),0.),b=textureLod(tB,vec3(v,l),0.); vec3 c=a.rgb*a.rgb; float f=a.a*a.a*2.5,w=b.r*b.r*2.,r=b.g*b.g*2.;
  vec2 e=smoothstep(vec2(0.),vec2(.10,.05),min(v,1.-v)); float ed=mix(1.,e.x*e.y,uName.z);
  return (c*uLight.x+(vec3(1.,.27,.045)*f+vec3(1.,.62,.22)*f*f*.45)*uLight.y+vec3(.42,.13,1.)*(w*1.6+r*.8)*uLight.z)*ed; }
vec4 nameAt(vec2 u){ vec2 t=vec2(textureSize(tName,0)); vec2 s=vec2(1.,t.y/t.x)*mix(.86,.70,uName.z)*(uPic.z/uPic.w); vec2 v=(u-vec2(0.,mix(-.76,-.66,uName.z)))/s*.5+.5; if(v.x<0.||v.x>1.||v.y<0.||v.y>1.) return vec4(0.); return texture(tName,vec2(v.x,1.-v.y)); }
void main(){
  vec2 fc=gl_FragCoord.xy, p=(fc-uPic.xy); float band=floor(fc.y/uRes.y*46.), tear=step(1.-.34*uBad.z,h(vec2(band,1.)))*(h(vec2(band,2.))-.5); p.x+=tear*uBad.z*uPic.z*.42;
  vec2 u=p/uPic.w; vec3 c=vec3(0.); float nm=0.; int N=uBad.x+uBad.y>.001?12:1; float col=.25+.75*sn(u.x*21.)*sn(u.x*7.+4.);      // some columns run further than others
  for(int i=0;i<N;i++){ float k=N==1?0.:(float(i)+h(fc+float(i)*1.7))/float(N), a=float(i)*2.4; vec2 d=vec2(0.,k*k*uBad.x*col)+vec2(cos(a),sin(a))*sqrt(k)*uBad.y, ca=vec2(uBad.w,0.);
    vec2 ua=(u-uOff.xy+d)/uLay.w, ub=(u-uOff.zw+d*1.3)/(uLay.w*1.035); vec3 x=look(ua,uLay.x); if(uBad.w>.0005){ x.r=look(ua+ca,uLay.x).r; x.b=look(ua-ca,uLay.x).b; }
    c+=mix(x,look(ub,uLay.y),uLay.z); if(uName.x>0.){ nm+=mix(nameAt(u-uOff.xy+d).a,nameAt(u-uOff.zw+d).a,uLay.z); } }
  c/=float(N); nm/=float(N); c*=1.+uLight.w*vec3(1.0,.96,.88)*2.2; c+=uLight.w*uLight.w*vec3(.05,.048,.043); c=mix(c,vec3(.90,.80,.60)*(.55+.45*uLight.x+uLight.w),nm*uName.x);
  float g=h(fc*.71+7.)-.5, sc=.96+.04*sin(fc.y*1.9), dirt=smoothstep(.9988,1.,h(floor(fc/3.)))*.35; c=c*(1.+g*uName.w*.55)*sc+g*uName.w*.012+dirt*uLight.x*.25;
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
  // the opening has an edge only while light falls through it; otherwise the picture sinks into the dark, and the grain of the film lies over everything
  float fl=clamp(uLight.w*2.5,0.,1.), in0=mix(smoothstep(-.7,mix(uPic.w*.34,.7,fl),gable(p,uPic.zw)),1.,uName.z); vec2 q=(fc/uRes-.5)*2.; in0*=mix(1.,1.-.75*smoothstep(.45,1.5,length(q)),uName.z);
  vec3 dust=max(vec3(0.),vec3(g*uName.w*.012)); dust=dust*(2.51*dust+.03)/(dust*(2.43*dust+.59)+.14); o=vec4(pow(clamp(mix(dust,c,in0),0.,1.),vec3(.4545)),1.); }
