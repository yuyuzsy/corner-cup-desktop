const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.run=async function({app,win,E,getState,send,save,root}){
 const out=path.resolve(root,'../../outputs/v0.18.1-checks/专注');fs.mkdirSync(out,{recursive:true});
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
  const source=path.resolve(root,'../../outputs/save-backup-before-v0.17.0/小店存档.json');
  const input=fs.existsSync(source)?JSON.parse(fs.readFileSync(source,'utf8')):E.newStore();
  Object.assign(s,E.validateSave(input));s.lastWall=Date.now();s.paused=false;
  await resized(403,292);await wait(600);win.webContents.focus();await run('document.fonts.ready');
  await capture('店内');await click('#staff-button');await capture('伙伴');
  assert(await run("['小羊','小鱼'].every(n=>document.querySelector('#panel-content').textContent.includes(n))"));
  await click('#back');check('旧存档和两位店员');
  await click('#focus-launch');assert.equal(s.focus.phase,'work');await capture('开始');
  assert(await run('document.querySelector("#scene").inert'));
  s.focus.deadline=Date.now()+915000;send();await capture('专注');
  await click('#focus-toggle');assert.equal(s.focus.deadline,null);const left=s.focus.left;
  await wait(1100);assert.equal(s.focus.left,left);await capture('暂停');
  await click('#focus-toggle');assert(s.focus.deadline>Date.now());check('暂停和继续');
  await resized(320,230);await capture('小窗');
  await click('#focus-shop');await capture('看店');await click('#settings-button');await capture('设置');
  await click('[data-length="work"][data-min="45"]');assert.equal(s.focus.work,45);
  assert.equal(s.focus.length,1500000);
  await click('#back');await click('#focus-launch');check('看店时仍计时，改时长下轮生效');
  s.focus.deadline=Date.now()+300;send();await wait(1500);
  assert.equal(s.focus.phase,'rest');assert.equal(s.focus.cups,1);await capture('短休');
  await click('#focus-end');assert.equal(s.focus.phase,'done');await capture('结束');
  await click('#focus-toggle');assert.equal(s.focus.length,45*60000);await click('#focus-end');await click('#focus-end');assert.equal(s.focus.phase,'idle');
  await capture('小窗店内');check('切换短休、跳过、重开与结束');
  await resized(520,320);await click('#focus-launch');s.focus.deadline=Date.now()+1200000;send();await capture('标准窗');
  await win.webContents.reload();await wait(800);
  assert(await run('document.body.classList.contains("focusing")'));check('重载恢复');assert.deepEqual(win.qaErrors,[]);
  console.log(checks);app.quit();
 }catch(e){console.error(e,win.qaErrors);await capture('失败');app.exit(1)}
};
