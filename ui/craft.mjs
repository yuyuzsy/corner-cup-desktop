import {localize} from './i18n.mjs';
import {methodName,matchRecipe} from '../recipe-book.mjs';
import {tasting} from '../engine.mjs';
const ink='#49252a',ivory='#fff1ca';
const op={
 filter:['手冲'], 
 orange:['挤鲜橙','点橙子，一次挤一瓣','挤一瓣','再挤一瓣','三瓣最清爽，搭可颂'],
 hazel:['烘榛果','开火，指针到喜欢的焙度时停','开火','停火','中焙配抹茶卷'],
 mocha:['打可可泡','绕碗画圈，或点下方打泡','打一圈','再打一圈','厚泡配草莓蛋糕']
};
export const titleFor=f=>op[f]?.[0]||'添奶';
const rect=(x,y,w,h,t)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+t+'"/>';
const path=(d,t)=>'<path d="'+d+'" fill="'+t+'"/>';
function art(f,n,angle){
 const r=rect,p=path;
 let body=r(8,48,48,3,'#99532f')+r(13,51,38,1,'#c18343');
 if(f==='orange'){
  body+=p('M18 29H46V43H43V48H21V43H18Z',ink)+r(20,31,24,11,ivory)+r(23,42,18,4,ivory)
    +r(22,39-n*2,20,3+n*2,'#f59631')+r(23,41,18,5,'#dc6926')+r(21,32,2,8,'#fff9e2');
  for(let i=0;i<3;i++)body+=r(26+i*5,42,3,2,i<n?'#fff39e':'#99532f');
  body+='<g class="citrus">'+p('M16 9H48V15H46V20H42V23H37V25H27V23H22V20H18V15H16Z',ink)
   +p('M18 11H46V15H44V19H40V21H36V23H28V21H24V19H20V15H18Z','#ff9e21')+r(19,11,26,4,'#ffe999')+r(22,14,20,4,'#ffb832')+r(26,18,12,2,'#ffcf4d')+r(31,11,2,10,ivory);
  for(let i=0;i<4;i++)body+=r(27-i,12+i*2,2,2,ivory)+r(35+i,12+i*2,2,2,ivory);
  body+=r(39,7,9,2,'#496139')+r(42,5,8,2,'#758450')+'</g>';
  if(n)body+='<g class="juice">'+r(28,26,2,4,'#ffb52e')+r(36,24,2,3,'#e47827')+'</g>';
 }else if(f==='hazel'){
  body+=r(14,40,36,9,ink)+r(16,42,32,5,'#3b6452')+r(19,43,9,2,'#8ba071')+r(40,42,5,4,'#e7b460');
  for(let i=0;i<4;i++)body+=r(20+i*7,33,4,7,'#c75429')+r(21+i*7,35,2,5,'#ffd65a');
  body+=r(42,25,18,5,ink)+r(48,26,11,2,'#bd6c39')+p('M7 22H48V31H45V34H40V36H14V34H10V31H7Z',ink)+r(10,25,35,5,'#805044')+r(13,30,29,3,'#ac6541')+r(14,30,18,1,'#f4b65d');
  for(const [x,y] of [[11,18],[29,17],[20,15],[36,19],[15,22],[25,21]]){
   body+=r(x+1,y,7,8,ink)+r(x,y+2,9,5,ink)+r(x+1,y+2,7,4,['#dca154','#dd9140','#ae5328','#6c3226'][n])+r(x+2,y+1,4,2,['#ffdb8d','#faca74','#e89d57','#bf7143'][n]);
  }
  if(n)body+='<g class="aroma">'+r(18,7,2,5,ivory)+r(20,4,2,3,ivory)+r(32,6,2,6,ivory)+'</g>';
 }else{
  body+=p('M9 17H13V14H19V12H44V14H50V17H55V36H52V42H47V46H42V49H22V46H17V42H12V36H9Z',ink)
   +p('M11 23H53V35H50V41H45V44H40V47H24V44H19V41H14V35H11Z','#598369')+r(16,34,4,5,'#bace8f')+r(26,42,14,3,'#386253')
   +r(11,18,42,12,ivory)+r(15,16,34,16,ivory)+r(20,14,23,20,ivory)+r(14,20,36,8,'#793829')+r(18,18,28,12,'#8b432d')+r(22,17,20,14,'#984d32');
  for(let i=0;i<5+n*4;i++){
   const a=angle+i*.84,rad=15-i*.65;
   body+=r(Math.round(31+rad*Math.cos(a)),Math.round(23+rad*.43*Math.sin(a)),n>1?5:3,n>2?4:2,i%3?'#ebaf73':ivory);
  }
  const x=Math.round(32+11*Math.cos(angle)),y=Math.round(23+5*Math.sin(angle));
  for(let i=0;i<10;i++)body+=r(x+i,y-i*2,5,3,ink)+r(x+i+1,y-i*2,3,2,'#ebb668');
 }
 return '<svg viewBox="0 0 64 54" shape-rendering="crispEdges" aria-hidden="true">'+body+'</svg>';
}
export function workshop(f){
 return '<div class="brew-stage craft"><button id="craft-pad" class="brew-counter" aria-label="'+titleFor(f)+'"></button><div class="milk-controls"><div class="craft-meter" id="craft-meter"><b></b><b></b><b></b><i></i></div><strong id="craft-name" aria-live="polite"></strong><p id="craft-hint"></p><button id="start-over" class="plain-link">重新做</button></div></div>';
}
export function bindCraft(f,state,initial,onChange){
 if(f==='filter')return bindFilter(initial,onChange);
 const get=id=>document.getElementById(id),pad=get('craft-pad'),action=get('craft-action'),meter=get('craft-meter'),taste=get('taste');
 let n=initial? (f==='mocha'?tasting(initial,f).level:4-tasting(initial,f).level):0;
 let started=null,angle=n*1.6,frame=0,last=null,travel=0,grab=null;
 const roast=()=>{const v=((performance.now()-started)/1800)%2;return Math.min(.999,v>1?2-v:v);};
 function paint(){
  const active=started!==null,done=n===3&&f!=='hazel',level=f==='mocha'?n:4-n;
  pad.innerHTML=art(f,n,angle);
  const a=n?[0,30,57,82][level]:0;onChange(a);
  const known=n&&matchRecipe(state,f,level);
  get('craft-name').textContent=!n?op[f][1]:methodName(f,level)+' · '+['','轻奶','均衡','浓奶'][level];
  get('craft-hint').textContent=active?'浅焙　 中焙　 深焙':known?'已有配方 · 免费复用':op[f][4];
  action.textContent=active?'现在停火':f==='hazel'&&n?'再烘一次':done?'重新做':op[f][n?3:2];
  action.setAttribute('aria-label',action.textContent);
  pad.setAttribute('aria-label',titleFor(f)+' · '+action.textContent);
  meter.querySelectorAll('b').forEach((el,i)=>el.classList.toggle('filled',f==='hazel'?i===n-1:i<n));
  meter.classList.toggle('heating',active);taste.disabled=!n||active;
  for(const node of [get('craft-name'),get('craft-hint'),action,pad])localize(node);
  get('start-over').hidden=!n||done||f==='hazel';
 }
 function heat(){
  if(!pad.isConnected||started===null||pad.closest('[hidden]'))return;
  const u=roast(),grade=1+Math.floor(u*3);
  if(n!==grade){n=grade;paint();}
  meter.lastElementChild.style.left=(u*98)+'%';frame=requestAnimationFrame(heat);
 }
 function reset(){cancelAnimationFrame(frame);started=null;travel=0;angle=0;n=0;paint();}
 function act(){
  if(f==='hazel'){
   if(started===null){n=0;started=performance.now();heat();return;}
   n=1+Math.floor(roast()*3);cancelAnimationFrame(frame);started=null;
  }else if(n===3){reset();return;}
  else{n++;angle+=2.1;travel=0;}
  paint();
 }
 action.onclick=act;get('start-over').onclick=reset;
 if(f==='mocha'){
  function bearing(e){
   const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width*.5,y=e.clientY-b.top-b.height*.45;
   return Math.hypot(x,y)<6?null:Math.atan2(y,x);
  }
  pad.onpointerdown=e=>{if(e.button||grab!==null)return;grab=e.pointerId;pad.setPointerCapture(grab);last=bearing(e);};
  pad.onpointermove=e=>{
   if(grab!==e.pointerId||n===3)return;
   const now=bearing(e);
   if(last!==null&&now!==null){
    const d=Math.atan2(Math.sin(now-last),Math.cos(now-last));
    if(Math.abs(d)<1.6){
     travel+=d;angle+=d;
     if(Math.abs(travel)>=Math.PI*1.85){travel=0;n++;paint();}
     else pad.innerHTML=art(f,n,angle);
    }
   }
   last=now;
  };
  pad.onlostpointercapture=()=>{grab=null;last=null;};
  pad.onclick=e=>{if(e.detail===0)act();};
 }else pad.onclick=act;
 paint();
}

function bindFilter(initial,onChange){
 const get=id=>document.getElementById(id),pad=get('craft-pad'),action=get('craft-action');
 let n=initial?3:0;
 function paint(){
  const p=path,r=rect;
  let art=r(9,48,46,3,'#99532f')+p('M23 27H41V33H44V36H47V46H44V48H20V46H17V36H20V33H23Z',ink)
   +r(42,31,9,12,ink)+r(45,34,4,6,ivory)+r(25,28,14,9,ivory)+r(22,35,20,10,ivory)+r(19,38,26,7,ivory)
   +r(20,45-3*n,24,3*n,'#713828')+r(23,38,2,6,'#fff6dd')+r(25,45,14,1,'#c78542')
   +r(17,26,30,4,ink)+r(19,27,26,2,'#759984')+p('M14 11H50V17H47V20H44V23H41V27H23V23H20V20H17V17H14Z',ink)
   +p('M16 13H48V16H45V19H42V22H39V25H25V22H22V19H19V16H16Z','#649780')+r(17,13,30,3,'#f1deb3')
   +r(20,13,24,2,'#753e28')+r(24,18,3,3,'#b3c998')+r(27,21,2,3,'#b3c998')+r(33,18,2,6,'#426657');
  if(n>0)art+=r(24,12,15,3,'#bc7238')+r(25,11,4,2,'#f2c583')+r(34,12,3,2,'#f3bf70');
  if(n<3)art+=p('M52 0H63V10H58V7H51V5H39V7H35V3H38V1H52Z',ink)+r(39,3,17,1,'#ce944f')+r(34,7,2,4,'#67acbb');
  else art+='<g class="aroma">'+r(25,4,2,5,ivory)+r(27,1,2,3,ivory)+r(36,5,2,4,ivory)+'</g>';
  pad.innerHTML='<svg viewBox="0 0 64 54" shape-rendering="crispEdges" aria-hidden="true">'+art+'</svg>';
  get('craft-name').textContent=['先润湿咖啡粉','咖啡粉鼓起来了','沿着杯心缓缓注水','手冲完成 · 无奶'][n];
  get('craft-hint').textContent=['点滤杯开始手冲','香气出来了，再注一次水','还差最后一段','程书安喜欢配海盐可颂'][n];
  action.textContent=['润湿咖啡粉','绕圈注水','收尾注水','重新做'][n];
  pad.setAttribute('aria-label',action.textContent);
  get('craft-meter').querySelectorAll('b').forEach((el,i)=>el.classList.toggle('filled',i<n));
  get('taste').disabled=n!==3;
  for(const node of [get('craft-name'),get('craft-hint'),action,pad])localize(node);
  get('start-over').hidden=n===0||n===3;
  onChange(n===3?57:0);
 }
 action.onclick=pad.onclick=()=>{n=(n+1)%4;paint()};
 get('start-over').onclick=()=>{n=0;paint()};
 paint();
}
