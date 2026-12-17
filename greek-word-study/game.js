'use strict';
const $=id=>document.getElementById(id);
const base='https://funappsworld.github.io/pocket-field-tools/greek-word-study/';
const param=new URLSearchParams(location.search), via=param.get('via');
const lane=standalone?'file':window.top!==window.self?'embed':['partner','arcade','peer','group','directory','feed'].includes(via)?via:topic<0?'daily':'study';
const campaign='fg-switch-'+lane;
const appleQuery='?pt=129123876&ct='+encodeURIComponent(campaign)+'&mt=8';
const resultStore='https://apps.apple.com/app/id6794772046?pt=129123876&ct='+encodeURIComponent(campaign+'-result')+'&mt=8';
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
let state=day,deck=[],historyCards=[],step=0,locked=false,practice=false;
function rnd(){state=(1664525*state+1013904223)>>>0;return state/4294967296}
function shuffled(list){let x=list.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}
function start(pr=false){
 practice=pr;state=pr?Math.floor(Math.random()*4000000000):day;
 deck=topic<0?shuffled(data.map((_,i)=>i)).slice(0,5).map(i=>[i,Math.floor(rnd()*2)]):[[topic,0],[topic,1]];
 historyCards=[];step=0;draw(false);
}
function moveFocus(el){el.focus({preventScroll:true});if(el.getBoundingClientRect().bottom>innerHeight||el.getBoundingClientRect().top<0)el.scrollIntoView({block:'nearest'})}
function progress(){
 $('dots').innerHTML=deck.map((v,i)=>'<i class="'+(historyCards[i]?(historyCards[i].ok?'yes':'no'):i===step?'now':'')+'"></i>').join('');
 $('progress').textContent=(practice?'Practice':topic<0?'Daily five':'Passage')+' · '+Math.min(step+1,deck.length)+' of '+deck.length;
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
 const title=topic<0?(practice?'Practice round':'Daily round · '+new Date(day*86400000).toISOString().slice(0,10)):w.name+' · Two readings';
 const share='Verse Switch · '+title+'\n'+marks+'  '+count+'/'+deck.length+'\n'+(topic<0?'Can you get five without looking them up?':w.hook)+'\n'+base+(topic<0?'':w.slug+'.html')+'?via=peer';
 $('board').innerHTML='<div class="score"><p class="tag">'+title+'</p><h2 id="end" tabindex="-1">'+count+' / '+deck.length+' · '+(count===deck.length?'Clean sweep.':'Check the clues.')+'</h2><ul class="resultList">'+review+'</ul><div class="buttons"><button id="copy">Copy score</button><button id="again">'+(topic<0?'Practice five more':'Try the pair again')+'</button></div><div id="sharebox" role="status"></div><p class="tag">Try this today · '+focusWord.name+'</p><p>'+focusWord.challenge+'</p><a target="_blank" rel="noopener" href="'+resultStore+'" class="btn gold">Try Day 1 free in FORGED ↗</a><p class="note">FORGED is a daily Bible plan for men on iPhone and iPad. Start with Joshua 1:9, one act of courage and time to pray. Days 2–90 require Premium.</p><p><a target="_blank" rel="noopener" href="https://getforged.rork.app/forge">Preview the first day in your browser</a></p></div>';
 if(typeof navigator!=='undefined'&&navigator.share){const send=document.createElement('button');send.textContent='Challenge a friend';send.onclick=async()=>{try{await navigator.share({title:'Verse Switch',text:share})}catch(e){if(e.name!=='AbortError')$('sharebox').textContent=share}};$('copy').after(send)}
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(share);$('sharebox').textContent='Score copied without spoilers.'}catch{$('sharebox').textContent=share}};
 $('again').onclick=()=>{start(true);moveFocus($('question'))};moveFocus($('end'));
}
if($('board')){
 start();document.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||/input|textarea|select/i.test(e.target.tagName))return;
 if(/^[123]$/.test(e.key)&&!locked&&$('choices'))$('choices').children[Number(e.key)-1].click();
 if(e.key==='Enter'&&$('advance')&&e.target===$('answer')){e.preventDefault();$('advance').click()}});
 if($('clock')){function tick(){let s=86400-Math.floor(Date.now()/1000)%86400;$('clock').textContent=day!==Math.floor(Date.now()/86400000)?'New round available · Refresh to play':'New round in '+[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')}tick();setInterval(tick,1000)}
}
if($('find')){
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 $('find').oninput=()=>{let n=0;for(const el of document.querySelectorAll('.card')){el.hidden=!norm(el.textContent+' '+el.dataset.alias).includes(norm($('find').value));if(!el.hidden)n++}$('matches').textContent=n?n+' of 18 words':'Try “love”, “peace” or “logos”.'};
}
document.querySelectorAll('[data-copy]').forEach(btn=>btn.onclick=async()=>{let f=$(btn.dataset.copy);try{await navigator.clipboard.writeText(f.value);btn.textContent='Copied ✓'}catch{f.select();btn.textContent='Text selected · Copy now'}});
function openNote(){let target=$(location.hash.slice(1));if(target?.tagName==='DETAILS')target.open=true}
openNote();window.addEventListener('hashchange',openNote);