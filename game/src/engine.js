// engine.js — duel state and rules: lanes, blessings, summoning, spells,
// and the combat step that resolves a whole side's attacks as events.

import { buildDeck } from './cards.js';

export const LANES = [
  { id: 'dawn',   name: 'DAWN',   suit: 'comet', glyph: '▲', blessing: '▲ Comet beasts strike with +1 power' },
  { id: 'zenith', name: 'ZENITH', suit: 'star',  glyph: '★', blessing: '★ Star beasts mend 1 each round' },
  { id: 'dusk',   name: 'DUSK',   suit: 'moon',  glyph: '☾', blessing: '☾ Moon beasts drain as they strike' },
];

let uid = 1;
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSide(rng) {
  return {
    life: 24, maxEnergy: 3, energy: 3,
    deck: buildDeck(rng), hand: [],
    lanes: [null, null, null], fatigue: 0,
  };
}

export function newDuel(seed = (Math.random() * 1e9) | 0) {
  const rng = mulberry(seed);
  const state = {
    seed, rng, round: 1, turn: 'player', over: null,
    player: makeSide(rng), enemy: makeSide(rng),
    stats: { played: 0, slain: 0, damageDealt: 0 },
    log: [],
  };
  for (let i = 0; i < 5; i++) { drawCard(state, 'player'); drawCard(state, 'enemy'); }
  logLine(state, 'The duel begins. <b>Your move.</b>');
  return state;
}

export const other = (side) => (side === 'player' ? 'enemy' : 'player');
export function logLine(state, html) {
  state.log.push(html);
  if (state.log.length > 60) state.log.shift();
}

export function drawCard(state, side) {
  const s = state[side];
  if (s.hand.length >= 8) return null;
  if (!s.deck.length) {
    s.fatigue += 1;
    s.life -= s.fatigue;
    logLine(state, `The ${side === 'player' ? 'challenger' : 'Keeper'}'s deck is empty — fatigue bites for ${s.fatigue}.`);
    checkOver(state);
    return null;
  }
  const card = s.deck.pop();
  s.hand.push(card);
  return card;
}

export function startTurn(state, side) {
  const s = state[side];
  state.turn = side;
  s.maxEnergy = Math.min(8, 2 + state.round);
  s.energy = s.maxEnergy;
  for (const beast of s.lanes) {
    if (!beast) continue;
    beast.ready = !beast.frozen;
    if (beast.frozen) beast.frozen = false;
  }
  // Zenith blessing: Star beasts mend.
  const zen = s.lanes[1];
  if (zen && zen.suit === 'star' && zen.health < zen.maxHealth) {
    zen.health += 1;
    logLine(state, `<b>${zen.name}</b> mends under the Zenith.`);
  }
  drawCard(state, side);
}

export function effectivePower(state, side, laneIdx) {
  const beast = state[side].lanes[laneIdx];
  if (!beast) return 0;
  let p = beast.power + (beast.buffPower || 0);
  if (LANES[laneIdx].suit === beast.suit && beast.suit === 'comet') p += 1;
  return p;
}

export function canAfford(state, side, card) {
  return state[side].energy >= card.cost;
}

// Summon a beast from hand into a lane. Returns events for animation/log.
export function playBeast(state, side, handIdx, laneIdx) {
  const s = state[side];
  const card = s.hand[handIdx];
  if (!card || card.kind !== 'beast' || s.lanes[laneIdx] || !canAfford(state, side, card)) return null;
  s.hand.splice(handIdx, 1);
  s.energy -= card.cost;
  const beast = {
    ...card, uid: uid++, maxHealth: card.health, buffPower: 0,
    shieldUp: card.ability === 'shield',
    ready: card.ability === 'swift', frozen: false, justPlayed: true,
  };
  s.lanes[laneIdx] = beast;
  if (side === 'player') state.stats.played += 1;
  const events = [{ type: 'summon', side, lane: laneIdx, beast }];
  logLine(state, `${side === 'player' ? 'You summon' : 'The Keeper summons'} <b>${card.name}</b> to the ${LANES[laneIdx].name}.`);
  if (card.ability === 'surge') events.push(...applySurge(state, side, laneIdx, beast));
  checkOver(state);
  return events;
}

function applySurge(state, side, laneIdx, beast) {
  const foe = other(side);
  const events = [];
  if (beast.surge === 'burn1') {
    state[foe].life -= 1;
    if (side === 'player') state.stats.damageDealt += 1;
    events.push({ type: 'face', side: foe, amount: 1, source: beast });
    logLine(state, `<b>${beast.name}</b> singes the ${foe === 'player' ? 'challenger' : 'Keeper'} for 1.`);
  } else if (beast.surge === 'heal2' || beast.surge === 'heal4') {
    const n = beast.surge === 'heal2' ? 2 : 4;
    state[side].life = Math.min(30, state[side].life + n);
    events.push({ type: 'heal', side, amount: n });
    logLine(state, `<b>${beast.name}</b> mends the ${side === 'player' ? 'challenger' : 'Keeper'} for ${n}.`);
  } else if (beast.surge === 'draw1') {
    drawCard(state, side);
    events.push({ type: 'draw', side });
    logLine(state, `<b>${beast.name}</b> rides the tide — a card drawn.`);
  } else if (beast.surge === 'freeze') {
    const target = state[foe].lanes[laneIdx];
    if (target) {
      target.frozen = true;
      events.push({ type: 'freeze', side: foe, lane: laneIdx });
      logLine(state, `<b>${beast.name}</b> freezes <b>${target.name}</b> solid.`);
    }
  }
  return events;
}

// Cast a spell. target = {side, lane} for targeted spells, else null.
export function playSpell(state, side, handIdx, target) {
  const s = state[side];
  const card = s.hand[handIdx];
  if (!card || card.kind !== 'spell' || !canAfford(state, side, card)) return null;
  const foe = other(side);
  const events = [{ type: 'spell', side, card }];
  const hurt = (tSide, lane, amount) => {
    const beast = state[tSide].lanes[lane];
    if (!beast) return;
    events.push(...damageBeast(state, tSide, lane, amount, card));
  };
  switch (card.spell) {
    case 'damage3':
      if (!target) return null;
      hurt(target.side, target.lane, 3);
      logLine(state, `<b>Cometfall</b> crashes down for 3.`);
      break;
    case 'drain2':
      if (!target) return null;
      hurt(target.side, target.lane, 2);
      s.life = Math.min(30, s.life + 2);
      events.push({ type: 'heal', side, amount: 2 });
      logLine(state, `<b>Moonbite</b> drinks deep — 2 dealt, 2 mended.`);
      break;
    case 'buff22': {
      if (!target) return null;
      const beast = state[target.side].lanes[target.lane];
      if (!beast) return null;
      beast.buffPower = (beast.buffPower || 0) + 2;
      beast.health += 2; beast.maxHealth += 2;
      events.push({ type: 'buff', side: target.side, lane: target.lane });
      logLine(state, `<b>Starblessing</b> gilds <b>${beast.name}</b> (+2/+2).`);
      break;
    }
    case 'freeze': {
      if (!target) return null;
      const beast = state[target.side].lanes[target.lane];
      if (!beast) return null;
      beast.frozen = true;
      events.push({ type: 'freeze', side: target.side, lane: target.lane });
      logLine(state, `<b>Undertow</b> freezes <b>${beast.name}</b>.`);
      break;
    }
    case 'draw2':
      drawCard(state, side); drawCard(state, side);
      events.push({ type: 'draw', side });
      logLine(state, `<b>Second Wind</b> — two cards drawn.`);
      break;
    default:
      return null;
  }
  s.hand.splice(handIdx, 1);
  s.energy -= card.cost;
  if (side === 'player') state.stats.played += 1;
  checkOver(state);
  return events;
}

export function spellNeedsTarget(card) {
  return ['damage3', 'drain2', 'buff22', 'freeze'].includes(card.spell);
}
export function spellTargetSide(card, side) {
  return card.spell === 'buff22' ? side : other(side);
}

// Damage a beast; handles shield, death, echo. Returns events.
export function damageBeast(state, side, laneIdx, amount, source) {
  const beast = state[side].lanes[laneIdx];
  if (!beast || amount <= 0) return [];
  const events = [];
  if (beast.shieldUp) {
    beast.shieldUp = false;
    events.push({ type: 'shieldPop', side, lane: laneIdx });
    logLine(state, `<b>${beast.name}</b>'s shield shatters, unharmed.`);
    return events;
  }
  beast.health -= amount;
  events.push({ type: 'hit', side, lane: laneIdx, amount });
  if (source && source.ability === 'venom' && beast.health > 0) {
    beast.health = 0;
    logLine(state, `Venom claims <b>${beast.name}</b>.`);
  }
  if (beast.health <= 0) {
    state[side].lanes[laneIdx] = null;
    events.push({ type: 'death', side, lane: laneIdx, beast });
    logLine(state, `<b>${beast.name}</b> falls from the sky.`);
    if (side === 'enemy') state.stats.slain += 1;
    if (beast.ability === 'echo') {
      drawCard(state, side);
      events.push({ type: 'draw', side });
      logLine(state, `Its echo draws a card.`);
    }
  }
  return events;
}

// Resolve all attacks for `side`: each ready beast strikes across its lane.
// Returns a list of attack events in lane order for step-by-step animation.
export function resolveCombat(state, side) {
  const foe = other(side);
  const attacks = [];
  for (let lane = 0; lane < 3; lane++) {
    const beast = state[side].lanes[lane];
    if (!beast || !beast.ready) continue;
    const power = effectivePower(state, side, lane);
    const defender = state[foe].lanes[lane];
    const attack = { type: 'attack', side, lane, power, beast, events: [] };
    if (defender) {
      attack.events.push(...damageBeast(state, foe, lane, power, beast));
      // Defender strikes back if it survived.
      const stillThere = state[foe].lanes[lane];
      if (stillThere) {
        const back = effectivePower(state, foe, lane);
        attack.events.push(...damageBeast(state, side, lane, back, stillThere));
      }
      logLine(state, `<b>${beast.name}</b> clashes with <b>${defender.name}</b> in the ${LANES[lane].name}.`);
    } else {
      state[foe].life -= power;
      if (side === 'player') state.stats.damageDealt += power;
      attack.events.push({ type: 'face', side: foe, amount: power, source: beast });
      logLine(state, `<b>${beast.name}</b> strikes the ${foe === 'player' ? 'challenger' : 'Keeper'} for <b>${power}</b>!`);
    }
    const drains = beast.ability === 'drain' ||
      (LANES[lane].suit === 'moon' && beast.suit === 'moon');
    if (drains && power > 0 && state[side].lanes[lane]) {
      state[side].life = Math.min(30, state[side].life + power);
      attack.events.push({ type: 'heal', side, amount: power });
    }
    beast.ready = false;
    attacks.push(attack);
    if (checkOver(state)) break;
  }
  for (const beast of state[side].lanes) if (beast) beast.justPlayed = false;
  return attacks;
}

export function checkOver(state) {
  if (state.over) return state.over;
  if (state.enemy.life <= 0 && state.player.life <= 0) state.over = 'draw';
  else if (state.enemy.life <= 0) state.over = 'player';
  else if (state.player.life <= 0) state.over = 'enemy';
  return state.over;
}

export function endRound(state) {
  state.round += 1;
}
