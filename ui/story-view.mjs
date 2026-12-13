import {BOOKS,REGULARS,chapter} from '../stories.mjs';
import {EMPLOYEES,recipe} from '../engine.mjs';
import {SNACKS,has,DECOR} from '../shop.mjs';
import {portraitArt,itemArt} from './pixel-art.mjs';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const portrait=id=>'<span class="portrait">'+portraitArt(id)+'</span>';
const action=(text,target)=>'<button class="secondary" '+target+'>'+text+'</button>';
const storyButton=(id,text)=>action(text,'data-story="'+id+'"');
export function headline(p){
 const name=REGULARS[p.id].name;
 if(p.kind==='book')return '程书安读了《'+BOOKS[p.book]+'》';
 if(p.kind==='gift')return name+'留下了'+p.title;
 if(p.kind==='again')return name+'又点了招牌';
 if(p.step===2)return name+'又点了'+(p.drink.length<=5?p.drink:'招牌');
 if(p.step===3)return name+'喜欢这份搭配';
 if(p.step===1)return name+'记住了你的招牌';
 return name+'留了张字条';
}
function next(s,id){
 const c=REGULARS[id],n=chapter(s,id),r=recipe(s,s.activeRecipe);
 if(!n)return ['等'+c.name+'下次来店里坐坐。',''];
 if(n>=4)return ['四页故事都收好啦。',''];
 if(!r.custom||r.milk!==c.milk){
  const found=s.recipes.find(v=>v.milk===c.milk);
  return found?['把「'+esc(found.name)+'」换回黑板。',action('去黑板','data-panel="menu"')]:
   [c.wish+'。',action('调一杯','data-make="'+c.flavor+'"')];
 }
 if(n===1)return ['等'+c.name+'喝到「'+esc(r.name)+'」。',''];
 if(n===2){
  const trained=Object.values(s.employees).find(e=>e.known.includes(r.id));
  if(trained)return ['等伙伴按你的做法再做一杯。',''];
  return ['让伙伴学会「'+esc(r.name)+'」。',action('去带教','data-panel="staff"')];
 }
 const food=c.snack;
 if(!has(s,food==='cookie'?'display':food))return ['给这杯配一份'+SNACKS[food].name+'。',action('去解锁','data-panel="shop"')];
 if(s.shop.snack!==food)return ['今天搭配'+SNACKS[food].name+'。',action('去搭配','data-pairing')];
 if(id!=='lin'&&s.shop.service==='takeaway')return ['换成窗边慢坐，留一点时间吃点心。',action('换堂食','data-service="stay"')];
 return ['等'+c.name+'尝到这份搭配。',''];
}
export function regularsView(s){
 return Object.entries(REGULARS).map(([id,c])=>{
  const n=chapter(s,id),event=s.stories.pages.find(e=>e.id===id&&e.kind==='chapter');
  return '<article class="card row">'+portrait(id)+'<div class="grow"><h2>'+c.name+' · '+n+'/4</h2><small>'+(event?event.title:c.wish)+'</small></div>'+storyButton(id,'翻开')+'</article>';
 }).join('');
}
function evidence(p){
 if(p.book)return '窗下阅读角 · 读完了《'+BOOKS[p.book]+'》';
 if(p.gift)return '喝过「'+esc(p.drink)+'」后，留下了'+p.title;
 const who=p.employee?EMPLOYEES[p.employee].name:'你';
 if(p.kind==='again')return '第 '+p.times+' 次喝到「'+esc(p.drink)+'」 · '+who+'出品';
 return who+(p.step===2?'照你的配方做了':'做了')+'「'+esc(p.drink)+'」'+(p.step===3?' ＋ '+SNACKS[REGULARS[p.id].snack].name:'');
}
function entry(p){
 const id=p.id,icon=p.book?'bookmark':p.gift||REGULARS[id].gift;
 return '<article class="story-page '+id+'"><div class="row">'+portrait(id)+'<div class="grow"><small>'+REGULARS[id].name+' · 第 '+p.day+' 天</small><h2>'+esc(p.title)+'</h2></div><span class="story-token">'+itemArt(icon)+'</span></div><p>“'+esc(p.quote)+'”</p><small>'+evidence(p)+'</small></article>';
}
export function storyView(s,id,selected,shelfFirst=false){
 const b=s.stories;
 const pages=b.pages.filter(p=>p.id===id&&!p.gift);
 const featured=selected||b.recent.find(p=>p.id===id&&p.kind==='again');
 if(featured&&!pages.some(p=>p.serial===featured.serial))pages.unshift(featured);
 if(selected)pages.sort((a,b)=>Number(b.serial===selected.serial)-Number(a.serial===selected.serial));
 else pages.sort((a,b)=>b.serial-a.serial);
 const [hint,cta]=next(s,id);
 const lead=pages.length?entry(pages[0]):'<div class="row card">'+portrait(id)+'<h2>'+REGULARS[id].wish+'</h2></div>';
 const shelf=id==='chen'?shelfView(s):'';
 const top=lead+'<div class="row story-next"><small class="grow">'+hint+'</small>'+cta+'</div>';
 return (shelfFirst?shelf+top:top+shelf)+pages.slice(1).map(entry).join('');
}
export function shelfView(s){
 const placed=s.shop.equipped.nook==='reading',owned=s.shop.owned.includes('reading');
 const top='<section class="card bookshelf"><div class="row"><span class="story-token">'+itemArt('bookmark')+'</span><div class="grow"><h2>窗下阅读角</h2><small>';
 if(!placed)return top+(owned?'已收好，随时摆回窗下。':'¥'+DECOR.reading.price+' · 选书，等他留下读后感')+'</small></div>'+action(owned?'摆回去':'先试摆','data-preview="reading"')+'</div></section>';
 return top+(s.shop.service==='takeaway'?'切回窗边慢坐，程书安才会留下读书。':'选一本，等程书安下次坐下读。')+'</small></div>'+action('收起','data-equip="original" data-slot="nook"')+'</div><nav class="subtabs books">'+Object.entries(BOOKS).map(([key,title])=>'<button data-book="'+key+'" class="'+(s.stories.book===key?'active':'')+'">'+title+(s.stories.pages.some(p=>p.book===key)?' ✓':'')+'</button>').join('')+'</nav>'+(s.shop.service==='takeaway'?action('换成窗边慢坐','data-service="stay"'):'')+'</section>';
}
export function recentView(s){
 return s.stories.recent.slice(0,5).map(p=>'<div class="row story-next"><span class="grow">'+esc(headline(p))+'</span>'+action('看看','data-event="'+p.serial+'"')+'</div>').join('');
}
