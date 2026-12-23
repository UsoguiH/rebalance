import type { Mesh, Object3D, Vector3 } from 'three';

export interface Blow { damage: number; poise: number; heavy: boolean; side: number; down: boolean; from: Vector3; point: Vector3 }
export interface FoeEvents {
  sound(kind: string, p: Vector3, force: number): void; step(p: Vector3, force: number): void; burst(p: Vector3, k: number): void; shake(k: number): void; chips(p: Vector3, n: number): void; woke(): void; died(): void;
  /** Its strike has reached her. */
  reach(damage: number, heavy: boolean, from: Vector3): void;
}
/** Anything she can fight. */
export interface Foe {
  readonly name: string; readonly full: number; health: number; readonly radius: number; readonly pos: Vector3;
  readonly alive: boolean;
  /** It can be struck and must be walked round. */
  readonly up: boolean;
  /** It knows of her: the way on stays shut and its name is on the screen. */
  readonly hunting: boolean;
  /** Where a blow meant for it goes, or null while there is nothing to hit. */
  aim(her: Vector3): Vector3 | null;
  /** What a weapon can meet: middle, radius. */
  targets(): [Vector3, number][];
  strike(b: Blow): 'flesh' | 'slab' | 'none';
  update(dt: number, her: Vector3, herAlive: boolean): void;
  /** Where its name hangs. */
  crown(out: Vector3): Vector3;
  /** Three spots on the ground it darkens: x, y, z, radius. */
  shades(set: (i: 0 | 1 | 2, x: number, y: number, z: number, r: number) => void): void;
  /** Shoved this far while time stands still. */
  jolt(x: number, z: number): void;
  hear?(at: Vector3, loud: number): void;
  readonly shown: Object3D[]; readonly casts: Mesh[];
  /** Too big to be walked round as a circle, or not in the way at all. */
  readonly soft?: boolean;
}
