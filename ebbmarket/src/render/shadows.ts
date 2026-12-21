import {
  BufferGeometry, DepthTexture, DoubleSide, FloatType, LessEqualCompare, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, OrthographicCamera,
  PerspectiveCamera, RedFormat, Scene, UnsignedByteType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget, type Material,
} from 'three';
import { SUN_DIR } from './palette';

/** Three view cascades plus one fixed tile that covers the whole street, packed in a 2x2 atlas. */
export const STATIC_TILE = 3;

export const SHADOW_GLSL = /* glsl */ `
uniform highp sampler2DShadow uShadow;
uniform mat4 uShadowM[4];
uniform vec4 uShadowTexel;   // world metres per texel, per tile
uniform float uShadowPx;     // one atlas texel in uv
uniform int uShadowTaps;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float shadowTap(int i, vec3 q, vec2 o){
  vec2 u=clamp(q.xy+o,vec2(.002),vec2(.998));
  return texture(uShadow, vec3((u+vec2(float(i&1),float(i>>1)))*.5, q.z));
}
float sunVisibility(vec3 wp, vec3 n, vec2 frag){
  float nl=clamp(dot(n,uSunDir),0.,1.); float slope=sqrt(1.-nl*nl);
  for(int i=0;i<4;i++){
    float tx=uShadowTexel[i];
    vec3 p=wp+n*tx*(1.+2.2*slope)+uSunDir*tx*.8;
    vec3 q=(uShadowM[i]*vec4(p,1.)).xyz;
    vec2 a=abs(q.xy-.5);
    float lim=.485-.03*ign(frag+3.7)*float(i<3);
    if(max(a.x,a.y)<lim && q.z<1.){
      // About 4 cm of penumbra close up, never less than the filter needs at distance.
      float r=max(1.3,.040/tx)*uShadowPx*2.; float s=0.; float ph=ign(frag)*6.28318;
      for(int k=0;k<uShadowTaps;k++){
        float fk=float(k)+.5; float rr=sqrt(fk/float(uShadowTaps))*r, an=fk*2.39996+ph;
        s+=shadowTap(i,q,vec2(cos(an),sin(an))*rr);
      }
      return s/float(uShadowTaps);
    }
  }
  return 1.;
}
`;

const BIAS = new Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);

export class SunShadows {
  /** Holds shadow-only copies of the world: merged positions, no materials, few draw calls. */
  readonly scene = new Scene();
  readonly target: WebGLRenderTarget;
  readonly matrices = [new Matrix4(), new Matrix4(), new Matrix4(), new Matrix4()];
  readonly texel = new Vector4(1, 1, 1, 1);
  readonly caster: Material = new MeshBasicMaterial({ side: DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 });
  readonly splits = [0.1, 8, 26, 85];
  calls = 0;
  private cams = [0, 1, 2, 3].map(() => new OrthographicCamera());
  private frame = 0;

  constructor(readonly tile: number) {
    const depth = new DepthTexture(tile * 2, tile * 2, FloatType);
    depth.compareFunction = LessEqualCompare;
    depth.magFilter = depth.minFilter = LinearFilter;
    this.target = new WebGLRenderTarget(tile * 2, tile * 2, { depthTexture: depth, format: RedFormat, type: UnsignedByteType });
    this.target.scissorTest = true;
    this.scene.matrixWorldAutoUpdate = false;
  }

  add(geometry: BufferGeometry, material: Material = this.caster): Mesh {
    const m = new Mesh(geometry, material);
    m.matrixAutoUpdate = false;
    this.scene.add(m);
    return m;
  }

  /** Fixed tile over the street, used by the light shafts, the ambient bake and distant surfaces. */
  renderStatic(renderer: WebGLRenderer, min: Vector3, max: Vector3) {
    const cam = this.cams[STATIC_TILE]!;
    const c = new Vector3().addVectors(min, max).multiplyScalar(0.5);
    this.aim(cam, c);
    const lo = new Vector2(Infinity, Infinity), hi = new Vector2(-Infinity, -Infinity), v = new Vector3();
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(cam.matrixWorldInverse);
      lo.min(new Vector2(v.x, v.y));
      hi.max(new Vector2(v.x, v.y));
    }
    cam.left = lo.x; cam.right = hi.x; cam.bottom = lo.y; cam.top = hi.y;
    this.texel.setComponent(STATIC_TILE, Math.max(hi.x - lo.x, hi.y - lo.y) / this.tile);
    this.draw(renderer, STATIC_TILE);
  }

  update(renderer: WebGLRenderer, view: PerspectiveCamera, force = false) {
    this.frame++;
    this.calls = 0;
    for (let i = 0; i < 3; i++) {
      // Near cascade every frame, middle every second, far every fourth.
      if (!force && i > 0 && this.frame % (1 << i) !== i - 1) continue;
      const near = this.splits[i]!, far = this.splits[i + 1]!;
      const t = Math.tan((view.fov * Math.PI) / 360), k = t * t * (1 + view.aspect * view.aspect);
      const mid = Math.min(far, 0.5 * (near + far) * (1 + k));
      const radius = Math.sqrt(k * far * far + (far - mid) * (far - mid)) * 1.06;
      const centre = new Vector3(0, 0, -1).transformDirection(view.matrixWorld).multiplyScalar(mid).add(view.position);
      const cam = this.cams[i]!;
      const texel = (2 * radius) / this.tile;
      // Snap in light space so that shadow edges do not crawl.
      this.aim(cam, new Vector3());
      centre.applyMatrix4(cam.matrixWorldInverse);
      centre.x = Math.round(centre.x / texel) * texel;
      centre.y = Math.round(centre.y / texel) * texel;
      centre.applyMatrix4(cam.matrixWorld);
      this.aim(cam, centre);
      cam.left = cam.bottom = -radius;
      cam.right = cam.top = radius;
      this.texel.setComponent(i, texel);
      this.draw(renderer, i);
    }
    renderer.setRenderTarget(null);
  }

  private aim(cam: OrthographicCamera, c: Vector3) {
    cam.near = 1;
    cam.far = 320;
    cam.position.copy(c).addScaledVector(SUN_DIR, 160);
    cam.up.set(0, 1, 0);
    cam.lookAt(c);
    cam.updateMatrixWorld(true);
  }

  private draw(renderer: WebGLRenderer, i: number) {
    const cam = this.cams[i]!, x = (i & 1) * this.tile, y = (i >> 1) * this.tile;
    cam.updateProjectionMatrix();
    this.target.viewport.set(x, y, this.tile, this.tile);
    this.target.scissor.set(x, y, this.tile, this.tile);
    renderer.setRenderTarget(this.target);
    const before = renderer.info.render.calls;
    renderer.render(this.scene, cam);
    this.calls += renderer.info.render.calls - before;
    this.matrices[i]!.multiplyMatrices(BIAS, cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  }
}
