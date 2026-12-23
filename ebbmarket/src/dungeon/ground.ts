import { mix, smooth } from '../player/motion';
import { noise } from './growth';
import { PIT } from './shape';

/** Sand as the last tide left it: long low swells, a few hollows that keep water. `deep` is how low the hollows go. */
export const sand = (x: number, z: number, deep = 0.12, k = 0) => 0.018 + 0.016 * noise(x * 0.9 + k, 0.3, z * 0.9) - deep * smooth(0.08, 0.55, noise(x * 0.34 + 5.1 + k, 1.7, z * 0.34 - k));
/** A bowl for whatever lies buried in the middle of a room. */
export const bowl = (y: number, x: number, z: number) => { const r = Math.hypot(x, z); return r < PIT + 0.06 ? mix(-0.17, y, smooth(PIT - 0.10, PIT + 0.05, r)) : y; };
