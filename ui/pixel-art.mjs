// Pixel UI artwork uses integer coordinates and the same palette as the room.
import {swatch} from './pixel-light.mjs';
import {sceneItemArt} from './scene-icons.mjs';
const ink='#402129',paper='#fff2cc',gold='#f4a94f',teal='#366055';
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${swatch(c)}"/>`;
const shape=(d,c)=>`<path d="${d}" fill="${swatch(c)}"/>`;
const svg=(body,size=32,cls='')=>`<svg class="pixel-art ${cls}" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
function mug(color=paper,coffee='#a66b3d',heart=true){return rect(23,12,6,9,ink)+rect(25,14,2,5,paper)+shape('M5 10H25V23H23V26H8V24H5Z',ink)+shape('M7 12H23V22H21V24H9V22H7Z',color)+rect(8,12,14,4,coffee)+rect(9,17,2,5,'#fff7dd')+(heart?shape('M12 12H15V13H17V12H20V14H18V16H15V15H13Z',paper):'')+rect(4,27,23,2,ink)+rect(7,26,18,1,paper);}
const flower=(x,y)=>rect(x+3,y+5,2,9,'#66762e')+rect(x,y+9,4,2,'#91a543')+rect(x+5,y+7,4,2,'#91a543')+shape(`M${x+2} ${y}h4v2h3v4h-3v2h-4v-2h-3v-4h3Z`,'#e17c48')+rect(x+2,y+2,4,4,'#ffd267');
export function itemArt(kind){const shared=sceneItemArt(kind);if(shared)return shared;let a='';switch(kind){
 case 'sleeve':a=shape('M6 7H26V11H24V27H22V30H10V27H8V11H6Z',ink)+rect(8,8,16,3,paper)+rect(10,11,12,16,'#f1d29a')+rect(9,16,14,10,'#c57244')+shape('M14 17H18V19H20V22H18V24H14V22H12V19H14Z','#ffe3a2')+rect(15,20,2,2,gold)+rect(10,5,12,3,'#ffefd0')+rect(11,3,10,2,ink);break;
 case 'bookmark':a=shape('M3 5H13V7H19V5H29V28H19V30H13V28H3Z',ink)+rect(5,7,8,18,'#d7cba9')+rect(19,7,8,18,paper)+rect(14,9,4,19,'#b69b76')+rect(21,6,4,16,gold)+rect(22,22,2,3,gold);break;
 case 'practice':a=mug();break;
 default:a=mug(teal,'#563727',false);
 }return svg(a);
}
const iconPaths={
 cup:'M3 5H12V11H11V13H5V12H3ZM12 6H15V10H12M4 15H13M5 1V3M9 1V3',
 book:'M1 3H6V4H10V3H15V13H10V14H6V13H1ZM8 5V13',
 staff:'M3 2H7V6H3ZM10 3H13V6H10M1 13V9H3V8H7V9H9V14M11 8H13V9H15V13',
 pin:'M5 1H11V3H10V7H12V9H4V7H6V3H5ZM8 10V15',
 compact:'M1 1H15V15H1ZM8 8H14V14H8Z',
 hide:'M2 12H14V15H2M8 1V9M5 6V7H6V8H7V9H9V8H10V7H11V6',
 close:'M3 3H5V5H7V7H9V5H11V3H13M3 13H5V11H7V9H9V11H11V13H13',
 back:'M10 2H8V4H6V6H4V9H6V11H8V13H10',
 settings:'M2 3H14M2 8H14M2 13H14M5 1V5M11 6V10M6 11V15',
 mute:'M1 6H4L8 2V14L4 10H1ZM11 5L15 10M15 5L11 10',
 sound:'M1 6H4L8 2V14L4 10H1ZM11 5V11M14 3V13'
};
export function icon(name){return `<svg class="pixel-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d="${iconPaths[name]||iconPaths.cup}"/></svg>`;}
export function productArt(id,flavor='plain'){if(flavor==='filter')return svg(mug(teal,'#57392b',false),32,'product-art');if(id.startsWith('ice'))return brewCup([0,30,57,82][Number(id.slice(-1))]||57,'product-art',flavor);return svg(mug(id==='americano'?teal:paper,id==='americano'?'#57392b':'#b77a43',id!=='americano'),32,'product-art');}
export function brewCup(amount,cls='brew-cup',flavor='plain'){
 const level=amount<45?1:amount<70?2:3,top=Math.round(28-amount*.17);
 const [deep,mid,light,trim]=({
  plain:['#75432c','#ac683d','#e1b977','#397062'],
  mocha:['#502720','#854636','#c38761','#80434a'],
  hazel:['#824623','#c47839','#f2bf75','#856434'],
  orange:['#9c4620','#de782a','#ffbd4f','#65834a']
 })[flavor];
 const color=swatch([deep,mid,light][level-1]);
 const garnish=flavor==='orange'?shape('M7 8H10V6H17V8H20V16H17V18H10V16H7Z','#aa5423')+rect(8,9,11,6,'#ffb537')+rect(10,7,7,10,'#ffc251')+rect(12,7,2,10,'#fff0b0')+rect(8,11,11,2,'#fff0b0')+rect(13,3,6,3,'#62824a'):flavor==='mocha'?rect(12,5,10,9,deep)+rect(13,6,4,3,mid)+rect(18,6,3,3,mid)+rect(13,10,4,3,mid)+rect(18,10,3,3,mid)+rect(17,9,11,4,'#fff1c9')+rect(20,6,6,4,'#fff1c9'):flavor==='hazel'?rect(12,9,15,4,'#f9dfae')+rect(15,6,9,4,'#ffe9b8')+rect(13,6,5,5,deep)+rect(14,5,3,3,mid)+rect(20,9,3,2,mid)+rect(24,7,2,2,deep):'';
 return `<svg class="pixel-art ${cls}" viewBox="0 0 48 52" shape-rendering="crispEdges" role="img" aria-label="正在调制的冰咖"><path d="M11 10H37V18H36V32H35V46H33V48H15V46H13V32H12V18H11Z" fill="${ink}"/><path d="M13 12H35V28H33V45H15V28H13Z" fill="#f2e4be"/><path id="liquid" d="M14 ${top}H34V28H32V44H16V28H14Z" fill="${color}"/>${rect(16,37,16,7,deep)+rect(16,34,16,5,mid)+rect(14,top,20,2,light)+rect(17,top+2,6,4,'#fff0cd99')+rect(24,top+6,5,4,'#fff0cd88')+rect(15,14,2,23,'#fff4d5')+rect(28,3,2,21,trim)+rect(18,31,13,9,paper)+rect(21,33,6,4,trim)+rect(23,32,2,6,trim)+rect(18,48,13,2,'#c99764')+garnish}<path class="pour-stream" d="M36 0H39V10H36V13H33V16H30V20H27V13H30V9H33V5H36Z" fill="#fff1cd"/></svg>`;
}
export function pitcherArt(){return `<svg class="pitcher pixel-art" viewBox="0 0 24 30" shape-rendering="crispEdges" aria-hidden="true">${shape('M3 4H18V7H23V19H18V26H6V23H4V10H1V7H3Z',ink)+rect(6,6,10,17,'#a8b2aa')+rect(7,7,3,13,'#ebead6')+rect(11,22,4,2,'#78837e')+rect(18,9,3,8,paper)}</svg>`;}
export const FRAMES=[[115,17,180,298],[408,31,188,284],[724,17,182,298],[1022,17,166,298],[1322,17,190,298],[97,334,198,302],[408,350,188,286],[712,342,194,294],[1022,344,174,292],[1324,344,190,292],[107,656,180,300],[408,672,190,284],[724,660,184,296],[1024,660,172,296],[1326,660,188,296]];
export const PEOPLE={ajie:0,xiaoman:1,lin:2,chen:3,yu:4};
const portraitCache=new Map();
export function registerPortrait(id,frame){
 const head=document.createElement('canvas'),size=Math.max(frame.width+3,Math.round(frame.height*.69));
 head.width=head.height=size;
 const c=head.getContext('2d');c.imageSmoothingEnabled=false;
 c.drawImage(frame,Math.round((size-frame.width)/2),2);
 const src=head.toDataURL();portraitCache.set(id,src);
 for(const image of document.querySelectorAll('svg[data-face="'+id+'"] image'))image.setAttribute('href',src);
}
export function portraitArt(id){
 if(portraitCache.has(id))return '<svg class="pixel-portrait" data-face="'+id+'" viewBox="0 0 36 36" aria-hidden="true"><image href="'+portraitCache.get(id)+'" width="36" height="36" style="image-rendering:pixelated"/></svg>';
 const [x,y,w,h]=FRAMES[PEOPLE[id]??0];return `<svg class="pixel-portrait" viewBox="${x-4} ${y-4} ${w+8} ${Math.round(h*.62)}" aria-hidden="true"><image href="assets/people-pixel.png" width="1619" height="971" style="image-rendering:pixelated"/></svg>`;}
