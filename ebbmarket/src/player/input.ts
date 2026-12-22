import { MathUtils } from 'three';

/** Keyboard, mouse and gamepad in one place. Movement is relative to the view. */
export class Input {
  x = 0; y = 0; lookX = 0; lookY = 0;
  walk = false; sprint = false;
  /** Seconds since she was last told to look somewhere. */
  sinceLook = 9;
  active = false;
  sensitivity = 1;
  onPress: (code: string) => void = () => {};
  onAny: () => void = () => {};
  private keys = new Set<string>();
  private walking = false;
  private pad = new Map<number, boolean>();
  dx = 0; dy = 0;

  constructor(private el: HTMLElement) {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!e.repeat) { if (e.code === 'KeyC') this.walking = !this.walking; this.onPress(e.code); }
      this.keys.add(e.code); this.onAny();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    let drag = false;
    el.addEventListener('pointerdown', (e) => { drag = true; el.setPointerCapture(e.pointerId); this.onAny(); if (e.pointerType === 'mouse') void Promise.resolve(el.requestPointerLock?.()).catch(() => {}); });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => (drag = false));
    el.addEventListener('pointermove', (e) => { if (drag || document.pointerLockElement === el) { this.dx += e.movementX * 0.0023; this.dy += e.movementY * 0.0023; } });
  }
  release() { if (document.pointerLockElement === this.el) document.exitPointerLock(); }

  poll(dt: number) {
    const on = (...c: string[]) => (c.some((k) => this.keys.has(k)) ? 1 : 0);
    let x = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft'), y = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown');
    this.sprint = !!on('ShiftLeft', 'ShiftRight'); this.walk = this.walking;
    this.lookX = this.dx * this.sensitivity; this.lookY = this.dy * this.sensitivity; this.dx = this.dy = 0;
    const pad = navigator.getGamepads?.().find((p) => p);
    if (pad) {
      // Radial dead zone; the outer half of the stick is a jog, the inner half a walk.
      const stick = (i: number): [number, number] => { const a = pad.axes[i] ?? 0, b = pad.axes[i + 1] ?? 0, m = Math.hypot(a, b), k = m < 0.16 ? 0 : Math.min(1, (m - 0.16) / 0.8) / m; return [a * k, b * k]; };
      const [mx, my] = stick(0), [lx, ly] = stick(2);
      if (mx || my) { x = mx; y = -my; this.walk = Math.hypot(mx, my) < 0.55; this.onAny(); }
      this.lookX += Math.sign(lx) * lx * lx * dt * 3.0 * this.sensitivity; this.lookY += Math.sign(ly) * ly * ly * dt * 2.1 * this.sensitivity;
      this.sprint ||= !!pad.buttons[10]?.pressed || (pad.buttons[7]?.value ?? 0) > 0.4;
      for (const [b, code] of [[1, 'Space'], [0, 'Space'], [9, 'KeyP'], [4, 'BracketLeft'], [5, 'BracketRight']] as const) { const p = !!pad.buttons[b]?.pressed; if (p && !this.pad.get(b)) this.onPress(code); this.pad.set(b, p); }
    }
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    this.x = x; this.y = y; this.active = m > 0.05;
    this.sinceLook = MathUtils.clamp(Math.abs(this.lookX) + Math.abs(this.lookY) > 1e-5 ? 0 : this.sinceLook + dt, 0, 99);
  }
}
