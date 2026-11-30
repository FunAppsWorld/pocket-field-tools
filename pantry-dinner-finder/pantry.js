(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const {recipes, labels} = JSON.parse(el('catalog-data').textContent);
  const selected = new Set();
  const chips = [...document.querySelectorAll('.chip')];
  const limit = el('minutes');
  const canonical = document.querySelector('link[rel=canonical]').href;
  function snapshot() {
    const p = new URLSearchParams();
    if (selected.size) p.set('pantry', [...selected].sort().join(','));
    if (limit.value !== '0') p.set('max',limit.value);
    return p.toString().replaceAll('%2C', ',');
  }
  function set(items, minutes) {
    selected.clear();
    for (const name of items) if (Object.hasOwn(labels,name)) selected.add(name);
    limit.value = ['15','20','25','35'].includes(minutes) ? minutes : '0';
  }
  function readLink() {
    const params = new URLSearchParams(location.hash.slice(1));
    set((params.get('pantry')||'').split(','), params.get('max'));
    render(false);
  }
  function group(title,rows) {
    if (!rows.length) return;
    const h=document.createElement('h3');h.className='sectionLabel';h.textContent=title;
    const list=document.createElement('ul');list.className='results';
    for (const {r,missing} of rows) {
      const li=document.createElement('li');li.className='result';
      const meta=document.createElement('span');meta.className='meta';meta.textContent=r.minutes+' min · '+r.kind+' · serves two';
      const heading=document.createElement('h3');const link=document.createElement('a');
      link.href='recipes/'+r.slug+'/';link.textContent=r.name;heading.append(link);
      const detail=document.createElement('span');detail.className='note';
      detail.textContent=missing.length?'You still need '+missing.map(g=>g.map(k=>labels[k]).join(' or ')).join(', ')+'.':'All listed ingredients selected.';
      li.append(meta,heading,detail);list.append(li);
    }
    el('matches').append(h,list);
  }
  function render(sync=true) {
    for (const chip of chips) chip.setAttribute('aria-pressed', String(selected.has(chip.dataset.key)));
    el('feedback').textContent='';el('manual').hidden=true;
    el('matches').replaceChildren();el('share').disabled = !selected.size;
    const max = Number(limit.value) || Infinity;
    const evaluated = recipes.filter(r=>r.minutes<=max).map(r=>({r,missing:r.needs.filter(g=>!g.some(k=>selected.has(k)))})).sort((a,b)=>a.r.minutes-b.r.minutes||a.r.name.localeCompare(b.r.name));
    const yes=evaluated.filter(x=>!x.missing.length),close=evaluated.filter(x=>x.missing.length===1);
    el('summary').textContent=selected.size ? yes.length+' full '+(yes.length===1?'match':'matches')+' from '+selected.size+' selected '+(selected.size===1?'ingredient':'ingredients')+'.' : 'Choose ingredients or try one of these kitchens.';
    if(selected.size){group('Ready with what you have',yes);group('One ingredient away',close);if(!yes.length&&!close.length){const p=document.createElement('p');p.textContent='No close match in this collection. Add another ingredient, change the time limit, or browse the recipes below.';el('matches').append(p);}}
    if(sync) {const hash=snapshot();history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''));}
  }
  for (const chip of chips) chip.addEventListener('click',()=>{const k=chip.dataset.key;selected.has(k)?selected.delete(k):selected.add(k);render();});
  for(const b of document.querySelectorAll('[data-preset]')) b.addEventListener('click',()=>{set(b.dataset.preset.split(','),'0');render();});
  el('clear').addEventListener('click',()=>{set([],'0');render();});limit.addEventListener('change',()=>render());
  el('share').addEventListener('click',async()=>{const url=canonical+'#'+snapshot();try{await navigator.clipboard.writeText(url);el('feedback').textContent='Kitchen link copied.';}catch{el('manual').hidden=false;el('manual').value=url;el('manual').focus();el('manual').select();el('feedback').textContent='Copy the selected link.';}});
  window.addEventListener('hashchange',readLink);
  document.getElementById('picker').hidden=false;readLink();
})();
