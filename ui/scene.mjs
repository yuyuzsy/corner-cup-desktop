import {en,tr,drink} from './i18n.mjs';
import {readingShelf} from './reading.mjs';
import {DINING,SOFA} from '../motion.mjs';
import {colorYang} from './character-colors.mjs';
import {makeRoom} from './room.mjs';
import {workPose} from './work-pose.mjs';
import {finishes} from './furnishings.mjs';
import {finishFor} from '../shop.mjs';
let room;
import {ambience,weatherPixels} from './skyline.mjs';
import {swatch,setPixels,lightMap} from './pixel-light.mjs';
import {drawCat} from './window-cat.mjs';
const lightCanvas=document.createElement('canvas');lightCanvas.width=320;lightCanvas.height=200;
let lastPet=-Infinity;
export function petCat(){lastPet=performance.now();paint(lastPet);}

import {CUSTOMERS,recipe,phase} from '../engine.mjs';
import {GIFTS} from '../collection.mjs';
import {DECOR,has} from '../shop.mjs';
import {presentation,SIT_SECONDS} from '../actor-motion.mjs';
import {drawProp,STAFF_X,SPOTS,GIFT_SPOTS,RACK_GIFTS,SIZES} from './scene-art.mjs';
import {viewport,project,hitBox} from './viewport.mjs';
import {FRAMES,PEOPLE,registerPortrait} from './pixel-art.mjs';
import {buildActors,walkKey} from './actor-art.mjs';
import {registerRoomThumb} from './scene-icons.mjs';
import {loadPropArt} from './prop-art.mjs';
export {itemArt} from './pixel-art.mjs';
const W=320,H=200,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let back,bctx,roomKey='',wrap,canvas,ctx,world,wctx,layer,lastState,lastMode='full',view=viewport(W,H),compact=false,receivedAt=0,lastPaint=0;
const images={},spriteCache=new Map(),cheers=new Map(),effects=[];
let actorArt=null,seatedFrames=[],textEffect,textTimer,lastTipAt=-1;
let sceneCue=null,decorAttention=null;
function cueAnchor(cue,s,t){
 if(!cue)return null;
 const target=cue.target;let p;
 if(target==='guest-lin'){const v=s.visitors.find(v=>v.guest==='lin');if(!v)return null;const a=presentation(v,t,{reduced:reduced.matches});p=[a.x,a.y-61];}
 else if(STAFF_X[target])p=[STAFF_X[target],65];
 else if(target==='machine')p=[284,76];
 else if(target==='letter')p=[277,64];
 else if(target==='jar')p=[SPOTS.jar[0],SPOTS.jar[1]-24];
 else if(target==='build-display')p=[130,102];
 else if(target==='decorate-window')p=compact?[173,52]:[18,72];
 else if(target?.startsWith('gift-')){const id=target.slice(5),gift=s.collection.pending[id];if(!gift)return null;const a=giftPoint(id,gift.latest.takeaway);p=[a[0],a[1]-22];}
 if(!p||p[0]<view.box.x||p[0]>view.box.x+view.box.width||p[1]<view.box.y||p[1]>view.box.y+view.box.height)return null;
 return [Math.max(view.box.x+6,Math.min(view.box.x+view.box.width-6,p[0])),Math.max(view.box.y+6,Math.min(view.box.y+view.box.height-6,p[1]))];
}
function drawCue(t){
 const p=cueAnchor(sceneCue,lastState,t);wrap.dataset.lessonCue=p?JSON.stringify({id:sceneCue.id,target:sceneCue.target,x:p[0],y:p[1]}):'';
 if(!p)return;const [x,y]=p,cream='#fff0c1',ink='#67442e';
 // Tiny complete glyphs are drawn in room coordinates, not on hitbox corners.
 if(sceneCue.icon==='letter'){
  // Tuck the note into the wall shelf, above every visitor route.
  r(x-8,y-5,16,11,ink);r(x-7,y-4,14,9,cream);r(x-7,y+3,14,2,'#e9bf7e');
  for(let n=0;n<3;n++){r(x-7+n*2,y-3+n,2,1,'#b57640');r(x+5-n*2,y-3+n,2,1,'#b57640')}
  r(x-2,y-1,4,3,'#9b3b37');r(x-1,y-2,2,5,'#b4453b');r(x-1,y-1,1,1,cream);
  if(!reduced.matches)spark(x+9,y-5,t);
  return;
 }
 if(sceneCue.icon==='spark'){spark(x,y,t);return;}
 r(x-5,y-5,10,9,ink);r(x-4,y-4,8,7,cream);
 if(sceneCue.icon==='book'){r(x,y-4,1,7,ink);r(x-3,y-2,2,1,'#79936d');r(x+2,y,1,1,'#79936d');}
 else if(sceneCue.icon==='brush'){r(x-2,y-2,4,2,'#b67c7c');r(x-1,y,2,3,ink);}
 else{r(x-2,y-2,4,4,'#aa7951');r(x+2,y-1,2,2,ink);r(x-3,y+3,6,1,ink);}
}
export function setSceneCue(cue){if(JSON.stringify(sceneCue)===JSON.stringify(cue))return;sceneCue=cue;if(lastState)updateScene(lastState,lastMode,false);}
export function clearSceneFeedback(){clearTimeout(textTimer);textEffect?.remove();textEffect=null;effects.length=0;decorAttention=null;}
export function highlightDecor(id){const slot=DECOR[id]?.slot;if(!slot)return;decorAttention={p:({window:[48,57],seat:[24,181],wall:[173,72],rug:[206,181],garland:[50,36],style:[138,143],nook:[28,134]})[slot],at:performance.now()};paint(performance.now());}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function ready(img){return img?.complete&&img.naturalWidth>0;}
function loadImage(key,path){const img=new Image();images[key]=img;img.onload=()=>{if(path.includes('seats-'))registerRoomThumb(path.split('/').pop(),img);spriteCache.clear();roomKey='';if(key==='seated')scanSeated(img);if(['people','walk','seated','transitions','linTransitions'].includes(key))actorArt=buildActors(images);if(actorArt){
  wrap.dataset.actorMetrics=JSON.stringify(actorArt.metrics);
  for(const [id,bank] of Object.entries(actorArt.guests))registerPortrait(id,bank.front);
 }paint(performance.now());};img.onerror=()=>{wrap.dataset.assetError=key;};img.src=new URL(path,import.meta.url).href;}
function scanSeated(img){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);const data=g.getImageData(0,0,c.width,c.height).data;seatedFrames=[];for(let i=0;i<3;i++){let x0=c.width,y0=c.height,x1=0,y1=0;for(let y=0;y<c.height;y++)for(let x=Math.floor(i*c.width/3);x<Math.floor((i+1)*c.width/3);x++)if(data[(y*c.width+x)*4+3]>100){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}seatedFrames.push([x0,y0,x1-x0+1,y1-y0+1]);}wrap.dataset.seatedFrames=JSON.stringify(seatedFrames);}
function r(x,y,w,h,color){wctx.fillStyle=swatch(color);wctx.fillRect(Math.round(x),Math.round(y),w,h);}
function item(kind,x,y,options={}){
 const style=lastState?.shop.equipped.style;
 drawProp(wctx,kind,x,y,style?{...options,style}:options);
}
function steam(x,y,t){if(lastState.paused||reduced.matches)return;const step=Math.floor(t*3)%5;r(x,y-step,1,2,'#fbe3ad');r(x+1,y-step-3,2,1,'#fbe3ad');}
function spark(x,y,t){if(Math.floor(t)%5>1||reduced.matches)return;r(x-1,y-2,2,5,'#f1d49a');r(x-2,y-1,4,2,'#fff4bf');}
function character(id,row,height,seated=false){const img=seated?images.seated:images.people,frame=seated?seatedFrames[PEOPLE[id]-2]:FRAMES[PEOPLE[id]+row*5];if(!ready(img)||!frame)return;const key=(seated?'s':'w')+id+'-'+row+'-'+height;let cached=spriteCache.get(key);if(!cached){const [sx,sy,sw,sh]=frame;cached=document.createElement('canvas');cached.width=Math.round(sw/sh*height);cached.height=height;const c=cached.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(img,sx,sy,sw,sh,0,0,cached.width,height);setPixels(c,false,true);if(id==='ajie'&&row===0&&height===58)colorYang(c);if(row===0)registerPortrait(id,cached);spriteCache.set(key,cached);}return cached;}
function sprite(id,row,x,feet,height=55,flip=false,seated=false){const cached=character(id,row,height,seated);if(!cached)return;wctx.save();wctx.translate(Math.round(x),Math.round(feet));if(flip)wctx.scale(-1,1);wctx.drawImage(cached,-Math.round(cached.width/2),-height);wctx.restore();}
function atTable(p){return p.atChair&&['bend','lower','seated'].includes(p.pose)}
function drawGuest(v,p,t,hop=0){const bank=actorArt?.guests[v.guest];if(!bank){sprite(v.guest,0,p.x,p.y-hop,p.seated?58:55,p.flip,p.seated);return;}
 const im=p.pose==='walk'?bank.walk[reduced.matches?1:walkKey({phaseStart:0},p.gaitTime)]:p.pose==='seated'?bank.seat:p.pose==='profile'?bank.stand:bank[p.pose];
 const height=p.sitProgress==null?im.height:55+(bank.seat.height-55)*p.sitProgress;
 wctx.save();wctx.translate(Math.round(p.x),Math.round(p.y-hop));if(p.flip)wctx.scale(-1,1);wctx.translate(-Math.round(im.width/2),-Math.round(height));
 if(v.guest==='lin'&&atTable(p))room.painter.linBehind(im);
 else if(p.pose==='seated')room.painter.seated(im,v.guest,Math.max(0,t-v.phaseStart-SIT_SECONDS),reduced.matches||v.phase!=='seat',lastState.collection.decor.includes('sleeve'),lastState.shop.equipped.nook==='reading'?lastState.stories.book:null);
 else wctx.drawImage(im,0,0);wctx.restore();}

export function initScene(container){wrap=container;wrap.classList.add('pixel-scene');wrap.innerHTML='<canvas class="scene" width="320" height="200" role="img" aria-label="像素咖啡店：伙伴在吧台忙碌，熟客在窗边坐着休息"></canvas><div class="world-controls" aria-label="店里的物件"></div>';
 canvas=wrap.querySelector('canvas');ctx=canvas.getContext('2d',{alpha:false});world=document.createElement('canvas');world.width=W;world.height=H;wctx=world.getContext('2d',{alpha:false});back=document.createElement('canvas');back.width=W;back.height=H;bctx=back.getContext('2d',{alpha:false});room=makeRoom(bctx,wctx);layer=wrap.querySelector('.world-controls');loadImage('room','./assets/cafe-pixel.png');loadImage('bar','./assets/counter-room-v0108.png');loadImage('repair','./assets/cafe-repair-v0103.png');loadImage('cushion_moss','./assets/seats-moss-v0104.png');loadImage('cushion_caramel','./assets/seats-caramel-v0104.png');loadImage('gift_cushion','./assets/seats-patchwork-v0104.png');loadImage('curtain_gold','./assets/window-gold-v0103.png');loadImage('curtain_green','./assets/window-sage-v0103.png');loadImage('rackSpace','./assets/rack-space-v0105.png');loadImage('walk','./assets/customers-profile-v0111.png');loadImage('transitions','./assets/customers-transitions-v0112.png');loadImage('linTransitions','./assets/lin-transitions-v0113.png');loadImage('people','./assets/people-pixel.png');loadImage('seated','./assets/customers-seated-v010.png');
 wrap.dataset.nativeProps=JSON.stringify(SIZES);wrap.dataset.counterLayout=JSON.stringify({left:102,right:320,top:109,front:121,flowers:[83,114],prep:SPOTS.prep,display:SPOTS.display,rack:SPOTS.rack,practice:SPOTS.practice,jar:SPOTS.jar});loadPropArt().then(()=>{wrap.dataset.propArt='0.18.1';paint(performance.now());}).catch(e=>{wrap.dataset.assetError=e.message;});
 new ResizeObserver(()=>{if(lastState)updateScene(lastState,lastMode,false);}).observe(wrap);function frame(now){const moving=lastState&&!lastState.paused&&!reduced.matches&&lastState.visitors.some(v=>(['approach','walkSeat','leave'].includes(v.phase)||v.phase==='seat'&&lastState.seconds-v.phaseStart<SIT_SECONDS)),fps=document.body.classList.contains('panel-open')?4:moving?24:12;if(!document.hidden&&now-lastPaint>=1000/fps){lastPaint=now;paint(now);}requestAnimationFrame(frame);}requestAnimationFrame(frame);
}
function layout(camera){compact=camera==='bar';view=viewport(wrap.clientWidth,wrap.clientHeight,camera);wrap.dataset.camera=camera;wrap.dataset.view=JSON.stringify(view);canvas.width=Math.max(1,Math.round(view.width));canvas.height=Math.max(1,Math.round(view.height));ctx.imageSmoothingEnabled=false;}
function point(x,y){return project(view,x,y);}
function button(id,x,y,options){let b=layer.querySelector('[data-world-id="'+id+'"]');if(!b){b=document.createElement('button');b.dataset.worldId=id;b.className='world-button';layer.append(b);}options.title=tr(options.title);b.dataset.hint=options.title;b.setAttribute('aria-label',options.title);if(options.collect)b.dataset.collect=options.collect;else delete b.dataset.collect;if(options.panel)b.dataset.panel=options.panel;else delete b.dataset.panel;const html=options.html||'';if(b.innerHTML!==html)b.innerHTML=html;const box=hitBox(view,wrap.clientWidth,wrap.clientHeight,x,y,options.w||20,options.h||20,options.min||22);Object.assign(b.style,{left:box.x+'px',top:box.y+'px',width:box.width+'px',height:box.height+'px'});return b;}
function sceneTime(now){return lastState.seconds+(lastState.fraction||0)+(lastState.paused||reduced.matches?0:Math.min(1,Math.max(0,(now-receivedAt)/1000)));}
function practiceShift(s,id){
 return s.visitors.some(v=>v.employee===id&&['brew','collect'].includes(v.phase))?(id==='ajie'?-9:9):0;
}
function giftPoint(id,takeaway){return takeaway&&id!=='lin'?RACK_GIFTS[id]:GIFT_SPOTS[id];}
function giftKind(s,p){return p.kinds.find(k=>!s.collection.decor.includes(k))||p.kinds[0];}
function composeRoom(s,sky){
 const key=JSON.stringify([s.shop.equipped,s.shop.parts,s.shop.unlocked,s.shop.snack,s.collection.decor,sky,!!s.collection.pending.chen?.latest.takeaway,!!s.collection.pending.yu?.latest.takeaway]);
 if(key===roomKey)return;
 room.prepare(s,sky);
 lightMap(lightCanvas.getContext('2d'),sky);
 wrap.dataset.sky=sky.stage+(sky.snow?'雪':sky.rain?'雨':'晴');
 const d=s.shop.equipped;
 wrap.dataset.roomLayers=JSON.stringify({...d,parts:s.shop.parts,seatCount:d.seat?3:0,repairReady:ready(images.repair)});
 roomKey=key;
}
// Draw each guest's hands and dish with their own table, before foreground guests.
function drawDining(i,actors,t,s){
 const seat=DINING[i],actor=actors.find(a=>a.v.guest===seat.id);
 room.tabletop(i);
 if(!actor)return;
 const {v,p,hop}=actor;
 if(atTable(p)&&v.guest==='lin'){
  room.painter.linHands(p.x,seat.table[1],Math.max(0,t-v.phaseStart-SIT_SECONDS),
   reduced.matches||v.phase!=='seat'||!p.seated,s.collection.decor.includes('sleeve'),hop);
 }else if(atTable(p)){
  const a=actorArt?.guests[v.guest]?.seat,h=a?.height||58,w=a?.width||34;
  wctx.save();wctx.beginPath();wctx.rect(p.x-w/2,p.y-h*.55,w,seat.table[1]+6-(p.y-h*.55));wctx.clip();
  drawGuest(v,p,t,hop);wctx.restore();
 }
 const gift=s.collection.pending[seat.id];
 if(p.seated&&v.snack&&(!gift||gift.latest.takeaway)){
  if(i===0||!room.plated(v.snack))item(v.snack,...seat.dish);
 }
}
function paint(now){
 if(!ctx||!lastState)return;
 const s=lastState,trim=finishes[finishFor(s.shop,'floor')],t=sceneTime(now),sky=ambience(s,phase(s)),calm=reduced.matches||s.paused,clock=reduced.matches?0:t;
 wctx.imageSmoothingEnabled=false;composeRoom(s,sky);
 const actors=s.visitors.map(v=>({v,p:presentation(v,t,{reduced:reduced.matches}),hop:(cheers.get(v.guest)||0)>now&&Math.floor(t*6)%2?1:0}));
 room.background();
 weatherPixels(wctx,clock,sky,true);room.window();
 if(!compact){
  wrap.dataset.cat=drawCat(wctx,clock,(now-lastPet)/1000,sky.stage==='灯下',calm);
 }else wrap.dataset.cat='';
 if(s.shop.equipped.nook==='reading')readingShelf(r,s.stories.book,s.shop.equipped.style);
 const duties={};
 for(const [id,x] of Object.entries(STAFF_X)){
  const action=workPose(s,id,t,reduced.matches),portrait=character(id,0,58);
  duties[id]=action.stage;
  if(portrait)room.painter.employee(portrait,id,room.apron(),clock,action,reduced.matches,!!s.collection.practice[id]);
  const tr=s.employees[id].training;
  if(tr){r(x-13,62,26,3,'#4d3028');r(x-12,63,Math.round(24*(1-tr.remaining/tr.total)),1,'#e7c68a');}
 }
 wrap.dataset.work=JSON.stringify(duties);
 if(!calm&&s.visitors.some(v=>v.phase==='brew')){steam(287,85,t);steam(291,82,t+.6);r(278,94,2,2,Math.floor(t*2)%2?'#ffcd70':'#b36a42');}
 room.cabinet();
 const fill=s.collection.jar<=0?0:s.collection.jar<25?1:s.collection.jar<80?2:3;wrap.dataset.jarLevel=String(fill);const jarEffect=effects.find(e=>e.kind==='jar'&&now-e.at<450),nudge=jarEffect&&!reduced.matches?Math.round(Math.sin((now-jarEffect.at)/450*Math.PI)*2):0;room.jar(fill,nudge);
 for(const [id,[x,y]]of Object.entries(SPOTS.practice)){
  const p=s.collection.practice[id],tr=s.employees[id].training;
  if(p){const dx=practiceShift(s,id);
   item(p.snack||'cup',x+dx,y,{flavor:recipe(s,p.recipe).flavor});spark(x+dx+6,y-12,t);
  }else if(tr?.kind==='snack'&&duties[id]==='training')item(tr.snack,x,y);
 }
 wrap.dataset.guests=JSON.stringify(actors.map(({v,p})=>({id:v.guest,phase:v.phase,x:p.x,y:p.y,seated:p.seated,frame:p.pose,flip:p.flip,atChair:p.atChair,sitProgress:p.sitProgress,height:actorArt?.guests[v.guest]?.[p.seated?'seat':'stand']?.height})));
 const layers=DINING.map((seat,i)=>({depth:seat.depth,draw:()=>drawDining(i,actors,t,s)}));
 const yu=actors.find(a=>a.v.guest==='yu');
 layers.push({depth:SOFA.depth,draw:()=>room.sofa(!!yu?.p.seated)});
 layers.push({depth:SOFA.side[1],draw:()=>{
  const free=!s.collection.pending.yu||s.collection.pending.yu.latest.takeaway;
  const snack=yu?.p.seated&&yu.v.snack;
  room.side(free&&!snack,s.focus.phase==='rest',clock);
  if(free&&snack)item(snack,...SOFA.dish);
 }});
 if(has(s,'takeaway'))layers.push({depth:SPOTS.rack[1],draw:()=>room.rack()});
 for(const {v,p,hop}of actors)layers.push({depth:p.y,draw:()=>{if(!p.atChair){r(p.x-9,p.y-1,18,2,'#613c2848');r(p.x-6,p.y+1,12,1,'#613c2828');}drawGuest(v,p,t,hop);if(p.atChair&&v.guest==='yu')room.sofaFront();if(v.takeaway&&['collect','leave'].includes(v.phase))item('bag',p.x+10*p.handSide,p.y-11);}});
 for(const [id,p]of Object.entries(s.collection.pending)){const [x,y]=giftPoint(id,p.latest.takeaway);layers.push({depth:(p.latest.takeaway&&id!=='lin'?SPOTS.rack[1]:id==='yu'?SOFA.side[1]:DINING.find(d=>d.id===id).depth)+.1,draw:()=>{item('parcel',x,y,{guest:id});spark(x+8,y-14,t);}});}
 layers.sort((a,b)=>a.depth-b.depth);for(const layer of layers)layer.draw();
 for(let i=effects.length-1;i>=0;i--){const e=effects[i],age=(now-e.at)/1000;if(age>1.2){effects.splice(i,1);continue;}if(reduced.matches)continue;if(e.kind==='tip'){const f=Math.min(1,age/.6);item('coin',e.x+(SPOTS.jar[0]-e.x)*f,e.y+(SPOTS.jar[1]-10-e.y)*f-Math.sin(f*Math.PI)*18);}else if(e.money){for(let j=0;j<4;j++){const f=Math.max(0,Math.min(1,(age-j*.07)/.7));item('coin',e.x+(view.x+12-e.x)*f,e.y+(view.y-5-e.y)*f-Math.sin(f*Math.PI)*15);}}}
 drawCue(t);
 if(decorAttention&&now-decorAttention.at<1200){const [x,y]=decorAttention.p;if(reduced.matches||Math.floor((now-decorAttention.at)/200)%2===0){spark(x-8,y-5,0);spark(x+8,y+5,0);}}
 wctx.drawImage(lightCanvas,0,0);
 ctx.imageSmoothingEnabled=false;ctx.fillStyle=trim?.deep||'#965d37';ctx.fillRect(0,0,canvas.width,canvas.height);const floor=Math.round(155-view.y);ctx.fillStyle=trim?.wood||'#ac6d43';ctx.fillRect(0,floor,canvas.width,canvas.height-floor);ctx.fillStyle=trim?.shade||'#835331';for(let x=(-view.x)%32;x<canvas.width;x+=32)ctx.fillRect(Math.round(x),0,1,Math.max(0,floor));ctx.fillStyle=trim?.bark||'#8c5534';for(let y=(200-view.y)%20;y<canvas.height;y+=20)if(y>floor)ctx.fillRect(0,Math.round(y),canvas.width,1);
 // Continue the timber trim at both sides without repeating the pools of lamp light.
 const left=Math.round(-view.x),right=left+W;
 for(const x of [left-5,right]){
  ctx.fillStyle=trim?.ink||'#522b28';ctx.fillRect(x,0,5,canvas.height);
  ctx.fillStyle=trim?.shade||'#83432b';ctx.fillRect(x+1,0,3,canvas.height);
  ctx.fillStyle=trim?.lit||'#b35e35';ctx.fillRect(x+1,0,1,canvas.height);
 }
 ctx.drawImage(lightCanvas,0,0,1,1,0,0,canvas.width,canvas.height);
 ctx.drawImage(world,Math.round(-view.x),Math.round(-view.y));
}
function smallMoney(n){return n>=1000?(n/1000).toFixed(1)+'k':String(n);}
function floatText(text,x,y){if(document.body.classList.contains('panel-open'))return;clearTimeout(textTimer);textEffect?.remove();const p=point(x,y);textEffect=document.createElement('span');textEffect.className='scene-feedback';textEffect.textContent=tr(text);Object.assign(textEffect.style,{left:Math.max(2,Math.min(wrap.clientWidth-48,p[0]-24))+'px',top:Math.max(3,Math.min(wrap.clientHeight-18,p[1]-20))+'px'});wrap.append(textEffect);textTimer=setTimeout(()=>{textEffect?.remove();textEffect=null;},1000);}
export function updateScene(s,camera='full',newPacket=true){if(!canvas)return;const now=performance.now();if(newPacket)receivedAt=now;const initial=!lastState;lastState=s;lastMode=camera;layout(camera);layer.inert=document.body.classList.contains('previewing');
 if(s.collection.lastTip&&s.collection.lastTip.at!==lastTipAt){lastTipAt=s.collection.lastTip.at;if(!initial){const v=s.visitors.find(v=>v.guest===s.collection.lastTip.guest),p=v?presentation(v,s.seconds,{reduced:reduced.matches}):{x:208,y:158};effects.push({kind:'tip',x:p.x,y:p.y-20,at:now});}}
 const keep=new Set();const add=(id,x,y,o)=>{keep.add(id);return button(id,x,y,o);};
 if(!compact){const cat=add('cat',59,101,{title:'毛栗 · 摸摸店猫',w:34,h:21,min:21});cat.dataset.pet='cat';}
 if(!compact){const name=s.activeRecipe?recipe(s,s.activeRecipe).name:'街角拿铁',display=drink(name),latin=en()&&/^[ -~]+$/.test(display),chars=Array.from(display),split=latin?(display.indexOf(' ')>0?display.indexOf(' '):chars.length<=7?chars.length:7):2;const b=add('menu',134,66,{panel:'menu',title:en()?'Menu · '+display:'黑板 · '+name,w:44,h:38,min:32,html:'<span class="blackboard-name"><span>'+esc(chars.slice(0,split).join(''))+'</span><span>'+esc(chars.slice(split,latin?14:4).join('').trim())+'</span></span>'});const label=b.firstElementChild,pt=point(117,52);Object.assign(label.style,{left:(pt[0]-parseFloat(b.style.left))+'px',top:(pt[1]-parseFloat(b.style.top))+'px',width:(34*view.scale)+'px',height:(28*view.scale)+'px'});const font=view.scale>=2?20:10;label.style.fontSize=font+'px';for(const line of label.children){line.style.lineHeight=(font+1)+'px';if(latin){line.style.letterSpacing='0';line.style.width='max-content';line.style.transform='scaleX('+Math.min(1,32*view.scale/Math.max(1,line.scrollWidth))+')'}}}
 if(!compact&&s.shop.equipped.nook==='reading')add('reading',31,135,{title:'窗下阅读角 · 选一本书',w:48,h:19,min:18}).dataset.story='chen';
 add('ajie',STAFF_X.ajie,85,{panel:'staff',title:'小羊 · 看看伙伴',w:27,h:28});add('xiaoman',STAFF_X.xiaoman,85,{panel:'staff',title:'小鱼 · 看看伙伴',w:27,h:28});add('register',310,105,{panel:'notebook',title:'手记 · 零钱 ¥'+s.cash,w:16,h:18,min:18});add('machine',284,96,{panel:'brew',title:'咖啡机 · 调一杯',w:28,h:30,min:24});
 if(has(s,'display'))add('display',127,103,{panel:'bakery',title:'点心柜 · 点开近看，换一款小吃',w:43,h:31,min:20});
 if(has(s,'prep'))add('prep',169,106,{panel:'bakery',title:'备餐台 · 近看今日小吃',w:36,h:26,min:18});
 add('jar',SPOTS.jar[0],SPOTS.jar[1]-8,{collect:'jar',title:s.collection.jar?'小费罐 · 收下 ¥'+s.collection.jar:'小费罐 · 客人会慢慢攒起来',w:20,h:22,min:22});
 for(const [id,p] of Object.entries(s.collection.practice)){const [x,y]=SPOTS.practice[id];add('practice-'+id,x+practiceShift(s,id),y-5,{collect:'practice-'+id,title:(id==='ajie'?'小羊':'小鱼')+'的'+(p.snack?'练习小吃':'练习杯'),w:18,h:18,min:18});}
 for(const [id,p] of Object.entries(s.collection.pending)){const [x,y]=giftPoint(id,p.latest.takeaway);if(!compact||p.latest.takeaway)add('gift-'+id,x,y-6,{collect:'gift-'+id,title:CUSTOMERS[id].name+'的'+GIFTS[giftKind(s,p)].name+' · '+p.count+' 份',w:17,h:19,min:18});}
 const cuePoint=cueAnchor(sceneCue,s,sceneTime(now));
 if(cuePoint&&sceneCue.target==='letter')add('letter',...cuePoint,{title:sceneCue.hint,w:22,h:16,min:18});
 if(cuePoint&&['guest-lin','build-display','decorate-window'].includes(sceneCue.target)){
  const person=sceneCue.target==='guest-lin';
  const b=add(sceneCue.target,cuePoint[0],cuePoint[1]+(person?20:0),{title:sceneCue.hint,w:person?30:18,h:person?58:18,min:22});b.dataset.lessonAction=sceneCue.action;
 }
 for(const b of [...layer.children])if(!keep.has(b.dataset.worldId))b.remove();paint(now);
}
export function showPickup(pickup){const now=performance.now();if(pickup.guest)cheers.set(pickup.guest,now+1600);const p=pickup.kind==='jar'?SPOTS.jar:pickup.kind==='practice'?SPOTS.practice[pickup.employee]:giftPoint(pickup.guest,pickup.takeaway);effects.push({kind:pickup.kind,x:p[0],y:p[1],money:pickup.money||0,at:now});floatText(pickup.money?'+¥'+smallMoney(pickup.money):'尝过啦',p[0],p[1]);}
export function showPurchase(purchase){if(purchase.kind==='decor')highlightDecor(purchase.id);else{const p=purchase.id==='takeaway'?[296,146]:purchase.id==='prep'?SPOTS.prep:SPOTS.display;decorAttention={p,at:performance.now()};}cheers.set('lin',performance.now()+1200);}
