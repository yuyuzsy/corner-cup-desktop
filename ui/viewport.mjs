// Camera is a player preference, never a consequence of a window breakpoint.
export const ROOM={x:0,y:0,width:320,height:200};
export function viewport(width,height,camera='full'){
 const box=camera==='bar'?{x:96,y:44,width:224,height:149}:ROOM;
 const scale=Math.min(Math.max(1,width)/box.width,Math.max(1,height)/box.height);
 const w=width/scale,h=height/scale;
 return {x:box.x+(box.width-w)/2,y:box.y+(box.height-h)/2,width:w,height:h,scale,box};
}
export function project(view,x,y){return[(x-view.x)*view.scale,(y-view.y)*view.scale];}
export function hitBox(view,width,height,x,y,w,h,min=26){
 const [px,py]=project(view,x,y),bw=Math.min(width,Math.max(min,w*view.scale)),bh=Math.min(height,Math.max(min,h*view.scale));
 return {x:Math.min(width-bw,Math.max(0,px-bw/2)),y:Math.min(height-bh,Math.max(0,py-bh/2)),width:bw,height:bh};
}
export function rewardQueue(s){
 const gifts=Object.values(s.collection.pending).sort((a,b)=>a.firstAt-b.firstAt).map(p=>({target:'gift-'+p.guest,kind:p.kinds.find(k=>!s.collection.decor.includes(k))||p.kinds[0],count:p.count,money:p.money,guest:p.guest}));
 const cups=Object.keys(s.collection.practice).map(id=>({target:'practice-'+id,kind:s.collection.practice[id].snack||'practice',count:1,employee:id}));
 return [...gifts,...cups,...(s.collection.jar>0?[{target:'jar',kind:'jar',count:1,money:s.collection.jar}]:[])];
}
