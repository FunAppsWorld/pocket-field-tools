'use strict';
function shuffled(a,random){
 const r=a.slice();
 for(let i=r.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r
}
function perm(a){return a.length?a.flatMap(x=>perm(a.filter(v=>v!==x)).map(t=>[x,...t])):[[]]}
function puzzle(day,names){
 let seed=(Math.imul(day,2654435761)^38119)>>>0;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const deck=shuffled(names,random).slice(0,4),all=perm(deck),rules=[];
 const add=(say,check)=>rules.push({say,check});
 for(const a of deck){
   const i=deck.indexOf(a);
   for(let k=0;k<4;k++)if(k!==i)add(a+' is not in slot '+(k+1)+'.',p=>p[k]!==a);
   add(a+(i===0||i===3?' sits at an end.':' occupies a middle slot.'),p=>(p.indexOf(a)===0||p.indexOf(a)===3)===(i===0||i===3));
   for(const b of deck.slice(i+1)){
    add(a+' comes before '+b+'.',p=>p.indexOf(a)<p.indexOf(b));
    const gap=deck.indexOf(b)-i;
    if(gap===1)add(a+' is next to '+b+'.',p=>Math.abs(p.indexOf(a)-p.indexOf(b))===1);
    if(gap===2)add('One letter separates '+a+' and '+b+'.',p=>Math.abs(p.indexOf(a)-p.indexOf(b))===2);
    if(gap>=2)add(a+' is not beside '+b+'.',p=>Math.abs(p.indexOf(a)-p.indexOf(b))>1);
   }
 }
 let chosen=[],remaining=all;
 for(const r of shuffled(rules,random)){const ok=remaining.filter(r.check);if(ok.length<remaining.length){chosen.push(r);remaining=ok}if(remaining.length===1)break}
 for(const r of [...chosen]){const rest=chosen.filter(t=>t!==r);if(all.filter(p=>rest.every(t=>t.check(p))).length===1)chosen=rest}
 const wrong=all.filter(p=>chosen.every(t=>!t.check(p)));
 const initial=(wrong.length?wrong:all.slice(1))[Math.floor(random()*(wrong.length||23))];
 return {deck,chosen,all,initial}
}
if(typeof document!=='undefined'){
 const records=JSON.parse(document.getElementById('letters-data').textContent),names=Object.keys(records);
 const el=id=>document.getElementById(id),today=new Date().toISOString().slice(0,10),num=Math.floor(Date.parse(today)/86400000),storeKey='hla-letter-sort-'+today;
 const {deck,chosen,all,initial}=puzzle(num,names);
 let board=initial.slice(),selected=-1,checks=0,hints=0,done=false,slots=[],given=0;
 el('date').textContent=today+' · Daily logic puzzle';
 for(const c of chosen){const li=document.createElement('li');li.textContent=c.say;el('clues').append(li)}
 function paint(){
  slots.forEach((b,i)=>{
    b.querySelector('strong').textContent=board[i];b.setAttribute('aria-pressed',selected===i?'true':'false');b.setAttribute('aria-label','Slot '+(i+1)+', '+board[i]);b.disabled=done;
  });
  el('counter').textContent=checks+' checks · '+hints+' hints';
 }
 const say=t=>el('status').textContent=t;
 for(let i=0;i<4;i++){
   const b=document.createElement('button');b.innerHTML='<small>0'+(i+1)+'</small><strong></strong>';
   b.onclick=()=>{
    if(done)return;
    if(i===selected){selected=-1;say('Selection cleared.')}
    else if(selected<0){selected=i;say('Swap '+board[i]+' with which letter?')}
    else{[board[selected],board[i]]=[board[i],board[selected]];selected=-1;say('New order · '+board.join(', ')+'.')}
    paint();
   };slots.push(b);el('board').append(b)
 }
 function finish(saved){
   done=true;selected=-1;paint();el('play').hidden=true;el('finish').hidden=false;
   el('result').textContent=saved?'Today’s delivery is complete.':checks===1&&hints===0?'Perfect delivery!':'All four delivered.';
   say(checks+' '+(checks===1?'check':'checks')+' · '+hints+' '+(hints===1?'hint':'hints')+'. Each clue fits.');
   const first=records[deck[0]];
   el('first').textContent=first[1];el('history').textContent=first[0]+' · '+deck[0];
   el('firstlink').href=first[2]+'?via=game';
   for(const tag of deck){let p=document.createElement('li'),a=document.createElement('a');a.href=records[tag][2]+'?via=game';a.textContent=tag+' · '+records[tag][0]+' ↗';p.append(a);el('readings').append(p)}
   if(!saved){try{localStorage.setItem(storeKey,JSON.stringify({checks,hints,d:deck.join('|')}));localStorage.removeItem('hla-letter-sort-'+new Date((num-2)*86400000).toISOString().slice(0,10))}catch(e){}
   el('result').focus();el('finish').scrollIntoView({block:'start'})}
 }
 el('check').onclick=()=>{checks++;selected=-1;const n=chosen.filter(c=>!c.check(board)).length;if(n===0){finish(false);return}say(n+' '+(n===1?'clue still conflicts.':'clues still conflict.')+' Swap again.');paint()};
 el('hint').onclick=()=>{selected=-1;const k=chosen.findIndex(c=>!c.check(board));if(k<0){say('Every clue fits. Check your order.');return}hints++;if(hints%2)say('Check clue '+(k+1)+'. '+chosen[k].say);else{let i=deck.findIndex((v,j)=>board[j]!==v);say('Slot '+(i+1)+' needs '+deck[i]+'.')}paint()};
 el('reset-game').onclick=()=>{board=initial.slice();selected=-1;paint();say('Letters reset. Checks and hints kept.')};
 el('copy-score').onclick=()=>copy('Four Letters · '+today+'\n'+(hints?'💌':'🏆')+' '+checks+' '+(checks===1?'check':'checks')+' · '+hints+' '+(hints===1?'hint':'hints')+'\nCan you find today’s only order?\n'+document.querySelector('link[rel=canonical]').href+'?via=friend',el('copied'));
 paint();try{const s=JSON.parse(localStorage.getItem(storeKey));if(s&&s.d===deck.join('|')&&Number.isInteger(s.checks)&&Number.isInteger(s.hints)){checks=s.checks;hints=s.hints;board=deck.slice();finish(true)}}catch(e){}
}