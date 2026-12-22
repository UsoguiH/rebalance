import { Group, Mesh, type Material, type Scene, type Vector3 } from 'three';
import { Builder, ShadowSoup } from '../assets/builder';
import { Rng } from '../assets/rng';
import { clothCaster, worldMaterial } from '../render/materials';
import type { SunShadows } from '../render/shadows';
import { L } from '../render/layers';
import { buildHouses } from './buildings';
import { Collider } from './collide';
import { buildDistance } from './distance';
import { buildDressing } from './dressing';
import { PropField } from './field';
import { buildEdges, buildRoad } from './ground';
import { Kit, type LampSpot } from './kit';
import { buildOverhead } from './overhead';
import { buildRim } from './rim';

/** The street is cut into lengths so that whatever is off screen costs nothing. */
const CUTS = [0, 9, 18, 28, 42, 64];

export interface World { group: Group; props: PropField; lamps: LampSpot[]; collider: Collider; flues: Vector3[]; stats: { staticTriangles: number; props: number } }

export async function buildWorld(scene: Scene, shadows: SunShadows, progress: (label: string, t: number) => Promise<void>): Promise<World> {
  const group = new Group(), props = new PropField();
  const solid = worldMaterial('solid'), cloth = worldMaterial('cloth'), ground = worldMaterial('ground');
  const kits = Array.from({ length: CUTS.length + 1 }, (_, i) => new Kit(new Builder(new Rng(100 + i)), new Builder(new Rng(200 + i)), new Rng(300 + i), props.add));
  const chunk = (s: number) => { const i = CUTS.findIndex((c) => s < c); return i < 0 ? CUTS.length : i; };
  const kitAt = (s: number, detail = 1) => { const k = kits[chunk(s)]!; k.b.q = k.c.q = detail; return k; };

  await progress('Raising the houses', 0.35);
  buildHouses(kitAt);
  await progress('Paving the quay', 0.45);
  buildEdges(kitAt);
  buildRim(kitAt);
  await progress('Stringing the lines', 0.52);
  buildOverhead(kitAt);
  buildDressing(kitAt);
  const road = new Builder(new Rng(5));
  buildRoad(road);
  await progress('Draining the basin', 0.6);
  const near = new Builder(new Rng(6), 0.7), far = new Builder(new Rng(7), 0.8);
  buildDistance(near, far);

  let tris = 0;
  const add = (b: Builder, m: Material) => {
    if (!b.vertexCount) return;
    const mesh = new Mesh(b.build(), m);
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
    tris += b.triangleCount;
  };
  const collider = new Collider();
  const soups = kits.map(() => new ShadowSoup()), caster = clothCaster();
  kits.forEach((k, i) => {
    add(k.b, solid);
    add(k.c, cloth);
    k.b.appendTo(soups[i]!);
    if (i < CUTS.length) k.b.collide(collider, true, [L.rope]);
    if (k.c.vertexCount) shadows.add(k.c.build(), caster);
  });
  add(road, ground);
  add(near, solid);
  add(far, solid);
  const under = new ShadowSoup();
  road.appendTo(under);

  await progress('Setting out the stalls', 0.68);
  await props.build(group, solid, (z) => soups[chunk(-z)]!, collider);
  await progress('Clearing a way through', 0.76);
  collider.finish();
  for (const s of [...soups, under]) if (!s.empty) shadows.add(s.build());
  scene.add(group);
  return { group, props, lamps: kits.flatMap((k) => k.lamps), collider, flues: kits.flatMap((k) => k.flues), stats: { staticTriangles: tris, props: props.count } };
}
