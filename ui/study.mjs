// Hand-drawn room-grid elements for the second winter study.
import {landscape} from './skyline.mjs';
import {hang} from './textiles.mjs';
export function drapes(c,b,sky,curtain){
 const {r,box,mint,berry,night}=b;
 const [edge,fold,mid,bright,rim]=curtain==='curtain_green'?['#35443b','#48705c','#62957a','#9cc099','#d1dca5']:curtain==='curtain_gold'?['#774530','#cd7234','#eb9d47','#ffd475','#fff1b1']:mint?['#534132','#b96532','#db8d49','#ffc374','#ffe6a3']:
 berry?['#694034','#d1956a','#eeb282','#ffdda3','#fff0c8']:['#443037','#48506a','#647691','#93a4ad','#ffdd98'];
 r(0,0,101,110,'#57332c');landscape(c,sky,false);
 for(let x=0;x<101;x++){
  const h=7+Math.floor(x*.22);
  r(x,0,1,h,'#794633');r(x,h-5,1,4,'#af663c');r(x,h-3,1,2,'#d58f52');r(x,h-1,1,2,'#51282a');r(x,h+1,1,2,'#975032');
  if(x>8)r(x,0,1,Math.floor((x-8)*.16),'#673626');
 }
 for(const x of [0,95]){r(x,7+Math.floor(.22*x),6,103,'#51282a');r(x+1,8+Math.floor(.22*x),4,101,'#985032');r(x+2,9+Math.floor(.22*x),1,100,'#e39150');}
 // Pairs of curtains with lightly gathered folds, cinched above the sill.
 for(const side of [0,1]){
  const y0=side?28:10,p=(x,y,w,h,t)=>r(side?96-x-w:5+x,y,w,h,t);
  for(let y=y0;y<106;y++){
   let len=y<77?9+Math.round((side?11:14)*Math.pow((77-y)/(77-y0),.78)):8+Math.floor((y-77)*.28);
   if(y<y0+5&&!side)len=Math.min(len,(2+y-y0)*4);
   p(0,y,len,1,edge);p(1,y,len-2,1,fold);p(3,y,len-6,1,mid);
   p(2,y,1,1,bright);p(len-4,y,2,1,bright);p(len-3,y,1,1,rim);
   if(len>11){p(Math.floor(len*.45),y,2,1,fold);p(Math.floor(len*.45)+2,y,2,1,bright);}
   if(len>17)p(7,y,1,1,bright);
   if(berry&&y%11===5)p(2,y,len-4,1,'#da7c633f');
  }
  p(0,74,12,6,edge);p(1,75,10,3,night?'#cd8343':'#9e5839');p(2,75,8,1,'#ffe599');
  p(9,76,4,3,'#ffcb71');p(10,79,1,6,'#7f4727');p(9,83,3,4,'#f5b657');
  p(1,102,14,1,rim);p(0,105,17,1,edge);
 }
 for(let x=0;x<101;x++){
  const y=8+Math.floor(x*.22);
  r(x,y-2,1,1,'#f1ae63');r(x,y,1,2,'#642f28');
 }
}
export function windowCharm(c,b){
 const {r,box,mint,berry,star,print}=b;
 if(mint){hang(c,'garland_star');return}
 if(berry){
  // Berry-shaped glass beads between three lengths of cotton cord.
  for(let i=0;i<66;i++){
   const y=17+Math.floor(13*i/65+9*Math.sin(i*Math.PI/65));
   r(17+i,y,1,2,'#633529');r(17+i,y,1,1,'#fbd991');
  }
  for(const x of [26,39,52,65,78]){
   const y=17+Math.floor(13*(x-17)/65+9*Math.sin((x-17)*Math.PI/65));
   r(x,y+1,1,4,'#674530');box(x-3,y+3,7,7,'#682b2c',2);
   box(x-2,y+4,5,5,'#e46043',1);r(x-1,y+4,2,2,'#ffebac');r(x-2,y+1,2,2,'#9baf54');
  }
 }else{
  for(const [x,h] of [[28,18],[49,22],[75,15]]){
   const y=10+Math.floor(x*.22);r(x,y,1,h,'#815033');r(x,y+2,1,h-4,'#ffd77c');
   const a=y+h;
   if(x===49)print(x-5,a-2,['....ooo.....','..oohh......','.ohhh.......','.ohh........','ohhh........','ohhh........','ohhhh......o','.ohhhh...oho','.ohhhhhhhho.','..oohhhhho..','....ooooo...'],{o:'#73402b',h:'#ffe37f'});
   else{box(x-4,a-3,9,9,'#74452f',3);star(x,a+1,'#ffda79');}
  }
 }
}
export function sill(b){
 const {r,box,mint,berry,night}=b;
 // Three surfaces with a continuous ledge below the paws.
 r(0,106,104,10,'ink');r(1,107,101,7,'wood');r(2,107,99,5,'honey');
 r(3,107,95,1,'milk');r(1,112,101,1,'trim');r(1,114,101,1,'bark');
 if(mint){
  r(4,110,23,1,'oak');r(58,111,30,1,'oak');r(23,112,12,1,'milk');
 }else if(berry){
  r(1,108,100,6,'#f3d9ac');r(2,111,99,1,'#cc7053');
  for(let x=2;x<100;x+=10){
   r(x+1,113,8,3,'#ffe8ba');r(x+3,116,4,1,'#ffedbc');
   r(x+4,114,2,1,'#d68460');
  }
 }else{
  r(31,107,46,6,'#576479');r(31,112,46,1,'#edc473');r(32,108,44,1,'#92a0a9');
  r(12,117,80,2,'#9a583b');r(12,118,80,1,'#d19b54');
 }
 // Subtle carving and a warm under-sill shadow.
 r(0,120,104,4,'#4e1f2329');
 if(night)for(const x of [22,73]){box(x-5,123,12,4,'#87563c',1);r(x-3,124,8,1,'#ecb869');}
}
function florist(b){
 const {r,box}=b;
 function leaf(x,y,side,t='#719150'){
  for(let i=0;i<4;i++){const w=3-Math.abs(i-2);r(x+i*side*2-1,y-i,4,w+1,'#374631');r(x+i*side*2,y-i,2,w,t);}
  r(x+4*side,y-2,2,1,'#bfcb68');
 }
 function flower(x,y,t,k,shape){
  if(shape===1){
   box(x-3,y-3,7,8,'#743631',2);r(x-3,y-4,2,4,'#71392e');r(x+2,y-4,2,4,'#71392e');
   r(x-2,y-2,5,5,t);r(x-2,y-3,1,3,k);r(x+2,y-3,1,3,t);r(x-1,y,1,3,k);r(x+1,y+1,1,2,'#a73835');
  }else if(shape===2){
   for(const [a,d] of [[0,0],[1,-3],[0,-6],[-1,-1]]){r(x+a-2,y+d,5,3,'#3f3544');r(x+a-1,y+d,3,2,t);r(x+a-1,y+d,1,1,k);}
  }else{
   box(x-4,y-2,9,5,'#82492d',1);box(x-2,y-4,5,9,'#82492d',1);
   r(x-3,y-1,7,3,t);r(x-1,y-3,3,7,t);r(x-1,y-1,3,3,k);r(x-1,y-1,1,1,'#fff2b0');
  }
 }
 function pot(x,y,color,glaze,wide=0){
  box(x-9-wide,y,19+wide*2,2,'#67413382',1);
  box(x-7-wide,y-9,15+wide*2,10,'#542d27',2);
  box(x-6-wide,y-8,13+wide*2,8,color,2);
  r(x-5-wide,y-7,3,6,glaze);r(x-4-wide,y-6,1,3,'#fff2bb');
  r(x+4+wide,y-6,1,4,'#613a3857');r(x-4-wide,y-1,9+wide*2,1,'#6e292541');
  box(x-9-wide,y-11,19+wide*2,5,'#643325',1);r(x-8-wide,y-10,17+wide*2,3,color);r(x-7-wide,y-10,15+wide*2,1,glaze);
 }
 return {leaf,flower,pot};
}
export function leftPlant(b){
 const {r,box,mint,berry}=b,{leaf,flower,pot}=florist(b);
 const x=23,y=110;
 if(mint){
  // Broad leaves, so they read against the busy muntins even at 1x.
  const sprig=(a,d,side,light)=>{
   const tint=light?'#a2bc67':'#73964f',back='#33442f';
   r(a,d+3,2,100-d,back);
   for(let j=0;j<7;j++){
    const u=[2,4,6,7,7,5,3][j],left=a+(side>0?5-j: j-5)-Math.floor(u/2);
    r(left,d+j,u+1,2,back);
    if(j>0&&j<6)r(left+1,d+j,u-1,1,tint);
    if(j>1&&j<5)r(left+1,d+j,2,1,light?'#e4db86':'#b0c96a');
   }
  };
  sprig(24,78,1,false);sprig(19,81,-1,true);sprig(25,85,1,true);
  sprig(22,88,-1,false);sprig(18,92,-1,true);sprig(26,92,1,false);
  pot(x,y,'#bc673e','#ebac60',1);r(x-5,y-4,11,1,'#f7c980');
 }else if(berry){
  for(let i=-1;i<2;i++){const a=x+i*6,h=i===0?82:87;r(a,h,1,16,'#3d4c37');leaf(a,h+8,i===-1?-1:1);flower(a,h,'#fb8776','#ffd5a1',1)}
  pot(x,y,'#f1c190','#ffedae',2);r(x-2,y-5,5,3,'#bc4837');
 }else{
  r(x-2,80,3,23,'#603834');
  for(let i=0;i<3;i++){const w=3+3*i,a=78+6*i;
   for(let j=0;j<9;j++){const h=Math.floor(w*j/8)+2;r(x-h,a+j,h*2,2,'#293a36');r(x-h+1,a+j,h*2-3,1,i===0?'#84a477':'#487864');if(j<6)r(x-h+1,a+j,2,1,'#e6e1bb');}}
  pot(x,y,'#627988','#a9c8b7');r(x-5,y-4,11,1,'#f7c980');
 }
}
export function bouquet(b){
 const {r,box,mint,berry}=b,{leaf,flower}=florist(b);
 const x=86;
 box(x-8,110,17,2,'#753b2b61',1);
 for(const [dx,h] of [[5,87],[-5,85],[0,79]]){
  for(let i=h;i<100;i++){const off=Math.round(dx*(100-i)/(100-h));r(x+off,i,1,1,'#384032');}
  flower(x+dx,h,mint?'#fff5cf':berry?'#f26659':'#a798d0',mint?'#ef992e':berry?'#ffc187':'#f6dfbd',mint?0:berry?1:2);
 }
 leaf(x,94,-1,'#879c53');leaf(x,92,1);
 const glaze=mint?'#7caead':berry?'#ffd9a1':'#899cae';
 r(x-4,94,9,6,'#512c2c');r(x-3,95,7,5,glaze);
 box(x-6,98,13,13,'#57312c',3);box(x-5,99,11,11,glaze,3);
 r(x-3,94,7,1,'#fff4c2');r(x-3,100,2,6,'#fff5d5');r(x-2,106,2,2,'#fff5d5');
 r(x+3,102,2,5,'#69473d70');r(x-2,108,6,1,'#72393266');
 if(berry)r(x-4,103,9,2,'#ce6752');
}

export function chalkboard(b){
 const {r,box,mint,berry,night,star}=b;
 const face=mint?'#284239':berry?'#513236':'#303744';
 const trim=mint?'#dd9c55':berry?'#ffcf99':'#d99e58';
 box(115,50,43,38,'#652e223d',3);
 box(112,47,44,38,'ink',berry?5:2);box(113,48,42,36,'wood',berry?4:1);
 box(114,49,40,33,trim,berry?4:1);box(115,50,38,31,'bark',berry?4:1);
 box(116,51,36,29,face,berry?3:1);
 r(120,51,29,1,'#291c2355');r(114,81,40,1,'honey');
 r(111,83,46,3,'ink');r(112,83,44,1,'oak');r(115,84,38,1,'wood');
 r(118,81,7,2,'milk');r(143,80,8,3,'bark');r(144,80,6,2,'#aa7e56');
 if(mint){
  for(const [x,y] of [[112,48],[117,46],[110,52],[113,55]]){
   box(x,y,5,4,'#405535',1);r(x+1,y,3,2,'#95b85e');
  }
  r(112,48,2,2,'#ffe692');
 }else if(berry){
  for(let j=0;j<7;j++){box(116+5*j,47,5,4,j%2?'#feebbc':'#ce6251',1);}
 }else{
  for(const x of [115,152]){r(x,48,2,2,'honey');r(x,49,1,1,'milk');}
  star(151,52);star(119,77);
 }
}
export function printArt(b){
 const {r,box,mint,berry,night,star,print}=b;
 const ink='#49222a';
 // Slender cord, stepped mitres, oak bevel and linen mat.
 for(let i=0;i<9;i++){
  r(171+i,50+i,2,1,'#663628');r(171-i,50+i,2,1,'#663628');
  r(172+i,51+i,2,1,'#67312642');r(172-i,51+i,2,1,'#67312642');
 }
 r(170,49,4,3,ink);r(171,49,2,2,'honey');r(171,49,1,1,'milk');
 box(159,60,31,32,'#53232b49',1);r(157,57,31,33,ink);
 r(158,58,29,31,night?'#8a4632':berry?'#c86c40':'#c2773a');
 r(158,58,28,1,'#ffca73');r(158,59,1,28,'#eeaa58');r(186,59,1,30,'#693129');
 r(159,59,27,29,'#67332a');r(160,60,25,27,'#f8e6bb');r(160,87,26,1,'#f9b269');
 r(161,60,24,1,'#ddb479');r(163,58,9,1,'#fff0b0');
 for(const x of [158,185])for(const y of [58,87]){r(x,y,2,2,'#aa623a');r(x,y,1,1,'#ffe0a2');}
 const image=mint?[
 'aaaaaaaabbbbbbbbbbbbbbb',
 'aabbbbbbbbbbbbbbyybbbbb',
 'bbbbbbbbbbbbbbbywwybbbb',
 'bbbwwbbbbbbbbbywwwwybbb',
 'bbwwwwwbbbbbccywwwwyccc',
 'cccccccccccccwwyyyycccc',
 'cccccwccccccwWWwccccccc',
 'ccccwwwccccwWmWWwcccccc',
 'cccwwmWwccwWmmMmswcccwc',
 'ccwWmmmWwwsmmmMmmswcwWw',
 'wwsmmMmsmmmmmMmmmmswmmm',
 'msmmMmmmsmmmMmmsssmmmmm',
 'mmMMmmmmsMMmsssoooossss',
 'sssssossssssooooooooooh',
 'ooooooonnnooooooolloolh',
 'hhooolrrrRnooooohhllohh',
 'hhSllrRrrrRnllllllSlhhl',
 'llSlnnnnnnnnnlllSlSllll',
 'lSSSlwbyywdolllSSSSllSl',
 'SSSShwbyywdohhllSSSllSl',
 'SSSSsnnnnnoohhllSSSlSSS',
 'SGSllllllyyhhllSGGSSSSS',
 'GGSSSlhhyhhhhllSSSGGGSS',
 'GSSSSlhhhhhlllSSSGGGGSS',
 'GGSSlllhhhlllSGGGGGGGSS'
 ]:berry?[
 'aaabbbbbbbbbbbbbbbbbbaa',
 'aabbbbbbbbbyybbbbbbbbba',
 'abbbbbbyybbywybbbbbbbbb',
 'bbbbbbbywbbywybbbbbbbbc',
 'bbbbbbywyybyyybbbbbbccc',
 'bbbbbbbywybbywybbbccccc',
 'bbbbcccbyccywyccccccccc',
 'bbcccccccccyycccccycccc',
 'ccccccnnnnnnnnncccycccc',
 'ccccnrwwwwwwwwRnccccccc',
 'cccnRwdoooooodwRnnnnncc',
 'cccnRwwwwwywwwrrnRRrrnc',
 'cccnrRRRRRRRrrrdnyynrnc',
 'hhhnrRwyRRRrrrrdnhhnrnh',
 'hhhnrRyRRwwRwwrdnnrrnhh',
 'hhhnrRRRrwwwwyrdnrrnhhh',
 'hhhonrRRRrwwyrdnoohhhhh',
 'hoohhnrrRrrrrrndhhooooh',
 'oohwwhnrrrrrrndhhwwhhoo',
 'ohwyhhhnnnnnnhhhhhhhwho',
 'ohhhwwwwhhhhhhwwwwwyhoo',
 'oonhhyywwwwwwwwyyhhnnoo',
 'ooonnnnhhhhhhhhhnnnoooo',
 'ooooooonnnnnnnnnooooooo',
 'oohhhooooooohhhhhhooooo'
 ]:[
 'aaaaaaaaaaaaaaaaaaaaaaa',
 'aaaaaaaaaaaaaabbaaawaaa',
 'aaaayyyaaaawaaabbbbaabb',
 'aaaywwyabbbbbbbbbbbbbbb',
 'aaywwybbbbbbbbbbbbbcbbb',
 'aaywwybbbbbbbbbbbbwcwbb',
 'bbbywwybbbbccccccccwccc',
 'bbbbywwyycccccccccccccc',
 'bbcccyyycccccmccccccccc',
 'cccccccccccmmmMcccccmmc',
 'cccmmcccccmmmMMmmccmmMm',
 'ccmmMmcccmmMMMmmMmmmMMm',
 'mmmMMmmmmmMMmmmmmMMMMMm',
 'ssmmMMmmmmMMmmsssssSSSS',
 'SSSSsssssssssssooooooss',
 'sSSaaaaayyyyyaaaaSSSSSS',
 'SSSaabbbbbbyybbbbbsSSSS',
 'GSSSbbbbyyybbbbbbSSSSGS',
 'GGSSScccbyybbbcbcSSSGGG',
 'GSGSSSbbbbbyyyybbssSGGG',
 'GGGGSSbbyyybbbbsSSGGGGG',
 'GGGGGSScbbbbccsSSGGGGGG',
 'GGGGGSSSbbbbbsSSSGGGGGG',
 'GGGGGGSSSsssSSSSGGGGGGG',
 'GGGGGGGSSSSSSSSGGGGGGGG'
 ];
 const lake={a:'#282b52',b:'#47547b',c:'#8a879e',m:'#51465e',M:'#3c3754',G:'#182941',S:'#26374c',s:'#374967',o:'#ca8357'};
 const palette={w:'#fff4cd',W:'#b8d5be',y:'#ffcc6d',n:'#77392c',d:'#8e4137',r:'#bd3b2e',R:'#ee6941',
  a:'#619997',b:'#8ec2af',c:'#cee0bb',m:'#77a497',M:'#3b6a61',G:'#224837',S:'#3b6142',s:'#628050',l:'#a7af4c',o:'#ddb454',h:'#f4d480'};
 print(161,61,image,{...palette,...(berry?{a:'#d58b5e',b:'#e8ab77',c:'#ffd28d',o:'#d7804f',h:'#f7b76e'}:night?lake:{})});
 if(night){
  for(const [x,y] of [[163,75],[166,80],[181,73],[178,80]]){
   for(let j=0;j<86-y;j++){const w=Math.min(2,Math.floor(j*.33));r(x-w,y+j,2*w+1,1,lake.G);}
  }
 }
 if(mint){
  r(171,74,2,4,'#814434');r(165,78,9,5,'#814434');r(166,78,5,4,'#fff1c4');r(171,78,2,4,'#c87a37');
  r(167,80,1,3,'#4e3023');r(169,79,2,2,'#de7545');r(169,79,1,1,'#ffb945');
  for(let i=0;i<4;i++){r(168-i,74+i,4+i*2,1,'#993d29');r(168-i,74+i,i+1,1,'#f57c44');}
  r(172,73,2,1,'#fff1d2');r(173,72,3,1,'#fff1d2');
 }
 r(161,61,23,1,'#45212730');r(161,62,1,23,'#65371e1f');
}
// Small keepsakes remain tucked behind the vine on the east wall.
export function souvenirs(b,decor){
 const {r,box}=b;
 if(decor.includes('drawing')){
  r(198,53,16,20,'#5d3528');r(199,54,14,18,'#c78149');r(200,55,12,16,'#ffe1a3');
  r(201,56,10,14,'#9cc0ad');r(201,65,10,5,'#8e9c54');r(204,58,4,4,'#ffdc84');r(203,59,6,2,'#ffdc84');
  r(205,62,1,7,'#405532');r(203,63,2,2,'#506b34');r(206,65,2,1,'#506b34');
 }
 if(decor.includes('postcard')){
  r(223,55,17,12,'#603828');r(224,56,15,10,'#f8d69e');r(225,57,13,8,'#849b92');
  r(225,63,13,2,'#436459');r(234,58,2,2,'#ffe59c');
  for(let i=0;i<4;i++){r(230-i,59+i,i*2+1,1,i<2?'#ffebc5':'#4c6a69');}
 }
}
