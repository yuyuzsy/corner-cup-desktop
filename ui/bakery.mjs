import {setPixels} from './pixel-light.mjs';
import {pastry} from './pastries.mjs';
import {has,availableSnacks,SNACKS} from '../shop.mjs';
import {itemArt} from './pixel-art.mjs';
import {loadPropArt,drawDetailedProp} from './prop-art.mjs';

export function bakeryKey(s,tab){return JSON.stringify([tab,s.shop.snack,s.shop.unlocked,Object.values(s.employees).map(e=>[e.knownSnacks,!!e.training])]);}
export function bakeryView(s,tab='display'){
 if(!has(s,'display'))return '<div class="empty-upgrade">'+itemArt('display')+'<h2>给吧台添一个点心柜</h2><button class="primary" data-panel="shop">去小店解锁</button></div>';
 const snack=s.shop.snack,food=SNACKS[snack],options=availableSnacks(s);
 return `<div class="bakery-view"><nav class="subtabs bakery-tabs" aria-label="近看设施"><button data-bakery-tab="display" class="${tab==='display'?'active':''}">点心柜</button>${has(s,'prep')?`<button data-bakery-tab="prep" class="${tab==='prep'?'active':''}">备餐台</button>`:''}</nav>
 <canvas id="bakery-canvas" width="320" height="136" class="bakery-stage" role="img" aria-label="${tab==='prep'?'备餐台':'点心柜'}近景：${food?food.name:'空托盘，今天只卖咖啡'}"></canvas>
 <div class="bakery-choices${options.length>2?' expanded':''}" role="group" aria-label="今天陈列的小吃">${options.map(id=>`<button data-snack="${id}" data-key="bakery-${id}" aria-pressed="${snack===id}" class="${snack===id?'selected':''}">${itemArt(id)}<span>${SNACKS[id].short}<small>¥${SNACKS[id].price}</small></span></button>`).join('')}<button data-snack="none" data-key="bakery-none" aria-pressed="${!snack}" class="${!snack?'selected':''}"><span>${options.length>2?'收起点心':'只卖咖啡'}</span></button></div>
 <div class="bakery-caption"><span>${food?food.name+' · '+Object.entries(s.employees).map(([id,e])=>(id==='ajie'?'小羊':'小鱼')+(e.knownSnacks.includes(snack)?'会做':'待练习')).join(' / '):'托盘收好，今天专心做咖啡。'}</span>${food?'<button class="plain-link" data-panel="staff">教伙伴做</button>':''}</div></div>`;
}
let resize;
export async function paintBakery(canvas,s,tab){
 if(!canvas)return;await loadPropArt();if(!canvas.isConnected)return;
 resize?.disconnect();
 const repaint=()=>drawBakery(canvas,s.shop.snack,tab);
 resize=new ResizeObserver(repaint);resize.observe(canvas);repaint();
}
function drawBakery(canvas,snack,tab){
 if(!canvas.isConnected||!canvas.clientHeight)return;
 const aspect=canvas.clientWidth/canvas.clientHeight;
 canvas.width=Math.max(320,Math.round(136*aspect));canvas.height=Math.max(136,Math.round(320/aspect));
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 const left=Math.round((canvas.width-320)/2),top=Math.round((canvas.height-136)/2);
 c.translate(left,top);
 const band=(y,h,col)=>{c.fillStyle=col;c.fillRect(-left,y,canvas.width,h)};
 band(-top,99+top,'#aa6c40');band(99,29,'#dcaa65');band(99,3,'#edc181');band(128,canvas.height,'#6f4027');band(129,3,'#b77a43');
 for(let x=-Math.ceil(left/40)*40;x<320+left;x+=40){
  c.fillStyle='#945935';c.fillRect(x,-top,2,99+top);c.fillStyle='#b9814c';c.fillRect(x+2,-top,1,99+top);
 }

 const showPlate=!!snack&&tab==='display';
 const center=showPlate?90:160;
 c.fillStyle='#8c572e';c.fillRect(center-81,121,162,3);
 const kind=tab==='prep'?'prep':'display',k=kind==='prep'?7:4;
 c.save();c.translate(center,123);c.scale(k,k);drawDetailedProp(c,kind,0,0,{snack:snack});c.restore();
 if(showPlate){
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  // Warm walnut shelf, jars, and a fluted ivory cake stand.
  r(184,25,136,6,'#67351f');r(184,23,136,3,'#e1a15e');
  for(const x of [198,228,258,288]){
   r(x,5,21,18,'#643522');r(x+1,7,19,15,'#c99258');r(x+3,11,15,10,x===258?'#6a7449':'#884625');
   r(x+4,8,2,10,'#f9d59c');r(x+2,2,17,4,'#653822');r(x+3,3,14,2,'#de9855');
  }
  r(193,117,108,5,'#aa683d');r(218,113,58,7,'#794326');r(222,112,50,5,'#fff0c1');
  r(234,100,26,13,'#ae7045');r(237,102,19,12,'#edc589');r(237,103,7,10,'#ffe9b7');
  r(194,97,106,7,'#77412b');r(187,92,120,7,'#854928');r(190,91,114,6,'#e3ac72');
  r(193,87,108,6,'#ffecb4');r(201,85,92,4,'#f8d498');
  for(let x=196;x<300;x+=10)r(x,95,5,3,'#ffe6b2');
  if(!pastry(c,snack,197,35,100,60)){
   c.save();c.translate(247,98);c.scale(7,7);drawDetailedProp(c,snack,0,0);c.restore();
  }
 }
 setPixels(c);
 canvas.dataset.contentSnack=snack||'none';canvas.dataset.facility=kind;canvas.dataset.ready='true';
}
