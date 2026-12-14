'use strict';
const $=id=>document.getElementById(id),all=(s,el=document)=>Array.from(el.querySelectorAll(s)),box=$('tool'),kind=Number(document.body.dataset.id),join=String.fromCharCode(10);
function el(tag,text='',cl=''){const n=document.createElement(tag);n.textContent=text;n.className=cl;return n}
function btn(t,fn,cl=''){const n=el('button',t,cl);n.type='button';n.onclick=fn;return n}
const opts=(n,items)=>{items.forEach((s,i)=>n.add(new Option(s,i)));return n};
function field(t,type,items=[],init=''){const l=el('label',t),n=el(type==='area'?'textarea':type==='select'?'select':'input');if(type==='select')opts(n,items);else{if(type!=='area')n.type=type;n.value=init}l.append(n);box.append(l);return n}
function row(...items){const n=el('div','','row');n.append(...items);return n}
const standard=$('store').href, via=new URLSearchParams(location.search).get('via'),link=via==='friend'?standard.replace(/ct=[^&]+/,'ct=fgQuietPair'):standard;
$('store').href=link;if($('handoff'))$('handoff').href=link;
if(via==='friend'&&$('qr'))$('qr').src='friend.svg';
async function copy(text,node){try{await navigator.clipboard.writeText(text);node.textContent='Copied'}catch{const area=el('textarea');area.value=text;area.setAttribute('aria-label','Select and copy');node.replaceChildren(area);area.select()}}
function copyButton(t,read){const status=el('small');status.setAttribute('role','status');return row(btn(t,()=>copy(read(),status)),status)}
const outgoing=document.querySelector('link[rel="canonical"]').href+'?via=friend';
$('share').append(copyButton('Copy link for a friend',()=>outgoing));
if(navigator.share)$('share').append(btn('Share ↗',async()=>{try{await navigator.share({title:document.title,url:outgoing})}catch(e){if(e.name!=='AbortError')$('hint').textContent='Use Copy link instead.'}}));
function result(title,...items){const n=$('result');n.replaceChildren(el('h2',title),...items.map(v=>typeof v==='string'?el('p',v):v));n.hidden=false;$('finish').hidden=false;return n}
function clear(){for(const id of ['result','finish'])$(id).hidden=true}
function list(lines){const t=el('ol');for(let l of lines)t.append(el('li',l));return t}
function choose(t,items,fn){const actions=row();box.append(el('strong',t),actions);items.forEach((v,i)=>{let action=btn(v,()=>{all('button',actions).forEach(x=>x.setAttribute('aria-pressed',x===action));fn(i)});actions.append(action)})}
const pad=n=>String(n).padStart(2,'0'),ymd=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
function plus(d,n){const v=new Date(d);v.setDate(v.getDate()+n);return v}
const weekday=d=>d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
function eventButton(start,minutes,title,description){
 const message=el('small');message.setAttribute('role','status');
 const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const fold=s=>{let c=0,line='';for(let v of s){const l=new TextEncoder().encode(v).length;if(c+l>73){line+='\r\n ';c=1}line+=v;c+=l}return line};
 const act=btn('Add 7 days to calendar',()=>{
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Prayer Room//EN'];
  for(let i=0;i<7;i++){const d=plus(start,i),end=new Date(+d+minutes*60000);
   lines.push('BEGIN:VEVENT','UID:pr-'+kind+'-'+(+d)+'@funappsworld.github.io','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(d),'DTEND:'+stamp(end),'SUMMARY:'+title,'DESCRIPTION:'+description,'URL:'+document.querySelector('link[rel="canonical"]').href,'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:'+title,'END:VALARM','END:VEVENT')}
  lines.push('END:VCALENDAR','');const blob=new Blob([lines.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'});const a=el('a');a.href=URL.createObjectURL(blob);a.download='seven-days.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),45000);message.textContent='Open the calendar file to confirm. Anyone with calendar access may see these reminders.'
 });return row(act,message)
}
function timed(phases,choices,ending){
 const duration=field('Total minutes','select',choices.map(v=>v+' minutes'));duration.value='1';const stage=el('section','','focus'),caption=el('div','','tag'),counter=el('div','','digits'),title=el('h3'),words=el('p'),bar=el('progress');bar.max=1;bar.setAttribute('aria-label','Stage progress');stage.append(caption,counter,title,words,bar);
 let active=false,i=0,left,deadline,handle;
 const run=btn('Start',()=>{if(active){left=Math.max(0,deadline-Date.now());stop();run.textContent='Resume'}else{active=true;deadline=Date.now()+left;run.textContent='Pause';handle=setInterval(tick,150)}},'primary'),next=btn('Next →',()=>{step(i+1)}),reset=btn('Reset',()=>{stop();clear();step(0)});
 function span(){return choices[+duration.value]*60000/phases.length}
 function stop(){clearInterval(handle);active=false;run.textContent='Start'}
 function draw(){const n=Math.ceil(left/1000);counter.textContent=Math.floor(n/60)+':'+pad(n%60);bar.value=1-left/span()}
 function step(n,lag=0){i=n;if(i>=phases.length){stop();stage.hidden=run.hidden=next.hidden=true;result('Time for one last thought',ending);return}stage.hidden=run.hidden=next.hidden=false;left=span()-lag;caption.textContent='Part '+(i+1)+' of '+phases.length;title.textContent=phases[i][0];words.textContent=phases[i][1];deadline=Date.now()+left;next.textContent=i===phases.length-1?'Finish':'Next →';run.textContent=active?'Pause':'Start';draw()}
 function tick(){left=deadline-Date.now();while(active&&left<=0)step(i+1,-left);if(active)draw()}
 duration.onchange=()=>reset.click();box.append(stage,row(run,next,reset),el('small','No sounds. Keep the screen open. You can move forward at your own pace.'));step(0)
}
if(kind<0){
 const q=$('q'),tiles=all('.toolcard');q.oninput=()=>{let v=q.value.toLowerCase().trim().split(/\s+/);tiles.forEach(a=>a.hidden=!v.every(w=>(a.textContent+' '+a.dataset.terms).toLowerCase().includes(w)));$('count').textContent=tiles.filter(a=>!a.hidden).length+' of 12 tools'};
 $('reset').onclick=()=>{q.value='';q.oninput();q.focus()};$('pick').onclick=()=>{const visible=tiles.filter(x=>!x.hidden);if(visible.length)location.href=visible[Math.floor(Math.random()*visible.length)].href;else $('reset').click()}
}
if(kind===1){
 const prompts=['God, you are patient.','I rushed someone who needed time.','Thank you for a chance to try again.','Help me listen until they finish.'];
 const lines=['Adoration · Who is God?','Confession · What needs honesty?','Thanksgiving · What was a gift?','Supplication · What do you need?'].map((x,i)=>{let n=field(x,'area');n.placeholder=prompts[i];n.rows=2;n.maxLength=600;n.oninput=clear;return n});
 const help=el('small');box.append(row(btn('Read my prayer',()=>{let words=lines.map(n=>n.value.trim()).filter(Boolean);if(!words.length){help.textContent='Write one line or try the example.';return}help.textContent='';const txt=words.join('\n');result('Your prayer',el('blockquote',txt),copyButton('Copy prayer',()=>txt))},'primary'),btn('Fill blank lines',()=>{lines.forEach((n,i)=>{if(!n.value.trim())n.value=prompts[i]});help.textContent='';clear()}),btn('Clear',()=>{lines.forEach(v=>v.value='');clear();help.textContent=''})),help)
}
if(kind===2){
 const steps=[['Give thanks','What part of today would you gladly live twice? Name one small gift in it.'],['Ask for light','God, help me see this day clearly, especially the part I keep explaining away.'],['Look back','Start with breakfast. Move through midday and evening. Where did you give someone your full attention?'],['Respond','Return to one moment that troubles you. Is there anything you could put right?'],['Look ahead','Name one person you expect to see tomorrow. What could you do differently in the first minute?']];
 const tag=el('div','','tag'),h=el('h3'),p=el('p'),note=field('One thought · optional','area'),next=btn('Continue →',()=>{notes[i]=note.value.trim();if(i<4){i++;show()}else{const rows=notes.map((s,j)=>s?steps[j][0]+' — '+s:'').filter(Boolean);result('Leave the day here',...(rows.length?[list(rows),copyButton('Copy reflections',()=>rows.join('\n'))]:['God, thank you for staying with me through this day. Give me rest and a fresh start tomorrow.']))}},'primary'),back=btn('Back',()=>{notes[i]=note.value;i--;show()});let i=0,notes=steps.map(()=>'');note.placeholder='A word is enough.';note.rows=2;note.oninput=clear;
 box.prepend(tag,h,p);box.append(row(back,next,btn('Clear notes',()=>{notes.fill('');i=0;show()})));
 function show(){clear();tag.textContent=(i+1)+' / 5';h.textContent=steps[i][0];p.textContent=steps[i][1];note.value=notes[i];next.textContent=i===4?'Close the day':'Continue →';back.disabled=i===0}show()
}
if(kind===3){
 box.append(el('blockquote','Jesus asked him, “What do you want me to do for you?”'),el('small','Mark 10:51 · Excerpt · World English Bible'));
 timed([['Read','Read the question slowly twice. Listen for one word that holds your attention.'],['Reflect','Imagine the crowd falling quiet. What would you be tempted to leave out of your answer?'],['Respond','Answer Jesus with one plain request. There’s no need to polish it.'],['Rest','Let the words go. Sit in silence until this minute ends.']],[2,4,8],'What did you ask for? Keep the question in mind when someone asks you for help.')
}
if(kind===4){
 const routes=[['Doorstep|Pray for someone who is leaving for work.','Crossing|Remember the people who make daily journeys possible.','Window|Think of a neighbour whose name you don’t know.','Doorway|Choose a person you could welcome this week.'],['Path|Give thanks for someone who once showed you the way.','Tree|Picture someone who has given you shelter.','Bench|Remember a person who could use company.','Gate|Choose one person to invite next time.'],['Entrance|Pray for a person arriving alone.','Seat|Remember the regular whose place is empty.','Front|Pray for those who speak, sing or read.','Exit|Give thanks for whoever stays to tidy up.']];
 const stage=el('div','','stack');choose('Choose your setting',['Street','Park','Church'],i=>{clear();const steps=routes[i].map(x=>x.split('|')),cues=steps.map(s=>s[0]).join(' · ');let shown=0;const test=btn('Hide prompts for recall',()=>{stage.replaceChildren(el('strong','Back from the walk? Recall each stop.'),el('p',cues));const reveal=btn('Show the first prompt',()=>{stage.insertBefore(el('p',steps[shown++].join(' — ')),reveal);reveal.textContent='Next prompt';if(shown===4){reveal.remove();result('One more step','Which person came to mind twice? Choose a small way to help them this week.')}});stage.append(reveal)});stage.replaceChildren(list(steps.map(s=>s.join(' — '))),el('strong',cues),test)});box.append(stage)
}
if(kind===5){
 const names=field('People or concerns · one per line','area');names.rows=5;names.maxLength=1200;names.placeholder='A new colleague\nFamily\nA friend who is waiting for news';
 const date=field('First day','date',[],ymd(plus(new Date(),1))),time=field('Local reminder time','time',[],'07:30'),message=el('small');
 for(const n of [date,time,names])n.oninput=clear;
 box.append(row(btn('Build my week',()=>{let items=names.value.split(/\n/).map(v=>v.trim()).filter(Boolean);const first=new Date(date.value+'T'+time.value);if(!items.length||!date.value||!time.value||!Number.isFinite(+first)||+first<=Date.now()){message.textContent='Enter a name or topic and a future start time.';return}message.textContent='';const days=Array.from({length:7},(_,i)=>weekday(plus(first,i))+' · '+(items.length<7?items[i%items.length]:items.filter((v,j)=>j%7===i).join(' / ')));
 result('Seven days of prayer',list(days),copyButton('Copy my list',()=>days.join('\n')),'The file contains generic five-minute reminders only. Keep a private copy of your list if needed.',eventButton(first,5,'Quiet time','Take five minutes for the next item on your list.'))},'primary'),btn('Clear names',()=>{names.value='';message.textContent='';clear()})),message)
}
if(kind===6)timed([['First person shares','Name one concern or one good thing. Your partner listens without interrupting.'],['Second person prays','Pray for what you heard. Use the speaker’s own words where possible.'],['Second person shares','Trade roles. What would you like someone to remember this week?'],['First person prays','Answer the request with a short prayer. Leave the last few seconds quiet.']],[4,6,10],'Agree on a day to check in. Do you both want a call, a text or a few minutes in person?');

if(kind===7){
 const grp=field('Gathering','select',['Men’s breakfast','First Bible study','Service team','Regular small group']),moment=field('When','select',['Opening','Closing']),length=field('Length','select',['One sentence','Short prayer','With a silent pause']);
 const open=['God, thank you for bringing us to one table.','Lord, steady us as we open the Bible together.','God, give us willing hands and the patience to ask what people need.','Father, let us hear the person who usually says the least.'],close=['Lord, help us remember one thing we heard across this table.','Jesus, let one word from tonight shape what we do next.','God, thank you for everyone who took a turn doing the unseen work.','God, keep us faithful to the things we promised each other.'];
 const line=['Meet each man in the part of his week nobody else sees.','Give us the freedom to ask questions, especially the ones we think everyone else understands.','Teach us to treat every person we meet with dignity.','Help us carry each other’s burdens without trying to solve everything.'];
 function compose(){const k=+grp.value,n=+length.value,end=+moment.value;let out=[(end?close:open)[k]];if(n)out.push(line[k]);if(n===2)out.push('[Pause for a moment.]',end?'Bring one person to mind for the journey home.':'Help us set aside what can wait.');out.push('Amen.');let q=out.join('\n\n');result('Read aloud',el('blockquote',q),copyButton('Copy prayer',()=>q))}
 for(const n of [grp,moment,length])n.onchange=clear;box.append(btn('Make a prayer',compose,'primary'))
}
if(kind===8){
 const psalms=[['Grief',13,'1–2','What question keeps coming back?','Lord, I’m bringing the same question again. Stay with me as I wait.'],['Gratitude',103,'1–5','Which gift have you started to take for granted?','God, help me remember the kindness I benefited from today.'],['Guilt',51,'10–12','What do you want to change after saying sorry?','God, give me an honest heart and the courage to put things right.'],['Uncertainty',121,'1–4','Where do you look for help first?','God, give me the humility to ask for help before I run out of strength.'],['Rest',4,'6–8','Where do you notice a change in tone before the last line?','Lord, what I couldn’t finish today is in your hands tonight.'],['Waiting',27,'13–14','What would courage look like while the answer is still unclear?','Lord, give me patience for the part of this day that is still mine to live.']];
 const pace=field('Reading length','select',['A few verses','The full Psalm']);let current=-1;
 function recommend(i){current=i;const [label,s,r,q,p]=psalms[i];const part='Psalm '+s+(+pace.value?'':':'+r),a=el('a','Read '+part+' in the World English Bible ↗');a.href='https://ebible.org/eng-web/PSA'+String(s).padStart(3,'0')+'.htm';a.target='_blank';a.rel='noopener noreferrer';result(part,a,q,el('small','A prayer in your own words'),el('blockquote',p))}
 choose('Where are you today?',psalms.map(v=>v[0]),recommend);pace.onchange=()=>{if(current>=0)recommend(current)}
}
if(kind===9){
 const blessings=[['A happy day','Thank you, God, for the part of today that made us laugh. May you remember that joy when you wake.','What should we tell God we loved most?','I’m thankful I got to share today with you.'],['A hard day','May God hold you close while you sleep. May tomorrow bring a chance to begin again.','Would you like to tell me one hard bit or just have a quiet minute?','You don’t need to fix the day before you can rest.'],['Something new','May God go with you into the new room and help you see a friendly face.','What would you like me to remember to ask you tomorrow?','I’ll be thinking of you when you take that first step.'],['A night apart','May God watch over you where you sleep and over me where I sleep. May we wake knowing we are loved.','What should we each look for tomorrow so we can tell the other?','I love you from here too.']];
 choose('Let your child choose',blessings.map(v=>v[0]),i=>{const [,b,q,p]=blessings[i];const n=el('div','','stack');const show=btn('Give Dad the last line',()=>{show.remove();n.append(el('blockquote',p),copyButton('Copy the blessing',()=>b+'\n'+q+'\n'+p))});n.append(show);result('Say this slowly',el('blockquote',b),q,n)})
}
if(kind===10){
 const verses=[['1 Thessalonians 5:16–18','Always rejoice. Pray without ceasing. In everything give thanks, for this is the will of God in Christ Jesus toward you.'],['Psalm 23:1','Yahweh is my shepherd; I shall lack nothing.'],['Psalm 46:10','Be still, and know that I am God. I will be exalted among the nations. I will be exalted on the earth.']];
 const ref=field('World English Bible','select',verses.map(s=>s[0])),text=el('blockquote'),mode=el('small'),hide=btn('Hide some words',()=>{level=(level+1)%4;show()}),area=field('Your attempt','area');area.rows=3;area.spellcheck=false;let level=0;
 area.parentElement.before(text,mode,row(hide));const words=s=>s.toLowerCase().match(/[a-z]+/g)||[];
 function show(){let i=0;text.textContent=verses[+ref.value][1].replace(/[A-Za-z]+/g,v=>{i++;return level===3||level===2&&i%3!==1||level===1&&i%3===0?'____':v});mode.textContent=['Full passage','One in three hidden','Two in three hidden','From memory'][level];hide.textContent=['Hide some words','Hide more','Hide all','Show passage'][level];clear()}
 ref.onchange=()=>{level=0;area.value='';show()};area.oninput=clear;
 box.append(btn('Check the words',()=>{let v=verses[+ref.value][1],a=words(area.value),b=words(v),k=0;while(k<b.length&&a[k]===b[k])k++;result(k===b.length&&a.length===b.length?'Every word in order':k===b.length?'You added words after the last line':'Check word '+(k+1)+' · '+b[k],el('blockquote',v),'Punctuation and capitals don’t count. Try reciting the whole passage once more without the screen.')},'primary'));show()
}
if(kind===11){
 const date=field('First morning','date',[],ymd(plus(new Date(),1))),time=field('Leave home at','time',[],'07:30'),prep=field('Minutes to get ready','number',[],'35'),len=field('Quiet window','select',['5 minutes','10 minutes','15 minutes']);prep.min=0;prep.max=240;len.value='1';const err=el('small');
 for(const n of [time,prep,len,date])n.oninput=clear;
 box.append(btn('Find my start time',()=>{const depart=new Date(date.value+'T'+time.value),m=+prep.value,n=[5,10,15][+len.value],start=new Date(+depart-(m+n)*60000);
 if(!date.value||!time.value||!Number.isFinite(+depart)||!prep.value||!Number.isInteger(m)||m<0||m>240||+start<=Date.now()){err.textContent='Choose a future morning and 0–240 whole minutes to get ready.';return}
 err.textContent='';const timeAt=offset=>new Date(+start+offset*60000).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}),[a,b]=[[1,2],[2,5],[3,5]][+len.value];
 result(weekday(start)+' · '+timeAt(0),list([timeAt(0)+' · Choose one useful thing to do for someone.',timeAt(a)+' · Read a short passage. Try Mark 1:35–38.',timeAt(b)+' · Spend '+(n-b)+' minutes in quiet prayer.',timeAt(n)+' · Get ready for the day.']),eventButton(start,n,'Morning reflection','Choose one act of service. Read a short passage. Pray quietly.'))
 },'primary'),err)
}
if(kind===0){
 const canvas=el('canvas'),ctx=canvas.getContext('2d'),w=360,h=310;canvas.width=w*2;canvas.height=h*2;ctx.scale(2,2);canvas.setAttribute('aria-label','Pegboard with blue and gold marbles. Count the gold ones crossing the bright centre line.');canvas.setAttribute('role','img');
 const speed=field('Playback','select',['Full speed','Half speed']),play=btn('Play a round',()=>start(true),'primary'),replay=btn('Replay',()=>start(false)),answer=el('div','','stack'),score=el('div','','tag'),stepBtn=btn('Pause',()=>{paused=!paused;stepBtn.textContent=paused?'Resume':'Pause';last=performance.now()});
 box.append(canvas,score,row(play,replay,stepBtn),answer);replay.hidden=stepBtn.hidden=true;
 let path=[],last=0,pos=0,frame,paused=false,seed=2157,count=0;
 const peg=[];for(let i=0;i<4;i++)for(let x=45+(i%2)*27;x<=320;x+=54)peg.push([x,58+i*46]);
 function build(s){
 const random=()=>((s=s*16807%2147483647)/2147483647);let balls=[],data=[],gold=0;
 for(let k=0;k<2160;k++){
  if(k<1560&&k%78===0)balls.push([65+230*random(),-9,random()*110-55,65,k%156===0]);
  for(let i=0;i<balls.length;i++){
   const b=balls[i];b[3]+=820/180;b[0]+=b[2]/180;b[1]+=b[3]/180;
   if(b[0]<18){b[0]=18;b[2]=Math.abs(b[2])*.7}if(b[0]>342){b[0]=342;b[2]=-Math.abs(b[2])*.7}
   function bounce(x,y,r){let dx=b[0]-x,dy=b[1]-y,d=Math.hypot(dx,dy);if(d>=r||!d)return;dx/=d;dy/=d;const v=b[2]*dx+b[3]*dy;b[0]+=(r-d)*dx;b[1]+=(r-d)*dy;if(v<0){b[2]-=1.58*v*dx;b[3]-=1.58*v*dy}}
   peg.forEach(([x,y])=>bounce(x,y,14));for(let x of [116,244])bounce(x,Math.max(239,b[1]),13);
   for(let j=0;j<i;j++){const a=balls[j];let x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y);if(d>=20||!d)continue;x/=d;y/=d;const v=x*(b[2]-a[2])+y*(b[3]-a[3]);for(const [p,z] of [[a,-1],[b,1]]){p[0]+=z*x*(10-d/2);p[1]+=z*y*(10-d/2);if(v<0){p[2]-=.82*v*z*x;p[3]-=.82*v*z*y}}}
   if(!b[5]&&b[1]>=288){b[5]=true;if(b[4]&&b[0]>116&&b[0]<244)gold++}
  }
  balls=balls.filter(a=>a[1]<325);if(k%3===0)data.push(balls.map(b=>[b[0],b[1],b[4]]));if(k>1550&&!balls.length)break
 }return {data,gold,done:!balls.length}
 }
 function draw(balls){
 ctx.fillStyle='#101821';ctx.fillRect(0,0,w,h);ctx.fillStyle='#53381a';ctx.fillRect(116,239,128,71);ctx.fillStyle='#ffbf60';ctx.fillRect(113,238,6,72);ctx.fillRect(241,238,6,72);ctx.fillRect(116,288,128,3);
 function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()}
 for(let [x,y] of peg){dot(x,y,4,'#516477');dot(x-1,y-1,2,'#adc3cb')}
 for(let [x,y,g] of balls){let grad=ctx.createRadialGradient(x-4,y-5,1,x,y,11);[g?'#fff8c7':'#e3faff',g?'#ffcb48':'#7fbbdf',g?'#a34a08':'#193754',g?'#ffd165':'#afd7f1'].forEach((c,i)=>grad.addColorStop([0,.23,.76,1][i],c));dot(x,y,10,grad)}
 }
 function start(fresh){if(fresh){let r;do{r=build(++seed)}while(!r.done||r.gold<2||r.gold>7);path=r.data;count=r.gold}pos=0;paused=false;speed.disabled=play.disabled=true;stepBtn.textContent='Pause';stepBtn.hidden=false;replay.hidden=true;clear();answer.replaceChildren();score.textContent='Gold only · Middle gate';last=performance.now();frame=requestAnimationFrame(tick)}
 function tick(now){if(!paused)pos+=(now-last)*.060*(+speed.value ? .5 : 1);last=now;draw(path[Math.min(Math.floor(pos),path.length-1)]||[]);if(pos<path.length){frame=requestAnimationFrame(tick);return}
 score.textContent='How many made it through?';stepBtn.hidden=true;replay.hidden=false;speed.disabled=play.disabled=false;play.textContent='New round';const nums=row();for(let k=1;k<=8;k++)nums.append(btn(String(k),()=>{answer.replaceChildren();const prompts=['A person who showed up','An ordinary comfort','Something you learned','A kindness you saw','A meal you enjoyed','Time somebody gave you','A fresh start'];result((k===count?'Exactly. ':'')+count+' gold marbles','Name one thing you’re grateful for per marble. Tap each idea as you go.',...prompts.slice(0,count).map(s=>{let l=el('label','','check'),c=el('input');c.type='checkbox';l.append(c,document.createTextNode(s));return l}))}));answer.append(nums)}
 draw([[90,36,true],[226,106,false],[173,151,true],[113,192,false],[192,259,true]]);score.textContent='Practice board · Press play to begin'
}
