// All game data: species, zones, bosses, stages, upgrades, cards, packs.

export const LVK = 1.19; // per-level power scaling for creatures and the player

export const RES = {
  protein: { name: 'Protein', color: '#ff9a4a', short: 'PRO' },
  fat: { name: 'Fat', color: '#ffd84a', short: 'FAT' },
  mineral: { name: 'Minerals', color: '#4fe3ff', short: 'MIN' },
  mutagen: { name: 'Mutagen', color: '#c77dff', short: 'MUT' },
};
export const RES_KEYS = ['protein', 'fat', 'mineral', 'mutagen'];

// kind: school | prey | floor | passive | predator | territorial | swarm | ambush | drifter
// band: depth band they prefer
export const SPECIES = {
  minnow:    { name: 'Silverside',     model: 'minnow',    len: 0.22, hp: 1,   dmg: 0,   speed: 6.5, kind: 'school',      xp: 1,   food: 3,  drops: { protein: 1 }, band: 'mid' },
  icefish:   { name: 'Glassfin',       model: 'icefish',   len: 0.3,  hp: 1,   dmg: 0,   speed: 7,   kind: 'school',      xp: 1.2, food: 3,  drops: { protein: 1 }, band: 'mid' },
  reeffish:  { name: 'Parrotfish',     model: 'parrot',    len: 0.55, hp: 7,   dmg: 0,   speed: 5.5, kind: 'prey',        xp: 3,   food: 6,  drops: { protein: 2 }, band: 'low' },
  crab:      { name: 'Reef Crab',      model: 'crab',      len: 0.42, hp: 9,   dmg: 2,   speed: 1.6, kind: 'floor',       xp: 3,   food: 5,  drops: { protein: 1, mineral: 1 }, band: 'floor' },
  turtle:    { name: 'Sea Turtle',     model: 'turtle',    len: 1.3,  hp: 42,  dmg: 3,   speed: 3.2, kind: 'passive',     xp: 10,  food: 16, drops: { fat: 3, protein: 2 }, band: 'mid' },
  barracuda: { name: 'Barracuda',      model: 'barracuda', len: 1.45, hp: 24,  dmg: 6,   speed: 10,  kind: 'predator',    xp: 9,   food: 10, drops: { protein: 4 }, band: 'mid', aggro: 24 },
  grouper:   { name: 'Brute Grouper',  model: 'grouper',   len: 1.8,  hp: 50,  dmg: 7,   speed: 4.6, kind: 'territorial', xp: 12,  food: 18, drops: { protein: 4, fat: 2 }, band: 'low', aggro: 9 },
  redfin:    { name: 'Redfin',         model: 'redfin',    len: 0.45, hp: 8,   dmg: 2.4, speed: 9.5, kind: 'swarm',       xp: 2.5, food: 4,  drops: { protein: 1 }, band: 'mid', aggro: 20 },
  eel:       { name: 'Moray',          model: 'eel',       len: 2.3,  hp: 34,  dmg: 9,   speed: 7,   kind: 'ambush',      xp: 11,  food: 12, drops: { protein: 3, mineral: 2 }, band: 'floor', aggro: 12 },
  jelly:     { name: 'Lantern Jelly',  model: 'jelly',     len: 0.8,  hp: 6,   dmg: 3,   speed: 0.8, kind: 'drifter',     xp: 3,   food: 3,  drops: { mutagen: 0.25 }, band: 'mid' },
  seal:      { name: 'Ringed Seal',    model: 'seal',      len: 1.7,  hp: 30,  dmg: 3,   speed: 9,   kind: 'prey',        xp: 12,  food: 20, drops: { fat: 5, protein: 2 }, band: 'high' },
  swordfish: { name: 'Swordfish',      model: 'swordfish', len: 3.0,  hp: 55,  dmg: 12,  speed: 13,  kind: 'predator',    xp: 18,  food: 16, drops: { protein: 5, mineral: 2 }, band: 'mid', aggro: 34, charger: true },
  hammer:    { name: 'Hammerhead',     model: 'hammer',    len: 3.8,  hp: 80,  dmg: 13,  speed: 9,   kind: 'predator',    xp: 22,  food: 22, drops: { protein: 6, mutagen: 0.35 }, band: 'mid', aggro: 30 },
  orca:      { name: 'Orca',           model: 'orca',      len: 7.0,  hp: 220, dmg: 22,  speed: 10,  kind: 'predator',    xp: 60,  food: 45, drops: { fat: 14, protein: 8, mutagen: 1 }, band: 'mid', aggro: 40 },
  angler:    { name: 'Lampjaw',        model: 'angler',    len: 1.2,  hp: 36,  dmg: 11,  speed: 4,   kind: 'ambush',      xp: 12,  food: 10, drops: { protein: 3, mutagen: 0.4 }, band: 'low', aggro: 14 },
  squid:     { name: 'Rift Squid',     model: 'squid',     len: 2.6,  hp: 48,  dmg: 9,   speed: 8,   kind: 'predator',    xp: 16,  food: 14, drops: { protein: 4, mineral: 3 }, band: 'mid', aggro: 22, inker: true },
};

// Five regions. Sector angle (atan2(z,x)) decides where the outer regions sit.
export const ZONES = {
  lagoon:  { id: 'lagoon',  name: 'Sunlit Shallows',   lv: [1, 9],   fog: 0x1f86a8, fogDeep: 0x0b4a6a, density: 0.019, hunger: 1.0,
             spawns: [['minnow', 6, [10, 18]], ['reeffish', 5, [1, 3]], ['crab', 3, [1, 2]], ['turtle', 2, [1, 1]], ['barracuda', 1.6, [1, 2]]] },
  kelp:    { id: 'kelp',    name: 'Swaying Kelpwood',  lv: [7, 15],  fog: 0x1d7a6a, fogDeep: 0x0b3d3a, density: 0.024, hunger: 1.15,
             spawns: [['minnow', 3, [10, 16]], ['reeffish', 2, [1, 3]], ['eel', 3, [1, 1]], ['grouper', 3, [1, 1]], ['barracuda', 3, [1, 3]], ['turtle', 1, [1, 1]], ['crab', 2, [1, 2]]] },
  ruins:   { id: 'ruins',   name: 'Drowned Colonnade', lv: [13, 23], fog: 0x1a5f9c, fogDeep: 0x0a2c55, density: 0.022, hunger: 1.25,
             spawns: [['redfin', 4, [5, 9]], ['grouper', 2, [1, 1]], ['eel', 2, [1, 1]], ['barracuda', 2, [2, 3]], ['hammer', 2.2, [1, 2]], ['reeffish', 2, [2, 4]], ['minnow', 2, [12, 18]]] },
  glacier: { id: 'glacier', name: 'Shiverdeep Shelf',  lv: [21, 33], fog: 0x2b8fb8, fogDeep: 0x0d3f66, density: 0.02, hunger: 1.4,
             spawns: [['seal', 4, [1, 3]], ['swordfish', 3, [1, 1]], ['hammer', 2, [1, 2]], ['orca', 1, [1, 1]], ['jelly', 2, [3, 6]], ['icefish', 3, [12, 20]]] },
  abyss:   { id: 'abyss',   name: 'The Black Rift',    lv: [31, 46], fog: 0x0a2140, fogDeep: 0x02060f, density: 0.03,  hunger: 1.6,
             spawns: [['angler', 4, [1, 2]], ['squid', 3, [1, 2]], ['jelly', 3, [4, 7]], ['swordfish', 1, [1, 1]], ['eel', 1.5, [1, 1]], ['icefish', 1.5, [10, 16]]] },
};
export const ZONE_ORDER = ['lagoon', 'kelp', 'ruins', 'glacier', 'abyss'];

export const BOSSES = [
  { id: 'gnarljaw',  name: 'GNARLJAW',      title: 'Tyrant of the Shallows', species: 'barracuda', len: 5.2,  lvl: 10, zone: 'lagoon',  lair: [-150, 160],  hpMul: 9,  dmgMul: 1.4, pattern: ['lunge3', 'lunge', 'ring'] },
  { id: 'moray',     name: 'MOTHER MORAY',  title: 'Coil of the Kelpwood',   species: 'eel',       len: 10,   lvl: 16, zone: 'kelp',    lair: [-500, 70],   hpMul: 10, dmgMul: 1.45, pattern: ['lunge', 'summon', 'lunge3', 'ring'], adds: 'eel' },
  { id: 'ironhead',  name: 'IRONHEAD',      title: 'Warden of the Colonnade',species: 'hammer',    len: 11,   lvl: 24, zone: 'ruins',   lair: [520, -30],   hpMul: 10, dmgMul: 1.5, pattern: ['charge', 'ring', 'lunge3', 'summon'], adds: 'redfin' },
  { id: 'frostmaw',  name: 'FROSTMAW',      title: 'Matriarch Under the Ice',species: 'orca',      len: 17,   lvl: 34, zone: 'glacier', lair: [-50, -540],  hpMul: 9,  dmgMul: 1.5, pattern: ['charge', 'lunge', 'ring', 'summon'], adds: 'seal' },
  { id: 'palecoil',  name: 'THE PALE COIL', title: 'That Which Sleeps Below', species: 'squid',    len: 34,   lvl: 47, zone: 'abyss',   lair: [40, 600],    hpMul: 12, dmgMul: 1.55, pattern: ['ink', 'lunge3', 'ring', 'summon', 'charge'], adds: 'angler' },
];

export const STAGES = [
  { name: 'Pup',        cap: 10, color: '#9fd9ff' },
  { name: 'Juvenile',   cap: 16, color: '#7dffb0' },
  { name: 'Adolescent', cap: 24, color: '#ffe066' },
  { name: 'Adult',      cap: 34, color: '#ff9a4a' },
  { name: 'Elder',      cap: 47, color: '#ff5a6a' },
  { name: 'Leviathan',  cap: 60, color: '#c77dff' },
];

export const UPGRADES = [
  { id: 'jaws',     name: 'Serrated Jaws',  icon: '🦷', desc: '+12% bite damage',                       cost: { protein: 22, mineral: 3 },  g: 1.36, max: 40 },
  { id: 'hide',     name: 'Thick Hide',     icon: '🛡', desc: '+12% max health',                        cost: { protein: 18, fat: 5 },      g: 1.36, max: 40 },
  { id: 'fins',     name: 'Sleek Fins',     icon: '〰', desc: '+5% swim speed',                         cost: { protein: 16 },              g: 1.34, max: 30 },
  { id: 'tail',     name: 'Powerful Tail',  icon: '⟆', desc: '+15% stamina, +12% tail whip',           cost: { protein: 10, fat: 8 },      g: 1.36, max: 30 },
  { id: 'gut',      name: 'Iron Gut',       icon: '◍', desc: '+15% hunger capacity, -4% hunger drain', cost: { protein: 26 },              g: 1.36, max: 30 },
  { id: 'metab',    name: 'Metabolism',     icon: '✚', desc: '+12% food healing, +0.2%/s regen',       cost: { protein: 12, fat: 10 },     g: 1.37, max: 30 },
  { id: 'senses',   name: 'Lateral Line',   icon: '◎', desc: '+18% pickup radius, +10% sonar range',   cost: { mineral: 10 },              g: 1.38, max: 25 },
  { id: 'instinct', name: 'Apex Instinct',  icon: '✦', desc: '+10% growth XP, +6% resource gain',      cost: { mineral: 18, mutagen: 2 },  g: 1.4,  max: 30 },
];

export const COLONY = [
  { id: 'remora', name: 'Remora Colony', desc: 'Remoras scavenge protein for you, even while you are away.', res: 'protein', rate: 0.3, cost: { protein: 60 }, g: 1.55, max: 30 },
  { id: 'clams',  name: 'Pearl Clam Beds', desc: 'Clams slowly grow mineral-rich pearls.',                     res: 'mineral', rate: 0.05, cost: { protein: 140, mineral: 15 }, g: 1.6, max: 30 },
  { id: 'blubber',name: 'Seal Rookery',  desc: 'A rookery nearby leaves fat-rich leftovers.',                  res: 'fat',     rate: 0.08, cost: { protein: 200, fat: 40 }, g: 1.6, max: 30 },
];
export const OFFLINE_CAP_SEC = 8 * 3600;

// ---- Mutation cards (booster packs) ----
export const FAMILIES = {
  coral:   { name: 'Coral',   color: '#ff7a45', glow: 0xff6a30, desc: 'Armor, thorns and regeneration' },
  storm:   { name: 'Storm',   color: '#3fe0ff', glow: 0x30d8ff, desc: 'Speed and chain lightning' },
  abyssal: { name: 'Abyssal', color: '#b46bff', glow: 0xa050ff, desc: 'Lifesteal, crits and growth' },
  glacial: { name: 'Glacial', color: '#cfefff', glow: 0xaee6ff, desc: 'Endurance, slows and evasion' },
  neutral: { name: 'Wild',    color: '#9fe870', glow: 0x9fe870, desc: 'Scavenging and raw power' },
};
export const RARITY = {
  C: { name: 'Common',    color: '#b8c4cc', weight: 1 },
  R: { name: 'Rare',      color: '#4fa8ff', weight: 2 },
  E: { name: 'Epic',      color: '#c060ff', weight: 3 },
  L: { name: 'Legendary', color: '#ffb02e', weight: 4 },
};
// fx: stat key -> value per card level
export const CARDS = [
  { id: 'coralplate', fam: 'coral',   r: 'C', name: 'Coralplate Scales', fx: { hpPct: 0.08 },        text: '+{hpPct} max health' },
  { id: 'barbed',     fam: 'coral',   r: 'R', name: 'Barbed Dermis',     fx: { thorns: 0.15 },       text: 'Reflect {thorns} of damage taken' },
  { id: 'mender',     fam: 'coral',   r: 'R', name: 'Reef Mender',       fx: { regen: 0.004 },       text: '+{regen} health regen /s' },
  { id: 'bulwark',    fam: 'coral',   r: 'E', name: 'Bulwark Bone',      fx: { dmgReduce: 0.05 },    text: '-{dmgReduce} damage taken' },
  { id: 'heartreef',  fam: 'coral',   r: 'L', name: 'Heart of the Reef', fx: { hpPct: 0.15 },        text: '+{hpPct} max health. Unlocks THORN SHELL', ability: 'thornshell' },
  { id: 'staticfins', fam: 'storm',   r: 'C', name: 'Static Fins',       fx: { speedPct: 0.05 },     text: '+{speedPct} swim speed' },
  { id: 'chargedbite',fam: 'storm',   r: 'R', name: 'Charged Bite',      fx: { chain: 0.1 },         text: '{chain} chance for bites to chain lightning' },
  { id: 'captail',    fam: 'storm',   r: 'R', name: 'Capacitor Tail',    fx: { whipPct: 0.25 },      text: '+{whipPct} tail whip damage' },
  { id: 'overcurrent',fam: 'storm',   r: 'E', name: 'Overcurrent',       fx: { boostCost: 0.12 },    text: '-{boostCost} boost stamina cost' },
  { id: 'eyestorm',   fam: 'storm',   r: 'L', name: 'Eye of the Storm',  fx: { speedPct: 0.08 },     text: '+{speedPct} speed. Unlocks STORM PULSE', ability: 'stormpulse' },
  { id: 'blackteeth', fam: 'abyssal', r: 'C', name: 'Black Teeth',       fx: { bitePct: 0.07 },      text: '+{bitePct} bite damage' },
  { id: 'bloodthirst',fam: 'abyssal', r: 'R', name: 'Bloodthirst',       fx: { lifesteal: 0.03 },    text: '{lifesteal} lifesteal on bites' },
  { id: 'deephunger', fam: 'abyssal', r: 'R', name: 'Deep Hunger',       fx: { xpPct: 0.12 },        text: '+{xpPct} growth XP' },
  { id: 'predmark',   fam: 'abyssal', r: 'E', name: "Predator's Mark",   fx: { crit: 0.05 },         text: '+{crit} critical bite chance' },
  { id: 'mawrift',    fam: 'abyssal', r: 'L', name: 'Maw of the Rift',   fx: { bitePct: 0.12 },      text: '+{bitePct} bite. Unlocks BLOOD FRENZY', ability: 'frenzy' },
  { id: 'rimegut',    fam: 'glacial', r: 'C', name: 'Rime Gut',          fx: { hungerDrain: 0.07 },  text: '-{hungerDrain} hunger drain' },
  { id: 'coldblood',  fam: 'glacial', r: 'R', name: 'Cold Blood',        fx: { staminaPct: 0.12 },   text: '+{staminaPct} stamina' },
  { id: 'frostbite',  fam: 'glacial', r: 'R', name: 'Frostbite',         fx: { slow: 0.08 },         text: 'Bites slow prey by {slow}' },
  { id: 'glacialinst',fam: 'glacial', r: 'E', name: 'Glacial Instinct',  fx: { dodgeCd: 0.1 },       text: '-{dodgeCd} dodge cooldown' },
  { id: 'heartwinter',fam: 'glacial', r: 'L', name: 'Heart of Winter',   fx: { staminaPct: 0.15 },   text: '+{staminaPct} stamina. Unlocks FROST NOVA', ability: 'frostnova' },
  { id: 'scavenger',  fam: 'neutral', r: 'C', name: 'Scavenger',         fx: { resPct: 0.08 },       text: '+{resPct} resource gain' },
  { id: 'magsense',   fam: 'neutral', r: 'C', name: 'Magnetic Sense',    fx: { magnetPct: 0.15 },    text: '+{magnetPct} pickup radius' },
  { id: 'pearldiver', fam: 'neutral', r: 'R', name: 'Pearl Diver',       fx: { cachePct: 0.2 },      text: '+{cachePct} sunken cache loot' },
  { id: 'bloodline',  fam: 'neutral', r: 'E', name: 'Apex Bloodline',    fx: { allPct: 0.05 },       text: '+{allPct} bite damage and health' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
// copies needed (cumulative) to reach level n (index = level)
export const CARD_LEVEL_COPIES = [0, 1, 3, 6, 11, 19, 31, 50];

export const ABILITIES = {
  thornshell: { name: 'Thorn Shell', fam: 'coral',   cd: 22, desc: 'For 6s take 50% less damage and reflect 100% of it.' },
  stormpulse: { name: 'Storm Pulse', fam: 'storm',   cd: 14, desc: 'Discharge lightning into everything nearby and stun it.' },
  frenzy:     { name: 'Blood Frenzy',fam: 'abyssal', cd: 24, desc: 'For 8s bite 60% harder and 40% faster, with lifesteal.' },
  frostnova:  { name: 'Frost Nova',  fam: 'glacial', cd: 18, desc: 'Freeze nearby creatures solid for 4s.' },
};

export const PACKS = [
  { id: 'reef',  name: 'Reef Pack',      cards: 3, cost: { protein: 70, fat: 20 },  g: 1.10, odds: { C: 72, R: 24, E: 4, L: 0 },  color: '#2ec4b6', unlock: 0, desc: '3 mutations. Mostly common.' },
  { id: 'deep',  name: 'Deep Pack',      cards: 4, cost: { mineral: 45, mutagen: 6 }, g: 1.08, odds: { C: 45, R: 37, E: 14, L: 4 }, color: '#5a6cff', unlock: 0, guarantee: 'R', desc: '4 mutations. Rare or better guaranteed.' },
  { id: 'levi',  name: 'Leviathan Pack', cards: 5, cost: { mutagen: 28, fat: 120 },  g: 1.07, odds: { C: 18, R: 40, E: 30, L: 12 }, color: '#ffb02e', unlock: 2, guarantee: 'E', desc: '5 mutations. Epic or better guaranteed. Unlocks after the 2nd apex.' },
];
