const render=(function render(d,chords,bpm,capo,tick,rounds=2){
const rate=22050,cmp=d[5]==='6/8',beats=d[5]==='4/4'?4:cmp?2:3,split=cmp?3:2,step=60/bpm/split,len=beats*split,bar=step*len,bars=4*rounds;
const out=new Float32Array(Math.ceil(((bars+1)*bar+.4)*rate));
const midi=[40,45,50,55,59,64];let seed=55;
function rnd(){seed=seed*16807%2147483647;return seed/1073741823.5-1}
function click(t,strong,gain){let j=Math.round(t*rate);for(let x=0;x<rate*.053;x++)out[j+x]+=gain*(Math.sin(x*(strong?.439:.328))+.06*rnd())*Math.exp(-x/245)}
const cache={};
function pluck(fret,str){
let note=midi[str]+fret+capo,key=note+'/'+str;if(cache[key])return cache[key];
let f=440*2**((note-69)/12),wave=new Float32Array(rate*5),pos=rate/f,nn=Math.floor(pos-.5),mix=pos-.5-nn,mem=new Float32Array(nn+3);
for(let j=0;j<mem.length;j++)mem[j]=rnd()*.32+Math.sin(2*Math.PI*j/pos)*.63+.21*Math.sin(4*Math.PI*j/pos)+.12*Math.sin(6*Math.PI*j/pos);
let prev=0,second=0,last=0;
for(let i=0;i<wave.length;i++){
let q=i%nn,v=mem[q],filtered=((v+prev)*(1-mix)+(prev+second)*mix)*.5;
mem[q]=filtered*.9992;second=prev;prev=v;let t=i/rate;
last=last*.37+.63*v;wave[i]=(last+.19*Math.sin(2*Math.PI*f*t)+.09*Math.sin(4.005*Math.PI*f*t)*Math.exp(-4*t)+.08*rnd()*Math.exp(-140*t))*Math.min(1,t*320)*Math.exp(-(1.23+.07*str)*t)
}return cache[key]=wave
}
const ev=Array.from({length:6},()=>[]),seq=d[3].split(' '),pats=d[4].split('/');
for(let k=0;k<beats;k++)click(k*split*step,k===0,.35);
for(let j=0;j<bars;j++){
let shape=chords[seq[j%4]],pat=pats[j%4]||pats[0],at=bar*(j+1);
if(tick)for(let k=0;k<beats;k++)click(at+k*split*step,k===0,.16);
for(let m=0;m<len;m++){
const op=pat[m],t=at+m*step;
if(op==='-')continue;
if(op==='.'){ev.forEach(x=>x.push([t,-1,0]));continue}
let active=[0,1,2,3,4,5].filter(z=>shape[z]!=='x');
if(m===0&&j&&seq[j%4]!==seq[(j-1)%4])ev.forEach(x=>x.push([t,-1,0]));
let use=op==='u'?[5,4,3]:op==='b'?[active[0]]:op==='p'?[3]:op==='i'?[4]:op==='t'?[5]:active;
use.forEach((str,z)=>{let time=t+z*(op==='D'?.008:.006);ev[str].push([time,+shape[str],(op==='D'?.88:op==='d'?.62:op==='u'?.56:.95)*(.97+rnd()*.032)])})
}}
ev.forEach((list,str)=>list.forEach(([time,fret,volume],j)=>{if(fret<0)return;let samp=pluck(fret,str),start=Math.round(time*rate),end=Math.round((list[j+1]?.[0]??(bars+1)*bar)*rate),last=Math.min(end-start,samp.length);for(let i=0;i<last;i++)out[start+i]+=samp[i]*volume*Math.min(1,(last-i)/260)}));
let max=.01;for(let i=0;i<out.length;i++){if(i>915)out[i]+=.064*out[i-914];if(i>1529)out[i]+=.048*out[i-1528];max=Math.max(max,Math.abs(out[i]))}
for(let i=0;i<out.length;i++)out[i]*=.84/max;
return {out,rate,bar,step,len,bars}
}),wav=(function wav({out,rate}){
let buf=new ArrayBuffer(44+out.length*2),v=new DataView(buf);function wr(i,str){for(let x=0;x<str.length;x++)v.setUint8(i+x,str.charCodeAt(x))}
wr(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);wr(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);wr(36,'data');v.setUint32(40,out.length*2,true);for(let i=0;i<out.length;i++)v.setInt16(44+2*i,Math.round(out[i]*32767),true);return buf
});
(function(){
'use strict'
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),{d,chords,idx,site}=JSON.parse($('#cfg').textContent),params=new URLSearchParams(location.search),via=params.get('via')||'',accept=/^(p|o|x)(0[1-9]|1[0-8])$/.test(via),tag=accept?via:idx===-2?'ear':idx===-1?'home':'t'+String(idx+1).padStart(2,'0');
$$('a').forEach(a=>{let u=new URL(a.href);if(u.host==='apps.apple.com')u.searchParams.set('ct','wg'+tag);else if(accept&&u.href.startsWith(site)&&!u.searchParams.has('via')&&(u.pathname.endsWith('/')||u.pathname.endsWith('.html')))u.searchParams.set('via',via);else return;a.href=u.href});
async function copy(t,el){try{await navigator.clipboard.writeText(t);let text=el.textContent;el.textContent='Copied ✓';setTimeout(()=>el.textContent=text,1800)}catch{window.prompt('Copy this text',t)}}
if($('#filter'))$('#filter').onchange=()=>$$('.tile').forEach(t=>t.hidden=$('#filter').value!=='All'&&t.dataset.group!==$('#filter').value);
$$('[data-partner]').forEach(b=>b.onclick=()=>copy(b.closest('article').querySelector('p').textContent+'\n'+b.closest('article').querySelector('a').href,b));
let ctx,src,raf=0,cacheKey='',audio,question,round=0,score=[],deck=[],locked=false;
function setup(){if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}
function stop(){if(src){src.onended=null;try{src.stop()}catch{}src.disconnect();src=null}cancelAnimationFrame(raf);$$('.active,.on').forEach(x=>x.classList.remove('active','on'));if($('#play')){$('#play').textContent='▶  Play 8 bars';$('#state').textContent='Ready for the count-in'}}
function play(audio,at=0,duration=0){
stop();setup();let buffer=ctx.createBuffer(1,audio.out.length,audio.rate);buffer.copyToChannel(audio.out,0);src=ctx.createBufferSource();src.buffer=buffer;src.connect(ctx.destination);let begin=ctx.currentTime+.045;
src.onended=()=>{stop();if(idx>=0){$('#state').textContent='Eight bars complete';$('#finish').hidden=false}};
src.start(begin,at,duration||buffer.duration);return begin
}
function get(){
const tempo=+$('#tempo').value,capo=+$('#capo').value,tick=$('#tick').checked,key=[tempo,capo,tick].join('-');if(key!==cacheKey){audio=render(d,chords,tempo,capo,tick);cacheKey=key}return audio
}
function settings(){
stop();$('#bpm').textContent=$('#tempo').value;
let names=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],capo=+$('#capo').value;
$$('.bar').forEach(el=>{el.querySelector('.actual').textContent='Hear '+el.dataset.chord.replace(/[A-G]/g,x=>names[(names.indexOf(x)+capo)%12])});
$('#tuning').textContent='Capo '+(capo||'off')+' · '+$('#tempo').value+' BPM'
}
if(idx>=0){
for(let id of ['#tempo','#capo','#tick'])$(id).oninput=settings;settings();
$('#play').onclick=()=>{if(src){stop();return}setup();let a=get(),begin=play(a);$('#play').textContent='■  Stop';let prev=-99;
function frame(){if(!src)return;let s=Math.floor((ctx.currentTime-begin)/a.step)-a.len;if(s!==prev){prev=s;$$('.active,.on').forEach(x=>x.classList.remove('active','on'));if(s<0){$('#state').textContent='Count in · '+Math.max(1,Math.floor((s+a.len)/(a.len/(d[5]==='6/8'?2:d[5]==='4/4'?4:3)))+1)}else if(s<a.len*a.bars){let j=Math.floor(s/a.len),cell=$$('.bar')[j%4];cell.classList.add('on');cell.querySelectorAll('.notes span')[s%a.len].classList.add('active');$('#state').textContent='Bar '+(j+1)+' / '+a.bars+' · '+cell.dataset.chord+' shape'}}raf=requestAnimationFrame(frame)}
frame()};
$('#wav').onclick=()=>{let el=document.createElement('a');el.href=URL.createObjectURL(new Blob([wav(get())],{type:'audio/wav'}));el.download=d[0]+'-'+$('#tempo').value+'bpm-capo'+$('#capo').value+'.wav';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),8000)};
$('#paper').onclick=()=>window.print();
$('#send').onclick=()=>copy(d[2]+' Try these four bars before our next rehearsal.\n'+site+d[0]+'.html?via=x'+String(idx+1).padStart(2,'0'),$('#send'));
}
if(idx===-2){
const keys=['G','C','D','Em','Am'],utc=new Date().toISOString().slice(0,10);let seed=Math.floor(Date.now()/86400000)+191;
const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
function fresh(){round=0;score=[];deck=[];for(let i=0;i<5;i++){let pool=keys.filter(x=>x!==deck.at(-1));deck.push(pool[Math.floor(rand()*pool.length)])}$('#roll').textContent='';$('#challenge').hidden=true;$('#again').hidden=true;$('#listen').hidden=false;next()}
function listen(){setup();const d=['','','',Array(4).fill(question).join(' '),'D-------','4/4',76,0];let a=render(d,chords,76,0,false,1);play(a,a.bar,2.8);$('#listen').textContent='▶  Hear it again';$$('#answers button').forEach(b=>b.disabled=false)}
function next(){locked=false;question=deck[round];$('#progress').textContent='Chord '+(round+1)+' of 5';$('#feedback').textContent='Listen first. Then choose a chord.';$('#listen').textContent='▶  Play the chord';$('#next').hidden=true;$('#answers').innerHTML='';keys.forEach(k=>{let b=document.createElement('button');b.textContent=k;b.disabled=true;b.onclick=()=>{if(locked)return;locked=true;score.push(k===question);stop();$$('#answers button').forEach(el=>{el.disabled=true;if(el.textContent===question)el.classList.add('right');else if(el===b)el.classList.add('wrong')});$('#listen').hidden=true;$('#feedback').textContent=(k===question?'Correct. ':'It was '+question+'. ')+'The shape is '+chords[question]+' from low to high.';$('#roll').textContent=score.map(x=>x?'●':'○').join(' ');$('#next').hidden=false;$('#next').textContent=round===4?'Show score':'Next chord →'};$('#answers').append(b)})}
$('#listen').onclick=listen;$('#next').onclick=()=>{round++;if(round<5){$('#listen').hidden=false;next();listen()}else{$('#progress').textContent='You got '+score.filter(Boolean).length+' / 5';$('#next').hidden=true;$('#challenge').hidden=false;$('#again').hidden=false;$('#feedback').textContent='The chords were '+deck.join(' · ')+'. The first round changes at midnight UTC. Practice rounds are shuffled.';$('#finish').hidden=false}};
$('#challenge').onclick=()=>copy('Five Chords · '+(practice?'Practice':utc+' UTC')+' · '+score.filter(Boolean).length+'/5 '+score.map(x=>x?'●':'○').join(' ')+'\nCan you hear the difference? '+site+'ear-training.html',$('#challenge'));
let practice=false;$('#again').onclick=()=>{practice=true;fresh()};fresh()
}
})();