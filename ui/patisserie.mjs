// Bakery sprites use the same integer grid as the mugs on the shelves.
// A shelf lip is drawn in front of each plate, reflections last.
const pigment={
 x:'#45212a',d:'#713329',n:'#8d462f',a:'#b76133',c:'#df873f',o:'#ffb753',y:'#ffda86',
 e:'#eab589',h:'#fae3b2',w:'#fff7db',r:'#ae2632',R:'#ed4439',p:'#ff8360',b:'#784539',
 k:'#412632',v:'#73505c',g:'#488153',G:'#315134',l:'#a3b854',L:'#d5de89',u:'#9ebbb2',i:'#80b09b',t:'#538478',s:'#527679',m:'#50626d'
};
function kitchen(b){
 const {mint,berry,print,r}=b;
 const colors={...pigment,...(mint?{D:'#21443d',T:'#457363',I:'#91b68d'}:berry?{D:'#7f3130',T:'#bc5145',I:'#f9a476'}:{D:'#462423',T:'#834130',I:'#db8452'})};
 const p=(x,y,w,h,t)=>r(x,y,w,h,colors[t]||t);
 const tile=(x,y,rows,extra)=>print(x,y,rows,{...colors,...extra});
 return {tile,p};
}
export function cupboard(b){
 const {box,mint,berry,night}=b,{p,tile}=kitchen(b);
 box(106,115,46,5,'#4c1c2859',2);box(110,116,38,3,'#4f203377',1);
 // Swell the top corners, tuck the recessed back into the side panel.
 for(let j=0;j<29;j++){
  const l=berry?0:([4,2,1,1][j]??0),d=night?([3,1][j]??0):([9,7,5,4,3,2,1,1][j]??0);
  p(106+l,87+j,44-d-l,1,'x');
  if(j>0)p(107+l,87+j,42-d-l,1,j===1?'y':j===2?'I':'T');
  if(j>2)p(109+l,87+j,38-d-l,1,j<6?'#384347':'#54413b');
  if(j>1&&j<24)p(107+l,87+j,1,1,j<8?'y':'I');
 }
 p(109,90,33,22,'k');p(110,91,31,9,'#694137');p(110,102,31,9,'#614033');
 for(const y of [92,103]){
  p(110,y,31,2,'#b0693e');p(110,y+2,31,2,'#915634');p(110,y+6,31,1,'#c0793a');
  p(110,y+7,31,1,'n');p(110,y,31,1,'#ffb54740');
 }
 p(143,94,5,17,'m');p(144,96,3,14,'s');p(144,98,1,9,'u');p(147,98,1,11,'#385051');
 p(142,90,1,21,'d');p(141,90,1,21,'o');
 p(106,112,44,5,'x');p(107,112,42,4,'T');p(108,113,40,1,'I');p(108,115,40,1,'D');
 for(const x of [109,142]){p(x,116,5,2,'x');p(x+1,116,3,1,'o');}
 if(berry){
  p(106,87,42,1,'x');p(107,88,40,1,'h');
  for(let i=0;i<8;i++){const x=107+5*i;p(x,89,5,1,i%2?'w':'p');p(x+1,90,3,1,i%2?'y':'R');}
 }else if(night){
  p(111,88,31,1,'o');p(108,90,1,20,'c');p(108,96,1,8,'y');
  for(const x of [109,135]){p(x,89,6,1,'e');p(x,88,2,1,'w');}
 }else{
  p(112,88,16,1,'w');p(140,90,4,1,'I');p(144,91,1,2,'y');
 }
}
export function glazing(b){
 const {box}=b,{p,tile}=kitchen(b);
 // Slender mullions and brass clips leave both desserts visible.
 for(const y of [100,111]){
  p(109,y,39,2,'D');p(109,y,32,1,'I');p(112,y,7,1,'y');p(142,y,6,1,'T');
 }
 for(const x of [108,139,145]){p(x,113,2,2,'d');p(x,113,1,1,'y');}
 box(119,112,12,4,'#653123',1);p(120,113,10,2,'o');p(122,113,6,1,'w');
 p(109,91,32,20,'#bfffff0d');
 for(let i=0;i<19;i++){
  const x=127-Math.floor(i*.57);
  p(x,91+i,2,1,'#d7faff2f');p(x+3,91+i,1,1,'#fff7dd25');
  if(i<10)p(139-Math.floor(i*.6),91+i,1,1,'#fff7dd3c');
 }
 p(110,91,5,1,'#fffadaaf');p(110,92,1,5,'#efffffac');p(137,91,3,1,'#fff8cd8c');
 p(144,97,1,4,'#edffffab');p(145,103,1,5,'#edffff66');
}
const pastries={
 cookie:['....xxxxx....','..xxoyyyoxx..','.xoyybyyyyyx.','xoybyyyboyyox','xoyyyyoyyyocx','.xoybyyyybxx.','..xoccccoox..','...xxxxxxx...'],
 sandwich:['......xx.....','....xxyyxx...','..xxyeeyyyxx.','.xyeyyyyyoyox','xoooooooccccx','xglglgllglgxx','.xRrrrrRRRox.','..xxxxxxxox..'],
 strawberry:[
 '.....Gl......','....RpR......','...wwrrww....','..wwhwwwhww..','.whoooooohew.','.hwwwwwwwwhe.','.wRrRrRrRrRe.','.wyyyyyyyyhe.','.ecccccoccep.'],
 swirl:[
 '....xxxxx....','..xoyyyoccx..','.xoywwwwyocx.','.xywwRRwweox.','.xwwRwwRRyox.','.xywRwwwwecx.','.xowwRRRweax.','..xcyyyyoax..','...xaaaaax...'],
 croissant:[
 '.............','....ncccn....','..ncoyyyocn..','.nycoyccocyx.','nyocyoaaycocn','oyaccnaaacaco','ocycn....nacc','cacx......xan','nn.........nn'],
 matcha:[
 '.....Gl......','....lLg......','...whwwww....','.wwewehhwee..','.LLLLLLLLLlg.','.ggggggggggG.','.wwwwwwwweeh.','.llllllgllgg.','.ggggggggggG.'],
 puff:[
 '.....www.....','...yooyoyy...','..ycoocyooc..','.oyoccaaccco.','.caaaaaancac.','.wwhwwwhwhwe.','.ewwewweeehe.','..caaccooac..','...aaaaaaa...'],
 cherry:[
 '......Ggl....','.....G.G.....','....RpRRpR...','...wRrRwRr...','..wwwwwhwwe..','.wRwpRwhRRph.','.yoyoooyyyoc.','..occccccca..','...naaaaan...'],
 flan:[
 '.....RpR.....','....wRrw.....','...xaaanx....','..xanacaanx..','..xwycccocx..','..xwyyooyox..','.xeyyooooyox.','.xcococcocca.','naaaaannnaaan'],
 pink:[
 '.....lll.....','....pRpRp....','...wwwwwee...','..wwphwppww..','.wRppwwRRppe.','.wRRRppRRRph.','.eeeeeeeeeee.','.RRRRppRRRrr.','.cocccccccoc.'],
 mocha:[
 '.....ba......','....bwba.....','...wwwwww....','..wkbaaxbbx..','.xnbbbbbannk.','.xbwwwwwwwnk.','.xaaabbbbnnk.','.xeyyyyyyenk.','.xnbbbbbbnnk.'],
 tart:[
 '......h......','....hwwwh....','...owyywyo...','..oywwwwoyo..','.coyyyyyyyoa.','.cyoooooooca.','.oaacacaaaoc.','..accococca..','...naaaaan...'],
 bun:[
 '.............','....xxxxx....','..xayoyyocx..','.xoyycccyocx.','xoccyoycocacx','xoycccycaccax','xcccccccacaax','.xaaaaaaaaax.','..xxxxxxxxx..'],
 berries:[
 '....gLl......','..bvvpgRRvb..','..vwwwwwwvv..','.xkkkkkkkkkx.','.nawwwwwwabb.','.bkkkkkkkkkb.','.nawwwwwwanb.','.bbbbbbbnbbb.','.xkkkkkkkkkx.']
};
export function cakes(b,snack){
 const {mint,berry}=b,{p,tile}=kitchen(b);
 const menu=mint?['strawberry','swirl','croissant','matcha']:berry?['pink','flan','puff','cherry']:['mocha','tart','bun','berries'];
 const featured={cake:berry?'pink':'strawberry',croissant:'croissant',roll:'matcha',cookie:'cookie',sandwich:'sandwich'}[snack];
 if(featured){const pos=menu.indexOf(featured);if(pos>0)menu[pos]=menu[0];menu[0]=featured}
 for(const [i,name] of menu.entries()){
  const x=111+15*(i%2),y=i<2?91:102;
  p(x-1,y+8,15,1,'h');p(x+1,y+7,11,1,'n');
  tile(x,y,pastries[name]);p(x+1,y+8,11,1,'#ffd39755');
  p(x-1,y+8,3,1,'w');p(x+12,y+8,2,1,'e');
 }
}
export function prep(b,snack){
 const sample={cake:'strawberry',roll:'matcha',croissant:'croissant',cookie:'cookie',sandwich:'sandwich'}[snack];
 const {box,mint,berry,night}=b,{p,tile}=kitchen(b);
 box(151,115,36,4,'#56202b6b',1);
 box(151,109,35,8,'#49212c',2);box(152,108,33,7,'#ad5933',2);
 p(153,108,31,5,'o');p(154,108,29,1,'y');p(153,113,31,1,'e');p(152,115,32,1,'n');
 p(164,112,18,1,'a');p(155,113,5,1,'w');
 // A folded linen towel with a single stripe echoes the upholstery.
 tile(154,112,['.xhhhhhhhhhhx.','xwwewwwwwewwex','xwwhewwwhewwex','.xIIITIIITTxx.','.xwweeewweeex.','..xwwweweenx..','..xewweewex...','...xxhhxxx....']);
 if(mint){
  // Bowl, whisk and a small spouted jug.
  tile(171,93,[
  '..xxxxxxx....','..xwwyyewx...','.xwuuuueexxx.','..xwuuuepxepx','..xwuuueex.px','.xwuuhhuuexpx','.xwuwhhuuexx.','xwuwwuuiiep..','xwuuiuuiiip..','xwwuuiiiimp..','.xwuuiiitx...','.xuuuuuttp...','..xgggggx....']);
  tile(153,94,['xox............','.xcx...........','..xcx..........','...xpx.........','....xwx........','....xllx.......','.....lhwl......','.....llwwl.....','......llhl.....']);
  tile(153,101,[
  '.xxxxxxxxxxxxx.','xwyyhhhhhhhhyex','xwcoyywwyooyepx','xwhwwwwwwwwwhex','.xIiiiiiiiipTx.','.xIhiiiiiipTTx.','..xIiiiiiittx..','..xiiitttttTx..','...xtTTTTTDx...','....xhhheex....','....xxxxxxx....']);
  p(170,105,14,2,'x');p(171,106,12,1,'e');tile(170,105,pastries[sample||'croissant']);
 }else if(berry){
  tile(154,95,[
  '...xxxxxxxx...','..xwwRRwwRRx..','.xwRwwRRwwRRx.','..xxddddddxx..','.xwwyyyyyyeex.','.xwpRRRRRRrnx.','.xwRRRRRRRrrx.','.xwwwhhhwwrrx.','.xwewRrRewrrx.','.xwewhRhewrrx.','.xwweeeeeerrx.','.xRrrrrrrrrrx.','.xeeeeeeeeenx.','..xxxxxxxxxx..']);
  tile(170,100,['...ll....Gll.','..gGll..lGgl.','..RpRR..RppR.','..RRrR.RRrRr.','...rr...rr...']);
  p(169,105,14,2,'x');p(170,105,12,1,'y');tile(168,105,pastries[sample||'cherry']);p(181,109,3,3,'R');p(182,108,2,1,'g');
 }else{
  tile(155,95,['...xxxxx...','..xyococx..','.xxxxxxxxx.','xwwwyyyyeex','.xweeeeeex.','.xexxxxnnx.','.xpxaaxbnx.','.xpxaaabnx.','.xewwwwwpx.','.xewbbbepx.','.xpwwwwwnx.','.xnannnnnx.','..xxxxxxx..']);
  tile(169,96,['..........xx.','.........xox.','........xax..','.......xax...','......xvx....','..xxxxqp.....','.xeeeeex.....','xewbbbeex....','xxaaannxx....','..xxxxx......']);
  tile(169,105,pastries[sample||'mocha']);
 }
}

// Larger, freshly drawn table portions share the colours of the case sprites.
function serving(b,i){
 const {mint,berry,box}=b,{p,tile}=kitchen(b);
 const menu=mint?['strawberry','swirl','croissant','matcha']:berry?['pink','flan','puff','cherry']:['mocha','tart','bun','berries'];
 const name=menu[i];
 const oval=(x,y,row,t)=>row.forEach((v,j)=>p(x-v,y+j,2*v+1,1,t));
 const x=120,y=153;
 box(108,y-1,27,6,'#50202561',3);
 oval(x,y-2,[9,12,13,12,10,7],'x');oval(x,y-3,[7,11,13,12,10,7],'e');
 oval(x,y-3,[7,11,12,11,8],'w');oval(x,y-2,[7,10,8],'e');
 p(111,y+1,6,1,'h');p(125,y+1,4,1,'h');
 if(['strawberry','matcha','pink','mocha','berries'].includes(name)){
  const [crust,sponge,cream,jam]=({
   strawberry:['c','y','w','R'],matcha:['g','l','L','w'],pink:['R','p','w','r'],
   mocha:['k','b','a','h'],berries:['k','v','w','r']
  })[name];
  tile(111,141,[
  '......xxxxxx......',
  '....xxAAAAAAxx....',
  '..xxAAwAAwwAAAxx..',
  '.xAwAAwAAAwwAAAEx.',
  '.xwAAwAAAAAAwAAEx.',
  '.xBBBBBBBBBBBBBCx.',
  '.xBCCCCCCCCCCCCCx.',
  '.xwwAAAwAAAAAAAEx.',
  '.xDEDDDDEDDDDDDDk.',
  '.xBBBBBBBBBBBBBCk.',
  '.xBCBBBBBBCBCCBCk.',
  '.xCCCCCCCCCCCCCCk.',
  '..xxxxxxxxxxxxxx..'],{A:pigment[cream],B:pigment[sponge],C:pigment[crust],D:pigment[jam],E:pigment[crust]});
  if(name==='strawberry'||name==='pink'){
   tile(117,136,['..g.Ggl.','.lgGgl..','..RRRrr.','.RwwpRrr','.RppRpRr','.rRRRRrr','..rRrRr.','...rrr..']);
   if(name==='pink'){
    tile(112,139,['..Gl..','.RRrR.','pwpRRr','rRRRrr','.rrr..']);
    tile(113,146,['wwwwwwwwwwwwww','wRpwwwRpwwwRpw','wRRwwwRRwwwRRw','wwrwwwwrwwwwrw','hhhhhhhhhhhhhh']);
   }
  }else if(name==='matcha'){
   tile(115,136,['......GGG...','.....gLLG...','..GG.glG....','..LgGGG.....','...GlGww....','...wwwwwwe..','.wwwewewwe..']);
  }else if(name==='mocha'){
   tile(116,136,['......kkk..','..kk.kabk..','..kakbbk...','...kabbk...','..wwhbbk...','.wwwhewhee.','wwheeewwwe.']);
  }else{
   tile(113,137,['.......lgGl....','.....GlGg..kk..','..kk..rrr.kvvk.','.kvvkRpRRrkmvk.','.kmvkRRRRr.kk..','..kk..rrr......']);
  }
 }else if(name==='swirl'){
  tile(111,139,['....xxxxxxxxxx....','...xoyyyyyycccx...','..xywwwwwwyyoocx..','.xywpppppphwyoocx.','.xwpRRRRRRphwyocx.','xywRRwwwwwRphwyoox','xywRwwwphwwRhwyoox','xywRwwpRphwRhwyoox','xywRwwwRRRRphwyocx','xywpRwwwwwwhwyyocx','.xywpRRpRRphwyocx.','.xcwwwwwwwwyyocax.','..xocyyyyyyocccx..','...xxxxxxxxxxxx...']);
 }else if(name==='croissant'){
  tile(108,142,['........xxxxxxxx........','.....xxxyooyoocyxx......','....xyoycyooycoccyxx....','..xxoycycycocacoooycx...','.xyyccycohcocaccyccocx..','.xycocaccocacancaccaocx.','xycocaccacaaaanxcaaccocx','xyoaacacaxxxxxxxnaaacoyx','xcaaaxanx.......xxaaaccx','xccaxxxx..........xnaacx','.xax...............xnax.','..x.................xx..']);
 }else if(name==='bun'){
  tile(110,140,['.......xxxxxx.......','.....xxxyyyccxx.....','...xxoyycooyyccxx...','..xyocoyycyycooocx..','.xoyyccoccoccooyyox.','.xyyocyycooyycccycx.','xyycccycoyyoycycaacx','xycoycacyycycccyocax','xcoyyoccooycooyyccax','xccoccccocacacooaaax','.xaaaaaaaaaaaaaaaax.','..xaacccccccaaaaax..','...xnnnaaaaaannnx...','....xxxxxxxxxxxx....']);
 }else if(name==='tart'){
  tile(110,138,['............GlG.....','..........GllG......','.....ncccnGlGG......','....cywwwocn........','...cyyoowyocn.......','...yocwyocwocww.....','...oyocwwoyoowhw....','..xwwwwwwwwwwwwwhx..','.xwyyyyyyyyyyyyyowx.','xyyoooyyyyyyyyyyyocx','xyyooooooooooooooocx','xcoocccccccccccccacx','xaccacaaccaacacacacx','.xaaaaaanaaaaaaaanx.','..xxxxxxxxxxxxxx....']);
 }else if(name==='puff'){
  tile(110,140,['.......xxxxxx.......','....xxxyoyoyoxxx....','...xyoyyyyooyyocx...','..xocycoooyocyyccx..','.xoyocyooyocyocycax.','.xocaccacoyacaocccx.','xccacacoacoccacaaacx','xaaancanacaaacananax','.xAAAAAAAAAAAAAAAax.','.xAAABAAABAAAABAAax.','..xBBBBBBBBBBBBBax..','..xocccaaacaacccax..','...xaaaaacaaaaaax...','....xxxxxxxxxxxx....'],{A:pigment.w,B:pigment.e});
 }else if(name==='flan'){
  oval(x,150,[7,10,10,9,7],'a');
  tile(112,137,['........GGg.....','......RRRG......','.....RwpRRr.....','.....rRRRrr.....','....wwrrrww.....','...xaaaaaaanx...','..xoooooooooax..','..xancancnaaan..','..xwocyncyoocn..','.xwyyyocyooyocx.','.xwhyyyyyooyocx.','.xywyyyyooyyocx.','xywhyyyyyyyycocx','xyyyyyyooooooocx','xocooooooccccaax','.xxxxxxxxxxxxxx.']);
 }else{
  tile(110,138,['.........GGG........','.......GGgLl........','...GGggGGgg.........','...GgGlGgG...GG.....','....GGGg....GGg.....','....pRRRr..pRRRr....','..xRwppRRrRwppRRrx..','.xwRRRRRrrpRRRRrrwx.','.xwRrrRrrwRrrrrrrwx.','xwwwrrrwwwwrrrrwwwex','xhhhhwwhhwwwwwhhhhxx','xocooooooooooccoccax','xaccacaaccaacacacacx','.xaaaaaanaaaaaaaanx.','..xxxxxxxxxxxxxxxx..']);
 }
}
export {serving};
