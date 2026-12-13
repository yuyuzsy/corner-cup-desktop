import {matchRecipe,nextRecipeId,consolidate,specials} from './recipe-book.mjs';
import {initStories,storyOrder,storyBook,storyGift} from './stories.mjs';
export {storyChoice,acknowledge} from './stories.mjs';
import * as C from './collection.mjs';
import * as S from './shop.mjs';
import * as O from './onboarding.mjs';
import {route,duration as travelTime,MOVING_PHASES,COUNTER_PHASES} from './motion.mjs';
export const SCHEMA=1;
export function collect(s,target){const result=C.collect(s,target);if(result.pickup?.kind==='gift'){S.upgrade(s);for(const [id,d] of Object.entries(S.DECOR))if(d.gift&&result.pickup.fresh.includes(d.gift)&&!s.shop.equipped[d.slot])s.shop.equipped[d.slot]=id;if(Object.values(s.shop.equipped).some(Boolean))s.milestones.decorated=true;}return result;}
import {calendarDay,daylight,newFocus,restoreFocus,settle} from './clock.mjs';
export const DAY_SECONDS=86400;
export const OFFLINE_CAP=7200;
export const CUSTOMERS={
 lin:{id:'lin',name:'林阿姨',role:'买完菜，顺路来坐坐',milk:1,color:'#bd8c53',hair:'#bab6a9',greeting:'今天也亮着灯呀。',wish:'冰的，奶别太多。我喜欢先喝到咖啡香。'},
 chen:{id:'chen',name:'程书安',role:'喜欢窗边安静的位置',milk:0,color:'#8295a1',hair:'#504c43',greeting:'我在窗边读几页书。',wish:'咖啡香清楚一点，就很好。'},
 yu:{id:'yu',name:'余小雨',role:'带着画本来喝奶咖',milk:3,color:'#a58ca2',hair:'#665042',greeting:'今天的光，刚好可以画下来。',wish:'我喜欢奶香浓一点，慢慢喝。'}
};
export const EMPLOYEES={ajie:{id:'ajie',name:'小羊',color:'#7e9a80'},xiaoman:{id:'xiaoman',name:'小鱼',color:'#c49675'}};
export const BASE_RECIPES={americano:{id:'americano',name:'经典美式',milk:0,amount:0,price:20,cost:5,custom:false},latte:{id:'latte',name:'日常拿铁',milk:2,amount:57,price:26,cost:8,custom:false}};
const clone=x=>JSON.parse(JSON.stringify(x));
function random(s){let x=s.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296;}
export function newStore(now=Date.now(),seed=20261210){return initStories(O.upgrade(S.upgrade(C.upgrade({schema:SCHEMA,rng:seed||1,seconds:0,fraction:0,lastWall:now,calendar:calendarDay(now),focus:newFocus(now),paused:false,cash:180,earned:0,spent:{recipes:0,training:0},served:0,todayServed:0,todayEarned:0,day:1,arrivalAt:7,arrivalIndex:0,visitSequence:0,visitors:[],recipes:[],activeRecipe:null,employees:{ajie:{orders:0,icedOrders:0,known:[],training:null},xiaoman:{orders:0,icedOrders:0,known:[],training:null}},customers:Object.fromEntries(Object.keys(CUSTOMERS).map(id=>[id,{visits:0,favorite:null,lastRecipe:null,positive:0}])),letters:[],notes:[{id:'welcome',at:0,day:1,kind:'hello',title:'小店已经亮灯了',text:'你忙你的。小羊和小鱼会照顾来店里的客人。',read:false}],noteSequence:1,lastReceipt:null,lastTasting:null,reports:[],milestones:{},away:null,settings:{pinned:true,muted:true,mode:'widget',bounds:null}}))));}
export function recipe(s,id){return BASE_RECIPES[id]||s.recipes.find(r=>r.id===id)||BASE_RECIPES.latte;}
export function activeRecipes(s){return [BASE_RECIPES.americano,BASE_RECIPES.latte,...(s.activeRecipe?[recipe(s,s.activeRecipe)]:[])];}
function baseTaste(amount){const level=amount<45?1:amount<70?2:3;return {level,spill:amount>94,name:level===1?'清晨冰咖':level===2?'柔和冰咖':'云朵奶咖',lin:level===1?'就是这个，咖啡香在前面，奶味轻轻跟上。':level===2?'顺口呢，不过我想让咖啡味再明显一点。':'奶香真浓。我还是更喜欢清爽一点的。',yu:level===3?'这杯像云朵一样，我想留着慢慢喝。':level===2?'很柔和，适合边画边喝。':'咖啡香很清楚，我会想再添一点奶。',cost:[8,10,12][level-1],price:[26,30,34][level-1]};}
function note(s,title,text,kind='daily',key=null){if(key&&s.milestones[key])return;if(key)s.milestones[key]=true;s.notes.unshift({id:'note-'+s.noteSequence++,at:s.seconds,day:s.day,title,text,kind,read:false});s.notes=s.notes.slice(0,30);}
function letter(s,id,title,text,action){if(!s.letters.some(x=>x.id===id))s.letters.push({id,title,text,action,done:false});}
export function tasting(amount,flavor='plain'){
 if(flavor==='filter')return {level:0,name:'窗边手冲',spill:false,price:29,cost:9,chen:'不加奶，慢慢喝，还有一点坚果香。',lin:'闻着好香，我那杯还是添一点奶吧。'};
 const t=baseTaste(amount),f=S.FLAVORS[flavor];
 if(!f||flavor==='plain')return t;
 const levels={
  orange:['橙皮的清香先出来，我喜欢。','有点像橙子牛奶，再清爽些就好。','再多挤两瓣橙子就好了。'],
  hazel:['深焙的焦香很足，回味有点苦。','烤得刚好，有坚果的甜香。','浅焙很柔，想尝尝再烘久一点的。'],
  mocha:['薄泡下的黑巧好浓，再打两圈吧。','泡沫很细，像丝绒一样。','厚厚的可可泡，配草莓正好。']
 };
 const other=flavor==='mocha'?['黑巧微苦，我喜欢这个。','泡沫再薄点，咖啡会更香。','厚泡盖住咖啡香了。']:flavor==='orange'?['三瓣好酸，我想试试一瓣。','橙香和咖啡刚好各一半。','一瓣橙香，像奶油水果糖。']:['焦香有点重，早点停火试试？','榛子有股甜香，配茶卷吧。','浅焙很温柔，我喜欢。'];
 return {...t,[f.guest==='lin'?'yu':'lin']:other[t.level-1],name:specials[flavor][t.level-1],cost:t.cost+f.cost,price:t.price+f.price,
  [f.guest]:levels[flavor][t.level-1]};
}
export function precision(s,id,recipeId){const sk=s.employees[id],r=recipe(s,recipeId);
 if(!r.custom)return .98;
 const general=Math.min(.07,sk.icedOrders*.002);
 const practice=Math.min(.06,(sk.recipeCups?.[recipeId]||0)*.006);
 return Math.min(.97,.72+general+practice+(sk.known.includes(recipeId)?.16:0));
}
function chooseRecipe(s,guest){const c=CUSTOMERS[guest],memory=s.customers[guest];return activeRecipes(s).map(r=>({r,score:100-Math.abs(r.milk-c.milk)*30+(r.id===memory.favorite?10:0)+(r.custom?5:0)+(S.FLAVORS[r.flavor]?.guest===guest&&Math.abs(r.milk-c.milk)<=1?36:0)})).sort((a,b)=>b.score-a.score)[0].r;}
function spawn(s){if(s.visitors.length>=3){s.arrivalAt=s.seconds+5;return;}const ids=['lin','chen','yu'];let id;for(let i=0;i<3;i++){const candidate=ids[s.arrivalIndex++%3];if(!s.visitors.some(v=>v.guest===candidate)){id=candidate;break;}}if(!id){s.arrivalAt=s.seconds+5;return;}const r=chooseRecipe(s,id),takeaway=s.shop.service==='takeaway'&&id!=='lin';s.visitors.push({key:'visit-'+(++s.visitSequence),guest:id,recipe:r.id,snack:s.shop.snack,takeaway,phase:'enter',phaseStart:s.seconds,employee:null,actualMilk:null,positive:false,returning:s.customers[id].visits>0});s.arrivalAt=s.seconds+(s.shop.service==='takeaway'?32:36)+Math.floor(random(s)*15);
 if(id==='lin'&&s.linSample){
  const sample=recipe(s,s.linSample);delete s.linSample;
  const v=s.visitors.at(-1);v.sampleRecipe=sample.id;rememberTaste(s,sample);
  note(s,'林阿姨尝了「'+sample.name+'」',tasting(sample.amount,sample.flavor).lin,'memory');
 }
 if(id==='lin'&&!s.activeRecipe){letter(s,'lin-first','林阿姨的小心愿',CUSTOMERS.lin.wish,'brew');note(s,'林阿姨来过了','她想尝尝奶味轻一点的冰咖。有空时，可以为她调一杯。','letter','lin-wish');}
}
// A tasting uses the ingredients already charged at recipe creation. Only finishCup bills an order.
function shareFirstCup(s,r){
 if(!s.letters.some(l=>l.id==='lin-first'&&!l.done)||s.linSample)return null;
 const v=s.visitors.find(v=>v.guest==='lin'&&v.phase!=='leave');
 if(!v){s.linSample=r.id;return 'reserved';}
 if(['enter','wait','approach','brew'].includes(v.phase)&&!v.ownerCup){
  v.recipe=r.id;v.ownerCup=true;
 }else v.sampleRecipe=r.id;
 rememberTaste(s,r);
 return v.sampleRecipe?'sample':'order';
}
function rememberTaste(s,r){
 s.customers.lin.lastTasted=r.id;
 if(r.milk===1){
  s.customers.lin.favorite=r.id;
  const wish=s.letters.find(l=>l.id==='lin-first');if(wish)wish.done=true;
 }
}
function finishCup(s,v){const r=recipe(s,v.recipe),c=CUSTOMERS[v.guest],sk=s.employees[v.employee];let milk=r.milk;v.uneven=r.custom&&!v.ownerCup&&random(s)>precision(s,v.employee,r.id);if(v.uneven&&r.flavor!=='filter')milk=Math.max(1,Math.min(3,milk+(milk===3?-1:1)));v.actualMilk=milk;v.positive=Math.abs(milk-c.milk)<=1;if(!v.ownerCup){
  sk.orders++;
  if(r.custom){sk.icedOrders++;sk.recipeCups??={};sk.recipeCups[r.id]=(sk.recipeCups[r.id]||0)+1;}
 }const food=S.SNACKS[v.snack],snackMargin=food?food.price-food.cost:0;v.pairing=!!food&&S.snackPair(v.snack,milk,v.takeaway)&&v.positive;v.signature=v.pairing&&S.signaturePair(r,v.snack,milk,v.takeaway);if(food){sk.snackOrders++;s.shop.snackSold++;s.shop.snackEarned+=snackMargin;if(v.pairing)s.shop.comboServed++;}const margin=r.price-r.cost-(v.uneven?1:0)+snackMargin;s.cash+=margin;s.earned+=margin;s.todayEarned+=margin;s.served++;s.todayServed++;const memory=s.customers[v.guest];memory.visits++;memory.lastRecipe=r.id;if(v.positive){memory.positive++;if(milk===c.milk)memory.favorite=r.id;}
 C.sale(s,v);storyOrder(s,v,r);
 if(v.signature)note(s,c.name+'喜欢这份搭配','「'+r.name+'」配'+food.name+'，小费罐里多了 ¥3。','memory','signature-'+r.flavor+'-'+v.snack);
 s.lastReceipt={at:s.seconds,guest:v.guest,employee:v.employee,recipe:r.id,name:r.name,snack:v.snack,pairing:v.pairing,signature:v.signature,takeaway:v.takeaway,actualMilk:milk,standard:r.milk,margin,positive:v.positive};
 if(v.uneven){note(s,EMPLOYEES[v.employee].name+'还在找手感','「'+r.name+(r.flavor==='filter'?'」注水有些快，伙伴记下了时间。':'」这杯奶量有一点偏差，伙伴在配方旁做了记号。'),'practice','drift-'+v.employee+'-'+r.id);letter(s,'teach-'+r.id,'把这杯教给伙伴','让伙伴对照「'+r.name+'」练一会儿，以后的出品会更稳定。','staff');}
 if(r.custom&&v.positive&&!v.uneven){note(s,c.name+(v.returning?'又点了':'尝到了')+'「'+r.name+'」',(v.ownerCup?'你亲手调的第一杯。':EMPLOYEES[v.employee].name+'出品。')+(milk===c.milk?'客人记住了这份口味。':'客人端着杯子，在窗边坐了一会儿。'),'memory','memory-'+v.guest+'-'+r.id);if(v.guest==='lin'&&milk===1){const l=s.letters.find(l=>l.id==='lin-first');if(l)l.done=true;}}
 if(s.served===10)note(s,'窗边多了一点生气','小鱼把一枝花插进了空瓶。小店已经送出了十杯咖啡。','growth','flowers');
}
function rollover(s,now){
 const day=calendarDay(now);
 if(day<=s.calendar)return;
 s.reports.unshift({day:s.day,cups:s.todayServed,earned:s.todayEarned});
 s.reports=s.reports.slice(0,7);s.day+=day-s.calendar;s.calendar=day;
 s.todayServed=0;s.todayEarned=0;
 note(s,'又是小店的新一天','杯子洗好了，窗边的位置也整理好了。熟悉的客人还会来。','day');
}
function finishVisit(s,v){
 const item=C.visitFinished(s,v,recipe(s,v.recipe));
 if(item)storyGift(s,item,C.GIFTS[item.kind].name);
 storyBook(s,v);
}
function tick(s){s.seconds++;
 for(const [id,sk] of Object.entries(s.employees)){const busy=s.visitors.some(v=>v.employee===id&&COUNTER_PHASES.includes(v.phase));if(sk.training&&!busy){sk.training.remaining--;if(sk.training.remaining<=0){if(sk.training.kind==='snack'){const food=S.SNACKS[sk.training.snack];if(!sk.knownSnacks.includes(food.id))sk.knownSnacks.push(food.id);note(s,EMPLOYEES[id].name+'学会了'+food.name,'备餐更利落了，搭得合口味时客人会多留一点小费。','trained');s.collection.practice[id]={employee:id,kind:'snack',snack:food.id,name:food.name,at:s.seconds};}else{const rid=sk.training.recipe;if(!sk.known.includes(rid))sk.known.push(rid);note(s,EMPLOYEES[id].name+'记住了这杯的做法','「'+recipe(s,rid).name+'」练得更稳了。伙伴会继续在营业里熟悉这份配方。','trained');C.practiceFinished(s,id,recipe(s,rid));const l=s.letters.find(l=>l.id==='teach-'+rid);if(l)l.done=true;}sk.training=null;}}}
 const transition=(v,phase)=>{v.phase=phase;v.phaseStart=s.seconds;};
 const aisleBusy=()=>s.visitors.some(v=>MOVING_PHASES.includes(v.phase));
 for(const v of s.visitors){const age=s.seconds-v.phaseStart;if(v.phase==='enter'&&age>=travelTime(route(v))){transition(v,'wait');}else if(v.phase==='approach'&&age>=travelTime(route(v))){transition(v,'brew');}else if(v.phase==='brew'&&age>=v.duration){finishCup(s,v);transition(v,'collect');}else if(v.phase==='collect'&&age>=6&&!aisleBusy()){if(v.takeaway){finishVisit(s,v);transition(v,'leave');}else transition(v,'walkSeat');}else if(v.phase==='walkSeat'&&age>=travelTime(route(v))){transition(v,'seat');}else if(v.phase==='seat'&&age>=(v.snack?30:19)&&!aisleBusy()){finishVisit(s,v);transition(v,'leave');}}
 s.visitors=s.visitors.filter(v=>!(v.phase==='leave'&&s.seconds-v.phaseStart>=travelTime(route(v))));
 for(const v of s.visitors.filter(v=>v.phase==='wait')){if(aisleBusy())break;const available=Object.keys(s.employees).filter(id=>!s.employees[id].training&&!s.visitors.some(o=>o.employee===id&&COUNTER_PHASES.includes(o.phase)));if(!available.length)break;available.sort((a,b)=>((s.employees[b].knownSnacks.includes(v.snack)?0.1:0)+precision(s,b,v.recipe))-((s.employees[a].knownSnacks.includes(v.snack)?0.1:0)+precision(s,a,v.recipe))||(s.employees[a].orders-s.employees[b].orders));v.employee=available[0];v.snackTrained=s.employees[v.employee].knownSnacks.includes(v.snack);v.duration=(recipe(s,v.recipe).custom?13:10)+S.prepSeconds(s,v.employee,v.snack);transition(v,'approach');}
 if(s.seconds>=s.arrivalAt)spawn(s);
}
function elapse(s,now){
 const start=s.lastWall;
 if(!s.paused&&now>start){
  const sum=Math.min((now-start)/1000,OFFLINE_CAP)+s.fraction,n=Math.floor(sum);
  const boundary=new Date(start);boundary.setHours(24,0,0,0);
  const cut=Math.ceil((boundary.getTime()-start)/1000-s.fraction);
  s.fraction=sum-n;
  for(let i=1;i<=n;i++){
   if(i===cut)rollover(s,boundary.getTime());
   tick(s);
  }
 }
 s.lastWall=now;rollover(s,now);settle(s.focus,now);
 return s;
}
export function advance(s,seconds){
 if(!Number.isFinite(seconds)||seconds<=0||s.paused)return s;
 return elapse(s,s.lastWall+seconds*1000);
}
export function advanceWall(s,now=Date.now(),summary=false){
 const elapsed=Math.max(0,(now-s.lastWall)/1000),before=s.served,money=s.earned;
 elapse(s,now);if(summary&&elapsed>=30&&!s.paused){s.away={elapsed:Math.round(elapsed),counted:Math.min(OFFLINE_CAP,Math.floor(elapsed)),cups:s.served-before,earned:s.earned-money};note(s,'你不在的时候，小店也好好的','伙伴送出了 '+s.away.cups+' 杯，留下 ¥'+s.away.earned+'。有趣的小事都记在这里。','away');}return s;}
export function createRecipe(s,amount,name,flavor='plain'){if(!Object.hasOwn(S.FLAVORS,flavor))return {error:'没有这种风味。'};if(!Number.isFinite(amount)||amount<15||amount>100)return {error:'先给杯子添一点牛奶吧。'};const t=tasting(amount,flavor);if(t.spill)return {error:'杯子有点满了，少倒一点再尝尝。'};const same=matchRecipe(s,flavor,t.level);if(same){s.activeRecipe=same.id;return {recipe:same,tasting:t,reused:true};}if(s.recipes.length>=48)return {error:'这本配方簿已经记满了，先让伙伴熟悉已有的味道吧。'};if(s.cash<t.cost)return {error:'材料钱还差一点，伙伴再卖几杯就够啦。'};const title=String(name||t.name).replace(/[\u0000-\u001f]/g,'').trim().slice(0,14)||t.name;const r={id:nextRecipeId(s),name:title,flavor,milk:t.level,amount,price:t.price,cost:t.cost,custom:true,created:s.seconds};s.recipes.push(r);s.activeRecipe=r.id;s.cash-=t.cost;s.spent.recipes+=t.cost;s.lastTasting={...t,recipe:r.id};note(s,'黑板上有了「'+title+'」','这份做法已经交到吧台。下一位合口味的客人，会尝到它。','recipe');letter(s,'teach-'+r.id,'把「'+title+'」教给伙伴','一起练 90 秒，之后伙伴就更容易做出你确认的比例。','staff');const handoff=flavor!=='filter'&&(s.recipes.length===1||r.milk===1)?shareFirstCup(s,r):null;return {recipe:r,tasting:t,handoff};}
export function train(s,id,target='drink'){const sk=s.employees[id];if(!sk)return {error:'这位伙伴还没加入小店。'};if(sk.training)return {error:'伙伴还在练习，等他练完就好。'};if(target!=='drink'){const food=S.SNACKS[target];if(!food||!S.availableSnacks(s).includes(target))return {error:'先解锁这款小吃。'};if(sk.knownSnacks.includes(target))return {error:'这款小吃已经学会了。'};if(s.cash<food.trainingCost)return {error:'练习材料钱还差一点。'};s.cash-=food.trainingCost;s.spent.snackTraining+=food.trainingCost;sk.training={kind:'snack',snack:target,total:90,remaining:90};note(s,EMPLOYEES[id].name+'在练'+food.name,'另一位继续照顾客人，有空再回来尝一口。','practice');return {ok:true};}if(!s.activeRecipe)return {error:'先留下一份自己的配方，再和伙伴一起练。'};if(sk.known.includes(s.activeRecipe))return {error:'这份配方已经一起练过了，继续出杯就会越来越熟。'};if(s.cash<12)return {error:'练习材料还差一点，伙伴再卖几杯就够啦。'};s.cash-=12;s.spent.training+=12;sk.training={recipe:s.activeRecipe,remaining:90,total:90};note(s,EMPLOYEES[id].name+'开始练习你的配方','准备好材料后，伙伴会自己继续练；你可以先忙别的。','practice');return {ok:true};}
export function purchase(s,id,kind='project'){const result=kind==='decor'?S.buyDecor(s,id):S.buyProject(s,id);if(!result.error)S.clearBoughtGoal(s);if(!result.error)note(s,result.purchase.name+'已经准备好',kind==='decor'?'已经换上。拥有的款式随时可以免费切换。':'到黑板看看今日搭配，伙伴会接着照看小店。','shop');return result;}
export function equipDecor(s,slot,id){const result=S.equip(s,slot,id);if(!result.error&&id)s.milestones.decorated=true;return result;}
export const selectSnack=S.setSnack;
export const selectService=S.setService;
export function activateRecipe(s,id){if(!s.recipes.some(r=>r.id===id))return {error:'这份配方还没有记下来。'};s.activeRecipe=id;return {ok:true};}
export function phase(s){return daylight(s.lastWall)}
export {focusCommand} from './clock.mjs';
function upgradeClock(s){
 s.focus=restoreFocus(s.focus,s.lastWall);
 if(!Number.isInteger(s.calendar))s.calendar=calendarDay(s.lastWall);
 for(const n of [...s.notes,...s.letters]){
  if(Number.isFinite(n.at)&&!Number.isInteger(n.day))n.day=Math.floor(n.at/720)+1;
  // Only game-authored speaker prefixes change. Preserve names players gave their drinks.
  if(typeof n.title==='string')n.title=n.title.replace(/^阿杰(?=还在找手感|学会了|记住了|在练|开始练习)/,'小羊').replace(/^小满(?=还在找手感|学会了|记住了|在练|开始练习)/,'小鱼');
  if(typeof n.text==='string')n.text=n.text.replace('你忙你的。阿杰和小满会照顾','你忙你的。小羊和小鱼会照顾').replace(/^阿杰出品。/,'小羊出品。').replace(/^小满出品。/,'小鱼出品。').replace(/^小满把一枝花/,'小鱼把一枝花');
 }
 return s;
}
export function stageLabel(s,id){const sk=s.employees[id];if(sk.training)return sk.training.kind==='snack'?'练习小吃中':'练习咖啡中';if(!s.activeRecipe&&s.shop.snack&&sk.knownSnacks.includes(s.shop.snack))return '会做'+S.SNACKS[s.shop.snack].name;if(!s.activeRecipe)return '照顾日常订单';const p=precision(s,id,s.activeRecipe);return p>=.95?'做得很稳':sk.known.includes(s.activeRecipe)?'记住你的做法':'照着配方找手感';}
export function validateSave(value){const bad=()=>{throw Error('存档格式不完整');};if(!value||value.schema!==SCHEMA)bad();for(const key of ['cash','seconds','lastWall','earned','served','todayServed','todayEarned','day','rng','fraction','arrivalAt','arrivalIndex','visitSequence','noteSequence'])if(!Number.isFinite(value[key])||value[key]<0)bad();for(const key of ['recipes','visitors','notes','letters','reports'])if(!Array.isArray(value[key]))bad();if(!value.spent||!Number.isFinite(value.spent.recipes)||!Number.isFinite(value.spent.training)||!value.milestones)bad();for(const id of Object.keys(EMPLOYEES)){const e=value.employees?.[id];if(!e||!Array.isArray(e.known)||!Number.isFinite(e.orders)||!Number.isFinite(e.icedOrders))bad();if(e.training&&(!Number.isFinite(e.training.remaining)||!Number.isFinite(e.training.total)))bad();}for(const id of Object.keys(CUSTOMERS))if(!Number.isFinite(value.customers?.[id]?.visits))bad();for(const r of value.recipes)if((r.flavor!==undefined&&!Object.hasOwn(S.FLAVORS,r.flavor))||!r.id||typeof r.name!=='string'||(r.flavor==='filter'?r.milk!==0:![1,2,3].includes(r.milk))||!Number.isFinite(r.price)||!Number.isFinite(r.cost))bad();const s=clone(value);s.settings={pinned:true,muted:true,mode:'widget',bounds:null,...s.settings};const b=s.settings.bounds;if(b&&!['x','y','width','height'].every(k=>Number.isFinite(b[k])))s.settings.bounds=null;return initStories(upgradeClock(O.upgrade(consolidate(S.upgrade(C.upgrade(s))))));}

export const guideAction=O.setGuidance;
export const setSavingGoal=S.setGoal;
