'use strict';
const query = new URLSearchParams(location.search);
const sources = {handoff:'pr-handoff', todoist:'pr-todoist', taskpaper:'pr-taskpaper', omni:'pr-omni-editor', doist:'pr-doist-editor'};
const source = query.get('via');
const campaign = Object.hasOwn(sources,source) ? sources[source] : 'pr-web';
function currentItem() {
  const id = location.hash.slice(1);
  const item = document.getElementById(id);
  if (item?.matches('.routine')) {item.open=true; item.scrollIntoView({block:'start'});}
}
for (const item of document.querySelectorAll('.routine')) {
  const inputs = [...item.querySelectorAll('.task input')];
  const tasks = inputs.map(input=>input.nextElementSibling.textContent);
  const status = item.querySelector('.notice');
  const reset = item.querySelector('[data-clear]');
  const native = item.querySelector('.native');
  const valid = value=>typeof value==='string' && /^(0|[1-9]|1[0-5])$/.test(value);
  function handoffMask() {
    return source==='handoff' && location.hash.slice(1)===item.id && valid(query.get('done')) ? Number(query.get('done')) : null;
  }
  const incoming=handoffMask();
  const key='pocket-routines.v1.'+item.id+(incoming===null?'':'.handoff.'+incoming);
  let stored=null;
  try {const value=sessionStorage.getItem(key);if(valid(value))stored=Number(value);} catch {}
  const initial=stored ?? incoming ?? 0;
  inputs.forEach((input,i)=>{input.checked=Boolean(initial & (1<<i));});
  function mask() {return inputs.reduce((n,c,i)=>n+(c.checked?(1<<i):0),0);}
  function paint() {
    const remaining=tasks.filter((_,i)=>!inputs[i].checked);
    const n=4-remaining.length;
    item.querySelector('progress').value=n;
    item.querySelector('output').textContent=n===4?'All 4 done':n+' of 4 done';
    reset.disabled=n===0;
    const url=new URL(item.dataset.topic+'.html',location.href);
    url.searchParams.set('via','taskpaper');url.hash=item.id;
    const project=item.dataset.title+':\n\t'+url.href+'\n'+remaining.map(step=>'\t- '+step).join('\n');
    native.hidden=n===4;
    native.href='omnifocus:///paste?target=inbox&content='+encodeURIComponent(project);
  }
  function persist(){try{sessionStorage.setItem(key,String(mask()));}catch{}}
  function update(){persist();paint();status.textContent='';}
  inputs.forEach(input=>input.addEventListener('change',update));
  reset.addEventListener('click',()=>{inputs.forEach(c=>c.checked=false);update();});
  item.querySelectorAll('[data-store]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('ct',campaign);a.href=u;});
  item.querySelector('[data-handoff]').addEventListener('click',async()=>{
    const u=new URL(item.dataset.topic+'.html',location.href);
    u.searchParams.set('via','handoff');u.searchParams.set('done',String(mask()));u.hash=item.id;
    try {await navigator.clipboard.writeText(u.href);status.textContent='Copied. The link opens with these steps checked.';}
    catch {const copy=document.createElement('input');copy.readOnly=true;copy.value=u.href;copy.setAttribute('aria-label','Handoff link to copy');status.replaceChildren('Copy this link: ',copy);copy.select();}
  });
  paint();
}
currentItem();addEventListener('hashchange',currentItem);
const search=document.querySelector('#find');
if(search){
  search.closest('label').hidden=false;
  const list=[...document.querySelectorAll('.directory li')];
  const count=document.querySelector('.count');
  search.addEventListener('input',()=>{
    const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let matches=0;
    for(const li of list){const text=(li.textContent+' '+li.dataset.app).toLowerCase();li.hidden=!words.every(w=>text.includes(w));if(!li.hidden)matches++;}
    count.textContent=!words.length?'':matches===0?'No matches. Try an app name or a shorter search.':matches+' '+(matches===1?'checklist':'checklists');
  });
}
if(Object.hasOwn(sources,source) && source!=='handoff'){
 for (const a of document.querySelectorAll('.directory a,.tile,.preview,.wordmark,nav a,footer a[href="./"]')) {
   const u=new URL(a.href);u.searchParams.set('via',source);a.href=u;
 }
}
