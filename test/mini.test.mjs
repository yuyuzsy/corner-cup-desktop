import test from 'node:test';
import assert from 'node:assert/strict';
import {cupBounds} from '../window-layout.cjs';
import {paintMug} from '../ui/mini-art.mjs';
const a={x:0,y:0,width:1920,height:1040},shop={x:1400,y:720,width:403,height:292};
test('首次缩成杯子时对齐原店右下角，独立位置不影响原店',()=>{
 const old={...shop};
 assert.deepEqual(cupBounds(null,shop,a),{x:1683,y:904,width:120,height:108});
 assert.deepEqual(cupBounds({x:52,y:20},shop,a),{x:52,y:20,width:120,height:108});
 assert.deepEqual(shop,old);
});
test('负坐标副屏及断开显示器时杯子留在可见工作区',()=>{
 const side={...a,x:-1920,y:-80};
 assert.deepEqual(cupBounds({x:-2100,y:950},shop,side),{x:-1920,y:852,width:120,height:108});
 assert.deepEqual(cupBounds({x:-2100,y:-75},shop,a),{x:0,y:0,width:120,height:108});
});
test('专注、休息、暂停及悬停时数字区域完整，猫爪不遮挡',()=>{
 for(const phase of ['work','rest','idle','done']){
  for(const paused of [true,false]){
   const marks=new Set();
   let offset=0;
   const ctx={clearRect(){},save(){},restore(){offset=0},translate(_,y){offset=y},
    fillRect(x,y,w,h){for(let i=x;i<x+w;i++)for(let j=y+offset;j<y+offset+h;j++){
     const k=i+'-'+j;
     if(this.fillStyle==='#fff9e2')marks.add(k);else marks.delete(k);
    }}};
   paintMug(ctx,'88:88',phase,paused,11,true);
   for(const left of [12,19,29,36])for(let x=left+1;x<left+4;x++){
    for(const y of [34,37,40])assert.ok(marks.has(x+'-'+y));
   }
  }
 }
});

test('五种状态不依赖时间数字区分，杯碟进度随计时推进',()=>{
 function sprite(phase,paused,progress){
  const pixels=Array.from({length:54},()=>Array(60).fill(''));
  let offset=0;
  const ctx={clearRect(){},save(){},restore(){offset=0},translate(_,y){offset=y},
   fillRect(x,y,w,h){
    assert.ok(x>=0&&y+offset>=0&&x+w<=60&&y+offset+h<=54);
    for(let i=x;i<x+w;i++)for(let j=y+offset;j<y+offset+h;j++)pixels[j][i]=this.fillStyle;
   }};
  paintMug(ctx,'12:34',phase,paused,0,false,progress);
  return pixels;
 }
 const views=['idle','work','rest','done'].map(p=>sprite(p,false,.5));
 views.push(sprite('work',true,.5));
 assert.equal(new Set(views.map(v=>v[33][7])).size,5);
 assert.ok(views[1][21][0]);
 assert.equal(views[0][21][0],'');
 // All five share the porcelain foot, its shadow, and the same saucer glaze.
 for(const v of views){
  assert.deepEqual(v.slice(45,50),views[0].slice(45,50));
  const layers=[45,47,48,49].map(y=>v[y][26]);
  assert.ok(layers.every(Boolean));
  assert.equal(new Set(layers).size,4);
 }
 for(const p of [0,.5,1]){
  const bar=sprite('work',false,p)[51].slice(10,44);
  const unlit=sprite('work',false,0)[51][10];
  assert.equal(bar.filter(c=>c!==unlit).length,p*34);
 }
});
