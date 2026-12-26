'use strict';
const el = id => document.getElementById(id);
const param = new URLSearchParams(location.search).get('via');
const channels = Object.assign(Object.create(null),{feed:'Read',men:'Men',pin:'Pin',player:'Play',friends:'Share',host:'Host',editor:'Edit',blog:'Post',partner:'Guide',mail:'Edit',social:'Social',arcade:'Play',group:'Group',puzzle:'Play'},{slowden:'Slow',lowtime:'Low',rando:'Rando',best:'Best',dailydles:'Dailies',daily:'Today',wordleverse:'Words',puzzled:'Puzzle',rssamp:'Read',dlelist:'List',orgdle:'Dle',webplay:'Box',gggames:'GG',dles:'Dles'});
const sites={'webplaybox.com':'webplay','gggames.cc':'gggames','dles.aukspot.com':'dles','mydailydle.com':'daily','slowden.com':'slowden','lowtimegames.com':'lowtime','rando.gg':'rando','pinterest.com':'pin','pinterest.ca':'pin','rssamp.com':'rssamp','bestdaily.games':'best','dailydles.com':'dailydles','todaysdailies.com':'daily','puzzled.online':'puzzled','wordleverse.net':'wordleverse','dlelist.com':'dlelist','dlegames.org':'orgdle'};
let via='';
try { via=sites[new URL(document.referrer).hostname.replace(/^(?:www|ca)\./,'')]||''; } catch {}
const source=channels[param] && !['arcade','player','puzzle'].includes(param) ? param : via || (channels[param]?param:'');
const ct='fgVS'+(channels[source]||'Study');
const framed=window.self!==window.top;
function externalStore(a){if(framed){a.target='_blank';a.rel='noopener';}}
if(source){
 document.querySelectorAll('a[href]').forEach(a=>{
  const u=new URL(a.href);
  if(u.origin===location.origin && u.pathname.startsWith('/pocket-field-tools/verse-or-saying/') && !u.search && !u.hash && (/\.html$/.test(u.pathname)||u.pathname.endsWith('/')) && !u.pathname.endsWith('/creators.html')){
    u.searchParams.set('via',source);a.href=u.href;
  }
 });
}
if(framed && el('round')){
 const s=document.createElement('style');
 s.textContent='header,.split>div:not(#round){display:none}main{padding:0;width:100%}.split{display:block}.deck{border-radius:0;padding:clamp(.78rem,3vw,1.4rem)}.deck blockquote{font-size:clamp(1.45rem,5vw,2.35rem)}.wrap,aside.app{margin:1rem auto;width:94%}.deck .mark{font-size:1rem;line-height:1.1}';
 document.head.appendChild(s);
}
document.querySelectorAll('[data-store]').forEach(link=>{let u=new URL(link.href);u.searchParams.set('ct',ct);link.href=u.href;externalStore(link);});
const root='https://funappsworld.github.io/pocket-field-tools/verse-or-saying/';
async function copy(text,btn){
 try {await navigator.clipboard.writeText(text);btn.textContent='Copied ✓';}
 catch {let box=document.createElement('textarea');box.value=text;box.readOnly=true;box.rows=4;box.setAttribute('aria-label','Copy this text');btn.after(box);box.select();btn.textContent='Text ready to copy';}
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-copy]');if(b)copy(el(b.dataset.copy).value,b);
});
// Shared links contain only a public deterministic puzzle-set number, never player data.
function vsSet(day,raw){if(!/^(0|[1-9][0-9]{0,6})$/.test(raw||''))return null;const n=Number(raw);return Number.isSafeInteger(n)&&n>=0&&n<10000000?n:null}
function vsRound(items,day){
 const slot=day%6, offset=(slot>>1)*3;
 let s=Math.floor(day/6)*1009+134;
 function shuffle(a){for(let n=a.length-1;n>0;n--){s=(Math.imul(s,1664525)+1013904223)>>>0;let j=Math.floor(s*(n+1)/4294967296);[a[n],a[j]]=[a[j],a[n]];}return a}
 const v=shuffle(items.map((_,i)=>i).filter(i=>items[i].y)).slice(offset,offset+3);
 const w=shuffle(items.map((_,i)=>i).filter(i=>!items[i].y)).slice(offset,offset+3);
 return shuffle(slot%2?[v[2],w[1],w[2]]:[v[0],v[1],w[0]]);
}
function vsShareURL(set){const u=new URL('https://funappsworld.github.io/pocket-field-tools/verse-or-saying/');u.searchParams.set('via','friends');u.searchParams.set('set',String(set));return u.href}
if(el('round')){
 const items=JSON.parse(el('game').textContent), box=el('round'), daily=Math.floor(Date.now()/86400000);
 const setParam=new URLSearchParams(location.search).get('set'), sharedSet=vsSet(daily,setParam), isShared=sharedSet!==null;
 let order=[],pos=0,good=0,marks='',extra=0,ignorePointerUntil=0,roundDay=daily;
 function begin(){
  roundDay=((isShared?sharedSet:daily)+extra)%10000000;
  order=vsRound(items,roundDay);
  pos=good=0;marks='';draw();
 }
 function draw(){
  const item=items[order[pos]];
  box.innerHTML='<div class="line"><span class="tag">'+(extra?'Bonus round':isShared?'Friend round':'Daily round')+' &nbsp; '+(pos+1)+' / 3</span><span class="mark" aria-hidden="true">“</span></div><blockquote></blockquote><div class="choices"><button>Verse</button><button>Saying</button></div><p class="small">Verse means the words appear together in the World English Bible. Punctuation can differ.</p>';
  box.querySelector('blockquote').textContent=item.phrase;
  if(framed)box.querySelector('.mark').textContent='Verse or Saying?';
  box.querySelectorAll('button').forEach((b,i)=>b.onclick=e=>{if(e.detail>0&&(e.detail>1||performance.now()<ignorePointerUntil))return;reveal(item,i===0);});
 }
 function reveal(it,guess){
  const right=guess===it.y;
  good+=Number(right);marks+=right?'●':'○';
  let end=pos===2;
  box.innerHTML='<div class="line"><span class="tag">'+(right?'Correct':'Look again')+' · '+(it.y?'Verse':'Saying')+'</span><span>'+good+' / '+(pos+1)+'</span></div><p class="reply"></p><p><a id="check"></a></p>'+(end?'<h2>'+good+' out of 3. Try it on a friend.</h2><p class="small">What have you been putting off? Take one step with Joshua 1:9 in FORGED for men. Free daily session and one verse game on iPhone and iPad. Days 2–90 of the full journey require Premium.</p><a class="btn next" id="go">Try FORGED daily free ↗</a><div class="row"><button class="mini" id="share" aria-controls="share-manual">Copy exact challenge</button><button id="next" class="mini">Play another 3</button></div><div id="share-manual" hidden><label for="share-result">Same three phrases, no answers</label><textarea id="share-result" readonly rows="3" style="box-sizing:border-box;width:100%;min-height:90px;font:inherit;color:#182f31;background:#fffdf2;border:1px solid currentColor;border-radius:8px;padding:8px"></textarea><p class="small" id="share-status" role="status"></p></div><p class="small"><a id="same-set">Replay this exact set</a><span id="today-wrap"> · <a id="today-set">Today’s three</a></span></p>':'<button class="next" id="next">Next phrase →</button>');
  box.querySelector('.reply').textContent=it.why;
  el('check').textContent='Check '+it.ref+' →';el('check').href=it.slug+'.html'+(channels[source]?'?via='+source:'');
  if(end){
   el('go').href=document.querySelector('[data-store]').href;externalStore(el('go'));
   const exact=vsShareURL(roundDay), invite='Verse or Saying? '+marks+' '+good+'/3. Can you match my score on these same three phrases? '+exact;
   el('same-set').href=exact;
   const today=new URL(root);if(source)today.searchParams.set('via',source);el('today-set').href=today.href;
   el('today-wrap').hidden=!isShared&&!extra;
   // Always show the exact invite as a usable manual copy fallback.
   el('share').onclick=async()=>{
    el('share-manual').hidden=false;const field=el('share-result');field.value=invite;
    try{await navigator.clipboard.writeText(invite);el('share-status').textContent='Copied. Same set, no answer spoilers.';}
    catch{field.focus();field.select();el('share-status').textContent='Select and copy the invitation below.';}
   };
  }
  el('next').onclick=e=>{if(e.detail>1)return;ignorePointerUntil=performance.now()+400;if(end){extra++;begin();}else{pos++;draw();}box.focus({preventScroll:true});};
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
   b.value=(ok?'I may earn a commission if you subscribe to FORGED through my link.\n\n':'')+b.dataset.base+(ok?'\n\nContinue with Joshua 1:9 in FORGED for men. The daily devotional is free on iPhone and iPad. Days 2–90 of the full journey require Premium. '+l:'');
   b.closest('article').querySelector('button').textContent=ok?'Copy affiliate invitation':'Copy free invitation';
  });
 }
 u.addEventListener('input',fill);fill();
}
