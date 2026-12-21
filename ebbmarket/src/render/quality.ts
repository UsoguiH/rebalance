export type QualityName = 'low' | 'medium' | 'high';
export interface Quality {
  name: QualityName;
  textureSize: number;
  shadowTile: number;
  shadowTaps: number;
  msaa: number;
  aoSamples: number;
  shaftSteps: number;
  /** Multiplies the distances at which props drop to simpler models. */
  lod: number;
  maxScale: number;
  minScale: number;
}
export const QUALITY: Record<QualityName, Quality> = {
  low: { name: 'low', textureSize: 512, shadowTile: 1024, shadowTaps: 4, msaa: 0, aoSamples: 6, shaftSteps: 8, lod: 0.55, maxScale: 0.8, minScale: 0.5 },
  medium: { name: 'medium', textureSize: 1024, shadowTile: 2048, shadowTaps: 6, msaa: 0, aoSamples: 9, shaftSteps: 12, lod: 0.8, maxScale: 1, minScale: 0.6 },
  high: { name: 'high', textureSize: 1024, shadowTile: 2048, shadowTaps: 10, msaa: 4, aoSamples: 14, shaftSteps: 20, lod: 1, maxScale: 1, minScale: 0.7 },
};
