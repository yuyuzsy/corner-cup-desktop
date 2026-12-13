import {localize} from './i18n.mjs';
import {countdown,remaining,localTime,running,lengths,breaks} from '../clock.mjs';
const $=id=>document.getElementById(id);
const glyphs=[
 [14,17,17,17,17,17,14],[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],[30,1,1,14,1,1,30],
 [2,6,10,18,31,2,2],[31,16,16,30,1,1,30],[14,16,16,30,17,17,14],
 [31,1,2,4,8,8,8],[14,17,17,14,17,17,14],[14,17,17,15,1,1,14]
];
function paintTime(value){
 const c=$('digits'),ctx=c.getContext('2d');
 if(c.textContent===value)return;
 c.textContent=value;c.setAttribute('aria-label',value);
 ctx.clearRect(0,0,81,21);ctx.fillStyle='#ffedbe';
 for(const [i,n] of [...value].entries()){
  if(n===':'){ctx.fillRect(39,6,3,3);ctx.fillRect(39,15,3,3);continue}
  const x=[0,18,36,48,66][i];
  glyphs[+n].forEach((bits,y)=>{for(let k=0;k<5;k++)if((16>>k)&bits)ctx.fillRect(x+3*k,y*3,3,3)});
 }
}
let lastDraw='',f=null,view=null,confirmUntil=0,submit=false;
export function quiet(){return !!f&&f.phase!=='idle'&&view==='clock'}
export function focusHeader(){
 if(!quiet())return '';
 const time=localTime(Date.now());
 if(f.phase==='rest')return time+(f.cups%2?' · 小鱼喊你歇一歇':' · 小羊提醒你伸个懒腰');
 if(f.phase==='done')return time+' · 休息结束啦';
 return time+' · 今日 '+f.cups+' 杯  '+f.minutes+' 分钟';
}
function render(){
 if(!f)return;
 const on=quiet(),at=Date.now(),left=remaining(f,at),paused=f.deadline===null,done=f.phase==='done';
 const key=[document.documentElement.lang,f.phase,paused,on,confirmUntil>at,Math.ceil(left/1000),f.work,f.cups,f.minutes,document.body.classList.contains('previewing')].join('|');
 if(key===lastDraw)return;
 lastDraw=key;
 const launch=$('focus-launch');
 launch.hidden=on||document.body.classList.contains('previewing');
 launch.querySelector('span').textContent=f.phase==='idle'?'专注':done?'再来':countdown(left);
 launch.title=f.phase==='idle'?'开始 '+f.work+' 分钟专注 · 在设置中调整时长':done?'查看本轮记录':'返回番茄钟';
 launch.setAttribute('aria-label',launch.title);
 localize(launch);$('focus-bar').hidden=!on;
 document.body.classList.toggle('focusing',on);
 $('scene').inert=on;
 if(!on)return;
 const rest=f.phase==='rest',confirm=confirmUntil>at;
 $('focus-bar').dataset.phase=f.phase;
 $('focus-phase').textContent=done?'今日':paused?'暂停':rest?f.length===900000?'长休':'休息':'专注';
 $('digits').hidden=done;
 let summary=$('focus-summary');
 if(!summary){summary=document.createElement('span');summary.id='focus-summary';$('digits').after(summary)}
 summary.hidden=!done;summary.textContent=f.cups+' 杯 · '+f.minutes+' 分钟';
 if(!done)paintTime(countdown(left));
 const track=$('focus-track');
 track.firstElementChild.style.width=(done?100:Math.floor(100*(1-left/f.length)))+'%';
 $('focus-toggle').textContent=done?'再来一轮':paused?'继续':'暂停';
 $('focus-end').hidden=done;
 $('focus-end').textContent=confirm?'确定？':rest?'跳过':'结束';
 $('focus-end').title=rest?'跳过本次休息':'结束本轮，不计入完成次数';
 $('focus-shop').title=done?'回到小店':'回到小店，计时继续';localize($('focus-bar'));
}
export function syncFocus(next){
 if(next.phase!==f?.phase){
  if(next.phase==='idle')view=null;
  else if(!f||f.phase==='idle'||(f.phase==='done'&&next.phase==='work'))view='clock';
  confirmUntil=0;
 }
 f=next;render();
}
export function initFocus(send,onSwitch){
 async function act(action){
  if(!f||submit)return;
  submit=true;
  try{await send('focus',{action,phase:f.phase})}finally{submit=false;onSwitch()}
 }
 $('focus-launch').onclick=()=>{
  if(f.phase==='idle')return act('start');
  view='clock';render();onSwitch();
 };
 $('focus-shop').onclick=()=>{
  if(f.phase==='done')return act('stop');
  view='shop';render();onSwitch();
 };
 $('focus-toggle').onclick=()=>{confirmUntil=0;return act(running(f)?f.deadline===null?'resume':'pause':'start')};
 $('focus-end').onclick=()=>{
  if(f.phase==='rest')return act('skip');
  if(Date.now()>confirmUntil){confirmUntil=Date.now()+3200;render();return}
  confirmUntil=0;return act('stop');
 };
 setInterval(()=>{if(f&&running(f)&&!document.hidden)render()},250);
}
export function clockSettings(f){
 const group=(key,label,values)=>'<div class="setting-row"><span>'+label+'</span><div class="lengths">'+values.map(v=>'<button data-key="'+key+v+'" data-length="'+key+'" data-min="'+v+'" aria-pressed="'+(v===f[key])+'">'+v+' 分</button>').join('')+'</div></div>';
 return '<section class="clock-settings"><div class="row"><strong class="grow">番茄钟</strong><span>今日 '+f.cups+' 杯 · '+f.minutes+' 分钟</span></div>'+
 group('work','专注',lengths)+group('rest','短休',breaks)+
 '<div class="setting-row"><span>切到后台时提醒</span><button data-key="focusNotify" data-length="notify" aria-pressed="'+f.notify+'">'+(f.notify?'已开启':'已关闭')+'</button></div>'+
 '<p class="smallprint">点顶栏的番茄开始。每四杯长休 15 分钟。时长调整从下一阶段起生效，休息结束后手动开始新一轮。</p></section>';
}

