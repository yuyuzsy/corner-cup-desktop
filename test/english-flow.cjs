const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
exports.run=async ({app,win,getState,send,save,root,E,profile,mini,command})=>{
 const out=path.resolve(root,'../../outputs/v0.18.1-checks/English');
 fs.mkdirSync(out,{recursive:true});
 const s=getState(),wait=ms=>new Promise(r=>setTimeout(r,ms)),run=code=>win.webContents.executeJavaScript(code);
 let fixed;
 async function resize(w,h){
  require('../window-layout.cjs').place(win,{...win.getBounds(),width:w,height:h});
  fixed=win.getBounds();send();await wait(340);
 }
 async function snap(name){
  await wait(260);
  const pic=await win.webContents.capturePage(undefined,{stayHidden:true});
  fs.writeFileSync(path.join(out,name+'.png'),pic.toPNG());
  assert.deepEqual(win.getBounds(),fixed);
  assert(await run("document.getElementById('panel').hidden || document.getElementById('panel-content').scrollWidth<=document.getElementById('panel-content').clientWidth+1"),name+' 横向越界');
 }
 async function click(sel){
  const q=JSON.stringify(sel);
  const p=await run(`(()=>{const e=document.querySelector(${q});if(!e||e.disabled||!e.getClientRects().length)return null;e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect(),x=Math.floor(b.x+b.width/2),y=Math.floor(b.y+b.height/2);return e.contains(document.elementFromPoint(x,y))?[x,y]:null})()`);
  assert.ok(p,'不能点 '+sel);
  for(const type of ['mouseDown','mouseUp'])win.webContents.sendInputEvent({type,x:p[0],y:p[1],button:'left',clickCount:1});
  await wait(170);
 }
 function forward(sec){E.advance(s,sec);s.lastWall=Date.now();send()}
 const missing=new Set();
 async function check(name){
  await wait(60);
  const items=await run(`(()=>{const list=[];for(const e of document.querySelectorAll('body *')){
   if(!e.getClientRects().length)continue;
   for(const text of [...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).concat([e.title,e.getAttribute('aria-label'),e.placeholder])){
    if(text&&/[一-龥]/.test(text)&&text.trim()!=='中文')list.push(text.trim());
   }
   if(e.matches('button, h1, .setting-row,.row, .tabs, .panel-actions, .flavor-picks, .card')&&e.scrollWidth>e.clientWidth+2)list.push('width '+e.className+' '+e.textContent.slice(0,40));
  }return list})()`);
  for(const item of items)missing.add(item);
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify([...missing],null,2));
  await snap(name);
 }
 try{
  Object.assign(s,require('../window-layout.cjs').upgradePreferences(E.newStore()));
  const launchLanguage=process.argv.includes('--english')?'en':'zh-CN';
  await resize(320,230);await wait(300);
  assert.equal(await run('document.documentElement.lang'),launchLanguage);
  if(launchLanguage==='en')await check('welcome');
  s.settings.onboarding.hidden=true;
  s.cash=50000;
  await resize(403,292);win.webContents.focus();await wait(370);
  await click('#settings-button');await click('[data-locale=en]');
  assert.equal(await run('document.documentElement.lang'),'en');
  await check('settings');await click('[data-panel=journey]');await check('guide');await click('#back');await check('home');
  await click('#brew-button');await check('brew');await click('#taste');await check('taste');
  await click('#save-recipe');await check('saved');
  assert.equal(s.recipes[0].name,E.tasting(20).name);
  await click('#back');await click('#staff-button');await check('staff');
  await click('[data-train=ajie]');await check('training');await click('#back');
  for(const id of ['display','prep','takeaway'])E.purchase(s,id);
  forward(150);await wait(250);
  await resize(320,230);await check('mini-home');
  for(const name of ['settings','menu','shop','notebook','brew','staff']){
   await click('#'+name+'-button');await check('mini-'+name);
   const attrs={menu:'menu-tab',shop:'shop-tab',notebook:'notebook',brew:'flavor'};
   const attr=attrs[name];
   if(attr)for(const id of await run(`Array.from(document.querySelectorAll('#panel-content [data-${attr}]'),b=>b.getAttribute('data-${attr}'))`)){
    await click('#panel-content [data-'+attr+'="'+id+'"]');await check(name+'-'+id);
    if(name==='brew'&&id!=='plain'){await click('#craft-action');await check(name+'-'+id+'-action')}
   }
   await click('#back');
  }
  await click('[data-world-id=display]');await check('pastries');await click('[data-bakery-tab=prep]');await check('prep');await click('#back');
  await click('#notebook-button');await click('[data-notebook=guests]');
  for(const id of ['lin','chen','yu']){
   await click('[data-story='+id+']');await check('story-'+id);await click('[data-regulars]');
  }
  await click('#back');
  await click('#shop-button');await click('[data-shop-tab=decor]');await click('[data-preview=curtain_gold]');await check('preview');await click('[data-preview-cancel]');await click('#back');
  await click('#focus-launch');await check('timer');await click('#focus-shop');
  await click('#settings-button');await click('[data-locale=zh-CN]');
  assert.equal(await run('document.documentElement.lang'),'zh-CN');
  await snap('chinese');await click('[data-locale=en]');
  save();win.webContents.reload();await wait(800);
  assert.equal(await run('document.documentElement.lang'),'en');
  await click('#hide');await wait(700);
  assert(mini.active);
  assert.equal(await mini.window.webContents.executeJavaScript('document.documentElement.lang'),'en');
  mini.leave();send();await wait(150);
  assert.deepEqual([...missing],[]);
  assert.deepEqual(win.qaErrors,[]);console.log('PASS language switching and reload',missing.size);app.quit();
 }catch(e){if(fixed)await snap('failure').catch(()=>{});console.error(e,win.qaErrors);app.exit(1)}
};
