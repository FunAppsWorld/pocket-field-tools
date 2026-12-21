const $=id=>document.getElementById(id), links=[...document.querySelectorAll('[data-grid]')]
let active
function play(){
const l=links.find(a=>a.hash===location.hash)||links[0]
if(!l)return
active=l
const {grid,words,ref,solution,story}=l.dataset, paths=JSON.parse(solution), found=new Set()
let start=null
$('scene').textContent=l.querySelector('b').textContent
$('read').textContent=ref+' ↗'
$('read').href='https://www.biblegateway.com/passage/?search='+encodeURIComponent(ref)
$('story').href=story
$('next').href=links[(links.indexOf(l)+1)%links.length].hash
$('page').textContent=l.href
$('url').href=l.href
$('url').textContent='Share this puzzle'
$('status').textContent='0 of 5 found'
$('key').open=false
$('reward').hidden=true
$('grid').replaceChildren()
$('words').replaceChildren()
$('answers').replaceChildren()
let list=words.split(' '),names=list.map((w,i)=>{
let t=document.createElement('span');t.textContent=w;$('words').append(t)
let answer=document.createElement('li'),p=paths[i],coord=k=>'R'+(1+Math.floor(k/9))+' C'+(k%9+1)
answer.textContent=w+' · '+coord(p[0])+' → '+coord(p[p.length-1]);$('answers').append(answer)
return t})
const cells=[...grid].map((c,i)=>{
let b=document.createElement('button');b.textContent=c;b.setAttribute('aria-label',c+' row '+(Math.floor(i/9)+1)+' column '+(i%9+1))
b.onclick=()=>{
if(start===null){start=i;b.classList.add('first');$('status').textContent='Now tap the last letter.';return}
cells[start].classList.remove('first')
let n=paths.findIndex(p=>(p[0]===start&&p.at(-1)===i)||(p[0]===i&&p.at(-1)===start))
start=null
if(n<0){$('status').textContent='Try another pair of letters.';return}
found.add(n);paths[n].forEach(k=>cells[k].classList.add('hit'));names[n].className='done'
$('status').textContent=list[n]+' · '+found.size+' of 5 found'
if(found.size===5){$('reward').hidden=false;$('status').textContent='All five found! Read the passage below.'}
}
$('grid').append(b);return b})
$('hint').onclick=()=>{
let n=paths.findIndex((p,j)=>!found.has(j));if(n<0)return
if(start!==null)cells[start].classList.remove('first')
start=null;cells[paths[n][0]].click();$('status').textContent='Find the end of '+list[n]+'.'}
if(location.hash)$('game').scrollIntoView()
}
if(links.length){
play();window.onhashchange=play
$('print').onclick=()=>window.print()
$('url').onclick=async e=>{e.preventDefault();let url=active.href
try{if(navigator.share)await navigator.share({url,text:'Can you spot five hidden words in '+active.dataset.ref+'?'});else{await navigator.clipboard.writeText(url);$('url').textContent='Link copied'}}catch(err){if(err.name!=='AbortError')prompt('Copy the puzzle link',url)}}
}
const q=$('filter')
if(q)q.oninput=()=>{let n=0;document.querySelectorAll('.list a').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(q.value.trim().toLowerCase());if(!a.hidden)n++});$('count').textContent=n+' puzzles'}
if($('daily')){const all=document.querySelectorAll('.list a');$('daily').href=all[Math.floor(Date.now()/86400000)%all.length].href}