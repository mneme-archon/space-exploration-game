{
const { random, names, types, wonders } = globalThis.AstralModules;

function sector(seed) {
  const rng = random(seed);
  const systems = names.map((name, i) => {
    const angle = i * 2.39996;
    const r = 110 + Math.sqrt(i) * 75;
    const s = {
      id: i,
      name,
      x: i ? 460 + Math.cos(angle) * r : 460,
      y: i ? 380 + Math.sin(angle) * r * 0.72 : 380,
      visited: i === 0,
      charted: false,
      planets: [],
      rocks: [],
      lanes: [],
      wonder: null,
    };
    const count = i === 0 ? 3 : 1 + Math.floor(rng() * 4);
    for (let j = 0; j < count; j++) {
      const type = (i + j) % 5;
      s.planets.push({
        x: 610 + j * 530 + (rng() - 0.5) * 80,
        y: 390 + (j % 2 ? -190 : 0) + (rng() - 0.5) * 50,
        r: 84 + rng() * 44,
        type,
        seed: Math.floor(rng() * 1e8),
        rings: type === 4 || (type === 1 && rng() < 0.25),
        scanned: false,
        surveyed: false,
        ...types[type],
        name: `${name}-${j + 1}`,
      });
    }
    for (let j = 0; j < 20; j++) {
      s.rocks.push({
        x: 780 + rng() * 1550,
        y: 90 + rng() * 1020,
        r: 9 + rng() * 20,
        vx: -10 - rng() * 18,
        vy: (rng() - 0.5) * 18,
        phase: rng() * 6.28,
      });
    }
    return s;
  }).map((s, i, all) => {
    s.lanes = all
      .filter(o => o !== s)
      .sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))
      .slice(0, 3)
      .map(o => o.id);
    if (i > 0 && !s.lanes.includes(i - 1)) s.lanes.push(i - 1);
    if (i < 11 && !s.lanes.includes(i + 1)) s.lanes.push(i + 1);
    return s;
  });

  // Deterministic placement of 3 named wonders per sector:
  // 1 in a system adjacent to Meridian (guaranteed early lead), 2 deeper in the sector.
  const adjacentIds = [...new Set(systems[0].lanes.filter(id => id > 0))];
  const nearId = adjacentIds[Math.floor(rng() * adjacentIds.length)];
  const deepPool = systems
    .filter(s => s.id > 0 && s.id !== nearId)
    .map(s => s.id);
  for (let i = deepPool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deepPool[i], deepPool[j]] = [deepPool[j], deepPool[i]];
  }
  const wonderSystems = [nearId, deepPool[0], deepPool[1]];

  const wonderPool = wonders.slice();
  for (let i = wonderPool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [wonderPool[i], wonderPool[j]] = [wonderPool[j], wonderPool[i]];
  }

  wonderSystems.forEach((sysId, idx) => {
    const sys = systems[sysId];
    const tpl = wonderPool[idx];
    const anchor = sys.planets[0];
    let wx = anchor.x - anchor.r - 170 - rng() * 70;
    let wy = anchor.y - 165 - rng() * 65;
    if (wy < 130) wy = anchor.y + 185;
    // Keep clear of all planet bodies in this system.
    for (const p of sys.planets) {
      const d = Math.hypot(wx - p.x, wy - p.y);
      if (d < p.r + 135) {
        const a = Math.atan2(wy - p.y, wx - p.x);
        wx = p.x + Math.cos(a) * (p.r + 145);
        wy = p.y + Math.sin(a) * (p.r + 145);
      }
    }
    sys.wonder = {
      ...tpl,
      systemId: sysId,
      x: wx,
      y: wy,
      r: 36,
      seed: Math.floor(rng() * 1e8),
      detected: false,
      scanned: false,
      claimed: false,
    };
  });

  return systems;
}

const station = { x: 245, y: 420, r: 46 };
Object.assign(globalThis.AstralModules, { sector, station });
}
