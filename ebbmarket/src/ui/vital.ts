import { EDGES, edgeOf, type Kit } from '../combat/kit';
import type { WeaponName } from '../combat/moves';

const W = 236, H = 78, BONE = '#efe3c8', INK = '#140d08', clamp = (v: number) => Math.min(1, Math.max(0, v));
type G = CanvasRenderingContext2D; type P = [number, number];
/** Health, breath, the edge of her weapon and the tide, in one carved piece at the corner of the screen. */
export class Vital {
  private c = document.getElementById('vital') as HTMLCanvasElement; health = 1; sore = 0; kit: Kit | null = null; weapon: WeaponName = 'pole'; /** How far the water has come, 0 to 1, and what is left on the clock. */ tide = 0; time = '16:00'; flash = 0; private shown = 1; private lag = 1; private T = 0; private drawn = ''; private keen = 0; private was = 1;
  update(dt: number) {
    this.T += dt; const e = 1 - Math.exp(-dt * 12); this.shown += (this.health - this.shown) * e; this.lag = this.health > this.lag ? this.health : this.lag + (this.health - this.lag) * (1 - Math.exp(-dt * 3)); this.flash = Math.max(0, this.flash - dt * 2.4); const K = this.kit; if (!K) return; const v = K.edge[this.weapon]; if (v > this.was + 0.05) this.keen = 1; this.was = v; this.keen = Math.max(0, this.keen - dt * 1.4);
    const low = this.health < 0.3, f = this.flash, x = f > 0 ? Math.sin(this.T * 95) * 4 * f * f : 0; this.c.style.transform = x ? `translateX(${x.toFixed(1)}px)` : '';
    const key = [this.shown * 300, this.lag * 300, this.sore * 200, K.stamina * 2, v * 300, this.tide * 200, f * 12, this.keen * 12, low || K.spent || this.tide > 0.72 ? this.T * 10 : 0, this.c.clientWidth].map((q) => q | 0).join() + this.time + this.weapon + K.spent; if (key === this.drawn) return; this.drawn = key; this.draw(K, v, low);
  }
  private poly(g: G, p: P[]) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
  private metal(g: G, y: number, h: number) { const m = g.createLinearGradient(0, y - 2, 0, y + h + 2); m.addColorStop(0, '#e2c083'); m.addColorStop(0.35, '#a27b42'); m.addColorStop(0.7, '#5f4423'); m.addColorStop(1, '#8b6836'); return m; }
  private bar(g: G, x: number, y: number, w: number, h: number, fills: [number, number, string, string][], ticks: number) {
    const s: P[] = [[x - 3, y], [x + w - 3, y], [x + w + 4, y + h / 2], [x + w - 3, y + h], [x - 3, y + h]]; g.lineJoin = 'miter'; this.poly(g, s); g.lineWidth = 5.4; g.strokeStyle = 'rgba(20,13,8,.85)'; g.stroke(); g.fillStyle = 'rgba(22,15,10,.88)'; g.fill();
    g.save(); g.clip(); for (const [a, b, c0, c1] of fills) { if (b <= a) continue; const m = g.createLinearGradient(0, y, 0, y + h); m.addColorStop(0, c0); m.addColorStop(0.45, c0); m.addColorStop(0.55, c1); m.addColorStop(1, c1); g.fillStyle = m; g.fillRect(x - 3 + (w + 7) * a, y, (w + 7) * (b - a), h); } g.fillStyle = 'rgba(255,248,225,.28)'; const top = fills[fills.length - 1]!; g.fillRect(x, y + h * 0.14, (w + 4) * top[1] - 2, Math.max(1, h * 0.14)); g.fillStyle = 'rgba(16,10,6,.55)'; for (let i = 1; i < ticks; i++) g.fillRect(x - 3 + ((w + 7) * i) / ticks, y, 1, h); g.restore();
    this.poly(g, s); g.lineWidth = 2; g.strokeStyle = this.metal(g, y, h); g.stroke();
  }
  private draw(K: Kit, edge: number, low: boolean) {
    const r = Math.min(3, devicePixelRatio || 1) * ((this.c.clientWidth || W) / W), c = this.c, g = c.getContext('2d')!; if (c.width !== Math.round(W * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); const beat = 0.5 + 0.5 * Math.sin(this.T * 7);
    // Health: green, red where it will come back by itself, pale where it has just gone.
    const f = this.flash, hp = clamp(this.shown), sore = clamp(hp + this.sore), lag = clamp(this.lag), green: [string, string] = low ? ['#e0634a', '#93301f'] : ['#a9cf62', '#5d8a35'];
    this.bar(g, 66, 13, 160, 12, [[hp, Math.max(lag, sore), '#efe3c8', '#cbb992'], [hp, sore, '#b8402c', '#7c2318'], [0, hp, green[0], green[1]]], 4); if (f > 0.05 || low) { g.globalAlpha = Math.max(f * 0.55, low ? 0.28 * beat : 0); g.fillStyle = '#ff7a55'; g.fillRect(64, 13, 166, 12); g.globalAlpha = 1; }
    // Breath: yellow, shorter, and it blinks when it is spent.
    const s = K.stamina / 100; this.bar(g, 66, 33, 132, 7, [[0, clamp(s), K.spent ? (beat > 0.5 ? '#c4623c' : '#8a4128') : '#f2cd62', K.spent ? '#7c3520' : '#b98226']], 1);
    // Two fangs hold the bars to the ring.
    for (const [x, y, k] of [[226, 9, 1], [198, 30, 0.7]] as const) { this.poly(g, [[x, y + 3], [x + 9 * k, y - 3 * k], [x + 4 * k, y + 7 * k]]); g.fillStyle = BONE; g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); g.fill(); }
    // The edge: a blade filled with the colour it has now, dark where it is worn away.
    const x = 66, y = 50, L = 92, col = edgeOf(edge).colour, blade: P[] = [[x + 21, y + 2], [x + 21 + L - 20, y + 1], [x + 21 + L, y + 5], [x + 21 + L - 14, y + 12], [x + 21, y + 13]]; g.fillStyle = INK; g.fillRect(x - 3, y + 2.5, 26, 10); const m = this.metal(g, y + 3, 8); g.fillStyle = '#6a4427'; g.fillRect(x - 1, y + 4.5, 17, 6); g.fillStyle = 'rgba(20,13,8,.6)'; for (let i = 0; i < 4; i++) g.fillRect(x + 1.5 + i * 4, y + 4.5, 1.2, 6); g.fillStyle = m; g.fillRect(x + 16, y, 3.6, 15);
    this.poly(g, blade); g.lineWidth = 4; g.strokeStyle = 'rgba(20,13,8,.85)'; g.stroke(); g.fillStyle = 'rgba(22,15,10,.9)'; g.fill(); g.save(); g.clip(); for (let i = EDGES.length - 1; i >= 0; i--) { const e = EDGES[i]!, a = e.from, b = Math.min(edge, i ? EDGES[i - 1]!.from : 1); if (b > a) { g.fillStyle = e.colour; g.globalAlpha = e.colour === col ? 1 : 0.62; g.fillRect(x + 21 + L * a, y, L * (b - a), 14); } } g.globalAlpha = 1; g.fillStyle = 'rgba(255,250,235,.32)'; g.fillRect(x + 21, y + 1, L * edge, 3); if (this.keen > 0) { g.fillStyle = `rgba(255,255,240,${(this.keen * 0.9).toFixed(2)})`; g.fillRect(x + 21 + L * (1 - this.keen) - 10, y, 22, 14); } g.restore(); this.poly(g, blade); g.lineWidth = 1.4; g.strokeStyle = '#d8c394'; g.stroke();
    g.font = '700 13px Grenze, serif'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,13,8,.85)'; g.fillStyle = BONE; const name = this.weapon === 'pole' ? 'Pole' : 'Blade'; g.strokeText(name, x + 28 + L, y + 8); g.fillText(name, x + 28 + L, y + 8);
    // The tide clock: a ring of teeth, the water rising behind the time that is left.
    const cx = 33, cy = 37, R = 25, late = this.tide > 0.72; g.fillStyle = BONE; g.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, big = i % 3 ? 4 : 7; g.save(); g.translate(cx, cy); g.rotate(a); this.poly(g, [[-3, -R - 1], [0, -R - 1 - big], [3, -R - 1]]); g.lineWidth = 2; g.stroke(); g.fill(); g.restore(); }
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = 'rgba(17,22,20,.92)'; g.fill(); g.save(); g.clip(); const top = cy + R - (R * 2 + 2) * clamp(this.tide); g.beginPath(); g.moveTo(cx - R, cy + R + 2); for (let i = 0; i <= 12; i++) g.lineTo(cx - R + (i / 12) * R * 2, top + Math.sin(i * 1.1 + this.tide * 60) * 1.4); g.lineTo(cx + R, cy + R + 2); g.closePath(); const wt = g.createLinearGradient(0, top, 0, cy + R); wt.addColorStop(0, '#5fa79c'); wt.addColorStop(1, '#1f4a4c'); g.fillStyle = wt; g.fill(); g.restore();
    g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.lineWidth = 3; g.strokeStyle = this.metal(g, cy - R, R * 2); g.stroke(); g.lineWidth = 2; g.strokeStyle = late ? `rgba(224,99,74,${(0.6 + 0.4 * beat).toFixed(2)})` : '#f2cd62'; g.beginPath(); g.arc(cx, cy, R - 4.5, -Math.PI / 2, -Math.PI / 2 + 6.2832 * (1 - clamp(this.tide))); g.stroke();
    g.textAlign = 'center'; const t = this.time.length > 5 ? 'High' : this.time; g.font = `700 ${t.length > 4 ? 15 : 17}px Almendra, serif`; g.lineWidth = 3.4; g.strokeStyle = INK; g.fillStyle = late ? '#ff9a7c' : BONE; g.strokeText(t, cx, cy + 1); g.fillText(t, cx, cy + 1); g.textAlign = 'left';
  }
}
