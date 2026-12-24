import { Vector3, type PerspectiveCamera } from 'three';
import { ITEMS, ORDER, type Kit } from '../combat/kit';
import type { WeaponName } from '../combat/moves';
import type { Foe } from '../enemies/foe';
import { icon } from './icons';
import { FULL, Vital } from './vital';

export type Hit = 'hit' | 'heavy' | 'weak' | 'hard' | 'heal';
export interface State { health: number; sore: number; kit: Kit; weapon: WeaponName; foe: number; fighting: boolean; over: Vector3; lock: Vector3 | null }
/** Something worth walking to: a body, or a thing on the ground. */
export interface Worth { at: Vector3; id: string; body: boolean }
const el = (id: string) => document.getElementById(id)!, make = (cls: string, html = '') => { const e = document.createElement('i'); e.className = cls; e.innerHTML = html; document.body.append(e); return e; };
const ALERT = '<svg class="shield" viewBox="0 0 44 32"><path d="M22 31 13 21 8 20 1 5l11 3 4-6h12l4 6 11-3-7 15-5 1Z"/><path class="bang" d="M20 7h4l-1 10h-2Zm.300 12.500h3.400v3.400h-3.400Z"/></svg><svg class="spike" viewBox="-24 -24 48 48"><path class="ray" d="M0-23 4.500-13 13-19 12-9 23-8 15 0 23 8 12 9 13 19 4.500 13 0 23-4.500 13-13 19-12 9-23 8-15 0-23-8-12-9-13-19-4.500-13Z"/><path class="gem" d="M0-11 11 0 0 11-11 0Z"/><path class="bang" d="M-1.800-6.500h3.600L.900 2h-1.800ZM-1.600 3.500h3.200v3.200h-3.200Z"/></svg><svg class="turn" viewBox="0 0 10 16"><path d="M8 2 3 8l5 6"/></svg>';
/** What a hunter sees: her own state in one corner, the name of what she hunts, where the others are, what every blow did, and what is worth going back for. */
export class FightHud {
  readonly vital = new Vital(); private foe = el('foe'); private name = el('foe-name'); private bar = el('foe-bar'); private lag = el('foe-lag'); private eye = el('lock'); private white = el('flash'); private seen = ''; private v = new Vector3(); private w = new Vector3();
  private nums = Array.from({ length: 12 }, () => make('num')); private n = 0; private due: { at: Vector3; text: string; kind: Hit }[] = [];
  private kills = Array.from({ length: 3 }, () => ({ e: make('kill'), at: new Vector3(), t: 9 })); private k = 0; private signs = Array.from({ length: 5 }, () => ({ e: make('worth', '<svg class="gem" viewBox="-16 -16 32 32"><path class="face" d="M0-14 14 0 0 14-14 0Z"/><path class="rim" d="M0-14 14 0 0 14-14 0Z"/></svg><u></u><s></s>'), id: '' })); private far = make('far', '<b></b><svg viewBox="0 0 14 18"><path d="M7 1 13 17 7 13 1 17Z"/></svg>');
  hurt() { this.vital.flash = 1; const b = document.body; b.classList.remove('struck'); void b.offsetWidth; b.classList.add('struck'); }
  flash() { this.white.classList.remove('on'); void this.white.offsetWidth; this.white.classList.add('on'); }
  /** What a blow took, thrown up from where it landed. */
  number(at: Vector3, n: number, kind: Hit) { if (n > 0) this.due.push({ at: at.clone(), text: kind === 'heal' ? `+${Math.round((n / 100) * FULL)}` : `${Math.max(1, Math.round(n))}`, kind }); }
  /** What its parts are worth, at the spot where it fell. */
  kill(at: Vector3, marks: number, name: string) { const q = this.kills[this.k++ % this.kills.length]!; q.at.copy(at); q.at.y += 0.5; q.t = 0; q.e.innerHTML = `<b>+${marks}</b> `; q.e.append(`${name} Kill`); }
  /** Whose name to show, or nobody's. */
  fighting(name: string | null) { if (name === this.whom) return; this.whom = name; if (name) { this.lag.dataset.v = '1'; this.name.textContent = name; this.foe.classList.add('on'); } else this.end(); }
  private whom: string | null = null;
  private marks = Array.from({ length: 3 }, () => { const e = make('other', ALERT), k = document.createElement('b'); e.append(k); return { e, k, was: '' }; });
  /** The others: a red shield over each, or, for one she cannot see, a spiked one at the edge of the glass, brighter before it strikes. */
  rest(foes: Foe[], main: Foe | null, cam: PerspectiveCamera) {
    let n = 0; const v = this.v, side = [0, 0]; for (const f of foes) {
      if (f === main && !f.striking) continue; if (!f.hunting || n > 2) continue; f.crown(v); const c = this.w.copy(v).applyMatrix4(cam.matrixWorldInverse); v.project(cam); const out = c.z > -0.1 || Math.abs(v.x) > 0.98; if (f === main && !out) continue; const m = this.marks[n++]!, right = c.x > 0;
      const cls = `other on${out ? (right ? ' edge right' : ' edge') : ''}${f.striking ? ' hot' : ''}${f.health < f.full ? ' cut' : ''}`; if (m.was !== cls) { m.was = cls; m.e.className = cls; }
      m.e.style.transform = out ? `translate(${right ? innerWidth - 62 : 12}px, ${(innerHeight * 0.40 + side[+right]!++ * 46).toFixed(0)}px)` : `translate(${((v.x * 0.5 + 0.5) * innerWidth - 22).toFixed(1)}px, ${Math.max(this.top, (0.5 - v.y * 0.5) * innerHeight - 24).toFixed(1)}px)`; m.k.style.transform = `scaleX(${(f.health / f.full).toFixed(3)})`;
    } for (; n < 3; n++) { const m = this.marks[n]!; if (m.was) { m.was = ''; m.e.className = 'other'; } }
  }
  /** Nothing of the world's is drawn over her own bars. */
  private get top() { return innerWidth < 640 ? 176 : 96; }
  /** White stones on a thread over what is worth going back for, and an arrow for the way on. */
  worth(list: Worth[], way: Vector3 | null, her: Vector3, cam: PerspectiveCamera) {
    const v = this.v, w = this.w; this.signs.forEach((s, i) => {
      const q = list[i]; let on = !!q; if (q) { w.copy(q.at).project(cam); v.copy(q.at).setY(q.at.y + (q.body ? 1.7 : 0.62)).project(cam); on = w.z < 1 && Math.abs(w.x) < 1.04 && v.z < 1; if (on) { const x = (w.x * 0.5 + 0.5) * innerWidth, y1 = (0.5 - w.y * 0.5) * innerHeight, y0 = Math.max(this.top + 18, (0.5 - v.y * 0.5) * innerHeight), id = q.body ? 'dot' : q.id; s.e.style.transform = `translate(${x.toFixed(1)}px, ${y0.toFixed(1)}px)`; (s.e.children[1] as HTMLElement).style.transform = `scaleY(${Math.max(0, y1 - y0 - 15).toFixed(1)})`; if (s.id !== id) { s.id = id; s.e.lastElementChild!.innerHTML = q.body ? '' : icon(id); s.e.classList.toggle('body', q.body); } } }
      s.e.classList.toggle('on', on);
    });
    let on = !!way; if (way) { v.copy(way).setY(way.y + 1.2).project(cam); on = v.z < 1 && Math.abs(v.x) < 0.86 && Math.abs(v.y) < 0.9; if (on) { this.far.style.transform = `translate(${((v.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${Math.max(this.top + 20, (0.5 - v.y * 0.5) * innerHeight).toFixed(1)}px)`; const m = String(Math.round(Math.hypot(way.x - her.x, way.z - her.z))); const b = this.far.firstElementChild!; if (b.textContent !== m) b.textContent = m; } } this.far.classList.toggle('on', on);
  }
  end() { this.whom = null; this.foe.classList.remove('on'); }
  on(yes: boolean) { document.body.classList.toggle('hall', yes); if (!yes) { this.end(); this.eye.classList.remove('on'); this.due.length = 0; for (const m of this.marks) { m.was = ''; m.e.className = 'other'; } for (const e of this.nums) e.className = 'num'; for (const q of this.kills) { q.t = 9; q.e.className = 'kill'; } for (const s of this.signs) s.e.classList.remove('on'); this.far.classList.remove('on'); } }

  update(dt: number, s: State, cam: PerspectiveCamera) {
    const V = this.vital; V.health = s.health; V.sore = s.sore; V.kit = s.kit; V.weapon = s.weapon; V.update(dt);
    const K = s.kit, id = K.item, t = K.belt.tonic, count = K.count(id), key = `${id}${count}/${t}`; if (key !== this.seen) { this.seen = key; const other = ORDER[(ORDER.indexOf(id) + 1) % ORDER.length]!; el('p-icon').innerHTML = icon(id); for (const q of ['p-prev', 'p-next']) el(q).querySelector('span')!.innerHTML = icon(other); el('p-count').textContent = count === Infinity ? '' : String(count); el('p-use').classList.toggle('none', count <= 0); el('p-use').setAttribute('aria-label', `Use ${ITEMS[id].name}`); el('p-heal').classList.toggle('none', t <= 0); el('p-tonic').innerHTML = `${t}<small>/${ITEMS.tonic.most}</small>`; }
    this.bar.style.transform = `scaleX(${s.foe.toFixed(4)})`; const lag = Number(this.lag.dataset.v ?? 1), to = s.foe > lag ? s.foe : lag + (s.foe - lag) * (1 - Math.exp(-dt * 3)); this.lag.dataset.v = String(to); this.lag.style.transform = `scaleX(${to.toFixed(4)})`;
    // Over its head, but never off the glass, under a thumb or across her own bars.
    const v = this.v.copy(s.over).project(cam), away = v.z > 1, half = Math.min(100, innerWidth * 0.26), px = away ? innerWidth / 2 : Math.min(innerWidth - half - 12, Math.max(half + 12, (v.x * 0.5 + 0.5) * innerWidth)), py = away ? this.top : Math.min(innerHeight * 0.5, Math.max(this.top, (0.5 - v.y * 0.5) * innerHeight));
    this.foe.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translateX(-50%)`;
    this.eye.classList.toggle('on', !!s.lock); if (s.lock) { v.copy(s.lock).project(cam); this.eye.style.transform = `translate(${((v.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((0.5 - v.y * 0.5) * innerHeight).toFixed(1)}px)`; this.eye.style.opacity = v.z > 1 ? '0' : ''; }
    for (const q of this.kills) { if (q.t >= 3) continue; q.t += dt; v.copy(q.at).project(cam); const on = q.t < 3 && v.z < 1; q.e.className = on ? 'kill on' : 'kill'; if (on) { q.e.style.transform = `translate(${Math.min(innerWidth - 150, Math.max(12, (v.x * 0.5 + 0.5) * innerWidth + 14)).toFixed(1)}px, ${Math.max(this.top + 40, (0.5 - v.y * 0.5) * innerHeight).toFixed(1)}px)`; q.e.style.opacity = String(Math.min(1, q.t * 6, (3 - q.t) * 2)); } }
    for (const d of this.due) { v.copy(d.at).project(cam); if (v.z > 1) continue; const e = this.nums[this.n++ % this.nums.length]!, side = this.n % 2 ? 1 : -1; e.textContent = d.text; e.className = 'num'; e.style.left = `${Math.min(innerWidth - 40, Math.max(20, (v.x * 0.5 + 0.5) * innerWidth + side * (10 + (this.n * 7) % 16))).toFixed(0)}px`; e.style.top = `${Math.max(110, (0.5 - v.y * 0.5) * innerHeight - 18 - (this.n * 11) % 20).toFixed(0)}px`; e.style.setProperty('--x', `${side * (14 + (this.n * 5) % 14)}px`); void e.offsetWidth; e.className = `num on ${d.kind}`; } this.due.length = 0;
  }
}
