import { Vector3 } from 'three';
import type { SunShadows } from '../../render/shadows';
import { Puppet, readSculpt, sculptMaterial, sheets, TILEBACK, type Skinning } from '../sculpted';
import colourS from './tileback-colour-small.jpg';
import colour from './tileback-colour.jpg';
import gloss from './tileback-gloss.jpg';
import reliefS from './tileback-relief-small.jpg';
import relief from './tileback-relief.jpg';

const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
/** Where each joint sits in the stance it was sculpted in, metres, facing +z. Left is +x. */
const HL = { x: v(-0.715, -0.634, -0.294), y: v(0.697, -0.615, -0.370), z: v(0.054, -0.469, 0.881) }, WL = v(0.545, 0.600, 0.275);
export const PIPE_DIR = v(-0.304, 0.764, 0.569).normalize(), FIST = v(-0.507, 0.563, 0.345);
export const HAND = { palm: HL.x, thumb: HL.y, out: HL.z };
const side = (p: Vector3) => v(-p.x, p.y, p.z);
const L = { Clav: v(0.12, 1.06, 0.03), Arm: v(0.350, 1.075, 0.055), Fore: v(0.545, 0.805, 0), Hand: WL, Thigh: v(0.165, 0.640, -0.070), Shin: v(0.285, 0.385, 0.150), Foot: v(0.262, 0.105, -0.050), Toe: v(0.300, 0.034, 0.095) };
export const JOINT: Record<string, Vector3> = {
  Hips: v(0, 0.69, -0.06), Spine: v(0, 0.80, -0.03), Chest: v(0, 0.95, 0), Neck: v(0, 1.10, 0.14), Head: v(0, 1.150, 0.260), Jaw: v(0, 1.115, 0.315),
  ClavL: L.Clav, ArmL: L.Arm, ForeL: L.Fore, HandL: L.Hand, FingL: v(0.549, 0.553, 0.361), TipL: v(0.542, 0.515, 0.412), ThumbL: v(0.569, 0.548, 0.287),
  ClavR: side(L.Clav), ArmR: side(L.Arm), ForeR: side(L.Fore), HandR: side(L.Hand), ThighL: L.Thigh, ShinL: L.Shin, FootL: L.Foot, ToeL: L.Toe, ThighR: side(L.Thigh), ShinR: side(L.Shin), FootR: side(L.Foot), ToeR: side(L.Toe),
  Shell: v(0, 1.075, -0.235), FlapF: v(0, 0.70, 0.17), FlapB: v(0, 0.70, -0.22), Weapon: FIST, FinL: v(0.112, 1.18, 0.28), FinR: v(-0.112, 1.18, 0.28),
};
/** Drawn larger than sculpted: it should come up to her chin while bent double. */
export const SCALE = 1.2;

export interface Beast { puppet: Puppet; state: Skinning; triangles: number }
let kept: Promise<(shadows: SunShadows) => Beast> | null = null;
/** The files are read once; every one of them gets bones, a colour and a glow of its own. */
export function loadTilebacks(anisotropy: number, small = false) {
  return (kept ??= Promise.all([import('./shape').then((m) => m.shape()), small ? sheets(colourS, reliefS, gloss, anisotropy) : sheets(colour, relief, gloss, anisotropy)]).then(([packed, t]) => {
    const s = readSculpt(packed), rest = s.bones.map((n) => { const j = JOINT[n]; if (!j) throw new Error('No joint for ' + n); return j; });
    return (shadows: SunShadows) => { const state: Skinning = { uHurt: { value: 0 }, uDead: { value: 0 }, uWarm: { value: 0 }, uHide: { value: v(1, 1, 1) }, uTile: { value: v(1, 1, 1) } }; return { puppet: new Puppet(s, sculptMaterial(t, TILEBACK, state), shadows, rest), state, triangles: s.triangles }; };
  }).catch((e) => { kept = null; console.error(e); throw new Error('The bathhouse did not load. Check the connection, then try the stair again.'); }));
}
