import { Vector3 } from 'three';
import { assetFiles } from '../assets/slots';
import { Rng } from '../assets/rng';
import { gullAt, GULLS } from '../effects/airs';
import { clamp, mix, smooth } from '../player/motion';
import { toStreet } from '../world/collide';
import { KERB, pool, rut } from '../world/street';
import { RATE, type Bank, type Clip } from './voices';

/** Where a thing that never stops sounding is, how loud, and how far it carries. */
export interface Source { loop: string; at: () => { x: number; y: number; z: number }; gain: () => number; near: number; far: number }
interface Live { src: AudioBufferSourceNode; out: GainNode; cut: BiquadFilterNode; pan: StereoPannerNode; key: string }

const MAX_VOICES = 26;
/** Loudness of each kind of noise at arm's length. */
const LEVEL: Record<string, number> = { cobble: 0.95, flags: 0.88, dirt: 0.80, wet: 0.90, broom: 0.20, tap: 0.34, clink: 0.13, dice: 0.22, splash: 0.26, flap: 0.26, cloth: 0.12, creak: 0.16, call: 0.55, laugh: 0.36, gull: 0.55, bell: 0.46, buoy: 0.26,
  whoosh: 0.50, whooshLow: 0.62, swish: 0.42, flesh: 0.95, fleshDeep: 1.15, slab: 0.90, chips: 0.42, slam: 1.35, snarl: 0.62, roar: 0.95, yelp: 0.62, reel: 0.66, fall: 0.85, grind: 0.55, burst: 1.05, sweepLow: 0.60, thrown: 0.62, hurt: 0.70, effort: 0.30, drip: 0.30, gate: 0.75, toll: 0.42, draw: 0.34,
  chime: 0.42, hiss: 0.40, tank: 0.80, chain: 0.50, keeper: 1.15, keeperLow: 0.70, pull: 1.10, snuff: 0.34, smash: 0.70, take: 0.40, drop: 0.60, valve: 0.55, brew: 0.40, whet: 0.42, keen: 0.40, cork: 0.40, gulp: 0.42, carve: 0.50, flash: 0.75, hunt: 0.62, won: 0.62 };
/** Metres at which a noise has halved. */
const REACH: Record<string, number> = { call: 5, laugh: 3, gull: 16, bell: 60, buoy: 40, tap: 3.5, roar: 6, slam: 6, burst: 5, snarl: 4, drip: 3.2, gate: 5, toll: 12, grind: 3.5, reel: 4, yelp: 4, chime: 5, hiss: 3.4, tank: 7, chain: 4.5, keeper: 9, keeperLow: 7, pull: 9, valve: 4, hunt: 20, won: 20, flash: 6 };

/** The ears. Works the same on a live device and in an offline render, which is how the check listens to it. */
export class Mixer {
  readonly master: GainNode;
  private bus: GainNode; private send: GainNode; private open: GainNode; private shut: GainNode;
  private buffers = new Map<string, AudioBuffer>();
  private live = new Map<Source, Live>();
  private wind: { band: BiquadFilterNode; gain: GainNode; pan: StereoPannerNode }[] = [];
  private bed: GainNode[] = [];
  private voices = 0;
  private rng = new Rng(99);
  private last = new Map<string, number>();
  private ear = { x: 0, y: 0, z: 0, rx: 1, rz: 0 };
  readonly stats = { voices: 0, loops: 0, shots: 0 };

  constructor(readonly ctx: BaseAudioContext, private bank: Bank, private files: Map<string, AudioBuffer>, readonly sources: Source[]) {
    const c = ctx, g = (v: number, to?: AudioNode) => { const n = c.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    const stop = c.createDynamicsCompressor(); stop.threshold.value = -14; stop.ratio.value = 5; stop.attack.value = 0.004; stop.release.value = 0.22;
    // The last few decibels bend instead of breaking: straight up to 0.6, never past 0.92.
    const top = c.createWaveShaper(), n = 2049, curve = new Float32Array(n); for (let i = 0; i < n; i++) { const x = ((i / (n - 1)) * 2 - 1) * 4, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.32 * Math.tanh((a - 0.6) / 0.32)); }
    top.curve = curve; top.oversample = '2x'; stop.connect(g(0.25, top)); top.connect(c.destination);
    this.master = g(0, stop); this.bus = g(1, this.master); this.send = g(1);
    this.open = this.echo(bank.rooms.street); this.shut = this.echo(bank.rooms.arch);
    const put = (name: string, d: Clip) => { const own = files.get(name); if (own) { this.buffers.set(name, own); return; } const b = c.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); this.buffers.set(name, b); };
    if (bank.rooms.hall) this.deep = this.echo(bank.rooms.hall);
    for (const [k, d] of Object.entries(bank.loops)) put(k, d);
    for (const [k, l] of Object.entries(bank.shots)) l.forEach((d, i) => put(`${k}_${i + 1}`, d));
    for (const [i, k] of ['wind', 'windB'].entries()) { const s = this.looping(k), band = c.createBiquadFilter(), gain = g(0), pan = c.createStereoPanner(); band.type = 'bandpass'; band.Q.value = 1.1; pan.pan.value = i ? 0.55 : -0.55; s.connect(band).connect(gain).connect(pan).connect(this.bus); this.wind.push({ band, gain, pan }); }
    for (const [i, k] of ['murmur', 'murmurB'].entries()) { const s = this.looping(k), gain = g(0), pan = c.createStereoPanner(); pan.pan.value = i ? 0.45 : -0.45; s.connect(gain).connect(pan).connect(this.bus); gain.connect(this.send); this.bed.push(gain); }
  }
  private echo(room: Bank['rooms']['arch']) {
    const c = this.ctx, n = c.createConvolver(), up = c.sampleRate / RATE, m = Math.floor(room[0].length * up), b = c.createBuffer(2, m, c.sampleRate);
    // An echo has to be at the device's own rate; other sounds are converted as they play.
    room.forEach((d, i) => { const o = b.getChannelData(i), g = 1 / Math.sqrt(up); for (let j = 0; j < m; j++) { const q = j / up, a = Math.floor(q), f = q - a; o[j] = (d[a]! * (1 - f) + (d[a + 1] ?? 0) * f) * g; } });
    n.normalize = false; n.buffer = b; const o = c.createGain(); o.gain.value = 0; o.connect(this.master); this.send.connect(n); n.connect(o); return o;
  }
  /** Sounds and an echo that only one place has, learnt when she first goes there. */
  learn(shots: Bank['shots'], loops: Bank['loops'], echo?: Bank['rooms']['arch']) {
    const c = this.ctx, put = (n: string, d: Clip) => { if (this.buffers.has(n)) return; const own = this.files.get(n); if (own) { this.buffers.set(n, own); return; } const b = c.createBuffer(1, d.length, RATE); b.copyToChannel(d, 0); this.buffers.set(n, b); };
    for (const [k, d] of Object.entries(loops)) put(k, d); for (const [k, l] of Object.entries(shots)) l.forEach((d, i) => put(`${k}_${i + 1}`, d));
    if (echo && !this.deep) this.deep = this.echo(echo);
  }
  private deep: GainNode | null = null;
  private looping(k: string) { const s = this.ctx.createBufferSource(); s.buffer = this.buffers.get(k)!; s.loop = true; s.start(0, this.rng.f(0, s.buffer!.duration)); return s; }

  /** Distance, side and how much of the top end the haze has eaten. */
  private place(x: number, y: number, z: number, near: number) {
    const dx = x - this.ear.x, dy = y - this.ear.y, dz = z - this.ear.z, d = Math.hypot(dx, dy, dz), side = (dx * this.ear.rx + dz * this.ear.rz) / Math.max(d, 0.6);
    return { d, gain: near / (near + Math.max(0, d - 0.6)), pan: clamp(side, -1, 1) * 0.82 * smooth(0.2, 1.4, d), cut: mix(1500, 15000, Math.exp(-d / 26)) };
  }
  /** One noise, once. Quiet or surplus ones are let go. */
  shot(kind: string, x: number, y: number, z: number, force: number, o: { rate?: number; pick?: number; gap?: number } = {}) {
    const list = this.bank.shots[kind]; if (!list || !this.buffers.size) return;
    const now = this.ctx.currentTime; if (now - (this.last.get(kind) ?? -9) < (o.gap ?? 0.025)) return;
    const p = this.place(x, y, z, REACH[kind] ?? 2.2), v = (LEVEL[kind] ?? 0.4) * force * p.gain; if (v < 0.006 || this.voices >= MAX_VOICES) return;
    this.last.set(kind, now);
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), q = c.createStereoPanner(), i = o.pick === undefined ? this.rng.i(0, list.length - 1) : Math.floor(o.pick * list.length * 0.999);
    s.buffer = this.buffers.get(`${kind}_${i + 1}`)!; s.playbackRate.value = o.rate ?? this.rng.f(0.94, 1.07); g.gain.value = v * this.rng.f(0.82, 1.1); f.type = 'lowpass'; f.frequency.value = p.cut; q.pan.value = p.pan;
    s.connect(f).connect(g); g.connect(q).connect(this.bus); const w = c.createGain(); w.gain.value = 0.5 + 0.9 * smooth(2, 25, p.d); g.connect(w).connect(this.send);
    this.voices++; this.stats.shots++; s.onended = () => { this.voices--; s.disconnect(); f.disconnect(); g.disconnect(); q.disconnect(); w.disconnect(); }; s.start();
  }

  /** `shelter` is 0 under open sky and 1 under a roof; `crowd` is how many people are about. */
  update(t: number, ear: { x: number; y: number; z: number; rx: number; rz: number }, shelter: number, crowd: number, hall = false) {
    this.ear = ear; const c = this.ctx, now = c.currentTime, to = (p: AudioParam, v: number, k = 0.25) => p.setTargetAtTime(v, now, k);
    // The same gusts that move the cloth.
    const gust = 0.55 + 0.45 * Math.sin(t * 0.43 + ear.z * 0.11 + ear.x * 0.07) * Math.sin(t * 0.19 + 1.3);
    this.wind.forEach((w, i) => { to(w.gain.gain, (0.07 + 0.22 * gust ** 1.7) * mix(1, 0.45, shelter) * (i ? 0.8 : 1) * (hall ? 0.35 : 1), 0.4); to(w.band.frequency, mix(210, 520, gust) * (i ? 1.35 : 1) * mix(1, 0.7, shelter), 0.5); });
    this.bed.forEach((g, i) => to(g.gain, hall ? 0 : 0.23 * clamp(crowd / 14, 0.12, 1.1) * (0.85 + 0.15 * Math.sin(t * 0.17 + i * 2)), 0.6));
    to(this.open.gain, hall ? 0 : mix(0.26, 0.10, shelter), 0.5); to(this.shut.gain, hall ? 0 : 0.42 * shelter, 0.5); if (this.deep) to(this.deep.gain, hall ? 0.36 : 0, 0.4); to(this.bus.gain, hall ? 0.55 : 1, 0.3);
    // Constant sources: only the loudest few hold a voice.
    const rank = this.sources.map((q) => { const a = q.at(), p = this.place(a.x, a.y, a.z, q.near); return { q, p, v: q.gain() * p.gain * smooth(q.far, q.far * 0.6, p.d) }; }).filter((r) => r.v > 0.004 || (this.live.has(r.q) && r.v > 0.001)).sort((a, b) => b.v - a.v).slice(0, 9), keep = new Set(rank.map((r) => r.q));
    for (const [q, l] of this.live) if (!keep.has(q)) { l.out.gain.setTargetAtTime(0, now, 0.12); l.src.stop(now + 0.6); l.src.onended = () => { l.src.disconnect(); l.cut.disconnect(); l.out.disconnect(); l.pan.disconnect(); }; this.live.delete(q); }
    for (const { q, p, v } of rank) {
      let l = this.live.get(q);
      if (!l) { const src = this.looping(q.loop), cut = c.createBiquadFilter(), out = c.createGain(), pan = c.createStereoPanner(), w = c.createGain(); src.playbackRate.value = this.rng.f(0.95, 1.05); cut.type = 'lowpass'; cut.frequency.value = p.cut; out.gain.value = 0; pan.pan.value = p.pan; w.gain.value = 0.5; src.connect(cut).connect(out); out.connect(pan).connect(this.bus); out.connect(w).connect(this.send); l = { src, out, cut, pan, key: q.loop }; this.live.set(q, l); }
      to(l.out.gain, v, 0.12); to(l.cut.frequency, p.cut, 0.2); to(l.pan.pan, p.pan, 0.12);
    }
    this.stats.voices = this.voices; this.stats.loops = this.live.size;
  }
}

/** What a boot lands on. */
export function groundAt(x: number, z: number): 'cobble' | 'dirt' | 'wet' | 'flags' { const [s, t] = toStreet(x, z); if (t > KERB || t < -3.3) return 'flags'; if (pool(s, t) > 0.2) return 'wet'; return rut(s, t) > 0.45 ? 'dirt' : 'cobble'; }

/** Sound on the player's device: starts on the first touch or key, sleeps when the page is hidden, never gets in the way. */
export class Sound {
  mixer: Mixer | null = null;
  private ctx: AudioContext | null = null;
  private files = new Map<string, AudioBuffer>();
  private level = 0.8;
  private rng = new Rng(1234);
  private bird = new Vector3();
  private nextGull = 6; private nextBell = 24; private nextCreak = 9; private nextFlap = 4; private peal: { t: number; kind: string }[] = [];
  /** Something worth turning the head for. */
  onNotice: (p: { x: number; y: number; z: number }) => void = () => {};
  /** Where one-off harbour noises come from. */
  constructor(private bank: Bank, readonly sources: Source[], private spots: { bell: Vector3; buoy: Vector3; creaks: Vector3[]; flaps: Vector3[] }) {
    const wake = () => this.wake(); for (const e of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(e, wake, { passive: true, capture: true });
    document.addEventListener('visibilitychange', () => { if (!this.ctx) return; void (document.hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); });
  }
  set volume(v: number) { this.level = v; if (this.mixer && this.ctx) this.mixer.master.gain.setTargetAtTime(this.gain, this.ctx.currentTime, 0.1); }
  /** Turned well down while the menu or the chart is up. */
  private hush = false; set quiet(on: boolean) { this.hush = on; this.volume = this.level; if (!on) this.wake(); }
  private get gain() { return 1.5 * this.level ** 1.6 * (this.hush ? 0.10 : 1); }
  get state() { return this.ctx?.state ?? 'waiting'; }
  /** Has to run inside a tap or key press, or phones keep it silent. */
  private wake() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume().catch(() => {}); return; }
    try { this.ctx = new AudioContext({ latencyHint: 'interactive' }); } catch { return; }
    const c = this.ctx; void c.resume().catch(() => {});
    void this.load(c).then(() => { this.mixer = new Mixer(c, this.bank, this.files, this.sources); this.volume = this.level; });
  }
  /** Recordings from public/assets/audio replace the built-in noise of the same name. */
  private async load(c: AudioContext) {
    await Promise.all(assetFiles.filter((f) => /^assets\/audio\/.+\.(ogg|mp3|wav)$/.test(f)).map(async (f) => { try { const b = await c.decodeAudioData(await (await fetch(f)).arrayBuffer()); this.files.set(f.replace(/^.*\/|\.\w+$/g, ''), b); } catch (e) { console.warn(`${f} could not be read, so the built-in sound stays`, e); } }));
  }
  shot(kind: string, x: number, y: number, z: number, force: number, o?: Parameters<Mixer['shot']>[5]) { this.mixer?.shot(kind, x, y, z, force, o); }

  /** Everything only the bathhouse needs. Works whether or not the device has been unlocked yet. */
  learn(shots: Bank['shots'], loops: Bank['loops'], hall: NonNullable<Bank['rooms']['hall']>) { Object.assign(this.bank.shots, shots); Object.assign(this.bank.loops, loops); this.bank.rooms.hall = hall; this.mixer?.learn(shots, loops, hall); }
  /** True under the dome: no gulls, no bell, another echo. */
  hall = false;
  update(dt: number, t: number, ear: { x: number; y: number; z: number; rx: number; rz: number }, shelter: number, crowd: number) {
    if (this.hall) { this.mixer?.update(t, ear, 1, 0, true); return; }
    const r = this.rng, { spots } = this;
    if ((this.nextGull -= dt) < 0) { this.nextGull = r.f(3.5, 15); const p = { x: 0, y: 0, z: 0 }; let best = 1e9; for (let i = 0; i < GULLS; i++) { const q = gullAt(i, t, this.bird), d = Math.hypot(q.x - ear.x, q.y - ear.y, q.z - ear.z) * r.f(0.6, 1.4); if (d < best) { best = d; p.x = q.x; p.y = q.y; p.z = q.z; } } this.shot('gull', p.x, p.y, p.z, r.f(0.6, 1)); if (r.chance(0.35)) this.onNotice(p); }
    if ((this.nextBell -= dt) < 0) { this.nextBell = r.f(45, 100); if (r.chance(0.6)) { const n = r.i(2, 4); for (let i = 0; i < n; i++) this.peal.push({ t: i * 2.1, kind: 'bell' }); this.onNotice(spots.bell); } else { const n = r.i(3, 6); let q = 0; for (let i = 0; i < n; i++) { this.peal.push({ t: q, kind: 'buoy' }); q += r.f(0.7, 1.9); } } }
    for (const b of this.peal) b.t -= dt; while (this.peal.length && this.peal[0]!.t <= 0) { const b = this.peal.shift()!, p = b.kind === 'bell' ? spots.bell : spots.buoy; this.shot(b.kind, p.x, p.y, p.z, b.kind === 'bell' ? 1 : r.f(0.5, 1), { rate: 1 }); }
    if ((this.nextCreak -= dt) < 0) { this.nextCreak = r.f(4, 13); const p = r.pick(spots.creaks); this.shot('creak', p.x, p.y, p.z, r.f(0.6, 1)); }
    if ((this.nextFlap -= dt) < 0) { this.nextFlap = r.f(1.6, 6); const p = r.pick(spots.flaps); this.shot('flap', p.x, p.y, p.z, r.f(0.5, 1)); }
    this.mixer?.update(t, ear, shelter, crowd);
  }
}
