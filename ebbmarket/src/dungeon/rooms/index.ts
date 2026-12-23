import type { SunShadows } from '../../render/shadows';
import type { Room, RoomId } from '../plan';
import { buildCamp } from './camp';
import { buildHeart } from './heart';
import { buildJaws } from './jaws';
import { buildKelp } from './kelp';
import { buildNest } from './nest';
import { buildPearl } from './pearl';
import { buildRibs } from './ribs';
import { buildShip } from './ship';
import { buildVents } from './vents';

type Make = (seed: number, shadows: SunShadows, breathe: () => Promise<void>) => Promise<Room>;
export const ROOMS: Record<RoomId, Make> = { jaws: buildJaws, ribs: buildRibs, ship: buildShip, vents: buildVents, kelp: buildKelp, pearl: buildPearl, camp: buildCamp, nest: buildNest, heart: buildHeart };
