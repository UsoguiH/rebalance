import * as THREE from "three";
import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";

// The demo's "holo card": a light band sweeps across when a tile is selected, and it
// breathes while active. Added: rounded corners, and a quiet placeholder until the
// component's picture is ready.
// A real 1×1 pixel until the picture arrives. (An empty THREE.Texture gets cloned per
// material, comes out "needsUpdate" with no image, and three warns about it every frame.)
export const blankTexture = new THREE.DataTexture(new Uint8Array([228, 228, 231, 255]), 1, 1);
blankTexture.needsUpdate = true;

const HoloCardMaterial = shaderMaterial(
  {
    uTime: 0,
    uTexture: blankTexture,
    uOpacity: 1,
    uActive: 0,
    uReady: 0,
    uSize: new THREE.Vector2(1, 1),
    uRadius: 0.06,
  },
  /* glsl */ `
varying vec2 vUv;
uniform float uTime;
uniform float uActive;
void main(){
  vUv = uv;
  float breath = sin(uTime * 2.0) * 0.015 * uActive;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position * (1.0 + breath), 1.0);
}`,
  /* glsl */ `
uniform sampler2D uTexture;
uniform float uOpacity;
uniform float uActive;
uniform float uReady;
uniform vec2 uSize;
uniform float uRadius;
varying vec2 vUv;

float roundedMask(vec2 uv){
  vec2 p = (uv - 0.5) * uSize;
  vec2 q = abs(p) - (uSize * 0.5 - vec2(uRadius));
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  return 1.0 - smoothstep(-0.006, 0.006, d);
}

void main(){
  float mask = roundedMask(vUv);
  vec4 texColor = texture2D(uTexture, vUv);
  vec3 baseColor = mix(vec3(0.72), texColor.rgb, uReady);
  float alpha = mix(1.0, texColor.a, uReady) * mask;

  if (uActive < 0.01) {
    gl_FragColor = vec4(baseColor, alpha * uOpacity);
    #include <colorspace_fragment>
    return;
  }
  float diagonal = (vUv.x * 0.8) + vUv.y;
  float sheenPos = uActive * 2.5;
  float dist = abs(diagonal - sheenPos);
  float intensity = pow(1.0 - smoothstep(0.0, 0.5, dist), 3.0);
  float sheenFade = 1.0 - smoothstep(0.7, 1.0, uActive);
  vec3 sheen = vec3(0.85, 0.92, 1.0) * intensity * 0.9 * sheenFade;
  gl_FragColor = vec4(baseColor + sheen * alpha, alpha * uOpacity);
  #include <colorspace_fragment>
}`,
);
extend({ HoloCardMaterial });
export default HoloCardMaterial;
