const $=id=>document.getElementById(id)
function match(q,a){
q=q.trim().toLowerCase().replace(/^psalms /,'psalm ').replace(/\s*:\s*/,':')
let m=q.match(/^(.+?) (\d+)(?::(\d+))?$/)
if(!m)return a.textContent.toLowerCase().includes(q)
let [book,c,v,w]=a.dataset.range.split('|')
return book.toLowerCase()===m[1]&&+c===+m[2]&&(!m[3]||(+v<=+m[3]&&+m[3]<=+w))
}
const rows=[...document.querySelectorAll('[data-range]')]
function filter(){
let n=0
for(let row of rows){row.hidden=!match($('lookup').value,row);if(!row.hidden)n++}
for(let s of document.querySelectorAll('.shelf'))s.hidden=!s.querySelector('[data-range]:not([hidden])')
$('result').textContent=n?n+' matching '+(n===1?'passage':'passages'):'No match here. Try a book name or a shorter phrase.'
}
$('lookup').oninput=filter
function jump(){
let a=$(location.hash.slice(1))
if(!a)return
$('lookup').value='';filter()
requestAnimationFrame(()=>a.scrollIntoView())
}
window.addEventListener('hashchange',jump)
jump()
if($('daily'))$('daily').href=rows[Math.floor(Date.now()/86400000)%rows.length].href
document.addEventListener('click',async e=>{
const b=e.target.closest('button[data-do]')
if(!b)return
const a=b.closest('article'),name=a.querySelector('h2').textContent,url=location.href.split('#')[0]+'#'+a.id
const action=b.dataset.do
if(action==='print'){document.querySelectorAll('.printing').forEach(c=>c.classList.remove('printing'));a.classList.add('printing');document.body.classList.add('one');window.print();document.body.classList.remove('one');return}
let text='Read '+name+' together? Choose one activity and I’ll take the other. What did each of us notice?'
if(action==='copy')text=name+'\n'+a.querySelector('textarea').value.trim()
try{
if(action==='share'&&navigator.share){await navigator.share({text,url});return}
await navigator.clipboard.writeText(text+'\n'+url)
b.textContent=action==='copy'?'Notes copied':'Invite copied'
}catch(err){if(err.name!=='AbortError')prompt('Copy this',text+'\n'+url)}
})