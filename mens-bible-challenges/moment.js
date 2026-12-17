'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q)),tag=(name,txt,cs)=>{const v=document.createElement(name);if(txt)v.textContent=txt;if(cs)v.className=cs;return v};
const button=(txt,fn,cls='')=>{let v=tag('button',txt,cls);v.type='button';v.onclick=fn;return v};
const clock=new Date(),order=Array.from({length:100},(_,i)=>i);
const day=Math.floor(Date.UTC(clock.getFullYear(),clock.getMonth(),clock.getDate())/86400000);
const offers=[["Get FORGED · Bible Basics","Bible Basics gives you a simple way to explain the next Bible story. The seven-day Fatherhood path is part of Premium."],["Try FORGED Day 1 free","On free Day 1, choose a practical challenge and read the Scripture explanation before your next shift."],["Pray with FORGED free","On free Day 1, set the timer for three, five or ten quiet minutes. The screen dims to a single ember."],["Get FORGED · free prompts","Explore the free What Do You Need? prompts for a short Scripture practice when you’re having a difficult day."],["Get FORGED · free glossary","Check unfamiliar names and terms in Bible Words. The glossary and twelve Bible Basics lessons are free."],["Try FORGED Day 1 free","Choose an act of service on free Day 1, read Joshua 1:9 and make time to pray before you offer to help."],["Get FORGED · Bible Basics","New to the Gospels? Open the free Bible Basics lessons for short introductions to Jesus and how to read the Bible."],["Try FORGED Day 1 free","Choose an act of service for your practical challenge on free Day 1. Add a Scripture reading and quiet prayer."],["Get FORGED · Bible Words","Look up more than 100 terms, names and places in the free Bible Words glossary. Bible Basics is also free."],["Get FORGED · Sermon Notes","Open free Sermon Notes to keep one thought from the message and the action you want to remember."]];
const partner=new URLSearchParams(location.search).get('via')==='friend';
// Use the page's approved FORGED destination for both results and shared visits.
const storeLink=$('.store a.cta[href*="id6794772046"]');
const productPage=storeLink && new URL(storeLink.href).searchParams.get('ppid');
const app='https://apps.apple.com/app/id6794772046?pt=129123876&ct='+(partner?'fgMomentPair':'fgMoment26')+'&mt=8'+(productPage?'&ppid='+encodeURIComponent(productPage):'');
if(partner){$$('.store a.cta,.footerstore a.cta').forEach(a=>a.href=app);$$('.qr img').forEach(v=>v.src='pair.svg')}
let interval=null,active;
async function copy(value,status){try{await navigator.clipboard.writeText(value);status.textContent='Copied.'}catch(e){const field=tag('textarea');field.value=value;field.setAttribute('aria-label','Select and copy');status.replaceChildren(field);field.focus();field.select()}}
function save(blob,name){const url=URL.createObjectURL(blob),a=tag('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function invite(article){return location.origin+location.pathname+'?via=friend#'+article.id}
function card(article,stat){
 const i=Number(article.dataset.number),[size,data]=codes[(i-1)%10],bits=atob(data),c=tag('canvas');c.width=1080;c.height=1350;const p=c.getContext('2d');
 p.fillStyle='#141819';p.fillRect(0,0,1080,1350);p.fillStyle='#fcb970';p.fillRect(76,68,12,54);p.font='bold 39px Arial';p.fillText('FORGED   /   BEFORE THE MOMENT',110,109);p.font='bold 32px Arial';p.textAlign='right';p.fillText(String(i).padStart(3,'0'),1002,109);p.textAlign='left';
 p.strokeStyle='#565852';p.lineWidth=2;p.beginPath();p.moveTo(76,169);p.lineTo(1002,169);p.stroke();
 const wrap=(t,width)=>{let lines=[],line='';for(const w of t.split(' ')){if(p.measureText((line+' '+w).trim()).width>width){lines.push(line);line=''}line=(line+' '+w).trim()}return lines.concat(line)};
 p.fillStyle='#ffbf78';p.font='bold 36px Arial';wrap($('h2',article).textContent,920).forEach((t,j)=>p.fillText(t,76,248+j*46));
 let sz=83,lines;do{p.font=sz+'px Georgia,serif';lines=wrap($('.hook',article).textContent,925);if(lines.length*sz*1.14<=620)break;sz-=2}while(sz>=38);
 p.fillStyle='#faf5e8';lines.forEach((t,j)=>p.fillText(t,76,400+j*sz*1.14));
 p.fillStyle='#fcb970';p.font='bold 39px Arial';p.fillText($('.ref',article).textContent,76,1035,592);p.fillStyle='#faf5e8';p.font='bold 46px Arial';p.fillText('Take the challenge',76,1150,595);p.font='33px Arial';p.fillText('Scan to try it with a friend.',76,1210);p.font='28px Arial';p.fillStyle='#c5c9c9';p.fillText('Honest Little Apps',76,1280);
 const cell=Math.floor(328/(size+8)),w=(size+8)*cell,x=1002-w,y=1290-w;p.fillStyle='white';p.fillRect(x,y,w,w);p.fillStyle='black';for(let k=0;k<size*size;k++)if(bits.charCodeAt(k>>3)&(128>>(k%8)))p.fillRect(x+((k%size)+4)*cell,y+(Math.floor(k/size)+4)*cell,cell,cell);
 c.toBlob(blob=>{if(!blob){stat.textContent='Use Copy link instead.';return}save(blob,'FORGED-'+article.id+'.png');stat.textContent='Card ready. Your answers stay private.'},'image/png')
}
function reminder(where,title,note,article,minutes){
 const label=tag('label','Remind me at · local time'),input=tag('input'),stamp=d=>[d.getFullYear(),d.getMonth()+1,d.getDate(),d.getHours(),d.getMinutes()].map(n=>String(n).padStart(2,'0')),start=new Date(Date.now()+3600000),[y,m,d,h,t]=stamp(start);
 input.type='datetime-local';input.value=y+'-'+m+'-'+d+'T'+h+':'+t;label.append(input);
 const status=tag('small');status.setAttribute('role','status');
 where.append(label,button('Save calendar file',()=>{
 const when=new Date(input.value);if(!input.value||!Number.isFinite(+when)||+when<Date.now()){status.textContent='Choose a future time.';return}
 const fmt=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const safe=s=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,'\\$&');
 const fold=s=>{let col=0,line='';for(let ch of s){const n=new TextEncoder().encode(ch).length;if(col+n>74){line+='\r\n ';col=1}line+=ch;col+=n}return line};
 const txt=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Before the Moment//EN','BEGIN:VEVENT','UID:'+article.id+'-'+(+when)+'@funappsworld.github.io','DTSTAMP:'+fmt(new Date()),'DTSTART:'+fmt(when),'DTEND:'+fmt(new Date(+when+minutes*60000)),'SUMMARY:'+safe(title),'DESCRIPTION:'+safe(note+'\n'+$('.ref',article).textContent),'URL:'+location.origin+location.pathname+'#'+article.id,'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Time for your challenge','END:VALARM','END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
 save(new Blob([txt],{type:'text/calendar;charset=utf-8'}),article.id+'.ics');status.textContent='Open the file and confirm it in your calendar. Check who can see that calendar first.'
 }),status)
}
function play(article){
 const group=Number(document.body.dataset.group),rows=$$('.step span',article).map(s=>s.textContent),[a,b,c,d]=rows,host=$('.exercise',article),slot=$('.resultslot',article),title=$('h2',article).textContent,ref=$('.ref',article).textContent;
 const msg=tag('small');msg.setAttribute('role','status');
 host.replaceChildren();slot.replaceChildren();$('.base',article).hidden=true;
 const prompt=(text)=>host.append(tag('strong',text));
 const result=(heading,...lines)=>{
 const box=tag('div','','answer');box.append(tag('h3',heading));lines.forEach(l=>box.append(tag('p',l)));
 const extras=tag('div','','draft'),go=tag('a',offers[group][0]+' ↗','cta');go.href=app;
 box.append(extras,tag('small',offers[group][1]),go,tag('small','FORGED · iPhone & iPad · Days 2–90 require Premium.'));slot.replaceChildren(box);return extras};
 function choices(list,act){
 const ops=tag('div','','opts');for(let [idx,t] of list.entries()){const btn=button(t,()=>{$$('button',ops).forEach(v=>v.setAttribute('aria-pressed',String(v===btn)));act(t,idx)});ops.append(btn)}host.append(ops)}
 if(group===0||group===3){
 const labels=group===0?['Ask your child','Take your turn','One more question']:['Open gently','Give them the floor','Check what you heard'];let n=0;
 const stage=tag('div','','step');const next=button('',()=>{n++;draw()});
 function draw(){if(n===3){next.remove();result(group===0?'Before you walk away':'Agree on one small step',d);return}
 const words=[a,b,c][n];stage.replaceChildren(tag('strong',labels[n]+'   ·   '+(n+1)+' / 3'),tag('blockquote',words));next.textContent=n<2?labels[n+1]+' →':'See the follow-through →'}
 draw();host.append(stage,next);
 }else if(group===1){prompt('Make a call before you see the missing detail.');choices([a,b],t=>{result('The detail you didn’t have',c,'Your first move was “'+t+'”. Would you keep it?',d)})}
 else if(group===2){
 const line=tag('blockquote',a),timer=tag('span','1:00','counter'),bar=tag('progress'),clockrow=tag('div','','row');bar.max=60;bar.value=0;clockrow.append(timer,tag('small','A minute of prayer · silent'));let left=60000,end=0;
 function tick(){left=Math.max(0,end-Date.now());const s=Math.ceil(left/1000);bar.value=60-s;timer.textContent=s===60?'1:00':'0:'+String(s).padStart(2,'0');line.textContent=s>40?a:s>20?b:c;if(!s){clearInterval(interval);interval=null;go.disabled=true;go.textContent='Minute complete';result('As you go',d)}}
 const go=button('Start 60 seconds',()=>{if(interval!==null){clearInterval(interval);interval=null;go.textContent='Resume';return}end=Date.now()+left;go.textContent='Pause';interval=setInterval(tick,250)},'solid');
 host.append(line,clockrow,bar,go,button('Read all three lines now',()=>{clearInterval(interval);interval=null;host.replaceChildren();result('Pray at your own pace',a,b,c,d)}))
 }else if(group===4||group===8){
 prompt(group===4?'Vote before you check the passage.':'Which word fits the clue?');
 const options=group===4?['Yes','No']:(Number(article.dataset.number)%3===1||Number(article.dataset.number)%5===2?[b,a]:[a,b]);
 choices(options,t=>result((t===a?'You got it. ':'Take another look. ')+(group===4?'Answer · ':'')+a, ...(group===4?[b,c,d]:[c,d])))
 }else if(group===5){
 prompt('How would you like to show up?');choices(['Offer to listen','Offer something practical'],(t,k)=>{
 const extras=result('Make it sound like you',d),label=tag('label','Your private draft'),textarea=tag('textarea');textarea.rows=5;textarea.value=a+' '+(k?c:b);label.append(textarea);
 extras.append(label,button('Copy my text',()=>copy(textarea.value,msg)),msg)
 })
 }else if(group===6){
 prompt('Tap the first event, then the next two.');const seq=[],all=[a,b,c],items=tag('div','','opts'),chosen=tag('ol');chosen.setAttribute('aria-live','polite');
 const orders=[[1,2,0],[2,0,1],[1,0,2],[2,1,0],[0,2,1]],keys=orders[Number(article.dataset.number)%5];keys.forEach(k=>{let btn=button(all[k],()=>{seq.push(k);btn.disabled=true;chosen.append(tag('li',all[k]));if(seq.length===3){let ok=seq.join()==='0,1,2';result(ok?'All three in order':'Check the passage again','1. '+a+' → 2. '+b+' → 3. '+c,d)}});items.append(btn)});
 host.append(items,chosen,button('Start over',()=>play(article),'plain'))
 }else if(group===7){prompt('How much time can you offer?');choices(['Five minutes','Half an hour'],(t,k)=>{const task=k?b:a;reminder(result(t,task,'Ask first. “'+c+'”',d),title,task,article,k?30:5)})}
 else {prompt('Choose when you want to check in.');choices(['Later today','Tomorrow evening'],(t,k)=>{const extra=result('Your commitment',a+', '+b,d,'At check-in, ask yourself “'+c+'”');reminder(extra,title,a+' — '+b+'\n'+c,article,5);const now=new Date(),at=new Date();at.setDate(at.getDate()+k);at.setHours(19,0,0,0);if(at<=now)at.setTime(+now+15*60000);const local=new Date(+at-at.getTimezoneOffset()*60000);$('input',extra).value=local.toISOString().slice(0,16)})}
}
function show(){
 if(interval!==null)clearInterval(interval);interval=null;
 const panels=$$('.panel'),current=panels.find(v=>'#'+v.id===location.hash)||panels[0];
 panels.forEach(v=>v.hidden=v!==current);active=current;$('#pick').value=current.id;$$('.list a').forEach(v=>{if(v.hash==='#'+current.id)v.setAttribute('aria-current','true');else v.removeAttribute('aria-current')});play(current);
 if(location.hash){requestAnimationFrame(()=>{current.focus({preventScroll:true});current.scrollIntoView({block:'start'})})}
}
if($('#pick')){
 $$('.panel').forEach(article=>{
 const share=$('.share',article),buttons=tag('div','','row'),status=tag('small','','status');status.setAttribute('role','status');const url=invite(article),title=$('h2',article).textContent,text=$('.hook',article).textContent+' · '+$('.ref',article).textContent;
 if(navigator.share)buttons.append(button('Ask a friend',async()=>{try{await navigator.share({title,text,url})}catch(e){if(e.name!=='AbortError')await copy(text+' '+url,status)}}));
 buttons.append(button('Copy link',()=>copy(url,status)),button('Save QR card',()=>card(article,status)));share.append(buttons,status,tag('small','Share the question only. Your answers stay here.'))});
 $('#pick').onchange=e=>{location.hash=e.target.value};window.addEventListener('hashchange',show);show()
}else{
 const links=$$('.set>a'),search=$('#search'),filter=$('#group');
 function update(){let n=0;const terms=search.value.toLowerCase().trim().split(/\s+/);for(const link of links){link.hidden=!!(filter.value&&link.parentElement.id!==filter.value)||!terms.every(q=>link.dataset.key.includes(q));if(!link.hidden)n++}
 $$('.set').forEach(v=>v.hidden=!$('a[data-key]:not([hidden])',v));$('#count').textContent=n?n+' of 100 challenges':'No matches. Try “dad”, “work” or “Luke”.';$('#clear').hidden=!filter.value&&!search.value}
 search.oninput=filter.onchange=update;$('#clear').onclick=()=>{filter.value=search.value='';update();search.focus()};update();
 const daily=links[(day*37)%100];$('#today').href=daily.href;$('#quote').textContent=daily.dataset.hook;$('#daily').textContent=daily.dataset.ref+' · '+$('span',daily).textContent;
 $('#random').onclick=()=>{const v=links.filter(x=>!x.hidden);if(v.length)location.href=v[Math.floor(Math.random()*v.length)].href;else search.focus()}
}
document.documentElement.classList.add('js');