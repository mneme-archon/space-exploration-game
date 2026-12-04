{
const {Game,Renderer,UI,bindInput,stage}=globalThis.AstralModules;
const params=new URLSearchParams(location.search),seed=Number(params.get('seed')??7);
const game=new Game(Number.isFinite(seed)?seed:7),renderer=new Renderer(document.getElementById('space'),game.seed),ui=new UI(game);
stage(game,params.get('shot'));bindInput(game,renderer,ui);ui.update();
// Read-only use of this telemetry is convenient in browser regression tests.
window.astral=game;
let last=performance.now(),hud=0;
function frame(now){const dt=Math.min(.04,(now-last)/1000);last=now;game.update(dt);renderer.draw(game);hud+=dt;if(hud>.1){ui.update();hud=0;}requestAnimationFrame(frame);}requestAnimationFrame(frame);
}
