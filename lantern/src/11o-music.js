// =====================================================================
// 11o. MUSIC: plucked strings, low drones, breathy pads, a frame drum. It is played, not looped.
//      Nothing but a few lost notes at first. Every beacon brings a voice of its own and it stays. The drum comes with danger and leaves by itself.
// =====================================================================
class Music {
  // Semitones above D. The mode darkens with the place and opens at dawn
  static MODE = { dusk: [0, 1, 4, 5, 7, 8, 10], deep: [0, 1, 3, 5, 7, 8, 10], dawn: [0, 2, 4, 5, 7, 9, 11] };
  static CHORD = { dusk: [[0, 7, 12, 16], [1, 8, 13, 17], [0, 7, 12, 19], [-2, 5, 13, 17]], deep: [[0, 7, 12, 15], [1, 8, 12, 17], [-4, 3, 12, 15], [-2, 5, 10, 17]], dawn: [[0, 7, 12, 16], [5, 9, 12, 19], [-3, 4, 12, 16], [2, 9, 14, 19]] };
  constructor(s) {
    const c = this.c = s.ctx, g = (v, to) => { const a = c.createGain(); a.gain.value = v; a.connect(to); return a; }; this.s = s; this.bus = g(.85, s.out); this.wet = g(.5, s.send); this.far = g(.30, s.deep); const both = v => { const a = g(v, this.bus); a.connect(this.wet); a.connect(this.far); return a; }; this.pl = both(.0); this.pd = both(0); this.dr = g(0, this.bus); this.dm = g(0, this.bus); this.dm.connect(this.wet);
    this.str = [73.42, 146.83, 293.66].map((f, i) => ({ f, b: [0, 1, 2].map(k => s.mk(...s.take('string', i * 3 + k))) })); this.hits = {}; for (const [k, n] of [['dum', 3], ['tek', 4], ['seed', 3]]) this.hits[k] = Array.from({ length: n }, (_, i) => s.mk(...s.take(k, i)));
    // drone: two open strings that never quite agree
    this.dv = [36.71, 36.79, 73.42, 110.13].map((f, i) => { const o = c.createOscillator(), a = c.createGain(), l = c.createBiquadFilter(); o.type = i < 2 ? 'sawtooth' : 'triangle'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = i < 2 ? 130 : 420; l.Q.value = .4; a.gain.value = [.42, .34, .30, 0][i]; o.connect(l).connect(a).connect(this.dr); o.start(); return { o, a, l }; });
    // pad: four voices, each a soft tone wrapped in breath
    const br = s.mk(...s.take('breath', 0), ...s.take('breath', 1)); this.pv = [0, 1, 2, 3].map(i => { const a = c.createGain(), l = c.createBiquadFilter(), o1 = c.createOscillator(), o2 = c.createOscillator(), n = c.createBufferSource(), q = c.createBiquadFilter(), ng = c.createGain(), p = c.createStereoPanner(); o1.type = 'triangle'; o2.type = 'sine'; o2.detune.value = 7 - i * 4; l.type = 'lowpass'; l.frequency.value = 900; n.buffer = br; n.loop = true; q.type = 'bandpass'; q.Q.value = 14; ng.gain.value = 1.6; a.gain.value = 0; p.pan.value = [-.35, .3, -.12, .4][i]; o1.connect(l); o2.connect(l); n.connect(q).connect(ng).connect(l); l.connect(a).connect(p).connect(this.pd); const f = 146.83 * 2 ** ([0, 7, 12, 16][i] / 12); for (const x of [o1, o2, q]) x.frequency.value = f; o1.start(); o2.start(); n.start(0, i * .9); return { a, o1, o2, q, i }; });
    this.next = c.currentTime + 1.2; this.beat = 0; this.lv = { pl: 0, pd: 0, dr: 0, dm: 0 }; this.last = 7; this.bar = 0; this.heat = 0; this.R = RNG(911); this.boss = 0; this.log = { string: 0, dum: 0, tek: 0, seed: 0, chord: 0 }; this.mode = 'dusk';
  }
  set(n, v, t) { if (this.st.glory) { v = 0; t = .10; } if (Math.abs(this.lv[n] - v) < .004) return; this.lv[n] = v; this[n].gain.setTargetAtTime(v, this.c.currentTime, t); }
  shot(b, t, v, rate, to, pan = 0) { const c = this.c, s = c.createBufferSource(), a = c.createGain(), p = c.createStereoPanner(); s.buffer = b; s.playbackRate.value = rate; a.gain.value = v; p.pan.value = pan; s.connect(a).connect(p).connect(to); s.start(t); s.onended = () => p.disconnect(); }
  // one string, by semitone above the low D
  pluck(n, t, v, pan = 0) { const i = n < 9 ? 0 : n < 21 ? 1 : 2, S = this.str[i], b = S.b[Math.floor(this.R() * 3)]; this.log.string++; this.shot(b, t + this.R() * .012, v * (.85 + .3 * this.R()), 2 ** ((n - i * 12) / 12) * (1 + (this.R() - .5) * .004), this.pl, pan); }
  hit(k, t, v, r = 1) { const L = this.hits[k]; this.log[k]++; this.shot(L[Math.floor(this.R() * L.length)], t + this.R() * .006, v * (.85 + .3 * this.R()), r * (.97 + .06 * this.R()), this.dm, k === 'dum' ? 0 : (this.R() - .5) * .4); }
  chord(t) { const C = Music.CHORD[this.mode], ch = C[this.bar % C.length]; this.ch = ch; this.log.chord++; this.pv.forEach((v, i) => { const f = 146.83 * 2 ** (ch[i] / 12); for (const x of [v.o1, v.o2, v.q]) x.frequency.setTargetAtTime(f, t + i * .11, .22); v.a.gain.setTargetAtTime([.10, .085, .07, .055][i], t, .9); }); }
  // what is happening decides how much is heard. st: { lit, heat, boss 0..4, hush, title, at }
  mood(st, dt) {
    const L = st.lit, B = st.boss; this.st = st; this.heat += (st.heat - this.heat) * (1 - Math.exp(-dt / (st.heat > this.heat ? .7 : 4.2))); const quiet = st.hush ? 0 : 1; const m = st.dawn ? 'dawn' : st.at === 'D' || st.at === 'E' || st.eve ? 'deep' : 'dusk'; if (m !== this.mode) { this.mode = m; this.bar = 0; }
    this.set('pl', quiet * (B === 5 ? .10 : st.eve ? .34 : st.title ? .62 : [.42, .60, .66, .70][L]), 1.4); this.set('pd', quiet * (B === 5 ? 0 : st.dawn ? .95 : st.eve ? .42 : B ? .30 + .12 * B : [0, .62, .78, .92][L]), B === 5 ? .5 : 2.6); this.set('dr', quiet * (B === 5 ? .06 : st.dawn ? .20 : st.eve ? .34 : B ? .34 + .06 * B : [.05, .14, .24, .26][L] + (st.at === 'D' ? .08 : 0)), 2.4); this.set('dm', quiet * (B === 5 ? 0 : sstep(.05, .5, this.heat) * (B ? .95 : .72)), st.heat > .1 ? .35 : 1.4);
    this.dv[3].a.gain.setTargetAtTime(L > 1 ? .22 : 0, this.c.currentTime, 2); const now = this.c.currentTime; if (this.next < now - .5) this.next = now + .1; while (this.next < now + .18) this.step(this.next);
  }
  // one eighth of a bar of eight. The tempo leans forward with the danger
  step(t) {
    const st = this.st, h = this.heat, B = st.boss, bpm = st.dawn ? 58 : B ? [0, 88, 96, 84, 60, 50][B] : 62 + 22 * sstep(.1, .8, h), T = 60 / bpm / 2, i = this.beat % 8, R = () => this.R(), M = Music.MODE[this.mode], L = st.lit; this.next = t + T * (i & 1 ? .97 : 1.03); this.beat++; if (i === 0) { if (this.beat % 16 === 1) { this.chord(t); this.bar++; } }
    if (B === 5) return; const deg = n => 12 * Math.floor(n / 7) + M[((n % 7) + 7) % 7];
    // the wandering line: steps more than it leaps, rests more than it speaks
    const busy = st.eve ? .07 : st.title ? .20 : st.dawn ? .42 : [.13, .26, .34, .42][L] * (h > .3 ? .7 : 1); if (R() < busy * (i % 2 ? .55 : 1.25)) { const q = R(); this.last += q < .36 ? -1 : q < .72 ? 1 : q < .86 ? -2 : 3; if (this.last > 15) this.last = 11; if (this.last < 5) this.last = 8; if (i === 0 && R() < .5) this.last = [7, 9, 11, 14][Math.floor(R() * 4)]; const v = .34 + .30 * R(); this.pluck(deg(this.last) + 0, t, v, (R() - .5) * .5); if (R() < .16) this.pluck(deg(this.last + 1), t - .0 + .07, v * .5, .2); }
    // second beacon: low strings mark the ground. third: a high answer
    if (L > 1 || B || st.dawn) { if (i === 0 || i === 5 && R() < .5) this.pluck((this.ch ? ((this.ch[0] % 12) + 12) % 12 : 0), t, .55, -.15); } if ((L > 2 || st.dawn) && !B) { if ((i === 3 || i === 6) && R() < .42 && this.ch) this.pluck(12 + this.ch[2 + (i === 6 ? 1 : 0)], t, .22, .4); }
    // before the gate a stubborn figure, and it does not let go
    if (B && B < 4 && h > .2) { const F = [[0, , 12, 1, , 12, 0, ], [0, 12, , 1, 12, , 3, 1], [0, , , 0, , , 1, ]][B - 1][i]; if (F !== undefined) this.pluck(F, t, .62, -.1); }
    // the drum
    if (h > .12) { const P = B ? [['D..tD.t.', 'D.ttD.tt'], ['D.tDt.Dt', 'DtTDt.Dt'], ['D.....d.', 'D...d.t.']][Math.min(B, 3) - 1] : ['D..t..t.', 'D.t.Dt.t'], p = P[this.bar % 2][i], hard = .45 + .5 * h; if (p === 'D') this.hit('dum', t, .85 * hard, B ? .84 : 1); else if (p === 'd') this.hit('dum', t, .5 * hard, .95); else if (p === 't') this.hit('tek', t, .42 * hard); else if (p === 'T') this.hit('tek', t, .62 * hard, 1.1); if (h > .35 && B !== 3) this.hit('seed', t, (i & 1 ? .16 : .26) * hard); if (B === 2 && i === 7 && R() < .5) { this.hit('tek', t + T * .5, .3); } }
  }
}
