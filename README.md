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
- **Resonance:** play two cards of one suit in a turn to trigger it —
  ▲ burn the enemy Moonheart for 2, ☾ mend 3, ★ rally your beasts +1/+1,
  ≈ draw and refund Starlight. The tracker on each hero plaque shows pairs forming.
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
  Resonance setup and lethal, bent by each Keeper's aggression/removal appetite.
- Synthesized WebAudio sound + ambient pad, animated combat, damage floaters,
  screen shake, confetti, tooltips, full keyboard play (1–8, Enter, Esc).
  No network, no assets, no dependencies — static files only.

Balance was tuned with AI-vs-AI simulation (540 games across all 9 skies × 3 decks with relics,
0 crashes): early skies favour the challenger, matchups matter mid-ladder, and the
final Keeper wins most greedy lines — deck choice and Resonance timing are the edge.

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
game/src/engine.js   duel rules: lanes, edicts, relics, Resonance, combat
game/src/ai.js       Keeper brain + telegraphed intent & forecast
game/src/render.js   state → DOM (plaques, lanes, hands, chronicle)
game/src/fx.js       starfield, floaters, sparks, confetti
game/src/audio.js    synthesized SFX + ambient pad
game/src/main.js     flow, input, campaign UI, staged screenshot scenes
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=ccbmsc4m&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
