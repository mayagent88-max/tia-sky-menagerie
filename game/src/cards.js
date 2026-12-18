// cards.js — the Sky Menagerie card pool: 64 original cards across four
// suits (Comet, Moon, Star, Wave), three rarities, seven abilities, and
// procedural SVG art that varies per card (species silhouette, palette,
// backdrop motif; legendaries get sunburst rays and a crown).

export const SUITS = {
  comet: { glyph: '▲', color: '#ff7a3c', deep: '#7a2d05', name: 'Comet',
           resonance: 'deal 2 damage to the enemy Moonheart' },
  moon:  { glyph: '☾', color: '#b388ff', deep: '#3d1e7a', name: 'Moon',
           resonance: 'mend your Moonheart for 3' },
  star:  { glyph: '★', color: '#ffd54a', deep: '#7a5a05', name: 'Star',
           resonance: 'your beasts gain +1/+1' },
  wave:  { glyph: '≈', color: '#2fd4c4', deep: '#065a52', name: 'Wave',
           resonance: 'draw a card and regain 1 Starlight' },
};

export const RARITIES = {
  common:    { name: 'Common',    gem: '●', color: '#9a8f7a' },
  rare:      { name: 'Rare',      gem: '◆', color: '#4db2ff' },
  legendary: { name: 'Legendary', gem: '✦', color: '#ffb52e' },
};

// kind: 'beast' | 'spell'. Abilities: swift, shield, venom, drain, echo,
// thorns (attacker takes 2), rebirth (first death returns at 1 health),
// surge (on-play effect in `surge`), spell effect in `spell` (+`amount`).
// look: species silhouette for the generated art.
export const CARD_POOL = [
  // ---- Comet: fast strikers, burn, first blood ----
  { id:'kindle-sprite', name:'Kindle Sprite', suit:'comet', kind:'beast', rarity:'common',    cost:1, power:1, health:1, ability:'surge', surge:'burn1', look:'sprite', text:'<b>Surge</b> — singe the enemy for 1.' },
  { id:'cinder-pup',    name:'Cinder Pup',    suit:'comet', kind:'beast', rarity:'common',    cost:1, power:2, health:1, ability:'swift',  look:'pup',    text:'<b>Swift</b> — attacks at once.' },
  { id:'ember-fox',     name:'Ember Fox',     suit:'comet', kind:'beast', rarity:'common',    cost:2, power:3, health:2, ability:'swift',  look:'fox',    text:'<b>Swift</b> — attacks at once.' },
  { id:'ash-cheetah',   name:'Ash Cheetah',   suit:'comet', kind:'beast', rarity:'common',    cost:3, power:4, health:2, ability:'swift',  look:'cheetah',text:'<b>Swift</b> — attacks at once.' },
  { id:'flare-hawk',    name:'Flare Hawk',    suit:'comet', kind:'beast', rarity:'rare',      cost:3, power:4, health:3, ability:'surge', surge:'burn1', look:'hawk', text:'<b>Surge</b> — singe the enemy for 1.' },
  { id:'meteor-boar',   name:'Meteor Boar',   suit:'comet', kind:'beast', rarity:'rare',      cost:4, power:5, health:4, ability:'thorns', look:'boar',   text:'<b>Thorns</b> — its attacker takes 2.' },
  { id:'solar-drake',   name:'Solar Drake',   suit:'comet', kind:'beast', rarity:'legendary', cost:6, power:7, health:6, ability:'swift',  look:'drake',  text:'<b>Swift</b> — attacks at once.' },
  { id:'pyre-titan',    name:'Pyre Titan',    suit:'comet', kind:'beast', rarity:'legendary', cost:7, power:8, health:7, ability:'surge', surge:'burn2', look:'titan', text:'<b>Surge</b> — burn the enemy for 2.' },
  { id:'cometfall',     name:'Cometfall',     suit:'comet', kind:'spell', rarity:'rare',      cost:3, spell:'damage', amount:3, look:'spell', text:'Deal <b>3 damage</b> to a beast.' },
  { id:'supernova',     name:'Supernova',     suit:'comet', kind:'spell', rarity:'legendary', cost:5, spell:'damage', amount:5, look:'spell', text:'Deal <b>5 damage</b> to a beast.' },
  // ---- Moon: drain, echo, things that return ----
  { id:'dusk-moth',     name:'Dusk Moth',     suit:'moon', kind:'beast', rarity:'common',    cost:1, power:1, health:2, ability:'drain',  look:'moth',   text:'<b>Drain</b> — heals you as it strikes.' },
  { id:'veil-cat',      name:'Veil Cat',      suit:'moon', kind:'beast', rarity:'common',    cost:2, power:2, health:3, ability:'echo',   look:'cat',    text:'<b>Echo</b> — draw a card when it falls.' },
  { id:'grave-bat',     name:'Grave Bat',     suit:'moon', kind:'beast', rarity:'common',    cost:2, power:2, health:2, ability:'drain',  look:'bat',    text:'<b>Drain</b> — heals you as it strikes.' },
  { id:'night-owl',     name:'Night Owl',     suit:'moon', kind:'beast', rarity:'rare',      cost:3, power:3, health:4, ability:'drain',  look:'owl',    text:'<b>Drain</b> — heals you as it strikes.' },
  { id:'selene-priestess', name:'Selene Priestess', suit:'moon', kind:'beast', rarity:'rare', cost:4, power:3, health:5, ability:'surge', surge:'heal3', look:'priestess', text:'<b>Surge</b> — mend your Moonheart for 3.' },
  { id:'umbral-stag',   name:'Umbral Stag',   suit:'moon', kind:'beast', rarity:'rare',      cost:5, power:5, health:6, ability:'drain',  look:'stag',   text:'<b>Drain</b> — heals you as it strikes.' },
  { id:'void-revenant', name:'Void Revenant', suit:'moon', kind:'beast', rarity:'legendary', cost:6, power:6, health:6, ability:'rebirth',look:'revenant', text:'<b>Rebirth</b> — first death returns at 1.' },
  { id:'eclipse-wyrm',  name:'Eclipse Wyrm',  suit:'moon', kind:'beast', rarity:'legendary', cost:7, power:8, health:8, ability:'echo',   look:'wyrm',   text:'<b>Echo</b> — draw a card when it falls.' },
  { id:'moonbite',      name:'Moonbite',      suit:'moon', kind:'spell', rarity:'common',    cost:2, spell:'drain', amount:2, look:'spell', text:'Deal <b>2 damage</b> to a beast. Heal 2.' },
  { id:'umbral-grasp',  name:'Umbral Grasp',  suit:'moon', kind:'spell', rarity:'rare',      cost:4, spell:'drain', amount:4, look:'spell', text:'Deal <b>4 damage</b> to a beast. Heal 4.' },
  // ---- Star: shields, mending, patient walls ----
  { id:'dawn-lamb',     name:'Dawn Lamb',     suit:'star', kind:'beast', rarity:'common',    cost:1, power:1, health:3, ability:'shield', look:'lamb',   text:'<b>Shield</b> — ignores the first hit.' },
  { id:'gilded-crane',  name:'Gilded Crane',  suit:'star', kind:'beast', rarity:'common',    cost:2, power:2, health:4, ability:'surge', surge:'heal2', look:'crane', text:'<b>Surge</b> — mend your Moonheart for 2.' },
  { id:'aurora-deer',   name:'Aurora Deer',   suit:'star', kind:'beast', rarity:'common',    cost:2, power:2, health:3, ability:'shield', look:'deer',   text:'<b>Shield</b> — ignores the first hit.' },
  { id:'aegis-turtle',  name:'Aegis Turtle',  suit:'star', kind:'beast', rarity:'rare',      cost:3, power:2, health:6, ability:'shield', look:'turtle', text:'<b>Shield</b> — ignores the first hit.' },
  { id:'halo-lion',     name:'Halo Lion',     suit:'star', kind:'beast', rarity:'rare',      cost:5, power:5, health:7, ability:'shield', look:'lion',   text:'<b>Shield</b> — ignores the first hit.' },
  { id:'sunforge-golem',name:'Sunforge Golem',suit:'star', kind:'beast', rarity:'rare',      cost:5, power:4, health:8, ability:'thorns', look:'golem',  text:'<b>Thorns</b> — its attacker takes 2.' },
  { id:'dawn-seraph',   name:'Dawn Seraph',   suit:'star', kind:'beast', rarity:'legendary', cost:7, power:7, health:8, ability:'shield', look:'seraph', text:'<b>Shield</b> — ignores the first hit.' },
  { id:'zenith-whale',  name:'Zenith Whale',  suit:'star', kind:'beast', rarity:'legendary', cost:8, power:8, health:11, ability:'surge', surge:'heal4', look:'whale', text:'<b>Surge</b> — mend your Moonheart for 4.' },
  { id:'starblessing',  name:'Starblessing',  suit:'star', kind:'spell', rarity:'common',    cost:2, spell:'buff22', look:'spell', text:'Give a friendly beast <b>+2/+2</b>.' },
  { id:'celestial-mend',name:'Celestial Mend',suit:'star', kind:'spell', rarity:'rare',      cost:3, spell:'mend', look:'spell', text:'Heal <b>6</b>. Draw a card.' },
  // ---- Wave: venom, freeze, card tricks ----
  { id:'mist-eel',      name:'Mist Eel',      suit:'wave', kind:'beast', rarity:'common',    cost:1, power:1, health:1, ability:'venom',  look:'eel',    text:'<b>Venom</b> — slays anything it wounds.' },
  { id:'tide-imp',      name:'Tide Imp',      suit:'wave', kind:'beast', rarity:'common',    cost:2, power:2, health:2, ability:'surge', surge:'draw1', look:'imp', text:'<b>Surge</b> — draw a card.' },
  { id:'mirror-siren',  name:'Mirror Siren',  suit:'wave', kind:'beast', rarity:'common',    cost:3, power:2, health:4, ability:'echo',   look:'siren',  text:'<b>Echo</b> — draw a card when it falls.' },
  { id:'reef-serpent',  name:'Reef Serpent',  suit:'wave', kind:'beast', rarity:'rare',      cost:3, power:2, health:4, ability:'venom',  look:'serpent',text:'<b>Venom</b> — slays anything it wounds.' },
  { id:'riptide-shark', name:'Riptide Shark', suit:'wave', kind:'beast', rarity:'rare',      cost:4, power:5, health:3, ability:'swift',  look:'shark',  text:'<b>Swift</b> — attacks at once.' },
  { id:'storm-kraken',  name:'Storm Kraken',  suit:'wave', kind:'beast', rarity:'legendary', cost:6, power:6, health:8, ability:'surge', surge:'freeze', look:'kraken', text:'<b>Surge</b> — freeze the beast across.' },
  { id:'abyss-leviathan', name:'Abyss Leviathan', suit:'wave', kind:'beast', rarity:'legendary', cost:8, power:9, health:9, ability:'rebirth', look:'leviathan', text:'<b>Rebirth</b> — first death returns at 1.' },
  { id:'undertow',      name:'Undertow',      suit:'wave', kind:'spell', rarity:'common',    cost:1, spell:'freeze', look:'spell', text:'<b>Freeze</b> an enemy beast a round.' },
  { id:'second-wind',   name:'Second Wind',   suit:'wave', kind:'spell', rarity:'common',    cost:2, spell:'draw2', look:'spell', text:'Draw <b>2 cards</b>.' },
  { id:'maelstrom',     name:'Maelstrom',     suit:'wave', kind:'spell', rarity:'rare',      cost:4, spell:'nova', amount:2, look:'spell', text:'Deal <b>2 damage</b> to all enemy beasts.' },
  // ---- v3 expansion: Choir / Aegis / Ward + new surges & spells ----
  { id:'spark-lynx', name:'Spark Lynx', suit:'comet', kind:'beast', rarity:'common', cost:2, power:3, health:2, ability:'choir', look:'cheetah', text:'<b>Choir</b> — other friendly beasts +1 power.' },
  { id:'ash-wyvern', name:'Ash Wyvern', suit:'comet', kind:'beast', rarity:'rare', cost:5, power:6, health:4, ability:'swift', look:'drake', text:'<b>Swift</b> — attacks at once.' },
  { id:'cinder-oracle', name:'Cinder Oracle', suit:'comet', kind:'beast', rarity:'rare', cost:3, power:3, health:3, ability:'surge', surge:'draw1', look:'owl', text:'<b>Surge</b> — draw a card.' },
  { id:'dawnbrand', name:'Dawnbrand', suit:'comet', kind:'spell', rarity:'common', cost:2, spell:'damage', amount:2, look:'spell', text:'Deal <b>2 damage</b> to a beast.' },
  { id:'wildfire-choir', name:'Wildfire Choir', suit:'comet', kind:'beast', rarity:'rare', cost:4, power:4, health:4, ability:'choir', look:'sprite', text:'<b>Choir</b> — other friendly beasts +1 power.' },
  { id:'ninth-sun-phoenix', name:'Ninth-Sun Phoenix', suit:'comet', kind:'beast', rarity:'legendary', cost:7, power:7, health:7, ability:'rebirth', look:'hawk', text:'<b>Rebirth</b> — first death returns at 1.' },
  { id:'moonlit-fox', name:'Moonlit Fox', suit:'moon', kind:'beast', rarity:'common', cost:2, power:2, health:3, ability:'drain', look:'fox', text:'<b>Drain</b> — heals you as it strikes.' },
  { id:'grave-choir', name:'Grave Choir', suit:'moon', kind:'beast', rarity:'rare', cost:4, power:3, health:5, ability:'choir', look:'priestess', text:'<b>Choir</b> — other friendly beasts +1 power.' },
  { id:'veil-warden', name:'Veil Warden', suit:'moon', kind:'beast', rarity:'rare', cost:4, power:3, health:6, ability:'aegis', look:'golem', text:'<b>Aegis</b> — Shield, and Thorns bite for 2.' },
  { id:'lunar-tide', name:'Lunar Tide', suit:'moon', kind:'spell', rarity:'rare', cost:3, spell:'drain', amount:3, look:'spell', text:'Deal <b>3 damage</b> to a beast. Heal 3.' },
  { id:'dream-eater', name:'Dream Eater', suit:'moon', kind:'beast', rarity:'rare', cost:5, power:5, health:5, ability:'drain', look:'bat', text:'<b>Drain</b> — heals you as it strikes.' },
  { id:'queen-of-eclipses', name:'Queen of Eclipses', suit:'moon', kind:'beast', rarity:'legendary', cost:8, power:8, health:9, ability:'surge', surge:'heal5', look:'priestess', text:'<b>Surge</b> — mend your Moonheart for 5.' },
  { id:'starlight-foal', name:'Starlight Foal', suit:'star', kind:'beast', rarity:'common', cost:2, power:2, health:3, ability:'shield', look:'deer', text:'<b>Shield</b> — ignores the first hit.' },
  { id:'choir-of-dawn', name:'Choir of Dawn', suit:'star', kind:'beast', rarity:'common', cost:3, power:2, health:4, ability:'choir', look:'seraph', text:'<b>Choir</b> — other friendly beasts +1 power.' },
  { id:'aegis-lioness', name:'Aegis Lioness', suit:'star', kind:'beast', rarity:'rare', cost:4, power:4, health:6, ability:'aegis', look:'lion', text:'<b>Aegis</b> — Shield, and Thorns bite for 2.' },
  { id:'radiant-ward', name:'Radiant Ward', suit:'star', kind:'spell', rarity:'rare', cost:2, spell:'buff33', look:'spell', text:'Give a friendly beast <b>+3/+3</b>.' },
  { id:'zenith-oracle', name:'Zenith Oracle', suit:'star', kind:'beast', rarity:'rare', cost:4, power:3, health:5, ability:'surge', surge:'draw2', look:'owl', text:'<b>Surge</b> — draw 2 cards.' },
  { id:'first-star-seraph', name:'First-Star Seraph', suit:'star', kind:'beast', rarity:'legendary', cost:8, power:8, health:10, ability:'aegis', look:'seraph', text:'<b>Aegis</b> — Shield, and Thorns bite for 2.' },
  { id:'tide-lynx', name:'Tide Lynx', suit:'wave', kind:'beast', rarity:'common', cost:2, power:3, health:2, ability:'venom', look:'cheetah', text:'<b>Venom</b> — slays anything it wounds.' },
  { id:'storm-choir', name:'Storm Choir', suit:'wave', kind:'beast', rarity:'rare', cost:4, power:3, health:4, ability:'choir', look:'siren', text:'<b>Choir</b> — other friendly beasts +1 power.' },
  { id:'abyss-warden', name:'Abyss Warden', suit:'wave', kind:'beast', rarity:'rare', cost:5, power:4, health:7, ability:'ward', look:'kraken', text:'<b>Ward</b> — spells cannot wound it.' },
  { id:'stillwater', name:'Stillwater', suit:'wave', kind:'spell', rarity:'rare', cost:3, spell:'freezeAll', look:'spell', text:'<b>Freeze</b> all enemy beasts a round.' },
  { id:'deep-oracle', name:'Deep Oracle', suit:'wave', kind:'beast', rarity:'rare', cost:3, power:2, health:4, ability:'surge', surge:'draw2', look:'siren', text:'<b>Surge</b> — draw 2 cards.' },
  { id:'mother-of-tides', name:'Mother of Tides', suit:'wave', kind:'beast', rarity:'legendary', cost:8, power:8, health:10, ability:'surge', surge:'freezeAll', look:'leviathan', text:'<b>Surge</b> — freeze all enemy beasts.' },
];


export const cardById = (id) => CARD_POOL.find((c) => c.id === id);

// Build a shuffled deck from a spec of [cardId, copies] pairs.
export function buildDeckFromSpec(spec, rng) {
  const deck = [];
  for (const [id, copies] of spec) {
    const base = cardById(id);
    if (!base) throw new Error(`unknown card id in deck spec: ${id}`);
    for (let i = 0; i < copies; i++) deck.push({ ...base });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export const deckSize = (spec) => spec.reduce((n, [, c]) => n + c, 0);

// ---- generated art -------------------------------------------------------
// Every card draws its own creature: species silhouette chosen by `look`,
// palette and backdrop motif seeded by card id, rarity aura on top.
function hashCode(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seeded(seed) {
  let a = seed;
  return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
}

const PALETTES = {
  comet: [['#e85d04','#ffb37a','#ffd54a'], ['#d9480f','#ffc46b','#ffe9a8'], ['#f4760b','#ffd8a8','#ff7a3c']],
  moon:  [['#5b3aa8','#b388ff','#e9dcff'], ['#4a2a8a','#9d7bff','#d9c8ff'], ['#6d3fc0','#cdb2ff','#fff0ff']],
  star:  [['#e8a013','#f7c948','#fff3c4'], ['#d98e04','#ffd54a','#fff8e0'], ['#c98f1d','#ffe9a8','#ffffff']],
  wave:  [['#0e8a7d','#2fd4c4','#c8fff6'], ['#0a6e8a','#3cc8e8','#d8f6ff'], ['#0e7a5a','#2fe8a8','#e0fff2']],
};

export function cardArt(card) {
  const s = SUITS[card.suit];
  const rnd = seeded(hashCode(card.id));
  const pal = PALETTES[card.suit][Math.floor(rnd() * 3)];
  const stars = Array.from({ length: 15 }, () =>
    `<circle cx="${(rnd() * 120).toFixed(1)}" cy="${(rnd() * 66).toFixed(1)}" r="${(0.6 + rnd() * 1.3).toFixed(1)}" fill="#fff" opacity="${(0.3 + rnd() * 0.6).toFixed(2)}"/>`).join('');
  // Layered sky: a low sun/moon disc, drifting cloud banks, a dark ridge
  // line and a soft ground shadow so the beast sits in a place, not a void.
  const discX = 18 + rnd() * 84, discY = 10 + rnd() * 12;
  const disc = card.suit === 'moon'
    ? `<circle cx="${discX.toFixed(0)}" cy="${discY.toFixed(0)}" r="10" fill="${pal[2]}" opacity=".85"/><circle cx="${(discX + 5).toFixed(0)}" cy="${(discY - 3).toFixed(0)}" r="8.6" fill="${s.deep}" opacity=".9"/>`
    : `<circle cx="${discX.toFixed(0)}" cy="${discY.toFixed(0)}" r="9" fill="${pal[2]}" opacity=".8"/><circle cx="${discX.toFixed(0)}" cy="${discY.toFixed(0)}" r="13" fill="none" stroke="${pal[1]}" stroke-width="1.6" opacity=".55"/>`;
  const clouds = `<g fill="#ffffff" opacity=".16">
      <ellipse cx="${(14 + rnd() * 20).toFixed(0)}" cy="${(16 + rnd() * 10).toFixed(0)}" rx="17" ry="4.6"/>
      <ellipse cx="${(78 + rnd() * 28).toFixed(0)}" cy="${(24 + rnd() * 12).toFixed(0)}" rx="20" ry="5.2"/>
      <ellipse cx="${(38 + rnd() * 40).toFixed(0)}" cy="58" rx="30" ry="6" opacity=".7"/></g>`;
  const ridge = `<path d="M0 66 L0 54 L16 46 L30 53 L46 43 L62 52 L78 44 L94 53 L108 47 L120 54 L120 66Z" fill="#0b0830" opacity=".55"/>
    <path d="M0 66 L0 60 Q30 52 60 59 T120 58 L120 66Z" fill="${pal[0]}" opacity=".35"/>`;
  const sparkles = Array.from({ length: 5 }, () => {
    const x = (rnd() * 112 + 4).toFixed(0), y = (rnd() * 44 + 4).toFixed(0);
    return `<path d="M${x} ${y - 4} L${+x + 1.4} ${y} L${x} ${+y + 4} L${x - 1.4} ${y}Z" fill="#fff" opacity=".75"/>`;
  }).join('');
  const body = card.kind === 'spell' ? spellShape(card, pal, rnd) : beastShape(card, pal);
  const crown = card.rarity === 'legendary'
    ? `<g transform="translate(60 7)"><path d="M-13 8 L-16 -4 L-6 3 L0 -9 L6 3 L16 -4 L13 8 Z" fill="#ffb52e" stroke="#8a5f0e" stroke-width="1.2"/></g>` : '';
  return `<svg viewBox="0 0 120 66" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="g-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${s.deep}"/><stop offset=".55" stop-color="${pal[0]}" stop-opacity=".55"/><stop offset="1" stop-color="#0b0830"/>
    </linearGradient>
    <radialGradient id="h-${card.id}" cx=".5" cy=".45" r=".58">
      <stop offset="0" stop-color="${s.color}" stop-opacity=".8"/>
      <stop offset="1" stop-color="${s.color}" stop-opacity="0"/>
    </radialGradient></defs>
    <rect width="120" height="66" fill="url(#g-${card.id})"/>
    ${disc}<circle cx="60" cy="34" r="35" fill="url(#h-${card.id})"/>
    ${backdrop(card, rnd, pal)}${stars}${sparkles}${clouds}${ridge}
    <ellipse cx="60" cy="61" rx="30" ry="4.4" fill="#000" opacity=".35"/>
    <text x="112" y="62" text-anchor="middle" font-size="17" fill="${s.color}" opacity=".4">${s.glyph}</text>
    ${body}${crown}
  </svg>`;
}

function backdrop(card, rnd, pal) {
  if (card.rarity === 'legendary') { // sunburst rays
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      rays += `<path d="M60 34 L${(60 + Math.cos(a - .09) * 72).toFixed(1)} ${(34 + Math.sin(a - .09) * 72).toFixed(1)} L${(60 + Math.cos(a + .09) * 72).toFixed(1)} ${(34 + Math.sin(a + .09) * 72).toFixed(1)} Z" fill="${pal[2]}" opacity=".16"/>`;
    }
    return rays;
  }
  const kind = Math.floor(rnd() * 4);
  if (kind === 0) return `<circle cx="60" cy="34" r="27" fill="none" stroke="${pal[1]}" stroke-width="2" opacity=".55"/><circle cx="60" cy="34" r="21" fill="none" stroke="${pal[2]}" stroke-width="1.2" opacity=".5"/>`;
  if (kind === 1) return `<path d="M88 6 A30 30 0 1 0 88 62 A24 24 0 1 1 88 6Z" fill="${pal[2]}" opacity=".5"/>`;
  if (kind === 2) return `<path d="M-4 52 Q16 40 36 50 T76 50 T116 48 L124 66 L-4 66Z" fill="${pal[0]}" opacity=".55"/><path d="M-4 58 Q20 48 44 56 T92 56 T124 54 L124 66 L-4 66Z" fill="${pal[1]}" opacity=".4"/>`;
  return `<path d="M60 2 L66 20 L85 14 L70 27 L84 40 L65 37 L62 56 L54 39 L36 45 L47 29 L31 18 L50 21Z" fill="${pal[2]}" opacity=".28"/>`;
}

function spellShape(card, pal, rnd) {
  const spin = Math.floor(rnd() * 40) - 20;
  return `<g transform="translate(60 33) rotate(${spin})">
    <path d="M0 -30 L7 -10 L27 -14 L12 0 L24 15 L5 11 L0 30 L-6 11 L-25 14 L-12 0 L-27 -13 L-7 -10Z" fill="${pal[0]}" stroke="${pal[2]}" stroke-width="2"/>
    <circle r="13" fill="${pal[1]}"/><circle r="9" fill="${pal[2]}"/>
    <text y="6" text-anchor="middle" font-size="15" font-weight="bold" fill="#241a3a">${SUITS[card.suit].glyph}</text></g>`;
}

// Species silhouettes, palette [main, light, pale]. Big bold shapes so each
// creature reads at thumbnail size and no two cards look alike.
function beastShape(card, [main, light, pale]) {
  const k = card.rarity === 'legendary' ? 1.1 : card.rarity === 'rare' ? 1.03 : 0.96;
  const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff7d6"/><circle cx="${x + 1}" cy="${y}" r="1.5" fill="#1a1030"/>`;
  const quad = (ears, tail, extra = '') => `<g transform="translate(60 38) scale(${k})">
    ${tail}<ellipse cx="-2" cy="6" rx="27" ry="14" fill="${main}"/>
    <ellipse cx="2" cy="11" rx="18" ry="8" fill="${light}"/>
    <circle cx="24" cy="-4" r="13" fill="${main}"/>${ears}
    <path d="M32 2 Q42 4 40 10 Q32 12 28 6Z" fill="${light}"/>${eye(27, -6)}${extra}
    <path d="M-16 17 L-13 28 M12 17 L16 28" stroke="${main}" stroke-width="6" stroke-linecap="round"/></g>`;
  const bird = (crest, beak = '#ffd54a') => `<g transform="translate(60 38) scale(${k})">
    <path d="M-14 12 Q-44 20 -58 34 Q-34 32 -16 22Z" fill="${light}"/>
    <ellipse cx="0" cy="6" rx="24" ry="15" fill="${main}"/>
    <path d="M-20 0 Q-44 -14 -52 -34 Q-28 -26 -14 -10Z" fill="${light}"/>
    <path d="M6 -2 Q26 -20 30 -38 Q14 -24 2 -12Z" fill="${pale}"/>
    <circle cx="22" cy="-10" r="12" fill="${main}"/>${crest}
    <path d="M32 -12 L48 -7 L33 -2Z" fill="${beak}"/>${eye(25, -13)}</g>`;
  const serpent = (fins) => `<g transform="translate(60 38) scale(${k})">
    <path d="M-58 24 Q-38 8 -18 22 T22 22 T58 18 L58 34 L-58 34Z" fill="${light}" opacity=".55"/>
    <path d="M-36 14 Q-20 -18 6 -14 Q34 -10 30 6 Q27 18 12 14 Q-2 10 2 -2" fill="none" stroke="${main}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-36 14 Q-20 -18 6 -14" fill="none" stroke="${light}" stroke-width="5" stroke-linecap="round" opacity=".85"/>
    ${fins}<path d="M26 -4 L44 -20 L42 -2 L56 -8 L44 10 Q32 12 26 4Z" fill="${main}"/>${eye(38, -4)}</g>`;
  const orb = (extra) => `<g transform="translate(60 36) scale(${k})">
    <ellipse cx="0" cy="4" rx="23" ry="20" fill="${main}"/>
    <ellipse cx="0" cy="11" rx="14" ry="11" fill="${light}"/>${extra}
    <circle cx="-8" cy="-3" r="5" fill="#fff7d6"/><circle cx="8" cy="-3" r="5" fill="#fff7d6"/>
    <circle cx="-8" cy="-3" r="2.4" fill="#170b38"/><circle cx="8" cy="-3" r="2.4" fill="#170b38"/></g>`;

  switch (card.look) {
    case 'pup': return quad(`<path d="M14 -14 L10 -28 L22 -18 M30 -15 L34 -29 L38 -14Z" fill="${main}"/>`,
      `<path d="M-26 4 Q-48 -2 -54 -20 Q-36 -12 -24 -2Z" fill="${light}"/>`);
    case 'fox': return quad(`<path d="M14 -14 L12 -32 L24 -19 M31 -15 L38 -31 L40 -13Z" fill="${main}"/><path d="M16 -18 L15 -27 L21 -20Z" fill="#2a1408"/>`,
      `<path d="M-24 8 Q-54 14 -62 30 Q-38 28 -22 18Z" fill="${pale}"/><path d="M-22 -2 Q-50 -10 -58 -26 Q-36 -18 -20 -8Z" fill="${light}"/>`,
      `<path d="M-12 -8 L-20 -30 L-4 -14 L4 -34 L10 -12Z" fill="${pale}"/>`);
    case 'cheetah': return quad(`<circle cx="15" cy="-15" r="6" fill="${main}"/><circle cx="33" cy="-15" r="6" fill="${main}"/>`,
      `<path d="M-27 2 Q-52 -6 -56 -28" fill="none" stroke="${light}" stroke-width="6" stroke-linecap="round"/>`,
      `<circle cx="-12" cy="0" r="3.4" fill="${pale}"/><circle cx="2" cy="-5" r="3" fill="${pale}"/><circle cx="-4" cy="9" r="2.6" fill="${pale}"/><circle cx="14" cy="3" r="2.6" fill="${pale}"/>`);
    case 'boar': return quad(`<path d="M15 -15 L10 -27 L23 -18Z" fill="${main}"/>`,
      `<path d="M-28 0 Q-42 -8 -40 -20" fill="none" stroke="${light}" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M34 8 Q44 2 42 -8 Q48 6 38 13Z" fill="${pale}"/><path d="M-16 -6 L-8 -24 L0 -10 L8 -26 L14 -8Z" fill="${light}"/>`);
    case 'cat': return quad(`<path d="M14 -14 L11 -30 L24 -19 M31 -15 L37 -30 L39 -13Z" fill="${main}"/>`,
      `<path d="M-26 6 Q-50 2 -52 -22 Q-38 -8 -24 -2Z" fill="${light}"/>`,
      `<path d="M20 4 L34 2 M20 8 L33 10" stroke="${pale}" stroke-width="1.6"/>`);
    case 'stag': case 'deer': return quad(
      `<path d="M16 -14 Q6 -30 -4 -34 M16 -14 Q20 -32 30 -38 M10 -24 L2 -26 M24 -28 L32 -30" stroke="${pale}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      `<path d="M-27 2 Q-40 -4 -42 -16 Q-32 -10 -25 -4Z" fill="${light}"/>`,
      card.look === 'stag' ? `<circle cx="-10" cy="2" r="3" fill="${pale}"/><circle cx="4" cy="-4" r="2.6" fill="${pale}"/>` : '');
    case 'lamb': return quad(`<circle cx="14" cy="-13" r="7" fill="${pale}"/><circle cx="33" cy="-13" r="7" fill="${pale}"/>`,
      `<circle cx="-28" cy="0" r="8" fill="${pale}"/>`,
      `<circle cx="-14" cy="-6" r="10" fill="${pale}"/><circle cx="0" cy="-10" r="11" fill="${pale}"/><circle cx="12" cy="-5" r="9" fill="${light}"/>`);
    case 'hawk': return bird(`<path d="M14 -20 L20 -36 L26 -20Z" fill="${pale}"/>`);
    case 'crane': return bird(`<circle cx="22" cy="-24" r="5" fill="#ff5c8a"/><path d="M16 -18 Q10 -34 0 -38" stroke="${pale}" stroke-width="4" fill="none"/>`, '#3a2a10');
    case 'owl': return orb(`<path d="M-20 -12 L-27 -28 L-10 -18 M20 -12 L27 -28 L10 -18Z" fill="${main}"/>
      <path d="M-22 6 Q-42 -2 -48 -20 Q-32 -12 -21 -2Z" fill="${light}"/><path d="M22 6 Q40 0 45 -14 Q32 -8 22 0Z" fill="${light}"/>
      <path d="M-4 4 L4 4 L0 10Z" fill="#ffd54a"/>`);
    case 'moth': return orb(`<path d="M-14 -6 Q-46 -34 -56 -12 Q-40 6 -16 4Z" fill="${light}" opacity=".9"/>
      <path d="M14 -6 Q46 -34 56 -12 Q40 6 16 4Z" fill="${light}" opacity=".9"/>
      <path d="M-6 -18 Q-14 -34 -24 -36 M6 -18 Q14 -34 24 -36" stroke="${pale}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="-34" cy="-12" r="5" fill="${pale}"/><circle cx="34" cy="-12" r="5" fill="${pale}"/>`);
    case 'bat': return orb(`<path d="M-16 -8 Q-48 -26 -58 -6 Q-46 -2 -48 8 Q-34 2 -30 12 Q-22 4 -15 6Z" fill="${main}"/>
      <path d="M16 -8 Q48 -26 58 -6 Q46 -2 48 8 Q34 2 30 12 Q22 4 15 6Z" fill="${main}"/>
      <path d="M-13 -16 L-16 -30 L-4 -20 M13 -16 L16 -30 L4 -20Z" fill="${main}"/>
      <path d="M-5 8 L-3 14 L-1 8 M2 8 L4 14 L6 8Z" fill="#fff"/>`);
    case 'sprite': case 'imp': return orb(`<path d="M-12 -16 Q-30 -38 -14 -44 Q-6 -30 -4 -18Z" fill="${pale}"/>
      <path d="M12 -16 Q30 -38 14 -44 Q6 -30 4 -18Z" fill="${pale}"/>
      <path d="M-20 8 Q-40 16 -46 30 Q-28 26 -18 16Z" fill="${light}"/><path d="M20 8 Q40 16 46 30 Q28 26 18 16Z" fill="${light}"/>
      <path d="M-5 7 Q0 12 5 7" stroke="#1a1030" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
    case 'priestess': case 'siren': case 'seraph': case 'revenant':
      return `<g transform="translate(60 36) scale(${k})">
      ${card.look === 'seraph' ? `<path d="M-14 -8 Q-52 -30 -58 -2 Q-38 2 -16 6Z" fill="${pale}"/><path d="M14 -8 Q52 -30 58 -2 Q38 2 16 6Z" fill="${pale}"/><ellipse cx="0" cy="-30" rx="13" ry="4.5" fill="none" stroke="#ffd54a" stroke-width="3.4"/>` : ''}
      ${card.look === 'revenant' ? `<path d="M-16 -14 L-24 -34 L-6 -22 M16 -14 L24 -34 L6 -22Z" fill="${main}"/>` : ''}
      <path d="M-15 30 Q-18 -6 0 -14 Q18 -6 15 30 Q7 22 0 30 Q-7 22 -15 30Z" fill="${main}"/>
      <path d="M-9 28 Q-10 2 0 -4 Q10 2 9 28 Q4 22 0 28 Q-4 22 -9 28Z" fill="${light}"/>
      <circle cx="0" cy="-18" r="11" fill="${pale}"/>
      <path d="M-11 -20 Q-12 -34 0 -35 Q12 -34 11 -20 Q6 -27 0 -27 Q-6 -27 -11 -20Z" fill="${main}"/>
      <circle cx="-4" cy="-18" r="2" fill="#1a1030"/><circle cx="4" cy="-18" r="2" fill="#1a1030"/>
      ${card.look === 'priestess' ? `<path d="M20 -34 A13 13 0 1 0 20 -8 A10 10 0 1 1 20 -34Z" fill="${pale}"/>` : ''}
      ${card.look === 'siren' ? `<path d="M-24 22 Q-44 30 -52 20 Q-38 12 -26 14Z" fill="${light}"/><path d="M24 22 Q44 30 52 20 Q38 12 26 14Z" fill="${light}"/>` : ''}
    </g>`;
    case 'lion': return `<g transform="translate(60 38) scale(${k})">
      <path d="M0 -40 L8 -18 L32 -20 L13 -5 L20 18 L0 7 L-20 18 L-13 -5 L-32 -20 L-8 -18Z" fill="${light}"/>
      <circle cx="0" cy="-2" r="19" fill="${main}"/><circle cx="0" cy="0" r="14.5" fill="${pale}"/>
      <path d="M-11 -12 L-14 -24 L-4 -16 M11 -12 L14 -24 L4 -16Z" fill="${main}"/>
      <circle cx="-5.5" cy="-3" r="2.6" fill="#2e2004"/><circle cx="5.5" cy="-3" r="2.6" fill="#2e2004"/>
      <path d="M-3 3 Q0 6 3 3 M0 3 L0 6" stroke="#7a4d05" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="24" rx="25" ry="8" fill="${main}"/></g>`;
    case 'turtle': return `<g transform="translate(60 40) scale(${k})">
      <path d="M-38 16 A38 30 0 0 1 38 16Z" fill="${main}"/>
      <path d="M-26 14 A26 21 0 0 1 26 14Z" fill="${light}"/>
      <path d="M0 -14 L10 2 L0 14 L-10 2Z" fill="${pale}"/><circle cx="-20" cy="4" r="6" fill="${pale}"/><circle cx="20" cy="4" r="6" fill="${pale}"/>
      <circle cx="44" cy="8" r="9" fill="${main}"/>${eye(46, 5)}
      <path d="M-30 18 L-34 27 M28 18 L32 27" stroke="${main}" stroke-width="7" stroke-linecap="round"/></g>`;
    case 'golem': case 'titan': return `<g transform="translate(60 38) scale(${k})">
      <path d="M-30 30 L-26 -8 L-12 -20 L12 -20 L26 -8 L30 30 Q14 22 0 30 Q-14 22 -30 30Z" fill="${main}"/>
      <path d="M-30 -2 L-48 16 L-38 26 L-26 12Z" fill="${main}"/><path d="M30 -2 L48 16 L38 26 L26 12Z" fill="${main}"/>
      <circle cx="0" cy="-26" r="13" fill="${main}"/>
      <path d="M-12 -32 L-18 -46 L-4 -37 M12 -32 L18 -46 L4 -37Z" fill="${light}"/>
      <circle cx="-5" cy="-27" r="2.8" fill="${pale}"/><circle cx="5" cy="-27" r="2.8" fill="${pale}"/>
      <path d="M-16 4 L0 -6 L16 4 L8 18 L-8 18Z" fill="${light}"/><circle cx="0" cy="6" r="6" fill="${pale}"/></g>`;
    case 'whale': return `<g transform="translate(60 38) scale(${k})">
      <path d="M-46 2 Q-30 -22 8 -20 Q42 -18 46 2 Q42 20 6 22 Q-32 22 -46 2Z" fill="${main}"/>
      <path d="M-40 10 Q-10 24 34 12 Q20 24 -8 23 Q-32 21 -40 10Z" fill="${pale}"/>
      <path d="M-44 -2 Q-62 -20 -58 -34 Q-44 -26 -38 -12Z" fill="${light}"/>
      <path d="M-6 18 Q-16 32 -28 32 Q-18 20 -12 14Z" fill="${light}"/>
      ${eye(30, -4)}<path d="M14 -20 Q12 -34 2 -40 M22 -19 Q24 -34 34 -38" stroke="${pale}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <circle cx="0" cy="-42" r="3" fill="${pale}"/><circle cx="36" cy="-40" r="3" fill="${pale}"/></g>`;
    case 'drake': case 'wyrm': return serpent(`<path d="M-6 -12 Q-30 -40 -50 -38 Q-34 -18 -14 -6Z" fill="${light}"/><path d="M8 -14 Q2 -42 -14 -52 Q-2 -30 2 -12Z" fill="${pale}"/>`);
    case 'serpent': case 'eel': return serpent(card.look === 'eel'
      ? `<path d="M-32 8 Q-52 -10 -56 -28 Q-38 -16 -28 -2Z" fill="${light}"/>`
      : `<path d="M-10 -16 L-4 -32 L4 -17 M8 -14 L16 -28 L20 -12Z" fill="${light}"/>`);
    case 'kraken': return `<g transform="translate(60 36) scale(${k})">
      <path d="M-24 6 Q-28 -30 0 -34 Q28 -30 24 6 Q12 -2 0 6 Q-12 -2 -24 6Z" fill="${main}"/>
      <circle cx="-9" cy="-14" r="5" fill="#fff7d6"/><circle cx="9" cy="-14" r="5" fill="#fff7d6"/>
      <circle cx="-9" cy="-14" r="2.4" fill="#062e2a"/><circle cx="9" cy="-14" r="2.4" fill="#062e2a"/>
      <path d="M-20 8 Q-38 22 -30 34 M-8 10 Q-14 26 -4 34 M8 10 Q14 26 4 34 M20 8 Q38 22 30 34" stroke="${main}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M-20 8 Q-38 22 -30 34 M20 8 Q38 22 30 34" stroke="${light}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    case 'leviathan': case 'shark': return `<g transform="translate(60 38) scale(${k})">
      <path d="M-52 0 Q-28 -24 14 -20 Q44 -16 54 0 Q44 18 12 21 Q-30 22 -52 0Z" fill="${main}"/>
      <path d="M-46 8 Q-8 24 42 10 Q24 23 -10 22 Q-38 20 -46 8Z" fill="${pale}"/>
      <path d="M-50 -2 L-64 -22 L-58 0 L-64 20Z" fill="${light}"/>
      <path d="M-4 -19 L8 -38 L16 -17Z" fill="${light}"/>
      <path d="M6 16 Q-4 32 -18 32 Q-8 19 -2 13Z" fill="${light}"/>
      ${eye(36, -5)}<path d="M40 6 L44 12 L47 6 L50 12 L53 5" stroke="#fff" stroke-width="2.6" fill="none"/>
      ${card.look === 'leviathan' ? `<path d="M20 -18 Q30 -36 44 -38 Q34 -24 28 -14Z" fill="${light}"/>` : ''}</g>`;
    default: return orb('');
  }
}
