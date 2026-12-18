// ai.js — a duelist brain used by every Keeper (and by balance simulations
// for both sides). Scores every legal play: removal, favourable trades,
// open-lane racing, lane blessings, Resonance setup, and lethal awareness.
// Each Keeper's temperament (aggression / removal appetite) bends the scores.

import { LANES, effectivePower, spellNeedsTarget, other } from './engine.js';

function beastValue(card, laneIdx) {
  let v = card.power * 1.6 + card.health * 1.25;
  if (card.ability === 'swift') v += 2.2;
  if (card.ability === 'shield') v += 2.0;
  if (card.ability === 'venom') v += 2.6;
  if (card.ability === 'drain') v += 1.8;
  if (card.ability === 'echo') v += 1.4;
  if (card.ability === 'thorns') v += 1.9;
  if (card.ability === 'rebirth') v += 3.0;
  if (card.ability === 'surge') v += 1.5;
  if (card.ability === 'choir') v += 2.0;
  if (card.ability === 'aegis') v += 3.2;
  if (card.ability === 'ward') v += 2.4;
  if (card.rarity === 'legendary') v += 1.2;
  if (LANES[laneIdx].suit === card.suit) v += 1.6; // lane blessing synergy
  return v;
}

// Would playing this card trigger Resonance? (second of its suit this turn)
function resonanceBonus(state, side, card) {
  const s = state[side];
  if ((s.playedThisTurn[card.suit] || 0) !== 1 || s.resonatedThisTurn[card.suit]) return 0;
  if (card.suit === 'comet') return state[other(side)].life <= 2 ? 30 : 3.4; // lethal burn
  if (card.suit === 'moon') return s.life <= 12 ? 3.2 : 1.6;
  if (card.suit === 'star') return 1.1 * s.lanes.filter(Boolean).length + 0.6;
  return 2.6; // wave: draw + energy
}

// Returns the next action for `side`: {kind, handIdx, lane?, target?} or null.
// profile: { aggression: 0..1, removal: 0..1 }
export function nextPlay(state, side, profile = { aggression: 0.55, removal: 0.65 }) {
  const me = state[side];
  const foeSide = other(side);
  const foe = state[foeSide];
  const aggro = profile.aggression ?? 0.55;
  const removalAppetite = 0.5 + (profile.removal ?? 0.65);
  let best = null;
  const consider = (score, action) => {
    if (score > 0 && (!best || score > best.score)) best = { score, action };
  };

  me.hand.forEach((card, handIdx) => {
    if (card.cost > me.energy) return;
    const res = resonanceBonus(state, side, card);
    if (card.kind === 'beast') {
      for (let lane = 0; lane < 3; lane++) {
        if (me.lanes[lane]) continue;
        let score = beastValue(card, lane) - card.cost * 1.1 + res;
        const across = foe.lanes[lane];
        if (!across) {
          score += 1.2 + aggro * 2.6;                       // open lane = face damage
          if (card.ability === 'swift' && foe.life <= card.power) score += 30; // lethal
        } else if (card.ability === 'venom' && across.health > 2) score += 2.6;
        else if (card.power >= across.health) score += 2.0;  // favourable trade
        else if (across.power >= card.health && card.ability !== 'shield' && card.ability !== 'rebirth') {
          score -= 1.6 * (1.2 - aggro);                     // walks into death
        }
        if (across && across.ability === 'thorns') score -= 1.2;
        if (card.ability === 'surge' && card.surge === 'freeze' && !across) score -= 2;
        if (card.ability === 'surge' && (card.surge === 'burn1' || card.surge === 'burn2')
            && foe.life <= (card.surge === 'burn2' ? 2 : 1)) score += 30;
        consider(score, { kind: 'beast', handIdx, lane });
      }
    } else if (!spellNeedsTarget(card)) {
      let score = 1;
      if (card.spell === 'draw2') score = 3.4;
      else if (card.spell === 'freezeAll') score = foe.lanes.filter(Boolean).length * 2.2;
      else if (card.spell === 'mend') score = me.life <= 14 ? 4.2 : 1.4;
      else if (card.spell === 'nova') {
        const hits = foe.lanes.filter(Boolean);
        score = hits.reduce((n, b) => n + (b.health <= card.amount ? 3.2 : 1.1), 0) - 0.5;
      }
      consider(score + res, { kind: 'spell', handIdx });
    } else if (card.spell === 'buff22' || card.spell === 'buff33') {
      me.lanes.forEach((beast, lane) => {
        if (beast) consider(3.2 + beast.power * 0.3 + res,
          { kind: 'spell', handIdx, target: { side, lane } });
      });
    } else {
      foe.lanes.forEach((beast, lane) => {
        if (!beast) return;
        const threat = effectivePower(state, foeSide, lane) * 1.7 + beast.health
          + (beast.rarity === 'legendary' ? 2 : 0);
        let score = 0;
        if (card.spell === 'damage') score = beast.health <= card.amount ? threat : threat * 0.35;
        if (card.spell === 'drain') score = (beast.health <= card.amount ? threat : threat * 0.3) + 1.2;
        if (card.spell === 'freeze') score = beast.ready ? threat * 0.8 : threat * 0.25;
        if (beast.shieldUp) score *= 0.45; // removal into a shield is wasteful
        consider(score * removalAppetite - card.cost + res,
          { kind: 'spell', handIdx, target: { side: foeSide, lane } });
      });
    }
  });

  return best ? best.action : null;
}

// The Keeper of the current sky, with her own temperament.
export function keeperNextPlay(state) {
  const sky = state.meta.sky;
  return nextPlay(state, 'enemy', sky
    ? { aggression: sky.aggression, removal: sky.removal }
    : undefined);
}

// ---- telegraphed intent + forecast (shown to the player) -----------------
// The Keeper's likely next play, forecast with next round's Starlight.
// Honest telegraph: same scoring brain she actually uses, no hidden dice.
export function keeperIntent(state) {
  const sky = state.meta.sky;
  const cap = sky?.trait?.kind === 'energy' ? 9 : 8;
  const ghost = {
    ...state,
    enemy: { ...state.enemy, energy: Math.min(cap, 2 + state.round + 1),
             playedThisTurn: {}, resonatedThisTurn: {} },
  };
  const play = keeperNextPlay(ghost);
  if (!play) return null;
  const card = state.enemy.hand[play.handIdx];
  if (!card) return null;
  return { card, lane: play.lane ?? null, kind: play.kind };
}
// Incoming face damage if the board stays as-is, and a one-line coach tip.
export function forecast(state) {
  let face = 0; const threats = [];
  for (let lane = 0; lane < 3; lane++) {
    const foe = state.enemy.lanes[lane];
    if (!foe || foe.frozen) continue;
    const power = effectivePower(state, 'enemy', lane);
    if (!state.player.lanes[lane]) { face += power; threats.push({ lane, foe, power }); }
  }
  threats.sort((a, b) => b.power - a.power);
  let coach = 'Board is covered — build Resonance pairs.';
  if (threats.length) {
    const t = threats[0];
    coach = `Block or freeze <b>${t.foe.name}</b> in the ${LANES[t.lane].name} (−${t.power} incoming).`;
  } else if (state.player.hand.some((c) => c.kind === 'spell' && c.cost <= state.player.energy)) {
    coach = 'A spell is live — spend Starlight before End Turn.';
  }
  return { face, coach };
}
