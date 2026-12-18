// engine.js — duel state and rules: three blessed lanes, Starlight economy,
// summoning, spells, suit Resonance, Keeper traits, and the combat step
// that resolves a whole side's attacks as animatable events.

import { buildDeckFromSpec, SUITS } from './cards.js';
import { rollEdicts, edictById } from './edicts.js';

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

function makeSide(rng, spec, life) {
  return {
    life, maxEnergy: 3, energy: 3,
    deck: buildDeckFromSpec(spec, rng), hand: [],
    lanes: [null, null, null], fatigue: 0,
    playedThisTurn: {}, resonatedThisTurn: {},
  };
}

// opts: { playerSpec, enemySpec, playerLife, enemyLife, meta }
// meta carries campaign context: { sky, deckName } for log/UI flavour.
export function newDuel(seed = (Math.random() * 1e9) | 0, opts = {}) {
  const rng = mulberry(seed);
  const relics = opts.relics ?? [];
  const state = {
    seed, rng, round: 1, turn: 'player', over: null,
    meta: opts.meta ?? {}, relics, edicts: rollEdicts(rng),
    firstBeastPlayed: false,
    player: makeSide(rng, opts.playerSpec, (opts.playerLife ?? 24) + (relics.includes('heart-of-dawn') ? 4 : 0)),
    enemy: makeSide(rng, opts.enemySpec, opts.enemyLife ?? 24),
    stats: { played: 0, slain: 0, damageDealt: 0, resonance: 0, spells: 0, biggestHit: 0 },
    log: [],
  };
  for (let i = 0; i < 5; i++) { drawCard(state, 'player'); drawCard(state, 'enemy'); }
  if (relics.includes('deep-pockets')) drawCard(state, 'player');
  const sky = state.meta.sky;
  logLine(state, sky
    ? `Sky ${sky.n} — <b>${sky.name}</b>. ${sky.keeper} awaits. <b>Your move.</b>`
    : 'The duel begins. <b>Your move.</b>');
  if (sky) logLine(state, `Trait: <b>${sky.trait.text}</b>`);
  logLine(state, `Lane Edicts: ${state.edicts.map((id,i)=>`${LANES[i].name} <b>${edictById(id).name}</b> (${edictById(id).text})`).join(' · ')} — they shift every 3 rounds.`);
  return state;
}

export const other = (side) => (side === 'player' ? 'enemy' : 'player');
export const keeperName = (state) => state.meta.sky?.keeper ?? 'The Keeper';
export const hasRelic = (state, side, id) => side === 'player' && (state.relics ?? []).includes(id);
export const laneEdict = (state, laneIdx) => edictById(state.edicts?.[laneIdx]);

export function logLine(state, html) {
  state.log.push(html);
  if (state.log.length > 80) state.log.shift();
}

export function drawCard(state, side) {
  const s = state[side];
  if (s.hand.length >= 8) return null;
  if (!s.deck.length) {
    s.fatigue += 1;
    s.life -= s.fatigue;
    logLine(state, `${side === 'player' ? 'Your' : `${keeperName(state)}’s`} deck is empty — fatigue bites for ${s.fatigue}.`);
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
  const trait = state.meta.sky?.trait;
  const cap = (side === 'enemy' && trait?.kind === 'energy') || hasRelic(state, side, 'ninth-star') ? 9 : 8;
  s.maxEnergy = Math.min(cap, 2 + state.round);
  s.energy = s.maxEnergy;
  s.playedThisTurn = {};
  s.resonatedThisTurn = {};
  for (const beast of s.lanes) {
    if (!beast) continue;
    beast.ready = !beast.frozen;
    if (beast.frozen) beast.frozen = false;
  }
  // Zenith blessing + mend edicts.
  s.lanes.forEach((beast, lane) => {
    if (!beast || beast.health >= beast.maxHealth) return;
    const ed = laneEdict(state, lane);
    if ((lane === 1 && beast.suit === 'star') || (ed.kind === 'mend' && beast.suit === ed.suit)) {
      beast.health += 1;
      logLine(state, `<b>${beast.name}</b> mends under the ${lane === 1 ? 'Zenith' : ed.name}.`);
    }
  });
  // Keeper traits that tick at the start of her turn.
  if (side === 'enemy' && trait?.kind === 'mend' && s.life > 0) {
    s.life = Math.min(40, s.life + 1);
    logLine(state, `<b>${keeperName(state)}</b> mends 1 (${trait.text.split(' — ')[0]}).`);
  }
  drawCard(state, side);
  if (side === 'enemy' && trait?.kind === 'insight' && state.round % 2 === 0) {
    drawCard(state, side);
    logLine(state, `<b>${keeperName(state)}</b> draws deeper (${trait.text.split(' — ')[0]}).`);
  }
}

export function effectivePower(state, side, laneIdx) {
  const beast = state[side].lanes[laneIdx];
  if (!beast) return 0;
  let p = beast.power + (beast.buffPower || 0);
  if (LANES[laneIdx].suit === beast.suit && beast.suit === 'comet') p += 1; // Dawn blessing
  const ed = laneEdict(state, laneIdx);
  if (ed.kind === 'power' && beast.suit === ed.suit) p += 1;
  if (beast.ability === 'swift' && hasRelic(state, side, 'comet-spurs')) p += 1;
  const trait = state.meta.sky?.trait;
  if (side === 'enemy' && trait?.kind === 'empower' && beast.suit === trait.suit) p += 1;
  return p;
}

export const canAfford = (state, side, card) => state[side].energy >= card.cost;

// ---- Resonance -----------------------------------------------------------
// Playing a second card of the same suit in one turn triggers that suit's
// Resonance once per turn: Comet burns, Moon mends, Star rallies, Wave flows.
function trackResonance(state, side, card) {
  const s = state[side];
  const foe = other(side);
  s.playedThisTurn[card.suit] = (s.playedThisTurn[card.suit] || 0) + 1;
  if (s.playedThisTurn[card.suit] < 2 || s.resonatedThisTurn[card.suit]) return [];
  s.resonatedThisTurn[card.suit] = true;
  if (side === 'player') state.stats.resonance += 1;
  const suit = SUITS[card.suit];
  const who = side === 'player' ? 'Your' : `${keeperName(state)}’s`;
  logLine(state, `${suit.glyph} <b>${suit.name} Resonance!</b> ${who} second ${suit.name} card — ${suit.resonance}.`);
  const events = [{ type: 'resonance', side, suit: card.suit }];
  if (card.suit === 'comet') {
    const dmg = hasRelic(state, side, 'ember-heart') ? 3 : 2;
    state[foe].life -= dmg;
    if (side === 'player') state.stats.damageDealt += dmg;
    events.push({ type: 'face', side: foe, amount: dmg, source: card });
  } else if (card.suit === 'moon') {
    const mend = hasRelic(state, side, 'moon-chalice') ? 5 : 3;
    s.life = Math.min(34, s.life + mend);
    events.push({ type: 'heal', side, amount: mend });
  } else if (card.suit === 'star') {
    for (const beast of s.lanes) {
      if (!beast) continue;
      beast.buffPower = (beast.buffPower || 0) + 1;
      beast.health += 1; beast.maxHealth += 1;
    }
    events.push({ type: 'rally', side });
    if (hasRelic(state, side, 'star-choir')) { drawCard(state, side); events.push({ type: 'draw', side }); }
  } else if (card.suit === 'wave') {
    drawCard(state, side);
    s.energy += hasRelic(state, side, 'tide-prism') ? 2 : 1;
    events.push({ type: 'draw', side });
  }
  if (hasRelic(state, side, 'resonance-lens')) {
    state[foe].life -= 1;
    if (side === 'player') state.stats.damageDealt += 1;
    events.push({ type: 'face', side: foe, amount: 1, source: card });
  }
  checkOver(state);
  return events;
}

// Summon a beast from hand into a lane. Returns events for animation/log.
export function playBeast(state, side, handIdx, laneIdx) {
  const s = state[side];
  const card = s.hand[handIdx];
  if (!card || card.kind !== 'beast' || s.lanes[laneIdx] || !canAfford(state, side, card)) return null;
  s.hand.splice(handIdx, 1);
  s.energy -= card.cost;
  const ed = laneEdict(state, laneIdx);
  const beast = {
    ...card, uid: uid++, maxHealth: card.health, buffPower: 0,
    shieldUp: card.ability === 'shield' || card.ability === 'aegis' ||
      (ed.kind === 'shield' && card.suit === ed.suit) ||
      (side === 'player' && !state.firstBeastPlayed && hasRelic(state, side, 'aegis-seed')),
    reborn: false, edictThorns: ed.kind === 'thorns' && card.suit === ed.suit,
    ready: card.ability === 'swift' || (ed.kind === 'swift' && card.suit === ed.suit),
    frozen: false, justPlayed: true,
  };
  if (side === 'player') state.firstBeastPlayed = true;
  if (beast.shieldUp && hasRelic(state, side, 'gilded-ward')) {
    beast.buffPower += 1; beast.health += 1; beast.maxHealth += 1;
  }
  if (card.ability === 'venom' && hasRelic(state, side, 'venom-vial')) {
    beast.health += 2; beast.maxHealth += 2;
  }
  s.lanes[laneIdx] = beast;
  if (side === 'player') state.stats.played += 1;
  const events = [{ type: 'summon', side, lane: laneIdx, beast }];
  logLine(state, `${side === 'player' ? 'You summon' : `${keeperName(state)} summons`} <b>${card.name}</b>${card.rarity === 'legendary' ? ' ✦' : ''} to the ${LANES[laneIdx].name}.`);
  if (card.ability === 'surge') events.push(...applySurge(state, side, laneIdx, beast));
  if (card.ability === 'choir') {
    for (const ally of s.lanes) if (ally && ally !== beast) ally.buffPower = (ally.buffPower || 0) + 1;
    logLine(state, `<b>${card.name}</b>’s Choir lifts every friendly beast (+1 power).`);
    events.push({ type: 'rally', side });
  }
  if (card.rarity === 'legendary' && hasRelic(state, side, 'legend-banner')) {
    s.life = Math.min(34, s.life + 3);
    events.push({ type: 'heal', side, amount: 3 });
  }
  events.push(...trackResonance(state, side, card));
  checkOver(state);
  return events;
}

function applySurge(state, side, laneIdx, beast) {
  const foe = other(side);
  const events = [];
  const burn = (n) => {
    state[foe].life -= n;
    if (side === 'player') state.stats.damageDealt += n;
    events.push({ type: 'face', side: foe, amount: n, source: beast });
    logLine(state, `<b>${beast.name}</b> burns the ${foe === 'player' ? 'challenger' : keeperName(state)} for ${n}.`);
  };
  const heal = (n) => {
    state[side].life = Math.min(30, state[side].life + n);
    events.push({ type: 'heal', side, amount: n });
    logLine(state, `<b>${beast.name}</b> mends the ${side === 'player' ? 'challenger' : keeperName(state)} for ${n}.`);
  };
  if (beast.surge === 'burn1') burn(1);
  else if (beast.surge === 'burn2') burn(2);
  else if (beast.surge === 'heal2') heal(2);
  else if (beast.surge === 'heal3') heal(3);
  else if (beast.surge === 'heal4') heal(4);
  else if (beast.surge === 'draw1') {
    drawCard(state, side);
    events.push({ type: 'draw', side });
    logLine(state, `<b>${beast.name}</b> rides the tide — a card drawn.`);
  } else if (beast.surge === 'heal5') heal(5);
  else if (beast.surge === 'draw2') {
    drawCard(state, side); drawCard(state, side);
    events.push({ type: 'draw', side });
    logLine(state, `<b>${beast.name}</b> foresees — two cards drawn.`);
  } else if (beast.surge === 'freezeAll') {
    for (let lane = 0; lane < 3; lane++) {
      const t = state[foe].lanes[lane];
      if (t) { t.frozen = true; events.push({ type: 'freeze', side: foe, lane }); }
    }
    logLine(state, `<b>${beast.name}</b> stills every enemy beast.`);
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
  const bonus = hasRelic(state, side, 'spellglass') ? 1 : 0;
  const hurt = (tSide, lane, amount) => {
    if (state[tSide].lanes[lane]) events.push(...damageBeast(state, tSide, lane, amount, card));
  };
  switch (card.spell) {
    case 'damage':
      if (!target) return null;
      hurt(target.side, target.lane, card.amount + bonus);
      logLine(state, `<b>${card.name}</b> crashes down for ${card.amount}.`);
      break;
    case 'drain':
      if (!target) return null;
      hurt(target.side, target.lane, card.amount + bonus);
      s.life = Math.min(30, s.life + card.amount);
      events.push({ type: 'heal', side, amount: card.amount });
      logLine(state, `<b>${card.name}</b> drinks deep — ${card.amount} dealt, ${card.amount} mended.`);
      break;
    case 'buff22': {
      if (!target) return null;
      const beast = state[target.side].lanes[target.lane];
      if (!beast) return null;
      beast.buffPower = (beast.buffPower || 0) + 2;
      beast.health += 2; beast.maxHealth += 2;
      events.push({ type: 'buff', side: target.side, lane: target.lane });
      logLine(state, `<b>${card.name}</b> gilds <b>${beast.name}</b> (+2/+2).`);
      break;
    }
    case 'freeze': {
      if (!target) return null;
      const beast = state[target.side].lanes[target.lane];
      if (!beast) return null;
      beast.frozen = true;
      events.push({ type: 'freeze', side: target.side, lane: target.lane });
      logLine(state, `<b>${card.name}</b> freezes <b>${beast.name}</b>.`);
      break;
    }
    case 'buff33': {
      if (!target) return null;
      const beast = state[target.side].lanes[target.lane];
      if (!beast) return null;
      beast.buffPower = (beast.buffPower || 0) + 3;
      beast.health += 3; beast.maxHealth += 3;
      events.push({ type: 'buff', side: target.side, lane: target.lane });
      logLine(state, `<b>${card.name}</b> crowns <b>${beast.name}</b> (+3/+3).`);
      break;
    }
    case 'freezeAll':
      for (let lane = 0; lane < 3; lane++) {
        const beast = state[foe].lanes[lane];
        if (beast) { beast.frozen = true; events.push({ type: 'freeze', side: foe, lane }); }
      }
      logLine(state, `<b>${card.name}</b> stills every enemy beast.`);
      break;
    case 'draw2':
      drawCard(state, side); drawCard(state, side);
      events.push({ type: 'draw', side });
      logLine(state, `<b>${card.name}</b> — two cards drawn.`);
      break;
    case 'mend':
      s.life = Math.min(30, s.life + 6);
      drawCard(state, side);
      events.push({ type: 'heal', side, amount: 6 }, { type: 'draw', side });
      logLine(state, `<b>${card.name}</b> — 6 mended, a card drawn.`);
      break;
    case 'nova':
      for (let lane = 0; lane < 3; lane++) hurt(foe, lane, card.amount + bonus);
      logLine(state, `<b>${card.name}</b> drowns every enemy beast for ${card.amount}.`);
      break;
    default:
      return null;
  }
  s.hand.splice(handIdx, 1);
  s.energy -= card.cost;
  if (side === 'player') { state.stats.played += 1; state.stats.spells += 1; }
  events.push(...trackResonance(state, side, card));
  checkOver(state);
  return events;
}

export function spellNeedsTarget(card) {
  return ['damage', 'drain', 'buff22', 'buff33', 'freeze'].includes(card.spell);
}
export function spellTargetSide(card, side) {
  return (card.spell === 'buff22' || card.spell === 'buff33') ? side : other(side);
}

// Damage a beast; handles shield, venom, thorns, rebirth, echo, death.
// `source` is the attacking beast or spell card (for venom/thorns).
export function damageBeast(state, side, laneIdx, amount, source, isThorns = false) {
  const beast = state[side].lanes[laneIdx];
  if (!beast || amount <= 0) return [];
  const events = [];
  if (beast.ability === 'ward' && source && !source.uid) {
    logLine(state, `<b>${beast.name}</b>’s Ward shrugs off the spell.`);
    events.push({ type: 'shieldPop', side, lane: laneIdx });
    return events;
  }
  if (beast.shieldUp) {
    beast.shieldUp = false;
    events.push({ type: 'shieldPop', side, lane: laneIdx });
    logLine(state, `<b>${beast.name}</b>’s shield shatters, unharmed.`);
    return events;
  }
  beast.health -= amount;
  events.push({ type: 'hit', side, lane: laneIdx, amount });
  if (source && source.ability === 'venom' && beast.health > 0) {
    beast.health = 0;
    logLine(state, `Venom claims <b>${beast.name}</b>.`);
  }
  if (beast.health <= 0) {
    if (beast.ability === 'rebirth' && !beast.reborn) {
      beast.reborn = true;
      beast.health = hasRelic(state, side, 'phoenix-ash') ? 3 : 1;
      beast.ready = false;
      events.push({ type: 'rebirth', side, lane: laneIdx, beast });
      logLine(state, `<b>${beast.name}</b> refuses death — reborn at 1 health!`);
    } else {
      state[side].lanes[laneIdx] = null;
      events.push({ type: 'death', side, lane: laneIdx, beast });
      logLine(state, `<b>${beast.name}</b> falls from the sky.`);
      if (side === 'enemy') state.stats.slain += 1;
      if (beast.ability === 'echo') {
        drawCard(state, side);
        if (hasRelic(state, side, 'echo-bell')) drawCard(state, side);
        events.push({ type: 'draw', side });
        logLine(state, 'Its echo draws a card.');
      }
    }
  }
  // Thorns: the attacker (a beast across the lane) takes 2 back.
  if (!isThorns && (beast.ability === 'thorns' || beast.ability === 'aegis' || beast.edictThorns) && source && source.uid) {
    const atkSide = other(side);
    const atkLane = state[atkSide].lanes.findIndex((b) => b && b.uid === source.uid);
    if (atkLane >= 0) {
      const bite = hasRelic(state, side, 'thorn-crown') ? 3 : 2;
      logLine(state, `<b>${beast.name}</b>’s thorns bite back for ${bite}.`);
      events.push(...damageBeast(state, atkSide, atkLane, bite, beast, true));
    }
  }
  return events;
}

// Resolve all attacks for `side`: each ready beast strikes across its lane.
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
      const stillThere = state[foe].lanes[lane];
      const attackerAlive = state[side].lanes[lane] === beast;
      if (stillThere && attackerAlive) {
        const back = effectivePower(state, foe, lane);
        attack.events.push(...damageBeast(state, side, lane, back, stillThere));
      }
      logLine(state, `<b>${beast.name}</b> clashes with <b>${defender.name}</b> in the ${LANES[lane].name}.`);
    } else {
      state[foe].life -= power;
      if (side === 'player') {
        state.stats.damageDealt += power;
        state.stats.biggestHit = Math.max(state.stats.biggestHit, power);
      }
      attack.events.push({ type: 'face', side: foe, amount: power, source: beast });
      logLine(state, `<b>${beast.name}</b> strikes ${foe === 'player' ? 'you' : keeperName(state)} for <b>${power}</b>!`);
    }
    const ed = laneEdict(state, lane);
    const drains = beast.ability === 'drain' ||
      (LANES[lane].suit === 'moon' && beast.suit === 'moon') ||
      (ed.kind === 'drain' && beast.suit === ed.suit);
    if (drains && power > 0 && state[side].lanes[lane] === beast) {
      const healed = power + (beast.ability === 'drain' && hasRelic(state, side, 'vampire-moon') ? 1 : 0);
      state[side].life = Math.min(34, state[side].life + healed);
      attack.events.push({ type: 'heal', side, amount: healed });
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
  if (state.round % 3 === 1 && state.round > 1) {
    state.edicts = [state.edicts[2], state.edicts[0], state.edicts[1]];
    logLine(state, `✦ <b>Lane Edicts shift!</b> ${state.edicts.map((id,i)=>`${LANES[i].name} ${edictById(id).text}`).join(' · ')}`);
  }
}
