// Synthesized audio: underwater ambience, adaptive score, sound effects. No files.
export class Audio {
  constructor() { this.ctx = null; this.intensity = 0; this.boss = 0; this.under = true; this.vol = 0.8; this.musicVol = 0.6; }

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = this.vol;
    this.muffle = ctx.createBiquadFilter(); this.muffle.type = 'lowpass'; this.muffle.frequency.value = 1400; this.muffle.Q.value = 0.4;
    this.comp = ctx.createDynamicsCompressor(); this.comp.threshold.value = -16; this.comp.ratio.value = 4;
    this.muffle.connect(this.comp); this.comp.connect(this.master); this.master.connect(ctx.destination);
    this.sfx = ctx.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.muffle);
    this.ui = ctx.createGain(); this.ui.gain.value = 0.7; this.ui.connect(this.comp);
    this.music = ctx.createGain(); this.music.gain.value = this.musicVol * 0.5; this.music.connect(this.comp);
    // reverb (generated impulse)
    this.verb = ctx.createConvolver();
    const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    this.verb.buffer = ir;
    this.verbGain = ctx.createGain(); this.verbGain.gain.value = 0.35;
    this.sfx.connect(this.verb); this.music.connect(this.verb); this.verb.connect(this.verbGain); this.verbGain.connect(this.muffle);
    // noise buffer
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = nb.getChannelData(0); let last = 0;
    for (let i = 0; i < nd.length; i++) { const w = Math.random() * 2 - 1; nd[i] = w; }
    this.noiseBuf = nb;
    const bb = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const bd = bb.getChannelData(0);
    for (let i = 0; i < bd.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; bd[i] = last * 3.5; }
    this.brownBuf = bb;
    this.startAmbience();
    this.startMusic();
  }

  setVolume(v, m) {
    this.vol = v; this.musicVol = m;
    if (!this.ctx) return;
    this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
    this.music.gain.setTargetAtTime(m * 0.5, this.ctx.currentTime, 0.1);
  }

  setUnderwater(u) {
    if (!this.ctx || u === this.under) return;
    this.under = u;
    const t = this.ctx.currentTime;
    this.muffle.frequency.setTargetAtTime(u ? 1400 : 16000, t, 0.08);
    this.ambUnder.gain.setTargetAtTime(u ? 0.5 : 0.0, t, 0.1);
    this.ambAbove.gain.setTargetAtTime(u ? 0.0 : 0.35, t, 0.1);
  }

  startAmbience() {
    const ctx = this.ctx;
    const src = ctx.createBufferSource(); src.buffer = this.brownBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
    this.ambUnder = ctx.createGain(); this.ambUnder.gain.value = 0.5;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 140;
    lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    src.connect(f); f.connect(this.ambUnder); this.ambUnder.connect(this.comp); src.start();
    // surface: waves & wind
    const s2 = ctx.createBufferSource(); s2.buffer = this.noiseBuf; s2.loop = true;
    const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 700; f2.Q.value = 0.6;
    this.ambAbove = ctx.createGain(); this.ambAbove.gain.value = 0;
    const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.18; const lg2 = ctx.createGain(); lg2.gain.value = 0.15;
    lfo2.connect(lg2); lg2.connect(this.ambAbove.gain); lfo2.start();
    s2.connect(f2); f2.connect(this.ambAbove); this.ambAbove.connect(this.comp); s2.start();
  }

  // ---- generative score: slow minor pads, pulsing bass, drums when hunting
  startMusic() {
    const ctx = this.ctx;
    this.beat = 0;
    this.nextT = ctx.currentTime + 0.2;
    this.prog = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 63], [45, 52, 57, 60]];
    this.chord = 0;
  }
  mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  schedule() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const bpm = 84 + this.intensity * 18 + this.boss * 10;
    const step = 60 / bpm / 2;
    while (this.nextT < ctx.currentTime + 0.25) {
      const t = this.nextT, b = this.beat % 32;
      if (b === 0) { this.chord = (this.chord + 1) % this.prog.length; this.pad(t, this.prog[this.chord], step * 32); }
      const root = this.prog[this.chord][0] - 12;
      if (b % 4 === 0 || (this.intensity > 0.4 && b % 4 === 3)) this.bass(t, this.mtof(root), step * 1.5, 0.22 + this.intensity * 0.15);
      if (this.intensity > 0.25) {
        if (b % 8 === 0 || b % 8 === 5) this.drum(t, 55, 0.5 * this.intensity + 0.2 * this.boss);
        if (b % 8 === 4) this.snare(t, 0.12 * this.intensity + 0.1 * this.boss);
        if (this.intensity > 0.6 && b % 2 === 1) this.hat(t, 0.04);
      }
      if (this.boss > 0.5 && b % 16 === 8) this.brass(t, this.mtof(root + 12), step * 6);
      if (this.intensity < 0.3 && b % 16 === 10 && Math.random() < 0.5) this.bell(t, this.mtof(this.prog[this.chord][1 + ((Math.random() * 3) | 0)] + 12), 0.05);
      if (Math.random() < 0.004 && this.under) this.whale(t);
      this.beat++; this.nextT += step;
    }
  }

  pad(t, notes, dur) {
    const ctx = this.ctx;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 2); g.gain.linearRampToValueAtTime(0.0, t + dur + 1.5);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700 + this.intensity * 900; f.Q.value = 0.7;
    g.connect(f); f.connect(this.music);
    for (const n of notes) for (const d of [-7, 7]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = this.mtof(n); o.detune.value = d;
      o.connect(g); o.start(t); o.stop(t + dur + 2);
    }
  }
  bass(t, f0, dur, v) {
    const ctx = this.ctx; const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f0;
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.music); o.start(t); o.stop(t + dur + 0.05);
  }
  drum(t, f0, v) {
    const ctx = this.ctx; const o = ctx.createOscillator(); o.frequency.setValueAtTime(f0 * 2.2, t); o.frequency.exponentialRampToValueAtTime(f0, t + 0.12);
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    o.connect(g); g.connect(this.music); o.start(t); o.stop(t + 0.5);
  }
  snare(t, v) {
    const ctx = this.ctx; const s = ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; const g = ctx.createGain();
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    s.connect(f); f.connect(g); g.connect(this.music); s.start(t, Math.random()); s.stop(t + 0.25);
  }
  hat(t, v) {
    const ctx = this.ctx; const s = ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000; const g = ctx.createGain();
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(this.music); s.start(t, Math.random()); s.stop(t + 0.08);
  }
  brass(t, f0, dur) {
    const ctx = this.ctx; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(400, t); f.frequency.linearRampToValueAtTime(1600, t + 0.2); f.frequency.linearRampToValueAtTime(500, t + dur);
    for (const d of [0, 7, -5]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f0; o.detune.value = d; o.connect(f); o.start(t); o.stop(t + dur); }
    f.connect(g); g.connect(this.music);
  }
  bell(t, f0, v) {
    const ctx = this.ctx;
    for (const [m, a] of [[1, 1], [2.76, 0.4], [5.4, 0.2]]) {
      const o = ctx.createOscillator(); o.frequency.value = f0 * m; const g = ctx.createGain();
      g.gain.setValueAtTime(v * a, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
      o.connect(g); g.connect(this.music); o.start(t); o.stop(t + 2.6);
    }
  }
  whale(t) {
    const ctx = this.ctx; const o = ctx.createOscillator(); o.type = 'sine';
    const f0 = 180 + Math.random() * 200;
    o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * (1.3 + Math.random() * 0.6), t + 1.2); o.frequency.linearRampToValueAtTime(f0 * 0.8, t + 2.6);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.5); g.gain.linearRampToValueAtTime(0, t + 2.8);
    o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + 3);
  }

  // ---------------------------------------------------------------- SFX
  _noise(t, dur, type, freq, q, v, dest = this.sfx, sweep = null) {
    const ctx = this.ctx; const s = ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  }
  _tone(t, type, f0, f1, dur, v, dest = this.sfx, attack = 0.005) {
    const ctx = this.ctx; const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }
  play(name, opt = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const p = opt.pitch ?? 1, v = opt.vol ?? 1;
    switch (name) {
      case 'bite':
        this._noise(t, 0.08, 'bandpass', 2400 * p, 1.2, 0.5 * v);
        this._tone(t, 'sine', 140 * p, 50, 0.18, 0.7 * v);
        break;
      case 'crunch':
        for (let i = 0; i < 4; i++) this._noise(t + i * 0.035, 0.05, 'bandpass', (1400 + Math.random() * 1800) * p, 2, 0.35 * v);
        this._tone(t, 'sine', 90, 40, 0.25, 0.6 * v);
        break;
      case 'miss': this._noise(t, 0.12, 'bandpass', 900, 0.8, 0.25 * v, this.sfx, 300); break;
      case 'gulp': this._tone(t, 'sine', 300 * p, 90, 0.18, 0.4 * v); this._tone(t + 0.07, 'sine', 220 * p, 70, 0.15, 0.3 * v); break;
      case 'whip': this._noise(t, 0.3, 'bandpass', 500, 1, 0.6 * v, this.sfx, 2200); this._tone(t, 'sine', 70, 35, 0.3, 0.6 * v); break;
      case 'dash': this._noise(t, 0.35, 'bandpass', 400, 0.7, 0.5 * v, this.sfx, 1800); break;
      case 'hurt': this._tone(t, 'sawtooth', 120, 45, 0.3, 0.35 * v); this._noise(t, 0.2, 'lowpass', 600, 1, 0.5 * v); break;
      case 'pickup': this._tone(t, 'sine', 700 * p, 1100 * p, 0.09, 0.12 * v, this.ui); break;
      case 'levelup': {
        const ns = [0, 4, 7, 12, 16, 19];
        ns.forEach((n, i) => this._tone(t + i * 0.07, 'triangle', 523 * Math.pow(2, n / 12), null, 0.6, 0.18, this.ui, 0.01));
        this._tone(t, 'sine', 80, 160, 1.2, 0.4, this.ui, 0.2);
        break;
      }
      case 'splash': this._noise(t, 0.7 * v + 0.2, 'highpass', 900, 0.5, 0.7 * Math.min(1.5, v)); this._noise(t, 0.5, 'lowpass', 300, 1, 0.6 * v); break;
      case 'sonar':
        this._tone(t, 'sine', 1300, 1250, 0.6, 0.25, this.ui, 0.005);
        this._tone(t + 0.35, 'sine', 1300, 1250, 0.6, 0.1, this.ui, 0.005);
        this._tone(t + 0.7, 'sine', 1300, 1250, 0.6, 0.04, this.ui, 0.005);
        break;
      case 'crit': this._tone(t, 'square', 900, 300, 0.12, 0.12, this.ui); this._noise(t, 0.1, 'highpass', 3000, 1, 0.3); break;
      case 'parry': this._tone(t, 'triangle', 1500, 900, 0.3, 0.25, this.ui); this._noise(t, 0.2, 'bandpass', 3500, 3, 0.4); this._tone(t, 'sine', 90, 40, 0.4, 0.7); break;
      case 'roar':
        this._tone(t, 'sawtooth', 70 * p, 45 * p, 1.4, 0.45 * v, this.sfx, 0.15);
        this._tone(t, 'sawtooth', 73 * p, 46 * p, 1.4, 0.35 * v, this.sfx, 0.15);
        this._noise(t, 1.2, 'lowpass', 500, 2, 0.5 * v);
        break;
      case 'warn': this._tone(t, 'sine', 300, 600, 0.25, 0.18, this.ui); break;
      case 'zap': this._noise(t, 0.25, 'bandpass', 4000, 4, 0.5); this._tone(t, 'square', 1800, 200, 0.2, 0.1); break;
      case 'freeze': this._noise(t, 0.6, 'highpass', 5000, 1, 0.3); this._tone(t, 'triangle', 2400, 1200, 0.5, 0.1, this.ui); break;
      case 'shell': this._tone(t, 'triangle', 200, 400, 0.4, 0.3); this._noise(t, 0.3, 'bandpass', 800, 2, 0.3); break;
      case 'frenzy': this._tone(t, 'sawtooth', 110, 220, 0.6, 0.3); this._tone(t, 'sawtooth', 165, 330, 0.6, 0.2); break;
      case 'chest': [0, 4, 7, 11, 14].forEach((n, i) => this._tone(t + i * 0.06, 'sine', 660 * Math.pow(2, n / 12), null, 0.5, 0.14, this.ui)); break;
      case 'click': this._tone(t, 'sine', 900, 600, 0.05, 0.12, this.ui); break;
      case 'buy': this._tone(t, 'triangle', 600, 900, 0.12, 0.18, this.ui); this._tone(t + 0.06, 'triangle', 900, 1300, 0.12, 0.14, this.ui); break;
      case 'deny': this._tone(t, 'square', 180, 140, 0.15, 0.08, this.ui); break;
      case 'pack': this._noise(t, 0.4, 'highpass', 2500, 1, 0.4, this.ui, 8000); this._tone(t, 'sine', 200, 800, 0.4, 0.2, this.ui); break;
      case 'flip': this._noise(t, 0.08, 'bandpass', 3000, 2, 0.3, this.ui); break;
      case 'rare': [0, 7, 12].forEach((n, i) => this._tone(t + i * 0.05, 'triangle', 784 * Math.pow(2, n / 12), null, 0.7, 0.15, this.ui)); break;
      case 'legend': [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => this._tone(t + i * 0.05, 'triangle', 523 * Math.pow(2, n / 12), null, 1.2, 0.16, this.ui)); this._tone(t, 'sine', 65, 130, 1.5, 0.4, this.ui, 0.1); break;
      case 'death': this._tone(t, 'sawtooth', 200, 40, 1.8, 0.35, this.ui, 0.05); this._noise(t, 1.5, 'lowpass', 400, 1, 0.4, this.ui); break;
      case 'heart': this._tone(t, 'sine', 60, 40, 0.15, 0.5 * v, this.ui); this._tone(t + 0.18, 'sine', 55, 38, 0.15, 0.35 * v, this.ui); break;
      case 'stamina': this._tone(t, 'sine', 400, 300, 0.1, 0.05, this.ui); break;
    }
  }
}
