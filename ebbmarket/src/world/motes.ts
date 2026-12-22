import { BufferAttribute, BufferGeometry, CustomBlending, GLSL3, OneFactor, Points, ShaderMaterial, ZeroFactor } from 'three';
import { HAZE } from '../render/glsl';
import { U } from '../render/materials';
import { SHADOW_GLSL } from '../render/shadows';

/** Dust hanging in the air around the lens. Only motes that the sun reaches are visible. */
export function dustMotes(count: number, heightPx: { value: number }): Points {
  const g = new BufferGeometry(), p = new Float32Array(count * 3);
  for (let i = 0; i < p.length; i++) p[i] = Math.random();
  g.setAttribute('position', new BufferAttribute(p, 3));
  const m = new ShaderMaterial({
    glslVersion: GLSL3, transparent: true, depthWrite: false, // Alpha in the picture marks wet ground and people, so it is left alone.
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    uniforms: { ...U, uPxH: heightPx },
    vertexShader: /* glsl */ `
      precision highp sampler2DShadow;
      ${HAZE}
      ${SHADOW_GLSL}
      uniform float uTime, uPxH; out float vA;
      void main(){
        vec3 box=vec3(11.,5.,11.), s=position; float r=fract(s.x*91.7+s.y*37.1);
        vec3 drift=vec3(.16*uTime,.03*uTime,.22*uTime)*(.5+r)+.12*vec3(sin(uTime*.7+s.y*40.),sin(uTime*.5+s.z*40.),cos(uTime*.6+s.x*40.));
        vec3 q=mod(s*box+drift-cameraPosition,box)-box*.5; vec3 w=cameraPosition+q;
        vec4 v=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*v;
        float d=length(q); vec3 c=(uShadowM[3]*vec4(w,1.)).xyz; float sun=shadowTap(3,c,vec2(0.));
        float ph=pow(max(dot(normalize(q),uSunDir)*.5+.5,0.),4.);
        vA=sun*(.10+.9*ph)*smoothstep(5.4,3.,d)*smoothstep(.35,1.1,d)*step(.02,w.y);
        gl_PointSize=clamp((.0035+.007*r*r)*uPxH/max(.3,-v.z),1.1,5.);
      }`,
    fragmentShader: /* glsl */ `precision highp float; in float vA; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.1,d)*vA; o=vec4(vec3(1.5,.92,.5)*a*.85,1.); }`,
  });
  const pts = new Points(g, m);
  pts.frustumCulled = false;
  pts.renderOrder = 20;
  return pts;
}
