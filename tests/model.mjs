// Headless state-machine tests. Browser controls are verified separately.
import assert from 'node:assert/strict';
import '../game/src/config.js';
import '../game/src/random.js';
import '../game/src/world.js';
import '../game/src/ship.js';
import '../game/src/audio.js';
import '../game/src/game.js';
const {Game,sector}=globalThis.AstralModules;
assert.deepEqual(sector(7),sector(7));
assert.notDeepEqual(sector(7),sector(8));
for(let seed=0;seed<100;seed++)for(const s of sector(seed)){
 assert.ok(s.planets.length>=1&&s.planets.length<=4);
 assert.ok(s.lanes.length>=3);
 assert.equal(new Set(s.planets.map(p=>p.name)).size,s.planets.length);
}
const g=new Game(7);g.start();g.interact();assert.ok(g.scan);
for(let i=0;i<70;i++)g.update(.04);
assert.equal(g.nearest().scanned,true);g.interact();assert.equal(g.charted,1);
const credits=g.ship.credits,data=g.ship.data;g.interact();assert.equal(g.ship.credits,credits);assert.equal(g.ship.data,data);
g.ship.x=245;g.ship.y=420;g.dock();assert.equal(g.mode,'shop');g.ship.fuel=20;g.buy(1);assert.equal(g.ship.fuel,80);g.ship.credits=10000;for(let i=0;i<5;i++)g.buy(3);assert.equal(g.ship.engine,3);
g.mode='play';g.damage(12);assert.equal(g.ship.hull,88);g.damage(12);assert.equal(g.ship.hull,88);
g.ship.invulnerable=0;g.flare={phase:'idle',timer:0,y:0};g.update(.01);assert.equal(g.flare.phase,'warning');g.flare.timer=0;g.update(.01);assert.equal(g.flare.phase,'active');assert.equal(g.ship.hull,66);
g.ship.y+=200;g.ship.invulnerable=0;g.update(.01);assert.equal(g.ship.hull,66);
g.ship.hull=0;g.update(.01);assert.equal(g.mode,'dead');g.start();g.ship.fuel=0;g.update(.01);assert.equal(g.mode,'dead');
g.start();g.systems[0].rocks[0]={x:g.ship.x,y:g.ship.y,r:20,vx:0,vy:0};g.update(.01);assert.equal(g.ship.hull,88);
for(let i=0;i<100;i++)g.addLog('TEST',String(i));assert.equal(g.log.length,4);
g.start();for(let i=0;i<1000;i++){g.keys.add('d');g.update(.04);}assert.ok(g.particles.length<=100);
console.log('PASS: seeded generation (100 sectors), scan/survey idempotency, purchases, upgrade cap, collision cooldown, flare telegraph/damage/dodge, hull/fuel defeat, asteroid damage, bounded logs/particles.');
