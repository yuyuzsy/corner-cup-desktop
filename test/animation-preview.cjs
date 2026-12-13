const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.run=async function({app,win,E,getState,send,root}){
 const out=path.resolve(root,'../../outputs/v0.18.0-checks/动作');fs.mkdirSync(out,{recursive:true});
 const s=getState(),wait=ms=>new Promise(r=>setTimeout(r,ms)),run=code=>win.webContents.executeJavaScript(code);
 Object.assign(s,E.newStore());s.cash=10000;s.paused=true;s.seconds=120;s.fraction=0;s.settings.guidance9={welcome:true,reward:true,brew:true,shop:true,skipped:true};
 for(const id of ['display','sandwich','takeaway','prep'])E.purchase(s,id);s.shop.owned.push('cushion_moss');s.shop.equipped.seat='cushion_moss';send();await wait(1000);
 const metrics=await run("JSON.parse(document.getElementById('scene').dataset.actorMetrics)");
 for(const [id,m]of Object.entries(metrics)){
  assert.deepEqual(m.transitionPoses,['quarter','front','bend','lower']);
  assert.equal(m.walkingHeight,m.standingHeight);assert(Math.max(...m.walkingHeadTops)-Math.min(...m.walkingHeadTops)<=2);
  assert(Math.abs(m.seatedHeadWidth-m.transitionHeadWidths.front)<=2,id+' 屈膝时保持头部大小');assert(m.seatedHeight>=48&&m.seatedHeight<=56,id+' 坐姿只靠屈膝收腿，不整体缩小');
 }
 const strip=await run(`(async()=>{
  await document.fonts.ready;const {buildActors}=await import('./actor-art.mjs');
  const load=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});
  const [people,seated,walk,transitions,linTransitions]=await Promise.all(['assets/people-pixel.png','assets/customers-seated-v010.png','assets/customers-profile-v0111.png','assets/customers-transitions-v0112.png','assets/lin-transitions-v0113.png'].map(load));
  const a=buildActors({people,seated,walk,transitions,linTransitions}),c=document.createElement('canvas');c.width=1344;c.height=684;const g=c.getContext('2d');g.scale(3,3);g.imageSmoothingEnabled=false;g.fillStyle='#f6e2bd';g.fillRect(0,0,448,228);g.font='10px Pixel10';
  ['lin','chen','yu'].forEach((id,r)=>{const b=a.guests[id];[[b.stand,true],[b.quarter,true],[b.front,false],[b.quarter,false],[b.stand,false],[b.bend,false],[b.lower,false],[b.seat,false]].forEach(([im,flip],k)=>{g.fillStyle='#805b3b';g.fillRect(k*56+4,r*76+65,48,1);g.save();g.translate(k*56+28,r*76+65);if(flip)g.scale(-1,1);g.drawImage(im,-Math.round(im.width/2),-im.height);g.restore();g.fillText(['左侧','左斜','正面','右斜','右侧','屈膝','落座','坐稳'][k],k*56+10,r*76+75);});});
  return c.toDataURL('image/png');})()`);
 fs.writeFileSync(path.join(out,'01-转身与屈膝姿态.png'),Buffer.from(strip.split(',')[1],'base64'));
 async function capture(name,w=403,h=292){win.setBounds({...win.getBounds(),width:w,height:h});send();await wait(150);const im=await win.webContents.capturePage(undefined,{stayHidden:true});const bytes=im.toPNG();assert(bytes.length>100,'截图不能是空图');fs.writeFileSync(path.join(out,name+'.png'),bytes);}
 const {motionPlan,SIT_SECONDS,RISE_SECONDS}=await import('../actor-motion.mjs'),{route,duration}=await import('../motion.mjs');
 for(const guest of ['lin','chen','yu']){
  const v={key:guest,guest,employee:'ajie',phase:'seat',phaseStart:120,recipe:'latte',snack:'cookie',positive:true,takeaway:false};s.visitors=[v];
  for(const q of [0,.2,.35,.53,.74,1]){s.seconds=120+q*SIT_SECONDS;await capture('02-'+guest+'-落座-'+q);}
  v.phase='leave';for(const q of [0,.3,.6,.85,1.1]){s.seconds=120+q*RISE_SECONDS;await capture('03-'+guest+'-起身-'+q);}
  v.takeaway=true;const turn=motionPlan(v).parts.find(p=>p.kind==='turn');
  for(const q of [0,.25,.5,.75,1]){s.seconds=120+turn.start+turn.seconds*q;await capture('04-'+guest+'-转身-'+q);}
 }
 if(process.argv.includes('--qa-clip')){
  win.setBounds({...win.getBounds(),width:403,height:292});send();await wait(200);
  const video=await run(`(async()=>{
   const {updateScene}=await import('./scene.mjs'),{motionPlan}=await import('../actor-motion.mjs'),{duration,route}=await import('../motion.mjs');
   const s=${JSON.stringify(s)};s.paused=true;s.fraction=0;const actual=document.querySelector('#scene canvas');
   const c=document.createElement('canvas');c.width=960;c.height=648;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
   const stream=c.captureStream(25),chunks=[],rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1800000}),done=new Promise(resolve=>rec.onstop=resolve);rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.start();
   for(const guest of ['lin','chen','yu'])for(const kind of ['转身','落座','起身'])for(let frame=0;frame<55;frame++){
    const t=frame/25,v={key:guest,guest,employee:'ajie',phase:kind==='落座'?'seat':'leave',phaseStart:100,recipe:'latte',snack:'cookie',positive:true,takeaway:kind==='转身'};
    if(kind==='转身'){const turn=motionPlan(v).parts.find(p=>p.kind==='turn');s.seconds=100+turn.start-.35+t;}
    else if(kind==='落座'){s.seconds=100-.35+t;if(t<.35){v.phase='walkSeat';v.phaseStart=100-duration(route(v));}}
    else{s.seconds=100+t;}
    s.visitors=[v];updateScene(s,'full',true);g.fillStyle='#f6e2bd';g.fillRect(0,0,c.width,c.height);g.fillStyle='#684532';g.font='24px Pixel12';g.fillText('v0.18.0 · '+({lin:'林阿姨',chen:'程书安',yu:'余小雨'}[guest])+' · '+kind,18,30);g.drawImage(actual,0,48,c.width,600);await new Promise(r=>setTimeout(r,40));
   }
   rec.stop();await done;stream.getTracks().forEach(t=>t.stop());return await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});})()`);
  fs.writeFileSync(path.join(out,'05-小店转身落座起身.webm'),Buffer.from(video.split(',')[1],'base64'));send();
 }
 s.seconds=125;s.visitors=['lin','chen','yu'].map(guest=>({key:guest,guest,employee:'ajie',phase:'seat',phaseStart:120,recipe:'latte',snack:'cookie',positive:true}));
 await capture('06-最小窗-三位熟客坐稳',320,230);await capture('07-原小窗-三位熟客坐稳');
 assert.deepEqual(win.qaErrors,[]);assert(!await run("document.getElementById('scene').dataset.assetError"));
 fs.writeFileSync(path.join(out,'核对.json'),JSON.stringify({ok:true,metrics,errors:win.qaErrors},null,2));app.quit();
};
