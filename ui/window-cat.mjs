import {swatch} from './pixel-light.mjs';
// 毛栗 sleeps on the sill. The silhouette stays fixed so the hit area never slides.
const colors={x:'#45252a',s:'#9c4a26',o:'#d8762e',g:'#f29839',h:'#ffbb5b',w:'#ffe9bd',c:'#f9c287',p:'#f28b79',d:'#37212a',a:'#fffbdf'};
const face=[
 '..xx...........xx..',
 '..xgx.........xgx..',
 '..xhgx.......xghx..',
 '.xgppgxxxxxxxgppgx.',
 '.xgpghhsghgshhgpox.',
 '.xghhghsghgshghhgx.',
 'xghghhhhhwhhhhhhgox',
 'xsoohhghwwwghhgossx',
 'xghhhgwwwwwwwghhgox',
 'xghhwwwwwwwwwwwhgox',
 'xsoowwwwwpwwwwwossx',
 '.xgwwwwwdddwwwwwox.',
 '..xswwwwwwwwwwwsx..',
 '....xxcccccccxx....'
];
function stamp(c,rows,x,y){
 rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){
  const color=colors[row[i]];if(!color)continue;
  c.fillStyle=swatch(color);c.fillRect(x+i,y+j,1,1);
 }});
}
export function drawCat(c,t,petAge,dim,reduced){
 const pet=petAge<2.6,rest=!pet&&(Math.floor(t/18)%3===1||dim&&Math.floor(t/18)%3!==2);
 const r=(x,y,w,h,t)=>{c.fillStyle=swatch(colors[t]||t);c.fillRect(x,y,w,h)};
 const blink=reduced?rest:rest||t%6.7>6.5||pet&&petAge>.6;
 const lift=reduced?0:Math.floor(t*.8)%2;
 c.save();c.translate(43,110);
 r(1,0,29,1,'#394938');
 const a=rest?2:0;
 const tail=reduced?0:Math.round(Math.sin(t*(pet?6:1.6))*2);
 // Curled tail has its own dark outline and cream tip.
 r(23,-7,8,7,'x');r(29,-10+tail,4,9-tail,'x');r(28,-11+tail,4,4,'x');
 r(24,-6,6,5,'o');r(30,-9+tail,2,7-tail,'g');r(29,-10+tail,2,3,'w');
 r(14,-12+a+lift,11,11-a-lift,'x');r(10,-10+a+lift,17,10-a-lift,'x');r(13,-8,16,8,'x');
 r(15,-11+a+lift,9,10-a-lift,'h');r(13,-9+a+lift,13,8-a-lift,'g');r(16,-7,12,6,'o');
 r(21,-10+a+lift,2,5,'s');r(25,-7,2,3,'s');r(14,-6,7,5,'w');
 const dy=rest?-14:pet?-19:-17+lift;
 stamp(c,face,0,dy);
 for(const x of [5,13]){
  if(blink){r(x-1,dy+8,3,1,'d');r(x-1,dy+7,1,1,'d');}
  else {r(x-1,dy+7,2,3,'d');r(x-1,dy+7,1,1,'a');}
  r(x-2,dy+10,2,1,'p');
 }
 if(!rest){r(5,dy+13,11,3,'x');r(6,dy+13,9,2,'#56806b');r(9,dy+14,3,2,'#ffcb59');}
 for(const x of [4,13]){r(x,-3,6,4,'x');r(x+1,-3,4,3,'w');r(x+4,-2,1,2,'c');}
 if(pet){
  const y=-29+(reduced?0:3-Math.min(5,Math.floor(petAge*4)));
  stamp(c,['.pp.pp.','ppppppp','pappppp','.ppppp.','..ppp..','...p...'],16,y);
 }else if(rest&&!reduced&&Math.floor(t)%5<3){
  const y=-21-Math.floor(t*2)%4;r(3,y,4,1,'w');r(5,y+1,1,1,'w');r(4,y+2,1,1,'w');r(3,y+3,4,1,'w');
 }
 c.restore();return pet?'pet':rest?'sleep':'watch';
}
