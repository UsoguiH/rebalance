import { Group, Vector3, type Mesh, type Object3D, type ShaderMaterial } from 'three';
import { buildBath } from '../audio/bath';
import type { Sound } from '../audio/sound';
import { Rng } from '../assets/rng';
import { Bout } from '../combat/bout';
import type { FollowCamera } from '../camera/follow';
import { loadModelSlot } from '../assets/slots';
import { buildAirs } from '../effects/airs';
import { Jets } from '../effects/jets';
import type { Puffs } from '../effects/puffs';
import { Chimer } from '../enemies/chimer/chimer';
import { loadChimers, type Eel } from '../enemies/chimer/model';
import type { Foe } from '../enemies/foe';
import { Keeper } from '../enemies/keeper/keeper';
import { loadKeeper, type Giant } from '../enemies/keeper/model';
import { loadTileback, type Beast } from '../enemies/tileback/model';
import { Tileback } from '../enemies/tileback/tileback';
import { SuppliedBeast } from '../enemies/supplied';
import type { Hero } from '../player/hero';
import { clamp, smooth } from '../player/motion';
import { U } from '../render/materials';
import type { Post } from '../render/post';
import type { SunShadows } from '../render/shadows';
import { FightHud } from '../ui/fight';
import { RunHud } from '../ui/run';
import type { Terrain } from '../world/collide';
import { Find, KIND, MOST, strew, TOOLS, worth, type Held } from './finds';
import { buildFountain } from './fountain';
import { buildHall } from './hall';
import type { Fixture, Room, RoomId } from './plan';
import type { Places } from './places';
import { ROOMS } from './rooms';
import { CX, CZ, HERE } from './shape';
import { SWIRL } from './water';

interface Parts { hero: Hero; follow: FollowCamera; puffs: Puffs; sound: Sound; post: Post; places: Places; shadows: SunShadows; street: Terrain; block: (p: Vector3) => boolean; fine: number; small: boolean; add: (o: Object3D) => void; pack: () => void }
export const TITLE: Record<RoomId, string> = { hall: 'The Old Baths', long: 'The Long Bath', cloak: 'The Cloakroom', boiler: 'The Boiler Hall', cistern: 'The Cistern', plunge: 'The Plunge', linen: 'The Linen Store', works: 'The Mosaic Workshop', drain: 'The Great Drain' };
const HAUL: Record<RoomId, number> = { hall: 1, long: 2, cloak: 3, boiler: 2, cistern: 3, plunge: 3, linen: 6, works: 2, drain: 0 };
/** Seconds from the first step down to high water, and from there to the end of it. */
export const LOW_TIDE = 16 * 60, SPILL = 34;
export type Offer = { text: string; code: 'leave' | 'on' | 'climb' | 'take' | 'use' | 'gate'; find?: Find; fix?: Fixture };
export interface Say { lost: (after: number) => Promise<void>; ui: { announce: (t: string) => void } }

/** The order of rooms for one run. The hall comes first, the workshop and the drain last; what listens is met by daylight before it is met in the dark. */
export function plot(seed: number): RoomId[] {
  const r = new Rng(seed); for (;;) { const m: RoomId[] = ['long', 'cloak', 'boiler', 'cistern', 'plunge', 'linen']; for (let i = m.length - 1; i > 0; i--) { const j = r.i(0, i); [m[i], m[j]] = [m[j]!, m[i]!]; } const at = (x: RoomId) => m.indexOf(x); if (at('long') < at('cistern') && at('long') < at('plunge') && at('linen') > 1 && Math.abs(at('linen') - at('cloak')) > 1) return ['hall', ...m, 'works', 'drain']; }
}

/** One run through the bathhouse: which room, what lives in it, what she carries, and how long before the sea comes back. */
export class Visit {
  room: Room | null = null; bout: Bout | null = null; readonly hud = new FightHud(); readonly run = new RunHud();
  route: RoomId[] = []; step = 0; seed = 1; /** Seconds since she came down. */ tide = 0; line = true; finds: Find[] = []; readonly pack: Held[] = []; beaten = false;
  private beast!: Beast; private eels: Eel[] = []; private makeEel!: (s: SunShadows) => Eel; private giant: Giant | null = null; private actors = new Group(); private other: SuppliedBeast | null = null; private airs: Mesh | null = null; private jets: Jets | null = null; private burn = 0;
  private rng = new Rng(5); private falls: { at: Vector3; t: number }[] = []; private drop: number[] = []; private gate = 0; opening = false; private pool: Vector3 | null = null; private spill = 0; private streetWet: Puffs['wet']; private streetFloor: Puffs['floor'];
  private base = 0; private levelTo = 0; private levelSpeed = 0.1; private rise = 0; private told = 0; private lamps: { power: number; at: number; i: number }[] = []; private full: number[] = []; private from = new Vector3();
  constructor(private p: Parts) { this.streetWet = p.puffs.wet; this.streetFloor = p.puffs.floor; this.run.onDrop = (i) => this.put(i); }
  get inside() { return this.p.places.inside; }
  /** Rooms still between her and the drain. */
  get left() { return this.route.length - 1 - this.step; }
  get here() { return this.room ? TITLE[this.room.id] : ''; }
  get next() { return this.route[this.step + 1]; }
  get kilos() { return TOOLS + this.pack.reduce((a, h) => a + h.kind.kg, 0); }

  /** Fetches what every room needs, then builds the first. The picture is dark while this runs. */
  async prepare(say: (t: number) => Promise<void>) {
    const { p } = this; if (!this.bout) {
      // Fetched first: if the connection fails, nothing has been half built.
      const [beast, bath, eel] = await Promise.all([loadTileback(p.shadows, p.fine, p.small), buildBath(() => new Promise((r) => setTimeout(r))), loadChimers(p.fine, p.small)]); await say(0.45);
      this.beast = beast; this.makeEel = eel; const other = await SuppliedBeast.load(p.shadows); this.other = other; this.actors.add(beast.puppet.mesh); if (other) this.actors.add(other.root);
      p.sound.learn(bath.shots, bath.loops, bath.hall); const near = new Vector3(), d = this;
      p.sound.sources.push({ loop: 'pour', at: () => d.pool ?? near.set(0, -99, 0), gain: () => (d.inside && d.pool ? 0.40 : 0), near: 1.7, far: 24 }, { loop: 'pour', at: () => d.room?.door ?? near, gain: () => (d.inside ? 0.5 * smooth(0.5, 0.9, d.tide / LOW_TIDE) + 0.9 * SWIRL.value.w : 0), near: 2.6, far: 30 }, { loop: 'steam', at: () => { const j = d.jets?.list.filter((q) => q.k > 0.3).sort((a, b) => a.at.distanceToSquared(p.hero.pos) - b.at.distanceToSquared(p.hero.pos))[0]; return j ? j.at : near.set(0, -99, 0); }, gain: () => (d.inside && d.jets ? 0.5 : 0), near: 1.3, far: 14 });
      const bout = new Bout({ hero: p.hero, puffs: p.puffs, sound: p.sound, follow: p.follow, post: p.post, hud: this.hud }); this.bout = bout; p.add(this.actors); p.add(bout.trail.mesh);
      bout.noise = (at, k) => this.noise(at, k); bout.onLost = () => { void this.say?.lost(2600); }; bout.onFell = (f) => this.fell(f); bout.onHurt = (heavy) => this.knock(heavy);
      bout.onWon = () => { p.sound.shot('toll', p.hero.pos.x, 2, p.hero.pos.z, 1); if (this.room!.opens === 'won') this.open(); if (this.room!.id === 'drain') this.beaten = true; };
      // Supplied weapons take the place of the built ones: same length, same grip.
      for (const [n, f] of [['pole', 'salvage_pole'], ['blade', 'pry_blade']] as const) { const m = await loadModelSlot('weapons/' + f); if (m) p.hero.weapons.replace(n, m.parts); }
    }
    this.seed = this.wish ?? (Date.now() % 1e9 | 0); this.route = plot(this.seed); this.step = 0; await this.build('hall', say); p.places.go(false);
  }
  /** For tests: the seed of the next run. */
  wish: number | null = null;
  private say: Say | null = null;
  wire(s: Say) { this.say = s; }

  /** Takes the old room down and puts the next one up. */
  private async build(id: RoomId, say: (t: number) => Promise<void>) {
    const { p } = this, { shadows, places } = p, seed = this.seed + this.step * 7919, r = new Rng(seed); if (id === 'drain' && !this.giant) { this.giant = await loadKeeper(shadows, p.fine, p.small); this.actors.add(this.giant.puppet.mesh, ...this.giant.gear); }
    this.clear(); await say(0.55); const h = id === 'hall' ? await buildHall(shadows, async () => { await say(0.6); }) : await ROOMS[id](seed, shadows, async () => { await say(0.65); }); await say(0.75);
    this.pool = null; if (id === 'hall') this.pool = (await buildFountain(h, shadows, p.fine)).pool.clone(); else if (h.spring) this.pool = h.spring.pool; await say(0.85);
    p.add(h.group); this.airs = buildAirs({ chimneys: [], fires: [], steam: h.steam, eaves: [] }, 1, true); p.add(this.airs); this.jets = h.jets ? new Jets(h.jets) : null; if (this.jets) p.add(this.jets.mesh); this.room = h; this.full = h.lamps.map((l) => l.power);
    const casts = [this.beast.puppet.cast, ...(this.other?.casts ?? []), ...this.eels.map((e) => e.puppet.cast), ...(this.giant?.casts ?? [])];
    places.open(h, [this.actors, this.airs, ...(this.jets ? [this.jets.mesh] : []), this.bout!.trail.mesh], casts, [this.actors, p.hero.group, this.airs, ...(this.jets ? [this.jets.mesh] : [])]);
    for (const { kind, nook } of strew(h.nooks, HAUL[id], r)) this.lay({ kind, broken: false }, nook.at, nook.yaw + r.j(0.4));
    this.drop = h.drips.map(() => this.rng.f(0.3, 4)); this.falls = []; await say(1);
  }
  private clear() {
    const { p } = this, h = this.room; for (const f of this.finds) { p.places.drop(f.mesh, f.casts); f.remove(); } this.finds = []; if (!h) return;
    h.group.removeFromParent(); for (const d of h.dispose) d(); if (this.airs) { this.airs.removeFromParent(); this.airs.geometry.dispose(); (this.airs.material as ShaderMaterial).dispose(); } if (this.jets) { this.jets.mesh.removeFromParent(); this.jets.dispose(); this.jets = null; } this.room = null;
  }
  /** Sets a find down. */
  private lay(held: Held, at: Vector3, yaw: number) { const f = new Find(held, at, yaw, this.p.shadows); this.p.add(f.mesh); this.p.places.add(f.mesh, f.casts); this.finds.push(f); return f; }

  /** The start of a run. */
  enter() {
    const { hero, puffs, places, sound } = this.p; places.go(true); this.tide = 0; this.line = true; this.beaten = false; this.told = 0; this.pack.length = 0; this.weigh();
    puffs.wet = (x, z) => HERE.depth(x, z) > 0.015; puffs.floor = (x, z) => HERE.floor(x, z);
    hero.others = (p) => { let hit = false; for (const f of this.bout!.foes) { if (!f.up || f.soft) continue; const dx = p.x - f.pos.x, dz = p.z - f.pos.z, d = Math.hypot(dx, dz), r = f.radius + 0.26; if (d >= r || d < 1e-4) continue; p.x += (dx / d) * (r - d); p.z += (dz / d) * (r - d); hit = true; } return hit; };
    sound.hall = true; hero.fight.armed = true; hero.fight.health = 100; this.arrive(); this.hud.on(true); this.run.on(true);
  }
  /** Through the gate and down: the next room, with the picture dark. */
  async onward(say: (t: number) => Promise<void>) { this.step++; const health = this.p.hero.fight.health; await this.build(this.route[this.step]!, say); this.p.hero.fight.health = Math.min(100, health + 25); this.arrive(); }
  /** She stands inside the door of this room, and everything in it is as it was. */
  private arrive() {
    const { hero, follow } = this.p, h = this.room!, health = hero.fight.health; HERE.floor = (x, z) => h.collider.bed(x, z); hero.world = follow.world = h.collider; this.gate = 0; this.opening = false; h.gate(0); SWIRL.value.set(0, 0, 0, 0); this.base = this.levelTo = h.water.level; this.lamps = [];
    h.call.open = () => this.open(); h.call.say = (t) => this.say?.ui.announce(t); h.call.sound = (k, at, f) => this.p.sound.shot(k, at.x, at.y, at.z, f); h.call.noise = (at, k) => this.noise(at, k); h.call.rest = (health, s) => { const F = hero.fight; F.health = Math.min(100, F.health + health); this.tide = Math.min(Math.max(this.tide, LOW_TIDE - 5), this.tide + s); this.p.sound.shot('take', hero.pos.x, 0.6, hero.pos.z, 1); }; h.call.level = (to, v) => { this.levelTo = to; this.levelSpeed = v; };
    // Lamps furthest from the way on go out first; the last one never does.
    const order = h.lamps.map((l, i) => ({ i, d: l.pos.distanceTo(h.exit) })).sort((a, b) => b.d - a.d); order.forEach(({ i }, k) => { h.lamps[i]!.power = this.full[i]!; if (k < order.length - 1) this.lamps.push({ power: this.full[i]!, i, at: 0.72 + 0.26 * ((k + 0.5) / Math.max(1, order.length - 1)) }); }); U.uOut.value.forEach((v) => v.set(0, -99, 0, 0));
    this.people(); hero.place(h.door.x, h.door.z, h.facing); this.bout!.reset(); hero.fight.health = health; this.hud.end(); this.water(0); this.lights(9);
    follow.foe = null; follow.snap({ pos: hero.pos, vel: hero.vel, yaw: hero.yaw, phase: 0, dodging: false }); this.p.pack(); this.run.goal(this.left ? 'The Great Drain' : 'Beat the Keeper', this.left ? `${this.left} room${this.left > 1 ? 's' : ''} below` : 'The last room');
  }
  /** Whoever lives here, where they live. */
  private people() {
    const h = this.room!, bout = this.bout!, out: Foe[] = []; let eel = 0; const events = (get: () => Foe) => bout.events(get); this.beast.puppet.mesh.visible = this.beast.puppet.cast.visible = false; if (this.other) this.other.root.visible = false; for (const e of this.eels) e.puppet.mesh.visible = e.puppet.cast.visible = false; if (this.giant) for (const o of [this.giant.puppet.mesh, ...this.giant.gear, ...this.giant.casts]) o.visible = false;
    for (const q of h.haunts) {
      let f!: Foe; const on = events(() => f);
      if (q.kind === 'chimer') { f = this.eel(eel++, q.at, q.yaw, on); }
      else if (q.kind === 'keeper') f = new Keeper(this.giant!, h, on, (at, yaw) => { const c = this.eel(eel++, at, yaw, bout.events(() => c)); bout.foes.push(c); c.hear(this.p.hero.pos, 30); return c; });
      else { const hard = q.kind === 'setter', t = new Tileback(this.beast, h.collider, on, hard ? 'The Setter' : undefined, hard ? 360 : undefined, hard); t.lie(q.at.x, q.at.z, q.yaw); f = t; if (this.other) { this.other.root.visible = true; } }
      for (const o of [...f.shown, ...f.casts]) o.visible = !(this.other && q.kind !== 'chimer' && q.kind !== 'keeper'); out.push(f);
    } bout.foes = out;
  }
  private eel(i: number, at: Vector3, yaw: number, on: ReturnType<Bout['events']>) { while (this.eels.length <= i) { const e = this.makeEel(this.p.shadows); this.eels.push(e); this.actors.add(e.puppet.mesh); this.p.places.add(e.puppet.mesh, e.puppet.cast); } const e = this.eels[i]!; e.puppet.mesh.visible = e.puppet.cast.visible = true; return new Chimer(e, this.room!.collider, on, at, yaw, this.seed + i * 13 + this.step); }

  /** Pulled back by her line once; the second time the water keeps what it wants. */
  again() { this.line = false; this.p.hero.fight.health = 70; this.arrive(); this.p.hero.fight.health = 70; this.say?.ui.announce('Your line held. Not twice'); }
  leave() {
    const { hero, follow, puffs, places, sound, street, block } = this.p; places.go(false); hero.world = follow.world = street; hero.others = block; hero.wade = 0; puffs.wet = this.streetWet; puffs.floor = this.streetFloor; sound.hall = false; follow.foe = null; hero.fight.armed = false; hero.fight.aim = null; hero.fight.reset(); this.hud.on(false); this.run.on(false); for (const n of U.uNear.value.slice(3)) n.y = -99; SWIRL.value.set(0, 0, 0, 0);
  }
  /** The end of it: what reached the street, in one line, and put by for the shop. */
  tally(how: 'climbed' | 'washed'): string {
    const all = [...this.pack]; if (how === 'washed') { const r = new Rng(this.seed + this.step); while (all.length > Math.floor(this.pack.length / 2)) all.splice(r.i(0, all.length - 1), 1); } const marks = all.reduce((a, h) => a + worth(h), 0);
    try { const was = JSON.parse(localStorage.getItem('ebbmarket.stock') ?? '[]') as unknown; localStorage.setItem('ebbmarket.stock', JSON.stringify([...(Array.isArray(was) ? was : []), ...all.map((h) => ({ id: h.kind.id, broken: h.broken }))].slice(-200))); } catch { /* private window */ }
    this.pack.length = 0; this.weigh(); const n = all.length, what = n ? `${n} find${n > 1 ? 's' : ''}, ${marks} marks` : 'nothing'; return how === 'washed' ? `Washed out with ${what}` : this.beaten ? `The Keeper is down. ${n ? `Hauled up ${what}` : ''}`.trim() : `Hauled up ${what}`;
  }

  open() { if (this.opening) return; this.opening = true; const g = this.room!.exit; this.p.sound.shot('gate', g.x, 1.6, g.z, 1); this.run.goal(this.next ? TITLE[this.next] : 'Climb out', this.next ? 'Through the gate' : 'Up the drain stair'); }
  /** Something was heard this far off. */
  private noise(at: Vector3, far: number) { for (const f of this.bout?.foes ?? []) f.hear?.(at, far); }
  /** One of her steps. Slow ones hardly carry. */
  heard(p: Vector3, force: number) { if (!this.inside || !this.room) return; const v = this.p.hero.pace, wet = HERE.depth(p.x, p.z) > 0.015; this.noise(p, (v < 1.9 ? 1.1 : v < 4.4 ? 4.6 : 8.5) * (wet ? 1.2 : 0.9) * (0.85 + 0.35 * this.p.hero.load) * (force > 1.4 ? 1.3 : 1)); }

  private fell(f: Foe) {
    const id = f instanceof Tileback ? 'plate' : f instanceof Keeper ? 'crown' : f instanceof Chimer && this.rng.chance(0.5) ? 'tongue' : ''; if (!id) return;
    const h = this.p.hero.pos, dx = h.x - f.pos.x, dz = h.z - f.pos.z, l = Math.hypot(dx, dz) || 1, at = new Vector3(f.pos.x + (dx / l) * (f.radius + 0.5), 0, f.pos.z + (dz / l) * (f.radius + 0.5)), wait = f instanceof Keeper ? 3600 : 1500; this.room!.collider.resolve(at, 0.35); const room = this.room;
    if (f instanceof Keeper) { at.set(CX, 0, CZ + 1.6); room!.collider.resolve(at, 0.35); }
    setTimeout(() => { if (this.room !== room || !this.inside) return; at.y = room!.collider.height(at.x, at.z); this.lay({ kind: KIND[id]!, broken: false }, at, this.rng.f(0, 6)); this.p.sound.shot('chips', at.x, 0.1, at.z, 0.7); }, wait);
  }
  /** A blow she takes goes through the pack as well. */
  private knock(heavy: boolean) { const frail = this.pack.filter((h) => !h.broken && this.rng.chance(h.kind.frail * (heavy ? 0.5 : 0.24))); const h = frail[0]; if (!h) return; h.broken = true; this.weigh(); const p = this.p.hero.pos; this.p.sound.shot('smash', p.x, 1.1, p.z, 1); setTimeout(() => this.say?.ui.announce(`${h.kind.name} broke`), 350); }
  private weigh() { this.p.hero.cargo = Math.min(1, this.kilos / MOST); this.run.pack(this.pack, this.kilos, MOST); }
  take(f: Find) {
    const { hero, sound } = this.p; if (this.kilos + f.held.kind.kg > MOST) { this.say?.ui.announce(`Too heavy: ${f.held.kind.kg} kg`); sound.shot('effort', f.at.x, 1.2, f.at.z, 0.8); return false; }
    this.finds.splice(this.finds.indexOf(f), 1); this.p.places.drop(f.mesh, f.casts); f.remove(); this.pack.push(f.held); this.weigh(); sound.shot('take', f.at.x, f.at.y, f.at.z, 1); hero.motion.lookToward(f.at, hero.pos); this.say?.ui.announce(`${f.held.broken ? 'Broken ' + f.held.kind.name.toLowerCase() : f.held.kind.name}, ${f.held.kind.kg} kg`); this.p.pack(); return true;
  }
  /** Out of the pack again, at her feet. */
  put(i: number) { const h = this.pack[i], { hero, sound } = this.p; if (!h || !this.inside || hero.fight.state === 'down') return; this.pack.splice(i, 1); const at = new Vector3(hero.pos.x + Math.sin(hero.yaw) * 0.55, 0, hero.pos.z + Math.cos(hero.yaw) * 0.55); this.room!.collider.resolve(at, 0.22); at.y = hero.world.height(at.x, at.z); this.lay(h, at, hero.yaw); this.weigh(); sound.shot('drop', at.x, at.y, at.z, Math.min(1.2, 0.5 + h.kind.kg / 8)); this.noise(at, 5 + h.kind.kg * 0.4); this.p.pack(); }

  /** `k` for the fighters, `dt` for water, gate and air. */
  update(k: number, dt: number) {
    const { puffs, post, sound, hero } = this.p, h = this.room!, t = U.uTime.value; this.bout!.update(k, dt); const f = this.bout!.foes.find((q) => q instanceof Tileback); if (f) this.other?.update(k, f as Tileback);
    if (this.opening && this.gate < 1) { this.gate = Math.min(1, this.gate + dt / 2.4); h.gate(smooth(0, 1, this.gate) * 0.98 + 0.02 * Math.abs(Math.sin(this.gate * 34)) * (1 - this.gate)); }
    if (hero.fight.state !== 'down') this.tide += dt; const late = this.tide / LOW_TIDE, wet = smooth(0.55, 0.8, late);
    h.drips.forEach((d, i) => { if ((this.drop[i]! -= dt) > 0) return; this.drop[i] = this.rng.f(1.2, 5.5) * (1 - 0.94 * wet); puffs.drip(d); this.falls.push({ at: d, t: Math.sqrt((2 * d.y) / 9.81) - 0.02 }); });
    for (const q of this.falls) q.t -= dt; while (this.falls.length && this.falls[0]!.t <= 0) { const { at } = this.falls.shift()!; if (puffs.wet(at.x, at.z)) post.ripple(at.x, at.z, t, 0.5); if (wet < 0.3 || this.rng.chance(0.25)) sound.shot('drip', at.x, 0, at.z, this.rng.f(0.5, 1)); }
    // Beads leaping where the thread of water lands in the basin.
    if (this.pool && (this.spill -= dt) < 0) { this.spill = 0.07; puffs.bead(this.pool); }
    this.water(dt); this.lights(dt); h.tick?.(dt, t);
    if (this.jets) { this.jets.update(dt); if ((this.burn -= dt) < 0) { const at = this.jets.touches(hero.pos, 1.0); if (at) { this.burn = 0.9; this.from.copy(at); this.bout!.scald(9, this.from); } } }
    // What the water does to her: it drags at her legs, more the deeper it is.
    hero.wade = smooth(0.10, 0.62, HERE.depth(hero.pos.x, hero.pos.z) - Math.max(0, hero.pos.y - HERE.floor(hero.pos.x, hero.pos.z)));
    for (const [at, id, text] of [[0.55, 1, 'Water is coming in'], [0.72, 2, 'The lamps are going'], [0.9, 3, 'High water soon'], [1, 4, 'High water. Get out']] as const) if (late >= at && this.told < id) { this.told = id; this.say?.ui.announce(text); sound.shot('toll', CX, 2, CZ, 0.8); }
    if (this.tide > LOW_TIDE + SPILL && hero.fight.state !== 'down') { this.line = false; hero.fight.hurt(999, true, new Vector3(hero.pos.x - Math.sin(hero.yaw), 0, hero.pos.z - Math.cos(hero.yaw)), hero); }
    this.run.tide(Math.max(0, LOW_TIDE - this.tide), clamp(late), dt);
  }
  private water(dt: number) {
    const h = this.room!, late = this.tide / LOW_TIDE; this.base += clamp(this.levelTo - this.base, -this.levelSpeed * dt, this.levelSpeed * dt); const to = 0.085 * smooth(0.52, 1, late) + 0.95 * smooth(LOW_TIDE, LOW_TIDE + SPILL, this.tide); this.rise = to;
    const y = this.base + this.rise; HERE.level = y; U.uRoom.value.z = y; const s = h.water.surface; if (s) { const m = s.material as ShaderMaterial, k = h.water.high - h.water.low > 0.2 || h.water.level < -0.06 ? 1 : smooth(0.03, 0.09, y - h.water.level); s.position.y = y; s.visible = k > 0.01; m.uniforms.uShow!.value = k; }
  }
  private lights(dt: number) {
    const h = this.room!, late = this.tide / LOW_TIDE; this.lamps.forEach((l, n) => { const s = h.lamps[l.i]!, off = late >= l.at; if (off && s.power === l.power && dt < 5) this.p.sound.shot('snuff', s.pos.x, s.pos.y, s.pos.z, 1); if (off) { s.power = Math.max(0, s.power - l.power * dt * 1.6); if (s.power < l.power * 0.45 && s.power > 0 && this.rng.chance(dt * 8)) s.power = l.power * 0.6; } if (n < 8) U.uOut.value[n]!.set(s.pos.x, s.pos.y, s.pos.z, 1 - s.power / l.power); });
  }

  /** What she can do from where she stands. */
  offer(): Offer | null {
    const p = this.p.hero.pos, h = this.room, b = this.bout!; if (!h || b.state === 'lost' || this.p.hero.fight.state === 'down') return null; const near = (q: Vector3, r: number) => Math.hypot(p.x - q.x, p.z - q.z) < r;
    let best: Find | null = null, d = 1.35; for (const f of this.finds) { const q = Math.hypot(p.x - f.at.x, p.z - f.at.z); if (q < d) { d = q; best = f; } }
    // What lies there goes before what can be turned or read, unless she cannot lift it or is standing right at the other.
    for (const f of h.fixtures) if (near(f.at, f.reach)) { const text = f.offer(); if (text && (!best || this.kilos + best.held.kind.kg > MOST || Math.hypot(p.x - f.at.x, p.z - f.at.z) < d - 0.5)) return { text, code: 'use', fix: f }; }
    if (best) return { text: `Take ${best.held.broken ? 'broken ' : ''}${best.held.kind.name.toLowerCase()}, ${best.held.kind.kg} kg`, code: 'take', find: best };
    if (this.opening && near(h.exit, 1.9)) return this.next ? { text: `On to ${TITLE[this.next].replace('The', 'the')}`, code: 'on' } : { text: 'Climb out to the street', code: 'climb' };
    if (!this.opening && h.opens === 'free' && near(h.exit, 2.1)) return { text: 'Raise the gate', code: 'gate' };
    if (b.state === 'fight') return null;
    if (h.ladder && near(h.ladder, 0.95)) return { text: 'Climb out to the street', code: 'climb' }; if (h.id === 'hall' && near(h.door, 1.5)) return { text: 'Back to the street', code: 'leave' }; return null;
  }
  /** Takes it, turns it, raises it. The rest is for whoever moves her between places. */
  use(o: Offer) { const at = this.room!.exit; if (o.code === 'take') this.take(o.find!); else if (o.code === 'use') o.fix!.use(); else if (o.code === 'gate') { this.open(); this.noise(at, 15); } }
}
