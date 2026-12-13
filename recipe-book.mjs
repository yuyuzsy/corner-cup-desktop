// A recipe is the result the bar can reproduce, not a pointer position or a title.
export function matchRecipe(s,flavor,level){
 return s.recipes.find(r=>(r.flavor||'plain')===flavor&&r.milk===level);
}
export function nextRecipeId(s){
 const used=s.recipes.flatMap(r=>[r,...(r.earlier||[])]);
 return 'house-'+(1+used.reduce((n,r)=>Math.max(n,Number(/^house-(\d+)$/.exec(r.id)?.[1])||0),0));
}
export function consolidate(s){
 const groups=new Map(),alias=new Map();
 for(const r of s.recipes){
  const k=(r.flavor||'plain')+'-'+r.milk;
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(r);
 }
 if(groups.size===s.recipes.length)return s;
 s.recipes=Array.from(groups.values(),rows=>{
  const main=rows.find(r=>r.id===s.activeRecipe)||rows[0];
  for(const r of rows)if(r!==main){
   alias.set(r.id,main.id);
   (main.earlier??=[]).push(r);
  }
  return main;
 });
 const id=k=>alias.get(k)||k;
 const fix=(obj,...keys)=>{if(obj)for(const k of keys)if(alias.has(obj[k]))obj[k]=id(obj[k]);};
 fix(s,'activeRecipe','linSample');
 for(const v of s.visitors)fix(v,'recipe','sampleRecipe');
 for(const c of Object.values(s.customers))fix(c,'lastRecipe','lastTasted','favorite');
 for(const e of Object.values(s.employees)){
  e.known=[...new Set(e.known.map(id))];fix(e.training,'recipe');
  if(e.recipeCups)for(const [from,to]of alias)if(Object.hasOwn(e.recipeCups,from)){
   e.recipeCups[to]=(e.recipeCups[to]||0)+e.recipeCups[from];delete e.recipeCups[from];
  }
 }
 for(const v of [s.lastReceipt,s.lastTasting,s.collection.lastPickup,...s.collection.album,...Object.values(s.collection.practice),...Object.values(s.collection.pending).map(p=>p.latest)])fix(v,'recipe');
 const keep=new Map();
 s.letters=s.letters.filter(l=>{
  if(!l.id.startsWith('teach-'))return true;
  const rid=id(l.id.slice(6)),r=s.recipes.find(r=>r.id===rid);
  if(!r?.earlier)return true;
  l.id='teach-'+rid;l.title='把「'+r.name+'」教给伙伴';
  l.done=l.done||Object.values(s.employees).some(e=>e.known.includes(rid));
  if(keep.has(rid)){keep.get(rid).done||=l.done;return false;}
  keep.set(rid,l);return true;
 });
 return s;
}
export const methods={
 plain:['轻奶','均衡','浓奶'],
 orange:['三瓣鲜橙','双瓣鲜橙','一瓣鲜橙'],
 hazel:['深焙','中焙','浅焙'],
 mocha:['薄泡','绵泡','厚泡']
};
export const methodName=(flavor,level)=>flavor==='filter'?'三段注水':methods[flavor||'plain'][level-1];
export const specials={
 orange:['鲜橙冰咖','橙香拿铁','橙乳云朵'],
 hazel:['深焙榛果','榛果拿铁','浅焙榛乳'],
 mocha:['黑巧摩卡','丝绒摩卡','云顶摩卡']
};
