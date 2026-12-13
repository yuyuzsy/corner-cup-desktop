import {swatch} from './pixel-light.mjs';
// Detailed pastry sprites for the glass case, plus small silhouettes for the room.
const palette={x:'#63341f',b:'#9d522c',o:'#d78036',a:'#f4af4c',y:'#ffda81',w:'#fff0c4',s:'#dba16b',r:'#b23434',p:'#f1644c',f:'#ffad7b',g:'#526131',l:'#809246',m:'#b6bf63',d:'#995d38',t:'#d49e66'};
for(const key of Object.keys(palette))palette[key]=swatch(palette[key]);
const sprites={
 cookie:[
 '......xxxxxxxx......','....xxaaaaaaaaxx....','..xxayyyyyyaaaaobx..','.xoyyyyxbyaayxaaoox.','.xayyaaabaaaaxbaobx.','xaybxyaaaaayyaaaoobx','xayxbyyaabxaaaaooobx','xayyyyaaabbaaaxooobx','xoaaaaxaaaaaaabooobx','.xooabbbaaxbaaoobbx.','.xboooooaabboooobxx.','..xxbooooooooobbbx..','....xxbbbbbbbbxx....','......xxxxxxxx......'],
 sandwich:[
 '............xxx.....','..........xxawyx....','........xxawwwyyx...','......xxawwwwwwwyx..','....xxawwwwwwwwwyyx.','..xxawwwwwwwwwyyyax.','.xayyyyyyyyyyaaaabx.','.xoooooooooobbbbbbxx','xlllgglllgllgglgllgx','.xrrppprrppppprrrrx.','.xyywwyyyywwyyyyoox.','..xooooooooooooobx..','...xbbbbbbbbbbbbx...','....xxxxxxxxxxxx....'],

 cake:[
 '..........lg........','........rpprg.......','.......rpfppr.......','......wwrprwww......','....wwwwwwwwwww.....','..wwwwsswwwwwwws....','.wwwwwwwwwwwwwwws...','.swwwwwwwwsswwwwb...','.oyyyaaaayyyaaaab...','.swwrppwwwwrpwwwb...','.swwrrwwwwwrrwwwb...','.oyyyyyaaaaayyyab...','..boooooooooooob....','...bbbbbbbbbbbb.....'],
 roll:[
 '........llg.........','......wwggww........','....gmmmmmmmlgg.....','...lmmyyyylmmmlgg...','..lmywwwwwylmmmlgg..','.gmywllllwwylmmlgg..','.gmywlwwwlwwlmllgg..','.glywlwymlwwllllgg..','.gmywlwwwwylmllggg..','.glmywyyyylmllggg...','..glmywwyymllggg....','..gglmmmmmllggg.....','....ggllllggg.......','......ggggg.........'],
 croissant:[
 '.......bbbbbb.......','.....bbaaaaabbb.....','...bboayyyyaoaobb...','..boaybaayyaaoyyob..','.boyyaboaaaaoobaaob.','.baaaoboooooobboayb.','boaboobboooobboboaob','baabobbxbobbxbobbaob','oabobb..xxxx..boboab','baobb..........bboab','boob............boob','.bob............bob.','.bb..............bb.','....................']
};
const tiny={
 cookie:['..bbbbb..','.byyyyao.','.yaybaao.','.ybayaab.','.oaabaaob','..bbbbb..'],
 sandwich:['.....bb..','...bywwb.','.bywwwwyb','baaaaaaab','gllggllgg','.oooooob.'],
 cake:['...grr...','..wwpww..','.wwwwwww.','.yaaaaay.','.wrrwwrw.','.ooooooo.'],
 roll:['...wwg...','.lmmmmlg.','lmwwwmllg','lmwlwmlgg','lmwwmlgg.','.glllgg..'],
 croissant:['..boao...','.oayyaaob','bayboayab','bobbbbboa','ob.....bo','b.......b']
};
export function pastry(c,id,x,y,w,h,mini=false){
 const rows=(mini?tiny:sprites)[id];if(!rows)return false;
 // Snap cell borders in the actual canvas grid, including scaled bakery trays.
 const grid=c.getTransform?.();
 const X=i=>Math.round((x+i*w/rows[0].length)*grid.a+grid.e);
 const Y=i=>Math.round((y+i*h/rows.length)*grid.d+grid.f);
 c.save();if(grid)c.resetTransform();else{c.translate(x,y);c.scale(w/rows[0].length,h/rows.length);}
 for(let j=0;j<rows.length;j++){
  const row=rows[j];
  for(let i=0;i<row.length;){const start=i,key=row[i++];while(row[i]===key)i++;
   if(palette[key]){c.fillStyle=palette[key];if(grid)c.fillRect(X(start),Y(j),X(i)-X(start),Y(j+1)-Y(j));else c.fillRect(start,j,i-start,1);}
  }
 }
 c.restore();return true;
}
export function pastryIcon(id){
 if(!Object.hasOwn(sprites,id))return null;
 const parts=[];const rows=sprites[id];
 rows.forEach((row,y)=>{for(let x=0;x<row.length;){const start=x,k=row[x++];while(row[x]===k)x++;if(palette[k])parts.push('<rect x="'+(start+2)+'" y="'+(y+4)+'" width="'+(x-start)+'" height="1" fill="'+palette[k]+'"/>');}});
 return '<svg class="pixel-art" data-art-version="0.18.0" viewBox="0 0 24 24" width="32" height="32" shape-rendering="crispEdges" aria-hidden="true"><path fill="#99603c" d="M1 16h22v3h-3v1H4v-1H1Z"/><path fill="#eed3a1" d="M1 15h22v3H1Z"/><path fill="#fff3cd" d="M3 15h18v2H3Z"/>'+parts.join('')+'</svg>';
}
