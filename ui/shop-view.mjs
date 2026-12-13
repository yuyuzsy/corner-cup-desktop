import {PROJECTS,DECOR,SLOT_NAMES,PARTS,STYLES,has,requirement} from '../shop.mjs';
import {itemArt} from './pixel-art.mjs';
import {shelfView} from './story-view.mjs';
import {savingCard} from './journey.mjs';
const art=id=>'<span class="shop-item">'+itemArt(id)+'</span>';
const goalButton=(s,id,kind)=>`<button class="plain-link" data-goal-id="${id}" data-goal-kind="${kind}">${s.shop.goal?.id===id&&s.shop.goal?.kind===kind?'正在攒这件':'设为攒钱目标'}</button>`;
function mixView(s){
 const parts=s.shop.parts||{};
 const covers={art:'wall',mat:'rug',ornament:'garland',windowFrame:'window'};
 const requires={rack:'takeaway',prep:'prep',display:'display',cakes:'display'};
 const rows=Object.entries(PARTS).map(([key,title])=>{
  const blocked=covers[key]&&s.shop.equipped[covers[key]];
  const project=requires[key];
  if(project&&!has(s,project))return '';
  const choice=parts[key];
  const options=STYLES.map((style,i)=>{
   const name=['薄荷','樱桃','星月'][i],desc=DECOR[style].name;
   return `<button data-part="${key}" data-preview="${style}" aria-label="试摆${desc}${title}" class="${choice===style?'primary':'secondary'}">${name}</button>`;
  }).join('');
  return `<div class="mix-row"><span>${title}</span>${blocked?`<button class="secondary use-original" data-equip="original" data-slot="${covers[key]}">先收起${DECOR[blocked].name}</button>`:options+`<button data-equip="original" data-slot="part:${key}" class="secondary" ${choice?'':'disabled'}>随店</button>`}</div>`;
 }).join('');
 return '<p class="smallprint">点款式试摆。已购风格可以拆开混搭，选「随店」跟随整店风格。</p>'+rows;
}
export function shopView(s,tab,slot){
 const tabs='<nav class="subtabs shop-tabs" aria-label="小店建设">'+[['unlock','解锁'],['decor','装饰'],['mix','混搭'],['service','经营']].map(([key,title])=>`<button data-shop-tab="${key}" class="${tab===key?'active':''}">${title}</button>`).join('')+'</nav>';
 if(tab==='mix')return tabs+mixView(s);
 if(tab==='unlock')return tabs+savingCard(s)+(has(s,'display')?shelfView(s):'')+Object.entries(PROJECTS).sort(([a],[b])=>Number(has(s,a))-Number(has(s,b))).map(([id,p])=>{const owned=has(s,id),need=requirement(s,id),afford=s.cash>=p.price;return `<article class="card project-card" data-project-card="${id}"><div class="row">${art(p.art)}<h2 class="grow">${p.name}</h2>${owned?'<span class="tag">已解锁</span>':`<button class="primary" data-buy="${id}" data-buy-kind="project" data-key="buy-${id}" ${need||!afford?'disabled':''}>解锁 ¥${p.price}</button>`}</div><p class="smallprint">${p.description}</p>${owned?'':need?'<small>'+need+'</small>':!afford?`<small data-cost="${p.price}">还差 ¥${p.price-s.cash}</small>`:''}${owned?'':goalButton(s,id,'project')}</article>`;}).join('')+'<p class="smallprint">一次购买，永久解锁。零钱显示在顶栏。</p>';
 if(tab==='decor'){const owned=s.shop.owned,equipped=s.shop.equipped[slot];return tabs+savingCard(s)+'<nav class="subtabs slot-tabs" aria-label="装修位置">'+Object.entries(SLOT_NAMES).filter(([id])=>id!=='nook').map(([key,title])=>`<button data-decor-slot="${key}" class="${slot===key?'active':''}">${title}</button>`).join('')+'</nav>'+Object.entries(DECOR).filter(([,d])=>d.slot===slot).map(([id,d])=>`<article class="card decor-card" data-decor-card="${id}"><div class="row">${art(d.art)}<div class="grow"><h2>${d.name}</h2><small>${d.gift?'熟客回礼':d.detail||(owned.includes(id)?'已经拥有':'装饰 · 不改变收益')}</small></div>${equipped===id?'<span class="tag">已换上</span>':owned.includes(id)?`<button class="secondary" data-equip="${id}" data-slot="${slot}">免费换上</button>`:d.gift?'<span class="tag">等回礼</span>':`<button class="primary" data-buy="${id}" data-buy-kind="decor" data-key="buy-${id}" ${s.cash<d.price?'disabled':''}>购买 ¥${d.price}</button>`}</div><div class="decor-tools"><button class="secondary" data-preview="${id}">放进店里看看</button>${!owned.includes(id)&&!d.gift?goalButton(s,id,'decor'):''}</div></article>`).join('')+`<div class="row decor-reset"><small>${SLOT_NAMES[slot]}原来的样子</small><button class="secondary" data-equip="original" data-slot="${slot}" ${!equipped?'disabled':''}>${equipped?'免费恢复':'正在使用'}</button></div><p class="smallprint">买下就换好，拥有的款式随时免费切换。</p>`;}
 return tabs+`<article class="card service-choice"><div class="row"><h2 class="grow">窗边慢坐</h2><button class="secondary" data-service="stay" ${s.shop.service==='stay'?'disabled':''}>${s.shop.service==='stay'?'经营中':'换成慢坐'}</button></div><p>客人坐下来慢慢喝。轻奶咖啡或美式搭曲奇，学会小吃的伙伴更容易收到额外小费。</p></article><article class="card service-choice"><div class="row"><h2 class="grow">顺路外带</h2>${has(s,'takeaway')?`<button class="secondary" data-service="takeaway" ${s.shop.service==='takeaway'?'disabled':''}>${s.shop.service==='takeaway'?'经营中':'换成外带'}</button>`:'<button class="secondary" data-shop-tab="unlock">去解锁</button>'}</div><p>多数客人拿好纸袋就走，来往稍密一些。三明治适合一起带走，林阿姨还是会坐坐。</p></article><p class="smallprint">切换不收费，新来的客人按新方式接待。</p>`;
}
