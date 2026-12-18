// edicts.js — shifting Lane Edicts: each lane carries one edict that
// empowers a suit; every third round the edicts rotate to the next lane,
// so lane placement is a timing decision, not a fixed blessing.
export const EDICTS = [
  { id:'ember',   glyph:'▲', suit:'comet', kind:'power',  name:'Ember Edict',   text:'▲ +1 power' },
  { id:'moonveil',glyph:'☾', suit:'moon',  kind:'drain',  name:'Moonveil Edict',text:'☾ drains' },
  { id:'zenith',  glyph:'★', suit:'star',  kind:'mend',   name:'Zenith Edict',  text:'★ mends 1/round' },
  { id:'riptide', glyph:'≈', suit:'wave',  kind:'swift',  name:'Riptide Edict', text:'≈ arrives Swift' },
  { id:'aegis',   glyph:'⛨', suit:'star',  kind:'shield', name:'Aegis Edict',   text:'★ arrives Shielded' },
  { id:'thorn',   glyph:'♜', suit:'moon',  kind:'thorns', name:'Thorn Edict',   text:'☾ gains Thorns' },
  { id:'storm',   glyph:'≈', suit:'wave',  kind:'power',  name:'Storm Edict',   text:'≈ +1 power' },
  { id:'pyre',    glyph:'▲', suit:'comet', kind:'swift',  name:'Pyre Edict',    text:'▲ arrives Swift' },
  { id:'eclipse', glyph:'☾', suit:'moon',  kind:'power',  name:'Eclipse Edict', text:'☾ +1 power' },
];
export const edictById = (id) => EDICTS.find((e) => e.id === id) ?? EDICTS[0];
// Three distinct edicts per duel, seeded; rotation shifts them each 3 rounds.
export function rollEdicts(rng) {
  const idx = EDICTS.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, 3).map((i) => EDICTS[i].id);
}
