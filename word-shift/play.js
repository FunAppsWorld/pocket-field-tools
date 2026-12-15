(()=>{
const $=s=>document.querySelector(s),data=JSON.parse($('#items').textContent),now=Math.floor(Date.now()/86400000),params=new URLSearchParams(location.search),requested=Number(params.get('day')),day=requested>=20700&&requested<=now&&Number.isInteger(requested)?requested:now,root='https://funappsworld.github.io/pocket-field-tools/word-shift/',via=params.get('via'),source=({key:'Key',desk:'Desk',share:'Friend',host:'Host',sharely:'Link',map:'Map',rando:'Mix',daily:'Daily',word:'Word',list:'List',dle:'Dle',trivia:'Quiz',game:'Game',news:'News',play:'Play',pick:'Pick',club:'Club',puzzle:'Puzzle',find:'Find'})[via],tag=typeof source==='string'?source:self!==top?'Embed':'Web',single=document.body.dataset.word;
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
campaign(single||'Start');render()
})();