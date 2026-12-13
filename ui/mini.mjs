import {localTime,remaining,countdown,running} from '../clock.mjs';
import {paintMug} from './mini-art.mjs';
const cup=document.getElementById('cup'),ctx=cup.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let focus,hover=false,key='',pointer=null,cheerUntil=0;
function paint(){
 if(!focus)return;
 const now=Date.now(),active=running(focus),paused=active&&focus.deadline===null;
 const value=active?countdown(remaining(focus,now)):localTime(now);
 const cheering=focus.phase==='rest'&&!paused&&now<cheerUntil;
 const style=cheering?'done':focus.phase;
 const progress=active?1-remaining(focus,now)/focus.length:0;
 const frame=reduced.matches?0:Math.floor(now/200)%40;
 const next=[focus.language,style,focus.phase,value,paused,frame,hover].join('/');
 if(key===next)return;
 key=next;
 const desc=({idle:'现在',work:'专注',rest:'休息',done:'休息结束，现在'})[focus.phase]+(paused?'已暂停':'')+' '+value;
 cup.setAttribute('aria-label',focus.language==='en'?({idle:'Time',work:'Focus',rest:'Break',done:'Break over'})[focus.phase]+(paused?' paused ':' ')+value+'. Click to open the café, drag to move or right-click for timer controls.':desc+'，点击回到小店，拖动移动，右键控制计时');
 cup.dataset.phase=focus.phase;cup.dataset.time=value;
 cup.dataset.style=paused?'paused':style;
 paintMug(ctx,value,style,paused,frame,hover,progress);
}
window.mug.onClock(f=>{
 // Celebrate once on the way into a break. The actual break timer never stops.
 if(f.phase!=='rest'||f.deadline===null)cheerUntil=0;
 else if(focus?.phase==='work')cheerUntil=f.deadline-f.length+3000;
 if(f.language!==focus?.language){document.documentElement.lang=f.language;document.title=f.language==='en'?'Corner Cup · Mini Clock':'街角一杯 · 迷你咖啡钟'}
 focus=f;paint();
});
cup.addEventListener('pointerenter',()=>{hover=true;paint()});
cup.addEventListener('pointerleave',()=>{hover=false;paint()});
function act(name,e){window.mug.action(name,e?.screenX,e?.screenY)}
cup.onpointerdown=e=>{
 if(e.button!==0||pointer!==null)return;
 pointer=e.pointerId;cup.setPointerCapture(pointer);act('down',e);
};
cup.onpointermove=e=>{if(pointer===e.pointerId){cup.classList.add('drag');act('move',e)}};
function finish(e,name){
 if(pointer!==e.pointerId)return;
 pointer=null;cup.classList.remove('drag');act(name,e);
}
cup.onpointerup=e=>finish(e,'up');
cup.onpointercancel=cup.onlostpointercapture=e=>finish(e,'cancel');
cup.oncontextmenu=e=>{e.preventDefault();act('menu')};
cup.onkeydown=e=>{
 if(e.repeat)return;
 if(e.key==='Enter'||e.key===' '||e.key==='Escape')act('open');
};
setInterval(paint,200);
act('ready');
