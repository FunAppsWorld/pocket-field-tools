'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const ref=new URLSearchParams(location.hash.substring(1)).get('via')||'';
const valid=s=>/^[A-Za-z0-9_-]{2,64}$/.test(s)&&!/^(yourcode|code|example|demo|test|placeholder)$/i.test(s);
const app=$('#app'), sponsor=$('#sponsor');
const src=new URLSearchParams(location.search).get('src');
function track(ch){
 if(!app)return;
 const u=new URL(app.href);u.searchParams.set('ct','fgAnswer'+ch);app.href=u.href;
 $('#qr').src='fgAnswer'+ch+'.svg';
}
const channel=({card:'Card',press:'Press',share:'Share',social:'Social'})[src];
if(['Card','Press','Share','Social'].includes(channel))track(channel);
if(sponsor&&valid(ref)){
 sponsor.hidden=false;
 $('#partnerGo').href='https://influ.to/forged/'+ref;
 $('#refcode').textContent=ref;
 all('[data-route]').forEach(a=>a.hash='via='+ref);
}
const share=async (text,place,button,allowShare=false)=>{
 try{
  if(allowShare&&navigator.share){await navigator.share({text});place.textContent='Share sheet closed.';return}
  await navigator.clipboard.writeText(text);place.textContent='Copied.';
 }catch(e){
  if(e.name==='AbortError')return;
  const ta=document.createElement('textarea');ta.rows=5;ta.readOnly=true;ta.value=text;ta.setAttribute('aria-label','Select and copy');place.replaceChildren('Select the text and copy it.',ta);ta.select();
 }
};
all('[data-answer]').forEach(btn=>btn.addEventListener('click',()=>{
 all('[data-answer]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
 $('#result').textContent=btn.dataset.answer;
 $('#nextline').hidden=false;
}));
if($('#copyline'))$('#copyline').onclick=e=>share($('#line').textContent.replace(/^“|”$/g,''),$('#notice'),e.target);
if($('#invite'))$('#invite').onclick=e=>share($('#scenario').textContent+' Which reply would you choose? '+$('link[rel=canonical]').href+'?src=share#pair',$('#notice'),e.target,true);
if($('#start')){
 const start=$('#start'),vote=$('#vote'), hand=$('#hand'), show=$('#together'), res=$('#pairResult'),values=all('#vote button'),label=$('#whose');
 let first=-1;
 const mode=(curr,focus)=>{[start,vote,hand,show].forEach(t=>t.hidden=t!==curr);if(focus)focus.focus({preventScroll:true})};
 function ballot(){
 label.textContent=first<0?'Person one · Choose privately':'Person two · Choose privately';
 mode(vote,label)
 }
 start.onclick=()=>{first=-1;ballot()};
 hand.onclick=ballot;
 values.forEach((b,i)=>b.onclick=()=>{
  if(first<0){first=i;mode(hand,hand);return}
  res.textContent=(first===i?'You both picked “'+b.textContent+'”. What made you choose it?':'One chose “'+values[first].textContent+'”. Two chose “'+b.textContent+'”. What surprised you?');
  mode(show,res);
  if(!channel)track('Pair')
 });
 $('#clear').onclick=()=>{first=-1;res.textContent='';mode(start,start)};
}
all('[data-group]').forEach(btn=>btn.onclick=()=>{
 all('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
 all('[data-kind]').forEach(a=>a.hidden=btn.dataset.group!=='All'&&a.dataset.kind!==btn.dataset.group)
});
const input=$('#partner');
if(input){
 function sync(){
 const m=input.value.trim().match(/^https:\/\/influ\.to\/forged\/([a-zA-Z0-9_-]{2,64})\/?$/i);
 const code=m&&valid(m[1])?m[1]:null;
 $('#validation').textContent=code?'Link format accepted. Verify your own code with InfluTo before posting.':input.value?'Use your personal InfluTo link for FORGED. No query string or placeholder.':'Enter your link to create all 18 disclosed invitations.';
 all('article').forEach(a=>{
 const out=a.querySelector('textarea'),btn=a.querySelector('button'),status=a.querySelector('[role=status]'),url=a.querySelector('[data-exercise]').href;
 out.hidden=btn.hidden=!code;status.textContent='';
 if(!code){out.value='';return}
 out.value='Ad · I may earn a commission if you subscribe through my FORGED link or code.\n\n'+a.querySelector('blockquote').textContent+'\n\nFree conversation exercise with '+a.dataset.ref+'\n'+url+'#via='+code+'\n\nFORGED is a Bible devotional for men on iPhone and iPad. Day 1 is free. Days 2–90 require Premium.\nhttps://influ.to/forged/'+code;
 btn.onclick=()=>share(out.value,status,btn)
 })
 }
 input.oninput=sync;sync()
}
