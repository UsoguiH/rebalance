// Touch controls for phones and tablets: floating move stick (left half), drag-to-look
// (right half) and a thumb cluster of action buttons. Buttons feed the same key codes
// the keyboard uses, so gameplay code is shared. The HUD's ability slots are moved
// into the cluster so their cooldown sweeps keep working.
export function isTouchDevice() {
  return (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
}

// Fullscreen + landscape lock. Browsers only allow this from a tap, so it is requested
// from the tap that starts the game or a dive, and from the fullscreen button.
export function goFullscreen() {
  const d = document, el = d.documentElement;
  if (d.fullscreenElement || d.webkitFullscreenElement) return;
  const req = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null;
  Promise.resolve(req).then(() => screen.orientation?.lock?.('landscape')).catch(() => { /* not allowed here */ });
}

export class TouchControls {
  constructor(game) {
    this.game = game;
    const input = this.input = game.input;
    input.touch = true;
    input.ax = 0; input.ay = 0;
    document.body.classList.add('touch');
    const root = this.root = document.createElement('div');
    root.id = 'touch';
    root.innerHTML = `
      <div class="tc-stick"><div class="tc-knob"></div></div>
      <div class="tc-cluster" id="tc-cluster"></div>
      <button class="tc-btn tc-up" data-hold="Space" aria-label="Rise"><svg viewBox="0 0 24 24"><path d="M12 5l7 8h-4.5v6h-5v-6H5z"/></svg></button>
      <button class="tc-btn tc-down" data-hold="KeyC" aria-label="Dive"><svg viewBox="0 0 24 24"><path d="M12 19l-7-8h4.5V5h5v6H19z"/></svg></button>
      <button class="tc-btn tc-burst" data-hold="ShiftLeft" aria-label="Burst"><span>BURST</span></button>
      <button class="tc-btn tc-lock" data-tap="Tab" aria-label="Lock on"><span>LOCK</span></button>
      <button class="tc-btn tc-pause" data-act="pause" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button>
      <button class="tc-btn tc-fs" data-act="fs" aria-label="Full screen"><svg viewBox="0 0 24 24"><path d="M4 9V4h5v2H6v3zm11-5h5v5h-2V6h-3zM4 15h2v3h3v2H4zm14 0h2v5h-5v-2h3z"/></svg></button>
      <button class="tc-btn tc-bank" data-hold="KeyX" aria-label="Bank haul"><span>HOLD TO BANK</span></button>`;
    document.body.appendChild(root);
    this.stick = root.querySelector('.tc-stick');
    this.knob = root.querySelector('.tc-knob');
    this.bank = root.querySelector('.tc-bank');
    // move the HUD ability slots into the thumb cluster and make them buttons
    const cluster = root.querySelector('#tc-cluster');
    const keys = { bite: 'KeyJ', whip: 'KeyE', dodge: 'KeyQ', sonar: 'KeyF', ability: 'KeyR' };
    for (const [id, a] of Object.entries(game.hud.abEls)) {
      a.el.classList.add('tc-ab', 'tc-' + id);
      a.el.dataset.hold = keys[id];
      cluster.appendChild(a.el);
    }
    this.moveId = null; this.lookId = null; this.lookLast = null; this.origin = null;
    this.held = new Map(); // pointerId -> key code
    root.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.move(e), { passive: false });
    addEventListener('pointerup', (e) => this.up(e));
    addEventListener('pointercancel', (e) => this.up(e));
    root.addEventListener('contextmenu', (e) => e.preventDefault());
    // keep the page from scrolling, zooming or selecting while playing
    document.addEventListener('touchmove', (e) => { if (game.mode === 'dive') e.preventDefault(); }, { passive: false });
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    // go fullscreen from the taps that start play
    document.addEventListener('click', (e) => { if (e.target.closest('#title, #d-dive, #results button, #pause [data-a=resume]')) goFullscreen(); }, true);
    const fsSync = () => document.body.classList.toggle('fs', !!(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener('fullscreenchange', fsSync); document.addEventListener('webkitfullscreenchange', fsSync);
  }

  press(code) { this.input.down.add(code); this.input.pressed.add(code); }
  release(code) { this.input.down.delete(code); }

  down(e) {
    e.preventDefault();
    const g = this.game;
    g.audio.init?.(); // first touch unlocks audio on iOS
    const btn = e.target.closest('[data-hold],[data-tap],[data-act]');
    if (btn) {
      btn.classList.add('on');
      if (btn.dataset.act === 'fs') { goFullscreen(); setTimeout(() => btn.classList.remove('on'), 120); return; }
      if (btn.dataset.act === 'pause') { if (g.mode === 'dive') g.setPaused(true); return; }
      if (btn.dataset.tap) { this.press(btn.dataset.tap); setTimeout(() => btn.classList.remove('on'), 120); return; }
      this.press(btn.dataset.hold);
      this.held.set(e.pointerId, { code: btn.dataset.hold, el: btn });
      try { btn.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      return;
    }
    if (e.clientX < innerWidth * 0.45) {
      if (this.moveId !== null) return;
      this.moveId = e.pointerId;
      this.origin = { x: e.clientX, y: e.clientY };
      this.stick.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      this.stick.classList.add('on');
      this.knob.style.transform = 'translate(-50%, -50%)';
    } else if (this.lookId === null) {
      this.lookId = e.pointerId;
      this.lookLast = { x: e.clientX, y: e.clientY };
    }
  }

  move(e) {
    if (e.pointerId === this.moveId) {
      e.preventDefault();
      const R = 56;
      let dx = e.clientX - this.origin.x, dy = e.clientY - this.origin.y;
      const d = Math.hypot(dx, dy);
      if (d > R) {
        // drag the stick base along so the thumb never runs off it
        const k = (d - R) / d; this.origin.x += dx * k; this.origin.y += dy * k;
        dx *= R / d; dy *= R / d;
        this.stick.style.transform = `translate(${this.origin.x}px, ${this.origin.y}px)`;
      }
      this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      const nx = dx / R, ny = -dy / R, m = Math.hypot(nx, ny);
      const dead = 0.12, s = m < dead ? 0 : (m - dead) / (1 - dead) / m;
      this.input.ax = nx * s; this.input.ay = ny * s;
    } else if (e.pointerId === this.lookId) {
      e.preventDefault();
      const k = 1.9;
      this.input.mdx += (e.clientX - this.lookLast.x) * k;
      this.input.mdy += (e.clientY - this.lookLast.y) * k;
      this.lookLast = { x: e.clientX, y: e.clientY };
    }
  }

  up(e) {
    const h = this.held.get(e.pointerId);
    if (h) { this.release(h.code); h.el.classList.remove('on'); this.held.delete(e.pointerId); }
    if (e.pointerId === this.moveId) {
      this.moveId = null; this.input.ax = 0; this.input.ay = 0;
      this.stick.classList.remove('on');
    }
    if (e.pointerId === this.lookId) this.lookId = null;
  }

  // per frame: show the controls only while diving, offer banking in the den
  update() {
    const g = this.game;
    const dive = g.mode === 'dive';
    this.root.classList.toggle('show', dive);
    this.bank.classList.toggle('show', dive && g.inDen && g.run && g.run.leftDen);
    if (!dive) {
      for (const [, h] of this.held) { this.release(h.code); h.el.classList.remove('on'); }
      this.held.clear();
      this.moveId = null; this.lookId = null; this.input.ax = 0; this.input.ay = 0;
      this.stick.classList.remove('on');
    }
  }
}
