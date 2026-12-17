'use strict';
const $=id=>document.getElementById(id), all=q=>[...document.querySelectorAll(q)], via=new URLSearchParams(location.search).get('via');
const tracking={pin:'fgWordPin',editor:'fgWordPress',rss:'fgWordFeed',friend:'fgWordShare',creator:'fgWordHost',calendar:'fgWordWeek',article:'fgWordBlog'};
if(Object.hasOwn(tracking,via)){
 all('.store').forEach(a=>{const u=new URL(a.href);u.searchParams.set('ct',tracking[via]);a.href=u.href});
 all('.path').forEach(a=>{const u=new URL(a.href);u.searchParams.set('via',via);a.href=u.href});
}
const msg=(s)=>{if($('status'))$('status').textContent=s};
async function copy(value,el){
 try {await navigator.clipboard.writeText(value);msg('Copied.')} catch(e) {if(el){el.focus();el.select()}else{let t=document.createElement('textarea');t.value=value;$('status').after(t);t.focus();t.select()}msg('Select and copy the text below.')}
}
const words=all('.tile.path');
all('.choices button').forEach((b,i)=>b.onclick=()=>{
 all('.choices button').forEach(el=>el.setAttribute('aria-pressed',el===b?'true':'false'));
 const box=$('answers');box.replaceChildren();
 const p=document.createElement('p');p.className='note';p.textContent='Choose the line that sounds most familiar.';box.append(p);
 words.slice(i*3,i*3+3).forEach(el=>{const link=document.createElement('a');link.href=el.href;link.textContent=el.querySelector('span').textContent+' → '+el.querySelector('strong').textContent;box.append(link)});
 box.scrollIntoView({block:'nearest'});
});
if($('days')){
 const word=$('word').textContent,ref=$('verse').textContent,base=document.querySelector('link[rel=canonical]').href;
 const days=all('.step p').map(e=>e.textContent);
 const date=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 $('start').value=date(new Date());
 const fold=s=>{let out='',n=0;for(const c of s){const l=new TextEncoder().encode(c).length;if(n+l>74){out+='\r\n ';n=1}out+=c;n+=l}return out};
 const esc=s=>s.replace(/\\/g,'\\\\').replace(/([,;])/g,'\\$1').replace(/\n/g,'\\n');
 $('calendar').onclick=()=>{
 if(!$('start').value||!$('start').reportValidity())return;
 const d=new Date($('start').value+'T12:00:00');
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 const a=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Word in Action//EN','CALSCALE:GREGORIAN'];
 days.forEach((line,i)=>{
 const today=date(d).replaceAll('-','');d.setDate(d.getDate()+1);
 a.push('BEGIN:VEVENT','UID:word-'+word+'-'+today+'-'+i+'@funappsworld.github.io','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+today,'DTEND;VALUE=DATE:'+date(d).replaceAll('-',''),'TRANSP:TRANSPARENT','SUMMARY:'+word+' · Day '+(i+1)+' of 7','DESCRIPTION:'+esc(line+'\n'+ref+'\n'+base+'?via=calendar'),'URL:'+base+'?via=calendar','END:VEVENT')
 });
 a.push('END:VCALENDAR');const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([a.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));link.download=word+'-7-days.ics';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);msg('Open the calendar file to review seven all-day entries before importing.');
 };
 $('print').onclick=()=>window.print();
 const shareText=word+' for one week. '+days[0]+' Want to try it together?';
 $('send').onclick=async()=>{const url=base+'?via=friend';if(navigator.share){try{await navigator.share({title:word+' · Word in Action',text:shareText,url});return}catch(e){if(e.name==='AbortError')return}}await copy(shareText+' '+url)};
}
if($('creator')){
 const input=$('creator');
 const show=()=>{
 const v=input.value.trim(), ok=/^https:\/\/influ\.to\/forged\/[A-Za-z0-9_-]{2,80}\/?$/i.test(v)&&!v.toUpperCase().includes('YOURCODE');
 $('state').textContent=ok?'The link format matches. Confirm it works in your account before sharing.':v?'Use your own FORGED link in the format shown on InfluTo.':'Showing unpaid invitations. Add a verified link to include the commission disclosure.';
 all('.kit').forEach(k=>{
 const txt=k.querySelector('textarea'), url=k.querySelector('.read').href+'?via=creator';
 txt.value=(ok?'Ad · I earn a commission if you buy through my FORGED link.\n\n':'')+k.querySelector('.hook').textContent+' '+k.querySelector('.try').textContent+'\n\nFree seven-day practice from Honest Little Apps → '+url+(ok?'\n\nTry FORGED for men on iPhone or iPad. Day 1 is free. Days 2–90 require Premium. '+v:'');
 k.querySelector('button').onclick=async()=>{await copy(txt.value,txt);k.querySelector('.status').textContent=$('status').textContent};
 })
 };
 input.oninput=show;show()
}