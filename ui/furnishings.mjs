// Natural wood foundations. The coloured accents are woven, not painted onto the whole room.
const oak={ink:'#52302b',deep:'#74422e',shade:'#985637',paint:'#b77343',lit:'#d39255',glint:'#efb46f',
 bark:'#814731',wood:'#ac663b',oak:'#d59256',honey:'#f2bb79',milk:'#ffebbe',
 shadow:'#61302143',trim:'#f5c080'};
export const finishes={
 style_mint:{...oak,ink:'#52362b',wood:'#b37747',oak:'#dba563',honey:'#f0c482',cloth:'#538476',light:'#7fb39a',flash:'#d3e2ac',trim:'#f3cf92'},
 style_berry:{...oak,cloth:'#ac4845',light:'#dc7766',flash:'#f9ba87',wood:'#b56d4a',oak:'#db9966',honey:'#efbf89',trim:'#ffdb9d'},
 style_night:{...oak,ink:'#452a2a',deep:'#583336',shade:'#81473b',paint:'#9f5d40',lit:'#be7848',glint:'#d89155',bark:'#693b30',wood:'#935333',oak:'#bc7648',honey:'#e7a763',cloth:'#394a65',light:'#607891',flash:'#d2b778',trim:'#e9ae61'}
};
export function brushes(c,id){
 const p=finishes[id],mint=id==='style_mint',berry=id==='style_berry',night=id==='style_night';
 const r=(x,y,w,h,t)=>{c.fillStyle=p[t]||t;c.fillRect(x,y,w,h)};
 function box(x,y,w,h,t,d=2){
  r(x+d,y,w-2*d,h,t);
  for(let i=0;i<d;i++)r(x+i,y+d-i,w-2*i,h-2*(d-i),t);
 }
 function star(x,y,t='trim'){r(x-2,y,5,1,t);r(x,y-2,1,5,t);r(x,y,1,1,'milk');}
 function print(x,y,rows,colors){
  rows.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(colors[s[i]])r(x+i,y+j,1,1,colors[s[i]]);});
 }
 function emblem(x,y){
  if(mint)print(x-5,y-4,['......aaa..','.aaa.abbba.','abbbaabbba.','aabaaabbaa.','.aaaaaaa...','....aa.....','.....a.....','.....a.....'],{a:'#dce4ad',b:'#fff6cd'});
  if(berry)print(x-5,y-4,['.....gggg..','....g.gggg.','...g..g....','.rrr..g....','rhrr.rrr...','rrrrrhrrr..','.rr.rrrrr..','.....rrr...'],{r:'#a72f3c',g:'#4c6847',h:'#ffb987'});
  if(night)print(x-4,y-4,['..xxx..b.','.xx...bbb','xxx....b.','xxx......','xxx......','xxxx....x','.xxxxxxx.','..xxxxx..'],{x:'trim',b:'milk'});
 }
 return {r,box,print,star,emblem,p,mint,berry,night};
}
export function flooring(c,id,sky){
 const {r,box,berry,mint,night}=brushes(c,id);
 const tones=mint?['#d7a268','#dca86c','#daa468','#d3a06a']:berry?['#e3ac7f','#e8b281','#e7af80','#e5ad80']:['#b97b52','#be8255','#b67850','#b97c51'];
 const seam=night?'#97593f':berry?'#d4976b':'#c48c59';
 const size=night?13:12;
 for(let y=151;y<200;y++){
  const row=Math.floor((y-151)/size),k=(y-151)%size;
  for(let i=-1;i<6;i++){
   const x=i*79+(row%3)*26-Math.floor(k*.33);
   r(x,y,79,1,k===0?seam:tones[(i+row*3+2)%4]);r(x,y,1,1,seam);
   if(k===1)r(x+1,y,78,1,'#ffdea639');
   if(k===4)r(x+7+(i+1)*5,y,9+(i+1)*2,1,'#fff1c031');
   if(k===9)r(x+41-(i+1)*3,y,13,1,'#96593825');
  }
 }
 for(let y=154;y<200;y++){
  const d=Math.round((y-154)*1.25);
  for(const x of [65,106])r(x+d,y,35,1,'#ffedb831');
 }
 // Contact shadows at the skirting only, leaving the aisle calm.
 for(let y=155;y<200;y++){
  const i=y-155;
  r(4+Math.floor(i*.93),y,28,1,'#ffde7538');
  r(48+Math.floor(i*.93),y,6,1,'#fff09a2b');
  r(160+Math.floor(i*.93),y,33,1,'#ffde8522');
 }
 r(0,152,104,4,'#81412832');r(104,158,216,5,'#71342849');r(107,163,213,3,'#8944251f');
}
export function dado(c,id){
 const {r,berry,mint,night}=brushes(c,id);
 r(0,114,104,39,'bark');r(0,119,103,30,night?'#ae7857':berry?'#f0cb99':'#d2b482');
 for(let x=6;x<103;x+=24){r(x,119,1,30,'#77433542');r(x+1,119,1,30,'#ffedc354');}
 r(0,120,104,4,'#7c38242d');
 for(let y=120;y<150;y++){
  const dx=Math.round((y-120)*.68);
  r(9+dx,y,20,1,'#ffecac27');r(37+dx,y,32,1,'#fff3c42d');r(78+dx,y,6,1,'#fff3c42d');
 }
 r(0,114,104,6,'ink');r(0,114,103,4,'wood');r(0,114,103,2,'honey');
 r(0,149,104,1,'oak');r(0,152,104,1,'deep');
}
export function foundations(c,id,sky){flooring(c,id,sky);dado(c,id);}
export function counter(c,id){
 const {r,box,night,mint,berry}=brushes(c,id);
 const face=mint?'#cb9356':berry?'#ecc28a':'#a56646',mid=mint?'#bd834a':berry?'#dfac76':'#94563e';
 r(103,125,217,34,'ink');r(105,126,213,30,'bark');
 r(105,127,213,26,face);
 r(105,129,213,1,mid);r(105,126,213,3,'#76392255');
 // Quiet wide oak planks with just a few recessed seams and reflected light.
 for(let x=111;x<318;x+=22){
  r(x,130,1,23,mid);r(x+1,130,1,23,'#ffe6ad45');
  if(x%4===1){r(x+7,138,1,11,mid);r(x+9,136,1,9,'#ffe2a734');}
 }
 for(let j=0;j<20;j++){r(111+Math.round(j*.6),130+j,28,1,'#ffdea923');r(148+Math.round(j*.6),130+j,9,1,'#ffdda61e');}
 r(105,151,213,2,'#63322833');r(105,153,213,1,'honey');r(105,155,213,2,'deep');
 for(let d=0;d<6;d++){
  r(105,126+d,213,1,['#36142447','#36142438','#36142428','#36142418','#3614240d','#36142406'][d]);
 }
 // Recessed rails, not a row of bright panels.
 for(const x of [107,210,312]){
  r(x,126,5,28,'#7844276b');r(x+1,128,3,25,face);r(x+1,128,1,23,'#ffe8a93f');
  r(x-1,126,7,4,'bark');r(x-1,126,7,2,'wood');r(x,126,5,1,'oak');
  r(x,151,5,2,'wood');r(x,151,4,1,'oak');
 }
 for(const x of [123,166,200,232,264,298]){
  const y=132+x%6;
  r(x,y,1,8,'#89443039');r(x-1,y+2,1,6,'#ffe5ae39');r(x-2,y+7,1,5,'#81402332');
 }
 r(105,150,213,1,'#70282726');r(106,152,212,1,'#823b2444');
 r(108,154,208,1,'wood');r(118,153,23,1,'trim');r(182,153,61,1,'oak');
 r(104,157,215,2,'#45202aa8');r(275,128,44,31,'#41212a24');
 for(const x of [182,232]){
  for(let y=0;y<18;y++)r(x-7+Math.floor(y*.38),134+y,23-Math.round(y*.9),1,'#64352533');
 }
}
function pad(b,x,y,w,seat){
 const {r,box,berry,night}=b;
 const [base,side,top,shine]=({
  gift_cushion:['#633c38','#9b5952','#d89279','#fcd6aa'],
  cushion_moss:['#34432d','#556a3f','#94a55c','#c3d07a'],
  cushion_caramel:['#743c22','#b36834','#e39a4e','#ffcf80']
 })[seat]||['ink','shade','cloth','light'];
 box(x,y,w,8,base);box(x+1,y+1,w-2,6,side);box(x+2,y+1,w-4,4,top,1);
 r(x+4,y+1,w-8,1,shine);r(x+3,y+5,w-6,1,berry&&!seat?'milk':shine);
 if(seat==='gift_cushion')for(let j=0;j<3;j++)r(x+4+5*j,y+2,4,3,['#e7bf83','#95a668','#f4d5a5'][j]);
 else if(!seat&&night)for(let i=x+6;i<x+w-4;i+=7)r(i,y+3,1,1,'trim');
}
// A continuous bent rim, deep seat and tapered legs. The seat anchors are shared
// by the cloth, cane and walnut versions.
function rails(b){
 const {r,box,night,mint,berry}=b;
 const ink='#40202a',chest=night?'#6c3226':'#8c4429',tan=night?'#aa5c36':'#c47a40',gold=night?'#dc8f48':'#efad5f',high='#ffdc8d';
 const dye=mint?['#27463c','#3b6b57','#54967b','#82b798','#afd4a3','#daf0bc']:
 berry?['#6a292e','#913338','#bd4843','#dc6553','#f2906a','#ffd798']:
 ['#30263c','#3a3651','#485879','#617da2','#89a6b0','#c3c6af'];
 const rim=(x,y,w,h,d,c)=>box(x,y,w,h,c,d);
 const disc=(x,y,widths,c)=>{
  for(let i=0;i<widths.length;i++)r(x-widths[i],y+i,widths[i]*2+1,1,c);
 };
 function rod(x,y,end,h,back=false){
  for(let j=0;j<h;j++){
   const k=x+Math.round((end-x)*j/(h-1)),w=j<4?5:4;
   r(k-2,y+j,w,1,ink);
   if(j<h-1){
    r(k-1,y+j,w-2,1,j<4||back?chest:tan);
    if(!back)r(k-1,y+j,1,1,j<4?tan:gold);
    if(j===h-4||j===h-3)r(k-1,y+j,w-2,1,back?tan:j===h-4?high:chest);
   }
  }
 }
 return {ink,chest,tan,gold,high,dye,rim,disc,rod};
}
export function chair(b,cx,y,seat){
 const {r,box,mint,berry,night}=b,{ink,chest,tan,gold,high,dye,rim,rod}=rails(b);
 const x=cx,H=y-25;
 box(x-17,y+11,39,6,'#58281e54');box(x-14,y+13,32,4,'#53202245');
 for(const s of [-1,1]){
  rod(x+8*s,y+1,x+9*s,12,true);rod(x+11*s,y+4,x+13*s,12);
 }
 r(x-10,y+9,21,2,'#633225');r(x-9,y+9,17,1,'#975537');
 // The arched crowns have wider shoulders than their straight lower rails.
 const shape=mint?[6,9,11,12,13,14,14,15]:berry?[10,13,14,15,16]:[6,10,12,13,13,14,15];
 for(let j=0;j<27;j++){
  const w=shape[j]||shape.at(-1),v=shape[Math.max(0,j-2)]||shape.at(-1);
  r(x-w,H+j,2*w+1,1,ink);
  if(j===0)continue;
  r(x-w+1,H+j,2*w-1,1,chest);
  r(x-w+1,H+j,2,1,gold);r(x+w-2,H+j,1,1,tan);
  if(j<5)r(x-v+2,H+j,2*v-4,1,j===1?high:j===2?gold:tan);
  if(j>=4){
   const q=Math.min(11,v-3);
   r(x-q-1,H+j,2*q+3,1,ink);
   if(j>4)r(x-q,H+j,2*q+1,1,mint?'#8f5432':dye[1]);
  }
 }
 if(mint){
  // Crossed cane strips, clipped to the arch and shaded by its rim.
  for(let j=0;j<16;j++)for(let i=-10;i<=10;i++){
   if(Math.abs(i)>8+j)continue;
   const a=(i+j+20)%5,z=(i-j+30)%5;
   const t=a===0||z===0?j<2?tan:'#d99956':a===1||z===1?'#b9723b':'#96512e';
   r(x+i,H+6+j,1,1,t);
  }
  r(x-11,H+9,1,11,gold);r(x+11,H+9,1,11,tan);
  for(const s of [-1,1]){r(x+13*s,H+10,1,6,high);r(x+13*s-1,H+17,3,2,chest);r(x+13*s,H+17,2,1,gold);}
 }else if(berry){
  for(const dx of [-8,0,8]){
   rim(x+dx-4,H+5,9,19,3,dye[2]);rim(x+dx-3,H+5,7,17,2,dye[3]);
   r(x+dx-1,H+5,4,1,dye[4]);r(x+dx-3,H+7,2,9,dye[4]);r(x+dx-2,H+6,3,1,dye[5]);
   r(x+dx+3,H+10,1,12,dye[2]);r(x+dx-1,H+11,3,2,dye[2]);r(x+dx,H+11,1,1,dye[0]);r(x+dx,H+13,1,1,dye[4]);
  }
 }else{
  rim(x-11,H+5,23,20,3,'#c68648');rim(x-10,H+6,21,19,3,dye[1]);rim(x-9,H+7,19,16,2,dye[2]);
  r(x-6,H+7,12,1,dye[3]);r(x-9,H+9,1,10,dye[3]);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const u=x-6+i*6+(j%2)*3,v=H+9+4*j;
   if(u>x+8)continue;
   r(u-1,v,2,1,dye[1]);r(u,v+1,1,1,dye[3]);
  }
  for(const s of [-1,1]){const xx=x+s*13;rim(xx-2,H,5,6,2,ink);rim(xx-1,H+1,3,4,1,tan);r(xx-1,H+2,2,1,high);r(xx-1,H+5,3,1,gold);}
 }
 rim(x-15,y,31,9,3,ink);r(x-13,y+4,27,3,chest);r(x-11,y+6,22,1,tan);
 pad(b,x-14,y-3,29,seat);r(x-12,y+4,24,1,ink);r(x-9,y+5,18,1,gold);
}
export function table(b,center,y,front=false,x=center){
 const {r,box,berry,mint,night}=b,{ink,chest,tan,gold,high,disc}=rails(b);
 if(!front){box(x-14,y+20,32,5,'#622c2250');box(x-8,y+19,30,4,'#52202b35');box(x-10,y+20,23,4,'#52202b65');}
 // Turned pedestal with a weighted foot and an inset warm brass ring.
 disc(x,y+17,[4,7,10,11,11,9,6],ink);
 disc(x,y+18,[4,7,10,9,6],chest);disc(x,y+19,[6,9,6],tan);
 r(x-9,y+20,6,1,gold);r(x-6,y+19,4,1,high);r(x-5,y+22,9,1,chest);
 const widths=[7,6,5,4,3,4,3,2,2,2,3,3,4,5];
 for(const [j,k] of widths.entries()){
  const v=y+6+j;
  r(x-k,v,2*k+1,1,ink);r(x-k+1,v,2*k-1,1,j<4?chest:tan);
  r(x+k-2,v,2,1,chest);r(x-k+1,v,1,1,j<4?tan:gold);
  if(j===5||j===11){r(x-k+1,v,2*k-1,1,gold);r(x-k+2,v,2,1,high);}
 }
 // Shallow elliptical surface. Underside and polished edge remain separate.
 const top=[10,15,18,20,21,22,22,21,20,17,13,8];
 disc(center,y-2,top,ink);disc(center,y-3,top,chest);
 disc(center,y-4,top,tan);disc(center,y-5,top,ink);
 const surface=night?'#9c5335':berry?'#ffe9b8':'#efb873';
 const half=[10,15,18,20,21,21,20,18,15,10];
 disc(center,y-4,half,night?'#d7954c':berry?'#d6875e':'#ffe6a1');
 disc(center,y-3,[10,15,18,20,20,18,15,10],surface);
 for(let j=0;j<7;j++){
  const a=center-16+j;
  r(a,y-3+j,7,1,night?'#ffd59938':'#fff4cd61');
  r(a+9,y-3+j,2,1,'#fff6b833');
 }
 r(center-9,y-4,16,1,night?'#f1bc72':'#fff8c7');
 if(berry){
  for(let j=0;j<11;j++){
   const u=center+7+Math.floor(j*.35);
   r(u,y-3+j,6,1,'#df795d');r(u+1,y-3+j,4,1,j<8?'#ffd197':'#de7553');
   if(j%3===0)r(u+1,y-3+j,4,1,'#fff3c4');
  }
  for(let i=-3;i<=3;i++){
   const v=y+4-Math.floor(i*i*.36),u=center+6*i;
   box(u-3,v,7,5,'#8e4837',2);box(u-3,v,6,4,'#f1b984',1);r(u-2,v,5,2,'#ffe9b8');r(u-1,v+2,2,1,'#fff5ce');
   if(i===2)r(u-1,v,2,3,'#d3634e');
  }
 }else{
  r(center-14,y-1,12,1,night?'#783c2d':'#d99d57');r(center+3,y+1,9,1,night?'#b46b3f':'#e2a861');
  r(center-8,y+2,7,1,night?'#c27945':'#f9d48b');
  r(center-16,y+5,4,1,gold);r(center-13,y+6,8,1,gold);r(center-8,y+7,17,1,night?gold:tan);
  if(night){r(center+14,y+4,4,1,high);r(center-6,y+7,4,1,high);}
 }
}
// A 23 × 27 px high stool with a slim cushion and a low footrest.
export function stool(b,x){
 const {r,box,berry,night}=b,{ink,chest,tan,gold,high,dye,disc,rod}=rails(b);
 box(x-12,159,27,5,'#54252155');box(x-9,160,20,3,'#4d192649');
 if(berry){
  disc(x,157,[6,9,10,9,6],ink);disc(x,158,[6,9,6],chest);disc(x,158,[5,7],tan);
  r(x-6,159,5,1,gold);
  r(x-3,142,7,17,ink);r(x-2,142,5,16,chest);r(x-1,143,3,14,tan);r(x-1,145,1,11,high);
  disc(x,150,[6,8,8,6],ink);disc(x,151,[7,6],gold);r(x-4,151,9,1,chest);
  r(x-3,156,7,1,gold);
 }else{
  for(const s of [-1,1]){rod(x+3*s,143,x+5*s,16,true);rod(x+6*s,143,x+9*s,19)}
  r(x-6,150,13,2,ink);r(x-5,150,11,1,chest);
  r(x-8,153,17,3,ink);r(x-7,154,15,1,tan);r(x-6,154,6,1,gold);
  for(const s of [-1,1]){const xx=x+s*7;r(xx-1,147,3,1,gold);r(xx-1,154,2,1,chest)}
 }
 disc(x,139,[8,10,10,10,9,7,5],ink);
 disc(x,140,[8,9,9,8,6],chest);disc(x,140,[7,9,8,6],tan);
 r(x-6,143,11,1,gold);r(x-5,143,3,1,high);
 for(const d of [-6,0,6])r(x+d,143,1,1,chest);
 disc(x,135,[6,9,10,11,11,10,8,6],ink);
 disc(x,136,[6,9,10,10,8,6],dye[1]);
 disc(x,136,[6,9,10,9,7],dye[3]);disc(x,137,[7,9,8],dye[4]);
 r(x-6,137,9,1,dye[5]);r(x-8,138,3,1,dye[5]);r(x-6,140,13,1,dye[2]);
 if(berry)for(const d of [-4,1,5])r(x+d,138,2,1,dye[2]);
 if(night)r(x-4,141,8,1,gold);
}
