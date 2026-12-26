(() => {
 const section = document.querySelector('main');
 const setStatus = (box,msg) => {box.querySelector('.status').textContent=msg};
 function fields(box){return Object.fromEntries([...box.querySelectorAll('input[data-label]')].map(el=>[el.dataset.label,el.value.trim()]));}
 function draft(box){const values=fields(box);return box.dataset.text.replace(/\{([^={}]+)=([^{}]+)\}/g,(_,key)=>values[key] || '['+key+']');}
 function refresh(box){box.querySelector('.draft').textContent=draft(box);}
 async function copy(text){
   if(navigator.clipboard && window.isSecureContext){try{await navigator.clipboard.writeText(text);return true}catch(_){}}
   const t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.left='-999px';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();return ok;
 }
 function csvCell(v){v=String(v);if(/^\s*[=+@\-\t\r]/.test(v))v="'"+v;return '"'+v.replaceAll('"','""')+'"';}
 function download(data,type,name){const href=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=href;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(href),5000);}
 function openHash(){const el=document.getElementById(location.hash.slice(1));if(el && el.matches('details')){el.open=true;el.scrollIntoView({block:'start'});}}
 openHash();window.addEventListener('hashchange',openHash);
 section.addEventListener('input',e=>{const box=e.target.closest('.editor');if(box){refresh(box);setStatus(box,'');}});
 section.addEventListener('click',async e=>{
   const b=e.target.closest('button[data-action]');if(!b)return;const box=b.closest('.editor');const id=box.closest('details').id;
   const values=fields(box);const action=b.dataset.action;const v=draft(box);
   if(action==='reset'){for(const i of box.querySelectorAll('input'))i.value=i.defaultValue;refresh(box);setStatus(box,'Example restored.');}
   if(action==='copy'){setStatus(box,await copy(v)?'Draft copied.':'Select the draft above to copy it.');}
   if(action==='link'){const u=new URL(document.querySelector('link[rel=canonical]').href);u.searchParams.set('via','friend');u.hash=id;setStatus(box,await copy(u.href)?'Template link copied. Your entries stay here.':'Link: '+u.href);}
   if(action==='save'){download(v+'\n','text/plain;charset=utf-8',id+'.txt');setStatus(box,'Text file prepared.');}
   if(action==='csv'){const rows=[Object.keys(values),Object.values(values)];download('\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n','text/csv;charset=utf-8',id+'.csv');setStatus(box,'CSV prepared.');}
   if(action==='speak'){if(!('speechSynthesis' in window)){setStatus(box,'Speech is unavailable here. A partner can read the sentence aloud.');return;}const voice=speechSynthesis.getVoices().find(v=>v.localService && /^en([_-]|$)/i.test(v.lang));if(!voice){setStatus(box,'No on-device English voice is available. A partner can read the line aloud.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(v);u.voice=voice;u.lang='en-US';u.rate=.84;u.onerror=()=>setStatus(box,'Speech is unavailable on this device. A partner can read the line aloud.');speechSynthesis.speak(u);}
 });
 const via=new URLSearchParams(location.search).get('via');
 const tag={friend:'pass-peer26',rss:'pass-feed26',workshop:'pass-workshop26',bookcart:'pass-book26'}[via];
 if(tag){for(const a of document.querySelectorAll('.stores a')){const u=new URL(a.href);u.searchParams.set('ct',tag);a.href=u.href;}}
 if(tag){
   const here=new URL(document.querySelector('link[rel=canonical]').href);
   const folder=new URL('.',here).href;
   for(const link of document.querySelectorAll('a[href]')){
     const raw=link.getAttribute('href');
     if(!raw || raw.startsWith('#'))continue;
     const dest=new URL(raw,here);
     if(dest.href.startsWith(folder) && !dest.searchParams.has('via')){
       dest.searchParams.set('via',via);link.setAttribute('href',dest.href);
     }
   }
 }
 const search=document.querySelector('#filter');if(search){search.addEventListener('input',()=>{const term=search.value.toLowerCase().trim();document.querySelector('#browse').hidden=!!term;let n=0;for(const el of document.querySelectorAll('[data-search]')){el.hidden=!el.dataset.search.toLowerCase().includes(term);if(!el.hidden)n++;}document.querySelector('#found').textContent=n+' matches';});}
})();
