import { AddEquation, CustomBlending, DataTexture, DataUtils, GLSL3, HalfFloatType, LinearFilter, Mesh, OneFactor, PlaneGeometry, RedFormat, ShaderMaterial, SrcAlphaFactor, Vector4, ZeroFactor } from 'three';
import { NOISE } from '../render/glsl';
import { FRAG_AIR, U } from '../render/materials';
import { CX, CZ } from './shape';

/** Where the water turns, how hard, and how much foam is on it. Shared by whatever water is on the screen. */
export const SWIRL = { value: new Vector4(0, 0, 0, 0) };

/** A ring of wave running out from a point: where, how far out, how high. */
export const WAVE = { value: new Vector4(0, 0, 0, 0) };

/**
 * A sheet of water at the room's level. It knows how deep the floor lies under every spot, so its edge follows the ground;
 * alpha is written as zero, which tells the last pass to mirror the room in it.
 */
export function waterSheet(floor: (x: number, z: number) => number, hx: number, hz: number): Mesh {
  const n = 128, d = new Uint16Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[j * n + i] = DataUtils.toHalfFloat(floor(((i + 0.5) / n * 2 - 1) * hx, ((j + 0.5) / n * 2 - 1) * hz));
  const map = new DataTexture(d, n, n, RedFormat, HalfFloatType); map.minFilter = map.magFilter = LinearFilter; map.needsUpdate = true;
  const g = new PlaneGeometry(hx * 2, hz * 2, 56, 56).rotateX(-Math.PI / 2).translate(CX, 0, CZ);
  const m = new Mesh(g, new ShaderMaterial({
    glslVersion: GLSL3, transparent: true, depthWrite: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: SrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: ZeroFactor,
    uniforms: { ...U, uH: { value: map }, uHalf: { value: new Vector4(CX, CZ, hx, hz) }, uSwirl: SWIRL, uWave: WAVE, uShow: { value: 1 } },
    vertexShader: 'out vec3 vWp; out vec2 vWav; uniform vec4 uWave; void main(){ vWp=(modelMatrix*vec4(position,1.)).xyz; vec2 q=vWp.xz-uWave.xy; float r=length(q), e=(r-uWave.z)/.42, b=exp(-e*e); vWp.y+=uWave.w*b; vWav=q/max(r,.01)*uWave.w*b*2.*e/.42; gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.); }',
    fragmentShader: `precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler3D; in vec3 vWp; in vec2 vWav; out vec4 o; ${FRAG_AIR} ${NOISE}
      uniform vec3 uSunCol; uniform sampler2D uH, uMacro; uniform vec4 uHalf, uSwirl, uWave; uniform float uShow; uniform vec2 uAmb;
      void main(){
        vec2 q=vWp.xz-uHalf.xy; float deep=vWp.y-texture(uH,q/uHalf.zw*.5+.5).r; if(deep<.012) discard;
        vec3 v=normalize(vWp-cameraPosition); float path=deep/max(.22,-v.y); vec3 up=vec3(0.,1.,0.);
        // Turning water: the pattern is wound round the drain, tighter the nearer.
        vec2 s=q-uSwirl.xy; float sr=length(s), turn=uSwirl.z*3.2/(sr+.55); float ca=cos(turn*uTime*.35), sa=sin(turn*uTime*.35); vec2 w=mix(q,mat2(ca,sa,-sa,ca)*s,step(.01,uSwirl.z));
        float a=texture(uMacro,w*.21+vec2(uTime*.013,uTime*.009)).r, b=texture(uMacro,w*.29+vec2(-uTime*.011,uTime*.015)+.4).g, c=texture(uMacro,w*1.7+vec2(uTime*.05,-uTime*.03)).g;
        float chop=1.+2.2*smoothstep(.25,.6,deep)*smoothstep(.0,.25,max(uSwirl.w,uWave.w*2.)); vec3 n=normalize(vec3((a-.5)*.16*chop+(c-.5)*.05*chop+vWav.x*1.3,1.,(b-.5)*.16*chop+(c-.5)*.05*chop+vWav.y*1.3)), r=reflect(v,n);
        vec4 vol=ambientVolume(vWp+vec3(0.,.45,0.)); float sun=sunVisibility(vWp,up,gl_FragCoord.xy);
        vec3 light=hazeSky(up)*mix(uAmb.x,uAmb.y,vol.r)+uBounce*vol.g*.6+uSunCol*sun*.22; float murk=smoothstep(.35,.75,a*.7+b*.4); vec3 col=mix(vec3(.030,.082,.072),vec3(.022,.046,.036),murk)*light*(.55+.7*a)*(1.-exp(-path*1.7));
        float open=1.; for(int i=1;i<=5;i++){ float t=float(i)*float(i)*.5; open=min(open,.08+1.5*ambientVolume(vWp+vec3(r.x,abs(r.y)+.05,r.z)*t+vec3(0.,.25,0.)).r); } float f=.03+.97*pow(1.-max(dot(-v,n),0.),5.);
        col+=hazeSky(vec3(r.x,abs(r.y),r.z))*clamp(open,0.,1.)*(f*.9+.03); col+=uSunCol*sun*pow(max(dot(r,uSunDir),0.),420.)*.5;
        // Scum and foam: a thin line where it touches stone, streaks where it runs, a ring round the drain.
        float edge=smoothstep(.075,.015,deep)*smoothstep(.42,.62,c*.6+b*.5), streak=uSwirl.w*smoothstep(.56,.78,texture(uMacro,vec2(atan(s.y,s.x)*.32+sr*.5-uTime*turn*.05,sr*.42+uTime*.10*uSwirl.z)).r*.62+c*.42);
        float drift=smoothstep(.60,.74,a*.6+c*.42)*.16, wr=length(q-(uWave.xy-uHalf.xy))-uWave.z, on=smoothstep(.0,.16,uWave.w), lace=smoothstep(.47,.60,c*.55+texture(uMacro,w*.85-vec2(uTime*.04)).b*.5), crest=on*smoothstep(.34,.10,abs(wr-.10))*(.55+.45*lace), trail=on*smoothstep(-2.1,-.1,wr)*step(wr,.05)*lace*.75, foam=clamp(edge*.5+streak+drift+crest+trail,0.,1.); col*=1.-.45*on*smoothstep(.9,.35,wr)*step(.2,wr); col=mix(col,vec3(.62,.66,.58)*light*mix(.34,.52,max(crest,trail)),foam*mix(.7,.92,crest));
        float T=mix(1.,exp(-path*1.9)*(1.-foam*.7)*(1.-f*.8),uShow); col*=uShow; o=vec4(applyHaze(col,cameraPosition,vWp)*(1.-T*.35),T); }`,
  }));
  m.renderOrder = 4; m.frustumCulled = false; m.userData.map = map; return m;
}
