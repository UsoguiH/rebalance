import { Vector3 } from 'three';
import type { Sound } from '../audio/sound';
import type { FollowCamera } from '../camera/follow';
import type { Puffs } from '../effects/puffs';
import type { Foe, FoeEvents } from '../enemies/foe';
import type { Hero } from '../player/hero';
import { clamp, wrap } from '../player/motion';
import { U } from '../render/materials';
import type { Post } from '../render/post';
import type { FightHud } from '../ui/fight';
import { LENGTH, type Move } from './moves';
import { HEALTH } from './oda';
import { Trail } from './trail';

export const STOP = { light: 0.05, heavy: 0.10 };
interface Parts { hero: Hero; puffs: Puffs; sound: Sound; follow: FollowCamera; post: Post; hud: FightHud }
const buzz = (ms: number | number[]) => { try { navigator.vibrate?.(ms); } catch { /* not on this device */ } };

/** One fight: what touches what, and everything that says so at the instant it happens. */
export class Bout {
  readonly trail = new Trail(); foes: Foe[] = []; /** The one she is facing. */ foe: Foe | null = null; state: 'quiet' | 'fight' | 'won' | 'lost' = 'quiet';
  /** Loudness of what she does, for whatever listens. */
  noise: (at: Vector3, loud: number) => void = () => {};
  onWon: () => void = () => {}; onLost: () => void = () => {};
  /** Seconds left of frozen time, and of slowed time. */
  stop = 0; private slow = 0; private slowTo = 1; private jolt = new Vector3(); private T = 0; /** Clips of a supplied model that go with what she does. */ private clip(n: string, s?: number) { this.p.hero.supplied?.play(n, s); } private since = 0;
  readonly tally = { hits: 0, slab: 0, dodged: 0, taken: 0, stops: [] as number[] };
  private a = new Vector3(); private b = new Vector3(); private a0 = new Vector3(); private b0 = new Vector3(); private live = false;
  constructor(private p: Parts) { p.hero.fight.onSwing = (m) => { const h = p.hero.pos; this.clip(m.heavy ? 'attack_heavy' : p.hero.fight.swings % 2 ? 'attack_light_1' : 'attack_light_2', m.free); this.noise(h, m.heavy ? 6.5 : 4.5); p.sound.shot(m.sound, h.x, h.y + 1.2, h.z, m.heavy ? 1.1 : 0.85, { gap: 0.06 }); if (m.heavy || p.hero.fight.swings % 3 === 0) p.sound.shot('effort', h.x, h.y + 1.5, h.z, m.heavy ? 1.3 : 0.8); }; p.hero.fight.onDown = () => { this.state = 'lost'; this.since = 0; this.slow = 0.8; this.slowTo = 0.4; p.sound.shot('toll', p.hero.pos.x, 1, p.hero.pos.z, 1); this.onLost(); }; }
  /** What the creature may do to the world. */
  readonly events = (who: () => Foe): FoeEvents => ({
    sound: (k, q, f) => this.p.sound.shot(k, q.x, q.y, q.z, f), burst: (q, k) => { this.p.puffs.burst(q, k); this.p.post.ripple(q.x, q.z, U.uTime.value, clamp(k)); if (k > 0.8) this.p.sound.shot('splash', q.x, q.y, q.z, 1.4); },
    step: (q, f) => { const wet = this.p.puffs.step(q, 0.9 * f, 0); if (wet) this.p.post.ripple(q.x, q.z, U.uTime.value, 0.8); this.p.sound.shot(wet ? 'wet' : 'flags', q.x, q.y, q.z, 0.9 + 0.5 * f, { rate: 0.72 }); },
    shake: (k) => { const d = who().pos.distanceTo(this.p.hero.pos); this.p.follow.shake(k * clamp(1.5 - d / 7, 0.25, 1)); }, chips: (q, n) => { this.p.puffs.chips(q, n); this.p.sound.shot('chips', q.x, q.y, q.z, clamp(n / 18, 0.4, 1.3)); },
    woke: () => { if (this.state !== 'lost') this.state = 'fight'; }, died: () => { if (this.state === 'lost') return; if (this.foes.every((f) => !f.alive)) { this.state = 'won'; this.since = 0; } this.onFell(who()); },
    reach: (damage, heavy, from) => this.caught(damage, heavy, from),
  });
  onFell: (f: Foe) => void = () => {};
  /** Hurt by the room rather than by a creature. */
  scald(damage: number, from: Vector3) { this.caught(damage, false, from); }
  reset() { this.state = 'quiet'; this.stop = this.slow = this.since = 0; this.live = false; this.p.hero.fight.reset(); }

  /** How much time passes for the two of them while `dt` passes for the player. */
  time(dt: number): number {
    if (this.stop > 0) { this.stop -= dt; if (this.stop > 0) return 0; const over = -this.stop; this.stop = 0; return Math.min(dt, over); }
    if (this.slow > 0) { this.slow -= dt; return dt * (this.slow > 0 ? this.slowTo : 1); }
    return dt;
  }
  private freeze(s: number) { this.stop = Math.max(this.stop, s); this.tally.stops.push(s); }

  onHurt: (heavy: boolean) => void = () => {};
  private caught(damage: number, heavy: boolean, from: Vector3) {
    const { hero, sound, puffs, follow, hud } = this.p, F = hero.fight, h = hero.pos; if (F.state === 'down') return;
    if (hero.invulnerable) { this.tally.dodged++; this.slow = 0.32; this.slowTo = 0.32; sound.shot('whooshLow', h.x, h.y + 1.3, h.z, 1.3, { rate: 0.7 }); follow.kick(0, 0, 0, -26); return; }
    if (F.mercy > 0) return;
    F.hurt(damage, heavy, from, hero); this.clip(F.health > 0 ? 'hit' : 'fall'); this.tally.taken++; this.onHurt(heavy); const x = h.x - from.x, z = h.z - from.z, l = Math.hypot(x, z) || 1, at = new Vector3(h.x - (x / l) * 0.18, h.y + 1.12, h.z - (z / l) * 0.18);
    puffs.hit(at, x / l, z / l, 1, heavy, false); sound.shot('thrown', h.x, h.y + 1, h.z, heavy ? 1.3 : 1); sound.shot('hurt', h.x, h.y + 1.5, h.z, 1); follow.shake(heavy ? 0.85 : 0.6); follow.kick((x / l) * 1.6, 0.3, (z / l) * 1.6, 30); hud.hurt(); buzz(heavy ? [60, 30, 60] : 55); this.freeze(heavy ? STOP.heavy : STOP.light); this.jolt.set(0, 0, 0);
  }

  /** The end of her weapon and a point above her hand. */
  private edge(near: Vector3, tip: Vector3) { const { at, dir } = this.p.hero.motion.weapon, n = LENGTH[this.p.hero.fight.weapon]; near.copy(at).addScaledVector(dir, n * 0.28); tip.copy(at).addScaledVector(dir, n); }
  private land() {
    const F = this.p.hero.fight, m = F.move!; if (F.struck) return;
    for (const foe of this.foes) if (foe.alive && !F.struck) this.meet(foe, m);
  }
  private meet(foe: Foe, m: Move) {
    const { hero, sound, puffs, follow } = this.p, F = hero.fight;
    let hit: Vector3 | null = null; const q = new Vector3(), s = new Vector3(), e = new Vector3(), ball = foe.targets();
    for (let i = 1; i <= 5 && !hit; i++) { s.lerpVectors(this.a0, this.a, i / 5); e.lerpVectors(this.b0, this.b, i / 5); const d = e.clone().sub(s), l = d.lengthSq(); for (const [c, r] of ball) { q.copy(s).addScaledVector(d, clamp(c.clone().sub(s).dot(d) / l)); if (q.distanceTo(c) < r + 0.10) { hit = q.clone().lerp(c, 0.25); break; } } }
    // A blow that was aimed well and drawn close counts, even if the hook passed a hand's width over.
    const mark = foe.aim(hero.pos) ?? foe.pos; if (!hit && foe === this.foe && F.t >= m.to - 0.02) { const dx = mark.x - hero.pos.x, dz = mark.z - hero.pos.z, d = Math.hypot(dx, dz); if (d < m.gap + 0.55 && Math.abs(wrap(Math.atan2(dx, dz) - hero.yaw)) < 0.8 && foe.up && ball.length) { hit = ball[0]![0].clone().lerp(this.b, 0.35); } }
    if (!hit) return; F.struck = true;
    this.noise(hit, 7.5); const dx = mark.x - hero.pos.x, dz = mark.z - hero.pos.z, l = Math.hypot(dx, dz) || 1, x = dx / l, z = dz / l, on = foe.strike({ damage: m.damage, poise: m.poise, heavy: m.heavy, side: m.side, down: m.down, from: hero.pos.clone(), point: hit }); if (on === 'none') return;
    const hard = on === 'slab', dead = !foe.alive; this.tally[hard ? 'slab' : 'hits']++;
    F.met(m.side, m.down, m.heavy, hard); puffs.hit(hit, x, z, m.side, m.heavy, hard); sound.shot(hard ? 'slab' : m.heavy || dead ? 'fleshDeep' : 'flesh', hit.x, hit.y, hit.z, m.heavy ? 1.25 : 1, { rate: dead ? 0.86 : F.weapon === 'blade' ? 1.18 : 1 }); if (m.heavy && !hard) sound.shot('flesh', hit.x, hit.y, hit.z, 0.7);
    // The lens is shoved the way the blow goes.
    const sx = z * m.side, sz = -x * m.side, k = m.heavy ? 1.5 : 0.75; follow.kick((x * 0.6 + sx) * k, m.down ? -1.3 * k : 0.2 * k, (z * 0.6 + sz) * k, m.heavy ? -46 : -18); follow.shake(m.heavy ? 0.52 : 0.26); buzz(m.heavy ? 38 : 16);
    this.jolt.set(x * 0.5 + sx, 0, z * 0.5 + sz).multiplyScalar(m.heavy ? 0.034 : 0.020); this.freeze(m.heavy ? STOP.heavy : STOP.light);
    if (dead) { this.stop = 0.14; this.slow = 0.95; this.slowTo = 0.24; follow.shake(0.5); buzz([50, 40, 90]); }
  }

  /** After she has moved: `k` seconds for the two of them, `dt` for everything else. */
  update(k: number, dt: number) {
    const { hero, follow, hud } = this.p, F = hero.fight; this.T += dt;
    // The nearest thing that can be hit, but not a new one every instant.
    let best: Foe | null = null, near0 = 9e9; for (const f of this.foes) { const a = f.alive ? f.aim(hero.pos) : null; if (!a) continue; const d = a.distanceTo(hero.pos) - (f === this.foe ? 0.9 : 0); if (d < near0) { near0 = d; best = f; } } this.foe = best ?? this.foes.find((f) => f.hunting) ?? null;
    F.aim = best && near0 < 7 ? best.aim(hero.pos) : null; follow.foe = best?.up && best.hunting && near0 < 9 && F.state !== 'down' ? F.aim ?? best.pos : null; const hunted = this.foes.some((f) => f.hunting); if (this.state === 'fight' && !hunted) this.state = 'quiet'; else if (this.state === 'quiet' && hunted) this.state = 'fight';
    if (k > 0) {
      this.a0.copy(this.a); this.b0.copy(this.b); this.edge(this.a, this.b); const m = F.move, swing = F.state === 'attack' && !!m && F.t > m.from - 0.05 && F.t < m.to + 0.07;
      if (swing && this.live) { const w = hero.motion.weapon; for (let i = 1; i <= 6; i++) { const u = i / 6, h = this.a0.clone().lerp(this.a, u), t = this.b0.clone().lerp(this.b, u), r0 = this.b0.distanceTo(w.at), r1 = this.b.distanceTo(w.at), r = r0 + (r1 - r0) * u; t.sub(w.at).setLength(Math.max(0.1, r)).add(w.at); this.trail.add(h.lerp(t, 0.35), t, m!.heavy ? 1.15 : 0.85); } }
      if (F.landing && this.live) this.land(); this.live = true;
      for (const f of this.foes) f.update(k, hero.pos, F.state !== 'down'); hud.on(true);
    } else if (this.jolt.lengthSq() > 0) { const s = Math.sin(this.T * 190); this.foe?.jolt(this.jolt.x * s, this.jolt.z * s); }
    this.trail.update(k > 0 ? k : dt * 0.15); if (this.state === 'won' || this.state === 'lost') { const was = this.since; this.since += dt; if (this.state === 'won' && was < 1.7 && this.since >= 1.7) this.onWon(); }
    const near = U.uNear.value, cast = this.foe ?? this.foes[0]; for (const i of [3, 4, 5]) near[i]!.set(0, -99, 0, 0.01); cast?.shades((i, x, y, z, r) => near[3 + i]!.set(x, y, z, r));
    const f = this.foe?.hunting ? this.foe : null; hud.fighting(f?.name ?? null); hud.update(dt, F.health / HEALTH, f ? f.health / f.full : 1, this.state === 'fight', f ? f.crown(this.at) : this.at, follow.camera);
  }
  private at = new Vector3();
}
