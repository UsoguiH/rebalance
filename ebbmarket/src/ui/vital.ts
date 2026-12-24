import type { Kit } from '../combat/kit';
import type { WeaponName } from '../combat/moves';
import { icon, pips } from './icons';

const el = (id: string) => document.getElementById(id)!, clamp = (v: number) => Math.min(1, Math.max(0, v));
/** What the bar says for a whole bar of health. */
export const FULL = 400;
/** Health in four lengths at the corner of the screen, her breath under it while it is short, and the edge on what she holds. */
export class Vital {
  health = 1; sore = 0; kit: Kit | null = null; weapon: WeaponName = 'pole'; flash = 0; private shown = 1; private lag = 1; private T = 0; private was = ''; private edge = ''; private box = el('life'); private num = el('life-now'); private fill = el('life-fill'); private late = el('life-lag'); private back = el('life-sore'); private breath = el('breath');
  update(dt: number) {
    this.T += dt; this.shown += (this.health - this.shown) * (1 - Math.exp(-dt * 14)); this.lag = this.health > this.lag ? this.health : this.lag + (this.health - this.lag) * (1 - Math.exp(-dt * 3)); this.flash = Math.max(0, this.flash - dt * 2.4); const K = this.kit; if (!K) return;
    const f = this.flash; this.box.style.transform = f > 0 ? `translateX(${(Math.sin(this.T * 95) * 4 * f * f).toFixed(1)}px)` : '';
    const n = this.health <= 0 ? 0 : Math.max(1, Math.round(this.health * FULL)), key = [n, this.shown * 400, this.lag * 400, this.sore * 200, K.stamina * 2].map((q) => q | 0).join() + K.spent;
    if (key !== this.was) { this.was = key; this.num.textContent = String(n); this.fill.style.transform = `scaleX(${clamp(this.shown).toFixed(4)})`; this.late.style.transform = `scaleX(${clamp(this.lag).toFixed(4)})`; this.back.style.transform = `scaleX(${clamp(this.shown + this.sore).toFixed(4)})`; this.breath.style.transform = `scaleX(${(K.stamina / 100).toFixed(3)})`; this.box.classList.toggle('low', this.health < 0.3); this.box.classList.toggle('short', K.stamina < 99.5); this.box.classList.toggle('spent', K.spent); }
    const e = Math.ceil(K.edge[this.weapon] * 4 - 0.02), k = this.weapon + e; if (k !== this.edge) { this.edge = k; el('swap-icon').innerHTML = icon(this.weapon); el('swap-edge').innerHTML = pips(e); el('t-swap').classList.toggle('dull', e < 2); }
  }
}
