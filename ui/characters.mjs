// 320 x 200, 1 unit = 1 pixel. All articulated sprites use local integer coordinates.
// One drawing context per room. Coordinates stay on the native pixel grid.
export function makeCharacterPainter(ctx){
const ink='#42252a', dk='#633338', honey='#f9b556', white='#fff5cf', skin='#ffcd9e',light='#ffe0b6',shade='#e6916d',pink='#f88770';
const R=Math.round, sin=Math.sin,pi=Math.PI, lim=x=>Math.max(0,Math.min(1,x)),ease=x=>lim(x)**2*(3-2*lim(x));
const phase=(t,a,b,c,d)=>ease((t-a)/(b-a))-ease((t-c)/(d-c));
function r(x,y,w,h,c){if(w<=0||h<=0)return;ctx.fillStyle=c;ctx.fillRect(R(x),R(y),R(w),R(h))}
function local(x,y,fn,flip=false){ctx.save();ctx.translate(R(x),R(y));if(flip)ctx.scale(-1,1);fn();ctx.restore()}
function pill(x,y,w,h,c,n=1){
 n=Math.min(n,w>>1,h>>1); r(x,y+n,w,h-2*n,c);
 for(let i=0;i<n;i++){let b=R(n-Math.sqrt(n*n-(n-i-.4)**2));b=Math.max(i===0?1:0,b);r(x+b,y+i,w-2*b,1,c);r(x+b,y+h-1-i,w-2*b,1,c)}
}
function box(x,y,w,h,c,n=2,b=ink){pill(x,y,w,h,b,n);pill(x+1,y+1,w-2,h-2,c,n-1)}
function oval(x,y,a,b,c){for(let j=-b;j<=b;j++){let i=Math.floor((a+.5)*Math.sqrt(1-(j/(b+.4))**2));r(x-i,y+j,i*2+1,1,c)}}
function line(x,y,X,Y,c,n=1){
 let m=Math.ceil(Math.max(1,Math.abs(X-x),Math.abs(Y-y)));for(let i=0;i<=m;i++)r(x+(X-x)*i/m-(n>>1),y+(Y-y)*i/m-(n>>1),n,n,c)
}
function sprite(x,y,rows,pal){rows.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(pal[s[i]])r(x+i,y+j,1,1,pal[s[i]])})}
function heart(x,y,c='#df6154'){sprite(x-2,y-2,['.x.x.','xxxxx','.xxx.','..x..'],{x:c})}
const forest=['#375150','#558071','#87af87','#c0d29a'],rose=['#813d44','#b55754','#dd8270','#f9b590'],blue=['#343654','#495775','#7389a0','#a4bbc8'],toffee=['#703939','#985135','#c67943','#f2ac61'],cream=['#ab624b','#d79b6b','#f4cca0','#fff1c5'];
const fabrics=[forest,rose,blue],male=[toffee,rose,blue],female=[forest,['#974940','#ca7568','#efaa8b','#ffdbb0'],['#455067','#677d9c','#95afc0','#d3dbd1']];
// Original game silhouettes, extra frames painted on the same grid.
const peach='#ffc99c', apricot='#f2aa82', cocoa='#35202a', lip='#d77562';
function barista(img0,id,x,y,t,happy,lean,p){
 const w=img0.width;
 local(x,y,()=>{
 ctx.drawImage(img0,0,0,w,41,0,0,w,41);
 const beat=(t+id*1.72)%4, blink=beat>3.83;
 const eyes=id?[18,27]:[16,24],ey=id?18:19;
 const coat=id?19:17;
 if(!id){
 // Tame the large reflected highlight under the brass lamp.
 sprite(8,1,['..bccccbb','..ccddcc','..cddcc','bbddcc','cddcc'],{b:'#522c2a',c:'#92543d',d:'#b96c45'});
 sprite(3,6,['.cdddddcc','..ccdddcc','..cdcc','...cc','..ccc'],{c:'#92543d',d:'#ce8344'});
 r(5,11,2,1,'#b96c45');r(17,6,2,1,'#92543d');r(15,7,2,1,'#b16c45');r(14,8,2,1,'#92543d');r(19,5,2,1,'#92543d');r(9,8,1,1,'#f4af67');
 }else{
 r(12,6,3,1,'#92543d');r(17,7,2,1,'#92543d');r(13,7,1,1,'#b36949');r(22,9,2,1,'#ab5c41');r(8,15,2,1,'#92543d');r(7,16,1,2,'#92543d');r(10,14,1,1,'#92543d');r(27,6,2,1,'#92543d');r(32,12,2,2,'#ffdea4');r(31,11,1,1,'#ffd1a5');r(33,14,1,1,'#b25845')
 }
 for(const ex of eyes){
  if(happy||blink){
   r(ex-1,ey,3,4,peach);r(ex+2,ey+1,1,2,peach);
   if(happy){r(ex-1,ey+2,3,1,cocoa);r(ex-2,ey+3,1,1,cocoa);r(ex+2,ey+3,1,1,cocoa)}
   else r(ex-1,ey+2,3,1,'#633338');
  }else{
   r(ex-1,ey,3,4,peach);
   const v=lean>.55?1:0;
   r(ex,ey+v,2,4-v,cocoa);r(ex,ey+v,1,1,'#b97957');r(ex+1,ey+3,1,1,'#864335');if(!v)r(ex,ey+1,1,1,'#ffdea4');
   if(id&&!v)r(ex-1,ey+v,1,1,'#723d32')
  }
 }
 const mx=id?22:20;
 r(mx-2,24,5,2,peach);r(mx-1,24,lean>.45?2:3,1,lip);if(lean<.45)r(mx+2,23,1,1,'#e89373');
 if(happy){r(mx-1,24,3,1,'#9b4340');r(mx-2,24,1,1,lip);r(mx+2,24,1,1,lip)}
 const bx=id?15:13;
 for(const i of [bx,id?27:24]){r(i,ey+4,3,1,'#ef9982');r(i+1,ey+5,1,1,apricot)}
 // The apron stays tucked beneath the original collar.
 local(coat,0,()=>{
   for(let j of [-1,1]){
    line(5*j,31,4*j,36,p[0],2);r(5*j-1,31,1,3,p[1]);r(j*4-1,34,2,2,p[0]);r(j*4-1,34,1,1,honey)
   }
   r(-5,35,11,6,p[0]);r(-4,35,9,5,p[1]);r(-3,35,7,1,p[2]);
   if(id){r(-1,37,3,1,cream[3]);r(0,38,1,1,cream[3])}
   else{r(-1,37,4,2,p[0]);r(-1,37,3,1,cream[3])}
 })
 },!!id)
}
function sleeve(x,y,hx,hy,coat){
 const ex=x+(hx-x)*.27+1.4*Math.max(-1,Math.min(1,(hx-x)/4)),ey=Math.max(y+5,hy-2),cx=ex+(hx-ex)*.62,cy=ey+(hy-ey)*.62;
 for(let k=0;k<2;k++){
  const w=k?5:7;
  line(x,y,ex,ey,k?coat[1]:ink,w);line(ex,ey,cx,cy,k?coat[2]:ink,w-1);line(cx,cy,hx,hy,k?shade:ink,w-3);
 }
 pill(x-3,y-3,6,6,coat[2],2);line(x-1,y-2,ex-1,ey-2,coat[3],2);r(x-2,y-2,3,1,white);r(ex-2,ey,4,1,coat[0]);box(cx-3,cy-3,6,6,coat[3],2,coat[0]);r(cx-1,cy-2,2,1,white);
}
function hand(x,y){box(x-3,y-2,7,6,shade);pill(x-2,y-2,5,4,skin);r(x-1,y-2,3,1,light);r(x+1,y+1,1,1,shade)}
function steam(x,y,t,k=1){
 ctx.save();
 for(let j=0;j<2;j++){let u=(t*.56+j*.5)%1;ctx.globalAlpha=k*.8*(1-u**2);
 for(let i=0;i<5;i++){r(x+sin(i*.7+u*5)*1.25+j*3-2,y-u*9-i,1,1,white)}}
 ctx.restore()
}
function mug(x,y,p=cream,milk=0,handle=1){
 local(x,y,()=>{
 box(4,-6,5,5,p[2],2);r(5,-4,2,1,dk);
 box(-6,-7,13,8,p[0],3);pill(-5,-6,11,6,p[2],2);r(-4,-4,2,3,p[3]);r(3,-4,2,3,p[1]);
 pill(-6,-8,13,5,white,2);pill(-5,-7,11,3,'#89422c');r(-3,-7,7,1,'#c77539');
 if(milk>.03){let a=R(4*milk);oval(0,-6,a,1,'#e9a963');r(-1,-6,2,1,white);if(milk>.55){r(-2,-7,2,1,white);r(1,-7,2,1,white);r(-2,-6,5,1,white);r(0,-5,1,1,white)}}
 },handle<0)
}
function pourer(x,y,q,id){
 // mirror for the pitcher. Tilt about the point held by the wrist.
 let tip={};local(x,y,()=>{
 const a=q*(id?.69:.33),c=Math.cos(a),d=sin(a);
 
 const rows=id?[
 '....a......aa','...awwwwwwwa.','aaaalhhhlmba.','abbaillllmba.','abbaillllmba.','aaaalllllmbba','...alhhllmbba','...allllmmmba','...abbbbbbbba','....aaaaaaaa.'
 ]:[
 '.......aa.........','......abba........','......aaaa........','aa...ammmma.....aa','abaaaalllla....ah.','a..ahlhhllma..ahma','a..ahlhhllma.ahma.','aaahlhhllllmahma..','.aahlhhllllbama...','..ahlllllmmbba....','..abmmmmmbbba.....','...aaaaaaaaa......'
 ];
 const pal=id?{a:ink,b:'#666066',m:'#889599',l:'#d0d5c6',h:white,w:white,i:'#f9e3bf'}:{a:ink,b:'#7c402f',m:'#c16d34',l:'#eca546',h:'#ffdc83'};
 const cy=id?4:7;
 // sample inverse rotation on the output grid, no subpixel blending
 for(let j=-12;j<=19;j++)for(let i=-6;i<=20;i++){
 let col=pal[rows[R(-i*d+j*c)+cy]?.[R(i*c+j*d)+1]];if(col)r(i,j,1,1,col)}
 // center of the far lip
 let u=id?11:20,v=id?-4:-5;tip={x:x+(id?-1:1)*R(u*c-v*d)-(id?1:0),y:y+R(u*d+v*c)}
 if(!id){
  const tx=tip.x-x,ty=tip.y-y;
  line(10,1+q*3,13,1+q*3,ink,3);line(13,1+q*3,tx-2,ty,ink,3);line(tx-2,ty,tx,ty,ink,3);
  line(10,1+q*3,13,1+q*3,honey);line(13,1+q*3,tx-2,ty,honey);line(tx-2,ty,tx,ty,white);
  r(6,-2+q*3,2,1,white);r(7,-3+q*3,2,1,'#ffee9d');r(5,-1+q*3,1,2,'#ffd472');
 }
 },!!id);return tip
}
function staff(portrait,id,s,t,u,serveDrink,calm,idle){
 const x=id?246:200,p=id?female[s]:male[s],coat=cream;
 const lift=phase(u,1,2.7,6.6,8.25), tilt=phase(u,2.65,3.55,5.85,6.65),flow=phase(u,3.1,3.45,6.05,6.42);
 const serve=phase(u,8.25,9.3,10.65,11.8),smile=phase(u,8,8.55,10.25,10.72),lean=R(lift)*(id?-1:1),y=93+R(.55*sin((t+id)*pi/2)+lift*.8);
 let cx=R((id?239+4*lift:208)+(id?3:-3)*serve),cy=R(115+serve*2-lift*(id?2:0));
 let hx=R((id?264:188)+(id?-9:-1)*lift+tilt*sin(4*u)*1.35),hy=R(110-(id?16:15)*lift+tilt*sin(3*u));
 const ax=cx+(id?-6:6),ay=cy-4;
 ctx.save();ctx.beginPath();ctx.rect(178,55,92,54);ctx.clip();
 barista(portrait,id,x+lean+(id?19:-18),y-25,t,smile>.55,lift,p);
 ctx.restore();
 if(!serveDrink){
   const beat=(t+(id?12:2))%24;
   if(idle&&!calm&&beat<4){
    const dx=R(sin(beat*4)*3);
    sleeve(x-8,y+7,x+dx-1,109,coat);
    box(x-6+dx,110,14,5,'#e6c691',2);r(x-4+dx,111,10,1,white);
    hand(x+dx,108);
   }
   return;
 }
 oval(cx,cy,9,1,'#9b5838');oval(cx,cy,7,1,cream[2]);oval(cx,cy,5,0,'#ba7640');
 oval(id?258:193,114,7,1,'#af7045');
 sleeve(x+(id?-8:8),y+7,ax,ay,coat);hand(ax,ay);
 if(!id){
 box(cx-5,cy-7,11,8,'#a98060',3);pill(cx-4,cy-6,9,6,'#ffd397');r(cx-4,cy-2-R(3*phase(u,3.2,6,10.7,12)),9,1+R(3*phase(u,3.2,6,10.7,12)),'#89412b');r(cx-3,cy-5,1,3,white);r(cx+3,cy-4,1,2,honey);r(cx-2,cy-1,5,1,'#da9c59');
 sprite(cx-6,cy-14,['aaaaaaaaaaaaa','awwwwwwwwwwwa','.abhhhhhhbba.','..abhhhhbba..','...abhhbba...','....abbba....','..aaaaaaaaa..'],{a:ink,w:white,h:forest[2],b:forest[0]});
 r(cx-4,cy-13,9,1,'#8b4d2e');r(cx-2,cy-12,3,1,'#a5c9ad');
 }else mug(cx,cy,cream,phase(u,3.5,6.1,10.9,12),-1);
 sleeve(x+(id?9:-9),y+7,hx,hy,coat);
 const tip=pourer(hx,hy,tilt,id);
 if(flow>0){
 const end=cy-(id?6:13),target=cx+R(sin(4*u)*2);
 for(let j=0;j<end-tip.y;j++){
 let f=j/(end-tip.y);if(f>flow&&u<5||1-f>flow&&u>=5)continue;
 const dx=R(tip.x+(target-tip.x)*Math.sqrt(f)),dy=tip.y+j+1;
 r(dx-1,dy,2,1,id?'#b16b49':'#7b4035');r(dx,dy,id&&flow>.9?2:1,1,id?'#fff9e2':'#fff9cb')
 }}
 hand(hx,hy);
 if(!calm)steam(cx+(id?-3:3),cy-(id?9:15),u,.48*phase(u,6,7.2,10.8,12));
 if(smile>.5){let y=77-R((u-8)*2),h=x+(id?18:-18);heart(h,y,'#d7564c');r(h-1,y-2,1,1,white)}
}
function sofa(s,occupied,seat,front){
 const p=fabrics[s],q=[['#314743','#416256','#59886e','#75a487','#95ba91','#bace9d','#dce0aa'],['#773a38','#a25248','#bf6757','#d37a69','#e69579','#f8b28a','#ffcea0'],['#3c3444','#4a4662','#595c78','#697895','#8799ad','#a4b8c2','#c9d1c5']][s];
 if(!front){
 oval(32,196,31,3,'#83533e');for(let x of [7,52]){box(x,191,6,7,'#996040');r(x+1,194,3,2,'#de9755')}
 box(3,154,58,40,q[0],8);pill(4,155,56,35,q[2],6);r(10,155,44,1,q[5]);
 for(let i=0;i<2;i++){
  const x=6+26*i;
  box(x,156,26,23,q[2],6,q[0]);pill(x+1,157,24,19,q[3],5);pill(x+2,157,22,17,q[4],5);r(x+5,158,15,1,q[5]);
  for(let u of [8,17]){
   r(x+u-1,165,4,1,q[3]);r(x+u,166,2,2,q[1]);r(x+u,166,1,1,q[3]);r(x+u,168,2,1,q[5]);r(x+u+2,167,1,1,q[3])
  }
  r(x+5,174,16,1,q[3]);r(x+3,161,1,8,q[5]);r(x+22,162,1,9,q[3]);r(x+6,159,3,1,q[5]);r(x+16,172,3,1,q[3]);r(x+8,173,10,1,q[3]);
  const sink=occupied&&i?2:0;
  box(x,175+sink,26,13-sink,q[2],4,q[0]);pill(x+1,176+sink,24,7-sink,q[4],3);
  r(x+2,181,22,1,q[5]);r(x+3,182,20,1,q[3]);r(x+4,178+sink,4,1,q[5]);r(x+9,178+sink,1,1,q[5]);r(x+4,184,9,1,q[3]);r(x+3,185,20,1,q[3]);
 }
 r(8,188,47,3,q[1]);r(9,188,45,1,q[2]);r(6,192,52,2,ink);r(8,192,48,1,'#975339');
 // Loose linen pillow and cross stitch
 box(10,164,16,15,cream[1],3,'#694137');pill(11,165,14,12,cream[2],3);pill(12,165,12,10,cream[3],2);
 r(11,175,2,2,cream[1]);r(23,175,1,2,cream[1]);r(12,166,2,1,white);r(22,166,2,1,white);
 if(s===0){line(18,174,18,169,forest[1]);oval(16,171,2,1,forest[2]);oval(20,169,2,1,forest[1]);r(19,168,2,1,forest[2])}
 else if(s===1){line(16,172,19,168,forest[1]);line(21,172,19,168,forest[1]);oval(16,172,2,2,rose[1]);oval(21,173,2,2,rose[1]);r(15,171,1,1,white);r(20,172,1,1,white)}
 else{oval(18,171,4,4,toffee[2]);oval(20,170,3,3,cream[3]);r(22,173,2,1,honey)}
 if(seat){
    const fabric={gift_cushion:['#db9a71','#ffe4aa','#7f9874','#a35645'],cushion_moss:['#82945b','#a9b076','#a9b076','#82945b'],cushion_caramel:['#dd995e','#ffca7e','#ffca7e','#dd995e']}[seat];
    if(fabric)for(let k=0;k<4;k++){r(12+6*(k%2),166+5*(k>>1),6,5,fabric[k]);r(13+6*(k%2),167+5*(k>>1),2,1,cream[3])}
 }
 }
 
 for(let x of [1,52]){
  box(x,169,11,23,q[1],5);pill(x+1,170,9,19,q[2],4);pill(x+2,171,7,16,q[3],3);pill(x+2,171,7,6,q[4],2);r(x+3,171,5,1,q[6]);r(x+2,177,7,1,q[1]);r(x+3,178,5,1,q[4]);r(x+2,181,1,4,q[4]);r(x+3,175,4,1,q[3]);r(x+3,172,3,1,q[5]);r(x+3,188,5,1,q[3]);r(x+8,180,1,6,q[2])
 }
 // woven runner folded over arm
 pill(2,173,8,11,cream[1],2);r(3,173,6,10,cream[2]);r(4,173,2,10,white);for(let y of [175,180])r(3,y,6,1,p[1]);for(let x of [3,5,7,9])r(x,184,1,2,cream[3])
}
// Lin's seated sprite includes a baked-in mug. Replace that patch with her
// cardigan in the rear pass. The articulated arms are painted after the table.
function linBehind(person){
 ctx.drawImage(person,0,0);
 const x=R(person.width/2);
 r(x-8,33,16,8,'#cb8046');r(x-5,33,10,8,'#9b5031');
 r(x-4,33,8,7,'#f3c27f');r(x-3,33,6,2,'#ffdea2');r(x,35,1,1,'#a96940');
}
function linHands(cx,tableY,t,calm,hasSleeve,hop){
 const u=calm?0:(t+.25)%6,sip=phase(u,1.3,2.4,3.55,4.7);
 const lift=R(7*sip)+hop;
 local(cx,tableY,()=>{
  // The shadow stays on the table. Elbows pivot on either side of the cup.
  oval(0,3,lift>3?5:7,1,lift>3?'#7b432138':'#78381d68');
  for(const d of [-1,1]){
   const wrist=1-lift,elbow=-1-R(lift*.3);
   line(d*8,-7-hop,d*10,elbow,ink,5);
   line(d*8,-7-hop,d*10,elbow,'#d58a48',3);
   line(d*8,-7-hop,d*9,-5-hop,'#f1ae5c');
   line(d*10,elbow,d*6,wrist,ink,5);
   line(d*10,elbow,d*6,wrist,'#e59b51',3);
   line(d*10,elbow-1,d*6,wrist-1,'#f7bf72');
   r(d*10,elbow+1,1,1,'#b36333');
  }
  local(0,-lift,()=>{
   sprite(-5,-5,[
    '.xxxxxxxxx.',
    'xwwwwwwwwwx',
    'xwbbccccbwx',
    'xewwwwwwwex',
    'xewwwwwwwex',
    '.xewwwwwex.',
    '.xeeeeeeex.',
    '..xxxxxxx..'
   ],{x:ink,w:'#fff1d2',e:'#dfb587',b:'#80402a',c:'#bc7442'});
   if(hasSleeve){r(-3,-1,7,2,'#bc7346');r(-1,-1,2,1,white)}
   for(const d of [-1,1]){
    box(d*5-2,-2,5,5,apricot,1);r(d*5-1,-1,3,1,peach);
    r(d*5,0,1,1,light);
   }
   if(!calm&&lift<3)steam(0,-6,t,.32*(1-lift/3));
  });
 });
}
function guest(person,t,id,calm,hasSleeve,book){
 const w=person.width,h=person.height,x=0,y=0;
 const u=calm?0:(t+.25)%6, sip=phase(u,1.3,2.4,3.55,4.7), dy=R(sip*(id?4:7)),blink=!calm&&((t+id*.53)%4)>.0&&((t+id*.53)%4)<.18;

 local(x,y,()=>{
  ctx.drawImage(person,0,0);
  if(id===1){
   // Reading behind round frames
   if(blink)for(const i of [17,26]){
    r(i,20,2,3,peach);r(i,22,2,1,cocoa);
   }
   if(book){
    const cover={forest:'#547052',sea:'#43657e',moon:'#994952'}[book];
    r(13,32,5,1,cover);r(20,32,5,1,cover);
    r(13,33,5,2,'#ffe9b9');r(20,33,5,2,'#ffe9b9');
    r(14,35,10,5,cover);r(18,34,2,6,'#673c36');
    r(15,36,2,1,'#f1cb80');r(21,33,1,5,'#e9984c');
    if(!blink&&u>4.5&&u<5.6){r(17,21,2,2,peach);r(26,21,2,2,peach);r(17,20,2,2,cocoa);r(26,20,2,2,cocoa)}
   }
   const turn=ease((u-1.6)/1.45);
   if(turn>0&&turn<1){
    const dx=R(7*Math.cos(pi*turn)),arc=R(4*sin(pi*turn));
    for(let i=0;i<5;i++){line(19,34+i,19+dx,33+i-arc,i===4?'#d4ab80':i===0?cream[2]:white)}
    r(19,34,1,6,'#813d44');
   }
   r(21,36,1,4,'#e9984c');r(21,40,1,1,white);
   return
  }
  if(id===2&&blink){for(let i of [16,26]){r(i-1,21,4,4,peach);r(i-1,23,4,1,cocoa)}}
  const left=id?12:6,top=id?33:34,ww=id?18:18;
  if(dy){
   r(left,top,ww,8,id?'#b87555':'#e7a24d');r(left+4,top,10,8,'#884336');r(left+5,top,8,7,'#f5c46e');r(left+6,top+1,6,5,id?'#ffe9bb':'#f9d496');r(left+8,top+2,1,1,'#9b6343');r(left+8,top+5,1,1,'#9b6343');
   r(left,top+6,3,2,id?'#8f4735':'#b96c45');r(left+ww-3,top+6,3,2,id?'#8f4735':'#b96c45');
   ctx.drawImage(person,left,top,ww,8,left,top-dy,ww,8);
   for(const dx of [-1,1]){
    const ax=left+9+dx*8;
    line(ax,top+5-dy,ax+dx*2,top+6,id?'#935441':'#ce8344',3);
    line(ax-dx,top+6-dy,ax+dx,top+6,id?'#713b31':'#a45a30')
   }
  }
  const cy=top-dy,cx=left+9;
  r(cx-3,cy+1,6,1,'#fff3d8');r(cx-2,cy+2,5,1,'#b96c45');r(cx,cy+2,2,1,white);
  if(id===0&&hasSleeve){r(cx-3,cy+4,6,2,'#b66b40');r(cx-1,cy+4,2,1,white)}
  if(id===2){r(cx-2,cy+4,4,1,'#d77562');r(cx-1,cy+5,2,1,'#d77562')}
  if(!calm&&dy<3)steam(cx,cy-1,t,.34*(1-dy/3))
 })
}

 const fabricIndex=style=>style==='style_berry'?1:style==='style_night'?2:0;
 return {
  sofa(style,occupied,seat,front=false){sofa(fabricIndex(style),occupied,seat,front)},
  linBehind,linHands,
  seated(im,name,t,calm,hasSleeve,book){guest(im,t,['lin','chen','yu'].indexOf(name),calm,hasSleeve,book)},
  employee(im,name,style,t,action,calm,practice){staff(im,name==='xiaoman'?1:0,fabricIndex(style),calm?1:t,action.u,action.active,calm,action.stage==='idle'&&!practice)}
 };
}

