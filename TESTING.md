# Verification — ASTRAL SURVEY final-round polish

## Reproduce

Verified on Node 24 and installed Playwright Chromium, 1280×800, device scale 1. Static game files require no build step. Start `node serve.ts` separately, then run:

```sh
node tests/model.mjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/browser.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/offline.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/polish.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/relic-test.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/depth.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/screenshots.cjs
MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out out2
```

All seven tests passed in the final polish round; both exports completed and `diff -r` was clean. No kit CLI, submission, or push was performed.

## Executed coverage

- `model.mjs`: 100 seeded sectors; deterministic generation, unique planet names, scan completion, survey idempotency, station purchases and upgrade cap, invulnerability, asteroid damage, flare warning/impact/dodge, hull/fuel defeat, bounded logs and particles. This baseline test loads the original loop; the new extension is tested separately below.
- `browser.cjs`: real keyboard/mouse input without state injection, title → flight → brake → scan → survey → dock → fuel → engine upgrade → undock → pause/resume → mute → mapped jumps → eight charted systems → home docking → victory → restart. Observed score 10,705 (ordinary play scoring is time-dependent). Route: Meridian, Velora, Cinder Veil, Solenne, Meridian/refuel, Thale, Ilex, Nacre, Pale Echo, Orison/transit, Meridian/victory. Zero console/page errors.
- `offline.cjs`: direct `file:` launch in Chrome; scan, survey, dock; zero browser errors and zero network requests, including the new extension and stylesheet.
- `polish.cjs`: five seeds (0, 7, 8, 42, 999) × all four staging modes; scale-strip systems/worlds/surveys/anomalies/relic counts equal direct generated-state counts. Staged charting has supporting surveys. End has eight charted systems and completed checklist states. Ordinary keyboard scanning/surveying updates the checklist and strip. No page errors.
- `relic-test.cjs`: actual atlas jump, then ship-position injection near the relic to shorten travel; keyboard scan and claim. Claimed count advances, with zero errors or external requests.
- `depth.cjs`: 100 sectors, deterministic contract boards and completable sector-derived targets; exact credit/data totals, reward idempotency, reset clearing. Purchases enforce station state, cost and level cap. Plating reduces a 20-point hit to 11 at level 3 and preserves invulnerability. Engine acceleration, scanner reach, archive-core survey credit/data effects execute. Browser verifies plating purchase by button and key 6, updated resistance display, and all three station contracts. A positioned ship then scans/surveys the generated ring target with keyboard input; contract becomes paid and appears in log/UI, with no console/page errors. Ship positioning in this targeted test is explicit test setup, not a claim of travel coverage.
- `screenshots.cjs`: all four seed-7 frames re-shot at 1280×800, JPEG quality 82. Each frame captured twice after a delay, byte-identical. Zero console errors, page errors, failed requests/responses, or external requests.

## Visual inspection and measurements

All four final JPEGs were opened, plus the 768×480 cover preview. The cover retains the large ship and ringed planet, with the Hollow Moonlet name now below the scale strip rather than behind it. Checklist, generated sector counts, populated log, commissions board and equipment levels are visible. Small equipment effect figures are secondary detail; primary ship/planet/relic/objective hierarchy remains legible at 768px. A separate station capture was also opened to confirm the two-column services/contracts/outfitting card fits without overlap.

Final screenshot file bytes (each below 262,144):

| File | Bytes |
| --- | ---: |
| `1-play.jpg` | 136,369 |
| `2-map.jpg` | 92,326 |
| `3-start.jpg` | 110,262 |
| `4-end.jpg` | 61,251 |

Direct generator recomputation, not inherited summary figures:

| Seed | Systems | Worlds | Anomaly worlds |
| --- | ---: | ---: | ---: |
| 7 | 12 | 30 | 13 |
| 8 | 12 | 30 | 12 |
| 42 | 12 | 33 | 14 |

Anomalies mean planets with the generated `anomaly` trait. Relics are a separate mechanic. Seed-7 cover state has four surveyed worlds, zero claimed relics and one paid commission; the end state has eight surveyed worlds, one claimed relic and three paid commissions. Commissions are settled through the real payout function in staging, not by hardcoded UI totals. End score is computed with the real scoring formula.

`game/`: 16 files, 73,870 file bytes. `game/index.html`: 2,170 bytes. Source search found no external URLs, eval calls, Function constructors, service-worker access, or cookie access in `game/`. `vendor/makefun-game.ts` was not modified. Both deterministic exports include game files, screenshots, and dossier.json.

## Method, limits, retention and handoff

Dynamic proof covers the listed execution histories and seeds, not every input sequence or desktop browser. Original flight, navigation, planet generation, scanning and victory source was preserved. The new `depth.js` extension decorates existing actions and reads generated state; it does not replace the game loop. The board has three fixed contracts, the equipment list has four fixed tracks, and UI panels are replaced/refreshed rather than appended indefinitely. Existing log cap (four), particle cap (100), fixed sector contents, and single-scalar best-score storage remain in place.

Unused methods / why: no mobile/browser matrix, no physical-speaker listening test, no all-seeds exhaustive search. Desktop Chrome is the target. Audio nodes executed without browser errors, but listening would close the remaining sound-balance gap. Node 22 compatibility is inferred, not executed. New chime uses WebAudio tones with no wall-clock dependency in screenshot rendering. Screenshot state uses seed, fixed time and actual model state only.

Every touched text file was fully written with the assistant write tool; JPEGs were produced by the documented Chromium screenshot test. No wallet files were accessed. Transcript acceptance, server judging, pushing and contest submission are operator responsibilities. Prior-round check claims are not asserted as results of this round; this round deliberately did not invoke the kit CLI.
