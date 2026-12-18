// render.js — turns duel state into DOM: hero plaques, the three lanes,
// both hands, energy pips and the chronicle. Pure presentation, no rules.

import { SUITS, cardArt } from './cards.js';
import { LANES, effectivePower } from './engine.js';

const $ = (id) => document.getElementById(id);

export function cardElement(card, opts = {}) {
  const el = document.createElement('div');
  el.className = `card suit-${card.suit}${card.kind === 'spell' ? ' spell' : ''}`;
  if (opts.extraClass) el.classList.add(opts.extraClass);
  const suit = SUITS[card.suit];
  const stats = card.kind === 'beast'
    ? `<div class="stat power" title="Power">${opts.power ?? card.power}</div>
       <div class="stat health${card.health < (card.maxHealth ?? card.health) ? ' hurt' : ''}" title="Health">${card.health}</div>`
    : `<div class="stat spell-mark" title="Spell">✦</div><div class="stat spell-mark">${suit.glyph}</div>`;
  el.innerHTML = `
    <div class="cost" title="Starlight cost">${card.cost}</div>
    <div class="suit-glyph" style="color:${suit.color}">${suit.glyph}</div>
    ${card.shieldUp ? '<div class="shield-badge" title="Shield up">⛨</div>' : ''}
    ${card.buffPower ? `<div class="buff-badge">+${card.buffPower}/+${card.buffPower}</div>` : ''}
    ${card.frozen ? '<div class="sleep-mark" title="Frozen">❄</div>' : ''}
    ${!card.ready && card.kind === 'beast' && opts.inLane && !card.frozen ? '<div class="sleep-mark" title="Resting">💤</div>' : ''}
    <div class="art">${cardArt(card)}</div>
    <div class="name">${card.name}</div>
    <div class="ability">${card.text}</div>
    <div class="stats">${stats}</div>`;
  el.dataset.cardId = card.id;
  return el;
}

function energyPips(side) {
  let html = '';
  for (let i = 0; i < side.maxEnergy; i++) {
    html += `<div class="pip${i < side.energy ? ' full' : ''}"></div>`;
  }
  return html + `<span class="energy-num">${side.energy}/${side.maxEnergy} ✦</span>`;
}

export function renderAll(state, ui) {
  $('round-banner').textContent = `✦ Round ${state.round} ✦`;
  $('enemy-life').textContent = Math.max(0, state.enemy.life);
  $('player-life').textContent = Math.max(0, state.player.life);
  $('enemy-energy').innerHTML = energyPips(state.enemy);
  $('player-energy').innerHTML = energyPips(state.player);
  $('enemy-deck').textContent = `🂠 ${state.enemy.deck.length}`;
  $('player-deck').textContent = `🂠 ${state.player.deck.length}`;

  // Enemy hand: face-down backs.
  const eh = $('enemy-hand');
  eh.innerHTML = '';
  state.enemy.hand.forEach(() => {
    const b = document.createElement('div');
    b.className = 'card-back';
    b.textContent = '✦';
    eh.appendChild(b);
  });

  renderLanes(state, ui);
  renderPlayerHand(state, ui);
  renderLog(state);
}

function renderLanes(state, ui) {
  const wrap = $('lanes');
  wrap.innerHTML = '';
  LANES.forEach((lane, i) => {
    const el = document.createElement('div');
    el.className = `lane ${lane.id}`;
    el.dataset.lane = i;
    if (ui.targetLanes && ui.targetLanes.includes(i)) el.classList.add('targetable');
    el.innerHTML = `
      <div class="lane-head">
        <div class="lane-name" style="color:${SUITS[lane.suit].color}">${lane.glyph} ${lane.name} ${lane.glyph}</div>
        <div class="lane-blessing">${lane.blessing}</div>
      </div>
      <div class="slot enemy-slot" data-side="enemy" data-lane="${i}"></div>
      <div class="lane-vs">— ⚔ —</div>
      <div class="slot player-slot" data-side="player" data-lane="${i}"></div>`;
    for (const side of ['enemy', 'player']) {
      const slot = el.querySelector(`.${side}-slot`);
      const beast = state[side].lanes[i];
      if (beast) {
        const card = cardElement(beast, { inLane: true, power: effectivePower(state, side, i) });
        card.dataset.side = side;
        card.dataset.lane = i;
        if (ui.targetBeasts && ui.targetBeasts.some((t) => t.side === side && t.lane === i)) {
          card.classList.add('targetable-card');
        }
        slot.appendChild(card);
      } else {
        slot.innerHTML = `<div class="empty-mark">${lane.glyph}</div>`;
      }
    }
    wrap.appendChild(el);
  });
}

function renderPlayerHand(state, ui) {
  const hand = $('player-hand');
  hand.innerHTML = '';
  state.player.hand.forEach((card, i) => {
    const el = cardElement(card);
    el.dataset.handIdx = i;
    if (card.cost > state.player.energy) el.classList.add('unaffordable');
    if (ui.selected === i) el.classList.add('selected');
    if (ui.justDrew && ui.justDrew.includes(card)) el.classList.add('dealt');
    hand.appendChild(el);
  });
}

function renderLog(state) {
  const log = $('log');
  log.innerHTML = state.log.slice(-14).map((l) => `<li>${l}</li>`).join('');
  log.scrollTop = log.scrollHeight;
}

export function laneCardEl(side, lane) {
  return document.querySelector(`.slot[data-side="${side}"][data-lane="${lane}"] .card`);
}
export function heroEl(side) {
  return document.getElementById(side === 'player' ? 'player-hero' : 'enemy-hero');
}
export function setHint(html) { $('hint').innerHTML = html; }
