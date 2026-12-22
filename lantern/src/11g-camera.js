// =====================================================================
// 11g. CAMERA: a slow, heavy crane that keeps the courier in a composed picture
// =====================================================================
const damp = (o, k, target, T, dt) => { const w = 2 / T, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), c = o[k] - target, v = o['v' + k] || 0, t = (v + w * c) * dt; o['v' + k] = (v - w * t) * e; o[k] = target + (c + t) * e; };
class Rig {
  constructor(m) { this.m = m; this.s = { x: 0, y: 0, z: 0, d: 1, p: 0, ax: 0, az: 0 }; this.a = { ...this.s }; this.moved = 0; this.goal = {}; this.aim(1.6); Object.assign(this.s, this.goal); this.s.ax = this.s.az = 0; Object.assign(this.a, this.s); this.shown = { ...this.s }; }
  aim(asp) {                                                      // where the picture wants to be, from where the courier stands
    const C = CONFIG.camera, m = this.m, g = this.goal; let d = 1, p = 0, ox = 0, oz = 0, oy = 0, sum = 0; const free = this.moved;
    const push = (k, dist, pitch, fwd, right, up) => { sum += k; d += (dist - 1) * k; p += pitch * k; ox += (-fwd + right) * Math.SQRT1_2 * k; oz += (-fwd - right) * Math.SQRT1_2 * k; oy += up * k; };
    for (const z of CONFIG.views) { const q = Math.hypot(m.p.x - z.x, m.p.z - z.z); push((1 - sstep(z.r * .45, z.r, q)) * free, z.dist, z.pitch, z.fwd, z.right, z.up || 0); }
    const px = m.p.x, pz = m.p.z, wide = asp >= 1 ? 1 : 0, B = CONFIG.follow, T = C.target;
    // the opening picture is held until the first steps, then the crane lets go of it
    g.x = lerp(lerp(HERO_POS.x + 1.9, T[0], wide), px + ox + B.fx, free); g.y = lerp(T[1], m.y + B.fy + oy, free); g.z = lerp(lerp(HERO_POS.z - 3.3, T[2], wide), pz + oz + B.fz, free); const nar = asp < 1.5 ? Math.min(2.3, 1.5 / asp) : 1; g.d = lerp(C.dist * nar ** .55, B.dist * d * nar ** .38, free);       // narrow screens step back, less once the courier leads
    g.p = lerp(C.pitch, B.pitch + p, free); return g;
  }
  snap(asp) { Object.assign(this.s, this.aim(asp)); this.s.ax = this.s.az = 0; Object.assign(this.a, this.s); }
  step(dt, asp) { const m = this.m, s = this.s, B = CONFIG.follow; Object.assign(this.a, s); if (m.travel > .3) this.moved = Math.min(1, this.moved + dt / 1.8); const e = this.moved, k = this.moved; this.moved = k * k * (3 - 2 * k); const g = this.aim(asp); this.moved = e; const la = m.sp > .3 ? B.ahead / CONFIG.move.run : 0; damp(s, 'ax', m.vx * la, .95, dt); damp(s, 'az', m.vz * la, .95, dt); damp(s, 'x', g.x + s.ax * k, .34, dt); damp(s, 'z', g.z + s.az * k, .34, dt); damp(s, 'y', g.y, .60, dt); damp(s, 'd', g.d, 1.5, dt); damp(s, 'p', g.p, 1.5, dt); }
  show(k) { for (const n of ['x', 'y', 'z', 'd', 'p']) this.shown[n] = lerp(this.a[n], this.s[n], k); return this.shown; }
}
