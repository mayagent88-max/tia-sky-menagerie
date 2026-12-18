// cards.js — the Sky Menagerie card pool: four suits of sky-beasts and spells,
// each with original names, costs, stats, abilities and generated SVG art.

export const SUITS = {
  comet: { glyph: '▲', color: '#ff7a3c', deep: '#7a2d05', name: 'Comet' },
  moon:  { glyph: '☾', color: '#b388ff', deep: '#3d1e7a', name: 'Moon' },
  star:  { glyph: '★', color: '#ffd54a', deep: '#7a5a05', name: 'Star' },
  wave:  { glyph: '≈', color: '#2fd4c4', deep: '#065a52', name: 'Wave' },
};

// kind: 'beast' | 'spell'. Abilities: swift, shield, venom, drain, echo,
// surge (on-play effect named in `surge`), spell effect named in `spell`.
export const CARD_POOL = [
  // ---- Comet: fast strikers ----
  { id:'cinder-pup',   name:'Cinder Pup',        suit:'comet', kind:'beast', cost:1, power:2, health:1, ability:'swift',  text:'<b>Swift</b> — attacks at once.' },
  { id:'ember-fox',    name:'Ember Fox',         suit:'comet', kind:'beast', cost:2, power:3, health:2, ability:'swift',  text:'<b>Swift</b> — attacks at once.' },
  { id:'flare-hawk',   name:'Flare Hawk',        suit:'comet', kind:'beast', cost:3, power:4, health:3, ability:'surge', surge:'burn1', text:'<b>Surge</b> — singe the enemy Moonheart for 1.' },
  { id:'meteor-boar',  name:'Meteor Boar',       suit:'comet', kind:'beast', cost:4, power:5, health:4, ability:null,     text:'It falls. Things break.' },
  { id:'solar-drake',  name:'Solar Drake',       suit:'comet', kind:'beast', cost:6, power:7, health:6, ability:'swift',  text:'<b>Swift</b> — attacks at once.' },
  { id:'cometfall',    name:'Cometfall',         suit:'comet', kind:'spell', cost:3, spell:'damage3', text:'Deal <b>3 damage</b> to a beast.' },
  // ---- Moon: drain and dread ----
  { id:'dusk-moth',    name:'Dusk Moth',         suit:'moon',  kind:'beast', cost:1, power:1, health:2, ability:'drain',  text:'<b>Drain</b> — heal your Moonheart as it strikes.' },
  { id:'veil-cat',     name:'Veil Cat',          suit:'moon',  kind:'beast', cost:2, power:2, health:3, ability:'echo',   text:'<b>Echo</b> — draw a card when it falls.' },
  { id:'night-owl',    name:'Night Owl',         suit:'moon',  kind:'beast', cost:3, power:3, health:4, ability:'drain',  text:'<b>Drain</b> — heal your Moonheart as it strikes.' },
  { id:'umbral-stag',  name:'Umbral Stag',       suit:'moon',  kind:'beast', cost:5, power:5, health:6, ability:'drain',  text:'<b>Drain</b> — heal your Moonheart as it strikes.' },
  { id:'eclipse-wyrm', name:'Eclipse Wyrm',      suit:'moon',  kind:'beast', cost:7, power:8, health:8, ability:'echo',   text:'<b>Echo</b> — draw a card when it falls.' },
  { id:'moonbite',     name:'Moonbite',          suit:'moon',  kind:'spell', cost:2, spell:'drain2',  text:'Deal <b>2 damage</b> to a beast. Heal 2.' },
  // ---- Star: shields and mending ----
  { id:'dawn-lamb',    name:'Dawn Lamb',         suit:'star',  kind:'beast', cost:1, power:1, health:3, ability:'shield', text:'<b>Shield</b> — ignores the first damage.' },
  { id:'gilded-crane', name:'Gilded Crane',      suit:'star',  kind:'beast', cost:2, power:2, health:4, ability:'surge', surge:'heal2', text:'<b>Surge</b> — mend your Moonheart for 2.' },
  { id:'aegis-turtle', name:'Aegis Turtle',      suit:'star',  kind:'beast', cost:3, power:2, health:6, ability:'shield', text:'<b>Shield</b> — ignores the first damage.' },
  { id:'halo-lion',    name:'Halo Lion',         suit:'star',  kind:'beast', cost:5, power:5, health:7, ability:'shield', text:'<b>Shield</b> — ignores the first damage.' },
  { id:'zenith-whale', name:'Zenith Whale',      suit:'star',  kind:'beast', cost:8, power:8, health:11, ability:'surge', surge:'heal4', text:'<b>Surge</b> — mend your Moonheart for 4.' },
  { id:'starblessing', name:'Starblessing',      suit:'star',  kind:'spell', cost:2, spell:'buff22',  text:'Give a friendly beast <b>+2/+2</b>.' },
  // ---- Wave: venom and tricks ----
  { id:'mist-eel',     name:'Mist Eel',          suit:'wave',  kind:'beast', cost:1, power:1, health:1, ability:'venom',  text:'<b>Venom</b> — slays anything it wounds.' },
  { id:'tide-imp',     name:'Tide Imp',          suit:'wave',  kind:'beast', cost:2, power:2, health:2, ability:'surge', surge:'draw1', text:'<b>Surge</b> — draw a card.' },
  { id:'reef-serpent', name:'Reef Serpent',      suit:'wave',  kind:'beast', cost:3, power:2, health:4, ability:'venom',  text:'<b>Venom</b> — slays anything it wounds.' },
  { id:'storm-kraken', name:'Storm Kraken',      suit:'wave',  kind:'beast', cost:6, power:6, health:8, ability:'surge', surge:'freeze', text:'<b>Surge</b> — freeze the beast across from it.' },
  { id:'undertow',     name:'Undertow',          suit:'wave',  kind:'spell', cost:1, spell:'freeze',  text:'<b>Freeze</b> an enemy beast for a round.' },
  { id:'second-wind',  name:'Second Wind',       suit:'wave',  kind:'spell', cost:2, spell:'draw2',   text:'Draw <b>2 cards</b>.' },
];

export const cardById = (id) => CARD_POOL.find((c) => c.id === id);

// A 24-card deck: two copies of the commons, one of each legend and spell pair.
export function buildDeck(rng) {
  const ids = [
    'cinder-pup','cinder-pup','ember-fox','ember-fox','flare-hawk','meteor-boar','solar-drake','cometfall',
    'dusk-moth','dusk-moth','veil-cat','night-owl','umbral-stag','eclipse-wyrm','moonbite',
    'dawn-lamb','dawn-lamb','gilded-crane','aegis-turtle','halo-lion','zenith-whale','starblessing',
    'mist-eel','tide-imp','reef-serpent','storm-kraken','undertow','second-wind',
  ];
  const deck = ids.map((id) => ({ ...cardById(id) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// ---- generated art: a layered sky-beast silhouette per suit, seeded by id ----
function hashCode(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seeded(seed) {
  let a = seed;
  return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; };
}

export function cardArt(card) {
  const s = SUITS[card.suit];
  const rnd = seeded(hashCode(card.id));
  const stars = Array.from({ length: 16 }, () =>
    `<circle cx="${(rnd() * 120).toFixed(1)}" cy="${(rnd() * 66).toFixed(1)}" r="${(0.6 + rnd() * 1.3).toFixed(1)}" fill="#fff" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`).join('');
  const big = card.kind === 'beast' && (card.cost >= 6);
  const body = beastShape(card.suit, big, rnd);
  return `<svg viewBox="0 0 120 66" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="g-${card.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${s.deep}"/><stop offset="1" stop-color="#0b0830"/>
    </linearGradient>
    <radialGradient id="h-${card.id}" cx=".5" cy=".45" r=".55">
      <stop offset="0" stop-color="${s.color}" stop-opacity=".85"/>
      <stop offset="1" stop-color="${s.color}" stop-opacity="0"/>
    </radialGradient></defs>
    <rect width="120" height="66" fill="url(#g-${card.id})"/>
    <circle cx="60" cy="34" r="34" fill="url(#h-${card.id})"/>
    ${stars}${body}
    <text x="60" y="60" text-anchor="middle" font-size="15" fill="${s.color}" opacity=".9">${s.glyph}</text>
  </svg>`;
}

// One bold, bright beast per suit so cards read at thumbnail size:
// a fox of flame, an owl on the crescent, a lion in a star-mane, a sea serpent.
function beastShape(suit, big, rnd) {
  const k = big ? 1.18 : 1;
  if (suit === 'comet') return `<g transform="translate(60 38) scale(${k})">
    <path d="M-26 10 Q-52 16 -62 30 Q-40 28 -24 20 Z" fill="#ffc46b"/>
    <path d="M-24 2 Q-50 -4 -60 -18 Q-38 -12 -22 -4 Z" fill="#ff9a3c"/>
    <ellipse cx="-2" cy="6" rx="27" ry="14" fill="#e85d04"/>
    <ellipse cx="2" cy="11" rx="18" ry="8" fill="#ffb37a"/>
    <path d="M16 -6 L30 -26 L34 -8 L48 -14 L36 4 Q24 10 14 4 Z" fill="#f4760b"/>
    <path d="M20 -12 L26 -24 L30 -12 Z" fill="#7a2d05"/>
    <circle cx="30" cy="-4" r="3" fill="#fff7d6"/><circle cx="31" cy="-4" r="1.5" fill="#2a1408"/>
    <path d="M-14 -8 L-22 -28 L-6 -14 L2 -32 L8 -12 Z" fill="#ffd54a"/>
    <path d="M-16 18 L-12 28 M12 18 L16 28" stroke="#7a2d05" stroke-width="5" stroke-linecap="round"/>
  </g>`;
  if (suit === 'moon') return `<g transform="translate(60 38) scale(${k})">
    <path d="M34 -36 A42 42 0 1 0 34 36 A33 33 0 1 1 34 -36Z" fill="#e9dcff"/>
    <ellipse cx="-6" cy="6" rx="21" ry="17" fill="#5b3aa8"/>
    <ellipse cx="-6" cy="12" rx="13" ry="10" fill="#b388ff"/>
    <path d="M-24 -8 L-30 -24 L-14 -14 M12 -8 L18 -24 L2 -14" fill="#5b3aa8"/>
    <circle cx="-14" cy="-2" r="5.5" fill="#fff7d6"/><circle cx="2" cy="-2" r="5.5" fill="#fff7d6"/>
    <circle cx="-14" cy="-2" r="2.6" fill="#170b38"/><circle cx="2" cy="-2" r="2.6" fill="#170b38"/>
    <path d="M-9 5 L-3 5 L-6 10 Z" fill="#ffd54a"/>
    <path d="M-26 8 Q-44 0 -50 -16 Q-34 -10 -24 0 Z" fill="#8e6be8"/>
    <path d="M14 8 Q30 2 34 -12 Q22 -6 14 2 Z" fill="#8e6be8"/>
  </g>`;
  if (suit === 'star') return `<g transform="translate(60 38) scale(${k})">
    <path d="M0 -40 L8 -18 L32 -20 L13 -5 L20 18 L0 7 L-20 18 L-13 -5 L-32 -20 L-8 -18 Z" fill="#ffd54a"/>
    <circle cx="0" cy="-2" r="19" fill="#e8a013"/>
    <circle cx="0" cy="0" r="14.5" fill="#f7c948"/>
    <path d="M-11 -12 L-14 -24 L-4 -16 M11 -12 L14 -24 L4 -16" fill="#e8a013"/>
    <circle cx="-5.5" cy="-3" r="2.6" fill="#2e2004"/><circle cx="5.5" cy="-3" r="2.6" fill="#2e2004"/>
    <path d="M-3 3 Q0 6 3 3 M0 3 L0 6" stroke="#7a4d05" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="0" cy="22" rx="24" ry="9" fill="#c98f1d"/>
  </g>`;
  return `<g transform="translate(60 38) scale(${k})">
    <path d="M-58 24 Q-38 8 -18 22 T22 22 T58 18 L58 34 L-58 34 Z" fill="#2fd4c4" opacity=".6"/>
    <path d="M-36 14 Q-20 -18 6 -14 Q34 -10 30 6 Q27 18 12 14 Q-2 10 2 -2" fill="none"
      stroke="#0e8a7d" stroke-width="14" stroke-linecap="round"/>
    <path d="M-36 14 Q-20 -18 6 -14" fill="none" stroke="#2fd4c4" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <path d="M26 -4 L44 -20 L42 -2 L56 -8 L44 10 Q32 12 26 4 Z" fill="#0e8a7d"/>
    <path d="M30 -12 L36 -24 L40 -12 Z" fill="#2fd4c4"/>
    <circle cx="38" cy="-4" r="3" fill="#fff7d6"/><circle cx="39" cy="-4" r="1.5" fill="#062e2a"/>
    <path d="M-32 8 Q-50 -8 -56 -26 Q-38 -16 -28 -2 Z" fill="#2fd4c4"/>
  </g>`;
}
