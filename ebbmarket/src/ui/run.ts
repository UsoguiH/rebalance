import { worth, type Held } from '../dungeon/finds';
import type { Vital } from './vital';

/** While she is below: what she hunts, how long the sea will wait, what she has just taken, and what is in the pack. */
export class RunHud {
  private aim = document.getElementById('goal')!; private far = document.getElementById('goal-far')!; private time = document.getElementById('tide-time')!; private list = document.getElementById('haul-list')!; private sheet = document.getElementById('haul')!; private sum = document.getElementById('haul-sum')!; private tab = document.getElementById('t-haul')!;
  private shown = ''; private T = 0; onDrop: (i: number) => void = () => {}; private timer = 0; private log = document.getElementById('got')!; private quest = document.getElementById('quest')!;
  constructor(private vital: Vital) {}
  /** One line for everything she picks up, newest at the foot. */
  got(name: string, note = '', poor = false) { const p = document.createElement('p'), b = document.createElement('b'), s = document.createElement('small'); b.textContent = name; s.textContent = note; if (poor) p.className = 'poor'; p.append(b, s); this.log.append(p); while (this.log.childElementCount > 5) this.log.firstElementChild!.remove(); setTimeout(() => p.remove(), 4200); }
  /** Across the middle of the screen, at the start of a hunt and at the end of it. */
  banner(small: string, big: string, under: string, kind: 'start' | 'done' | 'lost' = 'start') { const q = this.quest, [a, b, c] = q.children as unknown as HTMLElement[]; a!.textContent = small; b!.textContent = big; c!.textContent = under; q.className = ''; void q.offsetWidth; q.className = `on ${kind}`; }
  on(yes: boolean) { document.body.classList.toggle('run', yes); if (!yes) this.show(false); }
  goal(text: string, far: string) { this.aim.textContent = text; this.far.textContent = far; const p = this.aim.parentElement!; p.classList.remove('on'); void p.offsetWidth; p.classList.add('on'); }
  /** Seconds left, and how far the water has come from 0 to 1. */
  tide(left: number, k: number, dt: number) {
    this.T += dt; const s = Math.ceil(left), text = s > 0 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'High water'; if (text !== this.shown) { this.shown = text; this.time.textContent = text; } this.vital.tide = k; this.vital.time = text;
  }
  get open() { return this.sheet.classList.contains('on'); }
  show(on = !this.open) { this.sheet.classList.toggle('on', on); document.body.classList.toggle('hauling', on); this.sheet.inert = !on; this.tab.setAttribute('aria-expanded', String(on)); clearTimeout(this.timer); if (!on && this.sheet.contains(document.activeElement)) (document.activeElement as HTMLElement).blur(); }
  /** Moves the choice up or down for a pad or keys. */
  step(d: number) { const b = [...this.list.querySelectorAll('button')]; if (!b.length) return; const i = b.indexOf(document.activeElement as HTMLButtonElement); b[(i + d + b.length) % b.length]!.focus(); }
  press() { const a = document.activeElement; if (a instanceof HTMLButtonElement && this.list.contains(a)) { a.click(); return true; } return false; }
  pack(held: Held[], kg: number, most: number) {
    this.tab.querySelector('span')!.textContent = `${kg} kg`; this.tab.setAttribute('aria-label', `Pack, ${kg} of ${most} kilos`); this.tab.style.setProperty('--k', String(kg / most)); this.sum.textContent = `${kg} of ${most} kg, ${held.reduce((a, h) => a + worth(h), 0)} marks`;
    if (!held.length) { const p = document.createElement('li'); p.textContent = 'Only her tools, 4 kg'; this.list.replaceChildren(p); return; }
    this.list.replaceChildren(...held.map((h, i) => { const li = document.createElement('li'), n = document.createElement('span'), w = document.createElement('small'), b = document.createElement('button'); n.textContent = h.broken ? `${h.kind.name}, broken` : h.kind.name; if (h.broken) li.className = 'broken'; w.textContent = `${h.kind.kg} kg`; b.type = 'button'; b.textContent = 'Drop'; b.setAttribute('aria-label', `Drop ${h.kind.name}`); b.addEventListener('click', () => this.onDrop(i)); li.append(n, w, b); return li; }));
  }
}
