import test from 'node:test';
import assert from 'node:assert/strict';
import {presentation,motionPlan,SIT_SECONDS,RISE_SECONDS} from '../actor-motion.mjs';
import {route,duration,position} from '../motion.mjs';
const visitor=(guest,phase,takeaway=false)=>({guest,phase,takeaway,employee:'ajie',phaseStart:10});

test('反向行走前停在转角，经侧斜身、正面、另一侧斜身再迈步',()=>{
 const v=visitor('chen','leave',true),plan=motionPlan(v),turn=plan.parts.find(p=>p.kind==='turn');
 assert(turn);const poses=[.05,.25,.5,.75,.95].map(q=>presentation(v,10+turn.start+turn.seconds*q));
 assert.deepEqual(poses.map(p=>p.pose),['profile','quarter','front','quarter','profile']);
 assert.deepEqual(poses.map(p=>p.flip),[true,true,false,false,false]);
 assert(poses.every(p=>!p.walk&&p.x===turn.a[0]&&p.y===turn.a[1]));
 assert(poses[0].handSide<poses[2].handSide&&poses[2].handSide<poses[4].handSide);
});

test('落座先转正再屈膝，完成后才保持最终坐姿；起身完整反向衔接',()=>{
 for(const guest of ['lin','chen','yu']){
  const sit=visitor(guest,'seat'),phases=[0,.2,.35,.52,.73,1].map(q=>presentation(sit,10+q*SIT_SECONDS));
  assert.deepEqual(phases.map(p=>p.pose),['profile','quarter','front','bend','lower','seated']);
  assert(phases.every(p=>p.atChair&&!p.walk));assert(phases[0].flip);assert(!phases.at(-1).flip);
  const leave=visitor(guest,'leave'),rise=[0,.27,.48,.65,.8,1].map(q=>presentation(leave,10+q*RISE_SECONDS-.000001));
  assert.deepEqual(rise.map(p=>p.pose),['seated','lower','bend','front','quarter','profile']);
  const settled=presentation(sit,10+SIT_SECONDS),firstRise=presentation(leave,10);
  assert.deepEqual([settled.x,settled.y,settled.pose],[firstRise.x,firstRise.y,firstRise.pose]);
 }
});

test('过渡不改经营时长、路径端点，不传送；按相同时间重建、暂停和读档仍得到同一姿态',()=>{
 for(const guest of ['lin','chen','yu'])for(const employee of ['ajie','xiaoman'])for(const phase of ['enter','approach','walkSeat','leave'])for(const takeaway of [false,true]){
  const v={...visitor(guest,phase,takeaway),employee},n=duration(route(v));
  assert.equal(motionPlan(v).total,n);
  for(const age of [0,n]){const p=presentation(v,10+age),old=position(v,10+age);assert(Math.hypot(p.x-old.x,p.y-old.y)<1e-8);}
  let prev=presentation(v,10);
  for(let age=.01;age<=n;age+=.01){const p=presentation(v,10+age);assert(Math.hypot(p.x-prev.x,p.y-prev.y)<.8,'相邻帧位置应连续');assert.deepEqual(p,presentation(JSON.parse(JSON.stringify(v)),10+age));prev=p;}
 }
});

test('减少动态模式可直接显示稳定姿态，过渡只影响表现，不写访客状态',()=>{
 const v=visitor('lin','seat'),saved=JSON.stringify(v);
 assert.equal(presentation(v,10,{reduced:true}).pose,'seated');
 presentation(v,10.5);assert.equal(JSON.stringify(v),saved);
});

test('连续路段的脚步不因拐角重置，真正停步转身后才重新迈步',()=>{
 const v=visitor('chen','approach'),parts=motionPlan(v).parts;
 const edge=parts[0].end,a=presentation(v,10+edge-.0001),b=presentation(v,10+edge+.0001);
 assert(Math.abs(b.gaitTime-a.gaitTime-.0002)<1e-8);
 const leave=visitor('chen','leave',true),turn=motionPlan(leave).parts.find(p=>p.kind==='turn');
 assert(presentation(leave,10+turn.end+.0001).gaitTime<.001);
});
