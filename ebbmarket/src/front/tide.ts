import { NOISE, type Stage } from './stage';
/** Bends whatever is drawn under the waterline. Shared by the menu and the chart. */
export const UNDER = `
uniform float uTide; uniform float uT;
float brim(float x){ return uTide*1.24-.12+(sin(x*7.+uT*3.1)*.5+sin(x*17.-uT*4.3)*.25+sin(x*31.+uT*6.)*.12)*.020; }
vec2 under(vec2 q){ float d=brim(q.x)-(1.-q.y); float w=smoothstep(0.,.03,d); return q+w*vec2(sin(q.y*26.+uT*5.)*.010+sin(q.y*61.-uT*7.)*.004,cos(q.x*19.+uT*4.)*.008); }`;
const FRAG = NOISE + UNDER + `
uniform float uDeep, uWet, uAspect;
void main(){
  vec2 q=vUv; float d=brim(q.x)-(1.-q.y), a=smoothstep(0.,.004,d); vec2 s=vec2(q.x*uAspect,q.y);
  float silt=fbm2(s*3.+vec2(uT*.10,uT*.32))+.5*fbm2(s*9.+vec2(-uT*.2,uT*.7)), ray=pow(vnoise(vec2(s.x*9.+q.y*3.-uT*.6,uT*.5)),3.)*exp(-max(d,0.)*3.);
  vec3 c=mix(vec3(.235,.40,.375),vec3(.035,.105,.112),clamp(d*1.9+silt*.35-.1,0.,1.)); c+=vec3(.42,.52,.44)*ray*.55; c*=.70+.50*silt;
  // air carried down with it
  vec2 g=vec2(s.x*15.,q.y*15.+uT*(4.+2.*h21(vec2(floor(s.x*15.),3.)))), id=floor(g), f=fract(g)-.5; float r=h21(id); vec2 o=(vec2(h21(id+3.),h21(id+7.))-.5)*.6; float b=length(f-o)-.05-.15*r*r; float ring=(smoothstep(.07,.0,abs(b))*(.35+.65*smoothstep(.1,-.2,f.y-o.y))+smoothstep(.07,.0,length(f-o+vec2(.05,.07)*r)-.01))*step(.80,r); c+=vec3(.55,.68,.62)*ring*.5*exp(-max(d,0.)*1.5);
  float body=clamp(.50+d*uDeep+silt*.2,0.,1.); a*=body;
  float lip=smoothstep(.012,.0,abs(d-.004)); c=mix(c,vec3(.80,.86,.78),lip*.75); a=max(a,lip*.85*step(-.004,d));
  // what stays on the glass after it has gone
  if(uWet>0.){ vec2 k=vec2(s.x*13.,q.y*7.); float col=floor(k.x), sp=.12+.6*h21(vec2(col,1.)); k.y-=uT*sp*uWet+h21(vec2(col,5.))*9.; vec2 e=fract(k)-.5; float n=h21(floor(k)+9.); vec2 w=vec2(e.x-(n-.7)*.9+.02*sin(e.y*14.+n*9.),e.y*1.12+.05*(h21(floor(k)+2.)-.5)); float big=h21(floor(k)+31.); float rad=(.035+.24*big*big*big)*step(.40,n)*uWet, m=length(w)-rad; float drop=smoothstep(.03,-.02,m), trail=smoothstep(rad*.8,.0,abs(w.x))*smoothstep(.0,-.12,e.y)*smoothstep(-.5,-.1,e.y)*step(.08,rad)*.16*uWet;
    float spec=smoothstep(.05,.0,length(w+vec2(rad*.35,rad*.4))-.012); vec3 dc=mix(vec3(.10,.17,.17),vec3(.62,.70,.62),clamp(.5+w.y/max(rad,.01)*.6,0.,1.))+spec*.8; float da=max(drop*(.38+.5*smoothstep(-.09,.0,m))+spec*drop,trail)*(1.-a); c=mix(c,dc,step(a,da)); a=max(a,da); }
  O=vec4(c*a,a);
}`;
/** Water over the lens: `level` 0 to 1 climbs the screen, `deep` is how fast it stops letting light through, `wet` leaves drops behind. */
export function drawTide(st: Stage, t: number, level: number, deep: number, wet: number, over: boolean) { const { gl } = st; if (over) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } st.draw('tide', FRAG, { uT: t, uTide: level, uDeep: deep, uWet: wet, uAspect: st.aspect }); gl.disable(gl.BLEND); }
