// Deterministic editorial compositions. Input unfreezes the normal game loop.
{
function stage(g,shot){
 if(!['play','map','end','start'].includes(shot))return;
 g.frozen=true;g.time=12;if(shot==='start')return;
 g.current=2;
 for(let i=0;i<5;i++){const s=g.systems[i];s.visited=true;s.charted=true;s.planets[0].scanned=true;s.planets[0].surveyed=true;}
 const worlds=g.systems[2].planets,p=worlds[0];
 // Rings are a visual feature, not a change to the world's generated signature.
 Object.assign(p,{r:152,rings:true,scanned:false,surveyed:false});g.systems[2].charted=false;
 if(worlds[1])Object.assign(worlds[1],{x:p.x-530,y:p.y+210,r:70});
 if(worlds[2])Object.assign(worlds[2],{x:p.x+530,y:p.y+220,r:49});
 Object.assign(g.ship,{x:p.x-310,y:p.y+75,vx:38,vy:-9,angle:-.22,thrust:true,fuel:73,hull:92,credits:1280,data:340,engine:1,scanner:1});
 const cam={x:g.ship.x-430,y:g.ship.y-435};
 for(let i=0;i<6;i++)Object.assign(g.systems[2].rocks[i],{x:cam.x+[130,275,865,925,560,80][i],y:cam.y+[310,285,610,560,620,450][i],r:12+i*2});
 g.scan={planet:p,progress:.64};g.elapsed=465;g.log=[];
 g.addLog('NAVIGATION / MERIDIAN','Home beacon stored. Chart 8, then return.');
 g.addLog('DISCOVERY / ORISON','Surface survey archived. Data recovered.');
 g.addLog('JUMP / THALE','Lumen Wren arrived. 12 fuel consumed.');
 g.addLog('SCAN / '+p.name.toUpperCase(),'Spectral link active. Resolving echoes.');
 g.mode=shot==='map'?'map':shot==='end'?'won':'play';g.selected=7;
 if(shot==='end'){for(let i=0;i<8;i++){g.systems[i].charted=true;g.systems[i].planets[0].scanned=true;g.systems[i].planets[0].surveyed=true;}g.scan=null;g.score=9240;g.best=Math.max(g.best,9240);g.current=0;}
}
globalThis.AstralModules.stage=stage;
}
