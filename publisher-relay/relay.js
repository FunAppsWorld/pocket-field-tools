
(() => {
 const src=new URLSearchParams(location.search).get('src');
 const channel=['rss','embed','partner','blog','social','share'].includes(src)?src:'site';
 for(const a of document.querySelectorAll('[data-region]')){
  const u=new URL(a.href);u.searchParams.set('ct','fw-rly-'+channel+'-'+a.dataset.region);a.href=u.href;
 }
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 let images;
 function fig(base64,title){
  const element=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption');
  img.alt='Scan for '+title;img.width=165;img.height=165;img.src='data:image/png;base64,'+base64;caption.textContent=title;
  element.append(img,caption);return element;
 }
 for(const a of document.querySelectorAll('.app[data-id]')){
  for(const control of a.querySelectorAll('button[data-task]')){
   control.addEventListener('click',async()=>{
    const id=a.dataset.id,task=control.dataset.task;
    if(task==='scan'){
     const box=a.querySelector('.scan'),state=a.querySelector('.qr-status');
     if(!box.hidden){box.hidden=true;control.textContent='Show scan codes';return;}
     try{images??=fetch('qr-data.json').then(res=>{if(!res.ok)throw Error('Codes unavailable');return res.json();});
      const pair=(await images)[id];
      box.replaceChildren(fig(pair.us,'U.S. App Store'),fig(pair.ca,'Canadian App Store'));
      box.hidden=false;control.textContent='Hide scan codes';state.textContent='';
     }catch{images=undefined;state.textContent='Scan codes are unavailable. Use the App Store links above.';}
     return;
    }
    const ref=new URL(a.querySelector('.entry-link').href);ref.searchParams.set('src',task==='link'?'share':'embed');
    let value=ref.href;
    if(task==='embed'){
     const title=a.querySelector('h3').textContent,frame=new URL('card.html',location.href);
     frame.searchParams.set('app',id);frame.searchParams.set('src','embed');
     value='<iframe src="'+esc(frame.href)+'" title="'+esc(title)+' app preview" width="100%" height="350" loading="lazy" style="border:0"></iframe>\n<p><a href="'+esc(ref.href)+'">Try '+esc(title)+' in your browser</a></p>';
    }
    const box=a.querySelector('.output');box.hidden=false;box.value=value;box.select();
    try{await navigator.clipboard.writeText(value);control.textContent='Copied';}catch{box.focus();box.select();}
   });
  }
 }
})();