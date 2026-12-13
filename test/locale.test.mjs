import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.mjs';
import {DECOR,FLAVORS,PARTS,PROJECTS,SLOT_NAMES,SNACKS} from '../shop.mjs';
import {GIFTS} from '../collection.mjs';
import {REGULARS,BOOKS} from '../stories.mjs';
import {english,drinkName} from '../locale.mjs';

function missingIn(...data){
 const missing=new Set();
 function inspect(v){
  if(v&&typeof v==='object')Object.values(v).forEach(inspect);
  if(typeof v==='string'&&/[一-龥]/.test(english(v)))missing.add(v);
 }
 inspect(data);
 return [...missing];
}
test('English covers shop inventory, characters, gifts and every chapter',()=>{
 assert.deepEqual(missingIn(DECOR,FLAVORS,PARTS,PROJECTS,SLOT_NAMES,SNACKS,GIFTS,REGULARS,BOOKS,E.CUSTOMERS,E.EMPLOYEES,E.BASE_RECIPES),[]);
});
test('Every built-in drink has a short English name and translated tasting notes',()=>{
 for(const f of Object.keys(FLAVORS))for(const amount of [20,55,80]){
  const t=E.tasting(amount,f);
  assert.deepEqual(missingIn(t),[]);
  assert.equal(drinkName(t.name),english(t.name));
  assert.ok(drinkName(t.name).length<=14);
 }
 assert.equal(drinkName('窗边的猫'),'窗边的猫');
 assert.equal(drinkName('小店'),'小店');
 assert.equal(english('黑板上有了「猫 · 甜」'),'Now serving “猫 · 甜”');
});
test('An existing save keeps its recipes, notes and locale preferences',()=>{
 const s=E.newStore();
 s.cash=90000;
 s.settings.englishLanguage='en';
 s.settings.language='zh-CN';
 const journal=[];
 for(const id of Object.keys(PROJECTS))E.purchase(s,id);
 for(const [flavor,amount] of [['plain',20],['filter',55],['mocha',80],['hazel',55],['orange',20]]){
  E.createRecipe(s,amount,'',flavor);
  E.train(s,'ajie');E.train(s,'xiaoman','cookie');
  for(let i=0;i<5;i++){
   E.advance(s,100);
   for(const id of Object.keys(s.collection.pending))E.collect(s,'gift-'+id);
   for(const {text,title} of [...s.notes,...s.letters])journal.push(text,title);
  }
 }
 const saved=JSON.stringify(s);
 const restored=E.validateSave(s);
 assert.equal(restored.settings.englishLanguage,'en');
 assert.equal(restored.settings.language,'zh-CN');
 assert.deepEqual(restored.recipes,s.recipes);
 assert.deepEqual(missingIn(journal,s.stories.pages.map(p=>[p.title,p.quote])),[]);
 assert.equal(JSON.stringify(s),saved);
});
