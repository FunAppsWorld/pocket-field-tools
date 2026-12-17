'use strict';
const byId=id=>document.getElementById(id), one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const via=new URLSearchParams(location.search).get('via'), campaign=({game:'fgFourStudy',pin:'fgLetterPin',feed:'fgLetterFeed',card:'fgLetterCard',editor:'fgLetterPress',friend:'fgLetterFriend',book:'fgLetterBook'})[via];
if(typeof campaign==='string'){
 all('a[data-app]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('ct',campaign);a.href=u.href});
 all('a[data-inside]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('via',via);a.href=u.href});
}
const copy=async(text,status)=>{
 try{await navigator.clipboard.writeText(text);status.textContent='Copied. Review it before sharing.'}
 catch(e){const t=document.createElement('textarea');t.value=text;t.readOnly=true;status.replaceChildren('Select and copy this text.',t);t.focus();t.select()}
};
if(byId('quiz')){
 const rounds=all('.round'), start=byId('quiz'), result=byId('results'), pass=byId('passage'), score=byId('score');
 let got=0,missed=[],current=0;
 function begin(){
  got=0;current=0;missed=[];result.hidden=true;start.hidden=false;
  rounds.forEach((r,i)=>{r.hidden=i!==0;r.querySelector('.feedback').hidden=true;r.querySelector('.next').hidden=true;r.querySelectorAll('.answers button').forEach(b=>{b.disabled=false;b.classList.remove('right','miss')})}); 
 }
 rounds.forEach((r,i)=>{
  const options=[...r.querySelectorAll('.answers button')],correct=r.querySelector('[data-ok]'),feedback=r.querySelector('.feedback'),next=r.querySelector('.next');
  for(const b of options)b.onclick=()=>{
    if(current!==i||b.disabled)return;
    options.forEach(x=>x.disabled=true);correct.classList.add('right');
    if(b===correct)got++;
    else{b.classList.add('miss');missed.push(r.dataset.v)}
    r.querySelector('.answer').textContent=(b===correct?'Correct. ':'Look again. ')+correct.querySelector('span').textContent+' · v. '+r.dataset.v;
    feedback.hidden=false;next.hidden=false;feedback.focus();
  };
  next.onclick=()=>{
    current++;r.hidden=true;
    if(current===3){
     score.textContent=got+' / 3 · '+(got===3?'All three found.':'Check '+[...new Set(missed)].map(v=>'v. '+v).join(' and ')+'.');
     start.hidden=true;result.hidden=false;score.focus();result.scrollIntoView({block:'start'});
    }else{rounds[current].hidden=false;rounds[current].querySelector('h2').focus();start.scrollIntoView({block:'start'})}
  }
 });
 begin();
 byId('reset').onclick=()=>{begin();start.scrollIntoView();rounds[0].querySelector('h2').focus()};
 const invitation=()=>one('h1').textContent+' Can you find all three answers in '+start.dataset.ref+'? '+one('link[rel=canonical]').href+'?via=friend';
 byId('invite').onclick=()=>copy(invitation(),byId('share-status'));
 if(navigator.share){byId('share').hidden=false;byId('share').onclick=async()=>{try{await navigator.share({text:invitation()})}catch(e){if(e.name!=='AbortError')byId('invite').click()}}}
 byId('copy-note').onclick=()=>copy(byId('note').value,byId('note-status'));
 byId('read-again').onclick=()=>{pass.open=true;pass.scrollIntoView();pass.querySelector('summary').focus()};
}
if(byId('filter')){
 const q=byId('filter'),tiles=all('.tile');
 q.oninput=()=>{let count=0;for(const a of tiles){a.hidden=!a.textContent.toLowerCase().includes(q.value.toLowerCase().trim());if(!a.hidden)count++}byId('count').textContent=count?count+' of 18 letters':'No matches. Try “help”, “John” or “work”.'};
 byId('clear').onclick=()=>{q.value='';q.oninput();q.focus()};
}
if(byId('finder')){
 const field=byId('finder'),list=all('.format');
 field.onchange=()=>{list.forEach((e,i)=>e.hidden=i!==field.selectedIndex);byId('promo').value='';byId('affstatus').textContent=''};
 const init=location.hash.slice(1);if(list.some(a=>a.id===init))field.selectedIndex=list.findIndex(a=>a.id===init);field.onchange();
 const ref=byId('ref'),code=byId('code'),promo=byId('promo'),msg=byId('affstatus');
 for(const input of [ref,code])input.oninput=()=>{promo.value='';msg.textContent='';input.setCustomValidity('')};
 byId('partner').onsubmit=e=>{
  e.preventDefault();const c=code.value.trim(),r=ref.value.trim();let u;
  try{u=new URL(r)}catch(_){}
  if(!c&&!r){msg.textContent='Enter your approved public code or your InfluTo referral URL.';code.focus();return}
  if(r&&(!u||u.protocol!=='https:'||!['influ.to','www.influ.to'].includes(u.hostname)||u.username||u.password||u.port||u.pathname==='/'||/^\/(join|sign|login|dashboard|auth)/i.test(u.pathname)||u.pathname.toLowerCase().includes('yourcode'))){msg.textContent='Use the public HTTPS referral link from your InfluTo account, or leave it empty and use just your creator code.';ref.focus();return}
  if(c&&!/^[a-z0-9_-]{2,40}$/i.test(c)){msg.textContent='Check your code or use just the public referral link.';code.focus();return}
  const el=list[field.selectedIndex];
  promo.value='Ad · I may earn a commission if you subscribe through my FORGED '+(c&&r?'link or code':c?'code':'link')+'.\n\n'+el.querySelector('blockquote').textContent+'\n'+el.querySelector('a').href+'\n\nFor men who want a daily reading, try Joshua 1:9 with one practical challenge and time to pray. FORGED on iPhone and iPad includes Day 1 and Bible Basics free. Days 2–90 require Premium. '+(c?'Enter my code '+c+' before your first purchase. ':'')+(r?u.href:'https://apps.apple.com/app/id6794772046');
  msg.textContent='Check your link and code in InfluTo. This page cannot verify ownership or eligibility.';promo.focus();promo.select();
 };
 byId('copy-ad').onclick=()=>{if(promo.value)copy(promo.value,msg);else msg.textContent='Create your caption first.'};
}