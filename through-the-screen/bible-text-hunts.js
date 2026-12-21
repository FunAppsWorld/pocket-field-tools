(function(){'use strict';
const cards=[...document.querySelectorAll('[data-clue]')],picker=document.getElementById('hunt-picker');if(!picker||cards.length<5)return;
const board=picker.querySelector('[data-board]'), status=picker.querySelector('[data-round-status]'), manual=picker.querySelector('[data-round-manual]'), finish=picker.querySelector('[data-finish]'), filter=document.getElementById('hunt-search'), count=document.getElementById('hunt-count');
const params=new URLSearchParams(location.search);const requested=(params.get('round')||'').split('.').slice(0,8).filter(s=>/^(?:[1-9]|[1-3][0-9]|4[0-7])$/.test(s)).map(x=>Number(x)-1);
const valid=[...new Set(requested)];let selected=valid.length===5?valid:[0,1,2,3,4];
function element(tag,txt,attr){const e=document.createElement(tag);if(txt)e.textContent=txt;for(const [k,v] of Object.entries(attr||{}))e.setAttribute(k,v);return e;}
function announce(msg){status.textContent=msg;manual.hidden=true;}
function completion(){let n=board.querySelectorAll('input:checked').length;finish.hidden=n!==5;picker.querySelector('[data-found]').textContent=n+' of 5 found';}
function show(){
 board.replaceChildren();
 for(const i of selected){const c=cards[i],row=element('li'),title=c.querySelector('h2').textContent,label=element('label'),check=element('input',null,{type:'checkbox'}),ref0=c.querySelector('[data-passage]'),link=element('a','Open '+ref0.textContent,{href:ref0.href,target:'_blank',rel:'noopener noreferrer'});
 label.append(check,element('span','Found: '+title));check.addEventListener('change',completion);row.append(label,element('p',c.querySelector('[data-prompt]').textContent),link);
 const answer=element('details'),summary=element('summary','Check the answer');answer.append(summary,element('p',c.querySelector('[data-answer]').textContent));row.append(answer);board.append(row);}
 for(const [i,c] of cards.entries()){const t=c.querySelector('[data-pick]'); t.hidden=false;t.setAttribute('aria-pressed',String(selected.includes(i)));t.textContent=selected.includes(i)?'In this round':'Use as next clue';}
 completion();
}
function fresh(){let pool=cards.map((_,i)=>i).filter(i=>!selected.includes(i));const next=[];for(let k=0;k<5;k++){const n=Math.floor(Math.random()*pool.length);next.push(pool.splice(n,1)[0]);}selected=next;show();announce('New round ready. Previous checkmarks were reset.');}
picker.querySelector('[data-new]').addEventListener('click',fresh);
picker.querySelector('[data-print]').addEventListener('click',()=>window.print());
picker.querySelector('[data-share-round]').addEventListener('click',async()=>{const u=new URL(location.href);u.search='';u.searchParams.set('round',selected.map(i=>i+1).join('.'));u.hash='hunt-picker';try{if(navigator.share){await navigator.share({title:'Five-clue Bible scavenger hunt',url:u.href});announce('Share sheet opened.');}else{await navigator.clipboard.writeText(u.href);announce('Round link copied, without answers or checkmarks.');}}catch(e){if(e.name==='AbortError')return;manual.hidden=false;manual.value=u.href;manual.select();status.textContent='Select and copy the round link.';}});
for(const [i,c] of cards.entries())c.querySelector('[data-pick]').addEventListener('click',()=>{if(selected.includes(i)){announce('That clue is already in this round.');return;}selected=selected.slice(1).concat(i);show();announce('Clue added at the end of the round. Checkmarks reset.');});
if(filter){filter.disabled=false;filter.addEventListener('input',()=>{const q=filter.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let n=0;for(const c of cards){c.hidden=!q.every(t=>c.querySelector('.clue-text').textContent.toLowerCase().includes(t));if(!c.hidden)n++;}count.textContent=n+' of '+cards.length+' clues';});}
show();picker.hidden=false;
})();