(()=>{
'use strict'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const params=new URLSearchParams(location.search), base=new URL('./',location.href).href
const stash=(id,v)=>{try{if(v!==undefined)localStorage.setItem('vk1'+id,JSON.stringify(v));return JSON.parse(localStorage.getItem('vk1'+id))}catch{return null}}
async function send(txt,target,native=false){
 let out=target.closest('article,section,main').querySelector('.receipt')
 if(native&&navigator.share){try{await navigator.share({text:txt});return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(txt);out.textContent='Copied. Ready to share.'}catch{let el=document.createElement('textarea');el.readOnly=true;el.value=txt;target.parentElement.after(el);el.select();out.textContent='Select and copy this text.'}
}
$$('[data-copy]').forEach(b=>b.onclick=()=>send(b.dataset.copy,b))
if(!$('#board'))return
const d=JSON.parse($('#data').textContent), daily=dailyMode(), now=Math.floor(Date.now()/86400000)
function dailyMode(){return document.body.dataset.daily==='yes'}
let date=Number(params.get('day')); if(!Number.isInteger(date)||date<20700||date>now)date=now
let idx=daily?((date*47+5)%d.length):0, x=d[idx], phrase=x.text.toUpperCase(), letters=[...new Set(phrase.replace(/[^A-Z]/g,''))]
const role=['a','b'].includes(params.get('key'))&&!daily?params.get('key'):'',frame=self!==top,via=params.get('via')
if(frame)document.body.classList.add('frame')
let wordleverse=false, gameSpa=via==='gamespa'
// Puzzlday suppresses referrers and includes this exact marker on its Play link.
let puzzlday=params.getAll('utm_source').length===1 && params.get('utm_source')==='puzzlday.com'
try {
 const ref=new URL(document.referrer)
 gameSpa=gameSpa || (ref.protocol==='https:' && ['gamespa.games','www.gamespa.games'].includes(ref.hostname))
 wordleverse=ref.protocol==='https:'&&['wordleverse.net','www.wordleverse.net'].includes(ref.hostname)
} catch {}
const webAppsDirectory=via==='web-apps-directory'
// Keep confirmed game directory referrals together, even after solving the puzzle.
let directory=''
if(daily&&!frame&&!gameSpa&&!wordleverse){
 if(!via && puzzlday)directory='vkPuzzlday'
 else if(via==='gamescope')directory='vkGameScope'
 else if(!via)try{
  const ref=new URL(document.referrer)
  if(ref.origin==='https://gamescopeai.vercel.app')directory='vkGameScope'
  if(['https://boredombash.com','https://www.boredombash.com'].includes(ref.origin))directory='vkBash'
 }catch{}
}
const channel=directory?directory:role?'vkHost'+x.n:gameSpa?'vkGameSpa':frame?'vkEmbed':via==='share'?'vkShare':webAppsDirectory?'vkWebApps':via==='desk'?'vkDesk':via==='recall'?'vkRecall':daily?(wordleverse?'vkWordleverse':'vkDaily'):'vkStudy'
$$('.apple').forEach(a=>{let u=new URL(a.href);u.searchParams.set('ct',channel);a.href=u.href;if(frame){a.target='_blank';a.rel='noopener'}})
function routePreview(a, campaign) {
 if(!a || !daily)return
 const slug = campaign==='vkWordleverse'?'wordleverse':campaign.slice(2).toLowerCase()
 const url = new URL(a.href)
 url.searchParams.set('from','verse-key-'+slug)
 a.href=url.href
 if(frame){a.target='_blank';a.rel='noopener'}
}
$$('a[href$="forged-daily-bible-for-men.html#day-one-preview"]').forEach(a=>routePreview(a,channel))
const id=daily?'d'+date:'s'+x.n+role, link=base+(daily?'?day='+date+'&via=share':x.slug+'?via=share')
let seed=daily?date:6301+Number(x.n)*103
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ',pool=abc.split('')
for(let i=25;i>0;i--){let j=Math.floor(random()*i);[pool[i],pool[j]]=[pool[j],pool[i]]}
const enc=c=>pool[abc.indexOf(c)]
let done=stash(id)||{got:[],mistakes:0,hints:0,miss:{},shown:false}
const sorted=[...letters].sort((a,b)=>phrase.split(b).length-phrase.split(a).length)
if(!done.got.length)done.got=sorted.slice(0,letters.length<8?1:2)
let cur=letters.find(c=>!done.got.includes(c))
if(daily){
 $('#stamp').textContent=new Date(date*86400000).toISOString().slice(0,10)+'  /  '+(date===now?'Daily puzzle':'Shared edition')
 $('#time').textContent=date===now?'Everyone gets the same code until midnight UTC.':'You’re playing a saved edition. The new puzzle is on the Daily tab.'
 $('#next').href=x.slug
 $('#next').textContent='Try the '+x.ref.split(' ').slice(0,-1).join(' ')+' study →'
}
if(role){
 $('#duo').hidden=false;$('#side').textContent='Key '+role.toUpperCase()+'  /  Two readers'
 $('#givens').textContent=sorted.slice(done.got.length && letters.length<8?1:2).filter((_,i)=>i%2===(role==='a'?0:1)).map(c=>enc(c)+' → '+c).join('   ·   ')
 $('#other').onclick=e=>send('I have half the key. Can you talk me through yours? '+base+x.slug+'?key='+(role==='a'?'b':'a'),e.currentTarget,true)
}
// Keep the optional devotional inside the result, including embedded rounds.
function phoneOption(parent){
 if(!parent || !matchMedia('(min-width: 760px) and (pointer: fine)').matches)return
 const codes={"spa":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACNElEQVR42u1awWoEUQzS0v//ZXuIyXu09LBsBlqwe+gy48kNxphQeOHvA0EHHXTQQf8N9CcAsL4LBEQAqofngZ+FwRW+oWFdFEUKhHCxX2/D4A7fVcwopnWYPlwrDD6BFgiCJCgSZGtNGHwEzSIcYimJwskjeqKRlRKWkhRQ1HkbBt9HQ5oi1i+fAwyDK/V9q4aoqnPKAqMwuO2/y4xItIToNoE8P0kYfBdNXX6PYtlC/wJqH24dD4Nb+i3XsFSeRBAkP4l+r/sTCNQ4Etc8VRO96zwMbumJsxJxiG1b2C2UyU920SLtTI6U0FozM34YXNLvkvBvyt3/4K/R7zV/IuvKHU45j3XNM3qymg86eKWDkyKb88YOPQwu9UuxvQlRJvxktFfNh8ElPeGRDqtHt88a8KMnq2hnsOSJTsTxgyAzzy/v0wjVrrKlhKqJpwee6MlqfZfb7iZZnnvMiZtoGNybLzUtswodPBHWjPthcAdtjie0gqu8Oql8GBEGN/23uWWTjl4VOwOPfq/Ol90bZ9zkbC9HdcLgGpol1BpPaCEnAZLdRsPgHvqcQhw5UV20iYgfxH4+WCGhteNeFCv7nVU/+EPMp4HOlJ/63r+PVW0bHM+aclCdpoTB3ftYzrpShETLd/zJQ/exszOua00HKedYNgwuozXjfbfLviNMPvgE2h1Soy69K2bm+VW0pGufRqeCdSFBtP0Og0v6zVHxyUwoiL3eiX4/4r/DSdBBBx30v0F/Aadxc46vGYEaAAAAAElFTkSuQmCC","word":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACM0lEQVR42u2ayarcUAxEq0L+/5dPFhpssgvI8ALVmJ5cq9Nq3dJg9A+PX4o66qijjvpnqH9Lkus9MhaSZKR++9wNwSPezViShSUkU5jN624IXqltzzcgG5nXrzB3Q/BYDZKlYm3LhMkH+WQf7nRSgY3lEPyC9yCmICNLYo5PQvCW90Qxkz9MH5g0+xC8Uf+VoJ+w9qAmBK/VlixbNmIiuw5M5MT3tZq51KEtGRmofF4/SAhe5ZNm/LhCM99vrZn68jR/u8t5vMUlbQnZyj4Ej/K3xdoQ2+xnhraTT07VNuO0Kchjy5HXJ4bgjbqOSHdWkQV+GZU5LkPwKH/vs6emNFtkPlVQCB7lb+zB3dFeLhAwEnb84KV6TEld9QnPKenkkw/8INX0buPd457tGcZ/n9bzM8axcZXxTXxb4ITgqXp6U5YBjxPf2icEL/N3p41GawsQ21RpxxiCupoX+9U0kegJZh2bKH7wVM0OiF0jzE4v3jOzX0LwSF1226/Vh5dLfDrgIXjkB61XKGu3fuYUdfzgrR+EriE9zZKa9my9k37Vaf7ulqxmveqZYVZPNn7wdr6jB+5Ul+MNH4Megkd+kOepDMoO56cGIv2TD/ZjaQe4c0vj/guk3vlgP3a6g8y5uYHv9E90vx+L3CEt2BGELZH4/mBf088uhPewpLsrIXiuZqwgQjWk10x8Et/3+7Fvj0ivJldzMP77i/1Y671O1Zm8FiUc//3FfmyYRB111FH/J+o/fSUlAa+RJE0AAAAASUVORK5CYII=","other":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWgAAAFoAQAAAABSnlx4AAACSElEQVR42u2bwQobQQxDpdL//2X1IGtmeiz1QgsKhGSzPr01sq1xKPzB6wca3ehGN7rR/0b0TwCgvwsARYGiCIEioOduCa7whkKdoigZOAb2uVuCS7xBQACTzPot5+duCe7xnpfTmfkuQlQJfsabSi4bs0rwG946H5PiAlww9WIvwR3evAmeUknl6t4twR3eevTE1yerqVdUSnCn/57mT6B0hVz+mfeRlODfRlND1CPO9CfKQxCIEZYS3ONtlZZF258DHULny/1oERJvnYyA+EdB1ZPd+VIzYY584+1LMtyX4FK0jmCctx+AJDfj06WU4Eo0bVIBVhTO2CMQBAjGWCnBnWgP7wf01EkbKBJO0SzBLT057qDbk8g5nOLR9RLc6gdvy32Mk6eCxpAtwZ1oSnRTYvFgWkLSsNXzhk09mbmSk84a0nFOyM7zu+eXmrMF3rMdZ/wZ9qsnm/3JTJGRdGmeQJ6F2p8s1sv4gc9BmsaiinXowBLcmXdODwin9ow7drLaf3/hn+A4gvbBmdWTM/+U4OL5pc9xCNnynqtoeg7pS3DN/46AzPZJiiWEe+xQgljzvwUxTbehnzkn030J/n20PVdBShcYU/bdPZkIleBSP/hstd1FiKxt4qxZleDqfuzxYJPjoAh64Kl+L9bL7Po4x89BGnBmzPLe349FbKtpWh7/pAS/iJ6K6YO0tOG4a0AluBtNK8rUR9kHlx3xEtzsv5UCyZPf948O7P7JJ/uxs7uWjcG7mlz9/qT/LpNGN7rRjf5von8BmoJirrYDsI0AAAAASUVORK5CYII="}
 const box=document.createElement('details')
 box.style.cssText='margin:12px 0;text-align:left'
 box.innerHTML='<summary style="cursor:pointer;font-weight:bold">Playing on a computer? Scan with your iPhone</summary><p>Open Camera and point it at this code to see FORGED in the App Store. The three-minute daily devotional is free. Optional extended journey: Day 1 free, Days 2–90 Premium.</p>'
 const img=new Image(180,180)
 img.alt='QR code for FORGED on the App Store'
 img.src=gameSpa?codes.spa:wordleverse?codes.word:codes.other
 img.style.cssText='display:block;max-width:100%;height:auto;image-rendering:pixelated'
 box.append(img)
 parent.append(box)
}
phoneOption($('#verse-key-store')?.parentElement)
function offerDayOne(){
 const result=$('#complete')
 if(!result || $('#vk-day-one'))return
 const panel=document.createElement('aside')
 panel.id='vk-day-one'
 panel.style.cssText='margin:16px 0 8px;border-top:1px solid var(--line);padding-top:15px'
 panel.innerHTML=`<div class="k">FORGED · Daily Bible for Men</div>
 <p style="margin:.45em 0 .8em"><strong>What’s one conversation you’ve been putting off?</strong> Take one brave step today with a free three-minute daily verse, meaning, action and prayer.</p>
 <div class="row"><a class="button" style="background:#ffc465;color:#101f22" href="https://apps.apple.com/app/id6794772046?pt=129123876&amp;ct=vkFinish&amp;mt=8">Try the free daily devotional ↗</a>
 <a href="../through-the-screen/forged-daily-bible-for-men.html#day-one-preview">Preview Day 1</a></div>
 <small>iPhone &amp; iPad · No account needed. Days 2–90 are paid. Verse Key stays free.</small>`
 // Distinguish a friend-shared puzzle’s completed route from a direct daily visit.
 let campaign=directory?directory:gameSpa?'vkFinishSpa':via==='share'?'vkFinishShare':webAppsDirectory?'vkFinishWebApps':'vkFinish'
 try{
  const host=new URL(document.referrer).hostname
  if(['gamespa.games','www.gamespa.games'].includes(host))campaign='vkFinishSpa'
  else if(wordleverse)campaign='vkFinishWord'
 }catch{}
 const url=new URL(panel.querySelector('a').href)
 url.searchParams.set('ct',campaign)
 panel.querySelector('a').href=url.href
 if(frame)panel.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener'})
 routePreview(panel.querySelector('a[href*="#day-one-preview"]'),campaign)
 phoneOption(panel)
 const old=$('#after-the-solve')
 if(daily && $('#daily-questions')){
  let prompt
  try{prompt=JSON.parse($('#daily-questions').textContent)[x.ref]}catch{}
  if(prompt){
   const reflection=document.createElement('div')
   reflection.className='vk-thought'
   const label=document.createElement('div')
   label.className='k'
   label.textContent='Take it into today'
   const question=document.createElement('p')
   question.textContent=prompt
   reflection.append(label,question)
   panel.querySelector('p').textContent='Try FORGED’s free three-minute daily devotional: verse, meaning, action and prayer.'
   panel.querySelector('small').textContent='iPhone & iPad · No account needed. Days 2–90 require Premium. The daily verse stays free.'
   panel.querySelector('a').textContent='Get FORGED · Free daily devotional ↗'
   panel.querySelector('a[href*="#day-one-preview"]').textContent='See a sample first'
   $('#passage').after(reflection,panel)
   old?.remove()
   return
  }
 }
 if(old)old.replaceWith(panel)
 else result.append(panel)
}
let tiles=[]
function draw(){
 $('#board').replaceChildren();tiles=[]
 for(let word of phrase.split(' ')){
  let w=document.createElement('span');w.className='word'
  for(let c of word){
   if(!abc.includes(c)){let m=document.createElement('span');m.className='mark';m.textContent=c;w.append(m);continue}
   let b=document.createElement('button');b.className='tile';b.innerHTML='<small>'+enc(c)+'</small><b></b>'
   b.onclick=()=>{if(!done.got.includes(c)){cur=c;paint()
    if(daily && $('#keys').getBoundingClientRect().bottom>innerHeight)$('#keys').scrollIntoView({block:'nearest'})
   }}
   tiles.push([b,c]);w.append(b)
  }
  $('#board').append(w)
 }
 for(let c of abc){let b=document.createElement('button');b.textContent=c;b.className='guess';b.onclick=()=>choose(c);$('#keys').append(b)}
 $('#keys').append($('#hint'));paint()
}
function paint(msg=''){
 let win=done.got.length===letters.length
 for(let [b,c] of tiles){let correct=done.got.includes(c)
  b.className='tile '+(correct?'yes':cur===c?'on':'')
  b.querySelector('b').textContent=correct?c:'·'
  b.setAttribute('aria-label','Code '+enc(c)+(correct?' reads '+c:cur===c?' selected':' blank'))
  b.disabled=correct
 }
 $$('.guess').forEach(b=>{b.disabled=done.got.includes(b.textContent);b.classList.toggle('bad',!!done.miss[cur]?.includes(b.textContent))})
 $('#bar').style.width=(done.got.length/letters.length*100)+'%'
 $('#score').textContent=done.got.length+' / '+letters.length+' letters'
 $('#stats').textContent='Misses '+done.mistakes+'  ·  Hints '+done.hints
 $('#feedback').textContent=win?'':msg||(daily?'Guess the letter under '+enc(cur)+' or tap Hint.':'Which letter goes under '+enc(cur)+'?')
 $('#entry').hidden=win;$('#complete').hidden=!win
 if(daily && $('#daily-questions')){
  const general=$('#verse-key-store')?.closest('.cta')
  if(general)general.hidden=win
  const extra=$('#complete a[href*="word-shift/"]')
  if(extra)extra.textContent='Try a Bible word puzzle →'
 }
 if(win){
  offerDayOne()
  const listen=$('#echo-after')
  if(listen && daily){
   listen.href='listen-and-repeat.html#v='+idx
   listen.textContent='Practise '+x.ref+' aloud →'
   listen.hidden=false
   if(frame){listen.target='_blank';listen.rel='noopener'}
  }
  $('#outcome').textContent=done.shown?'Key revealed':done.hints?'Cracked with hints':role?'Cracked together':'Cracked without hints'
  $('#verse').textContent=x.text;$('#passage').textContent=x.ref+' · World English Bible Updated'
  $('#context').href=x.source;$('#invite').textContent='Challenge a friend'
  if(!daily){$('#recall').hidden=false;$('#recall').href=x.game+'?via=recall'}
 }
 stash(id,done)
}
function choose(c,hint=false){
 if(!cur||done.got.includes(c))return
 if(c!==cur){if(!done.miss[cur])done.miss[cur]=[]
  if(!done.miss[cur].includes(c)){done.miss[cur].push(c);done.mistakes++}
  paint(enc(cur)+' isn’t '+c+'. Try another letter.');return}
 if(hint)done.hints++
 done.got.push(c);cur=letters.find(k=>!done.got.includes(k));paint()
 if(!cur)$('#complete').scrollIntoView({block:daily?'start':'nearest'})
}
$('#hint').onclick=()=>choose(cur,true)
$('#reveal').onclick=()=>{done.shown=true;done.got=letters.slice();cur=null;paint();$('#complete').scrollIntoView({block:daily?'start':'nearest'})}
$('#reset').onclick=()=>{$('#invite').textContent='Challenge a friend';done={got:sorted.slice(0,letters.length<8?1:2),mistakes:0,hints:0,miss:{},shown:false};cur=letters.find(c=>!done.got.includes(c));paint();$('#board').scrollIntoView({block:'nearest'})}
$('#invite').onclick=e=>{let finished=done.got.length===letters.length&&!done.shown;send('Verse Key'+(daily?' · '+new Date(date*86400000).toISOString().slice(0,10):' · '+x.ref)+'\n'+(finished?'Misses '+done.mistakes+' · Hints '+done.hints+(role?' · Pair round':'')+'\n':'')+'Can you crack the code without a hint? '+link,e.currentTarget,true)}
document.addEventListener('keydown',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&/^[a-z]$/i.test(e.key)&&!e.target.matches('textarea,input'))choose(e.key.toUpperCase())})
draw()
})();