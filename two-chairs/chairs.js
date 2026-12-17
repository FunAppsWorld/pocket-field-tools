'use strict';
const el=id=>document.getElementById(id), listen=(id,fn)=>{if(el(id))el(id).onclick=fn}, val=id=>el(id).value.trim(), set=(id,value)=>{el(id).textContent=value};
const site='https://funappsworld.github.io/pocket-field-tools/two-chairs/';
const program='https://influ.to/forged/', disclosure='I may earn a commission if you subscribe to FORGED through my link.';
const referral=s=>/^https:\/\/influ\.to\/forged\/([A-Za-z0-9_-]{2,80})\/?$/.exec(s)?.[1]||'';
const code=new URLSearchParams(location.hash.slice(1)).get('partner');
const source=new URLSearchParams(location.search).get('from');
const organic=source==='reader'?'fg-tworeaders':source==='pin'?'fg-twopins':'';
if(organic&&el('apple')){
 const a=new URL(el('apple').href); a.searchParams.set('ct',organic);el('apple').href=a.href;el('qr').src=organic+(el('qr').dataset.edition||'')+'.png';
 for (const link of document.querySelectorAll('[data-local]')){
   const to=new URL(link.href);to.searchParams.set('from',source);link.href=to.href;
 }
}
if(code && /^[a-zA-Z0-9_-]{2,80}$/.test(code)){
  el('disclosure').hidden=false;set('disclosure','Affiliate link • The person who shared this guide may earn a commission if you subscribe through their link. Their code is '+code+'.');
  el('apple').href=program+code;set('apple','Try Day 1 via InfluTo ↗');el('qr').hidden=true;
  for(const a of document.querySelectorAll('[data-local]'))a.hash='partner='+code;
}
async function copy(s,target){
  try{await navigator.clipboard.writeText(s);set(target,'Copied.')}catch{
    const dst=el(target),area=document.createElement('textarea');dst.textContent='Select and copy the text below.';area.value=s;area.readOnly=true;dst.append(area);area.focus();area.select();
  }
}
listen('share',()=>copy(document.querySelector('link[rel=canonical]').href,'copied'));
if(el('list')){
 const pick=()=>{const cat=val('filter');let n=0;for(const card of document.querySelectorAll('.card')){card.hidden=!!cat&&card.dataset.cat!==cat;if(!card.hidden)n++}set('matches',n+' guides')};
 el('filter').onchange=pick;listen('show',()=>{pick();el('list').scrollIntoView()});
}
if(el('partners')){
 const data=JSON.parse(el('data').textContent);
 const build=()=>{
 const d=data[+val('topic')], input=val('link'), key=referral(input), link=site+d.slug+'.html'+(key?'#partner='+key:'');
 el('getcopy').disabled=!!input&&!key;el('try').hidden=!!input&&!key;
 set('error',input&&!key?'Enter the full https://influ.to/forged/ link issued to you. No extra parameters.':'');
 set('format',d.medium);set('preview',input&&!key?'':(key?'Ad • '+disclosure+'\n\n':'')+d.copy+'\n\n'+link+'\n\nFORGED is a Bible plan for men on iPhone and iPad. Day 1 is free. Days 2–90 require Premium.'+(key?'\nMy referral link is '+program+key:''));
 el('try').href=link;set('status','');
 };
 el('topic').onchange=build;el('link').oninput=build;
 listen('getcopy',()=>copy(el('preview').textContent,'status'));
 for(const a of document.querySelectorAll('[data-pick]'))a.onclick=()=>{el('topic').value=a.dataset.pick;build();el('topic').focus()};
 const init=Number(new URLSearchParams(location.search).get('kit'));if(data[init])el('topic').value=String(init);
 build();
}
const form=el('exercise'),kind=form?.dataset.tool, fill=s=>set('out',s);
const cap=x=>x[0].toUpperCase()+x.slice(1);
const pad=x=>String(x).padStart(2,'0'), clock=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const mins=s=>{const [h,m]=s.split(':').map(Number);return h*60+m};
function overlap(a,b,c,d){
  const start=Math.max(mins(a),mins(c)),end=Math.min(mins(b),mins(d));
  if(mins(a)>=mins(b)||mins(c)>=mins(d))return 'Enter start and end times in order for one day. Split an overnight shift at midnight.';
  return start<end?'You share '+(end-start)+' minutes, '+clock(start)+'–'+clock(end)+'. '+(end-start>=5?'Try '+clock(start)+'–'+clock(start+5)+' for a short call.':'A short note may fit better.'):'No overlap that day. Choose another day or exchange one request each in your own time.';
}
let deck=[],step=0,interval=null,download='';
function runTimer(total){
  clearInterval(interval);const stop=Date.now()+total*1000;
  const tick=()=>{let left=Math.max(0,Math.ceil((stop-Date.now())/1000));set('ticker',clock(left));
    if(total===600)fill(left>480?'Read Joshua 1:9 together, including the surrounding verses.':left>300?'First person • Explain one thing you notice. Offer a prayer if you wish.':left>120?'Second person • Show how you would put it into practice.':left?'Choose one action and a time to try it.':'Time is up. Each person can choose a next step.');
    else fill(left?'Let the silence stand. When you are with a friend, let him speak whenever he’s ready.':'Try “Which part would you like me to understand better?”');
    if(!left){clearInterval(interval);el('stop').hidden=true;}
  };el('stop').hidden=false;tick();interval=setInterval(tick,500);
}
listen('stop',()=>{clearInterval(interval);set('ticker','');fill('Timer stopped.');el('stop').hidden=true});
if(kind==='remind'){
 const dt=new Date(Date.now()+86400000);el('a').value=dt.getFullYear()+'-'+pad(dt.getMonth()+1)+'-'+pad(dt.getDate())+'T08:00';
}
function run(){
 const a=el('a')?val('a'):'',b=el('b')?val('b'):'',c=el('c')?val('c'):'',d=el('d')?val('d'):'';
 switch(kind){
 case 'ask':return fill('I noticed how you '+a+'. Could I ask you about it for '+b+' minutes '+c+'? No pressure if this week is full.');
 case 'time':{let t=+a,begin=t<30?2:5, end=t/5, listen=Math.floor((t-begin-end)*.6);
 return fill('0–'+begin+' min   Agree on the question.\n'+begin+'–'+(begin+listen)+' min   Hear the story.\n'+(begin+listen)+'–'+(t-end)+' min   Read together and discuss.\n'+(t-end)+'–'+t+' min   Confirm one next step.')}
 case 'draw':{let cards=['What happened the last time you were proud of a friend?','Which bit of your day would you like to repeat?','Who made yesterday easier? How?','When did you last change your mind halfway through a conversation?','What took longer than you expected this week?','Which decision would you like someone to sit through with you?','Which line from Sunday came back to you later?','What did you pray for most recently? You can pass.','What rhythm would you like to try once?'].slice(+a*3,+a*3+3);
 if(!deck.length||deck[0]!==a)deck=[a,...cards.sort(()=>Math.random()-.5)];fill(deck.pop());if(deck.length===1)deck=[];return}
 case 'read':{
 const prompts=['First pass • Read Mark 10:46–52. Follow the crowd. Whose voice do they try to stop?','Second pass • Read verses 48–50 again. What are the crowd’s instructions now?','Compare • First they tell Bartimaeus to be quiet. Then they encourage him to get up because Jesus is calling. What question does Jesus leave for him to answer?'];
 fill(prompts[step]);step=(step+1)%3;set('go',['Read again','Compare notes','Start over'][(step+2)%3]);return}
 case 'check':return fill('Can we ask each other this on '+a+'? “'+b+'” If one of us misses it, let’s '+c+'. Either of us can pause.');
 case 'pause': return runTimer(+a);
 case 'sort':return fill(['The observable fact is the empty chair. You can ask about it without deciding why he stayed away.','Laughter is observable. Assuming everyone approved of the joke goes beyond what you saw.','His intention is a guess. Start with what he said, then ask what he meant.'][+a]);
 case 'privacy':return fill(a==='yes'&&b==='yes'?'Stay within the agreed words and audience. Respect any change of mind.':'Keep it private. Ask him to choose both the wording and the audience first. This check is for ordinary updates.');
 case 'repair':return fill('I '+a+'. That was my mistake. I’m sorry. '+b+' Would that help, or would you prefer a different repair?');
 case 'help':return fill(['Ask “Do you want company while you think it through?” Leave the phone in your pocket.','Tell him what you chose and one cost you didn’t see coming. Let him tell you where his situation differs.','Offer to pass along contact details with permission. Let him choose when to reach out.'][+a]);
 case 'boss':return fill(a==='yes'?'You have authority over the invitation. Teach the skill at work and make room for independent mentoring.':b==='no'?'Make the same work opportunity available to anyone who declines.':'Keep the invitation easy to decline. Leave it with them and continue to offer the same support at work.');
 case 'window':return fill(overlap(a,b,c,d));
 case 'miss':return fill(['I missed you today. Is everything okay? We can find a better time if that helps.','I can hold the next slot if we confirm the night before. If that won’t work, we can pause here.','I missed our meeting. I’m sorry you waited. Can I come to you next time? It’s okay to leave it here.'][+a]);
 case 'remind':{
 let dt=new Date(a); if(!Number.isFinite(dt.getTime())||dt<=new Date())return fill('Choose a time in the future.');
 const stamp=x=>x.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
 let text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Two Chairs//EN','BEGIN:VEVENT','UID:tc-'+Date.now()+'@funappsworld.github.io','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(dt),'DTEND:'+stamp(new Date(+dt+300000)),'SUMMARY:Five minutes to serve','DESCRIPTION:'+b,'URL:'+site+'discipleship-between-meetings.html','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Five minutes to serve','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
 if(download)URL.revokeObjectURL(download);download=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));fill('Review and add it in your calendar. Alert settings vary by device.');let link=document.createElement('a');link.href=download;link.download='one-action.ics';link.textContent='Save calendar event (.ics)';el('out').append(link);return}
 case 'lead':return fill(['Their turn • Choose the opening question.\nYour turn • Wait through the first silence.\nDebrief • Who answered first?','Their turn • Invite a second perspective.\nYour turn • Watch who joins in.\nDebrief • Who spoke for the first time?','Their turn • Close in their own words.\nYour turn • Finish on time.\nDebrief • What would they keep next week?'][+a]);
 case 'load':{let total=Number(a)*(Number(b)+Number(c)),diff=Number(d)-total;return fill(total+' minutes committed this week. '+(diff<0?'You’re over by '+(-diff)+' minutes. Review travel or frequency before adding a meeting.':diff+' minutes left. Keep some room for unexpected needs.'))}
 case 'end':return fill('Thank you for '+a+'. '+b+' '+c+'');
 case 'practice':return runTimer(600)
 }}
if(form){form.onsubmit=event=>{event.preventDefault();run()};form.oninput=()=>{if(!['pause','practice'].includes(kind))fill('')};listen('copyout',()=>{if(!el('out').textContent)run();copy(el('out').textContent,'saved')})}
