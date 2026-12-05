// Runtime HUD truth, seeded staging, and layout regression coverage.
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1280,height:800}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(const seed of [0,7,8,42,999])for(const shot of ['start','play','map','end']){
  await p.goto(`http://localhost:8080/?seed=${seed}&shot=${shot}`);
  await p.waitForFunction(()=>window.astral);
  const state=await p.evaluate(()=>{
   const g=astral,worlds=g.systems.flatMap(s=>s.planets);
   return {strip:[...document.querySelectorAll('#scaleStrip b')].map(e=>+e.textContent),actual:[g.systems.length,worlds.length,worlds.filter(p=>p.surveyed).length,worlds.filter(p=>p.trait==='anomaly').length],done:document.querySelectorAll('.task.done').length,charted:g.charted,sites:worlds.filter(p=>p.surveyed).length,scan:g.scan?.progress,frozen:g.frozen};
  });
  assert.deepEqual(state.strip,state.actual,`counts seed ${seed} / ${shot}`);
  assert.equal(state.frozen,true);
  assert.ok(state.sites>=state.charted,'Staged charting must be backed by surveys');
  if(shot==='end'){assert.equal(state.done,3);assert.equal(state.charted,8);}
  if(shot==='play'){assert.equal(state.scan,.64);assert.equal(state.done,1);}
 }
 // Verify the actual checklist progresses during ordinary keyboard play.
 await p.goto('http://localhost:8080/?seed=7');await p.waitForFunction(()=>window.astral);
 await p.keyboard.press('Enter');await p.keyboard.press('e');
 await p.waitForFunction(()=>astral.nearest().scanned);await p.waitForTimeout(150);
 assert.equal(await p.locator('.task.done').count(),1);
 await p.keyboard.press('e');await p.waitForTimeout(150);
 assert.equal(await p.locator('#scaleStrip b').nth(2).textContent(),'1');
 assert.deepEqual(errors,[]);
 console.log('PASS: runtime counts on 5 seeds × 4 shots, coherent staged survey progress, checklist and surveyed count update after real keyboard scan/survey; no JS errors.');
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
