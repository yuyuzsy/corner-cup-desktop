import {SOFA,giftSlots} from '../motion.mjs';
import {swatch} from './pixel-light.mjs';
// Scene sprites are authored directly in the 320 x 200 room grid.
// Purchase-page icons stay in pixel-art.mjs; these props have fixed native sizes.
import {drawDetailedProp,PROP_SIZES} from './prop-art.mjs';
import {drawWorldProp,WORLD_PROP_SIZES} from './world-props.mjs';
export const STAFF_X={ajie:199,xiaoman:244};
export const SPOTS={jar:[224,119],practice:{ajie:[203,119],xiaoman:[245,119]},display:[130,119],prep:[166,119],rack:[296,172],sideTable:SOFA.side};
export const GIFT_SPOTS=giftSlots;
export const RACK_GIFTS={chen:[290,152],yu:[302,165]};
export const SIZES={jar:[12,16],sideTable:[15,15],coin:[4,4],plant:[12,17],flowers:[14,17],drawing:[16,19],postcard:[15,11],...PROP_SIZES,...WORLD_PROP_SIZES};
const P={ink:'#4d271b',shadow:'#693b25',dark:'#884325',wood:'#b56936',light:'#db9650',rim:'#edb565',cream:'#f1d3a0',white:'#f6dfb4',green:'#63774e'};
function pen(c){return {r:(x,y,w,h,color)=>{c.fillStyle=swatch(color);c.fillRect(x,y,w,h);},p:(points,color)=>{c.fillStyle=swatch(color);c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}};}
const material={caramel:['#81472b','#ba713f','#d89a5c','#edbd7c'],moss:['#465236','#6a7d48','#92a164','#b5bb7d'],patchwork:['#78504a','#ac7b72','#cc9d8b','#e6c6a0']};
function seatPalette(id){return material[id==='cushion_moss'?'moss':id==='gift_cushion'?'patchwork':'caramel'];}

export function drawCurtains(c,id){
 const {r,p}=pen(c),green=id==='curtain_green',colors=green?['#505039','#747d50','#9da76b','#c0c18b']:['#8e532e','#b97e42','#dba25c','#edbf7e'];
 // The window's upper beam slopes down toward the right. Rings follow it.
 for(let x=5;x<100;x++){const y=6+Math.floor((x-5)*.215);r(x,y,1,3,P.ink);r(x,y,1,1,P.light);}
 const shapes=[[[5,10],[21,13],[19,35],[15,64],[13,78],[17,93],[21,111],[5,114]],[[84,27],[99,30],[99,109],[82,108],[86,88],[91,76],[87,54]]];
 shapes.forEach((shape,i)=>{p(shape,colors[0]);c.save();c.beginPath();shape.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();const x=i?83:6;for(let n=0;n<4;n++){r(x+n*4,10,3,106,colors[n%2?1:2]);r(x+n*4,10,1,106,colors[3]);}for(let y=87;y<114;y+=7){r(x+1,y,2,2,colors[1]);r(x+10,y+3,2,2,colors[0]);}c.restore();});
 for(const [x,y] of [[6,13],[16,15],[87,31],[96,33]]){r(x,y-5,2,4,P.dark);r(x,y-5,2,1,P.rim);}
 p([[5,75],[14,75],[14,79],[6,80]],P.dark);r(7,76,6,2,P.light);r(13,78,3,3,P.dark);r(14,79,2,1,P.rim);
 p([[90,74],[99,76],[99,80],[90,78]],P.dark);r(91,75,7,2,P.light);r(88,78,3,3,P.dark);r(88,79,2,1,P.rim);
}
export function drawChime(c){const {r,p}=pen(c);
 r(88,27,5,2,P.dark);r(89,27,3,1,P.rim);r(90,29,1,6,'#ac875b');
 p([[88,34],[93,34],[95,36],[96,39],[96,43],[85,43],[85,39],[86,36]],P.ink);
 p([[89,35],[92,35],[94,37],[95,40],[95,42],[86,42],[86,39],[87,37]],'#81916b');
 r(88,37,2,4,'#c7ce9a');r(90,36,2,1,'#e1dab0');r(86,42,9,1,'#b7b982');r(88,43,5,1,P.shadow);
 r(90,44,1,5,'#ba9867');r(89,46,3,2,P.light);
 p([[88,49],[93,49],[93,56],[91,58],[88,57]],P.shadow);r(88,49,4,7,'#e5c595');r(88,49,4,1,'#f2d8ab');r(90,51,1,3,'#9b7951');r(89,52,1,1,'#9b7951');
}

export function drawCushions(c,id){
 const colors=seatPalette(id),{r,p}=pen(c);
 // Tops follow each chair seat. Tables are restored over them by the scene composer.
 const pads=[[[41,153],[58,153],[63,156],[61,160],[43,160],[40,158]],[[98,164],[116,164],[121,167],[119,171],[100,171],[97,168]],[[13,181],[35,180],[44,183],[44,187],[15,189],[12,186]]];
 for(const points of pads){p(points,colors[0]);c.save();c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();const x=Math.min(...points.map(p=>p[0])),y=Math.min(...points.map(p=>p[1])),w=Math.max(...points.map(p=>p[0]))-x;
  r(x+1,y+1,w-2,4,colors[2]);r(x+1,y+4,w-2,3,colors[1]);r(x+3,y+1,w-7,1,colors[3]);r(x+5,y+5,w-10,1,colors[0]);
  if(id==='gift_cushion'){r(x+6,y+2,5,3,'#b4b17c');r(x+12,y+1,5,3,'#ead2a3');r(x+17,y+3,4,3,'#8e9b72');}
  c.restore();
 }
}

export function drawWallPicture(c,id){const {r,p}=pen(c);c.save();c.translate(162,62);r(0,0,22,24,'#c7a46d');
 if(id==='poster_coffee'){r(1,1,20,22,'#ddc294');r(5,9,12,10,P.shadow);r(6,9,10,8,'#5e7d61');r(16,10,3,5,'#5e7d61');r(17,11,1,2,'#ddc294');r(5,19,14,1,'#9b7952');r(8,4,1,3,'#ad8d61');r(12,3,1,3,'#ad8d61');r(7,10,2,4,'#a2b38b');}
 else if(id==='gift_wall'){r(1,1,20,22,'#879689');r(2,2,18,8,'#a5b39a');p([[1,21],[7,14],[12,19],[16,12],[21,19],[21,23],[1,23]],'#53695a');r(4,5,1,4,P.cream);r(11,3,1,4,P.cream);r(17,6,1,4,P.cream);r(9,12,4,1,'#c9b991');}
 else {r(1,1,20,22,'#d39058');r(2,2,18,6,'#e1a564');r(13,4,5,5,'#f1ce84');p([[1,22],[1,14],[7,10],[11,16],[15,13],[21,18],[21,23]],'#74825c');p([[1,23],[1,19],[6,16],[11,20],[17,17],[21,20],[21,23]],'#4f6744');}
 c.restore();}

// Native props use a bottom-centre anchor; their contact shadow is part of the sprite.
export function drawProp(c,kind,x,y,options={}){
 if(drawWorldProp(c,kind,x,y,options))return;
 if(drawDetailedProp(c,kind,x,y,options))return;
 const key=kind.startsWith('parcel')?'parcel':kind.startsWith('jar')?'jar':kind==='practice'||kind==='sleeve'?'cup':kind;
 const [w,h]=SIZES[key]||SIZES.cup;c.save();c.translate(Math.round(x)-Math.floor(w/2),Math.round(y)-h);const {r,p}=pen(c);
 const shadow=(a=1,b=w-2)=>r(a,h-1,b,1,P.shadow);
 if(key==='display'){
  shadow(1,34);p([[0,7],[2,3],[6,0],[29,0],[34,4],[36,8],[36,26],[0,26]],P.ink);
  p([[1,8],[3,4],[6,1],[28,1],[33,5],[35,9],[35,24],[1,24]],P.wood);
  p([[4,8],[6,4],[28,4],[32,8],[32,22],[4,22]],'#7d896b');
  r(5,9,26,12,'#9b9d79');r(6,9,2,10,'#dedab0');r(9,6,17,1,'#d7cea4');r(30,8,2,13,'#738260');
  r(3,14,30,2,P.dark);r(3,14,30,1,P.light);r(3,23,30,2,P.dark);r(3,23,30,1,P.rim);
  for(const yy of [9,18])for(const xx of [10,23]){
   r(xx-2,yy+4,10,1,'#e5d6ae');
   if(options.snack==='sandwich'){p([[xx-1,yy+3],[xx+4,yy-1],[xx+6,yy+3]],'#f1d29a');r(xx,yy+3,6,1,'#6c7849');r(xx+1,yy+2,4,1,'#c98e52');}
   else{p([[xx,yy],[xx+4,yy],[xx+6,yy+2],[xx+5,yy+4],[xx-1,yy+4],[xx-2,yy+2]],'#b77a3d');r(xx,yy,4,1,'#efc477');r(xx+1,yy+2,1,1,'#79472c');r(xx+4,yy+2,1,1,'#79472c');}
  }
  r(17,5,2,18,P.light);r(18,6,1,16,P.dark);r(4,3,26,1,P.rim);r(2,25,32,1,P.dark);
  r(24,0,7,4,P.dark);r(25,1,5,2,P.cream);
 }else if(key==='prep'){
  shadow();p([[0,6],[3,4],[17,4],[18,6],[17,10],[1,10]],P.dark);r(2,5,14,3,'#c28d50');r(3,5,11,1,'#e4b575');r(2,8,14,1,'#aa6d39');r(11,2,5,4,P.shadow);r(12,1,3,4,'#d9b677');r(12,1,2,1,P.cream);r(3,2,4,4,'#9c6941');r(3,2,4,1,'#e0ad68');r(5,6,6,1,'#bcb58c');r(11,6,3,1,P.dark);
 }else if(key==='takeaway'){
  shadow(0,36);p([[1,7],[5,3],[30,3],[35,7],[35,47],[30,47],[30,8],[6,8],[6,47],[1,47]],P.ink);
  r(2,8,4,38,P.wood);r(3,9,1,35,P.rim);r(30,8,4,38,P.dark);r(30,9,1,34,P.light);
  p([[2,6],[6,2],[29,2],[34,6],[34,9],[2,9]],P.light);r(5,4,26,2,P.rim);r(2,8,32,1,P.dark);
  for(const yy of [22,43]){p([[1,yy],[5,yy-2],[30,yy-2],[35,yy],[35,yy+3],[1,yy+3]],P.dark);r(2,yy,32,1,P.rim);r(4,yy+1,28,2,P.wood);}
  r(11,0,16,7,P.dark);r(12,1,14,5,'#c5b88a');r(14,2,6,3,P.cream);r(20,2,2,2,P.cream);r(15,5,7,1,P.shadow);
  if(!options.occupiedTop){r(9,11,11,11,P.shadow);r(10,12,9,9,'#d7a367');r(12,9,5,3,P.dark);r(13,10,3,2,'#b17f4b');r(12,14,5,4,P.cream);r(13,15,3,2,P.green);r(10,12,2,8,'#e7bf85');r(23,16,6,6,P.cream);r(22,15,8,2,P.dark);r(24,19,4,2,'#b47a4b');}
  if(!options.occupiedBottom){r(17,31,11,11,P.shadow);r(18,32,9,9,'#c79761');r(20,29,5,3,P.dark);r(21,30,3,2,'#bc8d57');r(20,35,5,3,P.cream);r(18,32,2,7,'#e6bb80');r(8,38,7,4,P.cream);r(7,37,9,2,P.dark);}
 }else if(key==='jar'){
  shadow(1,10);p([[3,1],[9,1],[9,4],[11,6],[11,14],[9,15],[2,15],[1,13],[1,6],[3,4]],P.ink);r(3,2,6,2,P.wood);r(3,2,6,1,P.rim);r(2,6,8,7,'#a29464');r(3,5,6,1,'#c0b27f');r(2,7,1,5,'#dbca91');r(9,7,1,6,'#7f704b');r(4,14,5,1,'#b7a16d');
  const level=options.level??0,coins=[[],[[5,12],[3,12]],[[4,12],[7,12],[3,10],[6,11]],[[3,12],[7,12],[5,10],[3,9],[7,9],[5,7]]][level];for(const [cx,cy]of coins){r(cx,cy,3,2,'#a76826');r(cx,cy,2,1,'#e7b15b');}r(3,6,1,6,'#ddcf9f');
 }else if(key==='cookie'||key==='sandwich'){
  shadow(1,8);r(1,h-3,8,2,'#c6a879');r(2,h-3,6,1,P.cream);if(key==='cookie'){for(const [xx,yy]of [[1,1],[4,0],[7,1]]){r(xx,yy,2,3,'#b47a3e');r(xx,yy,2,1,'#e2b361');}}else{p([[2,4],[6,0],[8,4]],P.cream);r(2,4,6,1,'#6f7a43');r(3,2,3,1,'#d8b477');}
 }else if(key==='bag'){
  shadow();r(1,3,6,6,P.shadow);r(2,3,4,5,'#c79455');r(2,2,3,2,P.dark);r(3,1,2,1,P.dark);r(2,4,1,3,'#e1b779');r(3,5,2,2,P.cream);
 }else if(key==='parcel'){
  const color=options.guest==='chen'?['#5d735b','#8c9b72']:options.guest==='yu'?['#9b6260','#bd8a7b']:['#bd8446','#d8a868'];
  shadow();r(1,4,8,5,P.shadow);r(2,4,6,4,color[0]);r(1,3,8,2,color[1]);r(4,3,2,5,'#e5c595');r(2,1,2,2,P.shadow);r(6,1,2,2,P.shadow);r(3,2,1,1,P.cream);r(6,2,1,1,P.cream);r(4,3,2,1,P.cream);
 }else if(key==='sideTable'){
  shadow(0,15);r(3,5,2,9,P.dark);r(10,5,2,9,P.dark);r(4,6,1,6,P.light);r(11,6,1,6,P.wood);p([[0,3],[3,1],[12,1],[15,3],[15,6],[12,8],[3,8],[0,6]],P.ink);p([[1,3],[4,2],[11,2],[14,3],[14,5],[11,6],[4,6],[1,5]],P.light);r(4,2,7,1,P.rim);r(3,6,9,1,P.wood);
 }else if(key==='coin'){r(1,0,2,1,P.rim);r(0,1,4,2,'#d69d42');r(1,3,2,1,P.dark);r(1,1,1,1,P.cream);
 }else if(key==='plant'||key==='flowers'){
  shadow(2,w-4);r(5,7,1,5,'#686d35');r(8,6,1,6,'#686d35');p([[2,10],[w-2,10],[w-3,15],[4,16]],P.shadow);r(3,11,w-6,2,'#d1a26b');r(4,13,w-8,2,'#b77a46');
  if(key==='plant'){for(const [xx,yy]of [[2,4],[7,1],[1,1],[7,6]]){r(xx,yy,4,3,'#718039');r(xx+1,yy,3,1,'#a4a955');}}
  else{for(const [xx,yy]of [[2,4],[6,1],[10,5]]){r(xx,yy,3,4,'#c66b3c');r(xx-1,yy+1,5,2,'#e79655');r(xx+1,yy+1,1,1,'#f0c77e');}}
 }else if(key==='drawing'||key==='postcard'){
  r(0,0,w,h,P.shadow);r(1,1,w-2,h-2,'#c2915b');r(2,2,w-4,h-4,'#e3bd83');r(w-5,3,2,2,'#df9f55');p([[2,h-3],[2,h-7],[5,h-10],[8,h-6],[w-3,h-9],[w-3,h-3]],'#7d8854');
 }else{
  shadow(1,9);r(1,2,7,6,P.shadow);r(7,3,3,4,P.shadow);r(8,4,1,2,'#bc8d53');r(2,3,5,4,P.cream);r(2,2,5,1,'#986d43');r(3,3,1,3,P.white);r(2,8,6,1,'#cfb37e');if(kind==='sleeve')r(2,5,5,2,'#bd7445');
 }
 c.restore();
}
