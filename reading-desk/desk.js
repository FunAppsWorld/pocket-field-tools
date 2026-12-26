const names='Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|');
const counts=[28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
const books=counts.map((n,i)=>Array.from({length:n},(_,j)=>names[i]+' '+(j+1))),nt=books.flat();
const hear=[['Mark 10:46-52','Ask what help would be welcome before offering any.'],['James 1:19-25','Let the other person finish. Wait one breath before answering.'],['Proverbs 18:13-17','Ask what part of the story you might be missing.'],['Luke 24:13-24','Take a walk with someone. Let them tell you what happened in their own order.'],['John 1:35-42','Ask a friend what they are looking for this week.'],['Acts 8:26-35','Before explaining a passage, ask which line is confusing.'],['Philippians 2:1-4','Bring up something important to the other person before your own news.']];
const scenes=[['Feeding the five thousand','Matthew 14:13-21','Mark 6:30-44','Luke 9:10-17','John 6:1-14','John 6:9 specifies barley. Mark 6:39 mentions the green grass. Check which detail you had mentally carried into every account.'],['The entry into Jerusalem','Matthew 21:1-11','Mark 11:1-11','Luke 19:28-40','John 12:12-19','Luke 19:39-40 records the exchange about stones. John 12:13 names palm branches.'],['The empty tomb','Matthew 28:1-10','Mark 16:1-8','Luke 24:1-12','John 20:1-18','In John 20:15 Mary thinks she is speaking to the gardener. In Luke 24:10 several women are named.'],['Jesus before Pilate','Matthew 27:11-26','Mark 15:1-15','Luke 23:1-25','John 18:28-40','Matthew 27:19 includes a message from Pilate’s wife. John 18:38 records a question about truth.']];
const letters={10:'Who sends help more than once in chapter 4?',11:'Who is asked to exchange letters in chapter 4?',12:'How is encouragement described in chapter 5?',13:'What does the writer say about doing good in chapter 3?',15:'Which objects are requested near the end?',16:'Who needs help on a journey in chapter 3?',17:'Who offers to cover a debt?',19:'Where does a mirror enter the argument?',20:'What does hospitality sound like in chapter 4?',21:'Which qualities are listed in the opening chapter?',22:'What does love cost in chapter 3?',23:'What does the writer hope to do face to face?',24:'Who is commended for welcoming strangers?',25:'Where does the letter change from warning to encouragement?'};
const iso=d=>d.toISOString().slice(0,10),shift=(s,n)=>iso(new Date(Date.parse(s+'T12:00:00Z')+n*86400000)),day=s=>new Date(s+'T12:00:00Z').getUTCDay(),nice=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
function pack(arr){let out=[];for(let j=0;j<arr.length;){let a=j;while(j+1<arr.length&&arr[j].replace(/ [0-9]+$/,'')===arr[j+1].replace(/ [0-9]+$/,''))j++;out.push(arr[a]+(j>a?'-'+arr[j].split(' ').pop():''));j++}return out.join(', ')}
function plan(i,d,v={}){let p=[],arr=nt,step=1,accept=()=>true,dir=1;
if(i===0)accept=(_,k)=>k>0&&k<6;
if(i===1 && v.rest>=1 && v.rest<=7){
  // Use the same 90 calendar days, dividing the 260 chapters over the open dates.
  const dates=Array.from({length:90},(_,j)=>shift(d,j)).filter(dt=>day(dt)!==v.rest%7);
  const edge=k=>Math.floor(k*arr.length/dates.length);
  return dates.map((dt,k)=>[dt,pack(arr.slice(edge(k),edge(k+1))),'']);
}
if(i===1)step=3;
if(i===2){arr=books[1].slice((Number.isInteger(v.mark)&&v.mark>=1&&v.mark<=16?v.mark:1)-1);accept=j=>(v.rotation===1?"11001110011000"[j%14]==="1":j%(v.on+v.off)<v.on)===(v.work===1)}
if(i===3){arr=books[v.book];dir=-1;if(v.week)accept=(_,k)=>k>0&&k<6}
if(i===4){arr=nt.slice(v.next);step=v.pace}
if(i===5)return scenes[v.scene].slice(1,5).map((x,j)=>[shift(d,j),x,'Which detail is unique to this account?']);
if(i===6){arr=books[2].concat(books[4]);accept=(_,k)=>k===0}
if(i===7)return Object.keys(letters).filter(b=>counts[b]<=v.limit).map((b,j)=>[shift(d,j),counts[b]===1?names[b]+' 1':names[b]+' 1-'+counts[b],letters[b]]);
if(i===8)return hear.map(([x,t],j)=>[shift(d,j),x,t]);
if(i===9){if(!v.days.length)return [];accept=(_,k)=>v.days.includes(k);step=v.pace}
let a=0;for(let j=0;a<arr.length;j++){let dt=shift(d,dir*j);if(!accept(j,day(dt)))continue;let n=i===1&&(p.length+1)%9===0?2:step;let from=dir===1?a:Math.max(0,arr.length-a-n);p.push([dt,pack(arr.slice(from,dir===1?a+n:arr.length-a)),'']);a+=n}
return dir===1?p:p.reverse()}

const root='https://funappsworld.github.io/pocket-field-tools/reading-desk/';
const isoNum=d=>d.replaceAll('-',''),clean=s=>s.replaceAll('\\','\\\\').replaceAll(',','\\,').replaceAll(';','\\;').replaceAll('\n','\\n');
const storeLink=c=>'https://apps.apple.com/app/id6794772046?pt=129123876&ct='+c+'&mt=8';
const webChapterCodes='MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const webChapterLinks=new Map(nt.map(ref=>{const cut=ref.lastIndexOf(' '),book=names.indexOf(ref.slice(0,cut));return [ref,'https://ebible.org/eng-web/'+webChapterCodes[book]+ref.slice(cut+1).padStart(2,'0')+'.htm']}));
function chapterNote([date,ref]){
  return '- [ ] '+date+' · ['+ref+']('+webChapterLinks.get(ref)+')';
}
function weekNote(part,n){
  return '## Week '+n+' · '+part[0][0]+'\n\n'+part.map(chapterNote).join('\n')+'\n\nOne line I want to remember —\n\nOne thing I will try before next week — ';
}
function requestedReadingWeek(q){
  const values=q.getAll('readingWeek');
  return values.length===1&&/^(?:[1-9]|[1-4][0-9]|5[0-2])$/.test(values[0])?values[0]:'1';
}
function readingWeekUrl(planUrl,n){
  const u=new URL(planUrl);
  u.searchParams.set('readingWeek',String(n));
  u.hash='preview-week';
  return u.href;
}
function weekFriend(part,n,planUrl){
  return ['Want to read five New Testament chapters together? Here are the dates and free links. No app needed.','',...part.map(([date,ref])=>nice(date)+' — '+ref+': '+webChapterLinks.get(ref)), '', 'Open this exact week: '+readingWeekUrl(planUrl,n), 'After the last chapter, let’s each share one line we want to remember.'].join('\n');
}
function weeklyPreview(){
  const pick=$('note-week');
  if(!pick)return;
  $('chooseweek').hidden=false;
  if(!pick.options.length){
    for(let i=1;i<=52;i++)pick.add(new Option('Week '+i,i));
    pick.value=requestedReadingWeek(params);
  }
  const n=Number(pick.value);
  const part=rows.slice((n-1)*5,n*5);
  $('week-dates').textContent=nice(part[0][0])+' – '+nice(part[4][0]);
  $('week-passages').replaceChildren(...part.map(([date,ref])=>{
    const li=document.createElement('li'),a=document.createElement('a');
    a.href=webChapterLinks.get(ref);
    a.textContent=ref;
    li.append(nice(date)+' · ',a);
    return li;
  }));
  $('week-note').value=weekNote(part,n);
  if($('week-friend')){$('week-friend').value=weekFriend(part,n,link);$('week-friend-status').textContent='';}
  $('week-save').download='readings-'+part[0][0]+'.md';
  $('week-save').href='data:text/markdown;charset=utf-8,'+encodeURIComponent($('week-note').value+'\n');
  $('note-tools').hidden=false;
}
function serialize(kind,p,slug,title,url,{includePromo=true}={}){
let foot='The Reading Desk by Honest Little Apps',promo='Optional separate devotional: FORGED for iPhone and iPad. Day 1 free, Days 2-90 paid. '+storeLink('rd27library');
if(kind==='ini')return '[plan]\r\ntitle='+title.replaceAll('’',"'")+'\r\n\r\n[description]\r\n'+foot+'. One entry per session. Choose your own dates. '+root+slug+'.html\r\n\r\n[readings]\r\n'+p.map(a=>a[1]).join('\r\n')+'\r\n';
if(kind==='md'&&slug==='new-testament-weekdays-2027'){
 const sections=Array.from({length:52},(_,i)=>weekNote(p.slice(i*5,i*5+5),i+1));
 return '# New Testament weekday checklist\n\nOpen a chapter in the World English Bible, then check it off in your own copy. Weekends are open.\n\n'+sections.join('\n\n')+'\n\n['+foot+']('+url+')\n\n'+promo+'\n';
}
if(kind==='md')return '# '+title+'\n\n'+p.map(([d,r,t])=>'- [ ] '+d+' · '+r+(t?' — '+t:'')).join('\n')+'\n\n['+foot+']('+url+')\n\n'+promo+'\n';
if(kind==='csv')return [['Date','Reading','Question or action','Plan','Optional devotional (separate)'],...p.map(([d,r,t],i)=>[d,r,t,i===0?url:'',i===0?promo:''])].map(row=>row.map(f=>'"'+f.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
const fold=s=>s.match(/.{1,73}/g).join('\r\n ');
let lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Reading Desk//EN','CALSCALE:GREGORIAN'];
for(const [d,r,t] of p){const chapter=slug==='new-testament-weekdays-2027'?webChapterLinks.get(r):null;lines.push('BEGIN:VEVENT','UID:'+slug+'-'+isoNum(d)+'-'+r.replace(/[^a-z0-9]/gi,'')+'@funappsworld.github.io','DTSTAMP:20261212T054000Z','DTSTART;VALUE=DATE:'+isoNum(d),'DTEND;VALUE=DATE:'+isoNum(shift(d,1)),'SUMMARY:'+clean('Read '+r),'DESCRIPTION:'+clean((chapter?'Read '+r+' (World English Bible): '+chapter+'\n':'')+(t?t+'\n':'')+foot+'\n'+url+(includePromo&&d===p[0][0]?'\n'+promo:'')),'URL:'+url,'TRANSP:TRANSPARENT','END:VEVENT');}
return [...lines,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'}
const split=[['A roof comes apart','Mark 2:1-5','Mark 2:6-12','What do the friends seem to want? What does Jesus offer first?','Who questions the words, and what can they actually see by the end?'],['The road home','Luke 15:11-24','Luke 15:25-32','Whose problem looks solved by the end of your section?','Who is still outside? What does the passage leave unsettled?'],['A midday conversation','John 4:4-15','John 4:16-30','Who asks for water first, and who asks last?','What does the woman leave behind? What does she invite others to do?'],['A witness on the road','Acts 8:26-31','Acts 8:32-40','What question opens the conversation?','Which two questions move the story forward?']];
const relay=[['Mark 4',[35,36,37,38,39,40,41,42],['The crossing','The boats','The storm','The question','The command','The reply','The last question']],['Luke 19',[1,3,5,7,8,9,11],['A name','The climb','An invitation','The crowd','The offer','The response']],['John 13',[1,3,4,6,10,12,16],['The hour','What Jesus knew','The towel','The objection','The reply','The example']],['Acts 16',[25,26,27,28,29,31,35],['Midnight','Open doors','The jailer wakes','A voice','The question','The household']]];
const ladder=[['Mark 4:35-41','Which two questions come after the storm is quiet?','Who is afraid after the danger passes?','How does the last question change the way you read the first request?','What would you ask a friend who seems calm when you feel afraid?'],['Philippians 2:1-11','Find two things the readers are asked to do for each other.','Where does the writer move from advice to an example?','Which movement in verses 5–11 is easiest to leave out of a talk about humility?','Whose interest could you bring up at the start of your next meeting?'],['Luke 10:25-37','What does the traveler need? Find three things someone does for him.','Compare the question in verse 29 with the one in verse 36.','What changes when the question switches from identifying a neighbor to becoming one?','What could you make easier for someone before next week?'],['James 2:1-9','Who gets a good seat?','What do the two visitors have in common?','Which word in verse 4 turns a seating choice into a judgment?','How might a first-time visitor know there is a place for them?']];
const james=[['1:19-25','Listening','Let someone finish a story without correcting the details.','Ask for the reason behind a request before reacting.','Read the last message twice before drafting an answer.'],['2:1-9','Welcome','Make room at the table for someone who is usually on the edge.','Invite a quiet colleague to contribute first, if they want to.','Reply to a newcomer whose question went unanswered.'],['3:1-12','Speech','Drop a running joke that comes at someone else’s expense.','Give credit by name to the person whose idea you used.','Remove a cutting line from a draft. Keep the point intact.'],['4:13-17','Plans','Ask before assigning someone else a job this weekend.','Name one assumption behind the deadline you are about to promise.','Change a promise you cannot guarantee into a clear next step.'],['5:7-12','Patience','Do one person’s ordinary chore while you wait for an answer.','Check the agreed date before chasing a reply.','Give a delayed reply another hour before sending a second message.']];
function slots(a,n){let [book,p,c]=a;return Array.from({length:n},(_,j)=>{let x=Math.floor(c.length*j/n),y=Math.floor(c.length*(j+1)/n);return [book+':'+p[x]+(p[y]-1===p[x]?'':'-'+(p[y]-1)),c.slice(x,y).join(' / ')]})}
function round(seed){let x=seed,r=names.slice();for(let i=26;i>0;i--){x=(x*1664525+1013904223)>>>0;let j=x%(i+1);[r[j],r[i]]=[r[i],r[j]]}r=r.slice(0,5);if(r.every((b,i)=>!i||names.indexOf(b)>names.indexOf(r[i-1])))r.reverse();return r}

const $=id=>document.getElementById(id),mode=+document.body.dataset.mode,slug=document.body.dataset.slug,title=$('title').textContent,params=new URLSearchParams(location.search),form=$('control'),result=$('result');
const now=new Date(),today=iso(new Date(now-now.getTimezoneOffset()*60000));
const int=(key,alt,min,max)=>{let n=Number(params.get(key));return params.has(key)&&Number.isInteger(n)&&n>=min&&n<=max?n:alt};
const opt=(k,label,items,start=0,offset=0)=>'<label>'+label+'<select name="'+k+'">'+items.map((a,j)=>'<option value="'+(j+offset)+'"'+(int(k,start,offset,offset+items.length-1)===j+offset?' selected':'')+'>'+a+'</option>').join('')+'</select></label>';
const choices=(key,label,list)=>opt(key,label,list.map(a=>a[0]));
const count=(key,label,n,start=1,offset=1)=>opt(key,label,Array.from({length:n},(_,j)=>j+offset),start,offset);
const card=(a,b)=>'<section class="answer"><small>'+a+'</small><strong>'+b+'</strong></section>';
const btn=(label,x)=>'<button type="button" data-do="'+x+'">'+label+'</button>';
const copy=async x=>{try{await navigator.clipboard.writeText(x);$('message').textContent='Copied.'}catch{$('manual').hidden=false;$('manual').value=x;$('manual').select();$('message').textContent='Select and copy the text below.'}};
let link=root+slug+'.html',message='',rows=[],pile=[],seed=int('round',1,1,99999),stage=1;
if(mode<10){let input=form.querySelector('input');input.value=params.get('date')||input.defaultValue||today;if(!input.value||!input.checkValidity())input.value=today}
let html='';
const pauses=['Every day has a reading','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
if(mode===1){
 html=opt('rest','Keep a day open for catch-up',pauses);
 if(params.get('via')==='webfree'){
   const cta=document.querySelector('#forged a.button'),qr=document.querySelector('#forged .qr img');
   if(cta&&qr){cta.href=storeLink('fgFreeNT90');qr.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0AQAAAAAVtjufAAABl0lEQVR4nO2XQW4kMQwDS4O5Uz/o/z/LP6BewD10AuQwGwSzAvYSXwwTBqGWKUpd4dWax0sYfvF1vKqa7qZrmK6qXuVXwvjMHKvv4+53VXMhX/RYUL3MDwzV07qm/o3nr3jj2KP88P5P8ScQGtNwNJ0OvcdfoUBfkAF5rX5JkkSxFSTfZy/yC+TIkQQBLfI/YXRghvY0qsw7PN/FLwiKQ0QAreaH4GApjgLOMr/BIUgBpO347ejeneB48X0rlBgMqHRoSO/p/wE2SdO0j4g17/G8XokiZCHHJki7+bfiSERCUcxu/SbRLZ0oSPFi/E9g8FBWlRqozf716T8GEMTSpv9wJ8ey5Fgh3tT//b4fmUfBsOkPD5Bx0eIAutb1byQpiWQLtKxPESu6B58k3u5fkox1m3/Quv5lfNG4M62Dl/uXFVlIAtj2/yTBkZ27Arb9H+ShrRENwOr8o+QzNw53sW3WF9UIj2JgSvUmzzf4AO4WQbM9/wM65T7uGtub8X/MzwfjwmqY9Kr+AUkGZOSs6r9+/6//K/4HMCtY118GBekAAAAASUVORK5CYII='}
 }
}
if(mode===2)html=opt('rotation','Roster',['Repeating block','2-2-3 · 14-day cycle'])+count('on','Days on',14,4)+count('off','Days off',14,4)+opt('work','Read on',['Days off','Workdays, after work'])+opt('mark','Next chapter to read',books[1],1,1);
if(mode===3)html=opt('book','Book',names.slice(0,4),1)+opt('week','Reading days',['Every day','Monday to Friday']);
if(mode===4)html=opt('next','Next chapter',nt,books[0].length+16+24+21+9);
if(mode===4||mode===9)html+=count('pace','Chapters per session',5,1);
if(mode===5)html=choices('scene','Compare',scenes);
if(mode===7)html=count('limit','Up to this many chapters',6,1);
if(mode===9){let set=(params.get('days')||'246').replace(/[^0-6]/g,'');html+='<fieldset><legend>Include these days</legend>'+[1,2,3,4,5,6,0].map(k=>'<label><input type="checkbox" name="day" value="'+k+'" '+(set.includes(k)?'checked':'')+'>'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][k]+'</label>').join('')+'</fieldset>'}
if(mode===10)html=choices('pair','Story',split)+opt('role','Show',['Both readers','Reader A','Reader B']);
if(mode===12)html=choices('text','Passage',relay)+count('voices','Readers',5,3,2);
if(mode===13)html=choices('text','Passage',ladder)+opt('depth','Group',['New readers','Mixed experience','Read it many times']);
if(mode===14)html=opt('chapter','Chapter',james.map((a,j)=>'James '+(j+1)+' · '+a[1]))+opt('place','Where?',['Home','Work','Group chat']);
form.insertAdjacentHTML('beforeend',html);
if($('note-week')){
  $('note-week').addEventListener('change',weeklyPreview);
  $('select-note').addEventListener('click',()=>{$('week-note').focus();$('week-note').select()});
  const weekIcs=$('week-ics');
  if(weekIcs)weekIcs.addEventListener('click',()=>{
    if(!form.checkValidity()||rows.length!==260)return;
    const n=Number($('note-week').value);
    if(!Number.isInteger(n)||n<1||n>52)return;
    const part=rows.slice((n-1)*5,n*5);
    if(part.length!==5)return;
    const exportLink=URL.createObjectURL(new Blob([serialize('ics',part,slug,title,link,{includePromo:false})],{type:'text/calendar;charset=utf-8'}));
    const a=document.createElement('a');a.href=exportLink;a.download='reading-week-'+part[0][0]+'.ics';
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(exportLink),30000);
    const notice=$('week-ics-status');if(notice)notice.textContent='Five all-day readings prepared. Check your downloads.';
  });
  if($('copy-week-friend'))$('copy-week-friend').addEventListener('click',async()=>{const field=$('week-friend'),status=$('week-friend-status'),value=field.value;if(!value||!form.checkValidity())return;try{await navigator.clipboard.writeText(value);if(field.value===value)status.textContent='Copied. Paste it into your message.';}catch{if(field.value!==value||!form.checkValidity())return;field.focus();field.select();status.textContent='Text selected. Use your device’s copy command.';}});
  if(params.get('via')==='workpad'){
    const button=document.querySelector('#forged a.button');
    if(button)button.href=storeLink('fgWeekNote');
  }
}
function redraw(){
if($('preview-week')&&$('note-week'))$('preview-week').hidden=!form.checkValidity();
$('manual').hidden=true;$('message').textContent='';
if(mode===2){
 const cycle=form.elements.rotation.value==='1';
 for(const key of ['on','off']){
  const field=form.elements[key];field.disabled=cycle;field.closest('label').style.display=cycle?'none':'';
 }
 const btn=document.querySelector('#forged a.button');
 if(btn)btn.href=storeLink(+form.elements.mark.value>1?'fgMarkResume':cycle?'fgMark223':'fgMarkShift');
}
let fd=new FormData(form),v={},query=new URLSearchParams();
for(const [key,x] of fd)if(key!=='day'){v[key]=key==='date'?x:Number(x);query.set(key,x)}
if(mode===9){v.days=fd.getAll('day').map(Number);query.set('days',v.days.join(''))}
if(mode===11)query.set('round',seed);
link=root+slug+'.html?'+query.toString();
if(mode<10){
if(!form.checkValidity()||(mode===9&&!v.days.length)){rows=[];result.textContent='Choose a valid date and at least one reading day.';$('actions').hidden=true;return}
$('actions').hidden=false;rows=plan(mode,v.date,v);if(mode===0)weeklyPreview();const first=rows[0],last=rows[rows.length-1];
let more=mode===5?'<details><summary>Check the detail</summary><p>'+scenes[v.scene][5]+'</p></details>':'';
if(mode===2&&v.rotation===1)more='<p>Start on the first of two workdays. The cycle runs 2 on, 2 off, 3 on, 2 off, 2 on, 3 off. The first reading falls on '+nice(first[0])+'.</p>';
if(mode===2&&v.mark>1)more+='<p>Picking up at Mark '+v.mark+'. Your downloads include only the remaining '+(rows.length===1?'chapter':rows.length+' chapters')+'. If you imported a previous plan, remove its remaining events before importing this one.</p>';
if(mode===6)more='<p>Acts 1 begins '+nice(rows[24][0])+'. Compare Luke 24:50–53 with Acts 1:1–11.</p>';
if(mode===3&&first[0]<today)more='<p>The start date has passed. Move the finish forward to keep one chapter per day.</p>';
if(mode===1&&v.rest){
 const count=90-rows.length, longer=260-3*rows.length;
 const firstBreak=shift(v.date,(v.rest-day(v.date)+7)%7);
 more='<div class="answer"><small>'+count+' open '+pauses[v.rest]+'s</small><strong>First catch-up day · '+nice(firstBreak)+'</strong><p>'+longer+' readings of four chapters and '+(rows.length-longer)+' of three. The 90-day window runs from '+nice(v.date)+' through '+nice(shift(v.date,89))+'. Open dates have no calendar event.</p></div>';
}else if(mode===1)more='<p>Shorter days '+rows.map((a,j)=>(j+1)%9===0?j+1:null).filter(Boolean).join(', ')+'.</p>';
let list=rows.map(([date,ref,prompt],j)=>'<li><time datetime="'+date+'">'+nice(date)+'</time><b>'+ref+'</b>'+(prompt?'<span>'+prompt+'</span>':'')+'</li>');
result.innerHTML=card((mode===3?'Start by ':'First reading · ')+nice(first[0]),first[1])+'<p>'+rows.length+' '+(rows.length===1?'reading':'readings')+' · Finish '+nice(last[0])+' with '+last[1]+'.</p>'+more+'<ol>'+list.slice(0,mode===5?4:3).join('')+'</ol>'+(rows.length>(mode===5?4:3)?'<details><summary>View all '+rows.length+' readings</summary>'+(mode===1?'<ol start="4">':'<ol>')+list.slice(3).join('')+'</ol></details>':'');
message=mode===1&&v.rest?'Read the New Testament with me? We’ll keep '+pauses[v.rest]+'s open for catch-up. Start with '+first[1]+' on '+nice(first[0])+', finish on '+nice(last[0])+'.': 'Read with me? We’ll start with '+first[1]+' on '+nice(first[0])+'. Here’s the full schedule.';
}else if(mode===10){let a=split[v.pair];result.innerHTML=[1,2].filter(k=>!v.role||v.role===k).map(k=>card('Reader '+(k===1?'A':'B')+' · '+a[k],a[k+2])+btn('Copy '+(k===1?'A':'B')+'’s invitation','reader'+k)).join('');message='Let’s read '+a[0]+' together. Only open your part until we talk.'}
else if(mode===11){let cards=round(seed),right=cards.slice().sort((a,b)=>names.indexOf(a)-names.indexOf(b));let done=pile.length===5,win=done&&pile.every((x,k)=>x===right[k]);result.innerHTML='<small>Round '+seed+' · '+pile.length+' / 5</small><p>'+cards.map((x,k)=>pile.includes(x)?'':btn(x,'pick'+k)).join(' ')+'</p>'+card('Your order',pile.join(' → ')||'Tap the first book.')+(done?'<p>'+(win?'All five in order.':'Check your order against the table of contents.')+'</p><p>'+right.join(' → ')+'</p>':'')+(pile.length?btn('Undo','undo'):'')+btn('New round','next');message='Can you sort these five books of the New Testament? Try round '+seed+'.'}
else if(mode===12){let a=slots(relay[v.text],v.voices);result.innerHTML=a.map(([r,t],j)=>card('Voice '+(j+1)+' · '+t,r)).join('');message=a.map(([r],j)=>'Voice '+(j+1)+' reads '+r).join('\n')}
else if(mode===13){let a=ladder[v.text],qs=[a[1],a[2+Math.min(1,v.depth)],a[4]];if(v.depth===2)qs.splice(1,0,a[2]);result.innerHTML=qs.slice(0,stage).map((x,j)=>card(a[0]+' · '+(j+1)+' / '+qs.length,x)).join('')+btn(stage<qs.length?'Reveal next question':'Back to the first',stage<qs.length?'more':'again');message='Read '+a[0]+' together. '+qs[0]}
else if(mode===14){let a=james[v.chapter];result.innerHTML=card('Look again · James '+a[0],a[2+v.place])+'<p>Tomorrow, ask what changed for the other person.</p>';message='Read James '+a[0]+' with me. '+a[2+v.place]}
}
form.addEventListener('change',()=>{stage=1;redraw()});form.addEventListener('submit',e=>e.preventDefault());
$('bench').addEventListener('click',async e=>{
let k=e.target.dataset.do;if(!k)return;
if(['ics','csv','md','ini'].includes(k)&&rows.length){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([serialize(k,rows,slug,title,link)],{type:({'ics':'text/calendar','csv':'text/csv','md':'text/markdown','ini':'text/plain'})[k]+';charset=utf-8'}));a.download=slug+'.'+k;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);$('message').textContent='File prepared. Check your downloads.';return}
if(k==='copy')return copy(message+'\n'+link);
if(k==='share'){if(navigator.share){try{await navigator.share({title,text:message,url:link});return}catch(x){if(x.name==='AbortError')return}}return copy(message+'\n'+link)}
if(k.startsWith('reader')){let n=+k.slice(-1),u=new URL(link);u.searchParams.set('role',n);let a=split[+form.elements.pair.value];return copy('Please read '+a[n]+'. '+a[2+n]+'\n'+u.href)}
if(k.startsWith('pick'))pile.push(round(seed)[+k.slice(-1)]);
if(k==='undo')pile.pop();if(k==='next'){seed=seed%99999+1;pile=[]}
if(k==='more')stage++;if(k==='again')stage=1;redraw()
});
redraw();
