import { Vector3 } from 'three';
import type { SunShadows } from '../../render/shadows';
import { Puppet, readSculpt, sculptMaterial, sheets, type Living, type Skinning } from '../sculpted';
import colourS from './chimer-colour-small.jpg';
import colour from './chimer-colour.jpg';
import gloss from './chimer-gloss.jpg';
import reliefS from './chimer-relief-small.jpg';
import relief from './chimer-relief.jpg';

/** Fins let light through; the skins over its hearing pits glow when it is about to strike. */
const CHIMER: Living = { name: 'chimer', thin: 'step(1.5,vKind)*step(vKind,2.5)*.9', wet: '.75', hide: 'max(step(vKind,.5),max(step(1.5,vKind)*step(vKind,2.5),step(3.5,vKind)*step(vKind,4.5)))', glow: '(vKind>2.5&&vKind<3.5?1.:0.)*(.10+1.5*uWarm)+(vKind>3.5&&vKind<4.5?.10*uWarm:0.)' };
export const SEG = 0.19, SPINE = 14, SCALE = 1.22;
export const REST: Record<string, Vector3> = {};
for (let i = 0; i < SPINE; i++) REST['S' + i] = new Vector3(0, 0, -SEG * i);
for (const n of ['Head', 'Tong']) REST[n] = new Vector3(0, 0, 0); REST.Knob = new Vector3(0, -0.012, 0.24); for (const n of ['PetU', 'PetR', 'PetD', 'PetL']) REST[n] = new Vector3(0, 0, 0.14); REST.FinL = new Vector3(0.092, -0.02, -0.245); REST.FinR = new Vector3(-0.092, -0.02, -0.245);

export interface Eel { puppet: Puppet; state: Skinning }
let kept: Promise<(shadows: SunShadows) => Eel> | null = null;
/** The files are read once; each creature gets bones and a glow of its own. */
export function loadChimers(anisotropy: number, small: boolean) {
  return (kept ??= Promise.all([import('./shape').then((m) => m.shape()), small ? sheets(colourS, reliefS, gloss, anisotropy) : sheets(colour, relief, gloss, anisotropy)]).then(([packed, t]) => {
    const s = readSculpt(packed); return (shadows: SunShadows) => { const state: Skinning = { uHurt: { value: 0 }, uDead: { value: 0 }, uWarm: { value: 0 } }; return { puppet: new Puppet(s, sculptMaterial(t, CHIMER, state), shadows, s.bones.map((n) => REST[n]!)), state }; };
  }).catch((e) => { kept = null; console.error(e); throw new Error('The bathhouse did not load. Check the connection, then try the stair again.'); }));
}
