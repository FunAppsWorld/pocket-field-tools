'use strict'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const source=new URLSearchParams(location.search).get('src')
const sources={pin:'Pin',card:'Cards',feed:'Reader',partner:'Creators',press:'Media',yt:'Video',share:'Share',home:'Related',blog:'Blog'}
for(const a of all('[data-store]')){
 if(Object.hasOwn(sources,source)){
  const u=new URL(a.href)
  u.searchParams.set('ct','fgWatch'+sources[source])
  a.href=u
 }
}
for(const a of all('[data-related]')){
 if(Object.hasOwn(sources,source)) {const u=new URL(a.href);u.searchParams.set('src',source);a.href=u}
}
let pending
function tell(s){
 const n=$('#notice')
 n.textContent=s
 clearTimeout(pending)
 pending=setTimeout(()=>n.textContent='',3200)
}
async function copy(b,s,node){
 try{
  await navigator.clipboard.writeText(s)
  tell('Copied. Paste it wherever you like.')
 }catch(e){
  if(node.tagName==='TEXTAREA'){node.focus();node.select()}
  else {const r=document.createRange();r.selectNodeContents(node);getSelection().removeAllRanges();getSelection().addRange(r)}
  tell('Select Copy on your device to finish.')
 }
}
for(const b of all('[data-copy]')){
 b.addEventListener('click',()=>{const t=document.getElementById(b.dataset.copy); copy(b,t.value||t.textContent,t)})
}
for(const b of all('[data-filter]')){
 b.onclick=()=>{
  for(const k of all('[data-filter]'))k.setAttribute('aria-pressed',String(k===b))
  for(const x of all('[data-cat]')) x.hidden=b.dataset.filter!=='All'&&x.dataset.cat!==b.dataset.filter
  tell(all('[data-cat]:not([hidden])').length+' prayers')
 }
}
const share=$('#share')
if(share) share.onclick=async()=>{
 const u=document.querySelector('link[rel=canonical]').href+'?src=share'
 if(navigator.share){try{await navigator.share({title:$('h1').textContent,text:$('.prayer').textContent,url:u});return}catch(e){if(e.name==='AbortError')return}}
 const t=$('#manual'); t.hidden=false;t.value=$('.prayer').textContent+'\n'+u
 await copy(share,t.value,t)
}
const input=$('#partner')
if(input){
 function fill(){
  const raw=input.value.trim()
  let ok=/^https:\/\/influ\.to\/forged\/[A-Za-z0-9_-]{2,80}\/?$/i.test(raw)&&!/YOURCODE/i.test(raw)
  for(const a of all('[data-template]')){
   a.value=a.dataset.template.replace('[YOUR FORGED LINK]',ok?raw:'[YOUR FORGED LINK]')
   const b=document.querySelector('[data-copy="'+a.id+'"]')
   b.disabled=!ok
   b.textContent=ok?'Copy disclosed invitation':'Add your referral link above'
  }
  $('#status').textContent=ok?'Link format accepted. Check your code in InfluTo before sharing.':raw?'Use the complete https://influ.to/forged/… link from your dashboard.':'Your link stays on this device. Nothing is posted automatically.'
 }
 input.addEventListener('input',fill);fill()
}
