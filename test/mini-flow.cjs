const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
exports.run=async ({app,win,mini,command,E,getState,send,root,profile})=>{
 const out=path.join(root,'../../outputs/v0.18.1-checks',process.argv.includes('--qa-live')?'桌面咖啡钟':'迷你咖啡钟');
 fs.mkdirSync(out,{recursive:true});
 const live=process.argv.includes('--qa-live'),s=getState();
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),run=(w,code)=>w.webContents.executeJavaScript(code);
 async function until(fn){for(let i=0;i<60;i++){if(await fn())return;await wait(80)}throw Error('未切换 '+fn)}
 async function snap(w,name){
  await wait(340);
  const pic=await w.webContents.capturePage(undefined,{stayHidden:true});
  assert.ok(!pic.isEmpty());
  fs.writeFileSync(path.join(out,name+'.png'),pic.toPNG());
  if(w!==win)assert.equal(pic.toBitmap()[3],0,'透明背景');
 }
 async function mouse(w,type,x,y){w.webContents.sendInputEvent({type,x,y,globalX:w.getBounds().x+x,globalY:w.getBounds().y+y,button:'left',clickCount:1,...(type==='mouseMove'?{modifiers:['leftButton']}:{})});await wait(120)}
 async function click(w,selector){
  const [x,y]=await run(w,`(()=>{const e=document.querySelector('${selector}'),r=e.getBoundingClientRect();return [Math.floor(r.x+r.width/2),Math.floor(r.y+r.height/2)]})()`);
  w.webContents.focus();await mouse(w,'mouseDown',x,y);await mouse(w,'mouseUp',x,y);
 }
 try{
  const prev=path.join(root,'../../outputs/save-backup-before-v0.17.0/小店存档.json');
  if(fs.existsSync(prev))Object.assign(s,E.validateSave(JSON.parse(fs.readFileSync(prev,'utf8'))));
  s.lastWall=Date.now();s.focus.notify=false;s.paused=false;
  delete s.settings.cupPosition;
  require('../window-layout.cjs').place(win,{...win.getBounds(),width:403,height:292});send();await wait(600);
  const original=win.getBounds(),before=s.seconds;
  await click(win,'#hide');
  await until(()=>mini.active&&mini.window);
  const mug=mini.window;
  await until(async()=>!!await run(mug,"document.querySelector('#cup')?.dataset.phase"));
  if(live)assert.ok(mug.isVisible()&&!win.isVisible());
  console.log('shop',original,'mug',mug.getBounds());
  await snap(mug,'时钟');
  command('focus',{action:'start'});s.focus.deadline=Date.now()+664000;send();
  await snap(mug,'专注');
  const end=s.focus.deadline;
  assert.equal(await run(mug,'cup.dataset.phase'),'work');
  const first=mug.getBounds();
  mug.webContents.focus();
  await mouse(mug,'mouseDown',55,58);await mouse(mug,'mouseMove',24,28);await mouse(mug,'mouseUp',55,58);
  assert.ok(mini.active,'拖动不还原');const second=mug.getBounds();
  console.log('after drag',second);
  assert.notDeepEqual(first,second);assert.equal(second.width,first.width);assert.equal(second.height,first.height);
  await click(mug,'canvas');await until(()=>!mini.active);
  if(live)assert.ok(win.isVisible()&&!mug.isVisible());
  assert.deepEqual(win.getBounds(),original);assert.equal(s.focus.deadline,end);
  await snap(win,'回到小店');
  await click(win,'#hide');await until(()=>mini.active);await wait(300);
  assert.deepEqual(mug.getBounds(),second);
  command('focus',{action:'pause'});await snap(mug,'暂停');
  command('focus',{action:'resume'});s.focus.deadline=Date.now()+200;send();
  await until(()=>s.focus.phase==='rest');
  await snap(mug,'完成');
  assert.equal(await run(mug,'cup.dataset.style'),'done');
  await until(async()=>await run(mug,'cup.dataset.style')==='rest');
  await snap(mug,'休息');assert.equal(s.focus.cups,1);
  command('focus',{action:'skip'});await snap(mug,'结束');
  assert.ok(s.seconds>before);
  await click(mug,'canvas');await until(()=>!mini.active);
  assert.deepEqual(win.getBounds(),original);assert.deepEqual(win.qaErrors,[]);
  if(live)for(let pass=0;pass<4;pass++){
   await wait(350);win.minimize();await until(()=>mini.active&&mug.isVisible());
   await click(mug,'canvas');await until(()=>win.isVisible()&&!win.isMinimized()&&!mini.active);
   assert.deepEqual(win.getBounds(),original);
  }
  console.log('PASS 透明、还原、拖动、计时、休息、空闲、营业、保持原窗',profile);
  app.quit();
 }catch(e){console.error(e,win.qaErrors,{active:mini.active,visible:win.isVisible(),minimized:win.isMinimized(),cup:mini.window?.isVisible()});app.exit(1)}
};
