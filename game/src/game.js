{
const { sector, station, newShip, fly, distance, random, Audio } = globalThis.AstralModules;

class Game {
  constructor(seed) {
    this.seed = seed;
    this.audio = new Audio();
    this.keys = new Set();
    this.best = 0;
    try {
      this.best = Number(localStorage.getItem('astral-survey-best')) || 0;
    } catch {}
    this.reset();
  }

  reset() {
    this.systems = sector(this.seed);
    this.current = 0;
    this.selected = 1;
    this.ship = newShip();
    this.mode = 'title';
    this.time = 0;
    this.elapsed = 0;
    this.log = [];
    this.scan = null;
    this.relicReveal = null;
    this.particles = [];
    this.flare = { phase: 'idle', timer: 27, y: 0 };
    this.rng = random(this.seed + 31);
    this.frozen = false;
    this.message = '';
    this.toastTime = 0;
    this.score = 0;
    this.detectNearby(0, 1);
    this.addLog('EXPEDITION BEGINS', 'Meridian beacon acquired. The frontier is listening.');
    const initialWonder = this.systems.find(s => s.wonder?.detected)?.wonder;
    if (initialWonder) {
      const sysName = this.systems[initialWonder.systemId].name;
      this.addLog('RELIC ECHO / ' + sysName.toUpperCase(), `${initialWonder.name} pinged on adjacent lane.`);
    }
  }

  get charted() {
    return this.systems.filter(s => s.charted).length;
  }

  get wonders() {
    return this.systems.map(s => s.wonder).filter(Boolean);
  }

  get claimedWonders() {
    return this.wonders.filter(w => w.claimed).length;
  }

  neighbors(sysId, depth = 1) {
    const visited = new Set([sysId]);
    let frontier = [sysId];
    for (let step = 0; step < depth; step++) {
      const next = [];
      for (const id of frontier) {
        const s = this.systems[id];
        for (const other of this.systems) {
          if (visited.has(other.id)) continue;
          if (s.lanes.includes(other.id) || other.lanes.includes(id)) {
            visited.add(other.id);
            next.push(other.id);
          }
        }
      }
      frontier = next;
    }
    return [...visited];
  }

  detectNearby(sysId, depth = 1) {
    const newly = [];
    for (const id of this.neighbors(sysId, depth)) {
      const w = this.systems[id].wonder;
      if (w && !w.detected) {
        w.detected = true;
        newly.push(w);
      }
    }
    return newly;
  }

  addLog(title, text) {
    this.log.unshift({ title, text });
    this.log = this.log.slice(0, 4);
  }

  notify(text) {
    this.message = text;
    this.toastTime = 3.2;
  }

  start() {
    this.reset();
    this.mode = 'play';
    this.audio.unlock();
    this.addLog('MISSION / 01', 'Scan worlds and relic signals with E.');
  }

  nearest() {
    return this.systems[this.current].planets
      .slice()
      .sort((a, b) => distance(a, this.ship) - a.r - (distance(b, this.ship) - b.r))[0];
  }

  nearestWonder() {
    const w = this.systems[this.current].wonder;
    if (!w || w.claimed) return null;
    return w;
  }

  inRange(target) {
    return target && distance(target, this.ship) < target.r + 210 + this.ship.scanner * 80;
  }

  interact() {
    if (this.mode !== 'play') return;
    if (this.scan) return;

    const p = this.nearest();
    const w = this.nearestWonder();
    const pDist = p ? distance(p, this.ship) - p.r : Infinity;
    const wDist = w ? distance(w, this.ship) - w.r : Infinity;
    const wReady = w && this.inRange(w);
    const pReady = p && this.inRange(p);

    // Prioritize an unclaimed wonder when it is closer or when the nearby planet is already surveyed.
    if (wReady && (wDist <= pDist || !pReady || p.surveyed)) {
      if (!w.scanned) {
        this.scan = { wonder: w, target: w, kind: 'wonder', progress: 0 };
        this.audio.play('scan');
        this.ship.nav = null;
        this.ship.vx *= 0.3;
        this.ship.vy *= 0.3;
        return;
      }
      this.claimWonder(w);
      return;
    }

    if (!pReady) {
      this.notify('Approach a world or relic signal to scan.');
      return;
    }
    if (!p.scanned) {
      this.scan = { planet: p, target: p, kind: 'planet', progress: 0 };
      this.audio.play('scan');
      this.ship.nav = null;
      this.ship.vx *= 0.3;
      this.ship.vy *= 0.3;
      return;
    }
    if (p.surveyed) {
      this.notify('World already surveyed. Open the atlas for a new destination.');
      return;
    }
    p.surveyed = true;
    const reward = p.reward + this.ship.cargo * 35;
    this.ship.credits += reward;
    this.ship.data += 40 + this.ship.cargo * 15;
    const sys = this.systems[this.current];
    if (!sys.charted) {
      sys.charted = true;
      this.notify(`System charted · ${this.charted} / 8`);
    }
    this.addLog(
      'SURVEY / ' + p.trait.toUpperCase(),
      `Surveyed ${p.name}: ${p.trait} +${reward}cr / +${40 + this.ship.cargo * 15} data.`
    );
    this.audio.play('discover');
    if (this.charted >= 8) this.notify('Atlas complete. Return to Meridian Station and dock [F].');
  }

  claimWonder(w) {
    if (!w || w.claimed) return;
    w.claimed = true;
    w.scanned = true;
    w.detected = true;
    const s = this.ship;
    s.credits += w.credits;
    s.data += w.data;
    s.fuel = Math.min(100, s.fuel + w.fuel);
    s.hull = Math.min(100, s.hull + w.hull);
    let bonusLabel = w.rewardText;
    if (w.upgrade) {
      if (s[w.upgrade] < 3) {
        s[w.upgrade]++;
      } else {
        s.credits += 100;
        bonusLabel += ' (+100cr max)';
      }
    }
    this.relicReveal = { wonder: w, timer: 4.5, bonusLabel };
    this.addLog('RELIC CLAIMED / ' + w.name.toUpperCase(), `${w.subtitle}. ${bonusLabel}.`);
    this.notify(`Relic claimed: ${w.name} (${bonusLabel})`);
    this.audio.play('wonder');
  }

  dock() {
    if (this.mode !== 'play') return;
    if (this.current !== 0 || distance(this.ship, station) > 165) {
      this.notify('Docking requires proximity to Meridian Station in the home system.');
      return;
    }
    this.ship.vx = this.ship.vy = 0;
    this.ship.nav = null;
    if (this.charted >= 8) {
      this.score = Math.floor(
        this.ship.credits +
        this.ship.data * 5 +
        this.claimedWonders * 250 +
        Math.max(0, 3600 - this.elapsed) * 2
      );
      this.best = Math.max(this.best, this.score);
      try {
        localStorage.setItem('astral-survey-best', String(this.best));
      } catch {}
      this.mode = 'won';
      this.audio.play('discover');
    } else {
      this.mode = 'shop';
    }
  }

  buy(item) {
    const s = this.ship;
    const cost = item === 1 ? 30 : item === 2 ? 40 : 120;
    const key = { 3: 'engine', 4: 'scanner', 5: 'cargo' }[item];
    if (key && s[key] >= 3) {
      this.notify('Upgrade already at maximum level.');
      return;
    }
    if (s.credits < cost) {
      this.notify('Insufficient credits. Survey worlds to earn more.');
      return;
    }
    if ((item === 1 && s.fuel >= 100) || (item === 2 && s.hull >= 100)) {
      this.notify('Already at capacity.');
      return;
    }
    s.credits -= cost;
    if (item === 1) s.fuel = Math.min(100, s.fuel + 60);
    if (item === 2) s.hull = 100;
    if (key) s[key]++;
    this.audio.play('scan');
    this.notify('Station service complete.');
  }

  jumpCost(id) {
    return Math.ceil(7 + distance(this.systems[this.current], this.systems[id]) / 40);
  }

  jump() {
    if (this.mode !== 'map') return;
    const from = this.systems[this.current];
    const to = this.systems[this.selected];
    if (to === from) {
      this.mode = 'play';
      return;
    }
    if (!from.lanes.includes(to.id) && !to.lanes.includes(from.id)) {
      this.notify('No jump lane. Select a connected signal.');
      return;
    }
    const cost = this.jumpCost(to.id);
    if (this.ship.fuel < cost) {
      this.notify('Not enough fuel. Refuel at Meridian; plan your return.');
      return;
    }
    this.ship.fuel -= cost;
    this.current = to.id;
    to.visited = true;
    const anchor = to.planets[0];
    Object.assign(this.ship, {
      x: to.id ? anchor.x - (anchor.r + 165) : 350,
      y: to.id ? anchor.y + 40 : 440,
      vx: 0,
      vy: 0,
      nav: null,
    });
    this.scan = null;
    this.flare = { phase: 'idle', timer: 25, y: 0 };
    this.particles = [];
    this.mode = 'play';
    this.elapsed += 8;
    this.addLog('JUMP COMPLETE', `${to.name} reached. ${cost} fuel consumed.`);
    const newly = this.detectNearby(to.id, 1);
    for (const w of newly) {
      const host = this.systems[w.systemId].name;
      this.addLog('RELIC SIGNAL / ' + host.toUpperCase(), `${w.name} detected on star atlas.`);
    }
    if (to.wonder && !to.wonder.claimed) {
      to.wonder.detected = true;
      this.notify(`Relic signature detected nearby: ${to.wonder.name}`);
    }
    this.audio.play('jump');
  }

  action(key) {
    this.audio.unlock();
    this.frozen = false;
    if (key === '0') {
      this.audio.muted = !this.audio.muted;
      return;
    }
    if (key === 'r') {
      this.start();
      return;
    }
    if (key === 'enter' && this.mode === 'title') {
      this.start();
      return;
    }
    if (key === 'p' || key === 'escape') {
      if (this.mode === 'play') {
        this.mode = 'paused';
        this.keys.clear();
      } else if (this.mode === 'paused' || this.mode === 'shop' || this.mode === 'map') {
        this.mode = 'play';
      }
      return;
    }
    if (key === 'm') {
      if (this.mode === 'play') {
        this.mode = 'map';
        this.selected = this.current;
        this.keys.clear();
      } else if (this.mode === 'map') {
        this.mode = 'play';
      }
      return;
    }
    if (this.mode === 'shop') {
      if ('12345'.includes(key)) this.buy(Number(key));
      return;
    }
    if (key === 'e') this.interact();
    if (key === 'f') this.dock();
    if (key === 'enter' && this.mode === 'map') this.jump();
  }

  damage(n) {
    if (this.ship.invulnerable > 0) return;
    this.ship.hull = Math.max(0, this.ship.hull - n);
    this.ship.invulnerable = 1.5;
    this.audio.play('alarm');
    this.notify('Hull impact! Brake and clear the hazard.');
  }

  update(dt) {
    this.toastTime = Math.max(0, this.toastTime - dt);
    if (this.relicReveal) {
      this.relicReveal.timer -= dt;
      if (this.relicReveal.timer <= 0) this.relicReveal = null;
    }
    if (this.frozen) return;
    if (this.mode === 'title') {
      this.time += dt;
      return;
    }
    if (this.mode !== 'play') return;
    this.time += dt;
    this.elapsed += dt;
    const s = this.ship;
    fly(s, this.keys, dt);
    if (s.thrust) {
      this.audio.hum(this.time);
      if (this.rng() < 0.65) {
        this.particles.push({
          x: s.x - Math.cos(s.angle) * 20,
          y: s.y - Math.sin(s.angle) * 20,
          vx: -Math.cos(s.angle) * 30 + (this.rng() - 0.5) * 15,
          vy: -Math.sin(s.angle) * 30,
          life: 0.8,
        });
      }
    }
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter(p => p.life > 0).slice(-100);
    const sys = this.systems[this.current];
    for (const r of sys.rocks) {
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      if (r.x < -200) r.x = 2600;
      if (r.y < -300) r.y = 1500;
      if (r.y > 1500) r.y = -300;
      if (distance(r, s) < r.r + 14) {
        this.damage(12);
        s.vx *= -0.6;
        s.vy *= -0.6;
      }
    }
    for (const p of sys.planets) {
      const d = distance(p, s);
      if (d < p.r + 22) {
        const a = Math.atan2(s.y - p.y, s.x - p.x);
        s.x = p.x + Math.cos(a) * (p.r + 23);
        s.y = p.y + Math.sin(a) * (p.r + 23);
        s.vx *= -0.3;
        s.vy *= -0.3;
        this.damage(5);
      }
    }
    if (this.scan) {
      const target = this.scan.target || this.scan.planet || this.scan.wonder;
      if (!this.inRange(target)) {
        this.scan = null;
        this.notify('Scan lost. Stay within scanner range.');
      } else {
        this.scan.progress += dt / (2.5 - this.ship.scanner * 0.45);
        if (this.scan.progress >= 1) {
          if (this.scan.kind === 'wonder') {
            const w = this.scan.wonder;
            w.scanned = true;
            w.detected = true;
            this.scan = null;
            this.addLog('RELIC / SIGNAL LOCKED', `${w.name}: ${w.subtitle}. Press E to claim.`);
            this.notify(`Relic resolved: ${w.name}. Press [E] to claim.`);
            this.audio.play('discover');
          } else {
            const p = this.scan.planet;
            p.scanned = true;
            this.scan = null;
            this.addLog(
              'SCAN / SIGNAL RESOLVED',
              `${p.name}: ${p.trait}. Press E to collect a surface survey.`
            );
            const revealed = this.detectNearby(this.current, 2);
            for (const rw of revealed) {
              const host = this.systems[rw.systemId].name;
              this.addLog('RELIC PING / ' + host.toUpperCase(), `Deep scan located ${rw.name}.`);
              this.notify(`Deep scan detected relic in ${host}: ${rw.name}`);
            }
            this.audio.play('discover');
          }
        }
      }
    }
    const f = this.flare;
    f.timer -= dt;
    if (f.timer <= 0) {
      if (f.phase === 'idle') {
        f.phase = 'warning';
        f.timer = 5;
        f.y = s.y;
        this.audio.play('alarm');
      } else if (f.phase === 'warning') {
        f.phase = 'active';
        f.timer = 3;
      } else {
        f.phase = 'idle';
        f.timer = 30;
      }
    }
    if (f.phase === 'active' && Math.abs(s.y - f.y) < 70) this.damage(22);
    if (s.hull <= 0 || s.fuel <= 0) {
      this.mode = 'dead';
      this.scan = null;
      this.keys.clear();
      this.audio.play('alarm');
    }
  }
}
globalThis.AstralModules.Game = Game;
}
