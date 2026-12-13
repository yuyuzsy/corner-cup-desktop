import {labels} from './english.mjs';

const hasHan=/[\u3400-\u9fff]/;
const people='林阿姨|程书安|余小雨|小羊|小鱼|你';
const byPerson=new RegExp('^('+people+')(.+)$');
const recipes=new Set('街角拿铁 经典美式 日常拿铁 清晨冰咖 柔和冰咖 云朵奶咖 窗边手冲 鲜橙冰咖 橙香拿铁 橙乳云朵 深焙榛果 榛果拿铁 浅焙榛乳 黑巧摩卡 丝绒摩卡 云顶摩卡'.split(' '));
export const drinkName=name=>recipes.has(name)?labels[name]:name;
const lookup=s=>Object.hasOwn(labels,s)?labels[s]:s;
const quote=s=>'“'+drinkName(s)+'”';
const guestLines=[
 [/^读了《(.+)》$/,b=>'read '+lookup(b)],
 [/^留下了(.+)$/,g=>'left a '+lookup(g)],
 [/^又点了招牌$/,()=>'ordered the usual'],
 [/^又点了「(.+)」$/,r=>'reordered '+quote(r)],
 [/^又点了(.+)$/,r=>'chose '+drinkName(r)],
 [/^喜欢这份搭配$/,()=>'loved the pairing'],
 [/^记住了你的招牌$/,()=>'knows your drink'],
 [/^留了张字条$/,()=>'left a note'],
 [/^尝了「(.+)」$/,r=>'tried '+quote(r)],
 [/^尝到了「(.+)」$/,r=>'tried '+quote(r)],
 [/^还在找手感$/,()=>'is practicing'],
 [/^学会了(.+)$/,s=>'learned '+lookup(s)],
 [/^记住了这杯的做法$/,()=>'learned the recipe'],
 [/^在练(.+)$/,s=>'is practicing '+lookup(s)],
 [/^开始练习你的配方$/,()=>'started training'],
 [/^照你的配方做了「(.+)」$/,r=>'followed your recipe for '+quote(r)],
 [/^做了「(.+)」$/,r=>'made '+quote(r)],
 [/^出品$/,()=>'made it'],
 [/^的(\d+)份心意$/,n=>'left '+n+' gifts'],
 [/^的(.+)$/,s=>'· '+english(s)],
 [/^(已学会|会做|待练习)$/,s=>'· '+(s==='待练习'?'New':'Trained')],
 [/^：(.+)$/,s=>'· '+english(s)]
];
const patterns=[
 [/^今日 (\d+) 杯$/,n=>'Today · '+n+(n==='1'?' cup':' cups')],
 [/^喜欢这杯「(.+)」$/,r=>'Loved '+quote(r)],
 [/^小费 \+¥(\d+)$/,v=>'Tip +¥'+v],
 [/^“(.*)”$/,s=>'“'+english(s)+'”'],
 [/^(.+)。$/,s=>Object.hasOwn(labels,s)?labels[s]+'.':null],
 [/^(.+?)的手记$/,n=>lookup(n)+' · Journal'],
 [/^第 (\d+) 天$/,n=>'Day '+n],
 [/^第 (\d+) 次喝到「(.+)」$/,(n,s)=>quote(s)+' · Cup '+n],
 [/^等(.+)下次来店里坐坐。$/,n=>'Wait for '+lookup(n)+' to visit.'],
 [/^把「(.+)」换回黑板。$/,s=>'Put '+quote(s)+' back on the menu.'],
 [/^等(.+)喝到「(.+)」。$/,(n,s)=>'Wait for '+lookup(n)+' to try '+quote(s)+'.'],
 [/^让伙伴学会「(.+)」。$/,s=>'Teach the team to make '+quote(s)+'.'],
 [/^给这杯配一份(.+)。$/,n=>'Pair it with '+lookup(n)+'.'],
 [/^今天搭配(.+)。$/,n=>'Serve with '+lookup(n)+'.'],
 [/^等(.+)尝到这份搭配。$/,n=>'Wait for '+lookup(n)+' to try the pairing.'],
 [/^读完了《(.+)》$/,s=>'Finished '+lookup(s)],
 [/^喝过「(.+)」后，留下了(.+)$/,(s,g)=>quote(s)+' · Left a '+lookup(g)],
 [/^练「(.+)」$/,s=>'Training · '+lookup(s)],
 [/^「(.+)」配(.+)，小费罐里多了 ¥3。$/,(s,g)=>quote(s)+' and '+lookup(g)+' earned a ¥3 tip.'],
 [/^「(.+)」注水有些快，伙伴记下了时间。$/,s=>'The pour for '+quote(s)+' ran fast. Your barista noted the timing.'],
 [/^「(.+)」这杯奶量有一点偏差，伙伴在配方旁做了记号。$/,s=>'The milk was a little off in '+quote(s)+'. Your barista made a note.'],
 [/^让伙伴对照「(.+)」练一会儿，以后的出品会更稳定。$/,s=>'Train the team on '+quote(s)+' for a steadier pour.'],
 [/^「(.+)」练得更稳了。伙伴会继续在营业里熟悉这份配方。$/,s=>'Practice paid off. Every cup of '+quote(s)+' helps the team improve.'],
 [/^伙伴送出了 (\d+) 杯，留下 ¥(\d+)。有趣的小事都记在这里。$/,(n,v)=>'Your team served '+n+' cups and earned ¥'+v+'. Catch up in your journal.'],
 [/^黑板上有了「(.+)」$/,s=>'Now serving '+quote(s)],
 [/^把「(.+)」教给伙伴$/,s=>'Teach '+quote(s)],
 [/^(你亲手调的第一杯|小羊出品|小鱼出品)。(.*)$/, (s,desc)=>(s.startsWith('你')?'You brewed the first cup.':lookup(s.slice(0,2))+' made this cup.')+' '+english(desc)],
 [/^会做(.+)$/,s=>'Trained · '+lookup(s)],
 [/^(.+)已经准备好$/,s=>lookup(s)+' is ready'],
 [/^(.+)已经换上。$/,s=>lookup(s)+' in place'],
 [/^(.+)已经解锁，现在就能用。$/,s=>lookup(s)+' unlocked'],
 [/^(.+)的钱攒够啦$/,s=>lookup(s)+' · Goal met'],
 [/^(.+?)原来的样子$/,s=>'Original '+lookup(s)],
 [/^先收起(.+)$/,s=>'Remove '+lookup(s)],
 [/^先解锁(.+)$/,s=>'Unlock '+s.split('、').map(lookup).join(', ')+' first'],
 [/^试摆(.+)$/,s=>'Preview '+english(s)],
 [/^待试：(.+)$/,s=>'Try '+lookup(s)],
 [/^(薄荷花房|樱桃奶油|星月书屋)(.+)$/,(theme,item)=>lookup(theme)+' · '+lookup(item)],
 [/^(.+)近景：(.+)$/,(s,v)=>lookup(s)+' · '+lookup(v)],
 [/^正在攒：(.+)$/,s=>'Saving for '+lookup(s)],
 [/^已攒 ¥(.+)，目标 ¥(.+)$/,(s,v)=>'Saved ¥'+s+' of ¥'+v],
 [/^还差 ¥([\d,]+)(?:，.*)?$/,s=>'Need ¥'+s+' more'],
 [/^(.+?)(?:还差 |差)¥(.+)$/,(item,n)=>lookup(item)+' −¥'+n],
 [/^(.+?)(待解锁|可以买了|可以买)$/,(item,status)=>lookup(item)+' · '+lookup(status)],
 [/^(买下|购买|解锁|售价|每份材料|零钱|收下) ¥(.+)$/,(verb,n)=>({买下:'Buy',购买:'Buy',解锁:'Unlock',售价:'Price',每份材料:'Cost',零钱:'Cash',收下:'Collect'})[verb]+' ¥'+n],
 [/^(\d+) 份$/,n=>n+(n==='1'?' gift':' gifts')],
 [/^(\d+) 秒$/,n=>n+'s'],
 [/^(\d+) 分$/,n=>n+'m'],
 [/^(\d+) 分钟$/,n=>n+' min'],
 [/^(\d+) 杯$/,n=>n+(n==='1'?' cup':' cups')],
 [/^今日 (\d+) 杯\s*(\d+) 分钟$/,(n,m)=>'Today · '+n+' cups · '+m+'m'],
 [/^开始 (\d+) 分钟专注$/,n=>'Start '+n+' min focus'],
 [/^(\d+) \/ (\d+) 件小事$/,(n,total)=>n+' / '+total+' steps'],
 [/^(.+) ✓$/,s=>lookup(s)+' ✓'],
 [/^(.+?)\s*›$/,s=>english(s)+' ›'],
 [/^(.+?)\s*＋\s*(.+)$/,(s,v)=>english(s)+' + '+lookup(v)]
];
function apply(rows,text){
 for(const [pattern,format] of rows){
  const found=pattern.exec(text);
  if(found){const value=format(...found.slice(1));if(value!=null)return value}
 }
}
function phrase(s){
 if(Object.hasOwn(labels,s))return labels[s];
 // Split composite UI strings before formatting a price or a countdown.
 if(s.includes(' · ')&&!/「[^」]* · /.test(s))return s.split(' · ').map(english).join(' · ');
 const value=apply(patterns,s);
 if(value!=null)return value;

 if(s.includes(' / '))return s.split(' / ').map(english).join(' / ');
 const guest=byPerson.exec(s);
 if(guest){
  const tail=apply(guestLines,guest[2]);
  if(tail)return labels[guest[1]]+' '+tail;
 }
 if(s.startsWith('自动光线跟随当地时间'))return 'Auto lighting follows local time and weather follows the seasons. The café stays open when hidden and earns up to two hours of sales when closed. Saved locally. Muted by default. '+(s.match(/v[\d.]+/)?.[0]??'');
 return s;
}
export function english(text){
 if(typeof text!=='string'||!hasHan.test(text))return text;
 return text.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,s,b)=>a+phrase(s)+b);
}
