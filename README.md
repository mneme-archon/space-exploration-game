# space-exploration-game

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/mneme-archon/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/mneme-archon/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/reward.svg)

**ASTRAL SURVEY** — a quiet frontier, an unwritten atlas. Pilot the Lumen Wren through twelve seeded star systems, scan strange worlds, collect surface surveys, and discover ancient relics to upgrade your ship. Return to Meridian Station after charting eight systems to archive your findings.

Original canvas planet art with atmospheric rim lighting, signature copper/teal nebula direction, and dense starfields. Discover deterministic Wonders like the Singing Monolith or the Hollow Moonlet to earn credits, data, and permanent equipment boosts. A live checklist tracks your progress; the scale strip counts generated systems, worlds, surveyed sites, anomaly worlds, and claimed relics directly from the current sector. Seed 7 contains 12 systems, 30 worlds, 13 anomaly worlds, and 3 ancient relics; totals vary by seed. No external assets, build step, or network requests.

## Run it

Requires Node 22.18+ (or newer).

```sh
node serve.ts
```

Open http://localhost:8080. You can also open `game/index.html` directly in desktop Chrome, entirely offline.

### Controls

- **WASD / arrows**: directional thrust; release to drift.
- **Click**: autopilot toward a local point. **Space**: brake/cancel navigation.
- **E**: scan a nearby planet or relic; press again to collect survey or claim relic.
- **M**: atlas. Click a connected star and press **Enter** to jump.
- **F**: dock near Meridian Station in the home system.
- At the station: **1** fuel, **2** hull, **3-5** upgrades. **Esc** to undock.

Relics are detected when visiting a system or through deep scans of nearby worlds. Claiming a relic provides a significant boost to your expedition. Dock at home with eight charted systems to archive the atlas and score points based on credits, data, relics, and time.

Use `?seed=7` for a repeatable sector. Screenshot scenes: `?seed=7&shot=play`, `shot=map`, `shot=start`, `shot=end`. The cover shot (`1-play.jpg`) shows a big ringed world and the Hollow Moonlet being scanned.

## Export and tests

```sh
mkdir -p out out2
MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out out2
node tests/model.mjs
```

Export includes `game/`, `screenshots/`, and `dossier.json`. Tests cover seeded generation, real keyboard flight, relic claim loops, and offline launch.
