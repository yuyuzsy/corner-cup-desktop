import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import {progress,sceneLesson} from '../onboarding.mjs';
import {previewDecor,goalProgress} from '../shop.mjs';
test('教学根据真实操作推进，等待练习不挡探索；收起、读档不重置进度',()=>{
 const s=E.newStore(0);assert.equal(progress(s).next.id,'brew');E.createRecipe(s,30,'窗边冰咖');assert.equal(progress(s).next.id,'teach');
 E.train(s,'ajie');assert.equal(progress(s).steps.find(x=>x.id==='teach').done,false);assert.equal(progress(s).next.id,'teach');assert.equal(sceneLesson(s),null);
 E.guideAction(s,'hide');E.advance(s,200);E.collect(s,'jar');const a=E.validateSave(JSON.parse(JSON.stringify(s)));assert.equal(a.settings.onboarding.hidden,true);assert.equal(progress(a).done,3);E.guideAction(a,'show');assert.equal(progress(a).done,3);
 a.cash=2000;E.purchase(a,'display');E.purchase(a,'curtain_gold','decor');assert(progress(a).complete);E.equipDecor(a,'window',null);assert(progress(a).complete);
});
test('1A 等人物实际出现；3B 保留五步，基础完成且余额足够才引导购买',()=>{
 const s=E.newStore(0);assert.equal(progress(s).total,5);assert.equal(sceneLesson(s),null);E.advance(s,17);assert.equal(sceneLesson(s).id,'brew');E.guideAction(s,'seen','brew');s.visitors=[];assert.equal(sceneLesson(s).target,'machine');
 E.createRecipe(s,30,'奶轻一点');E.train(s,'ajie');s.cash=10000;assert.equal(sceneLesson(s),null,'余额高也不跳过学习和收心意');E.advance(s,180);E.collect(s,'jar');s.cash=239;assert.equal(sceneLesson(s),null);s.cash=240;assert.equal(sceneLesson(s).id,'display');E.purchase(s,'display');assert.equal(sceneLesson(s),null);s.cash=319;assert.equal(sceneLesson(s),null);s.cash=320;assert.equal(sceneLesson(s).id,'decorate');
 E.purchase(s,'cushion_caramel','decor');assert(progress(s).complete);assert.equal(sceneLesson(s),null);assert(E.validateSave(s).settings.onboarding.finished);
});
test('提示已看和收起跨读档保留，不取消攒钱目标；重设目标可重新报告钱够',()=>{
 const s=E.newStore(0);E.setSavingGoal(s,{kind:'decor',id:'curtain_green'});E.guideAction(s,'seen','brew');E.guideAction(s,'reminded','brew');E.guideAction(s,'hide');let next=E.validateSave(s);assert(next.settings.onboarding.seen.brew);assert(next.settings.onboarding.reminded.brew);assert(next.settings.onboarding.hidden);assert.deepEqual(next.shop.goal,s.shop.goal);E.guideAction(next,'show');assert.deepEqual(next.settings.onboarding.seen,{});assert(next.shop.goal);E.guideAction(next,'goal-ready');assert.equal(next.settings.onboarding.goalReady,'decor:curtain_green');E.setSavingGoal(next,{kind:'decor',id:'cushion_moss'});assert.equal(next.settings.onboarding.goalReady,null);
});
test('旧存档迁移识别已有成果，不扣款、买设施、改搭配或窗口',()=>{
 const old=E.newStore(0);old.cash=5000;E.createRecipe(old,30,'原招牌');E.train(old,'ajie');E.advance(old,180);E.collect(old,'jar');E.purchase(old,'display');E.purchase(old,'curtain_green','decor');old.settings.bounds={x:966,y:441,width:403,height:292};delete old.settings.onboarding;delete old.shop.goal;
 const before=structuredClone(old),next=E.validateSave(old);assert(progress(next).complete);assert.equal(next.cash,before.cash);assert.deepEqual(next.recipes,before.recipes);assert.deepEqual(next.settings.bounds,before.settings.bounds);assert.deepEqual(next.shop.equipped,before.shop.equipped);assert.deepEqual(old,before);
});
test('试摆只产生渲染副本，未拥有和回礼都能看，原存档及营业结果不变',()=>{
 const s=E.newStore(0),before=JSON.stringify(s),preview=previewDecor(s,'curtain_green');assert.equal(preview.shop.equipped.window,'curtain_green');assert.equal(JSON.stringify(s),before);assert.equal(previewDecor(s,'gift_cushion').shop.equipped.seat,'gift_cushion');assert.equal(previewDecor(s,'bad'),s);
 const a=structuredClone(s),b=structuredClone(s);E.advance(a,500);E.advance(b,500);assert.deepEqual(a,b);assert.equal(E.validateSave(s).shop.equipped.window,null);
});
test('攒钱目标持久保存、支持前置项目；钱够不自动买，购买才清除目标',()=>{
 const s=E.newStore(0),cash=s.cash;assert(E.setSavingGoal(s,{kind:'decor',id:'curtain_green'}).ok);assert.equal(s.cash,cash);assert.equal(goalProgress(s).remaining,240);const restored=E.validateSave(s);assert.deepEqual(restored.shop.goal,s.shop.goal);
 E.advance(s,1000);assert.equal(goalProgress(s).remaining,0);assert(!s.shop.owned.includes('curtain_green'));E.purchase(s,'curtain_green','decor');assert.equal(s.shop.goal,null);
 s.cash=2000;E.setSavingGoal(s,{kind:'project',id:'sandwich'});assert(goalProgress(s).need.includes('点心柜'));assert(E.purchase(s,'sandwich').error);assert(s.shop.goal);assert(E.purchase(s,'display').purchase);assert.equal(goalProgress(s).need,null);assert(E.purchase(s,'sandwich').purchase);assert.equal(s.shop.goal,null);
 assert(E.setSavingGoal(s,{kind:'decor',id:'gift_cushion'}).error);assert(E.setSavingGoal(s,{kind:'decor',id:'bad'}).error);assert(E.setSavingGoal(s,{kind:'project',id:'display'}).error);
});
