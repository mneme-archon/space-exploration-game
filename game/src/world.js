{
const {random,names,types}=globalThis.AstralModules;
function sector(seed){const rng=random(seed);return names.map((name,i)=>{const angle=i*2.39996;const r=110+Math.sqrt(i)*75;const s={id:i,name,x:i?460+Math.cos(angle)*r:460,y:i?380+Math.sin(angle)*r*.72:380,visited:i===0,charted:false,planets:[],rocks:[],lanes:[]};const count=i===0?3:1+Math.floor(rng()*4);for(let j=0;j<count;j++){const type=(i+j)%5; s.planets.push({x:610+j*530+(rng()-.5)*80,y:390+(j%2? -190:0)+(rng()-.5)*50,r:74+rng()*38,type,seed:Math.floor(rng()*1e8),scanned:false,surveyed:false,...types[type],name:`${name}-${j+1}`});}for(let j=0;j<18;j++)s.rocks.push({x:900+rng()*1450,y:100+rng()*1000,r:9+rng()*20,vx:-10-rng()*18,vy:(rng()-.5)*18,phase:rng()*6.28});return s;}).map((s,i,all)=>{s.lanes=all.filter(o=>o!==s).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y)).slice(0,3).map(o=>o.id);if(i>0&&!s.lanes.includes(i-1))s.lanes.push(i-1);if(i<11&&!s.lanes.includes(i+1))s.lanes.push(i+1);return s;});}
const station={x:245,y:420,r:46};
Object.assign(globalThis.AstralModules,{sector,station});
}
