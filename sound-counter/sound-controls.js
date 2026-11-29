(() => {
'use strict';
const tool=document.currentScript.dataset.tool;
const get=id=>document.getElementById(id);
const status=get('status');
const announce=text=>{status.textContent=text;};
let context;
let live=[];
let timers=[];
let generation=0;
const stop=get('stop');
function halt() {
 generation++;
 timers.forEach(clearTimeout);
 timers=[];
 live.forEach(node=>{
  try {node.stop();} catch {}
 });
 live=[];
 document.querySelectorAll('.counts .active').forEach(node=>node.classList.remove('active'));
 if(stop)stop.disabled=true;
}
if(stop)stop.addEventListener('click',()=>{
 halt();
 announce('Stopped. Play again when you\u2019re ready.');
});
function schedule(delay,fn) {
 timers.push(setTimeout(fn,delay*1000));
}
async function start(play) {
 halt();
 const requested=generation;
 try {
  context ??= new (window.AudioContext || window.webkitAudioContext)();
  await context.resume();
  if(requested!==generation)return;
  stop.disabled=false;
  play(context.currentTime+.055);
 } catch {
  announce('Audio is unavailable in this browser.');
 }
}
function sound(hz,at,length,gain=.12,type='sine') {
 const tone=context.createOscillator();
 const amp=context.createGain();
 tone.type=type;
 tone.frequency.value=hz;
 amp.gain.setValueAtTime(.0001,at);
 amp.gain.exponentialRampToValueAtTime(gain,at+.008);
 amp.gain.exponentialRampToValueAtTime(.0001,at+length);
 tone.connect(amp).connect(context.destination);
 tone.start(at);tone.stop(at+length+.01);
 live.push(tone);
}
const pitch=midi=>440*2**((midi-69)/12);
function phrase(notes,at,step,kind='sine') {
 notes.forEach((note,i)=>sound(pitch(note),at+i*step,step*.94,.13,kind));
}
const final=()=>{stop.disabled=true;live=[];timers=[];};
if(tool==='odd-meter-metronome') {
 const meter=get('meter'),speed=get('speed'),bar=get('counts');
 function groups(){return meter.value.split(' \u00b7 ')[1].split('+').map(Number);}
 function cells() {
  bar.replaceChildren();
  let pulse=0;
  for(const group of groups()) {
   for(let i=0;i<group;i++) {
    const cell=document.createElement('span');
    cell.textContent=String(++pulse);
    if(i===0){cell.classList.add('strong');cell.setAttribute('aria-label','Pulse '+pulse+', accent');}
    bar.append(cell);
   }
  }
  bar.style.setProperty('--pulses',pulse);
  return [...bar.children];
 }
 cells();
 meter.addEventListener('change',()=>{halt();cells();announce('Grouping changed. Play to hear it.');});
 speed.addEventListener('change',()=>{halt();announce('Tempo changed. Play to hear it.');});
 get('play').addEventListener('click',()=>start(at=>{
  const notes=cells(),step=60/Number(speed.value);
  announce('Playing '+meter.value);
  for(let i=0;i<notes.length*4;i++) {
   const cell=notes[i%notes.length],accent=cell.classList.contains('strong');
   sound(accent?1250:650,at+i*step,accent?.085:.045,accent?.17:.075,'triangle');
   schedule(.055+i*step,()=>{
    notes.forEach(x=>x.classList.remove('active'));cell.classList.add('active');
   });
  }
  schedule(.07+notes.length*4*step,()=>{notes.forEach(x=>x.classList.remove('active'));final();announce('Four bars played. Move the accent and compare.');});
 }));
}
if(tool==='three-chord-melody-harmonizer') {
 const melodies=[[64,62,60,60],[67,69,67,64],[60,62,64,67]];
 const chords={C:[48,52,55],F:[41,48,53,57],G:[43,50,55,59]};
 const chordButtons=[...document.querySelectorAll('[data-chord]')];
 const demo=(chord)=>start(at=>{
  chordButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.chord===chord)));
  phrase(melodies[Number(get('melody').value)],at,.42,'triangle');
  if(chord)chords[chord].forEach(note=>sound(pitch(note),at-.035,1.7,.049));
  announce(chord?'Melody over '+chord+' major.':'Melody alone.');
  schedule(1.86,final);
 });
 get('melody-alone').addEventListener('click',()=>demo(null));
 chordButtons.forEach(btn=>btn.addEventListener('click',()=>demo(btn.dataset.chord)));
 get('melody').addEventListener('change',()=>{
  halt();
  chordButtons.forEach(btn=>btn.setAttribute('aria-pressed','false'));
  announce('New melody selected.');
 });
}
if(tool==='music-box-same-or-different') {
 const pairs=[
  [[60,64,67,64],[60,64,67,64]],
  [[62,65,69,65],[62,65,67,65]],
  [[67,65,62,60],[67,65,62,60]],
  [[60,64,67,69,67,64],[60,64,67,71,67,64]]
 ];
 const round=get('round');
 const choices=[...document.querySelectorAll('[data-guess]')];
 const pair=()=>pairs[Number(round.value)];
 function reset() {
  halt();choices.forEach(btn=>btn.disabled=true);
 }
 get('compare').addEventListener('click',()=>{
  reset();
  start(at=>{
   const [first,second]=pair(),step=.29,gap=.52;
   first.forEach((note,i)=>{sound(pitch(note),at+i*step,.44,.095,'triangle');sound(pitch(note+12),at+i*step,.29,.036);});
   second.forEach((note,i)=>{sound(pitch(note),at+first.length*step+gap+i*step,.44,.095,'triangle');sound(pitch(note+12),at+first.length*step+gap+i*step,.29,.036);});
   announce('Listen to the first and second melodies.');
   schedule(.25+(first.length+second.length)*step+gap,()=>{
    final();
    announce('Were they the same?');
    choices.forEach(btn=>btn.disabled=false);
   });
  });
 });
 stop.addEventListener('click',()=>choices.forEach(btn=>btn.disabled=true));
 round.addEventListener('change',()=>{reset();announce('New round selected.');});
 choices.forEach(btn=>btn.addEventListener('click',()=>{
  const [first,second]=pair(),change=first.findIndex((note,i)=>note!==second[i]),same=change===-1;
  const correct=(btn.dataset.guess==='same')===same;
  announce((correct?'Correct. ':'Listen again. ')+(same?'Both melodies match.':'Note '+(change+1)+' changed in the second melody.'));
 }));
}
if(tool==='airport-gate-change-listening') {
 const examples=[
  {text:'Attention passengers on Flight 614 to Denver. Your gate has changed. Please go to Gate B17, instead of Gate B70.',q:'Which gate should you go to?',opts:['B70','B17','B7'],correct:1,why:'\u201cInstead of\u201d introduces the old gate. B17 is the new gate.'},
  {text:'This is the final boarding call for Flight 208 to Boston. Passengers in all groups may now board at Gate C6. If you are waiting at C16, please head to C6 immediately.',q:'What does someone waiting at C16 need to do?',opts:['Stay at C16','Wait for their group','Go to C6 now'],correct:2,why:'The announcement says all groups may board at C6 now.'},
  {text:'Flight 492 to Calgary is still at Gate A12. We will start boarding at six forty, not six fourteen. Please stay near the gate.',q:'When does boarding start?',opts:['6:40','6:14','6:12'],correct:0,why:'\u201cNot six fourteen\u201d rules out 6:14. Listen for the stress on forty.'}
 ];
 const select=get('recording'),player=get('record'),options=get('answers'),form=get('listen-form');
 const example=()=>examples[Number(select.value)];
 function render() {
  const row=example();
  const url='gate-'+(Number(select.value)+1)+'.wav';
  player.src=url;get('audio-link').href=url;
  get('question').textContent=row.q;get('transcript').textContent=row.text;
  options.replaceChildren();
  row.opts.forEach((answer,i)=>{
   const label=document.createElement('label'),radio=document.createElement('input');
   radio.type='radio';radio.name='answer';radio.value=String(i);radio.required=i===0;
   label.append(radio,document.createTextNode(answer));options.append(label);
  });
  announce('');
 }
 select.addEventListener('change',render);
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const row=example(),answer=Number(new FormData(form).get('answer'));
  announce((answer===row.correct?'Correct. ':'Answer: '+row.opts[row.correct]+'. ')+row.why);
 });
 render();
}
})();
