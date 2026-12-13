import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import {workPose} from '../ui/work-pose.mjs';
import {finishFor,PARTS,previewDecor} from '../shop.mjs';
test('单件混搭随存档保留，不扣第二次钱，不改原来的装备和试摆',()=>{
 const s=E.newStore(0);s.cash=30000;
 for(const id of ['curtain_gold','style_mint','style_night'])assert(E.purchase(s,id,'decor').ok);
 const {cash}=s, before=structuredClone(s.shop.equipped);
 for(const k of Object.keys(PARTS)){
  assert(E.equipDecor(s,'part:'+k,'style_mint').ok);
  assert.equal(finishFor(s.shop,k),'style_mint');
 }
 assert.equal(s.cash,cash);
 assert.deepEqual(s.shop.equipped,before);
 const t=E.validateSave(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(t.shop.parts,s.shop.parts);
 assert.equal(finishFor(previewDecor(t,'style_berry').shop,'sofa'),'style_mint');
 assert(E.equipDecor(t,'part:sofa',null).ok);
 assert.equal(finishFor(t.shop,'sofa'),'style_night');
 assert.equal(finishFor(t.shop,'chairs'),'style_mint');
});
test('混搭只能保存已购款式，旧档没有部件数据也能继续用',()=>{
 const s=E.validateSave(E.newStore(0));
 const old=structuredClone(s);
 for(const [key,value] of [['part:sofa','style_berry'],['part:sofa','curtain_gold'],['part:constructor','style_mint']])assert(E.equipDecor(s,key,value).error);
 assert.deepEqual(s,old);
 assert.equal(finishFor(s.shop,'sofa'),'style_berry');
 s.shop.parts={sofa:'style_mint'};assert.throws(()=>E.validateSave(s),/混搭/);
});
test('出杯按本单时长推进，取餐保留成品，培养按实际进度，渲染不修改营业状态',()=>{
 const s=E.newStore(0);s.seconds=30;
 let v={guest:'lin',phaseStart:20,employee:'ajie',phase:'brew',duration:20};
 s.visitors=[v];const before=structuredClone(s);
 assert.equal(workPose(s,'ajie',30).u,5);
 assert.equal(workPose(s,'ajie',30,true).u,1);
 assert.equal(workPose(s,'xiaoman',30).active,false);
 assert.deepEqual(before,s);
 v.phase='collect';assert.equal(workPose(s,'ajie',42).u,10);
 v.phase='walkSeat';assert.equal(workPose(s,'ajie',45).active,false);
 s.employees.ajie.training={total:90,remaining:50,recipe:'latte'};
 assert.equal(workPose(s,'ajie',30.5).u,4.5);
 s.employees.ajie.training.kind='snack';assert(!workPose(s,'ajie',30.5).active);
});

