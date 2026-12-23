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
import { edgeOf } from './kit';
import { HEALTH } from './oda';
import { Tiles, type Tile } from './tiles';
import { Trail } from './trail';

export const STOP = { light: 0.05, heavy: 0.10 };
interface Parts { hero: Hero; puffs: Puffs; sound: Sound; follow: FollowCamera; post: Post; hud: FightHud }
const buzz = (ms: number | number[]) => { try { navigator.vibrate?.(ms); } catch { /* not on this device */ } };

/** One fight: what touches what, and everything that says so at the instant it happens. */
export class Bout {
  readonly trail = new Trail(); readonly tiles = new Tiles(); foes: Foe[] = []; /** The one she is facing. */ foe: Foe | null = null; /** The one she has fixed her eyes on. */ lock: Foe | null = null; state: 'quiet' | 'fight' | 'won' | 'lost' = 'quiet';
  /** Loudness of what she does, for whatever listens. */
  noise: (at: Vector3, loud: number) => void = () => {};
  onWon: () => void = () => {}; onLost: () => void = () => {};
  /** Seconds left of frozen time, and of slowed time. */
  stop = 0; private slow = 0; private slowTo = 1; private jolt = new Vector3(); private T = 0; /** Clips of a supplied model that go with what she does. */ private clip(n: string, s?: number) { this.p.hero.supplied?.play(n, s); } private since = 0;
  readonly tally = { hits: 0, slab: 0, dodged: 0, taken: 0, stops: [] as number[] };
  private a = new Vector3(); private b = new Vector3(); private a0 = new Vector3(); private b0 = new Vector3(); private live = false;
  constructor(private p: Parts) { p.hero.fight.onSound = (k, f) => { const h = p.hero.pos; p.sound.shot(k, h.x, h.y + 1.1, h.z, f); if (k === 'whet') this.noise(h, 5); }; p.hero.fight.onSwing = (m) => { const h = p.hero.pos; this.clip(m.heavy ? 'attack_heavy' : p.hero.fight.swings % 2 ? 'attack_light_1' : 'attack_light_2', m.free); this.noise(h, m.heavy ? 6.5 : 4.5); p.sound.shot(m.sound, h.x, h.y + 1.2, h.z, m.heavy ? 1.1 : 0.85, { gap: 0.06 }); if (m.heavy || p.hero.fight.swings % 3 === 0) p.sound.shot('effort', h.x, h.y + 1.5, h.z, m.heavy ? 1.3 : 0.8); }; p.hero.fight.onDown = () => { this.state = 'lost'; this.since = 0; this.slow = 0.8; this.slowTo = 0.4; p.sound.shot('toll', p.hero.pos.x, 1, p.hero.pos.z, 1); this.onLost(); }; }
  /** What the creature may do to the world. */
  readonly events = (who: () => Foe): FoeEvents => ({
    sound: (k, q, f, rate) => this.p.sound.shot(k, q.x, q.y, q.z, f, rate ? { rate } : {}), burst: (q, k) => { this.p.puffs.burst(q, k); this.p.post.ripple(q.x, q.z, U.uTime.value, clamp(k)); if (k > 0.8) this.p.sound.shot('splash', q.x, q.y, q.z, 1.4); },
    step: (q, f) => { const wet = this.p.puffs.step(q, 0.9 * f, 0); if (wet) this.p.post.ripple(q.x, q.z, U.uTime.value, 0.8); this.p.sound.shot(wet ? 'wet' : 'flags', q.x, q.y, q.z, 0.9 + 0.5 * f, { rate: 0.72 }); },
    shake: (k) => { const d = who().pos.distanceTo(this.p.hero.pos); this.p.follow.shake(k * clamp(1.5 - d / 7, 0.25, 1)); }, chips: (q, n) => { this.p.puffs.chips(q, n); this.p.sound.shot('chips', q.x, q.y, q.z, clamp(n / 18, 0.4, 1.3)); },
    woke: () => { if (this.state !== 'lost') this.state = 'fight'; this.wake(who(), 0.45); if (who().rouse) this.noise(who().pos, 9); },
    died: () => { if (this.state === 'lost') return; this.wake(who(), 0.9); this.noise(who().pos, 9); if (this.foes.every((f) => !f.alive)) { this.state = 'won'; this.since = 0; } this.onFell(who()); },
    reach: (damage, heavy, from) => this.caught(damage, heavy, from), turn: (far) => this.turn(who(), !!far), apart: (out) => this.apart(who(), out),
    hold: (at, q) => this.tiles.hold(who(), at, q), hurl: (from, damage) => { const h = this.p.hero, d = from.distanceTo(h.pos) / 8.2; this.tiles.hurl(who(), from, damage, new Vector3(h.pos.x + h.vel.x * d * 0.45, h.pos.y + 1.05, h.pos.z + h.vel.z * d * 0.45)); this.p.sound.shot('whooshLow', from.x, from.y, from.z, 1, { rate: 1.25 }); },
  });
  /** The others near one that has found her, or has fallen, are up a moment later, one after another. */
  private wake(who: Foe, after: number) { let n = 0; for (const f of this.foes) if (f !== who && f.pos.distanceTo(who.pos) < 11) f.rouse?.(after + 0.4 * n++); }
  private clock = 0; private last = -9; private lastFar = -9; private asked = new Map<Foe, number>();
  /** One of them strikes at a time, and one throws. Nobody starts while she is still reeling, and one she cannot see gives her time to turn. */
  private turn(f: Foe, far: boolean) {
    const F = this.p.hero.fight, T = this.clock; if (F.state === 'down' || F.mercy > 0) return false; for (const q of this.foes) if (q !== f && q.alive && q.striking && !!q.far === far) return false;
    if (T - (far ? this.lastFar : this.last) < (far ? 1.6 : 0.7)) return false; // counted from the end of the last blow, so that there is always a moment to answer in
    if (!this.seen(f)) { const since = this.asked.get(f); if (since === undefined || T - since > 6) { this.asked.set(f, T); return false; } if (T - since < 2.2) return false; }
    this.asked.delete(f); if (far) this.lastFar = T; else this.last = T; return true;
  }
  private seen(f: Foe) { const v = this.look.copy(f.pos); v.y += 0.8; v.project(this.p.follow.camera); return v.z < 1 && Math.abs(v.x) < 1.05; }
  private look = new Vector3();
  private apart(f: Foe, out: Vector3) { out.set(0, 0, 0); for (const q of this.foes) { if (q === f || !q.up || q.soft) continue; const x = f.pos.x - q.pos.x, z = f.pos.z - q.pos.z, d = Math.hypot(x, z) || 1, k = clamp((f.radius + q.radius + 1.3 - d) / 1.3); out.x += (x / d) * k; out.z += (z / d) * k; } return out.clampLength(0, 1); }
  /** Two of them never stand in the same place. */
  private spread() { const L = this.foes; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i]!, b = L[j]!; if (!a.up || !b.up || a.soft || b.soft) continue; const x = b.pos.x - a.pos.x, z = b.pos.z - a.pos.z, d = Math.hypot(x, z) || 0.01, r = (a.radius + b.radius) * 0.9; if (d >= r) continue; const k = (r - d) / d, u = a.long ? 0 : b.long ? 1 : a.radius < b.radius ? 0.7 : 0.4; a.pos.x -= x * k * u; a.pos.z -= z * k * u; if (!b.long) { b.pos.x += x * k * (1 - u); b.pos.z += z * k * (1 - u); } } }

  private smash(t: Tile) { const p = this.p; p.puffs.chips(t.at, 14); p.sound.shot('smash', t.at.x, t.at.y, t.at.z, 0.7, { rate: 1.2 }); this.tiles.drop(t); }
  /** A tile on its way: into her, past her, off her weapon and back, or against a wall. */
  private flies(t: Tile) {
    const { hero, sound, puffs, follow } = this.p, h = hero.pos, F = hero.fight, dx = t.at.x - h.x, dz = t.at.z - h.z, d = Math.hypot(dx, dz);
    if (t.back) {
      const o = t.owner!; if (o.alive && o.up) { const to = this.look.copy(o.targets()[0]?.[0] ?? o.pos).sub(t.at).setLength(15); t.v.lerp(to, 0.25); }
      for (const f of this.foes) if (f.up && f.targets().some(([c, r]) => c.distanceTo(t.at) < r + 0.24)) { const x = f.pos.x - h.x, z = f.pos.z - h.z, l = Math.hypot(x, z) || 1; f.strike({ damage: 20, poise: 9, heavy: true, side: 0, down: false, from: h.clone(), point: t.at.clone() }); this.tally.hits++; puffs.hit(t.at, x / l, z / l, 1, true, false); sound.shot('fleshDeep', t.at.x, t.at.y, t.at.z, 1.1); follow.shake(0.3); this.freeze(STOP.light); this.smash(t); return; }
    } else {
      const m = F.move; if (m && F.state === 'attack' && F.t > m.from - 0.09 && F.t < m.to + 0.07 && d < 1.75) {
        const s = this.b.clone().sub(this.a), u = clamp(t.at.clone().sub(this.a).dot(s) / Math.max(1e-4, s.lengthSq())), near = this.a.clone().addScaledVector(s, u).distanceTo(t.at) < 0.5, ahead = d < 1.5 && Math.abs(wrap(Math.atan2(dx, dz) - hero.yaw)) < 1.0;
        if (near || ahead) { t.back = true; t.t = 0; this.returned++; t.v.set(dx, 0.5, dz).setLength(15); sound.shot('slab', t.at.x, t.at.y, t.at.z, 1.2, { rate: 1.3 }); puffs.hit(t.at, dx / (d || 1), dz / (d || 1), m.side, false, true); follow.shake(0.3); follow.kick(0, 0, 0, -20); buzz(24); this.freeze(STOP.light); return; }
      }
      if (!t.passed && d < 0.42 && t.at.y > h.y && t.at.y < h.y + 1.8) { if (hero.invulnerable) { t.passed = true; this.caught(t.damage, false, t.owner?.pos ?? t.at); } else if (F.mercy <= 0) { this.caught(t.damage, false, t.owner?.pos ?? t.at); this.smash(t); return; } }
    }
    const w = hero.world as { solid?: (x: number, y: number, z: number) => boolean }; if (t.at.y < 0.02 || w.solid?.(t.at.x, t.at.y, t.at.z)) this.smash(t);
  }
  /** Fixes her eyes on the nearest, then on the next one, and after the last lets go. */
  target() {
    const h = this.p.hero.pos, near = this.foes.filter((f) => f.alive && f.up && f.pos.distanceTo(h) < 14).sort((a, b) => a.pos.distanceTo(h) - b.pos.distanceTo(h)); this.tried = this.lock ? this.tried : [];
    if (this.lock) this.tried.push(this.lock); this.lock = near.find((f) => !this.tried.includes(f)) ?? null; const at = this.lock?.pos ?? h; this.p.sound.shot('draw', at.x, 1.2, at.z, 0.5, { rate: this.lock ? 1.7 : 1.2 }); return this.lock;
  }
  private tried: Foe[] = [];
  /** A pearl goes off in front of them: whoever is near reels, and nobody starts anything for a while. */
  flash(at: Vector3) {
    this.p.hud.flash(); this.p.sound.shot('flash', at.x, at.y, at.z, 1.2); this.noise(at, 7); this.p.follow.shake(0.3); buzz(40); this.last = this.lastFar = this.clock + 1.6;
    for (const f of this.foes) { if (!f.alive || !f.up || f.pos.distanceTo(at) > 7.5) continue; const c = f.targets()[0]?.[0] ?? f.pos; f.strike({ damage: 2, poise: 12, heavy: true, side: 0, down: false, from: this.p.hero.pos.clone(), point: c.clone() }); }
  }
  /** Tiles she has sent back. */
  returned = 0;
  onFell: (f: Foe) => void = () => {};
  /** Hurt by the room rather than by a creature. */
  scald(damage: number, from: Vector3) { this.caught(damage, false, from); }
  /** Steam is nobody's friend: whoever stands in it is thrown out of it. */
  steam(f: Foe, from: Vector3) { const at = f.targets()[0]?.[0]; if (!at) return; const p = at.clone(), x = p.x - from.x, z = p.z - from.z, l = Math.hypot(x, z) || 1; f.strike({ damage: 14, poise: 6, heavy: true, side: 1, down: false, from: from.clone(), point: p }); this.p.puffs.hit(p, x / l, z / l, 1, true, false); this.p.sound.shot('hurl', p.x, p.y, p.z, 0.8, { gap: 0.2 }); }
  reset() { this.state = 'quiet'; this.lock = null; this.stop = this.slow = this.since = 0; this.live = false; this.tiles.clear(); this.asked.clear(); this.last = this.lastFar = this.clock = 0; this.p.hero.fight.reset(); }

  /** How much time passes for the two of them while `dt` passes for the player. */
  time(dt: number): number {
    if (this.stop > 0) { this.stop -= dt; if (this.stop > 0) return 0; const over = -this.stop; this.stop = 0; return Math.min(dt, over); }
    if (this.slow > 0) { this.slow -= dt; return dt * (this.slow > 0 ? this.slowTo : 1); }
    return dt;
  }
  private freeze(s: number) { this.stop = Math.max(this.stop, s); this.tally.stops.push(s); }

  onHurt: (heavy: boolean) => void = () => {}; /** Her edge has gone down a colour. */ onDull: (to: number) => void = () => {};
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
    // One swing goes through everyone it reaches, each of them once.
    const F = this.p.hero.fight, m = F.move!; if (this.swing !== F.swings) { this.swing = F.swings; this.met.clear(); }
    for (const foe of this.foes) if (foe.alive && !this.met.has(foe)) this.meet(foe, m);
  }
  private met = new Set<Foe>(); private swing = -1;
  private meet(foe: Foe, m: Move) {
    const { hero, sound, puffs, follow } = this.p, F = hero.fight;
    let hit: Vector3 | null = null; const q = new Vector3(), s = new Vector3(), e = new Vector3(), ball = foe.targets();
    for (let i = 1; i <= 5 && !hit; i++) { s.lerpVectors(this.a0, this.a, i / 5); e.lerpVectors(this.b0, this.b, i / 5); const d = e.clone().sub(s), l = d.lengthSq(); for (const [c, r] of ball) { q.copy(s).addScaledVector(d, clamp(c.clone().sub(s).dot(d) / l)); if (q.distanceTo(c) < r + 0.10) { hit = q.clone().lerp(c, 0.25); break; } } }
    // A blow that was aimed well and drawn close counts, even if the hook passed a hand's width over.
    const mark = foe.aim(hero.pos) ?? foe.pos; if (!hit && foe === this.foe && F.t >= m.to - 0.02) { const dx = mark.x - hero.pos.x, dz = mark.z - hero.pos.z, d = Math.hypot(dx, dz); if (d < m.gap + 0.55 && Math.abs(wrap(Math.atan2(dx, dz) - hero.yaw)) < 0.8 && foe.up && ball.length) { hit = ball[0]![0].clone().lerp(this.b, 0.35); } }
    if (!hit) return; F.struck = true; const first = !this.met.size; this.met.add(foe);
    this.noise(hit, 7.5); const dx = mark.x - hero.pos.x, dz = mark.z - hero.pos.z, l = Math.hypot(dx, dz) || 1, x = dx / l, z = dz / l, K = F.kit, was = foe.health, on = foe.strike({ damage: m.damage * (first ? 1 : 0.75) * edgeOf(K.edge[F.weapon]).cut, poise: m.poise, heavy: m.heavy, side: m.side, down: m.down, from: hero.pos.clone(), point: hit }); if (on === 'none') return;
    const hard = on === 'slab', dead = !foe.alive, did = was - foe.health, wore = edgeOf(K.edge[F.weapon]); this.p.hud.number(hit, did, hard ? 'hard' : did > m.damage * wore.cut * 1.18 ? 'weak' : m.heavy ? 'heavy' : 'hit'); K.wear(F.weapon, m.heavy, hard); if (edgeOf(K.edge[F.weapon]) !== wore) this.onDull(edgeOf(K.edge[F.weapon]).from); this.tally[hard ? 'slab' : 'hits']++;
    F.met(m.side, m.down, m.heavy, hard); puffs.hit(hit, x, z, m.side, m.heavy, hard); sound.shot(hard ? 'slab' : m.heavy || dead ? 'fleshDeep' : 'flesh', hit.x, hit.y, hit.z, m.heavy ? 1.25 : 1, { rate: dead ? 0.86 : F.weapon === 'blade' ? 1.18 : 1 }); if (m.heavy && !hard) sound.shot('flesh', hit.x, hit.y, hit.z, 0.7); if (!first && !dead) return;
    // The lens is shoved the way the blow goes.
    const sx = z * m.side, sz = -x * m.side, k = m.heavy ? 1.5 : 0.75; follow.kick((x * 0.6 + sx) * k, m.down ? -1.3 * k : 0.2 * k, (z * 0.6 + sz) * k, m.heavy ? -46 : -18); follow.shake(m.heavy ? 0.52 : 0.26); buzz(m.heavy ? 38 : 16);
    this.jolt.set(x * 0.5 + sx, 0, z * 0.5 + sz).multiplyScalar(m.heavy ? 0.034 : 0.020); this.freeze(m.heavy ? STOP.heavy : STOP.light);
    // Time holds its breath for the last of them; for the others it only catches.
    if (dead) { if (this.foes.some((f) => f.alive)) this.stop = Math.max(this.stop, 0.09); else { this.stop = 0.14; this.slow = 0.95; this.slowTo = 0.24; } follow.shake(0.5); buzz([50, 40, 90]); }
  }

  /** After she has moved: `k` seconds for the two of them, `dt` for everything else. */
  update(k: number, dt: number) {
    const { hero, follow, hud } = this.p, F = hero.fight; this.T += dt;
    // The nearest thing that can be hit, but not a new one every instant.
    let best: Foe | null = null, near0 = 9e9; for (const f of this.foes) { const a = f.alive ? f.aim(hero.pos) : null; if (!a) continue; const d = a.distanceTo(hero.pos) - (f === this.foe ? 0.9 : 0); if (d < near0) { near0 = d; best = f; } } if (this.lock && (!this.lock.alive || this.lock.pos.distanceTo(hero.pos) > 16)) { const was = this.lock; this.lock = null; this.tried = []; if (!was.alive && this.foes.some((f) => f.alive && f.up)) this.target(); } if (this.lock) { best = this.lock; near0 = best.pos.distanceTo(hero.pos); } this.foe = best ?? this.foes.find((f) => f.hunting) ?? null; hero.hunted = this.state === 'fight';
    F.aim = best && near0 < 7 ? best.aim(hero.pos) : null; follow.foe = best?.up && best.hunting && near0 < (this.lock ? 16 : 9) && F.state !== 'down' ? F.aim ?? best.pos : null; { let n = 0, x = 0, z = 0; for (const f of this.foes) if (f !== best && f.alive && f.up && f.hunting && f.pos.distanceTo(hero.pos) < 7) { n++; x += f.pos.x; z += f.pos.z; } follow.others = n ? (follow.others ?? new Vector3()).set(x / n, 0, z / n) : null; } const hunted = this.foes.some((f) => f.hunting); if (this.state === 'fight' && !hunted) this.state = 'quiet'; else if (this.state === 'quiet' && hunted) this.state = 'fight';
    if (k > 0) {
      this.a0.copy(this.a); this.b0.copy(this.b); this.edge(this.a, this.b); const m = F.move, swing = F.state === 'attack' && !!m && F.t > m.from - 0.05 && F.t < m.to + 0.07;
      if (swing && this.live) { const w = hero.motion.weapon; for (let i = 1; i <= 6; i++) { const u = i / 6, h = this.a0.clone().lerp(this.a, u), t = this.b0.clone().lerp(this.b, u), r0 = this.b0.distanceTo(w.at), r1 = this.b.distanceTo(w.at), r = r0 + (r1 - r0) * u; t.sub(w.at).setLength(Math.max(0.1, r)).add(w.at); this.trail.add(h.lerp(t, 0.35), t, m!.heavy ? 1.15 : 0.85); } }
      if (F.landing && this.live) this.land(); this.live = true;
      this.clock += k; for (const f of this.foes) { f.update(k, hero.pos, F.state !== 'down'); if (f.alive && f.striking) { if (f.far) this.lastFar = this.clock; else this.last = this.clock; } } this.spread(); this.tiles.loose((t) => this.smash(t)); this.tiles.update(k, (t) => this.flies(t)); hud.on(true);
    } else if (this.jolt.lengthSq() > 0) { const s = Math.sin(this.T * 190); this.foe?.jolt(this.jolt.x * s, this.jolt.z * s); }
    this.trail.update(k > 0 ? k : dt * 0.15); if (this.state === 'won' || this.state === 'lost') { const was = this.since; this.since += dt; if (this.state === 'won' && was < 1.7 && this.since >= 1.7) this.onWon(); }
    const near = U.uNear.value, cast = this.foe ?? this.foes[0]; for (let i = 3; i < 9; i++) near[i]!.set(0, -99, 0, 0.01); cast?.shades((i, x, y, z, r) => near[3 + i]!.set(x, y, z, r)); let n = 6; for (const f of this.foes) if (f !== cast && n < 9) { const at = near[n++]!; f.shades((i, x, y, z, r) => { if (i === 2) at.set(x, y, z, r); }); }
    const f = this.foe?.hunting ? this.foe : null; hud.fighting(f?.name ?? null); hud.update(dt, { health: F.health / HEALTH, sore: F.sore / HEALTH, kit: F.kit, weapon: F.weapon, foe: f ? f.health / f.full : 1, fighting: this.state === 'fight', over: f ? f.crown(this.at) : this.at, lock: this.lock ? this.mark.copy(this.lock.targets()[0]?.[0] ?? this.lock.pos) : null }, follow.camera); hud.rest(this.foes, f, follow.camera);
  }
  private at = new Vector3(); private mark = new Vector3();
}
