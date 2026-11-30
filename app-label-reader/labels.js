'use strict';
const query = new URLSearchParams(location.search);
const sources = new Set(['parent-blog','trade-blog','buying-blog','pin','github','sites','catalog','edu']);
const originSource = location.hostname.endsWith('.chatgpt.site') ? 'sites' : '';
const source = sources.has(query.get('from')) ? query.get('from') : originSource;
if (source) {
  for (const link of document.querySelectorAll('a[data-store],a[data-forward]')) {
    const destination = new URL(link.href);
    if (link.hasAttribute('data-store')) destination.searchParams.set('ct','lr-'+source);
    else destination.searchParams.set('from',source);
    link.href=destination.href;
  }
}
const toolbar = document.getElementById('filters');
if(toolbar) {
  const records = [...document.querySelectorAll('article.record')];
  const term = document.getElementById('term');
  const cost = document.getElementById('cost');
  const privacy = document.getElementById('privacy');
  const spend = document.getElementById('purchase');
  const adClaim = document.getElementById('ads');
  const count = document.getElementById('result-count');
  const empty = document.getElementById('empty');
  function apply(){
    const words = term.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let found = 0;
    for(const row of records) {
      const haystack = (row.dataset.words + ' ' + row.innerText).toLowerCase();
      const matches = words.every(w=>haystack.includes(w)) && (!cost.value||row.dataset.cost === cost.value) && (!privacy.value||row.dataset.labels.split('|').includes(privacy.value)) && (!spend.value||row.dataset.iap === spend.value) && (!adClaim.value||row.dataset.ad === adClaim.value);
      row.hidden=!matches;
      if(matches) found++;
    }
    count.textContent=found+' of '+records.length+' apps';
    empty.hidden=found!==0;
  }
  toolbar.hidden=false;
  toolbar.addEventListener('input',apply);
  toolbar.addEventListener('change',apply);
  function clear(){toolbar.reset();apply();term.focus();}
  document.getElementById('clear').onclick=clear;
  document.getElementById('empty-reset').onclick=clear;
  apply();
}
const bond = document.getElementById('bond');
if(bond) {
  const target = document.getElementById('beast');
  const answer = document.getElementById('bond-answer');
  const feedback = document.getElementById('bond-feedback');
  function reset(){feedback.textContent='';answer.value='';}
  bond.addEventListener('submit', event=>{
    event.preventDefault();
    const value = Number(answer.value);
    if(!answer.value||!Number.isInteger(value)||value<1||value>9){feedback.textContent='Enter a whole number from 1 to 9.';return;}
    const n=Number(target.value);
    feedback.textContent=value+n===10 ? n+' + '+value+' = 10. That pair clears the target.' : n+' + '+value+' = '+(n+value)+'. Try a '+(n+value<10?'larger':'smaller')+' number.';
  });
  target.addEventListener('change',reset);
}
const preview = document.getElementById('quote');
if(preview) {
  const label = document.getElementById('job-name'), amount=document.getElementById('quote-price'), cost=document.getElementById('job-cost');
  preview.addEventListener('submit',event=>{
    event.preventDefault();
    if(!preview.reportValidity()) return;
    const price = Math.round(Number(amount.value)*100), expense=Math.round(Number(cost.value)*100);
    const money=value=>(value/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
    document.getElementById('client-line').textContent=(label.value.trim()||'Service')+' - '+money(price);
    document.getElementById('private-line').textContent='Direct cost '+money(expense)+'. Amount left before overhead and tax '+money(price-expense)+'.';
    document.getElementById('quote-result').hidden=false;
  });
}
