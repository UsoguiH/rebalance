import { icon } from './icons';

export interface Row { id: string; name: string; count: number; kg: number; marks: number; broken?: boolean; /** She has never brought one home. */ fresh?: boolean }
/** How rare a thing is, by what it fetches: 0 plain, 1 green, 2 blue, 3 purple. */
export const ITEM_RANK = (marks: number) => (marks >= 40 ? 3 : marks >= 24 ? 2 : marks >= 11 ? 1 : 0);
/** Stone tiles with one of them chosen, and under them its name. The first tap chooses, a second one acts. */
export class Grid {
  at = 0; private rows: Row[] = []; onPick: () => void = () => {};
  constructor(private list: HTMLElement, private name: HTMLElement, private note: HTMLElement, private act: () => void) {}
  fill(rows: Row[], anew = false) {
    this.rows = rows; this.at = anew ? 0 : Math.max(0, Math.min(this.at, rows.length - 1));
    this.list.replaceChildren(...rows.map((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = `tile r${ITEM_RANK(r.marks)}${r.broken ? ' broken' : ''}`; b.setAttribute('aria-label', `${r.name}, ${r.count}`); b.innerHTML = `${icon(r.id)}<i>${r.count}</i>${r.fresh ? '<svg class="new" viewBox="0 0 20 18"><path d="M1 1h7l2 2 2-2h7v6l-9 6-9-6Z"/><path d="M1 10l9 6 9-6" fill="none" stroke-width="2"/></svg>' : ''}`; b.addEventListener('click', () => { if (i === this.at && this.list.dataset.twice !== undefined) this.act(); else { this.pick(i); this.onPick(); } }); return b; })); this.pick(this.at);
  }
  step(d: number) { if (!this.rows.length) return; this.pick((this.at + d + this.rows.length) % this.rows.length); this.onPick(); }
  private pick(i: number) { this.at = i; const r = this.rows[i]; [...this.list.children].forEach((e, k) => e.classList.toggle('on', k === i)); (this.list.children[i] as HTMLElement | undefined)?.scrollIntoView?.({ block: 'nearest' }); this.name.textContent = r ? (r.broken ? `Broken ${r.name}` : r.name) : 'Nothing here'; this.note.textContent = r ? `${r.kg} kg   ${r.marks} marks` : ''; }
}
