const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],params=new URLSearchParams(location.search),data=JSON.parse($('#data').textContent);
const via=params.get('via'),tags={pin:'Pin',slide:'Slide',video:'Reel',social:'Social',pal:'Friend',blog:'Blog',feed:'Feed',quiz:'Quiz',editor:'Press',host:'Host',game:'Game',board:'Board'};
const embedded=window.self!==window.top;
if(embedded) document.body.classList.add('embed');
function rebusReferral(ref, isEmbedded, explicit){
 if(isEmbedded || Object.prototype.hasOwnProperty.call(tags, explicit)) return '';
 try {
  const url=new URL(ref);
  if(url.protocol!=='https:') return '';
  if(url.hostname==='wordleverse.net'||url.hostname==='www.wordleverse.net')return 'WV';
  if(url.hostname==='mooncurio.com'||url.hostname==='www.mooncurio.com')return 'Moon';
  if(url.hostname==='boredombash.com'||url.hostname==='www.boredombash.com')return 'BBash';
  if(['bibletrivia.co.uk','www.bibletrivia.co.uk','biblepuzzles.com','www.biblepuzzles.com'].includes(url.hostname))return 'BibleTrivia';
 }catch{}
 return '';
}
function searchVisit(){try{const h=new URL(document.referrer).hostname;if(/^(www\.)?google\.(com|ca|co\.uk|com\.au|co\.nz|ie|co\.in)$/.test(h))return 'Google';if(/^(www\.)?bing\.com$/.test(h))return 'Bing'}catch{}return ''}
const rebusSource=rebusReferral(document.referrer,embedded,via)||(!embedded&&!via&&(searchVisit()||(params.get('utm_source')==='wordleverse.net'?'WVTag':'')))||'';
for(const el of $$('a.store')){
 const u=new URL(el.href);
 if(u.origin==='https://apps.apple.com'&&u.pathname.endsWith('/id6794772046')){
  if(rebusSource){
   const surface=u.searchParams.get('ct');
   if(['fgRebusFinish','fgRebusHome','fgRebusRead'].includes(surface))u.searchParams.set('ct','fgRebus'+rebusSource+surface.slice('fgRebus'.length));
  }else if(Object.prototype.hasOwnProperty.call(tags,via))u.searchParams.set('ct','fgRebus'+tags[via]);
 }
 el.href=u.href;
}
if(rebusSource)for(const el of $$('[data-forged-rebus-preview]')){
 const u=new URL(el.href);
 u.searchParams.set('entry',['Google','Bing','WVTag'].includes(rebusSource)?'rebus-'+rebusSource:rebusSource==='Moon'?'word-in-sight-moon':rebusSource==='BBash'?'word-in-sight-boredombash':rebusSource==='BibleTrivia'?'rebus-bibletrivia':'word-in-sight-wordleverse');
 el.href=u.href;
}
async function copy(s,b){
 try{await navigator.clipboard.writeText(s);b.textContent='Copied ✓'}catch{prompt('Copy this text',s)}
}

// A challenge link goes straight to the playable clue, never its answer page.
function clueLink(number){
 const u=new URL('./',location.href);
 u.searchParams.set('p',String(number).padStart(2,'0'));
 u.searchParams.set('via','pal');
 u.hash='round';
 return u.href;
}
async function shareClue(button,container,number,score){
 const url=clueLink(number), message='Bible picture clue '+String(number).padStart(2,'0')+' of 18.'+(score?' '+score+'.':'')+' Can you name the phrase without a hint?';
 let status=container.querySelector('[data-invite-status]');
 let field=container.querySelector('[data-invite-copy]');
 if(!status){status=document.createElement('small');status.dataset.inviteStatus='';status.setAttribute('role','status');status.style.display='block';container.append(status)}
 if(field)field.hidden=true;
 if(typeof navigator.share==='function'){
  try{await navigator.share({title:'Bible picture clue',text:message,url});status.textContent='Shared the playable clue, not the answer.';return}
  catch(e){if(e&&e.name==='AbortError'){status.textContent='Share cancelled.';return}}
 }
 const full=message+' '+url;
 try{await navigator.clipboard.writeText(full);status.textContent='Challenge copied. No answer included.'}
 catch{
  if(!field){field=document.createElement('textarea');field.dataset.inviteCopy='';field.readOnly=true;field.rows=3;field.setAttribute('aria-label','Copy the challenge invitation');field.style.cssText='width:100%;max-width:100%;box-sizing:border-box;margin-top:8px;color:inherit;background:transparent;border:1px solid currentColor;border-radius:6px;padding:8px;font:inherit';container.append(field)}
  field.value=full;field.hidden=false;field.focus();field.select();status.textContent='Select and copy the invitation below.'
 }
}
if(!$('#round')){
 const clue=$('main .grid > div > a[href^="./?p="]');
 if(clue){
  const parsed=new URL(clue.href), number=Number(parsed.searchParams.get('p'));
  if(Number.isInteger(number)&&number>=1&&number<=18&&parsed.hash==='#round'){
   const group=document.createElement('div');group.style.cssText='display:flex;flex-direction:column;align-items:flex-start;gap:5px;margin:12px 0 20px';
   const button=document.createElement('button');button.type='button';button.textContent='Challenge a friend';button.style.cssText='min-height:44px;max-width:100%;padding:8px 14px';button.onclick=()=>shareClue(button,group,number,'');
   const hint=document.createElement('small');hint.textContent='Send the playable picture, not this explanation.';
   group.append(button,hint);clue.after(group);
  }
 }
}

if($('#round')){
 const day=Math.floor(Date.now()/86400000),pick=Number(params.get('p')),pos=pick>=1&&pick<=18&&Number.isInteger(pick)?pick-1:((day-20804)%18+18)%18;
 const v=data[pos],words=v.a.toUpperCase().split(' '),used=[],label=$('#status'),bank=$('#bank'),tray=$('#tray');
 let tries=0,done=false,helped=false;
 $('#deck').textContent=(pick===pos+1?'Open round':'Daily puzzle')+'   /   '+v.n+' of 18';$('#pic').src=v.n+'.svg';$('#pic').alt=v.alt;
 const extras=['AND','DOWN','ON','OVER','IN','THE','WITH','AT','FOR','BY','TO','OF','OUT'].filter(w=>!words.includes(w));
 let list=words.concat(extras[pos%extras.length],extras[(pos+3)%extras.length]);
 for(let j=list.length-1;j>0;j--){let k=(pos*41+7*j*j+11)%(j+1);[list[j],list[k]]=[list[k],list[j]]}
 const el=(s,fn,par)=>{let b=document.createElement('button');b.textContent=s;b.onclick=fn;par.appendChild(b);return b};
 const draw=()=>{tray.replaceChildren();for(let b of used)el(b.textContent,()=>{if(done)return;used.splice(used.indexOf(b),1);b.disabled=false;label.textContent='';draw()},tray);
 if(!used.length)tray.textContent='Tap '+words.length+' words in order';};
 for(let w of list){let b=el(w,()=>{if(done)return;b.disabled=true;used.push(b);draw();label.textContent='';
 if(used.length===words.length){
 if(used.map(x=>x.textContent).join(' ')===words.join(' '))finish(true);
 else{tries++;label.textContent='Try a different order. Tap a word above to remove it, or clear the row.';$$('#bank button').forEach(x=>x.disabled=true)}
 }},bank)}
 tray.addEventListener('click',()=>{if(!done)$$('#bank button').forEach(b=>b.disabled=used.includes(b))});draw();
 $('#undo').onclick=()=>{used.length=0;$$('#bank button').forEach(b=>b.disabled=false);label.textContent='';draw()};
 $('#hint').onclick=()=>{helped=true;label.textContent=v.hint+' Start with “'+words[0]+'”.'};
 $('#reveal').onclick=()=>finish(false);
 function finish(solved){
 done=true;$('#controls').hidden=true;$('#result').hidden=false;
 const score=solved?(helped?'Solved with a hint':tries?'Solved in '+(tries+1)+' tries':'First try!'):'Answer revealed';
 $('#score').textContent=score+'   /   '+v.ref;$('#phrase').textContent=v.a;$('#brief').textContent=v.note;
 $('#step').textContent=v.act;$('#study').href=v.slug+(tags[via]?'?via='+via:'');$('#study').textContent=v.q+' →';
 $('#next').href='?p='+data[(pos+1)%18].n+(tags[via]?'&via='+via:'')+'#round';
 $('#share').onclick=e=>shareClue(e.target,e.target.parentElement,v.n,score);
 $('#phrase').focus({preventScroll:true});$('#result').scrollIntoView({block:'nearest'});
 }
}
if($('#kits')){
 const a=$('#kit'),code=$('#code'),link=$('#partner'),form=$('#caption');
 const params2=location.hash.slice(1);if(data.some(v=>v.n===params2))a.value=params2;
 function render(){
 let v=data[Number(a.value)-1];$('#scan').src=v.n+'-scan.png';$('#how').textContent=v.how;$('#demo').poster=v.n+'.png';$('#demo').src=v.n+'.mp4';$('#download').href=v.n+'.mp4';$('#card').href=v.n+'.png';$('#alt').textContent=v.alt;
 $('#solution').textContent=v.a+' • '+v.ref+'. '+v.note+' '+v.ask;
 $('#quiz').href='./?p='+v.n+'&via=host';$('#learn').href=v.slug;
 const c=code.value.trim(),l=link.value.trim(),valid=/^[a-zA-Z0-9_-]{2,48}$/.test(c)||/^https:\/\/influ\.to\/forged\/[A-Za-z0-9_-]+\/?$/.test(l);
 const approved=$('#ad').checked;$('#fields').hidden=!approved;
 const path=new URL('./',location.href).href+'?p='+v.n+'&via=host';
 const hook='Can you name this Bible phrase in seven seconds? '+v.hint+' '+path+'\n\nAfter the reveal — '+v.hook;
 form.value=approved?(valid?'Ad • I earn a commission on qualifying FORGED subscriptions and renewals through my link or code.\n\n'+hook+'\n\nTry FORGED: Daily Bible for Men free every day. Days 2–90 of the optional full journey require Premium. '+(/^https:\/\/influ\.to\/forged\/[A-Za-z0-9_-]+\/?$/.test(l)?l:'Enter my code '+c+' in FORGED before your first purchase. https://apps.apple.com/app/id6794772046'):''):hook;
 $('#invalid').hidden=!approved||valid;$('#copy').disabled=!form.value;$('#copy').textContent='Copy invitation';$('#copy').onclick=e=>copy(form.value,e.target)
 }
 for(let o of [a,code,link,$('#ad')])o.oninput=render;render();
}
