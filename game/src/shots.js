// Fixed-seed editorial states. Every displayed count is backed by model state.
{
  function stage(g, shot) {
    if (!['play', 'map', 'end', 'start'].includes(shot)) return;
    g.frozen = true;
    g.time = 15;
    if (shot === 'start') return;
    const heroId = g.systems[0].lanes.find(id => g.systems[id].wonder) ?? g.systems.find(s => s.wonder).id;
    g.current = heroId;
    const sys = g.systems[heroId];
    for (let i = 0; i < 5; i++) {
      const s = g.systems[i];
      s.visited = true;
      if (i !== heroId) {
        s.charted = true;
        s.planets[0].scanned = true;
        s.planets[0].surveyed = true;
      }
    }
    sys.visited = true;
    const p = sys.planets[0];
    Object.assign(p, { r: 165, rings: true, scanned: false, surveyed: false });
    sys.charted = false;
    const w = sys.wonder;
    // Relic name stays below the scale strip, clear of the location and planet.
    Object.assign(w, { x: p.x - 270, y: p.y - 105, detected: true, scanned: false });
    Object.assign(g.ship, {
      x: p.x - 300, y: p.y + 60, vx: 40, vy: -8, angle: -.2,
      thrust: true, fuel: 68, hull: 94, credits: 1450, data: 420,
      engine: 1, scanner: 1, cargo: 1, plating: 2
    });
    const cam = { x: g.ship.x - 430, y: g.ship.y - 435 };
    for (let i = 0; i < 8; i++) {
      Object.assign(sys.rocks[i], {
        x: cam.x + [120, 280, 880, 950, 580, 70, 1100, 450][i],
        y: cam.y + [300, 260, 620, 540, 640, 480, 200, 750][i],
        r: 14 + i * 2
      });
    }
    // Commissions are settled by the real reward path, not fabricated counters.
    g.settleContracts();
    g.scan = { wonder: w, target: w, kind: 'wonder', progress: .72 };
    g.elapsed = 510;
    g.log = [];
    g.addLog('OUTFIT / MERIDIAN', 'Aegis plating II fitted. Impacts reduced 30%.');
    g.addLog('COMMISSION / ARCHIVE', `${g.contracts.filter(c => c.paid).length}/${g.contracts.length} sealed. Live survey bounties available.`);
    g.addLog('RELIC PING / ' + sys.name.toUpperCase(), `Deep scan located ${w.name}.`);
    g.addLog('SCAN / SIGNAL LOCKED', `${w.name}: Resolving spectral link…`);
    g.mode = shot === 'map' ? 'map' : shot === 'end' ? 'won' : 'play';
    g.selected = 7;
    if (shot === 'end') {
      for (let i = 0; i < 8; i++) {
        const s = g.systems[i];
        s.charted = true;
        s.planets[0].scanned = s.planets[0].surveyed = true;
      }
      w.claimed = w.scanned = true;
      g.settleContracts();
      g.scan = null;
      g.current = 0;
      g.score = Math.floor(g.ship.credits + g.ship.data * 5 + g.claimedWonders * 250 + Math.max(0, 3600 - g.elapsed) * 2);
      g.best = Math.max(g.best, g.score);
    }
    g.message = '';
    g.toastTime = 0;
  }
  globalThis.AstralModules.stage = stage;
}
