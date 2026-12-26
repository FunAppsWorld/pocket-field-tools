(() => {
  const directory = new URL('.', document.currentScript.src);
  const desktop = matchMedia('(min-width: 760px) and (hover: hover) and (pointer: fine)');
  const language=document.documentElement.lang.split('-')[0];
  const words = ({
    en:['Scan for iPhone','Open on iPhone','Point your iPhone camera at the code to open the App Store.','Close','Open the App Store link','Loading code…','Use the App Store link below.'],
    fr:['Scanner pour iPhone','Ouvrir sur iPhone','Visez le code avec l’appareil photo de votre iPhone pour ouvrir l’App Store.','Fermer','Ouvrir le lien App Store','Chargement du code…','Utilisez le lien App Store ci-dessous.'],
    es:['Escanear para iPhone','Abrir en iPhone','Apunta la cámara del iPhone al código para abrir el App Store.','Cerrar','Abrir el enlace del App Store','Cargando el código…','Usa el enlace del App Store de abajo.']
  })[language]||['Scan for iPhone','Open on iPhone','Point your iPhone camera at the code to open the App Store.','Close','Open the App Store link','Loading code…','Use the App Store link below.'];
  let dataPromise,dialog,opener,version=0;
  const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('handoff.css',directory);document.head.append(style);
  function storeID(anchor){
    try{const url=new URL(anchor.href);return url.hostname==='apps.apple.com'&&url.pathname.match(/\/id(\d{8,12})\/?$/)?.[1];}catch{return null;}
  }
  function ensureDialog(){
    if(dialog)return;
    dialog=document.createElement('dialog');dialog.className='fw-scan-dialog';dialog.setAttribute('aria-labelledby','fw-scan-title');
    dialog.innerHTML='<form method="dialog"><button type="submit" class="fw-close"></button></form><span class="fw-overline"></span><h2 id="fw-scan-title"></h2><p class="fw-desc"></p><div class="fw-picture"></div><p class="fw-state" role="status"></p><a class="fw-fallback"></a>';
    dialog.querySelector('.fw-close').textContent=words[3];dialog.querySelector('.fw-overline').textContent=words[1];dialog.querySelector('.fw-desc').textContent=words[2];
    dialog.querySelector('.fw-fallback').textContent=words[4];dialog.addEventListener('close',()=>{version++;if(opener?.isConnected)opener.focus();});
    dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}};
    document.body.append(dialog);
  }
  async function show(id,anchor,button){
    ensureDialog();opener=button;const sequence=++version, picture=dialog.querySelector('.fw-picture'), state=dialog.querySelector('.fw-state');
    const fallback=dialog.querySelector('.fw-fallback');fallback.href=anchor.href;picture.replaceChildren();state.textContent=words[5];dialog.querySelector('h2').textContent='App Store';dialog.showModal();
    try{
      dataPromise??=fetch(new URL('codes.json',directory)).then(r=>{if(!r.ok)throw Error();return r.json()}).catch(e=>{dataPromise=null;throw e;});
      const record=(await dataPromise)[id];if(!record)throw Error();if(sequence!==version||!dialog.open)return;
      const [name,url,png]=record;dialog.querySelector('h2').textContent=name;fallback.href=url;const img=document.createElement('img');
      img.width=236;img.height=236;img.alt=name+' · QR';img.src='data:image/png;base64,'+png;picture.append(img);state.textContent='';
    }catch{if(sequence===version)state.textContent=words[6];}
  }
  function attach(root){
    if(!desktop.matches||typeof HTMLDialogElement==='undefined')return;
    const anchors=root.matches?.('a[href]')?[root]:root.querySelectorAll?.('a[href*="apps.apple.com"]')||[];
    for(const a of anchors){
      const id=storeID(a),parent=a.parentElement;
      if(!id||a.closest('.fw-scan-dialog')||!parent||parent.querySelector(':scope > .fw-scan[data-id="'+id+'"]'))continue;
      const peers=[...parent.children].filter(el=>el.tagName==='A'&&storeID(el)===id);
      const btn=document.createElement('button');btn.type='button';btn.className='fw-scan';btn.dataset.id=id;btn.textContent=words[0];
      btn.setAttribute('aria-haspopup','dialog');btn.onclick=()=>show(id,a,btn);(peers.at(-1)||a).after(btn);
    }
  }
  attach(document);
  new MutationObserver(records=>{for(const record of records)for(const el of record.addedNodes)if(el.nodeType===1&&!el.closest('.fw-scan-dialog'))attach(el)}).observe(document.body,{childList:true,subtree:true});
  desktop.addEventListener('change',()=>attach(document));
})();
