'use strict';
const node = id => document.getElementById(id);
const choose = n => Math.floor(Math.random()*n);
function drawWall(a,b,c) {
  const values = [[a+2*b+c],[a+b,b+c],[a,b,c]];
  const missing = node('wmode').value === 'unten' ? [2,1] : [0,0];
  values.forEach((row,y) => row.forEach((value,x) => {
    const cell = node('r'+y+x);
    const blockedMiddle = missing[0]===2 && y===1;
    const hiddenValue = y===missing[0] && x===missing[1];
    cell.textContent = hiddenValue ? '?' : blockedMiddle ? '·' : value;
    cell.classList.toggle('missing',hiddenValue);
  }));
  return {answer:values[missing[0]][missing[1]], why:missing[0]===2 ?
    'Von der Spitze '+values[0][0]+' bleiben nach Abzug von '+a+' und '+c+' noch '+(2*b)+'. Der mittlere Grundstein zählt doppelt: '+(2*b)+' ÷ 2 = '+b+'.' :
    (a+b)+' + '+(b+c)+' = '+values[0][0]+'.'};
}
if(node('wmode')){
  let current;
  function start(first){
    const limit=Number(node('wlimit').value);
    let a=3,b=5,c=4;
    if(!first){ const max=Math.floor(limit/4);a=1+choose(max);b=1+choose(max);c=1+choose(max); }
    current=drawWall(a,b,c);
    node('wanswer').value='';node('wout').textContent='';node('whint').textContent='';
  }
  start(true);
  node('wnext').onclick=()=>start(false);
  node('wmode').onchange=()=>start(false);
  node('wlimit').onchange=()=>start(false);
  node('whintbtn').onclick=()=>node('whint').textContent=node('wmode').value==='unten'?'Ziehe beide äußeren Steine von der Spitze ab. Wie oft steckt die Mitte in der Summe?':'Addiere die zwei Steine in der mittleren Reihe.';
  node('wallform').onsubmit=e=>{
    e.preventDefault(); const raw=node('wanswer').value;
    node('wout').textContent=raw!==''&&Number(raw)===current.answer?'Richtig! '+current.why:'Noch einmal. '+(node('wmode').value==='unten'?'Die Mitte kommt in beiden Steinen darüber vor.':'Die Spitze ist die Summe der zweiten Reihe.');
  };
}
if(node('shiftform')){
  const when = t => {const [h,m]=t.split(':').map(Number);return h*60+m;};
  const hm = n => Math.floor(n/60)+' Std. '+String(n%60).padStart(2,'0')+' Min.';
  function calculate(){
    const start = node('start').value,end = node('end').value,rest=node('rest').value;
    if(!start||!end||rest===''){node('shiftout').textContent='Gib Beginn, Ende und Pausenminuten an.';return;}
    const a=when(start),b=when(end),pause=Number(rest);
    if(a===b){node('shiftout').textContent='Beginn und Ende sind gleich. Gib eine Schicht von weniger als 24 Stunden ein.';return;}
    const span=(b-a+1440)%1440;
    if(!Number.isInteger(pause)||pause<0||pause>span){node('shiftout').textContent='Die Pause muss zwischen 0 und '+span+' ganzen Minuten liegen.';return;}
    const net=span-pause;
    node('shiftout').textContent=hm(net)+' Arbeitszeit · '+(net/60).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' Dezimalstunden. '+hm(span)+' Anwesenheit'+(b<a?' bis zum Folgetag':'')+' minus '+pause+' Minuten Pause.';
  }
  node('shiftform').oninput=calculate;node('shiftform').onsubmit=e=>{e.preventDefault();calculate()};calculate();
}
if(node('playinterval')){
  let ctx, sequence, played=false, last;
  const intervals=[[2,'große Sekunde'],[4,'große Terz'],[5,'reine Quarte'],[7,'reine Quinte']];
  function nextInterval(){let ix=choose(4);if(ix===last)ix=(ix+1+choose(3))%4;last=ix;sequence={base:54+choose(13),semi:intervals[ix][0],name:intervals[ix][1]};played=false;node('earout').textContent='Neue Runde. Spiele die beiden Töne ab.';}
  node('playinterval').onclick=async()=>{
    try{
      const Sound=window.AudioContext||window.webkitAudioContext;ctx=ctx||new Sound();await ctx.resume();
      const start=ctx.currentTime+.04;
      [sequence.base,sequence.base+sequence.semi].forEach((m,i)=>{const tone=ctx.createOscillator(),vol=ctx.createGain(),on=start+i*.65;tone.type='sine';tone.frequency.value=440*2**((m-69)/12);vol.gain.setValueAtTime(.0001,on);vol.gain.exponentialRampToValueAtTime(.22,on+.025);vol.gain.exponentialRampToValueAtTime(.0001,on+.54);tone.connect(vol).connect(ctx.destination);tone.start(on);tone.stop(on+.55);tone.onended=()=>{tone.disconnect();vol.disconnect();};});played=true;node('earout').textContent='Welche Entfernung hörst du?';node('playinterval').disabled=true;setTimeout(()=>{node('playinterval').disabled=false;},1250);
    }catch{node('earout').textContent='Auf diesem Gerät ist gerade keine Audioausgabe möglich.';}
  };
  document.querySelectorAll('[data-interval]').forEach(b=>b.onclick=()=>{if(!played){node('earout').textContent='Spiele zuerst das Tonpaar ab.';return;}
    node('earout').textContent=(Number(b.dataset.interval)===sequence.semi?'Richtig! ':'Diesmal hörst du eine andere Entfernung. ')+'Eine '+sequence.name+' umfasst '+sequence.semi+' Halbtöne. Spiele die beiden Töne noch einmal oder beginne eine neue Runde.';});
  node('newinterval').onclick=nextInterval;nextInterval();
}
