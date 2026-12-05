// The player shark: movement, breaching, combat, growth.
import * as THREE from 'three';
import { makeCreatureMesh } from './models.js';
import { heightAt, WORLD_R, DEN } from './world.js';
import { orient, turnToward, closestOnSeg } from './entities.js';
import { clamp, lerp, damp } from './noise.js';
import { ABILITIES, FAMILIES } from './config.js';

const UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();

export class Player {
  constructor(game) {
    this.game = game;
    this.pos = new THREE.Vector3(0, -12, 8);
    this.vel = new THREE.Vector3();
    this.dir = new THREE.Vector3(0, 0, 1);
    this.speed = 0;
    this.alive = true;
    this.mesh = null;
    this.aspect = undefined;
    this.bend = 0; this.roll = 0; this.jaw = 0;
    this.cd = { bite: 0, whip: 0, dodge: 0, sonar: 0, ability: 0 };
    this.iframes = 0;
    this.biteT = -1; this.biteTarget = null;
    this.whipT = -1;
    this.latched = null; this.latchT = 0; this.thrashT = 0;
    this.airborne = false; this.airT = 0; this.maxAirY = 0;
    this.combo = 0; this.comboT = 0;
    this.buff = { shell: 0, frenzy: 0 };
    this.lastHurt = -10;
    this.parryWindow = 0;
    this.stamina = 100;
    this.exhausted = false;
    this.hurtDir = new THREE.Vector3();
    this.heartT = 0;
  }

  setStats(stats, keepRatio = true) {
    const ratio = this.stats && keepRatio ? this.hp / this.stats.maxHp : 1;
    this.stats = stats;
    this.len = stats.len;
    this.hp = stats.maxHp * Math.min(1, ratio);
    if (this.aspect !== stats.aspect || !this.mesh) this.rebuildMesh(stats.aspect);
    this.mesh.scale.setScalar(this.len);
  }

  rebuildMesh(aspect) {
    if (this.mesh) { this.game.scene.remove(this.mesh); this.mesh.material.dispose(); }
    this.aspect = aspect;
    const key = 'shark:' + (aspect || 'none');
    const fam = aspect ? FAMILIES[aspect] : null;
    this.mesh = makeCreatureMesh(key, { glow: fam ? fam.glow : 0x000000, rim: 0x3a86b8, rough: 0.42 });
    this.u = this.mesh.material.userData.u;
    // battle scars accumulate as apex predators fall
    this.u.uScar.value = Math.min(3, Object.values(this.game.save.bosses || {}).filter(Boolean).length);
    this.game.scene.add(this.mesh);
  }

  resetForDive() {
    const s = this.stats;
    this.hp = s.maxHp; this.hunger = s.hungerMax; this.stamina = s.stamina;
    this.alive = true;
    const y = heightAt(0, 6) + 4;
    this.pos.set(0, y, 6); this.vel.set(0, 0, 0); this.dir.set(0, 0, 1); this.speed = 0;
    this.cd = { bite: 0, whip: 0, dodge: 0, sonar: 0, ability: 0 };
    this.latched = null; this.biteT = -1; this.whipT = -1; this.airborne = false;
    this.combo = 0; this.buff = { shell: 0, frenzy: 0 }; this.iframes = 0; this.exhausted = false;
    this.mesh.visible = true;
  }

  get mouth() { return _a.copy(this.pos).addScaledVector(this.dir, this.len * 0.47); }
  seg(a, b) { a.copy(this.pos).addScaledVector(this.dir, this.len * 0.45); b.copy(this.pos).addScaledVector(this.dir, -this.len * 0.42); }

  // ------------------------------------------------------------ main update
  update(dt, input, cam) {
    const g = this.game, s = this.stats;
    if (!this.alive) { this.deathUpdate(dt); return; }
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    this.iframes -= dt; this.parryWindow -= dt;
    this.comboT -= dt; if (this.comboT <= 0 && this.combo > 0) { this.combo = 0; }
    this.buff.shell -= dt; this.buff.frenzy -= dt;

    // ---- movement intent (camera relative)
    const fwd = Math.max(-1, Math.min(1, (input.any('KeyW', 'ArrowUp') ? 1 : 0) - (input.any('KeyS', 'ArrowDown') ? 1 : 0) + (input.ay || 0)));
    const str = Math.max(-1, Math.min(1, (input.any('KeyD') ? 1 : 0) - (input.any('KeyA') ? 1 : 0) + (input.ax || 0)));
    const ver = (input.any('Space') ? 1 : 0) - (input.any('KeyC', 'ControlLeft', 'ControlRight') ? 1 : 0);
    const camF = cam.forward, camR = cam.right;
    const want = _b.set(0, 0, 0).addScaledVector(camF, fwd).addScaledVector(camR, str).addScaledVector(UP, ver * 0.9);
    const moving = want.lengthSq() > 0.01;
    const wantsBoost = input.any('ShiftLeft', 'ShiftRight') && moving;
    let boosting = false;
    if (wantsBoost && !this.exhausted && this.stamina > 0) { boosting = true; this.stamina -= 26 * s.boostCost * dt; if (this.stamina <= 0) { this.exhausted = true; g.audio.play('stamina'); } }
    else this.stamina = Math.min(s.stamina, this.stamina + 18 * dt * (moving ? 1 : 1.6));
    if (this.exhausted && this.stamina > s.stamina * 0.35) this.exhausted = false;
    this.boosting = boosting;

    let targetSpeed = moving ? s.speed * (boosting ? 1.85 : 1) : s.speed * 0.12;
    if (this.buff.frenzy > 0) targetSpeed *= 1.15;
    if (this.latched) targetSpeed *= 0.25;
    if (moving) want.normalize(); else want.copy(this.dir).setY(this.dir.y * 0.9).normalize();

    const prev = _c.copy(this.dir);
    if (!this.airborne) {
      const turn = (boosting ? 2.6 : 3.6) * (this.latched ? 0.5 : 1) / Math.pow(Math.max(1, this.len), 0.12);
      if (moving || this.biteT < 0) turnToward(this.dir, want, turn * dt);
      this.speed = damp(this.speed, targetSpeed, moving ? 2.4 : 1.2, dt);
    }
    const yawRate = (prev.x * this.dir.z - prev.z * this.dir.x) / Math.max(dt, 1e-3);
    this.bend = damp(this.bend, clamp(-yawRate * 0.11, -0.32, 0.32), 7, dt);
    this.roll = damp(this.roll, clamp(yawRate * 0.42, -0.85, 0.85), 5, dt);

    // ---- physics
    if (this.airborne) {
      this.vel.y -= 24 * dt;
      this.vel.multiplyScalar(Math.exp(-0.15 * dt));
      // nose follows the arc, slight air control
      _d.copy(this.vel).normalize(); turnToward(this.dir, _d, 4 * dt);
      if (moving) { this.vel.x += want.x * 4 * dt; this.vel.z += want.z * 4 * dt; }
      this.airT += dt; this.maxAirY = Math.max(this.maxAirY, this.pos.y);
      this.pos.addScaledVector(this.vel, dt);
      if (this.pos.y < 0) this.landInWater();
    } else {
      const target = _d.copy(this.dir).multiplyScalar(this.speed);
      this.vel.lerp(target, 1 - Math.exp(-5 * dt));
      this.pos.addScaledVector(this.vel, dt);
      // surface: leap if fast & rising, otherwise skim
      const surfY = -this.len * 0.12;
      if (this.pos.y > surfY) {
        if (this.vel.y > 4.5 && this.speed > s.speed * 0.9) { this.airborne = true; this.airT = 0; this.maxAirY = 0; this.vel.y *= 1.25; g.fx.splash(this.pos, this.len * 0.8); g.audio.play('splash', { vol: 0.6 }); }
        else { this.pos.y = surfY; if (this.vel.y > 0) this.vel.y = 0; if (this.dir.y > 0.1) { this.dir.y *= 0.9; this.dir.normalize(); } }
      }
    }
    // floor & colliders
    const floor = heightAt(this.pos.x, this.pos.z);
    const minY = floor + this.len * 0.2 + 0.15;
    if (this.pos.y < minY) { this.pos.y = minY; if (this.vel.y < 0) this.vel.y = 0; if (this.dir.y < -0.2) { this.dir.y = lerp(this.dir.y, 0, 0.3); this.dir.normalize(); } }
    if (g.world.colliders.resolve(this.pos, this.len * 0.22)) this.speed *= 0.96;
    const rr = Math.hypot(this.pos.x, this.pos.z);
    if (rr > WORLD_R) { this.pos.x *= WORLD_R / rr; this.pos.z *= WORLD_R / rr; }

    // ---- actions
    if ((input.mPressed[0] || input.hit('KeyJ')) && this.cd.bite <= 0 && !this.airborne) this.startBite();
    if ((input.mPressed[2] || input.hit('KeyE') || input.hit('KeyK')) && this.cd.whip <= 0 && !this.airborne) this.tailWhip();
    if ((input.hit('KeyQ') || input.hit('KeyL')) && this.cd.dodge <= 0 && this.stamina > 12) this.dodge(moving ? want : this.dir);
    if (input.hit('KeyF') && this.cd.sonar <= 0) this.sonar();
    if (input.hit('KeyR')) this.useAbility();
    // held bite while latched = thrash
    if (this.latched) this.updateLatch(dt, input.mouse[0] || input.key('KeyJ'));
    if (this.biteT >= 0) this.updateBite(dt);
    if (this.whipT >= 0) { this.whipT += dt; this.bend = Math.sin(this.whipT * 26) * 0.5 * (1 - this.whipT / 0.4); if (this.whipT > 0.4) this.whipT = -1; }

    // ---- hunger & regen
    const zoneK = g.currentZone ? g.zoneHunger : 1;
    if (!g.inDen) this.hunger -= s.hungerDrain * zoneK * (boosting ? 1.5 : 1) * dt;
    if (this.hunger <= 0) { this.hunger = 0; this.hp -= s.maxHp * 0.022 * dt; if (this.hp <= 0) this.die('starved'); }
    this.hp = Math.min(s.maxHp, this.hp + s.maxHp * s.regen * dt * (g.inDen ? 8 : 1));
    if (this.buff.shell > 0 && Math.random() < dt * 20) g.fx.sparks(_c.copy(this.pos).add(new THREE.Vector3().randomDirection().multiplyScalar(this.len * 0.4)), 0xff7a45, 1, 1, 0.2 * this.len, 0.4);
    if (this.buff.frenzy > 0 && Math.random() < dt * 14) g.fx.blood(this.pos, this.len * 0.25, 1);
    // heartbeat at low hp
    if (this.hp / s.maxHp < 0.3) { this.heartT -= dt; if (this.heartT <= 0) { g.audio.play('heart', { vol: 1 - this.hp / s.maxHp }); this.heartT = 0.9; } }

    // ---- wake bubbles when fast
    if ((boosting || this.speed > s.speed * 1.2) && !this.airborne && Math.random() < dt * 30) g.fx.wake(_c.copy(this.pos).addScaledVector(this.dir, -this.len * 0.5), this.dir, this.len, 1);

    this.syncMesh(dt);
  }

  syncMesh(dt) {
    const m = this.mesh;
    m.position.copy(this.pos);
    orient(m, this.dir, this.roll);
    const u = this.u, g = this.game;
    const sp = this.speed / this.stats.speed;
    u.uTime.value = g.time;
    u.uAmp.value = (this.airborne ? 0.12 : 0.035 + Math.min(1.8, sp) * 0.045) + (this.latched ? 0.04 : 0);
    u.uFreq.value = this.airborne ? 9 : 3.5 + Math.min(1.9, sp) * 4.2 + (this.latched ? 6 : 0);
    u.uBend.value = this.bend;
    u.uJaw.value = this.jaw;
    u.uHit.value = Math.max(0, 1 - (g.time - this.lastHurt) * 5) * 0.8 + (this.buff.frenzy > 0 ? 0.25 + 0.1 * Math.sin(g.time * 12) : 0);
    m.visible = this.alive || this.deathT < 3;
  }

  landInWater() {
    const g = this.game;
    this.airborne = false;
    const h = this.maxAirY, impact = Math.abs(this.vel.y);
    this.pos.y = -0.2;
    g.fx.splash(this.pos, this.len * (0.8 + Math.min(2, h * 0.15)));
    g.audio.play('splash', { vol: 0.6 + Math.min(1.2, h * 0.1) });
    g.shake(0.2 + Math.min(0.6, h * 0.04));
    if (this.airT > 0.55) {
      // breach slam
      const R = this.len * 1.4 + 3 + Math.min(6, h * 0.5);
      const dmg = this.stats.bite * (0.6 + Math.min(1.4, h * 0.12));
      let hits = 0;
      for (const c of g.ents.creatures) {
        if (!c.alive || c.pos.distanceTo(this.pos) > R + c.len * 0.4) continue;
        _d.copy(c.pos).sub(this.pos).normalize().multiplyScalar(10);
        g.damageCreature(c, dmg, { kb: _d, stun: 1.2, src: 'slam' });
        hits++;
      }
      g.fx.shock(new THREE.Vector3(this.pos.x, -1, this.pos.z), R, 0xbfefff, 0.5);
      g.hud.toast(hits ? `BREACH SLAM ×${hits}` : 'BREACH!', 'breach');
      g.run.breaches++;
    }
    this.vel.y = Math.max(this.vel.y, -impact * 0.3);
    this.dir.y = Math.max(this.dir.y, -0.6); this.dir.normalize();
  }

  // ------------------------------------------------------------ bite
  startBite() {
    const g = this.game, s = this.stats;
    const fr = this.buff.frenzy > 0 ? 0.6 : 1;
    this.cd.bite = s.biteCd * fr;
    this.biteT = 0;
    this.bitHit = false;
    const range = this.len * 1.2 + 3.2;
    // aim assist: locked target or best in cone
    let tgt = g.lockTarget && g.lockTarget.alive && g.lockTarget.pos.distanceTo(this.pos) < range + g.lockTarget.len * 0.5 ? g.lockTarget : null;
    if (!tgt) tgt = g.ents.nearestTarget(this.pos, this.dir, range, 1.05, null);
    this.biteTarget = tgt;
    let lungeDir = this.dir;
    if (tgt) {
      _d.copy(tgt.pos).sub(this.pos).normalize();
      turnToward(this.dir, _d, 1.2);
      lungeDir = this.dir;
    } else {
      // aim at schools / caches
      const pt = this.findBiteablePoint(range);
      if (pt) { _d.copy(pt).sub(this.pos).normalize(); turnToward(this.dir, _d, 1.0); }
    }
    const lunge = Math.min(14, 5 + s.speed * 0.6) * (this.latched ? 0 : 1);
    this.vel.addScaledVector(lungeDir, lunge);
    this.speed = Math.max(this.speed, s.speed * 0.9);
    g.audio.play('dash', { vol: 0.25 });
  }

  findBiteablePoint(range) {
    const g = this.game;
    let best = null, bd = range;
    for (const sc of g.ents.schools) {
      for (const f of sc.fish) if (f.alive) { const d = f.p.distanceTo(this.pos); if (d < bd && this.dir.angleTo(_c.copy(f.p).sub(this.pos)) < 1.0) { bd = d; best = f.p; } }
    }
    for (const c of g.ents.caches) if (!c.opened) { const d = c.pos.distanceTo(this.pos); if (d < bd + 1.5) { bd = d; best = c.pos; } }
    for (const c of g.ents.crystals) if (!c.broken) { const d = c.pos.distanceTo(this.pos); if (d < bd + 1.5) { bd = d; best = c.pos; } }
    return best;
  }

  updateBite(dt) {
    const g = this.game;
    this.biteT += dt;
    const t = this.biteT;
    // open fast, snap shut
    this.jaw = t < 0.09 ? (t / 0.09) * 0.62 : t < 0.15 ? 0.62 * (1 - (t - 0.09) / 0.06) : 0;
    if (!this.bitHit && t >= 0.12) {
      this.bitHit = true;
      this.resolveBite();
    }
    if (t > 0.22) { this.biteT = -1; this.jaw = 0; }
  }

  resolveBite() {
    const g = this.game, s = this.stats;
    const mouth = this.mouth.clone();
    const reach = this.len * 0.32 + 1.0;
    let hitSomething = false;
    // creature
    const tgt = this.biteTarget;
    const tryHit = (c) => {
      if (!c || !c.alive) return false;
      c.seg(_b, _c);
      const cp = closestOnSeg(_b, _c, mouth, _d);
      if (cp.distanceTo(mouth) > reach + c.len * 0.18) return false;
      this.biteCreature(c, cp.clone());
      return true;
    };
    if (tryHit(tgt)) hitSomething = true;
    else {
      for (const c of g.ents.creatures) { if (c !== tgt && tryHit(c)) { hitSomething = true; break; } }
    }
    // schools
    const max = 2 + Math.floor(this.len * 1.5);
    let eaten = 0;
    for (const sc of g.ents.schools) {
      const n = sc.eatNear(mouth, reach + 0.4, max - eaten);
      if (n) { eaten += n; g.eatSchoolFish(sc, n, mouth); }
    }
    if (eaten) { hitSomething = true; g.audio.play('gulp', { pitch: 1.2 }); }
    // caches & crystals
    for (const c of g.ents.caches) if (!c.opened && c.pos.distanceTo(mouth) < reach + 1.6) { g.openCache(c); hitSomething = true; }
    for (const c of g.ents.crystals) if (!c.broken && c.pos.distanceTo(mouth) < reach + 2.0) { g.hitCrystal(c); hitSomething = true; }
    if (!hitSomething) g.audio.play('miss');
  }

  biteCreature(c, at) {
    const g = this.game, s = this.stats;
    const crit = Math.random() < s.crit;
    let dmg = s.bite * (crit ? 2 : 1) * (1 + 0.04 * Math.min(this.combo, 15)) * (this.buff.frenzy > 0 ? 1.6 : 1);
    if (c.stun > 0 && c.boss) dmg *= 1.5;
    const swallow = !c.boss && (c.len < this.len * 0.45 || c.hp <= dmg) && c.len < this.len * 0.9;
    this.combo++; this.comboT = 2.2;
    g.run.bestCombo = Math.max(g.run.bestCombo, this.combo);
    if (swallow) {
      g.damageCreature(c, c.hp + 1, { src: 'bite', crit, at, swallow: true });
      g.audio.play('crunch', { pitch: 1.1 });
      g.hitstop(0.045);
      g.shake(0.18);
      return;
    }
    g.damageCreature(c, dmg, { src: 'bite', crit, at, kb: _d.copy(this.dir).multiplyScalar(c.boss ? 2 : 5) });
    if (s.slow > 0) c.slow = 3;
    g.audio.play('bite', { pitch: crit ? 0.8 : 1 });
    g.hitstop(crit ? 0.08 : 0.05);
    g.shake(crit ? 0.35 : 0.22);
    // latch on to things we can wrestle
    if (c.alive && !c.boss && !c.isJelly && c.len < this.len * 1.25) {
      this.latched = c; this.latchT = 0; this.thrashT = 0.15;
      c.state = 'recover'; c.st = 1.5;
    }
    if (s.lifesteal > 0) this.heal(dmg * s.lifesteal);
    if (this.buff.frenzy > 0) this.heal(dmg * 0.12);
    // chain lightning
    if (s.chain > 0 && Math.random() < s.chain) g.chainLightning(c, dmg * 0.6);
  }

  updateLatch(dt, holding) {
    const g = this.game, c = this.latched;
    if (!c || !c.alive) { this.latched = null; return; }
    this.latchT += dt;
    // hold the prey in our jaws
    const m = this.mouth;
    c.pos.lerp(m, 1 - Math.exp(-20 * dt));
    c.dir.copy(this.dir).cross(UP).normalize();
    c.stun = 0.2;
    this.jaw = 0.25;
    this.thrashT -= dt;
    if (this.thrashT <= 0) {
      this.thrashT = holding ? 0.2 : 0.38;
      const dmg = this.stats.bite * (holding ? 0.42 : 0.25) * (this.buff.frenzy > 0 ? 1.6 : 1);
      this.bend = (Math.random() < 0.5 ? -1 : 1) * 0.45;
      this.roll += (Math.random() - 0.5) * 0.6;
      g.damageCreature(c, dmg, { src: 'thrash', at: m.clone() });
      g.fx.blood(m, Math.max(0.6, c.len * 0.5), 8);
      g.shake(0.16);
      g.audio.play('crunch', { vol: 0.6, pitch: 0.9 + Math.random() * 0.3 });
      if (this.stats.lifesteal > 0) this.heal(dmg * this.stats.lifesteal);
    }
    if (this.latchT > (holding ? 1.6 : 0.9) || !c.alive) {
      if (c.alive) { c.kb.copy(this.dir).cross(UP).multiplyScalar(8 * (Math.random() < 0.5 ? -1 : 1)); c.stun = 0.6; }
      this.latched = null;
    }
  }

  // ------------------------------------------------------------ tail whip / parry
  tailWhip() {
    const g = this.game, s = this.stats;
    this.cd.whip = 2.0;
    this.whipT = 0;
    if (this.latched) { this.latched = null; }
    const R = this.len * 1.1 + 2.8;
    g.audio.play('whip');
    const back = _b.copy(this.pos).addScaledVector(this.dir, -this.len * 0.35);
    g.fx.shock(back, R, 0x8fe0ff, 0.35);
    g.fx.bubbles(back, 20, R * 0.5, Math.max(1, this.len * 0.5));
    let parried = false;
    for (const c of g.ents.creatures) {
      if (!c.alive) continue;
      const d = c.pos.distanceTo(this.pos) - c.len * 0.4;
      if (d > R) continue;
      const isParry = c.state === 'windup' || c.state === 'lunge' || c.state === 'charge';
      _d.copy(c.pos).sub(this.pos).normalize().multiplyScalar(isParry ? 14 : 9);
      let dmg = s.bite * s.whip * (isParry ? 2 : 1);
      g.damageCreature(c, dmg, { kb: _d, stun: isParry ? (c.boss ? 2.2 : 2.8) : 1.0, src: 'whip' });
      if (isParry) {
        parried = true;
        c.state = c.boss ? 'hunt' : 'recover'; c.st = 1.5;
        g.fx.sparks(c.pos, 0xffffff, 22, 9, 0.25 * Math.max(1, c.len * 0.4));
      }
    }
    if (parried) {
      g.audio.play('parry'); g.hud.toast('PARRY!', 'parry'); g.slowmo(0.35, 0.35); g.shake(0.4); g.run.parries++;
    }
  }

  dodge(want) {
    const g = this.game;
    this.cd.dodge = this.stats.dodgeCd;
    this.stamina -= 12;
    this.iframes = 0.38;
    _d.copy(want).normalize();
    this.vel.addScaledVector(_d, 16 + this.stats.speed * 0.9);
    turnToward(this.dir, _d, 0.9);
    this.roll += 2.2 * (Math.random() < 0.5 ? -1 : 1);
    if (this.latched) this.latched = null;
    g.fx.bubbles(this.pos, 24, this.len * 0.6, Math.max(1, this.len * 0.4));
    g.audio.play('dash');
  }

  sonar() {
    const g = this.game, s = this.stats;
    this.cd.sonar = 16;
    g.audio.play('sonar');
    g.fx.shock(this.pos.clone(), s.sonar, 0x60e8ff, 1.6);
    for (const c of g.ents.creatures) if (c.pos.distanceTo(this.pos) < s.sonar) c.marked = 12;
    for (const c of g.ents.caches) if (!c.opened && c.pos.distanceTo(this.pos) < s.sonar * 1.6) c.seen = true;
    for (const c of g.ents.crystals) if (!c.broken && c.pos.distanceTo(this.pos) < s.sonar * 1.6) c.seen = true;
    g.hud.sonarPing();
  }

  useAbility() {
    const g = this.game;
    const id = g.save.ability;
    if (!id || this.cd.ability > 0) { if (!id) g.hud.toast('No ability equipped: open Mutation packs in the den', 'hint'); return; }
    const A = ABILITIES[id];
    this.cd.ability = A.cd;
    const s = this.stats;
    if (id === 'thornshell') { this.buff.shell = 6; g.audio.play('shell'); g.fx.shock(this.pos, this.len * 1.2 + 2, 0xff7a45, 6, { grow: false, follow: this.pos, alpha: 0.35 }); }
    if (id === 'frenzy') { this.buff.frenzy = 8; g.audio.play('frenzy'); g.fx.blood(this.pos, this.len, 20); g.hud.toast('BLOOD FRENZY', 'frenzy'); }
    if (id === 'stormpulse') {
      const R = this.len * 2 + 10;
      g.audio.play('zap'); g.fx.shock(this.pos, R, 0x30d8ff, 0.5);
      for (const c of g.ents.creatures) if (c.alive && c.pos.distanceTo(this.pos) < R) { g.damageCreature(c, s.bite * 1.8, { stun: 2, src: 'storm' }); g.lightning(this.pos, c.pos); }
    }
    if (id === 'frostnova') {
      const R = this.len * 2 + 9;
      g.audio.play('freeze'); g.fx.shock(this.pos, R, 0xcff4ff, 0.6);
      g.fx.sparks(this.pos, 0xdff6ff, 60, R * 0.9, 0.3, 1);
      for (const c of g.ents.creatures) if (c.alive && c.pos.distanceTo(this.pos) < R) { c.freeze = c.boss ? 1.8 : 4; g.damageCreature(c, s.bite * 0.8, { src: 'frost' }); }
    }
  }

  // ------------------------------------------------------------ damage
  heal(v) { this.hp = Math.min(this.stats.maxHp, this.hp + v); }

  takeDamage(amount, src, dot = false) {
    const g = this.game, s = this.stats;
    if (!this.alive || g.inDen) return;
    if (this.iframes > 0 && !dot) { g.hud.toast('DODGED', 'dodge'); return; }
    let dmg = amount * (1 - s.dmgReduce) * (this.buff.shell > 0 ? 0.5 : 1);
    this.hp -= dmg;
    this.lastHurt = g.time;
    if (src && src.alive && src.pos) {
      this.hurtDir.copy(src.pos).sub(this.pos).normalize();
      const thorns = s.thorns + (this.buff.shell > 0 ? 1 : 0);
      if (thorns > 0) g.damageCreature(src, dmg * thorns, { src: 'thorns' });
      if (!dot) this.vel.addScaledVector(this.hurtDir, -6);
    }
    g.fx.blood(this.pos, Math.max(0.5, this.len * 0.45), dot ? 3 : 10);
    if (!dot) { g.audio.play('hurt'); g.shake(0.35); g.hud.hurt(Math.min(1, dmg / s.maxHp * 3)); }
    if (this.latched && !dot && Math.random() < 0.5) this.latched = null;
    if (this.hp <= 0) this.die(src ? (src.boss ? src.boss.name : src.sp.name) : 'unknown');
  }

  die(cause) {
    if (!this.alive) return;
    this.alive = false; this.deathT = 0; this.latched = null; this.cause = cause;
    this.game.fx.blood(this.pos, this.len * 1.5, 40);
    this.game.audio.play('death');
    this.game.onPlayerDeath(cause);
  }
  deathUpdate(dt) {
    this.deathT += dt;
    this.vel.multiplyScalar(Math.exp(-1.5 * dt));
    this.pos.addScaledVector(this.vel, dt);
    this.pos.y -= dt * 1.2;
    this.roll = damp(this.roll, Math.PI, 1.5, dt);
    this.speed = 0;
    this.syncMesh(dt);
    this.u.uAmp.value = 0.01;
  }
}
