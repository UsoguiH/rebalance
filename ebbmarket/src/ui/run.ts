import { worth, type Held } from '../dungeon/finds';
import { Grid, type Row } from './grid';
import { icon } from './icons';

const el = (id: string) => document.getElementById(id)!;
/** The same things on one tile. */
export const rowsOf = (held: Held[], fresh: (id: string) => boolean = () => false): Row[] => { const out: Row[] = []; for (const h of held) { const was = out.find((r) => r.id === h.kind.id && !!r.broken === h.broken); if (was) was.count++; else out.push({ id: h.kind.id, name: h.kind.name, count: 1, kg: h.kind.kg, marks: worth(h), broken: h.broken, fresh: fresh(h.kind.id) }); } return out; };
/** While she is below: what she hunts, how long the sea will wait, what she has just taken, and what is in the pack. */
export class RunHud {
  private aim = el('goal'); private far = el('goal-far'); private time = el('tide-time'); private bar = el('tide-bar'); private sheet = el('haul'); private sum = el('haul-sum'); private tab = el('t-haul'); private shown = ''; private log = el('got'); private quest = el('quest'); private held: Held[] = []; private rows: Row[] = []; onDrop: (i: number) => void = () => {}; private grid = new Grid(el('haul-list'), el('haul-name'), el('haul-note'), () => this.drop());
  constructor() { this.quest.addEventListener('animationend', (e) => { if (e.target === this.quest) this.quest.className = ''; }); el('haul-drop').addEventListener('click', () => this.drop()); el('haul-close').addEventListener('click', () => this.show(false)); }
  /** One line for everything she picks up, newest at the foot. */
  got(name: string, note = '', poor = false, id = '') { const p = document.createElement('p'), t = document.createElement('i'), b = document.createElement('b'), s = document.createElement('small'); if (id) t.innerHTML = icon(id); b.textContent = `+1 ${name}`; s.textContent = note; if (poor) p.className = 'poor'; p.append(t, b, s); this.log.append(p); while (this.log.childElementCount > 5) this.log.firstElementChild!.remove(); setTimeout(() => p.remove(), 4200); }
  /** Across the middle of the screen, at the start of a hunt and at the end of it. */
  banner(small: string, big: string, under: string, kind: 'start' | 'done' | 'lost' = 'start') { const q = this.quest, [a, b, c] = q.children as unknown as HTMLElement[]; a!.textContent = small; b!.textContent = big; c!.textContent = under; q.className = ''; void q.offsetWidth; q.className = `on ${kind}`; }
  on(yes: boolean) { document.body.classList.toggle('run', yes); if (!yes) this.show(false); }
  goal(text: string, far: string) { this.aim.textContent = text; this.far.textContent = far; const p = el('goal-box'); p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); }
  /** The number in the ring: how many rooms she has stood in. */
  depth(n: number) { el('depth-n').textContent = String(n); }
  /** Seconds left, and how far the water has come from 0 to 1. */
  tide(left: number, k: number) { const s = Math.ceil(left), text = s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'High'; if (text === this.shown) return; this.shown = text; this.time.textContent = text; this.bar.style.transform = `scaleX(${(1 - k).toFixed(4)})`; el('hold').classList.toggle('late', k > 0.72); }
  get open() { return this.sheet.classList.contains('on'); }
  show(on = !this.open) { this.sheet.classList.toggle('on', on); document.body.classList.toggle('hauling', on); this.sheet.inert = !on; this.tab.setAttribute('aria-expanded', String(on)); if (!on && this.sheet.contains(document.activeElement)) (document.activeElement as HTMLElement).blur(); }
  /** Moves the choice for a pad or keys. */
  step(d: number) { this.grid.step(d); }
  press() { if (!this.rows.length) return false; this.drop(); return true; }
  private drop() { const r = this.rows[this.grid.at]; if (!r) return; for (let i = this.held.length - 1; i >= 0; i--) if (this.held[i]!.kind.id === r.id && this.held[i]!.broken === !!r.broken) { this.onDrop(i); return; } }
  pack(held: Held[], kg: number, most: number) {
    this.held = held; this.rows = rowsOf(held); el('hold-kg').textContent = String(kg); this.tab.setAttribute('aria-label', `Pack, ${kg} of ${most} kilos`); this.sum.textContent = `${kg} / ${most} kg     ${held.reduce((a, h) => a + worth(h), 0)} marks`; this.grid.fill(this.rows); el('haul').classList.toggle('empty', !held.length);
  }
}
