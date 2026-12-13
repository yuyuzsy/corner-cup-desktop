import {pastry} from './pastries.mjs';
// Detailed artwork for closeups, thumbnails and small collectible objects.
// World furniture uses the compact pixel silhouettes in world-props.mjs.
// Coordinates below are content crops, not separate hand-drawn thumbnail substitutes.
const furniture={file:'facilities-cutout-v0106.png',w:2172,h:724};
const objects={file:'cafe-objects-cutout-v0106.png',w:1774,h:887};
const frames={
 display:[furniture,54,165,668,457],takeaway:[furniture,848,97,475,524],prep:[furniture,1417,197,701,416],
 cup:[objects,62,106,336,285],cookie:[objects,493,117,349,271],sandwich:[objects,913,99,390,284],bag:[objects,1386,42,338,364],
 parcel_lin:[objects,45,506,346,333],parcel_chen:[objects,483,532,354,298],parcel_yu:[objects,929,543,371,281]
};
export const PROP_SIZES={display:[38,29],takeaway:[36,40],prep:[25,16],cup:[12,10],cookie:[12,8],sandwich:[13,9],bag:[9,11],parcel:[14,13]};
const loaded=new Map();let loading;
export function loadPropArt(){return loading??=Promise.all([furniture,objects].map(meta=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{loaded.set(meta.file,im);resolve();};im.onerror=()=>reject(Error('无法载入 '+meta.file));im.src=new URL('./assets/'+meta.file,import.meta.url).href;})));}
function normalized(kind,options){return kind==='practice'?'cup':kind==='parcel'?'parcel_'+(options.guest||'lin'):kind;}
function size(kind){return PROP_SIZES[kind.startsWith('parcel')?'parcel':kind];}
// All placements are normalized to the furniture's painted shelf surfaces.
// Empty trays are intentional when the player chooses to sell coffee only.
function compose(kind,w,h,o,stamp){
 stamp(kind,0,0,w,h);
 if(kind==='display'&&o.snack){for(const [x,y]of [[.32,.37],[.66,.37],[.30,.65],[.65,.65]])stamp(o.snack,(x-.12)*w,(y-.14)*h,.24*w,.17*h);}
 if(kind==='prep'&&o.snack){stamp(o.snack,w*.17,h*.32,w*.44,h*.40);stamp(o.snack,w*.60,h*.43,w*.24,h*.23);}
 if(kind==='takeaway'){
  if(!o.occupiedTop){stamp('bag',w*.21,h*.22,w*.24,h*.23);stamp('cup',w*.51,h*.31,w*.23,h*.14);}
  if(!o.occupiedBottom){stamp('bag',w*.53,h*.55,w*.22,h*.23);stamp('bag',w*.23,h*.61,w*.17,h*.17);}
 }
}
export function drawDetailedProp(c,kind,x,y,options={}){
 const key=normalized(kind,options),wh=size(key);if(!wh||!frames[key]||loaded.size!==2)return false;
 const [w,h]=wh;c.save();c.translate(Math.round(x)-Math.floor(w/2),Math.round(y)-h);c.imageSmoothingEnabled=false;
 compose(key,w,h,options,(id,dx,dy,dw,dh)=>{if(pastry(c,id,dx,dy,dw,dh))return;const [m,sx,sy,sw,sh]=frames[id];c.drawImage(loaded.get(m.file),sx,sy,sw,sh,dx,dy,dw,dh);});c.restore();return true;
}
export function detailedItemArt(kind,options={}){
 const key=normalized(kind,options),wh=size(key);if(!wh||!frames[key])return null;
 const [w,h]=wh,k=28/Math.max(w,h),parts=[];
 compose(key,w,h,{snack:'cookie',...options},(id,x,y,ww,hh)=>{const [m,sx,sy,sw,sh]=frames[id];parts.push(`<svg x="${x}" y="${y}" width="${ww}" height="${hh}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="none"><image href="assets/${m.file}" width="${m.w}" height="${m.h}" style="image-rendering:pixelated"/></svg>`);});
 return `<svg class="pixel-art" data-art-version="0.18.0" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><g transform="translate(${(32-w*k)/2} ${(32-h*k)/2}) scale(${k})">${parts.join('')}</g></svg>`;
}
