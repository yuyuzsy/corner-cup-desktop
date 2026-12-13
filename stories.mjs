// All evidence comes from completed orders and real gifts. No focus or wall-clock rewards.
export const BOOKS={forest:'林间来信',sea:'海边小站',moon:'月亮邮局'};
export const REGULARS={
 lin:{name:'林阿姨',milk:1,gift:'sleeve',snack:'cookie',wish:'给她留一杯轻奶冰咖',flavor:'plain',
  chapters:[
   ['菜篮里的线团','买完菜回家，手上总是凉凉的。我想给杯子织件小毛衣。'],
   ['留一寸杯沿','这口咖啡香刚好。下次我带线来，比一比杯子的大小。'],
   ['记在针脚里','换了双手，还是我记得的味道。这一圈平针，就照这杯的名字起。'],
   ['最后一块曲奇','我留了半块给隔壁卖花的姑娘。她问我，明早能不能也来坐坐。']
  ]},
 chen:{name:'程书安',milk:0,gift:'bookmark',snack:'croissant',wish:'给他冲一杯无奶手冲',flavor:'filter',
  chapters:[
   ['折角的书页','刚才读到哪儿了？下次想试试一杯不加奶的手冲。'],
   ['空白书签','我把这杯的名字写在了书签背面。翻到这一页，就知道该点什么。'],
   ['还是这一杯','今天只指了指书签，吧台就懂了。我可以接着读昨天那一页了。'],
   ['书页间的海盐','可颂酥得掉了一页的碎屑。还好，这本书是我自己的。']
  ]},
 yu:{name:'余小雨',milk:3,gift:'drawing',snack:'cake',wish:'给她调一杯浓奶咖啡',flavor:'mocha',
  chapters:[
   ['铅笔打底','我画了半天，杯子还是空的。下次能给我一朵厚厚的奶泡吗？'],
   ['画一朵云','这一口又软又绵。我决定给画里的屋顶也盖上同样的云。'],
   ['画里的吧台','今天的奶泡和上次一样。我终于把吧台后面那双手画好了。'],
   ['草莓色的屋顶','画面还缺一点红。还好今天的蛋糕上，正巧有一颗草莓。']
  ]}
};
export function initStories(s){
 s.stories??={serial:0,seen:0,book:'forest',pages:[],recent:[],visits:{}};
 return s;
}
export function storyChoice(s,book){
 if(s.shop.equipped.nook!=='reading'||!Object.hasOwn(BOOKS,book))return {error:'先摆好窗下阅读角。'};
 s.stories.book=book;return {ok:true};
}
export function chapter(s,id){return s.stories.pages.filter(p=>p.id===id&&p.kind==='chapter').length;}
function record(s,p,keep=false){
 const b=s.stories;
 const event={...p,serial:++b.serial,day:s.day,at:s.seconds};
 if(keep)b.pages.unshift(event);
 b.recent.unshift(event);b.recent.length=Math.min(24,b.recent.length);
}
export function storyOrder(s,v,r){
 if(!v.positive)return;
 const b=s.stories,id=v.guest,c=REGULARS[id],stage=chapter(s,id);
 const custom=r.custom&&!v.uneven&&v.actualMilk===r.milk&&r.milk===c.milk;
 const taught=custom&&!v.ownerCup&&s.employees[v.employee].known.includes(r.id);
 const data={id,recipe:r.id,drink:r.name,employee:v.ownerCup?null:v.employee,takeaway:v.takeaway};
 const history=b.visits[id]??={};
 const times=custom?(history[r.id]=(history[r.id]||0)+1):0;
 const unlock=stage===0||stage===1&&custom||stage===2&&times>=2&&taught||
  stage===3&&custom&&v.pairing&&v.snack===c.snack&&!v.takeaway;
 if(unlock){
  const [title,quote]=c.chapters[stage];
  record(s,{...data,kind:'chapter',step:stage,title,quote,priority:[2,5,7,8][stage]},true);
 }else if(taught&&times>1){
  const previous=b.recent.find(p=>p.id===id&&p.recipe===r.id);
  if(!previous||s.seconds-previous.at>=1200)
   record(s,{...data,kind:'again',times,priority:3,title:'照旧，再来一杯',quote:'这杯的味道，我认得。'});
 }
}
export function storyGift(s,item,name){
 if(!item||s.collection.decor.includes(item.kind)||s.stories.pages.some(p=>p.gift===item.kind))return;
 record(s,{id:item.guest,kind:'gift',gift:item.kind,drink:item.recipeName,priority:1,title:name,quote:'给小店留了一份心意。'},true);
}
export function storyBook(s,v){
 if(v.guest!=='chen'||!v.positive||v.takeaway||s.shop.equipped.nook!=='reading')return;
 const book=s.stories.book;
 if(s.stories.pages.some(p=>p.book===book))return;
 const remarks={forest:'原来叶子也能当信纸。我夹了一片在最后一页。',sea:'我数过了，从车站到海边只有七十步。',moon:'月亮只收夜里的信。等下次天黑，我想再读一遍。'};
 record(s,{id:'chen',kind:'book',book,priority:6,title:BOOKS[book],quote:remarks[book]},true);
}
export function highlight(s){
 const b=s.stories;
 return b.recent.filter(e=>e.serial>b.seen).sort((a,b)=>b.priority-a.priority||b.serial-a.serial)[0];
}
export function acknowledge(s,serial){
 const b=s.stories;
 if(!Number.isSafeInteger(serial)||serial<0||serial>b.serial)return {error:'手记已经更新。'};
 b.seen=Math.max(b.seen,serial);return {ok:true};
}
