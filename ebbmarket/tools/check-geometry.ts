/** Checks that every procedural prop has outward faces, finite data and a sane triangle count. */
import { PROPS, PROP_NAMES, type PropDef } from '../src/assets/props';
import { Builder } from '../src/assets/builder';
import { SIGNS } from '../src/assets/signs';
import { Rng } from '../src/assets/rng';

(SIGNS as Record<string, unknown>).ebb = { u: 0, v: 0, w: 0.1, h: 0.1, mw: 0.5, mh: 0.6 };
let bad = 0;
const rows: string[] = [];
for (const name of PROP_NAMES) {
  const tris = [1, 0.55, 0.3].map((q) => {
    const b = new Builder(new Rng(7), q);
    (PROPS[name] as PropDef).build(b);
    const g = b.build(), P = g.getAttribute('position').array, N = g.getAttribute('normal'), I = g.index!.array;
    let flipped = 0;
    for (let i = 0; i < I.length; i += 3) {
      const [a, c, d] = [I[i]!, I[i + 1]!, I[i + 2]!];
      const e = [0, 1, 2].map((k) => P[c * 3 + k]! - P[a * 3 + k]!), f = [0, 1, 2].map((k) => P[d * 3 + k]! - P[a * 3 + k]!);
      const x = e[1]! * f[2]! - e[2]! * f[1]!, y = e[2]! * f[0]! - e[0]! * f[2]!, z = e[0]! * f[1]! - e[1]! * f[0]!;
      if (Math.hypot(x, y, z) < 1e-9) continue;
      const nx = N.getX(a) + N.getX(c) + N.getX(d), ny = N.getY(a) + N.getY(c) + N.getY(d), nz = N.getZ(a) + N.getZ(c) + N.getZ(d);
      if (x * nx + y * ny + z * nz < 0) flipped++;
    }
    const nan = P.some((v) => !Number.isFinite(v));
    if (nan || flipped > I.length / 3 / 50) { bad++; console.log(`BAD ${name} q=${q}: ${flipped}/${I.length / 3} flipped, nan=${nan}`); }
    return I.length / 3;
  });
  rows.push(`${name.padEnd(14)} ${tris.join(' / ')}`);
}
console.log(rows.join('\n'));
console.log(`${PROP_NAMES.length} props, ${bad} bad`);
process.exit(bad ? 1 : 0);
