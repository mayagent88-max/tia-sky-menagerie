// ai.js — the Keeper's brain: scores every legal play, removes threats,
// races when ahead, and prefers lanes whose blessing matches the beast.

import { LANES, effectivePower, spellNeedsTarget } from './engine.js';

function beastValue(card, laneIdx) {
  let v = card.power * 1.6 + card.health * 1.25;
  if (card.ability === 'swift') v += 2.2;
  if (card.ability === 'shield') v += 2.0;
  if (card.ability === 'venom') v += 2.6;
  if (card.ability === 'drain') v += 1.8;
  if (card.ability === 'echo') v += 1.4;
  if (card.ability === 'surge') v += 1.5;
  if (LANES[laneIdx].suit === card.suit) v += 1.6; // lane blessing synergy
  return v;
}

// Returns the next action for the enemy: {kind:'beast'|'spell', handIdx, lane?, target?}
// or null when the Keeper is done playing this turn.
export function keeperNextPlay(state) {
  const me = state.enemy;
  const foe = state.player;
  let best = null;

  const consider = (score, action) => {
    if (score > 0 && (!best || score > best.score)) best = { score, action };
  };

  me.hand.forEach((card, handIdx) => {
    if (card.cost > me.energy) return;
    if (card.kind === 'beast') {
      for (let lane = 0; lane < 3; lane++) {
        if (me.lanes[lane]) continue;
        let score = beastValue(card, lane) - card.cost * 1.1;
        const across = foe.lanes[lane];
        if (!across) score += 2.4;                       // open lane = face damage
        else if (card.power >= across.health) score += 2.0; // favourable trade
        else if (across.power >= card.health) score -= 1.6; // walks into death
        if (card.ability === 'surge' && card.surge === 'freeze' && !across) score -= 2;
        consider(score, { kind: 'beast', handIdx, lane });
      }
    } else if (!spellNeedsTarget(card)) {
      consider(card.spell === 'draw2' ? 3.4 : 1, { kind: 'spell', handIdx });
    } else if (card.spell === 'buff22') {
      me.lanes.forEach((beast, lane) => {
        if (beast) consider(3.2 + beast.power * 0.3,
          { kind: 'spell', handIdx, target: { side: 'enemy', lane } });
      });
    } else {
      foe.lanes.forEach((beast, lane) => {
        if (!beast) return;
        const threat = effectivePower(state, 'player', lane) * 1.7 + beast.health;
        let score = 0;
        if (card.spell === 'damage3') score = beast.health <= 3 ? threat : threat * 0.35;
        if (card.spell === 'drain2') score = (beast.health <= 2 ? threat : threat * 0.3) + 1.2;
        if (card.spell === 'freeze') score = beast.ready ? threat * 0.8 : threat * 0.25;
        consider(score - card.cost, { kind: 'spell', handIdx, target: { side: 'player', lane } });
      });
    }
  });

  return best ? best.action : null;
}
