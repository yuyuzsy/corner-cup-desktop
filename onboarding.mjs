import {DECOR,PROJECTS} from './shop.mjs';
// Guidance reads real progress; it never grants money, purchases or recipes.
export function upgrade(s){
 const g=s.settings.onboarding;
 const keys=['brew','teach','collect','display','decorate'];
 const flags=value=>Object.fromEntries(keys.filter(k=>value?.[k]===true).map(k=>[k,true]));
 s.settings.onboarding={version:2,hidden:g?.hidden===true,finished:g?.finished===true||progress(s).complete,seen:flags(g?.seen),reminded:flags(g?.reminded),decorIntroSeen:g?.decorIntroSeen===true,goalReady:typeof g?.goalReady==='string'?g.goalReady:null};
 return s;
}
export function setGuidance(s,action,key){
 upgrade(s);
 if(action==='hide')s.settings.onboarding.hidden=true;
 else if(action==='show'){s.settings.onboarding.hidden=false;s.settings.onboarding.finished=progress(s).complete;s.settings.onboarding.seen={};s.settings.onboarding.reminded={};}
 else if(action==='finish'){s.settings.onboarding.finished=true;s.settings.onboarding.hidden=true;}
 else if(['seen','reminded'].includes(action)&&['brew','teach','collect','display','decorate'].includes(key))s.settings.onboarding[action][key]=true;
 else if(action==='decor-intro')s.settings.onboarding.decorIntroSeen=true;
 else if(action==='goal-ready'&&s.shop.goal)s.settings.onboarding.goalReady=s.shop.goal.kind+':'+s.shop.goal.id;
 else return {error:'找不到这项教学操作。'};
 return {ok:true};
}
export function lessons(s){
 const ids=new Set(s.recipes.map(r=>r.id)),employees=Object.values(s.employees);
 const learned=employees.some(e=>e.known.some(id=>ids.has(id)));
 const decorated=Object.values(s.shop.equipped).some(Boolean)||s.spent.decor>0||s.milestones.decorated===true;
 const teacher=Object.keys(s.employees).find(id=>s.employees[id].known.some(rid=>ids.has(rid)))||Object.keys(s.employees).find(id=>s.employees[id].training&&ids.has(s.employees[id].training.recipe))||'ajie';
 const practicing=employees.some(e=>e.training&&ids.has(e.training.recipe));
 return [
  {id:'brew',title:'留下一杯自己的招牌',speaker:'林阿姨',text:s.recipes.length?'你的做法已经写在黑板上。':'想喝冰的，奶别太多，先闻到咖啡香。你愿意帮我调一杯吗？',done:s.recipes.length>0,action:'brew',label:'为她调一杯',hint:'林阿姨想喝一杯轻奶冰咖',target:'machine'},
  {id:'teach',title:'把做法交给伙伴',speaker:teacher==='ajie'?'小羊':'小鱼',text:learned?'这杯我记住了，你不在时也会照着做。':practicing?'我还在练，另一位伙伴会照看客人。你先逛逛。':'让我对照你的配方练一会儿，以后奶量就更稳了。',done:learned,waiting:practicing||!s.recipes.length,action:'staff',label:practicing?'看看练习':'教给伙伴',hint:practicing?'伙伴在练习，你可以先忙别的':'把你的招牌教给一位伙伴',target:teacher},
  {id:'collect',title:'收下第一份心意',speaker:'小鱼',text:s.collection.firstCollected?'营业收入会自己到账，心意有空再收就好。':s.collection.jar>0?'吧台的小费罐有小费了，点一下收好吧。':'伙伴会自动出杯。客人留下小费时，吧台的小罐子会亮起来。',done:s.collection.firstCollected,waiting:!s.collection.jar&&!Object.keys(s.collection.pending).length,action:'collect',label:'看看心意',hint:s.collection.jar?'小费罐有小费了，收下客人的心意':'小店在自动营业，稍后回来收心意',target:'jar'},
  {id:'display',title:'给咖啡配一口点心',speaker:'小鱼',text:s.shop.unlocked.includes('display')?'点心柜摆好了，黑板能换小吃，伙伴也能练习做点心。':'攒够 ¥240 就能摆上点心柜，曲奇会跟着咖啡一起卖。',done:s.shop.unlocked.includes('display'),action:'unlock',label:'看看点心柜',hint:'给咖啡配一口点心 · ¥240',target:'#shop-button'},
  {id:'decorate',title:'换成喜欢的小店',speaker:'林阿姨',text:decorated?'窗边有了你的心思，下次还来这里坐坐。':'先在店里试一试窗帘、软垫或挂画。喜欢再买，熟客送的也能换上。',done:decorated,action:'decor',label:'试试装修',hint:'挑一件喜欢的装饰，先试摆看看',target:'#shop-button'}
 ];
}
export function progress(s){
 const steps=lessons(s),done=steps.filter(x=>x.done).length;
 // Waiting for a real sale/training never blocks exploration of later steps.
 const basic=steps.slice(0,3);
 const next=basic.some(x=>!x.done)?basic.find(x=>!x.done&&!x.waiting)||basic.find(x=>!x.done):steps.find(x=>!x.done)||null;
 return {steps,done,total:steps.length,next,complete:done===steps.length};
}
export function sceneLesson(s,camera='full'){
 const g=s.settings.onboarding||{},p=progress(s);if(g.hidden||g.finished||p.complete)return null;
 const step=p.next;if(!step||step.waiting)return null;
 if(step.id==='brew'){
  const lin=s.visitors.find(v=>v.guest==='lin'),stopped=lin&&['wait','brew','collect','seat'].includes(lin.phase);
  if(!stopped&&!g.seen?.brew)return null;
  return {...step,target:stopped&&camera==='full'?'guest-lin':'machine',icon:'cup',hint:'林阿姨：想喝轻奶冰咖'};
 }
 if(step.id==='teach')return {...step,icon:'book',hint:step.speaker+'：教我做这杯吧'};
 if(step.id==='collect'){
  const guest=Object.keys(s.collection.pending)[0];return {...step,target:s.collection.jar?'jar':guest?'gift-'+guest:null,icon:'spark',hint:s.collection.jar?'客人留了小费，点罐子收好':'客人留下心意，点包裹收好'};
 }
 if(step.id==='display')return s.cash>=PROJECTS.display.price?{...step,target:'build-display',icon:'cup',hint:'攒够点心柜了，点这里看看'}:null;
 const usable=s.shop.owned.find(id=>DECOR[id]),affordable=Object.entries(DECOR).some(([,d])=>!d.gift&&s.cash>=d.price);
 return usable||affordable?{...step,target:'decorate-window',icon:'brush',hint:usable?'有装饰可以换上，先试试看':'钱够添装饰了，先试试看'}:null;
}
