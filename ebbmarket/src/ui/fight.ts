import { Vector3, type PerspectiveCamera } from 'three';
import { ITEMS, type Kit } from '../combat/kit';
import type { WeaponName } from '../combat/moves';
import type { Foe } from '../enemies/foe';
import { Vital } from './vital';

export type Hit = 'hit' | 'heavy' | 'weak' | 'hard' | 'heal';
export interface State { health: number; sore: number; kit: Kit; weapon: WeaponName; foe: number; fighting: boolean; over: Vector3; lock: Vector3 | null }
const el = (id: string) => document.getElementById(id)!;
/** What a hunter sees: her own state in one corner, the name of what she hunts, where her eyes are fixed, what every blow did, and what is on her belt. */
export class FightHud {
  readonly vital = new Vital(); private foe = el('foe'); private name = el('foe-name'); private bar = el('foe-bar'); private lag = el('foe-lag'); private eye = el('lock'); private white = el('flash'); private item = el('p-use'); private seen = ''; private v = new Vector3();
  private nums = Array.from({ length: 12 }, () => { const e = document.createElement('i'); e.className = 'num'; document.body.append(e); return e; }); private n = 0; private due: { at: Vector3; text: string; kind: Hit }[] = [];
  hurt() { this.vital.flash = 1; const b = document.body; b.classList.remove('struck'); void b.offsetWidth; b.classList.add('struck'); }
  flash() { this.white.classList.remove('on'); void this.white.offsetWidth; this.white.classList.add('on'); }
  /** What a blow took, thrown up from where it landed. */
  number(at: Vector3, n: number, kind: Hit) { if (n > 0) this.due.push({ at: at.clone(), text: `${Math.max(1, Math.round(n))}`, kind }); }
  /** Whose name to show, or nobody's. */
  fighting(name: string | null) { if (name === this.whom) return; this.whom = name; if (name) { this.lag.dataset.v = '1'; this.name.textContent = name; this.foe.classList.add('on'); } else this.end(); }
  private whom: string | null = null;
  private marks = Array.from({ length: 3 }, () => { const e = document.createElement('i'), k = document.createElement('b'); e.className = 'other'; e.append(k); document.body.append(e); return { e, k, was: '' }; });
  /** The others: a short bar over each, or, for one behind her, a claw mark at the edge of the glass that reddens before it strikes. */
  rest(foes: Foe[], main: Foe | null, cam: PerspectiveCamera) {
    let n = 0; const v = this.v; for (const f of foes) {
      if (f === main && !f.striking) continue; if (!f.hunting || n > 2) continue; f.crown(v); const c = v.clone().applyMatrix4(cam.matrixWorldInverse); v.project(cam); const out = c.z > -0.1 || Math.abs(v.x) > 0.98; if (f === main && !out) continue; const m = this.marks[n++]!;
      const cls = `other on${out ? ' edge' : ''}${f.striking ? ' hot' : ''}`; if (m.was !== cls) { m.was = cls; m.e.className = cls; } const right = c.x > 0;
      m.e.style.transform = out ? `translate(${right ? innerWidth - 17 : 3}px, ${(innerHeight * 0.44).toFixed(0)}px)${right ? ' scaleX(-1)' : ''}` : `translate(${((v.x * 0.5 + 0.5) * innerWidth - 22).toFixed(1)}px, ${Math.max(70, (0.5 - v.y * 0.5) * innerHeight).toFixed(1)}px)`; m.k.style.transform = out ? '' : `scaleX(${(f.health / f.full).toFixed(3)})`;
    } for (; n < 3; n++) { const m = this.marks[n]!; if (m.was) { m.was = ''; m.e.className = 'other'; } }
  }
  end() { this.whom = null; this.foe.classList.remove('on'); }
  on(yes: boolean) { document.body.classList.toggle('hall', yes); if (!yes) { this.end(); this.eye.classList.remove('on'); this.due.length = 0; for (const m of this.marks) { m.was = ''; m.e.className = 'other'; } for (const e of this.nums) e.className = 'num'; } }

  update(dt: number, s: State, cam: PerspectiveCamera) {
    const V = this.vital; V.health = s.health; V.sore = s.sore; V.kit = s.kit; V.weapon = s.weapon; V.update(dt);
    const id = s.kit.item, count = s.kit.count(id), key = id + count; if (key !== this.seen) { this.seen = key; this.item.className = `carved ${id}${count ? '' : ' none'}`; el('p-name').textContent = ITEMS[id].name; el('p-count').textContent = count === Infinity ? '' : `×${count}`; el('p-icon').setAttribute('href', `#i-${id}`); }
    this.bar.style.transform = `scaleX(${s.foe.toFixed(4)})`; const lag = Number(this.lag.dataset.v ?? 1), to = s.foe > lag ? s.foe : lag + (s.foe - lag) * (1 - Math.exp(-dt * 3)); this.lag.dataset.v = String(to); this.lag.style.transform = `scaleX(${to.toFixed(4)})`;
    // Over its head, but never off the glass, under a thumb or across her own bars.
    const v = this.v.copy(s.over).project(cam), away = v.z > 1, half = Math.min(100, innerWidth * 0.26), slim = innerWidth < 640, px = away ? innerWidth / 2 : Math.min(innerWidth - half - 12, Math.max(half + 12, (v.x * 0.5 + 0.5) * innerWidth)), py = away ? 130 : Math.min(innerHeight * 0.5, Math.max(slim ? 176 : 96, (0.5 - v.y * 0.5) * innerHeight));
    this.foe.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translateX(-50%)`;
    this.eye.classList.toggle('on', !!s.lock); if (s.lock) { v.copy(s.lock).project(cam); this.eye.style.transform = `translate(${((v.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((0.5 - v.y * 0.5) * innerHeight).toFixed(1)}px)`; this.eye.style.opacity = v.z > 1 ? '0' : ''; }
    for (const d of this.due) { v.copy(d.at).project(cam); if (v.z > 1) continue; const e = this.nums[this.n++ % this.nums.length]!, side = this.n % 2 ? 1 : -1; e.textContent = d.text; e.className = 'num'; e.style.left = `${Math.min(innerWidth - 40, Math.max(20, (v.x * 0.5 + 0.5) * innerWidth + side * (10 + (this.n * 7) % 16))).toFixed(0)}px`; e.style.top = `${Math.max(110, (0.5 - v.y * 0.5) * innerHeight - 18 - (this.n * 11) % 20).toFixed(0)}px`; e.style.setProperty('--x', `${side * (14 + (this.n * 5) % 14)}px`); void e.offsetWidth; e.className = `num on ${d.kind}`; } this.due.length = 0;
  }
}
