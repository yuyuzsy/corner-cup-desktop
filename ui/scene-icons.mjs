import {swatchIcon} from './interior.mjs';
import {weave,hang} from './textiles.mjs';
import {pastryIcon} from './pastries.mjs';
// UI thumbnails reuse the same material/geometry as the scene, without shrinking UI icons into the room.
import {drawProp,drawChime,drawWallPicture,SIZES} from './scene-art.mjs';
import {swatch,setPixels} from './pixel-light.mjs';
const cache=new Map();
function recorder(){const parts=[],stack=[];let x=0,y=0,k=1,commands=[];return {parts,fillStyle:'#000',
 save(){stack.push([x,y,k,this.fillStyle]);},restore(){[x,y,k,this.fillStyle]=stack.pop();},translate(a,b){x+=a*k;y+=b*k;},scale(n){k*=n;},
 fillRect(a,b,w,h){parts.push(`<rect x="${a*k+x}" y="${b*k+y}" width="${w*k}" height="${h*k}" fill="${swatch(this.fillStyle)}"/>`);},
 beginPath(){commands=[];},moveTo(a,b){commands.push(`M${a*k+x} ${b*k+y}`);},lineTo(a,b){commands.push(`L${a*k+x} ${b*k+y}`);},closePath(){commands.push('Z');},fill(){parts.push(`<path d="${commands.join(' ')}" fill="${this.fillStyle}"/>`);}};}
const seats={cushion_caramel:'caramel',cushion_moss:'moss',patchwork:'patchwork'};
// At 28 px the street and wood grain would swamp the fabric. Keep the ties,
 // folds and sill, with a quiet blue glass backdrop common to both choices.
function curtainSwatch(c,id){
 const [shadow,fold,body,lit]=id==='curtain_green'?['#495735','#718039','#a8ac4c','#d4d5a5']:['#944526','#cd783a','#f4a94f','#ffe6ac'];
 const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 const ink='#52291f';
 rect(3,4,26,24,ink);rect(5,5,22,21,'#868192');
 rect(7,6,18,11,'#c6bbb1');rect(9,12,5,2,'#fff2cc');rect(19,10,3,1,'#fff2cc');
 rect(15,5,2,22,'#803c25');rect(6,16,20,2,'#803c25');
 rect(1,3,30,2,ink);rect(2,3,28,1,'#b96532');
 for(let i=0;i<2;i++){
  const draw=(x,y,w,h,t)=>rect(i?32-x-w:x,y,w,h,t);
  for(let y=5;y<=26;y++){
   const w=y<=18?10-Math.floor((y-5)*.45):5+Math.floor((y-18)*.4);
   draw(2,y,w,1,ink);draw(3,y,w-2,1,fold);draw(3,y,Math.ceil(w/2),1,body);
   draw(4,y,1,1,lit);if(w>6)draw(w-1,y,1,1,body);
  }
  draw(2,17,6,3,shadow);draw(3,18,4,1,'#ffe6ac');draw(7,19,2,2,ink);
 }
 rect(2,27,28,2,ink);rect(3,27,26,1,'#dc8c41');
}
const thumbs=new Map();
export function registerRoomThumb(file,im){
 const frame=document.createElement('canvas');frame.width=320;frame.height=200;
 const c=frame.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(im,0,0,320,200);setPixels(c,true);
 thumbs.set(file,frame.toDataURL());cache.clear();
}
function roomThumb(file,box){return `<svg x="1" y="1" width="30" height="30" viewBox="${box}" preserveAspectRatio="xMidYMid meet"><image href="${thumbs.get(file)||'assets/'+file}" width="320" height="200" style="image-rendering:pixelated"/></svg>`;}
export function sceneItemArt(kind){if(cache.has(kind))return cache.get(kind);const food=pastryIcon(kind);if(food){cache.set(kind,food);return food;}let body='';const c=recorder();
 if(kind.startsWith('style_'))swatchIcon(c,kind);
 else if(kind.startsWith('rug_'))weave(c,kind,true);
 else if(kind.startsWith('garland_'))hang(c,kind,true);
 else if(seats[kind])body=roomThumb(`seats-${seats[kind]}-v0104.png`,'11 179 35 13');
 else if(kind==='curtain_gold'||kind==='curtain_green')curtainSwatch(c,kind);
 else if(kind==='chime'){c.translate(-74,-27);drawChime(c);}
 else if(['poster_coffee','poster_sunset','rainprint'].includes(kind)){
  c.fillStyle='#653a25';c.fillRect(2,0,28,32);c.fillStyle='#cb9b62';c.fillRect(3,1,26,30);c.fillStyle='#edcfa0';c.fillRect(4,3,24,27);c.translate(-157,-57);drawWallPicture(c,kind==='rainprint'?'gift_wall':kind);
 }else if(['display','takeaway','prep','cup','cookie','sandwich','bag','plant','flowers','drawing','postcard','coin','jar','jar0','jar1','jar2','jar3','parcel_lin','parcel_chen','parcel_yu'].includes(kind)){
  const key=kind.startsWith('jar')?'jar':kind.startsWith('parcel')?'parcel':kind,[w,h]=SIZES[key],zoom=Math.max(w,h)>28?28/Math.max(w,h):Math.max(1,Math.floor(28/Math.max(w,h)));c.translate(16,16);c.scale(zoom);drawProp(c,key,0,Math.floor(h/2),{snack:'cookie',level:kind==='jar'?3:Number(kind.at(-1))||0,guest:kind.split('_')[1]});
 }else return null;
 const result=`<svg class="pixel-art" data-art-version="0.18.1" viewBox="0 0 32 32" width="32" height="32" shape-rendering="crispEdges" aria-hidden="true">${body||c.parts.join('')}</svg>`;cache.set(kind,result);return result;
}
