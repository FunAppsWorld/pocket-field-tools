'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], params=new URLSearchParams(location.search);
const utcDay=d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000),today=utcDay(new Date()), base='https://funappsworld.github.io/pocket-field-tools/everyday-idioms/';
let state={done:[],miss:[]}, card=deck[Number(document.body.dataset.id)], scoreText='', sharePage='', dayIndex=today;
try {const prior=JSON.parse(localStorage.getItem('hlaIdiomV1'));if(prior&&Array.isArray(prior.done)&&Array.isArray(prior.miss))state=prior}catch{}
function save(){try{localStorage.setItem('hlaIdiomV1',JSON.stringify(state))}catch{}}
function download(blob,file){const a=document.createElement('a');a.download=file;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
async function copy(txt,btn){const label=btn.textContent;try{await navigator.clipboard.writeText(txt);btn.textContent='Copied ✓';setTimeout(()=>btn.textContent=label,2400)}catch{window.prompt('Copy this text',txt)}}
if(/^host(0[1-9]|1[0-8])$/.test(params.get('via')||'')){
 $$('[data-app]').forEach(a=>a.href=a.href.replace('fgIdiomRead','fgIdiomHost'));
 if($('.qr img'))$('.qr img').src='Host.qr.svg';
}
if($('#find')){
 $('.label#progress').textContent=state.done.length+' / 18 explored';
 $$('.tick').forEach(el=>{if(state.done.includes(+el.dataset.i))el.textContent='✓'});
 $('#find').oninput=e=>{let n=0;const term=e.target.value.toLowerCase().trim().replaceAll("'",'’');$$('.row').forEach(a=>{a.hidden=!a.dataset.filter.includes(term);n+=!a.hidden});$('#matches').textContent=term?(n?n+' matches':'No match. Try a Bible book or a shorter word.') : ''};
}
function finish(group,clicked){
 const correct=clicked.dataset.right==='1';let answer;
 group.querySelectorAll('button.answer').forEach(el=>{el.disabled=true;if(el.dataset.right==='1'){el.classList.add('yes');answer=el.textContent.slice(1)}});
 if(!correct)clicked.classList.add('nope');
 group.querySelector('.feedback').textContent=(correct?'Correct. ':'Answer: ')+answer+'.';
 return correct;
}
if(card){
 let results=[];
 $$('.quiz').forEach((g,k)=>g.querySelectorAll('.answer').forEach(a=>a.onclick=()=>{
  results[k]=finish(g,a);
  if(results.filter(x=>x!==undefined).length===2){
   if(!state.done.includes(card.i))state.done.push(card.i);save();
   scoreText=results.filter(Boolean).length+'/2 on “'+card.title+'”';$('#result').textContent=scoreText+' · '+state.done.length+' of 18 expressions explored.';
  }
 }));
 if('speechSynthesis' in window){
  let listen=$('#listen');listen.hidden=false;listen.onclick=()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(card.story);u.lang='en-US';u.rate=.9;u.onend=()=>listen.textContent='▷ Listen again';u.onerror=()=>listen.textContent='Voice unavailable · retry';listen.textContent='Playing…';speechSynthesis.speak(u)};
 }
}
$$('.copy').forEach(b=>b.onclick=()=>copy(b.dataset.text,b));
function randomSet(n){let seed=(n+1)*9973>>>0;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}let a=deck.map(d=>d.i);for(let i=17;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.map(i=>i*2+Math.floor(rng()*2))}
function choiceOffset(ids,day,cursor){
 const slot=pos=>(day+Math.floor(ids[pos]/2)+pos)%3;
 const offset=slot(cursor);
 if(cursor===2 && offset===slot(0) && offset===slot(1)){
  return (offset+1+((Math.imul(day,2654435761)>>>24)&1))%3;
 }
 return offset;
}
if($('#game')){
 const actionByPhrase=[
  "Name a warning sign you’ve been ignoring. Ask one person to check it with you.",
  "Check in on someone who barely made it through a hard week.",
  "Finish one extra task today without telling anyone you did it.",
  "Thank someone whose small contribution made a real difference.",
  "Check one detail everyone assumes somebody else has handled.",
  "Next time something goes wrong, name your own part before blaming someone else.",
  "Ask a trusted friend to point out one weakness in your plan.",
  "Give someone arriving late a real part in the work.",
  "Ask for one specific kind of help with a problem that keeps coming back.",
  "Before recommending someone, check one promise against what they’ve done.",
  "Put five minutes of a habit you’ve dropped back on tomorrow’s calendar.",
  "Repeat one kindness for someone who may never repay you.",
  "Tell someone exactly what they did that made your day easier.",
  "Give ten minutes of undivided attention to someone you love.",
  "Check your summary with the person you’re quoting before you pass it on.",
  "When a decision changes, ask who made it before you repeat the story.",
  "Follow through on an offer of help you’ve already made.",
  "If you hand off a problem today, check that someone actually took it on."
];
 const promo=$('#forged'),heading=promo?.querySelector('h2'),description=promo?.querySelector('p'),link=promo?.querySelector('a.cta');
 const savedIntro=[heading?.textContent,description?.textContent];
 function setInvitation(id){
  if(!heading||!description||!link)return;
  if(!Number.isInteger(id)){[heading.textContent,description.textContent]=savedIntro;return}
  const idx=Math.floor(id/2);
  heading.textContent='Before tomorrow’s quiz';
  description.textContent=actionByPhrase[idx]+' For a daily Bible reading, action and prayer, try the 90-day plan for men.';
 }
 let game=$('#game'),mode,ids,cursor,points,misses;
 const qs=Number(params.get('day'));if(Number.isInteger(qs)&&qs>=20000&&qs<100000&&qs<=today)dayIndex=qs;
 function start(m){setInvitation();mode=m;cursor=0;points=[0,0];misses=[];$('#after').hidden=true;$('#sharemsg').textContent='';
  $$('.modes button').forEach(b=>{b.classList.toggle('chosen',b.dataset.mode===m);b.setAttribute('aria-pressed',String(b.dataset.mode===m))});
  ids=m==='review'?[...state.miss]:randomSet(dayIndex).slice(0,m==='day'?3:m==='duel'?6:18);render()
 }
 function render(){
  if(!ids.length){game.innerHTML='<h2>No missed questions yet.</h2><p>Any questions you miss in a round will appear here.</p><button class="cta">Start a daily round</button>';game.querySelector('button').onclick=()=>start('day');return}
  if(cursor===ids.length){
   setInvitation(misses[0]??ids[0]);
   scoreText=mode==='duel'?'Player 1 • '+points[0]+' / 3   ·   Player 2 • '+points[1]+' / 3':points[0]+' / '+ids.length+' on Everyday Idioms';
   game.innerHTML='<div class="label">Round complete</div><h2>'+scoreText+'</h2><p>'+(misses.length?'The tricky ones are saved for a rematch.':'Every answer right. Can a friend match you?')+'</p><div class="actions">'+(misses.length?'<button id="again">Retry misses</button>':'')+'<a href="'+deck[Math.floor((misses[0]??ids[0])/2)].file+'">Read the context →</a></div>';
   if($('#again'))$('#again').onclick=()=>start('review');
   sharePage='play.html?day='+dayIndex+'&mode='+(mode==='review'?'day':mode);$('#after').hidden=false;return
  }
  const id=ids[cursor], r=id%2,d=deck[Math.floor(id/2)],player=mode==='duel'?cursor%2:0;
  card=d;
  const values=r?[d.x,d.y,d.z]:[d.a,d.b,d.c], offset=choiceOffset(ids,dayIndex,cursor);
  const btns=values.map((_,j)=>{let k=(j+offset)%3;return '<button class="answer" data-right="'+(+!k)+'"><span>'+('ABC'[j])+'</span>'+values[k]+'</button>'}).join('');
  const dayLabel=dayIndex===today?'Today':new Date(dayIndex*86400000).toISOString().slice(0,10);
  game.innerHTML='<div class="label">'+(mode==='duel'?'Player '+(player+1):mode==='review'?'Replay':dayLabel)+' · '+(cursor+1)+' of '+ids.length+' </div><figure><blockquote>'+(r?d.title+' · '+d.ref:'“'+d.story+'”')+'</blockquote></figure><h2>'+(r?d.test:d.q)+'</h2><div class="options">'+btns+'</div><p class="feedback"></p><div id="why"></div>';
  game.querySelectorAll('.answer').forEach(b=>b.onclick=()=>{let ok=finish(game,b);points[player]+=ok;state.miss=state.miss.filter(x=>x!==id);
   if(!ok){state.miss.push(id);misses.push(id)}save();
   $('#why').innerHTML='<p>'+(r?d.scene:d.note)+'</p><div class="actions"><button class="cta" id="more">'+(cursor===ids.length-1?'See results':mode==='duel'?'Pass to Player '+(2-player)+' →':'Next question →')+'</button><a target="_blank" rel="noopener" href="'+d.file+'">Read the full example ↗</a></div>';
   $('#more').onclick=()=>{cursor++;render();game.scrollIntoView({block:'start'})};
  });
 }
 $$('.modes button').forEach(b=>b.onclick=()=>{dayIndex=today;start(b.dataset.mode)});
 $('#clear').onclick=()=>{state={miss:[],done:[]};save();start('day');$('#clear').textContent='History cleared'};
 start(['duel','all','day'].includes(params.get('mode'))?params.get('mode'):'day');
}
if($('#screen')){
 const show=()=>{const d=deck[+$('#pick').value];$('#screen').innerHTML='<div class="big">“'+d.story+'”</div><div id="solution" hidden><p>'+d.meaning+'</p><p>'+d.ref+' · '+d.talk+'</p></div>';$('#detail').href=d.file+'?via=host'+String(d.i+1).padStart(2,'0');$('#reveal').textContent='Reveal meaning'};
 $('#reveal').onclick=()=>{$('#solution').hidden=!$('#solution').hidden;$('#reveal').textContent=$('#solution').hidden?'Reveal meaning':'Hide answer'};
 $('#pick').onchange=show;$('#next').onclick=()=>{$('#pick').value=(+$('#pick').value+1)%deck.length;show()};
 if(!document.fullscreenEnabled)$('#wide').hidden=true;
 $('#wide').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()};document.onfullscreenchange=()=>$('#wide').textContent=document.fullscreenElement?'Exit full screen':'Full screen';show();
}
if($('#send')){
 $('#send').onclick=async()=>{const url=base+(sharePage||card.file+'?via=friend');const text=sharePage?scoreText+'. Try a round.':(scoreText?scoreText+'. ':'')+'“'+card.story+'” '+card.q;
  if(navigator.share){try{await navigator.share({title:'Everyday Idioms',text,url});return}catch(e){if(e.name==='AbortError')return}}
  await copy(text+' '+url,$('#send'))
 };
 $('#remind').onclick=()=>{const dt=new Date();dt.setDate(dt.getDate()+1);let date=new Date(Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate())).toISOString().slice(0,10).replaceAll('-','');
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 const list=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Everyday Idioms//EN','BEGIN:VEVENT','UID:idioms-'+date+'@funappsworld.github.io','DTSTAMP:'+stamp,'DTSTART:'+date+'T090000','DTEND:'+date+'T090500','SUMMARY:Three new Bible idiom questions','URL:'+base+'play.html','DESCRIPTION:Try three English expressions.\\n'+base+'play.html','END:VEVENT','END:VCALENDAR',''].map(s=>s.length>73?s.slice(0,73)+'\r\n '+s.slice(73):s);
 download(new Blob([list.join('\r\n')],{type:'text/calendar'}),'tomorrow.ics');$('#sharemsg').textContent='Open the calendar file to add a single five-minute practice at 9 a.m. tomorrow.'
 };
 $('#makecard').onclick=()=>{const d=card;const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');x.fillStyle='#103936';x.fillRect(0,0,1080,1350);
 const block=(s,y,size,colour,font='Georgia')=>{x.font=size+'px '+font;x.fillStyle=colour;let line='';for(let w of s.split(' ')){if(x.measureText(line+w).width>920){x.fillText(line,72,y);line='';y+=size*1.19}line+=w+' '}x.fillText(line,72,y);return y+size*1.25};
 block('EVERYDAY IDIOMS     /     '+String(d.i+1).padStart(2,'0')+' OF 18',116,35,'#ffce75','sans-serif');let end=block('“'+d.story+'”',272,64,'#fff9eb');block(d.q,end+40,53,'#ffce75');block('Check the passage  ·  '+d.ref,1085,38,'#fff9eb');block('Honest Little Apps  /  FORGED on the App Store',1240,36,'#ffce75','sans-serif');
 c.toBlob(blob=>{if(blob)download(blob,d.slug+'.png')});$('#sharemsg').textContent='The answer stays hidden. Include the exercise link with your card.'
 };
}

if($('#creator')){
 const field=$('#creator'),templates=$$('.copy').map(button=>[button,button.dataset.text]);
 function updatePartner(){
  const v=field.value.trim();
  const valid=/^https:\/\/influ\.to\/forged\/[a-z0-9_-]{1,90}\/?$/i.test(v)&&!v.toUpperCase().includes('YOURCODE');
  $('#checking').textContent=!v?'All 18 scripts currently use unpaid sharing copy.':valid?'18 scripts updated. Check your assigned link in the preview.':'Paste the full FORGED link from InfluTo. Copying is paused until you fix or clear the link.';
  field.setAttribute('aria-invalid',String(!!v&&!valid));
  for(const [button,txt] of templates){
   const end='\nFree exercise by Honest Little Apps';
   const custom= valid?'I may earn a commission if you subscribe to FORGED through my link.\n\n'+txt.slice(0,txt.indexOf(end))+'\n\nTry Day 1 free in FORGED for iPhone and iPad. Days 2–90 require Premium. '+v:txt;
   button.disabled=!!v&&!valid;button.dataset.text=custom;button.closest('.host').querySelector('textarea').value=custom;
  }
 }
 field.addEventListener('input',updatePartner);updatePartner();
}
