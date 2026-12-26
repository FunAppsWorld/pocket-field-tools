'use strict';
(()=>{
 const $=id=>document.getElementById(id),kind=document.body.dataset.exercise;
 const q=new URLSearchParams(location.search),source=q.get('via');
 if(['blog','patreon','sheet','slides','calendar','newsletter'].includes(source)){
   for(const a of document.querySelectorAll('[data-store]')){const u=new URL(a.href);u.searchParams.set('ct','rw-'+source);a.href=u.href;}
 }
 if(!kind)return;
 const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);
 function result(title,lines){
   $('answer').textContent=title;const list=$('details');list.replaceChildren();
   for(const line of lines){const e=document.createElement('li');e.textContent=line;list.append(e);}
 }
 function localDate(){const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());}
 const iso=n=>new Date(n).toISOString().slice(0,10);
 const short=n=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(n));
 if(kind==='group'){
   const stages=['Read and notice','Describe a snag','Walk it through','Choose a small act'];
   let elapsed=0,started=0,interval;
   function show(){
     const total=Math.min(1080,Math.floor((elapsed+(started?Date.now()-started:0))/1000));
     if(total===1080&&started){clearInterval(interval);elapsed=1080000;started=0;$('toggle').disabled=true;$('toggle').textContent='Session complete';}
     $('clock').textContent=Math.floor(total/60)+':'+String(total%60).padStart(2,'0');
     const stage=[240,540,840,1080].findIndex(x=>x>total);
     $('phase').textContent=stage===-1?'Time for the partner check-in':stages[stage];
   }
   $('toggle').onclick=()=>{if(started){elapsed+=Date.now()-started;started=0;clearInterval(interval);$('toggle').textContent='Resume timer';}else{started=Date.now();interval=setInterval(show,250);$('toggle').textContent='Pause timer';}show();};
   $('reset').onclick=()=>{clearInterval(interval);started=0;elapsed=0;$('toggle').disabled=false;$('toggle').textContent='Start timer';show();};
   const start=$('start-day'),calendar=$('calendar'),prompts=[...document.querySelectorAll('.days li')].map(e=>e.textContent);
   start.value=iso(localDate());
   function build(){
     const first=RepeatMath.parse(start.value);if(!Number.isFinite(first)){calendar.removeAttribute('href');return;}
     const date=n=>iso(n).replace(/-/g,'');
     const escape=s=>s.replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;').replace(/\n/g,'\\n');
     const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Partner Check-in//EN','CALSCALE:GREGORIAN'];
     prompts.forEach((p,i)=>{const d=first+i*RepeatMath.day;lines.push('BEGIN:VEVENT','UID:nehemiah2-'+date(first)+'-'+i+'@funappsworld.github.io','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART;VALUE=DATE:'+date(d),'DTEND;VALUE=DATE:'+date(d+RepeatMath.day),'SUMMARY:Partner check-in - day '+(i+1),'DESCRIPTION:'+escape(p),'URL:https://funappsworld.github.io/pocket-field-tools/repeat-visit/nehemiah-2-small-group-study.html?via=calendar','END:VEVENT');});
     lines.push('END:VCALENDAR');const enc=new TextEncoder();
     const folded=lines.map(l=>{let parts=[],line='';for(const c of l){if(enc.encode(line+c).length>74){parts.push(line);line=' ';}line+=c;}parts.push(line);return parts.join('\r\n');});
     calendar.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(folded.join('\r\n')+'\r\n');
   }
   start.oninput=build;build();return;
 }
 const form=$('tool'),num=k=>Number($(k).value);
 if(kind==='bill'){
   const today=localDate();$('since').value=iso(today);$('dateA').value=iso(today+14*RepeatMath.day);$('dateB').value=iso(today+RepeatMath.day);
 }
 function update(){
   const fields=[...form.querySelectorAll('input')];
   if(fields.some(x=>!x.value||!x.validity.valid)){result('Check the highlighted fields.',[]);return;}
   if(kind==='quote'){
     const qty=num('total'),old=num('winsA'),next=num('winsB');if(Math.max(old,next)>qty){result('Wins cannot exceed quotes sent.',[]);return;}
     const b=RepeatMath.bids(qty,num('priceA'),num('priceB'),old,next,num('direct'),num('prep'));
     const range=b.match===null?'No feasible win count at the proposed price matches the current batch.':b.maximum<qty?'Matching win counts at the proposed price range from '+b.match+' to '+b.maximum+'.':'Minimum wins at the proposed price to match the current batch: '+b.match+'.';
     result(b.delta===0?'Both batches leave the same amount.':'The proposed batch leaves '+money(Math.abs(b.delta))+(b.delta>0?' more.':' less.'),['Current batch: '+money(b.oldNet)+' before overhead.','Proposed batch: '+money(b.newNet)+' before overhead.',range]);
   }else if(kind==='slot'){
     const results=['A','B','C'].map(k=>RepeatMath.slot(num('length'),num('lead'),num('service'+k),num('notice'+k),num('reset'+k)));
     const count=results.filter(x=>x.fits).length;
     result(count+(count===1?' option fits.':' options fit.'),results.map((x,i)=>'Option '+['A','B','C'][i]+' starts '+(x.start?'at minute '+x.start:'when the slot opens')+' and finishes cleanup at minute '+x.finish+'. '+(x.fits?x.spare+' minutes left.':'Over by '+(-x.spare)+' minutes.')));
   }else{
     const start=RepeatMath.parse($('since').value),cards=['A','B'].map(k=>{const dates=RepeatMath.renewal(start,RepeatMath.parse($('date'+k).value),$('cad'+k).value);return dates?{dates,total:dates.length*num('cost'+k)}:null;});
     if(cards.includes(null)){result('Use a next charge on or after the window start.',[]);return;}
     const diff=cards[0].total-cards[1].total;
     result(Math.abs(diff)<.005?'Both schedules bill the same amount.':'Schedule '+(diff>0?'A':'B')+' bills '+money(Math.abs(diff))+' more.',cards.map((x,i)=>['A','B'][i]+': '+money(x.total)+' across '+x.dates.length+' charge'+(x.dates.length===1?'':'s')+(x.dates.length?' — '+x.dates.map(short).join(', '):'')+'.').concat('Window ends '+short(start+89*RepeatMath.day)+', inclusive.'));
   }
 }
 form.addEventListener('input',update);form.addEventListener('submit',e=>{e.preventDefault();update();});update();
})();
