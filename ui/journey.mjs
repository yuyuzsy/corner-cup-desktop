import {progress} from '../onboarding.mjs';
import {goalProgress} from '../shop.mjs';
import {portraitArt} from './pixel-art.mjs';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function journeyView(s){
 const p=progress(s);
 return `<div class="journey-intro"><span class="portrait">${portraitArt('lin')}</span><div><h2>${p.complete?'这家小店，有你的样子了':'从一杯咖啡开始'}</h2><small>${p.done} / ${p.total} 件小事 · 随时收起，进度会记住</small></div></div>`+[...p.steps.filter(x=>!x.done),...p.steps.filter(x=>x.done)].map((step)=>`<article class="card lesson ${step.done?'lesson-done':''}" data-lesson="${step.id}"><div class="row"><span class="lesson-number" aria-label="${step.done?'已完成':'未完成'}">${step.done?'✓':p.steps.findIndex(x=>x.id===step.id)+1}</span><h2 class="grow">${step.title}</h2><button class="secondary" data-lesson-action="${step.action}">${step.done?'再看看':step.label}</button></div><p>${step.speaker}：${esc(step.text)}</p></article>`).join('')+'<p class="smallprint">不用一直盯着小店。售卖收入自动到账，想收心意或换个样子时，再回来坐坐。</p>';
}
export function savingCard(s){const g=goalProgress(s);if(!g)return'';return `<section class="saving-card" aria-label="攒钱目标"><div class="row"><h2 class="grow">正在攒：${esc(g.name)}</h2><button data-goal-clear>取消目标</button></div><progress value="${g.saved}" max="${g.price}" aria-label="已攒 ¥${g.saved}，目标 ¥${g.price}"></progress><div class="row"><small class="grow">${g.need|| (g.remaining?'还差 ¥'+g.remaining+' · 伙伴会慢慢攒':'钱够了，喜欢就买下吧')}</small><button class="secondary" data-goal-open>去看看</button></div></section>`;}
