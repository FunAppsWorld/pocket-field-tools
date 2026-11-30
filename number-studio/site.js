(() => {
 const root=document.querySelector('[data-model]');
 const format=x=>new Intl.NumberFormat('en-US',{maximumFractionDigits:3}).format(x);
 if(root){
  const model=JSON.parse(document.getElementById('model').textContent);
  const fields=Array.from(root.querySelectorAll('.num'));
  const btnCopy=root.querySelector('#copy'), message=root.querySelector('#status'), out=root.querySelector('#answer');
  const operations={Add:(a,b)=>a+b,Sub:(a,b)=>a-b,Mult:(a,b)=>a*b,Div:(a,b)=>a/b,neg:x=>-x,MIN:Math.min,MAX:Math.max,ABS:Math.abs,INT:Math.floor,MOD:(a,b)=>a-b*Math.floor(a/b),ROUND:(x,n)=>Math.sign(x)*Math.round((Math.abs(x)+Number.EPSILON)*10**n)/10**n};
  function compute(node,v){if(Array.isArray(node))return operations[node[0]](...node.slice(1).map(child=>compute(child,v)));return typeof node==='string'?v['ABC'.indexOf(node)]:node;}
  const valid=(v)=>v.every((x,i)=>Number.isInteger(x)&&x>=model.limits[i][0]&&x<=model.limits[i][1]);
  function read(){return fields.map(input=>input.value===''?NaN:Number(input.value));}
  function update(){
   const v=read(),good=valid(v);out.textContent=good?format(compute(model.tree,v)):'—';
   const error=root.querySelector('#error');error.textContent=good?'':fields.map((f,i)=>!f.validity.valid || !Number.isInteger(v[i])?model.labels[i]+' needs a whole number from '+model.limits[i][0]+' to '+model.limits[i][1]+'.':'').filter(Boolean).join(' ');
   btnCopy.disabled=!good;
   fields.forEach((f,i)=>f.setAttribute('aria-invalid',good||Number.isInteger(v[i])&&v[i]>=model.limits[i][0]&&v[i]<=model.limits[i][1]?'false':'true'));
   const compare=root.querySelector('#compare');compare.hidden=!good;if(!good)return;
   const field=Number(root.querySelector('#driver').value),[lo,hi]=model.limits[field];
   const step=Math.max(1,Math.round(Math.max(1,Math.abs(v[field]))*.15));
   let samples=[Math.max(lo,v[field]-step),v[field],Math.min(hi,v[field]+step)];
   samples=[...new Set(samples)];
   const results=samples.map(x=>{const attempt=v.slice();attempt[field]=x;return compute(model.tree,attempt);});
   const max=Math.max(...results.map(Math.abs),1);
   const rows=root.querySelector('#bars');rows.replaceChildren();
   for(const [idx,x] of samples.entries()){
    const el=document.createElement('li');const label=document.createElement('span'),bar=document.createElement('i'),val=document.createElement('b');
    label.textContent=format(x)+' '+model.units[field];bar.style.setProperty('--size',Math.min(100,Math.abs(results[idx])/max*100)+'%');
    if(x===v[field])el.classList.add('current');val.textContent=format(results[idx])+' '+model.resultUnit;el.append(label,bar,val);rows.append(el);
   }
  }
  const canonical=document.querySelector('link[rel=canonical]').href;
  const ref=new URLSearchParams(location.search).get('ref');
  const originLink=['pin','blog','directory'].includes(ref)?model.links.web.replace('ct=nm-web-','ct=nm-'+ref+'-'):model.links.web;
  function loadPreset(){
   const preset=new URLSearchParams(location.hash.slice(1)).get('v');
   if(preset && /^[+-]?\d+(,[+-]?\d+){2}$/.test(preset)){const v=preset.split(',').map(Number);if(valid(v)){fields.forEach((f,i)=>f.value=v[i]);root.querySelector('#app').href=model.links.shared;update();return;}}
   fields.forEach((f,i)=>f.value=model.defaults[i]);root.querySelector('#app').href=originLink;update();
  }
  loadPreset();window.addEventListener('hashchange',loadPreset);
  fields.forEach(f=>f.addEventListener('input',()=>{message.textContent='';root.querySelector('#manual').hidden=true;update();}));
  root.querySelector('#driver').addEventListener('change',update);
  root.querySelector('#reset').addEventListener('click',()=>{fields.forEach((f,i)=>f.value=model.defaults[i]);message.textContent='Example restored.';root.querySelector('#manual').hidden=true;update();});
  btnCopy.addEventListener('click',async()=>{const vals=read();if(!valid(vals))return;const url=canonical+'#v='+vals.join(',');try{await navigator.clipboard.writeText(url);message.textContent='Link copied with these three numbers.';}catch{const field=root.querySelector('#manual');field.hidden=false;field.value=url;field.focus();field.select();message.textContent='Copy the selected link.';}});
  if(new URLSearchParams(location.search).get('view')==='mini'){document.body.classList.add('mini');document.getElementById('app').target='_blank';root.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener';});}
  update();
 } else {
  const q=document.getElementById('query'),topic=document.getElementById('topic');if(!q||!topic)return;
  const cards=Array.from(document.querySelectorAll('.model-card'));function search(){const s=q.value.trim().toLocaleLowerCase();let n=0;cards.forEach(c=>{c.hidden=!c.textContent.toLocaleLowerCase().includes(s)||(topic.value&&c.dataset.topic!==topic.value);if(!c.hidden)n++;});document.getElementById('matches').textContent=n+' of '+cards.length+' calculators';}
  q.addEventListener('input',search);topic.addEventListener('change',search);search();
 }
 document.documentElement.classList.add('enhanced');
})();
