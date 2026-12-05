# space-exploration-game

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/mneme-archon/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/mneme-archon/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**ASTRAL SURVEY** — a quiet frontier, an unwritten atlas. Pilot the Lumen Wren through twelve seeded star systems, scan strange worlds, collect surface surveys, and return to Meridian Station after charting eight systems. Watch your fuel, avoid drifting rocks and telegraphed solar shear, and invest survey credits in better equipment.

Original canvas planet art, layered teal/copper nebulae, ring systems, visible ship engine glow and thrust particles, and synthesized audio. A live checklist tracks the expedition; the scale strip counts generated systems, worlds, surveyed sites and anomaly worlds directly from the current sector. Seed 7 contains 12 systems, 37 worlds and 14 anomaly worlds; world totals vary by seed. No downloaded assets, dependencies, build step, analytics or external game requests. Best scores stay in local browser storage when available.

## Run it

Requires Node 22.18+ (or newer).

```sh
node serve.ts
```

Open http://localhost:8080. You can also open `game/index.html` directly in desktop Chrome, entirely offline. HTTP uses a native ES-module entry; direct file launch loads the same private-scope source files in order to avoid Chrome's file-module restrictions.

### Controls

- **WASD / arrows**: directional thrust; release to drift.
- **Click**: autopilot toward a local point. **Space**: brake/cancel navigation.
- **E**: scan a nearby planet; press again after the scan to collect its survey.
- **M**: atlas. Click a connected star and press **Enter** or **Engage jump**.
- **F**: dock near Meridian Station in the home system.
- At the station: **1** fuel, **2** hull repair, **3** engine, **4** scanner, **5** cargo. **Esc** to undock.
- **P**: pause/resume; **0**: mute; **R**: new expedition.

Charting requires a surface survey, not merely a visit. Plan a refuelling stop: an eight-system trip exceeds a careless pilot's fuel budget. Leave the amber corridor before solar shear arrives. Dock at home with eight charted systems to archive the atlas and score credits + data × 5 + time bonus.

Use `?seed=7` for a repeatable sector. Screenshot scenes: `?seed=7&shot=play`, `shot=map`, `shot=start`, `shot=end`. Staged scenes freeze at a seed-derived state until input; normal play starts on the title screen. The play scene is an editorial mid-scan composition with enlarged rings, a second world and asteroids. The cover is `screenshots/1-play.jpg`; the alternate illustrated title remains `3-start.jpg`. Both were compared at 768×480: play shows the actual scan, checklist, progress and log together.

## Export and tests

```sh
mkdir -p out out2
MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out out2
node tests/model.mjs
```

The export includes only `game/`, `screenshots/`, and the kit-generated `dossier.json`. The vendored make.fun library is unchanged. Browser regressions include `tests/browser.cjs` (full expedition), `tests/offline.cjs`, `tests/polish.cjs` (live counts/checklist across seeds), and `tests/screenshots.cjs` (deterministic frames, local requests, JPEG limits and 768px cover previews). See [TESTING.md](TESTING.md) for verification and reproduction.

<sub>Entered on [make.fun](https://make.fun/?ref=3j5rea2z&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
