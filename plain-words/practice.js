'use strict';
function outcome(i,x,y,a,b){
 const clock=s=>+s.slice(0,2)*60+ +s.slice(3),fmt=n=>String(n).padStart(2,'0');
 switch(i){
 case 1:return (y?'I value our friendship.':'I’ve liked our conversations.')+' Would you like to go on a date with me for '+a.toLowerCase()+'? It’s fine to say no.'+(y?' I’ll respect your answer.':'');
 case 2:return ['I learned to make soup for six and still haven’t figured out soup for one.','I’m learning the chords to the song I keep humming after church.','I’m usually the last one folding chairs after a community meal.'][x]+' '+(y?['What recipe should I learn next?','Which song should I try next?','Where do you enjoy helping out?'][x]:'What was a small highlight of your week?')+'\n\nKeep only details that are true for you.';
 case 3:return [['What part of your week do you look forward to?','Who helped shape your faith?','What helps you slow down?'],['Has a small habit changed the way you pray? How did it start?','Tell me about someone who made faith feel welcoming. What did they do?','What did a genuinely restful Sunday look like for you growing up?']][y][x]+'\n\nShare your own answer too. One question is enough.';
 case 4:return 'I enjoyed talking about '+a.toLowerCase()+'. Would you like to '+[['check out the book fair Saturday afternoon','try the farmers’ market Saturday','hear the lunchtime concert this weekend'],['go to a reading on Thursday evening','try that new noodle place Thursday evening','catch a live set on Friday night']][y][x]+' with me?';
 case 5:return ['Thanks for spending time with me.','I’m sorry to change our plan. I need to cancel our date.','Thank you for the conversation.'][x]+' '+(y?'I need some time to decide what I want. Please don’t hold time open for me.':'I don’t want to pursue this further. I wish you well.');
 case 6:return [['I’m keeping that private. Still need a hand with the chairs?','Thanks for offering. I’m fine handling this without a go-between.','Hi. I’ll take the first shift if that works for you.'],['I’d like to keep personal matters out of this chat.','Thanks, no intervention needed. Please leave the details private.','Keep any reply about the group task. A simple acknowledgment of the rota is enough.']][y][x];
 case 7:if(x===1||x===2)return 'Don’t send another message. Respect the answer or the request for space.';if(y)return 'You’ve already followed up. Leave the phone alone and make your own plans.';return x===3?'Reply only with the requested detail. “Yes, I can still meet at six.”':'There is no obligation to send anything. If you need a planning cutoff, set one privately and move on when it arrives.';
 case 8:if(x===0)return 'Listen. “I’m here. Take your time.” Keep what you hear private.';if(x===2)return 'Ask first. “Would you like me to listen or would prayer help?” Wait for an answer.';return y?'Ask what they want prayer for. Keep it short and do not add physical contact without permission.':'Offer a quieter place first. “Would you like to step away from the group?” Keep the story between you.';
 case 9:return ['I understand this feels certain to you.','Other people can’t choose for me.','I respect your prayer. I still need to make my own choice.'][x]+' '+(y?'I need space. Please don’t press me for an answer.':'My answer is no. Please respect that.');
 case 10:if(y===2)return 'There is no agreement. Respect their answer and decide if this is what you want.';if(y===1)return 'Undecided. Don’t assume an agreement while the other person is thinking.';if(x)return 'Your side is still unspoken. Say what you want before assuming a shared decision.';return y===0?'You have two yeses. Compare what exclusivity means to each of you and when it starts.':'One side is clear. Ask what they would like, then give them time to answer.';
 case 11:{let m=(clock(b)-clock(a)+1440)%1440;return m?'Quiet time · '+Math.floor(m/60)+' h '+m%60+' min\n“I’m away from my phone from '+a+' to '+b+'. I’ll check messages when I’m back.”':'Those times match. Pick two different times for a quiet interval.'}
 case 12:return ['“Of course. Thanks for telling me.”','“That’s okay. We can stop.”','“Of course. I’ll give you space to leave.”'][x]+' '+(y?'Stop immediately. Give them room and don’t ask them to defend the decision.':'Respect the boundary in the plan. Agreeing to meet never commits someone to physical contact.');
 case 13:return ['Which parts of worship would you miss if your routine changed?','What commitment have you already made to the people you serve with?','How do your Sundays connect you to your family?'][x]+'\n\n'+(y?'Draw two separate Sundays. Where could you meet without either person giving something up?':'Name one practice you both want to try together. Ask before booking it.');
 case 14:return 'We’re expecting '+a+(+a===1?' guest. ':' guests. ')+['There’s usually a group photo. You can opt out.','Some people post photos. I’ll ask them to leave you out unless you agree.','We’re not planning to take photos.'][y]+' Would you like to join us? We can also meet another day.';
 case 15:return ['Tell them which friend saw the message.','Tell them which group received the message and how many people are in it.','Be honest that you don’t know who saw it. Find out without redistributing the text.'][x]+' '+['Ask the recipients to delete it.','Explain what you have requested and what remains uncertain.','Report only the confirmations you actually received.'][y]+' Ask permission before sharing anything else.';
 case 16:return (x?'I’m sorry, I need to cancel our date this week.':'I’m sorry for the late change. I can’t make it today.')+' '+['I’d still like to meet. Would Thursday at six work?','I’d like to see you again but I don’t have another time yet. Please don’t wait on me.','I don’t want to arrange another date. I wish you well.'][y]+(x?'':'\n\nLet them know promptly using a channel they can check safely.');
 case 17:{let t=clock(a)+Math.round(60*Number(b)),d=Math.floor(t/1440),m=t-1440*d;return 'Your time '+a+' → their time '+fmt(Math.floor(m/60))+':'+fmt(m%60)+(d>0?' the next day':d<0?' the previous day':' the same day')+'. '+(m<420||m>=1320?'Consider a shared prayer theme at separate times.':'Check whether this works for both of you.')+' Use the actual difference on the date of the call.'}
 case 18:return y?'If your decision is final, be clear. “I’ve decided to end our relationship. I wish you well.”':'I want to keep seeing you. I’m not ready to '+['plan a trip','meet family','post about us'][x]+'. Could we '+['choose something local this weekend','meet just the two of us this week','keep things private for now'][x]+'?';
 }
}

const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const base='https://funappsworld.github.io/pocket-field-tools/plain-words/',aff='https://influ.to/forged/';
const validCode=c=>c&&/^[A-Za-z0-9_-]{2,80}$/.test(c)&&!/^(yourcode|example|placeholder|undefined|null)$/i.test(c);
const aCode=new URLSearchParams(location.hash.slice(1)).get('partner'),via=new URLSearchParams(location.search).get('via');
function updateLinks(){
 if(validCode(aCode)){
  if($('#apple')){
    $('#apple').href=aff+aCode;$('#apple').rel='sponsored noopener noreferrer';$('#apple').textContent='Try Day 1 through InfluTo ↗';
    $('#badge').hidden=false;$('#badge').textContent='Affiliate link · The person who shared this page may earn a commission if you subscribe through their link. Creator code '+aCode+'.';
    $('.qr').hidden=true;
  }
  all('a[data-internal]').forEach(a=>a.hash='partner='+aCode)
 }
}
updateLinks();
async function copyText(value,area){
 const where=$(area);where.textContent='';
 try{await navigator.clipboard.writeText(value);where.textContent='Copied.'}catch{
 const t=document.createElement('textarea');t.value=value;t.readOnly=true;t.setAttribute('aria-label','Select and copy');where.textContent='Select and copy the text below.';where.append(t);t.select();}
}
if($('#case')){
 const frm=$('#case'),num=Number(frm.dataset.n);
 frm.addEventListener('submit',e=>{
  e.preventDefault();const u=$('#a'),v=$('#b');const text=outcome(num,u.selectedIndex,v.selectedIndex,u.value.trim(),v.value.trim());
  $('#reply').textContent=text;$('#generated').hidden=false;$('#notice').textContent='';$('#reply').focus({preventScroll:true});
 });
 frm.addEventListener('input',()=>{$('#generated').hidden=true;$('#notice').textContent=''});
 $('#copy').onclick=()=>copyText($('#reply').textContent,'#notice');
 const pick=all('.pick');for(const button of pick)button.onclick=()=>{
  for(const p of pick)p.setAttribute('aria-pressed',String(p===button));
  $('#reaction').textContent=button.dataset.kind==='clear'?'A clearer starting point':'Take another look';
  $('#response').open=true;
 };
 $('#send').onclick=async()=>{
  let url=$('link[rel="canonical"]').href+'?via=friend', title=$('h1').textContent;
  if(navigator.share)try{await navigator.share({title,url});return}catch(e){if(e.name==='AbortError')return}
  copyText(url,'#status');
 }
}
if($('#directory')){
 const choices=all('.card');$('#jump').onchange=()=>{
 const chosen=$('#jump').value;let n=0;choices.forEach(c=>{c.hidden=chosen!=='all'&&c.dataset.cat!==chosen;if(!c.hidden)n++});$('#match').textContent=n+' conversations'};
 $('#random').onclick=()=>{const list=choices.filter(c=>!c.hidden);location.href=list[Math.floor(Math.random()*list.length)].href}
}
if($('#hosts')){
 const preview=$('#preview'),codeField=$('#link'),select=$('#format'),pitches=all('.pitch');
 const idx=location.hash.match(/^#idea-(\d+)$/);if(idx&&Number(idx[1])>=1&&Number(idx[1])<=18)select.selectedIndex=Number(idx[1])-1;
 function compose(){
  const row=pitches[select.selectedIndex],link=codeField.value.trim(),c=link.match(/^https:\/\/influ\.to\/forged\/([\w-]{2,80})\/?$/)?.[1],partner=validCode(c);
  const url=base+row.dataset.slug+'.html'+(partner?'#partner='+c:'?via=host');
  $('#status').textContent='';$('#hostview').textContent=row.querySelector('p').textContent;
  $('#launch').href=url;$('#launch').textContent=partner?'Preview disclosed referral ↗':'Preview free exercise ↗';
  $('#warn').hidden=!link||!!partner;$('#copyPitch').disabled=!!link&&!partner;
  if(link&&!partner){preview.value='';return}
  const disclosure='I may earn a commission if you subscribe to FORGED through my link.';
  preview.value=(partner?disclosure+'\n\n':'')+row.dataset.hook+'\n\n'+row.dataset.scene+'\n\n'+row.dataset.ask+'\nTry the free exercise → '+url+'\n\n'+(partner?disclosure+'\n':'')+'FORGED is a separate Bible plan for men on iPhone and iPad. Day 1 is free with Joshua 1:9. Days 2–90 require Premium.'+(partner?'\n'+aff+c:'');
 }
 select.onchange=compose;codeField.oninput=compose;compose();
 $('#copyPitch').onclick=()=>{if(preview.value)copyText(preview.value,'#status')};
 pitches.forEach((p,n)=>{p.querySelector('button').onclick=()=>{select.selectedIndex=n;compose();$('#hosts').scrollIntoView();select.focus({preventScroll:true})}});
}
