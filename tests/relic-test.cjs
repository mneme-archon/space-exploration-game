const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  
  let errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  
  const remote = [];
  page.on('request', r => {
    if (!r.url().startsWith('http://localhost:8080/') && !r.url().startsWith('data:')) remote.push(r.url());
  });

  await page.goto('http://localhost:8080/?seed=7');
  await page.keyboard.press('Enter');
  
  // Find a system with a wonder
  const wonderSysId = await page.evaluate(() => astral.systems.find(s => s.wonder && s.id !== 0).id);
  
  // Jump to that system
  await page.keyboard.press('m');
  const point = await page.evaluate(id => ({ x: astral.systems[id].x, y: astral.systems[id].y + 30 }), wonderSysId);
  await page.mouse.click(point.x, point.y);
  await page.keyboard.press('Enter');
  await page.waitForFunction(id => astral.current === id && astral.mode === 'play', wonderSysId);
  
  // Teleport ship close to relic for the test to be fast and reliable
  await page.evaluate(() => {
    const w = astral.systems[astral.current].wonder;
    astral.ship.x = w.x + 100;
    astral.ship.y = w.y;
    astral.ship.vx = 0;
    astral.ship.vy = 0;
  });
  
  // Scan relic
  await page.keyboard.press('e');
  await page.waitForFunction(() => astral.systems[astral.current].wonder.scanned, { timeout: 5000 });
  
  // Claim relic
  await page.keyboard.press('e');
  await page.waitForFunction(() => astral.systems[astral.current].wonder.claimed);
  
  assert.equal(await page.evaluate(() => astral.claimedWonders), 1);
  console.log('PASS: relic discovery, scan, and claim loop');
  
  assert.deepEqual(errors, []);
  assert.deepEqual(remote, []);
  await browser.close();
})().catch(e => {
  console.error(e);
  process.exit(1);
});
