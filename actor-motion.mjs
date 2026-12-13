import {route,duration,length,position as logicalPosition} from './motion.mjs';

export const TURN_SECONDS=.64;
export const SIT_SECONDS=1.16;
export const RISE_SECONDS=1.16;
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const x=clamp(n);return x*x*(3-2*x);};
const side=flip=>flip?-1:1;

function turning(q,from,to){
 const stage=Math.min(4,Math.floor(clamp(q)*5));
 const pose=['profile','quarter','front','quarter','profile'][stage];
 return {pose,flip:stage<2?from:stage>2?to:false,handSide:side(from)+(side(to)-side(from))*ease(q)};
}
function sitting(q,flip){
 const n=clamp(q),pose=n<.12?'profile':n<.28?'quarter':n<.43?'front':n<.64?'bend':n<.84?'lower':'seated';
 return {pose,flip:['profile','quarter'].includes(pose)?flip:false,seated:pose==='seated',atChair:true,sitProgress:ease(n),handSide:0};
}

// Transitions are reconstructed from the visit and simulation time. No extra
// save fields, frame-history dependency, real timers, or business delays.
export function motionPlan(v){
 const points=route(v),total=duration(points),distance=length(points);
 const fromCounter=v.phase==='walkSeat'||v.phase==='leave'&&v.takeaway;
 const rise=v.phase==='leave'&&!v.takeaway;
 const firstDx=points.slice(1).map((b,i)=>b[0]-points[i][0]).find(dx=>Math.abs(dx)>.001);
 let facing=fromCounter?logicalPosition({...v,phase:'collect'},v.phaseStart).flip:rise?false:firstDx<0;
 const parts=[];
 if(rise)parts.push({kind:'rise',a:points[0],b:points[0],seconds:RISE_SECONDS,flip:false});
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],d=Math.hypot(dx,b[1]-a[1]);
  const next=Math.abs(dx)>.001?dx<0:facing;
  if(next!==facing)parts.push({kind:'turn',a,b:a,seconds:TURN_SECONDS,from:facing,to:next});
  if(d>0)parts.push({kind:'walk',a,b,distance:d,flip:next});
  facing=next;
 }
 const holds=parts.reduce((sum,p)=>sum+(p.seconds||0),0),travel=total-holds;
 let at=0,gait=0;
 for(const p of parts){p.start=at;p.seconds??=distance?p.distance/distance*travel:0;at+=p.seconds;p.end=at;if(p.kind==='walk'){p.gaitOffset=gait;gait+=p.seconds;}else gait=0;}
 return {parts,total};
}

export function presentation(v,t,{reduced=false}={}){
 const base=logicalPosition(v,t),age=Math.max(0,t-v.phaseStart);
 const normal={...base,pose:base.seated?'seated':base.walk?'walk':'profile',handSide:side(base.flip),gaitTime:age,atChair:base.seated};
 if(reduced)return normal;
 if(v.phase==='seat'){
  const incoming=logicalPosition({...v,phase:'walkSeat'},Infinity).flip;
  return {...normal,walk:false,...sitting(age/SIT_SECONDS,incoming)};
 }
 if(!base.walk)return normal;
 const {parts,total}=motionPlan(v),elapsed=Math.min(age,total);
 const p=parts.find(p=>elapsed<p.end)||parts.at(-1);
 if(!p)return normal;
 const q=clamp((elapsed-p.start)/p.seconds);
 const point={x:p.a[0]+(p.b[0]-p.a[0])*q,y:p.a[1]+(p.b[1]-p.a[1])*q};
 if(p.kind==='turn')return {...normal,...point,walk:false,seated:false,...turning(q,p.from,p.to)};
 if(p.kind==='rise')return {...normal,...point,walk:false,...sitting(1-q,false)};
 return {...normal,...point,pose:'walk',flip:p.flip,handSide:side(p.flip),gaitTime:p.gaitOffset+elapsed-p.start,atChair:false,seated:false};
}
