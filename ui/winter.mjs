// The same window as the dry street. Paint in room pixels, behind the mullions.
const colors={
 清晨:['#849fc2','#adc9dd','#fbe2d5','#879abb','#667da0','#455570','#46566b','#b48575','#846672','#536680','#ffe197'],
 午后:['#648bb7','#92b5d3','#c7dce4','#8098b0','#637b94','#394662','#395474','#bc8167','#87575a','#475776','#ffdf93'],
 黄昏:['#736f9e','#b789a9','#ffc69f','#846f90','#69527d','#463552','#754458','#ae6052','#74435a','#53405e','#ffd176'],
 灯下:['#182549','#293e68','#53678f','#364a73','#203458','#182338','#2b2944','#424064','#2e2c47','#192344','#ffd175']
};
const snowcaps={
 清晨:['#fff5ed','#c1dcf0','#849dc3'],午后:['#fbfcff','#c2e0f6','#8daed6'],
 黄昏:['#fff1de','#deccdc','#ac94b7'],灯下:['#d4e5ff','#90b4dc','#5976ac']
};
export function winterSky(stage){return colors[stage]}
export function snowyRoof(r,stage,x,y,w){
 const [ice,blue,shade]=snowcaps[stage];
 for(let i=0;i<6;i++)r(x+i,y-i-1,w-i*2,1,i<2?shade:i<4?blue:ice);
 r(x+6,y-7,w-12,1,ice);r(x+3,y-9,5,1,ice);
 r(x+2,y-2,5,2,blue);r(x+3,y,2,2,blue);
 r(x+w-6,y-2,4,1,blue);r(x+w-4,y-1,2,2,ice);
}
export function winterStreet(r,stage){
 const night=stage==='灯下',dusk=stage==='黄昏';
 const [ice,blue,shade]=snowcaps[stage];
 const [bark,deep,pine,leaf]=night?['#172239','#142737','#214051','#396078']:dusk?['#39283e','#293349','#3f5161','#5b7382']:['#393248','#233e48','#346064','#50847d'];
 // Keep one cottage above the rail, where its lights stay visible through both curtains.
 const roof=night?'#243458':'#546889',wall=night?'#684653':dusk?'#ac6456':'#b57867';
 r(41,63,21,11,wall);r(40,64,5,11,roof);r(60,64,2,11,bark);
 r(55,51,4,10,bark);r(54,50,6,2,blue);r(54,50,5,1,ice);
 for(let j=0;j<9;j++){
  const x=49-Math.floor(j*1.25),w=4+2*Math.floor(j*1.25);
  r(x,55+j,w,2,roof);r(x,54+j,w,1,j<4?ice:blue);
  r(x,55+j,2,1,ice);
 }
 r(39,62,24,2,blue);r(39,62,23,1,ice);r(44,63,2,2,blue);
 for(const x of [46,54]){
  r(x,66,5,7,bark);r(x+1,67,3,5,'#ffb355');r(x+1,67,2,3,'#ffeb99');r(x,72,6,1,blue);
 }
 // Frost on the shop awning, just above the sill.
 for(let i=0;i<6;i++)r(42-i,87+i,29+i*2,1,i<2?ice:i<4?blue:shade);
 for(const x of [39,51,60,67,72])r(x,92,3,1+x%4,blue);
 // Two firs frame the opening. Leave a gap for the lit windows and the cat.
 function fir(cx,y,k){
  r(cx-2,y+7,4,86,bark);
  for(let n=0;n<6;n++){
   const h=7+n,w=k+2*n,Y=y+n*10;
   for(let j=0;j<=h;j++){
    const a=1+Math.floor(w*j/h);
    r(cx-a,Y+j,2*a+1,3,deep);
    r(cx-a,Y+j,a+1,2,pine);
    if(j<h-1)r(cx-a,Y+j,Math.max(1,a-1),1,leaf);
   }
   for(let j=0;j<h-2;j++){
    const a=1+Math.floor(w*j/h);
    r(cx-a,Y+j,a*2+1,1,j<3?ice:blue);
    r(cx+Math.floor(a/2),Y+j,Math.ceil(a/2)+1,1,shade);
   }
   for(const dir of [-1,1]){
    const x=cx+dir*Math.floor(w*.6);
    r(x-3,Y+h-4,6,2,blue);r(x-2,Y+h-5,4,1,ice);r(x-1,Y+h-2,3,1,blue);
   }
   r(cx-2,Y+h-3,4,2,blue);
  }
 }
 fir(83,39,7);fir(20,23,7);
 // A few exposed tips of a snow-laden branch by the top rail.
 for(let i=0;i<25;i++){
  const y=25+Math.floor(i*.25);
  r(17+i,y,1,3,bark);r(17+i,y-2,1,2,blue);r(17+i,y-3,1,1,ice);
 }
 for(const x of [28,33,40]){const y=26+Math.floor((x-17)*.25);r(x,y,2,6,bark);r(x-1,y+4,4,2,pine);r(x-1,y+3,4,1,ice);}
 // Shallow ridge along the outer ledge.
 for(let x=6;x<96;x++){
  const h=3+Math.round(Math.sin(x*.2)+Math.cos(x*.45));
  r(x,110-h,1,h,blue);r(x,110-h,1,1,ice);
 }
}
// Independent deterministic motion. No random calls, no accumulating particles.
const flakes=Array.from({length:96},(_,i)=>({
 x:(i*53+7)%103,y:(i*71+i*i*3)%119,near:i%3===0,
 speed:i%3===0?13+i%7:6+i%5,phase:i*2.71,large:i%9===0
}));
export function snowfall(r,t,stage,inside){
 const near=stage==='黄昏'?'#fffae9':'#ffffff';
 for(let n=0;n<3;n++){
  const j=(Math.floor(t*4)+n*5)%15,x=56+Math.round(Math.sin(j*.5)+j*.34),y=49-j;
  if(inside(x,y)&&inside(x+1,y))r(x,y,2,1,j<7?'#f7eee1c0':'#f7eee177');
 }
 for(const f of flakes){
  const y=Math.floor((f.y+t*f.speed)%119);
  const x=Math.round(f.x+Math.sin(.84*t+f.phase)*(f.near?4:2)+Math.sin(.31*t)*3-y*.08);
  if(!inside(x,y))continue;
  if(!f.near){r(x,y,1,1,'#e1f3ffd9');continue;}
  r(x,y,1,1,near);
  if(f.large){
   for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])if(inside(x+a,y+b))r(x+a,y+b,1,1,'#eefaffd9');
  }else if(inside(x+1,y)&&inside(x+1,y+1))r(x+1,y,1,2,'#fbffffdf');
 }
}
