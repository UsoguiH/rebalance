import { EDGES, ITEMS, type ItemId, type Kit } from '../combat/kit';
import type { WeaponName } from '../combat/moves';
import { icon, pips } from './icons';

interface Slot { from: number; to: number; id: string; icons: string[]; weapon?: WeaponName; item?: ItemId }
/** Clockwise from the top, in degrees. The two at the top belong together, as do those at the right. */
const SLOTS: Slot[] = [
  { from: -31, to: 31, id: 'pole', icons: ['sweep', 'pole'], weapon: 'pole' }, { from: 34, to: 89, id: 'blade', icons: ['blade'], weapon: 'blade' }, { from: 91, to: 148, id: 'flash', icons: ['flash'], item: 'flash' }, { from: 151, to: 209, id: 'empty', icons: ['empty'] }, { from: 212, to: 269, id: 'stone', icons: ['stone'], item: 'stone' }, { from: 271, to: 326, id: 'tonic', icons: ['cross'], item: 'tonic' },
];
const TELL: Record<string, { name: string; hit: number; tear: number; gold: string; arts: [string, string][] }> = {
  pole: { name: 'Salvage pole', hit: 35, tear: 30, gold: 'Long reach', arts: [['sweep', 'Triple sweep'], ['slam', 'Hook slam'], ['thrust', 'Reel in']] }, blade: { name: 'Pry-blade', hit: 22, tear: 23, gold: 'Quick hands', arts: [['blade', 'Three cuts'], ['slam', 'Pry open'], ['thrust', 'Thrust']] },
};
const pt = (r: number, a: number) => { const q = (a * Math.PI) / 180; return `${(Math.sin(q) * r).toFixed(1)} ${(-Math.cos(q) * r).toFixed(1)}`; }, seg = (a: number, b: number, r0 = 63, r1 = 98) => `M${pt(r1, a)}A${r1} ${r1} 0 0 1 ${pt(r1, b)}L${pt(r0, b)}A${r0} ${r0} 0 0 0 ${pt(r0, a)}Z`;
/** The stone ring she chooses from. Held open with the weapon button, turned with the same thumb; time nearly stands still. */
export class Wheel {
  open = false; private box = document.getElementById('wheel')!; private at = 0; private kit: Kit | null = null; private hand: () => WeaponName = () => 'pole'; private get weapon() { return this.hand(); } onPick: (s: { weapon?: WeaponName; item?: ItemId }) => void = () => {}; onTick: () => void = () => {}; onSharpen: () => void = () => {}; can: () => boolean = () => false; onSwap: () => void = () => {}; onOpen: (on: boolean) => void = () => {};
  private timer = 0; private sx = 0; private sy = 0; private moved = false; private id = -1;
  constructor() {
    const svg = this.box.querySelector('svg')!; svg.innerHTML = `<defs><pattern id="slate" width="150" height="150" patternUnits="userSpaceOnUse"><rect width="150" height="150" fill="#38332f"/><image width="150" height="150"/></pattern><pattern id="pale" width="150" height="150" patternUnits="userSpaceOnUse"><rect width="150" height="150" fill="#877d70"/><image width="150" height="150"/></pattern></defs>` + SLOTS.map((s, i) => { const parts = s.icons.length > 1 ? [[s.from, -0.6], [0.6, s.to]] : [[s.from, s.to]]; return `<g data-i="${i}">${parts.map(([a, b]) => `<path d="${seg(a!, b!)}"/>`).join('')}${s.icons.map((n, k) => { const a = s.icons.length > 1 ? (k ? 15 : -15) : (s.from + s.to) / 2, [x, y] = pt(80.5, a).split(' ').map(Number); return icon(n).replace('<svg', `<svg x="${x! - 9}" y="${y! - 9}" width="18" height="18"`); }).join('')}<text x="${pt(109, (s.from + s.to) / 2).split(' ')[0]}" y="${Number(pt(109, (s.from + s.to) / 2).split(' ')[1]) + 4}"></text></g>`; }).join('') + '<path id="wheel-hand" d="M-14 -57Q0 -61 14 -57L4 -58 0 -63-4 -58Z"/>';
    svg.querySelectorAll('image').forEach((m) => m.setAttribute('href', getComputedStyle(document.documentElement).getPropertyValue('--stone').slice(4, -1).replace(/^"|"$/g, '')));
    svg.querySelectorAll<SVGGElement>('g[data-i]').forEach((g) => { g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.turn(+g.dataset.i!); }); g.addEventListener('click', () => { this.turn(+g.dataset.i!); this.done(); }); }); this.box.addEventListener('click', (e) => { if (e.target === this.box) this.shut(); }); document.getElementById('wheel-craft')!.addEventListener('click', () => { this.shut(); this.onSharpen(); });
    // A tap changes weapon, as it always did. Held, it brings up the ring, and where the thumb goes is what she takes.
    const b = document.getElementById('t-swap')!; b.addEventListener('pointerdown', (e) => { this.id = e.pointerId; this.sx = e.clientX; this.sy = e.clientY; this.moved = false; try { b.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } clearTimeout(this.timer); this.timer = window.setTimeout(() => this.show(), 190); });
    b.addEventListener('pointermove', (e) => { if (e.pointerId === this.id && this.open) this.aim(e.clientX - this.sx, e.clientY - this.sy); }); const up = (e: PointerEvent) => { if (e.pointerId !== this.id) return; this.id = -1; clearTimeout(this.timer); if (this.open) { if (this.moved) this.done(); } else if (e.type === 'pointerup') this.onSwap(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('click', (e) => { if (e.detail === 0) this.onSwap(); });
  }
  /** The same with a key: down, and up again. */
  press() { clearTimeout(this.timer); this.moved = false; this.sx = this.sy = 0; this.timer = window.setTimeout(() => this.show(), 190); }
  release() { clearTimeout(this.timer); if (this.open) this.done(); else this.onSwap(); }
  /** The mouse, while a key holds it open. */
  nudge(x: number, y: number) { if (!this.open) return; this.sx = Math.max(-60, Math.min(60, this.sx + x)); this.sy = Math.max(-60, Math.min(60, this.sy + y)); this.aim(this.sx, this.sy); }
  private aim(x: number, y: number) { if (Math.hypot(x, y) < 26) return; this.moved = true; const a = (Math.atan2(x, -y) * 180) / Math.PI; const i = SLOTS.findIndex((s) => { const q = a < s.from - 1.6 ? a + 360 : a; return q >= s.from - 1.6 && q <= s.to + 1.6; }); if (i >= 0) this.turn(i); }
  set(kit: Kit, hand: () => WeaponName) { this.kit = kit; this.hand = hand; }
  show() { if (this.open || !this.can() || !this.kit) return; this.open = true; this.at = -1; this.turn(this.weapon === 'pole' ? 0 : 1, true); this.box.classList.add('on'); this.box.inert = false; document.body.classList.add('choosing'); this.onOpen(true); }
  shut() { if (!this.open) return; this.open = false; this.box.classList.remove('on'); this.box.inert = true; document.body.classList.remove('choosing'); this.onOpen(false); }
  private done() { const s = SLOTS[this.at]; this.shut(); if (s && (s.weapon || s.item)) this.onPick(s); }
  step(d: number) { this.turn((this.at + d + SLOTS.length) % SLOTS.length); }
  private turn(i: number, quiet = false) {
    if (i === this.at || !this.kit) return; this.at = i; if (!quiet) this.onTick(); const s = SLOTS[i]!, K = this.kit, el = (n: string) => document.getElementById(n)!; this.box.querySelectorAll<SVGGElement>('g[data-i]').forEach((g, k) => { g.classList.toggle('on', k === i); const q = SLOTS[k]!; g.querySelector('text')!.textContent = q.item && q.item !== 'stone' ? String(K.count(q.item)) : ''; g.classList.toggle('none', !!q.item && K.count(q.item) <= 0); });
    el('wheel-hand').setAttribute('transform', `rotate(${(s.from + s.to) / 2})`); const t = s.weapon ? TELL[s.weapon]! : null, edge = s.weapon ? K.edge[s.weapon] : 0, n = Math.ceil(edge * 4 - 0.02); el('wheel-icon').innerHTML = icon(s.weapon ?? s.icons[0]!); el('wheel-name').textContent = t ? t.name : s.item ? ITEMS[s.item].name : 'Empty';
    el('wheel-pips').innerHTML = t ? pips(n) : ''; el('wheel-gold').textContent = t ? (edge < EDGES[1].from ? 'The edge is dull' : t.gold) : s.item ? (s.item === 'stone' ? 'Never runs out' : `${K.count(s.item)} on her belt`) : ''; el('wheel-stats').innerHTML = t ? `${stat('hit')}<b>${t.hit}</b>${stat('tear')}<b>${t.tear}</b>` : ''; el('wheel-arts').innerHTML = t ? t.arts.map(([q], k) => `<span class="${k ? '' : 'on'}"><svg viewBox="-24 -30 48 54"><path d="M0-30V-21M0-21 21 0 0 21-21 0Z"/></svg>${icon(q)}</span>`).join('') : ''; el('wheel-tell').textContent = t ? t.arts[0]![1] : s.item ? ITEMS[s.item].tell : 'Room for one more';
    const dull = K.edge[this.weapon] < 0.985; this.box.classList.toggle('keen', !dull); el('wheel-cost').textContent = `${Math.round(K.edge[this.weapon] * 100)}/100`;
  }
}
const stat = (k: 'hit' | 'tear') => `<svg viewBox="0 0 24 24" fill="currentColor">${k === 'hit' ? '<path d="M12 2l2 7 5-4-3 6 6 1-6 2 3 5-5-3-2 6-2-6-5 3 3-5-6-2 6-1-3-6 5 4Z"/>' : '<path d="M4 3h7l-2 6 4 3-3 9C5 18 3 14 3 9Zm9 0h7l1 6c0 5-2 9-8 12l3-9-4-3Z"/>'}</svg>`;
