import type { SunShadows } from '../../render/shadows';
import type { Room, RoomId } from '../plan';
import { buildBoiler } from './boiler';
import { buildCistern } from './cistern';
import { buildCloak } from './cloak';
import { buildDrain } from './drain';
import { buildLinen } from './linen';
import { buildLong } from './long';
import { buildPlunge } from './plunge';
import { buildWorks } from './works';

type Make = (seed: number, shadows: SunShadows, breathe: () => Promise<void>) => Promise<Room>;
/** Every room but the first. */
export const ROOMS: Record<Exclude<RoomId, 'hall'>, Make> = { long: buildLong, cloak: buildCloak, boiler: buildBoiler, cistern: buildCistern, plunge: buildPlunge, linen: buildLinen, works: buildWorks, drain: buildDrain };
