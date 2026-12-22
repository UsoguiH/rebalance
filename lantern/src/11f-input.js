// =====================================================================
// 11f. HANDS ON: keyboard, gamepad, touch. Direction is screen-relative: up walks into the picture.
// =====================================================================
class Input {
  constructor(el, onFirst) {
    this.x = 0; this.y = 0; this.keys = new Set(); this.device = touch ? 'touch' : 'keys'; this.touch = null; this.dir = { x: 0, z: 0 }; this.el = el; this.stick = document.getElementById('stick'); this.knob = document.getElementById('knob'); this.used = false;
    const map = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 's', ShiftRight: 's' };
    addEventListener('keydown', e => { if (e.target.closest && e.target.closest('#dbg')) return; const k = map[e.code]; if (!k) { if (e.key.length === 1) onFirst(); return; } this.keys.add(k); this.device = 'keys'; onFirst(); if (e.code.startsWith('Arrow')) e.preventDefault(); });
    addEventListener('keyup', e => { const k = map[e.code]; if (k) this.keys.delete(k); }); addEventListener('blur', () => { this.keys.clear(); this.drop(); });
    el.addEventListener('pointerdown', e => { onFirst(); if (e.pointerType !== 'touch' || this.touch) return; this.device = 'touch'; this.touch = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; try { el.setPointerCapture(e.pointerId); } catch (_) {} });
    el.addEventListener('pointermove', e => { const t = this.touch; if (!t || e.pointerId !== t.id) return; const R = 54; let dx = e.clientX - t.x, dy = e.clientY - t.y; const l = Math.hypot(dx, dy); if (l > R * 1.35) { t.x += dx * (1 - R * 1.35 / l); t.y += dy * (1 - R * 1.35 / l); dx = e.clientX - t.x; dy = e.clientY - t.y; } const m = Math.min(1, Math.hypot(dx, dy) / R), a = Math.atan2(dy, dx); t.dx = Math.cos(a) * m; t.dy = Math.sin(a) * m; if (m > .12) { this.stick.classList.add('on'); this.stick.style.transform = `translate(${t.x}px,${t.y}px)`; this.knob.style.transform = `translate(${t.dx * 38}px,${t.dy * 38}px)`; } });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { onFirst(); if (this.touch && e.pointerId === this.touch.id) this.drop(); });
  }
  drop() { this.touch = null; this.stick.classList.remove('on'); }
  read() {
    let x = 0, y = 0; const k = this.keys; if (k.size) { x = (k.has('r') ? 1 : 0) - (k.has('l') ? 1 : 0); y = (k.has('u') ? 1 : 0) - (k.has('d') ? 1 : 0); const l = Math.hypot(x, y) || 1, s = k.has('s') ? .42 : 1; x *= s / l; y *= s / l; }
    const dead = (a, b) => { const l = Math.hypot(a, b); return l < .18 ? 0 : Math.min(1, (l - .18) / .76) / l; };
    if (!x && !y && this.touch) { const s = dead(this.touch.dx, this.touch.dy); x = this.touch.dx * s; y = -this.touch.dy * s; }
    if (!x && !y && navigator.getGamepads) for (const p of navigator.getGamepads()) { if (!p || p.axes.length < 2) continue; let gx = p.axes[0], gy = p.axes[1]; const b = p.buttons; if (b[15] && (b[12].pressed || b[13].pressed || b[14].pressed || b[15].pressed)) { gx = b[15].pressed - b[14].pressed; gy = b[13].pressed - b[12].pressed; } const s = dead(gx, gy); if (s) { x = gx * s; y = -gy * s; this.device = 'pad'; break; } }
    if (window.__input) { x = window.__input.x; y = window.__input.y; }
    const r = Math.SQRT1_2; this.dir.x = (x - y) * r; this.dir.z = (-x - y) * r; if (x || y) this.used = true; return this.dir;
  }
}
// --- the control hint: carved beside the courier, shown once, gone after the first steps ---------------
const HINT = {
  keys: `<g class="k">${[[0, -23], [-25, 3], [0, 3], [25, 3]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path d="M-9 -11H9L11 -9V9L9 11H-9L-11 9V-9Z"/><path class="a" d="${['M-4 2L0 -3L4 2', 'M2 -4L-3 0L2 4', 'M-4 -2L0 3L4 -2', 'M-2 -4L3 0L-2 4'][i]}"/></g>`).join('')}</g>`,
  pad: `<circle r="26"/><path d="M0 -20l3 4h-6zM0 20l3 -4h-6zM-20 0l4 -3v6zM20 0l-4 -3v6z"/><g class="mv"><circle r="11"/><circle r="7"/></g>`,
  touch: `<circle r="28" stroke-dasharray="3 5"/><path d="M0 -21l3 4h-6zM0 21l3 -4h-6zM-21 0l4 -3v6zM21 0l-4 -3v6z"/><g class="mv"><circle r="10"/><path d="M-6 5c0 -9 12 -9 12 0v13c0 6 -12 6 -12 0z"/></g>`,
};
class Hint {
  constructor() { this.e = document.getElementById('hint'); this.kind = ''; this.done = false; this.v = V3(); this.t = 0; }
  update(dt, input, m, cam, w, h) { if (this.done) return; this.t += dt; if (m.travel > 1.4) { this.done = true; this.e.classList.remove('on'); setTimeout(() => this.e.remove(), 700); return; } if (this.kind !== input.device) { this.kind = input.device; this.e.innerHTML = `<svg viewBox="-42 -42 84 84">${HINT[this.kind]}</svg>`; } if (this.t > 1.1) this.e.classList.add('on'); const v = this.v.set(m.p.x + .62, m.y + .02, m.p.z + .62).project(cam); this.e.style.transform = `translate(${(v.x * .5 + .5) * w}px,${(-v.y * .5 + .5) * h + 48}px)`; }
}
