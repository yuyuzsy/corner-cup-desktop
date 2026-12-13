// Rewards are earned by service, never by polling or collection frequency.
export const GIFTS={
 sleeve:{name:'手织杯套',guest:'lin',color:'#d7954d',effect:'林阿姨的杯子穿上新衣'},
 flowers:{name:'窗边小花',guest:'lin',color:'#e4ad55',effect:'窗边多了一束花'},
 plant:{name:'小盆绿植',guest:'chen',color:'#709d81',effect:'书桌旁有了绿意'},
 bookmark:{name:'手作书签',guest:'chen',color:'#688ca3',effect:'程书安的书多了一页记号'},
 drawing:{name:'小店速写',guest:'yu',color:'#ca8190',effect:'余小雨的画挂上墙'},
 postcard:{name:'街角明信片',guest:'yu',color:'#a08db5',effect:'回礼板多了一张风景'},
 patchwork:{name:'拼布软垫',guest:'lin',color:'#b88791',effect:'获得拼布软垫，可在小店免费换上'},
 chime:{name:'纸风铃',guest:'chen',color:'#8da293',effect:'获得纸风铃，可在小店免费换上'},
 rainprint:{name:'雨天小画',guest:'yu',color:'#7194a1',effect:'获得雨天小画，可在小店免费换上'}
};
const kinds={lin:['sleeve','flowers','patchwork'],chen:['plant','bookmark','chime'],yu:['drawing','postcard','rainprint']};
const names={lin:'林阿姨',chen:'程书安',yu:'余小雨'};
export function upgrade(s){
 if(!s.collection)s.collection={version:1,startedAt:s.seconds,jar:0,bonusEarned:0,bonusClaimed:0,giftCashClaimed:0,saleCount:0,firstCollected:false,nextGiftAt:s.seconds+42,guest:Object.fromEntries(Object.keys(names).map(id=>[id,{points:0,given:0}])),pending:{},decor:[],album:[],practice:{},lastPickup:null,serial:0};
 return s;
}
export function sale(s,v){const c=s.collection;c.saleCount++;const base=c.saleCount===1||c.saleCount%5===0?(v.positive?8:5):0,extra=v.pairing?(v.takeaway?1:v.snackTrained?6:2):0,value=base+extra+(v.signature?3:0);if(value){c.jar+=value;c.bonusEarned+=value;c.lastTip={at:s.seconds,money:value,guest:v.guest,employee:v.employee};}}
export function visitFinished(s,v,r){
 const c=s.collection,g=c.guest[v.guest];if(!v.positive)return;
 const personal=r.custom&&!v.uneven&&v.actualMilk===({lin:1,chen:0,yu:3}[v.guest]);
 const taught=s.employees[v.employee]?.known.includes(r.id);
 g.points+=1+(personal?2:0)+(personal&&taught?1:0)+(v.pairing&&!v.takeaway?1:0);
 const first=c.serial===0&&v.guest==='lin';
 // Only compare active guests who are already ready. Expire priority after a
 // missed visit and never use lifetime counts (old saves can be very uneven).
 if(g.points>=5)g.readyVisit=s.seconds;
 if(s.seconds<c.nextGiftAt||(!first&&g.points<5))return;
 if(!first&&Object.values(c.guest).some(other=>
  other.points>=5&&s.seconds-other.readyVisit<=180&&
  (other.lastTurn??0)<(g.lastTurn??0)))return;
 g.lastTurn=c.serial+1;
 g.points=0;const kind=kinds[v.guest][Math.min(g.given,2)];g.given++;
 const item={serial:++c.serial,kind,guest:v.guest,at:s.seconds,recipe:r.id,recipeName:r.name,employee:v.employee,takeaway:!!v.takeaway,personal,taught:!!taught,money:12};
 let pending=c.pending[v.guest];if(!pending)pending=c.pending[v.guest]={guest:v.guest,kinds:[],count:0,money:0,firstAt:s.seconds,latest:item};
 if(!pending.kinds.includes(kind))pending.kinds.push(kind);pending.count++;pending.money+=item.money;pending.latest=item;
 c.album.unshift(item);c.album=c.album.slice(0,18);
 c.nextGiftAt=s.seconds+240;
 return item;
}
export function practiceFinished(s,id,r){s.collection.practice[id]={employee:id,recipe:r.id,name:r.name,milk:r.milk,amount:r.amount,at:s.seconds};}
export function collect(s,target){const c=s.collection;
 if(target==='jar'){
  if(c.jar<=0)return {error:'这里暂时没有新的心意。'};
  const money=c.jar;c.jar=0;c.bonusClaimed+=money;s.cash+=money;c.firstCollected=true;
  const pickup={kind:'jar',title:'谢谢照顾这家店',money,at:s.seconds};c.lastPickup=pickup;return {pickup};
 }
 if(target.startsWith('gift-')){
  const guest=target.slice(5),p=c.pending[guest];if(!p)return {error:'这份回礼已经收好了。'};
  const fresh=p.kinds.filter(k=>!c.decor.includes(k));c.decor.push(...fresh);s.cash+=p.money;c.giftCashClaimed+=p.money;delete c.pending[guest];c.firstCollected=true;
  const item=p.latest,kind=fresh[0]||p.kinds[0];
  const pickup={kind:'gift',gift:kind,fresh,count:p.count,guest,takeaway:!!item.takeaway,money:p.money,title:names[guest]+'的'+(p.count>1?p.count+'份心意':GIFTS[kind].name),effect:fresh.length?GIFTS[kind].effect:'心意收好，小店继续营业',story:item.personal?'喜欢这杯「'+item.recipeName+'」':guest==='lin'?'下次还来这里坐坐':guest==='chen'?'窗边很适合读书':'把今天的小店画下来',at:s.seconds};c.lastPickup=pickup;return {pickup};
 }
 if(target.startsWith('practice-')){
  const employee=target.slice(9),p=c.practice[employee];if(!p)return {error:'这杯已经尝过了。'};
  delete c.practice[employee];const pickup={kind:'practice',employee,milk:p.milk,snack:p.snack,title:p.snack?'这份小吃已经学会了':'这次更接近你的做法了',name:p.name,at:s.seconds};c.lastPickup=pickup;return {pickup};
 }
 return {error:'这里暂时没有可以收取的东西。'};
}
export function unclaimedTotal(s){return s.collection.jar+Object.values(s.collection.pending).reduce((sum,p)=>sum+p.money,0);}
