'use strict';
(() => {
  const url = new URL(location.href);
  const supported = new Set(['web','share','embed','anki','moodle','quizlet','rss','pin','blog','social','community','partner','video','directory','newsletter','github','training']);
  const requested = (url.searchParams.get('via') || '').toLowerCase();
  const channel = supported.has(requested) ? requested : 'web';
  if(channel!=='web'){
    const base=new URL('./',location.href);
    document.querySelectorAll('a[href]').forEach(a=>{
      const next=new URL(a.href);
      if(next.origin===base.origin&&next.pathname.startsWith(base.pathname)&&next.pathname.endsWith('.html')&&!next.searchParams.has('via')){
        next.searchParams.set('via',channel);
        a.href=next.href;
      }
    });
  }
  document.querySelectorAll('a[data-store]').forEach(a => {const u=new URL(a.href);u.searchParams.set('ct','sl-'+(a.dataset.store==='related'?'related-':'')+channel);a.href=u.href;});
  const sitelink = (element,via) => {const u=new URL(location.href);u.search='';u.searchParams.set('via',via);u.hash=element.id;return u.href;};
  const emb = url.searchParams.get('embed');
  const chosen = [...document.querySelectorAll('.case')].find(e=>e.id==='case-'+emb);
  if(chosen){document.documentElement.classList.add('embed');document.querySelectorAll('.case').forEach(e=>e.hidden=e!==chosen);document.querySelectorAll('a[href]').forEach(a=>{a.target='_blank';a.rel='noopener';});}
  async function copy(text, area, message){
    try { await navigator.clipboard.writeText(text);message.textContent='Copied.';}
    catch {area.hidden=false;area.value=text;area.focus();area.select();message.textContent='Select and copy the text below.';}
  }
  for(const el of document.querySelectorAll('.case')){
    const data=JSON.parse(el.querySelector('script[type="application/json"]').textContent);
    const box=el.querySelector('.work'),inputs=[...box.querySelectorAll('[data-field]')],submit=box.querySelector('.check'),feedback=el.querySelector('.feedback'),sol=el.querySelector('.solution'),out=box.querySelector('.output');
    box.hidden=false;let result='';
    submit.addEventListener('click',()=>{
      let correct=false;
      if(data.mode==='template'){
        if(inputs.some(i=>!i.value.trim())){feedback.textContent='Fill in each field to build your text.';return;}
        result=data.answer.replace(/\{(\d+)\}/g,(_,n)=>inputs[Number(n)-1].value.trim());
        out.textContent=result;out.hidden=false;box.querySelector('.copy-text').hidden=false;
        feedback.textContent='Your text is ready.';return;
      }
      if(data.mode==='number'){
        if(!inputs[0].value.trim()||!Number.isFinite(Number(inputs[0].value))){feedback.textContent='Enter a number first.';return;}
        correct=Math.abs(Number(inputs[0].value)-Number(data.answer))<0.000001;
      }else if(data.mode==='order'){
        const picks=inputs.map(s=>s.value);
        if(picks.some(v=>!v)||new Set(picks).size!==picks.length){feedback.textContent='Choose a different step for every position.';return;}
        correct=picks.every((v,i)=>Number(v)===i+1);
      }else{
        const radio=box.querySelector('input:checked');if(!radio){feedback.textContent='Choose an answer first.';return;}
        correct=Number(radio.value)===data.answer;
      }
      feedback.textContent=correct?'You got it.':'Take a look at the worked answer.';sol.open=true;
    });
    box.addEventListener('input',()=>{feedback.textContent='';if(data.mode==='template'){out.hidden=true;box.querySelector('.copy-text').hidden=true;}});
    const share=el.querySelector('.sharebox'),ta=share.querySelector('textarea'),message=share.querySelector('[role=status]');share.hidden=false;
    share.querySelector('.share-link').addEventListener('click',()=>copy(sitelink(el,'share'),ta,message));
    share.querySelector('.embed-link').addEventListener('click',()=>{
      const u=new URL(sitelink(el,'embed'));u.searchParams.set('embed',el.id.slice(5));u.hash='';
      const frame=document.createElement('iframe');frame.src=u.href;frame.title=data.title;frame.width='100%';frame.height='680';frame.loading='lazy';frame.style.border='0';copy(frame.outerHTML,ta,message);
    });
    const c=box.querySelector('.copy-text');if(c)c.addEventListener('click',()=>{const alt=box.querySelector('textarea');copy(result,alt,feedback);});
  }
  const filter=document.querySelector('.search');if(!filter)return;
  const query=filter.querySelector('input'),select=filter.querySelector('select'),cards=[...document.querySelectorAll('[data-search]')],count=document.querySelector('.match');
  filter.hidden=false;function update(){const words=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;for(const a of cards){const match=(!select||!select.value||select.value===a.dataset.topic)&&words.every(w=>a.dataset.search.includes(w));a.hidden=!match;if(match)n++;}count.textContent=n===0?'No matches. Try a different word or collection.':n+' '+(n===1?'case':'cases');}
  filter.addEventListener('input',update);filter.addEventListener('submit',e=>e.preventDefault());update();
})();
