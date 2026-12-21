/** Loading line, control hint and frame readout. Printed straight over the picture, no panels. */
export class Overlay {
  private hint = document.getElementById('hint')!;
  private stats = document.getElementById('stats')!;
  private load = document.getElementById('load')!;
  private bar = document.getElementById('bar')!;
  private label = document.getElementById('label')!;
  private title = document.getElementById('shot')!;
  private timer = 0;
  showStats = false;

  async progress(label: string, t: number) {
    this.label.textContent = label;
    this.bar.style.transform = `scaleX(${t})`;
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
  }
  ready() { this.load.classList.add('gone'); this.wake(); }
  fail(message: string) { this.label.textContent = message; this.load.classList.add('failed'); }
  /** The hint shows on input and leaves after four quiet seconds. */
  wake() { this.hint.classList.add('on'); clearTimeout(this.timer); this.timer = window.setTimeout(() => this.hint.classList.remove('on'), 4000); }
  announce(text: string) { this.title.textContent = text; this.title.classList.remove('on'); void this.title.offsetWidth; this.title.classList.add('on'); }
  readout(text: string) { this.stats.textContent = this.showStats ? text : ''; }
  hide() { document.body.classList.add('bare'); }
}
