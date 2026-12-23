import { Matrix4, Mesh, type Group } from 'three';
import { Builder, grey, hue, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { smooth } from '../player/motion';
import { L } from '../render/layers';
import type { SunShadows } from '../render/shadows';
import type { Kit } from '../world/kit';
import { barnacles, BONE, brain, onto, plates, REDS, rock, scallop } from './growth';
import { roomMaterial } from './shell';

/** Middle of the round opening above the floor, and its radius. */
const Y = 1.02, R = 0.62;
/** A round hole in the wall that the hunters use to get from one side of the beast to the other. Called standing at the wall. */
export function hatchFrame(kit: Kit, r: Rng) {
  const { b } = kit, n = 13; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2, x = Math.sin(a) * (R + 0.24), y = Y + Math.cos(a) * (R + 0.24); rock(b, r, r.f(0.17, 0.25), { x, y, z: 0.03 + r.j(0.05), rz: r.j(0.5) }); if (r.chance(0.4)) b.at(onto([x * 1.05, y, 0.20], [x * 0.3, 0.3, 1], r.f(0, 6)), () => (r.chance(0.5) ? brain(b, r, hue(r.pick(REDS), 1.1), 0.08) : plates(b, r, hue(r.pick(REDS), 1.1), 0.14, 2))); }
  barnacles(b, r, 26, (q) => { const a = q.f(0, 6.283), d = R + q.f(0.10, 0.36); return { p: [Math.sin(a) * d, Y + Math.cos(a) * d, 0.17 + q.j(0.03)], n: [0, 0, 1] }; }, 0.045); rock(b, r, 0.40, { y: 0.02, z: 0.42 });
  // A bit of driftwood tied over it, three strokes of white paint: this way.
  const e = Y + R + 0.52; b.mat(L.planks, grey(0.8)).box(0.62, 0.20, 0.026, { y: e, z: 0.36, rz: 0.05, bevel: 0.008, grain: 'x' }); b.mat(L.plaster, [1.6, 1.5, 1.3]); for (const x of [-0.17, 0.0, 0.17]) b.beam([x - 0.045, e + 0.055, 0.376], [x + 0.040, e, 0.376], 0.021).beam([x - 0.045, e - 0.055, 0.376], [x + 0.040, e, 0.376], 0.021); b.mat(L.rope); for (const s of [-1, 1]) b.rope([[s * 0.27, e + 0.02, 0.38], [s * 0.31, e + 0.22, 0.30], [s * 0.30, e + 0.40, 0.12]], 0.010, 5);
  b.mat(L.bone, BONE).tube([[0.78, 2.20, 0.05], [0.80, 2.34, 0.26], [0.76, 2.30, 0.42]], (t) => 0.035 * (1 - 0.5 * t), 7); kit.put('lantern', { x: 0.76, y: 1.93, z: 0.40, s: 0.9 }); kit.lamp(0.76, 2.06, 0.46, 0.75, 4.5);
}
/** The lid: half a scallop as wide as a cartwheel, hung on its left side. Returns what swings it: 0 shut, 1 open. */
export function hatchLeaf(shadows: SunShadows, group: Group, at: Matrix4) {
  const b = new Builder(new Rng(21)); b.at({ x: R, y: -0.70, z: 0.05 }, () => { scallop(b, hue('#c08a72', 1.15), 1.40, 11, 0.20); }); b.at({ x: R }, () => { b.mat(L.rope, [0.92, 0.84, 0.68]); b.tube(Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * 6.283; return [Math.cos(a) * 0.10 + 0.34, Math.sin(a) * 0.13, 0.17] as V3; }), 0.018, 6, { caps: false }); barnacles(b, b.rng, 12, (q) => ({ p: [q.j(0.45), q.f(-0.35, 0.3), 0.05], n: [0, 0, 1] }), 0.035); for (const y of [-0.30, 0.30]) b.mat(L.rope).rope([[-R - 0.02, y, -0.02], [-R + 0.10, y + 0.03, 0.10], [-R + 0.24, y, 0.03]], 0.020, 6); });
  const geo = b.build(), mesh = new Mesh(geo, roomMaterial('deep')), cast = shadows.add(geo); for (const m of [mesh, cast]) { m.matrixAutoUpdate = false; m.frustumCulled = false; } group.add(mesh);
  const set = (k: number) => { const m = at.clone().multiply(new Matrix4().makeRotationY(-1.95 * smooth(0.12, 1, k)).setPosition(-R, Y, 0.24)); mesh.matrix.copy(m); mesh.matrixWorldNeedsUpdate = true; cast.matrix.copy(m); cast.matrixWorld.copy(m); }; set(0); return set;
}
