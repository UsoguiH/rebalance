import mp4 from './art/intro.mp4?url';
import webm from './art/intro.webm?url';
import { Chart } from './chart';
import { Cues } from './cues';
import { Menu, ORDERS, type Order } from './menu';
import { PLACES, type Place } from './places';
import { Pad, Stage } from './stage';
import { drawTide } from './tide';

/** What the pages in front of the game ask of it. */
export interface Game {
  /** Into the street; the opening shot the first time. */ ashore(): Promise<void> | void; baths(): Promise<void>; meet(): Promise<void> | void; travel(p: Place): Promise<void>; sheet(on: boolean): void;
  where(): { s: number; t: number; yaw: number; below: boolean }; /** Why she cannot leave right now, if she cannot. */ stuck(): string; hold(on: boolean): void;
}
type Page = 'gate' | 'film' | 'menu' | 'chart' | 'tide' | 'none';
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Everything in front of the game: first tap, film, main menu, the chart in her hands and the tide that carries her. */
export class Front {
  page: Page = 'none'; readonly cues = new Cues(); private stage = new Stage(); private menu = new Menu(this.stage); private chart = new Chart(this.stage); private pad = new Pad(); private game: Game | null = null; private begin: () => void = () => {}; private calm = matchMedia('(prefers-reduced-motion: reduce)').matches; private queued: Order | null = null; private from: 'menu' | 'game' = 'game'; private level = 0; private wet = 0; private film = el<HTMLVideoElement>('film'); private labels: HTMLElement[] = []; private loadsMenu: Promise<void>; private stop: string | null = null; private keys = false; private fromLoad = 0;
  constructor() {
    this.loadsMenu = this.menu.load(); this.loadsMenu.catch(() => {}); const orders = el('orders'), ports = el('ports'), marks = el('marks');
    ORDERS.forEach((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${o.name}. ${o.tell}`; b.addEventListener('focus', () => { if (this.keys) this.move(i); }); b.addEventListener('click', () => this.order(i)); orders.append(b); });
    for (const p of PLACES) { const b = document.createElement('button'), m = document.createElement('span'); b.type = 'button'; b.textContent = p.short; b.dataset.place = p.id; b.addEventListener('click', () => this.choose(p)); ports.append(b); m.textContent = p.short; if (p.shut) m.className = 'shut'; marks.append(m); this.labels.push(m); }
    const y = document.createElement('span'); y.id = 'you'; y.textContent = 'You'; marks.append(y); this.labels.push(y);
    el('go').addEventListener('click', () => { if (this.chart.pick) void this.travel(this.chart.pick); }); el('shade').addEventListener('click', () => this.game?.sheet(false)); el('leave').addEventListener('click', () => this.back()); this.touchable(); addEventListener('keydown', (e) => this.key(e), { capture: true }); addEventListener('pointerdown', () => { this.keys = false; this.cues.wake(); }, { capture: true });
    for (const n of ['pointerup', 'touchend', 'click'] as const) addEventListener(n, () => this.cues.wake(), { capture: true, passive: true });
  }
  /** True while the game underneath should stand still. */
  get holds() { return this.page !== 'none'; }
  private set at(p: Page) { this.page = p; document.body.dataset.page = p; }

  // ---- first tap and film
  gate(begin: () => void) {
    this.begin = begin; this.at = 'gate'; const f = this.film, add = (src: string, type: string) => { const s = document.createElement('source'); s.src = src; s.type = type; f.append(s); }; add(mp4, 'video/mp4'); add(webm, 'video/webm'); f.load();
    el('gate').classList.toggle('calm', this.calm); el('begin').addEventListener('click', () => void this.roll(false)); el('quiet').addEventListener('click', () => void this.roll(true)); f.addEventListener('ended', () => this.showMenu()); f.addEventListener('error', () => { if (this.page === 'film') this.showMenu(); }, true); el('film-page').addEventListener('click', () => { if (this.page === 'film' && this.film.currentTime > 0.4) this.showMenu(); });
  }
  private async roll(calm: boolean) {
    if (this.page !== 'gate') return; this.calm = this.menu.calm = this.chart.calm = calm; this.cues.wake();
    if (calm) { this.begin(); this.showMenu(); return; }
    this.at = 'film'; const f = this.film; f.volume = Math.min(1, this.volume); f.muted = this.volume === 0;
    try { await Promise.race([f.play(), wait(6000).then(() => { throw new Error('slow'); })]); } catch { try { f.muted = true; await f.play(); } catch { if ((this.page as Page) === 'film') this.showMenu(); } }
    // Loading holds the page up for moments at a time. The film runs on regardless, so it starts first.
    await wait(260); this.begin();
  }
  private volume = 0.8;
  set sound(v: number) { this.volume = v; this.cues.volume = v; this.film.volume = Math.min(1, v); }
  progress(label: string, t: number) { this.fromLoad = t; this.menu.steam = t; if (!this.game) { this.menu.answer = t * 0.97; if (this.page === 'menu') this.words(); } void label; }
  attach(g: Game) { this.game = g; this.menu.answer = this.menu.lever / 6; void this.chart.load().catch(() => {}); this.words(); if (this.queued) { const q = this.queued; this.queued = null; void this.carry(q); } else if (this.page === 'menu') this.cues.bell(); }
  fail() { this.stage.run(null); this.film.pause(); void this.cues.music(false); this.at = 'none'; }

  // ---- main menu
  showMenu(at = 0) {
    this.film.pause(); this.at = 'menu'; this.stop = null; this.level = this.wet = 0; this.menu.busy = false; this.menu.to = at; this.menu.answer = this.game ? at / 6 : this.fromLoad * 0.97; this.menu.dim = 1; void this.cues.music(true, 0.05); this.game?.hold(true); this.words();
    void this.loadsMenu.then(() => { if (this.page === 'menu') this.stage.run(this.tick); }).catch((e: unknown) => { el('order-tell').textContent = e instanceof Error ? e.message : String(e); });
  }
  private words() {
    const o = ORDERS[this.menu.lever]!, n = el('order-name'), wait = !this.game; if (n.textContent !== o.name) { n.textContent = o.name; n.classList.remove('hit'); void n.offsetWidth; n.classList.add('hit'); }
    el('order-tell').textContent = this.stop ?? (wait ? `Raising steam  ${Math.round(this.fromLoad * 100)}%` : o.id === 'wait' ? 'Turn the lever' : o.id === 'ashore' && this.begun ? 'Back to where you stood' : o.tell);
    [...el('orders').children].forEach((b, i) => b.setAttribute('aria-current', String(i === this.menu.lever)));
  }
  private begun = false;
  /** Moves the lever without ringing the order through. */
  private move(i: number) { if (this.page !== 'menu' || this.menu.busy) return; const moved = i !== this.menu.lever; this.stop = null; this.menu.to = i; if (moved) this.cues.clunk(); if (this.game) this.menu.answer = i / 6; this.words(); }
  private order(i: number) { if (this.page !== 'menu' || this.menu.busy) return; this.move(i); const id = ORDERS[i]!.id; if (id === 'wait') { this.queued = null; return; } if (!this.game) { this.queued = id; this.stop = null; return; } void this.carry(id); }
  private async carry(id: Order) {
    const g = this.game!; if (id === 'wait' || this.menu.busy) return; this.menu.busy = true; this.menu.answer = ORDERS.findIndex((o) => o.id === id) / 6; await wait(this.calm ? 60 : 330); this.cues.bell(); await wait(this.calm ? 80 : 420); if (this.page !== 'menu') { this.menu.busy = false; return; }
    if (id === 'settings') { this.menu.busy = false; g.sheet(true); document.body.classList.add('menu-sheet'); return; }
    if (id === 'chart') { this.menu.busy = false; this.showChart('menu'); return; }
    this.begun = true; void this.cues.music(false, 1.1); await this.tide(() => (id === 'baths' ? g.baths() : id === 'oda' ? g.meet() : g.ashore())); this.menu.busy = false;
  }
  /** The sheet was shut; the lever goes back to stand by. */
  sheetClosed() { if (!document.body.classList.contains('menu-sheet')) return; document.body.classList.remove('menu-sheet'); if (this.page === 'menu') this.move(0); }

  // ---- the chart
  showChart(from: 'menu' | 'game') {
    if (!this.game || (from === 'game' && this.page !== 'none')) return; this.from = from; this.game.hold(true); this.at = 'chart'; const w = this.game.where(); this.chart.you = w; this.chart.open(); this.cues.paper(); this.tag(null); this.stage.run(this.tick);
    if (!this.chart.ready) void this.chart.load().catch(() => {}); if (from === 'menu') this.menu.dim = 1;
  }
  private choose(p: Place | null) { if (this.page !== 'chart') return; if (p === this.chart.pick) p = null; this.chart.choose(p); if (p) { this.cues.clunk(0.35); this.cues.scratch(); } else this.cues.paper(0.4); this.tag(p); }
  private tag(p: Place | null) {
    const t = el('tag'); t.classList.toggle('on', !!p); t.inert = !p; document.body.classList.toggle('picked', !!p); for (const b of el('ports').children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.place === p?.id)); if (!p) return; const why = this.game!.stuck();
    el('tag-name').textContent = p.name; el('tag-tell').textContent = p.tell; el('tag-shut').textContent = why || (p.shut ? `${p.shut}. The door is there.` : ''); el('go').hidden = !!why;
  }
  private back() { if (this.page !== 'chart') return; this.chart.close(); this.cues.paper(0.7); this.tag(null); document.body.dataset.page = 'closing'; }
  private closed() { if (this.from === 'menu') this.showMenu(); else { this.at = 'none'; this.stage.run(null); this.game!.hold(false); } }
  private async travel(p: Place) { if (this.page !== 'chart' || this.game!.stuck()) return; this.begun = true; if (this.from === 'menu') void this.cues.music(false, 1); await this.tide(() => this.game!.travel(p)); }

  // ---- the tide
  private moving = false; private under: Page = 'none'; private phase: 'rise' | 'full' | 'fall' = 'rise';
  /** The sea climbs over whatever is showing, the work is done where nobody can see, and it runs off again somewhere else. */
  private async tide(work: () => Promise<void> | void) {
    if (this.moving) return; this.moving = true; this.under = this.page; this.at = 'tide'; this.phase = 'rise'; this.level = 0; this.wet = 0; this.cues.tide(0.85, 0.35, 1.2); this.stage.run(this.tick); while (this.level < 1) await wait(30);
    this.phase = 'full'; await wait(60); try { await work(); } catch (e) { console.error(e); } this.chart.up = 0; this.chart.close(); this.tag(null); this.under = 'none'; this.phase = 'fall'; this.game!.hold(false); while (this.wet > 0.02 || this.level > 0) { await wait(40); if (this.page !== 'tide') break; if (this.level <= 0.02) document.body.dataset.page = 'none'; }
    if (this.page === 'tide') { this.at = 'none'; this.stage.run(null); } this.moving = false;
  }

  /** One frame of whichever page is up. */
  private tick = (dt: number) => {
    this.pad.poll((c) => this.press(c)); const t = performance.now() / 1000 % 1000, beat = this.cues.clock < 0 ? -1 : (this.cues.clock % this.cues.length) / this.cues.beat, tide = this.page === 'tide', { gl } = this.stage;
    if (tide) { if (this.phase === 'rise') this.level = Math.min(1, this.level + dt / 0.85); else if (this.phase === 'fall') { this.level = Math.max(0, this.level - dt / 1.15); this.wet = this.level > 0 ? 1 : Math.max(0, this.wet - dt / 1.5); } }
    const what = tide ? this.under : this.page, rise = tide ? smooth(0, 1, this.level) : 0; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (what === 'menu' || (what === 'chart' && this.from === 'menu')) { this.menu.dim += ((what === 'chart' && this.chart.up > 0 ? 0.20 : 1) - this.menu.dim) * (1 - Math.exp(-dt * 9)); if (Math.abs(1 - this.menu.dim) < 0.01) this.menu.dim = 1; this.menu.draw(dt, beat, rise); }
    if (what === 'chart') { this.chart.draw(dt, rise, true); this.mark(); if (!tide && this.chart.gone) { this.closed(); return; } }
    if (tide) drawTide(this.stage, t, this.phase === 'fall' ? smooth(0, 1, this.level) : rise, this.phase === 'rise' ? 1.1 + 5 * this.level ** 2 : this.phase === 'full' ? 12 : 2.2 + 9 * this.level ** 3, this.wet, true);
  };
  private mark() { const w = innerWidth, h = innerHeight, show = this.chart.up >= 1 && this.page === 'chart'; el('marks').classList.toggle('on', show); if (!show) return; this.labels.forEach((m, i) => { const p = PLACES[i], [x, y] = this.chart.screen(p ? p.seal : this.chart.here); m.style.transform = p ? `translate(${(x * w).toFixed(1)}px,${(y * h).toFixed(1)}px) translate(calc(${p.side < 0 ? '-100%' : '0%'} + ${p.side * (12 * this.chart.zoom + 5)}px),-50%)` : `translate(${(x * w).toFixed(1)}px,${(y * h).toFixed(1)}px) translate(-50%,14px)`; m.classList.toggle('picked', !!p && p === this.chart.pick); }); }

  // ---- hands
  private touchable() {
    const c = this.stage.el, down = new Map<number, [number, number]>(); let moved = 0, gap = 0; const at = (e: PointerEvent): [number, number] => [e.clientX / innerWidth, e.clientY / innerHeight];
    c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); down.set(e.pointerId, at(e)); if (down.size === 1) moved = 0; gap = 0; this.menu.wakeUp(); if (this.page === 'menu') { const s = this.menu.station(...at(e)); if (s >= 0) this.move(s); } });
    c.addEventListener('pointermove', (e) => { const was = down.get(e.pointerId); if (!was) return; const now = at(e); moved += Math.hypot((now[0] - was[0]) * innerWidth, (now[1] - was[1]) * innerHeight); down.set(e.pointerId, now);
      if (this.page === 'menu') { const s = this.menu.station(...now); if (s >= 0 && s !== this.menu.lever && moved > 10) this.move(s); }
      else if (this.page === 'chart') { if (down.size === 2) { const [a, b] = [...down.values()] as [[number, number], [number, number]], d = Math.hypot((a[0] - b[0]) * innerWidth, (a[1] - b[1]) * innerHeight); if (gap) this.chart.pinch(d / gap); gap = d; moved = 99; } else if (moved > 8) this.chart.drag(now[0] - was[0], now[1] - was[1]); } });
    const up = (e: PointerEvent) => { const p = down.get(e.pointerId); down.delete(e.pointerId); gap = 0; if (!p || e.type === 'pointercancel') return; if (this.page === 'menu') { if (this.menu.station(...p) >= 0) this.order(this.menu.lever); } else if (this.page === 'chart' && moved < 9) { const f = this.chart.under(...p, 38); if (f !== this.chart.pick) this.choose(f); } };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('wheel', (e) => { if (this.page === 'chart') this.chart.pinch(Math.exp(-e.deltaY * 0.0012)); else if (this.page === 'menu' && Math.abs(e.deltaY) > 20) this.move((this.menu.lever + (e.deltaY > 0 ? 1 : 5)) % 6); }, { passive: true });
  }
  private key(e: KeyboardEvent) {
    if (this.page === 'none' || e.ctrlKey || e.metaKey) return; this.cues.wake(); if (document.body.classList.contains('menu-sheet')) return; if (e.code === 'Tab') { this.keys = true; return; }
    if ((e.code === 'Enter' || e.code === 'Space') && e.target instanceof HTMLButtonElement) { this.keys = true; e.stopPropagation(); return; }
    e.stopPropagation(); if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); if (!e.repeat) this.press(e.code);
  }
  private press(code: string) {
    if (document.body.classList.contains('menu-sheet')) { if (code === 'Escape') this.game?.sheet(false); return; }
    if (this.page === 'film') { if (this.film.currentTime > 0.4) this.showMenu(); return; } if (this.page === 'gate') { if (code === 'Enter' || code === 'Space') void this.roll(this.calm); return; }
    const right = code === 'ArrowRight' || code === 'ArrowDown' || code === 'KeyD' || code === 'KeyS', left = code === 'ArrowLeft' || code === 'ArrowUp' || code === 'KeyA' || code === 'KeyW', yes = code === 'Enter' || code === 'Space' || code === 'KeyE';
    if (this.page === 'menu') { this.menu.wakeUp(); if (right || left) this.move((this.menu.lever + (right ? 1 : 5)) % 6); else if (yes) this.order(this.menu.lever); else if (code === 'KeyM' && this.game) this.order(3); else if (code === 'Escape' && this.begun) this.order(1); }
    else if (this.page === 'chart') { const i = this.chart.pick ? PLACES.indexOf(this.chart.pick) : right ? -1 : 0; if (right || left) this.choose(PLACES[(i + (right ? 1 : PLACES.length - 1)) % PLACES.length]!); else if (yes && this.chart.pick) void this.travel(this.chart.pick); else if (code === 'Escape' && this.chart.pick) this.choose(null); else if (code === 'Escape' || code === 'KeyM') this.back(); }
  }
  /** For tools/front.mjs. */
  get state() { return { page: this.page, lever: ORDERS[this.menu.lever]!.id, steam: this.fromLoad, ready: !!this.game, pick: this.chart.pick?.id ?? null, up: this.chart.up, sound: this.cues.state, music: this.cues.clock >= 0, film: this.film.currentTime, seals: Object.fromEntries(PLACES.map((p) => [p.id, this.chart.screen(p.seal)])), you: this.chart.screen(this.chart.here) }; }
}
