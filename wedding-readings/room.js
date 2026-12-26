const one=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),ref=new URLSearchParams(location.search).get('via')||'',tag=/^p(0[1-9]|1[0-8])$/.test(ref)?'Partner':({reader:'Reader',desk:'DeskLink',couple:'Couple',feed:'Feed',guide:'Guide',editor:'Editor'})[ref]||'Web';
if(tag!=='Web'){
 all('a.route').forEach(a=>{let u=new URL(a.href);u.searchParams.set('via',ref);a.href=u.href});
 all('a.store').forEach(a=>{let u=new URL(a.href);u.searchParams.set('ct','fgVow'+tag);a.href=u.href})
}
all('[data-copy]').forEach(b=>b.onclick=async()=>{let node=document.getElementById(b.dataset.copy);try{await navigator.clipboard.writeText(node.innerText);b.textContent='Copied'}catch{let r=document.createRange();r.selectNodeContents(node);window.getSelection().removeAllRanges();window.getSelection().addRange(r);b.textContent='Select and copy the highlighted text'}})
if(one('#filter')){
 const filter=()=>{let count=0;all('.tile').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(one('#find').value.toLowerCase().trim())||Number(a.dataset.secs)>Number(one('#filter').value);if(!a.hidden)count++});one('#count').textContent=count?count+(count===1?' reading':' readings'):'No matches. Clear the search or allow more time.'};
 one('#filter').onchange=one('#find').oninput=filter;filter()
}
if(one('#tool')){
 const tool=one('#tool'),field=one('#text'),prompt=one('#prompt'),clock=one('#clock'),output=one('#result'),btn=one('#go'),pace=one('#pace'),size=one('#size');
 let start=null,timer,previous=null;
 const fmt=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
 const words=()=>field.value.trim()?field.value.trim().split(/\s+/).length:Number(tool.dataset.words)
 function update(){let custom=field.value.trim();prompt.textContent=custom;prompt.style.fontSize=size.value+'px';one('#estimate').textContent=(custom?'Your copy':'WEB estimate')+' · '+words()+(words()===1?' word · about ':' words · about ')+fmt(Math.round(words()*60/Number(pace.value)))+' before pauses'}
 function stop(){clearInterval(timer);start=null;btn.textContent='Start rehearsal';field.disabled=false;one('#sample').disabled=false;one('#clear').disabled=false}
 function reset(){stop();previous=null;clock.textContent='0:00';output.textContent='';update()}
 const tick=()=>{clock.textContent=fmt(Math.floor((performance.now()-start)/1000))};
 btn.onclick=()=>{if(start===null){start=performance.now();tick();timer=setInterval(tick,200);btn.textContent='Finish reading';field.disabled=true;one('#sample').disabled=true;one('#clear').disabled=true;output.textContent='Reading now. Finish after your last pause.'}else{let elapsed=Math.round((performance.now()-start)/1000);stop();clock.textContent=fmt(elapsed);
 if(elapsed<3){output.textContent='Try a full reading to compare takes.';return}
 let diff=previous===null?'':elapsed===previous?' Same time as last take.':' '+Math.abs(elapsed-previous)+(Math.abs(elapsed-previous)===1?' second ':' seconds ')+(elapsed>previous?'longer':'shorter')+' than your last take.';
 output.textContent='Take finished in '+fmt(elapsed)+'.'+diff+' Ask your listener what they heard last.';previous=elapsed}}
 one('#again').onclick=reset;field.oninput=reset;pace.onchange=size.onchange=update;
 one('#sample').onclick=()=>{field.value=one('#wish').textContent;reset()};one('#clear').onclick=()=>{field.value='';reset()};
 function focus(){let yes=tool.classList.toggle('focus');one('#focus').textContent=yes?'Exit lectern':'Lectern view';if(yes)tool.scrollTop=0}
 one('#focus').onclick=focus;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tool.classList.contains('focus'))focus()});update()
}