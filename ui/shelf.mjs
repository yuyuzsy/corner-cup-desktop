import {cabinet} from './joinery.mjs';
import {brushes,finishes} from './furnishings.mjs';
// Matching materials for live props. The coffee and pastry colours remain
// independent, so each order is readable against its own cabinet.
export const fittings=Object.fromEntries(Object.entries(finishes).map(([id,p])=>[id,{
 edge:p.ink,deep:p.deep,shadow:p.shade,wood:p.paint,mid:p.lit,light:p.glint,
 cream:p.milk,top:p.trim,lining:p.bark
}]));
export function teaTable(c,id,x,y){
 const {r,box,mint,berry}=brushes(c,id);
 box(x-8,y-2,16,3,'shadow',1);r(x-6,y-2,12,2,'ink');r(x-2,y-10,5,8,'ink');r(x-1,y-9,3,7,'oak');
 box(x-8,y-14,16,7,'ink');box(x-7,y-13,14,5,berry?'paint':mint?'shade':'wood');
 r(x-6,y-13,12,2,berry?'milk':'honey');r(x-4,y-8,8,1,'trim');
}
export function frameBoard(c,id){
 const {r,night,mint,berry,star}=brushes(c,id);
 r(115,47,44,38,'ink');r(117,49,40,34,'wood');r(118,50,38,32,'trim');
 r(119,51,36,30,'ink');r(120,52,34,28,night?'#363e4e':'#334f42');
 for(const x of [117,155])for(const y of [49,81])r(x,y,2,2,berry?'milk':'honey');
 
}
export function outfit(c,id,shelf=id){
 const b=brushes(c,id),{r,mint,berry,night}=b;
 cabinet(brushes(c,shelf));
 // Sloping window header and sill.
 for(let x=0;x<101;x++){
  const h=7+Math.floor(x*.22);
  r(x,0,1,h,'deep');r(x,h-5,1,4,'paint');r(x,h-2,1,1,'lit');r(x,h-1,1,1,'ink');
  if(x>8)r(x,0,1,Math.floor((x-8)*.16),'shade');
 }
 r(0,0,5,114,'ink');r(1,1,3,111,'paint');r(4,8,1,99,'lit');r(97,29,4,84,'deep');r(98,31,2,81,'lit');
 // Long counter top ties the work stations together.
 r(104,109,215,16,'ink');r(106,110,211,9,night?'wood':berry?'honey':'oak');
 r(105,119,213,5,'shade');r(105,119,213,1,'trim');r(105,121,213,2,'paint');r(108,124,208,1,'deep');
 r(107,110,209,1,night?'oak':berry?'milk':'honey');
 // End grain, the light from the window and short reflections on the lacquer.
 const glaze=night?'#f8af6a':berry?'#ffe9b0':'#ffce87';
 for(let i=0;i<8;i++){
  const xi=174+i*2;
  r(xi,111+i,27,1,glaze+'36');r(xi+35,111+i,7,1,glaze+'2b');
  r(239+i*2,111+i,19,1,glaze+'29');
  r(278-i,111+i,25,1,'#6f2d251c');
 }
 r(110,110,206,1,'#66342c66');
 for(const [x,y,w] of [[123,117,18],[185,117,14],[195,115,8],[217,113,5],[238,116,7],[261,114,10],[272,115,4],[299,117,12]]){
  r(x,y,w,1,'#87342a2e');r(x+1,y+1,w-3,1,'#ffecab57');
 }
 r(105,119,213,1,'trim');r(106,120,212,1,'oak');r(106,122,212,1,'#763b2c69');
 r(105,123,213,1,'bark');r(104,120,2,4,'deep');
 for(const [x,w] of [[111,12],[135,9],[163,10],[192,24],[247,10],[263,21],[305,5]]){
  r(x,119,w,1,night?'#f4af64':'#ffedb9');r(x+2,121,Math.floor(w*.5),1,'#fdb67378');
 }
 for(const x of [106,315]){
  r(x,120,3,4,'#673126');r(x+1,120,2,3,'#da893c');r(x+1,120,1,2,'#ffdc86');
 }
 for(let i=0;i<4;i++)r(103+i,117-i*2,2,2,'ink');
}
