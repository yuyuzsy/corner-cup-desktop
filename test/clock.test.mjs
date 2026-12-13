import test from 'node:test';
import assert from 'node:assert/strict';
import {newFocus,restoreFocus,remaining,settle,focusCommand,season,daylight,outside,countdown} from '../clock.mjs';
import {newStore,validateSave,advanceWall} from '../engine.mjs';
const now=new Date(2026,11,13,9,0).getTime(),min=60000;
const act=(f,action,t=now,extra={})=>assert.ok(focusCommand(f,{action,...extra},t).ok);
test('四轮中只有第四轮长休，完成休息后等待店主',()=>{
 const f=newFocus(now);
 for(let i=1;i<=4;i++){
  const t=now+(i-1)*40*min;
  act(f,'start',t);
  assert.equal(countdown(remaining(f,t+1)),'25:00');
  assert.equal(settle(f,t+25*min),'rest');
  assert.equal(f.length,(i===4?15:5)*min);
  assert.equal(settle(f,t+40*min),'done');
  assert.equal(f.cups,i);
 }
 settle(f,now+300*min);
 assert.equal(f.minutes,100);
});
test('跨过整段休眠或退出只结算一杯，重载不重复',()=>{
 const f=newFocus(now);act(f,'start');
 const later=now+180*min,g=restoreFocus(f,later);
 assert.equal(settle(g,later),'done');
 const h=restoreFocus(g,later);
 assert.equal(settle(h,later),null);
 assert.deepEqual([h.cups,h.minutes],[1,25]);
});
test('暂停后重开仍暂停，改单轮时长仅影响下一次，提前结束无记录',()=>{
 const f=newFocus(now);act(f,'start');act(f,'pause',now+10*min);
 const later=now+60*min,g=restoreFocus(f,later);
 assert.equal(remaining(g,later),15*min);
 act(g,'work',later,{value:45});act(g,'resume',later);
 assert.equal(g.deadline,later+15*min);
 act(g,'stop',later+10);assert.equal(g.cups,0);
 act(g,'start',later+20);assert.equal(g.length,45*min);
 assert.ok(focusCommand(g,{action:'start'},later+30).error);
});
test('跨年午夜小店暂停独立于番茄钟，统计按完成日',()=>{
 const t=new Date(2026,11,31,23,50).getTime(),s=newStore(t),day=s.day;
 s.paused=true;act(s.focus,'start',t);advanceWall(s,t+25*min);
 assert.equal(s.seconds,0);assert.equal(s.day,day+1);
 assert.equal(s.focus.phase,'rest');assert.equal(s.focus.cups,1);
 advanceWall(s,t+24*60*min+25*min);
 assert.equal(s.focus.cups,0);assert.equal(s.focus.phase,'done');
});
test('季节光线跟随本地日历，夏季自动天气不下雪',()=>{
 assert.equal(daylight(now),'清晨');assert.equal(season(now),'冬');
 assert.deepEqual([2,5,8,11].map(m=>season(new Date(2026,m,1))),['春','夏','秋','冬']);
 for(let i=0;i<24;i++)assert.notEqual(outside(new Date(2026,6,12,i)),'snow');
});
test('旧档员工改名不改变饮品名和进度',()=>{
 const s=newStore(now);delete s.focus;delete s.calendar;s.day=149;
 s.notes=[{title:'阿杰学会了小满',text:'小满出品。',at:722},{title:'小满的拿铁',text:'小满',at:725}];
 const g=validateSave(s);
 assert.equal(g.notes[0].title,'小羊学会了小满');assert.equal(g.notes[0].text,'小鱼出品。');
 assert.equal(g.notes[1].title,'小满的拿铁');assert.equal(g.notes[0].day,2);
 assert.equal(g.day,149);assert.equal(g.focus.phase,'idle');
});
