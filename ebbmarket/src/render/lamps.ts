import { Group, PointLight, type Vector3 } from 'three';
import type { LampSpot } from '../world/kit';
import { LAMP_COLOR } from './palette';

const MAX = 6;
/** Six real lights at most, handed to whichever lamps are closest. Each fades in and out with distance. */
export class Lamps {
  readonly group = new Group();
  private lights = Array.from({ length: MAX }, () => new PointLight(LAMP_COLOR, 0, 6, 1.9));
  constructor(private spots: LampSpot[]) { this.group.add(...this.lights); }
  update(cam: Vector3, t: number) {
    const near = this.spots.map((s, i) => ({ s, i, d: s.pos.distanceTo(cam) })).sort((a, b) => a.d - b.d);
    const cut = Math.min(near[MAX]?.d ?? 24, 24);
    this.lights.forEach((l, k) => {
      const e = near[k];
      if (!e) { l.intensity = 0; return; }
      const f = Math.min(1, Math.max(0, (cut - e.d) / 2.5)), p = e.i * 7.3;
      // Slight, irregular flicker: slow breathing with an occasional dip.
      const n = 0.93 + 0.05 * Math.sin(t * 7.1 + p) * Math.sin(t * 3.3 + p * 2) + 0.04 * Math.sin(t * 13.7 + p) - 0.16 * Math.max(0, Math.sin(t * 0.9 + p) * Math.sin(t * 2.3 + p * 1.7) - 0.72);
      l.position.copy(e.s.pos);
      l.distance = e.s.range;
      l.intensity = e.s.power * 9 * n * f;
    });
  }
}
