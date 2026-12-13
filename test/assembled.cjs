const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.run=async function({app,win,E,getState,send,save,root}){
 const out=path.resolve(root,'../../outputs/v0.18.1-checks/正式整合');fs.mkdirSync(out,{recursive:true});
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
  const source=JSON.parse(fs.readFileSync(path.resolve(root,'../../outputs/save-backup-before-v0.17.0/小店存档.json'),'utf8'));
  Object.assign(s,E.validateSave(source));s.lastWall=Date.now();s.paused=true;s.settings.camera='full';s.settings.onboarding.hidden=true;
  await resized(403,292);await wait(660);win.webContents.focus();await run('document.fonts.ready');
  await capture('原存档');s.paused=false;s.lastWall=Date.now();send();await capture('营业中');s.paused=true;
  assert.deepEqual(s.shop.equipped,{nook:null,...source.shop.equipped});assert.equal(s.cash,source.cash);
  s.seconds=109;s.fraction=0;s.collection.practice={};s.collection.pending={};s.settings.weather='snow';s.settings.daylight='清晨';
  s.visitors=['ajie','xiaoman'].map((employee,i)=>({guest:i?'chen':'lin',employee,phase:'brew',phaseStart:s.seconds-5,duration:12,recipe:'latte',snack:null}));
  await resized(920,630);await capture('双人出杯');
  assert.deepEqual(await run("JSON.parse(document.querySelector('#scene').dataset.work)"),{ajie:'brew',xiaoman:'brew'});
  s.visitors=['lin','chen','yu'].map(guest=>({guest,employee:'ajie',phase:'seat',phaseStart:s.seconds-4,recipe:'latte',snack:'cake'}));
  send();await capture('熟客入座');
  await resized(320,230);await capture('小窗满座');
  s.visitors=[];s.employees.ajie.training=null;s.employees.xiaoman.training=null;
  s.shop.owned=s.shop.owned.filter(id=>!id.startsWith('style_'));s.shop.equipped.style=null;
  s.shop.owned.push('style_mint','style_night');s.shop.parts={};send();await wait(220);
  const cash=s.cash;
  await click('#shop-button');await click('[data-shop-tab="mix"]');await capture('混搭');
  await click('[data-part=wallPaint][data-preview=style_berry]');await capture('未购买试摆');
  assert(await run("document.querySelector('[data-preview-confirm]').disabled"));await click('[data-preview-cancel]');
  await click('[data-part=sofa][data-preview=style_night]');await capture('沙发试摆');
  await click('[data-preview-compare]');await click('[data-preview-compare]');await click('[data-preview-confirm]');
  assert.equal(s.cash,cash);assert.equal(s.shop.parts.sofa,'style_night');
  assert.equal(E.validateSave(s).shop.parts.sofa,'style_night');await capture('单独换沙发');
  assert.deepEqual(win.qaErrors,[]);check('原档、两位伙伴、三位熟客、最小窗混搭试摆与持久化');console.log(checks);app.quit();
 }catch(e){console.error(e,win.qaErrors);await capture('失败');app.exit(1)}
};
