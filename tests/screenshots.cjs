const {chromium}=require('playwright-core');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
 const errors=[],requests=[],failed=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('request',r=>requests.push(r.url()));
 page.on('requestfailed',r=>failed.push(r.url()));
 page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});
 for(const [shot,name] of [['play','1-play'],['map','2-map'],['start','3-start'],['end','4-end']]){
  await page.goto('http://localhost:8080/?seed=7&shot='+shot);
  await page.waitForFunction(()=>window.astral?.frozen);
  await page.waitForTimeout(200);
  let quality=82,buffer;
  do{buffer=await page.screenshot({type:'jpeg',quality});quality-=6;}while(buffer.length>262144&&quality>=40);
  assert.ok(buffer.length<=262144);
  await page.waitForTimeout(120);
  assert.deepEqual(await page.screenshot({type:'jpeg',quality:quality+6}),buffer,'Staged frame must not animate');
  fs.writeFileSync('screenshots/'+name+'.jpg',buffer);
  if(shot==='play'||shot==='start'){
   const preview=await page.evaluate(async data=>{
    const img=new Image();img.src=data;await img.decode();const canvas=document.createElement('canvas');canvas.width=768;canvas.height=480;canvas.getContext('2d').drawImage(img,0,0,768,480);return canvas.toDataURL('image/jpeg',.9).split(',')[1];
   },'data:image/jpeg;base64,'+buffer.toString('base64'));
   fs.writeFileSync('/tmp/astral-'+shot+'-768.jpg',Buffer.from(preview,'base64'));
  }
 }
 const nonLocal=requests.filter(u=>!u.startsWith('http://localhost:8080/'));
 assert.deepEqual(errors,[]);assert.deepEqual(nonLocal,[]);assert.deepEqual(failed,[]);
 console.log(JSON.stringify({errors,nonLocal,failed,deterministicFrames:true}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
