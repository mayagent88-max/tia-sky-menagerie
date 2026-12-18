// main.js — game flow and input: screens, card selection, lane targeting,
// animated combat, the Keeper's turn, and staged screenshot scenes.

import {
  newDuel, startTurn, playBeast, playSpell, resolveCombat, endRound,
  spellNeedsTarget, spellTargetSide, logLine, drawCard,
} from './engine.js';
import { keeperNextPlay } from './ai.js';
import { renderAll, laneCardEl, heroEl, setHint, cardElement } from './render.js';
import { SUITS, cardById } from './cards.js';
import { startSky, floaterAt, sparksAt, shakeScreen, turnFlash, confetti } from './fx.js';
import { sfx, startPad, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let state = null;
let ui = { selected: null, targetLanes: null, targetBeasts: null, justDrew: [] };
let busy = false;

function show(screenId) {
  for (const id of ['title-screen', 'how-screen', 'table-screen', 'end-screen']) {
    $(id).classList.toggle('hidden', id !== screenId);
  }
}
function render() { renderAll(state, ui); }

// ---------- event animation ----------
async function animateEvents(events) {
  for (const ev of events) {
    if (ev.type === 'summon') {
      sfx.summon();
      const el = laneCardEl(ev.side, ev.lane);
      if (el) { el.classList.add('dealt'); sparksAt(el, SUITS[ev.beast.suit].color, 14); }
      await wait(420);
    } else if (ev.type === 'spell') {
      sfx.spell();
      await wait(300);
    } else if (ev.type === 'hit') {
      sfx.hit();
      const el = laneCardEl(ev.side, ev.lane);
      floaterAt(el, `-${ev.amount}`, 'dmg');
      if (el) el.classList.add('shake');
      await wait(430);
    } else if (ev.type === 'face') {
      sfx.faceHit(); shakeScreen();
      floaterAt(heroEl(ev.side), `-${ev.amount}`, 'dmg');
      sparksAt(heroEl(ev.side), '#ff5c8a', 20);
      await wait(520);
    } else if (ev.type === 'heal') {
      sfx.heal();
      floaterAt(heroEl(ev.side), `+${ev.amount}`, 'heal');
      await wait(360);
    } else if (ev.type === 'shieldPop') {
      sfx.shield();
      floaterAt(laneCardEl(ev.side, ev.lane), '⛨', 'gold');
      await wait(380);
    } else if (ev.type === 'freeze') {
      sfx.freeze();
      floaterAt(laneCardEl(ev.side, ev.lane), '❄ Frozen', 'gold');
      await wait(400);
    } else if (ev.type === 'buff') {
      sfx.heal();
      const el = laneCardEl(ev.side, ev.lane);
      floaterAt(el, '+2/+2', 'heal');
      sparksAt(el, '#ffd54a', 18);
      await wait(420);
    } else if (ev.type === 'death') {
      sfx.death();
      const el = laneCardEl(ev.side, ev.lane);
      if (el) { el.classList.add('dying'); sparksAt(el, '#b9b3d6', 22); }
      await wait(520);
    } else if (ev.type === 'draw') {
      sfx.draw();
      await wait(160);
    }
    render();
  }
}

async function animateCombat(attacks) {
  for (const atk of attacks) {
    const el = laneCardEl(atk.side, atk.lane);
    if (el) el.classList.add(atk.side === 'player' ? 'lunge-up' : 'lunge-down');
    await wait(300);
    await animateEvents(atk.events);
    render();
    await wait(160);
  }
}

// ---------- player input ----------
function clearSelection() {
  ui.selected = null; ui.targetLanes = null; ui.targetBeasts = null;
  setHint(state && state.turn === 'player' && !busy
    ? 'Pick a card, then choose a lane. <b>End Turn</b> unleashes your beasts.'
    : 'The Keeper is plotting…');
}

function selectCard(handIdx) {
  if (busy || !state || state.turn !== 'player' || state.over) return;
  const card = state.player.hand[handIdx];
  if (!card) return;
  if (ui.selected === handIdx) { clearSelection(); render(); return; }
  if (card.cost > state.player.energy) {
    setHint(`Not enough Starlight — <b>${card.name}</b> costs ${card.cost} ✦.`);
    return;
  }
  sfx.select();
  ui.selected = handIdx;
  ui.targetLanes = null; ui.targetBeasts = null;
  if (card.kind === 'beast') {
    ui.targetLanes = [0, 1, 2].filter((i) => !state.player.lanes[i]);
    setHint(ui.targetLanes.length
      ? `Summon <b>${card.name}</b> — click a glowing lane.`
      : 'Every lane is occupied. End your turn to attack.');
  } else if (spellNeedsTarget(card)) {
    const side = spellTargetSide(card, 'player');
    ui.targetBeasts = [0, 1, 2]
      .filter((i) => state[side].lanes[i])
      .map((lane) => ({ side, lane }));
    setHint(ui.targetBeasts.length
      ? `Cast <b>${card.name}</b> — click a highlighted beast.`
      : `No valid target for <b>${card.name}</b> right now.`);
  } else {
    castSelected(null);
    return;
  }
  render();
}

async function summonSelected(lane) {
  const events = playBeast(state, 'player', ui.selected, lane);
  clearSelection();
  if (!events) { render(); return; }
  busy = true; render();
  await animateEvents(events);
  busy = false;
  clearSelection(); render();
  maybeGameOver();
}

async function castSelected(target) {
  const events = playSpell(state, 'player', ui.selected, target);
  clearSelection();
  if (!events) { render(); return; }
  busy = true; render();
  await animateEvents(events);
  busy = false;
  clearSelection(); render();
  maybeGameOver();
}

async function endPlayerTurn() {
  if (busy || !state || state.turn !== 'player' || state.over) return;
  busy = true;
  clearSelection();
  $('btn-end').disabled = true;
  $('btn-end').classList.remove('pulse');
  render();
  await animateCombat(resolveCombat(state, 'player'));
  if (maybeGameOver()) return;

  // Keeper's turn.
  turnFlash('THE KEEPER');
  sfx.turn();
  startTurn(state, 'enemy');
  render();
  await wait(650);
  let guard = 0;
  while (!state.over && guard++ < 8) {
    const play = keeperNextPlay(state);
    if (!play) break;
    const events = play.kind === 'beast'
      ? playBeast(state, 'enemy', play.handIdx, play.lane)
      : playSpell(state, 'enemy', play.handIdx, play.target ?? null);
    if (!events) break;
    render();
    await animateEvents(events);
    if (maybeGameOver()) return;
    await wait(220);
  }
  await animateCombat(resolveCombat(state, 'enemy'));
  if (maybeGameOver()) return;

  endRound(state);
  turnFlash('YOUR TURN');
  sfx.turn();
  const before = [...state.player.hand];
  startTurn(state, 'player');
  ui.justDrew = state.player.hand.filter((c) => !before.includes(c));
  logLine(state, `Round ${state.round} — your move.`);
  busy = false;
  $('btn-end').disabled = false;
  clearSelection();
  render();
  setTimeout(() => { ui.justDrew = []; }, 700);
}

function maybeGameOver() {
  if (!state.over) return false;
  busy = false;
  setTimeout(() => showEnd(), 900);
  return true;
}

function showEnd() {
  const won = state.over === 'player';
  const draw = state.over === 'draw';
  $('end-screen').classList.toggle('defeat', !won);
  $('end-emblem').textContent = won ? '☀' : draw ? '☾' : '🌑';
  $('end-title').textContent = won ? 'VICTORY' : draw ? 'STALEMATE' : 'DEFEAT';
  $('end-text').textContent = won
    ? 'The Keeper bows. The Nine Skies are yours, Challenger of the Dawn.'
    : draw
      ? 'Both Moonhearts gutter out together. The Menagerie keeps its secrets.'
      : 'The Keeper gathers your beasts into the dark. The skies remain hers… this time.';
  $('end-stats').innerHTML = `
    <div class="end-stat"><div class="v">${state.round}</div><div class="k">ROUNDS</div></div>
    <div class="end-stat"><div class="v">${state.stats.played}</div><div class="k">CARDS PLAYED</div></div>
    <div class="end-stat"><div class="v">${state.stats.slain}</div><div class="k">BEASTS SLAIN</div></div>
    <div class="end-stat"><div class="v">${state.stats.damageDealt}</div><div class="k">DAMAGE DEALT</div></div>`;
  show('end-screen');
  if (won) { sfx.win(); confetti(); } else sfx.lose();
}

function startDuel(seed) {
  state = newDuel(seed);
  busy = false;
  ui = { selected: null, targetLanes: null, targetBeasts: null, justDrew: [] };
  $('btn-end').disabled = false;
  show('table-screen');
  clearSelection();
  render();
  startPad();
}

// ---------- wiring ----------
function wire() {
  $('btn-start').addEventListener('click', () => { sfx.summon(); startDuel(); });
  $('btn-how').addEventListener('click', () => show('how-screen'));
  $('btn-how-back').addEventListener('click', () => show('title-screen'));
  $('btn-again').addEventListener('click', () => startDuel());
  $('btn-restart').addEventListener('click', () => startDuel());
  $('btn-end').addEventListener('click', endPlayerTurn);
  $('btn-sound').addEventListener('click', (e) => {
    setMuted(!isMuted());
    e.currentTarget.textContent = isMuted() ? '✕' : '♪';
    if (!isMuted()) startPad();
  });

  $('player-hand').addEventListener('click', (e) => {
    const el = e.target.closest('.card');
    if (el) selectCard(Number(el.dataset.handIdx));
  });
  $('lanes').addEventListener('click', (e) => {
    if (ui.selected === null || busy) return;
    const cardEl = e.target.closest('.card');
    if (cardEl && ui.targetBeasts) {
      const t = ui.targetBeasts.find(
        (x) => x.side === cardEl.dataset.side && x.lane === Number(cardEl.dataset.lane));
      if (t) { castSelected(t); return; }
    }
    const laneEl = e.target.closest('.lane');
    if (laneEl && ui.targetLanes && ui.targetLanes.includes(Number(laneEl.dataset.lane))) {
      summonSelected(Number(laneEl.dataset.lane));
    }
  });

  // Tooltip follows hovered cards.
  const tip = $('tooltip');
  document.addEventListener('mousemove', (e) => {
    const el = e.target.closest('.card');
    if (!el || !state) { tip.classList.add('hidden'); return; }
    const card = cardById(el.dataset.cardId);
    if (!card) { tip.classList.add('hidden'); return; }
    const suit = SUITS[card.suit];
    tip.innerHTML = `<b>${card.name}</b> · ${suit.glyph} ${suit.name} ${card.kind}<br>
      Cost ${card.cost} ✦${card.kind === 'beast' ? ` · ⚔ ${card.power} · ♥ ${card.health}` : ''}<br>${card.text}`;
    tip.classList.remove('hidden');
    tip.style.left = `${Math.min(innerWidth - 270, e.clientX + 18)}px`;
    tip.style.top = `${Math.max(10, e.clientY - 90)}px`;
  });

  document.addEventListener('keydown', (e) => {
    if ($('table-screen').classList.contains('hidden')) {
      if (e.key === 'Enter') startDuel();
      return;
    }
    if (e.key >= '1' && e.key <= '8') selectCard(Number(e.key) - 1);
    else if (e.key === 'Enter') endPlayerTurn();
    else if (e.key === 'Escape') { clearSelection(); render(); }
  });

  // Idle pulse on End Turn when nothing affordable remains.
  setInterval(() => {
    if (!state || busy || state.turn !== 'player' || state.over) return;
    const anyPlay = state.player.hand.some((c) => c.cost <= state.player.energy &&
      (c.kind === 'spell' || state.player.lanes.some((l) => !l)));
    $('btn-end').classList.toggle('pulse', !anyPlay);
  }, 600);
}

// Title-screen fan of hero cards.
function titleFan() {
  const fan = $('title-fan');
  ['solar-drake', 'eclipse-wyrm', 'zenith-whale', 'storm-kraken', 'halo-lion'].forEach((id, i) => {
    const el = cardElement(cardById(id));
    el.style.transform = `rotate(${(i - 2) * 9}deg) translateY(${Math.abs(i - 2) * 14}px)`;
    fan.appendChild(el);
  });
}

// ---------- staged screenshot scenes (?shot=cover|title|win|loss) ----------
// Real game states, arranged deterministically so screenshots show the duel
// at its richest: full lanes, both hands, life totals and energy.
function stageScene(name) {
  if (name === 'title') { show('title-screen'); return; }
  state = newDuel(20261218);
  busy = true;
  const put = (side, lane, id, mods = {}) => {
    const card = cardById(id);
    state[side].lanes[lane] = {
      ...card, uid: 900 + lane + (side === 'enemy' ? 10 : 0),
      maxHealth: card.health, buffPower: 0,
      shieldUp: card.ability === 'shield', ready: side === 'player',
      frozen: false, justPlayed: false, ...mods,
    };
  };
  put('enemy', 0, 'meteor-boar', { health: 3 });
  put('enemy', 1, 'halo-lion');
  put('enemy', 2, 'night-owl', { health: 2 });
  put('player', 0, 'ember-fox');
  put('player', 1, 'aegis-turtle', { buffPower: 2, health: 8, maxHealth: 8 });
  put('player', 2, 'veil-cat');
  state.round = 5;
  state.enemy.life = 15;
  state.player.life = 18;
  state.enemy.maxEnergy = 7; state.enemy.energy = 2;
  state.player.maxEnergy = 7; state.player.energy = 5;
  state.player.hand = ['solar-drake', 'cometfall', 'dawn-lamb', 'second-wind', 'reef-serpent']
    .map((id) => ({ ...cardById(id) }));
  state.enemy.hand = state.enemy.hand.slice(0, 4);
  state.log = [
    'The duel begins. <b>Your move.</b>',
    'You summon <b>Ember Fox</b> to the DAWN.',
    'The Keeper summons <b>Halo Lion</b> to the ZENITH.',
    '<b>Starblessing</b> gilds <b>Aegis Turtle</b> (+2/+2).',
    '<b>Meteor Boar</b> clashes with <b>Ember Fox</b> in the DAWN.',
    'Round 5 — your move.',
  ];
  ui = { selected: 1, targetLanes: null, targetBeasts: [{ side: 'enemy', lane: 0 }, { side: 'enemy', lane: 2 }], justDrew: [] };
  show('table-screen');
  setHint('Cast <b>Cometfall</b> — click a highlighted beast. <b>End Turn</b> unleashes your beasts.');
  render();
  if (name === 'win' || name === 'loss') {
    state.over = name === 'win' ? 'player' : 'enemy';
    state.stats = { played: 14, slain: 6, damageDealt: 31 };
    if (name === 'win') state.enemy.life = 0; else state.player.life = 0;
    showEnd();
  }
}

startSky();
titleFan();
wire();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageScene(shot);
