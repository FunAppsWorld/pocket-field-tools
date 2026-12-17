'use strict';
const $=id=>document.getElementById(id);
const here=new URL(location.href), via=here.searchParams.get("via");
const sources={pin:"Pin",partner:"Partner",pair:"Pair",card:"Card",feed:"Feed",press:"Press",play:"Play",blog:"Press",group:"Partner"};
const channel=Object.hasOwn(sources,via)?sources[via]:document.body.dataset.ct;
for(const a of document.querySelectorAll('a.apple')) {const u=new URL(a.href);u.searchParams.set('ct','fgInk'+channel);a.href=u.href}
if(sources[via] && typeof sources[via]==='string'){
 for(const a of document.querySelectorAll("a.keep")){const u=new URL(a.href);u.searchParams.set('via',via);a.href=u.href}
}
function focusOn(el){el.tabIndex=-1;el.focus({preventScroll:true});if(el.getBoundingClientRect().bottom>innerHeight-15||el.getBoundingClientRect().top<0)el.scrollIntoView({block:"start"})}
async function copy(s,id){
 try{await navigator.clipboard.writeText(s);$(id).textContent="Copied."}catch{const el=document.createElement('textarea');el.readOnly=true;el.value=s;$(id).replaceChildren("Select and copy this text.",el);el.focus();el.select()}
}
if($("share"))$("share").onclick=async()=>{
 const note=$('share').dataset.note,url=location.origin+location.pathname+"?via=pair";
 if(navigator.share){try{await navigator.share({text:note,url});return}catch(e){if(e.name==='AbortError')return}}
 await copy(note+' '+url,'notice')
};
function reveal(q,i){
 const right=Number(q.dataset.answer),buttons=q.querySelectorAll(".opt");
 const msg=q.querySelector('[role=status]'),good=right===i;
 const b=buttons[i-1];
 b.classList.add(good?'ok':'no');b.querySelector('span').textContent=good?'✓':'×';b.disabled=true;
 if(!good&&q.dataset.hints){
  msg.textContent=JSON.parse(q.dataset.hints)[i-1]+" Try again.";
  let next=[...buttons].find(x=>!x.disabled);if(next)next.focus({preventScroll:true});return
 }
 buttons.forEach((e,n)=>{e.disabled=true;if(n+1===right){e.classList.add('ok');e.querySelector('span').textContent='✓'}});
 msg.textContent=good?(right&&q.dataset.hints?"You found it.":"That fits."):"Compare the highlighted choice.";
 const target=$(q.dataset.show);target.hidden=false;focusOn(target);
}
document.querySelectorAll('.quiz[data-answer]').forEach(q=>q.querySelectorAll('button.opt').forEach((b,i)=>b.onclick=()=>reveal(q,i+1)));
let round=0,points=0,rounds=[],code='';
function render(){
 const d=rounds[round];$('dailyref').textContent=d.ref+'  /  '+(round+1)+' of 3';$('ask').textContent=d.ask;
 const root=$('picks');root.replaceChildren();$('dailyanswer').hidden=true;
 d.opts.forEach((label,i)=>{const b=document.createElement('button');b.className='opt';const letter=document.createElement('span');letter.textContent='ABC'[i];b.append(letter,label);root.appendChild(b);
 b.onclick=()=>{
 const ok=i===d.ans-1;points+=ok?1:0;code+=ok?'🟩':'⬜';
 [...root.children].forEach((e,j)=>{e.disabled=true;if(j===d.ans-1){e.classList.add('ok');e.firstChild.textContent='✓'}else if(j===i){e.classList.add('no');e.firstChild.textContent='×'}});
 $('reason').textContent=(ok?'Yes. ':'Look at the marked phrase. ')+d.why;$('story').textContent='Try the decision in '+d.ref+' →';$('story').href=d.url+'?via='+(Object.hasOwn(sources,via)?via:'play')+'#situation';
 $('dailyanswer').hidden=false;$('advance').textContent=round===2?'Get my result →':'Next question →';focusOn($('dailyanswer'))
 }})
}
if($('play')){
 const deck=JSON.parse($('deck').textContent),day=Math.floor(Date.now()/86400000);
 const deadline=(day+1)*86400000, next=$('change');
 function clock(){
  const mins=Math.ceil((deadline-Date.now())/60000);
  if(mins<=0){
   const reload=document.createElement('a');reload.href=location.href.split('#')[0];reload.textContent='Open the next round →';
   next.replaceChildren('A new set is ready. ',reload);return;
  }
  const h=Math.floor(mins/60);
  next.textContent='New set in '+(h?h+'h ':'')+(mins%60)+'m. All 18 readings stay available.';
 }
 if(next){clock();setInterval(clock,60000)}
 const start=(day-20804)%18,interval=[1,5,7,11,13,17][Math.abs(Math.floor(day/18))%6];
 rounds=[0,1,2].map(i=>deck[((start+i*interval)%18+18)%18]);render();
 $('advance').onclick=()=>{if(++round<3){render();focusOn($('play'))}else{
 $('playing').hidden=true;$('finish').hidden=false;$('score').textContent=points+' / 3   '+code;
 $('share').dataset.note='One Mark · '+new Date(day*86400000).toISOString().slice(0,10)+' '+code+'   Which words would you mark?';focusOn($('finish'))}};
 $('copylink').onclick=()=>copy(location.origin+location.pathname+'?via=pair','notice');
}
if(location.hash==='#situation'&&$('situation')){$('explain').hidden=false;focusOn($('situation'))}
// A creator can attach their public code to ONE reading. No redirects or saved codes.
function referralCode(text) {
 const m=/^https:\/\/influ\.to\/forged\/([a-zA-Z0-9_-]{1,64})\/?$/.exec(text);
 return m&&!/yourcode|example/i.test(m[1])?m[1]:'';
}
function referralURL(code){return 'https://influ.to/forged/'+code}
function showPartner(){
 const prior=$('creator-choice');
 if(prior)prior.remove();
 const direct=document.querySelector('#app a.apple');
 const match=/^#creator=([a-zA-Z0-9_-]{1,64})$/.exec(location.hash);
 if(!direct||!match||via!=='partner'||!$('situation'))return;
 const ref=referralCode(referralURL(match[1]));
 if(!ref)return;
 const box=document.createElement('div');box.id='creator-choice';
 const label=document.createElement('p');label.className='fine';
 label.textContent='The creator who shared this reading may earn a commission if you buy FORGED using their link or code.';
 const btn=document.createElement('a');btn.href=referralURL(ref);
 btn.rel='sponsored nofollow noreferrer';btn.textContent='Use the creator’s FORGED link on InfluTo ↗';
 const line=document.createElement('p');line.className='fine';line.style.overflowWrap='anywhere';
 const strong=document.createElement('strong');strong.textContent=ref;
 line.append('Or enter ',strong,' in the app before your first purchase. You can also go straight to Apple.');
 box.append(label,btn,line);direct.before(box);
}
showPartner();window.addEventListener('hashchange',showPartner);
if($('kits')){
 const kits=JSON.parse($('kits').textContent),picker=$('pick'),input=$('affiliate');
 function setKit(){
 const k=kits[picker.selectedIndex],s=input.value.trim(),issued=referralCode(s);
 $('error').textContent=s&&!issued?'Use only an issued link in the format shown. Other links are omitted.':'';
 $('hosttitle').textContent=k.format;$('plan').textContent=k.script;$('discuss').textContent=k.ask2;
 $('view').href=k.url+'?via=partner'+(issued?'#creator='+issued:'');$('get').href='cards/'+k.slug+'.png';$('art').src=$('get').href;$('art').alt=k.hook+' '+k.ask;
 const offer=issued?'I may earn a commission if you buy FORGED using my link or code.\n\n':'';
 const ask=issued?'\n\nMy FORGED link for iPhone or iPad · '+referralURL(issued)+'\nOr enter my code '+issued+' before your first purchase.\nDay 1 and Bible Basics are free. Days 2–90 require Premium.':'';
 $('words').value=offer+k.hook+'\n'+k.ref+' · '+k.ask2+'\n\nTry the free One Mark exercise from the makers of FORGED.\n'+$('view').href+ask;
 $('caption').textContent=issued?'Partner copy with a disclosure':'Free resource copy · no commission';$('msg').textContent='';
 }
 const slug=location.hash.slice(1);if(kits.some(k=>k.slug===slug))picker.value=slug;
 picker.onchange=()=>{history.replaceState(null,'','#'+picker.value);setKit()};input.oninput=setKit;
 $('copy').onclick=()=>copy($('words').value,'msg');setKit()
}
