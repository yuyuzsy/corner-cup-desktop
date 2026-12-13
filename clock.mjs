// Civil time follows the device's timezone, including DST. Day numbers in old
// saves are retained. The next local midnight rolls over the current ledger.
export function calendarDay(now){
 const d=new Date(now);
 return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
}
export function localTime(now){
 const d=new Date(now);
 return [d.getHours(),d.getMinutes()].map(n=>String(n).padStart(2,'0')).join(':');
}
export function daylight(now){
 const h=new Date(now).getHours();
 return h<6||h>=20?'灯下':h<11?'清晨':h<17?'午后':'黄昏';
}
export function season(now){
 return ['冬','春','夏','秋'][Math.floor(((new Date(now).getMonth()+1)%12)/3)];
}
// Seasonal scenery, not a local weather forecast. Independent of shop randomness.
export function outside(now){
 const slot=Math.floor(new Date(now).getHours()/3);
 const index=(calendarDay(now)*5+slot*7)%12;
 const winter=season(now)==='冬';
 if(winter&&[0,2,5,7,10].includes(index))return 'snow';
 if([1,4,8].includes(index)||(season(now)==='春'&&index===3))return 'rain';
 return 'clear';
}
export const lengths=[15,25,45,50],breaks=[5,10,15];
export function newFocus(now){
 return {work:25,rest:5,notify:true,phase:'idle',deadline:null,left:0,length:0,day:calendarDay(now),cups:0,minutes:0};
}
export function restoreFocus(raw,now){
 const f=newFocus(now);
 if(!raw||typeof raw!=='object')return f;
 if(lengths.includes(raw.work))f.work=raw.work;
 if(breaks.includes(raw.rest))f.rest=raw.rest;
 if(typeof raw.notify==='boolean')f.notify=raw.notify;
 if(Number.isInteger(raw.day)&&[raw.cups,raw.minutes].every(x=>Number.isSafeInteger(x)&&x>=0)){
  f.day=raw.day;f.cups=raw.cups;f.minutes=raw.minutes;
 }
 if(raw.phase==='done')f.phase='done';
 if(['work','rest'].includes(raw.phase)&&Number.isSafeInteger(raw.length)&&raw.length>0&&raw.length<=3600000&&
  (raw.deadline===null?Number.isFinite(raw.left)&&raw.left>0&&raw.left<=raw.length:
   Number.isFinite(raw.deadline)&&raw.deadline>=0&&raw.deadline<=now+raw.length+1000)){
   Object.assign(f,{phase:raw.phase,deadline:raw.deadline,left:raw.deadline===null?raw.left:0,length:raw.length});
 }
 return f;
}
export function running(f){return f.phase==='work'||f.phase==='rest'}
export function remaining(f,now){return f.deadline===null?f.left:Math.max(0,Math.min(f.length,f.deadline-now))}
export function countdown(ms){
 const sec=Math.ceil(ms/1000);
 return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
}
function begin(f,phase,minutes,now){
 f.phase=phase;f.length=minutes*60000;f.deadline=now+f.length;f.left=0;
}
function stop(f,phase='idle'){f.phase=phase;f.deadline=null;f.left=f.length=0}
function today(f,now){
 const day=calendarDay(now);
 if(f.day!==day){f.day=day;f.cups=f.minutes=0}
}
// Resolve at most the current focus and its break. A sleeping computer or a
// missed break must never cause new focus sessions to be credited on its own.
export function settle(f,now){
 const before=f.phase;
 if(f.deadline!==null&&now>=f.deadline&&f.phase==='work'){
  today(f,f.deadline);
  f.cups++;f.minutes+=f.length/60000;
  begin(f,'rest',f.cups%4===0?15:f.rest,f.deadline);
 }
 if(f.phase==='rest'&&f.deadline!==null&&now>=f.deadline)stop(f,'done');
 today(f,now);
 return f.phase!==before?f.phase:null;
}
export function focusCommand(f,{action,value,phase}={},now=Date.now()){
 settle(f,now);
 if(phase&&phase!==f.phase)return {error:'计时阶段已经切换。'};
 if(action==='notify'){f.notify=!f.notify;return {ok:true}}
 if(action==='work'||action==='rest'){
  if(!(action==='work'?lengths:breaks).includes(value))return {error:'请选择可用的时长。'};
  f[action]=value;return {ok:true};
 }
 if(action==='start'&&!running(f))begin(f,'work',f.work,now);
 else if(action==='pause'&&running(f)&&f.deadline!==null){f.left=remaining(f,now);f.deadline=null}
 else if(action==='resume'&&running(f)&&f.deadline===null){f.deadline=now+f.left;f.left=0}
 else if(action==='stop')stop(f);
 else if(action==='skip'&&f.phase==='rest')stop(f,'done');
 else return {error:'这一步已经完成。'};
 return {ok:true};
}

