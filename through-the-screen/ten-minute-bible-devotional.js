(function(){'use strict';
const items=[...document.querySelectorAll('[data-session]')],dlg=document.querySelector('#devotion-player'),field=document.querySelector('#devotion-search'),n=document.querySelector('#devotion-count');
if(field){field.disabled=false;field.addEventListener('input',()=>{const q=field.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let count=0;for(const c of items){c.hidden=!q.every(t=>c.querySelector('.lesson-text').textContent.toLowerCase().includes(t));if(!c.hidden)count++;}n.textContent=count+' of '+items.length+' sessions';});}
if(!dlg||typeof dlg.showModal!=='function'||typeof window.makeForgedDevotionalClock!=='function')return;
const player=window.makeForgedDevotionalClock(),ui=Object.fromEntries([...dlg.querySelectorAll('[data-ui]')].map(el=>[el.dataset.ui,el]));
const stageLabels=['Read the passage','Choose one action','Pray quietly'];
const clockDisplay=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
let last='',source=null,trigger=null,loop=null;
function draw(){const t=player.read(), stamp=t.phase+':'+t.done+':'+t.running;ui.time.textContent=clockDisplay(t.remainingSeconds);
 if(stamp!==last){last=stamp;ui.phase.textContent=t.done?'Session ended':stageLabels[t.phase];ui.heading.textContent=t.done?'Keep this rhythm tomorrow':stageLabels[t.phase];ui.text.textContent=t.done?'FORGED begins with Joshua 1:9, one practical action, and quiet prayer. Day 1 is free without starting a trial. Days 2–90 require Premium.':source?.querySelector('[data-step="'+t.phase+'"]').textContent||'';
 ui.passage.hidden=t.done||t.phase!==0;ui.finish.hidden=!t.done;ui.toggle.hidden=t.done;ui.next.hidden=t.done;ui.toggle.textContent=t.running?'Pause timer':t.remainingSeconds===[180,180,240][t.phase]?'Start timer':'Resume timer';ui.next.textContent=t.phase===2?'End session':'Next step';ui.steps.hidden=t.done;
 for(const li of ui.steps.querySelectorAll('li')){if(li.dataset.phase===String(t.phase)&&!t.done)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');}}
 if(t.done&&loop!==null){clearInterval(loop);loop=null;}
}
function open(card,button){source=card;trigger=button;ui.name.textContent=source.querySelector('h2').textContent;const p=source.querySelector('[data-reference]');ui.passage.textContent='Open '+p.textContent+' in a new tab';ui.passage.href=p.href;
 player.reset();last='';draw();dlg.showModal();if(loop!==null)clearInterval(loop);loop=setInterval(draw,250);}
for(const card of items){const play=card.querySelector('[data-play]'),share=card.querySelector('[data-share]'),out=card.querySelector('[data-share-status]'),manual=card.querySelector('[data-share-manual]');
 play.hidden=false;play.addEventListener('click',()=>open(card,play));share.hidden=false;share.addEventListener('click',async()=>{const url=new URL(location.href);url.hash=card.id;url.search='';manual.hidden=true;try{if(navigator.share){await navigator.share({title:card.querySelector('h2').textContent+' · 10-minute Bible devotional',url:url.href});out.textContent='Share sheet opened.';}else{await navigator.clipboard.writeText(url.href);out.textContent='Session link copied.';}}catch(e){if(e.name==='AbortError')return;manual.hidden=false;manual.value=url.href;manual.select();out.textContent='Select and copy the session link.';}});}
 ui.toggle.addEventListener('click',()=>{if(player.read().running)player.pause();else player.start();draw();});
 ui.next.addEventListener('click',()=>{player.next();draw();});
 ui.restart.addEventListener('click',()=>{player.reset();last='';draw();if(loop===null)loop=setInterval(draw,250);});
 ui.close.addEventListener('click',()=>dlg.close());
 dlg.addEventListener('close',()=>{player.pause();if(loop!==null)clearInterval(loop);loop=null;trigger?.focus({preventScroll:true});});
 document.addEventListener('visibilitychange',()=>{if(dlg.open)draw();});
})();