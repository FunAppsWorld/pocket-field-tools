'use strict';
(()=>{
const $=s=>document.getElementById(s), n=Number(document.body.dataset.id), root='https://funappsworld.github.io/pocket-field-tools/next-interview/', base='https://influ.to/forged/', q=new URLSearchParams(location.search), tag=/^#via=([A-Za-z0-9_-]{2,80})$/.exec(location.hash)?.[1], sponsor='I may earn a commission if you subscribe to FORGED through my link.';
function copy(button,get){
 if(!button)return;
 const label=button.textContent;
 button.onclick=async()=>{const s=get();try{await navigator.clipboard.writeText(s);button.textContent='Copied ✓';setTimeout(()=>button.textContent=label,1700)}catch{window.prompt('Copy this text',s)}}
}
if($('partners')){
 const f=$('link'),p=$('choice'),out=$('copytext');
 const redraw=()=>{
  let opt=p.selectedOptions[0],v=f.value.trim(),key=/^https:\/\/influ\.to\/forged\/([a-zA-Z0-9_-]{2,80})\/?$/.exec(v)?.[1],bad=v&&!key;
  let href=root+p.value+(key?'#via='+key:'');
  $('warning').textContent=bad?'Use only the complete FORGED link issued by InfluTo, without extra parameters.':'';
  $('tactic').textContent=opt.dataset.activity;
  $('format').textContent=opt.dataset.channel;
  out.value=bad?'':(key?sponsor+'\n\n':'')+opt.dataset.share+'\n\n'+href+'\n\nThis free exercise is from Honest Little Apps, maker of FORGED. The optional Bible app for men includes Day 1 free on iPhone and iPad. Days 2–90 require Premium.';
  $('copy').disabled=!!bad;$('demo').href=href;$('demo').hidden=!!bad;
 };
 p.onchange=redraw;f.oninput=redraw;redraw();copy($('copy'),()=>out.value);
 document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{p.value=b.dataset.pick;redraw();p.focus();$('partners').scrollIntoView({block:'start'})});return;
}
let here=new URL(document.querySelector('link[rel=canonical]').href), source=q.get('via'), campaign=['reader','host','card','desk'].includes(source)?'fgInterviewHost':'fgInterview';
let share=here.href+'?via=reader'+(tag?'#via='+tag:'');
if(tag||campaign==='fgInterviewHost'){
 document.querySelectorAll('a.keep').forEach(a=>{let u=new URL(a.href);if(u.origin===here.origin&&u.pathname.startsWith(here.pathname.split('next-interview/')[0]+'next-interview/')){if(tag)u.hash='via='+tag;else u.search='?via=reader';a.href=u.href}});
}
if(tag){$('store').href=base+tag;$('store').rel='sponsored noopener noreferrer';$('store').textContent='Try Day 1 through InfluTo ↗';$('disclosure').hidden=false;$('qr').hidden=true;$('card').hidden=true;}
else if(source){let l=new URL($('store').href);l.searchParams.set('ct',campaign);$('store').href=l.href;}
const lines=()=>(tag?sponsor+'\n':'')+$('share').dataset.line+'\n'+share;
copy($('share'),lines);
if(n===0){document.querySelectorAll('button[data-topic]').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('button[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));document.querySelectorAll('a[data-group]').forEach(a=>a.hidden=!!btn.dataset.topic&&btn.dataset.topic!==a.dataset.group)});return}
const form=$('form'),fields=$('fields'),result=$('result'),main=$('go');
let c=0,timer;
const v=i=>$('f'+i).value.trim(), yes=i=>$('f'+i).checked;
function field(label,type,values,def){
 const id='f'+c++,box=document.createElement('label'),el=document.createElement(type==='select'?type:type==='area'?'textarea':'input');
 el.id=id;box.textContent=label;el.autocomplete='off';
 if(type==='select')values.forEach((x,i)=>el.add(new Option(x,i)));
 else if(type==='area'){el.rows=4;el.maxLength=900;el.value=values||''}
 else{el.type=type;if(type==='number'){el.min=0;el.max=100000000;el.value=values;el.required=true;}
 else if(type==='checkbox'){box.className='check'}
 else if(type==='date'){el.value=values;el.required=true;el.max='2099-12-01'}
 else{el.maxLength=190;el.placeholder=values||''}}
 if(def!=null)el.value=def;
 box.appendChild(el);fields.appendChild(box);
}
const choose=(label,arr,d=0)=>field(label,'select',arr,d), phrase=(label,s)=>field(label,'text',s), blanks=(a)=>a.forEach(s=>field(s,'checkbox'));
const sample=$('sample').textContent.trim(), fmt=d=>d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}), local=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const pick=(i,...items)=>items[+v(i)], join=a=>a.filter(Boolean).join(', '), num=x=>new Intl.NumberFormat('en',{maximumFractionDigits:2}).format(x);
function run(secs, cue){
 clearInterval(timer);$('stop').hidden=false;main.textContent='Restart';
 let end=Date.now()+1000*secs;
 function tick(){let r=Math.max(0,Math.ceil((end-Date.now())/1000));$('clock').textContent=Math.floor(r/60)+':'+String(r%60).padStart(2,'0');let s=cue(secs-r);if(result.textContent!==s)result.textContent=s;if(!r){clearInterval(timer);$('stop').hidden=true;main.textContent='Try again'}}
 timer=setInterval(tick,250);tick();return result.textContent
}
$('stop').onclick=()=>{clearInterval(timer);$('clock').textContent='';$('stop').hidden=true;result.textContent='Stopped. Start again whenever you’re ready.';main.textContent='Start again'};
let calculate=()=>'',action='Try it';
switch(n){
 case 1:
  choose('Time before the call',['Two minutes','Thirty seconds','Ten seconds']);
  action='Begin the quiet reset';calculate=()=>{let t=pick(0,120,30,10);return run(t,x=>x===t?'Ready. Let the interviewer finish the first question.':x<t/3?(t===10?'God, help me listen.':$('prayer').textContent):x<2*t/3?'Picture one thing you fixed. Who saw the difference?':'Settle your feet. Put your notes down. Let the question come first.')};break;
 case 2:
  field('Introduction to practise','area',sample);choose('Practice pace',['110 words per minute','135 words per minute','155 words per minute'],1);
  action='Time a 45-second answer';calculate=()=>{let w=v(0).split(/\s+/).filter(Boolean).length,est=Math.round(60*w/pick(1,110,135,155));if(!w)return 'Enter a few words to practise.';return run(45,x=>w+' words · about '+est+' seconds at that pace.\n'+(x===45?'Time. '+(est>45?'Cut one extra detail before the next try.':'Could a listener name your example?'):x<10?'Name the problem you solve.':x<33?'Give your example.':'Connect it to the new role.'))};break;
 case 3:
  phrase('Where did you help?','a weekend food drive');phrase('What did you personally do?','checked the missing addresses');phrase('What could someone verify?','four drivers had complete routes');
  action='Assemble my example';calculate=()=> 'I helped with '+(v(0)||'a weekend food drive')+'. I '+(v(1)||'checked the missing addresses')+'. By the end, '+(v(2)||'four drivers had complete routes')+'.'+([0,1,2].some(i=>!v(i))?'\nBlank fields use sample details. Replace them before using the story.':'');break;
 case 4:
  choose('The detail you want to give',['Keep the reason private','A caregiving break','Study or training','A longer search after a job ended']);choose('Where to go next',['Confirm the hours','Ask to clarify the schedule','Offer a recent work example']);
  action='Rehearse a short answer';calculate=()=>pick(0,'I took time away from paid work for personal reasons.','I took time away for caregiving.','I spent that period in training.','My last role ended and the search has taken longer than I expected.')+' '+pick(1,'I can now cover the hours in the posting.','Could we go over the shift pattern so I can confirm my availability?','Could I share a recent example of the skill you mentioned?');break;
 case 5:
  choose('Past responsibility',['Balancing staff coverage','Teaching new volunteers','Tracking stock errors','Calming frustrated customers']);choose('New responsibility',['Dispatch','Onboarding','Quality checks','Client service']);
  action='Find the connection';calculate=()=>pick(0,'I matched a changing workload to the people on hand.','I broke unfamiliar tasks into steps and checked understanding.','I traced a discrepancy back to the first incorrect entry.','I listened for the point where an expectation was missed.')+'\n'+['For dispatch, give a specific example of ', 'For onboarding, describe ', 'For quality checks, walk through ', 'For client service, explain '][v(1)]+[
 ['reprioritizing a short shift.','explaining a route change.','tracking down a missing delivery.','keeping someone informed about a delay.'],
 ['pairing a new hire with an available trainer.','checking a learner’s first solo attempt.','teaching a check that caught repeated errors.','making a nervous newcomer comfortable asking questions.'],
 ['keeping a final check in a busy shift.','demonstrating the standard to a beginner.','reproducing an error and confirming the fix.','turning a complaint into something testable.'],
 ['setting a realistic wait time.','explaining the next step to a customer.','correcting a wrong item on an order.','following up after a hard conversation.']][v(1)][v(0)];break;
 case 6:
  choose('Your connection',['Worked together','Met once','A mutual friend knows them']);choose('What you need',['Team insight','An introduction','A referral']);
  action='Build a low-pressure request';calculate=()=>pick(0,'You’ve seen my work firsthand.','We met briefly, and I’m looking into a role on your team.','I’m interested in the team you mentioned.')+' '+(v(1)==='2'&&v(0)!=='0'?'A referral might be premature. Would you be open to a short conversation about the role?':pick(1,'Could you tell me what a new person usually works on first?','Would you be willing to introduce me to someone who knows the role?','Would you feel comfortable referring me based on our work together?'))+' No worries if that’s difficult.';break;
 case 7:
  field('Starting count','number',50);field('Ending count','number',35);choose('Who did the work?',['A team','I did it alone']);action='Check the claim';
  calculate=()=>{let a=+v(0),b=+v(1),d=b-a,r=Math.abs(d);return (d===0?'No change in the count.':num(r)+(d<0?' fewer':' more')+' units. '+(a?((100*r/a<.01?'Under 0.01':num(100*r/a))+'% '+(d<0?'decrease.':'increase.')):'No percentage change can be calculated from zero.'))+'\n'+pick(2,'Our team saw the count','I saw the count')+(d===0?' stay at '+num(a):' move from '+num(a)+' to '+num(b))+'. '+pick(2,'My part was …','The change I made was …')};break;
 case 8:
  blanks(['They agreed to be a reference','They have the role description','They know the likely timing','They confirmed how to reach them']);action='Find the next step';
  calculate=()=>['Would you be comfortable serving as a reference? Please feel free to decline.','Thanks for agreeing. Can I send the posting and remind you which project led me to ask?','I’ve asked about the timeline. Can I let you know as soon as I hear?','What contact details would you like me to use?','Ready. Send a brief thank-you now and an update when the process ends.'][[0,1,2,3,4].find(i=>i===4||!yes(i))];break;
 case 9:
  choose('If the call fails',['The host provided a dial-in','I can reply to the invitation','No backup yet']);blanks(['Invitation available outside the call','Sound tested in the meeting app','Notifications silenced']);
  action='Check my backup plan';calculate=()=>pick(0,'Keep the dial-in at hand. “I lost the audio and will use the number in your invitation.”','Have the reply window ready. “The sound dropped. Could we reconnect here or arrange another way to speak?”','Before joining, ask the organizer which contact method to use if the meeting cuts out.')+'\n'+([1,2,3].every(yes)?'Setup checked.':'Still to do — '+join([!yes(1)&&'save the invitation',!yes(2)&&'test sound',!yes(3)&&'silence alerts'])+'.');break;
 case 10:
  choose('What actually happened?',['Contract finished','Position eliminated','I resigned for different work','I was dismissed after a mistake']);choose('Question depth',['Short answer','They ask for detail']);action='Rehearse the reply';
  calculate=()=>pick(0,'My contract finished as planned.','My position was eliminated.','I left to focus on a different kind of work.','I was dismissed after a mistake I made.')+' '+(v(1)==='0'?pick(0,'I’m now looking for a longer-term role.','I’d like to bring the parts I did best to a new team.','This role would let me do more of that work.','I’d like to explain the change I’ve made since then.'):pick(0,'I can show you the last piece I delivered before handover.','I can tell you what I was responsible for before the change.','One project helped me see what I wanted to do next.','Here is what I missed, what I changed and how I now check my work.'));break;
 case 11:
  ['Situation','Team task','My action','Shared result'].forEach((x,i)=>{phrase(x,sample.split('. ')[i]);$('f'+i).value=sample.split('. ')[i]});
  action='Review my example';calculate=()=>{let a=[0,1,2,3].map(i=>v(i).replace(/[.]+$/,''));return a.filter(Boolean).join('. ')+'.\n'+(a.some(x=>!x)?'One part is missing.':!/\bI\b/i.test(a[2])?'Which decision was yours? Try “I” and a specific verb.':!/\b(we|team|together|our)\b/i.test(a[3])?'Who helped create the result?':'The answer names an individual action and a shared result. Can you back up both?')};break;
 case 12:
  choose('Which answer could you test?',['I care too much.','I now ask for a brief outline review before drafting. Last week that caught a missing section.','I have trouble asking for help, but I’m improving.']);action='Reveal the reasoning';calculate=()=>pick(0,'This sounds like praise in disguise. What did caring too much actually cost, and what changed?','Strongest evidence. Someone could have seen the outline, the timing and the change. Add the original difficulty so the improvement makes sense.','This names a real problem. Give one recent example of asking for help earlier than usual.');break;
 case 13:{
  let slots=['Saturday morning','Saturday afternoon','Saturday evening','Sunday morning','Sunday afternoon','Sunday evening'];blanks(slots);action='Write my availability';
  calculate=()=>{let a=slots.filter((s,i)=>yes(i));return (a.length?'I can regularly cover these blocks — '+a.join(', ')+'. Could you confirm the exact hours and how often I’d be scheduled?':'I can’t commit to a regular weekend block yet. Could you share a typical month of shifts?')};break;}
 case 14:
  choose('What is still unclear?',['First month','Busy periods','Feedback','Training']);choose('Who is answering?',['Manager','Future teammate']);action='Pick my two questions';
  calculate=()=>pick(0,'1. What did the last new person finish in their first month?','1. When two deadlines collided last week, what moved?','1. Can you walk me through a recent change prompted by feedback?','1. What task did the last new hire need the most support to learn?')+'\n2. '+(v(1)==='0'?pick(0,'How do you decide whether a new person is on track?','Who makes that priority call if you are away?','When would I first hear how I was doing?','How do you protect time for training when work piles up?'):pick(0,'What did you wish someone had explained on day one?','How did you find out the order had changed?','Who do you ask for a quick second opinion?','Who showed you how to do it on a busy day?'));break;
 case 15:{
  let a=['the training role','the first solo shift','helping new staff prepare for that moment'];['Thank you for discussing…','Your example about…','I’d enjoy…'].forEach((s,i)=>phrase(s,a[i]));action='Draft three lines';
  calculate=()=> 'Thank you for discussing '+(v(0)||a[0])+' today.\nYour example about '+(v(1)||a[1])+' stayed with me.\nI’d enjoy '+(v(2)||a[2])+'.'+([0,1,2].some(i=>!v(i))?'\n\nThis preview includes sample wording in the blank fields.':'');break;}
 case 16:
  field('Last date they mentioned','date',local(new Date()));choose('Weekdays to allow after that date',['One','Two','Three','Five']);action='Find a day to check back';
  calculate=()=>{let d=new Date(v(0)+'T12:00:00'),k=pick(1,1,2,3,5);while(k){d.setDate(d.getDate()+1);if(d.getDay()!==0&&d.getDay()!==6)k--}return fmt(d)+'\n'+(local(d)<local(new Date())?'That date has passed. Review any newer messages before following up.':'Consider a single short note then if you have heard nothing. No reminder has been scheduled.')};break;
 case 17:
  choose('Who are you?',['I got the news','I’m the friend']);choose('What might help?',['Company','A practical task','Space']);action='Try a message';calculate=()=>v(0)==='0'?pick(1,sample,'I didn’t get the job. Would you have ten minutes tomorrow to practise one question with me?','I heard back and didn’t get it. I need a quiet evening. Could we catch up this weekend?'):pick(1,'I’m sorry. I know you wanted this. Want to go for a walk tonight? I can just listen.','I’m sorry about the news. Would it help if I read over one answer with you tomorrow?','I’m thinking of you. No need to reply. Would it be okay if I checked in this weekend?');break;
 case 18:{
  let metrics=['Time outside work','Learning opportunities','Schedule predictability'];choose('What matters most?',metrics);
  metrics.forEach((x,i)=>['A','B'].forEach((b,j)=>choose('Offer '+b+' · '+x,['Unknown','1 · Poor fit','2 · Fair fit','3 · Good fit','4 · Strong fit','5 · Excellent fit'],[[5,3],[2,5],[3,3]][i][j])));
  action='Compare my week';calculate=()=>{let a=0,b=0;for(let i=0;i<3;i++){let x=+v(i*2+1),y=+v(i*2+2),w=+v(0)===i?2:1;if(!x||!y)return 'Ask about '+metrics[i].toLowerCase()+' for offer '+(!x?'A':'B')+' before comparing. An unknown is not a zero.';a+=w*x;b+=w*y}return 'A   '+a+'/20     ·     B   '+b+'/20\n'+(a===b?'A tie. What factor is missing from the worksheet?':Math.abs(a-b)<=2?'Close enough that a small change in a rating could tie or reverse the result.':'Offer '+(a>b?'A':'B')+' scores higher on the priorities you entered.')+' Check the assumptions with someone who knows the weekly routine.'};break;}
}
main.textContent=action;form.hidden=false;
form.onsubmit=e=>{e.preventDefault();result.textContent=calculate();$('output').hidden=false;result.focus({preventScroll:true});$('output').scrollIntoView({block:'nearest'})};
form.oninput=()=>{clearInterval(timer);$('clock').textContent='';$('stop').hidden=true;$('output').hidden=true;main.textContent=action};
copy($('copy'),()=>result.textContent);
})();
