// campaign.js — the Nine Skies ladder: nine Keepers, each with her own
// themed deck, Moonheart total, trait and temperament. Progress (unlocked
// skies, cleared skies, chosen deck) persists in localStorage.

export const SKIES = [
  {
    n: 1, name: 'Dawnstep Meadows', keeper: 'Pella', title: 'Keeper of First Light',
    suit: 'star', life: 16, aggression: 0.25, removal: 0.3,
    trait: { kind: 'mend', text: 'Gentle Dawn — Pella mends 1 each round.' },
    blurb: 'A kind first Keeper. Learn the lanes; she will not punish mistakes.',
    reward: 'Title: Dawnwalker',
    tip: 'Summon into the DAWN lane with Comet beasts for +1 power, and end your turn to attack.',
    quote: '“Oh! A challenger. Do mind the lambs.”',
    spec: [['dawn-lamb',3],['gilded-crane',3],['aurora-deer',3],['dusk-moth',2],['veil-cat',2],
           ['cinder-pup',2],['ember-fox',2],['tide-imp',2],['starblessing',2],['mist-eel',1],
           ['kindle-sprite',1],['moonbite',1]],
  },
  {
    n: 2, name: 'Emberfall Reach', keeper: 'Vex', title: 'Keeper of Cinders',
    suit: 'comet', life: 24, aggression: 0.75, removal: 0.4,
    trait: { kind: 'empower', suit: 'comet', text: 'Emberheart — Vex’s Comet beasts strike with +1 power.' },
    blurb: 'All speed and sparks. If you dawdle, the Reach burns you down.',
    reward: 'Title: Cinderproof',
    tip: 'Trade early instead of racing: kill her Swift beasts before they strike twice.',
    quote: '“Catch me if you can, little spark.”',
    spec: [['kindle-sprite',3],['cinder-pup',3],['ember-fox',3],['ash-cheetah',2],['flare-hawk',2],
           ['meteor-boar',1],['cometfall',2],['mist-eel',2],['tide-imp',2],['undertow',2],
           ['dawn-lamb',2]],
  },
  {
    n: 3, name: 'Tideglass Shallows', keeper: 'Maris', title: 'Keeper of Currents',
    suit: 'wave', life: 27, aggression: 0.45, removal: 0.65,
    trait: { kind: 'insight', text: 'Deep Current — Maris draws an extra card every second round.' },
    blurb: 'Venom and freeze. Her small beasts slay your giants.',
    reward: 'Title: Tidecaller',
    tip: 'Do not feed one huge beast to her venom — spread power across all three lanes.',
    quote: '“The tide always collects its due.”',
    spec: [['mist-eel',3],['tide-imp',3],['mirror-siren',2],['reef-serpent',3],['riptide-shark',2],
           ['undertow',3],['second-wind',1],['maelstrom',2],['veil-cat',2],['moonbite',2],
           ['storm-kraken',1]],
  },
  {
    n: 4, name: 'Moonveil Hollow', keeper: 'Sable', title: 'Keeper of the Veil',
    suit: 'moon', life: 27, aggression: 0.4, removal: 0.7,
    trait: { kind: 'mend', text: 'Veil’s Tithe — Sable mends 1 each round.' },
    blurb: 'She drains what she wounds. Every point of damage races her healing.',
    reward: 'Title: Veilpiercer',
    tip: 'Burst beats drain: save Cometfall-style removal for her Night Owls and Stags.',
    quote: '“Your heartbeat is so… borrowable.”',
    spec: [['dusk-moth',3],['veil-cat',3],['grave-bat',3],['night-owl',2],['selene-priestess',2],
           ['umbral-stag',1],['moonbite',3],['umbral-grasp',1],['dawn-lamb',2],['aegis-turtle',2],
           ['celestial-mend',1],['mirror-siren',1]],
  },
  {
    n: 5, name: 'Gilded Zenith', keeper: 'Auriel', title: 'Keeper of the Aegis',
    suit: 'star', life: 21, aggression: 0.35, removal: 0.6,
    trait: { kind: 'mend', text: 'Zenith’s Mercy — Auriel mends 1 each round.' },
    blurb: 'Shield upon shield. The first hit never counts here.',
    reward: 'Title: Aegisbreaker',
    tip: 'Pop shields with cheap beasts or spells first, then commit your heavy hitters.',
    quote: '“Break upon the Zenith, challenger.”',
    spec: [['dawn-lamb',3],['aurora-deer',2],['gilded-crane',2],['aegis-turtle',2],['aurora-deer',1],
           ['mist-eel',1],['starblessing',2],['kindle-sprite',1],['night-owl',2],
           ['ember-fox',2],['tide-imp',2],
           ['selene-priestess',1],['umbral-stag',1],['moonbite',1],['aegis-lioness',1],['choir-of-dawn',1]],
  },
  {
    n: 6, name: 'Stormcrown Peaks', keeper: 'Tempest', title: 'Keeper of Thunder',
    suit: 'wave', life: 28, aggression: 0.8, removal: 0.75,
    trait: { kind: 'energy', text: 'Stormfed — Tempest’s Starlight grows to 9.' },
    blurb: 'Freeze, venom and a Kraken in the clouds. Nothing stays ready for long.',
    reward: 'Title: Stormrider',
    tip: 'Swift beasts attack before she can freeze them — Comet Rush shines here.',
    quote: '“Thunder answers only to me.”',
    spec: [['mist-eel',2],['tide-imp',2],['mirror-siren',2],['reef-serpent',2],['riptide-shark',2],
           ['storm-kraken',1],['undertow',3],['second-wind',2],['maelstrom',2],['ember-fox',2],
           ['ash-cheetah',2],['cometfall',2],['storm-choir',1],['tide-lynx',1]],
  },
  {
    n: 7, name: 'Pyre of the Ninth Sun', keeper: 'Ignara', title: 'Keeper of the Pyre',
    suit: 'comet', life: 30, aggression: 0.9, removal: 0.8,
    trait: { kind: 'empower', suit: 'comet', text: 'Pyreheart — Ignara’s Comet beasts strike with +1 power.' },
    blurb: 'A Titan tends this fire. Her burn alone can end a slow deck.',
    reward: 'Title: Sunforged',
    tip: 'Keep your Moonheart high with Moon/Star healing; race only with a full board.',
    quote: '“Everything burns. Some things shine first.”',
    spec: [['kindle-sprite',2],['cinder-pup',2],['ember-fox',3],['ash-cheetah',2],['flare-hawk',3],
           ['meteor-boar',2],['solar-drake',1],['pyre-titan',1],['cometfall',3],['supernova',1],
           ['mist-eel',2],['undertow',2],['ash-wyvern',1],['wildfire-choir',1]],
  },
  {
    n: 8, name: 'Abyssal Trench', keeper: 'Nerezza', title: 'Keeper of the Deep',
    suit: 'moon', life: 31, aggression: 0.55, removal: 0.9,
    trait: { kind: 'insight', text: 'Abyssal Memory — Nerezza draws an extra card every second round.' },
    blurb: 'What dies in the Trench returns. Kill things twice, or not at all.',
    reward: 'Title: Deepwalker',
    tip: 'Save removal for the Revenant’s second life — or freeze it and go around.',
    quote: '“Death is merely a change of depth.”',
    spec: [['dusk-moth',2],['veil-cat',3],['grave-bat',2],['night-owl',2],['selene-priestess',2],
           ['umbral-stag',2],['void-revenant',1],['eclipse-wyrm',1],['moonbite',2],['umbral-grasp',2],
           ['mirror-siren',2],['reef-serpent',1],['undertow',2],['veil-warden',1],['dream-eater',1]],
  },
  {
    n: 9, name: 'Throne of the Nine Skies', keeper: 'Seraphelle', title: 'First Keeper, Warden of All Skies',
    suit: 'star', life: 28, aggression: 0.7, removal: 1.0,
    trait: { kind: 'energy', text: 'Crown of Stars — Seraphelle’s Starlight grows to 9.' },
    blurb: 'Every suit, every trick, one throne. The Menagerie itself fights for her.',
    reward: 'Title: Keeper of the Nine Skies',
    tip: 'Trigger Resonance every round you can — two cards of one suit is your edge.',
    quote: '“Nine skies. One challenger. Begin.”',
    spec: [['solar-drake',1],['eclipse-wyrm',1],['sunforge-golem',1],['storm-kraken',1],
           ['ember-fox',2],['night-owl',2],['halo-lion',2],['reef-serpent',2],
           ['cometfall',2],['moonbite',2],['starblessing',2],['undertow',2],
           ['veil-cat',2],['dawn-lamb',2],['queen-of-eclipses',1],['first-star-seraph',1]],
  },
];

export const skyByN = (n) => SKIES.find((s) => s.n === n) ?? SKIES[0];
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

// ---- persistent progress -------------------------------------------------
const KEY = 'sky-menagerie-progress-v2';
const fallback = { unlocked: 1, cleared: [], deckId: 'comet-rush', skyN: 1, wins: 0, duels: 0, relics: [], endless: 0 };

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...fallback };
    const p = { ...fallback, ...JSON.parse(raw) };
    p.unlocked = Math.min(9, Math.max(1, p.unlocked | 0));
    p.cleared = Array.isArray(p.cleared) ? p.cleared.filter((n) => n >= 1 && n <= 9) : [];
    p.relics = Array.isArray(p.relics) ? p.relics : [];
    p.endless = Math.max(0, p.endless | 0);
    return p;
  } catch { return { ...fallback }; }
}

export function saveProgress(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ }
}

// Record a finished duel; returns {newlyUnlocked: sky|null, firstClear}.
export function recordResult(p, skyN, won) {
  p.duels += 1;
  let newlyUnlocked = null;
  let firstClear = false;
  if (won) {
    p.wins += 1;
    if (!p.cleared.includes(skyN)) { p.cleared.push(skyN); firstClear = true; }
    if (skyN >= p.unlocked && skyN < 9) {
      p.unlocked = skyN + 1;
      newlyUnlocked = skyByN(skyN + 1);
    }
  }
  saveProgress(p);
  return { newlyUnlocked, firstClear };
}
