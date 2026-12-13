const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.run=async function({app,win,E,getState,send,save,root}){
 const out=path.resolve(root,'../../outputs/v0.18.0-checks/新菜单与装修');fs.mkdirSync(out,{recursive:true});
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
  Object.assign(s,require('../window-layout.cjs').upgradePreferences(E.newStore()));s.cash=30000;s.paused=true;s.seconds=100;s.settings.onboarding.hidden=true;
  for(const id of ['display','sandwich','prep','takeaway'])E.purchase(s,id);
  for(const id of ['curtain_gold','poster_sunset'])E.purchase(s,id,'decor');
  s.settings.camera='full';s.collection.jar=54;
  await resized(403,292);await wait(700);win.webContents.focus();await run('document.fonts.ready');
  await click('#shop-button');await capture('01-待解锁食谱');
  for(const id of ['croissant','roll','cake']){await click('[data-buy='+id+']');assert.equal(s.shop.snack,id);}
  check('三份新食谱实际解锁并自动陈列');
  await click('[data-shop-tab=decor]');await click('[data-decor-slot=rug]');await capture('02-地毯');
  await click('[data-preview=rug_berry]');await capture('03-花毯试摆');assert.equal(s.shop.equipped.rug,null);
  await click('[data-preview-confirm]');assert.equal(s.shop.equipped.rug,'rug_berry');
  await click('#shop-button');await click('[data-shop-tab=decor]');await click('[data-decor-slot=garland]');await capture('04-窗挂');await click('[data-preview=garland_fair]');await click('[data-preview-confirm]');assert.equal(s.shop.equipped.garland,'garland_fair');
  check('地毯和窗挂可分别试摆购买，保留窗帘');
  await click('#brew-button');await click('[data-flavor=mocha]');for(let i=0;i<3;i++)await click('#craft-action');await capture('05-调摩卡');
  await click('#taste');await capture('06-试饮');await click('#save-recipe');assert.equal(s.recipes.at(-1).flavor,'mocha');await click('#back');
  await click('#menu-button');await capture('07-今日搭配');await click('#back');
  check('摩卡试饮、命名、保存、黑板');
  for(const [w,h] of [[403,292],[320,230],[760,500]]){
   await resized(w,h);await click('[data-world-id=display]');
   for(const id of ['croissant','roll','cake']){
    await click('[data-snack='+id+']');assert.equal(s.shop.snack,id);
    assert(await run("document.getElementById('bakery-canvas').dataset.contentSnack==='"+id+"'"));
    assert(await run("(()=>{const p=document.getElementById('panel-content');return p.scrollWidth<=p.clientWidth+1})()"));await capture('08-'+w+'-'+id);
   }
   await click('[data-bakery-tab=prep]');await capture('09-'+w+'-备餐');
   await click('#back');await click('#brew-button');await click('[data-flavor=orange]');await capture('10-'+w+'-橙香');await click('#back');
   for(const [rug,garland,curtain] of [['berry','fair','gold'],['night','star','green'],['pine','fair','green']]){
    for(const id of ['rug_'+rug,'garland_'+garland,'curtain_'+curtain]){if(!s.shop.owned.includes(id))E.purchase(s,id,'decor');else E.equipDecor(s,id.split('_')[0]==='curtain'?'window':id.split('_')[0],id);}
    s.visitors=[{key:'one',guest:'lin',phase:'seat',phaseStart:s.seconds-5,recipe:s.activeRecipe,snack:'cake',employee:'ajie'}];
    s.paused=false;s.lastWall=Date.now();s.arrivalAt=s.seconds+60;send();await wait(1100);await capture('11-'+w+'-'+rug);s.paused=true;send();
   }
   check(w+' 小窗菜单和装修流程不改尺寸及位置');
  }
  assert.deepEqual(win.qaErrors,[]);check('无渲染异常');save();
  fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:true,checks},null,2));console.log(checks);app.quit();
 }catch(error){fs.writeFileSync(path.join(out,'结果.json'),JSON.stringify({ok:false,error:error.stack,checks,errors:win.qaErrors},null,2));await capture('失败现场');console.error(error);app.exit(1);}
};
