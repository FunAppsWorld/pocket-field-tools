'use strict';
const one=s=>document.querySelector(s), many=s=>[...document.querySelectorAll(s)];
const via=new URLSearchParams(location.search).get('via'), host='https://funappsworld.github.io/pocket-field-tools/museum-label/';
const channel=['host','room'].includes(via)?'Host':via==='share'?'Share':via==='press'?'Press':'';
const apple=one('[data-apple]');
if(apple && channel){
  const to=new URL(apple.href); to.searchParams.set('ct','fgMuseum'+channel);apple.href=to.href;
  if(one('#phone'))one('#phone').src='scan'+channel+'.svg';
}
const today=new Date().toISOString().slice(0,10),seed=Math.floor(Date.parse(today)/86400000);
const mix=[11,8,14,0,13,10,17,16,1,15,3,7,5,9,12,6,4,2];
// Each block of six days uses all 18 questions. Rotate the second and third
// columns independently so the same three questions do not recur for 216 days.
function daily(day=seed){
 const cycle=((day-20804)%216+216)%216, row=cycle%6;
 return [mix[3*row],mix[3*((row+Math.floor(cycle/6))%6)+1],mix[3*((row+Math.floor(cycle/36))%6)+2]];
}
function state(){try{return JSON.parse(localStorage.getItem('museum.day.'+today))||{}}catch{return {}}}
function note(id,yes){try{let st=state();if(st[id]===undefined){st[id]=yes;localStorage.setItem('museum.day.'+today,JSON.stringify(st))}}catch{}}
function dayLink(){
 const items=many('.leaf[data-n]'), select=one('#filter'),btn=one('#todayplay');
 if(!btn||!items.length)return;
 const st=state(),d=daily(),left=d.filter(i=>st[i]===undefined),n=left.length?left[0]:d[0];
 btn.href=items[n].querySelector('a').href+'?daily=1'+(channel?'&via='+via:'');
 btn.textContent=left.length===3?'Play today’s three →':left.length?'Continue today’s round →':'Replay the three →';
 one('#nextup').textContent=left.length?'Up next · '+items[n].querySelector('h3').textContent:'Today’s score · '+d.filter(i=>st[i]).length+' / 3';
 d.forEach(i=>items[i].querySelector('small').textContent+='   /   TODAY');
 if(select){select.hidden=false;select.onchange=()=>items.forEach(item=>item.hidden=select.value!=='All'&&item.dataset.section!==select.value)}
}
dayLink();
function choose(b){
 const good=b.dataset.good==='1',res=one('#result'), q=one('#contest'), id=Number(q.dataset.id);
 many('#contest button').forEach(t=>{t.disabled=true;if(t.dataset.good==='1')t.classList.add('win')});
 if(!good)b.classList.add('miss');
 one('#response').textContent=good?'That label holds up.':'Revise the label.';
 note(id,good);one("#storeSlot").append(one("#altStore"));res.hidden=false;res.focus({preventScroll:true});
 if(new URLSearchParams(location.search).has('daily')){
  let d=daily(),idx=d.indexOf(id),st=state(),msg=one('#today');
  if(idx!==-1){
    let all=JSON.parse(one('#paths').textContent),more=idx<2;
    let link=document.createElement('a');link.className='btn soft';link.textContent=more?'Next case · '+(idx+2)+' of 3 →':'See all 18 cases →';
    link.href=more?all[d[idx+1]]+'?daily=1'+(channel?'&via='+via:''):'./';
    msg.replaceChildren(link);
    if(!more&&d.every(n=>typeof st[n]==='boolean')){let score=document.createElement('p');score.className='score';score.textContent='First try · '+d.filter(n=>st[n]).length+' of 3 today. The next set opens at midnight UTC.';msg.prepend(score);let race=document.createElement('div'),send=document.createElement('button'),feedback=document.createElement('output');race.className='flex';send.textContent='Share my score ↗';send.onclick=()=>copy('I got '+d.filter(n=>st[n]).length+'/3 on The Museum Label. Can you spot the stronger evidence? The three questions rotate at midnight UTC. '+host+'?via=share',send,true);race.append(send,feedback);msg.append(race)}
  }
 }
 res.scrollIntoView({block:'start'});
}
many('#contest button').forEach(b=>b.onclick=()=>choose(b));
async function copy(t,el,share=false){
 let box=el.parentNode.querySelector('output');
 try{if(share&&navigator.share){await navigator.share({text:t});box.textContent='Shared.'}else{await navigator.clipboard.writeText(t);box.textContent='Copied.'}}
 catch(e){if(e.name==='AbortError')return;let ta=el.parentNode.querySelector('textarea')||document.createElement('textarea');if(!ta.parentNode){ta.readOnly=true;ta.setAttribute('aria-label','Text to copy');el.parentNode.append(ta)}ta.value=t;ta.focus();ta.select();box.textContent='Select and copy the text.'}
}
many('[data-share]').forEach(b=>b.onclick=()=>copy(b.dataset.share,b,true));
many('[data-copy]').forEach(b=>b.onclick=()=>copy(b.dataset.copy,b));
if(one('#partner')){
 const p=one('#partner'),msg=one('#check');
 function make(){
  let url=p.value.trim(), valid=/^https:\/\/influ\.to\/forged\/[a-zA-Z0-9_-]{1,100}$/.test(url)&&!/\/(yourcode|example|code)$/i.test(url);
  msg.textContent=valid?'Format matches. Check that the link is yours before sharing.':url?'Use the full link issued for FORGED. Free activity copy remains available.':'With no link entered, the copy shares the free exercise only.';
  many('[data-post]').forEach(t=>{
   const raw=t.dataset.post, hook=t.dataset.hook;
   t.value=valid?'I may earn a commission if you subscribe through my FORGED link.\n\n'+hook+'\n\n'+raw+'\n\nFor a daily Bible challenge for men, try Day 1 of FORGED free on iPhone or iPad. Days 2–90 require Premium. '+url:hook+'\n\n'+raw;
  });
 }
 p.oninput=make;make();many('.copy').forEach(b=>b.onclick=()=>copy(b.closest('details').querySelector('textarea').value,b));
}
