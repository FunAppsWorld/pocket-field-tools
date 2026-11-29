'use strict';
(()=> {
  const form=document.querySelector('[data-desk]');if(!form)return;
  const out=document.querySelector('#result'),note=document.querySelector('#note'),feedback=document.querySelector('#feedback'),copy=document.querySelector('#copy-note');
  const pristine=()=>{out.hidden=true;feedback.textContent='';};
  form.addEventListener('input',pristine);form.addEventListener('reset',pristine);
  form.addEventListener('submit',event=>{
    event.preventDefault();if(!form.reportValidity())return;
    const values=Object.fromEntries(new FormData(form));let r;
    try{r=DeskMath[form.dataset.desk](values,DeskMath.priceFormatter(values.currency||'USD'));}
    catch(error){feedback.textContent=error.message;out.hidden=true;return;}
    document.querySelector('#result-label').textContent=r.label;
    document.querySelector('#value').textContent=r.value;
    const breakdown=document.querySelector('#breakdown');breakdown.replaceChildren();
    for(const [name,value] of r.rows){const row=document.createElement('div'),term=document.createElement('dt'),definition=document.createElement('dd');term.textContent=name;definition.textContent=value;row.append(term,definition);breakdown.append(row);}
    note.value=r.note+(values.currency?'\nCurrency: '+values.currency:'');document.querySelector('#copy-status').textContent='';feedback.textContent='';
    out.hidden=false;document.querySelector('#value').focus({preventScroll:true});out.scrollIntoView({block:'nearest'});
  });
  form.querySelector('[type=submit]').disabled=false;
  copy.addEventListener('click',async()=>{const status=document.querySelector('#copy-status');try{await navigator.clipboard.writeText(note.value);status.textContent='Copied.';}catch{note.focus();note.select();status.textContent='The note is selected. Use your device’s copy command.';}});
  const via=new URLSearchParams(location.search).get('via');
  const from=['article','profile','tool','directory'].includes(via)?via:'web';
  for(const link of document.querySelectorAll('[data-install]')){const u=new URL(link.href);u.searchParams.set('ct','desk-'+form.dataset.tag+'-'+from);link.href=u.href;}
})();
