'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), make=(tag,text='',parent)=>{const n=document.createElement(tag);n.textContent=text;if(parent)parent.append(n);return n};
const box=$('#play'), hub='https://funappsworld.github.io/pocket-field-tools/christmas-table/', stage=$('#status'), mode=Number(document.body.dataset.mode), base=document.querySelector('link[rel=canonical]').href, track=new URLSearchParams(location.search).get('via'), campaign=['group','friend','family','church','podcast','creator','board'].includes(track)?'ft26share':document.body.dataset.camp;
$$('a[data-store]').forEach(a=>{let u=new URL(a.href);u.searchParams.set('ct',campaign);a.href=u});
if(campaign==='ft26share')$$('[data-qr]').forEach(n=>n.src='ft26share.svg');
const text=(s,p=box)=>make('p',s,p),h=(s,p=box)=>make('h3',s,p),line=(p=box)=>{let d=make('div','',p);d.className='row';return d};
function btn(s,fn,p=box,style=''){let b=make('button',s,p);b.type='button';b.onclick=fn;b.className=style;return b}
function pick(title,options,func,p=box){let label=make('label',title,p),select=make('select','',label);options.forEach((s,i)=>{let o=make('option',s,select);o.value=i});select.onchange=func;return select}
const hint=(s,p=box)=>{let el=text(s,p);el.className='hint';return el};
function msg(s){stage.textContent=s}
function iso(dt){return [dt.getFullYear(),String(dt.getMonth()+1).padStart(2,'0'),String(dt.getDate()).padStart(2,'0')].join('-')}
function shift(dt,n){let d=new Date(dt);d.setDate(d.getDate()+n);return d}
function pretty(dt){return dt.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})}
function datefield(title,d,fn){let n=make('input','',make('label',title,box));n.type='date';n.value=iso(d);n.min='1901-01-01';n.max='9998-12-31';n.onchange=fn;return n}
async function copy(s,el){try{await navigator.clipboard.writeText(s);let prev=el.textContent;el.textContent='Copied';setTimeout(()=>el.textContent=prev,1900)}catch(e){let field=make('textarea','',el.parentNode);field.value=s;field.readOnly=true;field.setAttribute('aria-label','Copy this text');field.focus();field.select()}}
function shareButton(el,get){el.onclick=async()=>{let data=get();if(navigator.share){try{await navigator.share(data);return}catch(e){if(e.name==='AbortError')return}}await copy([data.text,data.url].join('\n'),el)}}
let share=$('#share');if(share)shareButton(share,()=>({text:share.dataset.hook,url:base+'?via=friend'}));
function pairOptions(arr,handler){let group=line();arr.forEach((s,i)=>{let b=btn(s,()=>{Array.from(group.children).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));handler(i)},group);b.setAttribute('aria-pressed','false')});return group}

// Only the full Christmas quiz offers a head-to-head round. Keep the church embed compact.
function tableDuel(round){
 const target=document.querySelector('#duel');
 if(!target)return null;
 const match=location.hash.match(/^#score=([0-6])(?:&first=([1-6]))?$/);
 const originalOrder=round.slice();
 if(match && match[2] && Number(match[2])<=round.length){
   const start=Number(match[2])-1;
   round.unshift(...round.splice(start,1));
 }
 const rival=match?Number(match[1]):null;
 const here=new URL(location.href);
 const rando=!here.searchParams.has('via') && (here.searchParams.get('utm_source')==='rando'||(!here.searchParams.has('utm_source') && /^https:\/\/(www\.)?rando\.gg\//i.test(document.referrer)));
 const joy=here.searchParams.get('utm_source')==='joystumble'||/^https:\/\/(www\.)?joystumble\.com\//i.test(document.referrer);
 const now=new Date();
 const until=now.getMonth()===11?25-now.getDate():-1;
 if(rival!==null)target.textContent='Score to '+(rival===6?'match':'beat')+' · '+rival+'/6';
 else if(until>=0)target.textContent=until===0?'Christmas Day · Take the family challenge':until===1?'Christmas Eve · One round before dinner':until+' days until Christmas · 6 questions';
 if(window.parent!==window)document.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener'});
 return function(points,missed){
  const title=h(points+' / 6'+(rival===null?(points===6?' · Perfect round':' correct'):points===rival?' · Tie game':points>rival?' · You won by '+(points-rival):' · '+(rival-points)+' short of a tie'));
  title.tabIndex=-1;
  if(missed.length){
   let panel=make('details','',box);
   make('summary','Check what I missed ('+missed.length+')',panel);
   for(const item of missed){make('strong',item[0],panel);text(item[3],panel)}
   const nextClues=make('a','Matthew or Luke? Try four new clues with verse answers →',panel);
   nextClues.href='why-three-wise-men.html#whose-account';nextClues.target='_blank';nextClues.rel='noopener';
  }else text('Six for six. Who at your table can match that?');
  const firstMiss=missed[0];
  const challengeURL=base+'?via=friend#score='+points+(firstMiss?'&first='+(originalOrder.indexOf(firstMiss)+1):'');
  const opener=firstMiss?firstMiss[0]+' I missed this one. Can you beat my '+points+'/6?':'I got 6/6 on Christmas Bible trivia. Can you match it without looking it up?';
  if(firstMiss)text('Send the one that stumped you. Your friend gets this question first, without the answer.',box);
  let send=btn(firstMiss?'Share my missed question · '+points+'/6':'Challenge someone to match 6/6',()=>{});
  shareButton(send,()=>({text:opener,url:challengeURL}));
  btn('Play again',()=>build(0,JSON.parse($('#data').textContent)),box,'light');
  const shareDetails=make('details','',box);
  make('summary','See the challenge and copy it by hand',shareDetails);
  const note=make('textarea','',shareDetails);
  note.value=opener+'\n'+challengeURL;note.readOnly=true;
  note.setAttribute('aria-label','Challenge message and link');note.onclick=()=>note.select();
  const testLink=make('a','Open the challenge in a new tab ↗',shareDetails);
  testLink.href=challengeURL;testLink.target='_blank';testLink.rel='noopener';
  const extra=make('aside','',box);extra.className='last';
  make('strong','One question for tonight',extra);
  text((until>0?'Who could use a call before Christmas?':'Who could use a call today?')+' Pick a name. If you’re putting it off, start with Joshua 1:9 on courage.',extra);
  let go=make('a','Try Day 1 free in FORGED ↗',extra);
  let u=new URL(document.querySelector('a[data-store]').href);
  u.searchParams.set('ct',rival!==null?'fgTableDuel':joy?'fgJoyQuiz':rando?'fgRandoQuiz':'fgQuizEnd');
  go.href=u.href;go.className='button';go.target='_blank';go.rel='noopener';
  hint('Bible plan for men · iPhone & iPad · Days 2–90 paid',extra);
  title.focus({preventScroll:true});box.scrollIntoView({block:'nearest'});
 }
}
function build(mode,d){
box.replaceChildren();msg('');
if(mode===0){
const bonus=document.getElementById('verse-round');
if(bonus)bonus.dispatchEvent(new CustomEvent('scorechange',{detail:false}));
let q=0,points=0;const duel=tableDuel(d),missed=[];
function ask(){
box.replaceChildren();msg('');
if(q===d.length&&duel)return duel(points,missed);
if(q===d.length){if(bonus)bonus.dispatchEvent(new CustomEvent('scorechange',{detail:true}));h(points+' / '+d.length+' correct');text('Try the three gifts question on someone who hasn’t played yet.');let send=btn('Challenge a friend',()=>{});shareButton(send,()=>({text:'I got '+points+'/6. How many wise men does Matthew actually count?',url:base+'?via=friend'}));btn('Play again',()=>build(mode,d),box,'light');return}
let [question,answers,key,why]=d[q];hint((q===0&&duel&&/^#score=[0-6]&first=[1-6]$/.test(location.hash)?'FRIEND’S PICK · ':'')+'QUESTION '+(q+1)+' OF '+d.length);h(question);let r=line();
answers.forEach((a,i)=>btn(a,()=>{Array.from(r.children).forEach((b,j)=>{b.disabled=true;if(j===key)b.className='right'});if(i===key)points++;else missed.push(d[q]);text((i===key?'Yes. ':'Answer: '+answers[key]+'. ')+why);q++;let next=btn(q===d.length?'See my score':'Next question',ask);next.focus({preventScroll:true})},r))
}ask()
}
if(mode===1){let k=0,done=make('ol','',box),r=line();[2,4,1,0,3].forEach(i=>btn(d[i].split(' · ')[0],e=>{if(k!==i){msg('Earlier in Luke, something else happens first. Try another scene.');return}make('li',d[i],done);e.currentTarget.remove();k++;msg(k===5?'All five in order. Which detail did the angel tell them to look for?':k+' of 5 in place. What comes next?');if(k===5)btn('Reset the scenes',()=>build(mode,d))},r))}
if(mode===2){let readers=pick('How many readers?',[2,3,4,5],draw);readers.value=1;let res=make('div','',box);function draw(){res.replaceChildren();let n=2+Number(readers.value);d.forEach(([v,s],i)=>text('Reader '+(i%n+1)+'  ·  Luke 2:'+v+' — '+s,res));btn('Copy reading parts',e=>copy(Array.from(res.querySelectorAll('p')).map(x=>x.textContent).join('\n')+'\nhttps://ebible.org/eng-web/LUK02.htm',e.currentTarget),res)}draw()}
if(mode===3){
let now=new Date(),last=new Date(now.getFullYear(),11,24,12);if(iso(last)<iso(now))last.setFullYear(last.getFullYear()+1);
let end=datefield('Last evening',last,plan);btn('Start tonight',()=>{end.value=iso(shift(new Date(),6));plan()},box,'light');let output=make('div','',box);
function plan(){output.replaceChildren();if(!end.value||!end.validity.valid){text('Choose a valid date.',output);return}
let last=new Date(end.value+'T12:00:00'),events=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Seven Evenings//EN','CALSCALE:GREGORIAN'];
d.forEach(([passage,question],i)=>{let dt=shift(last,i-6),start=iso(dt).replaceAll('-','');let entry=make('div','',output);entry.className='entry';make('strong',pretty(dt)+' · '+passage,entry);text(question,entry);
events.push('BEGIN:VEVENT','UID:evening-'+start+'-'+i+'@funappsworld.github.io','DTSTAMP:20261212T050000Z','DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+iso(shift(dt,1)).replaceAll('-',''),'SUMMARY:Read '+passage,'DESCRIPTION:'+question.replaceAll(',','\\,'),'URL:https://getforged.rork.app/','END:VEVENT')});
btn('Save 7 calendar entries',()=>{let a=make('a','',output),blob=new Blob([events.concat('END:VCALENDAR','').join('\r\n')],{type:'text/calendar;charset=utf-8'});a.href=URL.createObjectURL(blob);a.download='seven-evenings.ics';a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000)},output);hint('One .ics file · all-day readings · no alerts or subscription',output)
}plan()
}
if(mode===4||mode===5){let group=pairOptions(d.map(x=>x[0]),i=>{out.textContent=d[i][1];if(mode===4)save.hidden=false});let out=text('');out.setAttribute('aria-live','polite');out.className='quote';let save=btn('Copy this prayer',e=>copy(out.textContent,e.currentTarget),box,'light');save.hidden=true;if(mode===4)group.children[1].click()}
if(mode===6){let step=0;function walk(){let [title,ref,question,tip]=d[step];box.replaceChildren();hint('STOP '+(step+1)+' OF 3  ·  '+ref);h(title);text(question);hint(tip);btn(step===2?'Back to the first stop':'Next stop',()=>{step=(step+1)%3;walk()})}walk()}
if(mode===7){let direction=pick('Which date do you know?',['Start date','Finish date'],calc),field=datefield('Date',new Date(),calc),out=make('div','',box);function calc(){out.replaceChildren();if(!field.value||!field.validity.valid){text('Enter a valid date.',out);return}let start=shift(new Date(field.value+'T12:00:00'),Number(direction.value)?-89:0);d.forEach((n,i)=>{let v=make('div','',out);v.className='entry';make('strong','Day '+n+' · '+['First session','Belt of Truth','Shield of Faith','Sword of the Spirit'][i],v);text(pretty(shift(start,n-1)),v)});hint('Dates assume daily completion. Days 2–90 and rewards are paid in FORGED.',out)}calc()}
if(mode===8){let words=make('blockquote','',box);words.className='quote';function render(i){words.replaceChildren();if(i===3){words.textContent='Matthew 5:9 · Say it from memory.';return}d.forEach(s=>{let l=text('',words);l.textContent=s.split(' ').map((w,k)=>!i||k%(i===1?2:4)===0?w:'____').join(' ')})}hint('Matthew 5:9 · World English Bible');let g=pairOptions(['Show verse','Half hidden','First cues','Hide all'],render);g.children[0].click()}
if(mode===9){let key='table-fatherhood-1',checks=[];try{checks=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(checks))checks=[]}catch{}let rows=[];function count(){let ids=rows.map((b,i)=>b.checked?i:-1).filter(i=>i>=0);msg(ids.length+' of 7 complete.'+(ids.length===7?' Which job will you keep?':''));try{localStorage.setItem(key,JSON.stringify(ids))}catch{msg(ids.length+' of 7 complete. Saved for this visit only.')}}d.forEach((s,i)=>{let l=make('label','',box);l.className='check';let c=make('input','',l);c.type='checkbox';c.checked=checks.includes(i);c.onchange=count;rows.push(c);make('span',s,l)});hint('Ticks stay in this browser. Uncheck a job to reuse it next week.');count()}
if(mode===10){let people=pick('People including leader',Array.from({length:23},(_,i)=>i+2),recalc),time=pick('Time together',['15 min','25 min','40 min','60 min'],recalc);people.value=4;time.value=1;let out=make('div','',box);
function recalc(){out.replaceChildren();let n=2+Number(people.value),total=[15,25,40,60][time.value],each=Math.floor((total-6)/2),lengths=[3,each,total-each-6,3],t=0;d.forEach((s,i)=>{let limit=lengths[i];let title='Minute '+t+'–'+(t+limit);t+=limit;let p=make('div','',out);p.className='entry';make('strong',title,p);text(s,p);if(i===1||i===2)hint('Up to '+Math.floor(60*limit/n)+' seconds each. Allow people to pass.',p)});if(each*60/n<30)hint('For more than a brief answer, discuss in pairs and invite one pair to report back.',out);btn('Copy this agenda',e=>copy(Array.from(out.querySelectorAll('.entry')).map(el=>el.innerText).join('\n'),e.currentTarget),out)}recalc()}
if(mode===11){let select=pick('Length',d.map(n=>n+' min'),reset),dial=h(''),interval,deadline,left;dial.className='dial';dial.setAttribute('role','timer');let start=btn('Begin silence',()=>{if(interval){left=Math.max(0,deadline-Date.now());clearInterval(interval);interval=null;start.textContent='Resume';return}if(!left)reset();deadline=Date.now()+left;start.textContent='Pause';select.disabled=true;interval=setInterval(render,250);render()});btn('Reset',reset,box,'light');function reset(){clearInterval(interval);interval=null;select.disabled=false;left=60000*d[select.value];dial.textContent=String(d[select.value]).padStart(2,'0')+':00';start.textContent='Begin silence';msg('')}function render(){left=Math.max(0,deadline-Date.now());let secs=Math.ceil(left/1000);dial.textContent=String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');if(!secs){clearInterval(interval);interval=null;start.textContent='Begin again';select.disabled=false;msg('Your quiet time is complete.')}}reset()}
if(mode===12){let q=pick('What brings you here?',d.map(a=>a[0]),show),t=pick('Reading length',['A few verses','A longer section'],show),out=make('div','',box);function show(){out.replaceChildren();let value=d[q.value];h(value[1+Number(t.value)],out);text(value[3],out);let a=make('a','Read the chapter ↗',out);a.href='https://ebible.org/eng-web/'+value[4]+'.htm'}show()}
if(mode===13){let job=pick('What could you offer?',d.map(a=>a[0]),show),when=pick('When?',['tonight','tomorrow','this Saturday','after church'],show),out=text('');out.className='quote';function show(){out.textContent='Could we team up '+when.selectedOptions[0].textContent+'? I’ll '+d[job.value][1]+'. Would you be able to '+d[job.value][2]+' if they say yes? It’s fine if you’re busy.'}show();btn('Copy invitation',e=>copy(out.textContent,e.currentTarget));hint('Send privately to a friend. Get permission before making plans for anyone else.')}
if(mode===14){let k=0;hint('Choose the meaning');let word=h(d[k][0]),r=line();[3,0,5,2,1,4].forEach(i=>btn(d[i][1],e=>{if(i!==k){msg('Try a different meaning for '+d[k][0].toLowerCase()+'.');return}e.currentTarget.remove();k++;word.textContent=k===6?'All six matched.':d[k][0];msg(k+' of 6 matched.');if(k===6)btn('Play again',()=>build(mode,d))},r))}
if(mode===15){let tool=pick('Choose a resource',d.map(x=>x[1]),render),kind=pick('Where will you share it?',['Men’s group','Family chat','Church bulletin','Podcast','Creator post'],render),out=text(''),link=make('a','',box);out.className='quote';function render(){let row=d[Number(tool.value)],via=['group','family','church','podcast','creator'][kind.value];out.textContent=row[2]+' '+row[3];link.textContent=link.href=hub+row[0]+'.html?via='+via}render();btn('Copy question and link',e=>copy(out.textContent+'\n'+link.href,e.currentTarget));btn('Copy link only',e=>copy(link.href,e.currentTarget),box,'light');hint('Shared links carry a channel label only. No personal code, payout or discount.')}
}
if(box)build(mode,JSON.parse($('#data').textContent));