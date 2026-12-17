(()=>{
'use strict';
const $=s=>document.querySelector(s), ALL=s=>[...document.querySelectorAll(s)], data=JSON.parse($('#data').textContent), ref='fg-two-host';
const host=new URLSearchParams(location.search).get('via')==='host';
if(host){ALL('.apple').forEach(a=>{let u=new URL(a.href);u.searchParams.set('ct',ref);a.href=u.href});if($('#qr'))$('#qr').src='host.png'}
async function copy(value,feedback,field){
 try{await navigator.clipboard.writeText(value);feedback.textContent='Copied. Share only when you are ready.'}
 catch{field.hidden=false;field.value=value;field.focus();field.select();feedback.textContent='Use Copy on the selected text.'}
}
function node(tag,text,cls=''){const n=document.createElement(tag);n.textContent=text;n.className=cls;return n}
const play=$('#play');
if(play){
 const pairs=data.flatMap((p,i)=>p.names.map(n=>({n,i,url:p.path}))), small=data.length===1;
 let current=pairs,first=null;
 function draw(title,help){play.replaceChildren();play.append(node('div',small?'One phone  /  two votes':'Pass the phone  /  private vote','tag'),node('h2',title),node('p',help));}
 function focus(){play.focus({preventScroll:true});play.scrollIntoView({block:'nearest'})}
 function action(label,fn,style=''){const el=node('button',label,style);el.type='button';el.onclick=fn;play.append(el);return el}
 function start(){
  first=null;draw('Pick the names you like.',small?'Choose one, both or neither. Hand over the phone once your picks are hidden.':'Pick as many as you like. Hide your choices, then hand the phone to the other person.');
  if(!small){
   const line=node('div','','stager'),lab=node('label','Show'),sel=node('select','');lab.htmlFor='group';sel.id='group';
   for(const [v,s] of [['quick','Quick round · 6 names'],['all','All 36 names'],['boys','18 boy names'],['girls','18 girl names']]){const opt=node('option',s);opt.value=v;sel.append(opt)}
   sel.onchange=()=>{current=sel.value==='quick'?pairs.filter(p=>[0,9,17].includes(p.i)):sel.value==='boys'?pairs.slice(0,18):sel.value==='girls'?pairs.slice(18):pairs;renderChoices()};
   line.append(lab,sel);play.append(line);
   const pick=new URLSearchParams(location.search).get('pick');
   sel.value=['boys','girls'].includes(pick)?pick:'quick';sel.onchange();return
  }
  renderChoices()
 }
 function renderChoices(){
  play.querySelector('.ballot')?.remove();const box=node('div','','ballot'), list=node('div','','cards');if(small)list.style.gridTemplateColumns='repeat(2,1fr)';
  const count=node('span','0 picked','stage');count.setAttribute('aria-live','polite');
  const selected=new Set();
  for(const p of current){const b=node('button',p.n);b.type='button';b.setAttribute('aria-pressed','false');b.onclick=()=>{
    if(selected.has(p))selected.delete(p);else selected.add(p);
    b.setAttribute('aria-pressed',String(selected.has(p)));count.textContent=selected.size+' picked'
   };list.append(b)}
  const submit=node('button',first?'Show shared picks':'Hide my picks');submit.type='button';
  submit.onclick=()=>{
   if(first!==null){const result=current.filter(p=>selected.has(p)&&first.has(p));first=null;finish(result);return}
   first=selected;draw('Pass the phone.','The first picks are hidden. Give the phone to the second person for a fresh vote.');
   action('Start second vote',()=>{draw('Your turn.','Choose any names you like. Only shared choices will be shown.');renderChoices();focus()},'stack');
   action('Reset both votes',()=>{current=pairs;start();focus()},'outline stack');focus()
  };
  const row=node('div','','actions');row.append(submit,count);box.append(list,row,node('small','Choices stay in this tab and clear on reload.'));play.append(box)
 }
 function finish(result){
  const many=result.length>1;
  draw(result.length?(many?'Your shared picks':'One shared yes'):'No match yet.',result.length?(small?'Choose a keepsake below to save a promise for this name.':'Choose a shared name to read its story and save a card.'):'Try a different question. Which name would you keep in the middle, even if it never came first?');
  for(const p of result){const a=node('a',p.n,'resultlink');a.href=(small?'':p.url+(host?'?via=host':''))+'#name-'+p.n.toLowerCase();a.append(node('small','Read & save ↗'));play.append(a)}
  if(!result.length&&small){const link=node('a','Try all 36 names ↗','resultlink');link.href='./'+(host?'?via=host':'');play.append(link)}
  const go=node('a','For dads · Try FORGED Day 1 free ↗','apple btn stack');go.href=$('.apple').href;go.target='_blank';go.rel='noopener';play.append(go,node('small','iPhone & iPad · Days 2–90 require Premium.'));
  action('Start over',()=>{current=pairs;start();focus()},'outline stack');focus()
 }
 start()
}
if($('#maker')){
 const sel=$('#which'),c=$('canvas'),ctx=c.getContext('2d'),dl=$('#save'),row=data[0];
 function card(){
  const i=+sel.value,n=row.names[i],p=row.promises[i],r=row.refs[i];
  ctx.fillStyle='#0e3537';ctx.fillRect(0,0,1080,1350);ctx.textAlign='center';
  ctx.lineWidth=3;ctx.strokeStyle='#ba905e';ctx.strokeRect(50,50,980,1250);
  ctx.fillStyle='#ffd69c';ctx.font='bold 30px sans-serif';ctx.fillText('A   P R O M I S E   F O R',540,220);
  ctx.fillStyle='#fffaf1';ctx.font='italic 154px Georgia,serif';ctx.fillText(n,540,427,920);
  ctx.beginPath();ctx.moveTo(460,530);ctx.lineTo(620,530);ctx.stroke();
  ctx.font='54px Georgia,serif';const lines=[];let line='';
  for(const w of p.split(' ')){if(ctx.measureText((line+' '+w).trim()).width>824){lines.push(line);line=w}else line=(line+' '+w).trim()}lines.push(line);
  lines.forEach((t,j)=>ctx.fillText(t,540,746+(j-(lines.length-1)/2)*74,855));
  ctx.fillStyle='#ffd69c';ctx.font='34px sans-serif';ctx.fillText('Inspired by '+r,540,1026,850);
  ctx.font='25px sans-serif';ctx.fillText('TWO YESES     /     HONEST LITTLE APPS',540,1212);
  c.setAttribute('aria-label',n+' — '+p+' Inspired by '+r);dl.download='promise-for-'+n.toLowerCase()+'.png';dl.href=c.toDataURL('image/png');$('#saved').textContent='';
 }
 if(location.hash==='#name-'+row.names[1].toLowerCase())sel.value='1';
 sel.onchange=card;ALL('[data-pick]').forEach(a=>a.onclick=()=>{sel.value=a.dataset.pick;card()});
 $('#sendcard').onclick=async()=>{
  try{const blob=await new Promise(r=>c.toBlob(r));const file=new File([blob],dl.download,{type:'image/png'});if(!navigator.canShare?.({files:[file]}))throw Error();await navigator.share({files:[file],title:'A promise for '+row.names[+sel.value]})}catch(e){if(e.name!=='AbortError')$('#saved').textContent='Use Save PNG, then share it from your photos or files.'}
 };card();
}
if($('#sharelink'))$('#sharelink').onclick=()=>copy($('link[rel="canonical"]').href,$('#shared'),$('#manual'));
if($('#referral')){
 const showKit=()=>{if(/^#kit-\d+$/.test(location.hash)){const dt=document.getElementById(location.hash.slice(1));if(dt){dt.open=true;dt.scrollIntoView()}}};showKit();window.addEventListener('hashchange',showKit);
 const code=$('#referral'),valid=/^https:\/\/influ\.to\/forged\/[a-zA-Z0-9_-]{2,80}\/?$/;
 function update(){
  const link=code.value.trim(),ok=valid.test(link);$('#validation').textContent=link&&!ok?'Use your issued https://influ.to/forged/… link with no extra parameters.':'';
  ALL('[data-kit]').forEach((box,i)=>{
   const item=data[i],txt=box.querySelector('textarea');
   const free='Two Yeses by Honest Little Apps · Free name exercise\n'+item.caption+'\n'+item.url+'?via=host';
   txt.value=link?(ok?'Ad · I may earn a commission if you subscribe to FORGED through my link.\n\n'+free+'\n\nFor dads, FORGED is a separate Bible devotional for men on iPhone and iPad. Day 1 is free. Days 2–90 require Premium. Use my link before your first purchase.\n'+link:''):free;
   const btn=box.querySelector('button'),msg=box.querySelector('.saved');msg.textContent='';btn.disabled=!txt.value;btn.textContent=ok?'Copy disclosed invitation':'Copy free activity';btn.onclick=()=>copy(txt.value,msg,txt)
  })
 }
 code.addEventListener('input',update);update();
}
if(host)ALL('a').filter(a=>!a.hasAttribute('target')&&!a.getAttribute('download')&&a.href.startsWith(location.origin+location.pathname.split('two-yeses/')[0]+'two-yeses/')&&!a.getAttribute('href').startsWith('#')&&!a.href.endsWith('.xml')).forEach(a=>{const u=new URL(a.href);u.searchParams.set('via','host');a.href=u.href});
})();
