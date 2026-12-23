import { Vector3, type PerspectiveCamera } from 'three';
import type { Foe } from '../enemies/foe';

const W = 208, H = 34;
/** Health as a rope coming undone, and a name with a thin line over whatever she is fighting. Printed on the picture. */
export class FightHud {
  private life = document.getElementById('life')!; private rope = document.getElementById('rope') as HTMLCanvasElement; private foe = document.getElementById('foe')!; private name = document.getElementById('foe-name')!; private bar = document.getElementById('foe-bar')!; private lag = document.getElementById('foe-lag')!;
  private shown = 1; private flash = 0; private drawn = ''; private quiet = 9; private T = 0; private was = 1; private v = new Vector3();
  /** Coral, and a shake of four pixels. */
  hurt() { this.flash = 1; this.quiet = 0; }
  begin(name: string) { this.name.textContent = name; this.foe.classList.add('on'); this.quiet = 0; }
  /** Whose name to show, or nobody's. */
  fighting(name: string | null) { if (name === this.whom) return; this.whom = name; if (name) { this.lag.dataset.v = '1'; this.begin(name); } else this.end(); }
  private whom: string | null = null;
  private marks = Array.from({ length: 3 }, () => { const e = document.createElement('i'), k = document.createElement('b'); e.className = 'other'; e.append(k); document.body.append(e); return { e, k, was: '' }; });
  /** The others: a short line over each, or, for one behind her, a stroke at the edge of the glass that reddens before it strikes. */
  rest(foes: Foe[], main: Foe | null, cam: PerspectiveCamera) {
    let n = 0; const v = this.v; for (const f of foes) {
      if (f === main && !f.striking) continue; if (!f.hunting || n > 2) continue; f.crown(v); const c = v.clone().applyMatrix4(cam.matrixWorldInverse); v.project(cam); const out = c.z > -0.1 || Math.abs(v.x) > 0.98; if (f === main && !out) continue; const m = this.marks[n++]!;
      const cls = `other on${out ? ' edge' : ''}${f.striking ? ' hot' : ''}`; if (m.was !== cls) { m.was = cls; m.e.className = cls; } const right = c.x > 0;
      m.e.style.transform = out ? `translate(${right ? innerWidth - 9 : 5}px, ${(innerHeight * 0.44).toFixed(0)}px)` : `translate(${((v.x * 0.5 + 0.5) * innerWidth - 22).toFixed(1)}px, ${Math.max(70, (0.5 - v.y * 0.5) * innerHeight).toFixed(1)}px)`; m.k.style.transform = out ? '' : `scaleX(${(f.health / f.full).toFixed(3)})`;
    } for (; n < 3; n++) { const m = this.marks[n]!; if (m.was) { m.was = ''; m.e.className = 'other'; } }
  }
  end() { this.whom = null; this.foe.classList.remove('on'); }
  on(yes: boolean) { document.body.classList.toggle('hall', yes); if (!yes) { this.end(); for (const m of this.marks) { m.was = ''; m.e.className = 'other'; } this.life.classList.remove('on'); } }

  update(dt: number, health: number, foe: number, fighting: boolean, over: Vector3, cam: PerspectiveCamera) {
    this.T += dt; this.shown += (health - this.shown) * (1 - Math.exp(-dt * 9)); this.flash = Math.max(0, this.flash - dt * 2.4); if (Math.abs(health - this.was) > 0.001 || fighting) this.quiet = 0; this.was = health; this.quiet += dt;
    this.life.classList.toggle('on', this.quiet < 4 || health < 0.35);
    const f = this.flash, x = f > 0 ? Math.sin(this.T * 95) * 4 * f * f : 0; this.life.style.transform = f > 0 ? `translateX(${x.toFixed(1)}px)` : '';
    const key = `${(this.shown * 400) | 0}|${(f * 12) | 0}|${health < 0.35 ? (this.T * 12) | 0 : 0}`; if (key !== this.drawn) { this.drawn = key; this.draw(this.shown, f, health < 0.35); }
    this.bar.style.transform = `scaleX(${foe.toFixed(4)})`; const lag = Number(this.lag.dataset.v ?? 1), to = foe > lag ? foe : lag + (foe - lag) * (1 - Math.exp(-dt * 3)); this.lag.dataset.v = String(to); this.lag.style.transform = `scaleX(${to.toFixed(4)})`;
    // Over its head, but never off the glass or under a thumb.
    const v = this.v.copy(over).project(cam), away = v.z > 1, half = Math.min(90, innerWidth * 0.24), px = away ? innerWidth / 2 : Math.min(innerWidth - half - 12, Math.max(half + 12, (v.x * 0.5 + 0.5) * innerWidth)), py = away ? 90 : Math.min(innerHeight * 0.55, Math.max(84, (0.5 - v.y * 0.5) * innerHeight));
    this.foe.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translateX(-50%)`;
  }
  private draw(k: number, flash: number, low: boolean) {
    const r = Math.min(3, devicePixelRatio || 1), c = this.rope, g = c.getContext('2d')!; if (c.width !== Math.round(W * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; const mid = H / 2, end = 8 + (W - 34) * k, coral = flash > 0.05 || low, tone = coral ? '#d9674a' : '#f1e8d8', dark = 'rgba(20,12,8,.75)';
    // Laid part: three strands, the near ones crossing over the far.
    const line = (pts: [number, number][], w: number, s: string) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = s; g.stroke(); };
    for (let x = 3; x < end; x += 6.16) { const pts: [number, number][] = []; for (let i = 0; i <= 6; i++) { const u = i / 6, q = Math.min(end, x + u * 9); pts.push([q, mid + 5 - u * 10 + Math.sin(u * Math.PI) * 0.4]); } line(pts, 6.2, dark); line(pts, 4.2, tone); g.globalAlpha = 0.35; line(pts.map(([a, b]) => [a + 1.2, b + 0.9]), 1, '#5a4632'); g.globalAlpha = 1; }
     g.fillStyle = tone; g.beginPath(); g.arc(6, mid, 5.5, 0, 7); g.lineWidth = 2; g.strokeStyle = dark; g.stroke(); g.fill();
    // What has come undone: yarns falling apart, thinner the longer they have hung loose.
    const gone = W - 12 - end; if (gone > 4) for (let i = 0; i < 9; i++) { const s = (i - 4) / 4, l = gone * (0.35 + 0.65 * Math.abs(Math.sin(i * 2.7 + 1))), pts: [number, number][] = []; for (let j = 0; j <= 12; j++) { const u = j / 12; pts.push([end + u * l, mid + s * (4 + 8 * Math.sqrt(u)) + Math.sin(u * 7 + i * 1.9) * 2.2 * u + 3 * u * u]); } g.globalAlpha = 0.85 - 0.5 * Math.abs(s); line(pts, 2.2, 'rgba(20,12,8,.45)'); line(pts, 1.1, tone); } g.globalAlpha = 1;
  }
}
