const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)], fmt=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const via=location.hostname==='rssamp.com'?'rss':new URLSearchParams(location.search).get('via'),src={duet:'Duet',second:'Second',church:'Church',rss:'Feed',choir:'Choir',desk:'Desk',table:'Table',eve:'Eve',peer:'Peer',host:'Host',tools:'Tool',dir:'List'};
const suffix=Object.hasOwn(src,via)?src[via]:'Web';
function campaign(which){all('[data-store]').forEach(a=>{let u=new URL(a.href);u.searchParams.set('ct','fgRead'+document.body.dataset.tag+which);a.href=u})}
campaign(suffix);
if($('total')){
 const lines=all('.line');
 const update=()=>{let n=0,secs=0;const speed=+$('speed').value,pause=Math.max(0,Math.min(120,Math.round(+$('gap').value||0)));for(let l of lines){let t=Math.round(+l.dataset.words*60/speed);l.querySelector('.duration').textContent=fmt(t);if(l.querySelector('input').checked){secs+=t;n++}}
 $('total').textContent=n+' selected · '+fmt(secs+Math.max(0,n-1)*pause)+' including handovers';
 $('plan').value=lines.filter(l=>l.querySelector('input').checked).map((l,i)=>(i+1)+'. '+l.querySelector('strong').textContent+' · '+l.querySelector('.duration').textContent+'\n'+'https://funappsworld.github.io/pocket-field-tools/lectern/'+l.querySelector('a').dataset.reading+'?via=host').join('\n\n')};
 if(Object.hasOwn(src,via)&&location.hostname!=='rssamp.com')lines.forEach(l=>l.querySelector('a').href+='?via='+via);
 all('input,select').forEach(t=>t.oninput=update);
 all('[data-set]').forEach(b=>b.onclick=()=>{lines.forEach((l,i)=>l.querySelector('input').checked=b.dataset.set==='nine'?i<9:b.dataset.set==='home'?i>=9:false);update()});update();
}else{
 let running=false,start=0,elapsed=0,scale=1;
 const secs=()=>Math.round((elapsed+(running?performance.now()-start:0))/1000);
 function tick(){$('clock').textContent=fmt(secs())}
 function pause(){if(running){elapsed+=performance.now()-start;running=false}tick()}
 $('begin').onclick=()=>{if(running){pause();$('begin').textContent='Resume'}else{start=performance.now();running=true;$('begin').textContent='Pause';$('done').disabled=false;$('result').hidden=true}};
 setInterval(()=>{if(running)tick()},300);
 $('done').onclick=()=>{pause();let n=secs();$('begin').textContent='Start again';$('done').disabled=true;$('result').hidden=false;$('timing').textContent=n<5?'Try a full reading to see your pace.':fmt(n)+' elapsed · about '+Math.round(+document.body.dataset.words*60/n)+' words per minute if you read the full selection.';elapsed=0;$('result').focus();$('result').scrollIntoView({block:'center'});};
 $('reset').onclick=()=>{pause();elapsed=0;tick();$('begin').textContent='Start';$('done').disabled=true;$('result').hidden=true};
 for(const sign of [-1,1])$(sign<0?'minus':'plus').onclick=()=>{scale=Math.max(.85,Math.min(1.7,scale+sign*.12));$('passage').style.fontSize=(1.45*scale)+'rem'};
 const original=$('plan').value;
 $('peer').onclick=()=>{$('plan').value=$('peer').dataset.msg+' '+'https://funappsworld.github.io/pocket-field-tools/lectern/'+document.body.dataset.reading+'?via=peer';$('notice').textContent='Friend invitation ready to review.'};
 $('host').onclick=()=>{$('plan').value=original;$('notice').textContent='Reader invitation restored.'};
}
$('copy').onclick=async()=>{let t=$('plan');if(!t.value){$('notice').textContent='Choose a reading first.';return}try{await navigator.clipboard.writeText(t.value);$('notice').textContent='Copied. Share only with an invited reader.'}catch{t.select();$('notice').textContent='Use Copy on your device.'}};
if($('handover')){
 const choose=v=>{all('[data-voice]').forEach(p=>p.classList.toggle('marked',p.dataset.voice===v));all('[data-part]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.part===v)))};
 if(location.hash==='#handover'||via==='second'){ $('handover').open=true;choose(via==='second'?'2':'1') }
 all('[data-part]').forEach(b=>b.onclick=()=>choose(b.dataset.part));
 $('duocopy').onclick=async()=>{let t=$('duotext');t.select();try{await navigator.clipboard.writeText(t.value);$('duonote').textContent=' Copied'}catch{$('duonote').textContent=' Select and copy the cue.'}};
}