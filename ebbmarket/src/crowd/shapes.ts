import packed from './people.bin?inline';
import type { V3 } from '../assets/builder';

export interface Shape { p: Float32Array; n: Float32Array; c: Uint8Array; i: Uint16Array }
export const HEAD_NAMES = ['salt', 'cooper', 'pilot', 'deck', 'gran', 'cook', 'dyer'] as const;
export type HeadName = (typeof HEAD_NAMES)[number];

/** Heads and a hand shaped by tools/make-people.py. Kept as text in its own script, like Oda's. */
export class Shapes {
  private base = 0;
  private data: ArrayBuffer;
  private at: Record<string, [number, number, string]>;
  constructor() {
    const s = atob(packed.slice(packed.indexOf(',') + 1)), out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    this.data = out.buffer;
    const n = new DataView(this.data).getUint32(4, true);
    this.base = 8 + n;
    this.at = (JSON.parse(new TextDecoder().decode(out.subarray(8, 8 + n))) as { sections: Record<string, [number, number, string]> }).sections;
  }
  get(name: string, lod: number): Shape {
    const a = (k: string) => { const s = this.at[`${name}.${lod}.${k}`]!; return [this.base + s[0], s[1]] as const; };
    const [po, pn] = a('p'), [no, nn] = a('n'), [co, cn] = a('c'), [io, ic] = a('i'), q = new Int8Array(this.data, no, nn), n = new Float32Array((nn / 4) * 3);
    for (let i = 0; i < nn / 4; i++) for (let k = 0; k < 3; k++) n[i * 3 + k] = q[i * 4 + k]! / 127;
    return { p: Float32Array.from(new Int16Array(this.data, po, pn), (v) => v / 10000), n, c: new Uint8Array(this.data, co, cn), i: new Uint16Array(this.data, io, ic) };
  }
  /** Average colour of the bare skin, for hands and forearms. */
  tone(name: string): V3 {
    const { c } = this.get(name, 2), t: V3 = [0, 0, 0]; let n = 0;
    for (let i = 0; i < c.length; i += 4) if (c[i + 3] === 0) { n++; for (let k = 0; k < 3; k++) t[k]! += (c[i + k]! / 255) ** 2; }
    return t.map((v) => v / Math.max(1, n)) as V3;
  }
}
