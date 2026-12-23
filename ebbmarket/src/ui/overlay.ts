/** Loading line, control hint, short words across the picture and the frame readout. */
export class Overlay {
  private hint = document.getElementById('hint')!;
  private stats = document.getElementById('stats')!;
  private load = document.getElementById('load')!;
  private bar = document.getElementById('bar')!;
  private label = document.getElementById('label')!;
  private title = document.getElementById('shot')!;
  private cargo = document.getElementById('cargo')!;
  private kilos = document.getElementById('kilos')!;
  private word = document.getElementById('burden')!;
  private sheet = document.getElementById('settings')!;
  private timer = 0;
  private carryTimer = 0;
  private shown = '';
  showStats = false;

  /** Told as well, when a page in front of the game shows the progress its own way. */
  also: (label: string, t: number) => void = () => {};
  onSheet: (on: boolean) => void = () => {};

  async progress(label: string, t: number) {
    this.also(label, t);
    this.label.textContent = label;
    this.bar.style.transform = `scaleX(${t})`;
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
  }
  ready() { this.load.classList.add('gone'); this.wake(); }
  fail(message: string) { this.label.textContent = message; this.load.classList.add('failed'); }
  /** The hint shows on input and leaves after four quiet seconds. */
  wake() { this.hint.classList.add('on'); clearTimeout(this.timer); this.timer = window.setTimeout(() => this.hint.classList.remove('on'), 4000); }
  announce(text: string) { this.title.textContent = text; this.title.classList.remove('on'); void this.title.offsetWidth; this.title.classList.add('on'); }
  /** Printed at the lower right when it changes, then gone after four quiet seconds. */
  carry(load: number, show = false) {
    const kg = `${Math.round(load * 38)}`, word = load < 0.12 ? 'Unladen' : load < 0.45 ? 'Light' : load < 0.72 ? 'Laden' : 'Heavy';
    if (kg !== this.shown) { this.shown = kg; this.kilos.textContent = kg; this.word.textContent = word; this.cargo.classList.toggle('heavy', load >= 0.72); show = true; }
    if (show) { this.cargo.classList.add('on'); clearTimeout(this.carryTimer); this.carryTimer = window.setTimeout(() => this.cargo.classList.remove('on'), 4000); }
  }
  /** The whole HUD steps aside for the opening shot. */
  aside(on: boolean) { document.body.classList.toggle('aside', on); if (!on) { this.wake(); this.carry(Number(this.shown) / 38, true); } }
  hints(text: [string, string][]) { this.hint.replaceChildren(...text.flatMap(([k, v]) => { const pair = document.createElement('span'), b = document.createElement('b'); b.textContent = k; pair.append(b, ` ${v}`); return [pair, ' ']; })); }

  get settingsOpen() { return this.sheet.classList.contains('on'); }
  toggleSettings(on = !this.settingsOpen) {
    this.sheet.classList.toggle('on', on); document.body.classList.toggle('sheet', on); this.sheet.inert = !on;
    if (on) this.sheet.querySelector('input')?.focus(); else (document.activeElement as HTMLElement | null)?.blur(); this.onSheet(on);
  }
  slider(id: string, value: number, change: (v: number) => void) {
    const el = document.getElementById(id) as HTMLInputElement, out = el.nextElementSibling as HTMLElement, show = () => { out.textContent = `${Math.round(+el.value * 100)}`; el.style.setProperty('--at', `${((+el.value - +el.min) / (+el.max - +el.min)) * 100}%`); change(+el.value); };
    el.value = String(value); el.addEventListener('input', show); show();
  }
  rename(id: string, text: string) { const e = document.getElementById(id)!; (e.querySelector('span') ?? e).textContent = text; }
  readout(text: string) { this.stats.textContent = this.showStats ? text : ''; }
  hide() { document.body.classList.add('bare'); }
}
