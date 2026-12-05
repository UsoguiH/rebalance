// Keyboard + mouse (pointer lock) input with edge detection.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.down = new Set();
    this.pressed = new Set();
    this.mdx = 0; this.mdy = 0;
    this.mouse = [false, false, false];
    this.mPressed = [false, false, false];
    this.locked = false;
    this.wheel = 0;
    this.enabled = true;
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.code;
      this.down.add(k); this.pressed.add(k);
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ControlLeft'].includes(k)) e.preventDefault();
    });
    addEventListener('keyup', (e) => { this.down.delete(e.code); });
    addEventListener('blur', () => { this.down.clear(); this.mouse = [false, false, false]; });
    addEventListener('mousemove', (e) => {
      if (this.locked) { this.mdx += e.movementX; this.mdy += e.movementY; }
      else if (this.mouse[0] && this.dragLook) { this.mdx += e.movementX; this.mdy += e.movementY; }
    });
    canvas.addEventListener('mousedown', (e) => {
      this.mouse[e.button] = true; this.mPressed[e.button] = true;
      if (this.wantLock && !this.locked) this.requestLock();
    });
    addEventListener('mouseup', (e) => { this.mouse[e.button] = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('wheel', (e) => { this.wheel += Math.sign(e.deltaY); }, { passive: true });
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === canvas; });
    this.wantLock = false;
  }
  requestLock() {
    try { const p = this.canvas.requestPointerLock({ unadjustedMovement: false }); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ }
  }
  exitLock() { if (document.pointerLockElement) document.exitPointerLock(); }
  key(k) { return this.down.has(k); }
  hit(k) { return this.pressed.has(k); }
  any(...ks) { return ks.some((k) => this.down.has(k)); }
  anyHit(...ks) { return ks.some((k) => this.pressed.has(k)); }
  endFrame() { this.pressed.clear(); this.mPressed = [false, false, false]; this.mdx = 0; this.mdy = 0; this.wheel = 0; }
}
