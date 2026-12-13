const {BrowserWindow,ipcMain,Menu,screen}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const entry=pathToFileURL(path.join(__dirname,'ui','mini.html')).href;
const {cupBounds,place}=require('./window-layout.cjs');

module.exports=function miniClock({lang,nativeMenu,win,state,smoke,show,save,hide,focusItems,canHide,quitting}){
 let cup,active=false,ready=false,drag=null;
 function bounds(position){
  const shop=win.getBounds();
  const valid=position&&[position.x,position.y].every(n=>Number.isFinite(n)&&Math.abs(n)<100000);
  const area=(valid?screen.getDisplayNearestPoint({x:Math.round(position.x+60),y:Math.round(position.y+54)}):screen.getDisplayMatching(shop)).workArea;
  return cupBounds(valid?position:null,shop,area);
 }
 function move(point){
  const target=bounds(point),current=cup.getBounds();
  const {x,y}=target;
  // Some Windows display scales round up on every setPosition call.
  if(x!==current.x||y!==current.y)place(cup,target);
  state.settings.cupPosition={x,y};
 }
 function sync(){if(active&&ready&&!cup.isDestroyed())cup.webContents.send('mug:clock',{...state.focus,language:lang()})}
 function leave(){
  active=false;drag=null;
  if(cup&&!cup.isDestroyed())cup.hide();
 }
 function display(){
  if(!active||!ready||quitting())return;
  sync();
  if(!smoke||process.argv.includes('--qa-live')){
   cup.setAlwaysOnTop(state.settings.cupPinned!==false);
   cup.showInactive();win.hide();
  }
 }
 function restore(){leave();show()}
 function open(){
  if(quitting())return;
  if(active){display();return}
  active=true;save();
  if(cup&&!cup.isDestroyed()&&!cup.webContents.isCrashed()){
   move(state.settings.cupPosition);display();return;
  }
  if(cup&&!cup.isDestroyed())cup.destroy();
  ready=false;
  try{
   const w=cup=new BrowserWindow({...bounds(state.settings.cupPosition),title:lang()==='en'?'Corner Cup · Mini Clock':'街角一杯 · 迷你咖啡钟',icon:path.join(__dirname,'ui','cup.ico'),
    frame:false,transparent:true,backgroundColor:'#00000000',show:false,skipTaskbar:true,hasShadow:false,
    alwaysOnTop:state.settings.cupPinned!==false,roundedCorners:false,resizable:false,maximizable:false,
    fullscreenable:false,minimizable:false,webPreferences:{preload:path.join(__dirname,'mini-preload.cjs'),
     sandbox:true,contextIsolation:true,nodeIntegration:false,offscreen:smoke&&!process.argv.includes('--qa-live'),backgroundThrottling:!smoke}});
   place(w,bounds(state.settings.cupPosition),true);w.setMenuBarVisibility(false);
   w.webContents.setWindowOpenHandler(()=>({action:'deny'}));
   w.webContents.on('will-navigate',e=>e.preventDefault());
   const failed=()=>{if(cup===w){ready=false;if(active&&!quitting())restore();if(!w.isDestroyed())w.destroy()}};
   w.webContents.on('render-process-gone',failed);
   w.on('close',event=>{if(!quitting()){event.preventDefault();restore()}});
   w.once('closed',()=>{if(cup===w){cup=null;ready=false}});
   if(smoke)w.webContents.on('console-message',d=>{if(d.level==='error')win.qaErrors.push(d.message)});
   w.loadURL(entry).catch(failed);
  }catch{restore()}
 }
 function popup(){
  const pinned=state.settings.cupPinned!==false;
  Menu.buildFromTemplate(nativeMenu([
   {label:'打开小店',click:restore},{type:'separator'},...focusItems(),{type:'separator'},
   {label:'咖啡杯置顶',type:'checkbox',checked:pinned,click:item=>{
    state.settings.cupPinned=item.checked;cup.setAlwaysOnTop(item.checked);save();
   }},
   ...(canHide()?[{label:'收进托盘',click:hide}]:[])
  ])).popup({window:cup});
 }
 ipcMain.on('mug:input',(ev,action,x,y)=>{
  if(!cup||cup.isDestroyed()||ev.sender!==cup.webContents||ev.senderFrame?.url!==entry||quitting())return;
  if(action==='ready'){ready=true;display();return}
  if(!active)return;
  if(action==='open'){restore();return}
  if(action==='menu'){drag=null;popup();return}
  if(action==='cancel'){drag=null;return}
  if(![x,y].every(Number.isFinite))return;
  if(action==='down'){drag={x,y,start:cup.getBounds(),moved:false};return}
  if(!drag||!['move','up'].includes(action))return;
  const dx=x-drag.x,dy=y-drag.y;
  if(Math.hypot(dx,dy)>=4)drag.moved=true;
  if(drag.moved)move({x:drag.start.x+dx,y:drag.start.y+dy});
  if(action==='up'){
   const moved=drag.moved;drag=null;
   if(moved)save();else restore();
  }
 });
 function fit(){if(active&&cup&&!cup.isDestroyed())move(cup.getBounds())}
 return {open,leave,sync,fit,get active(){return active},get window(){return cup}};
};
