import { Euler, MathUtils, PerspectiveCamera, Vector3 } from 'three';
import type { Touch } from '../player/touch';
import { toWorld } from '../world/street';
import { tall } from './follow';

export interface Shot { name: string; s: number; t: number; y: number; yaw: number; pitch: number; fov: number }
/** Bookmarked views, on keys 1 to 8. Yaw is degrees left of the street. */
export const SHOTS: Shot[] = [
  { name: 'Down the street', s: -2.6, t: 0.3, y: 1.75, yaw: 3, pitch: -1, fov: 65 },
  { name: 'Venn & Daughter', s: -3.4, t: -1.6, y: 1.6, yaw: -42, pitch: 5, fov: 60 },
  { name: 'Over the parapet', s: 7.45, t: -5.45, y: 1.7, yaw: 58, pitch: 1, fov: 65 },
  { name: 'Kerb level', s: 1.0, t: -0.7, y: 0.42, yaw: 5, pitch: 6, fov: 58 },
  { name: 'Stalls against the sun', s: 0.6, t: 1.9, y: 1.6, yaw: 36, pitch: 1, fov: 55 },
  { name: 'Under the footbridge', s: 18.4, t: 0.3, y: 1.7, yaw: 6, pitch: 9, fov: 65 },
  { name: 'Looking back', s: 32, t: -0.9, y: 1.8, yaw: 187, pitch: 2, fov: 65 },
  { name: 'Rooftops', s: -6, t: -1.5, y: 11.5, yaw: 14, pitch: -10, fov: 65 },
];

/** Free camera with weight: it eases into motion and drifts to a stop. */
export class FreeCamera {
  readonly camera = new PerspectiveCamera(65, 16 / 9, 0.08, 1400);
  speed = 0;
  enabled = true;
  onInput: () => void = () => {};
  private yaw = 0;
  private pitch = 0;
  private aimYaw = 0;
  private aimPitch = 0;
  private fov = 65;
  private lens = 65;
  /** Fingers, when there are any. */
  touch: Touch | null = null;
  private vel = new Vector3();
  private keys = new Set<string>();
  private pace = 3.8;

  constructor(el: HTMLElement) {
    this.camera.rotation.order = 'YXZ';
    addEventListener('keydown', (e) => { if (!this.enabled || e.ctrlKey || e.metaKey) return; this.keys.add(e.code); const d = /^Digit([1-9])$/.exec(e.code); if (d && SHOTS[+d[1]! - 1]) this.go(SHOTS[+d[1]! - 1]!); this.onInput(); });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    let drag = false;
    el.addEventListener('pointerdown', (e) => { if (!this.enabled || e.pointerType !== 'mouse') return; drag = true; el.setPointerCapture(e.pointerId); this.onInput(); });
    el.addEventListener('pointerup', () => (drag = false));
    el.addEventListener('pointercancel', () => (drag = false));
    el.addEventListener('pointermove', (e) => { if (!this.enabled) { drag = false; return; } if (drag || document.pointerLockElement === el) this.look(e.movementX * 0.0023, e.movementY * 0.0023); });
    el.addEventListener('wheel', (e) => { e.preventDefault(); if (!this.enabled) return; this.pace = MathUtils.clamp(this.pace * Math.exp(-e.deltaY * 0.001), 0.6, 16); }, { passive: false });
  }
  private look(dx: number, dy: number) { this.aimYaw -= dx; this.aimPitch = MathUtils.clamp(this.aimPitch - dy, -1.35, 1.35); }

  go(s: Shot) {
    const [x, z] = toWorld(s.s, s.t);
    this.camera.position.set(x, s.y, z);
    this.yaw = this.aimYaw = MathUtils.degToRad(s.yaw);
    this.pitch = this.aimPitch = MathUtils.degToRad(s.pitch);
    this.fov = this.lens = s.fov;
    this.vel.set(0, 0, 0);
    this.apply();
  }
  /** Carries on from wherever the camera is now. */
  take() {
    const e = new Euler().setFromQuaternion(this.camera.quaternion, 'YXZ');
    this.yaw = this.aimYaw = e.y; this.pitch = this.aimPitch = e.x; this.fov = this.lens = 65; this.vel.set(0, 0, 0); this.keys.clear(); this.apply();
  }
  private apply() { this.camera.fov = tall(this.lens, this.camera.aspect); this.camera.rotation.set(this.pitch, this.yaw, 0); this.camera.updateProjectionMatrix(); }

  update(dt: number) {
    const on = (...c: string[]) => (c.some((k) => this.keys.has(k)) ? 1 : 0);
    let f = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), r = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), u = on('KeyE') - on('KeyQ'), fast = on('ShiftLeft', 'ShiftRight');
    const pad = navigator.getGamepads?.().find((p) => p);
    if (pad) {
      const ax = (i: number) => { const v = pad.axes[i] ?? 0; return Math.abs(v) < 0.14 ? 0 : v; }, bt = (i: number) => pad.buttons[i]?.value ?? 0;
      r += ax(0); f -= ax(1); u += bt(7) - bt(6); fast = Math.max(fast, bt(10), bt(0));
      this.look(ax(2) * dt * 2.4, ax(3) * dt * 1.9);
      if (ax(0) || ax(1) || ax(2) || ax(3)) this.onInput();
    }
    if (this.touch) { const t = this.touch, [lx, ly] = t.look(); r += t.x; f += t.y; fast = Math.max(fast, t.sprint ? 1 : 0); this.look(lx, ly); }
    const want = new Vector3(r, 0, -f).applyEuler(this.camera.rotation).add(new Vector3(0, u, 0));
    if (want.lengthSq() > 1) want.normalize();
    want.multiplyScalar(this.pace * (fast ? 2.6 : 1));
    this.vel.lerp(want, 1 - Math.exp(-dt * 6));
    const p = this.camera.position;
    p.addScaledVector(this.vel, dt);
    p.set(MathUtils.clamp(p.x, -60, 14), MathUtils.clamp(p.y, 0.16, 26), MathUtils.clamp(p.z, -90, 13));
    this.speed = this.vel.length();
    const k = 1 - Math.exp(-dt * 16);
    this.yaw += (this.aimYaw - this.yaw) * k;
    this.pitch += (this.aimPitch - this.pitch) * k;
    // Lens opens a little with speed.
    const fov = this.fov + 9 * MathUtils.smoothstep(this.speed, 4, 9);
    this.lens += (fov - this.lens) * (1 - Math.exp(-dt * 5));
    this.apply();
  }
}
