import { BufferAttribute, BufferGeometry, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, SkinnedMesh, SphereGeometry, SRGBColorSpace, TextureLoader, Uint16BufferAttribute, Vector3, type Skeleton, type Texture } from 'three';
import { Rng } from '../../assets/rng';
import { SUN_DIR } from '../../render/palette';
import type { SunShadows } from '../../render/shadows';
import { BONE_INDEX } from '../skeleton';
import { clamp, ease, mix, smooth, Spring } from '../motion';
import { FACE, flesh } from './materials';
import headUrl from './head.bin?url';
import skinUrl from './skin.jpg?url';
import reliefUrl from './skin-relief.jpg?url';
import hairUrl from './hair.png?url';
import fringeUrl from './fringe.png?url';

type Shape = 'blinkL' | 'blinkR' | 'wide' | 'squint' | 'browUp' | 'browDown' | 'smile' | 'part' | 'press';
interface Head { sections: Record<string, [number, number, string]>; morphs: Shape[]; eyes: number[] }
const ARRAYS = { f4: Float32Array, i2: Int16Array, u4: Uint32Array, u1: Uint8Array } as const;

/** Oda's head: shaped by tools/make-head.py, worn on the same skeleton as the rest of her. */
export class Face {
  readonly meshes: Mesh[] = [];
  triangles = 0;
  /** How much of each expression shows, 0 to 1. */
  readonly now: Record<Shape, number> = { blinkL: 0, blinkR: 0, wide: 0, squint: 0, browUp: 0, browDown: 0, smile: 0, part: 0, press: 0 };
  /** Where her eyes are turned, in radians from straight ahead. */
  readonly gaze = { x: 0, y: 0 };
  private skin: SkinnedMesh;
  private fringe: SkinnedMesh;
  private fine: BufferAttribute;
  private coarse: BufferAttribute;
  private rng = new Rng(29);
  private t = 0;
  private blinkAt = 1.4;
  private blinkT = -1;
  private again = false;
  private dart = { x: 0, y: 0, until: 0 };
  private brow = new Spring(0, 2.2, 0.8);
  private mood = { until: 0, smile: 0, brow: 0, press: 0 };
  private squint = 0;
  private flush = 0;

  private constructor(data: ArrayBuffer, h: Head, private order: Shape[], skeleton: Skeleton, shadows: SunShadows) {
    const base = 8 + new DataView(data).getUint32(4, true), id = new Matrix4();
    const read = <T extends Float32Array | Int16Array | Uint32Array | Uint8Array>(k: string): T | null => { const s = h.sections[k]; return s ? (new ARRAYS[s[2] as keyof typeof ARRAYS](data, base + s[0], s[1]) as T) : null; };
    const build = (name: string, moving: boolean) => {
      const g = new BufferGeometry(), p = read<Float32Array>(name + '.position')!, n = read<Int16Array>(name + '.normal')!, count = p.length / 3;
      g.setAttribute('position', new BufferAttribute(p, 3));
      g.setAttribute('normal', new BufferAttribute(Float32Array.from(n, (x) => x / 32767), 3));
      g.setAttribute('fuv', new BufferAttribute(read<Float32Array>(name + '.uv')!, 2));
      g.setIndex(new BufferAttribute(read<Uint32Array>(name + '.index')!, 1));
      if (moving) {
        g.morphTargetsRelative = true; g.morphAttributes.position = []; g.morphAttributes.normal = [];
        for (const m of order) {
          const dp = new Float32Array(count * 3), dn = new Float32Array(count * 3), at = read<Uint32Array>(`${name}.${m}.at`);
          if (at) { const a = read<Int16Array>(`${name}.${m}.d`)!, b = read<Int16Array>(`${name}.${m}.n`)!; for (let i = 0; i < at.length; i++) for (let c = 0; c < 3; c++) { dp[at[i]! * 3 + c] = (a[i * 3 + c]! / 32767) * 0.03; dn[at[i]! * 3 + c] = (b[i * 3 + c]! / 32767) * 2; } }
          g.morphAttributes.position.push(new Float32BufferAttribute(dp, 3)); g.morphAttributes.normal.push(new Float32BufferAttribute(dn, 3));
        }
      }
      return this.hang(g, name === 'skin');
    };
    const wear = (g: BufferGeometry, kind: Parameters<typeof flesh>[0]) => {
      const m = new SkinnedMesh(g, flesh(kind));
      m.bind(skeleton, id); m.frustumCulled = false; m.matrixAutoUpdate = false; this.meshes.push(m); this.triangles += g.index!.count / 3;
      return m;
    };
    const skin = build('skin', true);
    skin.setAttribute('aAo', new BufferAttribute(read<Uint8Array>('skin.ao')!, 1, true));
    this.fine = skin.index!; this.coarse = new BufferAttribute(read<Uint32Array>('skin.coarse')!, 1);
    this.skin = wear(skin, 'skin'); this.fringe = wear(build('fringe', true), 'fringe'); this.fringe.renderOrder = 5;
    wear(build('hair', false), 'hair'); wear(this.eyes(h.eyes), 'eye');

    // One plain copy casts her shadow.
    const cast = new BufferGeometry();
    for (const a of ['position', 'skinIndex', 'skinWeight']) cast.setAttribute(a, skin.getAttribute(a));
    cast.setIndex(this.coarse);
    const c = new SkinnedMesh(cast, shadows.caster); c.bind(skeleton, id); c.frustumCulled = false; c.matrixAutoUpdate = false; shadows.scene.add(c); this.meshes.push(c);
  }

  /** Head, neck and shoulders share the vertices by height; the jaw always goes with the head. */
  private hang(g: BufferGeometry, neck: boolean): BufferGeometry {
    const p = g.getAttribute('position'), n = p.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4), H = BONE_INDEX.Head!, N = BONE_INDEX.Neck!, S = BONE_INDEX.Spine2!;
    for (let i = 0; i < n; i++) {
      const y = p.getY(i) + 0.9 * Math.max(0, p.getZ(i) - 0.012), h = neck ? smooth(1.455, 1.54, y) : 1, k = neck ? smooth(1.39, 1.43, y) : 1;
      I.set([H, N, S, 0], i * 4); W.set([h, (1 - h) * k, (1 - h) * (1 - k), 0], i * 4);
    }
    g.setAttribute('skinIndex', new Uint16BufferAttribute(I, 4)); g.setAttribute('skinWeight', new BufferAttribute(W, 4));
    return g;
  }

  /** Two balls with the bulge of the cornea in front, each turning about its own centre. */
  private eyes(e: number[]): BufferGeometry {
    const P: number[] = [], N: number[] = [], C: number[] = [], S: number[] = [], I: number[] = [], ball = new SphereGeometry(1, 40, 28), v = new Vector3(), p = ball.getAttribute('position');
    ball.rotateX(Math.PI / 2);
    const shape = (x: Vector3) => { const r = Math.hypot(x.x, x.y), k = x.z > 0 ? 0.075 * smooth(0.50, 0.16, r) : 0; return x.multiplyScalar(1 + k); };
    for (let s = 0; s < 2; s++) {
      const from = P.length / 3, R = e[s * 4 + 3]!, a = new Vector3(), b = new Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).normalize();
        // Slope of the bulged surface, from two short steps along it.
        const t = Math.abs(v.y) > 0.9 ? a.set(1, 0, 0) : a.set(0, 1, 0), u = t.clone().cross(v).normalize(), w = v.clone().cross(u), at = shape(v.clone()), n = b.copy(shape(v.clone().addScaledVector(u, 0.01).normalize()).sub(at)).cross(shape(v.clone().addScaledVector(w, 0.01).normalize()).sub(at)).normalize();
        P.push(at.x * R, at.y * R, at.z * R); N.push(n.x, n.y, n.z); C.push(e[s * 4]!, e[s * 4 + 1]!, e[s * 4 + 2]!); S.push(s);
      }
      for (let i = 0; i < ball.index!.count; i++) I.push(from + ball.index!.getX(i));
    }
    const g = new BufferGeometry(), n = P.length / 3;
    g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('aCentre', new Float32BufferAttribute(C, 3)); g.setAttribute('aSide', new Float32BufferAttribute(S, 1)); g.setAttribute('fuv', new Float32BufferAttribute(new Float32Array(n * 2), 2));
    g.setIndex(I);
    g.setAttribute('skinIndex', new Uint16BufferAttribute(Uint16Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : BONE_INDEX.Head!)), 4)); g.setAttribute('skinWeight', new Float32BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)), 4));
    return g;
  }

  static async load(skeleton: Skeleton, shadows: SunShadows, anisotropy: number): Promise<Face> {
    const loader = new TextureLoader(), get = async (u: string, colour = false): Promise<Texture> => { const t = await loader.loadAsync(u); t.flipY = false; if (colour) t.colorSpace = SRGBColorSpace; t.anisotropy = anisotropy; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; return t; };
    const [data, skin, relief, hair, fringe] = await Promise.all([fetch(headUrl).then((r) => { if (!r.ok) throw new Error('Her face did not load. Check the connection, then reload.'); return r.arrayBuffer(); }), get(skinUrl, true), get(reliefUrl), get(hairUrl), get(fringeUrl)]);
    FACE.uSkin.value = skin; FACE.uRelief.value = relief; FACE.uHair.value = hair; FACE.uFringe.value = fringe;
    const h = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 8, new DataView(data).getUint32(4, true)))) as Head;
    return new Face(data, h, h.morphs, skeleton, shadows);
  }

  /** Full detail only when the lens is close enough to show it. */
  detail(distance: number) { const g = this.skin.geometry, want = distance > 3.2 ? this.coarse : this.fine; if (g.index !== want) g.setIndex(want); }

  /**
   * `wish` and `at` are where her attention is and where her head has got to, `effort` 0..1 how hard she works,
   * `forward` the way the head faces, `sun` whether light can reach her, `meet` a point she may look back at.
   */
  update(dt: number, s: { wish: number; at: number; nod: number; effort: number; forward: Vector3; sun: number; meet: { x: number; y: number } | null }) {
    const r = this.rng, n = this.now, d = this.dart; this.t += dt; const T = this.t;
    // Eyes get there first and the head follows, so they swing back to centre as it arrives.
    if (T > d.until) {
      const was = Math.abs(d.x) + Math.abs(d.y);
      if (s.meet && r.chance(0.72)) { d.x = s.meet.x + r.j(0.025); d.y = s.meet.y + r.j(0.02); d.until = T + r.f(1.1, 3.4); }
      else if (r.chance(0.62)) { d.x = r.j(0.05); d.y = r.j(0.03); d.until = T + r.f(0.25, 1.4); }
      else { d.x = r.pick([-1, 1]) * r.f(0.12, 0.36); d.y = r.f(-0.12, 0.10); d.until = T + r.f(0.5, 1.8); }
      if (Math.abs(was - Math.abs(d.x) - Math.abs(d.y)) > 0.25 && r.chance(0.5)) this.blinkAt = Math.min(this.blinkAt, T);
    }
    const lead = clamp((s.wish - s.at) * 0.9, -0.55, 0.55), k = 1 - Math.exp(-38 * dt);
    this.gaze.x += (clamp(d.x + lead, -0.62, 0.62) - this.gaze.x) * k; this.gaze.y += (clamp(d.y - s.nod * 0.5, -0.30, 0.34) - this.gaze.y) * k;
    const g = FACE.uGaze.value, near = s.meet ? 0.035 : 0.008;
    g[0]!.set(this.gaze.x - near, this.gaze.y + 0.03); g[1]!.set(this.gaze.x + near, this.gaze.y + 0.03);

    // Blink: shut in 70 ms, open in 150, sometimes twice.
    if (this.blinkT < 0 && T > this.blinkAt) { this.blinkT = 0; this.again = r.chance(0.16); }
    let shut = 0;
    if (this.blinkT >= 0) {
      this.blinkT += dt; const b = this.blinkT;
      shut = b < 0.07 ? smooth(0, 0.07, b) : b < 0.095 ? 1 : 1 - smooth(0.095, 0.25, b);
      if (b > 0.26) { this.blinkT = -1; this.blinkAt = T + (this.again ? 0.12 : r.f(1.6, 5.6) * mix(1, 0.7, s.effort)); this.again = false; }
    }
    // Lids ride on the eye: they drop when she looks down and lift when she looks up.
    const down = clamp(this.gaze.y, 0, 0.34) * 1.15, glare = clamp(smooth(0.35, 0.95, s.forward.dot(SUN_DIR))) * s.sun;
    this.squint += (glare * 0.24 + s.effort * 0.10 - this.squint) * ease(2.5, dt);
    const lid = clamp(0.01 + down + this.squint * 0.12);
    n.blinkL = Math.max(shut, lid); n.blinkR = Math.max(shut * 0.97, lid * 1.06); n.squint = this.squint; n.wide = clamp(0.18 - this.gaze.y * 1.4 - s.effort * 0.2) * (1 - shut);

    // Small changes of mood, seconds apart.
    const m = this.mood;
    if (T > m.until) { m.until = T + r.f(2.5, 6.5); m.smile = r.chance(0.35) ? r.f(0.12, 0.34) : 0; m.press = r.chance(0.2) ? r.f(0.2, 0.5) : 0; m.brow = r.f(-0.16, 0.34); }
    const b = this.brow.step(m.brow + 0.12 - this.squint * 0.30 - s.effort * 0.25 - this.gaze.y * 0.6, dt), e = ease(2.2, dt);
    n.browUp = clamp(b); n.browDown = clamp(-b);
    n.smile += (m.smile * (1 - s.effort) - n.smile) * e; n.press += (m.press * (1 - s.effort) - n.press) * e;
    const breath = 0.5 + 0.5 * Math.sin(T * mix(1.5, 4.6, s.effort));
    n.part += (0.02 + s.effort * mix(0.35, 0.95, breath) - n.part) * ease(9, dt);
    this.flush += (s.effort - this.flush) * ease(0.35, dt); FACE.uBody.value.set(this.flush, smooth(0.35, 1, this.flush), 0, 0);
    FACE.uLid.value.set(n.blinkL, n.blinkR); FACE.uPupil.value += (mix(0.36, 0.25, s.sun) - FACE.uPupil.value) * ease(1.5, dt);
    for (const q of [this.skin, this.fringe]) this.order.forEach((name, i) => (q.morphTargetInfluences![i] = n[name]));
  }
}
