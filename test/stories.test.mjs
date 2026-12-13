import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import {chapter,highlight,storyOrder,REGULARS,BOOKS} from '../stories.mjs';
import {previewDecor} from '../shop.mjs';
import {visitFinished} from '../collection.mjs';

test('同一批100个种子，轻奶带教不会长期挡住别人，领取顺序不参与轮换',()=>{
 for(let i=0;i<100;i++){
  const s=E.newStore(0,i===0?20261210:Math.imul(i,2654435761)>>>0);
  E.advance(s,17);E.createRecipe(s,30,'清晨');E.train(s,'ajie');E.advance(s,3583);
  assert.equal(new Set(Object.values(s.collection.pending).flatMap(p=>p.kinds)).size,9,'seed index '+i);
  assert.ok(s.collection.serial<=15);
 }
});
test('旧档轮换不比较终身次数，未再到店的熟客不锁住回礼',()=>{
 const s=E.newStore(0);s.collection.serial=900;
 const c=s.collection.guest;c.lin.given=899;c.chen.given=1;c.lin.points=c.chen.points=5;
 function give(seconds,guest){s.seconds=seconds;return visitFinished(s,{guest,positive:true,employee:'ajie'},E.recipe(s,'latte'))}
 assert.ok(give(100,'lin'));give(300,'chen');c.lin.points=10;
 assert.equal(give(340,'lin'),undefined);
 assert.ok(give(350,'chen'));c.chen.points=8;
 assert.ok(give(600,'chen'));
});
test('整包回礼按份结算，第三件装饰可以直接用，重复领取不覆盖玩家的选择',()=>{
 const s=E.newStore(0);E.advance(s,3600);const cash=s.cash,p=s.collection.pending.lin;
 const a=E.collect(s,'gift-lin').pickup;assert.equal(a.count,p.count);assert.equal(s.cash,cash+p.money);
 assert.equal(s.shop.equipped.seat,'gift_cushion');assert(E.collect(s,'gift-lin').error);
 E.equipDecor(s,'seat',null);E.advance(s,3600);E.collect(s,'gift-lin');assert.equal(s.shop.equipped.seat,null);
});
test('三位熟客靠真实出品、带教、堂食搭配逐页推进，暂停与读信不额外发钱',()=>{
 for(const [id,c] of Object.entries(REGULARS)){
  const s=E.newStore(0);s.cash=30000;E.advance(s,200);assert.equal(chapter(s,id),1);
  const amount=id==='lin'?30:id==='chen'?57:82;
  const r=E.createRecipe(s,amount,'新招牌',c.flavor).recipe;
  E.advance(s,1200);assert.equal(chapter(s,id),2);assert.equal(s.customers[id].lastRecipe,r.id);
  E.train(s,'ajie');E.advance(s,1200);assert.equal(chapter(s,id),3);
  E.purchase(s,'display');if(id!=='lin')E.purchase(s,c.snack);
  E.advance(s,1200);assert.equal(chapter(s,id),4);
  assert.equal(highlight(s).step,3);const event=highlight(s);assert.equal(event.id,id);
  const money=s.cash;s.paused=true;E.advanceWall(s,s.lastWall+3600000,true);
  E.acknowledge(s,s.stories.serial);assert.equal(highlight(s),undefined);
  assert.equal(s.cash,money);assert.equal(E.validateSave(s).stories.pages.length,s.stories.pages.length);
  assert(E.acknowledge(s,s.stories.serial+10).error);
 }
});
test('无奶手冲去重、学会、读档，不会误生成奶量偏差',()=>{
 const s=E.newStore(0);const r=E.createRecipe(s,57,'雨夜','filter').recipe;
 assert.equal(r.milk,0);assert.equal(E.createRecipe(s,30,'雨天','filter').recipe.id,r.id);
 E.train(s,'xiaoman');E.advance(s,3600);assert.equal(s.customers.chen.lastRecipe,r.id);
 assert(!s.notes.some(n=>n.text.includes('奶量有一点偏差')));
 assert(E.validateSave(s).employees.xiaoman.known.includes(r.id));
});
test('阅读角可试看、收起、选书。外带不读书，已有读后感不重复发',()=>{
 const s=E.newStore(0);s.cash=10000;
 assert.equal(previewDecor(s,'reading').shop.equipped.nook,'reading');assert.equal(s.shop.equipped.nook,null);
 assert(E.storyChoice(s,'moon').error);assert(E.purchase(s,'reading','decor').purchase);assert.equal(s.cash,3200);
 assert(E.purchase(s,'reading','decor').error);E.purchase(s,'takeaway');E.advance(s,400);
 const books=()=>s.stories.pages.filter(p=>p.book);
 assert.equal(books().length,0);E.selectService(s,'stay');
 for(const k of Object.keys(BOOKS)){E.storyChoice(s,k);E.advance(s,600)}
 assert.equal(books().length,3);assert.equal(E.validateSave(s).stories.book,'moon');
 E.equipDecor(s,'nook',null);E.advance(s,1200);assert.equal(books().length,3);
});
test('旧档按新订单开始写，原档不变。离线与专注都能推进且不会重复入账',()=>{
 const old=E.newStore(0);E.advance(old,900);delete old.stories;delete old.shop.equipped.nook;
 const s=E.validateSave(old),other=E.validateSave(old);
 assert(!old.stories);assert.equal(s.stories.pages.length,0);
 E.focusCommand(s.focus,{action:'start'},s.lastWall);
 E.advanceWall(s,2400000,true);E.advance(other,1500);
 assert.deepEqual(s.stories,other.stories);assert.equal(s.cash,other.cash);
 const serial=s.stories.serial;E.advanceWall(s,2400000,true);assert.equal(s.stories.serial,serial);
});
test('手作或失手不冒充员工复现。确认旧提示不会误读后续事件',()=>{
 const s=E.newStore(0),r=E.createRecipe(s,30,'第一杯').recipe;
 const v={guest:'lin',actualMilk:1,positive:true,employee:'ajie',ownerCup:true};
 storyOrder(s,v,r);storyOrder(s,v,r);s.employees.ajie.known.push(r.id);storyOrder(s,v,r);
 assert.equal(chapter(s,'lin'),2);const serial=s.stories.serial;
 storyOrder(s,{...v,ownerCup:false,uneven:true},r);assert.equal(chapter(s,'lin'),2);
 storyOrder(s,{...v,ownerCup:false},r);E.acknowledge(s,serial);assert.equal(highlight(s).step,2);
});
