(()=>{
const $=s=>document.querySelector(s),data=JSON.parse($('#items').textContent),now=Math.floor(Date.now()/86400000),params=new URLSearchParams(location.search),requested=Number(params.get('day')),day=requested>=20700&&requested<=now&&Number.isInteger(requested)?requested:now,root='https://funappsworld.github.io/pocket-field-tools/word-shift/',via=params.get('via'),source=({key:'Key',desk:'Desk',share:'Friend',host:'Host',sharely:'Link',map:'Map',rando:'Mix',daily:'Daily',word:'Word',list:'List',dle:'Dle',trivia:'Quiz',game:'Game',news:'News',play:'Play',pick:'Pick',club:'Club',puzzle:'Puzzle',find:'Find',team:'Team',scene:'Scene',home:'Home',mydles:'Mydles',store:'Store'})[via],tag=typeof source==='string'?source:self!==top?'Embed':'Web',single=document.body.dataset.word;
let seed=day*37,rand=()=>((seed=seed*16807%2147483647)/2147483647),pool=data.slice(),round=single?data:[0,1,2].map(()=>pool.splice(Math.floor(rand()*pool.length),1)[0]),i=0,score=0,marks=[];
const host=$('#host'),invite=$('#invite'),share=$('#share'),cta=$('#app');
function campaign(code){for(const a of document.querySelectorAll('[data-apple]')){let u=new URL(a.href);u.searchParams.set('ct','fgShift'+code+tag);a.href=u.href}}
function copy(button,box){button.onclick=async()=>{box.select();try{await navigator.clipboard.writeText(box.value);button.textContent='Copied'}catch{button.textContent='Select text and copy'}}}
copy($('#copy'),share);if(host){copy(host,invite)}
function render(){
 const [word,ref,other,hook,yes,no,alt,why,compare,act]=round[i];
 $('#progress').textContent=single?'One word · '+ref:'Word '+(i+1)+' of 3 · '+ref;
 $('#word').textContent=word;$('#hook').textContent=hook;$('#choices').replaceChildren();
 $('#result').hidden=true;$('#continue').hidden=true;
 let choices=[no,alt];choices.splice(Math.floor(rand()*3),0,yes);
 for(const option of choices){let b=document.createElement('button');b.textContent=option;$('#choices').append(b);b.onclick=()=>{
 let correct=option===yes;score+=Number(correct);marks.push(correct?'●':'○');
 for(let btn of $('#choices').children){btn.disabled=true;if(btn.textContent===yes)btn.classList.add('right')}
 $('#verdict').textContent=(correct?'Yes. ':'In this verse, think of this meaning. ')+yes+'.';
 $('#why').textContent=why;$('#try').textContent=act;$('#result').hidden=false;
 let more=$('#more');more.href=word+'.html?via='+(typeof source==='string'?via:'daily')+'#study';more.textContent='Compare '+other+' →';more.hidden=!!single;
 $('#result').focus();if(i+1<round.length){$('#continue').hidden=false}else{
 $('#end').hidden=false;$('#score').textContent=score+' / '+round.length+' · '+marks.join(' ');
 share.value=single?hook+' Try this KJV word before you look it up. '+root+word+'.html?via=share':'Word Shift · '+new Date(day*86400000).toISOString().slice(0,10)+' · '+marks.join(' ')+' · '+score+'/3. Which word would you challenge? '+root+'index.html?via=share&day='+day;
 campaign(single||'Finish');$('#end').after(cta);
 }
 }}
}
$('#continue').onclick=()=>{if($('#continue').hidden||i>=round.length-1)return;i++;render();$('#word').focus()};
if(!single){$('#date').textContent=new Date(day*86400000).toISOString().slice(0,10)+(day===now?' · Next set at midnight UTC':' · Saved round');}
campaign(single||'Start');render();
if($('#pass'))copy($('#pass'),$('#partner'));
if('serviceWorker' in navigator && self===top)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{if($('#offline'))$('#offline').textContent='Offline play ready. Scripture links, pictures and the App Store need internet.'}).catch(()=>{if($('#offline'))$('#offline').textContent='Offline saving unavailable. You can still play online.'});
if(single)return;
const scenes=[["The guide reached the pass before the hikers. Nobody was stopped.","prevent","let"],["The foreman never mentions honesty. He returns the extra change anyway.","conversation","communicate"],["An oak tree and a sleeping tortoise belong to this group. A racing engine does not.","quick","careful"],["A gate holds the sheep back until the road is clear.","let","suffer"],["A lunch of bread, olives and figs counts. Nobody brought beef.","meat","carriages"],["He stays late to sit with his brother. No money changes hands.","charity","leasing"],["Every player wears an identical jacket. The initials inside show which one belongs to the captain.","peculiar","wont"],["The conductor waves the children through the door so they can join the rehearsal.","suffer","let"],["He has checked the departure board six times. He cannot stop imagining a missed connection.","careful","quick"],["She sees a stranger crying and feels the ache in her own chest.","bowels","conversation"],["He sets himself a goal of working quietly. There is no book on his desk.","study","halt"],["Two neighbours divide a basket of fresh beans between their households. No speech is needed.","communicate","prevent"],["A veteran teaches a rookie to cheat the clock. The rookie starts doing it too.","offend","quit"],["With one foot on either side of the line, he keeps changing which team he backs.","halt","study"],["Every dawn for years she has taken the same path beside the river.","wont","peculiar"],["The captain calls for courage under pressure. Every player stays on the field.","quit","halt"],["Three travellers carry packs and a rolled blanket. They leave the wagon behind.","carriages","meat"],["The headline says the bridge is closed. The writer knows it is open.","leasing","charity"]];
let k=Number(params.get('case'))-1;
if(!Number.isInteger(k)||k<0||k>=scenes.length)k=day%scenes.length;
let count=0,hits=0;
function scene(){
const [clue,w,foil]=scenes[k],item=data.find(row=>row[0]===w);
$('#cue').textContent=clue;$('#pair').replaceChildren();$('#answer').replaceChildren();$('#another').hidden=true;
const options=Math.random()<.5?[w,foil]:[foil,w];
for(const option of options){
const b=document.createElement('button');b.textContent=option;$('#pair').append(b);
b.onclick=()=>{
for(const c of $('#pair').children)c.disabled=true;
count++;if(option===w)hits++;
const note=document.createElement('p'),study=document.createElement('a'),app=document.createElement('a');
note.textContent=(option===w?'Right. ':'Look again. ')+w+' · '+item[4]+' in '+item[1]+'. '+item[7]+' Score '+hits+' / '+count+'.';
study.href=w+'.html?via=scene#study';study.textContent='Compare '+item[1]+' and '+item[2]+' →';
app.href='#app';app.textContent='Try Day 1 free in FORGED ↓';
$('#answer').append(note,study,document.createElement('br'),app);campaign('Back');
$('#another').hidden=false;$('#another').textContent=count===18?'Play again':'Next scene →';
};
}
}
$('#another').onclick=()=>{if(count===18){count=0;hits=0}k=(k+1)%scenes.length;scene();$('#pair').firstChild.focus()};
scene();
})();