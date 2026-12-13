// 60 × 54 transparent sprite. Straight integer edges keep the timer legible at 2x.
const digits=['0e11111111110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e'].map(d=>d.match(/../g).map(h=>parseInt(h,16)));
// Soft knit colors stay on the cup. Every state shares one ceramic saucer.
const trim={
 work:  {base:'#dd8b7b',rim:'#f9c4a4',shadow:'#a8605b',dial:'#804f50'},
 rest:  {base:'#8dc4a9',rim:'#cce3be',shadow:'#619482',dial:'#486964'},
 paused:{base:'#b4a1c9',rim:'#e6d3e2',shadow:'#8b769e',dial:'#665975'},
 done:  {base:'#e7b16b',rim:'#ffdf9f',shadow:'#b67a49',dial:'#80593f'}
};
export function paintMug(ctx,value,phase,paused,frame,hover,progress=0){
 const ink='#604047',edge='#946052',shade='#d99a76',tan='#f0c295',cream='#f9deb5',milk='#fff0ce',light='#fff9e2',pink='#e89080',honey='#efb871';
 const rest=!paused&&phase==='rest',done=phase==='done',work=!paused&&phase==='work';
 const band=trim[paused?'paused':phase];
 const deep=band?.dial??'#73514e';
 const bob=Math.round(Math.sin(frame*Math.PI/10));
 function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function row(x,y,w,c){r(x,y,w,1,c)}
 function rect(x,y,w,h,c,k=1){r(x+k,y,w-2*k,h,c);r(x,y+k,w,h-2*k,c);if(k>1)r(x+1,y+1,w-2,h-2,c)}
 function tile(x,y,rows,colors){rows.forEach((s,i)=>[...s].forEach((a,j)=>{if(colors[a])r(x+j,y+i,1,1,colors[a])}))}
 function glint(x,y){r(x,y-2,1,5,edge);row(x-2,y,5,edge);r(x,y-1,1,3,honey);row(x-1,y,3,honey);row(x,y,1,light)}
 function heart(x,y){tile(x,y,['.xx.xx.','xppxppx','xwppprx','xppprrx','.xprrx.','..xrx..','...x...'],{x:ink,p:pink,r:'#c56360',w:light})}
 ctx.clearRect(0,0,60,54);
 // A low oval dish. Keep the well, contact shadow and front lip separate.
 const glaze='#99b8ae',pool='#dbe4c8',lip='#bfd4c2',clay='#597777';
 for(let i=0;i<10;i++){
  const l=[9,5,3,2,2,3,5,7,10,14][i],w=53-2*l;
  row(l,44+i,w,ink);
  const inset=[0,4,2,1,1,2,2,3,4,0][i];
  if(inset)row(l+inset,44+i,w-2*inset,[null,glaze,lip,lip,pool,lip,glaze,clay,clay][i]);
 }
 row(7,46,39,cream);row(5,47,43,milk);row(7,48,39,'#f8e6c6');
 row(9,47,35,'#c89476');row(12,48,29,'#e1ba95');
 row(14,47,25,'#906051');row(4,47,5,light);row(44,47,4,light);
 row(6,49,5,'#ebeed2');row(42,49,4,'#ebeed2');
 row(13,50,27,lip);row(15,52,23,clay);
 if(band){
  // The timer is a warm inlay in the front edge, independent of sleeve color.
  row(9,50,36,clay);row(10,51,34,clay);
  const n=done?34:Math.round(34*Math.max(0,Math.min(1,progress)));
  if(n){row(10,50,n,'#ffdea2');row(10,51,n,'#e6aa73');if(n<34)r(9+n,50,1,2,light)}
 }else{
  row(9,50,7,pool);row(18,50,2,pool);
 }
 if(work){
  // Padded headband behind the cat ears. Follow its silhouette down to the hinges.
  const arc=[19,15,12,10,8,7,5,4,3,3,2,2,2,1,1,1,1,1,1,1,1,0,0,0,0];
  for(let i=0;i<arc.length;i++){
   for(const x of [2+i,50-i]){
    const y=arc[i];r(x,y,1,6,'#603d48');
    if(i>1){r(x,y+1,1,3,'#a55a55');row(x,y+1,1,'#f3a48b');row(x,y+2,1,'#de776a')}
    if(i>=11&&i<17)row(x,y+1,1,'#ffce94');
   }
  }
  for(const x of [1,47]){
   r(x,13,5,10,ink);r(x+1,14,3,8,'#957881');r(x+1,16,3,2,honey);
  }
 }
 // Curved china handle with a transparent hole
 tile(46,19,[
 '..xxxxxxxxx..','xxeeeeeeeeex.','emmmmmmmmmeex','mwwwwwwwwmmex','mmtttttttwmex','ttxxxxxxetmex','xx......xtmex','........xtmex','........xtmex','........xmeex','.......xtmex.','......xetmex.','.....xetmeex.','..xxxetmeex..','xxeettmeex...','mmmmtmeex....','ttttteex.....','eeeeeex......','xxxxxx.......'
 ],{x:ink,t:tan,e:shade,m:milk,w:light});
 // Rounded bowl
 for(let y=15;y<=43;y++){
  const i=y<28?0:y<35?1:y<39?2:[3,3,4,5,6][y-39];
  const l=4+i,w=45-2*i;
  row(l,y,w,ink);
  row(l+1,y,w-2,edge);
  row(l+2,y,w-4,shade);
  row(l+2,y,w-6,tan);row(l+2,y,w-9,cream);
  if(y<39)row(l+3,y,w-13,milk);
 }
 // Exposed porcelain foot below the wrap, with a continuous lower contour.
 row(12,44,29,ink);row(13,44,27,shade);row(14,44,24,cream);
 row(14,45,25,ink);row(15,45,23,tan);row(16,45,19,milk);row(17,45,5,light);
 row(15,46,23,ink);row(16,46,21,shade);row(18,46,16,cream);
 row(16,47,21,ink);
 // Two ears framing the lip
 const ear=['..xxx......','.xmmmx.....','.xmwmmx....','xmwpwmmx...','xmwppwmmx..','xmwpspwmmx.','xmmpsspwmmx','xmmmmmwwmmm','xmmmmmmmmmm'];
 const colors={x:ink,m:milk,w:light,p:'#ffac91',s:pink};
 tile(4,8,ear,colors);tile(38,8,ear.map(l=>[...l].reverse().join('')),colors);
 // Oval rim and heart-shaped milk foam
 for(let i=0;i<12;i++){
  const inset=[12,7,4,2,1,0,0,1,2,4,7,12][i];
  row(6+inset,11+i,41-inset*2,i===0?ink:i===11?tan:cream);
  if(i>=1&&i<=10)row(7+inset,11+i,39-inset*2,i<5?milk:light);
 }
 row(16,12,21,ink);row(12,13,4,edge);row(37,13,4,edge);
 for(let i=0;i<8;i++){
  const a=[10,5,2,0,0,2,5,10][i];
  row(9+a,13+i,35-a*2,[edge,ink,'#824a3f','#a15e46','#b9744f','#ca875b','#dda36b',shade][i]);
 }
 row(13,16,5,tan);row(15,15,4,cream);row(33,18,6,cream);row(37,17,4,tan);
 tile(19,14,['..wwww...wwww..','.wwwwww.wwwwww.','..mmmmwwmmmmm..','....wwwwwww....','......mmm......','.......w.......'],{w:light,m:cream});
 // Expression
 r(7,21,1,6,light);r(8,26,1,2,light);r(43,22,1,7,cream);
 const blink=paused||rest||frame===19;
 for(const x of [17,35]){
  const cheek=x+(x<26?-6:1);rect(cheek,27,6,3,'#f4bca3');row(cheek+1,28,4,pink);row(cheek+1,27,1,light);
  if(paused){row(x-2,26,5,ink);row(x-2,25,2,edge)}
  else if(blink){row(x-1,26,3,ink);r(x-2,25,1,1,ink);r(x+2,25,1,1,ink)}
  else if(done||hover){row(x-1,24,3,ink);r(x-2,25,1,2,ink);r(x+2,25,1,2,ink)}
  else {r(x-1,24,3,4,ink);r(x-1,24,1,1,light);row(x,27,1,edge);row(x-1,27,1,milk);row(x+1,27,1,milk)}
 }
 if(paused)tile(25,26,['.x.','xpx','.x.'],{x:ink,p:pink});
 else if(done)tile(24,25,['xxxxx','xpppx','.xpx.','..x..'],{x:ink,p:pink});
 else tile(23,25,['..ppp..','...x...','x..x..x','.xx.xx.'],{x:ink,p:edge});
 if(band){
  const {base,rim,shadow}=band;
  for(let y=30;y<=43;y++){
   const l=y<35?6:y<39?7:[8,8,9,10,11][y-39];
   const w=53-l*2;
   row(l,y,w,shadow);
   row(l+1,y,w-4,y===30?rim:base);
   if(y>31&&y<39)row(l+1,y,1,rim);
  }
  row(13,44,27,shadow);row(14,44,24,rim);
 }
 // Chocolate enamel clock inset
 ctx.save();ctx.translate(0,2);
 rect(9,29,35,12,ink,2);rect(10,30,33,10,deep,2);
 row(12,30,29,band?.shadow??edge);
 row(13,41,27,band?.base??tan);
 for(const [i,d] of [...value].entries()){
  if(d===':'){for(const y of [33,37])r(26,y,1,2,rest?'#b8dab5':'#f3c58f');continue}
  const x=[12,19,0,29,36][i];
  digits[+d].forEach((bits,j)=>{for(let k=0;k<5;k++)if(bits&(16>>k))r(x+k,32+j,1,1,light)});
 }
 ctx.restore();
 // Little paws clasping each corner of the clock.
 for(const x of [8,40]){
  tile(x,29,['.eee.','emwwe','ewmme','etmte','.eee.'],{e:edge,m:milk,w:light,t:tan});
 }
 if(work){
  // Padded ear cups with a gold heart on each shell.
  const pad=[
   '..xxxxxxx..',
   '.xdddddxxx.',
   'xxrrrrexggx',
   'xrhhhhrxggx',
   'xrwrrhrxfgx',
   'xroorooxfgx',
   'xroooooxfgx',
   'xrroooexfgx',
   'xrrrorexfgx',
   'xrrrrrexggx',
   'xdrrrdexggx',
   'xxdddddxxx.',
   '.xxxxxxx...'
  ];
  const p={x:'#603d48',d:'#a45958',r:'#dd756b',e:'#bd5e58',g:'#79606a',f:'#a58583',h:'#f6ac8b',w:light,o:'#ffe2a5'};
  tile(0,18,pad,p);tile(42,18,pad.map(line=>[...line].reverse().join('')),p);
  tile(51,7+bob,['...xxxxxx','...xggggx','...xgxxxx','...xgx...','...xgx...','.xxxgx...','xghggx...','xggggx...','.xxxx....'],{x:ink,g:honey,h:light});
 }else if(!paused){
  for(const x of [16,36]){
   const n=Math.floor(frame/3)+(x===16?0:3);
   for(let i=0;i<7;i++){
    const a=x+Math.round(Math.sin(n*.7+i*.83)),b=11-i;
    row(a,b,3,'#a56749b0');row(a+1,b,1,'#fff5cf');
   }
  }
 }
 if(paused){
  const p={x:'#655369',z:'#dbc6e4',w:light};
  tile(20,5-bob,['xxxxxx','xwzzzx','xxxzxx','xxzxx.','xzwwwx','xxxxxx'],p);
  tile(29,1+bob,['xxxxxxxx','xwzzzzzx','xxxxzzxx','...xzxx.','..xzxx..','.xzxx...','xxzxxxx.','xzzwwwzx','xxxxxxxx'],p);
  if(frame<20)tile(41,1,['xxxxx','xzzzx','.xzx.','xzzzx','xxxxx'],p);
 }else if(rest){
  tile(19,1+bob,['..........xxxxx','........xxllllx','xxxx...xllwwlgx','xlllx.xlwlgggx.','xlwhlxxlgxxxx..','.xghhlxgx......','..xxggxgx......','....xxxgx......','......xgx......','......xxx......'],{x:'#526352',l:'#b9d591',h:'#92bd87',g:'#629a77',w:light});
 }else if(work){
  tile(23,6,['.xx.xx.','xppxppx','xwppprx','.xpprx.','..xrx..','...x...'],{x:ink,p:pink,r:'#c56360',w:light});
 }else if(done){
  heart(23,2+bob);glint(53,11+bob);glint(3,37-bob);
  if(frame%20<12){glint(10,4-bob);glint(51,41+bob)}
 }else if(hover)heart(23,2+bob);
 else glint(26,6+bob);
 if(hover&&!work&&!done){glint(53,12);glint(3,37)}
}
