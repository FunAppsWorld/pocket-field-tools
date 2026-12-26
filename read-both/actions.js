(()=>{'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],base=$('link[rel=canonical]').href;
const query=new URLSearchParams(location.search);
const via=query.get('via');
let channel=({clip:'Clip',host:'Host',pair:'Pair',show:'Show',feed:'Feed',week:'Week',game:'Game',link:'Link',church:'Church',directory:'Dir',channel:'Channel'})[via];
if(typeof channel!=='string')channel='Web';
const tag=via==='host'||via==='show'?document.body.dataset.n:'';
for(const el of all('a.store')){
 const u=new URL(el.href);u.searchParams.set('ct','fgBoth'+channel+(tag||''));el.href=u.href;
}
for(const a of all('a.keep'))if(channel!=='Web'){
 const url=new URL(a.href);url.searchParams.set('via',via);a.href=url.href
}
const notice=$('.msg');
const done=()=>{try{return (localStorage.getItem('readBoth1')||'').split(',').filter(Boolean)}catch{return []}};
for(const e of all('[data-entry]'))if(done().includes(e.dataset.entry))e.classList.add('done');
const choices=all('button[data-reply]');
for(const button of choices)button.addEventListener('click',()=>{
 choices.forEach(c=>c.setAttribute('aria-pressed',String(c===button)));
 $('.answer').textContent=button.dataset.reply;
 try{localStorage.setItem('readBoth1',[...new Set([...done(),document.body.dataset.n])].join(','))}catch{}
});
for(const b of all('button[data-copy]'))b.addEventListener('click',async()=>{
 const src=$(b.dataset.copy),v=src.value||src.innerText;
 try{await navigator.clipboard.writeText(v);b.textContent='Copied ✓'}catch{if(src.select){src.focus();src.select()}else{const r=document.createRange();r.selectNodeContents(src);let s=getSelection();s.removeAllRanges();s.addRange(r)}b.textContent='Selected · use Copy'}
});
if($('#pair'))$('#pair').addEventListener('click',async()=>{
 const url=base+'?via=pair',title=$('h1').innerText,text='What would you do first? Pick before we compare. '+title;
 if(navigator.share)try{await navigator.share({title,text,url});return}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(text+' '+url);notice.textContent='Invitation copied. Choose who gets it.'}catch{const box=$('#invite');box.hidden=false;box.value=text+' '+url;box.focus();box.select();notice.textContent='Copy this invitation to share it.'}
});
const select=$('#filter');
if(select)select.addEventListener('change',()=>{for(const e of all('[data-entry]'))e.hidden=!!select.value&&e.dataset.topic!==select.value});
const clear=$('#clear');
if(clear)clear.addEventListener('click',()=>{try{localStorage.removeItem('readBoth1')}catch{}all('.done').forEach(e=>e.classList.remove('done'));clear.textContent='Marks cleared'});
const datebox=$('#starting');
if(datebox){
const d=new Date(),ymd=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const now=ymd(d);if(now<'2026-12-16'||now>'2026-12-17'){$('#season').textContent='Spend seven mornings with one question at a time.';datebox.value=now}
$('#cal').addEventListener('click',()=>{
 if(!datebox.value||!datebox.checkValidity()){datebox.reportValidity();return}
 const day=new Date(datebox.value+'T12:00:00'),rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Read Both//EN','CALSCALE:GREGORIAN'];
 const week=all('#week a');
 for(const [i,a] of week.entries()){
 const date=ymd(day).replaceAll('-',''),url=new URL(a.href);url.searchParams.set('via','week');
 rows.push('BEGIN:VEVENT','UID:readboth-'+date+'-'+i+'@funappsworld.github.io','DTSTAMP:20261216T150000Z','DTSTART;VALUE=DATE:'+date,'SUMMARY:Read Both '+(i+1)+' of 7','DESCRIPTION:Read the two verses and choose a next step.\\n'+url.href,'URL:'+url.href,'TRANSP:TRANSPARENT','END:VEVENT');
 day.setDate(day.getDate()+1)
 }
 rows.push('END:VCALENDAR');
 const fold=s=>s.length<74?s:s.slice(0,72)+'\r\n '+fold(s.slice(72)),blob=new Blob([rows.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='read-both-week.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
 $('#calendarstatus').textContent='Open read-both-week.ics in your calendar to review and add the seven days.';
});
}

const sponsor=$('#creator');
if(sponsor){
 const field=$('#creatorurl'),ready=$('#ready'),result=$('#promotext'),info=$('#promostatus');
 const expand=()=>{if(location.hash==='#creator')sponsor.open=true};
 if(typeof window!=='undefined'){expand();window.addEventListener('hashchange',expand)}
 field.addEventListener('input',()=>{ready.hidden=true;result.value='';info.textContent='';$('#takepromo').textContent='Copy recommendation'});
 $('#formatpromo').addEventListener('click',()=>{
  ready.hidden=true;result.value='';
  const value=field.value.trim();
  if(!/^https:\/\/(?:www\.)?influ\.to\/forged\/[a-z0-9_-]{2,80}\/?$/i.test(value)||/\/(yourcode|example|your-code)\/?$/i.test(value)){
   info.textContent='Use your public https://influ.to/forged/… link. If InfluTo issued a different format, add it manually to your own disclosed post.';return
  }
  result.value=['Ad · I may earn a commission if you subscribe to FORGED through my link.',$('#pitch').textContent,'Try the free two-verse decision '+base+'?via=host','Start Day 1 of FORGED free on iPhone or iPad. Days 2–90 require Premium. My affiliate link '+value].join('\n\n');
  ready.hidden=false;info.textContent='Review the wording and check your own link before sharing.'
 })
}
})();