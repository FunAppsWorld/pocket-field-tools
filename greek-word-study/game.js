'use strict';
const $=id=>document.getElementById(id);
const base='https://funappsworld.github.io/pocket-field-tools/greek-word-study/';
const param=new URLSearchParams(location.search), via=param.get('via');
const lane=standalone?'file':window.top!==window.self?'embed':['partner','arcade','peer','group','directory','feed','seminar','whatsapp','email'].includes(via)?via:topic<0?'daily':'study';
let fromBox=false;
try{fromBox=/^https:\/\/(www\.)?vibegamebox\.com\//i.test(document.referrer)}catch{}
const incoming=(param.get('utm_source')||'').toLowerCase();
const directoryLane=()=>{if(standalone)return '';
 for(const host of ['qorble.com','listdle.com','frontrow.games','webplaybox.com','aibrowsergames.net','everydaypuzzles.org','freepcgames.net','tinyjargames.com','raidcade.games','christiangaming.com','paraulogic.cc','krillionverse.com','joyantenna.com','openplaygd.vercel.app','playlin.io','game-loop.com','plaxzy.com','tabatu.com','mydles.com','dles.today','loveaigame.com','dailies.games','yokily.com','pixelgameshub.com','joystumble.com','cool77.com','dlegameshub.com','elkygames.com']){
  if(incoming===host||incoming===host.split('.')[0])return host.split('.')[0];
  try{if(new URL(document.referrer).hostname.replace(/^www\./,'')===host)return host.split('.')[0]}catch{}
 }
 return ''
};
function observedSearchLane(standalone, embedded, via, param, referrer){
 if(standalone||embedded||via)return '';
 try{const u=new URL(referrer);if(u.protocol==='https:'){const host=u.hostname.replace(/^www\./,'');if(host==='wordleverse.net')return 'wordleverse';if(/^(google\.(com|ca|co\.uk|com\.au|co\.nz|ie|co\.in))$/.test(host))return 'google';if(host==='bing.com')return 'bing';}}catch{}
 return param.getAll('utm_source').length===1&&param.get('utm_source')==='wordleverse.net'?'wordleverse-tag':'';
}
const sourceLane=fromBox?'vgb':directoryLane()||observedSearchLane(standalone,window.top!==window.self,via,param,document.referrer)||lane;
const dlesReferral=!standalone&&window.top===window.self&&/^https:\/\/(www\.)?dles\.today\//i.test(document.referrer);
function versePreviewEntry(standalone, embedded, source){
 if(standalone||embedded)return '';
 return source==='vgb'?'verse-switch-vgb':source==='arcade'?'verse-switch-arcade':'verse-switch-browser';
}
const verseEntry=versePreviewEntry(standalone,window.top!==window.self,sourceLane);
const previewEntry=dlesReferral?'verse-switch-dles':verseEntry;
const versePreview='https://funappsworld.github.io/pocket-field-tools/through-the-screen/forged-first-ten-minutes.html?entry='+previewEntry+'#try-one-minute';
const existingVersePreview=document.querySelector('#verse-switch-preview a');
if(existingVersePreview&&verseEntry)existingVersePreview.href=versePreview;
const campaign=sourceLane==='seminar'?'logosSeminar':'fg-switch-'+sourceLane;
const appleQuery='?pt=129123876&ct='+encodeURIComponent(campaign)+'&mt=8';
const resultStore='https://apps.apple.com/app/id6794772046?pt=129123876&ct='+encodeURIComponent(dlesReferral?campaign:campaign+'-result')+'&mt=8';
const appRegions=[['us','United States'],['ca','Canada'],['gb','United Kingdom'],['au','Australia'],['ie','Ireland'],['nz','New Zealand'],['sg','Singapore'],['za','South Africa'],['in','India'],['ph','Philippines'],['hk','Hong Kong'],['my','Malaysia']];
function resultCampaign(activeRound,roundKey,source,referral,baseCampaign){
 return activeRound&&!referral?'fg-vs-'+roundKey+'-'+source:referral?baseCampaign:baseCampaign+'-result';
}
function resultRegions(tag){
 if(standalone||lane==='embed')return '';
 const links=appRegions.map(([country,label])=>'<a target="_blank" rel="noopener" class="btn" style="min-height:44px;display:inline-flex;align-items:center;justify-content:center" href="https://apps.apple.com/'+country+'/app/forged-daily-bible-for-men/id6794772046?pt=129123876&amp;ct='+encodeURIComponent(tag)+'&amp;mt=8">'+label+'</a>').join('');
 return '<details style="margin:12px 0"><summary style="cursor:pointer;min-height:44px;line-height:1.5;padding:10px 0;font-weight:750">Choose your App Store country</summary><div aria-label="App Store countries" style="display:flex;flex-wrap:wrap;gap:8px">'+links+'</div></details>';
}
function resultArt(){
 return standalone||lane==='embed'?'':'<img src="https://honest-practice-tools.rubberducked.chatgpt.site/release-assets/forged-2026-12-24-1.webp" alt="Actual FORGED 2.0 Today screen: the free three-minute daily devotional" loading="eager" decoding="async" width="640" height="1385" style="display:block;width:92px;max-width:35%;height:auto;border-radius:13px;margin:0 0 14px;border:1px solid currentColor">';
}

document.querySelectorAll('[data-apple]').forEach(a=>{
 const store=a.dataset.store;
 const base=store==='us'
  ?'https://apps.apple.com/us/app/forged-daily-bible-for-men/id6794772046'
  :store==='ca'
   ?'https://apps.apple.com/ca/app/forged-daily-bible-for-men/id6794772046'
   :'https://apps.apple.com/app/id6794772046';
 a.href=base+appleQuery;
});
if(lane==='embed')document.querySelectorAll('[data-a]').forEach(a=>a.target='_blank');
const day=Math.floor(Date.now()/86400000);
const themes=new Map([
["repair",["After an argument",[[7,1],[0,0],[6,0],[13,1],[3,0]],"You apologized. What would the other person actually see you do differently tomorrow?","Read Matthew 12:36 and Matthew 3:8. One passage takes ordinary words seriously. The other asks for fruit. Try finishing this sentence without adding “but” — “I was wrong to say ___. Next time I will ___.”"]],
["bench",["When a friend goes quiet",[[17,0],[8,1],[5,1],[2,1],[0,1]],"Your friend has missed three Saturdays. What could you offer that he can answer with one word?","Compare 2 Corinthians 1:4 with James 2:17. Remember one thing someone did when you were struggling. Offer one specific version of it today. “I’m making dinner Thursday. Can I leave a plate at your door?”"]],
["credit",["Who gets the credit?",[[11,0],[11,1],[1,1],[5,0],[13,0]],"The event went beautifully. Who stacked the last chair after everyone else went home?","Read Acts 6:1–4. Find the two tasks described with the same Greek noun. Which one would get a public thank-you in your group? Take a shift at the other one and learn the name of the person who usually does it."]],

 ['james',['James + Hebrews',[[13,0],[14,1],[2,1],[13,1],[12,1]],'Four clues from James and a tie-breaker from Hebrews. Which line would change the way you handle a hard week?']],
 ['team',['The team behind the meal',[[5,0],[11,0],[11,1],[5,1],[8,1]],'A meal goes missing. Whose work is it to notice? Compare Acts 2 and 6, then name one job your group could share.']],
 ['coach',['The endurance round',[[12,1],[12,0],[4,1],[14,1],[17,0]],'When someone falls behind, what could you say besides “keep going”? Try one sentence you would actually use.']]
]);
const themeKey=param.get('round'),theme=topic<0?themes.get(themeKey):null;
const shared=param.get('seed'),hasSeed=topic<0&&!theme&&/^\d{1,10}$/.test(shared||'')&&Number(shared)<=4294967295;
let seed=day,active=null;
function challengeURL(){
 if(topic>=0)return base+data[topic].slug+'.html?via=peer';
 return base+'?via=peer&'+(active?'round='+themeKey:'seed='+seed)+'#play'
}
let state=day,deck=[],historyCards=[],step=0,locked=false,practice=false;
function rnd(){state=(1664525*state+1013904223)>>>0;return state/4294967296}
function shuffled(list){let x=list.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}
function start(pr=false){
 practice=pr;active=pr?null:theme;seed=pr?Math.floor(Math.random()*4000000000):hasSeed?Number(shared):day;state=active?421:seed;
 const intro=document.querySelector('.launch');
 if($('clock')&&topic<0)$('clock').textContent=pr?'Practice round':active?active[0]:hasSeed?'Friend challenge':'Daily five';
 if(topic<0&&intro)intro.textContent=active?active[2]:pr?'Five more passages. Your score link saves this round.':hasSeed?'Someone sent you these exact five passages. Can you match their score?':'Can you get all five meanings right? Use the Bible passage as your clue. No Greek required.';
 deck=active?active[1]:topic<0?shuffled(data.map((_,i)=>i)).slice(0,5).map(i=>[i,Math.floor(rnd()*2)]):[[topic,0],[topic,1]];
 historyCards=[];step=0;draw(false);
}
function moveFocus(el){el.focus({preventScroll:true});if(el.getBoundingClientRect().bottom>innerHeight||el.getBoundingClientRect().top<0)el.scrollIntoView({block:'nearest'})}
function progress(){
 $('dots').innerHTML=deck.map((v,i)=>'<i class="'+(historyCards[i]?(historyCards[i].ok?'yes':'no'):i===step?'now':'')+'"></i>').join('');
 $('progress').textContent=(practice?'Practice':active?'Group':hasSeed?'Challenge':topic<0?'Daily five':'Passage')+' · '+Math.min(step+1,deck.length)+' of '+deck.length;
 $('tally').textContent=historyCards.filter(x=>x.ok).length+' correct';
}
function draw(focus){
 locked=false;const [i,k]=deck[step],w=data[i],q=w.qs[k];progress();
 $('board').innerHTML='<div class="wrap"><div class="tile"><small>'+w.refs[k]+'</small><b lang="grc">'+w.forms[k]+'</b><em>'+w.name+' · G'+w.id+'</em></div><div><h2 class="question" tabindex="-1" id="question">'+q.q+'</h2><div class="choices" id="choices"></div><div class="answer" id="answer" hidden tabindex="-1" role="status"></div></div></div>';
 const order=shuffled([0,1,2]);order.forEach((a,j)=>{let b=document.createElement('button');b.innerHTML='<span>'+(j+1)+'</span>'+q.a[a];b.onclick=()=>{
 if(locked)return; locked=true;historyCards.push({i,k,ok:a===0});
 Array.from($('choices').children).forEach((z,m)=>{z.disabled=true;if(order[m]===0)z.className='right';else if(m===j)z.className='miss'});
 progress();const out=$('answer');out.hidden=false;out.innerHTML='<b>'+(a===0?'Correct. ':'The answer is ')+q.a[0]+'.</b><p>'+q.why+'</p><button class="gold" id="advance">'+(step===deck.length-1?'See your result':'Next passage')+' →</button>';
 $('advance').onclick=()=>{step++;if(step===deck.length)finish();else draw(true)};moveFocus(out);
 };$('choices').append(b)});
 if(focus)moveFocus($('question'));
}
function finish(){
 const count=historyCards.filter(x=>x.ok).length, marks=historyCards.map(x=>x.ok?'🟩':'🟧').join(''),w=data[deck[0][0]];
 const missed=historyCards.find(x=>!x.ok),focusWord=missed?data[missed.i]:w;
 const review=historyCards.map(x=>{const v=data[x.i];return '<li>'+(x.ok?'✓ ':'Review · ')+'<a target="_blank" rel="noopener" href="'+base+v.slug+'.html?via='+lane+'#compare">'+v.name+' · '+v.refs[x.k]+'</a> — '+v.qs[x.k].a[0]+'</li>'}).join('');
 const title=active?active[0]:hasSeed&&!practice?'Friend challenge':topic<0?(practice?'Practice round':'Daily round · '+new Date(day*86400000).toISOString().slice(0,10)):w.name+' · Two readings';
 const share='Verse Switch · '+title+'\n'+marks+'  '+count+'/'+deck.length+'\n'+(topic<0?'Can you get five without looking them up?':w.hook)+'\n'+challengeURL();
 $('board').innerHTML='<div class="score"><p class="tag">'+title+'</p><h2 id="end" tabindex="-1">'+count+' / '+deck.length+' · '+(count===deck.length?'Clean sweep.':'Check the clues.')+'</h2><ul class="resultList">'+review+'</ul><p class="tag">'+(active&&active[3]?'Take it into the week':'Try this today · '+focusWord.name)+'</p><p>'+(active&&active[3]||focusWord.challenge)+'</p><div style="border-top:1px solid currentColor;margin:1.3rem 0;padding-top:1rem"><p class="tag">FORGED · Daily Bible for Men</p>'+resultArt()+'<h3>What would courage look like before tonight?</h3><p>Read one verse and its meaning, choose one action and pray in the free three-minute daily session.</p><p class="note">No account needed. Daily devotional, one verse game, personal seven-day starter and Bible glossary are free. Premium unlocks days 2–90 of the full journey and Focus Forges.</p>'+(verseEntry?'<p><a target="_blank" rel="noopener" href="'+versePreview+'">Try one minute in your browser first ↗</a>. No install or trial.</p>':'')+'<a target="_blank" rel="noopener" href="'+(active&&!dlesReferral?resultStore.replace(campaign+'-result','fg-vs-'+themeKey+'-'+sourceLane):resultStore)+'" class="btn gold">Try FORGED daily free on iPhone or iPad ↗</a>'+resultRegions(resultCampaign(!!active,themeKey,sourceLane,dlesReferral,campaign))+'<details style="margin:1em 0"><summary style="cursor:pointer">Try a 30-second courage exercise here</summary><p>In <a target="_blank" rel="noopener" href="https://ebible.org/eng-web/JOS01.htm">Joshua 1:9</a>, what promise comes with the command to be courageous?</p><p>Joshua is told that God will be with him wherever he goes. Who needs to hear from you today? Try starting with “I’ve been meaning to call. Do you have a minute?”</p><p>Pray quietly for the courage to follow through. This exercise is inspired by Day 1.</p></details></div><div class="buttons"><button id="copy">Copy score + challenge link</button><button id="again">'+(topic<0?'Practice five more':'Try the pair again')+'</button></div><div id="sharebox" role="status"></div></div>';
 if(typeof navigator!=='undefined'&&navigator.share){const send=document.createElement('button');send.textContent='Challenge a friend';send.onclick=async()=>{try{await navigator.share({title:'Verse Switch',text:share})}catch(e){if(e.name!=='AbortError')$('sharebox').textContent=share}};$('copy').after(send)}
 if(!standalone){
  const tools=document.createElement('details');
  const summary=document.createElement('summary');summary.textContent='Invite your group by WhatsApp or email';summary.style.cursor='pointer';tools.append(summary);
  const links=document.createElement('div');links.className='buttons';
  for(const source of ['whatsapp','email']){
   const next=new URL(challengeURL());next.searchParams.set('via',source);
   const hook=topic>=0?w.hook:active?active[1].length+' clues · '+active[0]:count===deck.length?'Can you match my perfect score?':'Can you beat my '+count+' out of '+deck.length+'?';
   const invite=hook+'\n'+(topic>=0?'Two Bible passages, one Greek word.':'Try the same five Bible questions.')+' No Greek or sign-up needed.\n'+next.href;
   const a=document.createElement('a');a.className='btn';a.rel='noopener noreferrer';
   if(source==='whatsapp'){a.textContent='Open WhatsApp';a.target='_blank';a.href='https://wa.me/?text='+encodeURIComponent(invite)}
   else{a.textContent='Draft email';a.href='mailto:?subject='+encodeURIComponent('Verse Switch · '+hook)+'&body='+encodeURIComponent(invite)}
   links.append(a)
  }
  tools.append(links);$('sharebox').after(tools)
 }
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(share);$('sharebox').textContent='Score copied without spoilers.'}catch{$('sharebox').textContent=share}};
 $('again').onclick=()=>{start(true);moveFocus($('question'))};moveFocus($('end'));
}
if($('board')){
 start();document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||/input|textarea|select/i.test(e.target.tagName))return;
 if(/^[123]$/.test(e.key)&&!locked&&$('choices'))$('choices').children[Number(e.key)-1].click();
 if(e.key==='Enter'&&$('advance')&&e.target===$('answer')){e.preventDefault();$('advance').click()}});
 if(!standalone&&topic<0&&$('play')){
 const menu=document.createElement('div');menu.className='buttons';menu.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:1em 0';menu.setAttribute('aria-label','Choose a group round');menu.setAttribute('role','navigation');
 for(const [key,[label]] of themes){let a=document.createElement('a');a.href=base+'?round='+key+'&via=group#play';a.className='btn';a.textContent=label;menu.append(a)}
 if(theme||hasSeed){let daily=document.createElement('a');daily.className='btn';daily.href=base;daily.textContent='Today’s five';menu.append(daily)}
 $('play').after(menu);
}
 if($('clock')){function tick(){if(active||hasSeed||practice){$('clock').textContent=practice?'Practice round':active?active[0]:'Friend challenge';return}let s=86400-Math.floor(Date.now()/1000)%86400;$('clock').textContent=day!==Math.floor(Date.now()/86400000)?'New round available · Refresh to play':'New round in '+[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')}tick();setInterval(tick,1000)}
}
if($('find')){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 $('find').oninput=()=>{let n=0;for(const el of document.querySelectorAll('.card')){el.hidden=!norm(el.textContent+' '+el.dataset.alias).includes(norm($('find').value));if(!el.hidden)n++}$('matches').textContent=n?n+' of 18 words':'Try “love”, “peace” or “logos”.'};
}
document.querySelectorAll('[data-copy]').forEach(btn=>btn.onclick=async()=>{let f=$(btn.dataset.copy);try{await navigator.clipboard.writeText(f.value);btn.textContent='Copied ✓'}catch{f.select();btn.textContent='Text selected · Copy now'}});
function openNote(){let target=$(location.hash.slice(1));if(target?.tagName==='DETAILS')target.open=true}
openNote();window.addEventListener('hashchange',openNote);