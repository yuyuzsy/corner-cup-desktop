import {swatch} from './pixel-light.mjs';
// The same loom pattern is used for room pixels and the shop swatches.
const dyes={
 rug_pine:['#453e2c','#556246','#788653','#c6bb7c','#e7c68c','#a26840'],
 rug_berry:['#713a2a','#9f5039','#be684a','#df935c','#f0c786','#6d7346'],
 rug_night:['#433336','#474657','#606075','#987160','#edbe74','#c67a49']
};
export function weave(c,id,small=false){
 const [edge,border,field,mid,cream,accent]=dyes[id];
 const r=(x,y,w,h,color)=>{c.fillStyle=swatch(color);c.fillRect(x,y,w,h)};
 const width=small?26:102,h=small?18:24,m=width/2;
 c.save();c.translate(small?3:149,small?7:169);
 // Project the woven rows onto the floor. Front edge and tassels sit on the wood.
 for(let y=0;y<h;y++){
  const inset=small?0:Math.round((h-y)*.27),w=width-inset*2;
  const row=(x,len,col)=>r(inset+x,y,len,1,col);
  if(!small)r(inset+1,y+2,w,1,'#60352088');
  if(y%3===1){row(-2,3,mid);row(w-1,3,mid);}
  const d=Math.min(y,h-1-y);
  row(0,w,edge);
  if(d>=1)row(1,w-2,border);
  if(d===2)row(2,w-4,cream);
  if(d>=3){row(3,w-6,field);row(2,1,cream);row(w-3,1,cream);}
  if(d===4)row(4,w-8,mid);
  if(d>4){row(4,1,mid);row(w-5,1,mid);}
  if(d>4&&y%4===0)row(5,w-10,id==='rug_night'?'#565368':'#6c372115');
 }
 const cy=h/2;
 const star=(x,y,col)=>{r(x-1,y,3,1,col);r(x,y-2,1,5,col);};
 const petal=(x,y)=>{r(x-2,y-3,4,7,cream);r(x-5,y-1,10,3,cream);r(x-2,y-1,4,3,accent);r(x-1,y-1,2,1,mid);};
 const diamond=(x,y,wide,col)=>{for(let a=-3;a<=3;a++){const n=(4-Math.abs(a))*wide;r(x-n,y+a,n*2,1,col);}};
 if(id==='rug_night'){
  for(let i=-4;i<=4;i++){const reach=[7,7,7,6,4][Math.abs(i)];r(m-reach,cy+i,reach+2,1,cream);if(Math.abs(i)<4)r(m-reach+4,cy+i,reach+1,1,field);}
  star(m+4,cy-1,cream);
 }else if(id==='rug_berry')petal(m,cy);
 else {diamond(m,cy,small?2:3,cream);diamond(m,cy,small?1:2,border);r(m-2,cy-1,4,3,accent);}
 if(!small)for(const dir of [-1,1]){
  const cx=m+dir*27;
  if(id==='rug_berry'){petal(cx,cy);r(cx+6,cy-2,4,2,accent);r(cx-10,cy+1,4,2,accent);}
  else if(id==='rug_pine'){diamond(cx,cy,2,border);diamond(cx,cy,1,cream);}
  else {diamond(cx,cy,2,mid);star(cx,cy,cream);star(cx+7*dir,cy-3,cream);}
  for(const off of [15,39])star(m+dir*off,cy+(off===15?-1:0),cream);
 }
 c.restore();
}
export function hang(c,id,small=false){
 const r=(x,y,w,h,color)=>{c.fillStyle=swatch(color);c.fillRect(x,y,w,h)};
 const stars=id==='garland_star',width=small?30:70,cord='#623926';
 c.save();c.translate(small?1:15,small?6:14);
 const line=x=>Math.round((small?0:14*x/width)+(small?5:10)*4*x*(width-x)/(width*width));
 for(let x=0;x<=width;x++){r(x,line(x),1,2,cord);r(x,line(x),1,1,'#ad7142');}
 for(let i=0;i<(small?3:5);i++){
  const x=small?5+i*10:7+i*14,y=line(x)+1;
  if(stars){
   const j=y+(i%2?7:4);
   r(x,y,1,j-y,cord);r(x-1,j-1,3,2,'#825234');
   r(x-1,j,3,7,cord);r(x-4,j+2,9,3,cord);r(x-2,j+1,5,5,'#c1783c');
   r(x-3,j+3,7,1,'#fcbd51');r(x,j,1,7,'#ffcb56');r(x-1,j+2,3,3,'#fff0a0');r(x,j+2,1,2,'#fff8d5');
  }else{
   const [base,lite]=[['#ac5032','#ea8750'],['#496650','#8aab79'],['#c48a3b','#f4c679'],['#a34936','#dc7251'],['#4e7460','#8eaf78']][i];
   for(let j=0;j<10;j++){const a=4-Math.floor(j/2);r(x-a,y+j,2*a+1,1,cord);if(j<8)r(x-a+1,y+j,2*a-1,1,j<2?lite:base);}
   r(x-1,y+3,2,2,lite);
  }
 }
 c.restore();
}
