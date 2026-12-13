const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.run=async function({app,win,E,getState,send,save,root}){
 const out=path.resolve(root,'../../outputs/v0.18.0-checks/像素小店');fs.mkdirSync(out,{recursive:true});
 const s=getState(),run=code=>win.webContents.executeJavaScript(code),wait=ms=>new Promise(r=>setTimeout(r,ms)),checks=[];
 let fixed;
 async function capture(name){await wait(180);fs.writeFileSync(path.join(out,name+'.png'),(await win.webContents.capturePage(undefined,{stayHidden:true})).toPNG());}
 async function click(selector){
  await run(`document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({block:'nearest'})`);await wait(30);
  const p=await run(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing ${selector}');const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {x:r.x+r.width/2,y:r.y+r.height/2,hit:hit===e||e.contains(hit),disabled:e.disabled}})()`);
  assert(p.hit&&!p.disabled,'按钮必须能真实点击 '+selector);for(const type of ['mouseDown','mouseUp'])win.webContents.sendInputEvent({type,x:Math.round(p.x),y:Math.round(p.y),button:'left',clickCount:1});await wait(130);assert.deepEqual(win.getBounds(),fixed,'操作不改窗口');
 }
 async function key(keyCode){for(const type of ['keyDown','keyUp'])win.webContents.sendInputEvent({type,keyCode});await wait(80);assert.deepEqual(win.getBounds(),fixed);}
 async function resized(w,h){win.setBounds({...win.getBounds(),width:w,height:h});fixed=win.getBounds();send();await wait(180);}
 const check=text=>checks.push(text);

 try{
  Object.assign(s,require('../window-layout.cjs').upgradePreferences(E.newStore()));
  E.advance(s,17);s.paused=true;s.settings.camera='full';
  await resized(403,292);await wait(700);win.webContents.focus();await run('document.fonts.ready');
  await click('#brew-button');await click('#milk');await key('Home');await click('#taste');await click('#save-recipe');
  assert(s.visitors[0].ownerCup);assert(await run("!!document.querySelector('.first-cup')"));
  await wait(600);await capture('首杯');await click('#panel-actions [data-panel=staff]');await click('[data-train=ajie][data-target=drink]');await click('#back');
  s.paused=false;E.advance(s,10);s.paused=true;assert.equal(s.lastReceipt.recipe,s.activeRecipe);
  check('林阿姨收到首杯，确认后能直接带教');
  s.settings.onboarding.hidden=true;s.visitors=[];s.collection.pending={};s.employees.ajie.training=null;s.cash=30000;s.arrivalAt=1500;
  s.seconds=109;s.lastWall=Date.now();s.paused=false;send();await wait(400);await capture('开店');
  await click('[data-pet=cat]');assert.equal(await run("document.getElementById('scene').dataset.cat"),'pet');await capture('毛栗');
  await click('#settings-button');await click('[data-sky=weather][data-value=rain]');await click('[data-sky=daylight][data-value=灯下]');assert.equal(s.settings.weather,'rain');assert.equal(s.settings.daylight,'灯下');
  await capture('设置');await click('#back');await capture('夜雨');
  await click('#settings-button');await click('[data-sky=weather][data-value=snow]');await click('#back');assert.equal(s.settings.weather,'snow');
  await capture('雪夜初见');save();await win.webContents.reload();await wait(850);assert.equal(await run("document.getElementById('scene').dataset.sky"),'灯下雪');
  await click('#staff-button');assert.equal(await run("document.querySelectorAll('svg[data-face]').length"),2);await capture('伙伴像素头像');await click('#back');
  await click('#notebook-button');await click('[data-notebook=guests]');assert.equal(await run("document.querySelectorAll('svg[data-face]').length"),3);await capture('熟客像素头像');await click('#back');
  check('手动选雪天、重载后仍然下雪、伙伴熟客头像均使用场景帧');
  check('点击猫、切换天气光线、尺寸不变');
  for(const id of ['display','sandwich','prep','takeaway','cake'])E.purchase(s,id);
  for(const id of ['curtain_green','poster_sunset','garland_star','rug_berry'])E.purchase(s,id,'decor');
  s.visitors=[{key:'one',guest:'lin',phase:'seat',phaseStart:s.seconds-5,recipe:s.activeRecipe,snack:'cake',employee:'ajie'}];
  for(const [w,h] of [[760,500],[403,292],[320,230]]){
   await resized(w,h);
   for(const [stage,weather] of [['清晨','clear'],['午后','clear'],['黄昏','clear'],['灯下','rain']]){
    s.settings.daylight=stage;s.settings.weather=weather;send();await wait(160);
    assert.equal(await run("document.getElementById('scene').dataset.sky"),stage+(weather==='rain'?'雨':'晴'));
    await capture(w+'-'+stage);
   }
   await click('#settings-button');await click('[data-sky=weather][data-value=snow]');await click('#back');
   for(const stage of ['清晨','午后','黄昏','灯下']){
    s.settings.daylight=stage;send();await wait(160);
    assert.equal(await run("document.getElementById('scene').dataset.sky"),stage+'雪');
    await capture(w+'-雪-'+stage);
   }
   await click('[data-pet=cat]');await click('#settings-button');await click('[data-sky=weather][data-value=auto]');await click('[data-sky=daylight][data-value=auto]');await click('#back');
   check(w+' 宽度换景、摸猫、恢复自动');
  }
  const snapshot=path.resolve(root,'../../outputs/save-backup-before-v0.17.0/小店存档.json');
  if(fs.existsSync(snapshot)){
   Object.assign(s,E.validateSave(JSON.parse(fs.readFileSync(snapshot,'utf8'))));s.lastWall=Date.now();
   await resized(403,292);await wait(2700);
   for(const [stage,weather] of [['午后','clear'],['黄昏','clear'],['灯下','rain']]){
    s.settings.daylight=stage;s.settings.weather=weather;send();await wait(250);await capture('原装修-'+stage);
   }
   s.settings.weather='snow';
   for(const stage of ['清晨','午后','黄昏','灯下']){
    s.settings.daylight=stage;send();await wait(350);await capture('原装修-雪-'+stage);
   }
   check('旧档副本保留装修和菜单，按原窗口检查三个时段');
  }
  assert.deepEqual(win.qaErrors,[]);check('无渲染异常');save();
  fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:true,checks},null,2));console.log(checks);app.quit();
 }catch(error){fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:false,error:error.stack,checks,errors:win.qaErrors},null,2));await capture('失败现场');console.error(error);app.exit(1);}
};
