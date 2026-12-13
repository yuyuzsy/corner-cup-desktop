import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import {previewDecor,prepSeconds,signaturePair} from '../shop.mjs';
const store=()=>{const s=E.newStore(0);s.cash=30000;return s;};
test('升级旧店保留配方、窗帘与现金，新位置空着，试看不落盘',()=>{
 const s=store();E.createRecipe(s,30,'旧招牌');delete s.recipes[0].flavor;
 E.purchase(s,'curtain_gold','decor');delete s.shop.equipped.nook;delete s.shop.equipped.rug;delete s.shop.equipped.garland;
 const t=E.validateSave(s);assert.deepEqual(t.recipes,s.recipes);assert.equal(t.cash,s.cash);
 assert.equal(t.shop.equipped.rug,null);assert.equal(previewDecor(t,'rug_pine').shop.equipped.rug,'rug_pine');assert.equal(t.shop.equipped.rug,null);
 E.purchase(t,'garland_star','decor');E.purchase(t,'rug_night','decor');const next=E.validateSave(t);
 assert.deepEqual(next.shop.equipped,{window:'curtain_gold',wall:null,seat:null,rug:'rug_night',garland:'garland_star',style:null,nook:null});
 assert.equal(next.cash,s.cash-2640);assert(E.purchase(next,'rug_night','decor').error);assert.equal(next.cash,s.cash-2640);
});
for(const [flavor,amount,food] of [['orange',30,'croissant'],['hazel',56,'roll'],['mocha',80,'cake']]){
 test(flavor+' 能在正常客流中卖出，配对多收三元，员工能学会对应小吃',()=>{
  let s=store();assert(E.purchase(s,food).error);E.purchase(s,'display');E.purchase(s,food);
  const r=E.createRecipe(s,amount,'',flavor).recipe;assert.equal(E.validateSave(s).recipes[0].flavor,flavor);
  const slow=prepSeconds(s,'ajie',food);E.train(s,'ajie',food);
  let paired=false;
  for(let i=0;i<720;i++){const served=s.served,jar=s.collection.jar;E.advance(s,1);
   if(s.served!==served&&s.lastReceipt.signature){
    const v=s.lastReceipt;assert.equal(v.recipe,r.id);assert.equal(v.snack,food);
    const base=s.served===1||s.served%5===0?8:0;
    assert.equal(s.collection.jar-jar,base+(s.employees[v.employee].knownSnacks.includes(food)?6:2)+3);
    paired=true;
   }
  }
  assert(paired);assert(prepSeconds(s,'ajie',food)<slow);assert.equal(s.collection.practice.ajie.snack,food);
  assert.equal(s.notes.filter(n=>n.title.endsWith('喜欢这份搭配')).length,1);
  assert.equal(s.cash,30000+s.earned-Object.values(s.spent).reduce((a,b)=>a+b,0));
 });
}
test('奶量、堂食和餐点不对时不发招牌奖励，非法风味不会扣费',()=>{
 const s=store();assert(E.createRecipe(s,55,'','bad').error);assert.equal(s.cash,30000);
 assert(!signaturePair({flavor:'orange'},'croissant',2,false));
 assert(!signaturePair({flavor:'mocha'},'cake',3,true));
 assert(!signaturePair({flavor:'hazel'},'cake',2,false));
});
