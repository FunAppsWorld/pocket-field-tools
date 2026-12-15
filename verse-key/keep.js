(()=>{
const $=s=>document.querySelector(s), data=JSON.parse($('#data').textContent)
let words=data.text.split(' '), stack=[], pieces=words.map((w,i)=>i)
for(let i=pieces.length-1;i>0;i--){let j=Math.floor(Math.random()*i);[pieces[i],pieces[j]]=[pieces[j],pieces[i]]}
function render(){
 $('#answer').textContent=stack.map(j=>words[j]).join(' ')||'Your verse will appear here.'
 $('#pile').replaceChildren()
 pieces.filter(i=>!stack.includes(i)).forEach(i=>{let b=document.createElement('button');b.textContent=words[i];b.onclick=()=>{stack.push(i);render()};$('#pile').append(b)})
 $('#undo').disabled=!stack.length;$('#result').textContent=stack.length+' of '+words.length+' words'
 if(stack.length===words.length){
 let n=stack.findIndex((i,k)=>words[i]!==words[k])
 if(n<0){$('#result').textContent='Every word in place. Try the decision below.';$('#work').hidden=true;$('#scene').scrollIntoView({block:'nearest'})}
 else $('#result').textContent='Check word '+(n+1)+'. Tap “Back to first slip” to keep the correct opening.'
 $('#back').hidden=n<0;$('#back').onclick=()=>{stack.splice(n);$('#back').hidden=true;render()}
 }else $('#back').hidden=true
}
$('#undo').onclick=()=>{stack.pop();render()}
$('#show').onclick=()=>{$('#model').hidden=!$('#model').hidden;$('#show').textContent=$('#model').hidden?'Check the verse':'Hide the verse'}
document.querySelectorAll('.pick').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('.pick').forEach(a=>a.setAttribute('aria-pressed',String(a===b)))
 $('#explain').hidden=false;$('#why').textContent=(b.dataset.best==='y'?'A good first move. ':'Try the other approach. ')+data.why;$('#explain').scrollIntoView({block:'nearest'})
})
$('#tomorrow').onclick=()=>{
 let dt=new Date();dt.setDate(dt.getDate()+1)
 let day=dt.getFullYear()+String(dt.getMonth()+1).padStart(2,'0')+String(dt.getDate()).padStart(2,'0')
 let ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Verse Key//EN','BEGIN:VEVENT','UID:'+day+'-vk'+data.n+'@funappsworld.github.io','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;VALUE=DATE:'+day,'SUMMARY:'+data.ref+' | Verse Key','DESCRIPTION:'+data.action.replace(/([,;])/g,'\\$1'),'URL:'+new URL(data.game+'?via=recall',location.href).href,'END:VEVENT','END:VCALENDAR',''].map(l=>l.replace(/(.{65})(?=.)/g,'$1\r\n ')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));a.download='verse-key-'+day+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
render()
})();