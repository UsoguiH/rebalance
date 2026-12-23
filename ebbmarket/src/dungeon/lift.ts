import { Group, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import { Builder, grey, hue, ring, type V3 } from '../assets/builder';
import { Rng } from '../assets/rng';
import { clamp, smooth } from '../player/motion';
import { L } from '../render/layers';
import type { SunShadows } from '../render/shadows';
import type { LampSpot } from '../world/kit';
import type { Room } from './plan';
import { roomMaterial, VERDIGRIS } from './shell';

type Way = 'none' | 'called' | 'coming' | 'down' | 'up' | 'gone';
interface On { sound(kind: string, at: Vector3, force: number, rate?: number): void; dust(at: Vector3, k: number): void; shake(k: number): void }
/** Middle of the board to its rim. */
export const RIM = 0.74;

/**
 * The haul board. The quay crews lower it on the harbour crane for salt and coal; she rings her bell and they lower it for her.
 * A round of planks on four ropes, with a lantern over it, that will come down through whatever is left of the roof.
 */
export class Lift {
  readonly group = new Group(); way: Way = 'none'; readonly at = new Vector3(); readonly light: LampSpot = { pos: new Vector3(0, -50, 0), power: 0, range: 6.5 };
  private mesh: Mesh; private cast: Mesh; private t = 0; private wait = 2.6; private y = 9; private v = 0; private swing = 0; private swingV = 0; private T = 0; private floor = 0; private top = 5; private creak = 0; private room: Room | null = null;
  constructor(shadows: SunShadows, private on: On) {
    const b = new Builder(new Rng(77)), n = 7, w = (RIM * 2) / n; for (let i = 0; i < n; i++) { const x = -RIM + (i + 0.5) * w, l = 2 * Math.sqrt(Math.max(0.05, (RIM - 0.02) ** 2 - x * x)); b.mat(L.planks, grey(b.rng.f(0.78, 1.0))).box(w - 0.010, 0.042, l, { x, y: 0.055, bevel: 0.008, grain: 'z' }); }
    b.mat(L.iron, grey(0.75)).lathe([[RIM - 0.02, 0.012], [RIM + 0.012, 0.012], [RIM + 0.014, 0.088], [RIM - 0.02, 0.088]], 44); for (const z of [-0.36, 0.36]) b.mat(L.beam, grey(0.7)).box(1.25, 0.05, 0.09, { y: 0.012, z, bevel: 0.01, grain: 'x' });
    // Four ropes to an iron ring, one from there to the crane.
    const top = 2.55; for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283 + 0.785, x = Math.cos(a) * (RIM - 0.07), z = Math.sin(a) * (RIM - 0.07); b.mat(L.rope).rope([[x, 0.05, z], [x * 0.52, 0.05 + (top - 0.05) * 0.5, z * 0.52], [x * 0.06, top, z * 0.06]], 0.015, 6); b.blob(0.034, 0.030, 0.034, { x, y: 0.105, z, seg: 8, lump: 0.15 }); }
    b.mat(L.iron, grey(0.8)).tube(ring(0.062, 0, 16).map(([x, , z]) => [x, top + 0.05 + z, 0] as V3), 0.012, 7); b.mat(L.rope).rope([[0, top + 0.10, 0], [0, top + 4, 0], [0, top + 15, 0]], 0.022, 7); b.blob(0.05, 0.06, 0.05, { y: top + 0.17, seg: 9, lump: 0.12 });
    // The lantern, and a scrap of red cloth so that the crane man can see where it is.
    b.mat(L.iron, grey(0.6)).cyl(0.075, 0.085, 0.028, 14, { y: 2.14 }).cyl(0.030, 0.085, 0.055, 14, { y: 2.36 }).beam([0, 2.38, 0], [0, 2.56, 0], 0.012); for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.283; b.beam([Math.cos(a) * 0.068, 2.15, Math.sin(a) * 0.068], [Math.cos(a) * 0.068, 2.34, Math.sin(a) * 0.068], 0.009); } b.mat(L.glass, hue('#ffcf87', 1.6), { em: 0.9 }).lathe([[0.050, 2.155], [0.058, 2.24], [0.048, 2.335]], 16);
    b.mat(L.brass, VERDIGRIS).lathe([[0.062, 1.86], [0.060, 1.88], [0.040, 1.935], [0.018, 1.965], [0, 1.97]], 18, { x: 0.20, z: 0.20 }); b.mat(L.rope).rope([[0.20, 1.96, 0.20], [0.17, 2.05, 0.17]], 0.006, 5); b.mat(L.canvas, hue('#a5402a')).surf((u, v) => [0.03 + u * 0.16, top + 0.42 - v * 0.17 - 0.03 * Math.sin(u * 6), 0.03 * Math.sin(u * 8)], 8, 5).surf((u, v) => [0.03 + u * 0.16, top + 0.42 - v * 0.17 - 0.03 * Math.sin(u * 6), 0.03 * Math.sin(u * 8)], 8, 5, { flip: true });
    const geo = b.build(); this.mesh = new Mesh(geo, roomMaterial('bath')); this.cast = shadows.add(geo); for (const m of [this.mesh, this.cast]) { m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; } this.group.add(this.mesh);
  }
  get casts() { return this.cast; }
  get busy() { return this.way !== 'none'; }
  /** Seconds until it is down, while it is on its way. */
  get left() { return this.way === 'called' || this.way === 'coming' ? Math.max(0, this.wait - this.t) : 0; }
  call(room: Room, at: Vector3, wait: number) {
    this.clear(); this.room = room; this.at.copy(at); this.floor = room.collider.height(at.x, at.z); this.top = room.max.y + 1.2; this.wait = wait; this.t = 0; this.way = 'called'; this.y = this.top; this.v = 0; this.swing = 0.22; room.lamps.push(this.light);
  }
  /** Off the floor. She stands on it. */
  hoist() { if (this.way !== 'down') return; this.way = 'up'; this.t = 0; this.v = 0; this.swingV += 0.35; this.on.sound('gate', this.at, 0.7, 1.3); this.on.shake(0.25); }
  clear() { if (this.room) { const i = this.room.lamps.indexOf(this.light); if (i >= 0) this.room.lamps.splice(i, 1); this.room.collider.board = null; } this.room = null; this.way = 'none'; this.light.power = 0; this.mesh.visible = this.cast.visible = false; }
  /** Metres it has risen since it left the floor. */
  get risen() { return this.way === 'up' ? this.y - this.floor : 0; }

  update(dt: number) {
    if (this.way === 'none') return; this.t += dt; this.T += dt; const fall = 1.9;
    if (this.way === 'called' && this.t > this.wait - fall) { this.way = 'coming'; this.on.sound('grind', this.at, 0.7, 1.2); }
    if (this.way === 'coming') {
      const u = clamp((this.t - (this.wait - fall)) / fall), k = 1 - (1 - u) ** 2 * (1 + 0.25 * u); this.y = this.top + (this.floor - this.top) * Math.min(1, k); if ((this.creak -= dt) < 0) { this.creak = 0.42; this.on.sound('grind', new Vector3(this.at.x, this.y + 2, this.at.z), 0.32, 1.7); }
      if (u >= 1) { this.way = 'down'; this.t = 0; this.y = this.floor; this.on.sound('slam', this.at, 0.5, 1.5); this.on.dust(this.at, 0.9); this.on.shake(0.28); this.swing *= 0.3; this.room!.collider.board = { x: this.at.x, z: this.at.z, r: RIM, y: this.floor + 0.077 }; }
    } else if (this.way === 'down') { if (this.t > 16) { this.way = 'gone'; this.t = 0; this.v = 0; this.room!.collider.board = null; } }
    else if (this.way === 'up' || this.way === 'gone') { this.v = Math.min(this.way === 'up' ? 1.5 : 4, this.v + dt * 1.4); this.y += this.v * dt; if (this.way === 'up') this.room!.collider.board!.y = this.y + 0.077; else if (this.y > this.top) { this.clear(); return; } }
    this.swingV += (-this.swing * 7 - this.swingV * (this.way === 'down' ? 6 : 1.1)) * dt; this.swing += this.swingV * dt; const s = this.way === 'down' ? 0 : this.swing * smooth(this.floor + 0.02, this.floor + 1, this.y);
    const q = new Quaternion().setFromAxisAngle(new Vector3(0.8, 0, 0.6), s * 0.25), m = new Matrix4().makeRotationFromQuaternion(q).multiply(new Matrix4().makeRotationY(0.5 + s * 1.4)).setPosition(this.at.x + s * 0.35, this.y, this.at.z + s * 0.2);
    this.mesh.matrix.copy(m); this.mesh.matrixWorldNeedsUpdate = true; this.cast.matrix.copy(m); this.cast.matrixWorld.copy(m); this.mesh.visible = this.cast.visible = this.way !== 'called';
    this.light.pos.set(this.at.x, this.y + 2.24, this.at.z); this.light.power = this.way === 'called' ? 0 : 1.5 * smooth(this.top, this.top - 1.5, this.y);
  }
}
