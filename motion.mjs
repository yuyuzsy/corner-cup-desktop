// The simulation and renderer share routes and travel durations.
export const SPEED=30;
export const DOOR=[336,192];
// Anchors in room pixels, shared by walking, seating, gifts and rendering.
export const DINING=[
 {id:'lin',chair:[80,154],feet:[80,168],table:[88,151],post:92,dish:[99,153],gift:[101,152],depth:175},
 {id:'chen',chair:[128,163],feet:[128,177],table:[141,157],dish:[153,160],gift:[154,160],depth:181}
];
export const SOFA={feet:[34,198],depth:185,side:[75,197],dish:[75,185]};
export const SEATS={lin:DINING[0].feet,chen:DINING[1].feet,yu:SOFA.feet};
// Waiting guests stay at the entrance; each counter has one reserved standing spot.
export const QUEUES={lin:[344,192],chen:[382,192],yu:[420,192]};
export const COUNTERS={ajie:[205,168],xiaoman:[256,168]};
export const MOVING_PHASES=['approach','walkSeat','leave'];
export const COUNTER_PHASES=['approach','brew','collect'];
// Cross the left table's depth at the aisle, then walk behind its rim.
const seatRoutes={lin:[[115,188],[115,173],SEATS.lin],chen:[[161,188],[161,183],[SEATS.chen[0],183],SEATS.chen],yu:[[92,188],[92,198],SEATS.yu]};
export function length(points){let n=0;for(let i=1;i<points.length;i++)n+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);return n;}
export function duration(points){return Math.max(1,Math.ceil(length(points)/SPEED));}
export function along(points,elapsed,total=duration(points),initialFlip=false){let distance=length(points)*Math.max(0,Math.min(1,elapsed/total)),flip=initialFlip;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b[0]-a[0],d=Math.hypot(dx,b[1]-a[1]);if(Math.abs(dx)>.001)flip=dx<0;if(distance<=d&&d>0){const f=distance/d;return {x:a[0]+dx*f,y:a[1]+(b[1]-a[1])*f,flip};}distance-=d;}const p=points.at(-1);return {x:p[0],y:p[1],flip};}
export function route(v,phase=v.phase){const queue=QUEUES[v.guest],bar=COUNTERS[v.employee]||queue,seat=SEATS[v.guest];
 if(phase==='enter')return[DOOR,queue];
 if(phase==='approach')return[queue,DOOR,[bar[0],192],bar];
 if(phase==='walkSeat')return[bar,[bar[0],192],...seatRoutes[v.guest]];
 if(phase==='leave')return v.takeaway?[bar,[bar[0],192],DOOR]:[...seatRoutes[v.guest]].reverse().concat([[310,192],DOOR]);
 return [phase==='seat'?seat:phase==='wait'?queue:bar];
}
export function position(v,t){const counterFacing=()=>along(route(v,'approach'),Infinity).flip;if(['enter','approach','walkSeat','leave'].includes(v.phase)){const points=route(v),fromCounter=v.phase==='walkSeat'||(v.phase==='leave'&&v.takeaway),p=along(points,Math.max(0,t-v.phaseStart),duration(points),fromCounter?counterFacing():false);return {...p,walk:true,seated:false};}const p=route(v)[0];return{x:p[0],y:p[1],walk:false,flip:['brew','collect'].includes(v.phase)?counterFacing():false,seated:v.phase==='seat'};}
export const giftSlots={lin:DINING[0].gift,chen:DINING[1].gift,yu:SOFA.dish};
