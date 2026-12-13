import {en,drink,tr,localize,bindLanguage} from './i18n.mjs';
import {highlight,REGULARS,chapter} from '../stories.mjs';
import {storyView,regularsView,recentView,headline} from './story-view.mjs';
import {localTime} from '../clock.mjs';
import {syncFocus,initFocus,quiet,clockSettings,focusHeader} from './focus.mjs';
import {matchRecipe,methodName} from '../recipe-book.mjs';
import {titleFor,workshop,bindCraft} from './craft.mjs';
import {bakeryView,bakeryKey,paintBakery} from './bakery.mjs';
import {shopView,menuView,staffView} from './panels.mjs';
import {icon,productArt,brewCup,pitcherArt,portraitArt} from './pixel-art.mjs';
import {CUSTOMERS,EMPLOYEES,recipe,tasting,stageLabel} from '../engine.mjs';
import {petCat,initScene,updateScene,showPickup,showPurchase,itemArt,setSceneCue,clearSceneFeedback,highlightDecor} from './scene.mjs';
import {GIFTS} from '../collection.mjs';
import {FLAVORS,PROJECTS,DECOR,SLOT_NAMES,PARTS,SNACKS,has,availableSnacks,requirement,nextProject,serviceDescription} from '../shop.mjs';
import {rewardQueue} from './viewport.mjs';
import {progress,sceneLesson} from '../onboarding.mjs';
import {previewDecor,goalProgress} from '../shop.mjs';
import {journeyView} from './journey.mjs';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state,packet,panelName=null,returnFocus=null,paneKey='',notebookTab='gifts',menuTab='coffee',shopTab='unlock',bakeryTab='display',decorSlot='window',purchaseToShow=null,flavor='plain',amount=20,brewStep='mix',draftName='',savedRecipe=null,saving=false,composing=false,pouring=false,lastPour=0,pourStart=0,audioContext;
let noticeKind='',noticeTimer,noticeText='',hoverTimer,hoverTarget=null,pointerInside=false,panelMessageTimer,lastSaveError=null;
let previewPart=null,decorPreview=null,previewOriginal=false,previewBusy=false,decorIntroVisible=false,decorIntroPrepared=false;
let noticeCue=null,completionPending=false,trainingNotice=null;
const hintPending=new Set();
let shelfFirst=false,storyId='lin',selectedEvent=null,noticeEvent=null,returnPending=false,lastInteraction=Date.now();
function returned(){
 if(!state)return;
 const idle=Date.now()-lastInteraction;lastInteraction=Date.now();
 if(idle>=30000&&highlight(state)){returnPending=true;maybeHints();}
}
function showMemory(){
 if(!returnPending||state.paused||state.focus.phase==='work'||document.hidden)return;
 const event=highlight(state);returnPending=false;
 if(!event)return;
 noticeEvent=event;
 announce(headline(event),'story',9000);
 void cmd('storySeen',{serial:state.stories.serial});
}
function openMemory(id,event=null,books=false){
 shelfFirst=books;
 storyId=id;selectedEvent=event;
 openPanel('story');
}
function renderStory(){
 footer('<button class="secondary" data-regulars>全部熟客</button><button class="primary" data-back>回小店</button>');
 return storyView(state,storyId,selectedEvent,shelfFirst);
}
const chromeMarkup=new WeakMap();
function htmlIfChanged(el,html){const key=document.documentElement.lang+'|'+html;if(chromeMarkup.get(el)===key)return;chromeMarkup.set(el,key);const active=document.activeElement,keys=el.contains(active)?Object.entries(active.dataset):[];el.innerHTML=html;localize(el);if(keys.length){const next=[...el.querySelectorAll('button')].find(b=>keys.every(([k,v])=>b.dataset[k]===v));if(next&&!next.disabled)next.focus({preventScroll:true});}}
function sceneState(){
 if(previewPart&&decorPreview&&!previewOriginal)return {...state,shop:{...state.shop,parts:{...state.shop.parts,[previewPart]:decorPreview}}};
 return decorPreview&&!previewOriginal?previewDecor(state,decorPreview):state;}
function refreshChrome(){
 if(!state)return;const g=state.settings.onboarding||{},preview=$('decor-preview');
 $('focus-shop').textContent=quiet()&&state.focus.phase!=='work'&&highlight(state)?'看店 ·':'看店';
 localize($('focus-shop'));preview.hidden=!decorPreview;syncFocus(state.focus);$('camera').disabled=!!decorPreview;$('camera').hidden=!!decorPreview;document.body.classList.toggle('previewing',!!decorPreview);
 $('shop-button').innerHTML='小店'+(!g.decorIntroSeen?'<i class="feature-dot" aria-label="有新装修功能"></i>':'');
 localize($('shop-button'));
 if(decorPreview){
  const d=DECOR[decorPreview],owned=state.shop.owned.includes(decorPreview),equipped=(previewPart?state.shop.parts?.[previewPart]:state.shop.equipped[d.slot])===decorPreview;
  const original=previewPart?(state.shop.parts?.[previewPart]||state.shop.equipped.style):state.shop.equipped[d.slot],originalName=original?DECOR[original].name:({window:'没有窗帘',seat:'原有座椅',wall:'原有挂画',rug:'木地板',garland:'没有窗挂',style:'原木小店',nook:'原木窗下'}[d.slot]);
  htmlIfChanged(preview,'<div class="preview-heading"><span>'+(previewOriginal?'原样 · '+esc(originalName):'试摆 · '+esc(d.name)+(previewPart?PARTS[previewPart]:''))+'</span><small>'+(previewOriginal?'待试：'+esc(d.name):equipped?'正在用':owned?'已拥有':d.gift?'回礼还没收到':'未拥有')+'</small></div><div class="preview-buttons"><button class="secondary" data-preview-cancel>返回</button><button class="secondary" data-preview-compare>'+(previewOriginal?'看试摆':'看原样')+'</button><button class="primary" data-preview-confirm '+(previewOriginal||previewBusy||equipped||previewPart&&!owned||!owned&&(d.gift||state.cash<d.price)?'disabled':'')+'>'+(previewOriginal?'先看试摆':equipped?'已换上':owned?'免费换上':previewPart?'需先购买风格':d.gift?'等回礼':'买下 ¥'+d.price)+'</button>'+(!previewPart&&!owned&&!d.gift?'<button class="secondary" data-goal-id="'+decorPreview+'" data-goal-kind="decor">'+(state.shop.goal?.id===decorPreview?'正在攒':'攒这件')+'</button>':'')+'</div>');
 }
 const cue=sceneLesson(state,state.settings.camera);
 if(noticeKind==='guide'&&(!cue||noticeCue?.id!==cue.id))clearNotice();
 syncCue();maybeHints();
}
function syncCue(){if(!state)return;
 if(noticeKind==='story'&&noticeEvent&&!panelName&&!quiet()&&!decorPreview&&state.focus.phase!=='work'){setSceneCue({target:'letter',icon:'letter',hint:noticeText});return;}
 const cue=sceneLesson(state,state.settings.camera),same=noticeKind==='guide'&&noticeCue?.id===cue?.id;
 const visible=!quiet()&&!panelName&&!decorPreview&&cue&&(same||(!noticeText||noticeKind==='trained')&&!hoverTarget&&!goalProgress(state));setSceneCue(visible?cue:null);
}
function rememberHint(action,key){const id=action+':'+(key||'');if(hintPending.has(id))return;hintPending.add(id);void cmd('onboarding',{action,key}).finally(()=>hintPending.delete(id));}
function maybeHints(reenter=false){
 if(!state||quiet()||panelName||decorPreview||noticeText||document.hidden)return;
 const p=progress(state),g=state.settings.onboarding||{},cue=sceneLesson(state,state.settings.camera),goal=goalProgress(state);
 if(trainingNotice){const text=trainingNotice;trainingNotice=null;announce(text,'trained',4500);return;}
 if(completionPending){completionPending=false;announce('五件小事做好了，有空再来坐坐','feedback',5000);rememberHint('finish');return;}
 if(cue&&(!g.seen?.[cue.id]&&!hintPending.has('seen:'+cue.id)||reenter&&g.seen?.[cue.id]&&!g.reminded?.[cue.id]&&!hintPending.has('reminded:'+cue.id))){
  const action=g.seen?.[cue.id]?'reminded':'seen';announce(cue.hint,'guide',6500);noticeCue=cue;syncCue();rememberHint(action,cue.id);return;
 }
 if(returnPending&&!cue){showMemory();if(noticeText)return;}
 if(goal&&!goal.remaining&&!goal.need&&g.goalReady!==goal.kind+':'+goal.id&&!hintPending.has('goal-ready:')){announce(shortGoalName(goal.id)+'的钱攒够啦','goal',5000);rememberHint('goal-ready');}
}
function openLesson(action){
 if(action==='collect'){closePanel();const target=state.collection.jar?'jar':Object.keys(state.collection.pending).length?'gift-'+Object.keys(state.collection.pending)[0]:null;document.querySelector('[data-world-id="'+target+'"]')?.focus({preventScroll:true});announce(target?'点店里的罐子或包裹收好':'客人留下心意后，有空再来收','feedback');return;}
 if(['unlock','decor'].includes(action)){openPanel('shop');shopTab=action;if(action==='decor'){const owned=state.shop.owned.find(id=>DECOR[id]),choice=owned||Object.entries(DECOR).filter(([,d])=>!d.gift&&d.price<=state.cash).sort((a,b)=>a[1].price-b[1].price)[0]?.[0];if(choice)decorSlot=DECOR[choice].slot;}renderPanel();return;}
 openPanel(action);
}
function startPreview(id,part=null){if(!Object.hasOwn(DECOR,id))return;previewPart=part;purchaseToShow=null;clearSceneFeedback();decorPreview=id;previewOriginal=false;closePanel();refreshChrome();updateScene(sceneState(),'full');$('decor-preview').querySelector('[data-preview-compare]').focus();if(!part)highlightDecor(id);}
function endPreview(reopen=true){const id=decorPreview,part=previewPart;previewPart=null;decorPreview=null;previewOriginal=false;previewBusy=false;refreshChrome();updateScene(state,state.settings.camera);if(reopen&&id){if(id==='reading'){openMemory('chen',null,true);return;}openPanel('shop');shopTab=part?'mix':'decor';decorSlot=DECOR[id].slot;renderPanel();const el=document.querySelector((part?'[data-part="'+part+'"]':'')+'[data-preview="'+id+'"]');el?.scrollIntoView({block:'nearest'});el?.focus({preventScroll:true});}else $('shop-button').focus({preventScroll:true});}
function openGoal(){const goal=goalProgress(state);if(!goal)return;if(goal.kind==='decor'){startPreview(goal.id);return;}openPanel('shop');shopTab='unlock';renderPanel();document.querySelector('[data-project-card="'+goal.id+'"]')?.scrollIntoView({block:'nearest'});}
for(const id of ['pin','hide'])$(id).innerHTML=icon(id);$('quit').innerHTML=icon('close');
initScene($('scene'));
const setLanguage=bindLanguage();
initFocus(cmd,()=>{hoverTarget=null;clearTimeout(hoverTimer);clearSceneFeedback();clearNotice();refreshChrome()});
function shortGoalName(id){return ({reading:'阅读角',style_mint:'薄荷花房',style_berry:'樱桃奶油',style_night:'星月书屋',rug_pine:'松林毯',rug_berry:'莓果毯',rug_night:'月夜毯',garland_fair:'彩旗',garland_star:'星灯',roll:'抹茶卷',cake:'莓糕',croissant:'可颂',display:'点心柜',sandwich:'三明治',takeaway:'外带架',prep:'备餐台',curtain_gold:'暖阳帘',curtain_green:'薄荷帘',cushion_caramel:'焦糖垫',cushion_moss:'苔绿垫',poster_coffee:'咖啡画',poster_sunset:'落日画'})[id]||'目标';}
function compactMoney(n){if(en()&&n>=10000)return (n/1000).toFixed(1)+'k';return n>=10000?(n/10000).toFixed(1)+'万':String(n);}
function updateNotice(){
 const read=$('story-notice'),show=noticeKind==='story'&&!quiet()&&state?.focus.phase!=='work';
 read.hidden=!show;$('notice-text').hidden=show;
 if(show){
  read.textContent=tr(noticeText)+'  ›';read.title=en()?tr(noticeText):'翻开熟客手记';
  $('notice').dataset.kind='story';$('dismiss-notice').hidden=false;
  if(read.scrollWidth>read.clientWidth)read.textContent=en()?tr(REGULARS[noticeEvent.id].name)+'  ›':REGULARS[noticeEvent.id].name+'的手记  ›';
  return;
 }
 const goal=state&&goalProgress(state),money=state?'¥'+state.cash.toLocaleString('zh-CN'):'';
 if(quiet()&&noticeKind!=='error'){
  const el=$('notice-text');el.textContent=tr(focusHeader());el.title=tr(money);
  $('notice').dataset.kind='clock';$('dismiss-notice').hidden=true;return;
 }
 const status=state?(goal?money+' · '+shortGoalName(goal.id)+(goal.remaining?'差¥'+compactMoney(goal.remaining):goal.need?'待解锁':'可以买') : localTime(Date.now())+' · '+money+(state.paused?' · 休息中':'')):'街角一杯';
 let text=noticeText||hoverTarget?.dataset.hint||status;
 const el=$('notice-text');el.textContent=tr(text);el.title=tr(noticeText||hoverTarget?.dataset.hint||(goal?money+' · '+goal.name+(goal.remaining?'还差 ¥'+goal.remaining:goal.need||'可以买了'):text));$('notice').dataset.kind=noticeKind;$('dismiss-notice').hidden=!noticeText;
 if(!noticeText&&!hoverTarget&&goal&&el.scrollWidth>el.clientWidth){text='¥'+compactMoney(state.cash)+' · '+shortGoalName(goal.id)+(goal.remaining?'差¥'+compactMoney(goal.remaining):goal.need?'待解锁':'可以买');el.textContent=tr(text);}
}
function clearNotice(){clearTimeout(noticeTimer);noticeText='';noticeKind='';noticeCue=null;updateNotice();syncCue();}
function announce(text,kind='feedback',duration=3000){clearNotice();noticeText=text;noticeKind=kind;updateNotice();syncCue();noticeTimer=setTimeout(clearNotice,duration);}
function message(text,error=false){if(!panelName){announce(text,error?'error':'feedback',error?6000:3000);return;}clearTimeout(panelMessageTimer);$('panel-message').textContent=tr(text);$('panel-message').dataset.error=String(error);$('panel-message').hidden=false;panelMessageTimer=setTimeout(()=>$('panel-message').hidden=true,error?6000:3500);}
async function cmd(name,args={}){try{const r=await window.cafe.command(name,args);if(r.state)receive(r);if(r.error)message(r.error,true);return r;}catch(e){message('刚才没能完成，请再试一次。',true);return{error:e.message};}}
async function windowAction(name,value){try{const r=await window.cafe.window(name,value);if(r?.state)receive(r);if(r?.error)message(r.error,true);return r;}catch{message('窗口暂时没有响应。',true);}}
function chime(){if(state.settings.muted||document.hidden)return;try{audioContext??=new AudioContext();audioContext.resume();const o=audioContext.createOscillator(),g=audioContext.createGain(),t=audioContext.currentTime;o.type='sine';o.frequency.setValueAtTime(660,t);o.frequency.exponentialRampToValueAtTime(440,t+.16);g.gain.setValueAtTime(.016,t);g.gain.exponentialRampToValueAtTime(.0001,t+.4);o.connect(g);g.connect(audioContext.destination);o.start();o.stop(t+.4);}catch{}}
function panelKey(){
 if(panelName==='story')return JSON.stringify([state.stories.serial,state.stories.book,state.shop.equipped.nook,state.shop.service,state.shop.snack,state.activeRecipe,Object.values(state.employees).map(e=>e.known)]);
 if(panelName==='journey')return JSON.stringify(progress(state));if(panelName==='bakery')return bakeryKey(state,bakeryTab);if(panelName==='brew')return'';if(panelName==='notebook')return notebookTab+'|'+state.stories.serial+'|'+state.noteSequence+'|'+JSON.stringify([state.collection.pending,state.collection.practice,state.collection.jar,state.collection.decor]);if(panelName==='staff')return state.activeRecipe+'|'+state.shop.snack+'|'+state.shop.unlocked.join()+'|'+Object.values(state.employees).map(e=>e.known.join()+e.knownSnacks.join()+Boolean(e.training)).join();if(panelName==='menu')return menuTab+'|'+state.activeRecipe+'|'+state.recipes.length+'|'+JSON.stringify([state.shop.snack,state.shop.unlocked,state.shop.service,Object.values(state.employees).map(e=>[e.known,e.knownSnacks])]);if(panelName==='shop')return shopTab+decorSlot+'|'+JSON.stringify([state.shop.unlocked,state.shop.snack,state.shop.service,state.shop.owned,state.shop.equipped,state.shop.parts,state.shop.goal,state.cash,Object.values({...PROJECTS,...DECOR}).map(p=>state.cash>=p.price)]);return [packet.desktop.language,state.focus.work,state.focus.rest,state.focus.notify,state.focus.cups].join(',')+'|'+state.settings.weather+'|'+state.settings.daylight+'|'+state.paused+'|'+state.settings.muted+'|'+packet.desktop.pinned+'|'+JSON.stringify(state.settings.onboarding);}
function receive(p){if(!p?.state)return;const previous=state;state=p.state;packet=p;setLanguage(p.desktop.language);
 if((!previous&&state.away||previous&&(state.seconds-previous.seconds>=30||previous.focus.phase==='work'&&state.focus.phase!=='work'))&&highlight(state))returnPending=true;
 if(noticeKind==='story'&&(state.focus.phase==='work'||quiet()))clearNotice();
 syncFocus(state.focus);if(previous&&previous.focus.phase!==state.focus.phase&&['rest','done'].includes(state.focus.phase))chime();$('pin').setAttribute('aria-pressed',String(p.desktop.pinned));$('pin').ariaLabel=p.desktop.pinned?'取消置顶':'始终置顶';$('hide').ariaLabel=$('hide').title='缩成迷你咖啡钟，点击杯子回到小店';$('camera').textContent=state.settings.camera==='bar'?'看全店':'看吧台';$('camera').ariaLabel=(state.settings.camera==='bar'?'切换为全店视角':'切换为吧台近景')+'，窗口大小不变';$('paused-label').hidden=!state.paused;$('panel-running').textContent=state.paused?'休息中':'营业中';localize(document.querySelector('.window-actions'));localize($('camera'));localize($('panel-running'));$('reward-dot').hidden=!rewardQueue(state).length&&!highlight(state);document.body.classList.toggle('paused',state.paused);updateScene(sceneState(),decorPreview?'full':state.settings.camera||'full');
 if(previous&&previous.noteSequence!==state.noteSequence&&state.notes[0]?.kind==='trained'){if(state.focus.phase!=='work')chime();if(!state.settings.onboarding?.hidden&&!progress(previous).steps[1].done&&progress(state).steps[1].done)trainingNotice='伙伴记住你的做法了';}
 if(previous&&!progress(previous).complete&&progress(state).complete&&!state.settings.onboarding?.hidden)completionPending=true;
 if(p.desktop.saveError&&p.desktop.saveError!==lastSaveError)message(p.desktop.saveError,true);lastSaveError=p.desktop.saveError;
 if(panelName&&panelName!=='brew'&&paneKey!==panelKey())renderPanel(true);updateLive();updateNotice();refreshChrome();
}
function focusable(){return [...$('panel').querySelectorAll('button:not(:disabled),input:not(:disabled),[tabindex="0"]')].filter(el=>el.getClientRects().length);}
function openPanel(name,trigger){if(!state)return;stopPour(false);if(!panelName)returnFocus=trigger||document.activeElement;if(name==='brew'){brewStep='mix';draftName='';amount=flavor==='plain'?20:0;}if(name==='shop'&&panelName!=='shop'){shopTab='unlock';decorIntroPrepared=false;decorIntroVisible=false;}if(name==='bakery')bakeryTab=trigger?.dataset.worldId==='prep'&&has(state,'prep')?'prep':'display';panelName=name;hoverTarget=null;clearTimeout(hoverTimer);clearNotice();$('shop').inert=true;document.querySelector('.window-actions').inert=true;$('panel').hidden=false;document.body.classList.add('panel-open');$('panel-message').hidden=true;renderPanel();$('back').focus();refreshChrome();if(name==='notebook')void cmd('read');}
function closePanel(){stopPour(false);panelName=null;$('panel').hidden=true;$('shop').inert=false;document.querySelector('.window-actions').inert=false;document.body.classList.remove('panel-open','panel-shop');$('panel-message').hidden=true;if(returnFocus?.isConnected&&!returnFocus.disabled)returnFocus.focus({preventScroll:true});else $('menu-button').focus({preventScroll:true});returnFocus=null;updateNotice();refreshChrome();if(purchaseToShow){showPurchase(purchaseToShow);purchaseToShow=null;}}
function renderPanel(keep=false){if(!panelName)return;$('panel').dataset.page=panelName;document.body.classList.toggle('panel-shop',panelName==='shop');const content=$('panel-content'),scroll=content.scrollTop,active=document.activeElement,activeKey=active?.id||active?.dataset.key||active?.dataset.collect||active?.dataset.train;
 const titles={story:REGULARS[storyId].name+' · '+chapter(state,storyId)+'/4',journey:'开店小记',brew:brewStep==='mix'?'调一杯 · '+titleFor(flavor):brewStep==='taste'?'调一杯 · 试饮':savedRecipe?.reused?'调一杯 · 已复用':'调一杯 · 已保存',menu:'今天的黑板',staff:'一起照顾小店',shop:'把小店变成喜欢的样子',notebook:'小店手记',bakery:'今日烘焙 · 近看',settings:'小店设置'};$('panel-title').textContent=titles[panelName];document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('active',b.dataset.panel===panelName));$('panel-actions').innerHTML='';content.innerHTML=({story:renderStory,journey:()=>{footer('<button class="secondary" data-onboarding="hide">收起提示</button><button class="primary" data-back>回小店</button>');return journeyView(state);},brew:renderBrew,menu:renderMenu,staff:renderStaff,shop:renderShop,notebook:renderNotebook,settings:renderSettings,bakery:()=>bakeryView(state,bakeryTab)}[panelName])();paneKey=panelKey();localize($('panel'));content.scrollTop=keep?scroll:0;if(panelName==='brew')bindBrew();if(panelName==='bakery')paintBakery($('bakery-canvas'),state,bakeryTab).catch(()=>message('点心画面暂时没有载入。',true));updateLive();if(keep&&activeKey){const el=document.getElementById(activeKey)||[...$('panel').querySelectorAll('button')].find(b=>b.dataset.key===activeKey||b.dataset.collect===activeKey||b.dataset.train===activeKey);if(el&&!el.disabled)el.focus({preventScroll:true});}}
function footer(html){$('panel-actions').innerHTML=html;}
function brewSteps(){const keys=['mix','taste','done'];return '<div class="brew-steps" aria-label="制作进度">'+[titleFor(flavor),'试饮','写上黑板'].map((name,i)=>'<span class="'+(brewStep===keys[i]?'current':'')+'" '+(brewStep===keys[i]?'aria-current="step"':'')+'><b>'+(i+1)+'</b>'+name+'</span>').join('')+'</div>';}
function renderBrew(){
 const steps=brewSteps();
 if(brewStep==='done'){footer('<button class="secondary" data-panel="staff">教给伙伴</button><button class="primary" data-back>回小店</button>');const shared=savedRecipe.handoff,waiting=shared==='reserved';
 if(savedRecipe.reused)return steps+'<div class="result-saved">'+productArt('ice'+savedRecipe.milk,savedRecipe.flavor)+'<div><small>已在黑板上</small><h2 class="saved-name" translate="no">'+esc(drink(savedRecipe.name))+'</h2><p>沿用原配方，保留伙伴熟练度。</p></div></div><button class="secondary wide" data-brew-step="mix">试试别的做法</button>';
 const response=waiting?'留了试饮，等她下次来。':savedRecipe.milk===1?'“就这个味儿！下回还点它。”':esc(tasting(savedRecipe.amount,savedRecipe.flavor).lin);
 if(shared)return steps+'<div class="result-saved first-cup"><div class="share-art">'+productArt('ice'+savedRecipe.milk,savedRecipe.flavor)+portraitArt('lin')+'</div><div><small>'+(waiting?'给林阿姨留的一杯':shared==='sample'?'林阿姨尝了一小口':'林阿姨接过第一杯')+'</small><h2 class="saved-name" translate="no">'+esc(drink(savedRecipe.name))+'</h2><p>'+response+'</p></div></div><button class="secondary wide" data-brew-step="mix">再试一个做法</button>';
 return steps+'<div class="result-saved">'+productArt('ice'+savedRecipe.milk,savedRecipe.flavor)+'<div><small>新招牌，写好啦</small><h2 class="saved-name" translate="no">'+esc(drink(savedRecipe.name))+'</h2><p>伙伴会开始卖这杯。</p></div></div><button class="secondary wide" data-brew-step="mix">再试一个做法</button>';}
 if(brewStep==='taste'){
  const t=tasting(amount,flavor),same=matchRecipe(state,flavor,t.level);
  if(same){
   const active=same.id===state.activeRecipe;
   footer('<button class="secondary" data-brew-step="mix">再调一下</button><button class="primary" '+(active?'data-back>已在售 · 回小店':'id="save-recipe">免费换上')+'</button>');
   return steps+'<div class="result-saved">'+productArt('ice'+same.milk,flavor)+'<div><small>'+FLAVORS[flavor].label+' · '+methodName(flavor,t.level)+' · 已收录</small><h2 class="saved-name" translate="no">'+esc(drink(same.name))+'</h2><p>同款只记一份，不再扣材料费。</p></div></div>';
  }
  footer('<button class="secondary" data-brew-step="mix">再调一下</button><button class="primary" id="save-recipe">写上黑板 · ¥'+t.cost+'</button>');return steps+'<div class="tasting-grid">'+[['lin','林阿姨',t.lin],flavor==='filter'?['chen','程书安',t.chen]:['yu','余小雨',t.yu]].map(([id,name,quote])=>'<article class="tasting"><div class="taste-person"><span class="portrait">'+portraitArt(id)+'</span>'+name+'</div><p>'+esc(quote)+'</p></article>').join('')+'</div><label class="field" for="recipe-name">给这杯取个名字<input id="recipe-name" type="text" maxlength="14" value="'+esc(draftName||drink(t.name))+'" placeholder="最多 14 个字" autocomplete="off"></label>';}
 footer((flavor==='plain'?'<button class="secondary pour" id="pour">按住添奶</button>':'<button class="secondary" id="craft-action">开始</button>')+'<button class="primary" id="taste">尝一口 →</button>');const picks='<div class="flavor-picks" role="group" aria-label="咖啡风味">'+Object.entries(FLAVORS).map(([id,f])=>'<button data-flavor="'+id+'" aria-pressed="'+(flavor===id)+'">'+productArt('ice2',id)+f.label+'</button>').join('')+'</div>';
 if(flavor!=='plain')return steps+picks+workshop(flavor);
 return steps+picks+'<div class="brew-stage"><div class="brew-counter" id="brew-counter">'+pitcherArt()+brewCup(amount,'brew-cup',flavor)+'</div><div class="milk-controls"><label class="field" for="milk">慢慢添奶<input type="range" id="milk" min="15" max="100" value="'+amount+'" step="1" aria-label="调整牛奶量"></label><div class="range-labels"><span>咖啡香</span><span>奶香</span></div><p class="brew-help" id="brew-caption">'+(FLAVORS[flavor].hint||'林阿姨想喝轻奶冰咖。')+'</p></div></div>';
}
function renderMenu(){footer('<button class="secondary" data-panel="staff">教给伙伴</button><button class="primary" data-panel="brew">再调一杯</button>');return menuView(state,menuTab);}
function renderStaff(){footer('<button class="secondary" data-panel="menu">今天的搭配</button><button class="primary" data-back>回小店</button>');return staffView(state);}
function renderShop(){footer('<button class="secondary" data-panel="menu">今天的菜单</button><button class="primary" data-back>回小店</button>');if(shopTab==='decor'&&!decorIntroPrepared){decorIntroPrepared=true;decorIntroVisible=!state.settings.onboarding?.decorIntroSeen;if(decorIntroVisible)rememberHint('decor-intro');}const html=shopView(state,shopTab,decorSlot);return shopTab==='decor'&&decorIntroVisible?html.replace('</nav>','</nav><p class="feature-intro">可以先放进店里看看，试摆不花钱。</p>'):html;}
function renderNotebook(){
 const tabs='<nav class="subtabs" aria-label="手记分类">'+[['gifts','心意'],['guests','熟客'],['notes','记录']].map(([key,title])=>`<button data-notebook="${key}" class="${notebookTab===key?'active':''}">${title}</button>`).join('')+'</nav>';
 if(notebookTab==='guests')return tabs+regularsView(state);
 if(notebookTab==='notes')return tabs+recentView(state)+state.letters.filter(l=>!l.done).map(l=>`<article class="card"><h2>${esc(l.title)}</h2><p class="smallprint">${esc(l.text)}</p><button class="secondary" data-panel="${l.action}">去看看</button></article>`).join('')+state.notes.slice(0,12).map(n=>`<article class="entry"><small>第 ${n.day??state.day} 天</small><h2>${esc(n.title)}</h2><p>${esc(n.text)}</p></article>`).join('');
 const q=rewardQueue(state);const cards=q.length?q.map(p=>`<article class="card row"><span class="gift-card-art">${itemArt(p.guest?'parcel_'+p.guest:p.kind)}</span><div class="grow"><h2>${p.guest?CUSTOMERS[p.guest].name+'的心意':p.employee?EMPLOYEES[p.employee].name+'的练习出品':'客人的小费罐'}</h2><small>${p.money?'零钱 ¥'+p.money:'尝过后继续营业'}${p.count>1?' · '+p.count+' 份':''}</small></div><button class="secondary" data-collect="${p.target}">收好</button></article>`).join(''):'<p class="empty-note">心意都收好了，伙伴继续照看小店。</p>';
 const album=Object.entries(GIFTS).map(([id,g])=>`<div class="gift-tile ${state.collection.decor.includes(id)?'':'empty'}">${itemArt(id)}${g.name}</div>`).join('');
 return tabs+`<div class="ledger"><span>零钱 <b id="cash">¥${state.cash}</b></span><small>自动售出 <span id="total-cups">${state.served}</span> 杯</small></div>${state.stories.recent.length?'<button class="story-latest" data-event="'+(highlight(state)||state.stories.recent[0]).serial+'">'+esc(headline(highlight(state)||state.stories.recent[0]))+'　›</button>':''}${cards}<div class="gift-grid">${album}</div><button class="plain-link journal-entry" data-panel="journey">开店小记</button>`;
}
function skyButtons(key,options){
 const current=state.settings[key]||'auto';
 return '<div class="sky-picks">'+Object.entries(options).map(([v,label])=>'<button data-sky="'+key+'" data-value="'+v+'" aria-pressed="'+(v===current)+'">'+label+'</button>').join('')+'</div>';
}
function renderSettings(){return '<div class="setting-row lang-picker"><span>Language</span><button translate="no" data-locale="zh-CN" aria-pressed="'+!en()+'">中文</button><button data-locale="en" aria-pressed="'+en()+'">English</button></div>'+clockSettings(state.focus)+`<div class="setting-row"><span>窗外</span>${skyButtons('weather',{auto:'自动',clear:'晴天',rain:'下雨',snow:'下雪'})}</div><div class="setting-row"><span>光线</span>${skyButtons('daylight',{auto:'自动',清晨:'清晨',午后:'午后',黄昏:'黄昏',灯下:'夜晚'})}</div><div class="setting-row"><span>自动营业</span><button data-command="pause">${state.paused?'继续营业':'休息一会儿'}</button></div><div class="setting-row"><span>轻声音效</span><button data-command="sound">${state.settings.muted?'打开声音':'保持安静'}</button></div><div class="setting-row"><span>始终置顶</span><button data-window="pin">${packet.desktop.pinned?'取消置顶':'开启置顶'}</button></div><div class="setting-row"><span>开店教学</span><button data-panel="journey">查看小记</button><button data-onboarding="show">显示提示</button><button data-onboarding="hide">收起</button></div><div class="setting-row"><span>明确改变窗口尺寸</span><button data-size="small">320×230</button><button data-size="regular">520×320</button></div><div class="setting-row"><span>缩小到桌面</span><button data-window="mini">迷你咖啡钟</button></div><div class="setting-row"><span>暂时藏起小店</span><button data-window="hide">收进托盘</button></div><p class="smallprint">向下箭头缩成咖啡杯。拖动杯子换位置，点击还原，右键控制计时。拖住顶栏移动，拖动边缘缩放。顶部“看吧台 / 看全店”只换视角，不改变窗口大小。</p><p class="smallprint">自动光线跟随当地时间，自动天气按季节变化。隐藏时继续营业，关闭后最多补算 2 小时。v0.18.1 · 本机保存 · 默认静音。</p>`;}
function bindBrew(){if(brewStep!=='mix'){$('recipe-name')?.addEventListener('input',e=>{draftName=e.target.value;});return;}if(flavor!=='plain'){bindCraft(flavor,state,amount,v=>{amount=v;});return;}adjustMilk(amount);$('milk').addEventListener('input',e=>adjustMilk(Number(e.target.value)));const pour=$('pour');pour.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();pour.focus();pour.setPointerCapture(e.pointerId);pouring=true;pourStart=lastPour=performance.now();$('brew-counter').classList.add('pouring');requestAnimationFrame(pourFrame);});pour.addEventListener('pointerup',()=>stopPour(true));pour.addEventListener('pointercancel',()=>stopPour(false));pour.addEventListener('lostpointercapture',()=>stopPour(false));pour.addEventListener('click',e=>{if(e.detail===0)adjustMilk(Math.min(100,amount+8));});}
function adjustMilk(value){amount=Math.round(value*10)/10;if(!$('milk'))return;$('milk').value=amount;$('brew-counter').innerHTML=pitcherArt()+brewCup(amount,'brew-cup',flavor);localize($('brew-counter'));$('brew-caption').textContent=tr(amount>94?'快到杯沿了，少倒一点。':(['轻奶','均衡','浓奶'][tasting(amount,flavor).level-1]+' · '+(matchRecipe(state,flavor,tasting(amount).level)?'已收录，免费复用':state.recipes.length?'松手就停。':'林阿姨想喝轻奶。')));}
function pourFrame(now){if(!pouring||!$('milk'))return;adjustMilk(Math.min(100,amount+(now-lastPour)*.021));lastPour=now;if(amount<100)requestAnimationFrame(pourFrame);else stopPour(false);}
function stopPour(tap){if(!pouring)return;pouring=false;if(tap&&performance.now()-pourStart<130)adjustMilk(Math.min(100,amount+8));$('brew-counter')?.classList.remove('pouring');}
function updateLive(){if(!state)return;if($('cash'))$('cash').textContent='¥'+state.cash.toLocaleString('zh-CN');if($('total-cups'))$('total-cups').textContent=state.served;document.querySelectorAll('[data-cost]').forEach(el=>{const cost=Number(el.dataset.cost);el.textContent=tr(state.cash<cost?'还差 ¥'+(cost-state.cash):'买下就用');});for(const [id,e] of Object.entries(state.employees)){if($('staff-status-'+id))$('staff-status-'+id).textContent=tr(stageLabel(state,id));if(e.training&&$('training-bar-'+id)){$('training-bar-'+id).style.width=(1-e.training.remaining/e.training.total)*100+'%';const name=e.training.kind==='snack'?SNACKS[e.training.snack].name:recipe(state,e.training.recipe).name;$('training-label-'+id).textContent=tr('练「'+name+'」 · '+e.training.remaining+' 秒');}}}

async function handleClick(e){const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.collect){const r=await cmd('collect',{target:b.dataset.collect});if(r.pickup){showPickup(r.pickup);chime();const text=r.pickup.kind==='practice'?(r.pickup.snack?'小吃尝过了，伙伴已经学会':'这杯尝过了，伙伴会继续练'):r.pickup.kind==='gift'?r.pickup.title+' · +¥'+r.pickup.money:'小费收好 · +¥'+r.pickup.money;message(text);}}
 else if(b.id==='story-notice'||b.dataset.worldId==='letter')openMemory(noticeEvent.id,noticeEvent);
 else if(b.dataset.story){
  openMemory(b.dataset.story,null,b.dataset.worldId==='reading');
 }
 else if(b.dataset.event){
  const event=state.stories.recent.find(p=>p.serial===Number(b.dataset.event));
  if(event){openMemory(event.id,event);await cmd('storySeen',{serial:state.stories.serial});}
 }
 else if(b.dataset.regulars!==undefined){notebookTab='guests';openPanel('notebook');}
 else if(b.dataset.make){flavor=b.dataset.make;openPanel('brew');}
 else if(b.dataset.pairing!==undefined){menuTab='snack';openPanel('menu');}
 else if(b.dataset.book){await cmd('book',{book:b.dataset.book});}
 else if(b.dataset.pet){petCat();chime();}
 else if(b.dataset.length){await cmd('focus',{action:b.dataset.length,value:Number(b.dataset.min)});}
 else if(b.dataset.sky){await cmd('sky',{key:b.dataset.sky,value:b.dataset.value});}
 else if(b.dataset.lessonAction)openLesson(b.dataset.lessonAction);
 else if(b.dataset.onboarding){await cmd('onboarding',{action:b.dataset.onboarding});if(b.dataset.onboarding==='hide'||b.dataset.onboarding==='finish'){if(panelName==='journey')closePanel();}refreshChrome();}
 else if(b.dataset.preview)startPreview(b.dataset.preview,b.dataset.part);
 else if(b.dataset.previewCancel!==undefined)endPreview();
 else if(b.dataset.previewCompare!==undefined){previewOriginal=!previewOriginal;refreshChrome();updateScene(sceneState(),'full');if(!previewPart)highlightDecor(decorPreview);$('decor-preview').querySelector('[data-preview-compare]').focus();}
 else if(b.dataset.previewConfirm!==undefined){if(previewBusy||!decorPreview)return;const id=decorPreview,d=DECOR[id],owned=state.shop.owned.includes(id),part=previewPart;if(part&&!owned)return;previewBusy=true;refreshChrome();const r=await cmd(owned?'equip':'purchase',owned?{slot:part?'part:'+part:d.slot,id}:{kind:'decor',id});previewBusy=false;if(!r.error){endPreview(false);if(!part)showPurchase({id,kind:'decor'});message(d.name+(part?PARTS[part]:'')+'已经换上。');}else refreshChrome();}
 else if(b.dataset.goalId){const r=await cmd('goal',{goal:{kind:b.dataset.goalKind,id:b.dataset.goalId}});if(!r.error)message('记下了，伙伴会帮你慢慢攒。');}
 else if(b.dataset.goalClear!==undefined)await cmd('goal',{goal:null});
 else if(b.dataset.goalOpen!==undefined)openGoal();
 else if(b.dataset.panel)openPanel(b.dataset.panel,b);
 else if(b.dataset.back!==undefined||b.id==='back')closePanel();
 else if(b.dataset.train){const r=await cmd('train',{employee:b.dataset.train,target:b.dataset.target||'drink'});if(!r.error){renderPanel(true);message('伙伴开始练习，你可以先忙别的。');}}
 else if(b.dataset.activate){const r=await cmd('activate',{recipe:b.dataset.activate});if(!r.error){renderPanel(true);message('这杯已经换上黑板。');}}
 else if(b.dataset.locale){await cmd('language',{language:b.dataset.locale});document.querySelector('[data-locale="'+b.dataset.locale+'"]')?.focus({preventScroll:true});}
 else if(b.dataset.command)await cmd(b.dataset.command);
 else if(b.dataset.window)await windowAction(b.dataset.window);
 else if(b.dataset.size)await windowAction('size',b.dataset.size);
 else if(b.dataset.buy){b.disabled=true;const r=await cmd('purchase',{id:b.dataset.buy,kind:b.dataset.buyKind});if(r.purchase){purchaseToShow=r.purchase;chime();message(r.purchase.name+(r.purchase.kind==='decor'?'已经换上。':'已经解锁，现在就能用。'));}else if(b.isConnected)b.disabled=false;}
 else if(b.dataset.equip){const r=await cmd('equip',{slot:b.dataset.slot,id:b.dataset.equip==='original'?null:b.dataset.equip});if(!r.error){if(b.dataset.equip!=='original')purchaseToShow={id:b.dataset.equip,kind:'decor'};message('已经换好，没有花钱。');}}
 else if(b.dataset.snack){const r=await cmd('snack',{id:b.dataset.snack==='none'?null:b.dataset.snack});if(!r.error&&panelName!=='bakery')message('下一位客人会看到新的搭配。');}
 else if(b.dataset.service){const r=await cmd('service',{value:b.dataset.service});if(!r.error&&panelName!=='story')message('新来的客人按这个方式接待。');}
 else if(b.dataset.shopTab){shopTab=b.dataset.shopTab;$('panel-message').hidden=true;renderPanel();}
 else if(b.dataset.decorSlot){decorSlot=b.dataset.decorSlot;$('panel-message').hidden=true;renderPanel();}
 else if(b.dataset.menuTab){menuTab=b.dataset.menuTab;$('panel-message').hidden=true;renderPanel();}
 else if(b.dataset.bakeryTab){bakeryTab=b.dataset.bakeryTab;renderPanel();}
 else if(b.dataset.notebook){notebookTab=b.dataset.notebook;renderPanel();}
 else if(b.dataset.flavor){stopPour(false);if(flavor!==b.dataset.flavor){draftName='';flavor=b.dataset.flavor;amount=flavor==='plain'?20:0;}else return;renderPanel();document.querySelector('[data-flavor="'+flavor+'"]').focus({preventScroll:true});}
 else if(b.dataset.brewStep){stopPour(false);if(brewStep==='done'){draftName='';amount=flavor==='plain'?20:0;}brewStep=b.dataset.brewStep;renderPanel();}
 else if(b.id==='taste'){stopPour(false);if(tasting(amount,flavor).spill){message('这杯有点满了，少倒一点再尝。',true);return;}brewStep='taste';renderPanel();($('recipe-name')||$('panel-actions').querySelector('button')).focus();}
 else if(b.id==='save-recipe'){if(saving||composing)return;saving=true;b.disabled=true;const r=await cmd('recipe',{amount,flavor,name:en()&&$('recipe-name')?.value===drink(tasting(amount,flavor).name)?'':$('recipe-name')?.value});saving=false;if(!r.error){if(panelName!=='brew'||!b.isConnected)return;savedRecipe={...r.recipe,handoff:r.handoff,reused:r.reused};brewStep='done';chime();renderPanel();$('panel-actions').querySelector('button').focus();}else b.disabled=false;}
 else if(b.id==='camera'){clearNotice();await cmd('camera');}
 else if(b.id==='pin')await windowAction('pin');
 else if(b.id==='hide'){stopPour(false);await windowAction('mini');}
 else if(b.id==='quit')await windowAction('quit');
 else if(b.id==='dismiss-notice'){const wasGuide=noticeKind==='guide';clearNotice();if(wasGuide)await cmd('onboarding',{action:'hide'});}
}
document.addEventListener('click',handleClick);
document.addEventListener('compositionstart',()=>{composing=true;});document.addEventListener('compositionend',()=>{composing=false;});
document.addEventListener('keydown',e=>{if(e.isComposing||composing||e.keyCode===229)return;if(e.key==='Escape'){e.preventDefault();decorPreview?endPreview():panelName?closePanel():clearNotice();return;}if(panelName&&e.key==='Tab'){const list=focusable();if(!list.length){e.preventDefault();return;}const first=list[0],last=list.at(-1),active=document.activeElement;if(e.shiftKey&&(active===first||!$('panel').contains(active))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(active===last||!$('panel').contains(active))){e.preventDefault();first.focus();}}});
window.addEventListener('blur',()=>stopPour(false));document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPour(false);});
document.addEventListener('pointerover',e=>{const b=e.target.closest('[data-hint]');if(!b||panelName)return;clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{if(b.isConnected&&!panelName){hoverTarget=b;updateNotice();syncCue();}},250);});document.addEventListener('pointerout',e=>{if(e.target.closest('[data-hint]')){clearTimeout(hoverTimer);hoverTarget=null;updateNotice();syncCue();}});
$('shop').addEventListener('pointerenter',()=>{pointerInside=true;maybeHints(true);});$('shop').addEventListener('pointerleave',()=>{pointerInside=false;});
window.addEventListener('focus',returned);
document.addEventListener('pointermove',returned,{passive:true});
document.addEventListener('pointerdown',()=>{lastInteraction=Date.now()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)returned()});
window.cafe.onUpdate(receive);try{receive(await window.cafe.snapshot());}catch{announce('小店还在准备，请稍等。','error',6000);}
