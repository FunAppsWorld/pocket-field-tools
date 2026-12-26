(function () { 'use strict';
const cards=[...document.querySelectorAll('[data-card]')], input=document.querySelector('#card-filter'), count=document.querySelector('#results');
const clear=()=>{if(input){input.value='';input.dispatchEvent(new Event('input'));}};
if(input){input.addEventListener('input',()=>{const q=input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);let n=0;
for(const c of cards){const content=c.querySelector('.searchable').textContent.toLocaleLowerCase(); c.hidden=!q.every(t=>content.includes(t)); if(!c.hidden)n++;}
count.textContent=n+' of '+cards.length+' cards';});input.disabled=false;}
function reveal() {if(!location.hash)return;let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}const el=document.getElementById(id);
if(el && el.matches('[data-card]')){if(el.hidden){clear();el.scrollIntoView();} for(const c of cards)c.classList.toggle('target-card',c===el);}}
window.addEventListener('hashchange',reveal);reveal();
for(const card of cards){
 const share=card.querySelector('[data-share]'), step=card.querySelector('[data-step]'), done=card.querySelector('[data-done]'), status=card.querySelector('[data-status]'), finish=card.querySelector('[data-finish]');
 share.addEventListener('click',async()=>{const url=new URL(card.querySelector('[data-card-link]').href);const title=card.querySelector('h2').textContent;try{
 if(navigator.share){await navigator.share({title,url:url.href});status.textContent='Share sheet opened.';}
 else if(navigator.clipboard&&isSecureContext){await navigator.clipboard.writeText(url.href);status.textContent='Card link copied.';}
 else{finish.querySelector('[data-manual]').hidden=false;finish.querySelector('[data-manual]').value=url.href;finish.querySelector('[data-manual]').select();status.textContent='Select and copy the link.';}
 }catch(e){if(e.name==='AbortError')return;finish.querySelector('[data-manual]').hidden=false;finish.querySelector('[data-manual]').value=url.href;finish.querySelector('[data-manual]').select();status.textContent='Select and copy the link.';}});
 step.addEventListener('click',()=>{const doneNow=step.getAttribute('aria-pressed')!=='true';step.setAttribute('aria-pressed',String(doneNow));step.textContent=doneNow?'✓ Next step picked':'Pick this next step';done.hidden=!doneNow;if(doneNow)status.textContent='Next step picked. Nothing was saved.';else status.textContent='Selection cleared.';});
 for(const control of [share,step])control.hidden=false;
}
})();