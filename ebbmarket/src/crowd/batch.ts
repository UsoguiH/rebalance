import { BatchedMesh, DataTexture, FloatType, NearestFilter, RGBAFormat, type BufferGeometry, type Material } from 'three';
import { crowdCaster, U, worldMaterial } from '../render/materials';
import type { SunShadows } from '../render/shadows';

/** Texels per row: 26 bones of three, then five dyes, skin and hair. */
export const ROW = 85, STRIDE = ROW * 4, BONE_TEXELS = 78;

/** Everyone in the street and everything in their hands: one draw to the screen, one to each shadow tile. */
export class CrowdBatch {
  readonly data: Float32Array;
  readonly texture: DataTexture;
  readonly mesh: BatchedMesh;
  readonly cast: BatchedMesh;
  private shape: Int16Array;
  private castShape: Int16Array;
  triangles = 0;

  constructor(readonly rows: number, size: { verts: number; index: number }, small: { verts: number; index: number }, shadows: SunShadows) {
    this.data = new Float32Array(rows * STRIDE);
    this.texture = new DataTexture(this.data, ROW, rows, RGBAFormat, FloatType);
    this.texture.minFilter = this.texture.magFilter = NearestFilter;
    U.uPose.value = this.texture;
    const make = (s: { verts: number; index: number }, m: Material) => { const b = new BatchedMesh(rows, s.verts, s.index, m); b.sortObjects = b.perObjectFrustumCulled = b.frustumCulled = false; b.matrixAutoUpdate = false; return b; };
    this.mesh = make(size, worldMaterial('crowd'));
    this.cast = make(small, crowdCaster());
    shadows.scene.add(this.cast);
    this.shape = new Int16Array(rows).fill(-1); this.castShape = new Int16Array(rows).fill(-1);
  }
  add(g: BufferGeometry) { return this.mesh.addGeometry(g); }
  addCaster(g: BufferGeometry) { return this.cast.addGeometry(g); }
  /** Rows are handed out in order, so a row and its place in both batches are the same number. */
  open(geometry: number, caster: number): number {
    const i = this.mesh.addInstance(geometry), j = this.cast.addInstance(caster);
    if (i !== j) throw new Error('Crowd rows out of step');
    this.shape[i] = geometry; this.castShape[i] = caster;
    return i;
  }
  show(row: number, geometry: number, caster: number) {
    if (this.shape[row] !== geometry) { if (geometry >= 0) { if (this.shape[row]! < 0) this.mesh.setVisibleAt(row, true); this.mesh.setGeometryIdAt(row, geometry); } else this.mesh.setVisibleAt(row, false); this.shape[row] = geometry; }
    if (this.castShape[row] !== caster) { if (caster >= 0) { if (this.castShape[row]! < 0) this.cast.setVisibleAt(row, true); this.cast.setGeometryIdAt(row, caster); } else this.cast.setVisibleAt(row, false); this.castShape[row] = caster; }
  }
  commit() { this.texture.needsUpdate = true; }
}
