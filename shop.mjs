// Purchases grant permanent access. Cosmetic choices never change service or income.
export const SNACKS={
 cookie:{id:'cookie',short:'曲奇',name:'黄油曲奇',price:8,cost:3,prep:6,trainedPrep:3,trainingCost:45,description:'配美式或轻奶冰咖，适合坐一会儿。'},
 sandwich:{id:'sandwich',short:'三明治',name:'烤芝士三明治',price:15,cost:7,prep:10,trainedPrep:5,trainingCost:70,description:'外带时装成纸袋，适合顺路吃一口。'},
 croissant:{id:'croissant',short:'可颂',name:'海盐可颂',price:12,cost:6,prep:7,trainedPrep:3,trainingCost:55,description:'轻奶或美式都合适，配香橙更清爽。'},
 cake:{id:'cake',short:'莓糕',name:'草莓奶油蛋糕',price:19,cost:10,prep:15,trainedPrep:7,trainingCost:95,description:'坐下来配一杯偏奶的咖啡，摩卡尤其合拍。'},
 roll:{id:'roll',short:'茶卷',name:'抹茶卷',price:16,cost:8,prep:11,trainedPrep:5,trainingCost:80,description:'配奶量适中的咖啡，榛果香最衬茶味。'}
};
export const FLAVORS={
 plain:{label:'原味',price:0,cost:0},
 orange:{label:'香橙',name:'橙香冰咖',price:3,cost:3,pair:'croissant',hint:'轻奶留住橙香，配可颂。',guest:'lin'},
 hazel:{label:'榛果',name:'榛果拿铁',price:4,cost:4,pair:'roll',hint:'奶量适中，配抹茶卷。',guest:'lin'},
 mocha:{label:'摩卡',name:'可可摩卡',price:5,cost:5,pair:'cake',hint:'奶香浓一点，配草莓蛋糕。',guest:'yu'},
 filter:{label:'手冲',price:0,cost:0,pair:'croissant',guest:'chen',hint:'程书安偏爱无奶手冲。'}
};
export const PROJECTS={
 display:{name:'玻璃点心柜',price:240,art:'display',description:'摆上柜子，解锁曲奇和小吃搭配。',needs:[]},
 sandwich:{name:'三明治食谱',price:480,art:'sandwich',description:'解锁第二款小吃；可与曲奇免费换着卖。',needs:['display']},
 takeaway:{name:'外带取餐架',price:880,art:'takeaway',description:'解锁顺路外带服务，客人可以打包带走。',needs:[]},
 prep:{name:'小吃备餐台',price:1400,art:'prep',description:'备好材料，每份小吃少花 2 秒。',needs:['display']},
 croissant:{name:'海盐可颂食谱',price:580,art:'croissant',needs:['display'],description:'烤得酥脆，配轻奶橙香冰咖。'},
 roll:{name:'抹茶卷食谱',price:760,art:'roll',needs:['display'],description:'抹茶裹着奶油，搭一杯榛果拿铁。'},
 cake:{name:'草莓蛋糕食谱',price:980,art:'cake',needs:['display'],description:'窗边慢坐的甜点，配奶香摩卡。'}
};
export const DECOR={
 style_mint:{name:'薄荷花房',slot:'style',price:2200,art:'style_mint',detail:'藤编椅、浅橡木地板与花草架'},
 style_berry:{name:'樱桃奶油',slot:'style',price:2600,art:'style_berry',detail:'樱桃软座、花边桌与奶油格砖'},
 style_night:{name:'星月书屋',slot:'style',price:3200,art:'style_night',detail:'绒面椅、星纹木地板与藏书架'},
 curtain_gold:{name:'暖阳窗帘',slot:'window',price:360,art:'curtain_gold',color:'#dfa85e'},
 curtain_green:{name:'薄荷窗帘',slot:'window',price:420,art:'curtain_green',color:'#759e88'},
 cushion_caramel:{name:'焦糖软垫',slot:'seat',price:320,art:'cushion_caramel',color:'#d69155'},
 cushion_moss:{name:'苔绿软垫',slot:'seat',price:380,art:'cushion_moss',color:'#72906b'},
 poster_coffee:{name:'咖啡海报',slot:'wall',price:460,art:'poster_coffee',color:'#bd8050'},
 poster_sunset:{name:'落日挂画',slot:'wall',price:520,art:'poster_sunset',color:'#d59c65'},
 rug_pine:{name:'松林织毯',slot:'rug',price:1280,art:'rug_pine'},
 rug_berry:{name:'莓果花毯',slot:'rug',price:1380,art:'rug_berry'},
 rug_night:{name:'月夜星毯',slot:'rug',price:1680,art:'rug_night'},
 garland_fair:{name:'秋日彩旗',slot:'garland',price:680,art:'garland_fair'},
 garland_star:{name:'星糖串灯',slot:'garland',price:960,art:'garland_star'},
 reading:{name:'窗下阅读角',slot:'nook',price:6800,art:'bookmark',detail:'摆上书架，选一本书给程书安。'},
 gift_cushion:{name:'林阿姨的拼布垫',slot:'seat',gift:'patchwork',art:'patchwork',color:'#b88791'},
 gift_window:{name:'程书安的纸风铃',slot:'window',gift:'chime',art:'chime',color:'#8da293'},
 gift_wall:{name:'余小雨的雨天画',slot:'wall',gift:'rainprint',art:'rainprint',color:'#7194a1'}
};
export const SLOT_NAMES={window:'窗边',seat:'软垫',wall:'墙面',rug:'地毯',garland:'窗挂',style:'风格',nook:'阅读角'};
// The original six slots remain independent. Mixed finishes reference purchased
// themes, never replace unlocks, and survive a save made before parts existed.
export const PARTS={wallPaint:'墙面吊灯',floor:'地板',bar:'吧台',shelf:'陈列架',board:'黑板',art:'装饰画',machine:'咖啡机',windowFrame:'窗帘',sill:'窗台',pot:'盆栽',vase:'窗边花瓶',ornament:'窗饰',chairs:'餐椅',tables:'圆桌',stool:'吧凳',sofa:'沙发',side:'边桌',mat:'地毯',display:'点心柜',cakes:'甜品陈列',prep:'备餐台',rack:'外带架',aprons:'围裙'};
export const STYLES=['style_mint','style_berry','style_night'];
export function finishFor(shop,key){
 const chosen=shop.parts?.[key];
 if(chosen)return chosen;
 if(shop.equipped.style)return shop.equipped.style;
 return ['sofa','machine','vase','prep','aprons'].includes(key)?'style_berry':['shelf','rack','side'].includes(key)?'style_night':'style_mint';
}
export function equipPart(s,key,style){
 if(!Object.hasOwn(PARTS,key))return {error:'找不到这个位置。'};
 if(style!==null&&(!STYLES.includes(style)||!s.shop.owned.includes(style)))return {error:'尚未拥有这个风格。'};
 if(style===null){if(s.shop.parts)delete s.shop.parts[key]}
 else (s.shop.parts??={})[key]=style;
 return {ok:true};
}
export function upgrade(s){
 if(s.shop){const q=s.shop;if(q.version!==1||!Array.isArray(q.unlocked)||!q.unlocked.every(id=>Object.hasOwn(PROJECTS,id))||!Array.isArray(q.owned)||!q.owned.every(id=>Object.hasOwn(DECOR,id))||!['stay','takeaway'].includes(q.service)||!q.equipped||!Array.isArray(q.purchases)||!['snackSold','snackEarned','comboServed'].every(k=>Number.isFinite(q[k])&&q[k]>=0))throw Error('小店建设存档不完整');q.equipped.nook??=null;q.equipped.style??=null;q.equipped.rug??=null;q.equipped.garland??=null;if(q.snack!==null&&(!Object.hasOwn(SNACKS,q.snack)||!q.unlocked.includes('display')||(q.snack!=='cookie'&&!q.unlocked.includes(q.snack))))throw Error('小吃解锁记录不完整');if(q.service==='takeaway'&&!q.unlocked.includes('takeaway'))throw Error('外带设施记录不完整');for(const slot of Object.keys(SLOT_NAMES)){const id=q.equipped[slot];if(id!==null&&(!q.owned.includes(id)||DECOR[id]?.slot!==slot))throw Error('装修位置记录不完整');}}
 s.shop??={version:1,unlocked:[],snack:null,service:'stay',owned:[],equipped:{window:null,seat:null,wall:null,rug:null,garland:null,style:null,nook:null},purchases:[],snackSold:0,snackEarned:0,comboServed:0};
 if(s.shop.parts!==undefined){
  const q=s.shop;
  if(!q.parts||Array.isArray(q.parts)||typeof q.parts!=='object'||Object.entries(q.parts).some(([k,id])=>!Object.hasOwn(PARTS,k)||!STYLES.includes(id)||!q.owned.includes(id)))throw Error('混搭记录不完整');
 }
 const goal=s.shop.goal;
 if(!goal||!goalItem(goal)||owns(s,goal))s.shop.goal=null;
 s.spent.projects??=0;s.spent.decor??=0;s.spent.snackTraining??=0;
 for(const e of Object.values(s.employees)){e.knownSnacks??=[];e.snackOrders??=0;}
 for(const [id,d] of Object.entries(DECOR))if(d.gift&&s.collection.decor.includes(d.gift)&&!s.shop.owned.includes(id))s.shop.owned.push(id);
 return s;
}
export function has(s,id){return !!s.shop?.unlocked.includes(id);}
export function availableSnacks(s){return has(s,'display')?Object.keys(SNACKS).filter(k=>k==='cookie'||has(s,k)):[];}
export function requirement(s,id){const p=PROJECTS[id];if(!p)return '找不到这个项目。';const missing=p.needs.filter(k=>!has(s,k));return missing.length?'先解锁'+missing.map(k=>PROJECTS[k].name).join('、'):null;}
export function buyProject(s,id){const p=PROJECTS[id];if(!p)return {error:'找不到这个项目。'};if(has(s,id))return {error:'已经解锁，不需要再付钱。'};const error=requirement(s,id);if(error)return {error};if(s.cash<p.price)return {error:'还差 ¥'+(p.price-s.cash)+'，伙伴会继续营业。'};
 s.cash-=p.price;s.spent.projects+=p.price;s.shop.unlocked.push(id);s.shop.purchases.push({id,cost:p.price,at:s.seconds});
 if(id==='display')s.shop.snack='cookie';if(Object.hasOwn(SNACKS,id))s.shop.snack=id;if(id==='takeaway')s.shop.service='takeaway';
 clearBoughtGoal(s);
 return {ok:true,purchase:{id,name:p.name,kind:'project'}};
}
export function buyDecor(s,id){const d=DECOR[id];if(!d||d.gift)return {error:'这件装饰由熟客赠送。'};if(s.shop.owned.includes(id))return {error:'已经拥有，可以免费换上。'};if(s.cash<d.price)return {error:'还差 ¥'+(d.price-s.cash)+'，先让小店慢慢攒。'};s.cash-=d.price;s.spent.decor+=d.price;s.shop.owned.push(id);s.shop.equipped[d.slot]=id;s.shop.purchases.push({id,cost:d.price,at:s.seconds});return {ok:true,purchase:{id,name:d.name,kind:'decor'}};}
export function equip(s,slot,id){if(typeof slot==="string"&&slot.startsWith("part:"))return equipPart(s,slot.slice(5),id);if(!Object.hasOwn(SLOT_NAMES,slot))return {error:'找不到这个装修位置。'};if(id!==null&&(!s.shop.owned.includes(id)||DECOR[id]?.slot!==slot))return {error:'还没有这件装饰。'};s.shop.equipped[slot]=id;return {ok:true};}
export function setSnack(s,id){if(id!==null&&!availableSnacks(s).includes(id))return {error:'先解锁这款小吃。'};s.shop.snack=id;return {ok:true};}
export function setService(s,value){if(!['stay','takeaway'].includes(value))return {error:'找不到这种服务。'};if(value==='takeaway'&&!has(s,'takeaway'))return {error:'先解锁外带取餐架。'};s.shop.service=value;return {ok:true};}
export function prepSeconds(s,employee,snack){const d=SNACKS[snack];if(!d)return 0;return Math.max(1,(s.employees[employee].knownSnacks.includes(snack)?d.trainedPrep:d.prep)-(has(s,'prep')?2:0));}
export function snackPair(snack,milk,takeaway){
 switch(snack){
  case 'cookie':return milk<=1&&!takeaway;
  case 'sandwich':return takeaway;
  case 'croissant':return milk<=1;
  case 'cake':return milk>=2&&!takeaway;
  case 'roll':return milk===2;
  default:return false;
 }
}
export function signaturePair(r,snack,milk,takeaway){
 return !!snack&&FLAVORS[r.flavor]?.pair===snack&&snackPair(snack,milk,takeaway);
}
export function nextProject(s){return Object.keys(PROJECTS).find(id=>!has(s,id)&&!requirement(s,id))||null;}
export function serviceDescription(s){return s.shop.service==='takeaway'?'顺路外带 · 多数客人取了就走':'窗边慢坐 · 熟客留一会儿';}
export function goalItem(goal){const catalog=goal?.kind==='project'?PROJECTS:goal?.kind==='decor'?DECOR:null;const d=catalog&&Object.hasOwn(catalog,goal.id)?catalog[goal.id]:null;return d&&!d.gift?d:null;}
function owns(s,goal){return (goal.kind==='project'?s.shop.unlocked:s.shop.owned).includes(goal.id);}
export function clearBoughtGoal(s){if(s.shop.goal&&owns(s,s.shop.goal))s.shop.goal=null;}
export function setGoal(s,goal){
 if(goal===null){s.shop.goal=null;if(s.settings.onboarding)s.settings.onboarding.goalReady=null;return {ok:true};}
 if(!goalItem(goal)||owns(s,goal))return {error:'选一件还没买的设施或装饰吧。'};
 if(s.settings.onboarding&&(s.shop.goal?.kind!==goal.kind||s.shop.goal?.id!==goal.id))s.settings.onboarding.goalReady=null;
 s.shop.goal={kind:goal.kind,id:goal.id};return {ok:true};
}
export function goalProgress(s){const item=goalItem(s.shop.goal);if(!item)return null;return {...s.shop.goal,name:item.name,price:item.price,saved:Math.min(item.price,s.cash),remaining:Math.max(0,item.price-s.cash),need:s.shop.goal.kind==='project'?requirement(s,s.shop.goal.id):null};}
// Rendering-only copy: previewing is not equipping or buying, even after reload.
export function previewDecor(s,id){const d=Object.hasOwn(DECOR,id)?DECOR[id]:null;if(!d)return s;return {...s,shop:{...s.shop,equipped:{...s.shop.equipped,[d.slot]:id}}};}
