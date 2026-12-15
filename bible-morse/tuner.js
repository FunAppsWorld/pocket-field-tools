'use strict';
const abc={"A":".-","B":"-...","C":"-.-.","D":"-..","E":".","F":"..-.","G":"--.","H":"....","I":"..","J":".---","K":"-.-","L":".-..","M":"--","N":"-.","O":"---","P":".--.","Q":"--.-","R":".-.","S":"...","T":"-","U":"..-","V":"...-","W":".--","X":"-..-","Y":"-.--","Z":"--.."};
const $=s=>document.getElementById(s), words=[["FAITH","WAIT"],["HOPE","HOME"],["LOVE","LIVE"],["AMEN","ABEL"],["PEACE","PLACE"],["GRACE","GRAPE"],["JOY","JOB"],["LIGHT","NIGHT"],["PRAY","PLAY"],["CROSS","CROWD"],["TRUST","TRUTH"],["COURAGE","COURSE"],["REST","TEST"],["WORD","WORK"],["BREAD","BREAK"],["SALT","SAND"],["FISH","FIND"],["ROCK","ROOT"]];
const arg=new URLSearchParams(location.search);
const day=Math.floor(Date.now()/86400000), j=Number(document.body.dataset.index);
const index=j>=0?j:day%words.length;
const [goal,other]=words[index], id=String(index+1).padStart(2,'0'),url='https://funappsworld.github.io/pocket-field-tools/bible-morse/';
const link=url+'listen-'+id+'.html';
const fmt=w=>[...w].map(c=>abc[c]).join(' ');
const via=arg.get('via')||'';
if($('apple')){let campaign=(j===-2||via.startsWith('host'))?'fgCWHost':via==='friend'?'fgCWSend':$('length')?'fgCWKey':'fgCWRead';$('apple').href='https://apps.apple.com/app/id6794772046?pt=129123876&ct='+campaign+'&mt=8'}
let context,playing,timer,answer,shown=false,tries=0;
function makeTone(word,speed){
 const unit=1.2/speed,rate=16000,parts=[];let time=0;
 for(const [i,c] of [...word].entries()){
  if(i)time+=3;for(const [k,d] of [...abc[c]].entries()){
   if(k)time++;let size=d==='.'?1:3;parts.push([time,time+size]);time+=size
  }
 }
 let samples=new Float32Array(Math.ceil((time*unit+.16)*rate));
 for(let [a,b] of parts){let start=Math.round((a*unit+.06)*rate),end=Math.round((b*unit+.06)*rate);
 for(let s=start;s<end;s++)samples[s]=.32*Math.min(1,(s-start)/80,(end-s)/80)*Math.sin(2*Math.PI*600*(s-start)/rate)}
 return samples
}
function silence(){if(playing){playing.onended=null;playing.stop();playing=null}clearInterval(timer);$('meter').value=0;$('play').textContent='▶ Play signal'}
async function play(w){
 silence();try{context??=new(window.AudioContext||window.webkitAudioContext)();await context.resume();
 const a=makeTone(w,+$('speed').value),buf=context.createBuffer(1,a.length,16000);buf.getChannelData(0).set(a);
 const source=context.createBufferSource();source.buffer=buf;source.connect(context.destination);playing=source;
 const begin=context.currentTime;source.onended=()=>{if(playing===source){playing=null;clearInterval(timer);$('play').textContent='▶ Replay';$('meter').value=1}};
 source.start();$('play').textContent='■ Stop';timer=setInterval(()=>$('meter').value=Math.min(1,(context.currentTime-begin)/buf.duration),35)
 }catch(e){$('feedback').textContent='Sound is unavailable. Try the written signal below.';$('signal').hidden=false}
}
function save(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function audioFile(w){const data=makeTone(w,+$('speed').value),file=new ArrayBuffer(44+data.length*2),v=new DataView(file);
 const put=(n,s)=>[...s].forEach((c,i)=>v.setUint8(n+i,c.charCodeAt(0)));put(0,'RIFF');v.setUint32(4,file.byteLength-8,true);put(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);put(36,'data');v.setUint32(40,data.length*2,true);data.forEach((a,i)=>v.setInt16(44+2*i,a*32767,true));save(new Blob([file],{type:'audio/wav'}),w+'-'+$('speed').value+'wpm.wav')}
async function copy(button,txt){try{await navigator.clipboard.writeText(txt);let old=button.textContent;button.textContent='Copied ✓';setTimeout(()=>button.textContent=old,1800)}catch{window.prompt('Copy this text',txt)}}
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>copy(b,b.dataset.copy));
if($('quiz')){
 function round(){
 silence();shown=false;answer=Math.random()<.5?goal:other;let pair=Math.random()<.5?[goal,other]:[other,goal];
 $('signal').textContent=fmt(answer);$('signal').hidden=true;$('show').textContent='See dots and dashes';$('feedback').textContent='';$('again').hidden=true;$('reveal').hidden=true;
 for(let i=0;i<2;i++){let b=$('b'+i);b.disabled=false;b.textContent=pair[i];b.onclick=()=>{
 if(shown)return;shown=true;silence();tries++;const win=pair[i]===answer;
 $('feedback').textContent=(win?'You caught it. ':'It was '+answer+'. ')+answer+'  '+fmt(answer);
 $('again').hidden=false;$('reveal').hidden=false;$('b0').disabled=$('b1').disabled=true;
 if(win){try{let set=new Set((localStorage.getItem('cwFinished')||'').split(',').filter(Boolean));set.add(id);localStorage.setItem('cwFinished',[...set].join(','));$('progress').textContent=set.size+' of 18 pairs caught on this device.'}catch{}}
 }}
 }
 $('play').onclick=()=>playing?silence():play(answer);$('show').onclick=()=>{$('signal').hidden=!$('signal').hidden;$('show').textContent=$('signal').hidden?'See dots and dashes':'Hide the signal'};
 $('again').onclick=round;$('speed').onchange=silence;
 $('duel').onclick=()=>copy($('duel'),'Which word did you hear? '+goal+' or '+other+'? Try one listen. '+link+'?via=friend');
 if(j<0){$('today').textContent='Today’s pair · '+goal+' / '+other;$('study').href=goal.toLowerCase()+'-in-morse-code.html#read';$('pattern').href=goal.toLowerCase()+'-bracelet.html';$('tomorrow').textContent='Next pair at 00:00 UTC · '+words[(index+1)%18].join(' / ')}
 round();
}
if($('wav')){$('wav').onclick=()=>audioFile(goal);$('sample').onclick=()=>play(goal)}
if($('length')){
 const update=()=>{const dots=fmt(goal).split('.').length-1,dashes=fmt(goal).split('-').length-1;
 const sizes=['dot','dash','spacer','length','clasp'].map(k=>+$(k).value);
 if(sizes.some((n,i)=>!Number.isFinite(n)||n>1000||n<(i===4?0:.1))||['dot','dash','spacer','length','clasp'].some(k=>!$(k).value)){ $('sizeout').textContent='Enter a size for every field. Only the clasp may be zero.';return}
 const [d,l,s,total,clasp]=sizes,used=d*dots+l*dashes+s*(goal.length-1),left=total-used-clasp;
 $('sizeout').textContent='Code section '+used.toFixed(1)+' mm. '+(left<0?'Over by '+(-left).toFixed(1)+' mm. Try smaller beads.':'Allow '+(left/2).toFixed(1)+' mm on each side for plain cord or filler beads.')};
 document.querySelectorAll('input').forEach(x=>x.oninput=update);update();
 $('save').onclick=()=>save(new Blob([new XMLSerializer().serializeToString($('art'))],{type:'image/svg+xml'}),goal+'-bead-key.svg');
 let expected=fmt(goal),entry='';function send(c){entry+=c;let good=expected.startsWith(entry);$('entry').textContent=entry.replaceAll(' ',' / ')||'…';$('response').textContent=!good?'Check the last mark. Undo to try again.':entry===expected?'Correct. See if someone else can read your pattern.':'Group each letter, then tap Space.'}
 for(const [k,s] of [['short','.'],['long','-'],['space',' ']])$(k).onclick=()=>{if(entry.length<expected.length)send(s)};
 $('undo').onclick=()=>{entry=entry.slice(0,-1);send('')};$('clear').onclick=()=>{entry='';send('')};
}
