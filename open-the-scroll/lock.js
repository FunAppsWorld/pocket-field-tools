'use strict';
const one=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s)),q=new URLSearchParams(location.search),me=document.body.dataset.room,track=q.get('via'),get=(k)=>{try{return localStorage.getItem('ots1-'+k)}catch{}},set=(k,v)=>{try{localStorage.setItem('ots1-'+k,v)}catch{}};
const codes={host:'Host',pair:'Pair',next:'Next',play:'Play',gamespa:'GameSpa',nanolobster:'NanoLobster'};
let fromGameSpa=false,fromNanoLobster=false;
try {
  const source=new URL(document.referrer);
  fromGameSpa=source.protocol==='https:'&&(source.hostname==='gamespa.games'||source.hostname==='www.gamespa.games');
  fromNanoLobster=source.protocol==='https:'&&(source.hostname==='nanolobster.com'||source.hostname==='www.nanolobster.com');
}catch{}
const hasCampaign=['utm_source','utm_campaign','ct','ref','source','campaign','invite'].some(k=>q.has(k));
const channel=Object.hasOwn(codes,track)?track:fromGameSpa?'gamespa':fromNanoLobster&&!hasCampaign?'nanolobster':'play';
const lockCampaign=c=>c==='nanolobster'?'fgNanoLobster26':'fgLock'+codes[c];
function rewrite(c){
many('[data-store]').forEach(a=>a.href='https://apps.apple.com/app/id6794772046?pt=129123876&ct='+lockCampaign(c)+'&mt=8');
many('.qr').forEach(i=>i.src=c==='gamespa'?'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACO0lEQVR42u2bwYobQQxEq0L+/5dfDpK627kFZNhAeTEee3R6I6qlktboH16/lOhEJzrRif4Z0b8lyXWNsXD9SUiWOHdDcIu3aOoWkvH8JGHO3RDc4l2JLOG6YAAzl4TgJu9JZuGT5xyhCcHvRFstJWDLkvyJPASX8pvJ7zkgkWzwczcE13h3Eldh0m+Eee+G4EK0+eurT5o/52QIrvL2FNnUSXmfQwtMl+MhuBgNkt1luOmLk+CE4J6efCT4fOCT2m4tD8Et/b467i7DuVKDoie7/gnXMBHmpv1Rk/Tze9HjTMnVwFdGY+Sqwt3oQ3Al2lK1lFdmLBfiyuzysEJwR08YzcCj3ypR6c9p60NwJ9qFlNYWbLdb6LEMQ3DXH0S3Jhwt5/0egqt+1VQmt6svE6WOUqf+Xj4vJbBGQB4vhZk6hOBetKsmaauKmTcwY7b088v1iTm9ZFmx/QymCg/vVT3pkq8nDKbOSrpKwekvd/vLrkGoJgdVQajjoDjz4m3/u9dOKGWZ3z9HEiG4Fc207GfzxzJ9hjoEt/vLuwTRhsnJ7jpKHf3e3K/yye+eE1clyOd4JwTX+vnS77twUhVJPQMfEQ/Bpfr7eCQ9t2z7ao7P5PdX9mN1jkwX6i5WepYZguv7sYz9/RyZnNWrEFzej302Cc8OoZ8dqxDcjq6mfiY+dQXpL78SzenhVa2OXbQdgrvRMKyPNzj7mn7+qSQEd/yT28VzFyM8Ru31UkJweT82TBKd6EQn+j+J/gNXGiEBANcR/wAAAABJRU5ErkJggg==':'qr'+(c==='nanolobster'?'Play':codes[c])+'.png');
many('[data-route]').forEach(a=>{let u=new URL(a.href);u.searchParams.set('via',c);a.href=u});
}
rewrite(channel);
const order='roof nets jars watch well wall manna cloak fire road night grain tree storm loaves coin tent gate'.split(' '),sentence='LOVEINDEEDANDTRUTH';
function refresh(){
let letters=order.map((id,i)=>get(id)?sentence[i]:'_'),count=letters.filter(x=>x!='_').length;
if(one('#strip')){one('#strip').textContent=letters.join('').replace(/(.{4})(.{2})(.{4})(.{3})(.{5})/,'$1 $2 $3 $4 $5');one('#score').textContent=count+' / 18 seals';one('#final').hidden=count!==18}
many('[data-id]').forEach(a=>{if(get(a.dataset.id))a.querySelector('em').textContent='✓ Opened · '+get(a.dataset.id)});
}
refresh();

// A private, editable invitation. No recipient details or message text in the URL.
function offerPractice(){
 const win=one('#win');
 const invitations={
 cloak:"Could we trade five minutes tonight? One person talks, the other listens. Before we give advice, we each ask what would actually help.",
 coin:"Someone’s missing from our usual table. Want to each send a simple ‘I missed you’ today? Let’s keep the names between us and the people we text.",
 fire:"What’s one small promise we can each keep before bed? Let’s check in tonight with just ‘done’ or ‘still working on it’.",
 gate:"Which good message did you smile at and forget to answer? Let’s both reply to one before our next coffee.",
 grain:"Got ten minutes before the next meeting? Let’s each think of a quiet teammate and one real opportunity we can offer them.",
 jars:"Before we buy anything this weekend, want to compare what we need with what we could lend each other?",
 loaves:"Can we cover a gap at the next shared meal? I’ll ask the host what’s missing. Could you help me get it there?",
 manna:"What’s one job you’re tired of doing every week? Let’s trade a chore for one week and compare notes on Sunday.",
 nets:"Remember the shift we barely got through? Before the next one, let’s each thank someone for the exact thing they did.",
 night:"Try a pause with me today. When someone stops mid-thought, count to five before jumping in. Did the rest of the story come out?",
 road:"Could we swap one Bible sentence we find hard to understand? Let’s read the lines on either side before we try to explain it.",
 roof:"Who might miss our next gathering because getting there is hard? I can offer a ride. Could you check which entrance is easiest to use?",
 storm:"I owe someone a reply. Want to take two minutes now and clear one overdue message each? No screenshots needed.",
 tent:"Want to swap a skill this week? I’ll show you one shortcut I use all the time, then you teach me one of yours.",
 tree:"Do I still have something of yours? Let’s check our shelves tonight and agree on a time to bring things back.",
 wall:"What’s the little thing everyone works around here? Let’s take a walk today, pick one issue and report it together.",
 watch:"Before we start tomorrow, I’ll name the first step. Can you point out one thing that could trip us up?",
 well:"Could we make room at lunch this week? I’ll send an invitation with the time and place. Could you save a seat if they say yes?"
 };
 if(!win)return;
 const area=document.createElement('details');
 area.id='practice';
 area.innerHTML='<summary></summary><p class="sub">Edit this invitation before sharing. Nothing sends automatically.</p><textarea id="invitePractice" aria-label="Edit invitation" rows="7" style="display:block;width:100%;padding:10px;font:inherit;box-sizing:border-box"></textarea><div class="tools"><button type="button" data-copy="invitePractice" data-share>Share or copy invitation</button></div>';
 let daily=me==='daily';
 area.querySelector('summary').textContent=daily?'One more challenge before bed?':'Try this with a friend today';

 area.querySelector('textarea').value=(daily?'Before bed, can we each do one thing for someone without waiting to be asked? Let’s check in tonight.':invitations[me])+'\n\n'+(daily?'Try today’s marble lock':'Try the story puzzle')+' • '+location.origin+location.pathname+'?via=pair';
 if(daily)win.append(area);
 else if(invitations[me]&&one('#act')){
   one('#action').after(area);
   const jump=document.createElement('a');
   jump.href='#practice';jump.textContent='Make a two-person plan →';jump.style.display='block';jump.style.marginTop='14px';
   jump.onclick=()=>{area.open=true};win.append(jump);
 }
 const preview=document.createElement('details');
 preview.innerHTML=`<summary>What’s free in FORGED? See Day 1</summary>
 <p class="eyebrow">Optional · Daily Bible for Men · iPhone &amp; iPad</p>
 <h3>Who needs courage from you today?</h3>
 <p>Start with Joshua 1:9 in FORGED. Choose a practical action, then set aside 3, 5 or 10 minutes for quiet prayer.</p>
 <img loading="lazy" style="width:min(100%,210px);height:auto;display:block;margin:1rem auto;border-radius:14px" src="https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/6e/61/a5/6e61a5fb-5478-e565-e110-85dceda822af/01_today_hero_day_1.png/600x1300bb.webp" width="600" height="1300" alt="FORGED · Day 1">
 <p>The browser puzzles stay free. In the separate app, Day 1, Sermon Notes, Bible Basics, Bible Words, the daily verse and What Do You Need? are free. Days 2–90 require Premium.</p>
 <p class="sub">Monthly / annual / lifetime<br>US$10.99 / $69.99 / $149.99<br>CA$14.99 / $99.99 / $199.99<br>Check Apple for local prices.</p>
 <a class="btn gold" target="_blank" rel="noopener">Get FORGED on the App Store ↗</a>`;
 preview.querySelector('a').href='https://apps.apple.com/app/id6794772046?pt=129123876&ct='+(channel==='nanolobster'?'fgNanoLobster26':'fgSeal'+codes[channel]+(daily?'Daily':'Story'))+'&mt=8';
 win.append(preview);
}
offerPractice();
for(let b of many('button[data-copy]'))b.onclick=async()=>{let field=document.getElementById(b.dataset.copy),txt=field.value||field.href;
if(b.hasAttribute('data-share')&&navigator.share){try{await navigator.share({title:'Open the Scroll',text:txt});return}catch(e){if(e.name==='AbortError')return}}
try{await navigator.clipboard.writeText(txt);b.textContent='Copied ✓'}catch{if(field.select){field.hidden=false;field.focus();field.select()}b.textContent='Select & copy below'}};
let trial=0;
const form=one('form'),win=one('#win');
let solution=document.body.dataset.code;
if(me==='daily'){
let d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
let seed=(day*17389)>>>0;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
let cells=Array.from('123456789');
for(let i=8;i>0;i--){let j=rand(i+1);[cells[i],cells[j]]=[cells[j],cells[i]]}
let path=[rand(9)],arrows=[],words=[];
for(let n=0;n<4;n++){let x=path.at(-1),m=[[-3,'↑','up'],[3,'↓','down'],[-1,'←','left'],[1,'→','right']].filter(([a])=>x+a>=0&&x+a<9&&!(a==-1&&x%3==0)&&!(a==1&&x%3==2)&&x+a!==path.at(-2));let [step,arrow,word]=m[rand(m.length)];arrows.push(arrow);words.push(word);path.push(x+step)}
solution=path.slice(1).map(i=>cells[i]).join('');
one('#disk').innerHTML=cells.map((v,i)=>'<span class="'+(i===path[0]?'orb':'')+'">'+v+'</span>').join('');
one('#route').innerHTML=arrows.map(v=>'<b>'+v+'</b>').join('');
one('#route').setAttribute('aria-label',words.join(', '));
one('#start').textContent='Start on '+cells[path[0]]+'.';
one('#hint').textContent='Move '+words[0]+' from '+cells[path[0]]+'. Your first digit is '+solution[0]+'. Follow each remaining arrow from the previous landing.';
one('#date').textContent=d.toLocaleDateString('en-US',{month:'long',day:'numeric'});
one('#dailyRoom').href=order[day%18]+'.html?via='+channel;
one('#out').textContent='From '+cells[path[0]]+' move '+words.join(', ')+'. You land on '+solution.split('').join(' → ')+'.';
}
if(form){
let field=one('input'),feedback=one('#feedback'),hinted=false;one('#tip').ontoggle=()=>{if(one('#tip').open)hinted=true};
form.onsubmit=e=>{e.preventDefault();let val=field.value.trim();
if(!/^[0-9]{4}$/.test(val)){feedback.textContent='Enter exactly four digits.';field.focus();return}
trial++;
if(val!==solution){
let match=Array.from(val,(c,i)=>c===solution[i]?'●':'○');
feedback.textContent=match.join(' ')+'  ·  '+match.filter(m=>m==='●').length+' in the right spot. Try again.';field.select();if(trial>=2)one('#tip').open=true;return}
one('#play').hidden=true;win.hidden=false;
if(me!=='daily'){set(me,sentence[order.indexOf(me)]);refresh()}
one('#result').textContent=(trial===1?'First try':trial+' tries')+(hinted?' · with a hint':' · no hints');
one('#share').value='Open the Scroll • '+(me==='daily'?one('#date').textContent:one('h1').textContent)+' • '+one('#result').textContent+'. Can you open it? '+location.origin+location.pathname+'?via=pair';
win.focus();win.scrollIntoView({block:'nearest'});
};
}
if(one('#split')){
let side=q.get('side');const split=s=>{one('#facts').hidden=s==='b';one('#rule').hidden=s==='a';one('#partner').hidden=!s;one('#split').textContent=s?'Show both clues':'Split clues with a friend';one('#split').setAttribute('aria-expanded',String(!!s));one('#inv').value='I have half of a lock. Tell me what your half says. '+location.origin+location.pathname+'?side='+(s==='b'?'a':'b')+'&via=pair';one('#role').textContent=s==='b'?'You have the rule. Ask for the evidence.':'Keep the evidence here. Send the rule to a friend.'};split(['a','b'].includes(side)?side:'');one('#split').onclick=()=>split(one('#partner').hidden?'a':'');
}
if(one('#again'))one('#again').onclick=()=>{win.hidden=true;one('#play').hidden=false;form.reset();trial=0;one('#feedback').textContent='';one('#tip').open=false;one('input').focus()};
if(one('#saveDate'))one('#saveDate').onclick=()=>{
let tm=new Date();tm.setDate(tm.getDate()+1);tm.setHours(9,0,0,0);let stamp=t=>t.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',url=location.origin+location.pathname+'?via=next#act';
let s=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Open the Scroll//EN','BEGIN:VEVENT','UID:'+me+'-'+stamp(tm)+'@funappsworld.github.io','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(tm),'DTEND:'+stamp(new Date(+tm+600000)),'SUMMARY:One small action - '+one('h1').textContent,'DESCRIPTION:'+one('#action').textContent.replace(/([,;])/g,'\\$1')+'\\n'+url,'URL:'+url,'END:VEVENT','END:VCALENDAR'].map(l=>l.replace(/(.{65})(?=.)/g,'$1\r\n ')).join('\r\n')+'\r\n';
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/calendar;charset=utf-8'}));a.download='tomorrow-'+me+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
if(location.hash==='#act'&&one('#act'))one('#act').scrollIntoView();
