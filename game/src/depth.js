// Meridian commissions and outfitting. No timers or random draws: progress is
// derived from the generated sector, and rewards are settled once per contract.
{
  const { Game, UI } = globalThis.AstralModules;
  const equipment = [
    { key: 'engine', name: 'Vector drive', effect: s => `${100 + s.engine * 45} thrust · ${220 + s.engine * 65} top speed` },
    { key: 'scanner', name: 'Echo lens', effect: s => `${210 + s.scanner * 80}u reach · ${(2.5 - s.scanner * .45).toFixed(2)}s scan` },
    { key: 'cargo', name: 'Archive core', effect: s => `+${s.cargo * 35}cr · +${s.cargo * 15} data / survey` },
    { key: 'plating', name: 'Aegis plating', effect: s => `${s.plating * 15}% impact reduction` }
  ];

  function makeContracts(systems) {
    const ringHost = systems.find(s => s.id && s.planets.some(p => p.rings));
    const anomalyCount = systems.flatMap(s => s.planets).filter(p => p.trait === 'anomaly').length;
    const relicHost = systems.find(s => s.wonder);
    // The fixed type cycle guarantees anomaly worlds and a ringed giant, but
    // fallback targets also keep commissions valid if generation is extended.
    return [
      { id: 'rings', name: 'Rings of Silence', target: ringHost ? `Survey a ringed world · ${ringHost.name}` : 'Survey a world · Meridian', systemId: ringHost?.id ?? 0, rings: !!ringHost, goal: 1, credits: 180, data: 50, paid: false },
      { id: 'echoes', name: 'The Unquiet Atlas', target: 'Survey anomaly worlds', goal: Math.min(3, anomalyCount), credits: 240, data: 80, paid: false },
      { id: 'relic', name: 'Inheritance of Light', target: relicHost ? `Recover any ancient relic` : 'Chart a star system', goal: 1, credits: 200, data: 60, paid: false }
    ];
  }
  const reset = Game.prototype.reset;
  Game.prototype.reset = function () {
    reset.call(this);
    this.ship.plating = 0;
    this.contracts = makeContracts(this.systems);
  };
  Game.prototype.contractProgress = function (c) {
    let count = 0;
    if (c.id === 'rings') count = this.systems[c.systemId].planets.filter(p => p.surveyed && (!c.rings || p.rings)).length;
    if (c.id === 'echoes') count = this.systems.flatMap(s => s.planets).filter(p => p.surveyed && p.trait === 'anomaly').length;
    if (c.id === 'relic') count = this.wonders.length ? this.claimedWonders : this.charted;
    return Math.min(c.goal, count);
  };
  Game.prototype.settleContracts = function () {
    for (const c of this.contracts) {
      if (c.paid || this.contractProgress(c) < c.goal) continue;
      c.paid = true;
      this.ship.credits += c.credits;
      this.ship.data += c.data;
      this.addLog('CONTRACT / ' + c.name.toUpperCase(), `Archive accepted: +${c.credits}cr / +${c.data} data.`);
      this.notify(`Commission complete: ${c.name} · +${c.credits}cr / +${c.data} data`);
      // A short, distinct descending/ascending two-note archive seal.
      this.audio.tone(1046, .18, 'triangle', .06);
      this.audio.tone(1568, .5, 'sine', .05);
    }
  };
  for (const method of ['interact', 'claimWonder']) {
    const original = Game.prototype[method];
    Game.prototype[method] = function (...args) {
      original.apply(this, args);
      this.settleContracts();
    };
  }
  const buy = Game.prototype.buy;
  Game.prototype.buy = function (item) {
    // Services are station-only, including calls made outside keyboard input.
    if (this.mode !== 'shop' || !Number.isInteger(item) || item < 1 || item > 6) return;
    if (item !== 6) return buy.call(this, item);
    if (this.ship.plating >= 3) return this.notify('Aegis plating already at maximum level.');
    if (this.ship.credits < 120) return this.notify('Insufficient credits. Survey worlds to earn more.');
    this.ship.credits -= 120;
    this.ship.plating++;
    this.addLog('OUTFIT / AEGIS PLATING', `Level ${this.ship.plating}: ${this.ship.plating * 15}% less hull damage.`);
    this.audio.play('scan');
    this.notify('Aegis plating installed. Impact resistance increased.');
  };
  const damage = Game.prototype.damage;
  Game.prototype.damage = function (amount) {
    damage.call(this, amount * (1 - this.ship.plating * .15));
  };
  const action = Game.prototype.action;
  Game.prototype.action = function (key) {
    if (this.mode === 'shop' && key === '6') {
      this.audio.unlock();
      this.frozen = false;
      this.buy(6);
      return;
    }
    action.call(this, key);
  };

  function board(g, compact = false) {
    return `<div class="commission-heading">MERIDIAN COMMISSIONS <span>${g.contracts.filter(c => c.paid).length}/${g.contracts.length}</span></div>` +
      g.contracts.map(c => `<div class="commission ${c.paid ? 'sealed' : ''}"><b>${c.paid ? '✓' : '◇'} ${c.name} <span>${g.contractProgress(c)}/${c.goal}</span></b>${compact ? '' : `<small>${c.target}</small>`}<small class="payout">${c.paid ? 'PAID' : 'BOUNTY'} · ${c.credits}cr + ${c.data} data</small></div>`).join('');
  }
  function outfit(g) {
    return `<div class="commission-heading">SV–07 / OUTFITTING <span>MK ${equipment.reduce((n, e) => n + g.ship[e.key], 0)}</span></div>` +
      equipment.map(e => `<div class="equipment"><b>${e.name}</b><span>${'▰'.repeat(g.ship[e.key])}${'▱'.repeat(3 - g.ship[e.key])}</span><small>${e.effect(g.ship)}</small></div>`).join('');
  }
  const update = UI.prototype.update;
  UI.prototype.update = function () {
    update.call(this);
    const g = this.g;
    let panel = document.getElementById('expeditionDepth');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'expeditionDepth';
      document.getElementById('flight').append(panel);
    }
    panel.innerHTML = `<div class="commissions">${board(g)}</div><div class="outfitting">${outfit(g)}</div>`;
    // The base overlay is signature-cached. Append once, refresh values in place.
    const card = document.querySelector('#overlay .card');
    if (card && g.mode === 'shop') {
      card.classList.add('dock-card');
      let annex = card.querySelector('.dock-annex');
      if (!annex) {
        annex = document.createElement('div');
        annex.className = 'dock-annex';
        card.append(annex);
      }
      annex.innerHTML = `<div class="eyebrow">AUTOMATIC ARCHIVE PAYOUTS · NO RETURN REQUIRED</div>${board(g)}${outfit(g)}<button data-action="buy6">[6] AEGIS PLATING ${g.ship.plating}/3 · 120cr</button>`;
    }
    if (card && g.mode === 'won') {
      let manifest = card.querySelector('.archive-manifest');
      if (!manifest) {
        manifest = document.createElement('div');
        manifest.className = 'archive-manifest';
        card.append(manifest);
      }
      manifest.innerHTML = `${g.contracts.filter(c => c.paid).length}/${g.contracts.length} COMMISSIONS SEALED · ${equipment.reduce((n, e) => n + g.ship[e.key], 0)} OUTFIT LEVELS`;
    }
  };
  Object.assign(globalThis.AstralModules, { makeContracts, equipment });
}
