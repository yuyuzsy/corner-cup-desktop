// Snap painted texture to a few shared ramps once, never read the live frame back.
const pigments=`291b26 402129 52291f 683224 803c25 944526 a6512b b96532 cd783a dc8c41 f4a94f f9be6c f4d18c ffe6ac fff2cc
402531 59302d 733c33 91503e aa5e43 c77853 d98b63 e9a375 f2b587 f6c9a0 f9dab4 ffe8c0
572933 823437 ab4240 c45942 e87a46 ff9947 d9806f f3a28c
302729 493437 61403b 785143 955f4d a97152 c18c66 d3ab81 e4c69f
2d3831 384637 495735 59683a 718039 8a9537 a8ac4c cbc462 e6d584
233133 2b4842 366055 4c7962 72926c 8f9e77 bbc494 d4d5a5
313044 42415a 5e5b72 868192 a1a0a2 c6bbb1 e9ddd0`.split(/\s+/).map(s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)));
// Skin, ink and fabric have shorter ramps than scenery. Keep a single ink
// for silhouette edges and the same peach highlights in every pose.
const people='35202a 522c2a 723d32 92543d b96c45 ce8344 efa549 f5c46e ffe9bb fff3d8 d88b6d f2aa82 ffc99c ffddba d77562 b38166 d4ab80 786363 9b8378 c0a390 e6d3b9 3a3544 57556b 848197 485337 758451 b5b87f ac413e'.split(' ').map(s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)));
const colors=new Map(),portraits=new Map(),swatches=new Map();
function nearest(R,G,B,person=false){
 const index=(R>>3)*1024+(G>>3)*32+(B>>3),cache=person?portraits:colors;
 let rgb=cache.get(index);
 if(!rgb){
  let best=Infinity;
  for(const color of person?people:pigments){
   const err=(color[0]-((R&248)+4))**2*2+(color[1]-((G&248)+4))**2*3+(color[2]-((B&248)+4))**2;
   if(err<best){best=err;rgb=color;}
  }
  cache.set(index,rgb);
 }
 return rgb;
}
export function swatch(hex){
 if(swatches.has(hex))return swatches.get(hex);
 if(!/^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(hex))return hex;
 const n=Number.parseInt(hex.slice(1,7),16),rgb=nearest(n>>16,n>>8&255,n&255);
 const chosen='#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('')+hex.slice(7);
 swatches.set(hex,chosen);return chosen;
}
function simplify(a,w,h){
 // Remove isolated midtone flecks. Never move a silhouette or erase eyes.
 const old=new Uint32Array(a.buffer.slice(0)),out=new Uint32Array(a.buffer);
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=x+y*w,v=old[i];
  if(!v||a[i*4]<83)continue;
  const n=old[i-w],s=old[i+w],l=old[i-1],r=old[i+1];
  if(v===n||v===s||v===l||v===r)continue;
  const majority=n===s&&(n===l||n===r)||n===l&&n===r?n:s===l&&s===r?s:0;
  if(majority&&Math.abs((majority&255)-(v&255))<46&&Math.abs((majority>>8&255)-(v>>8&255))<40)out[i]=majority;
 }
}
export function setPixels(c,room=false,person=false){
 const w=c.canvas.width,h=c.canvas.height,p=c.getImageData(0,0,w,h),a=p.data;
 for(let i=0;i<a.length;i+=4){
  if(!room&&a[i+3]<120){a[i+3]=0;continue;}
  let R=a[i],G=a[i+1],B=a[i+2];
  const x=i/4%w,y=Math.floor(i/4/w);
  // Remove baked sunlight from wood; the time of day supplies that light now.
  if(room&&x>=134&&y>=164&&R>207&&G>115&&B<156){
   R=168;G=84;B=48;
  }
  if(room&&x>=101&&x<=116&&y>46&&y<117&&R>206&&G>118){R=170;G=87;B=52;}
  const rgb=nearest(R,G,B,person);
  a[i]=rgb[0];a[i+1]=rgb[1];a[i+2]=rgb[2];a[i+3]=255;
 }
 if(person||room)simplify(a,w,h);
 c.putImageData(p,0,0);
}
export function floorBoards(c,{stage,rain,snow}){
 const r=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 for(let y=164;y<200;y++){
  const x0=y<182?142:132;
  const row=Math.floor((y-162)/10);
  const d=(y-162)%10;
  r(x0,y,320-x0,1,d===0?'#713629':d===1?'#bd6741':['#985037','#a65937','#a55635','#944b31'][row]);
  for(let x=149+(row%2)*37;x<320;x+=76){
   const seam=x-Math.floor(d/4);r(seam,y,1,1,'#763729');
   if(d===3||d===6)r(seam+7+(d===3?5:21),y,11+x%13,1,d===3?'#b66039':'#99482f');
  }
  if(!rain&&!snow&&stage!=='灯下'&&y<197){
   const k=stage==='黄昏'?1.9:stage==='午后'?1.25:1.55;
   for(let j=0;j<3;j++){
    const start=136+Math.floor((y-164)*k)+j*46;
    const length=stage==='午后'?22:27;
    if(y>=166&&start>=x0)r(start,y,length,1,d===0?'#bb6436':stage==='黄昏'?'#f3883e':stage==='午后'?'#f2a04b':'#f5b760');
   }
  }
 }
}
export function woodDetails(c,{stage,rain,snow}){
 const r=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 const sunny=!rain&&!snow&&stage!=='灯下';
 // A narrow strip of wall by the window. The same slant repeats on the floor.
 for(let x=101;x<115;x++){
  r(x,53,1,55,x===102?'#723223':x===103?'#bc6031':'#9e462b');
  if(sunny)for(let y of [55,80])r(x,y+Math.floor((x-101)*.9),1,11,stage==='黄昏'?'#f68a39':'#ffc065');
 }
 if(!sunny){
  // The leftmost panel behind the display had a permanent painted sun beam.
  r(115,86,19,23,'#9e462b');r(116,86,2,23,'#b96532');
  r(133,86,2,23,'#733c33');r(135,86,1,23,'#b96532');
  r(115,85,21,2,'#733c33');
 }
 // The front lip and highlight connect display case, counter and register.
 r(103,120,216,1,'#482328');r(104,119,213,1,'#f5a646');
 for(const [x,len]of [[107,33],[155,24],[188,23],[227,37],[280,32]])r(x,119,len,1,'#ffdc84');
 // Sill and a cushion for the resident cat.
 r(37,111,40,2,'#633326');r(40,109,35,3,'#33423b');
 r(42,109,31,2,'#63855a');r(44,110,27,1,'#a9b866');
}
 // Lamps use hard-edged bands of light. Draw once per light change.
export function lightMap(c,{stage,rain,snow}){
 c.clearRect(0,0,320,200);
 const night=stage==='灯下',dusk=stage==='黄昏';
 const lamps=[[108,43],[152,45],[189,54]];
 const tint=night?'#191731':snow?'#283261':rain?'#212344':dusk?'#641f36':'#422638';
 c.fillStyle=tint;
 const dark=night?.46:snow?(dusk?.19:.115):rain?.30:dusk?.16:0;
 c.globalAlpha=dark;c.fillRect(0,0,320,200);
 function pool(x,y,ww,hh,strength){
  c.globalAlpha=strength;
  for(let i=-hh;i<=hh;i+=2){const u=Math.floor(ww*Math.sqrt(1-(i/hh)**2));c.fillRect(x-u,y+i,2*u,2);}
 }
 if(night||rain||snow||dusk){
  c.globalCompositeOperation='destination-out';
  // Keep the night sky and apartment windows readable through the glass.
  c.globalAlpha=.68;
  for(let y=13;y<110;y++){
   const end=Math.min(95,Math.ceil((y-9)/.22));
   if(end>7)c.fillRect(7,y,end-7,1);
  }
  for(const [x,y]of lamps){pool(x,y+21,37,48,.48);pool(x,y,20,20,.8);}
  pool(208,102,108,33,.52);pool(244,148,69,32,.26);pool(66,139,62,38,.44);pool(280,95,33,26,.36);
  c.globalCompositeOperation='source-over';c.fillStyle='#ffae44';
  for(const [x,y]of lamps){pool(x,y+7,27,24,.08);pool(x,y+3,17,14,.12);pool(x,y+1,11,7,.16);}
  pool(175,117,78,10,.12);pool(53,110,27,9,.10);
 }else if(stage==='清晨'){
  c.globalAlpha=.04;c.fillStyle='#ffcc68';c.fillRect(0,0,132,165);
 }
 if(snow){
  // Blue bounce on the window reveal, soft amber reflection next to the cups.
  c.fillStyle='#b8e4ff';pool(54,116,43,9,night?.08:.14);pool(53,139,34,8,.08);
  c.fillStyle='#ffae44';pool(225,102,60,27,.045);
 }
 c.globalAlpha=1;
 if(night||rain||snow||dusk){
  for(const [x,y]of lamps){
   c.fillStyle='#ffb344';c.fillRect(x-8,y-2,16,2);
   c.fillStyle='#fff3ac';c.fillRect(x-5,y,10,2);c.fillRect(x-3,y+2,6,1);
  }
 }
}
