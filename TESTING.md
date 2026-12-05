# Verification — ASTRAL SURVEY visual polish

## Reproduce

Runtime: Node 24; installed Playwright Chromium; 1280×800, device scale 1. The static exporter uses Node standard library only; game files need no build step.

Start `node serve.ts` separately. Browser tests use the existing tools installation, not a game dependency.

```sh
node tests/model.mjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/browser.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/offline.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/polish.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/screenshots.cjs
mkdir -p out out2
MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out out2
```

## Method + coverage

- Actual browser keyboard/mouse input, no state injection: title → flight → brake → scan → survey → dock → refuel → engine upgrade → undock → pause/resume → mute → mapped jumps → eight charted systems → home docking → victory → restart. Score observed: 9,636; real-play scoring is time-dependent.
- Expedition route: Meridian, Velora, Cinder Veil, Solenne, Meridian/refuel, Thale, Ilex, Nacre, Pale Echo, Orison/transit, Meridian/victory. Game-loop source is unchanged.
- Direct `file:` launch: scan, survey and dock, with zero browser errors and zero network requests.
- Screenshot test: all four staged frames captured twice with byte-identical JPEGs after a delay; zero console errors, page errors, failed responses/requests or external requests. Fixed seed 7, time 12, no simulated travel or wall-clock staging. JPEG quality 82.
- Visual review: all four final JPEGs opened; both play and title candidates downscaled to 768×480 and opened. Play selected for its complete exploration scene: large ship, engine glow, large ringed world, spectral link/rings, second world, asteroids, resources, checklist, progress and populated log. Illustrated title retained as a supporting shot. Footer and local telemetry remain unobstructed.
- Runtime HUD proof: five seeds (0, 7, 8, 42, 999), each in all four staging modes. Displayed systems/worlds/surveyed/anomaly counts equal direct generated-state counts. Staged charting is backed by actual surveyed planets; victory has all three checklist states complete. Ordinary keyboard scan/survey updates the checklist and surveyed counter.
- Generated counts recomputed independently: seed 7 = 12 systems / 37 worlds / 14 anomaly worlds; seed 8 = 12 / 31 / 11; seed 42 = 12 / 32 / 12. Anomalies mean worlds with the generated `anomaly` trait, not a new relic mechanic.
- Model tests: 100 seeded sectors; deterministic generation, unique names, scan completion, repeat-survey protection, purchases, upgrade cap, invulnerability, asteroid damage, flare warning/impact/dodge, hull/fuel defeat, bounded logs and particles.
- Both exports byte-identical, including dossier.json; each contains game/, screenshots/ and dossier.json. Vendor library byte-compared against the supplied kit: identical.

## Gate limits measured

- `game/index.html`: 2,132 bytes / 1 MiB.
- `game/`: 41,411 file bytes / 48 MiB; 14 files, 15 entries / 993; no symlinks.
- Four JPEGs, all 1280×800, each below 256 KiB:
  - `1-play.jpg`: 118,009 bytes
  - `2-map.jpg`: 84,470 bytes
  - `3-start.jpg`: 104,620 bytes
  - `4-end.jpg`: 54,835 bytes
- Source search: no external URLs, eval, Function constructor, service worker or cookie access in game/.
- Runtime retention unchanged: log capped at four, particles at 100, fixed generated planets/asteroids/stars/systems, best-score storage one scalar.

## Kit check and submission boundary

The requested bare `makefun check --kit <kit> --repo <repo>` command was run. Repository checks pass; the command fails `transcripts_present` because it supplies no transcript bundle. The bare check reads committed HEAD, so it is repeated after the polish commit. This is not a passed submission gate: the operator must bundle the original build and completed polish harness records, attach the required run record/parent context, and rerun check with `--transcripts <bundle>` before resubmission. Transcript logs must remain genuine; none were reconstructed. Automatic bundle discovery was dry-run only and also found unrelated workspace sessions; no such archive was created or published. Supplied kit level 97 warns that server level is 127.

No GitHub push, contest submission, wallet access or network publication was performed. Optional named relic/wonder was deliberately omitted to preserve the visual-only scope and working expedition loop.

## Static conclusions vs dynamic proof / unverified scope

Dynamic proof covers the enumerated scenarios and seeds, not all input histories or every browser. Loop invariants and resource formulas were also read directly. The enlarged ship is presentation only; movement/collision mechanics remain unchanged. Every touched text file was fully written with the assistant's write tool.

Unused methods / why: no browser/mobile matrix or physical-speaker listening test; the task targets desktop Chrome screenshots and the audio implementation is unchanged. Audio nodes execute without browser errors, but physical listening would close the balance gap. Node 22 compatibility is inferred from supported APIs/syntax; a Node 22.18+ execution would close that runtime gap. Server grading, transcript acceptance, pushing and resubmission remain operator steps, not locally proven results.
