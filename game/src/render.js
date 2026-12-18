// render.js — turns duel state into DOM: hero plaques, the three lanes,
// both hands, energy pips, Resonance tracker, campaign panel and the
// chronicle. Pure presentation, no rules.

import { SUITS, RARITIES, cardArt } from './cards.js';
import { LANES, effectivePower, laneEdict, countersSuit } from './engine.js';
import { keeperIntent, forecast } from './ai.js';
import { relicById } from './relics.js';
import { SUITS as SUIT_MAP } from './cards.js';
import { ROMAN } from './campaign.js';

const $ = (id) => document.getElementById(id);

export function cardElement(card, opts = {}) {
  const el = document.createElement('div');
  el.className = `card suit-${card.suit} rarity-${card.rarity}${card.kind === 'spell' ? ' spell' : ''}`;
  if (opts.extraClass) el.classList.add(opts.extraClass);
  const suit = SUITS[card.suit];
  const rarity = RARITIES[card.rarity];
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
    ${card.reborn ? '<div class="reborn-badge" title="Reborn — no second return">♻</div>' : ''}
    ${!card.ready && card.kind === 'beast' && opts.inLane && !card.frozen ? '<div class="sleep-mark" title="Resting">💤</div>' : ''}
    <div class="art">${cardArt(card)}</div>
    <div class="name">${card.name}</div>
    <div class="ability">${card.text}</div>
    <div class="rarity-gem" style="color:${rarity.color}" title="${rarity.name}">${rarity.gem}</div>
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

// Resonance tracker: one chip per suit showing cards played this turn;
// a lit chip means Resonance already triggered, a half chip means one more
// card of that suit will trigger it.
function resonanceChips(state, side) {
  const s = state[side];
  return Object.entries(SUITS).map(([key, suit]) => {
    const n = s.playedThisTurn[key] || 0;
    const done = s.resonatedThisTurn[key];
    const chained = s.chainedThisTurn?.[key];
    const cls = chained ? 'res-chain' : done ? 'res-done' : n >= 1 ? 'res-primed' : '';
    const label = chained ? '⛓✦' : n === 2 ? '⛓×2' : done ? '✦' : n === 1 ? '×1' : '·';
    return `<span class="res-chip ${cls}" style="--suit:${suit.color}"
      title="${suit.name} Resonance: ${suit.resonance}. A 3rd ${suit.name} card chains Grand Resonance!">${suit.glyph}<b>${label}</b></span>`;
  }).join('');
}

export function renderAll(state, ui) {
  const sky = state.meta.sky;
  $('round-banner').textContent = sky
    ? `Sky ${ROMAN[sky.n - 1]} · Round ${state.round}`
    : `✦ Round ${state.round} ✦`;
  $('enemy-life').textContent = Math.max(0, state.enemy.life);
  $('player-life').textContent = Math.max(0, state.player.life);
  $('enemy-energy').innerHTML = energyPips(state.enemy);
  $('player-energy').innerHTML = energyPips(state.player);
  $('enemy-deck').textContent = `Deck ${state.enemy.deck.length}`;
  $('player-deck').textContent = `Deck ${state.player.deck.length}`;
  $('player-resonance').innerHTML = resonanceChips(state, 'player');
  $('enemy-resonance').innerHTML = resonanceChips(state, 'enemy');

  if (sky) {
    $('enemy-name').textContent = sky.keeper;
    $('enemy-title').textContent = sky.title;
    $('sky-panel-title').textContent = `SKY ${ROMAN[sky.n - 1]} — ${sky.name.toUpperCase()}`;
    $('sky-panel-body').innerHTML =
      `<b>${sky.keeper}</b>, ${sky.title}.<br>${sky.trait.text}<br>` +
      (state.meta.daily ? `<br><span class="sky-daily">☀ Daily Constellation — ${state.meta.daily.name}: ${state.meta.daily.text}</span>` : '') +
      `<br><span class="sky-objective">Objective: bring her Moonheart (${sky.life}) to zero.</span>`;
  }
  if (state.meta.deckName) $('player-title').textContent = `${state.meta.deckName} deck`;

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
  renderIntent(state);
  renderRelics(state);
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
        <div class="lane-edict" style="color:${SUITS[laneEdict(state, i).suit].color}">⚖ ${laneEdict(state, i).name}: ${laneEdict(state, i).text}</div>
      </div>
      <div class="slot enemy-slot" data-side="enemy" data-lane="${i}"></div>
      <div class="lane-vs">— ⚔ —</div>
      <div class="slot player-slot" data-side="player" data-lane="${i}"></div>`;
    for (const side of ['enemy', 'player']) {
      const slot = el.querySelector(`.${side}-slot`);
      const beast = state[side].lanes[i];
      if (beast) {
        const card = cardElement(beast, { inLane: true, power: effectivePower(state, side, i) });
        const across = state[side === 'player' ? 'enemy' : 'player'].lanes[i];
        if (across && countersSuit(beast.suit, across.suit)) {
          card.insertAdjacentHTML('beforeend',
            `<div class="counter-badge" title="Counter-Wheel: +2 clash damage vs ${SUITS[across.suit].name}">${SUITS[beast.suit].glyph}&gt;${SUITS[across.suit].glyph} +2</div>`);
        } else if (across && countersSuit(across.suit, beast.suit)) {
          card.insertAdjacentHTML('beforeend',
            `<div class="counter-badge predator" title="Countered by ${SUITS[across.suit].name}: takes +2 clash damage">⚠ ${SUITS[across.suit].glyph}&gt;${SUITS[beast.suit].glyph}</div>`);
        }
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
    // Resonance hint: this card would complete a pair — or chain a Grand
    // Resonance as the 3rd card of its suit this turn.
    const s = state.player;
    const played = s.playedThisTurn[card.suit] || 0;
    if (played === 1 && !s.resonatedThisTurn[card.suit] && card.cost <= s.energy) {
      el.classList.add('resonance-ready');
    } else if (played === 2 && !s.chainedThisTurn?.[card.suit] && card.cost <= s.energy) {
      el.classList.add('chain-ready');
    }
    hand.appendChild(el);
  });
}

function renderLog(state) {
  const log = $('log');
  log.innerHTML = state.log.slice(-16).map((l) => `<li>${l}</li>`).join('');
  log.scrollTop = log.scrollHeight;
}

export function laneCardEl(side, lane) {
  return document.querySelector(`.slot[data-side="${side}"][data-lane="${lane}"] .card`);
}
export function heroEl(side) {
  return document.getElementById(side === 'player' ? 'player-hero' : 'enemy-hero');
}
export function setHint(html) { $('hint').innerHTML = html; }

function renderIntent(state) {
  const bar = $('intent-bar');
  if (!bar) return;
  const intent = state.over ? null : keeperIntent(state);
  const fc = forecast(state);
  const keeper = state.meta.sky?.keeper ?? 'Keeper';
  const intentHtml = intent
    ? `👁 <b>${keeper}’s intent:</b> ${intent.kind === 'beast'
        ? `summon <b>${intent.card.name}</b> (${intent.card.power}/${intent.card.health}) → ${LANES[intent.lane].name}`
        : `cast <b>${intent.card.name}</b>`}`
    : `👁 <b>${keeper}’s intent:</b> holding her cards…`;
  const ad = state.adaptation?.suit;
  const adaptHtml = ad
    ? `<span class="adapt-badge" title="She reads you: her beasts take −1 from ${SUITS[ad].name} beasts, and she favours the counter-suit">👁 Adapted: <b style="color:${SUITS[ad].color}">${SUITS[ad].glyph} ${SUITS[ad].name}</b> warded −1</span>`
    : `<span class="adapt-badge dim" title="Play 3+ cards of one suit and she will ward against it">👁 She is reading your suits…</span>`;
  const dailyHtml = state.meta.daily
    ? `<span class="daily-chip">☀ Daily: ${state.meta.daily.glyph} ${state.meta.daily.name}</span>` : '';
  bar.innerHTML = `<span>${intentHtml}</span>` + adaptHtml + dailyHtml +
    `<span class="forecast${fc.face ? ' danger' : ''}">Forecast: ${fc.face ? `−${fc.face} Moonheart if lanes stay open` : 'no open-lane damage'}</span>` +
    `<span class="coach">🧭 ${fc.coach}</span>`;
}
function renderRelics(state) {
  const bar = $('relic-bar');
  if (!bar) return;
  const owned = (state.relics ?? []).map(relicById).filter(Boolean);
  bar.innerHTML = owned.length
    ? `<span class="relic-bar-label">RELICS</span>` + owned.map((r) =>
        `<span class="relic-chip" style="color:${SUIT_MAP[r.suit].color}" title="${r.name} — ${r.text}">${r.glyph} ${r.name}</span>`).join('')
    : `<span class="relic-bar-label">RELICS</span><span class="relic-none">win a sky to draft 1 of 18 relics</span>`;
}
