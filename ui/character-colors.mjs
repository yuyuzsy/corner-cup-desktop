// Material passes on the final pixel grid, once per pose. The shared scene
// palette has warm browns at these values, so never re-quantize these colors.
export const navy={ink:'#141d35',shade:'#203255',cloth:'#24385d'};
const skin='#ffc99c',edge='#efaa80',blush='#ec9b7d',line='#3b2530',smile='#bd6550',glint='#fff5d8';
function pen(c){
 return (x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
}
function panel(r,y,spans){
 for(const [i,[a,b]] of spans.entries())r(a,y+i,b-a+1,1,skin);
}
function lens(r,x,y,w,eye){
 r(x+1,y,w-2,7,line);r(x,y+1,w,5,line);r(x+1,y+1,w-2,5,skin);
 r(eye,y+2,2,3,line);r(eye,y+2,1,1,glint);
}
function profile(r,dy){
 const y=15+dy;
 panel(r,y-5,[[25,26],[24,27],[24,27],[23,27],[21,27],[19,27],[18,28],[17,28],[17,28],[17,28],[16,28],[15,27],[16,27],[17,26],[20,24]]);
 r(24,y-5,1,2,edge);r(23,y-2,1,1,edge);r(20,y-1,2,1,edge);r(19,y,1,1,edge);
 r(14,y+2,3,6,edge);r(13,y+3,4,4,skin);r(14,y+4,2,2,edge);
 r(16,y+2,7,1,line);r(17,y+3,2,2,line);
 lens(r,22,y,7,25);
 r(29,y+2,2,3,line);r(29,y+3,1,1,edge);
 r(20,y+6,3,1,blush);r(25,y+7,2,1,smile);r(20,y+9,4,1,edge);
}
function forward(r,pose){
 const low=pose==='lower',straight=pose==='front',side=pose==='quarter';
 let x,y,b;
 if(side){
  x=15;y=15;b=24;
  panel(r,10,[[22,24],[22,24],[21,25],[20,25],[18,25],[15,26],[14,26],[13,26],[12,26],[12,26],[12,26],[12,25],[11,24],[13,24],[15,22]]);
 }else if(straight){
  x=12;y=17;b=22;
  panel(r,12,[[20,25],[19,25],[18,26],[16,26],[13,27],[11,27],[11,28],[11,28],[11,28],[11,28],[10,27],[10,27],[11,26],[12,25],[13,24],[16,21]]);
 }else{
  x=low?14:13;y=18;b=x+10;
  panel(r,12,[[22,25],[21,26],[20,27],[18,27],[16,28],[14,28],[13,29],[12,29],[11,29],[11,29],[11,29],[10,29],[11,28],[12,27],[13,27],[15,25]]);
 }
 const ear=side?8:low?7:6;
 r(ear,y+2,3,4,edge);r(ear,y+3,4,3,skin);r(ear+1,y+3,1,2,edge);
 r(ear+3,y+2,x-ear-3,1,line);
 lens(r,x,y,8,side?x+4:x+3);
 r(x+8,y+2,b-x-8,2,line);
 lens(r,b,y,side?5:7,b+2);
 r(x+1,y+7,3,1,blush);if(!side)r(b+1,y+7,3,1,blush);
 r(x+8,y+8,2,1,smile);
 if(side){r(25,21,3,1,line);r(24,22,2,1,line);r(23,23,2,1,line)}
 else if(!straight){
  r(27,25,2,1,line);r(26,26,2,1,line);r(25,27,1,1,line);
 }
}
// Each entry is [left edge, right edge, inside seam]. Follow the walking
// silhouette, separating the trailing leg from the near leg and brown shoes.
const legs={
 stand:[40,[[16,23],[16,23],[15,23],[12,23,19],[12,23,19],[12,23,19],[12,23,19],[12,23,19],[12,23,19],[12,23,19]]],
 walk0:[40,[[18,22],[13,22],[12,23,14],[10,23,14],[9,24,15],[8,24,15],[7,25,16],[7,26,17],[8,25,17],[10,22,18]]],
 walk1:[39,[[19,24],[16,24],[14,24],[14,25],[14,25],[12,25,16],[11,24,16],[11,22,17],[11,19,17],[12,18],[13,18],[13,18]]],
 walk2:[40,[[19,23],[17,22],[13,23],[11,24,14],[10,24,15],[9,25,15],[8,25,16],[8,26,17],[9,26,17],[11,24,18]]],
 walk3:[38,[[20,25],[19,24],[18,24],[16,25],[17,25],[15,25],[12,24,16],[11,23,16],[11,22,16],[11,20,17],[12,18],[13,18],[13,18]]],
 quarter:[39,[[16,22],[16,22],[13,22],[12,22],[9,22,17],[9,22,17],[9,22,17],[9,22,17],[9,22,17],[9,21,17],[9,21,17]]],
 front:[38,[[13,21],[11,23],[10,24],[10,24,17],[10,24,17],[10,24,17],[11,24,17],[11,24,17],[11,24,17],[11,23,17]]],
 bend:[41,[[10,25,18],[10,25,18],[10,25,18],[11,25,18],[10,25,18],[10,24,18],[10,24,18]]],
 lower:[41,[[11,25,18],[10,26,18],[9,26,18],[9,26,18],[10,26,18],[10,26,18],[10,26,18]]]
};
function trousers(r,pose){
 const [top,rows]=legs[pose];
 const nearLeft=pose==='stand'||pose==='quarter';
 rows.forEach(([a,b,m],i)=>{
  const y=top+i;
  r(a,y,b-a+1,1,navy.ink);
  if(!m)r(a+1,y,b-a-1,1,navy.cloth);
  else{
   if(m>a+1)r(a+1,y,m-a-1,1,nearLeft?navy.cloth:navy.shade);
   if(b>m+1)r(m+1,y,b-m-1,1,nearLeft?navy.shade:navy.cloth);
  }
 });
}
export function colorChen(c,pose){
 const r=pen(c);
 c.save();c.globalCompositeOperation='source-atop';
 if(pose==='stand'||pose.startsWith('walk'))profile(r,pose==='walk1'||pose==='walk2'?1:0);
 else forward(r,pose);
 trousers(r,pose);
 c.restore();
}
export function colorYang(c){
 const r=pen(c);
 c.save();c.globalCompositeOperation='source-atop';
 panel(r,16,[[25,26],[24,26],[18,26],[16,26],[14,26],[13,26],[12,26],[10,26],[11,26],[13,25],[15,24]]);
 r(8,19,2,4,edge);r(8,21,3,3,skin);r(9,21,1,2,edge);
 for(const x of [16,24]){r(x,19,2,4,line);r(x,20,1,1,glint)}
 r(19,24,3,1,smile);r(13,23,3,1,blush);r(24,23,3,1,blush);
 for(const x of [10,20]){
  r(x,50,7,4,navy.ink);r(x+1,51,5,3,navy.cloth);
 }
 c.restore();
}

