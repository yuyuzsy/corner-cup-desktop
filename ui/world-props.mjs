import {swatch} from './pixel-light.mjs';
import {pastry} from './pastries.mjs';
// Room-grid artwork: broad warm pixel clusters, shared by furniture and rewards.
// Closeups retain the detailed artwork; silhouettes and materials match here.
export const WORLD_PROP_SIZES={display:[42,30],prep:[30,17],takeaway:[44,40],cup:[12,11],sleeve:[12,11],cookie:[12,9],sandwich:[13,10],cake:[13,10],roll:[13,10],croissant:[13,10],bag:[10,13],parcel:[12,12],jar:[12,16]};
const C={edge:'#402129',shadow:'#683224',dark:'#a2542e',wood:'#bc713b',mid:'#d48a48',light:'#e6a75e',rim:'#f2c07b',cream:'#edd2a0',plate:'#cfac79',glass:'#4c7962',glassLight:'#72926c',sage:'#7c8853'};
// Match the room's stool/counter wood: reddish shadows, golden upper surfaces.
// This material pass preserves every v0.10.8 footprint and placement.
const originalF={edge:'#402129',deep:'#683224',shadow:'#944526',wood:'#b96532',mid:'#cd783a',light:'#dc8c41',top:'#f9be6c',cream:'#ffe6ac'};
import {fittings} from './shelf.mjs';
export function drawWorldProp(c,kind,x,y,o={}){
 const wh=WORLD_PROP_SIZES[kind];if(!wh)return false;
 const F=fittings[o.style]||originalF;
 const [w,h]=wh;c.save();c.translate(Math.round(x)-Math.floor(w/2),Math.round(y)-h);
 const r=(x,y,w,h,color)=>{c.fillStyle=o.style?color:swatch(color);c.fillRect(x,y,w,h);};
 const shadow=(x=2,wid=w-4)=>r(x,h-1,wid,1,C.shadow);
 const cookie=(x,y)=>pastry(c,'cookie',x-1,y,9,6,true);
 const sandwich=(x,y)=>pastry(c,'sandwich',x,y,9,6,true);
 const bag=(x,y)=>{r(x+3,y,4,1,C.edge);r(x+2,y+1,1,2,C.shadow);r(x+6,y+1,1,2,C.shadow);r(x+1,y+3,8,8,C.shadow);r(x+2,y+3,6,7,'#cea16a');r(x+2,y+3,2,6,'#e6be83');r(x+4,y+6,3,2,C.cream);r(x+4,y+6,2,1,'#366055');};
 const cup=(x,y,sleeve=false)=>{r(x+1,y+1,7,7,C.shadow);r(x+8,y+2,3,4,C.shadow);r(x+9,y+3,1,2,C.mid);r(x+2,y+2,5,5,C.cream);r(x+2,y+1,5,1,'#986d43');r(x+2,y+2,2,4,'#f4dfb5');if(sleeve)r(x+2,y+4,5,2,C.wood);r(x+1,y+8,8,1,C.plate);r(x+1,y+1,7,1,'#ffe6ac');r(x+3,y+1,4,1,'#733c33');};
 if(kind==='display'){
  // Transparent warm glass, rounded hood and shaded wood match the room furniture.
  shadow(3,36);r(4,27,4,2,F.deep);r(34,27,4,2,F.deep);r(4,27,2,1,F.mid);
  r(4,0,27,2,F.edge);r(2,2,33,2,F.edge);r(1,4,3,19,F.edge);
  r(32,1,3,3,F.edge);r(35,3,3,3,F.edge);r(37,6,3,3,F.edge);r(39,9,2,14,F.edge);
  r(4,2,27,2,F.light);r(5,2,19,1,F.top);r(31,3,3,2,F.mid);r(34,5,2,3,F.wood);r(36,8,2,3,F.wood);r(38,11,2,11,F.shadow);
  r(3,4,2,18,F.wood);r(3,5,1,6,F.light);r(3,15,1,6,F.mid);
  // A tint lets the room's existing light and wall colour show through the panes.
  r(5,4,26,8,'#6b472b5c');r(5,14,26,7,'#75472d70');r(31,6,3,15,'#653c275c');r(34,9,4,12,'#58352266');
  r(6,5,2,4,'#f5d69c66');r(8,4,4,2,'#f5d69c44');r(28,6,2,3,'#efd1a044');r(34,10,2,4,'#efca8a33');
  r(31,6,1,6,F.mid);r(32,14,1,7,F.wood);
  for(const yy of [11,20])for(const xx of [7,20]){r(xx,yy,10,1,F.shadow);r(xx+1,yy-1,8,1,F.cream);}
  if(o.snack)for(const yy of [6,15])for(const xx of [8,21]){if(o.snack==='cookie')cookie(xx,yy);else if(o.snack==='sandwich')sandwich(xx-1,yy-1);else pastry(c,o.snack,xx-1,yy-1,9,6,true);}
  // Short glints on the curved glass and a turned walnut frame.
  r(5,5,1,4,'#ffecb69d');r(6,4,4,1,'#ffecb68a');
  r(34,8,1,3,'#f9be6c70');r(35,11,1,3,'#ffe6ac66');
  r(3,12,35,2,F.deep);r(4,12,27,1,F.mid);r(31,12,7,1,F.wood);
  r(1,22,39,2,F.deep);r(0,24,42,2,F.edge);r(2,22,36,1,F.top);r(1,23,39,2,F.mid);r(2,25,37,3,F.wood);
  r(3,25,32,1,F.light);r(3,26,31,1,F.mid);r(37,25,3,3,F.shadow);
  for(const xx of [9,20,31])r(xx,25,2,3,F.shadow);r(3,28,34,1,F.deep);
  r(4,26,3,1,F.top);r(11,26,6,1,F.light);r(35,24,3,3,F.shadow);
 }else if(kind==='prep'){
  // Rounded tray corners, ceramic bowl, and a soft folded cloth.
  shadow(4,22);r(4,7,21,2,F.deep);r(2,8,25,2,F.deep);r(1,10,28,3,F.deep);r(3,13,24,1,F.shadow);
  r(4,8,21,1,F.mid);r(3,9,23,3,F.wood);r(4,9,21,2,'#dc9c53');r(5,9,17,1,'#efb96d');
  r(2,11,2,2,F.mid);r(26,10,2,3,F.shadow);r(3,12,23,1,F.mid);r(5,13,18,1,F.wood);
  r(7,12,13,2,'#e6be87');r(8,12,10,2,F.cream);r(9,14,9,1,F.cream);r(11,15,5,1,'#d5a976');r(8,13,2,1,'#b77351');r(16,14,2,1,'#b77351');
  r(4,0,6,1,F.deep);r(3,1,8,3,F.deep);r(4,1,6,1,F.cream);r(4,2,6,1,'#ae7751');r(3,3,8,2,'#e3bb84');r(4,3,3,2,'#f6dfb4');r(4,5,6,2,'#c58e57');r(5,7,4,1,F.shadow);
  r(15,4,14,2,F.deep);r(18,2,8,4,F.wood);r(19,2,6,1,F.top);r(18,3,8,1,F.light);r(19,5,7,1,F.shadow);
  if(o.snack==='cookie')cookie(13,7);else if(o.snack==='sandwich')sandwich(13,6);else if(o.snack)pastry(c,o.snack,13,6,9,6,true);
 }else if(kind==='takeaway'){
  // Open dark shelf interiors and rounded posts echo the neighbouring stools.
  r(0,37,44,2,'#71452c55');shadow(2,40);
  r(4,8,36,26,F.deep);r(7,10,30,22,F.lining||'#89512f');r(7,10,30,3,o.style?F.deep:'#673820');r(7,23,30,3,o.style?F.deep:'#673820');r(32,11,5,22,o.style?F.deep:'#744024');
  r(17,13,1,6,'#794427');r(26,26,1,6,'#794427');
  r(3,7,5,30,F.edge);r(37,7,4,30,F.edge);r(4,9,3,26,F.wood);r(4,10,2,10,F.light);r(4,24,2,9,F.mid);r(37,9,3,26,F.shadow);r(37,10,1,22,F.mid);
  r(3,35,6,3,F.edge);r(35,35,6,3,F.edge);r(4,35,4,2,F.wood);r(4,35,3,1,F.light);r(36,35,4,2,F.wood);
  r(7,3,30,2,F.edge);r(5,5,34,3,F.edge);r(8,4,28,2,F.light);r(6,6,32,2,F.wood);r(8,4,11,1,F.top);r(28,6,9,2,F.shadow);
  // Small oval sign: bevels are broad colour clusters rather than a bright border.
  r(16,0,12,1,F.edge);r(13,1,18,2,F.edge);r(12,3,20,3,F.edge);r(14,6,16,1,F.deep);
  r(16,1,12,1,F.top);r(14,2,16,3,'#dc9d51');r(16,5,12,1,'#bb7438');r(16,2,6,1,'#efb96d');
  r(20,2,5,3,F.shadow);r(25,2,2,2,F.shadow);r(20,2,5,3,'#683224');r(21,2,3,1,'#fff2cc');r(25,2,2,1,F.deep);
  r(3,5,4,4,F.deep);r(4,4,2,1,F.deep);r(3,5,3,2,F.light);r(4,5,2,1,F.top);r(37,5,4,4,F.deep);r(38,4,2,1,F.deep);r(37,5,3,2,F.mid);
  for(const yy of [20,33]){r(5,yy-2,33,2,F.wood);r(4,yy-1,35,1,F.light);r(3,yy,38,2,F.mid);r(4,yy,29,1,F.top);r(4,yy+2,36,1,F.deep);r(34,yy,6,2,F.wood);}
  if(!o.occupiedTop){bag(10,9);cup(26,11);}
  if(!o.occupiedBottom){bag(24,22);}
 }else if(kind==='cup'||kind==='sleeve'){
  shadow(1,10);cup(0,1,kind==='sleeve');const tint=({orange:'#ef8736',hazel:'#a96834',mocha:'#65382a'})[o.flavor];if(tint){r(2,6,5,2,tint);r(3,5,2,2,C.cream);r(5,1,3,2,tint);}
 }else if(['cookie','sandwich','cake','roll','croissant'].includes(kind)){
  shadow(1,w-2);r(1,h-3,w-2,2,C.plate);r(2,h-3,w-4,1,C.cream);
  if(kind==='cookie')cookie(3,1);else if(kind==='sandwich')sandwich(2,1);else pastry(c,kind,2,1,9,6,true);
 }else if(kind==='bag'){
  shadow(1,8);bag(0,0);
 }else if(kind==='parcel'){
  const color=o.guest==='chen'?['#647c57','#9aaa78']:o.guest==='yu'?['#a66c5a','#d19b7c']:['#b88548','#e0ba75'];
  shadow(1,10);r(1,4,10,6,C.shadow);r(2,5,8,5,color[0]);r(1,4,10,2,color[1]);r(5,4,2,6,C.cream);
  r(2,1,3,2,C.shadow);r(7,1,3,2,C.shadow);r(3,2,2,2,color[1]);r(7,2,2,2,color[1]);r(5,3,2,1,C.cream);r(3,10,6,1,C.shadow);r(2,4,3,1,'#ffdd9e');r(6,3,1,1,'#f9be6c');r(9,6,1,4,C.shadow);
 }else if(kind==='jar'){
  shadow(2,8);r(3,1,6,3,C.shadow);r(3,1,6,1,C.light);r(2,5,8,9,C.shadow);r(1,6,10,7,C.shadow);
  r(3,4,6,1,C.glassLight);r(2,6,8,7,C.glass);r(3,5,6,9,C.glassLight);r(3,6,2,6,'#d5bb87');
  const level=Math.max(0,Math.min(3,o.level??0));
  for(let n=0;n<level;n++){const yy=12-n*2;r(5,yy,4,2,'#ae7335');r(5,yy,3,1,'#efbd62');}
  if(level===3){r(4,6,5,1,'#efbd62');r(8,5,1,2,C.rim);}r(3,14,6,1,C.plate);r(2,6,1,3,'#ffe6ac');r(3,6,1,1,'#fff2cc');r(3,2,6,1,'#dc8c41');
 }
 c.restore();return true;
}
