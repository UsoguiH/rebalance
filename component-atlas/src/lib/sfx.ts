// Tiny synthesized sound effects (no audio files): footsteps, the sky-jump whoosh,
// a construction thump and a glitchy arrival blip. Muted from Settings.

let ctx: AudioContext | null = null;
let enabled = true;
export const setSfx = (on: boolean) => (enabled = on);

function ac() {
  if (!enabled) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noise(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

export function step() {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const src = noise(c, 0.08);
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 500 + Math.random() * 300;
  const g = c.createGain();
  g.gain.setValueAtTime(0.05, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export function whoosh(up = true) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const src = noise(c, 0.5);
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 1.4;
  f.frequency.setValueAtTime(up ? 300 : 2400, t);
  f.frequency.exponentialRampToValueAtTime(up ? 2600 : 260, t + 0.38);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.18, t + 0.08);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
  // the low "thud" that lands each jump
  const o = c.createOscillator();
  const og = c.createGain();
  o.frequency.setValueAtTime(up ? 90 : 120, t);
  o.frequency.exponentialRampToValueAtTime(up ? 45 : 55, t + 0.25);
  og.gain.setValueAtTime(0.12, t);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(og).connect(c.destination);
  o.start(t);
  o.stop(t + 0.32);
}

export function build() {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  for (let i = 0; i < 3; i++) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(70 + i * 35, t + i * 0.12);
    g.gain.setValueAtTime(0.0001, t + i * 0.12);
    g.gain.exponentialRampToValueAtTime(0.08, t + i * 0.12 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.12 + 0.2);
    o.connect(g).connect(c.destination);
    o.start(t + i * 0.12);
    o.stop(t + i * 0.12 + 0.22);
  }
}

export function blip() {
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(880, t);
  o.frequency.setValueAtTime(660, t + 0.05);
  o.frequency.setValueAtTime(1320, t + 0.09);
  g.gain.setValueAtTime(0.04, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.17);
}
