import {brushes} from './furnishings.mjs';
export function swatchIcon(c,id){
 const {r,box,emblem,berry,night}=brushes(c,id);
 box(1,3,30,26,'ink');r(2,5,28,21,'deep');r(3,5,26,15,'paint');
 for(let i=0;i<5;i++)r(4+i*6,5,1,14,'shade');
 r(3,20,26,7,'wood');r(3,24,26,1,'bark');
 if(berry)for(let i=0;i<4;i++)r(3+7*i,20+i%2*3,6,3,'honey');
 r(20,4,1,5,'ink');box(16,8,9,4,'ink',1);r(17,9,7,2,'trim');r(18,12,5,1,'milk');
 box(4,9,12,13,'ink');box(5,10,10,10,'cloth');emblem(10,15);
 r(5,21,2,5,'ink');r(13,21,2,5,'ink');r(5,20,10,2,'light');
 r(20,20,3,6,'ink');r(21,21,1,4,'trim');r(17,25,9,1,'ink');
 box(14,17,15,5,'ink',1);r(15,18,13,2,night?'oak':'milk');r(16,20,11,1,'trim');
 r(19,14,4,3,'milk');r(23,15,2,1,'milk');r(20,14,2,1,'wood');
}
export function plasterWall(c,id,plain=false){
 const {r,box,mint,berry,night,star}=brushes(c,id);
 // Keep one large quiet area between the window, the menu and the shelves.
 const plaster=plain?'#deb88b':mint?'#acc6a5':berry?'#ffe1ae':'#637888';
 r(101,0,96,109,plaster);
 r(101,0,96,9,'deep');r(101,2,96,5,'wood');r(101,7,96,1,'oak');
 r(107,4,36,1,'#f3c4774d');r(127,5,39,1,'#723d335c');r(170,3,20,1,'#ffce7540');
 r(102,9,95,5,'#723d3324');r(102,14,95,3,'#723d3312');
 r(101,8,3,101,'deep');r(104,8,1,100,'honey');
 for(let y=31;y<98;y++){
  const d=Math.round((y-31)*.72);
  if(d<80)r(105+d,y,15,1,'#ffeeae1e');
 }
 if(night){
  // One suspended crescent, readable at 320 pixels.
  r(171,9,1,16,'#c89b5d');
  box(166,22,12,12,'#ffdb85',4);box(170,20,10,11,plaster,4);
  star(182,22);r(163,34,2,2,'milk');
 }
 if(berry){
  // Narrow drape in pink linen with a cream hem.
  for(let i=0;i<6;i++){
   const x=105+15*i;
   box(x,10,15,9,'#b96054',3);box(x,9,15,9,'#dd8269',3);r(x+3,16,9,1,'#ffcc96');
  }
  r(105,9,90,4,'#c36a5b');
 }
 r(104,91,93,18,'bark');r(104,94,93,13,'wood');r(104,91,93,1,'honey');
 for(let x=112;x<197;x+=22)r(x,95,1,11,'#75361e60');
 r(104,105,93,1,'oak');r(104,108,93,1,'ink');
 r(195,8,2,101,'deep');r(194,9,1,97,'oak');

 for(const [x,y] of [[108,43],[152,45],[189,54]]){
  r(x,0,1,y-9,'ink');r(x-2,7,5,3,'deep');r(x-1,y-13,3,5,'bark');r(x-2,y-11,5,3,'ink');
  const profile=mint?[3,5,6,7,8,9,9,10]:berry?[4,6,7,8,8,9,9,9]:[5,5,6,6,7,8,9,10];
  for(let i=0;i<8;i++){
   const k=profile[i];r(x-k,y-9+i,k*2+1,2,'ink');
   r(x-k+1,y-9+i,k*2-1,1,mint?'#508070':berry?'#f4bd7a':'#ae6235');
   r(x-k+2,y-9+i,k,1,mint?'#89b39a':berry?'#ffe7ac':'#df9851');
   r(x-k+3,y-9+i,2,1,mint?'#cad9a6':berry?'#fff9d8':'#ffd690');
  }
  // Polished brass collar, softly stepped rim and a reflected strip of window.
  r(x-1,y-12,3,2,'#b06934');r(x-1,y-12,1,1,'#ffec9e');
  r(x-4,y-8,3,1,'#fffada94');r(x-6,y-6,2,2,'#fff3b381');
  r(x+3,y-7,1,3,'#56262b45');r(x+4,y-4,2,2,'#77331e50');
  if(berry)for(const d of [-3,0,3])r(x+d,y-7,1,5,'#ba6b3540');
  r(x-10,y-2,21,2,'ink');r(x-10,y-3,20,1,'#5b3325');r(x-9,y-2,19,1,'honey');r(x-5,y,11,2,'#ffe79c');r(x-3,y+2,7,1,'#fff2bb');
 }

}
