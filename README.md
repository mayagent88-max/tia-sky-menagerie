# tia-sky-menagerie

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/mayagent88-max/tia-sky-menagerie/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/mayagent88-max/tia-sky-menagerie/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Sky Menagerie — Duel of the Nine Skies** is an original lane-duel card game with a
nine-Keeper roguelite campaign. Climb from Dawnstep Meadows to the Throne of the Nine Skies:
each Keeper has her own themed deck, Moonheart total, trait (empowered suit, mending,
deep draws, extra Starlight) and temperament. Wins unlock the next sky and earn a
title; progress persists in `localStorage`.

## The game

- **64 original cards** across four suits — ▲ Comet (swift strikers, burn),
  ☾ Moon (drain, echo, rebirth), ★ Star (shields, mending, thorns),
  ≈ Wave (venom, freeze, card tricks) — in three rarities (● common, ◆ rare,
  ✦ legendary with animated gold foil). Every card's art is procedural SVG with its
  own species silhouette, palette and backdrop.
- **Three starter decks**, chosen before each duel: *Comet Rush* (aggro),
  *Moonlit Drain* (control), *Tide Trickery* (venom/freeze/draw).
- **Counter-Wheel:** ▲ Comet > ☾ Moon > ★ Star > ≈ Wave > ▲ Comet. A beast
  deals **+2 clash damage** against the suit it counters, attacking and
  retaliating; lane badges mark favourable and predator matchups, and the
  Keeper AI hunts counter lanes.
- **Resonance + Grand Chains:** two cards of one suit in a turn trigger
  Resonance (▲ burn 2, ☾ mend 3, ★ rally +1/+1, ≈ draw + refund); a **3rd
  card of the same suit chains Grand Resonance ⛓** — a stronger second wave.
- **She reads you 👁:** play 3+ cards of one suit and the Keeper **adapts** —
  her beasts take −1 from that suit and she favours its counter-suit. The
  intent bar shows her ward; bait it, then pivot suits.
- **Daily Constellation ☀:** one date-seeded duel per day — same Keeper,
  deck order and rotating sky-modifier (Ember / Moonveil / Starfall /
  Tideglass) for every challenger. Plus a **64-card Codex 📖** grouped by suit.
- **Three blessed lanes** (Dawn ▲ +1 power, Zenith ★ mend, Dusk ☾ drain) plus
  **9 shifting Lane Edicts** that rotate every 3 rounds, Starlight economy
  growing 3→8, ten abilities (Swift, Shield, Venom, Drain, Echo, Thorns,
  Rebirth, Choir, Aegis, Ward) plus Surge effects and thirteen spells.
- **Relic draft:** win a sky, choose 1 of 3 from **18 relics**; they persist
  in `localStorage` and bend every later duel. Clear all nine skies to unlock
  the **Endless Ascension** (Seraphelle returns +5 Moonheart per level).
- **Telegraphed intent:** the bar above the lanes forecasts the Keeper's
  likely next play (same scoring brain she uses), incoming open-lane damage,
  and a one-line coach tip.
- **Keeper AI** scores removal, trades, open-lane racing, lane blessings,
  Resonance/Chain setup, Counter-Wheel matchups, adaptation counter-picks
  and lethal, bent by each Keeper's aggression/removal appetite.
- Synthesized WebAudio sound + ambient pad, animated combat, damage floaters,
  screen shake, confetti, tooltips, full keyboard play (1–8, Enter, Esc).
  No network, no assets, no dependencies — static files only.

Balance was tuned with AI-vs-AI simulation (v4: 360 games across all 9 skies × 3 decks
with relics plus every Daily modifier, 0 crashes, 60% challenger wins; Grand Chains,
counter hits and Keeper adaptation all fire regularly): early skies favour the
challenger, matchups matter mid-ladder, and suit discipline — counter lanes, chain
timing, not feeding her adaptation — is the edge.

## Run it

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

## Structure

```
game/index.html      screens: campaign ladder, how-to, table, end
game/style.css       layout, cards, rarity foil, animations
game/src/cards.js    64-card pool, rarities, procedural per-card SVG art
game/src/decks.js    three starter decks
game/src/campaign.js nine Keepers, traits, localStorage progress
game/src/relics.js   18 draftable relics + draft offers
game/src/edicts.js   9 shifting Lane Edicts
game/src/engine.js   duel rules: counter-wheel, adaptation, chains, combat
game/src/ai.js       Keeper brain + telegraphed intent & forecast
game/src/render.js   state → DOM (plaques, lanes, hands, chronicle)
game/src/daily.js    Daily Constellation: date seed, Keeper, sky-modifiers
game/src/fx.js       starfield, floaters, sparks, confetti
game/src/audio.js    synthesized SFX + ambient pad
game/src/main.js     flow, input, campaign UI, staged screenshot scenes
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=ccbmsc4m&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
