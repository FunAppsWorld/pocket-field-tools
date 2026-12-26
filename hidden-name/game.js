const cards=[...document.querySelectorAll('article')], el=id=>document.getElementById(id)
let total=0,hits=0
function show(){
const card=el(location.hash.slice(1))||cards[0]
if(!card||!cards.includes(card))return
cards.forEach(c=>c.hidden=c!==card)
el('jump').value=card.id
if(location.hash)card.scrollIntoView({block:'start'})
}
if(cards.length){
el('jump').onchange=e=>location.hash=e.target.value
window.onhashchange=show
show()
cards.forEach((card,i)=>{
const result=card.querySelector('details'),name=card.querySelector('strong').textContent,choices=[...card.querySelectorAll('.pick')],status=card.querySelector('output')
function finish(picked){
if(card.dataset.done){result.open=true;return}
card.dataset.done=1
const right=picked&&picked.textContent===name
if(picked){total++;if(right)hits++}
status.textContent=right?'Correct!':picked?'Good try. Here’s the answer.':'Answer revealed'
el('score').textContent=hits+' / '+total+' correct'
choices.forEach(b=>{b.disabled=true;if(b.textContent===name)b.classList.add('yes');else if(b===picked)b.classList.add('no')})
result.open=true
result.querySelector('summary').textContent='Answer and passage'
}
choices.forEach(b=>b.onclick=()=>finish(b))
result.ontoggle=()=>{if(result.open)finish(null)}
const hint=card.querySelector('.hint')
hint.onclick=()=>hint.textContent='First letter · '+name[0]
const share=card.querySelector('.share')
share.onclick=async()=>{
const url=location.href.split('#')[0]+'#'+card.id,text=card.querySelector('h2').textContent+' Who am I?'
try{if(navigator.share)await navigator.share({text,url});else{await navigator.clipboard.writeText(text+' '+url);share.textContent='Link copied'}}catch(e){if(e.name!=='AbortError')prompt('Copy this challenge',text+' '+url)}
}
})
}
const today=el('today')
if(today){const d=Math.floor(Date.now()/86400000)%235;today.href=document.querySelectorAll('section a')[d].href}