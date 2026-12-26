'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const root='https://funappsworld.github.io/pocket-field-tools/stage-or-scripture/';
const param=new URLSearchParams(location.search), frag=new URLSearchParams(location.hash.slice(1));
const safe=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const label=['Shakespeare','The Bible'],codeOK=s=>/^[a-zA-Z0-9_-]{1,64}$/.test(s||'');
const partner=codeOK(frag.get('ref'))?frag.get('ref'):'';
const track=partner?'#ref='+partner:'';
function linkTo(code){return 'https://influ.to/forged/'+code}
const detail=$('#story'),f=param.get('from');
let tip;
function say(s){const el=$('#status');el.textContent=s;clearTimeout(tip);tip=setTimeout(()=>el.textContent='',3400)}
async function send(s,share){
 try{if(share&&navigator.share){await navigator.share({text:s});return}
 await navigator.clipboard.writeText(s);say('Copied. Ready to share.')}
 catch(e){if(e.name!=='AbortError')window.prompt('Copy this invitation',s)}
}
if(partner){
 const n=$('#notice');n.hidden=false;n.textContent='Affiliate link · The person who shared this may earn a commission if you buy FORGED Premium.';
 all('.app').forEach(a=>{a.href=linkTo(partner);a.rel='sponsored noopener';a.textContent='Try Day 1 via creator link ↗'});
 all('.preview,.action img').forEach(a=>a.hidden=true);
 all('a.entry, header a:first-child, a[href="./"]').forEach(a=>a.href=a.href.split('#')[0]+track);
}else{
 const token=['card','friend'].includes(f)?'fgStageFriends':['pin','blog','video','social'].includes(f)?'fgStageSocial':f==='editor'?'fgStagePicks':'fgFirstRead';
 all('.app').forEach(a=>{const url=new URL(a.href);url.searchParams.set('ct',token);a.href=url.href});
 if(token!=='fgFirstRead')all('.action img').forEach(el=>el.src=token+'.svg')
}
function cardName(i){return 'line-'+String(i+1).padStart(2,'0')}
async function png(a,i){
 const img=new Image();img.src=cardName(i)+'.svg';a.href=img.src;a.download=cardName(i)+'.svg';a.textContent='Save SVG';
 try{await img.decode();const c=document.createElement('canvas');c.width=1080;c.height=1350;c.getContext('2d').drawImage(img,0,0);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(blob){a.href=URL.createObjectURL(blob);a.download='Stage-or-Scripture-'+(i+1)+'.png';a.textContent='Download PNG'}}catch(e){}
}
if(detail){
 const i=Number(detail.dataset.item),o=pairs[i],choice=$('#guess'),answer=$('#answer');
 if(['card','friend','creator','pin'].includes(f)){
  choice.hidden=false;answer.hidden=true;
  all('[data-choice]').forEach(btn=>btn.onclick=()=>{
   choice.hidden=true;answer.hidden=false;
   $('#outcome').textContent=(Number(btn.dataset.choice)===o.lead?'You got it. ':'That one is tricky. ')+label[o.lead]+' is the source.';
  })
 }
 $('.share').onclick=()=>send('Bible or Shakespeare? “'+o.q[o.lead]+'” Pick one before you check. '+root+o.file+'?from=friend',true);
 $('.card').addEventListener('toggle',()=>{if($('.card').open)png($('.getart'),i)},{once:true})
}
const book='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 6Q10 4 16 9Q22 4 30 6V25Q22 23 16 28Q10 23 2 25Z M16 9V28"/></svg>';
const feather='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 29L23 9M7 25C5 15 13 3 29 3Q29 12 23 18L17 19L19 21Q13 26 7 25Z"/></svg>';
function deck(seed){
 let z=(seed+372711)|0;
 function rand(n){z=(Math.imul(1664525,z)+1013904223)>>>0;return Math.floor(n*z/4294967296)}
 const ids=pairs.map((_,i)=>i),ks=[0,0,1,1,rand(2)];
 return ks.map((_,j)=>{const ix=j+rand(5-j);[ks[ix],ks[j]]=[ks[j],ks[ix]];return [ids.splice(rand(ids.length),1)[0],ks[j]]})
}
if($('#round')){
 const now=Math.floor(Date.now()/86400000),requested=Number(param.get('set'));
 const fixed=Number.isInteger(requested)&&requested>=20500&&requested<=now+1?requested:now;
 const pane=$('#round');let index=0,points=[],day=fixed,game=deck(day),mode=param.get('set')?'Friend’s set':'Daily round';
 function focus(){pane.focus({preventScroll:true});if(pane.getBoundingClientRect().top<0)pane.scrollIntoView({block:'start'})}
 function head(){return '<div class="between"><span class="k">'+mode+' &nbsp; '+Math.min(index+1,5)+' / 5</span><div class="dots" aria-label="'+points.filter(Boolean).length+' correct">'+game.map((_,j)=>'<span class="'+(j<points.length?(points[j]?'yes':'no'):j===index?'on':'')+'"></span>').join('')+'</div></div>'}
 function ask(){
  const [i,k]=game[index],o=pairs[i];
  pane.innerHTML=head()+'<blockquote>'+safe(o.q[k])+'</blockquote><div class="pair"><button id="bard">'+feather+'Shakespeare</button><button id="bible">'+book+'The Bible</button></div>';
  $('#bard').onclick=()=>reveal(0);$('#bible').onclick=()=>reveal(1);
 }
 function reveal(pick){
  if(points.length>index)return;
  const [i,k]=game[index],o=pairs[i];points.push(pick===k);
  const result=points.filter(Boolean).length;
  pane.innerHTML=head()+'<h2>'+(pick===k?'Yes. ':'It’s ')+safe(label[k])+'.</h2><b>'+safe(o.sources[k])+'</b><p>'+safe(o.why[k])+'</p><div class="row"><button id="nextline">'+(index<4?'Next line →':'See your score →')+'</button><a class="jump" target="_blank" rel="noopener" href="'+o.file+track+'">See both texts ↗</a></div><small>'+result+' of '+(index+1)+' correct</small>';
  $('#nextline').onclick=()=>{index++;if(index===5)finish();else ask();focus()};focus()
 }
 function finish(){
  const score=points.filter(Boolean).length;
  pane.innerHTML='<span class="k">Final score</span><h2>'+score+'/5 · '+(score===5?'A perfect read.':'Which one surprised you?')+'</h2><p>Send the same five lines to a friend. The answers stay hidden until they choose.</p><div class="row"><button id="sharedeck">Challenge a friend</button><button id="again" class="alt">Another five</button></div>';
  $('#mini').innerHTML='<details><summary>Review all five answers</summary>'+game.map(([i,k],j)=>'<p>'+(points[j]?'✓ ':'× ')+safe(pairs[i].q[k])+' · <a href="'+pairs[i].file+track+'">'+safe(pairs[i].sources[k])+'</a></p>').join('')+'</details>';
  $('#sharedeck').onclick=()=>send('Bible or Shakespeare? I scored '+score+'/5. '+points.map(x=>x?'🟩':'⬜').join('')+' Your turn. '+root+'?set='+day+'&from=friend',true);
  $('#again').onclick=()=>{day=20500+((day-20501+(now-20499))%(now-20499));index=0;points=[];game=deck(day);mode='Practice';$('#mini').innerHTML='';ask();focus()}
 }
 ask()
}
if($('#channel')){
 const field=$('#channel'),validation=$('#validation');
 function partnerID(){
  const raw=field.value.trim();if(!raw)return '';
  const ok=raw.match(/^https:\/\/influ\.to\/forged\/([a-zA-Z0-9_-]{1,64})\/?$/);
  return ok&&!/^yourcode$/i.test(ok[1])?ok[1]:null
 }
 field.oninput=()=>{
  const id=partnerID();validation.textContent=id===null?'Use the complete public FORGED link from InfluTo, with your own code.':id?'Format accepted. Check the code against your InfluTo account before sharing.':'Leave blank for unpaid invitations.';
  all('.result').forEach(r=>{r.hidden=true;r.replaceChildren()})
 };
 all('[data-build]').forEach(btn=>btn.onclick=()=>{
  const id=partnerID();if(id===null){field.oninput();field.focus();return}
  const i=+btn.dataset.build,o=pairs[i],wrap=btn.closest('section').querySelector('.result');wrap.hidden=false;
  const text=(id?'Affiliate disclosure: I may earn a commission if you buy FORGED Premium through this link.\n\n':'')+'“'+o.q[o.lead]+'”\nBible or Shakespeare? Decide first, then check the other line about '+o.topic.toLowerCase()+'.\n'+root+o.file+'?from=creator'+(id?'#ref='+id:'')+'\n\nFrom Honest Little Apps, publisher of FORGED for men. The quiz, Bible Basics and Day 1 are free. Days 2–90 require Premium. English · iPhone and iPad.';
  wrap.style.width='100%';wrap.innerHTML='<textarea readonly rows="9" aria-label="Invitation to share"></textarea><button>Copy invite</button>';
  wrap.querySelector('textarea').value=text;wrap.querySelector('button').onclick=()=>send(text,false)
 });
 all('[data-img]').forEach(btn=>btn.onclick=()=>{
  const i=+btn.dataset.img,r=btn.closest('section').querySelector('.result');r.hidden=false;
  r.innerHTML='<img class="art" alt="Question card with QR code" src="'+cardName(i)+'.svg"><a class="btn">Save</a><p class="fine">The QR opens the ordinary free round. Add your disclosed invite separately.</p>';png(r.querySelector('a'),i)
 })
}
