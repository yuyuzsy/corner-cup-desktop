import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import {DECOR,previewDecor} from '../shop.mjs';
import {methodName} from '../recipe-book.mjs';
test('同档偏差和改名不重复收钱或重复建档，能在余额不足时复用',()=>{
 const s=E.newStore(0);const r=E.createRecipe(s,88,'云朵奶咖').recipe;
 const before=structuredClone(s);
 for(const n of [70,77,78,88,94]){
  const res=E.createRecipe(s,n,'另一杯');assert(res.reused);assert.equal(res.recipe.name,r.name);
  assert.deepEqual(s,before);
 }
 E.createRecipe(s,69,'均衡');s.cash=0;
 assert.equal(E.createRecipe(s,77,'重试').recipe.id,r.id);assert.equal(s.activeRecipe,r.id);
 assert.equal(s.cash,0);assert.equal(s.recipes.length,2);
});
test('旧档优先保留在售配方，合并培养、练习次数、熟客、信件、在途订单和回礼，重读不重复',()=>{
 const s=E.newStore(0);const r=E.createRecipe(s,77,'旧名字').recipe;
 delete r.flavor;
 s.recipes.push({...r,id:'house-2',name:'在卖的',amount:78,flavor:'plain'},{...r,id:'house-3',amount:88});
 s.activeRecipe='house-2';
 s.letters.push({...s.letters[0],id:'teach-house-2'});
 const a=s.employees.ajie;a.known=['house-1','house-2'];a.recipeCups={'house-1':2,'house-2':3,'house-3':4};
 s.employees.xiaoman.training={recipe:'house-3',total:90,remaining:37};
 s.customers.yu.favorite=r.id;s.visitors.push({guest:'yu',recipe:r.id,sampleRecipe:'house-3'});
 s.collection.album.push({recipe:r.id});s.collection.practice.ajie={recipe:'house-3'};
 const next=E.validateSave(s);
 assert.equal(s.recipes.length,3);assert.equal(next.recipes.length,1);assert.equal(next.recipes[0].name,'在卖的');
 assert.equal(next.recipes[0].earlier.length,2);assert.equal(next.cash,s.cash);
 assert.equal(next.letters.length,1);assert(next.letters[0].done);assert.deepEqual(next.employees.ajie.known,['house-2']);
 assert.deepEqual(next.employees.ajie.recipeCups,{'house-2':9});
 for(const key of [next.customers.yu.favorite,next.employees.xiaoman.training.recipe,next.visitors[0].recipe,next.visitors[0].sampleRecipe,next.collection.album[0].recipe,next.collection.practice.ajie.recipe,next.lastTasting.recipe])assert.equal(key,'house-2');
 assert.deepEqual(E.validateSave(next),next);assert.equal(E.createRecipe(next,34,'新做法').recipe.id,'house-4');
});
test('每种风味保留三种能复现的成品，不同制作不会互相覆盖',()=>{
 const s=E.newStore(0);s.cash=10000;
 for(const f of ['plain','orange','hazel','mocha']){
  const labels=new Set();
  for(const amount of [15,44,45,57,69,70,94]){
   const {recipe:r}=E.createRecipe(s,amount,'',f);labels.add(methodName(f,r.milk));
  }
  assert.equal(labels.size,3);
 }
 assert.equal(s.recipes.length,12);assert.equal(new Set(s.recipes.map(r=>r.name)).size,12);
 assert.deepEqual(E.validateSave(s),s);
});
test('装修风格可与原有单品同时试摆、购买和恢复，不改变营业',()=>{
 const s=E.newStore(0);s.cash=10000;
 E.purchase(s,'curtain_gold','decor');const before=structuredClone(s);
 for(const id of ['style_mint','style_berry','style_night']){
  const cash=s.cash;assert.equal(previewDecor(s,id).shop.equipped.style,id);
  assert.equal(s.shop.equipped.style,null);assert.equal(s.cash,cash);
  E.purchase(s,id,'decor');assert.equal(s.cash,cash-DECOR[id].price);assert.equal(s.shop.equipped.window,'curtain_gold');
  assert.equal(E.validateSave(s).shop.equipped.style,id);
  assert(E.purchase(s,id,'decor').error);assert(E.equipDecor(s,'style',null).ok);
  assert.equal(s.cash,cash-DECOR[id].price);
 }
 E.equipDecor(s,'style','style_mint');E.advance(s,500);E.advance(before,500);
 assert.equal(s.earned,before.earned);assert.equal(s.rng,before.rng);
});
