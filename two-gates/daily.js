const rounds=[["listen-before-speaking","James 1:19–20","Can you let a man finish a sentence you disagree with?","Ask which moment hurt most. Hear the whole answer before offering a correction."],["mirror-and-memory","James 1:22–25","You remember the verse. What changed after breakfast?","Write one promise beside today’s date. Report the action next time you meet."],["a-fathers-patience","Colossians 3:20–21","What will your child remember about the ride home?","Name one effort you noticed. Ask whether your child wants a tip or some quiet."],["praying-for-others","Ephesians 6:18–20","After the armor goes on, who gets remembered?","Ask what courage would look like, then pray for that specific need in private."],["rock-and-sand","Matthew 7:24–27","Both builders hear the same words. Where do their paths split?","Demonstrate one awkward step slowly and let the trainee try it back."],["mary-and-martha","Luke 10:38–42","The food is getting cold. Who is still listening?","Set down one unfinished task and give the next speaker your full attention."],["abigail-interrupts","1 Samuel 25:23–35","Would you thank someone who stopped you mid-rant?","Leave the draft unsent. Ask a trusted reader which sentence overstates the facts."],["santiago-and-james","James 2:1–4","Two visitors enter. Who gets the good seat?","Offer the same introduction and seating choice to each new arrival."],["zacchaeus-repair","Luke 19:1–10","An apology takes seconds. Who fixes the invoice?","Check a recent invoice or shared expense. Correct an error with the person affected."],["lost-sheep-count","Luke 15:1–7","You counted everyone in the room. Who stopped coming?","Think of one absent friend. Offer a low-pressure invitation without asking for an explanation."],["love-keeps-no-score","1 Corinthians 13:4–7","Can you disagree without opening last year’s case file?","Ask for one specific change using a time and a task. Leave unrelated history out."],["make-room-for-another","Philippians 2:1–4","Can you hear the other guitar when you play?","Sit out one rehearsal phrase and listen. Agree on who carries the next melody."],["gentle-wisdom","James 3:13–18","Who gave the best advice if nobody got louder?","Before making your recommendation, name one disadvantage and invite a correction."],["two-sons-follow-through","Matthew 21:28–32","Who actually showed up in the vineyard?","Confirm the task and arrival time now, or explain promptly if you cannot come."],["welcome-a-teammate","Romans 15:1–7","The new guy has a jersey. Does he have a partner?","Offer to pair up before the next drill and introduce your partner by name."],["passing-a-story-on","2 Timothy 1:3–7","You know the names in the family Bible. Who told their stories?","Ask permission to write down one memory. Record the speaker and date beside it."],["the-last-email","Proverbs 15:1–4","Would you send that last sentence in daylight?","Replace one accusation with the missing detail and a clear request for the next shift."],["tomorrows-worry","Matthew 6:25–34","Your calendar is ready. Why are you still rehearsing tomorrow?","Write tomorrow’s first task, choose a start time and close the planner for the evening."]];
const now=new Date(), day=Math.floor(now.getTime()/86400000), stamp=now.toISOString().slice(0,10), board=document.querySelector('#board');
let level=0,score=[],done=false;
function prep(){
 const index=(day+level*5)%18, scene=rounds[index], b=(day*5+level*3+Math.floor(day/8)*3)%8, n=1+level+((Math.floor(day/8)+level)%3);
 board.dataset.bits=b.toString(2).padStart(3,'0'); board.dataset.n=n;
 const tip=board.dataset.bits.split('').map(x=>+x?'right':'left').join(', ');
 board.setAttribute('aria-label','Top, left and right switches point '+tip+'. Left leads to A or B. Right leads to C or D.');
 document.querySelector('#date').textContent=stamp+' UTC • ROUND '+(level+1)+' / 3';
 document.querySelector('#rule').textContent=n+' silver '+(n===1?'marble':'marbles')+' first, then gold. Only switches a marble touches flip, just after it passes.';
 document.querySelector('#lesson').textContent=scene[1]+' • '+scene[2];document.querySelector('#move').textContent=scene[3];document.querySelector('#study').href=scene[0]+'.html?via=run';
 document.querySelector('#read').hidden=true;document.querySelector('#next').hidden=true
}
prep();
const $=s=>document.querySelector(s), qs=new URLSearchParams(location.search), via=qs.get('via');
const ct=({host:'Host',card:'Card',run:'Run',yt:'YT'})[via]||'Run';
for(const a of document.querySelectorAll('.store'))a.href=a.href.replace('fgGatesStudy','fgGates'+ct);
function copyText(t,el){navigator.clipboard.writeText(t).then(()=>el.textContent='Copied').catch(()=>prompt('Copy this text',t))}
if($('#share'))$('#share').onclick=async function(){
const link=$('link[rel=canonical]').href+'?via=host',txt=$('#hook').textContent+' Try this Two Gates marble puzzle and Bible discussion from the makers of FORGED.';
if(navigator.share)try{await navigator.share({text:txt,url:link})}catch(e){if(e.name!='AbortError')copyText(txt+' '+link,this)}
else copyText(txt+' '+link,this)};
if($('#board')){
 let bits=$('#board').dataset.bits.split('').map(Number),n=Number($('#board').dataset.n),arrows=[...document.querySelectorAll('.arrow')],ball=$('#ball'),state=$('#result'),buttons=[...document.querySelectorAll('.guess')],slow=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let busy=false;
 const reset=()=>{arrows.forEach((a,i)=>a.setAttribute('transform','translate('+[160,88,232][i]+' '+[52,137,137][i]+') scale('+(bits[i]?1:-1)+' 1)'));ball.setAttribute('visibility','hidden');buttons.forEach(b=>{b.disabled=false;b.classList.remove('win')});state.textContent='Pick the gold exit before the first drop.';$('#again').hidden=true;$('#read').open=false};
 const pause=ms=>new Promise(r=>setTimeout(r,slow?ms:0));
 function move(x,y){ball.setAttribute('transform','translate('+x+' '+y+')')}
 async function run(choice){
 if(busy)return;busy=true;buttons.forEach(b=>b.disabled=true);
 const v=bits.slice(),route=[];
 for(let j=0;j<=n;j++){
 const r=v[0],end=2*r+v[1+r],x=r?232:88;
 route.push('ABCD'[end]);state.textContent=(j==n?'Gold':'Silver '+(j+1))+'   •   '+route.slice(0,-1).join(' → ');
 ball.setAttribute('visibility','visible');ball.setAttribute('fill',j==n?'#ffc157':'#edf6fc');
 move(160,14);await pause(95);
 for(let z=1;z<=15;z++){
 let u=z/5,w=u-1,h=u-2;
 if(z<=5)move(160,14+38*u*u);else if(z<=10)move(160+(x-160)*w,52+85*w);else move(x+(52+72*end-x)*h,137+83*h);
 if(z==7||z==12){let i=z==7?0:1+r;v[i]^=1;arrows[i].setAttribute('transform','translate('+[160,88,232][i]+' '+[52,137,137][i]+') scale('+(v[i]?1:-1)+' 1)')}
 await pause(46)
 }
 await pause(185)
 }
 const winner=route[route.length-1];buttons['ABCD'.indexOf(winner)].classList.add('win');
 state.textContent=(choice===winner?'You got it. ':'Gold lands in '+winner+'. ')+route.join(' → ');score.push(choice===winner?'🟩':'⬛');$('#score').textContent=score.join(' ')+'  '+score.filter(x=>x==='🟩').length+' right';$('#read').hidden=false;$('#read').open=true;busy=false;
 if(level<2){$('#next').hidden=false}else{$('#finish').hidden=false;$('#summary').value='Two Gates • '+stamp+' UTC • '+score.join('')+' • '+score.filter(x=>x==='🟩').length+'/3. Where does the gold marble land? '+$('link[rel=canonical]').href}

 }
 buttons.forEach(b=>b.onclick=()=>run(b.textContent));$('#next').onclick=()=>{if(busy||level===2||score.length!==level+1)return;level++;prep();bits=board.dataset.bits.split('').map(Number);n=Number(board.dataset.n);reset()};$('#save').onclick=function(){copyText($('#summary').value,this)};reset()
}
if($('#pack')){const field=$('#copy');$('#copybtn').onclick=function(){copyText(field.value,this)};$('#code').oninput=function(){field.value=field.defaultValue+(this.value.trim()?'\nMy FORGED creator code: '+this.value.trim()+' (Settings → Enter a code).':'');$('#copybtn').textContent='Copy invitation'};$('#print').onclick=()=>print()}