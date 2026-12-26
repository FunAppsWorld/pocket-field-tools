(()=>{
const $=id=>document.getElementById(id)
const links=[...document.querySelectorAll('.catalog a')]
if($('query')){
$('query').oninput=()=>{
let total=0
for(let link of links){link.hidden=!link.textContent.toLowerCase().includes($('query').value.trim().toLowerCase());if(!link.hidden)total++}
$('count').textContent=total?total+' cards':'No match. Try a name or a book.'
}
$('today').href=links[Math.floor(Date.now()/86400000)%links.length].href
return
}
const cards=[...document.querySelectorAll('article')]
let current,timer,deadline,seen=new Map()
const url=()=>location.href.split('#')[0]+'#'+current.id
function score(){
$('score').textContent=[...seen.values()].filter(Boolean).length+' guessed · '+seen.size+' played'
}
function loadCard(){
clearInterval(timer)
$('timerButtons').hidden=true
current=cards.find(c=>c.id===location.hash.slice(1))||cards[0]
$('number').textContent='Card '+(cards.indexOf(current)+1)+' of '+cards.length
$('prompt').hidden=true
$('result').hidden=true
$('ready').hidden=false
$('share').textContent='Share hidden card'
$('catalog').open=false
$('clock').textContent=''
$('copy').textContent='Copy score'
score()
if(location.hash)$('stage').scrollIntoView()
}
function end(success){
clearInterval(timer)
if(!$('result').hidden)return
seen.set(current.id,success)
score()
$('timerButtons').hidden=true
$('clock').textContent=success?'Guessed!':'Round over'
$('result').hidden=false
}
function play(){
$('ready').hidden=true
$('prompt').hidden=false
$('timerButtons').hidden=false
$('prompt').replaceChildren(current.cloneNode(true))
$('prompt').firstChild.removeAttribute('id')
const seconds=Number($('seconds').value)
if(!seconds){$('clock').textContent='Untimed';return}
deadline=Date.now()+seconds*1000
function tick(){let t=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('clock').textContent=t+'s';if(!t)end(false)}
tick();timer=setInterval(tick,250)
}
function next(shuffle){
let choices=cards.filter(c=>!seen.has(c.id)&&c!==current)
if(!choices.length){choices=cards.filter(c=>c!==current)}
const pick=shuffle?choices[Math.floor(Math.random()*choices.length)]:choices.find(c=>cards.indexOf(c)>cards.indexOf(current))||choices[0]
location.hash=pick.id
}
$('start').onclick=play
$('won').onclick=()=>end(true)
$('pass').onclick=()=>end(false)
$('next').onclick=()=>next(false)
$('shuffle').onclick=()=>next(true)
$('reset').onclick=()=>{seen.clear();loadCard()}
$('print').onclick=()=>window.print()
async function send(b,msg,share){
try{if(share&&navigator.share){await navigator.share({text:msg,url:url()});return}
await navigator.clipboard.writeText(msg+' '+url());b.textContent='Copied!'}catch(e){if(e.name!=='AbortError')prompt('Copy this challenge',msg+' '+url())}
}
$('share').onclick=e=>send(e.target,'Can your team guess this Bible story in 60 seconds?',true)
$('copy').onclick=e=>send(e.target,'Bible charades · '+$('score').textContent+'. Try the last card:',false)
window.addEventListener('hashchange',loadCard)
document.documentElement.classList.add('enhanced')
loadCard()
})()