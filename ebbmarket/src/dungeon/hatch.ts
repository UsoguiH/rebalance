import { Matrix4, Mesh, type Group } from 'three';
import { Builder, grey, hue, ring, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { smooth } from '../player/motion';
import { L } from '../render/layers';
import type { SunShadows } from '../render/shadows';
import type { Kit } from '../world/kit';
import { roomMaterial, STONE, VERDIGRIS } from './shell';

/** Middle of the round opening above the floor, and its radius. */
const Y = 1.02, R = 0.62;
/** A round iron hatch in a wall: the bathhouse's own back way, for whoever kept the pipes. Called standing at the wall. */
export function hatchFrame(kit: Kit, r: Rng) {
  const { b } = kit; const n = 17; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * Math.PI * 2; b.mat(i % 4 ? L.brick : L.stone, i % 4 ? grey(r.f(0.72, 0.95)) : STONE).box(0.262, 0.17, 0.20, { x: Math.sin(a) * (R + 0.15), y: Y + Math.cos(a) * (R + 0.15), z: 0.08, rz: -a, bevel: 0.022 }); }
  b.mat(L.iron, grey(0.72)).lathe([[R - 0.03, -0.05], [R - 0.03, 0.20], [R + 0.02, 0.22], [R + 0.075, 0.20], [R + 0.08, 0.05]], 44, { y: Y, rx: Math.PI / 2 });
  // Behind it a pipe one can stoop through, rungs going round the bend, and no light at all.
  b.mat(L.plaster, grey(0.05)).face([[-R, Y - R, 0.034], [R, Y - R, 0.034], [R, Y + R, 0.034], [-R, Y + R, 0.034]], [0, 0, 1]); b.mat(L.iron, grey(0.35)); for (const y of [-0.34, -0.08, 0.18]) b.tube([[-0.20, Y + y, 0.05], [-0.19, Y + y, 0.10], [0.19, Y + y, 0.10], [0.20, Y + y, 0.05]], 0.014, 6);
  b.mat(L.stone, STONE).box(1.05, 0.17, 0.42, { y: 0.085, z: 0.23, bevel: 0.03, grain: 'x' });
  // Whoever crawled out of here last wiped their hands on the wall.
  b.mat(L.brass, VERDIGRIS).box(0.30, 0.12, 0.012, { x: 0, y: Y + R + 0.36, z: 0.075, bevel: 0.004 }); b.mat(L.iron, grey(0.2)).beam([-0.09, Y + R + 0.36, 0.084], [0.08, Y + R + 0.36, 0.084], 0.012).beam([0.08, Y + R + 0.36, 0.084], [0.03, Y + R + 0.395, 0.084], 0.011).beam([0.08, Y + R + 0.36, 0.084], [0.03, Y + R + 0.325, 0.084], 0.011);
  b.mat(L.iron, grey(0.85)).tube([[0.62, 2.34, 0.02], [0.62, 2.36, 0.24], [0.62, 2.29, 0.30]], 0.013, 6); kit.put('lantern', { x: 0.62, y: 1.97, z: 0.30, s: 0.9 }); kit.lamp(0.62, 2.10, 0.36, 0.75, 4.5);
}
/** The leaf, hung on its left side. Returns what swings it: 0 shut, 1 open. */
export function hatchLeaf(shadows: SunShadows, group: Group, at: Matrix4) {
  const b = new Builder(new Rng(21)); b.at({ x: R, y: 0 }, () => {
    b.mat(L.iron, [0.80, 0.78, 0.76]).lathe([[0, 0.085], [0.30, 0.075], [0.50, 0.045], [R - 0.05, 0.02], [R - 0.035, -0.015], [0, -0.015]], 44, { rx: Math.PI / 2 });
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; b.blob(0.020, 0.020, 0.014, { x: Math.cos(a) * 0.535, y: Math.sin(a) * 0.535, z: 0.035, seg: 7, lump: 0 }); }
    b.mat(L.brass, VERDIGRIS).cyl(0.045, 0.055, 0.12, 16, { z: 0.13, rx: Math.PI / 2 }); b.tube(ring(0.21, 0, 30).map(([x, , z]) => [x, z, 0.19] as V3), 0.019, 8); for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.4; b.tube([[0, 0, 0.185], [Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0.19]], 0.013, 6); }
    b.mat(L.iron, grey(0.6)); for (const y of [-0.24, 0.24]) b.box(0.30, 0.075, 0.04, { x: -R + 0.14, y, z: 0.05, bevel: 0.010 }).cyl(0.030, 0.030, 0.13, 12, { x: -R + 0.005, y, z: 0.04 }); b.mat(L.organic, hue('#3c4a2a', 0.7)).blob(0.13, 0.05, 0.02, { x: 0.18, y: -0.40, z: 0.045, lump: 0.3 });
  });
  const geo = b.build(), mesh = new Mesh(geo, roomMaterial('bath')), cast = shadows.add(geo); for (const m of [mesh, cast]) { m.matrixAutoUpdate = false; m.frustumCulled = false; } group.add(mesh);
  const set = (k: number) => { const m = at.clone().multiply(new Matrix4().makeRotationY(-1.95 * smooth(0.12, 1, k)).setPosition(-R, Y, 0.21)); mesh.matrix.copy(m); mesh.matrixWorldNeedsUpdate = true; cast.matrix.copy(m); cast.matrixWorld.copy(m); }; set(0); return set;
}
