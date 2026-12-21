/** Shared GLSL: tileable noise for texture baking, and the haze model used by every surface. */

export const NOISE = /* glsl */ `
float h11(float n){ return fract(sin(n*127.1)*43758.5453); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
// Gradient noise that repeats every 'per' cells.
float pn(vec2 p, vec2 per){
  vec2 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.);
  #define PG(o) dot(normalize(h22(mod(i+o,per)+.17)*2.-1.+1e-4), f-o)
  return mix(mix(PG(vec2(0,0)),PG(vec2(1,0)),u.x),mix(PG(vec2(0,1)),PG(vec2(1,1)),u.x),u.y)*.7+.5;
}
float fbm(vec2 p, vec2 per, int oct){
  float a=.5,s=0.,t=0.;
  for(int i=0;i<oct;i++){ s+=a*pn(p,per); t+=a; a*=.5; p=p*2.+per*0.; per*=2.; }
  return s/t;
}
// x: nearest distance, y: distance to the cell border, zw: cell id
vec4 vor(vec2 p, vec2 per, float jit){
  vec2 n=floor(p), f=fract(p), mg=vec2(0), mr=vec2(0); float md=8.;
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec2 g=vec2(i,j), o=.5+(h22(mod(n+g,per))-.5)*jit, r=g+o-f; float d=dot(r,r);
    if(d<md){ md=d; mr=r; mg=g; }
  }
  float b=8.;
  for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){
    vec2 g=mg+vec2(i,j), o=.5+(h22(mod(n+g,per))-.5)*jit, r=g+o-f;
    if(dot(mr-r,mr-r)>1e-5) b=min(b,dot(.5*(mr+r),normalize(r-mr)));
  }
  return vec4(sqrt(md),b,mod(n+mg,per));
}
float ss(float a,float b,float x){ return smoothstep(a,b,x); }
`;

/**
 * Height haze: exponential in height, warm toward the sun and cool away from it.
 * hazeSky(dir) is what a ray fades to; the sky dome uses the same function at the horizon,
 * so distant silhouettes dissolve into the sky with no seam.
 */
export const HAZE = /* glsl */ `
uniform vec3 uSunDir;
uniform vec4 uHaze;      // x density at y=0, y scale height, z uniform density, w sun glow amount
uniform vec3 uHazeWarm;
uniform vec3 uHazeMid;
uniform vec3 uHazeCool;
vec3 hazeSky(vec3 d){
  float c=dot(d,uSunDir);
  float side=smoothstep(-.75,.8,c);
  vec3 col=mix(uHazeCool,uHazeMid,side);
  float g=max(c,0.); float g4=g*g*g*g;
  col=mix(col,uHazeWarm,g4*.75);
  col+=uHazeWarm*uHaze.w*(pow(g,40.)*.9+pow(g,260.)*2.2);
  return col;
}
float hazeDepth(vec3 a, vec3 b){
  vec3 v=b-a; float len=length(v); float H=uHaze.y;
  float k=v.y/H; float e=exp(-max(a.y,-14.)/H);
  float f=abs(k)<1e-3?1.:(1.-exp(-clamp(k,-20.,20.)))/k;
  float od=len*(uHaze.x*e*min(f,30.)+uHaze.z);
  // Thins out over long distances, so that the tide gates survive as pale silhouettes from street level.
  return od/(1.+.86*od);
}
vec3 applyHaze(vec3 col, vec3 cam, vec3 wp){
  float od=hazeDepth(cam,wp);
  vec3 d=normalize(wp-cam);
  // Warm light reaches further through thin haze than the cool part does.
  vec3 T=exp(-od*vec3(.86,1.,1.18));
  return col*T+hazeSky(d)*(1.-T);
}
`;

export const FULLSCREEN_VS = /* glsl */ `
out vec2 vUv;
void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }
`;
