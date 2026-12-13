// The art study used a 12 second loop. Production is driven by actual order
// time. Hold the finished cup during hand-off and never advance the simulation.
export function workPose(s,name,t,reduced=false){
 const v=s.visitors.find(o=>o.employee===name&&['approach','brew','collect'].includes(o.phase));
 const training=s.employees[name].training;
 if(v?.phase==='brew'){
  const progress=Math.min(1,Math.max(0,(t-v.phaseStart)/Math.max(1,v.duration)));
  return {active:true,u:reduced?1:progress*10,stage:'brew'};
 }
 if(v?.phase==='collect')return {active:true,u:10,stage:'collect'};
 if(training&&!v){
  const elapsed=training.total-training.remaining+Math.max(0,Math.min(1,t-s.seconds));
  return {active:training.kind!=='snack',u:reduced?1:elapsed%12,stage:'training'};
 }
 return {active:false,u:0,stage:v?'approach':'idle'};
}

