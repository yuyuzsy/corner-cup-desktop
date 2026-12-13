const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.run=async function({app,win,E,getState,send,save,root}){
 const out=path.resolve(root,'../../outputs/v0.18.0-checks/手作和风格');fs.mkdirSync(out,{recursive:true});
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
  s.seconds=109;s.lastWall=Date.now();s.paused=true;s.arrivalAt=1500;s.settings.onboarding.hidden=true;s.cash=30000;s.settings.camera='full';
  for(const id of ['display','sandwich','prep','takeaway','cake'])E.purchase(s,id);
  s.collection.decor=['drawing','postcard','flowers','plant'];
  await resized(403,292);await wait(700);win.webContents.focus();await run('document.fonts.ready');
  const styles=['style_mint','style_berry','style_night'];
  for(const id of styles){
   const cash=s.cash,before=s.shop.equipped.style;
   await click('#shop-button');await click('[data-shop-tab=decor]');await click('[data-decor-slot=style]');await capture('装饰');
   await click('[data-preview='+id+']');assert.equal(s.shop.equipped.style,before);await capture('试摆-'+id);
   await click('[data-preview-compare]');assert.equal(s.cash,cash);
   await click('[data-preview-compare]');await click('[data-preview-confirm]');assert.equal(s.shop.equipped.style,id);
  }
  check('三套风格可试摆、对比、确认后才换装');
  s.settings.weather='clear';s.settings.daylight='清晨';s.collection.jar=45;
  for(const w of [920,403,320]){
   await resized(w,w===920?630:w===403?292:230);
   for(const id of [null,...styles]){
    E.equipDecor(s,'style',id);s.paused=false;s.lastWall=Date.now();send();await wait(350);await capture(w+'-'+(id||'原木'));s.paused=true;
   }
  }
  await click('#shop-button');await click('[data-shop-tab=decor]');await click('[data-decor-slot=style]');await capture('小窗选风格');await click('[data-equip=original]');await click('#back');
  await click('#brew-button');await click('[data-flavor=orange]');await click('#craft-pad');await click('#craft-action');await click('#craft-pad');await capture('三瓣鲜橙');
  await click('#taste');await click('#save-recipe');assert.equal(s.recipes[0].milk,1);const cash=s.cash;
  await click('[data-brew-step=mix]');for(let i=0;i<3;i++)await click('#craft-action');await click('#taste');await capture('重复配方');
  assert(await run("!document.getElementById('recipe-name')"));await click('#back');assert.equal(s.cash,cash);
  await click('#brew-button');await click('[data-flavor=hazel]');await click('#craft-action');await wait(460);await capture('榛果烘焙');await click('#craft-action');await click('#taste');await click('#save-recipe');assert.equal(s.recipes.length,2);
  await click('[data-brew-step=mix]');await click('[data-flavor=mocha]');
  const pad=await run("(()=>{const b=document.getElementById('craft-pad').getBoundingClientRect();return [Math.round(b.x+b.width*.5),Math.round(b.y+b.height*.45)]})()");
  for(let i=0;i<=36;i++){
   const x=pad[0]+Math.round(20*Math.cos(i*.36)),y=pad[1]+Math.round(20*Math.sin(i*.36));
   win.webContents.sendInputEvent({type:i===0?'mouseDown':i===36?'mouseUp':'mouseMove',button:'left',clickCount:1,x,y});await wait(16);
  }
  await capture('手搅摩卡');assert(await run("!document.getElementById('taste').disabled"));
  await click('#taste');await click('#save-recipe');assert.equal(s.recipes.length,3);await click('#back');
  await click('#brew-button');await click('[data-flavor=orange]');for(let i=0;i<3;i++)await click('#craft-action');await click('#taste');
  const before=s.cash;await click('#save-recipe');assert.equal(s.activeRecipe,s.recipes[0].id);assert.equal(s.cash,before);assert.equal(s.recipes.length,3);await click('#back');
  check('真实点击榨橙、烘烤停火、拖动搅拌，重复不扣款且能换回原配方');
  const snap=path.resolve(root,'../../outputs/save-backup-before-v0.17.0/小店存档.json');
  if(fs.existsSync(snap)){
   Object.assign(s,E.validateSave(JSON.parse(fs.readFileSync(snap,'utf8'))));s.lastWall=Date.now();await resized(403,292);
   await click('#menu-button');await capture('整理后黑板');await click('#back');
   for(const id of [null,...styles]){s.shop.equipped.style=id;send();await wait(350);await capture('旧档-'+(id||'原木'));}
   s.shop.equipped.style=null;
  }
  assert.deepEqual(win.qaErrors,[]);check('没有渲染异常');fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:true,checks},null,2));console.log(checks);app.quit();
 }catch(error){fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:false,error:error.stack,checks,errors:win.qaErrors},null,2));await capture('失败现场');console.error(error);app.exit(1);}
};
