import {colorChen} from './character-colors.mjs';
import {setPixels} from './pixel-light.mjs';
const GUESTS=['lin','chen','yu'];
const ready=im=>im?.complete&&im.naturalWidth>0;
function pixels(im){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);return {data:g.getImageData(0,0,c.width,c.height).data,width:c.width,height:c.height};}
function bounds(p,x,y,w,h){let l=x+w,t=y+h,r=x,b=y;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(p.data[(yy*p.width+xx)*4+3]>100){l=Math.min(l,xx);r=Math.max(r,xx);t=Math.min(t,yy);b=Math.max(b,yy);}return [l,t,r-l+1,b-t+1];}
function headSpan(p,f){return bounds(p,f[0],f[1],f[2],Math.ceil(f[3]*.5))[2];}
function renderedHead(c){return headSpan(pixels(c),[0,0,c.width,c.height]);}
function renderedTop(c){return bounds(pixels(c),0,0,c.width,c.height)[1];}
function headBounds(c){return bounds(pixels(c),0,0,c.width,Math.ceil(c.height*.5));}
// Every cell is a complete, right-facing pose. Register and draw the WHOLE
// figure in one operation; never graft a frontal head onto a profile body.
function profilePoses(image,p,row){
 const frames=[],y=Math.floor(row*p.height/3),h=Math.floor((row+1)*p.height/3)-y;
 for(let col=0;col<5;col++){const x=Math.floor(col*p.width/5),w=Math.floor((col+1)*p.width/5)-x;frames.push(bounds(p,x,y,w,h));}
 const scale=55/Math.max(...frames.map(f=>f[3]));
 const heads=frames.map(f=>bounds(p,f[0],f[1],f[2],Math.ceil(f[3]*.5)));
 const anchors=heads.map((b,i)=>b[0]+b[2]/2-frames[i][0]);
 const radius=Math.ceil(Math.max(...frames.map((f,i)=>Math.max(anchors[i],f[2]-anchors[i])))*scale)+1,width=radius*2;
 const poses=frames.map((f,i)=>{
  const c=document.createElement('canvas');c.width=width;c.height=55;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(image,...f,Math.round(radius-anchors[i]*scale),55-Math.round(f[3]*scale),Math.round(f[2]*scale),Math.round(f[3]*scale));
  return c;
 });
 return {poses,frames};
}
function canvas(im,f,scale,w=Math.round(f[2]*scale),h=Math.round(f[3]*scale),dy=0){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,...f,Math.round((w-f[2]*scale)/2),Math.round(dy),Math.round(f[2]*scale),Math.round(f[3]*scale));return c;}
function transitionPoses(image,p,row,rows=3){
 const y=Math.floor(row*p.height/rows),h=Math.floor((row+1)*p.height/rows)-y,frames=[];
 for(let col=0;col<4;col++){const x=Math.floor(col*p.width/4),w=Math.floor((col+1)*p.width/4)-x;frames.push(bounds(p,x,y,w,h));}
 const scale=55/frames[1][3];
 return Object.fromEntries(['quarter','front','bend','lower'].map((name,i)=>[name,canvas(image,frames[i],i===0?55/frames[i][3]:scale)]));
}
export function buildActors(images){
 if(!ready(images.people)||!ready(images.seated)||!ready(images.walk)||!ready(images.transitions)||!ready(images.linTransitions))return null;
 const seated=pixels(images.seated),walking=pixels(images.walk),transitions=pixels(images.transitions),linTransitions=pixels(images.linTransitions),guests={},metrics={},seatFrames=[];
 GUESTS.forEach((id,row)=>{
  const seat=bounds(seated,Math.floor(row*seated.width/3),0,Math.floor((row+1)*seated.width/3)-Math.floor(row*seated.width/3),seated.height);seatFrames.push(seat);
  const {poses,frames}=profilePoses(images.walk,walking,row),turns=transitionPoses(images.transitions,transitions,row);
  if(id==='lin'){
   const corrected=transitionPoses(images.linTransitions,linTransitions,0,1);
   // Keep the existing profile and quarter turn; replace only frontal poses.
   for(const pose of ['front','bend','lower'])turns[pose]=corrected[pose];
  }
  const [stand,...walk]=poses;
  guests[id]={stand,collect:stand,seat:turns.lower,walk,...turns};
  for(const canvas of new Set([stand,...walk,...Object.values(turns)]))setPixels(canvas.getContext('2d'),false,true);
  if(id==='chen'){
   colorChen(stand.getContext('2d'),'stand');
   walk.forEach((frame,i)=>colorChen(frame.getContext('2d'),'walk'+i));
   for(const [pose,frame] of Object.entries(turns))colorChen(frame.getContext('2d'),pose);
  }
  metrics[id]={poseSource:'whole-profile-v0111',sourceFacing:'right',transitionPoses:['quarter','front','bend','lower'],transitionHeadWidths:Object.fromEntries(['quarter','front','bend','lower'].map(k=>[k,renderedHead(guests[id][k])])),standingHeight:55,seatedHeight:guests[id].seat.height,walkingHeight:walk[0].height,headWidth:renderedHead(stand),seatedHeadWidth:renderedHead(guests[id].seat),walkingHeadWidths:walk.map(renderedHead),walkingHeadTops:walk.map(renderedTop),walkingHeadCenters:walk.map(c=>{const b=headBounds(c);return b[0]+b[2]/2;}),poseFrames:frames};
 });
 return {guests,metrics,seatFrames};
}
export function walkKey(v,t){return Math.floor(Math.max(0,t-v.phaseStart)*5)%4;}
