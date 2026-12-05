// The Den: between-dive progression UI (upgrades, mutation packs, colony, apex list), pack opening, results.
import { UPGRADES, COLONY, CARDS, CARD_BY_ID, CARD_LEVEL_COPIES, PACKS, RARITY, FAMILIES, ABILITIES, BOSSES, STAGES, RES, RES_KEYS } from './config.js';
import { upgradeCost, canAfford, pay, computeStats, cardLevel, familyPower, colonyRates, xpToNext, levelCap, stageIndex, unlockedAbilities, bossDefeatedCount, writeSave, freshSave } from './save.js';
import { fmt } from './hud.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

function costHtml(save, cost) {
  return Object.entries(cost).map(([k, v]) => `<span class="cost ${save.res[k] >= v ? '' : 'no'}"><i class="gem ${k}"></i>${fmt(v)}</span>`).join('');
}
function fxText(card, lv) {
  let t = card.text;
  for (const [k, v] of Object.entries(card.fx)) {
    const val = v * Math.max(1, lv);
    const pct = ['hpPct', 'thorns', 'dmgReduce', 'speedPct', 'chain', 'whipPct', 'boostCost', 'bitePct', 'lifesteal', 'xpPct', 'crit', 'hungerDrain', 'staminaPct', 'slow', 'dodgeCd', 'resPct', 'magnetPct', 'cachePct', 'allPct'].includes(k);
    const str = k === 'regen' ? (val * 100).toFixed(1) + '%' : pct ? Math.round(val * 100) + '%' : val;
    t = t.replace('{' + k + '}', str);
  }
  return t;
}

export class Den {
  constructor(game) {
    this.game = game;
    this.root = $('den');
    this.tab = 'upgrades';
    this.buyMode = 1;
    const ico = {
      upgrades: '<svg viewBox="0 0 24 24"><path d="M12 3l7 7h-4v8H9v-8H5z"/></svg>',
      packs: '<svg viewBox="0 0 24 24"><path d="M5 4h10l4 4v12H5z" opacity=".35"/><path d="M8 7h9v13H8z"/></svg>',
      colony: '<svg viewBox="0 0 24 24"><circle cx="7" cy="15" r="3"/><circle cx="16" cy="9" r="4"/><circle cx="17" cy="18" r="2.2"/></svg>',
      apex: '<svg viewBox="0 0 24 24"><path d="M3 8l4 4 5-8 5 8 4-4-2 11H5z"/></svg>',
    };
    this.root.innerHTML = `
      <div class="den-top">
        <div class="den-brand"><b>TIDEMAW</b><span>THE DEN</span></div>
        <div class="den-res" id="d-res"></div>
      </div>
      <nav class="den-nav" id="d-tabs">
        ${[['upgrades', 'Evolve'], ['packs', 'Mutations'], ['colony', 'Colony'], ['apex', 'Apex']].map(([t, n], i) => `<button data-t="${t}"><i>${ico[t]}</i><span>${n}</span><kbd>${i + 1}</kbd></button>`).join('')}
      </nav>
      <section class="den-main"><header class="dm-head" id="d-head"></header><div class="tab-body" id="d-body"></div></section>
      <aside class="den-side" id="d-left"></aside>
      <div class="den-cta"><button class="btn-dive" id="d-dive"><span>DIVE</span><small>SPACE</small></button></div>
      <div class="den-hint">Drag to orbit · <kbd>Space</kbd> dive · <kbd>1</kbd>–<kbd>4</kbd> tabs · <kbd>Esc</kbd> settings</div>`;
    addEventListener('keydown', (e) => {
      if (this.root.style.display !== 'grid' || this.packEl.style.display === 'flex') return;
      const t = ['upgrades', 'packs', 'colony', 'apex'][Number(e.key) - 1];
      if (t) { this.tab = t; game.audio.play('click'); this.render(); }
    });
    $('d-dive').onclick = () => { game.audio.play('click'); game.startDive(); };
    for (const b of this.root.querySelectorAll('#d-tabs button')) b.onclick = () => { this.tab = b.dataset.t; game.audio.play('click'); this.render(); };
    this.root.addEventListener('click', (e) => this.onClick(e));
    // pack overlay
    this.packEl = $('pack');
    this.resultsEl = $('results');
  }

  show(v) { this.root.style.display = v ? 'grid' : 'none'; if (v) this.render(); }

  render() {
    const g = this.game, s = g.save;
    $('d-res').innerHTML = RES_KEYS.map((k) => `<div class="dres"><i class="gem ${k}"></i><div><b>${fmt(s.res[k])}</b><span>${RES[k].name}</span></div></div>`).join('');
    for (const b of this.root.querySelectorAll('#d-tabs button')) b.classList.toggle('on', b.dataset.t === this.tab);
    const heads = { upgrades: ['EVOLVE', 'Spend what you hunted on permanent growth.'], packs: ['MUTATIONS', 'Crack mutation packs. Duplicate strands level a mutation up.'], colony: ['COLONY', 'Your brood forages while you dive and while you are away.'], apex: ['APEX PREDATORS', 'Each fallen apex unlocks the next stage of your evolution.'] };
    $('d-head').innerHTML = `<h2>${heads[this.tab][0]}</h2><p>${heads[this.tab][1]}</p>`;
    this.renderLeft();
    const body = $('d-body');
    if (this.tab === 'upgrades') body.innerHTML = this.upgradesHtml();
    else if (this.tab === 'packs') body.innerHTML = this.packsHtml();
    else if (this.tab === 'colony') body.innerHTML = this.colonyHtml();
    else body.innerHTML = this.apexHtml();
  }

  renderLeft() {
    const g = this.game, s = g.save, st = computeStats(s);
    const stage = STAGES[stageIndex(s)], cap = levelCap(s);
    const need = xpToNext(s.level);
    const nextBoss = BOSSES.find((b) => !s.bosses[b.id]);
    const capped = s.level >= cap;
    const aspect = st.aspect ? FAMILIES[st.aspect] : null;
    const row = (label, val, cls = '') => `<div class="srow ${cls}"><span>${label}</span><b>${val}</b></div>`;
    $('d-left').innerHTML = `
      <div class="card-shark">
        <div class="cs-stage" style="--sc:${stage.color}">${stage.name.toUpperCase()}${s.bloodline ? ` <em>· BLOODLINE ${s.bloodline}</em>` : ''}</div>
        <div class="cs-lvl"><b>LV ${s.level}</b><span>/ ${cap}</span></div>
        <div class="xpbar"><i style="width:${capped ? 100 : (s.xp / need * 100).toFixed(1)}%"></i><span>${capped ? 'EVOLUTION LOCKED' : `${fmt(s.xp)} / ${fmt(need)} XP`}</span></div>
        ${capped && nextBoss ? `<div class="cs-lock">Defeat <b>${nextBoss.name}</b> (${esc(nextBoss.title)}) to evolve into a <b>${STAGES[Math.min(STAGES.length - 1, stageIndex(s) + 1)].name}</b>.</div>` : ''}
        ${aspect ? `<div class="cs-aspect" style="--fc:${aspect.color}">${aspect.name.toUpperCase()} ASPECT</div>` : ''}
        <div class="stats">
          ${row('Length', st.len.toFixed(2) + ' m')}
          ${row('Health', fmt(st.maxHp))}
          ${row('Bite', fmt(st.bite))}
          ${row('Speed', st.speed.toFixed(1) + ' m/s')}
          ${row('Stamina', fmt(st.stamina))}
          ${row('Hunger', fmt(st.hungerMax) + ` <small>(-${st.hungerDrain.toFixed(2)}/s)</small>`)}
          ${row('Pickup radius', st.magnet.toFixed(1) + ' m')}
          ${row('Critical', Math.round(st.crit * 100) + '%')}
          ${st.lifesteal ? row('Lifesteal', Math.round(st.lifesteal * 100) + '%') : ''}
          ${st.thorns ? row('Thorns', Math.round(st.thorns * 100) + '%') : ''}
          ${st.dmgReduce ? row('Damage taken', '-' + Math.round(st.dmgReduce * 100) + '%') : ''}
          ${st.chain ? row('Chain lightning', Math.round(st.chain * 100) + '%') : ''}
          ${row('Growth XP', '×' + st.xpMul.toFixed(2))}
          ${row('Resource gain', '×' + st.resMul.toFixed(2))}
        </div>
        <div class="cs-runs">Dives ${s.stats.dives} · Kills ${fmt(s.stats.kills)} · Best chain ×${s.stats.bestCombo}</div>
      </div>`;
  }

  upgradesHtml() {
    const s = this.game.save;
    const modes = [1, 10, 'max'];
    let h = `<div class="buymode">Buy ${modes.map((m) => `<button data-bm="${m}" class="${this.buyMode === m ? 'on' : ''}">${m === 'max' ? 'MAX' : '×' + m}</button>`).join('')}</div><div class="uplist">`;
    for (const u of UPGRADES) {
      const lv = s.upg[u.id];
      const { n, cost } = this.bulkCost(u, lv);
      const maxed = lv >= u.max;
      const ok = !maxed && n > 0 && canAfford(s, cost);
      h += `<div class="up ${ok ? 'ok' : ''}">
        <div class="up-ico">${u.icon}</div>
        <div class="up-main"><div class="up-name">${u.name} <span>LV ${lv}${maxed ? ' (MAX)' : ''}</span></div><div class="up-desc">${u.desc}</div></div>
        <div class="up-buy">${maxed ? '<div class="maxed">MAXED</div>' : `<div class="costs">${costHtml(s, cost)}</div><button data-up="${u.id}" ${ok ? '' : 'disabled'}>${n > 1 ? 'BUY ×' + n : 'BUY'}</button>`}</div>
      </div>`;
    }
    return h + '</div>';
  }

  bulkCost(def, lv) {
    const s = this.game.save;
    const want = this.buyMode === 'max' ? 999 : this.buyMode;
    const total = {};
    let n = 0;
    for (let i = 0; i < want && lv + i < def.max; i++) {
      const c = upgradeCost(def, lv + i);
      const trial = { ...total };
      for (const [k, v] of Object.entries(c)) trial[k] = (trial[k] || 0) + v;
      if (this.buyMode === 'max' && !canAfford(s, trial) && n > 0) break;
      Object.assign(total, trial); n++;
      if (this.buyMode === 'max' && !canAfford(s, total)) break;
    }
    if (n === 0) return { n: 1, cost: upgradeCost(def, lv) };
    return { n, cost: total };
  }

  packsHtml() {
    const s = this.game.save;
    const bc = bossDefeatedCount(s);
    let h = '<div class="packs">';
    for (const p of PACKS) {
      const locked = bc < p.unlock;
      const cost = this.packCost(p);
      const ok = !locked && canAfford(s, cost);
      h += `<div class="pk ${locked ? 'locked' : ''}" style="--pc:${p.color}">
        <div class="pk-art"><div class="pk-foil"></div><b>${p.name.split(' ')[0].toUpperCase()}</b><small>×${p.cards}</small></div>
        <div class="pk-name">${p.name}</div><div class="pk-desc">${p.desc}</div>
        <div class="pk-odds">${Object.entries(p.odds).filter(([, v]) => v > 0).map(([r, v]) => `<span style="color:${RARITY[r].color}">${RARITY[r].name[0]} ${v}%</span>`).join(' ')}</div>
        ${locked ? `<div class="pk-lock">Defeat ${p.unlock} apex predators</div>` : `<div class="costs">${costHtml(s, cost)}</div><button data-pack="${p.id}" ${ok ? '' : 'disabled'}>OPEN</button>`}
      </div>`;
    }
    h += '</div>';
    // families
    const fp = familyPower(s);
    h += '<div class="fams">' + ['coral', 'storm', 'abyssal', 'glacial', 'neutral'].map((f) => `<div class="fam" style="--fc:${FAMILIES[f].color}"><b>${FAMILIES[f].name}</b><span>${fp[f]}</span><small>${FAMILIES[f].desc}</small></div>`).join('') + '</div>';
    h += '<div class="fam-note">The family with the most mutation levels (4+) becomes your <b>Aspect</b> and visibly changes your shark.</div>';
    // abilities
    const ab = unlockedAbilities(s);
    h += '<div class="abil-row"><span>Active ability <kbd>R</kbd>:</span>' + (ab.length ? ab.map((a) => `<button data-abil="${a}" class="${s.ability === a ? 'on' : ''}" style="--fc:${FAMILIES[ABILITIES[a].fam].color}" title="${esc(ABILITIES[a].desc)}">${ABILITIES[a].name}</button>`).join('') : '<em>Find a Legendary mutation to unlock one.</em>') + '</div>';
    // collection
    h += '<div class="coll">';
    for (const c of CARDS) {
      const copies = s.cards[c.id] || 0;
      const lv = cardLevel(copies);
      const next = CARD_LEVEL_COPIES[lv + 1];
      h += copies ? `<div class="mcard r${c.r}" style="--fc:${FAMILIES[c.fam].color};--rc:${RARITY[c.r].color}">
          <div class="mc-head"><span class="mc-fam">${FAMILIES[c.fam].name}</span><span class="mc-lv">LV ${lv}</span></div>
          <div class="mc-name">${c.name}</div><div class="mc-text">${fxText(c, lv)}</div>
          <div class="mc-copies"><i style="width:${next ? Math.min(100, (copies - CARD_LEVEL_COPIES[lv]) / (next - CARD_LEVEL_COPIES[lv]) * 100) : 100}%"></i><span>${next ? `${copies}/${next}` : 'MAX'}</span></div>
        </div>` : `<div class="mcard unknown r${c.r}" style="--rc:${RARITY[c.r].color}"><div class="mc-q">?</div><div class="mc-text">${RARITY[c.r].name} ${FAMILIES[c.fam].name}</div></div>`;
    }
    return h + '</div>';
  }

  packCost(p) {
    const n = this.game.save.packsOpened[p.id] || 0;
    const out = {};
    for (const [k, v] of Object.entries(p.cost)) out[k] = Math.ceil(v * Math.pow(p.g, Math.min(n, 40)));
    return out;
  }

  colonyHtml() {
    const s = this.game.save;
    const rates = colonyRates(s);
    const bank = s.colonyBank;
    const any = RES_KEYS.some((k) => bank[k] >= 1);
    let h = `<div class="colony-bank"><div><b>Colony stores</b><span>Gathers while you dive and while you're away (up to 8h)</span></div>
      <div class="cb-vals">${RES_KEYS.filter((k) => rates[k] > 0 || bank[k] > 0).map((k) => `<span><i class="gem ${k}"></i>${fmt(bank[k])} <small>+${rates[k].toFixed(2)}/s</small></span>`).join('') || '<em>Build your colony below.</em>'}</div>
      <button data-collect="1" ${any ? '' : 'disabled'}>COLLECT</button></div><div class="uplist">`;
    for (const c of COLONY) {
      const lv = s.colony[c.id];
      const cost = upgradeCost(c, lv);
      const ok = lv < c.max && canAfford(s, cost);
      h += `<div class="up ${ok ? 'ok' : ''}"><div class="up-ico"><i class="gem ${c.res}"></i></div>
        <div class="up-main"><div class="up-name">${c.name} <span>LV ${lv}</span></div><div class="up-desc">${c.desc}</div></div>
        <div class="up-buy"><div class="costs">${costHtml(s, cost)}</div><button data-col="${c.id}" ${ok ? '' : 'disabled'}>${lv ? 'EXPAND' : 'BUILD'}</button></div></div>`;
    }
    return h + '</div>';
  }

  apexHtml() {
    const s = this.game.save;
    let h = '<div class="apex">';
    BOSSES.forEach((b, i) => {
      const done = !!s.bosses[b.id];
      const st = STAGES[Math.min(STAGES.length - 1, i + 1)];
      h += `<div class="ap ${done ? 'done' : ''}"><div class="ap-skull">${done ? '✔' : '☠'}</div>
        <div class="ap-main"><div class="ap-name">${b.name} <span>Lv ${b.lvl}</span></div><div class="ap-title">${b.title}</div>
        <div class="ap-reward">${done ? 'Defeated · ' : 'Reward: '}evolve to <b style="color:${st.color}">${st.name}</b> (level cap ${st.cap})</div></div>
        <div class="ap-where">${b.zone === 'lagoon' ? 'Shallows' : b.zone === 'kelp' ? 'Kelpwood (west)' : b.zone === 'ruins' ? 'Colonnade (east)' : b.zone === 'glacier' ? 'Shiverdeep (north)' : 'Black Rift (south)'}</div></div>`;
    });
    h += '</div>';
    const all = BOSSES.every((b) => s.bosses[b.id]);
    h += `<div class="bloodline"><b>BLOODLINE</b><p>Once all five apex predators have fallen, you can be reborn as a pup of a stronger bloodline. You reset your level, stage and upgrades but keep your mutations and colony. You gain <b>+30% health and bite</b>, <b>+25% growth XP</b> and <b>+50% resources</b> per bloodline, forever.</p>
      <button data-bloodline="1" ${all ? '' : 'disabled'}>${all ? 'BE REBORN' : 'Defeat every apex first'}</button></div>`;
    h += `<div class="danger-zone"><button data-wipe="1">Erase save</button></div>`;
    return h;
  }

  onClick(e) {
    const g = this.game, s = g.save;
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.bm) { this.buyMode = t.dataset.bm === 'max' ? 'max' : +t.dataset.bm; g.audio.play('click'); this.render(); return; }
    if (t.dataset.up) {
      const def = UPGRADES.find((u) => u.id === t.dataset.up);
      const { n, cost } = this.bulkCost(def, s.upg[def.id]);
      if (!canAfford(s, cost)) { g.audio.play('deny'); return; }
      pay(s, cost); s.upg[def.id] += n; g.audio.play('buy');
      g.refreshStats(); writeSave(s); this.render(); return;
    }
    if (t.dataset.col) {
      const def = COLONY.find((c) => c.id === t.dataset.col);
      const cost = upgradeCost(def, s.colony[def.id]);
      if (!canAfford(s, cost)) { g.audio.play('deny'); return; }
      pay(s, cost); s.colony[def.id]++; g.audio.play('buy'); writeSave(s); this.render(); return;
    }
    if (t.dataset.collect) {
      for (const k of RES_KEYS) { const v = Math.floor(s.colonyBank[k]); s.res[k] += v; s.colonyBank[k] -= v; }
      g.audio.play('chest'); writeSave(s); this.render(); return;
    }
    if (t.dataset.pack) { this.openPack(PACKS.find((p) => p.id === t.dataset.pack)); return; }
    if (t.dataset.abil) { s.ability = t.dataset.abil; g.audio.play('click'); writeSave(s); this.render(); return; }
    if (t.dataset.bloodline) {
      if (!confirm('Be reborn into a stronger bloodline? Level, stage and upgrades reset. Mutations and colony are kept.')) return;
      s.bloodline++; s.level = 1; s.xp = 0; s.bosses = {};
      for (const k of Object.keys(s.upg)) s.upg[k] = 0;
      g.audio.play('legend'); g.refreshStats(); writeSave(s); this.render(); return;
    }
    if (t.dataset.wipe) {
      if (!confirm('Erase all progress? This cannot be undone.')) return;
      const fresh = freshSave(); fresh.settings = s.settings;
      Object.keys(s).forEach((k) => delete s[k]); Object.assign(s, fresh);
      g.refreshStats(); writeSave(s); this.render(); return;
    }
  }

  // ---------------------------------------------------------------- pack opening
  rollCard(p, forceMin) {
    const order = ['C', 'R', 'E', 'L'];
    let tot = 0; for (const v of Object.values(p.odds)) tot += v;
    let r = Math.random() * tot, rar = 'C';
    for (const k of order) { r -= p.odds[k]; if (r <= 0) { rar = k; break; } }
    if (forceMin && order.indexOf(rar) < order.indexOf(forceMin)) rar = forceMin;
    const pool = CARDS.filter((c) => c.r === rar);
    return pool[(Math.random() * pool.length) | 0];
  }

  openPack(p) {
    const g = this.game, s = g.save;
    const cost = this.packCost(p);
    if (!canAfford(s, cost)) { g.audio.play('deny'); return; }
    pay(s, cost);
    s.packsOpened[p.id] = (s.packsOpened[p.id] || 0) + 1;
    const cards = [];
    for (let i = 0; i < p.cards; i++) cards.push(this.rollCard(p, i === p.cards - 1 ? p.guarantee : null));
    cards.sort((a, b) => 'CREL'.indexOf(a.r) - 'CREL'.indexOf(b.r));
    // apply now so a refresh mid-animation can't lose them
    const before = {};
    const results = cards.map((c) => {
      const prev = s.cards[c.id] || 0;
      if (before[c.id] === undefined) before[c.id] = prev;
      s.cards[c.id] = prev + 1;
      const lv0 = cardLevel(prev), lv1 = cardLevel(prev + 1);
      return { c, isNew: prev === 0, lvUp: lv1 > lv0 && prev > 0, lv: lv1 };
    });
    if (!s.ability) { const ab = unlockedAbilities(s); if (ab.length) s.ability = ab[0]; }
    writeSave(s);
    g.refreshStats();
    this.showPack(p, results);
  }

  showPack(p, results) {
    const g = this.game;
    const el = this.packEl;
    el.style.display = 'flex';
    el.innerHTML = `<div class="pk-stage"><div class="pk-big" style="--pc:${p.color}"><div class="pk-foil"></div><b>${p.name.toUpperCase()}</b><small>Click to tear open</small></div></div>
      <div class="pk-cards"></div><div class="pk-actions"><button class="pk-reveal">REVEAL ALL</button><button class="pk-done">DONE</button></div>`;
    const big = el.querySelector('.pk-big'), row = el.querySelector('.pk-cards');
    const reveal = el.querySelector('.pk-reveal'), done = el.querySelector('.pk-done');
    reveal.style.display = 'none'; done.style.display = 'none';
    g.audio.play('pack');
    let opened = false, flipped = 0;
    const flip = (cd, r) => {
      if (cd.classList.contains('flipped')) return;
      cd.classList.add('flipped'); flipped++;
      g.audio.play(r.c.r === 'L' ? 'legend' : r.c.r === 'E' || r.c.r === 'R' ? 'rare' : 'flip');
      if (flipped === results.length) { reveal.style.display = 'none'; done.style.display = ''; }
    };
    big.onclick = () => {
      if (opened) return; opened = true;
      big.classList.add('tear');
      g.audio.play('pack');
      setTimeout(() => {
        big.style.display = 'none';
        results.forEach((r, i) => {
          const c = r.c, fam = FAMILIES[c.fam], rar = RARITY[c.r];
          const cd = document.createElement('div');
          cd.className = `flipcard r${c.r}`;
          cd.style.setProperty('--fc', fam.color); cd.style.setProperty('--rc', rar.color);
          cd.style.animationDelay = (i * 0.09) + 's';
          cd.innerHTML = `<div class="fc-inner"><div class="fc-back" style="--pc:${p.color}"><span>✦</span></div>
            <div class="fc-front"><div class="fc-rar">${rar.name}</div><div class="fc-fam">${fam.name}</div><div class="fc-name">${c.name}</div>
            <div class="fc-text">${fxText(c, r.lv)}</div>
            <div class="fc-tag">${r.isNew ? '<b class="new">NEW!</b>' : r.lvUp ? `<b class="up">LEVEL UP → ${r.lv}</b>` : '+1 copy'}</div></div></div>`;
          cd.onclick = () => flip(cd, r);
          row.appendChild(cd);
        });
        reveal.style.display = '';
      }, 420);
    };
    reveal.onclick = () => { [...row.children].forEach((cd, i) => setTimeout(() => flip(cd, results[i]), i * 160)); };
    done.onclick = () => { el.style.display = 'none'; el.innerHTML = ''; g.audio.play('click'); this.render(); };
  }

  // ---------------------------------------------------------------- results
  showResults(run, died, banked) {
    const g = this.game;
    const el = this.resultsEl;
    el.style.display = 'flex';
    const rows = RES_KEYS.map((k) => `<div class="rr"><i class="gem ${k}"></i><span>${RES[k].name}</span><b>+${fmt(banked[k])}</b>${died && run.res[k] >= 1 ? `<s>${fmt(run.res[k])}</s>` : ''}</div>`).join('');
    const mins = Math.floor(run.time / 60), secs = Math.floor(run.time % 60);
    el.innerHTML = `<div class="res-card ${died ? 'dead' : ''}">
      <div class="rc-title">${died ? 'DEVOURED' : 'SAFE IN THE DEN'}</div>
      <div class="rc-sub">${died ? `Killed by ${esc(run.cause || 'the deep')}. You kept ${Math.round(g.deathKeep * 100)}% of your haul.` : 'You banked your entire haul.'}</div>
      <div class="rc-grid">
        <div class="rc-haul">${rows}</div>
        <div class="rc-stats">
          <div><span>Dive time</span><b>${mins}:${String(secs).padStart(2, '0')}</b></div>
          <div><span>Kills</span><b>${run.kills}</b></div>
          <div><span>Baitfish eaten</span><b>${run.fish}</b></div>
          <div><span>Best chain</span><b>×${run.bestCombo}</b></div>
          <div><span>Parries</span><b>${run.parries}</b></div>
          <div><span>Breaches</span><b>${run.breaches}</b></div>
          <div><span>Caches opened</span><b>${run.caches}</b></div>
          <div class="lv"><span>Level</span><b>${run.startLevel} → ${g.save.level}</b></div>
          ${run.bossesKilled.length ? `<div class="boss"><span>Apex slain</span><b>${run.bossesKilled.map((id) => BOSSES.find((b) => b.id === id).name).join(', ')}</b></div>` : ''}
        </div>
      </div>
      <button class="rc-go">CONTINUE</button></div>`;
    el.querySelector('.rc-go').onclick = () => { el.style.display = 'none'; g.audio.play('click'); g.enterDen(); };
  }
}
