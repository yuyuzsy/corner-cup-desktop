const {app,BrowserWindow,Tray,Menu,nativeImage,ipcMain,screen,powerMonitor,dialog}=require('electron');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {StoreFile}=require('./storage.cjs');
const L=require('./window-layout.cjs');
app.setName('CornerCupCompanion');
const enEdition=path.basename(process.execPath).toLowerCase()==='corner cup.exe'||process.argv.includes('--english');
const languageKey=enEdition?'englishLanguage':'language';
let english;
function lang(){return state?.settings?.[languageKey]??(enEdition?'en':'zh-CN')}
function nativeMenu(items){
 if(lang()==='en')for(const item of items){
  if(item.label)item.label=english(item.label);
  if(item.submenu)nativeMenu(item.submenu);
 }
 return items;
}
const qaArg=process.argv.find(a=>a.startsWith('--test-profile='));
const profile=qaArg?path.resolve(qaArg.slice('--test-profile='.length)):path.join(app.getPath('appData'),'CornerCupCompanion');
const smoke=!!qaArg&&process.argv.includes('--qa-check');
fs.mkdirSync(profile,{recursive:true});app.setPath('userData',profile);app.setAppUserModelId('CornerCup.Companion');
const offscreen=smoke&&!process.argv.includes('--qa-live');
if(offscreen)app.disableHardwareAcceleration();
let mini,win,tray,E,state,store,timer,saveTimer,quitting=false,saveError=null,sceneReady=false;
const entry=pathToFileURL(path.join(__dirname,'ui','index.html')).href;
if(!app.requestSingleInstanceLock())app.quit();
else{app.on('second-instance',()=>show());app.whenReady().then(start).catch(e=>{if(smoke){fs.writeFileSync(path.join(profile,'fatal.txt'),e.stack);app.exit(1);}else{dialog.showErrorBox(lang()==='en'?'Could not open Corner Cup':'小店暂时没能打开',e.message);app.quit();}});}
function fit(bounds){return L.fit(bounds,screen.getDisplayMatching(bounds).workArea);}
function corner(){const a=screen.getPrimaryDisplay().workArea;return{x:a.x+a.width-544,y:a.y+a.height-344,width:520,height:320};}
function save(){try{store.save(state);saveError=null;}catch{saveError='存档暂时没写入，请保持小店打开。';}}
function packet(){return{state,desktop:{language:lang(),mode:'widget',pinned:win?.isAlwaysOnTop()??state.settings.pinned,visible:win?.isVisible()??false,version:'0.18.1',saveError,hasTray:!!tray}};}
function send(){mini?.sync();if(!mini?.active&&sceneReady&&win&&!win.isDestroyed()&&(win.isVisible()||smoke))win.webContents.send('cafe:update',packet());}
function show(){if(!win)return;mini?.leave();if(offscreen){send();return;}if(win.isMinimized())win.restore();win.show();win.setAlwaysOnTop(state.settings.pinned);send();}
function pin(value){state.settings.pinned=!!value;win.setAlwaysOnTop(!!value);save();menu();send();return packet();}
function hide(){save();if(!tray){mini.open();return}mini.leave();win.hide()}
function focusItems(){return [
 {label:['idle','done'].includes(state.focus.phase)?'开始专注 · '+state.focus.work+' 分钟':(state.focus.deadline===null?'继续':'暂停')+(state.focus.phase==='rest'?'休息计时':'专注'),click:()=>command('focus',{action:['idle','done'].includes(state.focus.phase)?'start':state.focus.deadline===null?'resume':'pause'})},
 {label:'结束计时',enabled:state.focus.phase!=='idle',click:()=>command('focus',{action:'stop'})},
]}
function menu(){if(!tray)return;tray.setContextMenu(Menu.buildFromTemplate(nativeMenu([
 {label:'看看小店',click:show},{label:'迷你咖啡钟',click:()=>mini.open()},{label:'收进托盘',click:hide},{label:'始终置顶',type:'checkbox',checked:state.settings.pinned,click:item=>pin(item.checked)},
 {label:state.settings.camera==='bar'?'看全店（尺寸不变）':'看吧台（尺寸不变）',click:()=>command('camera')},
 {label:'窗口尺寸',submenu:[{label:'小窗 320 × 230',click:()=>resize('small')},{label:'标准 520 × 320',click:()=>resize('regular')}]},
 {type:'separator'},
 ...focusItems(),
 {type:'separator'},{label:state.paused?'继续营业':'让小店休息一会儿',click:()=>command('pause')},
 {label:state.settings.muted?'打开轻声音效':'保持安静',click:()=>command('sound')},{type:'separator'},{label:'保存并退出小店',click:quit}
 ])));}
function resize(name){if(!L.resizeToPreset(win,name,screen.getDisplayMatching(win.getBounds()).workArea))return{error:'未知窗口尺寸'};saveBounds();send();return packet();}
function saveBounds(){if(!win||win.isDestroyed())return;state.settings.bounds=win.getBounds();save();}
function quit(){if(quitting)return;quitting=true;E.advanceWall(state);saveBounds();save();app.quit();}
function step(now=Date.now(),summary=false){
 const before=state.focus.phase;
 E.advanceWall(state,now,summary);
 const f=state.focus;
 if(tray){
  const remaining=Math.ceil((f.deadline===null?f.left:Math.max(0,f.deadline-now))/60000);
  const label=f.phase==='work'?'专注':f.phase==='rest'?'休息':'';
  const tip=lang()==='en'?'Corner Cup · '+(label?english(label)+(f.deadline===null?' paused':' · '+remaining+' min left'):f.phase==='done'?'Break over':state.paused?'Closed':'Open'):'街角一杯 · '+(label?label+(f.deadline===null?'暂停':'剩 '+remaining+' 分钟'):f.phase==='done'?'休息结束，等你回来':state.paused?'休息中':'正在营业');
  if(tip!==lastTip){tray.setToolTip(tip);lastTip=tip}
 }
 if(before===f.phase)return;
 save();menu();
 if(!summary&&f.notify&&tray&&process.platform==='win32'&&(!win.isVisible()||!win.isFocused())&&['rest','done'].includes(f.phase)){
  try{tray.displayBalloon({title:lang()==='en'?'Corner Cup':'街角一杯',content:lang()==='en'?(f.phase==='rest'?english(f.cups%2?'小鱼':'小羊')+' says it’s time for a '+f.length/60000+' min break.':'Break over. See you at the café!'):f.phase==='rest'?(f.cups%2?'小鱼':'小羊')+'提醒你休息 '+f.length/60000+' 分钟。':'休息结束，小羊在店里等你。',noSound:true,respectQuietTime:true})}catch{}
 }
}
let lastTip='';
function command(name,args={}){step();let result={ok:true};switch(name){
 case 'language':
  if(!['en','zh-CN'].includes(args?.language))return {error:'Invalid language'};
  state.settings[languageKey]=args.language;lastTip='';break;
 case 'focus':result=E.focusCommand(state.focus,args??{},state.lastWall);break;
 case 'storySeen':result=E.acknowledge(state,args.serial);break;
 case 'book':result=E.storyChoice(state,args.book);break;
 case 'onboarding':result=E.guideAction(state,args.action,args.key);break;
 case 'goal':result=E.setSavingGoal(state,args.goal);break;
 case 'collect':result=E.collect(state,String(args?.target||''));break;
 case 'sky':{
  const valid={weather:['auto','clear','rain','snow'],daylight:['auto','清晨','午后','黄昏','灯下']};
  if(!Object.hasOwn(valid,args.key)||!valid[args.key].includes(args.value))return {error:'找不到这个景色。'};
  state.settings[args.key]=args.value;break;
 }
 case 'pause':state.paused=!state.paused;state.lastWall=Date.now();break;
 case 'sound':state.settings.muted=!state.settings.muted;break;
 case 'recipe':result=E.createRecipe(state,Number(args?.amount),args?.name,args?.flavor);break;
 case 'train':result=E.train(state,String(args?.employee),args?.target||'drink');break;
 case 'purchase':result=E.purchase(state,String(args?.id),args?.kind);break;
 case 'equip':result=E.equipDecor(state,args?.slot,args?.id??null);break;
 case 'snack':result=E.selectSnack(state,args?.id??null);break;
 case 'service':result=E.selectService(state,args?.value);break;
 case 'activate':result=E.activateRecipe(state,String(args?.recipe));break;
 case 'read':for(const n of state.notes)n.read=true;state.away=null;break;
 case 'camera':state.settings.camera=state.settings.camera==='bar'?'full':'bar';break;
 case 'guidance':{const g=state.settings.guidance9;if(args.action==='skip')g.skipped=true;else if(args.action==='reset')state.settings.guidance9={welcome:false,reward:false,brew:false,shop:false,skipped:false};else if(['welcome','reward','brew','shop'].includes(args.seen))g[args.seen]=true;break;}
 default:return{error:'无法识别这个操作'};
 }if(name==='focus')step();save();menu();send();return{...result,...packet()};}
function trusted(event){if(!win||event.sender!==win.webContents||event.senderFrame?.url!==entry)throw Error('Unknown sender');}
async function start(){
 ({english}=await import('./locale.mjs'));E=await import('./engine.mjs');store=new StoreFile(profile);
 // Preserve a separate pre-story snapshot before the rotating auto-save is touched.
 if(!qaArg&&fs.existsSync(store.file)){
  const backup=store.file+'.pre-0.18';
  if(!fs.existsSync(backup)&&!fs.readFileSync(store.file,'utf8').includes('"stories":')){
   fs.copyFileSync(store.file,backup,fs.constants.COPYFILE_EXCL);
  }
 }
 const loaded=store.load(E.validateSave,()=>E.newStore());state=L.upgradePreferences(loaded.state);E.advanceWall(state,Date.now(),true);
 if(loaded.error)saveError=loaded.recovered?'已从本地备份恢复小店。':'旧存档无法读取，已保留原文件并开始新店。';
 const initialBounds=fit(state.settings.bounds||corner());
 win=new BrowserWindow({...initialBounds,minWidth:L.MIN.width,minHeight:L.MIN.height,maxWidth:1200,maxHeight:1000,frame:false,resizable:true,maximizable:false,fullscreenable:false,show:false,backgroundColor:'#805334',title:lang()==='en'?'Corner Cup':'街角一杯 · 桌面陪伴',alwaysOnTop:state.settings.pinned,icon:path.join(__dirname,'ui','cup.ico'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,backgroundThrottling:!smoke,offscreen,spellcheck:false}});
 L.place(win,initialBounds,true);
 win.setAlwaysOnTop(state.settings.pinned);win.setMenuBarVisibility(false);win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',(e,url)=>{if(url!==entry)e.preventDefault();});win.webContents.session.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));win.webContents.session.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*']},(_details,callback)=>callback({cancel:true}));
 win.webContents.on('did-finish-load',()=>{sceneReady=true;send();});win.webContents.on('render-process-gone',()=>{sceneReady=false;save();});win.on('ready-to-show',show);win.on('show',send);
 win.on('close',()=>{if(!quitting){quitting=true;E.advanceWall(state);saveBounds();save();}app.quit();});let resizeTimer;for(const event of ['moved','resized'])win.on(event,()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(saveBounds,350);});
 mini=require('./mini-clock.cjs')({lang,nativeMenu,win,state,smoke,show,save,hide,focusItems,canHide:()=>!!tray,quitting:()=>quitting});
 win.on('minimize',()=>{if(!quitting)mini.open()});
 if(!smoke)try{tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'ui','tray.ico')));tray.setToolTip(lang()==='en'?'Corner Cup':'街角一杯 · 小店正在营业');tray.on('click',show);tray.on('double-click',show);menu();}catch{tray=null;}
 ipcMain.handle('cafe:snapshot',event=>{trusted(event);return packet();});ipcMain.handle('cafe:command',(event,name,args)=>{trusted(event);return command(name,args);});
 ipcMain.handle('cafe:window',(event,name,value)=>{trusted(event);if(name==='pin')return pin(!win.isAlwaysOnTop());if(name==='size')return resize(String(value));if(name==='mini'){mini.open();return{ok:true};}if(name==='hide'){hide();return{ok:true};}if(name==='quit'){quit();return{ok:true};}return{error:'无法识别这个窗口操作'};});
 if(smoke){win.qaErrors=[];win.webContents.on('console-message',d=>{if(d.level==='error')win.qaErrors.push(d.message);});}
 await win.loadFile(path.join(__dirname,'ui','index.html'));
 if(!offscreen)show();
 timer=setInterval(()=>{step();if(win.isVisible()&&!win.isMinimized()&&win.isAlwaysOnTop()!==state.settings.pinned)win.setAlwaysOnTop(state.settings.pinned);send();},1000);
 saveTimer=setInterval(()=>{save();if(qaArg)fs.writeFileSync(path.join(profile,'window-metrics.json'),JSON.stringify({bounds:win.getBounds(),content:win.getContentBounds(),display:screen.getDisplayMatching(win.getBounds()),zoom:win.webContents.getZoomFactor(),visible:win.isVisible(),top:win.isAlwaysOnTop(),version:'0.18.1',camera:state.settings.camera}));},10000);
 powerMonitor.on('suspend',()=>{E.advanceWall(state);save();});powerMonitor.on('resume',()=>{step(Date.now(),true);save();send();});screen.on('display-removed',()=>{win.setBounds(fit(win.getBounds()));mini.fit()});screen.on('display-metrics-changed',()=>mini.fit());saveBounds();
 if(smoke){await require(process.argv.includes('--qa-english')?'./test/english-flow.cjs':process.argv.includes('--qa-stories')?'./test/stories-flow.cjs':process.argv.includes('--qa-seating')?'./test/seating.cjs':process.argv.includes('--qa-mini')?'./test/mini-flow.cjs':process.argv.includes('--qa-focus')?'./test/focus-flow.cjs':process.argv.includes('--qa-assembled')?'./test/assembled.cjs':process.argv.includes('--qa-rooms')?'./test/rooms.cjs':process.argv.includes('--qa-studio')?'./test/studio.cjs':process.argv.includes('--qa-living')?'./test/living-flow.cjs':process.argv.includes('--qa-season')?'./test/season.cjs':process.argv.includes('--qa-onboarding')?'./test/onboarding-flow.cjs':process.argv.includes('--qa-bakery')?'./test/bakery-flow.cjs':process.argv.includes('--qa-animation')?'./test/animation-preview.cjs':process.argv.includes('--qa-art')?'./test/art-preview.cjs':process.argv.includes('--qa-scene')?'./test/scene-preview.cjs':'./test/desktop-flow.cjs').run({app,win,E,mini,command,getState:()=>state,send,save,profile,root:__dirname});}
}
app.on('before-quit',()=>{quitting=true;clearInterval(timer);clearInterval(saveTimer);if(state&&store)save();});app.on('window-all-closed',()=>app.quit());
