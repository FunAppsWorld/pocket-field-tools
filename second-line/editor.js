'use strict';
const el=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const via=new URLSearchParams(location.search).get('via'), tag=({pin:'Pin',feed:'Feed',list:'List',friend:'Friend',editor:'List',host:'Host'})[via];
if(typeof tag==='string'){
 for (let a of all('a[data-apple]')) {
  const target=new URL(a.href);target.searchParams.set('ct','fgLine'+tag);a.href=target.href;
 }
 for(let a of all('a[data-internal]')){const u=new URL(a.href);u.searchParams.set('via',via);a.href=u.href}
}
const download=(blob,title)=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=title;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
};
async function cp(value,out){
 try{await navigator.clipboard.writeText(value);out.textContent='Copied.'}
 catch{const t=document.createElement('textarea');t.readOnly=true;t.setAttribute('aria-label','Select and copy the text');t.value=value;out.replaceChildren('Select and copy the text below.',t);t.select()}
}
function init(){
 const d=JSON.parse(el('card-data').textContent),msg=el('msg'),sign=el('sign'),label=el('label'),canvas=el('art'),out=el('state'),ref=el('verse');
 const values=()=>({...d,msg:msg.value,sign:sign.value.trim(),label:label.value.trim(),ref:ref.checked?d.ref:''});
 const content=()=>[msg.value.trim(),ref.checked?d.ref:'',sign.value.trim()].filter(Boolean).join('\n\n');
 const choices=all('.choice'),answers={msg:d.msg,short:d.short,invite:d.invite};let active='msg';
 function draw(){
  const v=values();renderCard(canvas,v);out.textContent='';canvas.setAttribute('aria-label',[v.label,content()].filter(Boolean).join(' · '));
  el('count').textContent=msg.value.length+' / 300';el('save').disabled=el('copy').disabled=el('share').disabled=!msg.value.trim();
  for(let b of choices)b.setAttribute('aria-pressed',String(b.dataset.k===active))
 }
 for(let b of choices)b.addEventListener('click',()=>{answers[active]=msg.value;active=b.dataset.k;msg.value=answers[active];draw()});
 for(let t of [msg,sign,label,ref])t.addEventListener('input',draw);
 el('copy').onclick=()=>cp(content(),out);
 const jpeg=fn=>canvas.toBlob(b=>{if(b)fn(b);else out.textContent='Try copying the words instead.'},'image/jpeg',.94);
 el('save').onclick=()=>jpeg(b=>{download(b,'my-card.jpg');out.textContent='If a preview opens, use Share to save the image.'});
 if(navigator.share&&navigator.canShare&&typeof File==='function'){
  try{el('share').hidden=!navigator.canShare({files:[new File(['a'],'my-card.jpg',{type:'image/jpeg'})]})}catch{}
 }
 el('share').onclick=()=>jpeg(async b=>{try{await navigator.share({files:[new File([b],'my-card.jpg',{type:b.type})]})}catch(e){if(e.name!=='AbortError')out.textContent='Save the card first, then send it from your photos.'}});
 el('link').onclick=()=>cp(d.url+'?via=friend',el('linkstate'));
 const date=el('date'),day=new Date();day.setDate(day.getDate()+1);const dateStr=t=>[t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');date.value=dateStr(day);
 el('ics').onclick=()=>{
 if(!date.value||!date.checkValidity()){date.reportValidity();return}
 let start=date.value.replaceAll('-',''),end=new Date(date.value+'T12:00:00');end.setDate(end.getDate()+1);
 let stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',uid='secondline-'+d.i+'-'+start+'@funappsworld.github.io';
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Second Line//EN','BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+dateStr(end).replaceAll('-',''),'SUMMARY:'+d.challenge,'DESCRIPTION:Follow through on your card. Read '+d.ref+'.','CLASS:PRIVATE','TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR',''];
 download(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}),'follow-through.ics');el('when').textContent='Open the downloaded calendar file to add the event.'
 };
 draw()
}
if(el('card-data'))init();
for(let box of all('[data-kit]')){
 const code=box.querySelector('input'),out=box.querySelector('output'),post=box.querySelector('pre'),copy=box.querySelector('button');
 const original=post.textContent;
 code.addEventListener('input',()=>{
 let value=code.value.trim();let ok=/^[a-zA-Z0-9_-]{2,64}$/.test(value);
 out.textContent=value&&!ok?'Enter just your issued code, without a link or spaces.':'';
 post.textContent=original.replace('[your code]',ok?value:'[your code]');copy.disabled=!ok;
 });
 copy.onclick=()=>cp(post.textContent,out)
}
if(location.hash.startsWith('#kit-')){let box=el(location.hash.slice(1));if(box){box.open=true;box.scrollIntoView()}}
