'use strict';
(() => {
  const filters = ['query','device','ios','size','price','language'];
  const get = id => document.getElementById(id);
  const cards = [...document.querySelectorAll('[data-app]')];
  const known = new Map(cards.map(e=>[e.dataset.app,e]));
  const params = new URLSearchParams(location.search);
  if(params.get('embed')==='1' && document.getElementById('tool-form')){
    document.documentElement.classList.add('embedded');
    for(const a of document.querySelectorAll('a[href]')){
      a.target='_blank';a.rel='noopener';
    }
  }
  const chosen = new Set((params.get('compare')||'').split(',').filter(id=>known.has(id)).slice(0,3));
  const validSources = new Set(['directory','github','blog','partner','share','home','bluesky','lesson']);
  const via = params.get('via');
  for (const el of document.querySelectorAll('[data-store]')) {
    if (!validSources.has(via)) continue;
    const url = new URL(el.href);
    url.searchParams.set('ct','fit-'+el.dataset.id+'-'+via);
    el.href=url.href;
  }
  if(!get('filters'))return;
  for(const k of filters){const el=get(k),v=params.get(k)||'';if(el.tagName==='INPUT'||[...el.options].some(o=>o.value===v))el.value=v;}
  function stateURL(){
    const u=new URL(location.href);
    for(const k of filters){const value=get(k).value.trim();if(value)u.searchParams.set(k,value);else u.searchParams.delete(k);}
    if(chosen.size)u.searchParams.set('compare',[...chosen].join(','));else u.searchParams.delete('compare');
    return u;
  }
  function compare(){
    const container=get('compare-grid');container.replaceChildren();
    get('comparison').hidden=!chosen.size;
    if(!chosen.size)return;
    const wrap=document.createElement('div');wrap.className='tablewrap';
    wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','App comparison. Scroll across for all selections.');
    const table=document.createElement('table'),selected=[...chosen].map(id=>known.get(id));
    function row(cells,heading){const tr=table.insertRow();cells.forEach((x,i)=>{const cell=document.createElement(heading||i===0?'th':'td');if(heading||i===0)cell.scope=heading?'col':'row';if(typeof x==='string')cell.textContent=x;else cell.append(x);tr.append(cell);});}
    table.style.setProperty('--chosen',String(selected.length));
    row(['Listing',...selected.map(el=>el.dataset.name)],true);
    if(selected[0].querySelector('.scope')){
      row(['Best for',...selected.map(el=>el.querySelector('.job').textContent)]);
      row(['Download',...selected.map(el=>el.querySelector('.cost').textContent)]);
      row(['Included',...selected.map(el=>el.querySelector('.base span').textContent)]);
      row(['Optional extras',...selected.map(el=>el.querySelector('.extra span').textContent)]);
    }
    const terms=[...selected[0].querySelectorAll('dt')].map(e=>e.textContent);
    terms.forEach((t,i)=>row([t,...selected.map(el=>el.querySelectorAll('dd')[i].textContent)]));
    row(['Store',...selected.map(el=>{const b=el.querySelector('.links').cloneNode(true);for(const a of b.querySelectorAll('a')){const u=new URL(a.href);u.searchParams.set('ct','fit-'+el.dataset.app+'-compare');a.href=u.href;}return b;})]);
    row(['Selection',...selected.map(el=>{const b=document.createElement('button');b.className='secondary';b.textContent='Remove';b.setAttribute('aria-label','Remove '+el.dataset.name);b.onclick=()=>{chosen.delete(el.dataset.app);update();};return b;})]);
    wrap.append(table);container.append(wrap);
  }
  function update(){
    const q=get('query').value.trim().toLowerCase().split(/[^a-z0-9À-ÿ]+/i).filter(Boolean),lim=get('size').value,os=get('ios').value,dev=get('device').value,price=get('price').value,lang=get('language').value;
    let count=0;
    for(const card of cards){
      const d=card.dataset;
      card.hidden=!q.every(word=>d.text.includes(word))||!!(dev&&!d[dev])||!!(os&&Number(d.ios)>Number(os))||!!(lim&&Number(d.size)>Number(lim))||!!(price&&(price==='none'?d.iap!=='false':(price==='free')!==(d.free==='true')))||!!(lang&&!d.languages.split('|').includes(lang));
      if(!card.hidden)count++;
      const box=card.querySelector('input');box.checked=chosen.has(d.app);box.disabled=!box.checked&&chosen.size===3;
    }
    const jump=get('compare-now');
    if(jump){
      jump.hidden=!chosen.size;
      jump.textContent=chosen.size===1?'View 1 selection':'Compare '+chosen.size+' apps';
    }
    get('empty').hidden=count>0;
    get('count').textContent=count+' of '+cards.length+' apps · '+chosen.size+' of 3 selected';
    get('share-msg').textContent='';get('share-url').hidden=true;
    compare();history.replaceState(null,'',stateURL());
  }
  cards.forEach(e=>{e.querySelector('.choose').hidden=false;e.querySelector('input').onchange=ev=>{if(ev.target.checked&&chosen.size<3)chosen.add(e.dataset.app);else chosen.delete(e.dataset.app);update();};});
  for(const k of filters)get(k).addEventListener(k==='query'?'input':'change',update);
  get('reset').onclick=()=>{for(const k of filters)get(k).value='';update();};
  get('share').onclick=async()=>{const u=stateURL();u.searchParams.set('via','share');u.hash=chosen.size?'comparison':'find';try{await navigator.clipboard.writeText(u.href);get('share-msg').textContent='View link copied.';}catch{const el=get('share-url');el.value=u.href;el.hidden=false;el.focus();el.select();}};
  get('filters').hidden=false;update();
  if(location.hash==='#comparison'&&chosen.size)get('comparison').scrollIntoView();
  if(get('compare-now'))get('compare-now').onclick=e=>{
    e.preventDefault();
    get('comparison').focus({preventScroll:true});
    get('comparison').scrollIntoView();
  };
})();
