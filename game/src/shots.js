// Deterministic editorial compositions for screenshots.
{
  function stage(g, shot) {
    if (!['play', 'map', 'end', 'start'].includes(shot)) return;
    g.frozen = true;
    g.time = 15;
    if (shot === 'start') return;

    // We want a wonder visible in the 'play' shot (cover).
    // On seed 7, sector() ensures wonders in 1-2 adjacent systems.
    // Let's force a state where we are in a system with a wonder.
    const heroSysId = g.systems[0].lanes.find(id => g.systems[id].wonder) || 1;
    g.current = heroSysId;
    const sys = g.systems[g.current];
    sys.visited = true;
    sys.wonder.detected = true;
    
    for (let i = 0; i < 5; i++) {
      const s = g.systems[i];
      s.visited = true;
      if (i !== g.current) {
        s.charted = true;
        s.planets[0].scanned = true;
        s.planets[0].surveyed = true;
      }
    }
    
    const p = sys.planets[0];
    Object.assign(p, { r: 165, rings: true, scanned: false, surveyed: false });
    sys.charted = false;
    
    // Position the wonder so it's in the shot
    const w = sys.wonder;
    w.x = p.x - 380;
    w.y = p.y - 220;
    w.detected = true;
    w.scanned = false;

    Object.assign(g.ship, {
      x: p.x - 300,
      y: p.y + 60,
      vx: 40,
      vy: -8,
      angle: -0.2,
      thrust: true,
      fuel: 68,
      hull: 94,
      credits: 1450,
      data: 420,
      engine: 1,
      scanner: 1
    });

    const cam = { x: g.ship.x - 430, y: g.ship.y - 435 };
    // Pack asteroids into the frame
    for (let i = 0; i < 8; i++) {
      Object.assign(sys.rocks[i], {
        x: cam.x + [120, 280, 880, 950, 580, 70, 1100, 450][i],
        y: cam.y + [300, 260, 620, 540, 640, 480, 200, 750][i],
        r: 14 + i * 2
      });
    }

    g.scan = { wonder: w, target: w, kind: 'wonder', progress: 0.72 };
    g.elapsed = 510;
    g.log = [];
    g.addLog('NAVIGATION / MERIDIAN', 'Home beacon stored. Chart 8, then return.');
    g.addLog('RELIC PING / ' + sys.name.toUpperCase(), `Deep scan located ${w.name}.`);
    g.addLog('SCAN / SIGNAL LOCKED', `${w.name}: Resolving spectral link...`);
    
    g.mode = shot === 'map' ? 'map' : shot === 'end' ? 'won' : 'play';
    g.selected = 7;

    if (shot === 'end') {
      for (let i = 0; i < 8; i++) {
        g.systems[i].charted = true;
        g.systems[i].planets[0].scanned = true;
        g.systems[i].planets[0].surveyed = true;
      }
      g.systems[heroSysId].wonder.claimed = true;
      g.scan = null;
      g.score = 10450;
      g.best = Math.max(g.best, 10450);
      g.current = 0;
    }
  }
  globalThis.AstralModules.stage = stage;
}
