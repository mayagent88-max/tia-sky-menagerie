// relics.js — the roguelite draft layer: 18 relics. Win a sky, draft 1 of 3;
// relics persist in localStorage and bend every later duel (engine hooks).
export const RELICS = [
  { id:'ember-heart',    glyph:'▲', suit:'comet', name:'Ember Heart',    text:'Comet Resonance burns for 3 instead of 2.' },
  { id:'moon-chalice',   glyph:'☾', suit:'moon',  name:'Moon Chalice',   text:'Moon Resonance mends 5 instead of 3.' },
  { id:'star-choir',     glyph:'★', suit:'star',  name:'Star Choir',     text:'Star Resonance also draws a card.' },
  { id:'tide-prism',     glyph:'≈', suit:'wave',  name:'Tide Prism',     text:'Wave Resonance refunds 2 Starlight.' },
  { id:'heart-of-dawn',  glyph:'♥', suit:'star',  name:'Heart of Dawn',  text:'Begin every duel with +4 Moonheart.' },
  { id:'aegis-seed',     glyph:'⛨', suit:'star',  name:'Aegis Seed',     text:'Your first beast each duel gains Shield.' },
  { id:'comet-spurs',    glyph:'➤', suit:'comet', name:'Comet Spurs',    text:'Your Swift beasts strike with +1 power.' },
  { id:'vampire-moon',   glyph:'☾', suit:'moon',  name:'Vampire Moon',   text:'Your Drain heals 1 extra.' },
  { id:'spellglass',     glyph:'✦', suit:'wave',  name:'Spellglass',     text:'Your damaging spells deal +1.' },
  { id:'echo-bell',      glyph:'♪', suit:'moon',  name:'Echo Bell',      text:'Echo draws 2 cards instead of 1.' },
  { id:'thorn-crown',    glyph:'♛', suit:'star',  name:'Thorn Crown',    text:'Your Thorns bite back for 3.' },
  { id:'gilded-ward',    glyph:'★', suit:'star',  name:'Gilded Ward',    text:'Shield beasts arrive +1/+1.' },
  { id:'legend-banner',  glyph:'✦', suit:'comet', name:'Legend Banner',  text:'Summoning a legendary mends you for 3.' },
  { id:'deep-pockets',   glyph:'≈', suit:'wave',  name:'Deep Pockets',   text:'Draw an extra card at the duel’s start.' },
  { id:'ninth-star',     glyph:'★', suit:'star',  name:'The Ninth Star', text:'Your Starlight grows to 9.' },
  { id:'venom-vial',     glyph:'≈', suit:'wave',  name:'Venom Vial',     text:'Venom beasts arrive with +2 health.' },
  { id:'phoenix-ash',    glyph:'▲', suit:'comet', name:'Phoenix Ash',    text:'Rebirth returns at 3 health.' },
  { id:'resonance-lens', glyph:'◈', suit:'moon',  name:'Resonance Lens', text:'Any Resonance also burns the Keeper for 1.' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);
// Draft offer: 3 unowned relics, rotated deterministically by progress so
// replays surface different choices; falls back to owned if nearly complete.
export function draftOffer(owned, seedN) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  const src = pool.length >= 3 ? pool : RELICS;
  const out = [];
  for (let i = 0; out.length < 3 && i < src.length * 2; i++) {
    const r = src[(seedN * 5 + i * 7) % src.length];
    if (!out.includes(r)) out.push(r);
  }
  return out;
}
