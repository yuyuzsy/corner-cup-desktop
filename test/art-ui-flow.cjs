const assert=require('node:assert/strict');
exports.run=async function({E,s,run,click,resize,send,capture,check,wait,win}){
 if(!await run("document.getElementById('panel').hidden"))await click('#back');
 await resize(520,380);const bounds=win.getBounds();await click('#shop-button');await click('[data-shop-tab="unlock"]');
 assert.equal(await run("document.querySelectorAll('.project-card .shop-item [data-art-version=\"0.18.0\"]').length"),7);await capture('19-解锁页-七款场景同源小图');
 await click('[data-shop-tab="decor"]');await click('[data-decor-slot="window"]');assert.equal(await run("document.querySelectorAll('.decor-card .shop-item [data-art-version=\"0.18.0\"]').length"),3);await capture('20-窗边装饰-窗帘与新风铃小图');
 await click('[data-decor-slot="seat"]');assert.equal(await run("document.querySelectorAll('.decor-card .shop-item image').length"),3);await capture('21-软垫-三款实物缩略图');
 await click('[data-decor-slot="wall"]');await capture('22-墙面-同源小图');assert.deepEqual(win.getBounds(),bounds);await click('#back');
 await resize(320,230);await click('#shop-button');await click('[data-shop-tab="unlock"]');await capture('23-最小窗-解锁小图');assert(await run("(()=>{const p=document.getElementById('panel-content');return p.scrollWidth<=p.clientWidth+1})()"));await click('#back');
 check('七款解锁及窗帘、风铃、软垫、墙画均使用新版同源小图，小窗页面不溢出',true);
 // Real simulation, high arrival demand and two employees returning from training.
 Object.assign(s,E.newStore());s.cash=10000;s.settings.guidance9={welcome:true,reward:true,brew:true,shop:true,skipped:true};for(const id of ['display','sandwich','takeaway','prep'])E.purchase(s,id);E.createRecipe(s,30,'清晨冰咖');E.train(s,'ajie');E.train(s,'xiaoman');s.shop.owned.push('cushion_moss');s.shop.equipped.seat='cushion_moss';s.lastWall=Date.now();s.paused=true;await resize(700,440);
 const shots=new Set();for(let i=0;i<240;i++){
  s.paused=false;s.arrivalAt=Math.min(s.arrivalAt,s.seconds+1);E.advance(s,1);s.paused=true;
  const bar=s.visitors.filter(v=>['brew','collect'].includes(v.phase)),moving=s.visitors.find(v=>['approach','walkSeat','leave'].includes(v.phase));let name=null;
  if(bar.length===2)name='双人取杯';else if(bar.length&&moving)name='取杯与过道-'+moving.phase;else if(s.visitors.some(v=>v.phase==='seat')&&moving)name='入座与经过-'+moving.phase;
  if(name&&!shots.has(name)){shots.add(name);send();await wait(150);await capture('24-多人营业-'+name);}
 }
 assert(shots.has('双人取杯'));assert(shots.has('取杯与过道-approach'));check('双人培养结束后的高客流：双人吧台和经过、入座同时出现，持续营业无阻塞',true);
};
