function work(i,v){
let [a,b,c,d,e]=v, lines=t=>t.split(/\n/).map(s=>s.trim()).filter(Boolean),items=[],title='',prompts=[],events=[]
let span=t=>{let s=Math.abs(Math.round(t));return Math.floor(s/60)+'m '+s%60+'s'},clock=(t,s=0)=>{let [h,m]=t.split(':').map(Number),q=h*3600+60*m+s,z=Math.floor(q/86400),p=(q%86400+86400)%86400;return [Math.floor(p/3600),Math.floor(p%3600/60),p%60].map(x=>String(x).padStart(2,'0')).join(':')+(z===0?'':z>0?' (+'+z+'d)':' ('+z+'d)')},date=k=>{let x=new Date(a+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+k);return x.toISOString().slice(0,10)}
let words=s=>s.trim()?s.trim().split(/\s+/).length:0
switch(i){
case 0:{let n=words(a),limit=Math.floor(Math.max(0,b*60-d)*c/60),cut=n-limit;title=n?cut>0?'Cut about '+cut+' words':limit-n+' words to spare':limit+' words available';items=[n?span(n*60/c+d)+' estimated with pauses · '+n+' words':'Paste your draft for an estimated finish.',limit+' words fit at '+c+' wpm with '+d+' seconds reserved.',...(d>=b*60?['Shorten the pause allowance to leave speaking time.']:[]),...lines(a).map((s,k)=>'Paragraph '+(k+1)+' · '+words(s)+' words · '+span(words(s)*60/c))];break}
case 1:{let t=a*60-c-d,g=lines(b);title=!g.length?'Add a group':t<g.length?'Reduce the reserved time':Math.floor(t/g.length)+' seconds per group';items=['Welcome · '+span(c),...g.map((s,k)=>s+' · '+span(t<0?0:Math.floor(t/g.length)+(k<t%g.length?1:0))),'To my spouse · '+span(d)];break}
case 2:title='One scene. Four lines.';items=v.map((s,j)=>s.trim()||['Recall the scene','Name the quality','Welcome both partners','Offer a wish'][j]);items.push(words(v.join(' '))+' words in the draft');break
case 3:{let room=c*60-(d-1)*e;title=room<d?'Allow more speaking time':Math.floor(room/d)+' seconds per turn';items=room<d?['Shorten the handoffs or use fewer turns.']:Array.from({length:d},(_,j)=>span(Math.floor(j*room/d)+j*e)+' · '+((j%2?b:a).trim()||'Speaker '+(j%2+1))+' · '+(j===0?'Welcome':j===d-1?'Raise a glass':j%2?'Tell the next detail':'Connect the story to the couple'));break}
case 4:{let x=Math.round(60*a/b),y=Math.round(60*c/d);title=x===y?'Same estimated length':span(x-y)+' apart';items=['First reader · '+span(x),'Second reader · '+span(y),'Combined speaking time · '+span(x+y),'Add any deliberate pauses separately.'];break}
case 5:{for(let line of lines(a)){let phrase='';for(let word of line.split(/\s+/)){if(phrase&&(phrase+' '+word).length>68){prompts.push(phrase);phrase=''}phrase+=(phrase?' ':'')+word}if(phrase)prompts.push(phrase)}title=prompts.length?prompts.length+' reading cues':'Add your reading';items=prompts;break}
case 6:{[title,...items]=[
['Patient love','1 Corinthians 13:4–8 · how patience sounds in a list of actions','Colossians 3:12–14 · habits to put on each morning'],
['Friendship','Ecclesiastes 4:9–12 · helping someone up after a fall','John 15:12–15 · the cost of friendship'],
['Forgiveness','Colossians 3:12–14 · bearing with each other','Ephesians 4:31–32 · what replaces bitterness'],
['Joy','Psalm 126:1–3 · remembering a shared joy','John 15:9–12 · love and lasting joy'],
['Hospitality','Romans 12:9–13 · an open door and shared needs','1 Peter 4:8–10 · welcoming and serving one another'],
['Faithful action','1 John 3:16–18 · acting on another person’s need','Matthew 7:24–25 · building on what you hear']
][a];items.push('Before choosing, finish this sentence together. We want this read because …');break}
case 7:items=a;title=a.length?a.length+' left to confirm':'All eight checked';break
case 8:{let t=0;items=['Arrive · '+clock(a)];for(let j=1;j<5;j++){t+=v[j]*60;items.unshift(['','Latest departure without buffer','Leave with buffer','Begin photos','Start getting ready'][j]+' · '+clock(a,-t))}title=clock(a,-t).slice(0,5)+' start';break}
case 9:title=['Presence','Stillness','Remembrance','Service'][a];items=['God, thank you for bringing us to this morning.', ['Help me see the people in front of me, especially the one I am about to marry.','When I start to hurry, remind me to breathe and receive this day.','Let love for those we miss have a place beside our joy.','Show me one task I can quietly take off someone else’s hands.'][a],b.trim()?'Please hold '+b.trim()+' close today.':'Keep our families and friends in your care.','Teach me to live tomorrow what I promise today. Amen.'];break
case 10:{let t=(b-1)*c+d+e;title=t===a?'Exact fit':span(t-a)+(t>a?' short on music':' left on track');items=['Last entrance begins · '+span((b-1)*c),'Arrival · '+span(t-e),'Music needed · '+span(t),'Track available · '+span(a)];break}
case 11:{let names=lines(b),n=names.length,sum=n*c*60+Math.max(n-1,0)*d;title=n?'Finish at '+clock(a,sum):'Add speakers';items=n?[...names.map((s,j)=>clock(a,j*(c*60+d))+' · '+s),'Total · '+span(sum),'With overruns · '+clock(a,sum+n*e)]:[];break}
case 12:{let ok=lines(b).map(t=>t.toLowerCase()),missing=0;items=lines(a).map(s=>{let [n='',p='',r='']=s.split('/').map(x=>x.trim()),yes=n&&p&&ok.includes(n.toLowerCase());if(!yes)missing++;return (yes?'Confirmed':'Ask first')+' · '+[n,p||'sound cue missing',r].filter(Boolean).join(' / ')});title=items.length?missing+' to check':'Add an introduction';break}
case 13:case 17:{let dates=i===13?[1,7,30,60,100]:[1,2,3,4,5,6,7],q=i===13?['Save one memory from today.','Which moment felt like home?','What routine is helping us?','Where could we share the work?','What will we keep for the next hundred?']:['James 1:19 · Listen to a full answer.','Ephesians 4:32 · Do one kind thing quietly.','Romans 12:10 · Give specific thanks.','Philippians 2:4 · Ask what would help today.','Colossians 3:13 · Own a small mistake.','1 Peter 4:9 · Welcome someone together.','Psalm 92:1–2 · Recall one good thing tonight.'];events=dates.map((k,j)=>[date(k-1),'Day '+k+' · '+q[j]]);items=events.map(z=>z.join('   '));title=i===13?'Day 100 · '+date(99):'A week from '+a;break}
case 14:{let unit=Math.floor(a*6);title=a+' minutes together';events=[['Appreciate one thing',unit*2],['First speaker',unit*3],['Second speaker',unit*3],['Choose one action',unit*2]];items=events.map(([l,t])=>span(t)+' · '+l);break}
case 15:{let [k,...t]=[['A late shift','Dinner is ready and one person will be two hours late. What message would help?','Who resets the evening plan?'],['Unexpected visitors','A friend arrives when one person needs quiet. Who answers?','How would we offer a different time?'],['Sunday morning','We have one free morning and different plans. What do we protect?','Which part of the day can move?'],['A difficult week','Would I prefer company, quiet or a practical favour?','How will I ask instead of hoping you guess?'],['Two families, one holiday','Both families invite us for the same afternoon. What feels fair?','Who will call each family?'],['An unplanned purchase','Which purchases would we want to discuss first?','What if a decision cannot wait?'],['The invisible work','Who notices when supplies run out?','What job could one person own from noticing to finishing?'],['A private disagreement','What would help us pause a hard conversation respectfully?','How will we agree when to return?']][a];title=k;items=[...t,'Take turns finishing “I assumed we would …”'];break}
case 16:{let q=Math.floor(a/b),r=a%b;title=Math.ceil(a/b)+' at most per session';items=[span(a*c*60)+' in total',...Array.from({length:b},(_,j)=>'Session '+(j+1)+' · '+(q+(j<r?1:0))+' notes · '+(q+(j<r?1:0))*c+' min')];break}
}
return {title,items,prompts,events}
}
const $=id=>document.getElementById(id),tag=new URLSearchParams(location.search).get('via'),via=['pin','host','share','print','embed','editor','offline','feed','note'].includes(tag)?tag:'web'
if(via==='embed')document.body.classList.add('embed')
document.querySelectorAll('[data-store]').forEach(t=>{t.href=t.href.replace('toast26web','toast26'+via);if(via==='embed')t.target='_blank'})
if($('qr'))$('qr').src='qr/'+via+'.svg'
if(via!=='web')document.querySelectorAll('[data-tool]').forEach(t=>{let u=new URL(t.href);u.searchParams.set('via',via);t.href=u.href})
async function copy(str,t){try{await navigator.clipboard.writeText(str);t.textContent='Copied ✓';setTimeout(()=>t.textContent=t.dataset.copy||'Copy',1800)}catch{let a=document.createElement('textarea');a.value=str;t.after(a);a.select();t.textContent='Select and copy below'}}
document.querySelectorAll('[data-copy]').forEach(t=>t.onclick=()=>copy(t.previousElementSibling.value,t))
function save(s,name,mime='text/plain'){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:mime+';charset=utf-8'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);a.remove()}
if($('entry')){
const form=$('entry'),i=Number(form.dataset.id),url=form.dataset.url,slug=url.split('/').pop().split('.')[0],blocks=Array.from(form.querySelectorAll('[data-field]'))
let report,interval,docText='',p=0,elapsed=0,started=0
function stop(){if(interval)clearInterval(interval);interval=null;elapsed=started=0;if($('play'))$('play').textContent='Start'}
function cue(){if(!report)return;p=Math.max(0,Math.min(report.prompts.length-1,p));$('big').textContent=report.prompts[p]||'Paste a reading first';$('big').style.fontSize=$('f1').value+'px';$('place').textContent=report.prompts.length?(p+1)+' / '+report.prompts.length:'0 / 0';$('back').disabled=p===0;$('ahead').disabled=p>=report.prompts.length-1}
function time(){
let t=elapsed+(started?Date.now()-started:0),s=Math.max(0,Math.floor(t/1000)),str=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0')
if(i===14){let left=s;for(let [label,n] of report.events){if(left<n){$('watch').textContent=label+' · '+str(n-left);return}left-=n}$('watch').textContent='Done. Choose a time to meet again.';stop()}
else $('watch').textContent=str(s)+' elapsed'
}
function show(){
stop();let v=blocks.map(b=>{if(b.tagName==='FIELDSET')return Array.from(b.querySelectorAll('input:not(:checked)')).map(t=>t.value);if(b.type==='number')return b.valueAsNumber;if(b.tagName==='SELECT')return b.selectedIndex;return b.value})
let valid=form.checkValidity()&&blocks.every(b=>b.type!=='date'||/^(19|20|21)\d\d-\d\d-\d\d$/.test(b.value));$('invalid').hidden=valid;$('output').hidden=!valid
if(!valid){report=null;return}
report=work(i,v);$('answer').textContent=report.title;$('list').replaceChildren(...report.items.map(s=>{let li=document.createElement('li');li.textContent=s;return li}))
docText=form.dataset.name+'\n'+report.title+'\n\n'+report.items.join('\n')+'\n\nBefore the Toast · Honest Little Apps\n'+url+'?via=note'
if(i===5){p=0;cue()}if($('watch'))time()
}
function setDates(){let t=new Date();t=new Date(t.getTime()-t.getTimezoneOffset()*60000);form.querySelectorAll('[type=date]').forEach(b=>b.value=t.toISOString().slice(0,10))}
form.onsubmit=e=>e.preventDefault();form.oninput=show;$('reset').onclick=()=>{form.reset();setDates();show()}
$('save').onclick=()=>save(docText,slug+'.txt');$('copy').onclick=e=>copy(docText,e.currentTarget);$('print').onclick=()=>window.print()
$('share').onclick=async e=>{let u=url+'?via=share';try{if(!navigator.share)throw Error();await navigator.share({title:form.dataset.name,url:u})}catch(err){if(err.name!=='AbortError')copy(u,$('share'))}}
if(i===5){$('ahead').onclick=()=>{p++;cue()};$('back').onclick=()=>{p--;cue()};document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!report)return;if(e.key==='ArrowRight')$('ahead').click();if(e.key==='ArrowLeft')$('back').click()})}
if($('play')){$('play').onclick=()=>{if(interval){elapsed+=Date.now()-started;started=0;clearInterval(interval);interval=null;$('play').textContent='Resume'}else{started=Date.now();interval=setInterval(time,250);$('play').textContent='Pause'}time()};$('clear').onclick=()=>{stop();time()}}
if($('calendar'))$('calendar').onclick=()=>{let dt=new Date().toISOString().replace(/[-:]|\.\d+/g,''),rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Before the Toast//EN'];for(let [day,label] of report.events){let date=day.replaceAll('-','');rows.push('BEGIN:VEVENT','UID:'+slug+'-'+date+'@funappsworld.github.io','DTSTAMP:'+dt,'DTSTART;VALUE=DATE:'+date,'SUMMARY:'+label.replace(/[,;]/g,c=>'\\'+c),'TRANSP:TRANSPARENT','END:VEVENT')}rows.push('END:VCALENDAR');save(rows.join('\r\n')+'\r\n',slug+'.ics','text/calendar')}
setDates();show()
}