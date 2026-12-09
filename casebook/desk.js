'use strict';
const params = new URLSearchParams(location.search);
const embed = params.get('embed') === '1';
const src = embed ? 'embed' : (['deck','class','social','guide','brightspace','faith','wdg','cash-guide','focus-guide','educator'].includes(params.get('from')) ? params.get('from') : 'web');
document.querySelectorAll('[data-store]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('ct','casebook-'+src);a.href=u.href;});
const num = new Intl.NumberFormat('en',{maximumFractionDigits:3});
const money = new Intl.NumberFormat('en',{minimumFractionDigits:2,maximumFractionDigits:2});
function calculate(op,a,b){
 if(![a,b].every(Number.isFinite)||a<0||b<0)throw Error('Enter two numbers of zero or more.');
 if(['ceildiv','floordiv','div','frames','sessions'].includes(op)&&!b)throw Error('The second number must be greater than zero.');
 if(op==='interval'&&(b<2||!Number.isInteger(b)))throw Error('Use at least two whole frames.');
 if(op==='part'&&b>a)throw Error('The part cannot exceed the whole.');
 const methods={mul:()=>a*b,sub:()=>a-b,change:()=>b-a,part:()=>a-b,add:()=>a+b,ceildiv:()=>Math.ceil(a/b),floordiv:()=>Math.floor(a/b),div:()=>a/b,overlap:()=>Math.max(0,b-a),frames:()=>Math.floor(a*60/b)+1,interval:()=>a/(b-1),hours:()=>a*b/60,sessions:()=>Math.ceil(a*60/b),litres:()=>a*b*1000};
 const v=methods[op]();if(!Number.isFinite(v))throw Error('Try a smaller number.');return v;
}
function makeButton(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;}
function fallbackCopy(s,button){
 const area=document.createElement('textarea');area.setAttribute('aria-label','Text to copy');area.readOnly=true;area.value=s;button.after(area);area.focus();area.select();
}
async function copy(s,button){try{await navigator.clipboard.writeText(s);const label=button.textContent;button.textContent='Copied';setTimeout(()=>button.textContent=label,1500);}catch{fallbackCopy(s,button);}}
function shuf(xs){let a=xs.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
let ctx;let stops=[];
function playNotes(line){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Audio unavailable. Open the text score below.');
 ctx=ctx||new AC();ctx.resume();stops.forEach(x=>{try{x.stop()}catch{}});stops=[];
 const scale={C:0,D:2,E:4,F:5,G:7,A:9,B:11};line.split(' ').forEach((note,i)=>{const midi=12*(Number(note.slice(-1))+1)+scale[note[0]];let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.05+i*.43;
 o.type='triangle';o.frequency.value=440*Math.pow(2,(midi-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.39);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.41);stops.push(o);});
}
function setup(card){
 const r=JSON.parse(card.querySelector('script[type="application/json"]').textContent),type=r[1],ui=card.querySelector('.controls'),result=card.querySelector('.response'),actions=card.querySelector('.next'),status=card.querySelector('.live'),extra=card.querySelector('.extras');
 const respond=(heading,body)=>{result.textContent='';const b=document.createElement('strong'),p=document.createElement('p');b.textContent=heading;p.textContent=body;result.append(b,p);result.hidden=false;actions.hidden=false;};
 const ask=(a,b,why)=>shuf([a,b]).forEach(option=>ui.append(makeButton(option,()=>{respond(option===a?'That’s it.':'Take another look.',(option===a?'':a+'. ')+why); })));
 if(type==='C'||type==='W'){
  const fields=[4,6].map((idx)=>{const lab=document.createElement('label');lab.append(r[idx]);const input=document.createElement('input');input.type=type==='C'?'number':'text';if(type==='C'){input.min='0';input.step='any'}else{input.maxLength=300}input.value=r[idx+1];lab.append(input);ui.append(lab);return input;});
  const b=makeButton(type==='C'?'Calculate':'Make my note',()=>{try{const vals=fields.map(f=>f.value.trim());if(vals.some(x=>!x))throw Error('Fill in both fields first.');if(type==='C'){const formatter=/currency|gross extra pay|monthly equivalent|per month|difference to check/i.test(r[9])?money:num;respond(formatter.format(calculate(r[8],Number(vals[0]),Number(vals[1])))+' '+r[9],r[10]);}else{const v=r[8].replace(/\{[ab]\}/g,k=>vals[k==='{a}'?0:1]);respond(v,r[9]);const cp=makeButton('Copy my note',()=>copy(v,cp));result.append(cp);}status.textContent='';}catch(e){status.textContent=e.message;result.hidden=true;actions.hidden=true;}});
  ui.append(b);fields.forEach(f=>{f.addEventListener('keydown',e=>{if(e.key==='Enter')b.click()});f.addEventListener('input',()=>{result.hidden=true;actions.hidden=true;status.textContent='';});});
 }else if(type==='S'){
  const sequence=r[4].split('~');let seq=shuf(sequence);if(seq.every((x,i)=>x===sequence[i]))seq.push(seq.shift());let selected=[];
  const draw=()=>{ui.textContent='';const p=document.createElement('p');p.textContent=selected.length?'Your order: '+selected.join(' → '):'Tap the first item, then the next.';ui.append(p);
   seq.filter(x=>!selected.includes(x)).forEach(x=>ui.append(makeButton(x,()=>{selected.push(x);draw();if(selected.length===sequence.length){const good=selected.every((v,i)=>v===sequence[i]);respond(good?'In order.':'Here is the sequence.',sequence.join(' → ')+'. '+r[5]);}})));
   if(selected.length)ui.append(makeButton('Start again',()=>{selected=[];result.hidden=true;actions.hidden=true;draw();}));};draw();
 }else if(type==='M'){const strip=document.createElement('div');strip.className='strip';strip.textContent=r[4];ui.append(strip);
  const hide=makeButton('Hide the strip and answer',()=>{ui.textContent='';let p=document.createElement('p');p.textContent=r[5];ui.append(p);ask(r[6],r[7],r[8]);});ui.append(hide);
 }else if(type==='V'||type==='T'){
  const p=makeButton(type==='T'?'▶ Play phrase':'▶ Play announcement',()=>{try{if(type==='T')playNotes(r[4]);else{if(!('speechSynthesis'in window))throw Error('Spoken audio unavailable. Open the transcript below.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(r[4]);u.lang='en-US';u.rate=.88;u.onerror=()=>status.textContent='Open the transcript if the voice is unavailable.';speechSynthesis.speak(u);} }catch(e){status.textContent=e.message;}});ui.append(p);ask(r[5],r[6],r[7]);
 }else ask(r[4],r[5],r[6]);
 const address=new URL(location.pathname,location.origin);address.hash=card.id;
 const link=makeButton('Copy link',()=>copy(address.href,link));extra.append(link);
 if(!embed){const share=document.createElement('details'),caption=document.createElement('summary');caption.textContent='Share this exercise';share.append(caption);share.className='publish';const box=document.createElement('div');box.className='jump';share.append(box);const linked=(label,href)=>{const a=document.createElement('a');a.textContent=label;a.href=href;a.target='_blank';a.rel='noopener';box.append(a);};const title=r[2],social=new URL(address),lesson=new URL(address);social.searchParams.set('from','social');lesson.searchParams.set('from','class');const enc=encodeURIComponent;
 if([2,5,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,24,26,30,31,32,35,36,41,44,45,46].includes(r[0]))linked('Assign in Google Classroom','https://classroom.google.com/share?url='+enc(lesson.href));
 linked('Share to Telegram','https://t.me/share/url?url='+enc(social.href)+'&text='+enc(title));linked('Email this exercise','mailto:?subject='+enc(title)+'&body='+enc(title+'\n'+social.href));
 if(navigator.share){const native=makeButton('Share on device',async()=>{try{await navigator.share({title,url:social.href});}catch{}});box.append(native);}card.append(share);}
 if(!embed){let emb=new URL(address);emb.searchParams.set('embed','1');const title=card.querySelector('h2').textContent.replace(/[&<>"']/g,'');const markup='<iframe src="'+emb.href+'" title="'+title+'" width="100%" height="660" loading="lazy"></iframe>';const b=makeButton('Copy embed',()=>copy(markup,b));extra.append(b);}
}
document.querySelectorAll('article.case').forEach(setup);
function view(){const cards=[...document.querySelectorAll('article.case')];if(embed&&cards.length){document.body.classList.add('embedded');let selected=cards.find(c=>'#'+c.id===location.hash)||cards[0];cards.forEach(c=>c.hidden=c!==selected);window.scrollTo(0,0);}}
view();window.addEventListener('hashchange',view);
const finder=document.querySelector('#find');if(finder){const tiles=[...document.querySelectorAll('.tile')],empty=document.querySelector('#found');finder.addEventListener('input',()=>{const q=finder.value.trim().toLowerCase();let n=0;tiles.forEach(t=>{t.hidden=!t.textContent.toLowerCase().includes(q);if(!t.hidden)n++;});empty.textContent=n+' matching collections';});}
