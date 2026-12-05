// Persistent progress + derived player stats.
import { UPGRADES, COLONY, CARDS, CARD_BY_ID, CARD_LEVEL_COPIES, STAGES, BOSSES, LVK, RES_KEYS, OFFLINE_CAP_SEC, FAMILIES } from './config.js';

const KEY = 'tidemaw-save-v1';

export function freshSave() {
  return {
    v: 1,
    level: 1, xp: 0,
    bosses: {},
    res: { protein: 0, fat: 0, mineral: 0, mutagen: 0 },
    upg: Object.fromEntries(UPGRADES.map((u) => [u.id, 0])),
    colony: Object.fromEntries(COLONY.map((c) => [c.id, 0])),
    colonyBank: { protein: 0, fat: 0, mineral: 0, mutagen: 0 },
    cards: {},
    packsOpened: { reef: 0, deep: 0, levi: 0 },
    ability: null,
    bloodline: 0,
    lastSeen: Date.now(),
    stats: { dives: 0, kills: 0, deaths: 0, bestCombo: 0, eaten: 0, bestLevelDive: 0 },
    settings: { sens: 1, invertY: false, vol: 0.8, music: 0.6, quality: 'high', shake: 1 },
    seen: {},
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshSave();
    const s = JSON.parse(raw);
    const f = freshSave();
    // shallow-merge to survive added fields
    for (const k of Object.keys(f)) if (s[k] === undefined) s[k] = f[k];
    for (const k of ['res', 'upg', 'colony', 'colonyBank', 'packsOpened', 'stats', 'settings']) s[k] = Object.assign({}, f[k], s[k]);
    return s;
  } catch (e) {
    console.warn('save load failed', e);
    return freshSave();
  }
}

export function writeSave(s) {
  s.lastSeen = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
}
export function wipeSave() { try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ } }

export const xpToNext = (l) => Math.round(10 * Math.pow(1.245, l - 1));

export function stageIndex(s) {
  let n = 0;
  for (const b of BOSSES) if (s.bosses[b.id]) n++;
  return Math.min(n, STAGES.length - 1);
}
export const levelCap = (s) => STAGES[stageIndex(s)].cap;

export function cardLevel(copies) {
  let lv = 0;
  for (let i = 1; i < CARD_LEVEL_COPIES.length; i++) if (copies >= CARD_LEVEL_COPIES[i]) lv = i;
  return lv;
}

export function familyPower(s) {
  const out = { coral: 0, storm: 0, abyssal: 0, glacial: 0, neutral: 0 };
  for (const [id, copies] of Object.entries(s.cards)) {
    const c = CARD_BY_ID[id]; if (!c) continue;
    out[c.fam] += cardLevel(copies);
  }
  return out;
}

// Dominant aspect drives the shark's look (needs 4+ levels in a family).
export function aspectOf(s) {
  const fp = familyPower(s);
  let best = null, bv = 3;
  for (const f of ['coral', 'storm', 'abyssal', 'glacial']) if (fp[f] > bv) { bv = fp[f]; best = f; }
  return best;
}

export function unlockedAbilities(s) {
  const out = [];
  for (const c of CARDS) if (c.ability && (s.cards[c.id] || 0) > 0) out.push(c.ability);
  return out;
}

export function upgradeCost(def, lvl) {
  const out = {};
  for (const [k, v] of Object.entries(def.cost)) out[k] = Math.ceil(v * Math.pow(def.g, lvl));
  return out;
}
export function canAfford(s, cost) { return Object.entries(cost).every(([k, v]) => (s.res[k] || 0) >= v); }
export function pay(s, cost) { for (const [k, v] of Object.entries(cost)) s.res[k] -= v; }

export function colonyRates(s) {
  const r = { protein: 0, fat: 0, mineral: 0, mutagen: 0 };
  for (const c of COLONY) {
    const lv = s.colony[c.id] || 0;
    if (lv > 0) r[c.res] += c.rate * lv * Math.pow(1.12, lv - 1) * (1 + 0.5 * s.bloodline);
  }
  return r;
}

// Accumulate idle income into colonyBank (collected manually in the den).
export function tickColony(s, dtSec) {
  const r = colonyRates(s);
  const cap = OFFLINE_CAP_SEC;
  for (const k of RES_KEYS) {
    s.colonyBank[k] = Math.min((s.colonyBank[k] || 0) + r[k] * dtSec, r[k] * cap);
  }
}

export function applyOffline(s) {
  const dt = Math.min(OFFLINE_CAP_SEC, Math.max(0, (Date.now() - (s.lastSeen || Date.now())) / 1000));
  tickColony(s, dt);
  return dt;
}

// ---- Derived combat stats ----
export function computeStats(s) {
  const L = s.level;
  const u = s.upg;
  const fx = {};
  for (const [id, copies] of Object.entries(s.cards)) {
    const c = CARD_BY_ID[id]; if (!c) continue;
    const lv = cardLevel(copies);
    for (const [k, v] of Object.entries(c.fx)) fx[k] = (fx[k] || 0) + v * lv;
  }
  const f = (k) => fx[k] || 0;
  const stage = stageIndex(s);
  const bl = 1 + 0.3 * s.bloodline;
  const pow = Math.pow(LVK, L - 1);
  const len = 0.7 * Math.pow(1.075, L - 1) * (1 + 0.04 * stage);
  const st = {
    level: L, stage, len,
    maxHp: 40 * pow * (1 + 0.12 * u.hide) * (1 + f('hpPct') + f('allPct')) * bl,
    bite: 9 * pow * (1 + 0.12 * u.jaws) * (1 + f('bitePct') + f('allPct')) * bl,
    speed: (5.2 + 3.1 * Math.pow(len, 0.62)) * (1 + 0.05 * u.fins + f('speedPct')),
    stamina: 100 * (1 + 0.15 * u.tail + f('staminaPct')),
    hungerMax: 100 * (1 + 0.15 * u.gut),
    hungerDrain: 1.35 * Math.max(0.25, 1 - 0.04 * u.gut - f('hungerDrain')),
    foodHeal: 0.045 * (1 + 0.12 * u.metab),
    regen: 0.002 * u.metab + f('regen'),
    magnet: (2.2 + len * 1.6) * (1 + 0.18 * u.senses + f('magnetPct')),
    sonar: (70 + 30 * len) * (1 + 0.1 * u.senses),
    whip: 0.65 * (1 + 0.12 * u.tail + f('whipPct')),
    xpMul: (1 + 0.1 * u.instinct + f('xpPct')) * (1 + 0.25 * s.bloodline),
    resMul: (1 + 0.06 * u.instinct + f('resPct')) * (1 + 0.5 * s.bloodline),
    thorns: f('thorns'), dmgReduce: Math.min(0.6, f('dmgReduce')), chain: Math.min(0.8, f('chain')),
    boostCost: Math.max(0.3, 1 - f('boostCost')), lifesteal: f('lifesteal'), crit: Math.min(0.7, f('crit') + 0.04),
    slow: Math.min(0.7, f('slow')), dodgeCd: 1.1 * Math.max(0.35, 1 - f('dodgeCd')), cachePct: f('cachePct'),
    biteCd: 0.42,
    aspect: aspectOf(s),
  };
  return st;
}

export function bossDefeatedCount(s) { return BOSSES.filter((b) => s.bosses[b.id]).length; }
export { FAMILIES };
