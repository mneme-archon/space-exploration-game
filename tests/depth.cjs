// Commission generation, exactly-once payouts, mechanical upgrades and UI paths.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
(async () => {
  for (const f of ['config', 'random', 'world', 'ship', 'audio', 'game']) await import('../game/src/' + f + '.js');
  // UI is browser-only when instantiated, but its prototype is safe in Node.
  await import('../game/src/ui.js');
  await import('../game/src/depth.js');
  const { Game, fly, makeContracts, sector } = globalThis.AstralModules;
  for (let seed = 0; seed < 100; seed++) {
    const g = new Game(seed);
    assert.deepEqual(g.contracts, makeContracts(sector(seed)));
    const ring = g.contracts[0];
    assert.ok(g.systems[ring.systemId].planets.some(p => !ring.rings || p.rings));
    assert.ok(g.contracts[1].goal > 0);
    assert.ok(g.systems.flatMap(s => s.planets).filter(p => p.trait === 'anomaly').length >= g.contracts[1].goal);
    assert.ok(g.wonders.length > 0);
    for (const s of g.systems) {
      s.charted = true;
      for (const p of s.planets) p.surveyed = true;
      if (s.wonder) s.wonder.claimed = true;
    }
    const credits = g.ship.credits, data = g.ship.data;
    g.settleContracts();
    assert.ok(g.contracts.every(c => c.paid));
    assert.equal(g.ship.credits, credits + g.contracts.reduce((n, c) => n + c.credits, 0));
    assert.equal(g.ship.data, data + g.contracts.reduce((n, c) => n + c.data, 0));
    const paid = [g.ship.credits, g.ship.data];
    g.settleContracts();
    assert.deepEqual([g.ship.credits, g.ship.data], paid);
    g.reset();
    assert.ok(g.contracts.every(c => !c.paid));
    assert.equal(g.ship.plating, 0);
  }
  const g = new Game(7);
  g.start();
  const before = g.ship.credits;
  g.buy(6);
  assert.equal(g.ship.plating, 0, 'Cannot buy away from station');
  assert.equal(g.ship.credits, before);
  g.mode = 'shop';
  g.ship.credits = 1000;
  for (let i = 0; i < 4; i++) g.buy(6);
  assert.equal(g.ship.plating, 3);
  assert.equal(g.ship.credits, 640);
  g.damage(20);
  assert.equal(g.ship.hull, 89);
  g.damage(20);
  assert.equal(g.ship.hull, 89, 'Cooldown survives armor hook');
  g.ship.credits = 0;
  g.ship.plating = 0;
  g.buy(6);
  assert.equal(g.ship.plating, 0);
  g.ship.credits = 1000;
  for (const item of [3, 4, 5]) g.buy(item);
  assert.equal(g.ship.engine, 1);
  assert.equal(g.ship.scanner, 1);
  assert.equal(g.ship.cargo, 1);
  const base = new Game(7).ship;
  fly(base, new Set(['d']), .1);
  fly(g.ship, new Set(['d']), .1);
  assert.ok(g.ship.vx > base.vx);
  assert.ok(g.inRange({ x: g.ship.x + 280, y: g.ship.y, r: 1 }));
  assert.ok(!new Game(7).inRange({ x: 630, y: 440, r: 1 }));
  g.mode = 'play';
  const p = g.nearest();
  p.scanned = true;
  const cr = g.ship.credits, dt = g.ship.data;
  g.interact();
  assert.equal(g.ship.credits - cr, p.reward + 35);
  assert.equal(g.ship.data - dt, 55);

  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('http://localhost:8080/?seed=7');
  await page.keyboard.press('Enter');
  await page.keyboard.press('f');
  assert.equal(await page.evaluate(() => astral.mode), 'shop');
  await page.click('[data-action="buy6"]');
  assert.equal(await page.evaluate(() => astral.ship.plating), 1);
  await page.keyboard.press('6');
  assert.equal(await page.evaluate(() => astral.ship.plating), 2);
  await page.waitForTimeout(150);
  assert.ok((await page.textContent('.dock-annex')).includes('30% impact reduction'));
  assert.equal(await page.locator('.dock-annex .commission').count(), 3);
  await page.keyboard.press('Escape');
  // Exercise a real survey that completes the sector-derived ring contract.
  await page.evaluate(() => {
    const g = astral, c = g.contracts[0];
    g.current = c.systemId;
    const p = g.systems[c.systemId].planets.find(p => p.rings);
    Object.assign(g.ship, { x: p.x - p.r - 100, y: p.y, vx: 0, vy: 0 });
  });
  await page.keyboard.press('e');
  await page.waitForFunction(() => astral.nearest().scanned);
  await page.keyboard.press('e');
  assert.ok(await page.evaluate(() => astral.contracts[0].paid));
  await page.waitForTimeout(150);
  assert.ok((await page.textContent('#log')).includes('RINGS OF SILENCE'));
  assert.ok((await page.textContent('#expeditionDepth')).includes('PAID'));
  assert.deepEqual(errors, []);
  await b.close();
  console.log('PASS: 100 seeded contract boards, completable targets, exact/idempotent rewards, reset, all four upgrade effects, cap/cost/station guard, armor cooldown; browser purchase buttons/keys and contract survey/log/UI.');
})().catch(e => { console.error(e); process.exit(1); });
