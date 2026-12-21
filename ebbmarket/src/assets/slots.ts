import files from 'virtual:asset-list';
import type { BufferGeometry, Mesh, MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { adoptMaterial } from '../render/materials';

/** Paths of every file present under public/assets. */
export const assetFiles: string[] = files;

export interface SlotModel { parts: { geometry: BufferGeometry; material: MeshStandardMaterial }[] }

/**
 * Loads /assets/<path>.glb if the user has supplied it, otherwise returns null and the caller
 * builds its procedural version. One metre is one unit, origin at the base, facing +Z.
 */
export async function loadModelSlot(path: string): Promise<SlotModel | null> {
  const file = `assets/${path}.glb`;
  if (!assetFiles.includes(file)) return null;
  const gltf = await new GLTFLoader().loadAsync(file);
  gltf.scene.updateMatrixWorld(true);
  const parts: SlotModel['parts'] = [];
  gltf.scene.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    const geometry = m.geometry.clone().applyMatrix4(m.matrixWorld);
    parts.push({ geometry, material: adoptMaterial((Array.isArray(m.material) ? m.material[0]! : m.material).clone() as MeshStandardMaterial) });
  });
  return parts.length ? { parts } : null;
}
