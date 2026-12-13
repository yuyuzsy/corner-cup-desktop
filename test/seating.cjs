const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
exports.run=async ({app,win,getState,send,root,profile,E})=>{
 const out=path.resolve(root,'../../outputs/v0.18.1-checks/座位');
 const s=getState(),wait=ms=>new Promise(r=>setTimeout(r,ms));
 const {place}=require('../window-layout.cjs');
 const run=code=>win.webContents.executeJavaScript(code);
 const old=profile.endsWith('base')?'原版':'';
 fs.mkdirSync(out,{recursive:true});
 async function snap(name,w=403,h=292){
  place(win,{...win.getBounds(),width:w,height:h});send();await wait(300);
  const a=JSON.parse(await run("document.getElementById('scene').dataset.guests"));
  const pic=await win.webContents.capturePage(undefined,{stayHidden:true});
  fs.writeFileSync(path.join(out,old+name+'.png'),pic.toPNG());
  if(name==='满座'||name==='吧台')console.log(name,a.map(p=>[p.id,p.x,p.y,p.height]));
  return a;
 }
 try{
  Object.assign(s,E.validateSave(JSON.parse(fs.readFileSync(path.join(profile,'模拟.json'),'utf8'))));
  s.lastWall=Date.now();s.paused=true;s.settings.camera='full';s.settings.onboarding.hidden=true;
  s.focus.phase='idle';s.focus.deadline=null;s.seconds=109;s.fraction=0;s.collection.practice={};s.collection.pending={};
  s.visitors=[];s.settings.daylight='清晨';s.settings.weather='snow';
  send();await wait(680);await run('document.fonts.ready');
  if(profile.endsWith('tones')){await require('./tones.cjs')(out,s,run,profile.endsWith('oldtones'));assert.deepEqual(win.qaErrors,[]);app.quit();return}
  if(profile.endsWith('detail')){
   await require('./table-detail.cjs')(out,s,run,profile.endsWith('prior-detail'));assert.deepEqual(win.qaErrors,[]);app.quit();return;
  }
  if(profile.endsWith('closeup')){await require('./table-closeup.cjs')(out,s,run);assert.deepEqual(win.qaErrors,[]);app.quit();return}
  if(profile.endsWith('clip')){await require('./seat-preview.cjs')(out,s,run);assert.deepEqual(win.qaErrors,[]);app.quit();return}
  await snap('空店',820,570);
  const person=(guest,phase='seat',employee='ajie',age=4)=>({guest,employee,phase,phaseStart:109-age,duration:12,recipe:'latte',snack:null});
  const all=()=>['lin','chen','yu'].map(x=>person(x));
  s.visitors=all();
  await snap('满座',820,570);await snap('小窗满座');
  if(!old){
   s.visitors.forEach(v=>v.snack='cake');await snap('点心',820,570);
   s.collection.pending=structuredClone(JSON.parse(fs.readFileSync(path.join(profile,'模拟.json'),'utf8')).collection.pending);
   for(const p of Object.values(s.collection.pending))p.latest.takeaway=false;
   await snap('回礼');s.collection.pending={};
  }
  s.visitors=[person('lin','brew'),person('chen','brew','xiaoman')];
  await snap('吧台',820,570);await snap('小窗吧台');
  s.visitors=[person('lin'),person('chen','brew','xiaoman'),person('yu')];
  await snap('小窗营业');await snap('最小窗',320,230);
  if(!old){
   s.visitors=[person('lin'),person('chen','brew','xiaoman'),person('yu')];
   s.paused=false;s.lastWall=Date.now();await snap('现场');await snap('现场大图',820,570);
   s.visitors=all();s.visitors.forEach(v=>v.phaseStart=s.seconds-4);await snap('营业满座');
   s.paused=true;s.seconds=109;s.fraction=0;
   const {motionPlan}=await import('../actor-motion.mjs');
   const v=person('lin','walkSeat');
   v.phaseStart=109-motionPlan(v).total+.45;
   s.visitors=[v,person('chen'),person('yu')];await snap('落座前');
   s.visitors=all();s.visitors[0].phaseStart=108.35;await snap('落座中');
   for(const id of ['style_mint','style_berry','style_night']){
    s.shop.equipped.style=id;s.shop.parts={};s.visitors=all();await snap(id);
   }
  }
  assert.deepEqual(win.qaErrors,[]);console.log('PASS');app.quit();
 }catch(e){console.error(e,win.qaErrors);app.exit(1)}
};
