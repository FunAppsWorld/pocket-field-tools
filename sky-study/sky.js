(()=>{
'use strict';
const $=s=>document.querySelector(s),each=(s,f)=>document.querySelectorAll(s).forEach(f);
const url=new URL(location.href),via=url.searchParams.get('via'),tags={card:'Card',show:'Show',social:'Social',share:'Share',host:'Host',feed:'Show'};
const tag=Object.hasOwn(tags,via)?tags[via]:'Read';
const app=$('#app'),qr=$('#qr'),copy=async (t,box)=>{try{await navigator.clipboard.writeText(t);box.textContent='Copied.'}catch{box.textContent=t}};
if(app){app.href=app.href.replace('fgSkyRead','fgSky'+tag);qr.src='open-'+tag+'.png'}
const mark=h=>{let u=new URL(h,location.href);if(tag!=='Read')u.searchParams.set('via',via);return u.href};
each('a.track',a=>a.href=mark(a.href));
const daily=$('#daily');
if(daily){
 const now=new Date(),index=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)-Math.floor(Date.UTC(2026,11,17)/86400000);
 const list=document.querySelectorAll('.list a'),i=((index%list.length)+list.length)%list.length;
 daily.textContent=list[i].dataset.q;$('#begin').href=list[i].href;$('#dailyref').textContent='Today · '+list[i].dataset.ref;
}
const choices=$('.choices'),answer=$('#answer');
if(choices){
 choices.hidden=false;
 each('.choices button',b=>b.onclick=()=>{
  let ok=b.dataset.n===choices.dataset.correct;
  each('.choices button',x=>{x.setAttribute('aria-pressed',String(b===x));x.toggleAttribute('data-right',x.dataset.n===choices.dataset.correct)});
  $('#verdict').textContent=(ok?'You got it. ':'Look again. ')+choices.dataset.reply;
  answer.open=true;answer.querySelector('summary').textContent='Read the passage in context';
 });
 $('#share').onclick=async()=>{
   const q=choices.dataset.q+' Pick before you look up '+choices.dataset.ref+'.',u=location.href.split(/[?#]/)[0]+'?via=share';
   if(navigator.share){try{await navigator.share({text:q,url:u});return}catch(e){if(e.name==='AbortError')return}}
   await copy(q+' '+u,$('#clip'));
 };
}
const field=$('#issued');
if(field){
 const refresh=()=>{
  let v=field.value.trim(),pass=/^https:\/\/influ\.to\/forged\/[a-zA-Z0-9_-]{2,64}\/?$/.test(v)&&!/\/YOURCODE\/?$/i.test(v);
  $('#state').textContent=!v?'Free sharing mode. No affiliate link attached.':pass?'Link format accepted. Check the code against your InfluTo account before posting.':'Enter the full FORGED link issued by InfluTo. A placeholder or a different domain will not work.';
  each('[data-kit]',k=>{
   const text=k.querySelector('textarea'),link=k.querySelector('a.track').href;
   text.value=(pass?'Ad · I may earn a commission if you subscribe through my FORGED link.\n\n':'')+k.dataset.hook+'\n'+k.dataset.task+'\n\nTry the free activity here '+link+'\n\n'+
   (pass?'For a daily practice, try FORGED for men. Day 1 is free on iPhone and iPad. Days 2–90 require Premium. My link is '+v:'Optional next step · FORGED is a daily Bible plan for men on iPhone and iPad. Day 1 is free. Days 2–90 require Premium.');
   k.querySelector('button').disabled=!!v&&!pass;
  });
 };
 field.addEventListener('input',refresh);refresh();
 each('[data-kit]',k=>k.querySelector('button').onclick=async()=>{let t=k.querySelector('textarea');t.select();try{await navigator.clipboard.writeText(t.value);k.querySelector('[role=status]').textContent='Copied. Check disclosures before posting.'}catch{k.querySelector('[role=status]').textContent='Copy the selected text.'}});
 if(/^#kit-\d+$/.test(location.hash)){let k=$(location.hash);if(k){k.open=true;k.scrollIntoView()}}
}
})();
