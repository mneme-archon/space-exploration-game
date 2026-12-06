{
const $ = id => document.getElementById(id);
class UI {
  constructor(g) {
    this.g = g;
    this.signature = '';
    $('mapButton').onclick = () => g.action('m');
    $('pause').onclick = () => g.action('p');
    $('mute').onclick = () => g.action('0');
    $('overlay').addEventListener('click', e => {
      const action = e.target.closest('button')?.dataset.action;
      if (!action) return;
      g.audio.unlock();
      g.frozen = false;
      if (action === 'start') g.start();
      else if (action === 'resume' || action === 'close') g.mode = 'play';
      else if (action === 'jump') g.jump();
      else if (action.startsWith('buy')) g.buy(Number(action.slice(3)));
      this.update();
    });
  }
  update() {
    const g = this.g, s = g.ship, sys = g.systems[g.current],
          worlds = g.systems.flatMap(s => s.planets),
          sites = worlds.filter(p => p.surveyed).length,
          anomalies = worlds.filter(p => p.trait === 'anomaly').length,
          relics = g.wonders,
          claimed = g.claimedWonders;
          
    const scale = `<b>${g.systems.length}</b> SYSTEMS <span>/</span> <b>${worlds.length}</b> WORLDS <span>/</span> <b>${sites}</b> SURVEYED <span>/</span> <b>${anomalies}</b> ANOMALIES <span>/</span> <b class="amber">${claimed} / ${relics.length}</b> RELICS`;
    $('scaleStrip').innerHTML = scale;
    $('mute').textContent = g.audio.muted ? 'SOUND OFF' : 'SOUND ON';
    
    $('resources').innerHTML = [
      ['FUEL', Math.ceil(s.fuel), '/ 100', s.fuel],
      ['HULL', Math.ceil(s.hull), '%', s.hull],
      ['CREDITS', s.credits.toLocaleString('en-US'), 'cr'],
      ['SURVEY DATA', s.data, 'pts']
    ].map(([label, n, unit, bar]) => `
      <div class="resource">
        <span>${label}</span>
        <strong>${n} <small>${unit}</small></strong>
        ${bar === undefined ? '' : `<div class="bar ${label === 'HULL' ? 'hull' : ''}"><i style="width:${bar}%"></i></div>`}
      </div>`).join('');
      
    $('flight').style.display = ['play', 'paused', 'shop', 'dead'].includes(g.mode) ? 'block' : 'none';
    $('systemName').textContent = sys.name;
    $('systemNumber').textContent = String(g.current + 1).padStart(2, '0');
    $('systemType').textContent = `${g.current === 0 ? 'HOME BEACON' : 'DEEP FIELD'} · ${sys.planets.length} WORLDS · ${sys.wonder && sys.wonder.detected ? 'RELIC DETECTED' : (sys.charted ? 'CHARTED' : 'AWAITING SURVEY')}`;
    
    $('chartProgress').innerHTML = Array.from({ length: 8 }, (_, i) => `<i class="${i < g.charted ? 'filled' : ''}"></i>`).join('') + `<span>${g.charted} / 8</span>`;
    
    // Dynamic checklist targeting a specific relic if detected
    const nextRelic = relics.find(w => w.detected && !w.claimed) || relics.find(w => !w.claimed);
    const relicLabel = nextRelic && nextRelic.detected ? `Claim the ${nextRelic.name}` : 'Claim an ancient relic';
    
    $('checklist').innerHTML = [
      ['Resolve a world signature', worlds.some(p => p.scanned)],
      [relicLabel, claimed > 0],
      ['Chart eight star systems', g.charted >= 8],
      ['Return & dock at Meridian', g.mode === 'won']
    ].map(([label, done]) => `<div class="task ${done ? 'done' : ''}"><span>${done ? '✓' : '○'}</span>${label}</div>`).join('');
    
    $('log').innerHTML = g.log.map(e => `<div class="entry"><b>${e.title}</b>${e.text}</div>`).join('');
    $('telemetry').textContent = `${Math.round(Math.hypot(s.vx, s.vy))} u/s · SEED ${g.seed} · ${Math.floor(g.elapsed / 60)}m ${Math.floor(g.elapsed % 60)}s`;
    
    const p = g.nearest();
    const w = g.nearestWonder();
    let context = '';
    
    if (g.scan) {
      const targetName = g.scan.kind === 'wonder' ? g.scan.wonder.name.toUpperCase() : g.scan.planet.name.toUpperCase();
      context = `<strong>SCANNING ${targetName}</strong>Resolving spectral link… ${Math.floor(g.scan.progress * 100)}%<div class="scanbar"><i style="width:${g.scan.progress * 100}%"></i></div>`;
    } else if (w && g.inRange(w)) {
      context = `<strong>${w.name} / RELIC SIGNAL</strong>${w.scanned ? '[E] CLAIM ANCIENT ARTIFACT · ' + w.rewardText : '[E] INITIATE SCAN · Position ship near signal'}`;
    } else if (p && g.inRange(p)) {
      context = `<strong>${p.name} / ${p.scanned ? p.trait : 'Unknown signature'}</strong>${p.surveyed ? 'SURVEY COMPLETE · Seek new signals in the atlas [M]' : p.scanned ? '[E] COLLECT SURFACE SURVEY · +' + p.reward + 'cr' : '[E] INITIATE SCAN · Hold position near world'}`;
    } else {
      context = '<strong>Follow the quiet signals.</strong>Click to navigate · Approach a world or relic and press [E]';
    }
    
    if (g.current === 0 && Math.hypot(s.x - 245, s.y - 420) < 165) {
      context += '<br><span class="amber">[F] DOCK AT MERIDIAN · Fuel, repairs & upgrades</span>';
    }
    $('context').innerHTML = context;
    $('toast').textContent = g.message;
    $('toast').className = g.toastTime > 0 ? 'visible' : '';
    
    const signature = [g.mode, g.selected, s.credits, s.engine, s.scanner, s.cargo, g.score, g.charted, sites, claimed].join('|');
    if (signature === this.signature) return;
    this.signature = signature;
    let html = '';
    
    if (g.mode === 'title') html = `
      <div class="title">
        <div class="rule"></div>
        <span class="eyebrow">A QUIET FRONTIER. AN UNWRITTEN ATLAS.</span>
        <h1>ASTRAL<br><em>SURVEY</em></h1>
        <p>Beyond the last beacon, every world is a question.<br>Chart eight star systems. Discover what waits<br>in the dark. Claim the lost relics of Velora.</p>
        <button class="primary" data-action="start">BEGIN EXPEDITION &nbsp; ↗</button>
        <div class="byline">WASD / ARROWS — FLY &nbsp; · &nbsp; E — SCAN & CLAIM<br>M — STAR ATLAS &nbsp; · &nbsp; F — DOCK &nbsp; · &nbsp; P — PAUSE<br>LOCAL BEST ${g.best.toLocaleString('en-US')} &nbsp; / &nbsp; SEED ${g.seed}</div>
      </div>
      <div class="title-tag">VELORA EXPANSE<br>EVERY SIGNAL IS A DESTINATION</div>`;
      
    if (g.mode === 'map') {
      const target = g.systems[g.selected], linked = sys.lanes.includes(target.id) || target.lanes.includes(sys.id);
      html = `
        <div class="map-heading">
          <span class="eyebrow">NAVIGATION / SECTOR 07</span>
          <h2>The Velora Expanse</h2>
          <span class="eyebrow">${g.charted} / 8 SYSTEMS CHARTED · ${claimed} RELICS CLAIMED</span>
        </div>
        <div class="map-info">
          <span class="eyebrow">SELECTED SIGNAL / ${String(target.id + 1).padStart(2, '0')}</span>
          <h3>${target.name}</h3>
          <p>${target.id === 0 ? 'Meridian Station · Home port' : target.planets.length + ' worlds · Surface signatures unknown'}
          <br>${target.wonder && target.wonder.detected ? `<span class="amber">✧ RELIC: ${target.wonder.name}</span>` : ''}
          <br>${target.charted ? '● Charted' : target.visited ? '◐ Visited' : '○ Unexplored'}<br><br>
          ${target.id === g.current ? 'Current location' : linked ? 'Jump lane available<br>Fuel required: ' + g.jumpCost(target.id) : 'No direct lane. Follow a connected route.'}</p>
          <button class="primary" data-action="jump">${target.id === g.current ? 'RETURN TO FLIGHT' : 'ENGAGE JUMP →'}</button>
          <button data-action="close">CLOSE ATLAS [M]</button>
          <p class="hint">Scan worlds to reveal relics in nearby systems.<br>Claiming relics provides critical ship upgrades.<br>Plan your jumps to conserve fuel.</p>
        </div>
        <div class="map-key"><span class="mint">● CHARTED</span> &nbsp; <span class="amber">● VISITED</span> &nbsp; ● UNKNOWN &nbsp; <span class="amber">✧ RELIC</span> &nbsp; · &nbsp; CLICK TO SELECT</div>`;
    }
    
    if (g.mode === 'shop') html = this.card('MERIDIAN STATION', 'Welcome home, surveyor.', `
      <p>Dock secure. Prepare for the next deep-field leg.<br>Credits available: <b>${s.credits}</b></p>
      <div class="shop">
        <button data-action="buy1">[1] +60 FUEL &nbsp; / &nbsp; 30cr</button>
        <button data-action="buy2">[2] FULL HULL REPAIR &nbsp; / &nbsp; 40cr</button>
        <button data-action="buy3">[3] ENGINE ${s.engine}/3 · THRUST &nbsp; / &nbsp; 120cr</button>
        <button data-action="buy4">[4] SCANNER ${s.scanner}/3 · RANGE &nbsp; / &nbsp; 120cr</button>
        <button data-action="buy5">[5] CARGO ${s.cargo}/3 · YIELD &nbsp; / &nbsp; 120cr</button>
      </div>
      <button class="primary" data-action="close">UNDOCK [ESC]</button>`);
      
    if (g.mode === 'paused') html = this.card('FLIGHT SUSPENDED', 'Between the stars.', `
      <p>Expedition paused. The Velora Expanse waits.<br><br>WASD / arrows: thrust · Space: brake<br>E: scan & claim · M: atlas · F: dock<br><br>Claiming relics provides permanent upgrades.<br>Chart 8 systems and return to Meridian to win.</p>
      <button class="primary" data-action="resume">RESUME [P]</button>
      <button data-action="start">NEW EXPEDITION [R]</button>`);
      
    if (g.mode === 'dead') html = this.card('EXPEDITION LOST', 'The silence returns.', `
      <p>${s.hull <= 0 ? 'The survey ship has lost hull integrity.' : 'Fuel exhausted. The ship is adrift.'}<br>
      ${g.charted} systems charted · ${claimed} relics claimed.<br>Seek ancient relics to reinforce your ship for the journey.</p>
      <button class="primary" data-action="start">TRY AGAIN [R]</button>`);
      
    if (g.mode === 'won') html = this.card('EXPEDITION COMPLETE / ATLAS ARCHIVED', 'The stars have names now.', `
      <p>Eight systems charted. ${claimed} ancient relics claimed.<br>Your survey has reached the Meridian archive.</p>
      <div class="score">${g.score.toLocaleString('en-US')}<small> POINTS</small></div>
      <p>CREDITS + DATA × 5 + RELIC BONUS + TIME BONUS<br>LOCAL BEST &nbsp; ${g.best.toLocaleString('en-US')}<br><br>Welcome home, Lumen Wren.</p>
      <button class="primary" data-action="start">ANOTHER EXPEDITION [R]</button>`);
      
    $('overlay').innerHTML = html;
  }
  card(label, title, body) {
    return `<div class="veil"><div class="card"><span class="eyebrow">${label}</span><h2>${title}</h2>${body}</div></div>`;
  }
}
globalThis.AstralModules.UI = UI;
}
