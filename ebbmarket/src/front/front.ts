import { Chart } from './chart';
import { Cues } from './cues';
import type { Plan } from './mosaic';
import type { Place } from './places';
import { BOARDS, boxes, half, pose, upright, type Way } from './signpost';
import { Pad, Stage } from './stage';
import { drawHaze } from './haze';

/** What the pages in front of the game ask of it. */
export interface Game {
  /** Lantern to a board; a hand on it. */ choose(i: number): void; press(i: number): void;
  /** Back to the signpost, wherever she is. */ menu(pick: number): Promise<boolean>; play(): void; descend(): Promise<void>; meet(): void; travel(p: Place): Promise<void>; /** What she knows of Old Marrow while she is in them. */ plan(): Plan | null; walk(id: string): Promise<void>; ring(): void; sheet(on: boolean): void;
  where(): { s: number; t: number; yaw: number; below: boolean }; /** Why she cannot leave right now, if she cannot. */ stuck(): string; hold(on: boolean): void;
}
type Page = 'menu' | 'chart' | 'haze' | 'none';
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Half views the two stills were taken with; see tools/still.mjs. */
const STILL = { tall: { up: 0.80, aspect: 0.70 }, wide: { up: 0.62, aspect: 2.4 } };

/** Everything in front of the game: the signpost that is the main menu, the chart in her hands and the haze she travels in. */
export class Front {
  page: Page = 'none'; readonly cues = new Cues(); readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches; private stage = new Stage(); private chart = new Chart(this.stage); private pad = new Pad(); private game: Game | null = null; private from: 'menu' | 'game' = 'game'; private level = 0; private labels: HTMLElement[] = []; private done = 0;
  /** The board the lantern is at, the one asked for before the street was ready, and whether one has just been pressed. */
  picked = 0; private queued: Way | null = null; private busy = false; private boards: HTMLButtonElement[] = [];
  /** How far the player leans to look round the post, -1 to 1. */
  readonly glance = { x: 0, y: 0 };
  constructor() {
    this.chart.calm = this.calm; const nav = el('boards');
    BOARDS.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.name.toLowerCase(); b.title = ''; b.setAttribute('aria-description', o.tell); b.addEventListener('focus', () => this.choose(i)); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.choose(i); }); b.addEventListener('pointerdown', () => this.choose(i)); b.addEventListener('click', () => this.press(i)); nav.append(b); this.boards.push(b); });
    this.names();
    el('go').addEventListener('click', () => { if (this.chart.pick) void this.travel(this.chart.pick); }); el('shade').addEventListener('click', () => this.game?.sheet(false)); el('leave').addEventListener('click', () => this.back()); this.touchable(); addEventListener('keydown', (e) => this.key(e), { capture: true });
    for (const n of ['pointerdown', 'pointerup', 'touchend', 'click'] as const) addEventListener(n, () => this.cues.wake(), { capture: true, passive: true });
    addEventListener('resize', () => this.lay()); this.lay(); this.page = 'menu'; document.body.dataset.page = 'menu'; document.body.classList.add('loading'); this.words();
  }
  /** The places written on what she is holding, and a button for each. */
  private names() {
    const ports = el('ports'), marks = el('marks'), slab = this.chart.slab; ports.replaceChildren(); marks.replaceChildren(); this.labels = []; document.body.classList.toggle('slab', slab); el('chart').querySelector('h2')!.textContent = slab ? 'Old Marrow' : 'Map';
    for (const p of this.chart.places) { const b = document.createElement('button'), m = document.createElement('span'); b.type = 'button'; b.textContent = p.short || 'Unknown'; b.dataset.place = p.id; b.addEventListener('click', () => this.seal(p)); ports.append(b); m.textContent = p.short; if (p.shut) m.className = 'shut'; marks.append(m); this.labels.push(m); }
    const y = document.createElement('span'); y.id = 'you'; y.textContent = 'You'; marks.append(y); this.labels.push(y); if (slab) { const r = document.createElement('button'); r.type = 'button'; r.id = 'bell'; r.textContent = 'Ring to be hauled out'; r.addEventListener('click', () => { this.back(); this.game!.ring(); }); ports.append(r); }
  }
  private set at(p: Page) { this.page = p; document.body.dataset.page = p; }
  set sound(v: number) { this.cues.volume = v; }

  // ---- while the street is being built: a still of it, seen from the same spot, with the haze lifting
  progress(label: string, t: number) { this.done = t; el('haze').style.opacity = String(1 - 0.94 * smooth(0, 1, t)); el('way').style.transform = `scaleX(${t})`; if (!this.queued) el('tell').textContent = label; }
  attach(g: Game) {
    this.game = g; void this.chart.load().catch(() => {}); document.body.classList.remove('loading'); el('haze').style.opacity = '0'; const s = el('still'); s.classList.add('gone'); setTimeout(() => s.remove(), 1600); this.words();
    if (this.queued) { const i = BOARDS.findIndex((b) => b.id === this.queued); this.queued = null; setTimeout(() => this.press(i), 700); }
  }
  fail() { this.stage.run(null); this.at = 'none'; }

  // ---- the signpost
  /** Buttons over the painted boards, and the still scaled so that it lies exactly over what the lens will see. */
  private lay() {
    const w = innerWidth, h = innerHeight, a = w / h, all = boxes(a), mid = (k: number) => (all[k]![1] + all[k]![3] / 2) * h, room = Math.min(...all.slice(1).map((_, k) => mid(k + 1) - mid(k))); all.forEach(([x, y, bw, bh], i) => { const b = this.boards[i]!, tall = Math.min(room, Math.max(44, bh * h)), s = b.style; s.left = `${x * w}px`; s.width = `${bw * w}px`; s.height = `${tall}px`; s.top = `${(y + bh / 2) * h - tall / 2}px`; });
    const im = document.getElementById('picture') as HTMLImageElement | null; if (im) { const k = upright(a) ? STILL.tall : STILL.wide, ih = (h * k.up) / half(pose(a), a); im.style.height = `${ih}px`; im.style.width = `${ih * k.aspect}px`; }
  }
  private words() { const b = BOARDS[this.picked]!; if (this.queued) el('tell').textContent = `${b.name}: as soon as the street is awake`; else if (this.game) el('tell').textContent = b.tell; this.boards.forEach((e, i) => { e.classList.toggle('lit', i === this.picked); }); }
  private choose(i: number) { if (this.page !== 'menu' || this.busy || document.body.classList.contains('menu-sheet')) return; if (i !== this.picked) { this.picked = i; this.game?.choose(i); } this.words(); }
  private press(i: number) {
    if (this.page !== 'menu' || this.busy || document.body.classList.contains('menu-sheet')) return; this.choose(i); if (!this.game) { this.queued = BOARDS[i]!.id; this.words(); return; } void this.carry(i);
  }
  private async carry(i: number) {
    const g = this.game!, id = BOARDS[i]!.id; this.busy = true; g.press(i); await wait(this.calm ? 60 : 260); this.glance.x = this.glance.y = 0;
    if (id === 'settings') { document.body.classList.add('menu-sheet'); g.sheet(true); }
    else if (id === 'map') { this.busy = false; this.showChart('menu'); }
    else { this.boards.forEach((b) => b.blur()); if (id === 'marrow') { await g.descend(); this.at = 'none'; } else { this.at = 'none'; if (id === 'oda') g.meet(); else g.play(); } }
    this.busy = false;
  }
  async showMenu() { if (!this.game || this.page !== 'none' || this.busy) return; this.busy = true; if (await this.game.menu(0)) { this.picked = 0; this.at = 'menu'; this.words(); } this.busy = false; }
  sheetClosed() { document.body.classList.remove('menu-sheet'); }

  // ---- the chart
  showChart(from: 'menu' | 'game') {
    if (!this.game || (from === 'game' && this.page !== 'none')) return; this.from = from; this.game.hold(true); this.at = 'chart'; const w = this.game.where(); this.chart.you = w; const plan = this.game.plan(); if (plan) this.chart.you.yaw = plan.you[2]; this.chart.lay(plan); this.names(); this.chart.open(); if (plan && this.chart.mosaic.fresh) setTimeout(() => { if (this.page === 'chart') this.cues.stones(); }, this.calm ? 0 : 650); this.cues.paper(); this.tag(null); this.stage.run(this.tick);
    if (!this.chart.ready) void this.chart.load().catch(() => {});
  }
  private seal(p: Place | null) { if (this.page !== 'chart') return; if (p === this.chart.pick) p = null; this.chart.choose(p); if (p) { this.cues.knock(); this.cues.scratch(); } else this.cues.paper(0.4); this.tag(p); }
  private tag(p: Place | null) {
    const t = el('tag'); t.classList.toggle('on', !!p); t.inert = !p; document.body.classList.toggle('picked', !!p); for (const b of el('ports').querySelectorAll('[data-place]')) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.place === p?.id)); if (!p) return; const why = this.game!.stuck();
    el('tag-name').textContent = p.name; el('tag-tell').textContent = p.tell; el('tag-shut').textContent = why || (p.shut ? `${p.shut}. The door is there.` : ''); el('go').hidden = !!why; if (this.chart.slab) { const plan = this.chart.mosaic.plan, can = plan.fare(p.id as never) >= 0; el('go').hidden = !!why || !can; if (!can) el('tag-shut').textContent = ''; }
  }
  private back() { if (this.page !== 'chart') return; this.chart.close(); this.cues.paper(0.7); this.tag(null); document.body.dataset.page = 'closing'; }
  private closed() { this.at = this.from === 'menu' ? 'menu' : 'none'; this.stage.run(null); this.game!.hold(false); }
  private async travel(p: Place) { if (this.page !== 'chart' || this.game!.stuck()) return; if (this.chart.slab) { const id = p.id; this.back(); await wait(this.calm ? 40 : 380); await this.game!.walk(id); return; } await this.haze(() => this.game!.travel(p)); }

  // ---- the haze
  private moving = false; private phase: 'in' | 'full' | 'out' = 'in';
  /** Haze rolls in off the water over the chart, the work is done where nobody can see, and it passes on somewhere else. */
  private async haze(work: () => Promise<void> | void) {
    if (this.moving) return; this.moving = true; this.at = 'haze'; this.phase = 'in'; this.level = 0; this.cues.gust(0.9, 0.35, 1.3); this.stage.run(this.tick); while (this.level < 1) await wait(30);
    this.phase = 'full'; await wait(60); try { await work(); } catch (e) { console.error(e); } this.chart.up = 0; this.chart.close(); this.tag(null); this.phase = 'out'; this.game!.hold(false); while (this.level > 0) { await wait(40); if (this.page !== 'haze') break; if (this.level <= 0.3) document.body.dataset.page = 'none'; }
    if (this.page === 'haze') { this.at = 'none'; this.stage.run(null); } this.moving = false;
  }

  /** One frame of the chart or the haze. */
  private tick = (dt: number) => {
    this.pad.poll((c) => this.hit(c)); const t = performance.now() / 1000 % 1000, haze = this.page === 'haze', { gl } = this.stage;
    if (haze) this.level = this.phase === 'in' ? Math.min(1, this.level + dt / 0.9) : this.phase === 'out' ? Math.max(0, this.level - dt / 1.5) : 1;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (haze ? this.phase === 'in' : this.page === 'chart') { this.chart.draw(dt); this.mark(); if (!haze && this.chart.gone) { this.closed(); return; } }
    if (haze) drawHaze(this.stage, t, this.phase === 'in' ? smooth(0, 1, this.level) : this.level * this.level * (3 - 2 * this.level), this.phase === 'out');
  };
  /** Called by the game once a frame while the signpost is up. */
  beat() { if (this.page === 'menu') this.pad.poll((c) => this.hit(c)); }
  private mark() { const w = innerWidth, h = innerHeight, show = this.chart.up >= 1 && this.page === 'chart'; el('marks').classList.toggle('on', show); if (!show) return; this.labels.forEach((m, i) => { const p = this.chart.places[i], [x, y] = this.chart.screen(p ? p.seal : this.chart.here); m.style.transform = p && this.chart.slab ? `translate(${(x * w).toFixed(1)}px,${(this.chart.screen([p.seal[0], p.seal[1] + (p.id === 'heart' ? -0.079 : p.id === 'jaws' ? -0.083 : p.id === 'nest' ? -0.058 : -0.073)])[1] * h).toFixed(1)}px) translate(-50%,-50%)` : p ? `translate(${(x * w).toFixed(1)}px,${(y * h).toFixed(1)}px) translate(calc(${p.side < 0 ? '-100%' : '0%'} + ${p.side * (12 * this.chart.zoom + 5)}px),-50%)` : `translate(${(x * w).toFixed(1)}px,${(y * h).toFixed(1)}px) translate(-50%,14px)`; m.classList.toggle('picked', !!p && p === this.chart.pick); }); }

  // ---- hands
  private touchable() {
    const c = this.stage.el, down = new Map<number, [number, number]>(); let moved = 0, gap = 0; const at = (e: PointerEvent): [number, number] => [e.clientX / innerWidth, e.clientY / innerHeight];
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); down.set(e.pointerId, at(e)); if (down.size === 1) moved = 0; gap = 0; });
    c.addEventListener('pointermove', (e) => { const was = down.get(e.pointerId); if (!was) return; const now = at(e); moved += Math.hypot((now[0] - was[0]) * innerWidth, (now[1] - was[1]) * innerHeight); down.set(e.pointerId, now);
      if (this.page === 'chart') { if (down.size === 2) { const [a, b] = [...down.values()] as [[number, number], [number, number]], d = Math.hypot((a[0] - b[0]) * innerWidth, (a[1] - b[1]) * innerHeight); if (gap) this.chart.pinch(d / gap); gap = d; moved = 99; } else if (moved > 8) this.chart.drag(now[0] - was[0], now[1] - was[1]); } });
    const up = (e: PointerEvent) => { const p = down.get(e.pointerId); down.delete(e.pointerId); gap = 0; if (!p || e.type === 'pointercancel') return; if (this.page === 'chart' && moved < 9) { const f = this.chart.under(...p, 38); if (f !== this.chart.pick) this.seal(f); } };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', (e) => { if (this.page === 'chart') this.chart.pinch(Math.exp(-e.deltaY * 0.0012)); }, { passive: true });
    // Round the signpost: the mouse leans a little, a finger leans as far as it is dragged and lets go again.
    const m = el('menu'), from: { p: [number, number] | null } = { p: null }, lean = (x: number, y: number) => { if (!this.busy && this.page === 'menu') { this.glance.x = Math.max(-1, Math.min(1, x)); this.glance.y = Math.max(-1, Math.min(1, y)); } };
    m.addEventListener('pointerdown', (e) => { from.p = at(e); }); m.addEventListener('pointermove', (e) => { const p = at(e); if (e.pointerType === 'mouse') lean((p[0] - 0.5) * 0.6, (p[1] - 0.5) * 0.6); else if (from.p) lean((from.p[0] - p[0]) * 2.2, (from.p[1] - p[1]) * 2.2); });
    for (const n of ['pointerup', 'pointercancel'] as const) addEventListener(n, () => { if (from.p) { from.p = null; lean(0, 0); } });
  }
  private key(e: KeyboardEvent) {
    if (this.page === 'none' || e.ctrlKey || e.metaKey) return; this.cues.wake(); if (document.body.classList.contains('menu-sheet') || e.code === 'Tab') return;
    if ((e.code === 'Enter' || e.code === 'Space') && e.target instanceof HTMLButtonElement) { e.stopPropagation(); return; }
    e.stopPropagation(); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); if (!e.repeat) this.hit(e.code);
  }
  /** A key or pad button, on whichever page is up. */
  private hit(code: string) {
    if (document.body.classList.contains('menu-sheet')) { if (code === 'Escape') this.game?.sheet(false); return; }
    const right = code === 'ArrowRight' || code === 'ArrowDown' || code === 'KeyD' || code === 'KeyS', left = code === 'ArrowLeft' || code === 'ArrowUp' || code === 'KeyA' || code === 'KeyW', yes = code === 'Enter' || code === 'Space' || code === 'KeyE', n = BOARDS.length;
    if (this.page === 'menu') { if (right || left) { (document.activeElement as HTMLElement | null)?.blur(); this.choose((this.picked + (right ? 1 : n - 1)) % n); } else if (yes) this.press(this.picked); else if (code === 'KeyM') this.press(BOARDS.findIndex((b) => b.id === 'map')); }
    else if (this.page === 'chart') { const all = this.chart.places, i = this.chart.pick ? all.indexOf(this.chart.pick) : right ? -1 : 0; if (right || left) this.seal(all[(i + (right ? 1 : all.length - 1)) % all.length]!); else if (yes && this.chart.pick) void this.travel(this.chart.pick); else if (code === 'Escape' && this.chart.pick) this.seal(null); else if (code === 'Escape' || code === 'KeyM') this.back(); }
  }
  /** For tools/front.mjs. */
  get state() { return { page: this.page, board: BOARDS[this.picked]!.id, done: this.done, ready: !!this.game, busy: this.busy, pick: this.chart.pick?.id ?? null, up: this.chart.up, sound: this.cues.state, slab: this.chart.slab, seals: Object.fromEntries(this.chart.places.map((p) => [p.id, this.chart.screen(p.seal)])), you: this.chart.screen(this.chart.here) }; }
}
