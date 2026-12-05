// In-dive HUD (DOM overlay).
import * as THREE from 'three';
import { RES, RES_KEYS, STAGES, BOSSES, ZONES, ABILITIES, FAMILIES } from './config.js';
import { zoneAt, DEN } from './world.js';
import { xpToNext, levelCap, stageIndex } from './save.js';

export const fmt = (n) => {
  n = Math.floor(n);
  if (n < 1000) return '' + n;
  if (n < 1e6) return (n / 1e3).toFixed(n < 1e4 ? 1 : 0) + 'K';
  if (n < 1e9) return (n / 1e6).toFixed(n < 1e7 ? 2 : 1) + 'M';
  return (n / 1e9).toFixed(2) + 'B';
};
const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

export class HUD {
  constructor(game) {
    this.game = game;
    this.root = $('hud');
    this.root.innerHTML = `
      <div class="pl-panel">
        <div class="badge" id="h-badge"><span id="h-lvl">1</span><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" class="xp-bg"/><circle cx="20" cy="20" r="18" class="xp-fg" id="h-xpring"/></svg></div>
        <div class="pl-info">
          <div class="pl-name"><b>TIDEMAW</b> <span id="h-stage">PUP</span><span id="h-cap"></span></div>
          <div class="bar hp"><i id="h-hp"></i><em id="h-hpghost"></em><span id="h-hpt"></span></div>
          <div class="bar hunger"><i id="h-hun"></i><span id="h-hunt"></span></div>
          <div class="bar stam"><i id="h-sta"></i></div>
        </div>
      </div>
      <div class="compass"><div class="c-strip" id="h-strip"></div><div class="c-center"></div>
        <div class="zone-line"><span id="h-zone">Sunlit Shallows</span><span class="dot">•</span><span id="h-depth">-12 m</span><span class="dot">•</span><span id="h-zlv">Lv 1-9</span></div></div>
      <div class="bossbar" id="h-boss"><div class="b-name" id="h-bname"></div><div class="b-title" id="h-btitle"></div><div class="b-bar"><i id="h-bhp"></i><em id="h-bghost"></em></div></div>
      <div class="res-panel" id="h-res"></div>
      <div class="abilities" id="h-ab"></div>
      <div class="combo" id="h-combo"><b id="h-cnum">0</b><span>CHAIN</span></div>
      <div class="target" id="h-target"><div class="t-top"><span class="t-lv" id="h-tlv"></span><span class="t-name" id="h-tname"></span></div><div class="t-bar"><i id="h-thp"></i></div><div class="t-state" id="h-tstate"></div></div>
      <div class="banner" id="h-banner"><div class="b1" id="h-b1"></div><div class="b2" id="h-b2"></div></div>
      <div class="toasts" id="h-toasts"></div>
      <div class="hint" id="h-hint"></div>
      <div class="prompt" id="h-prompt"></div>
      <div class="reticle" id="h-ret"></div>
      <div class="markers" id="h-markers"></div>
      <div class="threats" id="h-threats"></div>
      <div class="v-hurt" id="h-vhurt"></div>
      <div class="v-low" id="h-vlow"></div>
      <div class="v-ink" id="h-vink"></div>
      <div class="v-starve" id="h-vstarve"></div>`;
    this.els = {};
    for (const id of ['hp', 'hpghost', 'hpt', 'hun', 'hunt', 'sta', 'lvl', 'xpring', 'stage', 'cap', 'zone', 'depth', 'zlv', 'strip', 'boss', 'bname', 'btitle', 'bhp', 'bghost', 'res', 'ab', 'combo', 'cnum', 'target', 'tlv', 'tname', 'thp', 'tstate', 'banner', 'b1', 'b2', 'toasts', 'hint', 'prompt', 'ret', 'markers', 'threats', 'vhurt', 'vlow', 'vink', 'vstarve', 'badge'])
      this.els[id] = $('h-' + id);
    // resource rows
    this.resEls = {};
    for (const k of RES_KEYS) {
      const r = el('div', 'res-row', `<i class="gem ${k}"></i><b>0</b><span class="gain"></span>`);
      this.els.res.appendChild(r);
      this.resEls[k] = { row: r, val: r.querySelector('b'), gain: r.querySelector('.gain'), shown: 0 };
    }
    // ability slots
    const slots = [['bite', 'BITE', 'LMB'], ['whip', 'TAIL', 'RMB'], ['dodge', 'DODGE', 'Q'], ['sonar', 'SONAR', 'F'], ['ability', 'ABILITY', 'R']];
    this.abEls = {};
    for (const [id, name, key] of slots) {
      const s = el('div', 'ab', `<div class="ab-ring"><div class="ab-ico ico-${id}"></div><div class="ab-cd"></div></div><div class="ab-key">${key}</div><div class="ab-name">${name}</div>`);
      this.els.ab.appendChild(s);
      this.abEls[id] = { el: s, cd: s.querySelector('.ab-cd'), name: s.querySelector('.ab-name') };
    }
    // compass ticks
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    this.tickEls = [];
    for (let i = 0; i < 72; i++) {
      const deg = i * 5;
      const major = deg % 45 === 0;
      const t = el('div', 'c-tick' + (major ? ' major' : '') + (deg % 15 === 0 ? ' mid' : ''), major ? dirs[deg / 45] : '');
      this.els.strip.appendChild(t);
      this.tickEls.push({ el: t, deg });
    }
    this.compMarks = new Map();
    this.worldMarks = new Map();
    this.toastList = [];
    this.bannerT = 0;
    this.hurtV = 0; this.inkT = 0;
    this.v = new THREE.Vector3();
    this.hpGhost = 1; this.bGhost = 1;
    this.threatList = [];
    this.hintQueue = [];
    this.hintT = 0;
  }

  show(v) { this.root.style.display = v ? 'block' : 'none'; }

  banner(a, b, cls = '') {
    this.els.b1.textContent = a; this.els.b2.textContent = b || '';
    this.els.banner.className = 'banner show ' + cls;
    this.bannerT = 3.2;
  }
  toast(text, cls = '') {
    const t = el('div', 'toast ' + cls, text);
    this.els.toasts.appendChild(t);
    setTimeout(() => t.classList.add('out'), 1100);
    setTimeout(() => t.remove(), 1600);
    while (this.els.toasts.children.length > 4) this.els.toasts.firstChild.remove();
  }
  hint(text, dur = 6) { this.hintQueue.push({ text, dur }); }
  hurt(k) { this.hurtV = Math.min(1, this.hurtV + 0.4 + k); }
  inked(t) { this.inkT = t; }
  warnAttack(text) { this.toast('⚠ ' + text, 'warn'); this.game.audio.play('warn'); }
  threat(c) { this.threatList.push({ c, t: 0.8 }); }
  sonarPing() { this.toast('SONAR PULSE', 'sonar'); }
  bossNear(b) {
    this.banner(b.name, b.title + ' · Lv ' + b.lvl, 'boss');
    this.game.audio.play('roar', { pitch: 0.9, vol: 0.7 });
  }

  update(dt) {
    const g = this.game, P = g.player, s = P.stats, save = g.save;
    if (!s) return;
    const E = this.els;
    // vitals
    const hpR = Math.max(0, P.hp / s.maxHp);
    E.hp.style.width = (hpR * 100) + '%';
    this.hpGhost = hpR > this.hpGhost ? hpR : this.hpGhost - dt * 0.35;
    if (this.hpGhost < hpR) this.hpGhost = hpR;
    E.hpghost.style.width = (this.hpGhost * 100) + '%';
    E.hpt.textContent = `${fmt(Math.max(0, P.hp))} / ${fmt(s.maxHp)}`;
    const hunR = P.hunger / s.hungerMax;
    E.hun.style.width = (hunR * 100) + '%';
    E.hun.parentElement.classList.toggle('warn', hunR < 0.25);
    E.hunt.textContent = hunR < 0.25 ? (P.hunger <= 0 ? 'STARVING' : 'HUNGRY') : '';
    E.sta.style.width = (P.stamina / s.stamina * 100) + '%';
    E.sta.parentElement.classList.toggle('ex', P.exhausted);
    E.lvl.textContent = save.level;
    const need = xpToNext(save.level), cap = levelCap(save);
    const xr = save.level >= cap ? 1 : save.xp / need;
    E.xpring.style.strokeDashoffset = (113.1 * (1 - xr)).toFixed(1);
    const st = STAGES[stageIndex(save)];
    E.stage.textContent = st.name.toUpperCase();
    E.badge.style.setProperty('--sc', st.color);
    E.cap.textContent = save.level >= cap ? ' · EVOLUTION LOCKED' : '';
    // low hp / starving overlays
    E.vlow.style.opacity = hpR < 0.3 ? (0.35 + 0.35 * Math.sin(g.time * 6)) * (1 - hpR / 0.3) : 0;
    E.vstarve.style.opacity = P.hunger <= 0 ? 0.5 + 0.2 * Math.sin(g.time * 4) : 0;
    this.hurtV = Math.max(0, this.hurtV - dt * 1.8);
    E.vhurt.style.opacity = this.hurtV;
    this.inkT -= dt; E.vink.style.opacity = this.inkT > 0 ? Math.min(0.92, this.inkT) : 0;

    // zone + compass
    const zid = zoneAt(P.pos.x, P.pos.z), Z = ZONES[zid];
    if (zid !== this.lastZone) {
      if (this.lastZone) {
        const warn = save.level + 3 < Z.lv[0];
        this.banner(Z.name.toUpperCase(), `Creature levels ${Z.lv[0]}-${Z.lv[1]}${warn ? ' · DANGER' : ''}`, warn ? 'danger' : 'zone');
      }
      this.lastZone = zid;
    }
    E.zone.textContent = Z.name;
    E.depth.textContent = P.pos.y > 0 ? 'AIRBORNE' : `${Math.round(-P.pos.y)} m`;
    E.zlv.textContent = `Lv ${Z.lv[0]}-${Z.lv[1]}`;
    E.zlv.className = save.level + 3 < Z.lv[0] ? 'danger' : save.level > Z.lv[1] + 2 ? 'easy' : '';
    const yawDeg = ((Math.atan2(g.cam.forward.x, -g.cam.forward.z) * 180 / Math.PI) + 360) % 360;
    const W = 520, pxPerDeg = W / 180;
    for (const t of this.tickEls) {
      let d = t.deg - yawDeg; while (d > 180) d -= 360; while (d < -180) d += 360;
      const vis = Math.abs(d) < 90;
      t.el.style.display = vis ? 'block' : 'none';
      if (vis) t.el.style.transform = `translateX(${d * pxPerDeg}px)`;
    }
    // compass markers: den, bosses, caches/crystals seen, lock target
    const marks = [];
    marks.push({ id: 'den', x: DEN.x, z: DEN.z, cls: 'm-den', label: '⌂' });
    for (const b of BOSSES) {
      const done = save.bosses[b.id];
      marks.push({ id: 'b' + b.id, x: b.lair[0], z: b.lair[1], cls: done ? 'm-boss done' : 'm-boss', label: '☠' });
    }
    for (const c of g.ents.caches) if (c.seen && !c.opened) marks.push({ id: 'c' + c.x, x: c.x, z: c.z, cls: 'm-cache', label: '◆' });
    for (const c of g.ents.crystals) if (c.seen && !c.broken) marks.push({ id: 'k' + c.x, x: c.x, z: c.z, cls: 'm-crys', label: '✦' });
    const used = new Set();
    for (const m of marks) {
      used.add(m.id);
      let e = this.compMarks.get(m.id);
      if (!e) { e = el('div', 'c-mark ' + m.cls, `<b>${m.label}</b><small></small>`); this.els.strip.appendChild(e); this.compMarks.set(m.id, e); }
      e.className = 'c-mark ' + m.cls;
      const ang = ((Math.atan2(m.x - P.pos.x, -(m.z - P.pos.z)) * 180 / Math.PI) + 360) % 360;
      let d = ang - yawDeg; while (d > 180) d -= 360; while (d < -180) d += 360;
      const dist = Math.hypot(m.x - P.pos.x, m.z - P.pos.z);
      const clampD = Math.max(-88, Math.min(88, d));
      e.style.transform = `translateX(${clampD * pxPerDeg}px)`;
      e.style.opacity = Math.abs(d) > 88 ? 0.35 : 1;
      e.querySelector('small').textContent = dist > 30 ? Math.round(dist) + 'm' : '';
    }
    for (const [id, e] of this.compMarks) if (!used.has(id)) { e.remove(); this.compMarks.delete(id); }

    // resources (save + run haul)
    for (const k of RES_KEYS) {
      const r = this.resEls[k];
      const runV = g.run ? g.run.res[k] : 0;
      r.val.textContent = fmt(save.res[k] + runV);
      r.gain.textContent = runV >= 1 ? '+' + fmt(runV) : '';
      if (Math.floor(runV) !== r.shown) { r.shown = Math.floor(runV); r.row.classList.remove('pop'); void r.row.offsetWidth; r.row.classList.add('pop'); }
    }
    // abilities
    const cdMax = { bite: s.biteCd, whip: 2.0, dodge: s.dodgeCd, sonar: 16, ability: save.ability ? ABILITIES[save.ability].cd : 1 };
    for (const [id, a] of Object.entries(this.abEls)) {
      const r = P.cd[id] / cdMax[id];
      a.cd.style.background = r > 0 ? `conic-gradient(rgba(0,10,20,0.78) ${r * 360}deg, transparent 0)` : 'transparent';
      a.el.classList.toggle('ready', r <= 0);
    }
    const ab = save.ability;
    this.abEls.ability.el.style.display = ab ? '' : 'none';
    if (ab) { this.abEls.ability.name.textContent = ABILITIES[ab].name.toUpperCase(); this.abEls.ability.el.style.setProperty('--ac', FAMILIES[ABILITIES[ab].fam].color); }
    // combo
    if (P.combo >= 2) { E.combo.classList.add('show'); E.cnum.textContent = '×' + P.combo; E.combo.style.setProperty('--k', Math.min(1, P.comboT / 2.2)); }
    else E.combo.classList.remove('show');

    // target frame: lock target, latched, or best in front
    const tgt = g.lockTarget && g.lockTarget.alive ? g.lockTarget : P.latched || g.focusTarget;
    if (tgt && tgt.alive && !tgt.boss) {
      this.v.copy(tgt.pos).addScaledVector(g.camera.up, tgt.len * 0.6 + 0.5).project(g.camera);
      if (this.v.z < 1) {
        E.target.style.display = 'block';
        E.target.style.transform = `translate(${(this.v.x * 0.5 + 0.5) * innerWidth}px, ${(-this.v.y * 0.5 + 0.5) * innerHeight}px) translate(-50%, -100%)`;
        E.tname.textContent = tgt.sp.name;
        E.tlv.textContent = tgt.lvl;
        const diff = tgt.lvl - save.level;
        E.tlv.className = 't-lv ' + (diff >= 5 ? 'skull' : diff >= 2 ? 'red' : diff >= -2 ? 'yellow' : diff >= -6 ? 'green' : 'grey');
        E.thp.style.width = Math.max(0, tgt.hp / tgt.maxHp * 100) + '%';
        E.tstate.textContent = tgt.len < P.len * 0.45 ? 'DEVOURABLE' : P.latched === tgt ? 'THRASHING' : tgt.state === 'windup' ? '! ATTACKING' : '';
        E.tstate.className = 't-state ' + (tgt.state === 'windup' ? 'warn' : '');
      } else E.target.style.display = 'none';
    } else E.target.style.display = 'none';
    E.ret.classList.toggle('locked', !!(g.lockTarget && g.lockTarget.alive));

    // boss bar
    const boss = g.activeBoss;
    if (boss && boss.alive && boss.pos.distanceTo(P.pos) < 140) {
      E.boss.classList.add('show');
      E.bname.textContent = boss.boss.name; E.btitle.textContent = `${boss.boss.title} · Lv ${boss.lvl}${boss.phase2 ? ' · ENRAGED' : ''}`;
      const r = Math.max(0, boss.hp / boss.maxHp);
      E.bhp.style.width = r * 100 + '%';
      this.bGhost = Math.max(r, this.bGhost - dt * 0.25);
      E.bghost.style.width = this.bGhost * 100 + '%';
    } else { E.boss.classList.remove('show'); this.bGhost = 1; }

    // world markers: sonar-marked creatures, seen caches nearby
    const wm = [];
    for (const c of g.ents.creatures) if (c.alive && c.marked > 0 && c !== tgt) wm.push({ id: 'c' + c.id, p: c.pos, cls: 'w-crea ' + (c.isHostile() && c.lvl >= save.level - 2 ? 'hostile' : 'prey'), txt: c.lvl });
    for (const c of g.ents.caches) if (!c.opened && (c.seen || c.pos.distanceTo(P.pos) < 35)) wm.push({ id: 'k' + c.x, p: c.pos, cls: 'w-cache', txt: '◆' });
    for (const c of g.ents.crystals) if (!c.broken && (c.seen || c.pos.distanceTo(P.pos) < 35)) wm.push({ id: 'y' + c.x, p: c.pos, cls: 'w-crys', txt: '✦' });
    const usedW = new Set();
    for (const m of wm) {
      this.v.copy(m.p).project(g.camera);
      if (this.v.z > 1 || Math.abs(this.v.x) > 1.05 || Math.abs(this.v.y) > 1.05) continue;
      usedW.add(m.id);
      let e = this.worldMarks.get(m.id);
      if (!e) { e = el('div', 'w-mark'); this.els.markers.appendChild(e); this.worldMarks.set(m.id, e); }
      e.className = 'w-mark ' + m.cls; e.textContent = m.txt;
      e.style.transform = `translate(${(this.v.x * 0.5 + 0.5) * innerWidth}px, ${(-this.v.y * 0.5 + 0.5) * innerHeight}px) translate(-50%,-50%)`;
    }
    for (const [id, e] of this.worldMarks) if (!usedW.has(id)) { e.remove(); this.worldMarks.delete(id); }

    // threat arrows for attackers winding up
    this.els.threats.innerHTML = '';
    this.threatList = this.threatList.filter((t) => (t.t -= dt) > 0 && t.c.alive);
    for (const c of g.ents.creatures) {
      if (!c.alive || (c.state !== 'windup' && c.state !== 'charge' && c.state !== 'ring')) continue;
      if (c.pos.distanceTo(P.pos) > 45) continue;
      this.v.copy(c.pos).project(g.camera);
      const on = this.v.z < 1 && Math.abs(this.v.x) < 0.95 && Math.abs(this.v.y) < 0.95;
      const a = el('div', 'threat' + (on ? ' on' : ''));
      if (on) {
        a.style.transform = `translate(${(this.v.x * 0.5 + 0.5) * innerWidth}px, ${(-this.v.y * 0.5 + 0.5) * innerHeight}px) translate(-50%,-50%)`;
      } else {
        // arrow at screen edge pointing toward the attacker
        const rel = this.v.clone().sub(g.camera.position);
        const lp = c.pos.clone().applyMatrix4(g.camera.matrixWorldInverse);
        const ang = Math.atan2(lp.x, lp.y);
        const R = Math.min(innerWidth, innerHeight) * 0.36;
        a.style.transform = `translate(${innerWidth / 2 + Math.sin(ang) * R}px, ${innerHeight / 2 - Math.cos(ang) * R}px) translate(-50%,-50%) rotate(${ang}rad)`;
      }
      this.els.threats.appendChild(a);
    }

    // banner timer
    if (this.bannerT > 0) { this.bannerT -= dt; if (this.bannerT <= 0) E.banner.classList.remove('show'); }
    // hints
    this.hintT -= dt;
    if (this.hintT <= 0) {
      if (this.hintQueue.length) { const h = this.hintQueue.shift(); E.hint.innerHTML = h.text; E.hint.classList.add('show'); this.hintT = h.dur; }
      else E.hint.classList.remove('show');
    }
    // den prompt
    if (g.inDen && g.run && g.run.leftDen) { E.prompt.innerHTML = (g.isTouch ? 'Hold <b>BANK</b>' : 'Hold <kbd>X</kbd>') + ' to rest in the den and bank your haul' + (g.bankHold > 0 ? `<div class="hold"><i style="width:${g.bankHold / 1.0 * 100}%"></i></div>` : ''); E.prompt.classList.add('show'); }
    else if (P.latched) { E.prompt.innerHTML = (g.isTouch ? 'Hold <b>BITE</b>' : 'Hold <kbd>LMB</kbd>') + ' to thrash'; E.prompt.classList.add('show'); }
    else E.prompt.classList.remove('show');
  }
}
