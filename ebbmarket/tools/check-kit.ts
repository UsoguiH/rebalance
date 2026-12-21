/** Exercises every part of the building kit and checks winding against normals. */
import { Matrix4 } from 'three';
import { Builder, grey } from '../src/assets/builder';
import { Rng } from '../src/assets/rng';
import { SIGNS } from '../src/assets/signs';
import { Kit, type Opening } from '../src/world/kit';

(SIGNS as Record<string, unknown>).venn = { u: 0, v: 0, w: 0.1, h: 0.1, mw: 2, mh: 0.5 };
const P = { layer: 0, tint: grey(1), worn: 0.5 };
const win: Opening = { kind: 'window', x: 0, y: 1, w: 0.9, h: 1.3, lit: 0.4, dress: 'planter' };
const parts: Record<string, (k: Kit) => void> = {
  wall: (k) => k.wall(4, 3, P, [win, { kind: 'arch', x: 1.4, y: 0, w: 0.8, h: 2, rise: 0.4 }], { ground: true }),
  window: (k) => k.window(win), windowCloth: (k) => k.window({ ...win, dress: 'cloth', shutters: 'closed', louvre: false, lit: 0 }),
  door: (k) => k.door({ kind: 'door', x: 0, y: 0, w: 1, h: 2.1 }), room: (k) => k.room({ kind: 'shop', x: 0, y: 0.4, w: 2.4, h: 2 }),
  shelves: (k) => k.shelves(2, 3, ['bottles'], -1), counter: (k) => k.counter(2, 0), awning: (k) => k.awning(3, 1.4, 2.6, 0.6, ['#aa3322', '#ddccaa']),
  pentice: (k) => k.pentice(3, 0.9, 2.7), balcony: (k) => k.balcony(2.4, 0.9, 3), balconyIron: (k) => k.balcony(2.4, 0.9, 3, 0, 'iron'),
  course: (k) => k.course(4, 3), quoins: (k) => k.quoins(4, 3, 1), framing: (k) => k.framing(4, 3, [win]), jetty: (k) => k.jetty(4, 0.4),
  downpipe: (k) => k.downpipe(1, 6), pipeRun: (k) => k.pipeRun(-1, 1, 2), gutter: (k) => k.gutter(4, 3, 0.4), chimney: (k) => k.chimney(0, 3, -1),
  roofGable: (k) => k.roofGable(4, 5, 2), roofFlat: (k) => k.roofFlat(4, 5, P), vent: (k) => k.vent(0, 0, 0), oriel: (k) => k.oriel(1.8, 2.3, 3, 0, grey(1)),
  hoist: (k) => k.hoist(0, 6, 'crate', 3), stairs: (k) => k.stairs(6, 1), wallLamp: (k) => k.wallLamp(0, 2.4), board: (k) => k.board('venn'), hangingSign: (k) => k.hangingSign('venn', 0, 3),
  leanTo: (k) => k.leanTo(3, 1.6, 2.5, 0.4), shore: (k) => k.shore(0, 3, 1), dormer: (k) => k.dormer(0, 0, 0, grey(1)), buttress: (k) => k.buttress(0, 3), rail: (k) => k.rail([0, 0, 0], [4, 0, 0], 3),
};
let bad = 0;
for (const [name, fn] of Object.entries(parts)) {
  const b = new Builder(new Rng(3)), c = new Builder(new Rng(4));
  fn(new Kit(b, c, new Rng(5), (_n, m) => void (m instanceof Matrix4)));
  const out: string[] = [];
  for (const x of [b, c]) {
    if (!x.vertexCount) continue;
    const g = x.build(), p = g.getAttribute('position').array, N = g.getAttribute('normal'), I = g.index!.array;
    let f = 0;
    for (let i = 0; i < I.length; i += 3) {
      const [a, d, e] = [I[i]!, I[i + 1]!, I[i + 2]!], q = (m: number, n: number, k: number) => p[m * 3 + k]! - p[n * 3 + k]!;
      const u = [q(d, a, 0), q(d, a, 1), q(d, a, 2)] as const, v = [q(e, a, 0), q(e, a, 1), q(e, a, 2)] as const;
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] as const;
      if (n[0] * (N.getX(a) + N.getX(d) + N.getX(e)) + n[1] * (N.getY(a) + N.getY(d) + N.getY(e)) + n[2] * (N.getZ(a) + N.getZ(d) + N.getZ(e)) < -1e-9) f++;
    }
    if (p.some((z) => !Number.isFinite(z)) || f > I.length / 150) { bad++; out.push(`BAD ${f}/${I.length / 3}`); } else out.push(String(I.length / 3));
  }
  console.log(name.padEnd(14), out.join(' + '));
}
console.log(`${Object.keys(parts).length} kit parts, ${bad} bad`);
process.exit(bad ? 1 : 0);
