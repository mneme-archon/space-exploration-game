# Verification — ASTRAL SURVEY

## Reproduce

Runtime used: Node 24.22.1; bundled Playwright Chromium; 1280×800, device scale 1. Production exporter uses Node standard library only and erasable TypeScript compatible with Node 22.18+.

Start `node serve.ts` in another terminal. Browser tests require `playwright-core` and its installed Chromium; no game dependency is installed.

```sh
node tests/model.mjs
# Set NODE_PATH to the directory containing an existing playwright-core installation.
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/browser.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/offline.cjs
NODE_PATH=/home/hatch/workspace/tools/node_modules node tests/screenshots.cjs
mkdir -p out out2
MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
diff -r out out2
```

## Method + coverage

- Browser, actual input: title → keyboard flight → brake → scan → survey → dock → refuel → engine upgrade → undock → pause/resume → mute → map selection and jumps → 8 charted systems → home docking → victory → restart. Telemetry only read, never modified. Score observed: 9,636 (time-dependent during real play).
- Expedition route: Meridian, Velora, Cinder Veil, Solenne, Meridian/refuel, Thale, Ilex, Nacre, Pale Echo, Orison/transit, Meridian/victory.
- Direct `file:` launch: scan, survey, dock; no JavaScript errors, no network requests. Native-module localhost launch: no JavaScript errors; every request local.
- Model-level dynamic tests: 100 seeded sectors; deterministic generation, unique world names, scan completion, repeat-survey protection, purchases, upgrade cap, collision invulnerability, asteroid damage, flare warning/impact/dodge, hull/fuel defeat, bounded log and particles.
- All four final JPEGs opened and visually reviewed: cover contains three distinct worlds, ship/flame, resources, mission progress and readable discovery log. Map, title and victory verified.
- Export: `out/` and `out2/` byte-identical, including `dossier.json`. Vendor library byte-compared with supplied kit: identical.

## Limits observed

- `game/index.html`: 2,190 bytes / 1 MiB.
- `game/`: 39,552 file bytes / 48 MiB; 15 entries / 993; no symlinks.
- Four JPEGs, all 1280×800, quality 82; all below 256 KiB:
  - `1-play.jpg`: 86,186 bytes
  - `2-map.jpg`: 79,625 bytes
  - `3-start.jpg`: 62,670 bytes
  - `4-end.jpg`: 49,958 bytes
- Source search: no external URLs, eval, Function constructor, service worker or cookie access in `game/`.
- Runtime retention: mission log capped at 4, particles at 100; planets, asteroids, stars and systems fixed in size; best-score storage is one scalar.

## Static conclusions vs dynamic proof

Dynamic proof covers the route and scenarios above, not every seed, input history or browser. Resource/upgrade formulas and scoped source structure also inspected directly. Freshness anchor and ownership claim supplied; no publication or contest submission attempted.

Unused methods / why: no external network tests (game has no external dependencies); no mobile/browser matrix, accessibility audit or listening test on physical speakers. Oscillator graph runs without browser errors, but audible balance remains a human-listening check. Node 22 compatibility inferred from supported APIs/syntax; execution was on Node 24. A Node 22.18+ run would close that runtime-specific gap. Competition grading and the newer-kit warning remain outside local verification; the requested supplied library is preserved unchanged.
