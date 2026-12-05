// TIDEMAW - boot, game state, camera rig, rewards, render loop.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { loadAssets, A } from './assets.js';
import { TouchControls, isTouchDevice } from './touch.js';
import { World, heightAt, zoneAt, zoneWeights, DEN } from './world.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';
import { Input } from './input.js';
import { Entities, orient } from './entities.js';
import { Player } from './player.js';
import { HUD, fmt } from './hud.js';
import { Den } from './den.js';
import { loadSave, writeSave, computeStats, xpToNext, levelCap, stageIndex, applyOffline, tickColony } from './save.js';
import { ZONES, BOSSES, STAGES, LVK, RES_KEYS } from './config.js';
import { clamp, lerp, damp } from './noise.js';

const UP = new THREE.Vector3(0, 1, 0);

const FINAL_SHADER = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uUnder: { value: 1 }, uHurt: { value: 0 }, uLow: { value: 0 }, uAberr: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uTime, uUnder, uHurt, uLow, uAberr; uniform vec2 uRes; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv;
      if (uUnder > 0.5) uv += vec2(sin(uv.y * 16.0 + uTime * 1.3), cos(uv.x * 13.0 + uTime * 1.1)) * 0.0011;
      vec2 dc = uv - 0.5;
      float r2 = dot(dc, dc);
      float ab = (0.004 + uAberr * 0.02) * r2 * 2.0;
      vec3 c = vec3(texture2D(tDiffuse, uv + dc * ab).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - dc * ab).b);
      float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, 1.1 - uLow * 0.7);
      if (uUnder > 0.5) c *= vec3(0.8, 0.98, 1.06);
      float vig = smoothstep(0.9, 0.25, length(dc) * 1.2);
      c *= mix(uUnder > 0.5 ? 0.5 : 0.75, 1.0, vig);
      c = mix(c, vec3(0.45, 0.0, 0.02), clamp(uHurt, 0.0, 1.0) * (1.0 - vig) * 0.85);
      c += (hash(uv * uRes + fract(uTime) * 10.0) - 0.5) * 0.018;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

// Screen-space light shafts: radial blur of bright pixels toward the projected sun.
const RAYS_SHADER = {
  uniforms: { tDiffuse: { value: null }, uSun: { value: new THREE.Vector2(0.5, 1.2) }, uStr: { value: 0.0 }, uThr: { value: 0.55 }, uTint: { value: new THREE.Color(0.75, 0.95, 1.0) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uStr, uThr; uniform vec3 uTint; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
    void main(){
      vec3 base = texture2D(tDiffuse, vUv).rgb;
      if (uStr <= 0.001) { gl_FragColor = vec4(base, 1.0); return; }
      vec2 d = (vUv - uSun) * (1.0 / 40.0) * 0.9;
      vec2 uv = vUv - d * hash(vUv * 731.0);
      float decay = 1.0, acc = 0.0;
      vec3 sum = vec3(0.0);
      for (int i = 0; i < 40; i++) {
        uv -= d;
        vec3 c = texture2D(tDiffuse, uv).rgb;
        float l = max(dot(c, vec3(0.3, 0.55, 0.15)) - uThr, 0.0);
        sum += c * l * decay;
        decay *= 0.965;
      }
      sum /= 40.0;
      gl_FragColor = vec4(base + sum * uTint * uStr, 1.0);
    }`,
};

class Game {
  constructor() {
    this.canvas = document.getElementById('c');
    this.save = loadSave();
    this.offlineSec = applyOffline(this.save);
    this.isTouch = isTouchDevice();
    // phones start on Low (no shadows/bloom/MSAA) unless the player picked a setting
    this.quality = this.save.settings.qualityPicked ? this.save.settings.quality : this.isTouch ? 'low' : (this.save.settings.quality || 'high');
    const params = new URLSearchParams(location.search);
    if (params.get('q')) this.quality = params.get('q');
    this.params = params;

    const r = this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = this.quality !== 'low' && params.get('shadows') !== '0';
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    this.pxRatio = Math.min(devicePixelRatio, this.isTouch ? (this.quality === 'high' ? 2 : this.quality === 'med' ? 1.6 : 1.3) : this.quality === 'high' ? 1.5 : this.quality === 'med' ? 1.15 : 0.85);
    r.setPixelRatio(this.pxRatio);
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x1f86a8, 0.011);
    this.scene.background = new THREE.Color(0x1f86a8);
    this.camera = new THREE.PerspectiveCamera(68, 1, 0.1, 5000);
    this.scene.add(this.camera);

    const bar = document.querySelector('#loading .ld-fill'), pct = document.querySelector('#loading .ld-pct');
    loadAssets(r, (p) => { if (bar) bar.style.transform = `scaleX(${p})`; if (pct) pct.textContent = Math.round(p * 100) + '%'; })
      .then(() => this.init())
      .catch((e) => fail(e));
  }

  init() {
    const r = this.renderer, params = this.params;
    this.scene.environment = A.env;
    this.scene.environmentIntensity = 0.6;
    const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: this.quality === 'low' || params.get('msaa') === '0' ? 0 : 4 });
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (this.quality !== 'low') {
      this.bokeh = new BokehPass(this.scene, this.camera, { focus: 12, aperture: 0.004, maxblur: 0.008 });
      this.bokeh.enabled = false;
      this.composer.addPass(this.bokeh);
      this.rays = new ShaderPass(RAYS_SHADER);
      this.composer.addPass(this.rays);
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.55, 0.82); this.composer.addPass(this.bloom);
    }
    this.final = new ShaderPass(FINAL_SHADER);
    this.composer.addPass(this.final);
    this.composer.addPass(new OutputPass());

    this.world = new World(this.scene, this.quality);
    this.fx = new FX(this.scene, this.camera);
    this.audio = new Audio();
    this.audio.vol = this.save.settings.vol; this.audio.musicVol = this.save.settings.music;
    this.input = new Input(this.canvas);
    this.ents = new Entities(this);
    this.player = new Player(this);
    this.hud = new HUD(this);
    this.den = new Den(this);
    if (this.isTouch) {
      this.touch = new TouchControls(this);
      document.querySelector('#title .t-start').textContent = 'TAP TO DIVE';
      document.querySelector('#title .t-foot').innerHTML = 'Left thumb swim &nbsp; Right thumb look &nbsp; Buttons bite, whip, dodge, sonar';
    }
    this.refreshStats(false);
    this.player.resetForDive();

    this.cam = { yaw: Math.PI, pitch: -0.12, zoom: 1, pos: new THREE.Vector3(0, -10, -8), forward: new THREE.Vector3(0, 0, 1), right: new THREE.Vector3(-1, 0, 0), trauma: 0, look: new THREE.Vector3(), fov: 68 };
    this.time = 0; this.timeScale = 1; this.hitstopT = 0; this.slowT = 0; this.slowK = 1;
    this.mode = 'title';
    this.run = null;
    this.deathKeep = 0.7;
    this.bankHold = 0;
    this.activeBoss = null; this.lockTarget = null; this.focusTarget = null;
    this.inDen = false;
    this.denOrbit = 0;

    addEventListener('resize', () => this.resize());
    this.resize();
    this.setupMenus();
    const ld = document.getElementById('loading'); ld.classList.add('done'); setTimeout(() => { ld.style.display = 'none'; }, 900);
    this.hud.show(false);
    this.last = performance.now();
    window.__game = this;
    if (params.get('mode') === 'dive') this.startDive();
    else if (params.get('mode') === 'den') this.enterDen();
    else this.showTitle();
    requestAnimationFrame((t) => this.frame(t));
    setInterval(() => { if (this.mode !== 'dive') writeSave(this.save); }, 15000);
    addEventListener('beforeunload', () => writeSave(this.save));
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.final.uniforms.uRes.value.set(w, h);
    this.fx.setFog(this.scene.fog.color, this.scene.fog.density, this.pxRatio * h / 900);
  }

  refreshStats(keep = true) {
    this.stats = computeStats(this.save);
    this.player.setStats(this.stats, keep);
  }

  // ---------------------------------------------------------------- menus
  setupMenus() {
    const title = document.getElementById('title');
    title.addEventListener('click', () => {
      if (this.mode !== 'title') return;
      this.audio.init(); this.audio.setVolume(this.save.settings.vol, this.save.settings.music);
      title.classList.add('out');
      setTimeout(() => { title.style.display = 'none'; }, 600);
      if (this.save.stats.dives === 0) this.startDive(); else this.enterDen();
    });
    const pause = document.getElementById('pause');
    pause.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      this.audio.play('click');
      if (b.dataset.a === 'resume') this.setPaused(false);
      if (b.dataset.a === 'abandon') { this.setPaused(false); this.endDive(true, 'abandoned dive'); }
    });
    pause.addEventListener('input', (e) => {
      const t = e.target, s = this.save.settings;
      if (t.name === 'sens') s.sens = +t.value;
      if (t.name === 'vol') s.vol = +t.value;
      if (t.name === 'music') s.music = +t.value;
      if (t.name === 'invert') s.invertY = t.checked;
      if (t.name === 'shake') s.shake = +t.value;
      if (t.name === 'quality') { s.quality = t.value; s.qualityPicked = true; document.getElementById('p-qnote').textContent = 'Applies after reload'; }
      this.audio.setVolume(s.vol, s.music);
      writeSave(this.save);
    });
    addEventListener('keydown', (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (this.mode === 'dive') this.setPaused(true);
        else if (this.mode === 'pause') this.setPaused(false);
      }
      if (e.code === 'Space' && this.mode === 'den' && document.getElementById('pack').style.display !== 'flex') { e.preventDefault(); this.startDive(); }
    });
    document.addEventListener('pointerlockchange', () => {
      if (!this.isTouch && !document.pointerLockElement && this.mode === 'dive' && this.player.alive) this.setPaused(true);
    });
  }

  setPaused(p) {
    const el = document.getElementById('pause');
    if (p) {
      this.mode = 'pause'; this.input.exitLock();
      const s = this.save.settings;
      el.style.display = 'flex';
      el.querySelector('[name=sens]').value = s.sens; el.querySelector('[name=vol]').value = s.vol;
      el.querySelector('[name=music]').value = s.music; el.querySelector('[name=invert]').checked = s.invertY;
      el.querySelector('[name=quality]').value = this.quality; el.querySelector('[name=shake]').value = s.shake;
    } else {
      el.style.display = 'none'; this.mode = 'dive'; this.input.requestLock();
    }
  }

  showTitle() {
    this.mode = 'title';
    document.getElementById('title').style.display = 'flex';
    this.player.pos.set(30, -9, -40); this.player.dir.set(0.3, 0, 1).normalize();
  }

  // ---------------------------------------------------------------- dive flow
  startDive() {
    if (this.mode === 'dive') return;
    this.den.show(false);
    document.getElementById('results').style.display = 'none';
    this.refreshStats(false);
    this.ents.resetDive();
    this.player.resetForDive();
    this.run = { res: { protein: 0, fat: 0, mineral: 0, mutagen: 0 }, kills: 0, fish: 0, bestCombo: 0, parries: 0, breaches: 0, caches: 0, time: 0, startLevel: this.save.level, bossesKilled: [], leftDen: false, cause: '' };
    this.save.stats.dives++;
    this.mode = 'dive';
    this.hud.show(true);
    this.hud.lastZone = null;
    this.cam.yaw = Math.atan2(this.player.dir.x, this.player.dir.z); this.cam.pitch = -0.15;
    this.cam.pos.copy(this.player.pos).addScaledVector(this.player.dir, -5);
    this.input.wantLock = !this.isTouch; this.input.dragLook = true;
    if (!this.isTouch) this.input.requestLock();
    this.lockTarget = null; this.activeBoss = null;
    const z = this.save.stats.dives;
    if (z === 1) {
      this.hud.banner('TIDEMAW', 'You are small. The ocean is not. Eat, grow and survive.', 'intro');
      const T = this.isTouch;
      this.hud.hint(T ? 'Left thumb: swim · Right thumb: look · Arrows: rise / dive' : '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> swim · <kbd>Mouse</kbd> look · <kbd>Space</kbd>/<kbd>C</kbd> rise / dive', 7);
      this.hud.hint((T ? '<b>BITE</b>' : '<kbd>LMB</kbd> bite') + '. Swallow small fish whole and collect the glowing <b>resources</b>', 7);
      this.hud.hint((T ? '<b>BURST</b> · <b>DODGE</b>' : '<kbd>Shift</kbd> burst · <kbd>Q</kbd> dodge') + ' · Race up through the surface to <b>breach</b>', 7);
      this.hud.hint('Hunger always drains. Keep eating! Barracuda will hunt you, so pick your fights', 7);
      this.hud.hint((T ? '<b>TAIL</b>' : '<kbd>RMB</kbd>') + ' tail whip. Whip an attacker mid-lunge to <b>PARRY</b> it', 7);
      this.hud.hint((T ? '<b>SONAR</b>' : '<kbd>F</kbd> sonar') + ' reveals <b>sunken caches</b>. Come back to the glowing den to bank your haul', 8);
    } else {
      this.hud.hint('Banking: return to the den <b>⌂</b> and hold ' + (this.isTouch ? '<b>BANK</b>' : '<kbd>X</kbd>') + '. Dying keeps only 70% of the haul', 6);
    }
  }

  endDive(died, cause) {
    if (!this.run) return;
    const keep = died ? this.deathKeep : 1;
    const banked = {};
    for (const k of RES_KEYS) { banked[k] = Math.floor(this.run.res[k] * keep); this.save.res[k] += banked[k]; }
    this.run.cause = cause;
    if (died) this.save.stats.deaths++;
    this.save.stats.bestCombo = Math.max(this.save.stats.bestCombo, this.run.bestCombo);
    tickColony(this.save, 0);
    writeSave(this.save);
    this.mode = 'results';
    this.input.wantLock = false; this.input.exitLock();
    this.hud.show(false);
    this.den.showResults(this.run, died, banked);
    this.run.done = true;
  }

  enterDen() {
    this.mode = 'den';
    this.hud.show(false);
    this.input.wantLock = false; this.input.exitLock(); this.input.dragLook = true;
    this.ents.resetDive();
    this.refreshStats(false);
    this.player.alive = true; this.player.mesh.visible = true;
    this.player.pos.set(0, this.world.denY + 3 + this.player.len * 0.7, 0);
    this.cam.yaw = 2.5; this.cam.pitch = -0.14; this.denOrbit = 0;
    this.den.show(true);
    this.audio.intensity = 0; this.audio.boss = 0;
  }

  onPlayerDeath(cause) {
    this.hud.banner('DEVOURED', 'by ' + cause, 'death');
    this.slowmo(1.2, 0.3);
    setTimeout(() => { if (this.mode === 'dive' || this.mode === 'pause') this.endDive(true, cause); }, 2600);
  }

  // ---------------------------------------------------------------- feedback helpers
  shake(a) { this.cam.trauma = Math.min(1, this.cam.trauma + a * (this.save.settings.shake ?? 1)); }
  hitstop(t) { this.hitstopT = Math.max(this.hitstopT, t); }
  slowmo(t, k) { this.slowT = t; this.slowK = k; }

  // ---------------------------------------------------------------- rewards
  addXp(x) {
    const s = this.save;
    s.xp += x * this.stats.xpMul;
    const cap = levelCap(s);
    let leveled = false;
    while (s.level < cap && s.xp >= xpToNext(s.level)) { s.xp -= xpToNext(s.level); s.level++; leveled = true; }
    if (s.level >= cap) s.xp = Math.min(s.xp, xpToNext(s.level));
    if (leveled) {
      const old = this.stats;
      this.refreshStats(true);
      this.player.heal(this.stats.maxHp * 0.35);
      this.player.hunger = Math.min(this.stats.hungerMax, this.player.hunger + 25);
      this.hud.banner('GROWTH · LEVEL ' + s.level, `Health ${fmt(old.maxHp)} → ${fmt(this.stats.maxHp)}   Bite ${fmt(old.bite)} → ${fmt(this.stats.bite)}   Length ${old.len.toFixed(2)} → ${this.stats.len.toFixed(2)} m`, 'level');
      this.audio.play('levelup');
      this.fx.shock(this.player.pos, this.player.len * 3 + 3, 0x9ff0ff, 0.8);
      this.fx.sparks(this.player.pos, 0xbff6ff, 40, 6 + this.player.len * 2, 0.25 * Math.max(1, this.player.len * 0.5), 1);
      this.player.growPulse = 1;
      if (s.level >= cap) {
        const nb = BOSSES.find((b) => !s.bosses[b.id]);
        if (nb) setTimeout(() => this.hud.banner('EVOLUTION LOCKED', `Defeat ${nb.name} to grow beyond level ${cap}`, 'danger'), 3300);
      }
    }
  }

  dropRewards(c, swallow) {
    const sp = c.sp, s = this.stats;
    const lvlK = Math.pow(1.15, c.lvl - 1) * s.resMul;
    const sizeK = Math.pow(c.len / sp.len, 0.8);
    const bossK = c.boss ? 25 : 1;
    const food = sp.food * Math.sqrt(sizeK) * (c.boss ? 4 : 1);
    const at = c.pos.clone();
    const loot = [];
    for (const [k, base] of Object.entries(sp.drops)) {
      let amt = base * lvlK * sizeK * bossK;
      if (k === 'mutagen' && !c.boss) amt = Math.random() < base ? Math.max(1, Math.pow(1.08, c.lvl - 1)) * s.resMul : 0;
      if (amt > 0) loot.push([k, amt]);
    }
    if (c.boss) loot.push(['mutagen', (8 + c.lvl * 0.6) * s.resMul]);
    if (swallow) {
      for (const [k, a] of loot) this.run.res[k] += a;
      this.feed(food);
      this.fx.text(at, 'DEVOURED', 'devour', 0.8);
      return;
    }
    const nProt = loot.filter(([k]) => k === 'protein').length || loot.length;
    for (const [k, amt] of loot) {
      const n = clamp(Math.round(Math.sqrt(amt) * 1.2), 1, c.boss ? 30 : 9);
      const isFood = k === 'protein' || nProt === loot.length;
      for (let i = 0; i < n; i++) this.ents.orbs.spawn(at, k, amt / n, isFood ? food / (n * (nProt || 1)) : 0, c.len);
    }
  }

  feed(food) {
    const P = this.player, s = this.stats;
    P.hunger = Math.min(s.hungerMax, P.hunger + food * 1.5);
    P.heal(s.maxHp * s.foodHeal * food / 8);
  }

  onCreatureKilled(c, from) {
    const r = this.run; if (!r) return;
    r.kills++; this.save.stats.kills++;
    const xp = c.sp.xp * Math.pow(1.22, c.lvl - 1) * Math.pow(c.len / c.sp.len, 0.6) * (c.boss ? 30 : 1);
    this.addXp(xp);
    const swallow = from && from.swallow;
    this.dropRewards(c, swallow);
    this.fx.blood(c.pos, Math.max(0.6, c.len * 0.7), swallow ? 10 : 26);
    if (this.lockTarget === c) this.lockTarget = null;
    if (c.boss) {
      const b = c.boss;
      r.bossesKilled.push(b.id);
      const first = !this.save.bosses[b.id];
      this.save.bosses[b.id] = true;
      this.activeBoss = null;
      this.slowmo(1.5, 0.25); this.shake(1);
      this.audio.play('legend');
      if (first) {
        const st = STAGES[stageIndex(this.save)];
        this.hud.banner('APEX DEFEATED · ' + b.name, `You may now evolve: ${st.name.toUpperCase()} (level cap ${st.cap})`, 'boss');
        this.refreshStats(true);
        this.addXp(0);
      } else this.hud.banner('APEX DEFEATED', b.name, 'boss');
      writeSave(this.save);
    }
  }

  eatSchoolFish(sc, n, at) {
    const sp = sc.sp, s = this.stats;
    const lvlK = Math.pow(1.15, sc.lvl - 1) * s.resMul;
    this.run.res.protein += sp.drops.protein * lvlK * n;
    this.run.fish += n; this.run.kills += n; this.save.stats.kills += n;
    this.feed(sp.food * n);
    this.addXp(sp.xp * Math.pow(1.22, sc.lvl - 1) * n);
    this.fx.text(at, '+' + n + ' FISH', 'fish', 0.7);
    this.player.combo += n; this.player.comboT = 2.2;
    this.run.bestCombo = Math.max(this.run.bestCombo, this.player.combo);
  }

  collectOrb(o, chain) {
    this.run.res[o.res] += o.amt;
    if (o.food) this.feed(o.food);
    this.audio.play('pickup', { pitch: Math.min(2.2, 1 + chain * 0.06) });
  }

  damageCreature(c, dmg, opts = {}) {
    if (!c.alive) return;
    const at = opts.at || c.pos;
    if (opts.stun) c.stun = Math.max(c.stun, opts.stun);
    if (c.boss) this.activeBoss = c;
    const swallow = !!opts.swallow;
    c.hurt(dmg, { swallow }, { kb: opts.kb });
    if (!swallow) {
      this.fx.blood(at, Math.max(0.5, Math.min(c.len, this.player.len * 1.5) * 0.45), opts.src === 'thrash' ? 5 : 12);
      this.fx.text(at, fmt(Math.max(1, dmg)), opts.crit ? 'crit' : opts.src === 'thorns' ? 'thorns' : opts.src === 'storm' ? 'storm' : '', opts.crit ? 1.1 : 0.8);
      if (opts.crit) { this.audio.play('crit'); this.fx.sparks(at, 0xffb02e, 12, 5, 0.2); }
    }
  }

  chainLightning(src, dmg) {
    let n = 0;
    for (const c of this.ents.creatures) {
      if (n >= 2 || c === src || !c.alive || c.pos.distanceTo(src.pos) > 12) continue;
      this.lightning(src.pos, c.pos);
      this.damageCreature(c, dmg, { stun: 0.6, src: 'storm' });
      n++;
    }
    if (n) this.audio.play('zap');
  }
  lightning(a, b) {
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const p = a.clone().lerp(b, i / steps).add(new THREE.Vector3().randomDirection().multiplyScalar(i && i < steps ? 0.6 : 0));
      this.fx.sparks(p, 0x7ff0ff, 2, 1.5, 0.35, 0.3);
    }
  }

  openCache(c) {
    c.opened = true;
    const s = this.stats, lvl = c.lvl;
    const k = Math.pow(1.15, lvl - 1) * s.resMul * (1 + s.cachePct);
    const loot = [['mineral', 6 * k], ['protein', 8 * k], ['fat', 3 * k]];
    if (Math.random() < 0.6) loot.push(['mutagen', (1 + Math.random() * 2) * Math.pow(1.08, lvl - 1) * s.resMul * (1 + s.cachePct)]);
    for (const [r, amt] of loot) { const n = clamp(Math.round(Math.sqrt(amt)), 2, 8); for (let i = 0; i < n; i++) this.ents.orbs.spawn(c.pos, r, amt / n, 0, 1.5); }
    this.audio.play('chest');
    this.fx.sparks(c.pos, 0xffd36a, 30, 6, 0.3, 1);
    this.fx.sand(c.pos, 1.5);
    this.hud.toast('SUNKEN CACHE', 'cache');
    this.run.caches++;
    this.shake(0.2);
  }
  hitCrystal(c) {
    c.hp--;
    this.audio.play('crit');
    this.fx.sparks(c.pos, 0xc77dff, 16, 5, 0.25, 0.7);
    this.shake(0.15);
    if (c.hp <= 0) {
      c.broken = true; c.mesh.visible = false;
      const amt = (3 + c.lvl * 0.12) * Math.pow(1.06, c.lvl - 1) * this.stats.resMul;
      const n = clamp(Math.round(amt), 3, 10);
      for (let i = 0; i < n; i++) this.ents.orbs.spawn(c.pos, 'mutagen', amt / n, 0, 1.5);
      this.hud.toast('MUTAGEN CRYSTAL', 'crys');
    }
  }

  // ---------------------------------------------------------------- camera
  updateCamera(dt, follow = true) {
    const c = this.cam, inp = this.input, P = this.player, s = this.save.settings;
    if (this.mode === 'dive' || this.mode === 'den') {
      const k = 0.0022 * s.sens;
      c.yaw -= inp.mdx * k;
      c.pitch -= inp.mdy * k * (s.invertY ? -1 : 1);
      c.yaw += ((inp.key('ArrowLeft') ? 1 : 0) - (inp.key('ArrowRight') ? 1 : 0)) * 2.2 * dt;
      c.pitch += ((inp.key('ArrowUp') && this.mode === 'den' ? 1 : 0)) * 0;
      c.zoom = clamp(c.zoom + inp.wheel * 0.08, 0.55, 1.8);
    }
    // lock-on steering
    if (this.lockTarget && this.lockTarget.alive && this.mode === 'dive') {
      const d = this.lockTarget.pos.clone().sub(P.pos);
      const ty = Math.atan2(d.x, d.z), tp = Math.atan2(d.y, Math.hypot(d.x, d.z));
      let dy = ty - c.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
      c.yaw += dy * (1 - Math.exp(-6 * dt)); c.pitch = damp(c.pitch, tp * 0.7 - 0.1, 5, dt);
    }
    c.pitch = clamp(c.pitch, -1.25, 1.05);
    c.forward.set(Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), Math.cos(c.yaw) * Math.cos(c.pitch));
    c.right.crossVectors(c.forward, UP).normalize();
    const L = P.len;
    const target = P.pos.clone().addScaledVector(UP, L * 0.35 + 0.3);
    const dist = (L * 3.3 + 1.4) * c.zoom;
    const want = target.clone().addScaledVector(c.forward, -dist).addScaledVector(UP, L * 0.25);
    const fl = heightAt(want.x, want.z) + 0.8;
    if (want.y < fl) want.y = fl;
    if (P.pos.y < 0 && !P.airborne) want.y = Math.min(want.y, -0.4); else if (want.y > -0.4 && want.y < 0.4) want.y = 0.4;
    c.pos.lerp(want, 1 - Math.exp(-(follow ? 12 : 3) * dt));
    this.camera.position.copy(c.pos);
    c.look.copy(target).addScaledVector(c.forward, L * 1.5);
    this.camera.lookAt(c.look);
    // shake
    c.trauma = Math.max(0, c.trauma - dt * 1.6);
    const sh = c.trauma * c.trauma;
    if (sh > 0) {
      const t = this.time * 40;
      this.camera.rotateX(Math.sin(t * 1.1) * 0.03 * sh); this.camera.rotateY(Math.sin(t * 0.9 + 1) * 0.03 * sh); this.camera.rotateZ(Math.sin(t * 1.3 + 2) * 0.04 * sh);
    }
    const fov = 66 + (P.boosting ? 9 : 0) + (P.buff.frenzy > 0 ? 4 : 0) + Math.min(6, P.len * 0.15);
    c.fov = damp(c.fov, fov, 4, dt);
    this.camera.fov = c.fov; this.camera.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------- loop
  frame(now) {
    requestAnimationFrame((t) => this.frame(t));
    this.frameNo = (this.frameNo || 0) + 1;
    let rdt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    // time scale: hitstop & slowmo
    let ts = 1;
    if (this.hitstopT > 0) { this.hitstopT -= rdt; ts = 0.05; }
    if (this.slowT > 0) { this.slowT -= rdt; ts = Math.min(ts, this.slowK); }
    const dt = rdt * ts;
    if (this.mode !== 'pause') this.time += dt;
    tickColony(this.save, rdt);
    const P = this.player;

    if (this.mode === 'dive') {
      this.run.time += dt;
      // lock-on
      if (this.input.hit('Tab') || this.input.mPressed[1]) {
        if (this.lockTarget) this.lockTarget = null;
        else this.lockTarget = this.ents.nearestTarget(P.pos, this.cam.forward, 60, 0.8, null);
      }
      if (this.lockTarget && (!this.lockTarget.alive || this.lockTarget.pos.distanceTo(P.pos) > 80)) this.lockTarget = null;
      this.focusTarget = this.ents.nearestTarget(P.pos, this.cam.forward, 30 + P.len * 2, 0.45, null);
      // den state
      const dd = Math.hypot(P.pos.x - DEN.x, P.pos.z - DEN.z);
      this.inDen = dd < 20 && P.pos.y < this.world.denY + 18;
      if (!this.inDen && dd > 30) this.run.leftDen = true;
      if (this.inDen && this.run.leftDen && this.input.key('KeyX')) { this.bankHold += rdt; if (this.bankHold >= 1) { this.bankHold = 0; this.endDive(false, ''); } }
      else this.bankHold = 0;
      const zid = zoneAt(P.pos.x, P.pos.z);
      this.currentZone = zid; this.zoneHunger = ZONES[zid].hunger;
      P.update(dt, this.input, this.cam);
      this.ents.update(dt, P);
      // music intensity
      let threat = 0;
      for (const c of this.ents.creatures) if (c.alive && c.aggro && c.isHostile() && c.pos.distanceTo(P.pos) < 50) threat++;
      this.audio.intensity = damp(this.audio.intensity, Math.min(1, threat * 0.35), 1.5, rdt);
      this.audio.boss = damp(this.audio.boss, this.activeBoss && this.activeBoss.alive && this.activeBoss.pos.distanceTo(P.pos) < 120 ? 1 : 0, 1, rdt);
      if (this.activeBoss && !this.activeBoss.alive) this.activeBoss = null;
      for (const b of Object.values(this.ents.bosses)) if (b.alive && b.pos.distanceTo(P.pos) < 70) this.activeBoss = b;
      this.updateCamera(dt);
      this.hud.update(rdt);
    } else if (this.mode === 'den' || this.mode === 'results') {
      // hero shot: the shark hangs in the open middle of the den on a lazy figure-eight,
      // the camera holds a 3/4 view at a distance scaled to its size
      this.denOrbit += rdt * 0.35;
      const a = this.denOrbit, L = P.len;
      const base = new THREE.Vector3(0, this.world.denY + 3 + L * 0.7, 0);
      const want = base.clone().add(new THREE.Vector3(Math.sin(a) * L * 0.9, Math.sin(a * 1.3) * L * 0.15, Math.sin(a * 2) * L * 0.35));
      const vel = new THREE.Vector3(Math.cos(a) * 0.9, Math.cos(a * 1.3) * 0.2, Math.cos(a * 2) * 0.7).normalize();
      P.dir.lerp(vel, 1 - Math.exp(-2.5 * rdt)).normalize();
      P.pos.lerp(want, 1 - Math.exp(-2 * rdt));
      P.speed = P.stats.speed * 0.35; P.bend = -0.08 * Math.cos(a); P.roll = -0.2 * Math.cos(a);
      P.syncMesh(rdt);
      if (this.input.mouse[0] && this.mode === 'den') { this.cam.yaw -= this.input.mdx * 0.005; this.cam.pitch -= this.input.mdy * 0.004; }
      else this.cam.yaw += rdt * 0.04;
      this.cam.pitch = clamp(this.cam.pitch, -0.5, 0.45);
      const cd = 2.2 + L * 3.4;
      this.cam.forward.set(Math.sin(this.cam.yaw) * Math.cos(this.cam.pitch), Math.sin(this.cam.pitch), Math.cos(this.cam.yaw) * Math.cos(this.cam.pitch));
      const center = base;
      this.cam.pos.copy(center).addScaledVector(this.cam.forward, -cd);
      this.cam.pos.y = Math.max(this.cam.pos.y, heightAt(this.cam.pos.x, this.cam.pos.z) + 0.8);
      this.world.colliders.resolve(this.cam.pos, 0.8);
      this.camera.position.copy(this.cam.pos);
      this.camera.lookAt(center);
      this.camera.fov = 42;
      this.focusDist = this.camera.position.distanceTo(P.pos);
      if (this.mode === 'den' && Math.random() < rdt * 2) this.den.renderLeftLight?.();
    } else if (this.mode === 'title') {
      // cinematic drift past the reef
      const t = this.time * 0.05;
      P.pos.set(Math.sin(t) * 60, -9 + Math.sin(t * 3) * 2, Math.cos(t) * 60);
      P.dir.set(Math.cos(t), Math.cos(t * 3) * 0.1, -Math.sin(t)).normalize();
      P.speed = P.stats.speed; P.bend = 0.05;
      P.syncMesh(rdt);
      this.camera.position.copy(P.pos).addScaledVector(P.dir, 3.5).add(new THREE.Vector3(Math.sin(t * 2) * 3 - 2.5, 0.6, 2.5));
      this.camera.lookAt(P.pos.clone().addScaledVector(P.dir, -0.3));
      this.camera.fov = 50;
      this.focusDist = this.camera.position.distanceTo(P.pos);
    }
    // menus frame the hero shark off-centre so the UI panel sits beside it
    const offX = this.mode === 'den' ? -0.16 : this.mode === 'title' ? 0.0 : 0;
    if (offX) this.camera.setViewOffset(innerWidth, innerHeight, offX * innerWidth, 0, innerWidth, innerHeight); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    if (P.growPulse > 0) { P.growPulse -= rdt * 1.5; P.mesh.scale.setScalar(P.len * (1 + Math.sin(P.growPulse * Math.PI) * 0.12)); }

    // environment
    this.world.shadowFocus.copy(P.pos);
    this.world.shadowSpan = Math.round(clamp(28 + P.len * 7, 36, 150) / 4) * 4;
    this.world.update(rdt, this.time, this.camera, this.scene);
    const under = this.camera.position.y < 0;
    const depthK = clamp(-this.camera.position.y / 110, 0, 1);
    this.scene.environmentIntensity = under ? lerp(0.5, 0.1, depthK) : 1.0;
    if (this.bokeh) {
      const menu = this.mode === 'den' || this.mode === 'results' || this.mode === 'title';
      this.bokeh.enabled = menu;
      if (menu) { const u = this.bokeh.uniforms; u.focus.value = this.focusDist || 12; u.aperture.value = 0.0035 / Math.max(1, (this.focusDist || 12) / 12); u.maxblur.value = 0.007; }
    }
    if (this.rays) {
      const sp = this._sunP || (this._sunP = new THREE.Vector3());
      sp.copy(this.camera.position).addScaledVector(this.world.lightDir, 1000).project(this.camera);
      const facing = this._camF || (this._camF = new THREE.Vector3());
      this.camera.getWorldDirection(facing);
      const vis = clamp(facing.dot(this.world.lightDir) * 1.5 + 0.9, 0, 1);
      const ru = this.rays.uniforms;
      ru.uSun.value.set(sp.x * 0.5 + 0.5, clamp(sp.y * 0.5 + 0.5, -1, 2.2));
      ru.uStr.value = (under ? lerp(1.5, 0.0, clamp(depthK * 1.3, 0, 1)) * (1 - zoneWeights(this.camera.position.x, this.camera.position.z).abyss) : 0.45) * vis;
      ru.uThr.value = under ? 0.32 : 0.75;
      ru.uTint.value.setRGB(under ? 0.7 : 1.0, under ? 0.95 : 0.95, under ? 1.0 : 0.85);
    }
    this.audio.setUnderwater(under);
    if (this.audio.ctx) this.audio.schedule();
    this.fx.setFog(this.scene.fog.color, this.scene.fog.density, this.pxRatio * innerHeight / 900);
    if (this.mode !== 'pause') this.fx.update(dt);
    const fu = this.final.uniforms;
    fu.uTime.value = this.time; fu.uUnder.value = under ? 1 : 0;
    fu.uHurt.value = this.mode === 'dive' ? Math.max(this.hud.hurtV * 0.8, P.hp / P.stats.maxHp < 0.3 ? 0.35 : 0) : 0;
    fu.uLow.value = this.mode === 'dive' ? clamp(1 - P.hp / P.stats.maxHp / 0.35, 0, 1) : 0;
    fu.uAberr.value = this.hud.hurtV + (P.boosting ? 0.3 : 0);
    if (this.bloom) this.bloom.strength = under ? 0.55 : 0.35;
    this.composer.render(rdt);
    if (this.touch) this.touch.update();
    this.input.endFrame();
  }
}

function fail(e) {
  console.error(e);
  document.getElementById('loading').innerHTML = '<div class="ld-err"><b>TIDEMAW failed to start</b><br>' + String(e && e.message || e) + '<br><small>WebGL 2 is required, and the game must be served over http (not opened as a file).</small></div>';
}
window.addEventListener('DOMContentLoaded', () => {
  try { new Game(); } catch (e) { fail(e); }
});
