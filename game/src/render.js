{
  const { random, station, distance } = globalThis.AstralModules;
  const TAU = Math.PI * 2;

  class Renderer {
    constructor(canvas, seed) {
      this.canvas = canvas;
      canvas.width = 1280;
      canvas.height = 800;
      this.c = canvas.getContext('2d');
      const rng = random(seed + 920);
      // Increased star density (1100 stars)
      this.stars = Array.from({ length: 1100 }, () => ({
        x: rng() * 1600,
        y: rng() * 1200,
        r: 0.3 + rng() * 1.6,
        a: 0.1 + rng() * 0.8,
        depth: 0.05 + rng() * 0.5,
        col: rng() < 0.15 ? (rng() < 0.5 ? '#b5e8ff' : '#ffd5b5') : '#ffffff'
      }));

      this.bg = document.createElement('canvas');
      this.bg.width = 1280;
      this.bg.height = 800;
      const c = this.bg.getContext('2d');
      c.fillStyle = '#050c14'; // Darker base
      c.fillRect(0, 0, 1280, 800);

      // Signature Copper/Teal Nebula Direction
      for (const [x, y, r, col] of [
        [300, 200, 700, '#114a52'], // Deep Teal
        [1000, 600, 800, '#4a2b1a'], // Burnt Copper
        [1200, 100, 600, '#1a414a'],
        [100, 700, 500, '#523a11'],
      ]) {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, col + '66');
        g.addColorStop(0.5, col + '22');
        g.addColorStop(1, col + '00');
        c.fillStyle = g;
        c.fillRect(0, 0, 1280, 800);
      }
      
      // Nebula cloud bands
      for (let i = 0; i < 60; i++) {
        const x = rng() * 1400, y = rng() * 900, r = 60 + rng() * 200;
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        const teal = rng() < 0.5;
        g.addColorStop(0, teal ? '#8ccfc308' : '#cf9d8c06');
        g.addColorStop(1, '#00000000');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(x, y, r * (1 + rng()), r * (0.5 + rng() * 0.5), rng() * TAU, 0, TAU);
        c.fill();
      }
    }

    text(text, x, y, size = 11, color = '#8aadb8', align = 'left', bold = false) {
      const c = this.c;
      c.fillStyle = color;
      c.font = `${bold ? 'bold ' : ''}${size}px 'Trebuchet MS', monospace`;
      c.textAlign = align;
      c.fillText(text, x, y);
      c.textAlign = 'left';
    }

    line(x1, y1, x2, y2, color = '#62859244', width = 1) {
      const c = this.c;
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }

    circle(x, y, r, color, stroke = false, width = 1) {
      const c = this.c;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      if (stroke) {
        c.strokeStyle = color;
        c.lineWidth = width;
        c.stroke();
      } else {
        c.fillStyle = color;
        c.fill();
      }
    }

    camera(g) {
      return { x: g.ship.x - 430, y: g.ship.y - 435 };
    }

    background(cam, time) {
      const c = this.c;
      c.drawImage(this.bg, 0, 0);
      for (const s of this.stars) {
        const x = ((s.x - cam.x * s.depth) % 1280 + 1280) % 1280,
              y = ((s.y - cam.y * s.depth) % 800 + 800) % 800;
        const opacity = s.a * (0.7 + 0.3 * Math.sin(time * 0.5 + s.x));
        this.circle(x, y, s.r, s.col.startsWith('#') ? s.col + Math.floor(opacity * 255).toString(16).padStart(2,'0') : s.col);
        if (s.r > 1.7) {
          this.line(x - 5, y, x + 5, y, '#ffffff22');
          this.line(x, y - 5, x, y + 5, '#ffffff22');
        }
      }
    }

    rings(x, y, r, front, color = '#eed2a7') {
      const c = this.c;
      c.save();
      c.translate(x, y);
      c.rotate(-0.32);
      for (let i = 0; i < 28; i++) {
        c.beginPath();
        c.ellipse(0, 0, r * (1.35 + i * 0.02), r * (0.35 + i * 0.005), 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
        c.strokeStyle = i % 5 === 0 ? color + '88' : i % 3 === 0 ? '#b9c7b444' : '#6e877c33';
        c.lineWidth = r * 0.02;
        c.stroke();
      }
      c.restore();
    }

    planet(p, x, y) {
      const c = this.c, r = p.r;
      if (x + r * 2.5 < 0 || x - r * 2.5 > 1280 || y + r * 2.5 < 88 || y - r * 2.5 > 800) return;

      // Atmosphere glow
      const halo = c.createRadialGradient(x, y, r * 0.9, x, y, r * 1.8);
      halo.addColorStop(0, p.glow + '44');
      halo.addColorStop(0.6, p.glow + '11');
      halo.addColorStop(1, p.glow + '00');
      c.fillStyle = halo;
      c.fillRect(x - r * 2, y - r * 2, 4 * r, 4 * r);

      const ringed = p.rings;
      if (ringed) this.rings(x, y, r, false, p.glow);

      c.save();
      this.circle(x, y, r, '#fff');
      c.clip();
      
      // Base surface
      const base = c.createLinearGradient(x - r, y - r, x + r, y + r);
      base.addColorStop(0, p.color);
      base.addColorStop(1, p.dark);
      c.fillStyle = base;
      c.fillRect(x - r, y - r, r * 2, r * 2);

      const rng = random(p.seed);
      // Detailed surface features
      if (p.type === 0) { // Pelagic
        for (let j = 0; j < 20; j++) {
          const px = x + (rng() - 0.5) * r * 1.8, py = y + (rng() - 0.5) * r * 1.8;
          c.fillStyle = j % 4 === 0 ? '#1b6a6988' : '#bdd28b66';
          this.circle(px, py, rng() * r * 0.4);
        }
      } else if (p.type === 1 || p.type === 4) { // Dune / Gas
        for (let i = 0; i < 40; i++) {
          const py = y - r + i * r / 20;
          c.strokeStyle = i % 4 === 0 ? p.glow + '33' : '#66445244';
          c.lineWidth = r * (0.02 + rng() * 0.08);
          c.beginPath();
          c.moveTo(x - r, py);
          c.bezierCurveTo(x - r * 0.3, py - r * 0.1, x + r * 0.2, py + r * 0.1, x + r, py + rng() * 4);
          c.stroke();
        }
      } else if (p.type === 2) { // Glacial
        for (let j = 0; j < 30; j++) {
          const px = x + (rng() - 0.5) * r * 2, py = y + (rng() - 0.5) * r * 2;
          this.circle(px, py, rng() * r * 0.3, '#d8f5ff44');
        }
        this.circle(x - r * 0.2, y - r * 0.7, r * 0.5, '#ffffff33');
      } else if (p.type === 3) { // Volcanic
        c.fillStyle = '#4e2935';
        c.fillRect(x - r, y - r, r * 2, r * 2);
        for (let j = 0; j < 40; j++) {
          const px = x + (rng() - 0.5) * r * 2, py = y + (rng() - 0.5) * r * 2;
          c.fillStyle = rng() < 0.3 ? '#ffbc59aa' : '#fa663a77';
          this.circle(px, py, 2 + rng() * 8);
        }
      }

      // Terminator shadow
      const shade = c.createRadialGradient(x - r * 0.5, y - r * 0.5, r * 0.1, x + r * 0.3, y + r * 0.3, r * 1.6);
      shade.addColorStop(0, '#ffffff22');
      shade.addColorStop(0.4, '#00000000');
      shade.addColorStop(0.85, '#020918cc');
      shade.addColorStop(1, '#010612f0');
      c.fillStyle = shade;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.restore();

      // Rim light
      const rim = c.createRadialGradient(x, y, r * 0.95, x, y, r);
      rim.addColorStop(0, '#00000000');
      rim.addColorStop(1, p.glow + '66');
      c.fillStyle = rim;
      this.circle(x, y, r);

      this.circle(x, y, r, p.color + '44', true);
      if (ringed) this.rings(x, y, r, true, p.glow);
    }

    relic(w, x, y, time) {
      const c = this.c;
      const r = w.r;
      const pulse = 1 + 0.05 * Math.sin(time * 3);
      c.save();
      c.translate(x, y);
      
      // Halo
      const g = c.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2.5);
      g.addColorStop(0, '#e7bf8a44');
      g.addColorStop(1, '#e7bf8a00');
      c.fillStyle = g;
      c.fillRect(-r * 3, -r * 3, r * 6, r * 6);

      c.rotate(time * 0.4);
      c.strokeStyle = '#e7bf8a';
      c.lineWidth = 2;
      
      if (w.kind === 'monolith') {
        c.fillStyle = '#1a1a1a';
        c.beginPath();
        c.moveTo(0, -r * pulse);
        c.lineTo(r * 0.6, r * pulse);
        c.lineTo(-r * 0.6, r * pulse);
        c.closePath();
        c.fill();
        c.stroke();
      } else if (w.kind === 'ark') {
        c.fillStyle = '#d8f5ff44';
        c.beginPath();
        c.ellipse(0, 0, r * pulse, r * 0.5 * pulse, 0, 0, TAU);
        c.fill();
        c.stroke();
        this.line(-r, 0, r, 0, '#e7bf8a88');
      } else if (w.kind === 'moon') {
        this.circle(0, 0, r * 0.4 * pulse, '#e7bf8a');
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(0, 0, r * pulse, 0.5, TAU - 0.5);
        c.stroke();
      } else if (w.kind === 'astrolabe') {
        for (let i = 0; i < 3; i++) {
          c.rotate(time * 0.2);
          this.circle(0, 0, r * (0.4 + i * 0.3) * pulse, '#e7bf8a66', true, 1.5);
        }
      } else if (w.kind === 'beacon') {
        for (let i = 0; i < 3; i++) {
          c.rotate(TAU / 3);
          this.line(0, 0, 0, -r * pulse, '#e7bf8a', 3);
        }
        this.circle(0, 0, r * 0.3, '#ffffff');
      } else if (w.kind === 'prism') {
        c.rotate(time * 0.5);
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * TAU;
          const px = Math.cos(a) * r * pulse, py = Math.sin(a) * r * pulse;
          i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
        }
        c.closePath();
        c.stroke();
        this.line(-r, -r, r, r, '#e7bf8a44');
      }
      
      c.restore();
      if (w.detected) {
        this.text(w.claimed ? 'CLAIMED' : 'RELIC SIGNAL', x, y - r - 25, 9, '#e7bf8a', 'center', true);
        this.text(w.name.toUpperCase(), x, y - r - 10, 11, '#ffffff', 'center', true);
      }
    }

    ship(s, x, y, time, scale = 2.4) {
      const c = this.c;
      c.save();
      c.translate(x, y);
      c.rotate(s.angle);
      c.scale(scale, scale);
      
      const glow = c.createRadialGradient(-21, 0, 1, -21, 0, s.thrust ? 45 : 25);
      glow.addColorStop(0, '#b5fff2cc');
      glow.addColorStop(0.3, '#55e8da77');
      glow.addColorStop(1, '#55e8da00');
      c.fillStyle = glow;
      c.fillRect(-75, -45, 100, 90);

      if (s.thrust) {
        const flame = c.createLinearGradient(-12, 0, -68, 0);
        flame.addColorStop(0, '#fff8d5');
        flame.addColorStop(0.2, '#a6f8de');
        flame.addColorStop(1, '#4acdc900');
        c.fillStyle = flame;
        c.beginPath();
        c.moveTo(-12, -6);
        c.lineTo(-65 - Math.sin(time * 35) * 6, 0);
        c.lineTo(-12, 6);
        c.fill();
        for (let i = 0; i < 14; i++) {
          const t = (i / 14 + time * 0.4) % 1;
          this.circle(-25 - t * 75, Math.sin(i * 19) * t * 10, 1.2 * (1 - t), `rgba(161,250,224, ${(1 - t) * 0.8})`);
        }
      }
      
      c.fillStyle = '#0a222e';
      c.strokeStyle = '#a5ccc8';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(8, 0);
      c.lineTo(-22, 20);
      c.lineTo(-14, 4);
      c.lineTo(-14, -4);
      c.lineTo(-22, -20);
      c.closePath();
      c.fill();
      c.stroke();
      
      const hull = c.createLinearGradient(0, -9, 0, 9);
      hull.addColorStop(0, '#eff4d9');
      hull.addColorStop(0.5, s.invulnerable > 0 ? '#ffc18b' : '#9dc6c3');
      hull.addColorStop(1, '#416e80');
      c.fillStyle = hull;
      c.beginPath();
      c.moveTo(30, 0);
      c.lineTo(4, 9);
      c.lineTo(-19, 7);
      c.lineTo(-12, 0);
      c.lineTo(-19, -7);
      c.lineTo(4, -9);
      c.closePath();
      c.fill();
      c.stroke();
      
      c.fillStyle = '#13364b';
      c.beginPath();
      c.moveTo(18, 0);
      c.lineTo(2, 5);
      c.lineTo(-3, 0);
      c.lineTo(2, -5);
      c.closePath();
      c.fill();
      this.line(2, -3, 14, -1, '#9be9dc');
      this.line(-13, -11, -10, -11, '#f6b981');
      this.line(-13, 11, -10, 11, '#9ff7df');
      this.circle(-16, 0, 2.6, '#d2fff0');
      c.restore();
    }

    station(x, y, time) {
      const c = this.c;
      this.circle(x, y, 68, '#94dbce33', true, 1.5);
      c.save();
      c.translate(x, y);
      c.rotate(time * 0.08);
      c.strokeStyle = '#81b2b8';
      c.lineWidth = 8;
      c.beginPath();
      c.arc(0, 0, 38, 0, TAU);
      c.stroke();
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        c.fillStyle = '#0a1d29';
        c.strokeStyle = '#7194a5';
        c.lineWidth = 1;
        c.fillRect(22, -14, 52, 28);
        c.strokeRect(22, -14, 52, 28);
        for (let j = 0; j < 5; j++) this.line(30 + j * 10, -12, 30 + j * 10, 12, '#6fa1b066');
      }
      c.restore();
      this.circle(x, y, 15, '#c8deda');
      this.circle(x, y, 8, '#23475b');
      this.circle(x, y, 4, '#b0efda');
      this.text('MERIDIAN STATION', x, y + 95, 12, '#c2ded9', 'center', true);
      this.text('REFUEL / REPAIR / OUTFIT', x, y + 112, 9, '#8fb3bb', 'center');
    }

    draw(g) {
      const c = this.c, cam = this.camera(g), time = g.time;
      this.background(cam, time);

      if (g.mode === 'map') {
        this.map(g);
        return;
      }
      if (g.mode === 'title') {
        const p = g.systems.flatMap(s => s.planets).find(p => p.type === 4);
        this.planet({ ...p, r: 210, rings: true, glow: '#f3dec3' }, 960, 380);
        this.ship({ ...g.ship, thrust: true, angle: -0.32 }, 720, 580, time, 3.5);
        this.text('SV–07 / LUMEN WREN', 760, 665, 13, '#aed5cb', 'left', true);
        return;
      }

      const system = g.systems[g.current];
      c.save();
      c.beginPath();
      c.rect(0, 88, 1280, 712);
      c.clip();

      for (const rock of system.rocks) {
        const x = rock.x - cam.x, y = rock.y - cam.y;
        if (x < -50 || x > 1330 || y < 40 || y > 850) continue;
        c.save();
        c.translate(x, y);
        c.rotate(rock.phase + time * 0.12);
        const rng = random(Math.floor(rock.r * 100));
        c.fillStyle = '#3a4244';
        c.strokeStyle = '#959a88';
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * TAU, rad = rock.r * (0.75 + rng() * 0.35);
          i === 0 ? c.moveTo(Math.cos(a) * rad, Math.sin(a) * rad) : c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        c.closePath();
        c.fill();
        c.stroke();
        this.circle(-3, -2, rock.r * 0.25, '#1e282b');
        c.restore();
      }

      for (const p of system.planets) {
        const x = p.x - cam.x, y = p.y - cam.y;
        this.planet(p, x, y);
        this.text(p.name.toUpperCase(), x, y - p.r - 38, 13, '#ffffff', 'center', true);
        this.text(
          p.surveyed ? 'SURVEY COMPLETE' : p.scanned ? p.trait.toUpperCase() : 'UNIDENTIFIED WORLD',
          x, y - p.r - 20, 10, p.surveyed ? '#baf5ce' : '#b0c6c7', 'center'
        );
      }

      const w = system.wonder;
      if (w) this.relic(w, w.x - cam.x, w.y - cam.y, time);

      if (g.current === 0) this.station(station.x - cam.x, station.y - cam.y, time);

      if (g.scan) {
        const target = g.scan.target;
        const x = target.x - cam.x, y = target.y - cam.y;
        c.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          this.circle(x, y, target.r + 20 + ((g.scan.progress * 80 + i * 30) % 100), g.scan.kind === 'wonder' ? '#e7bf8a66' : '#b5ffe466', true);
        }
        c.save();
        c.setLineDash([6, 10]);
        this.line(g.ship.x - cam.x + 55, g.ship.y - cam.y - 20, x, y, g.scan.kind === 'wonder' ? '#e7bf8a99' : '#b5ffe499', 1.5);
        c.restore();
        this.text(`RESOLVING ${g.scan.kind === 'wonder' ? 'RELIC' : 'SPECTRAL'} LINK / ${Math.floor(g.scan.progress * 100)}%`, 640, 560, 14, g.scan.kind === 'wonder' ? '#e7bf8a' : '#c1ffe7', 'center', true);
      }

      if (g.relicReveal) {
        const w = g.relicReveal.wonder;
        this.text(`✧ ${w.name.toUpperCase()} CLAIMED ✧`, 640, 400, 32, '#e7bf8a', 'center', true);
        this.text(g.relicReveal.bonusLabel, 640, 435, 14, '#ffffff', 'center', true);
      }

      for (const p of g.particles) this.circle(p.x - cam.x, p.y - cam.y, p.life * 4, `rgba(138,224,205, ${p.life * 0.8})`);

      const s = g.ship;
      this.ship(s, s.x - cam.x, s.y - cam.y, time);
      if (s.nav) {
        const x = s.nav.x - cam.x, y = s.nav.y - cam.y;
        this.circle(x, y, 12, '#b1e8d766', true, 2);
        this.line(x - 18, y, x + 18, y, '#b1e8d744');
        this.line(x, y - 18, x, y + 18, '#b1e8d744');
      }
      this.text('SV–07 / LUMEN WREN', s.x - cam.x, s.y - cam.y + 85, 11, '#b6ded7', 'center', true);

      if (g.flare.phase !== 'idle') {
        const y = g.flare.y - cam.y;
        c.fillStyle = g.flare.phase === 'warning' ? '#e9904422' : '#ffbb5555';
        c.fillRect(0, y - 75, 1280, 150);
        this.line(0, y - 75, 1280, y - 75, '#ffbd88', 2);
        this.line(0, y + 75, 1280, y + 75, '#ffbd88', 2);
        this.text(g.flare.phase === 'warning' ? 'SOLAR SHEAR INCOMING — LEAVE THE AMBER CORRIDOR' : 'SOLAR SHEAR / HIGH ENERGY', 640, 240, 16, '#f8bc82', 'center', true);
      }
      c.restore();
    }

    map(g) {
      const c = this.c;
      c.fillStyle = '#040a12f5';
      c.fillRect(0, 88, 1280, 712);
      for (let x = 30; x < 1250; x += 60) this.line(x, 88, x, 800, '#547a8b12');
      for (let y = 88; y < 800; y += 60) this.line(0, y, 1280, y, '#547a8b12');
      
      for (const s of g.systems) {
        for (const id of s.lanes) {
          const o = g.systems[id];
          this.line(s.x, s.y + 30, o.x, o.y + 30, (s.visited && o.visited) ? '#9acbb466' : '#51738a22', 1.5);
        }
      }

      for (const s of g.systems) {
        const x = s.x, y = s.y + 30, current = s.id === g.current, selected = s.id === g.selected;
        if (selected) {
          const pulse = 1 + 0.1 * Math.sin(g.time * 4);
          this.circle(x, y, 28 * pulse, '#b2e8d21a');
          this.circle(x, y, 28 * pulse, '#b2e8d244', true);
        }
        if (current) {
          this.circle(x, y, 19, '#b2e8d299', true, 2);
          this.circle(x, y, 24, '#b2e8d222', true);
        }
        
        const col = s.charted ? '#afe3c7' : s.visited ? '#d9b889' : '#6e91ae';
        this.circle(x, y, s.id === 0 ? 9 : 6, col);
        this.circle(x, y, 12, col + '44', true);
        
        if (s.wonder && s.wonder.detected) {
          this.text('✧', x, y - 16, 14, s.wonder.claimed ? '#afe3c7' : '#e7bf8a', 'center', true);
        }

        this.text(s.name.toUpperCase(), x + 20, y - 8, 11, current ? '#ffffff' : '#a5bac7', 'left', true);
        this.text(current ? 'YOU ARE HERE' : s.charted ? 'CHARTED' : s.visited ? 'VISITED' : 'UNKNOWN', x + 20, y + 6, 8, s.charted ? '#83bfa4' : '#7895a6');
      }
      this.text('SECTOR 07', 50, 720, 52, '#355a61', 'left', true);
      this.text(`THE VELORA EXPANSE / ${g.systems.length} SYSTEMS / ${g.wonders.filter(w=>w.detected).length} RELIC SIGNALS`, 52, 748, 12, '#97bfc3', 'left', true);
    }
  }

  globalThis.AstralModules.Renderer = Renderer;
}
