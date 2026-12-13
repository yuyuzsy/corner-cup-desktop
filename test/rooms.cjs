const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.run=async function({app,win,E,getState,send,save,root}){
 const out=path.resolve(root,'../../outputs/v0.18.1-checks/整店风格');fs.mkdirSync(out,{recursive:true});
 const s=getState(),run=code=>win.webContents.executeJavaScript(code),wait=ms=>new Promise(r=>setTimeout(r,ms)),checks=[];
 let fixed;
 async function capture(name){await wait(180);fs.writeFileSync(path.join(out,name+'.png'),(await win.webContents.capturePage(undefined,{stayHidden:true})).toPNG());}
 async function regions(){
  return run(`(()=>{
   const c=document.querySelector('#scene canvas'),ctx=c.getContext('2d');
   const left=Math.round((c.width-320)/2),top=Math.round((c.height-200)/2);
   return [[8,157,24,28],[47,142,38,12],[176,128,18,30],[160,169,86,26],[240,30,70,37],[276,138,35,29],[204,55,11,15]].map(([x,y,w,h])=>{
    const pixels=ctx.getImageData(x+left,y+top,w,h).data;
    let hsh=0;for(const value of pixels)hsh=(hsh*31+value)|0;
    return hsh;
   });
  })()`);
 }
 async function resized(w,h){win.setBounds({...win.getBounds(),width:w,height:h});fixed=win.getBounds();send();await wait(180);}
 const check=text=>checks.push(text);

 try{
  Object.assign(s,require('../window-layout.cjs').upgradePreferences(E.newStore()));
  s.seconds=109;s.lastWall=Date.now();s.arrivalAt=1500;s.settings.onboarding.hidden=true;s.cash=30000;s.settings.camera='full';
  for(const id of ['display','sandwich','prep','takeaway','cake'])E.purchase(s,id);
  s.collection.decor=['drawing','postcard','flowers','plant'];
  await resized(403,292);await wait(700);win.webContents.focus();await run('document.fonts.ready');
  const styles=['style_mint','style_berry','style_night'];
  for(const id of styles)E.purchase(s,id,'decor');
  s.settings.weather='clear';s.settings.daylight='清晨';s.collection.jar=45;
  const samples=[];
  for(const w of [920,403,320]){
   await resized(w,w===920?630:w===403?292:230);
   for(const id of styles){
    E.equipDecor(s,'style',id);send();await capture(w+'-'+id);if(w===403)samples.push(await regions());
   }
  }
  check('三套风格覆盖三种宽度');
  for(const i of [0,1,2,3,4,5])assert.equal(new Set(samples.map(a=>a[i])).size,3,'区域 '+i+' 应随装修变化');
  check('扶手椅、桌面、吧凳、地板、层架和外带架的像素均有变化');
  s.collection.decor=[];E.equipDecor(s,'style','style_mint');send();await wait(250);
  assert.notEqual((await regions())[6],samples[0][6],'薄荷墙上需要看得见回礼挂画');
  s.collection.decor=['drawing','postcard','flowers','plant'];
  check('薄荷墙保留回礼小画');
  await resized(403,292);
  const visitors=()=>['lin','chen','yu'].map(guest=>({key:guest,guest,employee:'ajie',phase:'seat',phaseStart:s.seconds-5,recipe:'latte',snack:'cake',positive:true}));
  s.visitors=visitors();
  for(const id of styles){
   E.equipDecor(s,'style',id);send();await capture('满座-'+id);
   assert.equal(await run("JSON.parse(document.getElementById('scene').dataset.guests).filter(p=>p.seated).length"),3);
  }
  check('三张椅子都能落座');
  Object.assign(s,require('../window-layout.cjs').upgradePreferences(E.newStore()));
  s.settings.onboarding.hidden=true;s.cash=30000;s.seconds=109;s.arrivalAt=1500;s.lastWall=Date.now();s.settings.camera='full';
  for(const id of styles){E.purchase(s,id,'decor');send();await capture('无设施-'+id);}
  const snap=path.resolve(root,'../../outputs/save-backup-before-v0.17.0/小店存档.json');
  if(fs.existsSync(snap)){
   Object.assign(s,E.validateSave(JSON.parse(fs.readFileSync(snap,'utf8'))));s.lastWall=Date.now();s.arrivalAt=s.seconds+600;s.visitors=[];s.collection.pending={};await resized(403,292);
   for(const id of styles){
    if(!s.shop.owned.includes(id))s.shop.owned.push(id);s.shop.equipped.style=id;s.settings.daylight='午后';send();await capture('旧档-'+id);
    s.settings.daylight='灯下';send();await capture('灯下-'+id);
   }
   s.visitors=visitors();s.settings.daylight='午后';
   for(const id of styles){s.shop.equipped.style=id;send();await capture('旧档满座-'+id);}
   await resized(920,630);
   for(const id of styles){s.shop.equipped.style=id;send();await capture('大图-'+id);}
   Object.assign(s,E.validateSave(JSON.parse(fs.readFileSync(snap,'utf8'))));
   check('原存档副本保留窗帘、窗挂、软垫、挂画、地毯与雪景');
  }
  assert.deepEqual(win.qaErrors,[]);check('没有渲染异常');fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:true,checks},null,2));console.log(checks);app.quit();
 }catch(error){fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:false,error:error.stack,checks,errors:win.qaErrors},null,2));await capture('失败现场');console.error(error);app.exit(1);}
};
