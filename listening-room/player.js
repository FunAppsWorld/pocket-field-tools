'use strict';
(() => {
  const $=id=>document.getElementById(id),kind=document.body.dataset.lesson;
  if(!kind)return;
  const q=new URLSearchParams(location.search),knobs=[...document.querySelectorAll('select')];
  for(const e of knobs){if([...e.options].some(o=>o.value===q.get(e.id)))e.value=q.get(e.id);}
  const via=q.get('via'),allowed=['article','feed','share','sequence','hub'];
  for(const a of document.querySelectorAll('[data-store]')){const u=new URL(a.href);if(allowed.includes(via))u.searchParams.set('ct','listen-'+via);a.href=u.href;}
  let context=null,live=[],timer=0,version=0,blind=null;
  function opt(){return Object.fromEntries(knobs.map(s=>[s.id,s.value]));}
  function score(){const p=opt();if(blind)p.ending=blind;return ListeningScore.build(kind,p);}
  function stop(){version++;clearTimeout(timer);for(const n of live){try{n.stop();}catch{}}live=[];$('stop').disabled=true;}
  function draw(){
    const s=score(),events=ListeningScore.parts(s,$('voice').value),grid=$('roll'),list=$('notes');grid.replaceChildren();
    const lo=Math.min(...events.map(e=>e.pitch))-1,hi=Math.max(...events.map(e=>e.pitch))+1;
    for(const e of events){const bar=document.createElement('span');bar.className='n n'+e.part;bar.style.left=(100*e.beat/s.beats)+'%';bar.style.width=(100*e.dur/s.beats-.3)+'%';bar.style.bottom=(90*(e.pitch-lo)/(hi-lo)+3)+'%';bar.title=ListeningScore.noteName(e.pitch)+' · beat '+(e.beat+1);grid.append(bar);}
    const groups=[...new Set(events.map(e=>e.part))].sort();list.textContent=groups.map(i=>{const label=kind==='cadence'?['Melody','Inside','Bass'][i]:['Leader','Follower'][i];return label+': '+events.filter(e=>e.part===i).sort((a,b)=>a.beat-b.beat||a.pitch-b.pitch).map(e=>ListeningScore.noteName(e.pitch)).join(' ');}).join('\n');
    $('explain').textContent=s.description[2];$('chart').hidden=!!blind;$('export').hidden=!!blind;$('roll-label').textContent=s.key+' major · '+s.tempo+' BPM';
  }
  async function play(){
    stop();const rev=version;
    const s=score(),unit=60/s.tempo;
    try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw new Error();context=context||new Audio();await context.resume();if(rev!==version)return;const t=context.currentTime+.035;
      for(const e of ListeningScore.parts(s,$('voice').value)){const osc=context.createOscillator(),gain=context.createGain(),start=t+e.beat*unit,end=start+e.dur*unit-.035;osc.type=e.part===2?'sine':'triangle';osc.frequency.value=440*2**((e.pitch-69)/12);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(e.part===0?.12:.075,start+.018);gain.gain.exponentialRampToValueAtTime(.012,Math.max(start+.03,end-.05));gain.gain.exponentialRampToValueAtTime(.0001,end);osc.connect(gain);gain.connect(context.destination);osc.start(start);osc.stop(end+.02);live.push(osc);}
      $('stop').disabled=false;$('status').textContent=blind?'Listen to the last two chords, then choose an ending.':'Playing '+s.title+'.';timer=setTimeout(()=>{live=[];$('stop').disabled=true;if(!blind)$('status').textContent='Phrase finished.';},(s.beats*unit+.1)*1000);
    }catch{$('status').textContent='Use the audio recording below to listen in this browser.';}
  }
  function endBlind(){blind=null;const a=$('quiz');if(a){a.hidden=true;$('ending').disabled=false;}}
  for(const s of knobs)s.onchange=()=>{stop();draw();$('status').textContent=blind?'Same mystery ending. Press Play phrase to hear your new settings.':'Ready to play your arrangement.';};
  $('play').onclick=play;$('stop').onclick=()=>{stop();$('status').textContent='Playback stopped.';};window.addEventListener('pagehide',stop);
  if($('test')){$('test').onclick=()=>{const a=ListeningScore.endings;blind=a[Math.floor(Math.random()*a.length)];$('ending').disabled=true;$('quiz').hidden=false;$('verdict').textContent='';draw();play();};for(const b of document.querySelectorAll('[data-guess]'))b.onclick=()=>{if(!blind)return;const actual=blind;if(b.dataset.guess!==actual){$('verdict').textContent='Try listening to the bass or replay the phrase.';return;}$('ending').value=actual;endBlind();draw();$('status').textContent='Correct. '+ListeningScore.descriptions[actual][1]+'. '+ListeningScore.descriptions[actual][2];};}
  function download(data,mime,ext){const p=opt(),s=score(),u=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');a.href=u;a.download=[s.title.replaceAll(' ','-'),s.key,kind==='cadence'?p.ending:p.direction+'-'+p.gap,p.tempo,p.voice].join('-')+'.'+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);}
  $('midi').onclick=()=>download(ListeningScore.midi(score(),$('voice').value),'audio/midi','mid');
  $('xml').onclick=()=>download(scoreXML(score(),ListeningScore.parts(score(),$('voice').value)),'application/vnd.recordare.musicxml+xml','musicxml');
  $('share').onclick=async()=>{const u=new URL(document.querySelector('[rel=canonical]').href);for(const e of knobs)u.searchParams.set(e.id,e.value);u.searchParams.set('via','share');try{await navigator.clipboard.writeText(u.href);$('status').textContent='Link to this arrangement copied.';}catch{const field=$('manual');field.hidden=false;field.value=u.href;field.focus();field.select();}};
  $('js-controls').hidden=false;draw();
})();
