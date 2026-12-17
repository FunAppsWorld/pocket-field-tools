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
let wordleverse=false
try {
 const ref=new URL(document.referrer)
 wordleverse=ref.protocol==='https:'&&['wordleverse.net','www.wordleverse.net'].includes(ref.hostname)
} catch {}
const channel=role?'vkHost'+x.n:frame?'vkEmbed':via==='share'?'vkShare':via==='desk'?'vkDesk':via==='recall'?'vkRecall':daily?(wordleverse?'vkWordleverse':'vkDaily'):'vkStudy'
$$('.apple').forEach(a=>{let u=new URL(a.href);u.searchParams.set('ct',channel);a.href=u.href;if(frame){a.target='_blank';a.rel='noopener'}})
if(channel==='vkWordleverse') $$('a[href$="forged-daily-bible-for-men.html#day-one-preview"]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('from','verse-key-wordleverse');a.href=u.href})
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
function offerDayOne(){
 const result=$('#complete')
 if(!result || $('#vk-day-one'))return
 const panel=document.createElement('aside')
 panel.id='vk-day-one'
 panel.style.cssText='margin:16px 0 8px;border-top:1px solid var(--line);padding-top:15px'
 panel.innerHTML=`<div class="k">FORGED · Daily Bible for Men</div>
 <p style="margin:.45em 0 .8em"><strong>What’s one conversation you’ve been putting off?</strong> Start with Joshua 1:9. Take ten minutes to read, choose a brave first step and pray.</p>
 <div class="row"><a class="button" style="background:#ffc465;color:#101f22" href="https://apps.apple.com/app/id6794772046?pt=129123876&amp;ct=vkFinish&amp;mt=8">Try Day 1 free on the App Store ↗</a>
 <a href="../through-the-screen/forged-daily-bible-for-men.html#day-one-preview">Preview Day 1</a></div>
 <small>iPhone &amp; iPad · No account needed. Days 2–90 are paid. Verse Key stays free.</small>`
 let campaign='vkFinish'
 try{
  const host=new URL(document.referrer).hostname
  if(['gamespa.games','www.gamespa.games'].includes(host))campaign='vkFinishSpa'
  else if(wordleverse)campaign='vkFinishWord'
 }catch{}
 const url=new URL(panel.querySelector('a').href)
 url.searchParams.set('ct',campaign)
 panel.querySelector('a').href=url.href
 if(frame)panel.querySelectorAll('a').forEach(a=>{a.target='_blank';a.rel='noopener'})
 const old=$('#after-the-solve')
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
   b.onclick=()=>{if(!done.got.includes(c)){cur=c;paint()}}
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
 $('#feedback').textContent=win?'':msg||('Which letter goes under '+enc(cur)+'?')
 $('#entry').hidden=win;$('#complete').hidden=!win
 if(win){
  offerDayOne()
  $('#outcome').textContent=done.shown?'Key revealed':done.hints?'Cracked with hints':role?'Cracked together':'Cracked without hints'
  $('#verse').textContent=x.text;$('#passage').textContent=x.ref+' · World English Bible Updated'
  $('#context').href=x.source;$('#invite').textContent='Send this puzzle'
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
 if(!cur)$('#complete').scrollIntoView({block:'nearest'})
}
$('#hint').onclick=()=>choose(cur,true)
$('#reveal').onclick=()=>{done.shown=true;done.got=letters.slice();cur=null;paint();$('#complete').scrollIntoView({block:'nearest'})}
$('#reset').onclick=()=>{done={got:sorted.slice(0,letters.length<8?1:2),mistakes:0,hints:0,miss:{},shown:false};cur=letters.find(c=>!done.got.includes(c));paint();$('#board').scrollIntoView({block:'nearest'})}
$('#invite').onclick=e=>{let finished=done.got.length===letters.length&&!done.shown;send('Verse Key'+(daily?' · '+new Date(date*86400000).toISOString().slice(0,10):' · '+x.ref)+'\n'+(finished?'Misses '+done.mistakes+' · Hints '+done.hints+(role?' · Pair round':'')+'\n':'')+'Can you crack the code without a hint? '+link,e.currentTarget,true)}
document.addEventListener('keydown',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&/^[a-z]$/i.test(e.key)&&!e.target.matches('textarea,input'))choose(e.key.toUpperCase())})
draw()
})();