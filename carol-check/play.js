'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const base=$('link[rel="canonical"]').href, query=new URLSearchParams(location.search);
const codeOK=c=>/^[A-Za-z0-9_-]{2,70}$/.test(c||'')&&!/^(yourcode|example|placeholder|null|undefined|test)$/i.test(c);
const code=location.hash.match(/^#partner=([a-zA-Z0-9_-]+)$/)?.[1];
const via=query.get('via'),ref=codeOK(code);
const channel=({host:'Host',send:'Send',desk:'Desk',feed:'Desk',embed:'Host'})[via];
if(query.get('via')==='embed')document.body.classList.add('embed');
if(channel||ref){
 if(ref){$('#refer').hidden=false;$('#refer').textContent='Ad · Your host may earn a commission on a FORGED subscription via creator code '+code+'.'}
 all('[data-shop]').forEach(a=>{
  if(ref){a.href='https://influ.to/forged/'+code;a.textContent='Use creator link for FORGED ↗';a.rel='sponsored noopener';}
  else if(typeof channel==='string'){const dest=new URL(a.href);dest.searchParams.set('ct','fgCarol'+channel);a.href=dest.href}
 });
 all('[data-route]').forEach(a=>{if(ref)a.hash='partner='+code;else if(typeof channel==='string'&&via!=='embed')a.search='?via='+via});
}
async function copy(s){
 try{await navigator.clipboard.writeText(s);$('#status').textContent='Copied.'}
 catch{const t=document.createElement('textarea');t.value=s;t.readOnly=true;t.setAttribute('aria-label','Select and copy');$('#status').replaceChildren('Copy this text',t);t.select()}
}
const scoreKey='carol-check-1';let plays={};
try{plays=JSON.parse(sessionStorage.getItem(scoreKey)||'{}')}catch{}
function showScore(){
 if(!$('#score'))return;
 let a=Object.values(plays);$('#score').textContent=a.length?(a.filter(Boolean).length+' right in '+a.length+' played'):'18 carols';
 $('#bits').replaceChildren();
 for(let i=1;i<=18;i++){let d=document.createElement('i');d.className=String(i) in plays?(plays[i]?'yes':'no'):'';$('#bits').append(d)}
}
showScore();
if($('#reset'))$('#reset').onclick=()=>{plays={};try{sessionStorage.removeItem(scoreKey)}catch{}showScore()};
if($('#question')){
 const n=Number($('#question').dataset.n);
 const ans=$('#question').dataset.key;
 all('.pick').forEach(b=>b.onclick=()=>{
  const right=b.dataset.letter===ans;
  if(!(String(n) in plays)){plays[n]=right;try{sessionStorage.setItem(scoreKey,JSON.stringify(plays))}catch{}}
  all('.pick').forEach(x=>{x.setAttribute('aria-pressed',x===b?'true':'false');x.classList.toggle('win',x.dataset.letter===ans)});
  $('#verdict').textContent=(right?'You got it. ':'The clue is in the reading. ')+'Answer '+ans+' · '+$('#correct').textContent;
  $('#reveal').hidden=false;$('#notes').open=true;showScore();
  $('#reveal').focus({preventScroll:true});$('#reveal').scrollIntoView({block:'nearest'});
 });
 $('#share').onclick=async()=>{
  const message=$('#song').textContent+' — '+$('h1').textContent+' Pick before the last bounce.';
  const url=base+'?via=send';
  if(navigator.share)try{await navigator.share({text:message,url});return}catch(e){if(e.name==='AbortError')return}
  copy(message+' '+url)
 };
}
if($('#select')){
 const items=all('.kit'),select=$('#select'),field=$('#partner'),out=$('#out');
 const ix=location.hash.match(/^#format-(\d+)$/)?.[1];
 if(ix&&Number(ix)<=18&&Number(ix)>0)select.selectedIndex=Number(ix)-1;
 function draw(){
  const item=items[select.selectedIndex],raw=field.value.trim();
  const c=raw.match(/^https:\/\/influ\.to\/forged\/([\w-]{2,70})\/?$/)?.[1];
  const paid=codeOK(c),bad=raw&&!paid;
  const url=item.querySelector('.game').href+(paid?'#partner='+c:'?via=host');
  $('#error').hidden=!bad;$('#copy').disabled=!!bad;$('#demo').hidden=!!bad;
  $('#status').textContent='';$('#guide').textContent=item.querySelector('.guide').textContent;
  $('#demo').href=bad?'#':url;$('#movie').href=item.querySelector('.media').href;
  $('#framecode').value='<iframe loading="lazy" title="Carol Check — '+item.dataset.song+'" width="100%" height="660" src="'+item.querySelector('.game').href+'?via=embed'+(paid?'#partner='+c:'')+'"></iframe>';
  $('#framecode').disabled=!!bad;
  if(bad){out.value='';$('#framecode').value='';return}
  const ad='Ad · I may earn a commission if you subscribe to FORGED through my link or code.';
  out.value=(paid?ad+'\n\n':'')+item.dataset.prompt+'\n\nPlay the free '+item.dataset.song+' round before the answer lands. '+url+'\n\n'+(paid?ad+'\n':'')+'For a daily Bible practice for men, try FORGED on iPhone or iPad. Day 1 is free. Days 2–90 require Premium.'+(paid?'\nhttps://influ.to/forged/'+c+' · Enter '+c+' before your first purchase if needed.':'');
 }
 field.oninput=draw;select.onchange=draw;draw();
 items.forEach((it,i)=>it.querySelector('button').onclick=()=>{select.selectedIndex=i;draw();$('#composer').scrollIntoView();select.focus({preventScroll:true})});
 $('#copy').onclick=()=>copy(out.value);
}
if($('#mix'))$('#mix').onclick=()=>{
 let cards=all('.tile').filter(a=>!(String(a.dataset.i) in plays));if(!cards.length)cards=all('.tile');location.assign(cards[Math.floor(Math.random()*cards.length)].href);
};
