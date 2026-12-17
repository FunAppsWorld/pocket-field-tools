(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const param=new URLSearchParams(location.search),via=param.get('via');
const tags=new Map([['feed','Feed'],['card','Card'],['print','Card'],['member','Peer'],['editor','Press'],['club','Club'],['directory','List'],['host','Host'],['social','Social'],['blog','Blog'],['game','Game'],['weekly','Weekly']]);
const tag=tags.get(via);
if(tag)for(const a of all('a[data-store]')){let u=new URL(a.href);u.searchParams.set('ct','fgSets'+tag);a.href=u.href}
if(tag)for(const a of all('[data-keep]')){let u=new URL(a.href);u.searchParams.set('via',via);a.href=u.href}
const report=(el,msg)=>{el.textContent=msg};
const copy=async(text,status)=>{try{await navigator.clipboard.writeText(text);report(status,'Copied.')}catch{report(status,'Select and copy the text below.');const field=document.createElement('textarea');field.value=text;field.setAttribute('aria-label','Copy text');field.style.width='100%';status.append(field);field.select()}};
if($('.answers')){
 const answers=all('.answers button'), feedback=$('#feedback'),slot=$('.slot'),ans=answers.find(a=>a.dataset.hit==='1');
 for(const b of answers)b.addEventListener('click',()=>{
  if(b===ans){b.dataset.good='';slot.textContent=b.textContent;slot.classList.remove('slot');slot.removeAttribute('aria-label');answers.forEach(a=>a.disabled=true);report(feedback,'Yes. '+$('#feedback').dataset.action);$('#jump').hidden=false}
  else{b.disabled=true;b.dataset.bad='';report(feedback,'Try the other words. Say the line aloud.')}
 });
 const select=$('#length'),btn=$('#start'),bar=$('.meter i'),display=$('#clock');
 let left=60000,until=0,running=false,id;
 function paint(){let s=Math.ceil(left/1000);display.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');bar.style.width=100*left/(Number(select.value)*1000)+'%'}
 function stop(){clearInterval(id);running=false;select.disabled=false}
 function reset(){stop();left=Number(select.value)*1000;btn.textContent='Start';paint();$('#end').textContent=''}
 function tick(){left=Math.max(0,until-Date.now());paint();if(left===0){stop();btn.textContent='Again';$('#end').textContent='Time is up. Finish in your own time.'}}
 btn.addEventListener('click',()=>{if(running){tick();stop();if(left>0){btn.textContent='Resume';select.disabled=true}return}
 if(left<=0)reset();until=Date.now()+left;running=true;select.disabled=true;btn.textContent='Pause';id=setInterval(tick,180);tick()});
 select.addEventListener('change',reset);$('#reset').addEventListener('click',reset);document.addEventListener('visibilitychange',()=>{if(running)tick()});reset()
}
const share=$('#send');
if(share){share.addEventListener('click',async()=>{let url=$('link[rel=canonical]').href+'?via=member',text=share.dataset.msg;if(navigator.share){try{await navigator.share({text,url});return}catch(err){if(err.name==='AbortError')return}}await copy(text+'\n'+url,$('#sent'))})}
if($('#topics')){const choices=all('#topics button');for(const b of choices)b.addEventListener('click',()=>{choices.forEach(x=>x.setAttribute('aria-pressed',String(b===x)));for(const c of all('#rounds .tile'))c.hidden=!!b.dataset.mode&&b.dataset.mode!==c.dataset.mode})}
if($('#today')){
 const d=new Date(),n=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000),cards=all('#rounds .tile'),t=cards[(n+7)%cards.length];
 $('#today').href=t.href;$('#today').textContent='Today’s pick · '+t.dataset.ref+' →';$('#date').textContent=d.toLocaleDateString('en',{month:'long',day:'numeric'})+' · New pick at local midnight'
}
if($('#print'))$('#print').onclick=()=>window.print();
if($('#channel')){
 const sets=JSON.parse($('#programs').textContent),select=$('#channel'),ref=$('#ref'),pitch=$('#pitch'),error=$('#notice'),button=$('#copy');
 let chosen=param.get('set')||location.hash.slice(1);
 if(sets.some(s=>s.num===chosen))select.value=chosen;
 function render(){
 const r=sets.find(s=>s.num===select.value)||sets[0],raw=ref.value.trim(),valid=/^https:\/\/influ\.to\/forged\/[a-zA-Z0-9_-]{2,80}$/.test(raw)&&!/(yourcode|example|placeholder)$/i.test(raw);
 const hostLink=r.url+'?via=host';
 $('#which').textContent=r.format;$('#how').textContent=r.guide;
 $('#sample').href=hostLink;$('#sample').textContent=r.reference+' →';
 $('#asset').href=r.card;$('#asset').download='Between-Sets-'+r.num+'.png';
 $('#pic').src=r.card;$('#pic').alt=r.post;
 ref.setAttribute('aria-invalid',String(!!raw&&!valid));error.textContent=raw&&!valid?'Use the full link issued by InfluTo for FORGED. Remove any extra text or tracking parameters.':'';
 button.disabled=!!raw&&!valid;
 pitch.value=button.disabled?'':(valid?'Ad · I earn a commission if you buy FORGED through my link.\n\n':'')+r.post+'\n\nTry '+r.reference+' free in your browser.\n'+hostLink+'\n\nFORGED is a daily Bible plan for men on iPhone and iPad. Day 1 is free. Days 2–90 require Premium.\n'+(valid?raw:r.store);
 $('#done').textContent='';$('#copy').textContent=valid?'Copy disclosed affiliate post':'Copy ordinary invitation';
 }
 ref.addEventListener('input',render);select.addEventListener('change',render);
 for(const x of all('[data-switch]'))x.onclick=()=>{select.value=x.dataset.switch;render();$('#compose').scrollIntoView();select.focus({preventScroll:true})};
 button.onclick=async()=>{if(!button.disabled)await copy(pitch.value,$('#done'))};render()
}
})();
