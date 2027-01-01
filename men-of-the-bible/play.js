(function(){
"use strict";
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),params=new URLSearchParams(location.search),root=new URL('./',location.href).href,d=JSON.parse($('#data').textContent),idx=Number(document.body.dataset.scene),via=params.get('via')||'',embed=params.get("embed")==='1'&&idx<0;
function quizDate(now,raw){const base=now.toISOString().slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(raw||''))return base;const t=Date.parse(raw+'T00:00:00Z'),b=Date.parse(base+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===raw&&t<=b&&b-t<=365*86400000?raw:base}
const pad=n=>String(n+1).padStart(2,'0'),current=new Date(),currentDay=current.toISOString().slice(0,10),today=quizDate(current,idx<0?params.get('day'):null),day=Math.floor(Date.parse(today+'T00:00:00Z')/86400000),batch=Math.floor(day/6);
if($('#today-quiz'))$('#today-quiz').hidden=today===currentDay;
if(embed){document.body.classList.add('embed');all("a").forEach(el=>{el.target='_blank';el.rel="noopener"})}
let seed=batch%2147483646+1;
function shuffle(a,random=false){for(let i=a.length-1;i>0;i--){let j=Math.floor((random?Math.random():(seed=seed*16807%2147483647)/2147483647)*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a}
let pool=shuffle(d.map((_,i)=>i)),daily=pool.slice(day%6*3,day%6*3+3);
let order,round,mode,correct,finished;
function exactPracticeSet(raw,m,total){const count=m==='teams'?6:m==='practice'?total:0;if(!count||typeof raw!=='string')return null;const items=raw.split('.');if(items.length!==count||items.some(x=>!/^\d{1,2}$/.test(x)))return null;const nums=items.map(Number);return new Set(nums).size===count&&nums.every(n=>n>=0&&n<total)?nums:null}
function scoreChallengeURL(m,stamp,selected){const u=new URL(root);u.searchParams.set('via','share');u.searchParams.set('day',stamp);if(m==='teams'||m==='practice'){u.searchParams.set('mode',m);u.searchParams.set('set',selected.join('.'))}return u.href}

const share=async(msg,el)=>{if(typeof navigator.share==='function'){try{const match=msg.match(/https:\/\/[^\s]+$/);await navigator.share(match?{title:'Men of the Bible',text:msg.slice(0,match.index).trim(),url:match[0]}:{title:'Men of the Bible',text:msg});let b=el.textContent;el.textContent='Share opened';setTimeout(()=>el.textContent=b,2300);return}catch(e){if(e&&e.name==='AbortError')return}}try{await navigator.clipboard.writeText(msg);let b=el.textContent;el.textContent='Copied ✓';setTimeout(()=>el.textContent=b,2300)}catch{window.prompt("Copy this text",msg)}};
const tagged=/^(p|d|s)(0[1-9]|1[0-8])$/.test(via)||['calendar','share','feed','deck','wall'].includes(via);
function persistLinks(){
 if(!tagged)return;
 all("main a[href],header a[href]").forEach(el=>{let u=new URL(el.href);
 if(!u.href.startsWith(root)||u.searchParams.has("via")||!(/\.html$|\/$/.test(u.pathname)))return;
 u.searchParams.set("via",via);if(wordleverse&&!u.searchParams.has("utm_source"))u.searchParams.set("utm_source","wordleverse.net");el.href=u.href})
}
const wordleverseHosts=['wordleverse.net','www.wordleverse.net'];
function isWordleverse(source,referrer,code,embedded,topLevel){
 if(code!=='d08'||embedded||!topLevel)return false;
 if(wordleverseHosts.includes(source))return true;
 try{const ref=new URL(referrer);return ref.protocol==='https:'&&wordleverseHosts.includes(ref.hostname)}catch{return false}
}
function searchVisit(){try{const h=new URL(document.referrer).hostname;if(/^(www\.)?google\.(com|ca|co\.uk|com\.au|co\.nz|ie|co\.in)$/.test(h))return 'Google';if(/^(www\.)?bing\.com$/.test(h))return 'Bing'}catch{}return ''}
const searchOrigin=!embed&&self===top&&(!via||via==='d08')?searchVisit():'';
const wordleverse=isWordleverse(params.get('utm_source'),document.referrer,via,embed,self===top);
function currentEventMarkup(now=Date.now()){
 if(now<Date.parse('2026-12-29T05:00:00Z')||now>=Date.parse('2027-01-28T05:00:00Z')||!Number.isFinite(now))return '';
 const base='https://apps.apple.com/';
 const links=[['us','US'],['ca','Canada'],['gb','UK'],['au','Australia']].map(([r,label])=>'<a target="_blank" rel="noopener" href="'+base+r+'/app/forged-daily-bible-for-men/id6794772046?eventid=6833324898">'+label+'</a>').join(' · ');
 return '<details class="panel" style="margin-top:1rem"><summary>January challenge on iPhone or iPad</summary><img src="https://is1-ssl.mzstatic.com/image/thumb/-I_fLtyROBL92TvEDlCwhw/1200x630fo.jpg" width="1200" height="630" alt="Official FORGED New Year Bible Challenge artwork" loading="lazy" style="width:100%;max-width:240px;height:auto;border-radius:8px;display:block;margin:.75rem 0"><p>New Year Bible Challenge runs through January 27 (Toronto). The free daily devotional stays available afterward. Premium is optional.</p><p>View the current App Store event: '+links+'</p></details>';
}
function previewHref(){if(searchOrigin)return '../through-the-screen/forged-first-ten-minutes.html?entry=men-'+searchOrigin+'#try-one-minute';
 const u=new URL('../through-the-screen/forged-daily-bible-for-men.html#day-one-preview',location.href);
 if(wordleverse)u.searchParams.set('from','men-of-the-bible-wordleverse');
 return u.href
}
if(wordleverse||searchOrigin)all('a[href$="forged-daily-bible-for-men.html#day-one-preview"]').forEach(a=>{a.href=previewHref()});
function tag(code){all('a.store').forEach(a=>{let u=new URL(a.href);u.searchParams.set('ct',searchOrigin?'mbQuiz'+searchOrigin:wordleverse?'mbWordleverse':'mb'+(tagged?via:embed?'embed':code));a.href=u})}
// Keep existing referral campaigns intact. Give untagged study buttons a topic.
const dailyActions = [
  "Which task could you trust someone else to lead this week?",
  "Whose work went unnoticed today? Thank them for one specific detail.",
  "What fact would you speak up about if the room disagreed?",
  "Who could you ask to stand beside you for a hard conversation?",
  "How could you make room for someone to earn with dignity?",
  "Who keeps asking the same question? Listen once more before you answer.",
  "Who could use a regular seat at your table?",
  "Whose advice have you dismissed because of their job title?",
  "What do you need to see for yourself before offering a solution?",
  "What small change could you test before asking others to commit?",
  "Whose reputation could you protect by pausing before you speak?",
  "What would it cost to repair a mistake you have already admitted?",
  "Who deserves a second invitation, even with questions still open?",
  "Whose work could you vouch for with a specific example?",
  "Could you offer a correction in private today?",
  "Who might need to hear that you are okay?",
  "Who has quietly fallen out of touch? Make the first call.",
  "What could you prepare before a stranger arrives?"
];
// Keep the first screen focused on playing. Retain the role-play as a second path.
const hero = $('.hero');
const lesson = $('#game');
if (hero && lesson && !embed) {
  const sidePath = hero.querySelector('p a.btn');
  if (sidePath) {
    const paragraph = sidePath.closest('p');
    sidePath.classList.remove('btn');
    paragraph.classList.add('outside');
    lesson.after(paragraph);
  }
  const opener = hero.querySelector('.intro');
  const hooks = {
    3: 'Deborah had a message for Barak. His answer began with one condition.',
    5: 'A boy hears his name in the dark. Even Eli needs time to understand why.',
    8: 'He slipped out with a few men. The officials had no idea where he went.'
  };
  if (opener && hooks[idx]) opener.textContent = hooks[idx];
  if (idx === 4 && hero.querySelector('h1')) hero.querySelector('h1').textContent = 'What did Boaz tell his crew after lunch?';
  if (idx === 13 && hero.querySelector('.meta')) hero.querySelector('.meta').textContent = '14 / 18 · Acts 9 · Friendship';
  if (idx === -1) {
    hero.querySelector('h1').textContent = 'Men of the Bible quiz: can you get all three right?';
    if (opener) opener.textContent = 'Play three questions each day or test all 18 stories. Pick an answer to see the Bible passage. No sign-up.';
    const lead = $('aside h2 + p');
    if (lead) lead.textContent = 'FORGED gives men a free three-minute Bible session and one verse game every day: verse, meaning, action and prayer.';
    const install = $('aside a.store');
    if (install) install.textContent = 'Try FORGED daily free on iPhone or iPad ↗';
  }
}
if (idx >= 0 && dailyActions[idx]) {
  const button = $('aside a.store');
  if (button) {
    const intro = button.previousElementSibling;
    if (intro && intro.tagName === 'P') {
      intro.textContent = dailyActions[idx] + ' Start with Joshua 1:9 in FORGED, then choose one act of courage and take a minute to pray.';
    }
    button.textContent = 'Try FORGED daily free on iPhone or iPad ↗';
    const info = button.nextElementSibling;
    if (info && info.tagName === 'SMALL') {
      info.textContent = 'No account needed. Daily devotional and one verse game free. Days 2–90 of the full journey require Premium. The web quiz stays free.';
      const prices = info.nextElementSibling;
      if (prices && prices.tagName === 'SMALL' && prices.textContent.includes('lifetime')) {
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = 'Premium plans and prices';
        prices.before(details);
        details.append(summary,prices);
      }
    }
    const preview = document.createElement('a');
    preview.href = previewHref();
    preview.textContent = 'Preview Day 1 in your browser';
    preview.style.margin = '0.8rem 0';
    button.after(preview);
  }
}
function start(m,useShared=false){
mode=m;round=0;correct=[];finished=false;
const incoming=idx<0&&useShared?exactPracticeSet(params.get('set'),m,d.length):null;
order=idx>=0?[idx]:m==='daily'?daily.slice():incoming||shuffle(pool.slice(),true).slice(0,m==='teams'?6:18);
tag(idx>=0?'Study'+pad(idx):m);
all('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode===m)));
show()
}
function show(){
if('speechSynthesis' in window)speechSynthesis.cancel();
const i=order[round],s=d[i],panel=$('#game');
let label=idx>=0?'Question '+pad(idx):mode==='daily'?(today===currentDay?'':'Shared set · ')+today+' UTC':mode==='teams'?'Team '+(round%2?'B':'A'):'All 18';
panel.innerHTML=`<div class="meta">${label} &nbsp; / &nbsp; ${idx>=0?s[2]:(round+1)+' of '+order.length}</div><h2 tabindex="-1">${s[6]}</h2><div class="choices"></div><div class="row"><button id="listen">Listen to question</button>${idx<0?'<span class="tiny">'+s[2]+'</span>':''}</div><div id="result" aria-live="polite"></div>`;
const choices=[[1,2,0],[0,2,1],[1,0,2],[2,1,0],[0,1,2],[2,0,1]][(i*5+2+(idx<0?day:0))%6];
choices.forEach((n,k)=>{const btn=document.createElement('button');btn.className='choice';btn.innerHTML='<b>'+'ABC'[k]+'</b>'+s[7+n];btn.onclick=()=>{
if('speechSynthesis' in window)speechSynthesis.cancel();
all('.choice').forEach((b,j)=>{b.disabled=true;if(choices[j]===0)b.classList.add('good');else if(j===k)b.classList.add('bad')});
correct.push(n===0);
$('#result').innerHTML=`<p class="feature"><strong>${n===0?'You got it.':'The answer is '+ 'ABC'[choices.indexOf(0)]+'.'}</strong> ${s[7]}</p><p>${s[10]}</p><p><a target="_blank" rel="noopener" href="${s[13]}">Read ${s[2]} ↗</a></p>`+(idx<0?`<div class="row"><button class="solid" id="next">${round+1===order.length?'See your score':'Next question →'}</button><a href="${s[0]}.html" target="_blank" rel="noopener">Discussion guide</a></div>`:'<a class="btn solid" href="#action">Try the challenge ↓</a>');
// Give readers a practical next step immediately after the answer.
if (idx >= 0) {
  const action = $('#action .feature');
  const shortcut = $('#result a[href="#action"]');
  if (action && shortcut) {
    const nextStep = document.createElement('p');
    const label = document.createElement('strong');
    label.textContent = 'Before tomorrow ';
    nextStep.append(label, document.createElement('br'), action.textContent);
    shortcut.before(nextStep);
    shortcut.textContent = 'Track this action ↓';
    shortcut.classList.remove('solid');
  }
}
persistLinks();
const answer = $('#result');
if (answer.getBoundingClientRect().top > window.innerHeight - 135) {
  answer.scrollIntoView({block:'start'});
}
if($('#next'))$('#next').onclick=()=>{round++;if(round===order.length)finish();else show();panel.scrollIntoView({block:'start'});panel.querySelector('h2').focus({preventScroll:true})}
};$('.choices').appendChild(btn)});
if('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window){$('#listen').onclick=()=>{if(speechSynthesis.speaking){speechSynthesis.cancel();return}let u=new SpeechSynthesisUtterance(s[6]+' '+choices.map((n,k)=>'ABC'[k]+'. '+s[7+n]+'.').join(" "));u.lang="en-US";speechSynthesis.speak(u)}}else $('#listen').hidden=true
}
function finish(){
finished=true;const score=correct.filter(Boolean).length,team=n=>correct.filter((x,i)=>x&&i%2===n).length;const headline=mode==='teams'?`A ${team(0)} · B ${team(1)}`:score+' / '+order.length;
const target=order[Math.max(0,correct.indexOf(false))],s=d[target];
$('#game').innerHTML=`<div class="meta">Men of the Bible · ${mode==='daily'?today+' UTC':mode}</div><h2 tabindex="-1">${headline}</h2><p>${correct.map(x=>x?'🟩':'⬜').join(' ')}</p><p>${score===order.length?'One to take with you':'Revisit a missed story'} &nbsp;·&nbsp; <a target="_blank" rel="noopener" href="${s[0]}.html">${s[1]}</a></p><blockquote>${s[11]}</blockquote><div class="row"><button class="solid" id="score">Share score challenge</button><button id="replay">Play again</button></div><p class="tiny">${mode==='daily'?'Share this exact three-question set, even if a friend plays tomorrow. The regular daily quiz resets at midnight UTC.':'Share the same question set and date for up to 365 days. Play again for a new order.'}</p><a class="btn store" target="_blank" rel="noopener" href="${$('aside .store').href}">Try FORGED daily free ↗</a><small>Turn a story into a daily habit. Start with Joshua 1:9, one act of courage and quiet prayer.<br>iPhone and iPad · No account · Free devotional and verse game every day · Optional Premium: days 2–90 of the extended journey</small>${embed?'':`<p><a id="after-score-preview" href="${previewHref()}">Preview Day 1 first, no install needed →</a></p>${currentEventMarkup()}`}`;
persistLinks();$('#score').onclick=()=>share('Men of the Bible · '+(mode==='daily'?today+' UTC':mode==='teams'?'Teams · '+today+' UTC':'All 18 · '+today+' UTC')+' · '+headline+'\n'+correct.map(x=>x?'🟩':'⬜').join('')+'\nYour turn: try the exact same questions. '+scoreChallengeURL(mode,today,order),$('#score'));
$('#replay').onclick=()=>start(mode)
}
all('[data-mode]').forEach(el=>el.onclick=()=>start(el.dataset.mode));
const key='mb-actions-v1';
function get(){try{return JSON.parse(localStorage.getItem(key))||[]}catch{return []}}
function refresh(){if($('#follow'))$('#follow').hidden=!get().includes(idx);if($('#save'))$('#save').textContent=get().includes(idx)?'Marked done ✓  ·  Undo':'Mark this action done';if($('#counter'))$('#counter').textContent=get().length+' of 18 actions done on this device';all('[data-i]').forEach(el=>{el.querySelector('small').textContent=get().includes(+el.dataset.i)?'✓ Done here':'Open story →'})}
if($('#save')){
 const follow=document.createElement('div');follow.id='follow';follow.className='panel';follow.hidden=true;
 follow.innerHTML='<div class="meta">After today’s action</div><h3>What will you do tomorrow?</h3><p>Try a free daily verse, meaning, action and prayer session in FORGED. You can also play three more questions here.</p><div class="row"><a class="btn solid store" href="'+$('aside .store').href+'">Try FORGED daily free ↗</a><a href="./">Play the daily three</a></div><small>No account needed · Daily session free · Days 2–90 of the full journey require Premium</small>'+currentEventMarkup();
 $('#save').closest('section').appendChild(follow)
}
if($('#save'))$('#save').onclick=()=>{const ar=get();try{localStorage.setItem(key,JSON.stringify(ar.includes(idx)?ar.filter(x=>x!==idx):[...ar,idx]));refresh()}catch{$('#save').textContent='Local saving unavailable'}};
if($('#clear'))$('#clear').onclick=()=>{try{localStorage.removeItem(key);refresh()}catch{}};
if($('#topic'))$('#topic').onchange=()=>all('[data-topic]').forEach(el=>el.hidden=$('#topic').value!=='All'&&el.dataset.topic!==$('#topic').value);
if($('#copy'))$('#copy').onclick=()=>share(d[idx][5]+'\n'+d[idx][6]+'\nVote before you check the passage. '+location.href.split(/[?#]/)[0]+'?via=share',$('#copy'));
if($('#image'))$('#image').onclick=()=>{
let c=document.createElement('canvas');c.width=1080;c.height=1350;let g=c.getContext('2d'),s=d[idx];
g.fillStyle='#101718';g.fillRect(0,0,1080,1350);g.strokeStyle='#b37b40';g.lineWidth=3;g.strokeRect(38,38,1004,1274);g.fillStyle='#edb673';g.font='bold 32px monospace';g.fillText('MEN OF THE BIBLE    /    '+pad(idx),100,145);
g.font='84px Georgia';g.fillStyle='#fff4dd';let y=318,line='';for(let w of s[6].split(' ')){if(g.measureText(line+w).width>862){g.fillText(line,100,y);line='';y+=99}line+=w+' '}g.fillText(line,100,y);g.fillStyle='#edb673';g.font='bold 44px Georgia';g.fillText(s[2],100,1020);g.font='33px system-ui';g.fillText('Take a guess before you look.',100,1100);g.font='bold 28px monospace';g.fillText('FORGED   /   DAILY BIBLE FOR MEN',100,1240);const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download=s[0]+'.png';a.click()
};
persistLinks();refresh();window.addEventListener('pageshow',refresh);start(['teams','practice'].includes(params.get('mode'))?params.get('mode'):'daily',true)
})();