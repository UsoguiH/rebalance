import { Group, Vector3, type Mesh, type Object3D } from 'three';
import { buildBath } from '../audio/bath';
import type { Sound } from '../audio/sound';
import { Rng } from '../assets/rng';
import { Bout } from '../combat/bout';
import type { FollowCamera } from '../camera/follow';
import { loadModelSlot } from '../assets/slots';
import { buildAirs } from '../effects/airs';
import type { Puffs } from '../effects/puffs';
import { loadTileback } from '../enemies/tileback/model';
import { Tileback } from '../enemies/tileback/tileback';
import { SuppliedBeast } from '../enemies/supplied';
import type { Hero } from '../player/hero';
import { smooth } from '../player/motion';
import { U } from '../render/materials';
import type { Post } from '../render/post';
import type { SunShadows } from '../render/shadows';
import { FightHud } from '../ui/fight';
import type { Terrain } from '../world/collide';
import { buildFountain } from './fountain';
import { buildHall, type Hall } from './hall';
import type { Places } from './places';
import { CX, CZ, floorAt, waterAt } from './shape';

interface Parts { hero: Hero; follow: FollowCamera; puffs: Puffs; sound: Sound; post: Post; places: Places; shadows: SunShadows; street: Terrain; block: (p: Vector3) => boolean; fine: number; small: boolean; add: (o: Object3D) => void; pack: () => void }

/** Everything about being in the bathhouse: made the first time she goes down, kept for the next. */
export class Visit {
  hall: Hall | null = null; bout: Bout | null = null; foe: Tileback | null = null; readonly hud = new FightHud(); won = false;
  private other: SuppliedBeast | null = null; private rng = new Rng(5); private falls: { at: Vector3; t: number }[] = []; private drop: number[] = []; private gate = 0; private opening = false; private pool = new Vector3(); private spill = 0; private streetWet: Puffs['wet']; private streetFloor: Puffs['floor'];
  constructor(private p: Parts) { this.streetWet = p.puffs.wet; this.streetFloor = p.puffs.floor; }
  get inside() { return this.p.places.inside; }

  /** Builds and lights it. The picture is dark while this runs. */
  async prepare(say: (t: number) => Promise<void>) {
    if (this.hall) return; const { p } = this, { shadows } = p; await say(0.1);
    // Fetched first: if the connection fails, nothing has been half built.
    const [beast, bath] = await Promise.all([loadTileback(shadows, p.fine, p.small), buildBath(() => new Promise((r) => setTimeout(r)))]); await say(0.45);
    const h = await buildHall(shadows, async () => { await say(0.6); }); await say(0.7);
    const F = await buildFountain(h, shadows, p.fine); this.pool.copy(F.pool); await say(0.8);
    const g = new Group(), other = await SuppliedBeast.load(shadows); this.other = other; g.add(beast.puppet.mesh); if (other) { g.add(other.root); beast.puppet.mesh.visible = false; } const airs = buildAirs({ chimneys: [], fires: [], steam: h.steam, eaves: [] }, 1, true);
    p.sound.learn(bath.shots, bath.loops, bath.hall); p.sound.sources.push({ loop: 'pour', at: () => this.pool, gain: () => (this.inside ? 0.40 : 0), near: 1.7, far: 24 });
    const bout = new Bout({ hero: p.hero, puffs: p.puffs, sound: p.sound, follow: p.follow, post: p.post, hud: this.hud }); this.bout = bout; this.foe = bout.foe = new Tileback(beast, h.collider, bout.events); this.foe.lie(CX, CZ, 0);
    bout.onWon = () => { this.won = true; this.open(); p.sound.shot('toll', CX, 2, CZ, 1); this.say?.ui.announce('Mosaic plate, 4 kg'); p.hero.cargo = Math.min(1, p.hero.cargo + 4 / 38); }; bout.onLost = () => { this.say?.ui.announce('Washed out'); void this.say?.again(2600); };
    // Supplied weapons take the place of the built ones: same length, same grip.
    for (const [n, f] of [['pole', 'salvage_pole'], ['blade', 'pry_blade']] as const) { const m = await loadModelSlot('weapons/' + f); if (m) p.hero.weapons.replace(n, m.parts); }
    p.add(h.group); p.add(g); p.add(airs); p.add(bout.trail.mesh);
    p.places.open(h, [g, airs, bout.trail.mesh], [beast.puppet.cast as Mesh, ...(other?.casts ?? [])], [g, p.hero.group, airs]); this.hall = h; this.drop = h.drips.map(() => this.rng.f(0.3, 4)); p.places.go(false); await say(1);
  }
  /** What follows a win or a loss. */
  wire(again: (after: number) => Promise<void>, ui: { announce: (t: string) => void }, hero: Hero) { this.say = { again, ui, hero }; }
  private say: { again: (after: number) => Promise<void>; ui: { announce: (t: string) => void }; hero: Hero } | null = null;
  enter() {
    const { hero, follow, puffs, places, sound } = this.p, h = this.hall!; places.go(true); hero.world = follow.world = h.collider; puffs.wet = (x, z) => waterAt(x - CX, z - CZ) > 0.015; puffs.floor = (x, z) => floorAt(x - CX, z - CZ);
    hero.others = (p) => { const f = this.foe!; if (!f.up) return false; const dx = p.x - f.pos.x, dz = p.z - f.pos.z, d = Math.hypot(dx, dz), r = f.radius + 0.26; if (d >= r || d < 1e-4) return false; p.x += (dx / d) * (r - d); p.z += (dz / d) * (r - d); return true; };
    sound.hall = true; this.again(); this.hud.on(true);
  }
  /** The stone goes back over the hollow and the gate comes down. */
  again() {
    const { hero, follow } = this.p, h = this.hall!; this.gate = 0; this.opening = false; h.gate.open(0); this.foe!.lie(CX, CZ, Math.PI * 0.12); this.bout!.reset(); hero.fight.armed = true; hero.place(h.door.x, h.door.z, Math.PI); hero.fight.reset(); this.hud.end();
    follow.foe = null; follow.snap({ pos: hero.pos, vel: hero.vel, yaw: hero.yaw, phase: 0, dodging: false }); this.p.pack();
  }
  leave() {
    const { hero, follow, puffs, places, sound, street, block } = this.p; places.go(false); hero.world = follow.world = street; hero.others = block; puffs.wet = this.streetWet; puffs.floor = this.streetFloor; sound.hall = false; follow.foe = null; hero.fight.armed = false; hero.fight.aim = null; hero.fight.reset(); this.hud.on(false); for (const n of U.uNear.value.slice(3)) n.y = -99;
  }
  open() { this.opening = true; const g = this.hall!.exit; this.p.sound.shot('gate', g.x, 1.6, g.z, 1); }

  /** `k` for the fighters, `dt` for water, gate and air. */
  update(k: number, dt: number) {
    const { puffs, post, sound } = this.p, h = this.hall!, t = U.uTime.value; this.bout!.update(k, dt); this.other?.update(k, this.foe!);
    if (this.opening && this.gate < 1) { this.gate = Math.min(1, this.gate + dt / 2.4); h.gate.open(smooth(0, 1, this.gate) * 0.98 + 0.02 * Math.abs(Math.sin(this.gate * 34)) * (1 - this.gate)); }
    h.drips.forEach((d, i) => { if ((this.drop[i]! -= dt) > 0) return; this.drop[i] = this.rng.f(1.2, 5.5); puffs.drip(d); this.falls.push({ at: d, t: Math.sqrt((2 * d.y) / 9.81) - 0.02 }); });
    for (const f of this.falls) f.t -= dt; while (this.falls.length && this.falls[0]!.t <= 0) { const { at } = this.falls.shift()!; if (puffs.wet(at.x, at.z)) post.ripple(at.x, at.z, t, 0.5); sound.shot('drip', at.x, 0, at.z, this.rng.f(0.5, 1)); }
    // Beads leaping where the thread of water lands in the basin.
    if ((this.spill -= dt) < 0) { this.spill = 0.07; puffs.bead(this.pool); }
  }
  /** What she can do from where she stands. */
  offer(): { text: string; code: 'again' | 'leave' | 'gate' } | null {
    const p = this.p.hero.pos, h = this.hall!, b = this.bout!; if (b.state === 'lost' || this.p.hero.fight.state === 'down') return null;
    if (b.state !== 'fight' && Math.hypot(p.x - h.door.x, p.z - h.door.z) < 1.5) return { text: 'Back to the street', code: 'leave' }; if (b.state === 'won' && this.opening && Math.hypot(p.x - h.exit.x, p.z - h.exit.z) < 1.9) return { text: 'Look down the stair', code: 'gate' }; if (b.state === 'won' && this.opening) return { text: 'Fight again', code: 'again' };
    return null;
  }
}
