(() => {
  const lang = document.documentElement.lang;
  const isFr = lang === 'fr';
  const store = document.querySelector('[data-market]');
  const query = new URLSearchParams(location.search);
  const acceptedSources = { social:'social', directory:'directory', profile:'profile', sheet:'sheet', tool:'tool', article:'article', collection:'collection' };
  const source = acceptedSources[query.get('via')] || 'web';
  const choices = Array.from(document.querySelectorAll('[data-scenario]'));
  const products = Array.from(document.querySelectorAll('[data-product]'));
  const regionName = m => ({fr:'France',ca:'Canada',mx:isFr?'Mexique':'México',es:isFr?'Espagne':'España',us:isFr?'États-Unis':'Estados Unidos'})[m];
  const label = (p,market) => p.price===0 ? (isFr?'Téléchargement gratuit':'Descarga gratuita') : new Intl.NumberFormat(isFr?'fr-FR':'es-MX',{style:'currency',currency:p.currency,currencyDisplay:'code'}).format(p.price);
  let saved;
  try { saved=localStorage.getItem('hla-language-market-'+lang); } catch {}
  const supported = store ? Array.from(store.options,o=>o.value) : [];
  const wanted=query.get('store') || saved;
  if(store && supported.includes(wanted)) store.value=wanted;
  const result=document.querySelector('[data-result]');
  let active;
  function destination(id,market,kind) {
    const listing=window.marketData[id][market];
    const u=new URL(listing.url);u.search='';
    u.searchParams.set('pt','129123876');u.searchParams.set('ct','lr-'+lang+'-'+(kind==='result' && source==='web'?'choice':source));u.searchParams.set('mt','8');return u.href;
  }
  function syncMarket(){
    if(!store)return;
    const m=store.value;
    for(const el of products){
      const id=el.dataset.product,p=window.marketData[id][m];
      el.querySelector('[data-price]').textContent=label(p,m)+' · '+regionName(m);
      el.querySelector('[data-official]').textContent=p.title;
      el.querySelector('[data-out]').href=destination(id,m,'product');
    }
    document.querySelectorAll('a[data-carry]').forEach(a=>{
      const url=new URL(a.href);
      if(url.origin===location.origin){url.searchParams.set('store',m);if(source!=='web')url.searchParams.set('via',source);a.href=url.href;}
    });
    if(active && result){result.querySelector('a').href=destination(active.dataset.id,m,'result');}
  }
  if(store){store.addEventListener('change',()=>{try{localStorage.setItem('hla-language-market-'+lang,store.value)}catch{}syncMarket();});syncMarket();}
  for(const choice of choices){
    choice.addEventListener('click',e=>{
      if(!result || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
      e.preventDefault();active=choice;
      choices.forEach(x=>x.setAttribute('aria-current',String(x===choice)));
      result.hidden=false;
      result.querySelector('[data-answer]').textContent=choice.dataset.feedback;
      result.querySelector('a').textContent=(isFr?'Voir ':'Ver ')+choice.dataset.name+(isFr?' dans l’App Store':' en el App Store');
      result.querySelector('a').href=destination(choice.dataset.id,store.value,'result');
      result.querySelector('[data-details]').href='#app-'+choice.dataset.id;
    });
  }
  const field=document.querySelector('[data-query]'), check=document.querySelector('[data-native]'), count=document.querySelector('[data-count]');
  const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  if(field && check){
    const tiles=Array.from(document.querySelectorAll('[data-search]'));
    function filter(){
      const terms=normalize(field.value).split(/\s+/).filter(Boolean);let n=0;
      tiles.forEach(el=>{const hidden=terms.some(t=>!normalize(el.dataset.search).includes(t)) || (check.checked && el.dataset.local!=='yes');el.hidden=hidden;if(!hidden)n++;});
      count.textContent=n ? n+(isFr?(n===1?' guide affiché':' guides affichés'):(n===1?' guía disponible':' guías disponibles')) : (isFr?'Aucun guide ne correspond à ces critères.':'Ninguna guía coincide con estos criterios.');
    }
    field.addEventListener('input',filter);check.addEventListener('change',filter);filter();
  }
})();
