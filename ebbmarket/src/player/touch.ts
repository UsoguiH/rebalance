import { clamp } from './motion';

const REACH = 52;

/**
 * Thumbs. The left half of the screen is a stick that appears where the thumb lands, the right half turns the view,
 * and the printed rings are buttons. Fingers are tracked one by one, so moving, looking and dodging work together.
 */
export class Touch {
  /** Stick, -1 to 1, forward positive. */
  x = 0; y = 0;
  sprint = false;
  /** True once the player is using fingers rather than a mouse or keys. */
  on = false;
  /** Both thumbs have been used, so the hint has done its work. */
  taught = false;
  looking = false;
  /** Buttons that count for as long as they are held. */
  readonly held = new Set<string>();
  onPress: (code: string) => void = () => {};
  onAny: () => void = () => {};
  onMode: () => void = () => {};
  private dx = 0; private dy = 0;
  private stick = -1; private eye = -1;
  private cx = 0; private cy = 0; private ex = 0; private ey = 0;
  private moved = false; private looked = false;
  private ring = document.getElementById('ring')!;
  private knob = document.getElementById('knob')!;
  private run = document.getElementById('t-sprint')!;

  constructor(private el: HTMLElement) {
    this.mode(matchMedia('(pointer: coarse)').matches);
    el.addEventListener('pointerdown', (e) => this.down(e));
    el.addEventListener('pointermove', (e) => this.move(e));
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) el.addEventListener(n, (e) => this.up(e.pointerId));
    // Stops the page itself from scrolling, zooming or opening a menu under the thumbs.
    for (const n of ['touchstart', 'touchmove'] as const) el.addEventListener(n, (e) => e.preventDefault(), { passive: false });
    addEventListener('contextmenu', (e) => { if (this.on) e.preventDefault(); });
    addEventListener('blur', () => this.clear());
    document.addEventListener('visibilitychange', () => this.clear());
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') this.mode(true); }, true);
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) this.mode(false); });
    addEventListener('keydown', () => this.mode(false));
    this.run.addEventListener('pointerdown', () => { this.setSprint(!this.sprint); this.onAny(); });
    // Pointer-down for a dodge without delay; click as well, for assistive technology that sends only that.
    for (const b of document.querySelectorAll<HTMLElement>('[data-code]')) {
      const send = () => { this.onAny(); this.onPress(b.dataset.code!); };
      if (b.dataset.on === 'down') { b.addEventListener('pointerdown', send); b.addEventListener('click', (e) => { if (e.detail === 0) send(); }); }
      else b.addEventListener('click', send);
    }
    for (const b of document.querySelectorAll<HTMLElement>('[data-hold]')) { const c = b.dataset.hold!, off = () => { this.held.delete(c); b.classList.remove('held'); }; b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); this.held.add(c); b.classList.add('held'); this.onAny(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off); }
    this.run.addEventListener('click', (e) => { if (e.detail === 0) this.setSprint(!this.sprint); });
  }

  private mode(on: boolean) { if (on === this.on) return; this.on = on; document.body.classList.toggle('touch', on); if (!on) this.clear(); this.onMode(); }
  private setSprint(on: boolean) { this.sprint = on; this.run.setAttribute('aria-pressed', String(on)); }
  clear() { this.held.clear(); this.up(this.stick); this.up(this.eye); this.dx = this.dy = 0; }

  private down(e: PointerEvent) {
    if (e.pointerType === 'mouse') return;
    this.el.setPointerCapture(e.pointerId); this.onAny();
    if (this.stick < 0 && e.clientX < innerWidth * 0.46) {
      this.stick = e.pointerId; this.cx = Math.max(e.clientX, REACH + 8); this.cy = Math.min(e.clientY, innerHeight - REACH - 8);
      this.ring.classList.add('held'); this.place(e.clientX, e.clientY);
    } else if (this.eye < 0) { this.eye = e.pointerId; this.ex = e.clientX; this.ey = e.clientY; this.looking = true; }
  }
  private move(e: PointerEvent) {
    if (e.pointerId === this.stick) { this.place(e.clientX, e.clientY); return; }
    if (e.pointerId !== this.eye) return;
    this.dx += e.clientX - this.ex; this.dy += e.clientY - this.ey; this.ex = e.clientX; this.ey = e.clientY;
    this.looked = true; this.taught ||= this.moved;
  }
  private place(px: number, py: number) {
    let x = px - this.cx, y = py - this.cy; const d = Math.hypot(x, y);
    // Past the rim the ring comes along, so turning back answers at once.
    if (d > REACH) { const over = (d - REACH) / d; this.cx += x * over; this.cy += y * over; x -= x * over; y -= y * over; }
    const m = Math.hypot(x, y) / REACH, k = m < 0.12 ? 0 : clamp((m - 0.12) / 0.8) / m / REACH;
    this.x = x * k; this.y = -y * k;
    if (k) { this.moved = true; this.taught ||= this.looked; }
    this.ring.style.transform = `translate(${this.cx}px, ${this.cy}px)`; this.knob.style.transform = `translate(${x}px, ${y}px)`;
  }
  private up(id: number) {
    if (id < 0) return;
    if (id === this.eye) { this.eye = -1; this.looking = false; }
    if (id !== this.stick) return;
    this.stick = -1; this.x = this.y = 0; this.setSprint(false);
    this.ring.classList.remove('held'); this.ring.style.transform = this.knob.style.transform = '';
  }
  /** How far the view was dragged since the last call, in radians. */
  look(): [number, number] { const r: [number, number] = [this.dx * 0.0056, this.dy * 0.0044]; this.dx = this.dy = 0; return r; }
}
