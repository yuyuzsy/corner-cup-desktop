const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.run=async function({app,win,E,getState,send,root}){
 const s=getState(),out=path.resolve(root,'../../outputs/v0.18.0-checks/美术');fs.mkdirSync(out,{recursive:true});
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),run=code=>win.webContents.executeJavaScript(code),results=[];
 Object.assign(s,E.newStore());s.cash=10000;s.paused=true;s.seconds=120;s.settings.guidance9={welcome:true,reward:true,brew:true,shop:true,skipped:true};E.createRecipe(s,30,'清晨冰咖');s.visitors=[];send();await wait(800);await run('document.fonts.ready');
 async function capture(name,w=403,h=292){win.setBounds({...win.getBounds(),width:w,height:h});send();await wait(180);fs.writeFileSync(path.join(out,name+'.png'),(await win.webContents.capturePage(undefined,{stayHidden:true})).toPNG());}
 const sample=async box=>run(`(()=>{const scene=document.getElementById('scene'),v=JSON.parse(scene.dataset.view),c=scene.querySelector('canvas'),box=${JSON.stringify(box)};return Array.from(c.getContext('2d').getImageData(Math.round(box[0]-v.x),Math.round(box[1]-v.y),box[2],box[3]).data)})()`);
 const changed=(a,b)=>a.reduce((n,x,i)=>n+(i%4!==3&&x!==b[i]?1:0),0);
 const seats=[[40,152,24,10],[97,163,25,10],[8,178,38,12]];
 await capture('00-未购买-空店-320',320,230);await capture('00-未购买-空店-980',980,640);const before=await Promise.all(seats.map(sample));
 for(const id of ['display','sandwich','takeaway','prep'])E.purchase(s,id);E.selectService(s,'stay');E.selectSnack(s,'cookie');s.collection.jar=145;s.collection.decor=['flowers','plant','drawing','postcard'];
 const styles={暖阳:['curtain_gold','cushion_caramel','poster_sunset'],薄荷:['curtain_green','cushion_moss','poster_coffee'],熟客:['gift_window','gift_cushion','gift_wall']};
 const seated=()=>['lin','chen','yu'].map((guest,i)=>({key:'seat-'+guest,guest,employee:i%2?'xiaoman':'ajie',phase:'seat',phaseStart:s.seconds,recipe:s.activeRecipe,snack:'cookie',positive:true,actualMilk:1,takeaway:false}));
 for(const [name,ids] of Object.entries(styles)){
  for(const [i,id]of ids.entries()){if(id.startsWith('gift'))s.shop.owned.push(id);else E.purchase(s,id,'decor');s.shop.equipped[['window','seat','wall'][i]]=id;}
  s.visitors=[];s.collection.pending={};send();await wait(200);await capture('01-'+name+'-空店-980',980,640);const after=await Promise.all(seats.map(sample));const differences=after.map((x,i)=>changed(before[i],x));assert(differences.every(n=>n>0),'三把椅子都应出现真实像素变化');results.push({style:name,seatPixelChanges:differences});
  await capture('02-'+name+'-空店-320',320,230);s.visitors=seated();await capture('03-'+name+'-入座-403');await capture('03-'+name+'-入座-980',980,640);
 }
 s.collection.pending={};for(const [i,id]of ['lin','chen','yu'].entries())s.collection.pending[id]={guest:id,kinds:[['flowers','bookmark','postcard'][i]],count:[13,6,6][i],money:36,firstAt:s.seconds,latest:{kind:['flowers','bookmark','postcard'][i],guest:id,takeaway:false,recipe:s.activeRecipe,recipeName:'清晨冰咖'}};
 s.collection.practice={ajie:{employee:'ajie',name:'黄油曲奇',snack:'cookie'},xiaoman:{employee:'xiaoman',name:'清晨冰咖',milk:1}};
 for(const [name,time] of [['日间',120],['黄昏',540],['夜间',684]]){s.seconds=time;s.visitors=seated();await capture('04-回礼与练习-'+name+'-403');await capture('04-回礼与练习-'+name+'-320',320,230);}
 s.seconds=120;s.shop.service='takeaway';s.collection.pending.chen.latest.takeaway=true;s.collection.pending.yu.latest.takeaway=true;
 const motion=await import('../motion.mjs');for(const guest of ['lin','chen','yu'])for(const phase of ['enter','approach','leave']){const v={key:'walk',guest,employee:'xiaoman',phase,phaseStart:s.seconds,recipe:s.activeRecipe,snack:'sandwich',positive:true,actualMilk:1,takeaway:true};s.visitors=[v];const duration=motion.duration(motion.route(v));for(const frac of [.2,.65,.95]){v.phaseStart=s.seconds-duration*frac;await capture('05-取餐架-'+guest+'-'+phase+'-'+frac,700,440);}}
 // All six gift/practice/jar targets remain independently hittable in the tiny window.
 s.visitors=[];await capture('06-外带礼物与练习-320',320,230);const hit=await run(`['jar','gift-lin','gift-chen','gift-yu','practice-ajie','practice-xiaoman'].map(id=>{const b=document.querySelector('[data-world-id="'+id+'"]'),r=b.getBoundingClientRect();const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {id,hit:top?.closest('button')===b,top:top?.outerHTML.slice(0,350),rect:r.toJSON()}})`);assert(hit.every(x=>x.hit),JSON.stringify(hit));
 // Review the actual busy work surfaces, menu contents and all four jar levels.
 for(const snack of ['cookie','sandwich',null]){s.shop.snack=snack;s.collection.pending={};s.collection.practice={};s.seconds=120;s.visitors=['lin','chen'].map((guest,i)=>({key:'counter-'+guest,guest,employee:i?'xiaoman':'ajie',phase:'brew',phaseStart:s.seconds,recipe:s.activeRecipe,snack,positive:true,actualMilk:1,takeaway:true}));await capture('07-营业-'+(snack||'empty')+'-403');await capture('07-营业-'+(snack||'empty')+'-320',320,230);await capture('07-营业-'+(snack||'empty')+'-980',980,640);}
 s.visitors=[];for(const amount of [0,12,45,145]){s.collection.jar=amount;await capture('08-小费罐-'+amount+'-320',320,230);}
 assert.deepEqual(win.qaErrors,[]);assert(!await run("document.getElementById('scene').dataset.assetError"));fs.writeFileSync(path.join(out,'核对.json'),JSON.stringify({ok:true,styles:results,targets:hit,consoleErrors:win.qaErrors},null,2));app.quit();
};
