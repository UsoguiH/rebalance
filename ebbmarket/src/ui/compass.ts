export type MarkKind = 'foe' | 'loot' | 'way' | 'fire' | 'lift' | 'door';
export interface Mark { x: number; z: number; kind: MarkKind }
const SPAN = Math.PI * 0.52, WHITE = '#ece4d4', GOLD = '#e9c95a';
/** A line across the top of the screen with the quarters of the sky on it, and what lies which way. */
export class Compass {
  private c = document.getElementById('compass') as HTMLCanvasElement; private was = '';
  update(from: { x: number; z: number }, fx: number, fz: number, marks: Mark[], alert: boolean) {
    const w = this.c.clientWidth, h = this.c.clientHeight; if (!w) return; const yaw = Math.atan2(fx, -fz), list = marks.map((m) => { const dx = m.x - from.x, dz = m.z - from.z; return { kind: m.kind, a: Math.atan2(-fz * dx + fx * dz, fx * dx + fz * dz) }; }).sort((a, b) => Number(a.kind === 'foe') - Number(b.kind === 'foe'));
    const key = `${w}|${(yaw * 220) | 0}|${alert}|${list.map((m) => m.kind + ((m.a * 160) | 0)).join()}`; if (key === this.was) return; this.was = key;
    const r = Math.min(3, devicePixelRatio || 1), c = this.c, g = c.getContext('2d')!, col = alert ? GOLD : WHITE, mid = w / 2, y = 23; if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 3 * r;
    const at = (a: number) => mid + (a / SPAN) * (w / 2 - 12), turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)); g.fillStyle = col; g.strokeStyle = col;
    // The line, a little uneven, open in the middle where the needle stands.
    const L = g.createLinearGradient(0, 0, w, 0), end = alert ? 1 : 0; L.addColorStop(0, `rgba(236,228,212,${end * 0.8})`); L.addColorStop(0.16, col); L.addColorStop(0.84, col); L.addColorStop(1, `rgba(236,228,212,${end * 0.8})`); g.fillStyle = L; g.beginPath(); g.moveTo(alert ? 12 : 0, y); g.lineTo(mid - 7, y - 0.7); g.lineTo(mid - 7, y + 1.1); g.lineTo(alert ? 12 : 0, y + 0.8); g.moveTo(mid + 7, y - 0.7); g.lineTo(w - (alert ? 12 : 0), y); g.lineTo(w - (alert ? 12 : 0), y + 0.8); g.lineTo(mid + 7, y + 1.1); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(mid, y - 1); g.lineTo(mid + 2.8, y + 3.6); g.lineTo(mid - 2.8, y + 3.6); g.fill();
    if (alert) { g.lineWidth = 2.6; g.lineJoin = 'miter'; for (const s of [-1, 1]) { const x = s < 0 ? 5 : w - 5; g.beginPath(); g.moveTo(x - s * 5, y - 13); g.lineTo(x, y - 2); g.lineTo(x - s * 5, y + 9); g.stroke(); } }
    g.textAlign = 'center'; g.font = "500 12px 'Saira Semi Condensed', sans-serif"; for (let i = 0; i < 24; i++) { const a = turn((i / 24) * 6.2832 - yaw); if (Math.abs(a) > SPAN * 0.97) continue; const x = at(a), fade = Math.min(1, (SPAN - Math.abs(a)) * 3); g.globalAlpha = fade * (i % 6 ? 0.5 : 0.95); if (i % 6) g.fillRect(x - 0.5, y - (i % 2 ? 4 : 6), 1, i % 2 ? 4 : 6); else g.fillText('NESW'[i / 6]!, x, y - 5); } g.globalAlpha = 1;
    for (const m of list) { const out = Math.abs(m.a) > SPAN, x = at(Math.max(-SPAN, Math.min(SPAN, m.a))); if (out && m.kind !== 'foe') continue; g.globalAlpha = out ? 0.6 : 1; this.sign(g, m.kind, x, y); } g.globalAlpha = 1;
  }
  private sign(g: CanvasRenderingContext2D, k: MarkKind, x: number, y: number) {
    g.save(); g.translate(x, y - 10); g.fillStyle = k === 'foe' ? '#ef5a4a' : WHITE; g.strokeStyle = g.fillStyle; g.lineWidth = 1.5; g.beginPath();
    if (k === 'foe') { g.moveTo(0, 6); g.lineTo(-4, 1); g.lineTo(-9, -3); g.lineTo(-4, -3); g.lineTo(-2, -6); g.lineTo(2, -6); g.lineTo(4, -3); g.lineTo(9, -3); g.lineTo(4, 1); g.fill(); }
    else if (k === 'loot') { g.moveTo(0, -6); g.lineTo(5.5, 0); g.lineTo(0, 6); g.lineTo(-5.5, 0); g.closePath(); g.stroke(); g.beginPath(); g.arc(0, 0, 1.8, 0, 7); g.fill(); }
    else if (k === 'way') { g.moveTo(0, -7); g.lineTo(6, 0); g.lineTo(0, 7); g.lineTo(-6, 0); g.closePath(); g.fill(); g.fillStyle = '#28221d'; g.beginPath(); g.moveTo(0, -3.500); g.lineTo(3, 1.5); g.lineTo(-3, 1.5); g.fill(); }
    else if (k === 'fire') { g.moveTo(0, -8); g.quadraticCurveTo(5, -2, 3, 2); g.lineTo(-3, 2); g.quadraticCurveTo(-5, -2, 0, -8); g.fill(); g.beginPath(); g.moveTo(-6, 6); g.lineTo(6, 3); g.moveTo(-6, 3); g.lineTo(6, 6); g.stroke(); }
    else { g.rect(-4.5, -6, 9, 12); g.stroke(); g.fillRect(-1.5, k === 'lift' ? -3 : 0, 3, k === 'lift' ? 8 : 6); }
    g.restore();
  }
}
