'use strict';
(() => {
  const topic=document.getElementById('topic'), kind=document.getElementById('kind');
  const cards=[...document.querySelectorAll('#timeline article')];
  const address=new URL(location.href);
  for(const input of [topic,kind]){
    const v=address.searchParams.get(input.id);
    if(v&&Array.from(input.options,o=>o.value).includes(v))input.value=v;
  }
  function filter(changed){
    const link=document.getElementById('active-feed');
    link.href=topic.value==='all'?'feed.xml':topic.value+'.xml';
    link.textContent=topic.value==='all'?'Follow every topic via RSS':'Follow '+topic.selectedOptions[0].textContent+' via RSS';
    let count=0;
    for(const card of cards){
      card.hidden=!(topic.value==='all'||card.dataset.group===topic.value)||!(kind.value==='all'||card.dataset.kind===kind.value);
      if(!card.hidden)count++;
    }
    document.getElementById('count').textContent=count+' '+(count===1?'entry':'entries');
    document.getElementById('empty').hidden=count>0;
    if(changed){
      const url=new URL(location.href);url.hash='';
      for(const input of [topic,kind]){if(input.value==='all')url.searchParams.delete(input.id);else url.searchParams.set(input.id,input.value);}
      history.replaceState(null,'',url);
    }
  }
  document.getElementById('filters').hidden=false;topic.onchange=kind.onchange=()=>filter(true);filter(false);
})();
