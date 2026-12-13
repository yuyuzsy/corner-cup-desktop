import {presentation} from '../actor-motion.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {newStore,advance,purchase,train,createRecipe,validateSave} from '../engine.mjs';
import {position,along,route,duration,COUNTER_PHASES,MOVING_PHASES} from '../motion.mjs';

test('纵向路段延续朝向，只有真正改变横向行走方向才翻身',()=>{
 const points=[[60,100],[30,100],[30,50],[80,50]];
 for(const d of [5,29,31,55,79])assert.equal(along(points,d,130).flip,true);
 assert.equal(along(points,81,130).flip,false);
 assert.equal(along([[30,100],[30,50]],20,50,true).flip,true);
 assert.equal(along([[60,100],[30,100],[30,50]],1000).flip,true);
});

test('走到吧台、停下取杯和开始纵向离开时不会突然反向',()=>{
 for(const guest of ['lin','chen','yu'])for(const employee of ['ajie','xiaoman']){
  const v={guest,employee,phase:'approach',phaseStart:0,takeaway:true};
  const facing=position(v,duration(route(v))).flip;
  for(const phase of ['brew','collect','walkSeat','leave'])assert.equal(position({...v,phase},0).flip,facing,guest+' '+phase);
 }
});

test('取杯中的客人保留吧台位置，后来的客人不会分到同一位置',()=>{
 const s=newStore(0);s.seconds=100;s.arrivalAt=1000;s.employees.xiaoman.training={recipe:'house-1',total:90,remaining:90};
 s.visitors=[{key:'first',guest:'lin',employee:'ajie',phase:'collect',phaseStart:100,recipe:'latte',snack:null,takeaway:false},{key:'second',guest:'chen',employee:null,phase:'wait',phaseStart:100,recipe:'americano',snack:null,takeaway:false}];
 advance(s,5);assert.equal(s.visitors[1].phase,'wait');advance(s,1);assert.equal(s.visitors[0].phase,'walkSeat');assert.equal(s.visitors[1].phase,'wait');
 advance(s,25);assert(s.customers.chen.visits>0||s.visitors[1]?.phase==='brew');
});

test('高客流与双人培养下，吧台一人一位、过道依次通行，队列最终消化',()=>{
 for(const service of ['stay','takeaway'])for(const seed of [7,61,103]){
  const s=newStore(0,seed);s.cash=10000;purchase(s,'display');if(service==='takeaway')purchase(s,'takeaway');createRecipe(s,30,'测试咖啡');train(s,'ajie');train(s,'xiaoman');
  for(let t=0;t<900;t++){
   if(t<400)s.arrivalAt=Math.min(s.arrivalAt,s.seconds+1);advance(s,1);
   const atBar=s.visitors.filter(v=>COUNTER_PHASES.includes(v.phase));assert.equal(new Set(atBar.map(v=>v.employee)).size,atBar.length);
   assert(s.visitors.filter(v=>MOVING_PHASES.includes(v.phase)).length<=1);
   for(const f of [0,.5,.95]){const visible=s.visitors.map(v=>presentation(v,s.seconds+f)).filter(p=>p.x>0&&p.x<320&&!p.atChair);
    for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++){const a=visible[i],b=visible[j];assert(Math.abs(a.x-b.x)>=22||Math.abs(a.y-b.y)>=10,'客人站到了同一块地面上');}
   }
  }
  assert(s.served>20);assert(!s.employees.ajie.training&&!s.employees.xiaoman.training);
  const restored=validateSave(JSON.parse(JSON.stringify(s))),copy=structuredClone(s);advance(restored,120);advance(copy,120);assert.deepEqual(restored,copy);
 }
});
