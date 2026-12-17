'use strict';
const $=id=>document.getElementById(id),el=$('fields'),code=/^#via=([a-zA-Z0-9_-]{2,80})$/.exec(location.hash)?.[1]||'', slug=document.body.dataset.page, commission='I may earn a commission if you subscribe to FORGED using my link.', root=new URL('.',location.href).href, inf='https://influ.to/forged/';
if(code&&$('store')){
  $('store').href=inf+code;$('store').textContent='Try Day 1 via InfluTo ↗';$('qr').hidden=true;
  $('disclose').hidden=false;document.querySelectorAll('[data-keep]').forEach(a=>a.hash='via='+code);
}
async function copy(v,b){try{await navigator.clipboard.writeText(v);let t=b.textContent;b.textContent='Copied ✓';setTimeout(()=>b.textContent=t,1800)}catch{let a=$('fallback');a.hidden=false;a.value=v;a.select();a.focus()}}
if($('share'))$('share').onclick=async e=>{let url=root+(slug?slug+'.html':'')+(code?'#via='+code:''),text=(code?commission+' ':'')+$('share').dataset.hook;try{if(navigator.share)return await navigator.share({text,url});await copy(text+' '+url,e.currentTarget)}catch{}};
if($('creator')){
 let data=JSON.parse($('details').textContent),f=$('ref');$('select').value=data.find(x=>x.s===location.hash.slice(1))?.s||data[0].s;
 function show(){
   let d=data.find(x=>x.s===$('select').value),v=f.value.trim(),key=/^https:\/\/influ\.to\/forged\/([a-zA-Z0-9_-]{2,80})\/?$/.exec(v)?.[1];
   $('how').textContent=d.show;$('role').textContent=d.r;$('headline').textContent=d.title;
   $('bad').textContent=v&&!key?'Paste the FORGED link issued by InfluTo, with no added parameters.':'';
   $('use').disabled=!!v&&!key;
   let url=root+d.s+'.html'+(key?'#via='+key:'');
   $('open').href=url;$('output').value=v&&!key?'':(key?commission+'\n\n':'')+d.copy+' '+url+'\n\n'+(key?'Try FORGED through my referral link. '+inf+key:'The free web activity comes from Honest Little Apps, the maker of FORGED.')+' Day 1 is free on iPhone and iPad. Days 2–90 require Premium.';
   $('embed').value=v&&!key?'':'<iframe title="'+d.title.replaceAll('"','')+'" src="'+url+'" width="100%" height="780" loading="lazy" style="border:0"></iframe>';
   $('embedbtn').disabled=!!v&&!key;
 }
 $('select').onchange=show;f.oninput=show;show();$('use').onclick=e=>copy($('output').value,e.currentTarget);$('embedbtn').onclick=e=>copy($('embed').value,e.currentTarget);
}
if(el){
const f=(title,t,def,min=0,max=1440)=>({title,t,def,min,max}),time=(t,d)=>f(t,'time',d),n=(t,d,min=0,max=1440)=>f(t,'number',d,min,max),sel=(t,...o)=>f(t,o,o[0]),word=(t,d)=>f(t,'text',d);
const tm=(a,b=0)=>{let x=Number(a.slice(0,2))*60+Number(a.slice(3))+Number(b),h=Math.floor(x/60)%24;return (h%12||12)+':'+String(x%60).padStart(2,'0')+(h>=12?' pm':' am')+(x>=1440?' the next day':'')};
let draws=['What tiny thing made today easier?','Who would you like to invite to dinner? Why?','What did you get a second chance to try?','What was the funniest thing you heard all day?','What would you teach us if you had five minutes?','Which part of tomorrow would you like company for?','Who did something kind when nobody was watching?'],draw=-1,interval;
// Keep the invitation outside the text the reader copies. Preserve disclosed creator referrals.
const resultPrompts={
  "pickups": "Which pickup tomorrow deserves your full attention? Reserve one for a reading in FORGED.",
  "morning-focus": "Give tomorrow’s quiet window a first passage. Day 1 of FORGED begins with Joshua 1:9.",
  "move-one-app": "What belongs in that empty square? Try one day of FORGED before you decide.",
  "badges": "The next time you check out of habit, open a short Bible challenge in FORGED.",
  "app-limit": "Give the first ten minutes you save a purpose. Try the first reading and prayer in FORGED.",
  "night-charger": "Put the phone down after your prayer. Tomorrow, start with a passage in FORGED.",
  "dinner": "Before tomorrow’s dinner, try the first challenge in FORGED. Bring one story from your day to the table.",
  "work-handoff": "Before work takes the first word tomorrow, read Joshua 1:9 in FORGED.",
  "digital-sabbath": "When your break ends, choose the first thing you read. FORGED opens with a passage about courage.",
  "sermon-mode": "What will you remember on Monday? Keep that passage and your next step in the free Sermon Notes in FORGED.",
  "couple-check-in": "Give each other these ten minutes. Later, bring one thing you heard into prayer with FORGED.",
  "group-chat": "When you come back, what deserves the first word? Start with a FORGED reading before the replies.",
  "prayer-reminder": "When the reminder appears, open FORGED to read one passage and pray for the person on your mind.",
  "news-break": "Give the last headline a stopping point. Let a passage in FORGED be your next read.",
  "dad-phone-promise": "Keep the promise first. After the kids settle, make time for a reading and prayer in FORGED.",
  "short-fast": "You made room for quiet. Take one practical challenge from FORGED into the rest of your day.",
  "check-in": "Want a question for your next check-in? Try the first FORGED challenge and talk about what happened.",
  "start-again": "You can start again with one verse. Day 1 of FORGED opens at Joshua 1:9."
};
const nextStep=document.createElement('div');
nextStep.hidden=true;
if($('store')&&resultPrompts[slug]){
 const invite=document.createElement('p'), action=document.createElement('a'), price=document.createElement('p');
 invite.className='space';
 invite.textContent=resultPrompts[slug];
 action.className='btn';
 action.target='_blank';
 action.rel='noopener noreferrer';
 action.textContent=code?'Try Day 1 free via InfluTo ↗':'Try Day 1 free on iPhone ↗';
 const destination=new URL($('store').href);
 if(!code)destination.searchParams.set('ct','fgSwipeResult');
 action.href=destination.href;
 price.className='minor space';
 price.textContent='Days 2–90 require Premium.'+(code?' The person who shared this link may earn a commission if you subscribe.':'');
 nextStep.append(invite,price,action);
 $('reply').append(nextStep);
}
const tools={
'pickups':['Check your guess',[n('My guess',40,0,9999),n('Actual pickups','',0,9999)],'Reveal the gap',(a,b)=>a===b?'Exactly right. Which pickup was worth it?':Math.abs(b-a)+' '+(Math.abs(b-a)===1?'pickup':'pickups')+(b>a?' above':' below')+' your guess. '+(b?'Keep one you meant to make. Skip one habitual check tomorrow.':'Pick another complete day if reporting was off.')],
'morning-focus':['Make a Focus window',[time('Start at','07:00'),n('Quiet minutes',10,1,120)],'Plan my morning',(a,b)=>tm(a)+' to '+tm(a,b)+'. Start with Mark 1:35. Pray for one person and decide how you will serve them. Leave essential calls available.'],
'move-one-app':['Give that square a new job',[sel('Instead of a feed, I want to…','read a passage','check on someone','pause and pray','remember an idea')],'Pick its replacement',x=>({'read a passage':'Move your Bible app there. Open Psalm 119:36–37 once before you open a feed.','check on someone':'Move Phone there. Call the person you keep meaning to catch up with.','pause and pray':'Move Clock there. Start a three-minute timer and put the phone down.','remember an idea':'Move Notes there. Write one thought worth keeping before reading anyone else’s.'})[x]],
'badges':['Set an appointment with the app',[sel('Check','social updates','shopping alerts','sports results','nonurgent mail'),time('Only after','17:30')],'Make my rule',(x,y)=>'I’ll check '+x+' at '+tm(y)+'. Until then, the number can wait. I’ll check once, then close it.'],
'app-limit':['Find the weekly difference',[n('Daily minutes now',45),n('Target minutes',25,1)],'Compare seven days',(a,b)=>a<=b?'This target leaves no extra time. Choose a lower number to plan a reduction.':((a-b)*7)+' minutes a week if you stick to it. That gives you '+Math.floor((a-b)*7/10)+' full ten-minute blocks. What is the first one for?'],
'night-charger':['Close the evening',[word('What can wait?','the unfinished email'),time('I’ll return to it at','09:00')],'Finish my prayer',(x,t)=>'God, I leave '+x+' with you tonight. Help me give it my attention tomorrow at '+tm(t)+'. Give me rest now.'],
'dinner':['Pass one question around',[],'Draw a question',()=>{draw=(draw+1+Math.floor(Math.random()*(draws.length-1)))%draws.length;return draws[draw]+'  ·  Follow up with “What happened next?”'}],
'work-handoff':['Build a handoff',[sel('Next check','tomorrow','on Monday','later today','at my next shift'),time('Time','08:30'),sel('Urgent route','call me directly','contact the on-call lead','use the duty line')],'Make a reply',(d,t,c)=>'I’ll read the next updates '+d+' at '+tm(t)+'. If it can’t wait until then, please '+c+'. Thanks for covering this stretch.'],
'digital-sabbath':['Set an end time',[time('Start','16:00'),n('Minutes away',60,5,1440),sel('Keep room for','a meal together','a quiet walk','a call to a friend','unhurried prayer')],'Plan a break',(a,b,c)=>'From '+tm(a)+' to '+tm(a,b)+' I’m stepping away from feeds for '+c+'. Call if you need me.'],
'sermon-mode':['Make a three-line note',[word('Passage','James 1:22–25'),word('What I heard','Listening calls for a response.'),word('My next action','Bring a meal on Monday.')],'Format my note',(a,b,c)=>'PASSAGE   '+a+'\nINSIGHT   '+b+'\nACTION   '+c],
'couple-check-in':['Take two turns',[sel('Start with','a small win','a difficult moment','something coming up'),time('Begin at','20:00')],'Set the turns',(p,t)=>tm(t)+'   Talk about '+p+'.\n'+tm(t,4)+'   Trade places.\n'+tm(t,8)+'   Each repeat one thing you heard.\n'+tm(t,9)+'   Ask what would help.\n'+tm(t,10)+'   Finish with thanks.'],
'group-chat':['Write a sign-off',[time('I’ll be back at','20:30'),sel('If urgent','call me','text me directly','use our usual backup channel')],'Make the message',(t,x)=>'I’m muting this thread until '+tm(t)+'. I’ll catch up then. If something needs me sooner, please '+x+'.'],
'prayer-reminder':['Write a reminder',[sel('My cue','First coffee','Lunch break','After school','Bedtime'),sel('Start with','gratitude','a need','joy')],'Create the first line',(t,p)=>t+' · '+({gratitude:'God, thank you for the person who…','a need':'God, please help me show up for…',joy:'God, help me notice one good thing about…'})[p]],
'news-break':['Give the feed an ending',[sel('I opened it to…','check a claim','understand a decision','find a way to help')],'Choose my stopping rule',p=>({'check a claim':'Find the original statement and a separate reliable report. If you cannot confirm it, leave it unshared and close the feed.','understand a decision':'Read the actual decision. Write the one thing that changes for you. Stop when you can say it in a sentence.','find a way to help':'Open the organization’s own update. Choose one requested action or decide you cannot help today. Close the feed.'})[p]],
'dad-phone-promise':['Make a promise',[n('Minutes I can give',5,1,90),sel('Together we could','read a story','play on the floor','make a snack','go for a walk','just sit together')],'Find the words',(d,s)=>'You have my next '+d+(d===1?' minute':' minutes')+'. We could '+s+' or do something you choose. If I have to answer a call, I’ll tell you and come back.'],
'short-fast':['Try a silent pause',[sel('Length','3 minutes','1 minute','5 minutes')],'Start quiet timer',s=>{clearInterval(interval);let end=Date.now()+parseInt(s)*60000;let tick=()=>{let k=Math.max(0,Math.ceil((end-Date.now())/1000));if(!k){nextStep.hidden=false;clearInterval(interval);$('stop').hidden=true;return 'Finished. Choose one thing to do before the next scroll.'}return Math.floor(k/60)+':'+String(k%60).padStart(2,'0')+'  ·  '+(k>120?'Name the distraction.':k>60?'Pray for one person.':'Be still.')};$('stop').hidden=false;interval=setInterval(()=>$('result').textContent=tick(),500);return tick()}],
'check-in':['Ask for one check-in',[sel('Protect','the first ten minutes','one family meal','my evening prayer','a quiet study break'),sel('Follow up','tomorrow','on Friday','after church','next week')],'Write an invitation',(x,y)=>'I’m trying to protect '+x+' from scrolling. Would you ask me '+y+' what helped? One check-in is enough. It’s fine to pass.'],
'start-again':['Pick today’s reading',[sel('I have','2 minutes','5 minutes','10 minutes')],'Give me a place to start',x=>({'2 minutes':'Mark 1:35–38 · What did Jesus make time for? Pick a quiet moment tomorrow.','5 minutes':'John 21:15–19 · Which request is repeated? Name one person you can care for today.','10 minutes':'Luke 15:11–32 · Read the homecoming twice. Notice both brothers. Who needs an invitation from you?'})[x]]
};
let [heading,fields,go,answer]=tools[slug];$('toolname').textContent=heading;$('go').textContent=go;
let ins=fields.map(obj=>{let l=document.createElement('label'),select=Array.isArray(obj.t),i=document.createElement(select?'select':'input');l.textContent=obj.title;if(select)obj.t.forEach(v=>i.add(new Option(v,v)));else{i.type=obj.t;if(obj.t==='number'){i.min=obj.min;i.max=obj.max;i.step=1}else if(obj.t==='text'){i.maxLength=115;i.autocomplete='off'}}i.required=true;i.value=obj.def;l.append(i);el.append(l);return i});
$('go').disabled=false;$('form').onsubmit=e=>{e.preventDefault();let args=ins.map((i,j)=>i.type==='number'?Number(i.value):i.value.trim()||fields[j].def);$('result').textContent=answer(...args);$('reply').hidden=false;nextStep.hidden=slug==='short-fast'||(slug==='app-limit'&&(args[0]-args[1]<10));if(slug==='short-fast'){$('save').hidden=true;$('result').setAttribute('aria-live','off')}};
$('save').onclick=e=>copy($('result').textContent,e.currentTarget);$('stop').onclick=()=>{clearInterval(interval);$('result').textContent='Timer stopped.';$('stop').hidden=true};
}
if($('pick')){let l=$('pick');l.onchange=()=>{$('visit').href=l.value+(code?'#via='+code:'')};l.onchange()}
