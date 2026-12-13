const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
exports.run=async ({app,win,getState,send,save,root,E,profile,mini,command})=>{
 const out=path.resolve(root,'../../outputs/v0.18.1-checks/熟客故事');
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
 try{
  const file=path.join(profile,'模拟.json'),old=JSON.parse(fs.readFileSync(file,'utf8'));
  Object.assign(s,E.validateSave(old));s.lastWall=Date.now();s.paused=false;s.settings.camera='full';s.focus.phase='idle';s.focus.deadline=null;s.focus.notify=false;
  await resize(403,292);win.webContents.focus();await wait(650);await snap('原店');
  assert.equal(s.shop.equipped.nook,null);
  await click('#focus-launch');await click('#hide');await wait(550);assert(mini.active);
  forward(1500);await wait(200);assert.equal(s.focus.phase,'rest');
  mini.leave();send();await wait(300);assert(await run("document.getElementById('story-notice').hidden"));
  await click('#focus-shop');await snap('回店');assert(await run("!document.getElementById('story-notice').hidden"));
  await click('[data-world-id=letter]');await snap('熟客来信');
  await click('[data-regulars]');await snap('三位熟客');await click('[data-story=chen]');await snap('书签');
  await click('[data-preview=reading]');await snap('试摆');
  await click('[data-preview-cancel]');assert.equal(s.shop.equipped.nook,null);
  await click('[data-preview=reading]');const cash=s.cash;
  await click('[data-preview-confirm]');assert.equal(s.shop.equipped.nook,'reading');assert(s.cash<=cash-6700);
  await snap('阅读角');await click('[data-world-id=reading]');await click('[data-book=sea]');assert.equal(s.stories.book,'sea');
  if(s.shop.service==='takeaway')await click('[data-service=stay]');
  await snap('选书');await click('#back');
  await resize(320,230);await click('#brew-button');await click('[data-flavor=filter]');await click('#craft-pad');await snap('手冲');
  assert(await run('document.getElementById("taste").disabled'));
  await click('#craft-action');await click('#craft-action');await snap('手冲完成');await click('#taste');await snap('试饮');await click('#save-recipe');await click('#panel-actions [data-panel="staff"]');
  await click('[data-train=ajie][data-target=drink]');await click('#back');assert.equal(E.recipe(s,s.activeRecipe).milk,0);
  E.selectSnack(s,'croissant');forward(1200);await wait(150);
  await snap('最小窗回店');assert.equal(s.stories.pages.filter(p=>p.id==='chen'&&p.kind==='chapter').length,4);
  assert(s.stories.pages.some(p=>p.book==='sea'));
  await click('#story-notice');await snap('最小窗故事');await click('#back');
  await resize(403,292);
  for(let i=0;i<200;i++){if(s.visitors.some(v=>v.guest==='chen'&&v.phase==='seat'&&s.seconds-v.phaseStart>3))break;forward(1)}
  await snap('阅读中');await resize(820,570);await snap('阅读角近看');save();
  await win.webContents.reload();await wait(800);
  assert(await run("document.getElementById('story-notice').hidden"));
  assert.equal(E.validateSave(s).stories.book,'sea');
  assert.deepEqual(win.qaErrors,[]);console.log('PASS 旧档升级、专注静默、读信、试摆、选书、手冲、带教、重载');app.quit();
 }catch(e){if(fixed)await snap('失败').catch(()=>{});console.error(e,win.qaErrors);app.exit(1)}
};
