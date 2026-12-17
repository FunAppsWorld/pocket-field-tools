'use strict'
const $=id=>document.getElementById(id)
const base=document.querySelector('link[rel="canonical"]').href
const input=['first','second','third'].map($)
const lenses={
 call:['did you make the call?','Who keeps coming to mind when your phone is finally quiet?','I miss the way Dad used to tell the same story twice. I keep putting off the call because I don’t know what to say. After dinner I’ll ask how he got that old truck running.','I miss the sound of Dad’s laugh.','I keep rehearsing the first sentence.','I’ll call when the dishes are done.'],
 help:['did you ask for help?','What would you ask a friend to do if you knew they could say no?','That empty chair beside me on moving day still bugs me. I told everyone I was fine because asking felt awkward. Tonight I’ll ask Ben if he has ten minutes to help me put up the shelf.','The day I tried to move the sofa alone.','I keep saying I’ve got it covered.','I’ll ask for an extra pair of hands.'],
 sorry:['did you say sorry?','Which sentence could you say without adding “but”?','She went quiet when I made that joke at dinner. I’ve been telling myself she knew what I meant. Tomorrow I’ll say, “I made fun of you in front of our friends. That was wrong. I’m sorry.”','How quiet it got at dinner.','I want to explain away the joke.','I’ll apologize without making an excuse.']
}
let lens='call',active=false
const query=new URLSearchParams(location.search)
const start=new Date()
const day=(d,n=0)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12)
const dateText=d=>d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})
const pad=n=>('0'+n).slice(-2)
const stamp=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())
const openDay=day(start,30)
const file='open-'+stamp(openDay)
$('openDate').textContent=$('nextDate').textContent=dateText(openDay)
$('openDate').dateTime=[openDay.getFullYear(),pad(openDay.getMonth()+1),pad(openDay.getDate())].join('-')
function choose(k){
 if(!Object.hasOwn(lenses,k))return
 lens=k
 let value=lenses[k]
 $('question').textContent=value[0]
 $('starter').textContent=value[1]
 $('sample').textContent=value[2]
 input.forEach((n,i)=>n.placeholder=value[i+3])
 document.querySelectorAll('[data-lens]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lens===k?'true':'false'))
}
document.querySelectorAll('[data-lens]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.lens)))
choose(query.get('prompt')||'call')
function lines(){return input.map(t=>t.value.trim()).filter(Boolean)}
function scrollToPart(el){el.scrollIntoView({block:'start',behavior:'instant'})}
function asText(){return ['Open '+dateText(openDay),'Written '+dateText(start)+'  /  Joshua 1:9','','Dear future me,',lenses[lens][0], ...lines().flatMap(x=>['',x]),'','With hope, me'].join('\n')}
let previousURL
$('preview').onclick=()=>{
 if(!lines().length){$('notice').textContent='Write at least one line to make your letter.';input[0].focus();return}
 $('notice').textContent=''
 $('ask').textContent=lenses[lens][0]
 $('words').textContent=lines().join('\n\n')
 $('fields').hidden=true
 $('finished').hidden=false
 $('result').textContent=''
 if(previousURL)URL.revokeObjectURL(previousURL)
 previousURL=URL.createObjectURL(new Blob([asText()],{type:'text/plain;charset=UTF-8'}))
 $('plain').href=previousURL;$('plain').download=file+'.txt'
 active=true
 $('save').focus({preventScroll:true});scrollToPart($('paper'))
}
$('edit').onclick=()=>{
 active=false
 $('finished').hidden=true;$('fields').hidden=false
 if(previousURL)URL.revokeObjectURL(previousURL)
 $('plain').removeAttribute('href')
 $('words').textContent=''
 input[0].focus({preventScroll:true});scrollToPart($('paper'))
}
function download(blob,name){
 const el=document.createElement('a'),src=URL.createObjectURL(blob)
 el.href=src;el.download=name
 document.body.append(el);el.click();el.remove()
 setTimeout(()=>URL.revokeObjectURL(src),60000)
}
function breakLines(ctx,words,width){
 const out=[]
 for(const p of words.split(/\r?\n/)){
  let line=''
  for (const word of p.split(/\s+/)){
   let next=line?line+' '+word:word
   if(ctx.measureText(next).width<=width){line=next;continue}
   if(line)out.push(line)
   line=''
   for(const ch of word){
    if(ctx.measureText(line+ch).width>width){out.push(line);line=''}
    line+=ch
   }
  }
  out.push(line)
 }
 return out
}
$('save').onclick=()=>{
 const fallback='Image unavailable here. Use “Save as text” to keep the letter.'
 try{
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d')
  const font='44px Georgia,serif'
  ctx.font=font
  const rows=breakLines(ctx,lines().join('\n\n'),900)
  if(rows.length>52){$('result').textContent='Too many line breaks for one card. Save the full letter as text or shorten it.';return}
  cv.width=1080;cv.height=Math.max(1350,610+64*rows.length)
  ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,1080,cv.height)
  ctx.fillStyle='#9e351e';ctx.fillRect(0,0,1080,20)
  ctx.font='bold 30px monospace';ctx.fillText('OPEN '+dateText(openDay).toUpperCase(),90,120)
  ctx.fillStyle='#102c2c';ctx.font='italic 80px Georgia,serif';ctx.fillText('Dear future me,',90,266)
  ctx.font='italic 55px Georgia,serif';ctx.fillText(lenses[lens][0],90,340)
  ctx.font=font;rows.forEach((r,i)=>ctx.fillText(r,90,450+64*i))
  ctx.font='italic 48px Georgia,serif';ctx.fillText('With hope, me',90,cv.height-130)
  ctx.font='26px monospace';ctx.fillText('JOSHUA 1:9   /   WRITTEN '+dateText(start).toUpperCase(),90,cv.height-55)
  cv.toBlob(blob=>{
   if(!blob){$('result').textContent=fallback;return}
   download(blob,file+'.png')
   $('result').textContent='Keep the image somewhere private. If your phone shows a preview, save it to Files or Photos.'
  },'image/png')
 }catch(e){$('result').textContent=fallback}
}
function reminder(d){
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//The 30-Day Letter//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:read-letter-'+stamp(d)+'@funappsworld.github.io','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z'),'DTSTART;VALUE=DATE:'+stamp(d),'DTEND;VALUE=DATE:'+stamp(day(d,1)),'SUMMARY:Open your saved letter','DESCRIPTION:Find the letter you saved 30 days ago. What changed?','TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
$('calendar').onclick=()=>{download(new Blob([reminder(openDay)],{type:'text/calendar;charset=utf-8'}),file+'.ics');$('result').textContent='Open the .ics file and add the event to your calendar. Save the letter separately.'}
async function copyLink(url,status,box){
 try{await navigator.clipboard.writeText(url);$(status).textContent='Blank link copied.'}
 catch(e){$(box).hidden=false;$(box).value=url;$(box).select();$(status).textContent='Select and copy the link.'}
}
$('invite').onclick=async()=>{
 const url=base+'?via=friend&prompt='+lens
 if(navigator.share){
  try{await navigator.share({title:'The 30-Day Letter',text:'Want to try this with me? We each write three lines, keep them private and check in after 30 days.',url});return}
  catch(e){if(e.name==='AbortError')return}
 }
 await copyLink(url,'shareStatus','fallback')
}
$('copyGroup').onclick=()=>copyLink(base+'?via=leader#group','copied','groupLink')
let timer,seconds=60,until=0
function draw(){ $('clock').textContent=Math.floor(seconds/60)+':'+pad(seconds%60) }
function reset(){
 clearInterval(timer);timer=undefined;seconds=60;draw()
 $('start').textContent='Start minute';$('timed').textContent='No one needs to read their letter aloud.'
}
function tick(){
 seconds=Math.max(0,Math.ceil((until-Date.now())/1000));draw()
 if(!seconds){clearInterval(timer);timer=undefined;$('start').textContent='Start again';$('timed').textContent='Time. Save your own copy and pick a date to check in.'}
}
$('start').onclick=()=>{
 if(timer){clearInterval(timer);timer=undefined;$('start').textContent='Resume';$('timed').textContent='Paused.';return}
 if(!seconds)seconds=60
 until=Date.now()+seconds*1000;draw()
 $('timed').textContent='Write quietly. Keep the answer to yourself.'
 $('start').textContent='Pause';timer=setInterval(tick,250)
}
$('reset').onclick=reset
function mode(){
 const group=location.hash==='#group'||(!location.hash&&query.get('via')==='table')
 $('group').hidden=!group;$('writer').hidden=group
 $('hostLink').href=group?'#writer':'#group'
 $('hostLink').textContent=group?'Write a letter':'Lead a group'
 if(!group)reset()
 if(group||location.hash==='#writer')window.scrollTo(0,0)
}
window.addEventListener('hashchange',mode)
mode()
