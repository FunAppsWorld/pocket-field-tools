(()=>{
const root=document.querySelector('#pray-today')
if(!root)return
const $=s=>root.querySelector(s),steps=[...document.querySelectorAll('#use-card .steps li')],select=$('select'),time=$('[name=when]'),line=$('output'),panel=$('.plan-result')
steps.forEach((li,i)=>{const option=document.createElement('option');option.value=i;option.textContent=li.querySelector('h3').textContent;select.append(option)})
function update(){
panel.hidden=!select.value
if(!select.value)return
const step=steps[Number(select.value)]
line.textContent=time.value+' · '+step.querySelector('h3').textContent+'\n'+step.querySelector('p').textContent
$('.plan-copy').textContent='Copy my plan'
}
select.onchange=time.onchange=update
$('.plan-copy').onclick=async()=>{
const txt=line.textContent+'\n\n'+$('blockquote').textContent+'\n'+location.href.split('#')[0]+'#pray-today'
try{await navigator.clipboard.writeText(txt);$('.plan-copy').textContent='Plan copied'}catch{prompt('Copy your plan',txt)}
}
$('.plan-share').onclick=async()=>{
const url=document.querySelector('link[rel=canonical]').href+'#pray-today',text=$('blockquote').textContent
try{if(navigator.share)await navigator.share({text,url});else{await navigator.clipboard.writeText(text+' '+url);$('.plan-share').textContent='Prayer link copied'}}catch(e){if(e.name!=='AbortError')prompt('Copy prayer link',url)}
}
$('.plan-controls').hidden=false
update()
})()