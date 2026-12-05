// Creatures, AI, bosses, schools of baitfish, resource orbs, caches and crystals, spawner.
import * as THREE from 'three';
import { A } from './assets.js';
import { SPECIES, ZONES, BOSSES, LVK, RES } from './config.js';
import { makeCreatureMesh, getModel, makeSwimMaterial, ANIM } from './models.js';
import { heightAt, zoneAt, levelAt, WORLD_R, DEN } from './world.js';
import { clamp, lerp, damp } from './noise.js';

const V = () => new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0), ZAX = new THREE.Vector3(0, 0, 1);
const _x = V(), _y = V(), _m = new THREE.Matrix4(), _t = V(), _t2 = V(), _t3 = V();

export function orient(obj, dir, roll = 0) {
  const ref = Math.abs(dir.y) > 0.97 ? ZAX : UP;
  _x.crossVectors(ref, dir).normalize();
  _y.crossVectors(dir, _x).normalize();
  _m.makeBasis(_x, _y, dir);
  obj.quaternion.setFromRotationMatrix(_m);
  if (roll) obj.rotateZ(roll);
}
export function turnToward(dir, want, maxAng) {
  const d = dir.angleTo(want);
  if (d < 1e-4) return 0;
  if (d > 3.0) want = _t3.copy(want).addScaledVector(UP, 0.4).normalize();
  dir.lerp(want, Math.min(1, maxAng / d)).normalize();
  return d;
}
// closest point on segment a-b to p
export function closestOnSeg(a, b, p, out) {
  const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
  const t = clamp(((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / (abx * abx + aby * aby + abz * abz || 1), 0, 1);
  return out.set(a.x + abx * t, a.y + aby * t, a.z + abz * t);
}

let NEXT_ID = 1;

// ---------------------------------------------------------------- creature
export class Creature {
  constructor(game, spId, lvl, pos, opts = {}) {
    this.game = game;
    this.id = NEXT_ID++;
    this.spId = spId;
    this.sp = SPECIES[spId];
    this.boss = opts.boss || null;
    this.lvl = lvl;
    const z = ZONES[opts.zone || 'lagoon'];
    const sizeVar = this.boss ? 1 : (1 + 0.02 * Math.max(0, lvl - z.lv[0])) * (0.88 + Math.random() * 0.24);
    this.len = this.boss ? this.boss.len : this.sp.len * sizeVar;
    const pw = Math.pow(LVK, lvl - 1);
    this.maxHp = this.sp.hp * pw * (this.boss ? this.boss.hpMul : 1) * (this.len / this.sp.len) ** 0.5;
    this.hp = this.maxHp;
    this.dmg = this.sp.dmg * pw * (this.boss ? this.boss.dmgMul : 1);
    this.baseSpeed = this.sp.speed * (0.9 + Math.random() * 0.2) * (this.boss ? 1.25 : 1) * Math.pow(this.len / this.sp.len, 0.25);
    this.speed = this.baseSpeed * 0.4;
    this.pos = pos.clone();
    this.dir = new THREE.Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
    this.kb = V();
    this.want = this.dir.clone();
    this.state = 'wander';
    this.st = 0;              // state timer
    this.wanderT = 0;
    this.alive = true;
    this.stun = 0; this.slow = 0; this.freeze = 0; this.flash = 0; this.jaw = 0; this.bend = 0; this.roll = 0;
    this.aggro = false;
    this.hitOnce = false;
    this.group = opts.group || null;
    this.home = pos.clone();
    this.lastHurt = 0;
    this.zone = opts.zone || 'lagoon';
    this.stingCd = 0;
    this.patternI = 0; this.lungesLeft = 0; this.phase2 = false;
    this.marked = 0;
    const modelKey = this.boss && this.boss.id === 'palecoil' ? 'palesquid' : this.sp.model;
    this.mesh = makeCreatureMesh(modelKey, this.boss ? { rim: 0x803020 } : {});
    this.mesh.scale.setScalar(this.len);
    this.u = this.mesh.material.userData.u;
    this.anim = ANIM[modelKey] || ANIM.shark;
    this.isJelly = modelKey === 'jelly';
    this.isFloor = this.sp.kind === 'floor';
    if (this.isJelly) this.dir.set(0, 1, 0);
    if (this.boss) { this.u.uGlowCol.value.setHex(this.boss.id === 'palecoil' ? 0x9adfff : 0xff3020); }
    game.scene.add(this.mesh);
    orient(this.mesh, this.dir);
    this.mesh.position.copy(this.pos);
  }

  get mouth() { return _t.copy(this.pos).addScaledVector(this.dir, this.len * 0.45); }
  seg(a, b) { a.copy(this.pos).addScaledVector(this.dir, this.len * 0.42); b.copy(this.pos).addScaledVector(this.dir, -this.len * 0.4); }
  isHostile() { return ['predator', 'territorial', 'swarm', 'ambush'].includes(this.sp.kind) || !!this.boss; }
  threatTo(pLen) { return !this.boss && pLen > this.len * 2.4; }

  remove() { this.alive = false; this.game.scene.remove(this.mesh); this.mesh.material.dispose(); }

  hurt(dmg, from, opts = {}) {
    if (!this.alive) return 0;
    this.hp -= dmg;
    this.flash = 1;
    this.lastHurt = this.game.time;
    this.aggro = true;
    if (this.group) for (const c of this.game.ents.creatures) if (c.group === this.group) c.aggro = true;
    if (opts.kb) this.kb.addScaledVector(opts.kb, this.boss ? 0.15 : 1);
    if (this.sp.inker && !this.boss && Math.random() < 0.5 && this.state !== 'flee') { this.game.fx.ink(this.pos, this.len * 0.6); this.state = 'flee'; this.st = 2.5; }
    if (this.boss && !this.phase2 && this.hp < this.maxHp * 0.5) {
      this.phase2 = true; this.game.audio.play('roar', { pitch: 0.8 });
      this.game.hud.banner(this.boss.name + ' IS ENRAGED', 'Its attacks grow faster', 'enrage');
      this.game.shake(0.6);
    }
    if (this.hp <= 0) { this.die(from); }
    return dmg;
  }

  die(from) {
    if (!this.alive) return;
    this.alive = false;
    this.game.onCreatureKilled(this, from);
    this.game.scene.remove(this.mesh);
    this.mesh.material.dispose();
  }

  update(dt, P) {
    const g = this.game, sp = this.sp;
    this.st -= dt; this.flash = Math.max(0, this.flash - dt * 5); this.stingCd -= dt; this.marked -= dt;
    if (this.freeze > 0) { this.freeze -= dt; this.u.uFreeze.value = Math.min(1, this.freeze * 2); this.u.uAmp.value = 0; this.speed = 0; this.applyMove(dt); this.syncMesh(dt, 0); return; }
    this.u.uFreeze.value = 0;
    if (this.stun > 0) { this.stun -= dt; this.speed = damp(this.speed, 0, 3, dt); this.state = this.boss ? 'hunt' : (this.state === 'lunge' || this.state === 'windup' ? 'recover' : this.state); this.applyMove(dt); this.syncMesh(dt, 0); return; }
    const slowK = this.slow > 0 ? 0.55 : 1; this.slow -= dt;
    const toP = _t2.copy(P.pos).sub(this.pos);
    const dist = toP.length();
    const pAlive = P.alive && !g.inDen;
    let wantSpeed = this.baseSpeed * 0.45;
    let turnRate = (this.boss ? 1.6 : 2.6) * slowK;
    const scared = pAlive && this.threatTo(P.len) && dist < 10 + P.len * 4;

    // ---------------- behaviour
    if (sp.kind === 'drifter') {
      if (this.st <= 0) { this.want.set((Math.random() - 0.5) * 0.6, 1, (Math.random() - 0.5) * 0.6).normalize(); this.st = 3 + Math.random() * 3; }
      if (this.pos.y > -4) this.want.y = -1;
      wantSpeed = this.baseSpeed;
      // sting on contact
      if (pAlive && dist < this.len * 0.6 + P.len * 0.4 && this.stingCd <= 0 && P.len < this.len * 6) {
        P.takeDamage(this.dmg, this, true); this.stingCd = 1.2; g.fx.sparks(P.pos, 0xff80e0, 6, 3, 0.15);
      }
    } else if (scared || (this.state === 'flee' && this.st > 0) || ((sp.kind === 'prey' || sp.kind === 'passive') && pAlive && dist < 7 + P.len * 3 && P.len > this.len * 0.5) || (sp.kind === 'floor' && pAlive && dist < 4 + P.len * 2 && P.len > this.len * 2.5)) {
      if (this.state !== 'flee') { this.state = 'flee'; this.st = 2 + Math.random() * 2; }
      this.want.copy(toP).multiplyScalar(-1).normalize();
      this.want.x += Math.sin(g.time * 2 + this.id) * 0.4; this.want.z += Math.cos(g.time * 1.7 + this.id) * 0.4;
      if (sp.band === 'high' && this.pos.y < -8) this.want.y += 0.3;
      this.want.normalize();
      wantSpeed = this.baseSpeed * (sp.kind === 'passive' ? 1.1 : 1.45);
      turnRate *= 1.4;
    } else if (this.isHostile() && pAlive && (this.aggro || this.boss || dist < (sp.aggro || 15) + (sp.kind === 'territorial' ? 0 : P.len)) && !(this.boss === null && dist > 90)) {
      this.aggro = true;
      this.combat(dt, P, toP, dist);
      wantSpeed = this.cWantSpeed; turnRate = this.cTurn * slowK;
    } else {
      // wander
      if (this.state !== 'wander') { this.state = 'wander'; }
      if (this.aggro && dist > 70) this.aggro = false;
      this.wanderT -= dt;
      if (this.wanderT <= 0) {
        this.wanderT = 2 + Math.random() * 4;
        const a = Math.random() * Math.PI * 2;
        this.want.set(Math.cos(a), (Math.random() - 0.5) * 0.35, Math.sin(a));
        if (sp.kind === 'ambush' || this.boss) { this.want.copy(this.home).sub(this.pos).setY(0); if (this.want.lengthSq() < 4) this.want.set(Math.cos(a), 0, Math.sin(a)); this.want.normalize(); }
      }
      wantSpeed = this.baseSpeed * (sp.kind === 'ambush' ? 0.18 : 0.42);
      if (this.boss) {
        this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.05 * dt);
        if (this.pos.distanceTo(this.home) > 30) { this.want.copy(this.home).sub(this.pos).normalize(); wantSpeed = this.baseSpeed * 0.8; }
      }
    }
    // keep predators out of the den
    if (this.isHostile() && !this.boss) {
      const dd = Math.hypot(this.pos.x - DEN.x, this.pos.z - DEN.z);
      if (dd < 42) { this.want.x += (this.pos.x / (dd || 1)) * 1.5; this.want.z += (this.pos.z / (dd || 1)) * 1.5; this.want.normalize(); if (this.state === 'lunge' || this.state === 'windup') this.state = 'recover'; }
    }
    // depth band preference
    const floor = heightAt(this.pos.x, this.pos.z);
    if (!this.isJelly && this.state === 'wander') {
      const bandY = sp.band === 'floor' ? floor + 1 : sp.band === 'low' ? floor + 3 + this.len : sp.band === 'high' ? Math.max(floor + 3, -4) : lerp(floor + 4, -3, 0.45);
      this.want.y += clamp((bandY - this.pos.y) * 0.06, -0.5, 0.5);
      this.want.normalize();
    }
    // terrain probe
    const look = this.len * 2 + this.speed * 0.6;
    const px = this.pos.x + this.dir.x * look, pz = this.pos.z + this.dir.z * look, py = this.pos.y + this.dir.y * look;
    const fh = heightAt(px, pz);
    if (py < fh + this.len * 0.6 + 0.5 && !this.isFloor) { this.want.y = Math.max(this.want.y, 0.7); this.want.normalize(); }
    if (py > -this.len * 0.5 - 0.5 && !this.isJelly) { this.want.y = Math.min(this.want.y, -0.3); this.want.normalize(); }
    const rr = Math.hypot(this.pos.x, this.pos.z);
    if (rr > WORLD_R - 40) { this.want.x -= this.pos.x / rr; this.want.z -= this.pos.z / rr; this.want.normalize(); }

    this.speed = damp(this.speed, wantSpeed * slowK, 2.5, dt);
    const prev = _t3.copy(this.dir);
    if (this.isFloor) { this.want.y = 0; if (this.want.lengthSq() < 0.01) this.want.set(1, 0, 0); this.want.normalize(); }
    turnToward(this.dir, this.want, turnRate * dt);
    if (this.isFloor) { this.dir.y = 0; this.dir.normalize(); }
    const yawRate = (prev.x * this.dir.z - prev.z * this.dir.x) / Math.max(dt, 1e-3);
    this.bend = damp(this.bend, clamp(-yawRate * 0.12, -0.3, 0.3), 6, dt);
    this.roll = damp(this.roll, clamp(yawRate * 0.35, -0.7, 0.7), 4, dt);
    this.applyMove(dt);
    this.syncMesh(dt, this.speed / this.baseSpeed);
  }

  combat(dt, P, toP, dist) {
    const sp = this.sp, g = this.game;
    const bossK = this.boss && this.phase2 ? 0.75 : 1;
    const reach = this.len * 0.55 + P.len * 0.5 + 1.2;
    this.cTurn = this.boss ? 2.0 : 3.2;
    const dirTo = _t3.copy(toP).normalize();
    switch (this.state) {
      case 'windup': {
        this.want.copy(dirTo);
        this.cWantSpeed = this.baseSpeed * 0.15;
        this.cTurn = 5;
        this.jaw = Math.min(1, this.jaw + dt * 3);
        this.u.uHit.value = 0.35 + 0.35 * Math.sin(g.time * 30);
        if (this.st <= 0) {
          this.state = this.pattern === 'charge' ? 'charge' : 'lunge';
          this.st = this.pattern === 'charge' ? 1.4 : (sp.charger ? 0.9 : 0.4);
          this.hitOnce = false;
          // aim at predicted position
          this.want.copy(P.pos).addScaledVector(P.vel, 0.25).sub(this.pos).normalize();
          this.dir.copy(this.want);
          g.audio.play('dash', { vol: 0.5 });
        }
        break;
      }
      case 'lunge': case 'charge': {
        const fast = this.state === 'charge' ? 3.4 : sp.charger ? 3.3 : 2.7;
        this.cWantSpeed = this.baseSpeed * fast;
        this.speed = Math.max(this.speed, this.baseSpeed * fast * 0.9);
        this.cTurn = this.state === 'charge' ? 0.6 : 1.4;
        this.want.copy(dirTo);
        this.jaw = this.st > 0.12 ? 1 : 0;
        if (!this.hitOnce) {
          const a = _t.copy(this.pos).addScaledVector(this.dir, this.len * 0.45);
          const pa = V(), pb = V(); P.seg(pa, pb);
          const cp = closestOnSeg(pa, pb, a, V());
          if (cp.distanceTo(a) < this.len * 0.18 + P.len * 0.14 + 0.45) {
            this.hitOnce = true;
            const mult = this.state === 'charge' ? 1.6 : 1;
            P.takeDamage(this.dmg * mult, this);
            if (P.parryWindow > 0) { /* handled in player */ }
            this.st = Math.min(this.st, 0.1);
          }
        }
        if (this.st <= 0) {
          this.jaw = 0;
          if (this.lungesLeft > 0) { this.lungesLeft--; this.state = 'windup'; this.st = 0.32 * bossK; break; }
          this.state = 'recover'; this.st = (this.boss ? 1.2 : 1.1 + Math.random() * 0.7) * bossK;
        }
        break;
      }
      case 'recover': {
        // swim past / circle
        this.cWantSpeed = this.baseSpeed * 0.9;
        this.want.copy(dirTo).cross(UP).normalize().addScaledVector(dirTo, dist < reach * 2 ? -0.6 : 0.3).normalize();
        this.jaw = Math.max(0, this.jaw - dt * 4);
        if (this.st <= 0) this.state = 'hunt';
        break;
      }
      case 'ring': {
        this.cWantSpeed = 0; this.cTurn = 1;
        this.want.copy(dirTo);
        this.u.uHit.value = 0.5 + 0.5 * Math.sin(g.time * 20);
        if (this.st <= 0) {
          const R = this.ringR;
          g.fx.shock(this.pos, R, 0xff4a2a, 0.45);
          g.shake(0.5);
          g.audio.play('whip', { vol: 1.2 });
          g.fx.bubbles(this.pos, 40, R * 0.6, 2);
          if (P.pos.distanceTo(this.pos) < R + P.len * 0.3) P.takeDamage(this.dmg * 1.3, this);
          this.state = 'recover'; this.st = 1.0;
        }
        break;
      }
      case 'ink': {
        this.cWantSpeed = this.baseSpeed * 2.2; this.cTurn = 3;
        this.want.copy(dirTo).multiplyScalar(-1).addScaledVector(UP, 0.2).normalize();
        if (this.st <= 0) { this.state = 'hunt'; }
        break;
      }
      default: { // hunt
        this.state = 'hunt';
        this.jaw = Math.max(0, this.jaw - dt * 3);
        this.want.copy(dirTo);
        const orbit = this.boss ? 0.7 : 0.35;
        if (dist < reach * 3) this.want.addScaledVector(_t.copy(dirTo).cross(UP).normalize(), orbit * Math.sin(this.id + g.time * 0.5)).normalize();
        this.cWantSpeed = this.baseSpeed * (dist > reach * 3 ? 1.25 : 0.8);
        if (this.st <= -0.6 * bossK && dist < (this.sp.charger ? reach * 4.5 : reach * 2.2) + (this.boss ? 4 : 0)) this.startAttack(P);
        break;
      }
    }
  }

  startAttack(P) {
    const g = this.game;
    let pat = 'lunge';
    if (this.boss) {
      const list = this.boss.pattern;
      pat = list[this.patternI % list.length]; this.patternI++;
    } else if (this.sp.charger) pat = 'charge';
    this.pattern = pat;
    const bossK = this.boss && this.phase2 ? 0.75 : 1;
    if (pat === 'ring') {
      this.state = 'ring'; this.st = 1.4 * bossK;
      this.ringR = this.len * 0.9 + 7;
      g.fx.shock(this.pos, this.ringR, 0xff2a10, this.st, { grow: false, follow: this.pos, alpha: 0.7 });
      g.hud.warnAttack('Shockwave!');
      g.audio.play('roar', { pitch: 1.2, vol: 0.6 });
      return;
    }
    if (pat === 'summon') {
      const n = this.phase2 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const p = this.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.2) * 6, (Math.random() - 0.5) * 16));
        p.y = Math.min(-2, Math.max(heightAt(p.x, p.z) + 2, p.y));
        const c = g.ents.spawnCreature(this.boss.adds || 'barracuda', Math.max(1, this.lvl - 4), p, { zone: this.zone, group: 'boss' + this.id });
        if (c) { c.aggro = true; c.state = 'hunt'; }
      }
      g.audio.play('roar', { pitch: 1.4, vol: 0.5 });
      g.hud.warnAttack('Reinforcements!');
      this.state = 'recover'; this.st = 1.5;
      return;
    }
    if (pat === 'ink') {
      g.fx.ink(this.pos, this.len * 0.25);
      this.state = 'ink'; this.st = 1.6;
      if (P.pos.distanceTo(this.pos) < this.len * 1.2 + 6) g.hud.inked(3);
      return;
    }
    this.state = 'windup';
    this.st = (pat === 'charge' ? 0.95 : this.sp.charger ? 0.7 : this.sp.kind === 'swarm' ? 0.35 : 0.5) * bossK;
    if (this.boss && pat === 'lunge3') this.lungesLeft = 2; else this.lungesLeft = 0;
    if (P.pos.distanceTo(this.pos) < 40) g.hud.threat(this);
  }

  applyMove(dt) {
    const v = _t.copy(this.dir).multiplyScalar(this.speed).add(this.kb);
    this.kb.multiplyScalar(Math.exp(-4 * dt));
    this.pos.addScaledVector(v, dt);
    const floor = heightAt(this.pos.x, this.pos.z);
    const minY = floor + (this.isFloor ? this.len * 0.18 : this.len * 0.25 + 0.2);
    if (this.pos.y < minY) this.pos.y = this.isFloor ? minY : lerp(this.pos.y, minY, 0.5) + 0.02;
    if (this.isFloor) this.pos.y = minY;
    const maxY = -this.len * 0.25 - 0.3;
    if (this.pos.y > maxY) this.pos.y = maxY;
    if (this.game.world.colliders.resolve(this.pos, this.len * 0.3)) { this.want.y += 0.3; }
  }

  syncMesh(dt, sp) {
    this.mesh.position.copy(this.pos);
    if (this.isJelly) orient(this.mesh, this.dir.y > 0.3 ? this.dir : UP, 0);
    else orient(this.mesh, this.dir, this.roll);
    const u = this.u;
    u.uTime.value = this.game.time;
    u.uAmp.value = this.anim.amp * (0.5 + Math.min(1.6, sp) * 0.7);
    u.uFreq.value = this.anim.freq * (0.6 + Math.min(2.5, sp) * 0.5);
    u.uBend.value = this.bend;
    u.uJaw.value = this.jaw * 0.55;
    if (this.state !== 'windup' && this.state !== 'ring') u.uHit.value = this.flash;
  }
}

// ---------------------------------------------------------------- baitfish schools (instanced boids)
class School {
  constructor(game, spId, lvl, pos, n, zone) {
    this.game = game; this.spId = spId; this.sp = SPECIES[spId]; this.lvl = lvl; this.zone = zone;
    const model = getModel(this.sp.model);
    this.mat = makeSwimMaterial({ rim: 0x4a90b0 });
    const a = ANIM[this.sp.model];
    this.mat.userData.u.uAmp.value = a.amp; this.mat.userData.u.uFreq.value = a.freq;
    // per-instance phase attribute
    const geo = model.geo.clone();
    const ph = new Float32Array(n); for (let i = 0; i < n; i++) ph[i] = Math.random() * 6.28;
    geo.setAttribute('aIPhase', new THREE.InstancedBufferAttribute(ph, 1));
    this.mesh = new THREE.InstancedMesh(geo, this.mat, n);
    this.mesh.frustumCulled = false;
    game.scene.add(this.mesh);
    this.fish = [];
    this.center = pos.clone();
    this.goal = pos.clone();
    this.len = this.sp.len * (0.9 + Math.random() * 0.2);
    for (let i = 0; i < n; i++) {
      this.fish.push({ p: pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 4)), v: new THREE.Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).multiplyScalar(2), alive: true });
    }
    this.alive = n;
    this.goalT = 0;
    this.dummy = new THREE.Object3D();
  }
  get pos() { return this.center; }
  update(dt, P) {
    const g = this.game;
    this.goalT -= dt;
    if (this.goalT <= 0) {
      this.goalT = 3 + Math.random() * 4;
      const a = Math.random() * Math.PI * 2;
      this.goal.set(this.center.x + Math.cos(a) * 18, 0, this.center.z + Math.sin(a) * 18);
      const f = heightAt(this.goal.x, this.goal.z);
      this.goal.y = lerp(f + 3, -2, 0.3 + Math.random() * 0.5);
      if (Math.hypot(this.goal.x, this.goal.z) > WORLD_R - 40) this.goal.multiplyScalar(0.9);
    }
    const c = _t.set(0, 0, 0); let n = 0;
    for (const f of this.fish) if (f.alive) { c.add(f.p); n++; }
    if (n) this.center.copy(c.multiplyScalar(1 / n));
    const pd = P.pos.distanceTo(this.center);
    const fearR = 5 + P.len * 3;
    const sp = this.sp.speed;
    let i = 0;
    const d = this.dummy;
    for (const f of this.fish) {
      if (!f.alive) { d.scale.setScalar(0); d.updateMatrix(); this.mesh.setMatrixAt(i++, d.matrix); continue; }
      const acc = _t2.copy(this.goal).sub(f.p).multiplyScalar(0.35);
      acc.addScaledVector(_t3.copy(this.center).sub(f.p), 0.6);
      // separation (cheap: against a couple of neighbours)
      for (let k = 0; k < 3; k++) {
        const o = this.fish[(i + 1 + k * 3) % this.fish.length];
        if (o === f || !o.alive) continue;
        const dx = f.p.x - o.p.x, dy = f.p.y - o.p.y, dz = f.p.z - o.p.z, dd = dx * dx + dy * dy + dz * dz;
        if (dd < 0.5 && dd > 1e-5) { acc.x += dx / dd * 0.4; acc.y += dy / dd * 0.4; acc.z += dz / dd * 0.4; }
      }
      if (P.alive && pd < fearR + 8) {
        const dx = f.p.x - P.pos.x, dy = f.p.y - P.pos.y, dz = f.p.z - P.pos.z, dd = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dd < fearR) { const k = (fearR - dd) / fearR * 30 / (dd + 0.3); acc.x += dx * k; acc.y += dy * k * 0.5; acc.z += dz * k; }
      }
      f.v.addScaledVector(acc, dt);
      const s = f.v.length(), maxS = sp * (pd < fearR ? 1.8 : 0.8);
      if (s > maxS) f.v.multiplyScalar(maxS / s);
      if (s < 1) f.v.multiplyScalar(1.2);
      f.p.addScaledVector(f.v, dt);
      const fl = heightAt(f.p.x, f.p.z) + 0.6;
      if (f.p.y < fl) { f.p.y = fl; f.v.y = Math.abs(f.v.y); }
      if (f.p.y > -0.6) { f.p.y = -0.6; f.v.y = -Math.abs(f.v.y); }
      d.position.copy(f.p);
      _t3.copy(f.v).normalize();
      orient(d, _t3, 0);
      d.scale.setScalar(this.len);
      d.updateMatrix();
      this.mesh.setMatrixAt(i++, d.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mat.userData.u.uTime.value = g.time;
  }
  // eat fish within radius of point. returns count eaten
  eatNear(p, r, max) {
    let eaten = 0;
    for (const f of this.fish) {
      if (!f.alive || eaten >= max) continue;
      if (f.p.distanceToSquared(p) < r * r) { f.alive = false; this.alive--; eaten++; this.game.fx.blood(f.p, 0.25, 3); }
    }
    return eaten;
  }
  remove() { this.game.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mat.dispose(); }
}

// ---------------------------------------------------------------- orbs
const ORB_COLORS = { protein: 0xff9a4a, fat: 0xffd84a, mineral: 0x4fe3ff, mutagen: 0xc77dff };
class Orbs {
  constructor(game) {
    this.game = game;
    this.max = 400;
    const g = new THREE.IcosahedronGeometry(0.18, 1);
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    this.mesh = new THREE.InstancedMesh(g, m, this.max);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.max * 3), 3);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    game.scene.add(this.mesh);
    this.list = [];
    this.d = new THREE.Object3D();
    this.pickChain = 0; this.pickT = 0;
  }
  spawn(pos, res, amt, food, scale = 1) {
    if (this.list.length >= this.max) this.list.shift();
    const v = new THREE.Vector3().randomDirection().multiplyScalar(2 + Math.random() * 3 * Math.sqrt(scale));
    this.list.push({ p: pos.clone(), v, res, amt, food, t: 0, s: Math.min(3.5, 0.75 + Math.sqrt(scale) * 0.55) * (res === 'mutagen' ? 1.4 : 1), ph: Math.random() * 6 });
  }
  clear() { this.list.length = 0; this.mesh.count = 0; }
  update(dt, P) {
    const g = this.game;
    this.pickT -= dt; if (this.pickT <= 0) this.pickChain = 0;
    const col = new THREE.Color();
    const mag = P.stats.magnet;
    let n = 0;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const o = this.list[i];
      o.t += dt;
      const dx = P.pos.x - o.p.x, dy = P.pos.y - o.p.y, dz = P.pos.z - o.p.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (o.t > 0.35 && P.alive && d < mag) {
        const k = (1 - d / mag) * 60 + 18;
        o.v.x += dx / d * k * dt; o.v.y += dy / d * k * dt; o.v.z += dz / d * k * dt;
      }
      o.v.multiplyScalar(Math.exp(-2.2 * dt));
      o.v.y -= 0.3 * dt;
      o.p.addScaledVector(o.v, dt);
      const fl = heightAt(o.p.x, o.p.z) + 0.3; if (o.p.y < fl) o.p.y = fl;
      if (o.p.y > -0.2) o.p.y = -0.2;
      if (o.t > 0.25 && P.alive && d < P.len * 0.4 + 0.7) {
        g.collectOrb(o, this.pickChain++);
        this.pickT = 0.6;
        g.fx.pickupGlow(o.p, ORB_COLORS[o.res], 0.25 * o.s);
        this.list.splice(i, 1);
        continue;
      }
      if (o.t > 45) { this.list.splice(i, 1); continue; }
    }
    for (const o of this.list) {
      if (n >= this.max) break;
      this.d.position.copy(o.p);
      const pulse = 1 + 0.18 * Math.sin(g.time * 6 + o.ph);
      this.d.scale.setScalar(o.s * pulse * (o.t > 40 ? (45 - o.t) / 5 : 1));
      this.d.rotation.set(o.ph + g.time, o.ph * 2 + g.time * 0.7, 0);
      this.d.updateMatrix();
      this.mesh.setMatrixAt(n, this.d.matrix);
      col.setHex(ORB_COLORS[o.res]).multiplyScalar(1.6);
      this.mesh.setColorAt(n, col);
      n++;
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- caches + crystals
let _glowTex = null;
function glowTex() {
  if (_glowTex) return _glowTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const c = cv.getContext('2d'); const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  return (_glowTex = new THREE.CanvasTexture(cv));
}
function makeChestMesh() {
  // scanned CC0 treasure chest; the lid node hinges open, a glow strip leaks from the seam
  const grp = new THREE.Group();
  const model = A.models.chest.clone(true);
  model.scale.setScalar(1.7);
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  grp.add(model);
  const lid = model.getObjectByName('treasure_chest_lid');
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const seam = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.84), glow); seam.position.y = 0.71; grp.add(seam);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffc860, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.6 }));
  halo.position.y = 1.0; halo.scale.set(4.5, 3, 1); grp.add(halo);
  grp.userData.lid = lid; grp.userData.seam = seam; grp.userData.halo = halo;
  return grp;
}
function makeCrystalMesh() {
  const grp = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0x5a2a8a, emissive: 0xb050ff, emissiveIntensity: 1.4, roughness: 0.2, metalness: 0.2 });
  for (let i = 0; i < 7; i++) {
    const h = 1.2 + Math.random() * 2.2;
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), m);
    c.scale.set(0.6 + Math.random() * 0.4, h, 0.6 + Math.random() * 0.4);
    c.position.set((Math.random() - 0.5) * 1.6, h * 0.35, (Math.random() - 0.5) * 1.6);
    c.rotation.set((Math.random() - 0.5) * 0.8, Math.random() * 3, (Math.random() - 0.5) * 0.8);
    grp.add(c);
  }
  grp.userData.mat = m;
  return grp;
}

// ---------------------------------------------------------------- manager
export class Entities {
  constructor(game) {
    this.game = game;
    this.creatures = [];
    this.schools = [];
    this.orbs = new Orbs(game);
    this.spawnT = 0;
    this.caches = [];
    this.crystals = [];
    this.bosses = {};
    for (const c of game.world.caches) {
      const m = makeChestMesh(); m.position.set(c.x, c.y - 0.15, c.z); m.rotation.set((Math.random() - 0.5) * 0.25, Math.random() * 6, (Math.random() - 0.5) * 0.25);
      game.scene.add(m);
      this.caches.push({ ...c, mesh: m, opened: false, pos: new THREE.Vector3(c.x, c.y + 0.7, c.z), seen: false, lvl: levelAt(c.x, c.z, () => 0.5) });
    }
    for (const c of game.world.crystals) {
      const m = makeCrystalMesh(); m.position.set(c.x, c.y - 0.2, c.z); m.scale.setScalar(1.6);
      game.scene.add(m);
      this.crystals.push({ ...c, mesh: m, hp: 3, broken: false, pos: new THREE.Vector3(c.x, c.y + 1.2, c.z), seen: false, lvl: levelAt(c.x, c.z, () => 0.5) });
    }
  }

  resetDive() {
    for (const c of this.creatures) c.remove();
    for (const s of this.schools) s.remove();
    this.creatures = []; this.schools = []; this.bosses = {};
    this.orbs.clear();
    for (const c of this.caches) { c.opened = false; c.mesh.userData.lid.rotation.x = 0; c.mesh.userData.seam.visible = true; c.mesh.userData.halo.visible = true; }
    for (const c of this.crystals) { c.broken = false; c.hp = 3; c.mesh.visible = true; }
  }

  spawnCreature(spId, lvl, pos, opts = {}) {
    const zone = opts.zone || zoneAt(pos.x, pos.z);
    const c = new Creature(this.game, spId, lvl, pos, { ...opts, zone });
    this.creatures.push(c);
    return c;
  }

  spawnBoss(def) {
    const [x, z] = def.lair;
    const y = Math.min(-def.len * 0.6 - 2, heightAt(x, z) + def.len * 0.6 + 4);
    const c = this.spawnCreature(def.species, def.lvl, new THREE.Vector3(x, y, z), { boss: def, zone: def.zone });
    c.home.set(x, y, z);
    this.bosses[def.id] = c;
    return c;
  }

  spawnTick(P) {
    const g = this.game;
    const Q = g.quality === 'low' ? 0.6 : g.quality === 'med' ? 0.8 : 1;
    const maxC = Math.round(30 * Q), maxS = Math.round(7 * Q);
    const playerR = Math.hypot(P.pos.x, P.pos.z);
    // bosses near lairs
    for (const b of BOSSES) {
      const d = Math.hypot(P.pos.x - b.lair[0], P.pos.z - b.lair[1]);
      const cur = this.bosses[b.id];
      if (!cur && d < 130 && !g.run.bossesKilled.includes(b.id)) { this.spawnBoss(b); g.hud.bossNear(b); }
      if (cur && cur.alive && d > 280) { cur.remove(); this.creatures.splice(this.creatures.indexOf(cur), 1); delete this.bosses[b.id]; }
    }
    // despawn far
    for (let i = this.creatures.length - 1; i >= 0; i--) {
      const c = this.creatures[i];
      if (c.boss) continue;
      if (c.pos.distanceTo(P.pos) > 175 + P.len * 4) { c.remove(); this.creatures.splice(i, 1); }
    }
    for (let i = this.schools.length - 1; i >= 0; i--) {
      const s = this.schools[i];
      if (s.alive <= 0 || s.center.distanceTo(P.pos) > 180) { s.remove(); this.schools.splice(i, 1); }
    }
    // spawn
    const nonBoss = this.creatures.filter((c) => !c.boss).length;
    for (let tries = 0; tries < 3; tries++) {
      if (nonBoss >= maxC && this.schools.length >= maxS) break;
      const a = Math.random() * Math.PI * 2;
      const dist = 55 + Math.random() * 70 + P.len * 2;
      const x = P.pos.x + Math.cos(a) * dist, z = P.pos.z + Math.sin(a) * dist;
      if (Math.hypot(x, z) > WORLD_R - 30) continue;
      const floor = heightAt(x, z);
      if (floor > -5) continue;
      const zid = zoneAt(x, z), Z = ZONES[zid];
      // weighted pick
      const tot = Z.spawns.reduce((s, e) => s + e[1], 0);
      let r = Math.random() * tot, pick = Z.spawns[0];
      for (const e of Z.spawns) { r -= e[1]; if (r <= 0) { pick = e; break; } }
      const [spId, , [gmin, gmax]] = pick;
      const sp = SPECIES[spId];
      const lvl = levelAt(x, z);
      const band = sp.band;
      const y = band === 'floor' ? floor + 1 : band === 'high' ? Math.max(floor + 3, -3 - Math.random() * 6) : band === 'low' ? floor + 2 + Math.random() * 4 : lerp(floor + 3, -3, Math.random());
      const pos = new THREE.Vector3(x, Math.min(-1.5, y), z);
      if (sp.kind === 'school') {
        if (this.schools.length >= maxS) continue;
        const n = gmin + ((Math.random() * (gmax - gmin + 1)) | 0);
        this.schools.push(new School(g, spId, lvl, pos, n, zid));
      } else {
        if (nonBoss >= maxC) continue;
        if (Math.hypot(x, z) < 50 && sp.kind !== 'prey' && sp.kind !== 'floor' && sp.kind !== 'passive') continue;
        const n = gmin + ((Math.random() * (gmax - gmin + 1)) | 0);
        const grp = n > 1 ? 'g' + Math.random() : null;
        for (let i = 0; i < n; i++) {
          const p = pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 5));
          this.spawnCreature(spId, Math.max(1, lvl + ((Math.random() * 3) | 0) - 1), p, { zone: zid, group: grp });
        }
      }
    }
  }

  update(dt, P) {
    this.spawnT -= dt;
    if (this.spawnT <= 0) { this.spawnT = 0.5; this.spawnTick(P); }
    for (let i = this.creatures.length - 1; i >= 0; i--) {
      const c = this.creatures[i];
      if (!c.alive) { this.creatures.splice(i, 1); continue; }
      if (P.latched === c) { c.syncMesh(dt, 2); continue; }
      c.update(dt, P);
    }
    for (const s of this.schools) s.update(dt, P);
    this.orbs.update(dt, P);
    const t = this.game.time;
    for (const c of this.caches) {
      const ud = c.mesh.userData;
      if (c.opened) { ud.lid.rotation.x = damp(ud.lid.rotation.x, -1.9, 4, dt); ud.halo.visible = false; continue; }
      ud.seam.material.opacity = 0.6 + 0.35 * Math.sin(t * 3 + c.x);
      ud.halo.material.opacity = 0.4 + 0.25 * Math.sin(t * 3 + c.x);
    }
    for (const c of this.crystals) if (!c.broken) c.mesh.userData.mat.emissiveIntensity = 1.1 + 0.6 * Math.sin(t * 2.5 + c.x);
  }

  // query helpers
  nearestTarget(p, dir, range, cone, filter) {
    let best = null, bs = 1e9;
    for (const c of this.creatures) {
      if (!c.alive || (filter && !filter(c))) continue;
      _t.copy(c.pos).sub(p);
      const d = _t.length() - c.len * 0.4;
      if (d > range) continue;
      const ang = dir.angleTo(_t);
      if (ang > cone) continue;
      const s = d + ang * range * 0.6;
      if (s < bs) { bs = s; best = c; }
    }
    return best;
  }
}
