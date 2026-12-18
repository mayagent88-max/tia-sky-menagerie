// main.js — game flow and input: the Nine Skies campaign screen, deck
// choice, card selection, lane targeting, animated combat, Resonance
// banners, Keeper turns, end-of-duel rewards, and staged screenshot scenes.

import {
  newDuel, startTurn, playBeast, playSpell, resolveCombat, endRound,
  spellNeedsTarget, spellTargetSide, logLine, keeperName,
} from './engine.js';
import { keeperNextPlay } from './ai.js';
import { renderAll, laneCardEl, heroEl, setHint, cardElement } from './render.js';
import { SUITS, RARITIES, cardById } from './cards.js';
import { STARTER_DECKS, deckById } from './decks.js';
import { SKIES, ROMAN, skyByN, loadProgress, saveProgress, recordResult } from './campaign.js';
import { startSky, floaterAt, sparksAt, shakeScreen, turnFlash, confetti } from './fx.js';
import { sfx, startPad, setMuted, isMuted } from './audio.js';
import { draftOffer, relicById } from './relics.js';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let progress = loadProgress();
let selectedSkyN = Math.min(progress.skyN || progress.unlocked, progress.unlocked);
let selectedDeckId = progress.deckId;
let state = null;
let ui = { selected: null, targetLanes: null, targetBeasts: null, justDrew: [] };
let busy = false;
let resultRecorded = false;

function show(screenId) {
  for (const id of ['title-screen', 'how-screen', 'table-screen', 'end-screen']) {
    $(id).classList.toggle('hidden', id !== screenId);
  }
}
function render() { renderAll(state, ui); }

// ---------- campaign screen ----------
function renderCampaign() {
  const ladder = $('sky-ladder');
  ladder.innerHTML = '';
  // Highest sky at the top, like a climb.
  [...SKIES].reverse().forEach((sky) => {
    const locked = sky.n > progress.unlocked;
    const cleared = progress.cleared.includes(sky.n);
    const row = document.createElement('button');
    row.className = `sky-row${locked ? ' locked' : ''}${cleared ? ' cleared' : ''}` +
      `${sky.n === selectedSkyN ? ' selected' : ''}`;
    row.disabled = locked;
    row.innerHTML = `
      <span class="sky-num" style="color:${SUITS[sky.suit].color}">${SUITS[sky.suit].glyph} ${ROMAN[sky.n - 1]}</span>
      <span class="sky-name">${sky.name}</span>
      <span class="sky-keeper">${locked ? '🔒 sealed' : `${sky.keeper} · ♥${sky.life}`}</span>
      <span class="sky-state">${cleared ? '✓ conquered' : locked ? '' : sky.n === progress.unlocked && !cleared ? '▶ next' : 'open'}</span>`;
    row.addEventListener('click', () => {
      selectedSkyN = sky.n;
      progress.skyN = sky.n;
      saveProgress(progress);
      sfx.select();
      renderCampaign();
    });
    ladder.appendChild(row);
  });

  const sky = skyByN(selectedSkyN);
  $('sky-detail').innerHTML =
    `<b>Sky ${ROMAN[sky.n - 1]} — ${sky.name}.</b> ${sky.keeper}, ${sky.title} (♥${sky.life}). ` +
    `${sky.blurb}<br><span class="sky-trait">${sky.trait.text}</span> ` +
    `<span class="sky-reward">Reward: ${sky.reward}.</span>`;

  const picker = $('deck-picker');
  picker.innerHTML = '';
  STARTER_DECKS.forEach((deck) => {
    const sig = cardById(deck.signature);
    const el = document.createElement('button');
    el.className = `deck-option${deck.id === selectedDeckId ? ' selected' : ''}`;
    el.innerHTML = `
      <div class="deck-option-head"><span class="deck-glyphs">${deck.glyphs}</span>
        <b>${deck.name}</b><span class="deck-style">${deck.style}</span></div>
      <div class="deck-blurb">${deck.blurb}</div>
      <div class="deck-sig">Signature: ✦ ${sig.name} (${sig.cost}✦ ${sig.power}/${sig.health})</div>`;
    el.addEventListener('click', () => {
      selectedDeckId = deck.id;
      progress.deckId = deck.id;
      saveProgress(progress);
      sfx.select();
      renderCampaign();
    });
    picker.appendChild(el);
  });

  $('btn-start').innerHTML = `⚔&nbsp; Duel ${sky.keeper} — Sky ${ROMAN[sky.n - 1]}`;
  const clearedCount = progress.cleared.length;
  $('btn-endless').classList.toggle('hidden', clearedCount !== 9);
  $('btn-endless').textContent = `♾ Endless Ascension Lv.${(progress.endless || 0) + 1}`;
  $('progress-line').textContent = clearedCount === 9
    ? `👑 All nine skies conquered · ${(progress.relics || []).length}/18 relics · Endless Ascension Lv.${(progress.endless || 0) + 1} awaits`
    : `Progress: ${clearedCount}/9 skies · ${(progress.relics || []).length}/18 relics drafted · ${progress.wins} wins in ${progress.duels} duels · saved on this device`;
}

// ---------- event animation ----------
function resonanceBanner(suitKey, side) {
  const suit = SUITS[suitKey];
  const banner = $('resonance-banner');
  banner.innerHTML = `<span style="color:${suit.color}">${suit.glyph} ${suit.name.toUpperCase()} RESONANCE ${suit.glyph}</span>` +
    `<small>${side === 'player' ? 'You' : keeperName(state)}: ${suit.resonance}</small>`;
  banner.classList.remove('hidden');
  banner.style.animation = 'none';
  void banner.offsetWidth;
  banner.style.animation = '';
  clearTimeout(resonanceBanner._t);
  resonanceBanner._t = setTimeout(() => banner.classList.add('hidden'), 1500);
}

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
    } else if (ev.type === 'resonance') {
      sfx.resonance();
      resonanceBanner(ev.suit, ev.side);
      shakeScreen();
      await wait(650);
    } else if (ev.type === 'rally') {
      sfx.heal();
      for (let lane = 0; lane < 3; lane++) {
        const el = laneCardEl(ev.side, lane);
        if (el) { floaterAt(el, '+1/+1', 'heal'); sparksAt(el, '#ffd54a', 10); }
      }
      await wait(450);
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
    } else if (ev.type === 'rebirth') {
      sfx.rebirth();
      const el = laneCardEl(ev.side, ev.lane);
      floaterAt(el, '♻ REBORN', 'gold');
      if (el) sparksAt(el, '#b388ff', 26);
      await wait(600);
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
    ? 'Pick a card, then choose a lane. Two of one suit triggers <b>Resonance</b>. <b>End Turn</b> attacks.'
    : `${keeperName(state)} is plotting…`);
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
  const pair = (state.player.playedThisTurn[card.suit] || 0) === 1
    && !state.player.resonatedThisTurn[card.suit];
  const pairNote = pair
    ? ` <b>${SUITS[card.suit].glyph} Resonance:</b> ${SUITS[card.suit].resonance}.` : '';
  if (card.kind === 'beast') {
    ui.targetLanes = [0, 1, 2].filter((i) => !state.player.lanes[i]);
    setHint((ui.targetLanes.length
      ? `Summon <b>${card.name}</b> — click a glowing lane.`
      : 'Every lane is occupied. End your turn to attack.') + pairNote);
  } else if (spellNeedsTarget(card)) {
    const side = spellTargetSide(card, 'player');
    ui.targetBeasts = [0, 1, 2]
      .filter((i) => state[side].lanes[i])
      .map((lane) => ({ side, lane }));
    setHint((ui.targetBeasts.length
      ? `Cast <b>${card.name}</b> — click a highlighted beast.`
      : `No valid target for <b>${card.name}</b> right now.`) + pairNote);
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

  // Keeper's turn — her temperament comes from her sky.
  turnFlash(keeperName(state).toUpperCase());
  sfx.turn();
  startTurn(state, 'enemy');
  render();
  await wait(650);
  let guard = 0;
  while (!state.over && guard++ < 10) {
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
  const sky = state.meta.sky;
  const won = state.over === 'player';
  const draw = state.over === 'draw';
  let outcome = { newlyUnlocked: null, firstClear: false };
  if (!resultRecorded && sky) {
    outcome = recordResult(progress, sky.n, won);
    if (won && state.meta.endless) { progress.endless = (progress.endless || 0) + 1; saveProgress(progress); }
    resultRecorded = true;
  }
  $('end-screen').classList.toggle('defeat', !won);
  $('end-emblem').textContent = won ? (sky && sky.n === 9 ? '👑' : '☀') : draw ? '☾' : '🌑';
  $('end-title').textContent = won ? 'VICTORY' : draw ? 'STALEMATE' : 'DEFEAT';
  const banner = $('end-banner');
  if (won && sky) {
    $('end-text').innerHTML =
      `<b>Sky ${ROMAN[sky.n - 1]} — ${sky.name}</b> is conquered. ${sky.keeper} bows: ${sky.quote}`;
    banner.innerHTML = outcome.newlyUnlocked
      ? `✦ <b>Sky ${ROMAN[outcome.newlyUnlocked.n - 1]} unlocked: ${outcome.newlyUnlocked.name}</b> — ` +
        `${outcome.newlyUnlocked.keeper} awaits. &nbsp;·&nbsp; ${sky.reward} earned.`
      : sky.n === 9
        ? `👑 <b>All nine skies are yours.</b> ${sky.reward}.`
        : `✦ ${sky.reward} — sky already conquered, glory refreshed.`;
    banner.className = 'end-banner unlock';
  } else if (draw) {
    $('end-text').textContent =
      'Both Moonhearts gutter out together. The Menagerie keeps its secrets — duel again.';
    banner.className = 'hidden';
  } else if (sky) {
    const remaining = 9 - progress.cleared.length;
    $('end-text').innerHTML =
      `<b>${sky.keeper}</b> keeps <b>Sky ${ROMAN[sky.n - 1]} — ${sky.name}</b>. ${sky.quote}` +
      `<br><span class="end-tip">Tip: ${sky.tip}</span>`;
    banner.innerHTML =
      `Skies remaining: <b>${remaining} of 9</b> · your Moonheart fell in round ${state.round} ` +
      `with ${sky.keeper} at ♥${Math.max(0, state.enemy.life)}. Change deck or retry the sky.`;
    banner.className = 'end-banner defeat-banner';
  }
  const s = state.stats;
  $('end-stats').innerHTML = `
    <div class="end-stat"><div class="v">${state.round}</div><div class="k">ROUNDS</div></div>
    <div class="end-stat"><div class="v">${s.played}</div><div class="k">CARDS PLAYED</div></div>
    <div class="end-stat"><div class="v">${s.slain}</div><div class="k">BEASTS SLAIN</div></div>
    <div class="end-stat"><div class="v">${s.damageDealt}</div><div class="k">DAMAGE DEALT</div></div>
    <div class="end-stat"><div class="v">${s.resonance}</div><div class="k">RESONANCES</div></div>`;
  renderRelicDraft(won, sky);
  const nextBtn = $('btn-next');
  if (won && sky && sky.n < 9 && progress.unlocked > sky.n) {
    nextBtn.textContent = `Sky ${ROMAN[sky.n]}: ${skyByN(sky.n + 1).name} ⏵`;
    nextBtn.classList.remove('hidden');
    nextBtn.onclick = () => { selectedSkyN = sky.n + 1; startDuel(); };
  } else {
    nextBtn.classList.add('hidden');
  }
  $('btn-again').innerHTML = won ? '↻&nbsp; Replay Sky' : '↻&nbsp; Retry Sky';
  show('end-screen');
  if (won) { sfx.win(); confetti(); } else sfx.lose();
}

function renderRelicDraft(won, sky) {
  const box = $('relic-draft');
  if (!won) {
    const owned = (progress.relics || []).map(relicById).filter(Boolean);
    box.className = 'relic-draft defeat-loadout';
    box.innerHTML = `<h3>YOUR RELIC LOADOUT (${owned.length}/18)</h3>` +
      (owned.length
        ? `<div class="draft-row">${owned.slice(-3).map((r) =>
            `<div class="draft-card"><div class="draft-glyph" style="color:${SUITS[r.suit].color}">${r.glyph}</div><b>${r.name}</b><small>${r.text}</small></div>`).join('')}</div>
           <p class="draft-note">Win any sky to draft another relic — relics persist across every duel.</p>`
        : `<p class="draft-note">No relics yet — win a sky to draft 1 of 18.</p>`);
    return;
  }
  const offer = draftOffer(progress.relics || [], (sky?.n ?? 1) + progress.wins);
  box.className = 'relic-draft';
  box.innerHTML = `<h3>✦ RELIC DRAFT — choose 1 of 3 (persists forever)</h3>
    <div class="draft-row">${offer.map((r) =>
      `<button class="draft-card" data-relic="${r.id}">
         <div class="draft-glyph" style="color:${SUITS[r.suit].color}">${r.glyph}</div>
         <b>${r.name}</b><small>${r.text}</small></button>`).join('')}</div>`;
  box.querySelectorAll('.draft-card').forEach((el) => {
    el.addEventListener('click', () => {
      const id = el.dataset.relic;
      if (!(progress.relics || []).includes(id)) {
        progress.relics = [...(progress.relics || []), id];
        if (!stageScene._staged) saveProgress(progress);
      }
      sfx.resonance();
      box.innerHTML = `<h3>✦ ${relicById(id).name} claimed — ${(progress.relics || []).length}/18 relics</h3>
        <p class="draft-note">${relicById(id).text} It bends every duel from now on.</p>`;
    });
  });
}

let endlessMode = false;
function startDuel(seed, endless = false) {
  endlessMode = endless;
  const sky = skyByN(selectedSkyN);
  const deck = deckById(selectedDeckId);
  const endlessSky = endless
    ? { ...skyByN(9), name: `Endless Ascension Lv.${(progress.endless || 0) + 1}`,
        life: 28 + 5 * (progress.endless || 0) }
    : sky;
  state = newDuel(seed, {
    playerSpec: deck.spec,
    enemySpec: endlessSky.spec,
    playerLife: 24,
    enemyLife: endlessSky.life,
    relics: progress.relics || [],
    meta: { sky: endlessSky, deckName: deck.name, endless },
  });
  busy = false;
  resultRecorded = false;
  ui = { selected: null, targetLanes: null, targetBeasts: null, justDrew: [] };
  $('btn-end').disabled = false;
  $('resonance-banner').classList.add('hidden');
  show('table-screen');
  clearSelection();
  render();
  startPad();
}

function backToTitle() {
  progress = loadProgress();
  selectedSkyN = Math.min(selectedSkyN, progress.unlocked);
  renderCampaign();
  show('title-screen');
}

// ---------- wiring ----------
function wire() {
  $('btn-start').addEventListener('click', () => { sfx.summon(); startDuel(); });
  $('btn-endless').addEventListener('click', () => { sfx.summon(); startDuel(undefined, true); });
  $('btn-how').addEventListener('click', () => show('how-screen'));
  $('btn-how-back').addEventListener('click', () => show('title-screen'));
  $('btn-again').addEventListener('click', () => startDuel());
  $('btn-end').addEventListener('click', endPlayerTurn);
  $('btn-end-title').addEventListener('click', backToTitle);
  $('btn-restart').addEventListener('click', () => startDuel());
  $('btn-quit').addEventListener('click', backToTitle);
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

  const tip = $('tooltip');
  document.addEventListener('mousemove', (e) => {
    const el = e.target.closest('.card');
    if (!el || !state) { tip.classList.add('hidden'); return; }
    const card = cardById(el.dataset.cardId);
    if (!card) { tip.classList.add('hidden'); return; }
    const suit = SUITS[card.suit];
    tip.innerHTML = `<b>${card.name}</b> · ${suit.glyph} ${suit.name} ${card.kind} · ` +
      `<span style="color:${RARITIES[card.rarity].color}">${RARITIES[card.rarity].gem} ${RARITIES[card.rarity].name}</span><br>` +
      `Cost ${card.cost} ✦${card.kind === 'beast' ? ` · ⚔ ${card.power} · ♥ ${card.health}` : ''}<br>${card.text}` +
      `<br><span class="tip-res">${suit.glyph} Resonance pair: ${suit.resonance}.</span>`;
    tip.classList.remove('hidden');
    tip.style.left = `${Math.min(innerWidth - 270, e.clientX + 18)}px`;
    tip.style.top = `${Math.max(10, e.clientY - 110)}px`;
  });

  document.addEventListener('keydown', (e) => {
    if ($('table-screen').classList.contains('hidden')) {
      if (e.key === 'Enter' && !$('title-screen').classList.contains('hidden')) startDuel();
      if (e.key === 'Escape') backToTitle();
      return;
    }
    if (e.key >= '1' && e.key <= '8') selectCard(Number(e.key) - 1);
    else if (e.key === 'Enter') endPlayerTurn();
    else if (e.key === 'Escape') { clearSelection(); render(); }
  });

  setInterval(() => {
    if (!state || busy || state.turn !== 'player' || state.over) return;
    const anyPlay = state.player.hand.some((c) => c.cost <= state.player.energy &&
      (c.kind === 'spell' || state.player.lanes.some((l) => !l)));
    $('btn-end').classList.toggle('pulse', !anyPlay);
  }, 600);
}

// Title-screen fan of legendary hero cards, fully inside the card frame.
function titleFan() {
  const fan = $('title-fan');
  ['solar-drake', 'eclipse-wyrm', 'zenith-whale', 'storm-kraken'].forEach((id, i) => {
    const el = cardElement(cardById(id));
    el.style.transform = `scale(.76) rotate(${(i - 1.5) * 7}deg) translateY(${Math.abs(i - 1.5) * 10}px)`;
    fan.appendChild(el);
  });
}

// ---------- staged screenshot scenes (?shot=cover|title|win|loss) ----------
// Real game states arranged deterministically: a mid-climb campaign screen,
// a Resonance turn against a mid-ladder Keeper, and two different endings.
function stageScene(name) {
  stageScene._staged = true;
  if (name === 'title') {
    progress = { unlocked: 4, cleared: [1, 2, 3], deckId: 'moonlit-drain', skyN: 4, wins: 5, duels: 8, relics: ['ember-heart','aegis-seed','tide-prism'], endless: 0 };
    selectedSkyN = 4;
    selectedDeckId = 'moonlit-drain';
    renderCampaign();
    show('title-screen');
    return;
  }
  const sky = skyByN(name === 'loss' ? 4 : 3);
  selectedSkyN = sky.n;
  selectedDeckId = 'comet-rush';
  state = newDuel(20261218, {
    playerSpec: deckById('comet-rush').spec,
    enemySpec: sky.spec,
    playerLife: 24,
    enemyLife: sky.life,
    relics: ['ember-heart', 'aegis-seed', 'tide-prism'],
    meta: { sky, deckName: 'Comet Rush' },
  });
  state.edicts = ['ember', 'zenith', 'moonveil'];
  busy = true;
  const put = (side, lane, id, mods = {}) => {
    const card = cardById(id);
    state[side].lanes[lane] = {
      ...card, uid: 900 + lane + (side === 'enemy' ? 10 : 0),
      maxHealth: card.health, buffPower: 0,
      shieldUp: card.ability === 'shield', reborn: false,
      ready: side === 'player', frozen: false, justPlayed: false, ...mods,
    };
  };
  put('enemy', 0, 'reef-serpent', { health: 3 });
  put('enemy', 1, 'mirror-siren');
  put('enemy', 2, 'riptide-shark', { health: 2 });
  put('player', 0, 'ember-fox');
  put('player', 1, 'solar-drake');
  put('player', 2, 'meteor-boar', { health: 3 });
  state.round = 6;
  state.enemy.life = 13;
  state.player.life = 17;
  state.enemy.maxEnergy = 8; state.enemy.energy = 1;
  state.player.maxEnergy = 8; state.player.energy = 5;
  state.player.hand = ['ash-cheetah', 'cometfall', 'supernova', 'undertow', 'dawn-lamb']
    .map((id) => ({ ...cardById(id) }));
  state.enemy.hand = state.enemy.hand.slice(0, 4);
  state.player.playedThisTurn = { comet: 2, wave: 1 };
  state.player.resonatedThisTurn = { comet: true };
  state.enemy.playedThisTurn = { wave: 1 };
  state.log = [
    `Sky ${sky.n} — <b>${sky.name}</b>. ${sky.keeper} awaits. <b>Your move.</b>`,
    `Trait: <b>${sky.trait.text}</b>`,
    'You summon <b>Ember Fox</b> to the DAWN.',
    `${sky.keeper} summons <b>Reef Serpent</b> to the DAWN.`,
    '<b>Meteor Boar</b>’s thorns bite back for 2.',
    'You summon <b>Solar Drake</b> ✦ to the ZENITH.',
    '▲ <b>Comet Resonance!</b> Your second Comet card — deal 2 damage to the enemy Moonheart.',
    `<b>Solar Drake</b> strikes ${sky.keeper} for <b>7</b>!`,
    'Round 6 — your move.',
  ];
  ui = { selected: null, targetLanes: null, targetBeasts: null, justDrew: [] };
  show('table-screen');
  setHint('▲ <b>Comet Resonance</b> triggered! Play a Wave card to draw + refund. <b>End Turn</b> attacks.');
  render();
  $('resonance-banner').classList.add('hidden'); // cover stays unobstructed
  if (name === 'win' || name === 'loss') {
    $('resonance-banner').classList.add('hidden');
    // Staged endings use their own sky context and honest, different numbers.
    const endSky = skyByN(name === 'win' ? 2 : 4);
    state.meta.sky = endSky;
    progress = name === 'win'
      ? { unlocked: 3, cleared: [1, 2], deckId: 'comet-rush', skyN: 2, wins: 3, duels: 5, relics: ['ember-heart'], endless: 0 }
      : { unlocked: 4, cleared: [1, 2, 3], deckId: 'comet-rush', skyN: 4, wins: 5, duels: 9, relics: ['ember-heart','aegis-seed','tide-prism'], endless: 0 };
    resultRecorded = true; // staged: do not touch saved progress
    state.over = name === 'win' ? 'player' : 'enemy';
    state.round = name === 'win' ? 8 : 11;
    state.stats = name === 'win'
      ? { played: 17, slain: 7, damageDealt: 26, resonance: 3, spells: 4, biggestHit: 7 }
      : { played: 19, slain: 4, damageDealt: 14, resonance: 1, spells: 5, biggestHit: 5 };
    if (name === 'win') { state.enemy.life = 0; state.player.life = 9; }
    else { state.player.life = 0; state.enemy.life = 13; }
    // Show the unlock banner exactly as a real first clear would.
    showEnd();
    if (name === 'win') {
      const banner = $('end-banner');
      banner.innerHTML = '✦ <b>Sky III unlocked: Tideglass Shallows</b> — Maris awaits. ' +
        '&nbsp;·&nbsp; Title: Cinderproof earned.';
      banner.className = 'end-banner unlock';
      const nextBtn = $('btn-next');
      nextBtn.textContent = 'Sky III: Tideglass Shallows ⏵';
      nextBtn.classList.remove('hidden');
    }
  }
}

startSky();
titleFan();
renderCampaign();
wire();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageScene(shot);
