import {degrees, exampleChord, getVoicing, makeSet, positions, validDay} from './chords.mjs';

const el = id => document.getElementById(id);
const requested = new URLSearchParams(location.hash.slice(1)).get('day');
const day = validDay(requested) ? requested : new Date().toISOString().slice(0,10);
const set = makeSet(day);
const answers = [];
let round = 0;
let audio, group, soundVersion = 0;
const keyNames = ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const whites = [0,2,4,5,7,9,11];
const choiceButtons = [...document.querySelectorAll('[data-answer]')];
const prettyDay = new Intl.DateTimeFormat('en',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));

function current() { return getVoicing(set[round].chord, set[round].inversion); }
function clearSound() {
  soundVersion++;
  if (group && audio) {
    const at = audio.currentTime;
    group.gain.cancelScheduledValues(at);
    group.gain.setTargetAtTime(0, at, .009);
    group = null;
  }
  document.querySelectorAll('.key.fired').forEach(key => key.classList.remove('fired'));
}
async function play(notes, step = 0, statusId = 'soundstatus', flash = false) {
  clearSound();
  const version = soundVersion;
  const status = el(statusId);
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) throw Error('unsupported');
    audio ||= new Context();
    if (audio.state !== 'running') await audio.resume();
    if (version !== soundVersion) return;
    const envelope = audio.createGain();
    envelope.connect(audio.destination);
    envelope.gain.value = .75; group = envelope;
    const start = audio.currentTime + .04;
    notes.forEach((note, index) => {
      const at = start + step*index;
      const voice = audio.createOscillator(), tone = audio.createGain();
      voice.type = 'triangle'; voice.frequency.value = 440 * 2**((note.midi-69)/12);
      tone.gain.setValueAtTime(.0001,at);
      tone.gain.exponentialRampToValueAtTime(.135,at+.018);
      tone.gain.exponentialRampToValueAtTime(.048,at+.24);
      tone.gain.exponentialRampToValueAtTime(.0001,at+.78);
      voice.connect(tone).connect(envelope);
      voice.start(at); voice.stop(at+.8);
      voice.onended = () => {voice.disconnect(); tone.disconnect();};
      if (flash) {
        const key = el('keys').querySelector('[data-midi="'+note.midi+'"]');
        if (key) {
          setTimeout(() => {if(version === soundVersion) key.classList.add('fired');},(step*index+.04)*1000);
          setTimeout(() => {if(version === soundVersion) key.classList.remove('fired');},(step*index+.53)*1000);
        }
      }
    });
    setTimeout(() => {envelope.disconnect(); if(group === envelope) group=null;}, Math.ceil((step*(notes.length-1)+1)*1000));
    if(statusId==='soundstatus') status.textContent='';
  } catch {
    status.textContent='Audio is unavailable in this browser. The note names and highlighted keys give the same exercise.';
  }
}

function keyboard(notes) {
  const board=el('keys');
  board.replaceChildren();
  const base = 12 * Math.floor(notes[0].midi/12);
  let whiteCount = 0;
  const keys=[];
  for(let midi=base; midi<base+24; midi++) {
    const pc=midi%12;
    const member=notes.find(n=>n.midi===midi);
    const octave=Math.floor(midi/12)-1;
    const name=member?.name || keyNames[pc];
    const white=whites.includes(pc);
    const key=document.createElement('button');
    key.type='button';key.className='key '+(white?'white':'black');
    key.dataset.midi=String(midi);
    key.tabIndex = midi===notes[0].midi ? 0 : -1;
    key.setAttribute('aria-label','Play '+name+octave+(member===notes[0]?', bass note':member?', chord note':''));
    if(white) whiteCount++; else key.style.left=(whiteCount/14*100)+'%';
    if(member) {key.classList.add(member===notes[0]?'low':'member');key.textContent=name;}
    key.addEventListener('click',()=>{moveFocus(key);play([{midi}],0,'soundstatus',true);});
    keys.push(key);board.append(key);
  }
  function moveFocus(key) {for(const k of keys) k.tabIndex=k===key?0:-1;key.focus({preventScroll:true});}
  board.onkeydown = event=>{
    const i=keys.indexOf(event.target);
    if(i===-1) return;
    const target={ArrowLeft:Math.max(0,i-1),ArrowRight:Math.min(keys.length-1,i+1),Home:0,End:keys.length-1}[event.key];
    if(target!==undefined){event.preventDefault();moveFocus(keys[target]);}
  };
}
function progress() {
  const area=el('dots');area.replaceChildren();
  area.setAttribute('aria-label',answers.length+' of six chords answered');
  for(let i=0;i<set.length;i++){
    const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');
    if(i<answers.length) dot.className=answers[i]===set[i].inversion?'good':'miss';
    else if(i===round) dot.className='on';area.append(dot);
  }
}
function renderRound(focus=false) {
  clearSound();
  const v=current();
  el('round').textContent='Chord '+(round+1)+' of '+set.length;
  el('day').textContent=prettyDay+' · UTC';
  el('question').textContent=v.name;
  el('rootnotes').textContent='Chord tones: '+v.spellings.join(' · ');
  el('voicing').textContent=v.notes.map(n=>n.name+n.octave).join('  ·  ');
  el('feedback').textContent='';el('soundstatus').textContent='';
  el('next').hidden=true;el('playarea').hidden=false;el('finished').hidden=true;
  for(const button of choiceButtons){button.disabled=false;button.classList.remove('correct','incorrect');}
  keyboard(v.notes);progress();
  if(focus) el('question').focus({preventScroll:true});
}
function answer(index) {
  if(answers.length!==round) return;
  answers.push(index);
  const v=current();
  choiceButtons.forEach((b,i)=>{
    b.disabled=true;
    if(i===v.inversion)b.classList.add('correct');
    else if(i===index)b.classList.add('incorrect');
  });
  const bass=v.notes[0].name;
  el('feedback').textContent=(index===v.inversion?'Correct. ':'Listen again. ')+bass+' is the '+degrees[v.inversion]+' of '+v.name+'. With '+bass+' in the bass, this is '+positions[v.inversion].toLowerCase()+'.';
  el('next').textContent=round===set.length-1?'See my score':'Next chord';el('next').hidden=false;
  progress();el('next').focus({preventScroll:true});
}
function finish() {
  clearSound();el('playarea').hidden=true;el('finished').hidden=false;
  const total=answers.filter((a,i)=>a===set[i].inversion).length;
  el('round').textContent='Set complete';el('question').textContent=total+' of '+set.length+' correct';
  el('summary').textContent=total===set.length?'You found the bass in every chord. Try the three voicings below, then send this set to a friend.':'Here are the chords to revisit. Play the same set again to hear them in context.';
  const review=el('review');review.replaceChildren();
  const list=document.createElement('ul');
  set.forEach((r,i)=>{if(answers[i]!==r.inversion){const v=getVoicing(r.chord,r.inversion), li=document.createElement('li');li.textContent=v.name+' with '+v.notes[0].name+' in the bass — '+positions[r.inversion].toLowerCase()+'.';list.append(li);}});
  if(list.children.length)review.append(list);
  progress();el('question').focus({preventScroll:true});
}
el('chord').onclick=()=>play(current().notes,0,'soundstatus',true);
el('arpeggio').onclick=()=>play(current().notes,.27,'soundstatus',true);
choiceButtons.forEach((b,i)=>b.onclick=()=>answer(i));
el('next').onclick=()=>{if(round===set.length-1) finish(); else {round++;renderRound(true);}};
el('restart').onclick=()=>{answers.length=0;round=0;renderRound(true);};
document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{
  const v=getVoicing(exampleChord,Number(b.dataset.example));
  el('exstatus').textContent=positions[v.inversion]+' · '+v.notes.map(n=>n.name+n.octave).join(', ');
  play(v.notes,.095,'exstatus');
});
function setLink(source) {
  const url = new URL(location.href);
  url.search = '';
  if (source) url.searchParams.set('via', source);
  url.hash = 'day=' + day;
  return url;
}
const classroom = el('classroom-share');
const composer = new URL('https://classroom.google.com/share');
composer.searchParams.set('url', setLink('classroom').href);
classroom.href = composer.href;
classroom.hidden = false;
const visitSource = new URL(location.href).searchParams.get('via');
if (visitSource === 'classroom' || visitSource === 'openplayer') {
  document.querySelectorAll('a[href^="https://apps.apple.com/app/id6832183767"]').forEach(link => {
    const destination = new URL(link.href);
    destination.searchParams.set('ct', visitSource === 'classroom' ? 'encore-classroom' : 'encore-openplayer');
    link.href = destination.href;
  });
}
el('share').onclick=async()=>{
  const url = setLink();
  const hint=el('sharehint'),fallback=el('copyfallback');
  try{await navigator.clipboard.writeText(url.href);hint.textContent='Challenge link copied for '+prettyDay+'.';fallback.hidden=true;}
  catch{fallback.value=url.href;fallback.hidden=false;fallback.focus();fallback.select();hint.textContent='Copy the selected link to send this set.';}
};
renderRound();
