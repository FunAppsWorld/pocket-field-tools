(function(){'use strict';
const cards=[...document.querySelectorAll('[data-verse-card]')],field=document.querySelector('#verse-filter'),count=document.querySelector('#verse-count'),dialog=document.getElementById('verse-workshop');
if(field){field.disabled=false;field.addEventListener('input',()=>{const tokens=field.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let n=0;for(const c of cards){c.hidden=!tokens.every(t=>c.querySelector('.verse-source').textContent.toLowerCase().includes(t));if(!c.hidden)n++;}count.textContent=n+' of '+cards.length+' verses';});}
if(!dialog||typeof dialog.showModal!=='function')return;
const q=s=>dialog.querySelector(s),readout=q('[data-display]'),draft=q('textarea'),status=q('[data-work-status]'),result=q('[data-work-result]'), next=q('[data-work-next]'), heading=q('h2'), help=q('[data-work-hint]'), source=q('[data-work-source]');
let verse='',trigger=null;
const words=s=>(s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+(?:[’'][\p{L}\p{N}]+)*/gu)||[]).map(x=>x.replace(/’/g,"'"));
const inOrder=(a,b)=>{let p=new Uint16Array(b.length+1);for(const x of a){const c=new Uint16Array(b.length+1);for(let j=1;j<=b.length;j++)c[j]=x===b[j-1]?p[j-1]+1:Math.max(p[j],c[j-1]);p=c;}return p[b.length];};
function mode(which){for(const b of dialog.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===which));readout.textContent=which==='read'?verse:which==='initial'?verse.replace(/[\p{L}\p{N}]+(?:[’'][\p{L}\p{N}]+)*/gu,w=>Array.from(w)[0]+'…'): 'Verse hidden. Say it aloud or type what you remember.';}
for(const m of dialog.querySelectorAll('[data-mode]'))m.addEventListener('click',()=>mode(m.dataset.mode));
for(const c of cards){
 const open=c.querySelector('[data-open]'), share=c.querySelector('[data-share]'), reply=c.querySelector('[data-share-status]'), fallback=c.querySelector('[data-fallback]');
 open.hidden=false;open.addEventListener('click',()=>{trigger=open;verse=c.querySelector('[data-verse]').textContent.trim();heading.textContent=c.querySelector('[data-ref]').textContent;help.textContent=c.querySelector('[data-cue]').textContent;source.href=c.querySelector('[data-ref]').href;draft.value='';status.textContent='';result.hidden=true;next.hidden=true;setReviewDate();mode('read');dialog.showModal();});
 share.hidden=false;share.addEventListener('click',async()=>{const u=new URL(location.href);u.search='';u.hash=c.id;fallback.hidden=true;try{if(navigator.share){await navigator.share({title:c.querySelector('[data-ref]').textContent+' · Scripture recall',url:u.href});reply.textContent='Share sheet opened.';}else{await navigator.clipboard.writeText(u.href);reply.textContent='Drill link copied.';}}catch(e){if(e.name==='AbortError')return;fallback.hidden=false;fallback.value=u.href;fallback.select();reply.textContent='Select and copy this drill link.';}});
}

const reviewDate=q('[data-review-date]'), reviewStatus=q('[data-review-status]'), reviewButton=q('[data-review-calendar]');
const zero=n=>String(n).padStart(2,'0');
function setReviewDate(){if(!reviewDate||!reviewStatus)return;const d=new Date();d.setDate(d.getDate()+1);reviewDate.value=d.getFullYear()+'-'+zero(d.getMonth()+1)+'-'+zero(d.getDate());reviewStatus.textContent='';}
function escIcal(s){return s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
function foldIcal(s){let out='',line='',n=0;const e=new TextEncoder();for(const c of s){const k=e.encode(c).length;if(n+k>73){out+=line+'\r\n';line=' ';n=1;}line+=c;n+=k;}return out+line;}
function reviewCalendar(date,card,reference,cue,link,stamp){
 if(!/^(20\d{2})-(\d{2})-(\d{2})$/.test(date))throw Error('Choose a valid review date.');
 const first=new Date(date+'T00:00:00Z');if(!Number.isFinite(+first)||first.toISOString().slice(0,10)!==date||date>'2099-12-27')throw Error('Choose a valid review date.');
 const number=d=>d.toISOString().slice(0,10).replaceAll('-','');
 const lines=['BEGIN:VCALENDAR','PRODID:-//Honest Little Apps//Verse Recall Review//EN','VERSION:2.0','CALSCALE:GREGORIAN'];
 for(const offset of [0,3]){const st=new Date(+first+offset*86400000),en=new Date(+st+86400000);lines.push('BEGIN:VEVENT','UID:review-'+card+'-'+number(st)+'@funappsworld.github.io','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+number(st),'DTEND;VALUE=DATE:'+number(en),'SUMMARY:'+escIcal('Recall '+reference+' without looking'),'DESCRIPTION:'+escIcal('Say what you remember, then open the drill to check.\nMemory cue: '+cue+'\nDrill: '+link),'URL:'+link,'TRANSP:TRANSPARENT','END:VEVENT');}
 lines.push('END:VCALENDAR');return lines.map(foldIcal).join('\r\n')+'\r\n';
}
if(reviewButton)reviewButton.addEventListener('click',()=>{
 if(!trigger)return;const card=trigger.closest('[data-verse-card]');if(!card||!reviewDate)return;
 try{const link=new URL('#'+card.id,document.querySelector('link[rel=canonical]').href).href;const stamp=new Date().toISOString().replace(/[-:]|\.\d{3}/g,'');
 const cal=reviewCalendar(reviewDate.value,card.id,heading.textContent,help.textContent,link,stamp);
 const url=URL.createObjectURL(new Blob([cal],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='review-'+card.id+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);reviewStatus.textContent='Calendar file ready. Open it to add the two dates.';
 }catch(e){reviewStatus.textContent=e.message||'Could not create the calendar file.';}
});

q('[data-check]').addEventListener('click',()=>{const attempt=words(draft.value);if(!attempt.length){status.textContent='Type a few words you remember, or tap “Show the verse again”.';return;}
const original=words(verse), n=original.length, hits=inOrder(attempt,original);
status.textContent=hits===n&&attempt.length===n?'All '+n+' words in order.':hits+' of '+n+' verse words in order. Punctuation and capitalization don’t count.';result.textContent=verse;result.hidden=false;next.hidden=false;});
q('[data-show]').addEventListener('click',()=>{mode('read');status.textContent='Verse revealed for self-check.';next.hidden=false;});
q('[data-close]').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{draft.value='';status.textContent='';trigger?.focus({preventScroll:true});});
})();