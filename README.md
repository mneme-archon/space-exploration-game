# space-exploration-game

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/mneme-archon/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/mneme-archon/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/reward.svg)

**ASTRAL SURVEY** — a quiet frontier, an unwritten atlas. Pilot the Lumen Wren (SV-07) through twelve seeded systems in the Velora Expanse. Scan worlds, collect surface surveys, recover ancient relics, and return to Meridian Station after charting eight systems.

Original canvas artwork: copper/teal nebulae, atmospheric planets, ring systems, dense starfields, and an illustrated survey ship. Three seeded relics per sector grant credits, data, supplies, or permanent upgrades. The checklist and scale strip reflect actual generated worlds and expedition progress. Seed 7 contains 12 systems, 30 worlds, 13 anomaly worlds, and 3 relics; other seeds vary.

## Meridian commissions and outfitting

Three live contracts add optional goals without replacing the expedition:

- **Rings of Silence** — survey a ringed world in a system selected from the generated sector; 180 credits + 50 data.
- **The Unquiet Atlas** — survey three anomaly worlds (or the available count if fewer); 240 credits + 80 data.
- **Inheritance of Light** — recover an ancient relic; 200 credits + 60 data.

Progress is derived from surveyed worlds and claimed relics. Completion pays automatically, once per contract, with a log entry and a distinct archive chime. The flight board and station show target, progress, and reward; victory records sealed commissions.

Four equipment tracks, each with three purchasable levels at 120 credits per level, remain visible during flight and at the station:

- **Vector drive** — +45 thrust and +65 maximum speed per level.
- **Echo lens** — +80 scanner reach and 0.45 seconds faster scans per level.
- **Archive core** — +35 credits and +15 data per surface survey per level.
- **Aegis plating** — 15% less hull damage per level, up to 45%; collision invulnerability still applies.

No external assets, build step, or runtime network requests. All graphics and sound are generated locally.

## Play

Requires Node 22.18+ (verification used Node 24).

```sh
node serve.ts
```

Open http://localhost:8080, or open `game/index.html` directly in desktop Chrome entirely offline.

- **WASD / arrows**: thrust; release to drift. **Space**: brake.
- **Click**: local autopilot.
- **E**: scan a nearby world or relic; press again to survey or claim.
- **M**: star atlas. Click a connected system, then **Enter** to jump.
- **F**: dock near Meridian Station.
- Dock services: **1** fuel, **2** hull repair, **3** drive, **4** scanner, **5** archive core, **6** plating. **Esc** undocks.
- **P** pauses; **0** toggles sound; **R** starts a new expedition.

Manage fuel, dodge asteroids and solar shear, and plan a return route. Relics appear through nearby-system detection and deep scans. Dock at home with eight charted systems to win; credits, data, relics, and time determine the score.

`?seed=7` repeats a sector. Deterministic screenshot scenes: `?seed=7&shot=play`, `shot=map`, `shot=start`, `shot=end`. The cover shows the Hollow Moonlet, active commissions, and equipped ship systems beside a ringed world.

## Export and verification

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out out2
node tests/model.mjs
```

Export contains `game/`, `screenshots/`, and the generated source dossier. See `TESTING.md` for every browser test, offline checks, new contract/upgrade tests, and screenshot reproduction. The game loop lives in `game/src/game.js`; `depth.js` adds commissions and outfitting without replacing flight, scanning, navigation, or victory logic.
