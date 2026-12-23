/** Handling noises of the chart and the haze, all made here. The street makes its own. */
export class Cues {
  private ctx: AudioContext | null = null; private out!: GainNode; private hiss!: AudioBuffer; private level = 0.8;
  /** Has to be called from inside a tap or key press. */
  wake() {
    if (this.ctx) { if (!document.hidden) void this.ctx.resume().catch(() => {}); return; }
    try { this.ctx = new AudioContext({ latencyHint: 'interactive' }); } catch { return; } const c = this.ctx; void c.resume().catch(() => {});
    this.out = c.createGain(); this.volume = this.level; const stop = c.createDynamicsCompressor(); stop.threshold.value = -9; stop.ratio.value = 8; stop.attack.value = 0.003; this.out.connect(stop).connect(c.destination);
    this.hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.hiss.getChannelData(0); let s = 9; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; }
    document.addEventListener('visibilitychange', () => void (document.hidden ? c.suspend() : c.resume()).catch(() => {}));
  }
  set volume(v: number) { this.level = v; if (this.ctx) this.out.gain.setTargetAtTime(Math.min(1.2, 1.25 * v ** 1.6), this.ctx.currentTime, 0.05); }
  get state() { return this.ctx?.state ?? 'waiting'; }
  private noise(at: number, len: number, type: BiquadFilterType, f0: number, f1: number, q: number, g: number, attack = 0.004) { const c = this.ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), t = c.currentTime + at; s.buffer = this.hiss; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + attack); a.gain.exponentialRampToValueAtTime(0.0005, t + len); s.connect(f).connect(a).connect(this.out); s.start(t, Math.random() * 1.5); s.stop(t + len + 0.05); }
  private ring(at: number, fs: number[], len: number, g: number, drop = 1) { const c = this.ctx!, t = c.currentTime + at; fs.forEach((f, i) => { const o = c.createOscillator(), a = c.createGain(), l = len / (1 + i * 0.45); o.frequency.setValueAtTime(f, t); if (drop !== 1) o.frequency.exponentialRampToValueAtTime(f * drop, t + l); a.gain.setValueAtTime(g / (1 + i * 0.6), t); a.gain.exponentialRampToValueAtTime(0.0004, t + l); o.connect(a).connect(this.out); o.start(t); o.stop(t + l + 0.02); }); }
  /** Wax on paper, knuckle on board. */
  knock() { if (!this.ctx) return; this.ring(0, [168, 251], 0.09, 0.22, 0.7); this.noise(0, 0.05, 'bandpass', 1400, 600, 1.1, 0.30); }
  paper(g = 1) { if (!this.ctx) return; for (let i = 0; i < 7; i++) this.noise(i * 0.036 + Math.random() * 0.03, 0.05 + Math.random() * 0.06, 'bandpass', 2400 + Math.random() * 3200, 1500, 0.9, (0.08 + Math.random() * 0.16) * g, 0.012); this.ring(0.24, [96], 0.12, 0.2 * g, 0.7); }
  scratch() { if (!this.ctx) return; for (let i = 0; i < 9; i++) this.noise(i * 0.05, 0.05, 'bandpass', 3000 + 900 * Math.sin(i * 2), 2600, 2.2, 0.10, 0.015); }
  /** Little stones pressed into mortar, one after another, and patted flat. */
  stones() { if (!this.ctx) return; for (let i = 0; i < 26; i++) { const t = i * 0.046 + Math.random() * 0.03, f = 1500 + Math.random() * 1700; this.ring(t, [f, f * 1.52], 0.035 + Math.random() * 0.03, 0.05 + Math.random() * 0.07, 0.96); this.noise(t, 0.025, 'bandpass', f * 1.4, f, 1.4, 0.10); } this.ring(1.36, [132, 201], 0.14, 0.26, 0.7); this.noise(1.36, 0.10, 'lowpass', 900, 300, 0.8, 0.30); }
  /** Wind off the water: it swells, holds and passes, with canvas slapping in it. */
  gust(rise: number, hold: number, fall: number) { if (!this.ctx) return; const all = rise + hold + fall; this.noise(0, all, 'bandpass', 210, 330, 0.7, 0.85, rise * 0.9); this.noise(rise * 0.2, all * 0.9, 'bandpass', 520, 940, 1.4, 0.34, rise * 0.8); this.noise(rise * 0.5, all * 0.6, 'bandpass', 1500, 2300, 3.5, 0.10, rise * 0.7); for (const at of [0.35, 0.52, 0.95, 1.5]) this.noise(rise * at, 0.13, 'lowpass', 900, 240, 0.8, 0.42, 0.012); }
}
