import { Vector3 } from 'three';
import { Rng } from '../assets/rng';
import type { FoeKind, Haunt, Room, RoomId } from './plan';

const T = 'tileback', C = 'chipling', S = 'slinger', B = 'chimer';
/** Who may be met together in a room, easiest first. Two to four, never one, and never more than one grown Tileback. */
const CREW: Record<RoomId, FoeKind[][]> = {
  hall: [[T, C, C]],
  long: [[B, B, C, C], [B, B, S]],
  cloak: [[C, C, C], [S, C, C], [T, C, C]],
  boiler: [[T, C, C], [S, C, C, C], [T, S, C]],
  cistern: [[B, B], [B, B, B], [B, B, S]],
  plunge: [[B, C, C, C], [B, S, C, C], [B, T, C]],
  linen: [],
  works: [['setter', C, C], ['setter', S, C]],
  drain: [['keeper']],
};
/** Who lives in this room on this run, and where. The room itself says where the big ones and the swimmers lie; the others sleep along the walls. */
export function muster(h: Room, seed: number, col: number): Haunt[] {
  const r = new Rng(seed ^ 0x5a17), sets = CREW[h.id]; if (!sets.length) return []; const top = Math.min(sets.length - 1, col >= 3 ? 2 : col), set = sets[r.i(Math.max(0, top - 1), top)]!, own = [...h.haunts], out: Haunt[] = [];
  for (const kind of set) { const i = own.findIndex((q) => q.kind === kind); if (i >= 0) { const q = own.splice(i, 1)[0]!; out.push({ ...q, pit: !!h.collider.plan.pits?.length }); } else { const at = bed(h, r, out, kind); out.push({ kind, at, yaw: r.f(0, 6.283) }); } }
  return out;
}
/** A dry, quiet place to lie: near a wall, away from every opening and from each other. */
function bed(h: Room, r: Rng, others: Haunt[], kind: FoeKind): Vector3 {
  const c = h.collider, need = kind === 'tileback' ? 0.8 : kind === 'chimer' ? 0.6 : 0.55, open = [h.exit, ...(h.hatch ? [h.hatch.at] : [])], far = (a: Vector3, x: number, z: number) => Math.hypot(a.x - x, a.z - z); let best = h.exit.clone(), score = -1e9;
  for (let i = 0; i < 260; i++) {
    const x = r.f(h.min.x + 3, h.max.x - 3), z = r.f(h.min.z + 3, h.max.z - 3), free = c.clearance(x, z); if (free < need) continue; if (c.sees(new Vector3(x, 0.5, z), new Vector3(0, 1, 0)) && r.chance(0.5)) continue;
    const wet = h.water.level - c.bed(x, z), door = far(h.door, x, z); if (kind !== 'chimer' && wet > 0.12 && h.id !== 'cistern') continue;
    const s = -Math.abs(free - need - 0.25) * 1.2 + Math.min(0, door - 5) * 3 + Math.min(0, Math.min(...open.map((o) => far(o, x, z))) - 2.6) * 2 + Math.min(0, Math.min(9, ...others.map((o) => far(o.at, x, z))) - 2.6) * 2 + r.f(0, 0.8);
    if (s > score) { score = s; best = new Vector3(x, 0, z); }
  } return best;
}
