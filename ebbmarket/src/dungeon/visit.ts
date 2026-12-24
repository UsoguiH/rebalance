import { Group, Vector3, type Mesh, type Object3D, type ShaderMaterial } from 'three';
import { buildBath } from '../audio/bath';
import type { Sound } from '../audio/sound';
import { Rng } from '../assets/rng';
import { Bout } from '../combat/bout';
import { ITEMS, type ItemId } from '../combat/kit';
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
import { born, KINDS } from '../enemies/tileback/kinds';
import { loadTilebacks, type Beast } from '../enemies/tileback/model';
import { Tileback } from '../enemies/tileback/tileback';
import { SuppliedBeast } from '../enemies/supplied';
import type { Hero } from '../player/hero';
import { clamp, smooth } from '../player/motion';
import { U } from '../render/materials';
import type { Post } from '../render/post';
import type { SunShadows } from '../render/shadows';
import type { Mark } from '../ui/compass';
import { FightHud, type Worth } from '../ui/fight';
import { LootPanel, type Haul } from '../ui/loot';
import { RunHud, rowsOf } from '../ui/run';
import type { Terrain } from '../world/collide';
import { muster } from './crew';
import { Find, KIND, MOST, strew, TOOLS, worth, type Held } from './finds';
import { Lift, RIM } from './lift';
import type { Plan } from '../front/hide';
import type { Fixture, Haunt, Room, RoomId } from './plan';
import type { Places } from './places';
import { ROOMS } from './rooms';
import { CX, CZ, HERE } from './shape';
import { SWIRL } from './water';
import { hops, weave, type Port, type Spot, type Web } from './web';

interface Parts { hero: Hero; follow: FollowCamera; puffs: Puffs; sound: Sound; post: Post; places: Places; shadows: SunShadows; street: Terrain; block: (p: Vector3) => boolean; fine: number; small: boolean; add: (o: Object3D) => void; pack: () => void }
export const TITLE: Record<RoomId, string> = { jaws: 'The Jaws', ribs: 'The Rib Gallery', ship: 'The Swallowed Ship', vents: 'The Hot Vents', kelp: 'The Kelp Hollow', pearl: 'The Pearl Well', camp: 'The Hunters’ Camp', nest: 'The Nest', heart: 'The Old Heart' };
const HAUL: Record<RoomId, number> = { jaws: 1, ribs: 2, ship: 3, vents: 2, kelp: 3, pearl: 3, camp: 6, nest: 2, heart: 0 };
/** Seconds from the first step down to high water, and from there to the end of it. */
export const LOW_TIDE = 16 * 60, SPILL = 34;
export type Offer = { text: string; code: 'leave' | 'on' | 'aside' | 'back' | 'climb' | 'take' | 'use' | 'gate' | 'search'; find?: Find; fix?: Fixture };
/** Something she has brought down, and what is still to be had from it. */
interface Remains { foe: Foe; name: string; at: Vector3; parts: string[]; ready: number; reach: number }
export interface Say { lost: (after: number) => Promise<void>; ui: { announce: (t: string) => void } }

/** What a room is like when she is not in it. */
export interface Kept { open: boolean; dead: Set<number>; crew: Haunt[] | null; finds: { held: Held; at: Vector3; yaw: number }[] | null; /** Which room its entry leads back to, and which opening of that room. */ from: { id: RoomId; port: Port } | null; /** Its hatch was opened from the other side. */ calm: boolean }
const ORDER: RoomId[] = ['jaws', 'ribs', 'ship', 'vents', 'kelp', 'pearl', 'camp', 'nest', 'heart'];
/** Seconds of tide a walk back through one room costs. */
export const WALK_BACK = 12;

/** One hunt through Old Marrow: which room, what lives in it, what she carries, and how long before the sea comes back. */
export class Visit {
  room: Room | null = null; bout: Bout | null = null; readonly hud = new FightHud(); readonly run = new RunHud(); readonly loot = new LootPanel();
  web: Web = new Map(); id: RoomId = 'jaws'; /** Rooms she has stood in, in that order. */ readonly seen: RoomId[] = []; readonly kept = new Map<RoomId, Kept>(); seed = 1; /** Seconds since she came down. */ tide = 0; line = true; finds: Find[] = []; readonly pack: Held[] = []; beaten = false;
  private beasts: Beast[] = []; private makeBeast!: (s: SunShadows) => Beast; lift!: Lift; private index = new Map<Foe, number>(); private count = ''; private scalded = new WeakMap<Foe, number>(); private safe = false; private eels: Eel[] = []; private makeEel!: (s: SunShadows) => Eel; private giant: Giant | null = null; private actors = new Group(); private other: SuppliedBeast | null = null; private airs: Mesh | null = null; private jets: Jets | null = null; private burn = 0;
  private rng = new Rng(5); private falls: { at: Vector3; t: number }[] = []; private drop: number[] = []; private gate = 0; opening = false; private pool: Vector3 | null = null; private remains: Remains[] = []; private spill = 0; private streetWet: Puffs['wet']; private streetFloor: Puffs['floor'];
  private base = 0; private levelTo = 0; private levelSpeed = 0.1; private rise = 0; private told = 0; private lamps: { power: number; at: number; i: number }[] = []; private full: number[] = []; private from = new Vector3();
  constructor(private p: Parts) { this.streetWet = p.puffs.wet; this.streetFloor = p.puffs.floor; this.run.onDrop = (i) => this.put(i); }
  /** Between rooms there is nothing to run: the old one is gone and she does not stand in the new one yet. */
  private ready = false;
  get inside() { return this.p.places.inside; }
  get spot(): Spot { return this.web.get(this.id)!; }
  get keep(): Kept { return this.keepOf(this.id); }
  private keepOf(id: RoomId): Kept { let k = this.kept.get(id); if (!k) this.kept.set(id, (k = { open: false, dead: new Set(), crew: null, finds: null, from: null, calm: false })); return k; }
  /** Rooms still between her and the drain. */
  get left() { return 5 - this.spot.col; }
  get here() { return this.room ? TITLE[this.room.id] : ''; }
  /** She knows what lies there: she has been in it, or in a room that opens on it. */
  knows(id: RoomId) { return this.seen.includes(id) || this.seen.some((q) => { const s = this.web.get(q)!; return s.on === id || s.aside === id; }); }
  /** Where an opening of this room leads. */
  beyond(port: Port): { id: RoomId; port: Port } | null { const s = this.spot; if (port === 'door') return this.keep.from; const id = port === 'gate' ? s.on : s.aside; return id ? { id, port: port === 'hatch' && this.web.get(id)!.col === s.col ? 'hatch' : 'door' } : null; }
  get kilos() { return TOOLS + this.pack.reduce((a, h) => a + h.kind.kg, 0); }

  /** Fetches what every room needs, then builds the first. The picture is dark while this runs. */
  async prepare(say: (t: number) => Promise<void>) {
    const { p } = this; if (!this.bout) {
      // Fetched first: if the connection fails, nothing has been half built.
      const [beast, bath, eel] = await Promise.all([loadTilebacks(p.fine, p.small), buildBath(() => new Promise((r) => setTimeout(r))), loadChimers(p.fine, p.small)]); await say(0.45);
      this.makeBeast = beast; this.makeEel = eel; const other = await SuppliedBeast.load(p.shadows); this.other = other; if (other) this.actors.add(other.root);
      p.sound.learn(bath.shots, bath.loops, bath.hall); const near = new Vector3(), d = this;
      p.sound.sources.push({ loop: 'pour', at: () => d.pool ?? near.set(0, -99, 0), gain: () => (d.inside && d.pool ? 0.40 : 0), near: 1.7, far: 24 }, { loop: 'pour', at: () => d.room?.door ?? near, gain: () => (d.inside ? 0.5 * smooth(0.5, 0.9, d.tide / LOW_TIDE) + 0.9 * SWIRL.value.w : 0), near: 2.6, far: 30 }, { loop: 'steam', at: () => { const j = d.jets?.list.filter((q) => q.k > 0.3).sort((a, b) => a.at.distanceToSquared(p.hero.pos) - b.at.distanceToSquared(p.hero.pos))[0]; return j ? j.at : near.set(0, -99, 0); }, gain: () => (d.inside && d.jets ? 0.5 : 0), near: 1.3, far: 14 });
      const bout = new Bout({ hero: p.hero, puffs: p.puffs, sound: p.sound, follow: p.follow, post: p.post, hud: this.hud }); this.bout = bout; this.actors.add(bout.tiles.group); this.lift = new Lift(p.shadows, { sound: (k, q, f, rate) => p.sound.shot(k, q.x, q.y, q.z, f, rate ? { rate } : {}), dust: (q, k) => p.puffs.burst(q, k), shake: (k) => p.follow.shake(k) }); this.actors.add(this.lift.group); p.add(this.actors); p.add(bout.trail.mesh);
      bout.noise = (at, k) => this.noise(at, k); bout.onLost = () => { void this.say?.lost(2600); }; bout.onFell = (f) => this.fell(f); bout.onDull = (to) => { if (to < 0.3) this.say?.ui.announce(to > 0 ? 'Her edge is dull' : 'Her edge is gone'); }; bout.onHurt = (heavy) => this.knock(heavy);
      bout.onWon = () => { p.sound.shot('toll', p.hero.pos.x, 2, p.hero.pos.z, 1); if (this.room!.opens === 'won') this.open(); if (this.room!.id === 'heart') { this.beaten = true; setTimeout(() => { if (this.inside) { this.run.banner('Hunt complete', 'The Marrow Keeper', 'Carve what you can, then climb out', 'done'); p.sound.shot('won', p.hero.pos.x, 2, p.hero.pos.z, 1); } }, 700); } };
      // Supplied weapons take the place of the built ones: same length, same grip.
      for (const [n, f] of [['pole', 'salvage_pole'], ['blade', 'pry_blade']] as const) { const m = await loadModelSlot('weapons/' + f); if (m) p.hero.weapons.replace(n, m.parts); }
    }
    this.seed = this.wish ?? (Date.now() % 1e9 | 0); this.web = weave(this.seed); this.id = 'jaws'; this.seen.length = 0; this.kept.clear(); this.arriveBy = 'door'; await this.build('jaws', say); p.places.go(false);
  }
  /** For tests: the seed of the next run. */
  wish: number | null = null;
  private say: Say | null = null;
  wire(s: Say) { this.say = s; }

  /** Takes the old room down and puts the next one up. */
  private async build(id: RoomId, say: (t: number) => Promise<void>) {
    const { p } = this, { shadows, places } = p, seed = this.seed + ORDER.indexOf(id) * 7919, r = new Rng(seed); if (id === 'heart' && !this.giant) { this.giant = await loadKeeper(shadows, p.fine, p.small); this.actors.add(this.giant.puppet.mesh, ...this.giant.gear); }
    this.ready = false; this.clear(); await say(0.55); const h = await ROOMS[id](seed, shadows, async () => { await say(0.65); }); await say(0.75);
    this.pool = h.spring?.pool ?? null; await say(0.85);
    p.add(h.group); this.airs = buildAirs({ chimneys: [], fires: h.fires, steam: h.steam, eaves: [] }, 1, true); p.add(this.airs); this.jets = h.jets ? new Jets(h.jets) : null; if (this.jets) p.add(this.jets.mesh); this.room = h; this.full = h.lamps.map((l) => l.power);
    this.crew(h, seed); const casts = [this.lift.casts, ...this.beasts.map((e) => e.puppet.cast), ...(this.other?.casts ?? []), ...this.eels.map((e) => e.puppet.cast), ...(this.giant?.casts ?? [])];
    places.open(h, [this.actors, this.airs, ...(this.jets ? [this.jets.mesh] : []), this.bout!.trail.mesh], casts, [this.actors, p.hero.group, this.airs, ...(this.jets ? [this.jets.mesh] : [])]);
    const K = this.keepOf(id); if (K.finds) for (const f of K.finds) this.lay(f.held, f.at, f.yaw); else for (const { kind, nook } of strew(h.nooks, HAUL[id], r)) this.lay({ kind, broken: false }, nook.at, nook.yaw + r.j(0.4));
    this.drop = h.drips.map(() => this.rng.f(0.3, 4)); this.falls = []; await say(1);
  }
  private clear() {
    const { p } = this, h = this.room; this.lift.clear(); this.remains = []; this.loot.show(null, false); this.bout?.tiles.clear(); if (h && this.kept.has(h.id)) this.keepOf(h.id).finds = this.finds.map((f) => ({ held: f.held, at: f.at.clone(), yaw: f.yaw })); for (const f of this.finds) { p.places.drop(f.mesh, f.casts); f.remove(); } this.finds = []; if (!h) return;
    h.group.removeFromParent(); for (const d of h.dispose) d(); if (this.airs) { this.airs.removeFromParent(); this.airs.geometry.dispose(); (this.airs.material as ShaderMaterial).dispose(); } if (this.jets) { this.jets.mesh.removeFromParent(); this.jets.dispose(); this.jets = null; } this.room = null;
  }
  /** Sets a find down. */
  private lay(held: Held, at: Vector3, yaw: number) { const f = new Find(held, at, yaw, this.p.shadows); this.p.add(f.mesh); this.p.places.add(f.mesh, f.casts); this.finds.push(f); return f; }

  /** The start of a run. */
  enter() {
    const { hero, puffs, places, sound } = this.p; places.go(true); this.tide = 0; this.line = true; this.beaten = false; this.told = 0; this.pack.length = 0; this.weigh();
    puffs.wet = (x, z) => HERE.depth(x, z) > 0.015; puffs.floor = (x, z) => HERE.floor(x, z);
    hero.others = (p) => { let hit = false; for (const f of this.bout!.foes) { if (!f.up || f.soft) continue; const dx = p.x - f.pos.x, dz = p.z - f.pos.z, d = Math.hypot(dx, dz), r = f.radius + 0.26; if (d >= r || d < 1e-4) continue; p.x += (dx / d) * (r - d); p.z += (dz / d) * (r - d); hit = true; } return hit; };
    sound.hall = true; hero.fight.armed = true; hero.fight.health = 100; hero.fight.kit.fill(); this.arrive(); this.hud.on(true); this.run.on(true); setTimeout(() => { if (this.inside) { this.run.banner('The hunt begins', 'Old Marrow', 'Bring down the Marrow Keeper before high water', 'start'); sound.shot('hunt', hero.pos.x, 2, hero.pos.z, 0.9); } }, 500);
  }
  private arriveBy: Port = 'door';
  /** Through one of this room's openings, with the picture dark. */
  async through(port: Port, say: (t: number) => Promise<void>) { const to = this.beyond(port); if (!to) return; const was = this.id; if (port !== 'door' && to.port === 'door') this.keepOf(to.id).from = { id: was, port }; if (to.port === 'hatch') this.keepOf(to.id).calm = true; await this.go(to.id, to.port, say); }
  /** Into a room by one of its openings. */
  async go(id: RoomId, port: Port, say: (t: number) => Promise<void>) { const F = this.p.hero.fight, health = F.health, fresh = !this.seen.includes(id); await this.build(id, say); this.id = id; this.arriveBy = port; F.health = fresh ? Math.min(100, health + 20) : health; this.arrive(); }
  /** What she knows of the house, for the map in her hands. */
  plan(): Plan {
    const h = this.room!, hero = this.p.hero, w = Math.max(1, h.max.x - h.min.x - 5) / 2, d = Math.max(1, h.max.z - h.min.z - 5) / 2, c = (v: number) => Math.max(-1, Math.min(1, v)); const rooms: Plan['rooms'] = new Map();
    for (const id of this.web.keys()) { const K = this.kept.get(id), on = id === this.id; rooms.set(id, { title: TITLE[id], open: !!K?.open, foes: on ? this.bout!.foes.filter((f) => f.alive).length : K?.crew ? K.crew.length - K.dead.size : 0, finds: on ? this.finds.length : K?.finds?.length ?? 0 }); }
    return { seed: this.seed, web: this.web, at: this.id, seen: [...this.seen], knows: (id) => this.knows(id), rooms, fare: (id) => this.fare(id), tide: this.tide / LOW_TIDE, you: [c(-(hero.pos.x - CX) / w), c(-(hero.pos.z - CZ) / d), Math.atan2(-Math.sin(hero.yaw), Math.cos(hero.yaw))] };
  }
  /** What walking back to a room costs in tide, or -1 if there is no way. */
  fare(id: RoomId) { if (id === this.id || !this.seen.includes(id)) return -1; const n = hops(this.web, this.id, id, (q) => this.seen.includes(q)); return n < 0 ? -1 : n * WALK_BACK; }
  /** She stands inside the door of this room, and everything in it is as it was. */
  private arrive() {
    const { hero, follow } = this.p, h = this.room!, health = hero.fight.health; HERE.floor = (x, z) => h.collider.bed(x, z); hero.world = follow.world = h.collider; const K = this.keep; if (!this.seen.includes(this.id)) this.seen.push(this.id); this.opening = K.open; this.gate = K.open ? 1 : 0; h.gate(this.gate); h.hatch?.set(K.open || K.calm ? 1 : 0); this.count = ''; this.safe = false; SWIRL.value.set(0, 0, 0, 0); this.base = this.levelTo = h.water.level; this.lamps = [];
    h.call.open = () => this.open(); h.call.say = (t) => this.say?.ui.announce(t); h.call.sound = (k, at, f) => this.p.sound.shot(k, at.x, at.y, at.z, f); h.call.noise = (at, k) => this.noise(at, k); h.call.rest = (health, s) => { const F = hero.fight; F.health = Math.min(100, F.health + health); F.sore = 0; F.kit.fill(); this.tide = Math.min(Math.max(this.tide, LOW_TIDE - 5), this.tide + s); this.p.sound.shot('take', hero.pos.x, 0.6, hero.pos.z, 1); }; h.call.level = (to, v) => { this.levelTo = to; this.levelSpeed = v; };
    // Lamps furthest from the way on go out first; the last one never does.
    const order = h.lamps.map((l, i) => ({ i, d: l.pos.distanceTo(h.exit) })).sort((a, b) => b.d - a.d); order.forEach(({ i }, k) => { h.lamps[i]!.power = this.full[i]!; if (k < order.length - 1) this.lamps.push({ power: this.full[i]!, i, at: 0.72 + 0.26 * ((k + 0.5) / Math.max(1, order.length - 1)) }); }); U.uOut.value.forEach((v) => v.set(0, -99, 0, 0));
    this.people(); const D = this.arriveBy === 'gate' ? { at: h.exit, yaw: Math.atan2(CX - h.exit.x, CZ - h.exit.z) } : this.arriveBy === 'hatch' && h.hatch ? { at: h.hatch.at, yaw: h.hatch.facing } : { at: h.door, yaw: h.facing }; hero.place(D.at.x, D.at.z, D.yaw); this.bout!.reset(); hero.fight.health = health; this.hud.end(); this.water(0); this.lights(9);
    follow.foe = null; follow.snap({ pos: hero.pos, vel: hero.vel, yaw: hero.yaw, phase: 0, dodging: false }); this.p.pack(); this.ready = true; this.goal();
  }
  /** What to do here, in a few words; said again only when it changes. */
  private goal() {
    const h = this.room!, foes = this.bout!.foes, n = foes.filter((f) => f.alive).length, fight = this.bout!.state === 'fight', s = this.spot, key = `${this.id}|${n}|${fight}|${this.opening}|${this.lift.way}`; if (key === this.count) return; this.count = key; this.run.depth(this.seen.length); const w = this.lift.way;
    if (w === 'called' || w === 'coming') this.run.goal('The haul board', 'On its way down'); else if (w === 'down' || w === 'up') this.run.goal('The haul board', 'Step on it');
    else if (this.id === 'heart') this.run.goal(n ? 'Slay the Marrow Keeper' : 'Climb out', n ? 'Strike the heart when it opens' : 'By the light, up the throat');
    else if (n && (fight || h.opens === 'won') && !this.opening) this.run.goal(fight ? 'Clear the room' : 'They sleep', `${n} left`);
    else this.run.goal('Reach the Old Heart', this.opening && s.aside ? 'Two ways on' : `${this.left} room${this.left > 1 ? 's' : ''} deeper`);
  }
  /** Who lives here on this run. Fixed the first time she comes in. */
  private crew(h: Room, seed: number) { const K = this.keepOf(h.id); K.crew ??= muster(h, seed, this.web.get(h.id)!.col); for (const n = K.crew.filter((q) => q.kind in KINDS).length; this.beasts.length < n;) { const e = this.makeBeast(this.p.shadows); this.beasts.push(e); this.actors.add(e.puppet.mesh); } for (const e of this.beasts) e.puppet.mesh.visible = e.puppet.cast.visible = false; }
  /** Whoever is still alive here, where they live. */
  private people() {
    const h = this.room!, K = this.keep, bout = this.bout!, out: Foe[] = []; let eel = 0, n = 0; const events = (get: () => Foe) => bout.events(get); this.index.clear(); if (this.other) this.other.root.visible = false; for (const e of [...this.beasts, ...this.eels]) e.puppet.mesh.visible = e.puppet.cast.visible = false; if (this.giant) for (const o of [this.giant.puppet.mesh, ...this.giant.gear, ...this.giant.casts]) o.visible = false;
    K.crew!.forEach((q, i) => {
      if (K.dead.has(i)) return; let f!: Foe; const on = events(() => f);
      if (q.kind === 'chimer') { f = this.eel(eel++, q.at, q.yaw, on); }
      else if (q.kind === 'keeper') f = new Keeper(this.giant!, h, on, (at, yaw) => { const c = this.eel(eel++, at, yaw, bout.events(() => c)); bout.foes.push(c); c.hear(this.p.hero.pos, 30); return c; });
      else { const t = new Tileback(this.beasts[n++]!, h.collider, on, born(KINDS[q.kind], this.seed + i * 31), this.seed + i * 31); if (q.pit) t.lie(q.at.x, q.at.z, q.yaw); else t.curl(q.at.x, q.at.z, q.yaw); f = t; if (this.other && q.kind === 'tileback') this.other.root.visible = true; }
      for (const o of [...f.shown, ...f.casts]) o.visible = !(this.other && q.kind === 'tileback'); out.push(f); this.index.set(f, i);
    }); if (!K.crew!.some((q, i) => q.pit && !K.dead.has(i))) h.collider.covered = false; bout.foes = out;
  }
  private eel(i: number, at: Vector3, yaw: number, on: ReturnType<Bout['events']>) { while (this.eels.length <= i) { const e = this.makeEel(this.p.shadows); this.eels.push(e); this.actors.add(e.puppet.mesh); this.p.places.add(e.puppet.mesh, e.puppet.cast); } const e = this.eels[i]!; e.puppet.mesh.visible = e.puppet.cast.visible = true; return new Chimer(e, this.room!.collider, on, at, yaw, this.seed + i * 13); }

  /** Pulled back by her line once; the second time the water keeps what it wants. */
  again() { this.line = false; this.p.hero.fight.health = 70; this.lift.clear(); this.arrive(); this.p.hero.fight.health = 70; this.say?.ui.announce('Your line held. Not twice'); }
  leave() {
    const { hero, follow, puffs, places, sound, street, block } = this.p; this.lift.clear(); this.bout!.tiles.clear(); places.go(false); hero.world = follow.world = street; hero.others = block; hero.wade = 0; puffs.wet = this.streetWet; puffs.floor = this.streetFloor; sound.hall = false; follow.foe = null; hero.fight.armed = false; hero.fight.aim = null; hero.fight.reset(); this.hud.on(false); this.run.on(false); this.loot.show(null, false); for (const n of U.uNear.value.slice(3)) n.y = -99; SWIRL.value.set(0, 0, 0, 0);
  }
  /** The end of it: what reached the street, in one line, and put by for the shop. */
  tally(how: 'climbed' | 'washed' | 'hauled'): string {
    const all = [...this.pack]; if (how === 'washed') { const r = new Rng(this.seed + this.seen.length); while (all.length > Math.floor(this.pack.length / 2)) all.splice(r.i(0, all.length - 1), 1); } const marks = all.reduce((a, h) => a + worth(h), 0);
    try { const was = JSON.parse(localStorage.getItem('ebbmarket.stock') ?? '[]') as unknown; localStorage.setItem('ebbmarket.stock', JSON.stringify([...(Array.isArray(was) ? was : []), ...all.map((h) => ({ id: h.kind.id, broken: h.broken }))].slice(-200))); } catch { /* private window */ }
    this.pack.length = 0; this.weigh(); const n = all.length, what = n ? `${n} find${n > 1 ? 's' : ''}, ${marks} marks` : 'nothing'; return how === 'washed' ? `Washed out with ${what}` : `Brought up ${what}`;
  }

  open() { if (this.opening) return; this.opening = this.keep.open = true; const g = this.room!.exit; this.p.sound.shot('gate', g.x, 1.6, g.z, 1); const q = this.room!.hatch; if (q) setTimeout(() => { if (this.inside) this.p.sound.shot('valve', q.at.x, 1, q.at.z, 1); }, 700); this.goal(); }
  /** Something was heard this far off. */
  private noise(at: Vector3, far: number) { for (const f of this.bout?.foes ?? []) f.hear?.(at, far); }
  /** One of her steps. Slow ones hardly carry. */
  heard(p: Vector3, force: number) { if (!this.inside || !this.room) return; const v = this.p.hero.pace, wet = HERE.depth(p.x, p.z) > 0.015; this.noise(p, (v < 1.9 ? 1.1 : v < 4.4 ? 4.6 : 8.5) * (wet ? 1.2 : 0.9) * (0.85 + 0.35 * this.p.hero.load) * (force > 1.4 ? 1.3 : 1)); }

  private fell(f: Foe) {
    const n = this.index.get(f); if (n !== undefined) this.keep.dead.add(n); this.goal(); const r = this.rng, way = f instanceof Tileback ? f.kind.way : '';
    const parts = f instanceof Keeper ? ['crown', 'tusk', 'plate', 'fang'] : way === 'maul' ? (f instanceof Tileback && f.kind.fierce ? ['pearl', 'plate', 'fang'] : ['plate', r.chance(0.5) ? 'fang' : 'urchin']) : way === 'chip' ? [r.chance(0.75) ? 'claw' : 'urchin'] : way === 'sling' ? [r.chance(0.6) ? 'valve' : 'claw'] : ['tongue', 'skin'].slice(0, r.chance(0.5) ? 2 : 1);
    const at = f instanceof Keeper ? new Vector3(CX, 0, CZ + 0.6) : f.pos.clone(); this.remains.push({ foe: f, name: f.name, at, parts, ready: this.tide + (f instanceof Keeper ? 4.2 : way === 'chip' ? 1.5 : 2.3), reach: f instanceof Keeper ? 3.4 : f.radius + 0.95 }); this.hud.kill(at, parts.reduce((a, id) => a + KIND[id]!.marks, 0), f.name.replace(/^The /, ''));
  }
  /** A blow she takes goes through the pack as well. */
  private knock(heavy: boolean) { const frail = this.pack.filter((h) => !h.broken && this.rng.chance(h.kind.frail * (heavy ? 0.5 : 0.24))); const h = frail[0]; if (!h) return; h.broken = true; this.weigh(); const p = this.p.hero.pos; this.p.sound.shot('smash', p.x, 1.1, p.z, 1); setTimeout(() => this.say?.ui.announce(`${h.kind.name} broke`), 350); }
  private weigh() { this.p.hero.cargo = Math.min(1, this.kilos / MOST); this.run.pack(this.pack, this.kilos, MOST); }
  take(f: Find) {
    const { hero, sound } = this.p; if (this.kilos + f.held.kind.kg > MOST) { this.say?.ui.announce(`Too heavy: ${f.held.kind.kg} kg`); sound.shot('effort', f.at.x, 1.2, f.at.z, 0.8); return false; }
    this.finds.splice(this.finds.indexOf(f), 1); this.p.places.drop(f.mesh, f.casts); f.remove(); this.pack.push(f.held); this.weigh(); sound.shot('take', f.at.x, f.at.y, f.at.z, 1); hero.motion.lookToward(f.at, hero.pos); this.learn(f.held.kind.id); this.run.got(f.held.kind.name, `${f.held.broken ? 'broken, ' : ''}${f.held.kind.kg} kg`, f.held.broken, f.held.kind.id); this.p.pack(); return true;
  }
  /** Out of the pack again, at her feet. */
  put(i: number) { const h = this.pack[i], { hero, sound } = this.p; if (!h || !this.inside || hero.fight.state === 'down') return; this.pack.splice(i, 1); const at = new Vector3(hero.pos.x + Math.sin(hero.yaw) * 0.55, 0, hero.pos.z + Math.cos(hero.yaw) * 0.55); this.room!.collider.resolve(at, 0.22); at.y = hero.world.height(at.x, at.z); this.lay(h, at, hero.yaw); this.weigh(); sound.shot('drop', at.x, at.y, at.z, Math.min(1.2, 0.5 + h.kind.kg / 8)); this.noise(at, 5 + h.kind.kg * 0.4); this.p.pack(); }

  /** `k` for the fighters, `dt` for water, gate and air. */
  update(k: number, dt: number) {
    if (!this.ready) return;
    const { puffs, post, sound, hero } = this.p, h = this.room!, t = U.uTime.value; this.bout!.update(k, dt); const f = this.bout!.foes.find((q) => q instanceof Tileback && q.kind.way === 'maul'); if (f) this.other?.update(k, f as Tileback); this.haul(dt); this.goal();
    if (this.opening && this.gate < 1) { this.gate = Math.min(1, this.gate + dt / 2.4); if (!this.keep.calm) h.hatch?.set(smooth(0.3, 1, this.gate)); h.gate(smooth(0, 1, this.gate) * 0.98 + 0.02 * Math.abs(Math.sin(this.gate * 34)) * (1 - this.gate)); }
    if (hero.fight.state !== 'down') this.tide += dt; const late = this.tide / LOW_TIDE, wet = smooth(0.55, 0.8, late);
    h.drips.forEach((d, i) => { if ((this.drop[i]! -= dt) > 0) return; this.drop[i] = this.rng.f(1.2, 5.5) * (1 - 0.94 * wet); puffs.drip(d); this.falls.push({ at: d, t: Math.sqrt((2 * d.y) / 9.81) - 0.02 }); });
    for (const q of this.falls) q.t -= dt; while (this.falls.length && this.falls[0]!.t <= 0) { const { at } = this.falls.shift()!; if (puffs.wet(at.x, at.z)) post.ripple(at.x, at.z, t, 0.5); if (wet < 0.3 || this.rng.chance(0.25)) sound.shot('drip', at.x, 0, at.z, this.rng.f(0.5, 1)); }
    // Beads leaping where the thread of water lands in the basin.
    if (this.pool && (this.spill -= dt) < 0) { this.spill = 0.07; puffs.bead(this.pool); }
    this.water(dt); this.lights(dt); h.tick?.(dt, t);
    if (this.jets) { this.jets.update(dt); if ((this.burn -= dt) < 0) { const at = this.jets.touches(hero.pos, 1.0); if (at) { this.burn = 1.1; this.from.copy(at); this.bout!.scald(5, this.from); } } for (const f of this.bout!.foes) if (f.alive && f.up && !f.soft && this.scalded.get(f) !== Math.floor(this.tide / 1.1)) { const at = this.jets.touches(f.pos, 0.7); if (at) { this.scalded.set(f, Math.floor(this.tide / 1.1)); this.bout!.steam(f, at); } } }
    // What the water does to her: it drags at her legs, more the deeper it is.
    hero.wade = smooth(0.10, 0.62, HERE.depth(hero.pos.x, hero.pos.z) - Math.max(0, hero.pos.y - HERE.floor(hero.pos.x, hero.pos.z)));
    for (const [at, id, text] of [[0.55, 1, 'Water is coming in'], [0.72, 2, 'The lamps are going'], [0.9, 3, 'High water soon'], [1, 4, 'High water. Get out']] as const) if (late >= at && this.told < id) { this.told = id; this.say?.ui.announce(text); sound.shot('toll', CX, 2, CZ, 0.8); }
    if (this.tide > LOW_TIDE + SPILL && hero.fight.state !== 'down' && !this.rising) { this.line = false; hero.fight.hurt(999, true, new Vector3(hero.pos.x - Math.sin(hero.yaw), 0, hero.pos.z - Math.cos(hero.yaw)), hero); }
    this.run.tide(Math.max(0, LOW_TIDE - this.tide), clamp(late)); this.signs();
  }
  private water(dt: number) {
    const h = this.room!, late = this.tide / LOW_TIDE; this.base += clamp(this.levelTo - this.base, -this.levelSpeed * dt, this.levelSpeed * dt); const to = 0.085 * smooth(0.52, 1, late) + 0.95 * smooth(LOW_TIDE, LOW_TIDE + SPILL, this.tide); this.rise = to;
    const y = this.base + this.rise; HERE.level = y; U.uRoom.value.z = y; const s = h.water.surface; if (s) { const m = s.material as ShaderMaterial, k = h.water.high - h.water.low > 0.2 || h.water.level < -0.06 ? 1 : smooth(0.03, 0.09, y - h.water.level); s.position.y = y; s.visible = k > 0.01; m.uniforms.uShow!.value = k; }
  }
  private lights(dt: number) {
    const h = this.room!, late = this.tide / LOW_TIDE; this.lamps.forEach((l, n) => { const s = h.lamps[l.i]!, off = late >= l.at; if (off && s.power === l.power && dt < 5) this.p.sound.shot('snuff', s.pos.x, s.pos.y, s.pos.z, 1); if (off) { s.power = Math.max(0, s.power - l.power * dt * 1.6); if (s.power < l.power * 0.45 && s.power > 0 && this.rng.chance(dt * 8)) s.power = l.power * 0.6; } if (n < 8) U.uOut.value[n]!.set(s.pos.x, s.pos.y, s.pos.z, 1 - s.power / l.power); });
  }

  /** Takes parts off a body: the knife goes in, and they are hers or they lie at her feet. */
  private carve(q: Remains, ids: string[], then?: () => void) {
    const { hero, sound } = this.p, room = this.room!; hero.fight.work('carve', () => {
      if (this.room !== room) return; let got = false; this.p.puffs.burst(q.at, 0.25);
      for (const id of ids) {
        const n = q.parts.indexOf(id); if (n < 0) continue; q.parts.splice(n, 1); const k = KIND[id]!, held: Held = { kind: k, broken: false };
        if (this.kilos + k.kg > MOST) { const a = hero.yaw + 1.4 + n * 0.5, at = new Vector3(hero.pos.x + Math.sin(a) * 0.5, 0, hero.pos.z + Math.cos(a) * 0.5); room.collider.resolve(at, 0.25); at.y = room.collider.height(at.x, at.z); this.lay(held, at, hero.yaw); this.run.got(k.name, 'too heavy, left on the ground', true, id); sound.shot('drop', at.x, at.y, at.z, 0.7); } else { this.pack.push(held); this.learn(id); this.weigh(); this.run.got(k.name, `${k.kg} kg`, false, id); got = true; }
      }
      if (!q.parts.length) this.remains.splice(this.remains.indexOf(q), 1); if (got) sound.shot('take', hero.pos.x, 0.6, hero.pos.z, 1); this.p.pack(); then?.();
    }, q.at);
  }
  /** Kinds she has brought to her pack before. What is new to her is marked. */
  private known = new Set<string>((() => { try { const v = JSON.parse(localStorage.getItem('ebbmarket.known') ?? '[]') as unknown; return Array.isArray(v) ? v.map(String) : []; } catch { return []; } })());
  private learn(id: string) { if (this.known.has(id)) return; this.known.add(id); try { localStorage.setItem('ebbmarket.known', JSON.stringify([...this.known])); } catch { /* private window */ } }
  /** What lies within reach of her hands, if she has a hand free for it. */
  private pile(): Haul | null {
    const b = this.bout!, h = this.room, { hero } = this.p, F = hero.fight, p = hero.pos; if (!h || b.state === 'fight' || b.state === 'lost' || F.state === 'down' || this.lift.way === 'up') return null; const off = (q: Vector3) => Math.hypot(p.x - q.x, p.z - q.z);
    const body = this.remains.filter((q) => this.tide > q.ready && off(q.at) < q.reach).sort((x, y) => off(x.at) - off(y.at))[0], finds = this.finds.filter((f) => off(f.at) < 1.6).sort((x, y) => off(x.at) - off(y.at)); if (!body && !finds.length) return null;
    // Standing right at a wheel or a lever, that comes first.
    if (!body && h.fixtures.some((f) => off(f.at) < f.reach && f.offer() && off(f.at) < off(finds[0]!.at) - 0.5)) return null;
    const fresh = (id: string) => !this.known.has(id), parts = rowsOf((body?.parts ?? []).map((id) => ({ kind: KIND[id]!, broken: false })), fresh), loose = rowsOf(finds.map((f) => f.held), fresh), all = () => { for (const f of [...this.finds].filter((q) => finds.includes(q))) this.take(f); };
    return { key: body ? `${body.name}${this.id}${body.ready.toFixed(1)}` : `salvage${this.id}`, title: body ? body.name.replace(/^The /, '') : 'Salvage', emblem: body ? body.name : 'Salvage', rows: [...parts, ...loose], take: (i) => { if (body && i < parts.length) { this.carve(body, [parts[i]!.id]); return; } const r = loose[i - parts.length], f = finds.find((q) => q.held.kind.id === r?.id && q.held.broken === !!r.broken); if (f) this.take(f); }, all: () => (body ? this.carve(body, [...body.parts], all) : all()) };
  }
  /** White signs over what is worth going back for; the panel, once she stands there. */
  private signs() {
    const b = this.bout!, { hero, follow } = this.p, p = hero.pos, h = this.room!, off = (q: Vector3) => Math.hypot(p.x - q.x, p.z - q.z), pile = this.pile(); if (this.loot.open || !pile || hero.pace < 5) this.loot.show(pile, !!pile);
    const list: Worth[] = this.loot.open ? [] : [...this.remains.filter((q) => this.tide > q.ready).map((q) => ({ at: q.at, id: 'dot', body: true })), ...(b.state === 'fight' ? [] : this.finds.filter((f) => off(f.at) < 7).map((f) => ({ at: f.at, id: f.held.kind.id, body: false })))].sort((x, y) => off(x.at) - off(y.at));
    this.hud.worth(list, this.opening && b.state !== 'fight' && !this.loot.open && off(h.exit) > 2.6 ? h.exit : null, p, follow.camera);
  }
  /** What the compass knows of this room. */
  bearings(): Mark[] {
    const h = this.room; if (!h) return []; const out: Mark[] = this.remains.map((q) => ({ x: q.at.x, z: q.at.z, kind: 'loot' })); if (this.lift.busy) out.push({ x: this.lift.at.x, z: this.lift.at.z, kind: 'lift' }); out.push({ x: h.exit.x, z: h.exit.z, kind: 'way' }, { x: h.door.x, z: h.door.z, kind: 'door' }); if (h.hatch && (this.opening || this.keep.calm)) out.push({ x: h.hatch.at.x, z: h.hatch.at.z, kind: 'way' }); for (const f of h.fires.slice(0, 1)) out.push({ x: f.x, z: f.z, kind: 'fire' }); for (const f of this.bout?.foes ?? []) if (f.alive && f.hunting) out.push({ x: f.pos.x, z: f.pos.z, kind: 'foe' }); return out;
  }
  /** Whatever is to hand on her belt. */
  belt(id: ItemId = this.p.hero.fight.kit.item) {
    const { hero, sound } = this.p, F = hero.fight, K = F.kit, tell = (t: string) => { this.say?.ui.announce(t); sound.shot('cloth', hero.pos.x, 1, hero.pos.z, 0.8); }; if (!this.ready || hero.dodging || F.state === 'down') return; if (K.count(id) <= 0) { tell(`No ${ITEMS[id].name.toLowerCase()} left`); return; }
    if (id === 'tonic') { if (F.health >= 99.5) { tell('She is not hurt'); return; } F.work('drink', () => { K.belt.tonic--; K.mend = 50; this.hud.number(new Vector3(hero.pos.x, hero.pos.y + 1.75, hero.pos.z), Math.min(50, 100 - F.health), 'heal'); }); }
    else if (id === 'stone') { if (K.edge[F.weapon] > 0.985) { tell('The edge is keen'); return; } F.work('whet', () => { K.edge[F.weapon] = 1; sound.shot('keen', hero.pos.x, 1.2, hero.pos.z, 1); }); }
    else F.work('throw', () => { K.belt.flash--; const at = new Vector3(hero.pos.x + Math.sin(hero.yaw) * 2, 1.5, hero.pos.z + Math.cos(hero.yaw) * 2); setTimeout(() => { if (this.inside) this.bout!.flash(at); }, 220); }, this.bout!.foe?.pos);
  }

  /** What she can do from where she stands. */
  offer(): Offer | null { if (!this.ready) return null;
    const p = this.p.hero.pos, h = this.room, b = this.bout!; if (!h || b.state === 'lost' || this.p.hero.fight.state === 'down') return null; const near = (q: Vector3, r: number) => Math.hypot(p.x - q.x, p.z - q.z) < r;
    let best: Find | null = null, d = 1.35; for (const f of this.finds) { const q = Math.hypot(p.x - f.at.x, p.z - f.at.z); if (q < d) { d = q; best = f; } }
    if (this.loot.open) return null; if (b.state !== 'fight') best = null;
    // What lies there goes before what can be turned or read, unless she cannot lift it or is standing right at the other.
    for (const f of h.fixtures) if (near(f.at, f.reach)) { const text = f.offer(); if (text && (!best || this.kilos + best.held.kind.kg > MOST || Math.hypot(p.x - f.at.x, p.z - f.at.z) < d - 0.5)) return { text, code: 'use', fix: f }; }
    if (best) return { text: `Take ${best.held.broken ? 'broken ' : ''}${best.held.kind.name.toLowerCase()}, ${best.held.kind.kg} kg`, code: 'take', find: best };
    const to = (port: Port) => { const q = this.beyond(port); return q && TITLE[q.id].replace('The', 'the'); }, hatch = h.hatch && near(h.hatch.at, 1.15), on = this.spot.on;
    if (hatch && (this.opening || (this.keep.calm && b.state !== 'fight')) && to('hatch')) return { text: `${this.seen.includes(this.spot.aside!) ? 'Back through' : 'Climb through'} to ${to('hatch')}`, code: 'aside' };
    if (this.opening && near(h.exit, 1.9)) return on ? { text: `On to ${to('gate')}`, code: 'on' } : { text: 'Climb out to the street', code: 'climb' };
    if (!this.opening && h.opens === 'free' && (near(h.exit, 2.1) || hatch)) return { text: hatch ? 'Open the hatch' : 'Raise the gate', code: 'gate' };
    if (b.state === 'fight') return null; if (near(h.door, 1.5) && this.id !== 'jaws' && this.keep.from) return { text: `Back to ${to('door')}`, code: 'back' };
    if (h.ladder && near(h.ladder, 0.95)) return { text: 'Climb out to the street', code: 'climb' }; if (h.id === 'jaws' && near(h.door, 1.5)) return { text: 'Back to the street', code: 'leave' }; return this.loot.closed && this.pile() ? { text: 'Look through it', code: 'search' } : null;
  }
  /** She rings for the haul board, and somebody up on the quay lets it down. Quicker when nothing is trying to eat her. */
  ring(): boolean {
    const { hero, sound } = this.p, h = this.room; if (!h || !this.inside || this.lift.busy || hero.fight.state === 'down' || this.bout!.state === 'lost') return false; const c = h.collider, at = new Vector3(), fight = this.bout!.state === 'fight'; let best = -99;
    // Level ground close by, with room for all of it, in front of her rather than behind.
    for (let i = 0; i < 48; i++) { const a = hero.yaw + (i % 2 ? 1 : -1) * (i >> 1) * 0.262, d = 1.15 + (i % 4) * 0.35, x = hero.pos.x + Math.sin(a) * d, z = hero.pos.z + Math.cos(a) * d, free = Math.min(c.clearance(x, z), RIM + 0.1), flat = Math.abs(c.height(x + 0.5, z) - c.height(x - 0.5, z)) + Math.abs(c.height(x, z + 0.5) - c.height(x, z - 0.5)), k = free * 3 - flat * 6 - Math.abs(Math.sin((a - hero.yaw) / 2)) * 0.5 - d * 0.2 - Math.max(0, HERE.level - c.bed(x, z) - 0.4) * 4; if (k > best) { best = k; at.set(x, 0, z); } }
    this.lift.call(h, at, fight ? 5 : 2.8); hero.motion.lookToward(new Vector3(at.x, 3, at.z), hero.pos); for (const [ms, f] of [[0, 1], [230, 0.8], [460, 1]] as const) setTimeout(() => { if (this.inside) sound.shot('chime', hero.pos.x, 1.4, hero.pos.z, f); }, ms); this.noise(hero.pos, 9); this.goal(); return true;
  }
  /** Set by whoever moves her between places: she is on her way up. */
  onRise: () => void = () => {};
  private haul(dt: number) {
    const L = this.lift, { hero } = this.p; if (!L.busy) return; const y0 = L.risen; L.update(dt); if (L.way === 'down' && hero.fight.state !== 'down' && !hero.dodging && Math.hypot(hero.pos.x - L.at.x, hero.pos.z - L.at.z) < RIM * 0.72) { L.hoist(); this.safe = true; hero.fight.mercy = 99; this.onRise(); }
    if (L.way === 'up') { const dy = L.risen - y0; if (dy > 0) { hero.pos.y += dy; hero.motion.raise(dy); } hero.fight.mercy = 99; }
  }
  /** She is being hauled up and answers to nobody. */
  get rising() { return this.safe && this.lift.way === 'up'; }
  /** Takes it, turns it, raises it. The rest is for whoever moves her between places. */
  use(o: Offer) { const at = this.room!.exit; if (o.code === 'take') this.take(o.find!); else if (o.code === 'search') this.loot.again(); else if (o.code === 'use') o.fix!.use(); else if (o.code === 'gate') { this.open(); this.noise(at, 15); } }
}
