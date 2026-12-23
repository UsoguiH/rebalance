import { AddEquation, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, SrcAlphaFactor, Vector3, ZeroFactor } from 'three';
import { HAZE } from '../render/glsl';
import { U } from '../render/materials';

const N = 72, LIFE = 0.085;
/** Wet air dragged along behind the end of a weapon. Thin, and gone in an instant. */
export class Trail {
  readonly mesh: Mesh; private list: { a: Vector3; b: Vector3; age: number; k: number }[] = []; private pos = new BufferAttribute(new Float32Array(N * 6), 3); private look = new BufferAttribute(new Float32Array(N * 4), 2);
  constructor() {
    const g = new BufferGeometry(), I: number[] = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } g.setAttribute('position', this.pos); g.setAttribute('aLook', this.look); g.setIndex(I); g.setDrawRange(0, 0);
    this.mesh = new Mesh(g, new ShaderMaterial({
      glslVersion: GLSL3, transparent: true, depthWrite: false, side: DoubleSide, uniforms: U, blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
      vertexShader: 'in vec2 aLook; out vec2 vL; out vec3 vWp; void main(){ vL=aLook; vWp=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragmentShader: `precision highp float; precision highp sampler3D; in vec2 vL; in vec3 vWp; out vec4 o; ${HAZE} uniform vec3 uSunCol;
        void main(){ float n=.5+.25*sin(vL.x*23.+1.)+.25*sin(vL.x*61.+2.), edge=pow(vL.x,3.)*smoothstep(1.,.93,vL.x), a=(edge*(.55+.45*n)*.42+.30*exp(-pow((vL.x-.955)*38.,2.)))*vL.y*vL.y; if(a<.004) discard; vec3 c=hazeSky(vec3(0.,1.,0.))*2.6+uSunCol*.07; o=vec4(applyHaze(c,cameraPosition,vWp),a); }`,
    })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 11; this.mesh.matrixAutoUpdate = false; this.mesh.visible = false;
  }
  add(a: Vector3, b: Vector3, k: number) { this.list.unshift({ a: a.clone(), b: b.clone(), age: 0, k }); if (this.list.length > N) this.list.length = N; }
  update(dt: number) {
    for (const q of this.list) q.age += dt; while (this.list.length && this.list[this.list.length - 1]!.age > LIFE) this.list.pop();
    const n = this.list.length; this.mesh.visible = n > 1; if (n < 2) return;
    this.list.forEach((q, i) => { this.pos.setXYZ(i * 2, q.a.x, q.a.y, q.a.z); this.pos.setXYZ(i * 2 + 1, q.b.x, q.b.y, q.b.z); const f = (1 - q.age / LIFE) * q.k; this.look.setXY(i * 2, 0, f); this.look.setXY(i * 2 + 1, 1, f); });
    this.pos.needsUpdate = this.look.needsUpdate = true; this.mesh.geometry.setDrawRange(0, (n - 1) * 6);
  }
}
