import { icon } from './icons';
import { Grid, type Row } from './grid';

export interface Haul { key: string; title: string; emblem: string; rows: Row[]; take(i: number): void; all(): void }
/** What lies at her feet: whose it was, a tile for every kind of thing, and what it is called. It opens by itself when she stands there. */
export class LootPanel {
  private box = document.getElementById('loot')!; private grid = new Grid(document.getElementById('loot-list')!, document.getElementById('loot-name')!, document.getElementById('loot-note')!, () => this.act('take')); private haul: Haul | null = null; private shut = ''; private sig = ''; onTick: () => void = () => {};
  constructor() { for (const [id, a] of [['loot-close', 'close'], ['loot-all', 'all'], ['loot-take', 'take']] as const) document.getElementById(id)!.addEventListener('click', () => this.act(a)); this.grid.onPick = () => this.onTick(); }
  get open() { return !!this.haul; }
  /** Put away until she walks off and comes back. */
  get closed() { return !!this.shut; }
  show(h: Haul | null, near = !!h) {
    if (!near) this.shut = ''; if (h && h.key === this.shut) h = null; const sig = h ? h.key + '|' + h.rows.map((r) => r.id + r.count + r.broken).join() : ''; this.haul = h; if (sig === this.sig) return; const was = this.sig; this.sig = sig;
    document.body.classList.toggle('looting', !!h); this.box.classList.toggle('on', !!h); this.box.inert = !h; if (!h) return;
    document.getElementById('loot-emblem')!.innerHTML = icon(h.emblem); document.getElementById('loot-title')!.textContent = h.title; this.grid.fill(h.rows, was.split('|')[0] !== h.key);
  }
  /** Looks again at what she had put away. */
  again() { this.shut = ''; }
  act(a: 'take' | 'all' | 'close') { const h = this.haul; if (!h) return; if (a === 'close') { this.shut = h.key; this.show(h); this.onTick(); } else if (a === 'all') h.all(); else h.take(this.grid.at); }
  /** Keys and pad while it is open. True if it was meant for this. */
  key(code: string): boolean {
    if (!this.haul) return false; if (code === 'KeyE' || code === 'PadA') this.act('take'); else if (code === 'KeyF' || code === 'PadY') this.act('all'); else if (code === 'KeyX' || code === 'Escape') this.act('close'); else if (code === 'PouchPrev' || code === 'ArrowLeft') this.grid.step(-1); else if (code === 'PouchNext' || code === 'ArrowRight') this.grid.step(1); else return false; return true;
  }
}
