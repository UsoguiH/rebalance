import { BackSide, GLSL3, Mesh, PMREMGenerator, Scene, ShaderMaterial, SphereGeometry, type Texture, type WebGLRenderer } from 'three';
import { HAZE, NOISE } from './glsl';
import { U } from './materials';

const VS = /* glsl */ `out vec3 vDir; void main(){ vDir=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`;
const FS = /* glsl */ `
precision highp float; in vec3 vDir; out vec4 o; uniform float uEnv; uniform float uTime;
${NOISE}
${HAZE}
void main(){
  vec3 d=normalize(vDir); float y=d.y; float c=dot(d,uSunDir);
  vec3 hz=hazeSky(normalize(vec3(d.x,max(y,.0)*.6,d.z)));
  // Blue-grey overhead, peach at the horizon.
  vec3 zen=mix(vec3(.24,.31,.39),vec3(.42,.43,.45),smoothstep(-.3,.9,c));
  vec3 col=mix(hz,zen,smoothstep(.02,.72,y));
  if(uEnv<.5){
    // High, streaked cloud, lit from the sun side.
    vec2 q=d.xz/(max(y,.02)+.16); q=mat2(.80,.60,-.60,.80)*q;
    float n=fbm(q*vec2(1.1,3.2)+vec2(uTime*.002,0.),vec2(256),6), n2=fbm(q*vec2(2.4,6.)+7.,vec2(256),5);
    float cl=smoothstep(.50,.74,n*.72+n2*.32)*smoothstep(.03,.22,y);
    vec3 lit=mix(vec3(.62,.50,.42),vec3(1.9,1.25,.78),pow(max(c,0.),3.));
    col=mix(col,lit,cl*.62);
    // The disc is soft: it is seen through a lot of air.
    float s=smoothstep(.99955,.99990,c); col+=vec3(16.,9.6,4.8)*s;
    col+=vec3(1.9,1.05,.48)*pow(max(c,0.),900.);
  } else {
    // Brown light coming back up from streets and mud.
    vec3 gnd=mix(vec3(.105,.074,.050),vec3(.21,.135,.080),smoothstep(-.6,.8,c));
    col=mix(col,gnd,smoothstep(.03,-.10,y));
  }
  o=vec4(col,1.);
}`;

function dome(env: number): Mesh {
  const m = new ShaderMaterial({
    glslVersion: GLSL3, vertexShader: VS, fragmentShader: FS, side: BackSide, depthWrite: false,
    uniforms: { uEnv: { value: env }, uTime: U.uTime, uSunDir: U.uSunDir, uHaze: U.uHaze, uHazeWarm: U.uHazeWarm, uHazeMid: U.uHazeMid, uHazeCool: U.uHazeCool },
  });
  const mesh = new Mesh(new SphereGeometry(10, 48, 32), m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  return mesh;
}

export const skyDome = () => dome(0);

export function skyEnvironment(renderer: WebGLRenderer): Texture {
  const s = new Scene();
  s.add(dome(1));
  const gen = new PMREMGenerator(renderer);
  const rt = gen.fromScene(s, 0, 0.1, 100);
  gen.dispose();
  return rt.texture;
}
