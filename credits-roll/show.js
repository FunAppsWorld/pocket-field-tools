'use strict';
const one=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s));
const canon=one('link[rel=canonical]').href,qs=new URLSearchParams(location.search);
const src=qs.get('src')||'', via=new URLSearchParams(location.hash.slice(1)).get('via')||'';
const isCode=s=>/^[a-zA-Z0-9_-]{2,64}$/.test(s)&&!/^(yourcode|example|placeholder|demo|test|code|your-code|none|null)$/i.test(s);
const validSource=/^(card|print|feed|social|friend|show|class|pin|site|group|m(0[1-9]|1[0-8]))$/.test(src);
const ref=isCode(via)?via:'';
const app=one('#app');
if(app&&validSource){const u=new URL(app.href);u.searchParams.set('ct','fgCredits_'+src);app.href=u.href}
const ad=one('#sponsor');
if(ad&&ref){
 ad.hidden=false;
 one('#code').textContent=ref;
 one('#partner').href='https://influ.to/forged/'+ref;
 if(app){app.href=one('#partner').href;app.textContent='Open FORGED via creator ↗';one('.qr').hidden=true;one('#paid').hidden=false}
}
const route=url=>{
 const dest=new URL(url,canon);
 if(validSource)dest.searchParams.set('src',src);
 if(ref)dest.hash='via='+ref;
 return dest.href;
};
many('a[data-guide]').forEach(a=>a.href=route(a.href));
function filter(){
 const needle=one('#query').value.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
 const kind=one('#topic').value;
 let count=0;
 for (const a of many('.tile')){
  a.hidden=(kind!=='All'&&kind!==a.dataset.topic)||!a.textContent.toLowerCase().replace(/[^a-z0-9]/g,'').includes(needle);
  count+=Number(!a.hidden)
 }
 one('#matches').textContent=count?count+' of 18 guides':'No match. Try a shorter title or choose All.';
}
if(one('#query')){
 one('#query').oninput=filter;one('#topic').onchange=filter;
 one('#choose').onclick=()=>{const links=many('.tile').filter(a=>!a.hidden);if(links.length)location.assign(links[Math.floor(Math.random()*links.length)].href);else one('#query').focus()};
 filter();
}
async function copyContent(txt,status,share=false){
 try{
  if(share&&navigator.share){await navigator.share({text:txt});status.textContent='Share panel closed.';return}
  await navigator.clipboard.writeText(txt);status.textContent='Copied.';
 }catch(e){
  if(e.name==='AbortError')return;
  status.textContent='Select and copy the text below.';
  const out=document.createElement('textarea');out.value=txt;out.readOnly=true;out.rows=5;out.setAttribute('aria-label','Text to copy');status.append(out);out.select()
 }
}
if(one('#choices')){
 const choices=many('#choices button'),out=one('#out'),step=one('#step'),board=one('#choices'),again=one('#again'),pass=one('#pass'),solo=one('#solo');
 const follow=many('.follow').map(t=>t.textContent);
 let picks=[];
 function choose(k,single=false){
  if(k!==null)picks.push(k);
  if(!single&&picks.length===1){
   step.textContent='Vote saved. Pass the phone.';board.hidden=solo.hidden=true;pass.hidden=again.hidden=false;pass.focus();return
  }
  board.hidden=solo.hidden=pass.hidden=true;again.hidden=false;out.hidden=false;out.replaceChildren();
  step.textContent=single?'Your follow-up':picks[0]===picks[1]?'Same pick. Different reasons?':'Split vote. Let each other go first.';
  for (const v of new Set(picks)){
   const t=document.createElement('strong');t.textContent=choices[v].innerText;
   const p=document.createElement('p');p.textContent=follow[v];out.append(t,p)
  }
  if(picks.length===2&&picks[0]===picks[1]){const p=document.createElement('p');p.textContent='Now argue for the other choice. '+follow[1-picks[0]];out.append(p)}
  step.focus();
 }
 choices.forEach((b,i)=>b.onclick=()=>choose(i));
 pass.onclick=()=>{step.textContent='Second viewer • choose your answer';pass.hidden=true;board.hidden=false;choices[0].focus()};
 solo.onclick=()=>{step.textContent='Solo • choose your answer';solo.hidden=true;choices.forEach((b,i)=>b.onclick=()=>choose(i,true))};
 again.onclick=()=>{picks=[];step.textContent='First viewer • choose your answer';board.hidden=solo.hidden=false;pass.hidden=out.hidden=again.hidden=true;out.replaceChildren();choices.forEach((b,i)=>b.onclick=()=>choose(i));choices[0].focus()};
 one('#share').onclick=()=>copyContent(one('h1').textContent+' Try this after '+one('#film').textContent+' — '+canon+'?src=friend',one('#copied'),true);
 one('#tomorrow').onclick=()=>{
  const now=new Date(),next=new Date(now);next.setDate(now.getDate()+1);
  const day=next.getFullYear()+String(next.getMonth()+1).padStart(2,'0')+String(next.getDate()).padStart(2,'0');
  const stamp=now.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const escape=s=>s.replace(/([,;\\])/g,'\\$1');
  function fold(s){let line='',all='';for(const ch of s){if(new TextEncoder().encode(line+ch).length>73){all+=line+'\r\n ';line=' '}line+=ch}return all+line.trimStart()}
  const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Credits Roll//EN','BEGIN:VEVENT','UID:'+day+'-'+one('main').dataset.slug+'@funappsworld.github.io','DTSTAMP:'+stamp,'DTSTART:'+day+'T090000','DTEND:'+day+'T091000','SUMMARY:Credits Roll — '+escape(one('#film').textContent),'DESCRIPTION:'+escape(one('#action').textContent)+'\\n'+escape(one('#verse').textContent),'URL:'+canon+'?src=group','END:VEVENT','END:VCALENDAR',''].map(fold).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar;charset=utf-8'}));a.download='credits-'+day+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
 }
}
if(one('#issued')){
 const input=one('#issued');
 function fill(){
 const raw=input.value.trim(),m=raw.match(/^https:\/\/influ\.to\/forged\/([a-zA-Z0-9_-]{2,64})\/?$/i),valid=m&&isCode(m[1]);
 one('#status').textContent=valid?'Format accepted. Verify the code with InfluTo before sharing.':raw?'Enter the exact InfluTo link issued for FORGED.':'An issued link unlocks the disclosed affiliate copy. You can share a free guide without one.';
 many('.kit').forEach(box=>{
  const base=box.querySelector('a').href, area=box.querySelector('textarea'),copy=box.querySelector('button'),msg=box.querySelector('[role=status]');
  const invite=box.querySelector('blockquote').textContent+'\n\n'+box.dataset.name+' • Free Bible discussion\n'+base+'?src=show';
  copy.disabled=Boolean(raw&&!valid);copy.textContent=valid?'Copy disclosed invitation':'Copy free invitation';
  area.value=valid?'Ad • I may earn a commission if you subscribe through my FORGED link or code.\n\n'+invite+'#via='+m[1]+'\n\nFORGED is a free three-minute daily devotional for men on iPhone and iPad. Optional extended journey: Day 1 free; Days 2–90 Premium. Use my link or enter '+m[1]+' before your first purchase.\nhttps://influ.to/forged/'+m[1]:raw?'':invite;
  msg.textContent='';copy.onclick=()=>copyContent(area.value,msg);
 })
 }
 input.oninput=fill;fill()
}
