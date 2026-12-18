// daily.js — Daily Constellation: one seeded duel per calendar day, the
// same Keeper, deck order and sky-modifier for every challenger that day.
// The modifier rotates by date; engine hooks live in engine.js (ember /
// moonveil / starfall) and main.js (tideglass opening draw).

import { SKIES } from './campaign.js';

export const DAILY_MODIFIERS = [
  { kind: 'ember',    name: 'Ember Sky',       glyph: '▲',
    text: 'Comet beasts strike with +1 power — for both sides.' },
  { kind: 'moonveil', name: 'Moonveil Sky',    glyph: '☾',
    text: 'Both Moonhearts mend 1 at the start of their turn.' },
  { kind: 'starfall', name: 'Starfall Sky',    glyph: '★',
    text: 'Starlight runs one deeper: +1 energy each round, cap 9.' },
  { kind: 'tideglass', name: 'Tideglass Sky',  glyph: '≈',
    text: 'Both duelists draw an extra card at the start; the Keeper gains +4 Moonheart.' },
];

// Deterministic from the local calendar date: seed, Keeper and modifier
// are identical for everyone who plays that day.
export function dailySetup(date = new Date()) {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const seed = y * 10000 + m * 100 + d;
  const dayIndex = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const modifier = DAILY_MODIFIERS[dayIndex % DAILY_MODIFIERS.length];
  const sky = SKIES[(seed * 7 + dayIndex) % SKIES.length];
  return { seed, modifier, sky, dateLabel: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` };
}
