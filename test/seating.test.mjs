import test from 'node:test';
import assert from 'node:assert/strict';
import {DINING,SOFA,SEATS,COUNTERS,giftSlots,route} from '../motion.mjs';
import {brushes,finishes,chair,table,stool} from '../ui/furnishings.mjs';

// Measure the opaque furniture, ignoring transparent contact shadows.
function pixels(style,draw){
 const result=[];
 const pen=brushes({fillRect(x,y,w,h){
  if(this.fillStyle.length===9)return;
  for(let i=0;i<w;i++)for(let j=0;j<h;j++)result.push([x+i,y+j]);
 }},style);
 draw(pen);
 assert.ok(result.length);
 return result;
}
test('各款圆桌和餐椅的实体都留在沙发轮廓外，前后层次与座位一致',()=>{
 for(const id of Object.keys(finishes)){
  for(const seat of DINING){
   const furniture=pixels(id,b=>{chair(b,...seat.chair,'gift_cushion');table(b,...seat.table,false,seat.post)});
   assert.ok(furniture.every(([x,y])=>y<154||x>63),id+' / '+seat.id);
   assert.ok(seat.depth>SEATS[seat.id][1]&&seat.depth<SOFA.depth);
   assert.ok(SOFA.feet[1]>SOFA.depth);
   for(const [x,y] of [giftSlots[seat.id],seat.dish]){
    assert.ok(Math.abs(x-seat.table[0])<=16&&Math.abs(y-seat.table[1])<=5);
   }
  }
 }
});
test('三种吧台椅的实体约半人高，等餐时头顶高出椅面至少 20 像素',()=>{
 for(const id of Object.keys(finishes)){
  const ys=pixels(id,b=>stool(b,179)).map(([,y])=>y+2);
  const height=Math.max(...ys)-Math.min(...ys)+1;
  assert.ok(height>=25&&height<=29);
  for(const [,feet] of Object.values(COUNTERS))assert.ok(Math.min(...ys)-(feet-55)>=20);
 }
});
test('林阿姨从圆桌外侧进入或离开，鞋尖与桌脚错开',()=>{
 const seat=DINING[0];
 for(const phase of ['walkSeat','leave']){
  const points=route({guest:'lin',employee:'ajie',phase,takeaway:false});
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i];
   if((y<seat.depth)===(v<seat.depth))continue;
   const at=x+(u-x)*(seat.depth-y)/(v-y);
   assert.ok(at>seat.table[0]+22);
  }
 }
 assert.ok(seat.post-3>seat.feet[0]+8);
});
test('新版座位与每一条来回路线共用同一个落点',()=>{
 for(const [guest,seat] of Object.entries(SEATS))for(const [employee,spot] of Object.entries(COUNTERS)){
  const v={guest,employee,takeaway:false};
  assert.deepEqual(route(v,'approach').at(-1),spot);
  assert.deepEqual(route(v,'walkSeat')[0],spot);
  assert.deepEqual(route(v,'walkSeat').at(-1),seat);
  assert.deepEqual(route(v,'leave')[0],seat);
 }
});
