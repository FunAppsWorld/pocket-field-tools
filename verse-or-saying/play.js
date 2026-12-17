'use strict';
const el = id => document.getElementById(id);
const source = new URLSearchParams(location.search).get('via');
const channels = {feed:'Read',men:'Men',pin:'Pin',player:'Play',friends:'Share',host:'Host',editor:'Edit',blog:'Post',partner:'Guide',mail:'Edit',social:'Social',arcade:'Play',group:'Group',puzzle:'Play'};
const ct = 'fgVS'+(channels[source] || 'Study');
document.querySelectorAll('[data-store]').forEach(link=>{let u=new URL(link.href);u.searchParams.set('ct',ct);link.href=u.href;});
const root='https://funappsworld.github.io/pocket-field-tools/verse-or-saying/';
async function copy(text,btn){
 try {await navigator.clipboard.writeText(text);btn.textContent='Copied ✓';}
 catch {let box=document.createElement('textarea');box.value=text;box.readOnly=true;box.rows=4;box.setAttribute('aria-label','Copy this text');btn.after(box);box.select();btn.textContent='Text ready to copy';}
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-copy]');if(b)copy(el(b.dataset.copy).value,b);
});
if(el('round')){
 const items=JSON.parse(el('game').textContent), box=el('round'), daily=Math.floor(Date.now()/86400000);
 let order=[],pos=0,good=0,marks='',extra=0;
 function begin(){
  const day=daily+extra, slot=day%6, offset=(slot>>1)*3;
  let s=Math.floor(day/6)*1009+134;
  function shuffle(a){
   for(let n=a.length-1;n>0;n--){s=(Math.imul(s,1664525)+1013904223)>>>0;let j=Math.floor(s*(n+1)/4294967296);[a[n],a[j]]=[a[j],a[n]];}
   return a;
  }
  const v=shuffle(items.map((_,i)=>i).filter(i=>items[i].y)).slice(offset,offset+3);
  const w=shuffle(items.map((_,i)=>i).filter(i=>!items[i].y)).slice(offset,offset+3);
  order=shuffle(slot%2?[v[2],w[1],w[2]]:[v[0],v[1],w[0]]);
  pos=good=0;marks='';draw();
 }
 function draw(){
  const item=items[order[pos]];
  box.innerHTML='<div class="line"><span class="tag">'+(extra?'Bonus round':'Daily round')+' &nbsp; '+(pos+1)+' / 3</span><span class="mark" aria-hidden="true">“</span></div><blockquote></blockquote><div class="choices"><button>Verse</button><button>Saying</button></div><p class="small">Verse means the words appear together in the World English Bible. Punctuation can differ.</p>';
  box.querySelector('blockquote').textContent=item.phrase;
  box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>reveal(item,i===0));
 }
 function reveal(it,guess){
  const right=guess===it.y;
  good+=Number(right);marks+=right?'●':'○';
  let end=pos===2;
  box.innerHTML='<div class="line"><span class="tag">'+(right?'Correct':'Look again')+' · '+(it.y?'Verse':'Saying')+'</span><span>'+good+' / '+(pos+1)+'</span></div><p class="reply"></p><p><a id="check"></a></p>'+(end?'<h2>'+good+' out of 3. Your turn to ask.</h2><p class="small">FORGED for men • Day 1 and Bible Basics are free on iPhone and iPad. Days 2–90 require Premium.</p><a class="btn next" id="go">Try free Day 1 in FORGED ↗</a><div class="row"><button class="mini" id="share">Copy challenge</button><button id="next" class="mini">Play again</button></div>':'<button class="next" id="next">Next phrase →</button>');
  box.querySelector('.reply').textContent=it.why;
  el('check').textContent='Check '+it.ref+' →';el('check').href=it.slug+'.html'+(channels[source]?'?via='+source:'');
  if(end){
   el('go').href=document.querySelector('[data-store]').href;
   el('share').onclick=()=>copy('Verse or Saying? '+marks+' '+good+'/3. Can you spot the real lines? '+root+'?via=friends',el('share'));
  }
  el('next').onclick=()=>{if(end){extra++;begin();}else{pos++;draw();}box.focus({preventScroll:true});};
  box.focus({preventScroll:true});
 }
 begin();
}
if(el('choice')){
 const panel=el('choice'), answer=el('answer');
 panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  const correct=Number(panel.dataset.correct);
  el('result').textContent=(i===correct?'Correct. ':'Look again. ')+panel.querySelectorAll('button')[correct].textContent.replace(/^[AB] · /,'');
  answer.hidden=false;panel.hidden=true;answer.focus({preventScroll:true});
 });
 el('send').onclick=()=>copy('Try this before you look up the passage. '+el('prompt').textContent+' '+document.querySelector('link[rel=canonical]').href+'?via=friends',el('send'));
}
if(el('pick')){
 const yes=el('pick').dataset.v==='V';
 el('pick').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  el('tag').textContent=((i===0)===yes?'Correct':'Look again')+' · '+(yes?'Verse':'Saying');
  el('pick').hidden=true;el('phrase').hidden=true;el('tell').hidden=false;el('tell').focus({preventScroll:true});
 });
}
if(el('personal')){
 const u=el('personal'),hint=el('stat');
 function fill(){
  let l=u.value.trim(),ok=/^https:\/\/influ\.to\/forged\/[a-zA-Z0-9_-]{2,100}\/?$/.test(l)&&!/YOURCODE/i.test(l);
  hint.textContent=ok?'Your link and disclosure are included below. Confirm the link in InfluTo before posting.':l?'Use your own influ.to/forged/ link. The examples below still use free study links.':'Showing free, noncommissioned study invitations.';
  document.querySelectorAll('[data-base]').forEach(b=>{
   b.value=(ok?'I may earn a commission if you subscribe to FORGED through my link.\n\n':'')+b.dataset.base+(ok?'\n\nContinue with Joshua 1:9 in FORGED for men. Day 1 is free on iPhone and iPad. Days 2–90 require Premium. '+l:'');
   b.closest('article').querySelector('button').textContent=ok?'Copy affiliate invitation':'Copy free invitation';
  });
 }
 u.addEventListener('input',fill);fill();
}
