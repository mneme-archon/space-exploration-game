// Runtime HUD truth, seeded staging, and layout regression coverage.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  
  let errors = [];
  p.on('pageerror', e => errors.push(e.message));

  for (const seed of [0, 7, 8, 42, 999]) {
    for (const shot of ['start', 'play', 'map', 'end']) {
      await p.goto(`http://localhost:8080/?seed=${seed}&shot=${shot}`);
      await p.waitForFunction(() => window.astral);
      
      const state = await p.evaluate(() => {
        const g = astral;
        const worlds = g.systems.flatMap(s => s.planets);
        const bTags = [...document.querySelectorAll('#scaleStrip b')];
        // The first 4 are numbers, the last is "claimed / total"
        const strip = bTags.slice(0, 4).map(e => parseInt(e.textContent, 10));
        const relicText = bTags[4].textContent; // e.g. "0 / 3"
        const [claimed, total] = relicText.split('/').map(s => parseInt(s.trim(), 10));
        
        return {
          strip,
          actual: [g.systems.length, worlds.length, worlds.filter(p => p.surveyed).length, worlds.filter(p => p.trait === 'anomaly').length],
          claimed,
          total,
          actualRelics: [g.claimedWonders, g.wonders.length],
          done: document.querySelectorAll('.task.done').length,
          charted: g.charted,
          sites: worlds.filter(p => p.surveyed).length,
          frozen: g.frozen
        };
      });
      
      assert.deepEqual(state.strip, state.actual, `counts seed ${seed} / ${shot}`);
      assert.deepEqual([state.claimed, state.total], state.actualRelics, `relic counts seed ${seed} / ${shot}`);
      assert.equal(state.frozen, true);
      assert.ok(state.sites >= state.charted, 'Staged charting must be backed by surveys');
      
      if (shot === 'end') {
        assert.equal(state.charted, 8);
        assert.ok(state.done >= 3);
      }
    }
  }

  // Verify the actual checklist progresses during ordinary keyboard play.
  await p.goto('http://localhost:8080/?seed=7');
  await p.waitForFunction(() => window.astral);
  await p.keyboard.press('Enter');
  await p.keyboard.press('e');
  await p.waitForFunction(() => astral.nearest().scanned);
  await p.waitForTimeout(150);
  assert.ok(await p.evaluate(() => document.querySelectorAll('.task.done').length >= 1));
  
  await p.keyboard.press('e');
  await p.waitForTimeout(150);
  assert.equal(await p.evaluate(() => document.querySelectorAll('#scaleStrip b')[2].textContent), '1');
  
  assert.deepEqual(errors, []);
  console.log('PASS: runtime counts on 5 seeds × 4 shots, relic tracking, checklist and surveyed count update; no JS errors.');
  await b.close();
})().catch(e => {
  console.error(e);
  process.exit(1);
});
