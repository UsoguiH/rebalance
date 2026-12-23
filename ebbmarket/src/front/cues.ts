import loopUrl from './art/loop.mp3?url';

/** Music and handling noises of the menu, the chart and the tide. All made here except the loop, which tools/intro/score.py wrote. */
export class Cues {
  private ctx: AudioContext | null = null; private out!: GainNode; private bed!: GainNode; private tune: AudioBufferSourceNode | null = null; private began = 0; private buffer: Promise<AudioBuffer> | null = null; private hiss!: AudioBuffer; private level = 0.8; private want = false;
  readonly beat = 60 / 86; readonly length = 32 * (60 / 86);
  /** Has to be called from inside a tap or key press. */
  wake() {
    if (this.ctx) { if (!document.hidden) void this.ctx.resume().catch(() => {}); return; }
    try { this.ctx = new AudioContext({ latencyHint: 'interactive' }); } catch { return; } const c = this.ctx; void c.resume().catch(() => {});
    this.out = c.createGain(); this.volume = this.level; const stop = c.createDynamicsCompressor(); stop.threshold.value = -9; stop.ratio.value = 8; stop.attack.value = 0.003; this.out.connect(stop).connect(c.destination); this.bed = c.createGain(); this.bed.gain.value = 0; this.bed.connect(this.out);
    this.hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.hiss.getChannelData(0); let s = 9; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; }
    document.addEventListener('visibilitychange', () => void (document.hidden ? c.suspend() : c.resume()).catch(() => {}));
    this.buffer = fetch(loopUrl).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)); this.buffer.catch(() => {});
  }
  set volume(v: number) { this.level = v; if (this.ctx) this.out.gain.setTargetAtTime(Math.min(1.2, 1.25 * v ** 1.6), this.ctx.currentTime, 0.05); }
  get state() { return this.ctx?.state ?? 'waiting'; }
  /** The loop, in or out. The file carries a quarter second of itself at both ends, so the seam is never heard. */
  async music(on: boolean, over = 0.5) {
    this.want = on; const c = this.ctx; if (!c) return; if (on && !this.tune) { let b: AudioBuffer; try { b = await this.buffer!; } catch { return; } if (!this.want || this.tune) return; const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.25; s.loopEnd = 0.25 + this.length; s.connect(this.bed); s.start(0, 0.25); this.tune = s; this.began = c.currentTime; }
    this.bed.gain.cancelScheduledValues(c.currentTime); this.bed.gain.setTargetAtTime(on ? 0.8 : 0, c.currentTime, over / 3); if (!on && this.tune) { const t = this.tune; this.tune = null; t.stop(c.currentTime + over * 2.2); }
  }
  /** Seconds since the loop began, for anything that moves with it; negative when it is silent. */
  get clock() { return this.ctx && this.tune ? this.ctx.currentTime - this.began : -1; }
  private noise(at: number, len: number, type: BiquadFilterType, f0: number, f1: number, q: number, g: number, attack = 0.004) { const c = this.ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(), t = c.currentTime + at; s.buffer = this.hiss; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + attack); a.gain.exponentialRampToValueAtTime(0.0005, t + len); s.connect(f).connect(a).connect(this.out); s.start(t, Math.random() * 1.5); s.stop(t + len + 0.05); }
  private ring(at: number, fs: number[], len: number, g: number, drop = 1) { const c = this.ctx!, t = c.currentTime + at; fs.forEach((f, i) => { const o = c.createOscillator(), a = c.createGain(), l = len / (1 + i * 0.45); o.frequency.setValueAtTime(f, t); if (drop !== 1) o.frequency.exponentialRampToValueAtTime(f * drop, t + l); a.gain.setValueAtTime(g / (1 + i * 0.6), t); a.gain.exponentialRampToValueAtTime(0.0004, t + l); o.connect(a).connect(this.out); o.start(t); o.stop(t + l + 0.02); }); }
  /** The lever falls into its notch. */
  clunk(force = 1) { if (!this.ctx) return; this.ring(0, [118, 71], 0.20, 0.55 * force, 0.5); this.noise(0, 0.10, 'bandpass', 1900, 500, 1.2, 0.8 * force); this.ring(0.004, [612, 1034, 1571, 2210], 0.16, 0.10 * force); for (let i = 0; i < 4; i++) this.noise(-0 + i * 0.026, 0.018, 'highpass', 3600, 2600, 0.7, 0.13 * force); }
  /** The bell that says an order was understood. */
  bell(g = 1) { if (!this.ctx) return; for (const at of [0, 0.17]) { this.ring(at, [1046, 2093 * 1.012, 2790, 4186 * 1.03, 5650], 1.15, 0.13 * g); this.noise(at, 0.02, 'highpass', 5000, 5000, 0.7, 0.20 * g); } }
  paper(g = 1) { if (!this.ctx) return; for (let i = 0; i < 7; i++) this.noise(i * 0.036 + Math.random() * 0.03, 0.05 + Math.random() * 0.06, 'bandpass', 2400 + Math.random() * 3200, 1500, 0.9, (0.08 + Math.random() * 0.16) * g, 0.012); this.ring(0.24, [96], 0.12, 0.2 * g, 0.7); }
  scratch() { if (!this.ctx) return; for (let i = 0; i < 9; i++) this.noise(i * 0.05, 0.05, 'bandpass', 3000 + 900 * Math.sin(i * 2), 2600, 2.2, 0.10, 0.015); }
  /** The sea comes up over everything, holds, and lets go. */
  tide(rise: number, hold: number, fall: number) { if (!this.ctx) return; this.noise(0, rise + hold, 'lowpass', 260, 2600, 0.8, 0.9, rise * 0.8); this.noise(rise * 0.5, 0.9 + hold, 'bandpass', 500, 160, 0.7, 0.8, 0.25); this.ring(rise * 0.75, [52, 78], 1.3 + hold, 0.6, 0.72); for (let i = 0; i < 12; i++) this.ring(rise * 0.5 + i * 0.085 + Math.random() * 0.05, [260 + Math.random() * 520], 0.08, 0.10, 2.1); this.noise(rise + hold, fall + 0.5, 'bandpass', 2400, 320, 0.6, 0.75, 0.06); for (let i = 0; i < 8; i++) this.ring(rise + hold + fall * 0.6 + i * 0.13, [700 + Math.random() * 900], 0.06, 0.05, 1.7); }
}
