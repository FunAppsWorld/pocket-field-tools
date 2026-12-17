'use strict';
(()=>{
const $=id=>document.getElementById(id);
const p=new URLSearchParams(location.search);
const cards=Array.from(document.querySelectorAll('#all article'));
const modes=Array.from(document.querySelectorAll('button[data-kind]'));
const themes=Array.from($('theme').options).map(o=>o.value);
const book={"pocket":["Mark 4:30–32","MRK04.htm#V30","Jesus describes a mustard seed growing into shelter for birds. What began small in your family and made room for someone else?"],"sky":["Matthew 6:26","MAT06.htm#V26","Jesus asks his listeners to look at birds. Pause over what you can see before you explain the lesson."],"find":["Luke 15:8–10","LUK15.htm#V8","The woman looks carefully for one missing coin, then brings friends into her joy. Who do you call first with good news?"],"listen":["James 1:19","JAS01.htm#V19","James puts listening before speaking. Try repeating one detail you heard before adding your own story."],"help":["Philippians 2:3–4","PHP02.htm#V3","Paul asks the church to notice the interests of others. What would be useful by the other person’s definition?"],"story":["Psalm 78:4","PSA078.htm#V4","The psalm calls one generation to tell the next about God’s works. Where did you notice kindness in the story you just told?"]};
const kindName={video:'Video call',phone:'Phone call',voice:'Voice note'};
let option=cards.find(el=>el.id===p.get('card'))||$('find-video');
let mode=option.dataset.mode;
$('theme').value=option.dataset.key;
const camp=new Map([['editor','fgCallEditors'],['group','fgCallReaders'],['read','fgCallReaders'],['tool','fgCallTools'],['family','fgCallFamily'],['link','fgCallFamily']]);
const store=new URL($('apple').href);
store.searchParams.set('ct',camp.get(p.get('via'))||'fgCallHome');
$('apple').href=store.href;
function show(change){
 const theme=$('theme').value;
 const id=theme+'-'+mode;
 const card=cards.find(el=>el.id===id);
 modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===mode)));
 $('counter').textContent=kindName[mode]+'  /  '+String(themes.indexOf(theme)+1).padStart(2,'0')+' of 06';
 $('heading').textContent=card.querySelector('h3').textContent;
 const [line,after]=card.querySelectorAll('p');
 $('line').textContent=line.textContent;
 $('after').textContent=after.textContent;
 document.querySelector('.side h3').textContent=mode==='voice'?'Before you send':'On their turn';
 const [ref,path,note]=book[theme];
 $('reflect').textContent=note;
 $('read').href='https://ebible.org/eng-web/'+path;
 $('read').textContent='Read '+ref+' ↗';
 $('notice').textContent='';$('manual').hidden=true;
 if(change){
  const url=new URL(location.href);url.searchParams.set('card',id);
  history.replaceState(null,'',url.href);
 }
}
async function copy(value,success){
 $('manual').hidden=true;
 try{await navigator.clipboard.writeText(value);$('notice').textContent=success}
 catch(e){$('manual').value=value;$('manual').hidden=false;$('manual').select();$('notice').textContent='Select and copy the text below.'}
}
for(const b of modes)b.onclick=()=>{mode=b.dataset.kind;show(true)};
$('theme').onchange=()=>show(true);
$('next').onclick=()=>{$('theme').selectedIndex=($('theme').selectedIndex+1)%themes.length;show(true)};
$('copy').onclick=()=>copy($('line').textContent.slice(1,-1),'Words copied. Nothing was sent.');
$('share').onclick=()=>copy('https://funappsworld.github.io/pocket-field-tools/grandparent-calls/?card='+$('theme').value+'-'+mode+'&via=family#pick','Link copied. It opens this exact idea.');
show(false);
for(const id of ['controls','actions','share'])$(id).hidden=false;
})();