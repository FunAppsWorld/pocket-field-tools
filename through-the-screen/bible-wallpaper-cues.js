(function(){'use strict';
const dialog=document.querySelector('#wall-editor'); if(!dialog||!window.drawForgedWallpaper||typeof dialog.showModal!=='function')return;
const canvas=dialog.querySelector('canvas'),heading=dialog.querySelector('#wall-title'),caption=dialog.querySelector('#wall-caption'),save=dialog.querySelector('#wall-save'),share=dialog.querySelector('#wall-share'),notice=dialog.querySelector('#wall-status'),copy=dialog.querySelector('#wall-manual');
let active=null,theme='ember',origin=null;
const render=()=>{if(active){window.drawForgedWallpaper(canvas,active.title,active.cue,active.ref,theme);canvas.setAttribute('aria-label',active.cue+' · '+active.ref+' · '+theme);}};
function setTheme(t){theme=t;for(const v of dialog.querySelectorAll('[data-theme]'))v.setAttribute('aria-pressed',String(v.dataset.theme===t));render();}
function open(card,trigger){active={id:card.id,title:card.querySelector('h2').textContent,cue:card.querySelector('.cue').textContent,ref:card.querySelector('.ref').textContent};origin=trigger;
heading.textContent=active.title;caption.textContent=active.cue+' · '+active.ref+' (original cue, not a Scripture quote)';notice.textContent='';copy.hidden=true;setTheme(theme);dialog.showModal();}
for(const btn of document.querySelectorAll('button[data-wall]')){btn.hidden=false;btn.addEventListener('click',()=>open(btn.closest('[data-wall-card]'),btn));}
for(const v of dialog.querySelectorAll('[data-theme]'))v.addEventListener('click',()=>setTheme(v.dataset.theme));
for(const el of dialog.querySelectorAll('[data-close],[data-exit-preview]'))el.addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{origin?.focus({preventScroll:true});});
save.addEventListener('click',()=>{if(!active)return;const filename='forged-'+active.id+'-'+theme+'.png';notice.textContent='Preparing your PNG…';try{
 canvas.toBlob(blob=>{if(!blob){notice.textContent='Could not create the PNG. Try reopening the preview.';return;}
 const blobUrl=URL.createObjectURL(blob),a=document.createElement('a');a.href=blobUrl;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(blobUrl),60000);notice.textContent='PNG ready. On iPhone, save the image to Photos before setting it as wallpaper.';},'image/png');
 }catch{notice.textContent='Download unavailable in this browser.';}});
share.addEventListener('click',async()=>{if(!active)return;const u=new URL(location.href);u.search='';u.hash=active.id;try{if(navigator.share){await navigator.share({title:active.title+' · Bible wallpaper',url:u.href});notice.textContent='Share sheet opened.';}else{await navigator.clipboard.writeText(u.href);notice.textContent='Wallpaper link copied.';}}catch(e){if(e.name==='AbortError')return;copy.hidden=false;copy.value=u.href;copy.select();notice.textContent='Select and copy this link.';}});
const field=document.querySelector('#filter'),count=document.querySelector('#count'),found=[...document.querySelectorAll('[data-wall-card]')];if(field){field.disabled=false;field.addEventListener('input',()=>{let n=0;const q=field.value.trim().toLowerCase().split(/\s+/).filter(Boolean);for(const row of found){const content=row.querySelector('.info').textContent.toLowerCase();row.hidden=!q.every(s=>content.includes(s));if(!row.hidden)n++;}count.textContent=n+' of '+found.length+' wallpapers';});}
})();