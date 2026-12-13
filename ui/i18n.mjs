import {english,drinkName} from '../locale.mjs';

export const en=()=>document.documentElement.lang==='en';
export const tr=s=>en()?english(s):s;
export const drink=s=>en()?drinkName(s):s;

// Translate display nodes only. Never rewrite a form value, a command ID or the save.
function visit(root,apply){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(/[\u3400-\u9fff]/.test(node.data)&&!node.parentElement.closest('[translate=no]'))
   apply(node,'data',node.data);
 }
 for(const element of [root,...root.querySelectorAll('[title],[aria-label],[placeholder]')]){
  for(const key of ['title','aria-label','placeholder']){
   const value=element.getAttribute(key);
   if(value)apply(element,key,value);
  }
 }
}
function set(node,key,value){
 if(key==='data')node.data=value;
 else node.setAttribute(key,value);
}
export function localize(root){
 if(en()&&root)visit(root,(node,key,v)=>{
  const result=english(v);
  if(result!==v)set(node,key,result);
 });
}
export function bindLanguage(){
 const chrome=[];
 const title=document.title;
 visit(document.body,(...args)=>chrome.push(args));
 return language=>{
  if(document.documentElement.lang===language)return;
  document.documentElement.lang=language;
  document.title=en()?'Corner Cup':title;
  for(const [node,key,v] of chrome)if(node.isConnected)set(node,key,tr(v));
 };
}
