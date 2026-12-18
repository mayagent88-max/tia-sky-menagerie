// decks.js — the three starter decks the challenger can bring to a duel.
// Each is 24 cards with a distinct game plan and a signature legendary.

export const STARTER_DECKS = [
  {
    id: 'comet-rush',
    name: 'Comet Rush',
    glyphs: '▲≈',
    style: 'Aggro',
    blurb: 'Swift strikers and burn. Win fast, before the Keeper sets her walls.',
    signature: 'solar-drake',
    spec: [
      ['kindle-sprite', 2], ['cinder-pup', 2], ['ember-fox', 2], ['ash-cheetah', 2],
      ['flare-hawk', 2], ['meteor-boar', 1], ['solar-drake', 1], ['cometfall', 2],
      ['mist-eel', 2], ['tide-imp', 2], ['riptide-shark', 1], ['undertow', 2],
      ['second-wind', 1], ['spark-lynx', 1], ['supernova', 1], ['wildfire-choir', 1], ['dawnbrand', 1],
    ],
  },
  {
    id: 'moonlit-drain',
    name: 'Moonlit Drain',
    glyphs: '☾★',
    style: 'Control',
    blurb: 'Drain, echo and shielded walls. Outlast every Keeper, then eclipse her.',
    signature: 'eclipse-wyrm',
    spec: [
      ['dusk-moth', 2], ['veil-cat', 2], ['grave-bat', 2], ['night-owl', 2],
      ['selene-priestess', 1], ['umbral-stag', 1], ['eclipse-wyrm', 1], ['moonbite', 2],
      ['dawn-lamb', 2], ['gilded-crane', 2], ['aegis-turtle', 1], ['halo-lion', 1],
      ['starblessing', 2], ['moonlit-fox', 1], ['veil-warden', 1], ['undertow', 1], ['lunar-tide', 1],
    ],
  },
  {
    id: 'tide-trickery',
    name: 'Tide Trickery',
    glyphs: '≈☾',
    style: 'Tricks',
    blurb: 'Venom, freeze and card draw. Answer everything, then drown the board.',
    signature: 'storm-kraken',
    spec: [
      ['mist-eel', 2], ['tide-imp', 2], ['mirror-siren', 2], ['reef-serpent', 2],
      ['riptide-shark', 1], ['storm-kraken', 1], ['undertow', 2], ['second-wind', 2],
      ['maelstrom', 1], ['veil-cat', 2], ['night-owl', 1], ['moonbite', 2],
      ['tide-lynx', 1], ['deep-oracle', 1], ['stillwater', 1], ['cometfall', 1], ['abyss-leviathan', 1],
    ],
  },
];

export const deckById = (id) => STARTER_DECKS.find((d) => d.id === id) ?? STARTER_DECKS[0];
