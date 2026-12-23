import { NOISE, type Stage } from './stage';
/** A bank of sea haze in the last of the sun: the same air as the street, only thicker. */
const FRAG = NOISE + `
uniform float uT, uLevel, uAspect, uOut;
void main(){
  vec2 s=vec2(vUv.x*uAspect,vUv.y); float x=uOut>.5?1.-vUv.x:vUv.x;
  // Slow billows bent by smaller ones, all of it drifting in from the water.
  vec2 p=s*vec2(1.5,2.3)+vec2(-uT*.42,uT*.05); vec2 w=vec2(fbm2(p+3.1),fbm2(p*1.1+vec2(9.2,uT*.10))); float big=fbm2(p+w*1.7), fine=fbm2(s*vec2(4.5,8.)+w*2.4+vec2(-uT*1.1,0.));
  float bank=uLevel*2.25-x*1.0-(1.-big)*.62-.16*fine-.10*sin(vUv.y*4.+big*5.), a=smoothstep(0.,.52,bank);
  // Low sun behind it, upper left, as it stands over the harbour.
  float sun=exp(-2.1*length((vUv-vec2(.24,.30))*vec2(uAspect*1.05,1.))), lit=smoothstep(.22,.78,big+.28*(fine-.5)-(w.y-.5)*.5);
  vec3 c=mix(vec3(.335,.250,.175),vec3(.700,.530,.360),lit); c=mix(c,vec3(1.,.80,.54),sun*(.34+.62*lit)); c*=mix(1.05,.74,vUv.y);
  // Straw and spray it carries along.
  for(int i=0;i<2;i++){ float k=float(i), z=9.+7.*k; vec2 g=vec2(s.x*z-uT*(9.+5.*k),s.y*z*1.6+sin(s.x*3.+uT*2.+k)*.5), id=floor(g), f=fract(g)-.5; float r=h21(id+k*17.), an=r*6.28+uT*(2.+3.*r); vec2 o=f-(vec2(h21(id+3.),h21(id+8.))-.5)*.6; o=vec2(o.x*cos(an)-o.y*sin(an),o.x*sin(an)+o.y*cos(an)); float m=step(.86,r)*smoothstep(.028,.012,abs(o.y))*smoothstep(.17,.13,abs(o.x)); c=mix(c,vec3(.95,.72,.42)*(.55+.6*fract(r*31.)),m*.85); }
  c+=(h21(gl_FragCoord.xy+fract(uT)*60.)-.5)*.022; O=vec4(c*a,a);
}`;
/** `level` 0 to 1 brings it in from the water side; with `out` it thins and passes on. */
export function drawHaze(st: Stage, t: number, level: number, out: boolean) { const { gl } = st; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); st.draw('haze', FRAG, { uT: t, uLevel: level, uOut: out ? 1 : 0, uAspect: st.aspect }); gl.disable(gl.BLEND); }
