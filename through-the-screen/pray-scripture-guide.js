(function(){'use strict';
const cards=[...document.querySelectorAll('[data-exercise]')],filter=document.querySelector('#prayer-filter'),count=document.querySelector('#prayer-count');
if(filter){filter.disabled=false;filter.addEventListener('input',()=>{const tokens=filter.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let n=0;for(const c of cards){const txt=c.querySelector('.card-text').textContent.toLowerCase();c.hidden=!tokens.every(t=>txt.includes(t));if(!c.hidden)n++;}count.textContent=n+' of '+cards.length+' exercises';});}
const editor=document.getElementById('prayer-draft'),field=editor?.querySelector('textarea');let original=null;
if(editor&&field&&typeof editor.showModal==='function'){
 const save=editor.querySelector('[data-save]'),status=editor.querySelector('[data-editor-status]'),heading=editor.querySelector('h2'),inspect=editor.querySelector('#writing-prompt'),ref=editor.querySelector('#writing-ref'),model=editor.querySelector('#writing-model');
 let active=null;for(const button of document.querySelectorAll('[data-write]')){button.hidden=false;button.addEventListener('click',()=>{active=button.closest('[data-exercise]');original=button;heading.textContent='Pray '+active.querySelector('[data-ref]').textContent;inspect.textContent=active.querySelector('[data-lookup]').textContent;ref.href=active.querySelector('[data-ref]').href;model.textContent=active.querySelector('[data-model]').textContent;model.closest('details').open=false;field.value='';status.textContent='';save.disabled=true;editor.showModal();});}
 field.addEventListener('input',()=>{save.disabled=!field.value.trim();status.textContent='';});
 editor.querySelector('[data-close]').addEventListener('click',()=>editor.close());
 editor.addEventListener('close',()=>{field.value='';original?.focus({preventScroll:true});active=null;});
 save.addEventListener('click',()=>{if(!active||!field.value.trim())return;const blob=new Blob(['My prayer · '+active.querySelector('[data-ref]').textContent+'\n\n'+field.value.trim()+'\n'],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='my-prayer-'+active.id+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='Text file ready. No prayer was sent.';});
}
for(const card of cards){
 const share=card.querySelector('[data-share]'),status=card.querySelector('[data-status]'),copy=card.querySelector('[data-fallback]'); if(!share||!status)continue;
 share.hidden=false;share.addEventListener('click',async()=>{const url=new URL(location.href);url.hash=card.id;url.search='';copy.hidden=true;try{if(navigator.share){await navigator.share({title:card.querySelector('h2').textContent+' · Pray Scripture',url:url.href});status.textContent='Share sheet opened.';}else{await navigator.clipboard.writeText(url.href);status.textContent='Blank exercise link copied. No prayer text is included.';}}catch(err){if(err.name==='AbortError')return;copy.hidden=false;copy.value=url.href;copy.select();status.textContent='Select and copy this blank exercise link.';}});
}
})();