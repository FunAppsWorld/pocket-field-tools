(() => {
  const parameters = new URLSearchParams(location.search);
  const origin = parameters.get('via');
  const feeds = {sheet:'sheet', shared:'share', embed:'embed', editorial:'story', github:'github', email:'mail', help:'help', video:'video', social:'social', handoff:'handoff', live:'live', wiki:'wiki', audio:'audio', class:'class', forum:'forum', blog:'blog', member:'member'};
  const source = feeds[origin] || 'web';
  const find = document.querySelector('[data-find]');
  const articles = [...document.querySelectorAll('details.work')];
  const embed = parameters.get('embed')==='1';
  if(embed){document.querySelectorAll('.handoff a,footer a,.book a').forEach(a=>{a.target='_blank';a.rel='noopener';});}
  if(!articles.length && feeds[origin]){document.querySelectorAll('.topiccard a,.cover-grid a').forEach(a=>{const u=new URL(a.href);u.searchParams.set('via',origin);a.href=u.href;});}
  function locate() {const hash=location.hash.slice(1);return articles.find(x=>x.id===hash);}
  function followHash() {
    const selected=locate(); if(!selected) return;
    if(find){find.value='';articles.forEach(a=>a.hidden=false);}
    selected.open=true;
    if(embed){document.body.classList.add('embedbody');articles.forEach(a=>{a.hidden=a!==selected;});}
  }
  if(find){find.parentElement.hidden=false;find.addEventListener('input',()=>{
    const words=find.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    articles.forEach(a=>{a.hidden=!words.every(w=>a.dataset.text.includes(w));});
    const n=articles.filter(a=>!a.hidden).length;
    document.querySelector('[data-found]').textContent=n?n+' matching tools':'No matches. Try a shorter search.';
  });}
  const fmt=new Intl.NumberFormat('en-CA',{maximumFractionDigits:2});
  function urlFor(a,via){const u=new URL(document.querySelector('link[rel=canonical]').href);u.searchParams.set('via',via);u.hash=a.id;return u;}
  async function copy(value, a) {
    const msg=a.querySelector('.msg'), field=a.querySelector('.manual');
    try{await navigator.clipboard.writeText(value);msg.textContent='Copied.';}catch{field.value=value;field.hidden=false;field.focus();field.select();msg.textContent='Copy the selected text.';}
  }
  articles.forEach(a=>{
    const fields=[...a.querySelectorAll('input[type=number]')],model=window.fieldModels[a.id],result=a.querySelector('output'), summary=a.querySelector('.baseline');
    let baseline=null, current=null;
    const recalc=()=>{
      const values=fields.map(f=>f.valueAsNumber);
      const ok=fields.every((f,i)=>f.validity.valid && Number.isFinite(values[i]));
      const v=ok&&model.valid(...values)?model.calculate(...values):NaN;
      current=Number.isFinite(v)?v:null;
      result.textContent=current===null?'Check the inputs':fmt.format(v);
      a.querySelector('.unit').hidden=current===null;
      a.querySelector('[data-pin]').disabled=current===null;
      a.querySelector('[data-result]').disabled=current===null;
      summary.textContent=baseline===null?'':current===null?'Saved baseline: '+fmt.format(baseline):'Baseline '+fmt.format(baseline)+' · Change '+(v>baseline?'+':'')+fmt.format(v-baseline)+' '+a.dataset.unit;
    };
    a.querySelector('fieldset').hidden=false;a.querySelector('.actions').hidden=false;
    fields.forEach(f=>f.addEventListener('input',recalc));
    a.querySelector('[data-pin]').onclick=()=>{baseline=current;recalc();a.querySelector('.msg').textContent='Baseline saved for this session. Change an input to compare.'};
    a.querySelector('[data-reset]').onclick=()=>{fields.forEach(f=>f.value=f.defaultValue);baseline=null;a.querySelector('.msg').textContent='Example restored.';recalc();};
    a.querySelector('[data-share]').onclick=()=>copy(urlFor(a,'shared').href,a);
    a.querySelector('[data-result]').onclick=()=>copy(a.querySelector('summary').textContent+'\n'+fields.map(f=>f.labels[0].textContent.trim()+': '+f.value).join('\n')+'\nResult: '+fmt.format(current)+' '+a.dataset.unit+'\n'+urlFor(a,'shared').href,a);
    a.querySelector('[data-embed]').onclick=()=>{const u=urlFor(a,'embed');u.searchParams.set('embed','1');copy('<iframe src="'+u.href.replaceAll('&','&amp;')+'" title="'+a.querySelector('summary').textContent.replaceAll('"','&quot;')+'" loading="lazy" width="100%" height="680" style="border:0"></iframe>',a)};
    a.querySelectorAll('[data-store]').forEach(link=>{const u=new URL(link.href);u.searchParams.set('ct','fa-'+source);link.href=u.href;});
    a.querySelectorAll('[data-sale]').forEach(link=>{const u=new URL(link.href);u.searchParams.set('utm_medium',source);link.href=u.href;});
    recalc();
  });
  if(articles.length){followHash();window.addEventListener('hashchange',followHash);}
})();