const all=[...document.querySelectorAll('article details')],search=document.querySelector('input')
function focusCard(){
const node=document.getElementById(location.hash.slice(1))
if(!node)return
if(node.tagName==='DETAILS'){
node.open=true
node.closest('article').querySelectorAll('details').forEach(d=>{if(d!==node)d.open=false})
}
requestAnimationFrame(()=>node.scrollIntoView())
}
window.addEventListener('hashchange',focusCard)
focusCard()
if(search)search.oninput=()=>{
let n=0
document.querySelectorAll('section').forEach(s=>{
let k=0
s.querySelectorAll('div').forEach(a=>{a.hidden=!((s.querySelector('h2').textContent+' '+a.textContent).toLowerCase().includes(search.value.toLowerCase().trim()));a.style.display=a.hidden?'none':'';if(!a.hidden)k++})
s.hidden=!k;n+=k
})
document.querySelector('output').textContent=n?n+' matches':'Try a shorter phrase like job, dad or Christmas.'
}
all.forEach(d=>{
const url=location.href.split('#')[0]+'#'+d.id
d.querySelector('summary').onclick=()=>{if(!d.open){history.replaceState(null,'','#'+d.id);d.closest('article').querySelectorAll('details').forEach(x=>{if(x!==d)x.open=false})}else history.replaceState(null,'',location.pathname)}
d.querySelectorAll('button').forEach((b,i)=>b.onclick=async()=>{
const msg=d.querySelector('blockquote').innerText
try{
if(i&&navigator.share){await navigator.share({title:document.title,text:'One minute, one Bible passage. What would you do?',url});return}
await navigator.clipboard.writeText(i?url:msg)
b.textContent=i?'Link copied':'Copied'
}catch(e){if(e.name!=='AbortError')prompt('Copy this',i?url:msg)}
})
})