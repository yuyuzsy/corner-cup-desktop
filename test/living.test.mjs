import test from 'node:test';
import assert from 'node:assert/strict';
import {newStore,advance,createRecipe,train,precision,validateSave,phase} from '../engine.mjs';
import {ambience,pane,weatherPixels} from '../ui/skyline.mjs';
test('林阿姨等咖啡时接到亲手做的第一杯，只结一笔订单',()=>{
 const s=newStore(0);advance(s,17);
 const {recipe:r,handoff}=createRecipe(s,30,'窗边','orange');
 assert.equal(handoff,'order');assert.equal(s.served,0);
 assert.equal(s.visitors[0].recipe,r.id);
 const copy=validateSave(s);advance(copy,12);
 assert.equal(copy.lastReceipt.recipe,r.id);assert.equal(copy.lastReceipt.actualMilk,1);
 assert.equal(copy.served,1);assert.equal(copy.customers.lin.visits,1);
 assert.equal(copy.customers.lin.favorite,r.id);assert(copy.letters.find(l=>l.id==='lin-first').done);
 assert.equal(copy.employees.ajie.icedOrders+copy.employees.xiaoman.icedOrders,0);
});
test('已经结过账的客人只试饮，不改原单也不重复收钱',()=>{
 const s=newStore(0);advance(s,40);const amount=s.cash,receipt=structuredClone(s.lastReceipt);
 const {recipe:r,handoff}=createRecipe(s,80,'厚奶');assert.equal(handoff,'sample');
 assert.deepEqual(s.lastReceipt,receipt);assert.equal(s.cash,amount-r.cost);
 assert.equal(s.customers.lin.lastTasted,r.id);assert.notEqual(s.customers.lin.favorite,r.id);
 assert(!s.letters.find(l=>l.id==='lin-first').done);
 assert.equal(s.served,1);
});
test('林阿姨离店后试饮保留到下次进门，读档不丢失',()=>{
 const s=newStore(0);advance(s,85);
 assert(!s.visitors.some(v=>v.guest==='lin'));
 const {recipe:r,handoff}=createRecipe(s,30,'留一杯');assert.equal(handoff,'reserved');
 assert.equal(s.customers.lin.lastTasted,undefined);
 const copy=validateSave(s);advance(copy,110);
 assert.equal(copy.customers.lin.lastTasted,r.id);assert(!copy.linSample);
 assert.equal(copy.notes.filter(n=>n.title==='林阿姨尝了「留一杯」').length,1);
});
test('资深员工带教和出品记录分别跟着配方，旧档经验仍生效',()=>{
 const s=newStore(0);const e=s.employees.ajie;e.icedOrders=526;
 const id=createRecipe(s,30,'柑橘','orange').recipe.id;
 const before=precision(s,'ajie',id);assert(before<.81);assert(before>precision(s,'xiaoman',id));
 train(s,'ajie');advance(s,90);assert(precision(s,'ajie',id)>=before+.15);
 advance(s,600);assert(e.recipeCups[id]>0);
 const fresh=createRecipe(s,80,'可可','mocha').recipe.id;
 assert.equal(precision(s,'ajie',fresh),before);assert(precision(s,'ajie',id)>before+.16);
 assert.deepEqual(validateSave(s).employees.ajie.recipeCups,e.recipeCups);
});
test('天气与光线独立切换，不用经营随机数或改变收入',()=>{
 const s=newStore(0),copy=structuredClone(s),seen=new Set();
 copy.settings.weather='rain';copy.settings.daylight='灯下';
 for(let i=0;i<48;i++){
  advance(s,10800);advance(copy,10800);const a=ambience(s,phase(s));seen.add(a.rain);
  assert.deepEqual(ambience(copy,phase(copy)),{rain:true,snow:false,stage:'灯下'});
 }
 assert.equal(seen.size,2);assert.equal(s.cash,copy.cash);assert.equal(s.rng,copy.rng);
});

test('自动天气有晴、雨和雪，手动选雪不改营业和配方',()=>{
 const s=newStore(0),saved=validateSave(s),seen=new Set();
 saved.settings.weather='snow';
 for(let i=0;i<24;i++){
  const p=ambience(s,phase(s));assert(!(p.rain&&p.snow));
  seen.add(p.snow?'snow':p.rain?'rain':'clear');
  const q=ambience(saved,phase(saved));assert(q.snow&&!q.rain);
  advance(s,10800);advance(saved,10800);
 }
 assert.equal(seen.size,3);assert.equal(validateSave(saved).settings.weather,'snow');
 saved.settings=s.settings;assert.deepEqual(saved,s);
});
test('雪花只在窗格内，既不盖窗帘也不越过窗框，静止时保持原位置',()=>{
 for(const curtains of [true,false]){
  const frame=t=>{
   const dots=[];
   weatherPixels({fillRect(x,y,w,h){
    for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){
     assert(Number.isInteger(i)&&Number.isInteger(j)&&pane(i,j,curtains));
     dots.push([i,j]);
    }
   }},t,{snow:true,rain:false,stage:'清晨'},curtains);
   return dots;
  };
  assert.deepEqual(frame(4),frame(4));assert.notDeepEqual(frame(4),frame(4.5));
  for(let n=0;n<100;n++)assert(frame(n*.7).length>10);
 }
});
