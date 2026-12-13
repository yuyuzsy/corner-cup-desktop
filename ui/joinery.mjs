// Pixel originals for the counter and cupboard, aligned to the 320 x 200 grid.
// The key light is upper left. Ink is warmer for wood and cooler for enamel.
const tones={
 X:'#39212a',x:'#522b29',d:'#733828',a:'#9d4e2c',b:'#be6935',c:'#e49950',
 o:'#f5b960',y:'#ffdc8a',w:'#fff4cf',e:'#e8bd8b',p:'#b17c5e',n:'#8c5442',
 l:'#b9c9ad',g:'#60917f',G:'#31504b',h:'#8fb193',q:'#4c4652',v:'#98959a',
 B:'#b73a34',R:'#e96145',P:'#ff9571',s:'#6c8c42',F:'#394c30',L:'#aec65e',S:'#e3e690'
};
function atelier(b){
 const {r,box,mint,berry,night}=b;
 const theme=mint?['#203e37','#325c50','#558778','#92b69a','#dee6bd']:
 berry?['#6d292a','#96332d','#c15242','#f18c6f','#ffd5a1']:
 ['#2c2a42','#3e405a','#525f7c','#8593ae','#ced2d3'];
 const colors={...tones,k:theme[0],j:theme[1],t:theme[2],i:theme[3],u:theme[4]};
 const px=(x,y,w,h,t)=>r(x,y,w,h,colors[t]||t);
 const tile=(x,y,rows,extra)=>b.print(x,y,rows,{...colors,...extra});
 const shade=(x,y,w,h=2)=>{box(x+1,y,w,h+1,'#37162a4d',1);px(x+2,y,w-2,1,'#2c121c65')};
 return {px,tile,shade,theme,colors};
}
function pottery(b){
 const {tile,px,shade}=atelier(b);
 function mug(x,y,glaze='w'){
  shade(x-1,y,18);
  tile(x,y-11,[
   '..xxxxxxxxx.....',
   '.xewwwwwwwex....',
   '.xwaaaaaaewx....',
   '.xwyyyyyyeexXxx.',
   '.xwmmmmmmepXewex',
   '.xwmmmmmmeeX..px',
   '.xwmmmmmmeeX.epx',
   '.xemmmmmmeexxex.',
   '..xemmmmeepXxx..',
   '..xpeeeeenx.....',
   '...xxxxxxx......',
   '.xewwwwwwweex...','..xxxxxxxxxx....'
  ],{m:tones[glaze]||glaze});
  if(b.berry){px(x+5,y-6,1,2,'R');px(x+6,y-5,1,2,'B');}
 }
 function preserve(x,y,flavor,cloth){
  shade(x,y,16);
  tile(x,y-21,[
   '...xxxxxxxxxx...',
   '..xwwwwwwweeyx..',
   '..xCCCwCCCwCax..',
   '.xwwCCwwCCwwCax.',
   '.xxxddxxddxxddx.',
   '..xwwwwyyyyeex..',
   '.xweeeeeeppppnx.',
   '.xwHHHHHHHHHHDx.',
   '.xwHMMMMMMMMMDx.',
   '.xwMMDDDDDDDMDx.',
   '.xwMDwwwwwweDMx.',
   '.xeMDwweewweDMx.',
   '.xwMDweMMwweDDx.',
   '.xeMDwwMMwweDMx.',
   '.xpMDweeeeeeDMx.',
   '.xpMMDDDDDDDMDx.',
   '.xeMMMMMMMMMDDx.',
   '.xweMMMMMDMDnpx.',
   '.xpeeeeeeeepnpx.',
   '..xnppppppppnx..',
   '...xxxxxxxxxx...'
  ],{M:flavor[0],D:flavor[1],H:flavor[2],C:cloth});
 }
 function planter(x,y,bloom){
  shade(x-1,y,24);
  tile(x,y-16,[
   '...xxxxxxxxxxxxxxxx...',
   '..xwyyyyyoooooooccbx..',
   '..xoccccccccccccbabx..',
   '..xxddddddddddddddxx..',
   '...xboccccccccbbaax...',
   '...xcyoccccccccbadx...',
   '....xcyoccccccbbdx....',
   '....xcyobccbccbbdx....',
   '....xoobbbbbbbbadx....',
   '....xcbabappaaaddx....',
   '.....xcbbaaaaaadx.....',
   '.....xdbaaaaaadx......',
   '...xxddddddddddddxx...',
   '..xoyoooooccccccaadx..',
   '...xdaaaaaaaaaddddx...',
   '....xxxxxxxxxxxxxx....'
  ],bloom?{}:{b:'#649483',c:'#84afa0',o:'#b0c9a7',a:'#457064',d:'#3b4e43'});
  tile(x-1,y-28,[
  '..........FFF...........',
  '.....FF..FLLsF....FFF...',
  '...FLLsF.FsSsF..FFLLsF..',
  '..FLSSsFFFsLF.FFSLssF...',
  '...FssLsFsLFsFLssFFF....',
  '....FFssFsLFsLLsFF..FFF.',
  'FF...FFFsssFsLFsFFFLLsF.',
  'FLLFFsFsFsFsFsFLSSLssF..',
  'FsSLsFsSLFsFFLssFFsFF...',
  '.FssFsFLSFssFLFsLLFF....',
  '...FFLFssFsLFsFLssFsFF..',
  '..FSLsFFFssFsssFFFLLLsF.',
  '.FLLsFFLsFssFFssFsFsFF..',
  'FFssFFsLsFFFssFsFFF.F...',
  '..FF.FssF..FlsF.........',
  '.....FFF....FF..........']);
  if(bloom)for(const [a,d] of [[4,-22],[11,-28],[18,-24]]){
   tile(x+a-3,y+d-3,['..xwx..','.xwwwx.','xwwywwx','wwyoyww','xwwywwx','.xwwwx.','..xwx..']);
  }
 }
 function pile(x,y){
  shade(x,y,26);
  for(const [off,dy,color] of [[2,-5,'#824135'],[-1,-10,'#4e7662'],[2,-15,'#bd663f']]){
   const u=x+off,v=y+dy;
   px(u,v,23,5,'X');px(u+1,v,21,1,color);px(u+1,v+1,19,3,'e');px(u+2,v+1,17,1,'w');
   px(u+2,v+3,16,1,'p');px(u+20,v+1,2,3,color);px(u+1,v+4,20,1,'x');
   if(dy===-10)px(u+6,v+2,2,5,'B');
  }
 }
 function books(x,y,n,lean=true){
  const fabric=['#96544a','#76845a','#ae7440','#8b5569','#435c68','#b38458'];
  shade(x,y,n*6+5);
  for(let i=0;i<n;i++){
   const h=[19,23,21,17,22,18][i%6]-(y>50?5:0),xx=x+i*6;
   for(let j=0;j<h;j++){
    const a=xx+(lean&&i===n-1?Math.floor((h-j)*.22):0);
    px(a,y-h+j,6,1,'X');
    if(j&&j<h-1){
     px(a+1,y-h+j,5,1,fabric[i]);px(a+1,y-h+j,1,1,'#f9d28288');px(a+5,y-h+j,1,1,'#46233170');
     if(j===3||j===h-4)px(a+1,y-h+j,4,1,'o');
     if(j===6||j===7&&i%2)px(a+2,y-h+j,2,1,'e');
    }
   }
  }
 }
 function clock(x,y){
  shade(x-14,y,29);
  tile(x-13,y-25,[
   '........xxxxxxxxxx........',
   '......xxocccccccbbxx......',
   '....xxoyccccbbbbbbaaxx....',
   '...xoycbbddddddddabbaax...',
   '..xocbaaxxooooooxxaabbax..',
   '..xobaxoyyeeeeeeyooxabax..',
   '.xcbaxowwwwddwwwwweoxabax.',
   '.xoaxoywwwwppwwwwwweoxbax.',
   '.xcaxowwwwwwwwwwwwwyoxbax.',
   '.xbxowwpwwwwwwwwwwpweoxdx.',
   '.xbxywwwdwwwwwwwpdwweoxdx.',
   '.xbxywwwwddwwwpddwwweoxdx.',
   '.xbxyppwwwddodddwwwppoxdx.',
   '.xbxywwwwwwowowwwwwweoxdx.',
   '.xbxowwwwwwwwwwwwwwweoxdx.',
   '.xbaxowwwwwwwwwwwwyeoxadx.',
   '.xcaxoywwwwwwwwwwweoxabdx.',
   '.xoabxoywwwppwwwweoxadbax.',
   '.xcabbxoyyeddeeeooxadbbax.',
   '.xbabbbxxooooooooxabbbadx.',
   '.xdddddddxxxxxxxxdddddddx.',
   'xoyccccccccccccccbbbbbbbax',
   'xcbbbbbbbbbbbbbbbbaaaaaadx',
   'xxxxxxxxxxxxxxxxxxxxxxxxxx',
   '..xxxx..............xxxx..']);
 }
 function tart(x,y){
  shade(x-16,y,33);
  tile(x-16,y-27,[
   '..............xxx...............',
   '.............xewex..............',
   '..............xox...............',
   '.........xxxxxxxxxxxxxx.........',
   '.......xlwwwwwwwwwwwwllvx.......',
   '.....xlwwll..........llvvvx.....',
   '....xlwl...Fs......Fs....vvx....',
   '...xlwl.FsBRRBFsFsBRRBFs..lvx...',
   '...xwl.BRPBRBBRBRBRBBRBRB.lvx...',
   '...xwl.BRBwBBwRBRwBBwBRBB.lvx...',
   '..xlwlxwwwwwwwwwwwwwwwwwwxvvx...',
   '..xwl.xwwewwwwewwwwewwweex.vx...',
   '..xwl.xywcyyewcyyewcyywecx.vx...',
   '..xwl.xoccccccccccccccocbx.vx...',
   '..xwl.xeeeeeeeeeeeeeeeeepx.vx...',
   '..xwl.xRRBBBRRRBBBRRRBBRax.vx...',
   '..xwl.xyyyyyyyyyyyyyyyyecx.vx...',
   '..xwl.xoccccccccccccccccbx.vx...',
   '..xwl.xwyyyyyyyyyyyyyyyeex.vx...',
   '.xxllxxxxxxxxxxxxxxxxxxxxxxvvxx.',
   'xewwwwwwwwwwwwwwwwwwwwwwwweeenx',
   '.xnnppppppppppppppppppppppppnx.',
   '..xxxxxxxxxxxewwweexxxxxxxxxx...',
   '.............xwepnx.............',
   '............xwwwepnx............',
   '........xxewwwwwweeeeeexx.......',
   '.......xxxxxxxxxxxxxxxxxxx......']);
 }
 return {mug,preserve,planter,pile,books,clock,tart};
}
export function cabinet(b){
 const {r,box,mint,berry,night}=b,{px,tile}=atelier(b);
 const {mug,preserve,planter,pile,books,clock,tart}=pottery(b);
 // Walnut carcass with a softly lit inset and two projecting shelves.
 const wall=mint?'#91a07b':berry?'#d49769':'#795142';
 r(197,0,123,110,'ink');r(198,4,121,105,wall);
 for(let i=0;i<8;i++){const x=199+15*i;px(x,8,1,100,'#59332830');px(x+1,8,1,100,'#fffada22');}
 px(198,7,121,4,'#29172b46');px(198,11,121,5,'#45122423');
 px(197,0,123,8,'x');px(197,2,123,4,'b');px(197,5,123,2,'a');px(197,3,111,1,'c');
 px(223,7,97,69,'X');px(225,8,94,66,'d');
 for(const [top,h] of [[11,32],[50,19]]){
  px(229,top,86,h,'x');
  px(231,top+2,82,h-2,night?'#764438':mint?'#9b6742':'#ac704a');
  for(const x of [241,257,273,289,305]){px(x,top+2,1,h-2,'#3b1a2744');px(x+1,top+2,1,h-2,'#ffecad21');}
  px(231,top+2,82,3,'#54202c87');px(231,top+5,82,3,'#42172c39');
  px(231,top+8,82,3,'#ffdc8014');px(231,top+11,82,h-12,'#ffdc802a');
  px(230,top,5,h,'#43132638');px(310,top,4,h,'#43132660');
  for(let i=0;i<5;i++){px(231+i,top+i,5,1,'d');px(307-i,top+i,6,1,'d');}
 }
 for(const x of [224,314]){
  px(x,8,5,66,'d');px(x+1,8,3,66,'b');px(x+1,9,1,62,'o');px(x+3,10,1,60,'a');
  for(const y of [15,52,68])px(x,y,5,1,'c');
 }
 for(const y of [6,43,69]){
  px(222,y,98,7,'X');px(223,y+1,96,5,'d');px(223,y+1,95,2,'c');px(224,y+1,93,1,'y');
  px(224,y+3,92,2,'a');px(225,y+3,88,1,'b');
  for(const x of [232,259,283,303]){px(x,y+3,7,1,'#ffda8059');px(x+4,y+1,5,1,'o');}
  px(226,y+6,91,1,'#2c121c9c');
  for(const x of [225,314]){px(x,y+2,3,3,'x');px(x+1,y+2,2,2,'o');px(x+1,y+2,1,1,'w');}
 }
 px(224,76,96,4,'#47213846');px(226,80,94,3,'#47213820');
 px(316,76,4,33,'x');px(316,76,2,33,'a');
 if(mint){
  planter(238,43,true);preserve(267,43,['#7b963e','#4c6236','#bac869'],'#78a16e');planter(289,43,false);
  mug(241,68,'w');mug(264,68,'h');pile(285,69);
 }else if(berry){
  preserve(240,43,['#c44434','#952934','#ff7a56'],'#db5137');
  preserve(259,43,['#ed9532','#ac522b','#ffcf69'],'#f2a143');tart(294,43);
  mug(241,68,'w');mug(261,68,'w');
  tile(286,52,['......xxxxx......','.....xweeeex.....','...xxxaaaaaxx....','..xyyyyyyyyocx...','.xxbbbbbbbbbaxx..','..xwwwwwwwwwex...','..xweeeeeeepnx...','..xwBBBBBBBBnx...','..xwBPRRRRRBnx...','..xwBPwwwRRBnx...','..xwBRwwwRRBnx...','..xwBRRRRRRBnx...','..xwBBBBBBBBnx...','..xweeeeeeepnx...','..xwyyyyyyyeax...','...xpppppppnx....','....xxxxxxxx.....']);
 }else{
  books(239,43,5);clock(294,43);pile(239,69);mug(268,68);books(288,69,4,false);
 }
 // Contact shadow across the wall immediately behind the machine.
 px(198,104,121,5,'x');px(198,104,121,2,'b');px(199,104,119,1,'c');
 // Small timber till beside the machine.
 tile(303,93,['...xxxxxxxxxx..','..xyyyyyyyyecx.','..xkGGGGGGGkjx.','..xkhhhllhhkjx.','..xkkkkkkkkjjx.','...xxbcccbbxx..','..xoyeeeeeeebx.','..xwppppppppbx.','.xxwwnwwnwwnnbx','.xyyyoyyoyyeebx','xccccccccccccbx','xaxxxxxxxxxxabx','xaxbbbyyybbxabx','xaxaaaaaaaaaxdx','xabbbbbbbbbbddx','xxxxxxxxxxxxxxx']);
}
export function vine(b){
 const {px,tile}=atelier(b);
 const a=['..dd..dd...','.dshddhsd..','dhhhlhhssd.','dhsllhsssd.','dhslllssfd.','.dsslssfd..','..dsslfd...','...dsffd...','....dfd....','.....d.....'];
 const wide=['...dddd......','..dhhhldddd..','.dhhllhshhhd.','dhlsslllhhhsd','dhsssfllhsssd','dssffssllsssd','.dffsssslssfd','..ddddfsslfd.','......dddfd..'];
 const small=['.dddd...','dhlhsd..','dlhllsd.','.dssllsd','..dsslsd','...dddfd'];
 const range=[
 {d:'#393122',f:'#454a2b',s:'#697335',h:'#8d9843',l:'#a8ad50'},
 {d:'#33301e',f:'#414629',s:'#697134',h:'#929e46',l:'#c4c960'},
 {d:'#383524',f:'#34412b',s:'#4f602d',h:'#7e8d42',l:'#9fa548'}];
 const stems=[
 [[211,6],[207,14],[205,21],[201,28],[207,33]],
 [[221,6],[218,12],[215,20],[219,28],[216,35],[211,41],[215,50],[211,57],[213,64]],
 [[227,4],[231,12],[226,18],[230,25],[228,32],[231,38],[230,46],[234,52]],
 [[236,4],[243,6],[249,7]]];
 for(const row of stems)for(let k=1;k<row.length;k++){
  const [x,y]=row[k-1],[u,v]=row[k];
  for(let j=0;j<v-y;j++)px(x+Math.round((u-x)*j/(v-y))+1,y+4+j,1,2,'#44532e');
 }
 function draw(x,y,type,p,flip){
  const grid=[a,wide,small][type];
  const lines=flip?grid.map(s=>s.split('').reverse().join('')):grid;
  tile(x-3,y+2,lines,{d:'#41271c5d',s:'#35271645',l:'#35271645',h:'#35271645',f:'#35271645'});
  tile(x-4,y,lines,range[p]);
 }
 for(const [i,row] of stems.entries())for(const [j,[x,y]] of row.entries())draw(x,y,j===row.length-1?2:(i+j)%3,(i*2+j)%3,j%2);
 for(const [x,y,t,p] of [[214,3,1,0],[221,4,0,2],[210,14,1,1],[224,10,1,0],[210,25,0,2],[220,19,0,1],[212,32,1,0],[235,6,0,1],[212,48,2,0],[214,61,2,2]])draw(x,y,t,p,true);
}
export function machine(b){
 const {px,tile,shade}=atelier(b);
 // Cream ceramic demitasses on the warmer, curved enamel and a brass dial.
 shade(264,108,38);
 tile(265,78,[
 '.....xxxxx...xxxxx...................',
 '....xewwwex.xewwwex..................',
 '....xweeeex.xweeeex.....xxxxxxx......',
 '.....xwwpx...xwwpx.....xwycyocbx.....',
 '....xxeeexxxxeeexx.....xxxxxxxxx.....',
 '..XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX..',
 '.XuiiiiiiiiiiiiiiiiiiiiiiiiiiiiitttX.',
 'XiuuuuuiiiiiiiiiiiiiiiiiiiiiiiittttjX',
 'XiittiiiiiiiiittttttttttttttttttttjjX',
 'XiuttttkkktkkkkkttkkkkkkktttttttttjjX',
 'XiutttkoyokkyyokkxyeewwwexkttktkttjjX',
 'XiuttkoywyokwwyokxwwwewwexktkokoxtjjX',
 'XiuttkoywyokwwyokxweeeeedxktkoyoxtjjX',
 'XiutttkoyokkyyokkxweeeedexktkbybxtjjX',
 'XiuttttkkktkkkkktkxyeeeexkttkxxxktjjX',
 'XitjjjjjjjjjjjjjjjkkkkkkkjjjjjjjjjjkX',
 'XjkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkX',
 '.XxxdeeeeeedxxdpeeeeeeepxxXkiittttjkX',
 '.Xx.xpwwepnxXX.xpwwwepnx..XkituuttjkX',
 'XXXXXXXpnnxXXXXXXppnnxX...XkitttttjkX',
 'XnnnnnXxxoXnnnnXXxxoxX.v..XkittjjjjkX',
 '.XXXXXX..x.XXXXX...x...v..XkituuttjkX',
 '.Xx....................v..XkitttttjkX',
 '.Xx...xxxxxxx...........v.XkitttttjkX',
 '.Xx..xwyyyyyexx.........v.XkitttttjkX',
 '.Xx..xwwwwweexeX.....XvvvXXkittjjjjkX',
 '.Xx...xwwwepxxx......XvlvXXkitttttjkX',
 '.Xx...xxpppxx........XvvqXXkjjjjjjjkX',
 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
 'XueeppeppeppeppeppeppeppexjtttttttjkX',
 'XjvvvvvvvvvvvvvvvvvvvvvvqXjjjjjjjjjkX',
 '.XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX.'
 ]);
 px(268,96,21,10,'#4e2830');
 px(269,96,18,2,'#351e29');
 px(283,87,7,5,'e');px(284,87,5,1,'w');px(285,91,3,1,'n');px(286,89,1,2,'x');px(287,88,1,1,'x');
 px(271,89,2,3,'u');px(278,89,2,3,'u');
 px(277,97,1,4,'e');px(278,97,2,3,'n');
 px(266,97,12,2,'X');px(267,97,8,1,'p');px(288,97,3,8,'#9cc6bc');px(289,97,1,7,'w');px(288,104,4,1,'q');
 tile(270,100,['.xxxxxxxxxx..','xwyoooooywexx','xwwwwwwweexex','xwwwwweeeexpX','.xweeeeeepxx.','..xxxxxxx....']);
}

// The pickup stand is a real two-bay object, not a scaled-down shop icon.
export function pickup(b,top=false,bottom=false){
 const {r,box,mint,berry,night}=b,{px,tile,shade}=atelier(b);
 const x=272,y=127;
 const a=(i,j,w,h,t)=>px(x+i,y+j,w,h,t);
 const stamp=(i,j,lines,colors)=>tile(x+i,y+j,lines,colors);
 // Feet, side panels, inset compartments and cast shadow on the floor.
 box(272,166,48,9,'#56242954',3);box(274,168,43,4,'#481c2299',1);
 for(const i of [4,37]){a(i,37,6,8,'X');a(i+1,39,4,5,'d');a(i+1,41,2,2,'o');}
 a(3,8,40,33,'X');a(4,9,38,31,'d');
 for(const [j,h] of [[10,14],[26,12]]){
  a(6,j,34,h,'#4e2324');a(7,j+1,32,h-1,'#774127');
  a(8,j+5,30,h-5,'#995332');a(7,j+h-2,33,2,'b');
  for(const off of [15,25,34])a(off,j+2,1,h-3,'#692d2847');
  a(6,j,33,3,'#25132162');a(36,j,4,h,'#45182962');
 }
 for(const i of [2,39]){
  a(i,7,5,34,'X');a(i+1,8,3,31,'a');a(i+1,10,1,29,'c');a(i+3,11,1,29,'d');
  for(const j of [16,28])a(i+1,j,1,5,'o');
 }
 // Cupped shelves. Shallow end grain and one continuous lip.
 for(const j of [23,37]){
  a(2,j,42,5,'X');a(3,j,40,4,'d');
  a(4,j,38,1,'o');a(4,j+1,38,1,'c');a(4,j+2,38,1,'a');
  a(4,j,10,1,'y');a(35,j,5,1,'y');
  for(const i of [3,40]){a(i,j+1,3,2,'x');a(i+1,j+1,1,1,'o');}
 }
 // Folded kraft bag and lidded takeaway cup, shown against the dark recess.
 if(!top)stamp(9,9,[
  '....xxxxxx.....',
  '...xo....cx....',
  '...xo....cx....',
  '.xxxxxxxxxxxxx.',
  '.xyoooooooooax.',
  '.xyeeeeecccbax.',
  '.xyewwwwwecbax.',
  '.xyewgggwecbax.',
  '.xyewgGgwecbax.',
  '.xyewwwwwecbax.',
  '.xyccccccccbax.',
  '.xyccccccccbax.',
  '.xocbbbbbbbaax.',
  '.xxxxxxxxxxxxx.'
 ]);
 stamp(26,11,[
  '..xxxxxxxx..',
  '.xwwwwwweex.',
  'xwyyyyyyyyex',
  'xxxxxxxxxxxx',
  '.xwwwwwepex.',
  '.xiitttttjx.',
  '.xiitwwttjx.',
  '.xiitwwttjx.',
  '.xittittjjx.',
  '..xwwwwpex..',
  '..xweeeepx..',
  '..xxxxxxxx..'
 ]);
 // Loaves in a lined wicker basket and napkins wrapped with string.
 stamp(7,27,[
  '...xxx...xxx.......',
  '..xyoyxxxyccx..xx..',
  '.xycbyxyowybxxyoox.',
  '.xowcxoycbbaxocbax.',
  'xyocbxocabbaxcbbax.',
  'xwwwyywwewwewwwyex.',
  '.xabbaabbababbaax..',
  '.xoycocyoccyoccbx..',
  '..xbbabababababx...',
  '..xxxxxxxxxxxxxx...'
 ]);
 if(!bottom)stamp(28,27,[
  '.xxxxxxxxx.',
  '.xwweeyypx.',
  '.xwyeyyepx.',
  '.xweeeecpx.',
  '.xbbbbbcbx.',
  '.xccbxccbx.',
  '.xbbbabbax.',
  '.xwyeeeecx.',
  '.xecccccbx.',
  '.xxxxxxxxx.'
 ]);
 a(6,22,32,1,'#75352855');a(6,36,32,1,'#75272855');
 // Canvas valance, scalloped at the ends. Centre sign is a miniature coffee cup.
 a(2,2,42,8,'X');a(3,3,40,6,'k');a(3,2,40,1,'o');
 for(let i=0;i<6;i++){
  const u=2+i*7;
  a(u,4,7,5,'j');a(u+1,4,5,6,'t');a(u+2,5,2,4,'i');
  a(u+1,9,5,1,'u');a(u+2,10,3,1,'k');
 }
 a(1,1,44,3,'x');a(2,2,42,1,'c');a(4,2,13,1,'y');
 stamp(14,-1,[
 '....xxxxxxxxxx....',
 '..xxoyyyyyyyyoxx..',
 '.xoccccccccccccbx.',
 'xocxxxxxxxxxxxxbcx',
 'xocxwwwwwwwwexxbax',
 'xcbxwpooooopxwxbbx',
 'xcbxwwwwwwwexpxadx',
 '.xaxxwwwwwepxxxax.',
 '..xdxxxxxxxxxxdx..',
 '....xxxxxxxxxx....']);
}
export function tipJar(b,level){
 const {px,tile,shade}=atelier(b);
 // Coins visible under a thick glass rim.
 shade(216,117,16);
 const rows=[
  '...xxxxxxxxxx...','..xoyoooooocbx..','..xxxxxxxxxxxx..',
  '...xwlggghhpx...','..xlwwwwwweevx..','.xwhhgggggglgvx.',
  '.xlwhggggghghvx.','.xlwhhhoooghhvx.','.xlwhayyooghhvx.',
  '.xlhooyocboogvx.','.xlyyocdbcyocvx.','.xlboocayyoobvx.',
  '.xlwcayobcabblx.','.xwlooooooocclx.','..xllhhgghhhlx..',
  '...xwwlllhhvx...','....xxxxxxxx....'];
 for(let i=7;i<14-2*level;i++)rows[i]=rows[i].replace(/[aobcy]/g,'g');
 tile(216,101,rows);
}
