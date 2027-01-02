const P=[["Truth","Belt","6:14","A mistake at work","You said the file was with the client. It was still in your drafts. What can you say without making someone else chase the story?","I told you it went out. I was wrong. I’m sending it now and I’ll forward the receipt.","Paul fastens truth around the waist. Earlier he asks neighbours to speak truth because they belong to each other (4:25). Give the person making plans the fact they need.","Correct one detail before the next meeting.","Tell it straight.","Lord, give me the courage to correct the story while it still costs me something."],["Righteousness","Breastplate","6:14","Credit went to me","The team congratulates you for a fix a quieter colleague found. Nobody else was on the call. What could you put on the record?","The fix came from Sam. I ran the final test. Sam, would you show us how you spotted it?","The breastplate points to righteousness. In 4:24, Paul connects doing right to a renewed life. Giving credit in the same room where you received it makes the correction visible.","Give the right person credit where others heard the praise.","Give credit back.","God, help me do right by the person who may never find out what I said."],["Peace","Shoes","6:15","A cold silence","You and a friend have traded clipped messages since Saturday. You still disagree. Is there an opening for a conversation?","I was sharp with you on Saturday. I’m sorry. Would a call after dinner work for you?","Paul pictures feet ready with the good news of peace. Ephesians 2:14–18 describes Christ making peace across a divide. Take responsibility for your part and leave the other person free to decline.","Offer one unhurried conversation if it is safe and welcome.","Leave room to listen.","Jesus, slow my first reply. Help me hear the part I missed."],["Faith","Shield","6:16","Still waiting","You asked for help. Three hours later the message still has no reply. How much of the story do you actually know?","I know I haven’t heard back. I don’t know why. I can pray for my friend while I wait.","The shield in verse 16 is faith. The prayer in 3:16–17 places trust in Christ. A quiet phone tells you very little about a friendship. Resist putting words in somebody else’s mouth.","Pray for the person once before checking for a reply.","Pray while you wait.","Lord, I trust you with what I cannot see. Look after my friend today."],["Salvation","Helmet","6:17","I missed a week","A week slipped by without opening your Bible. Now you feel you need to make up seven days before you can pray. Where do you begin?","God, I’m here. Thank you for meeting me today. Help me start with one passage.","Ephesians 2:8–10 puts grace before the good work that follows. The helmet names salvation. Read those verses once and notice who gives the gift.","Read Ephesians 2:8–10 before setting a new goal.","Begin with grace.","Father, thank you for grace. Show me one good thing I can do with this day."],["God’s word","Sword of the Spirit","6:17","An argument online","You have a verse ready to paste under a stranger’s post. Would the rest of the paragraph change how you use it?","I’m going to read the lines around that verse first. I may have missed your point.","Paul identifies the sword of the Spirit with God’s word. Verse 18 moves straight into prayer. Read 4:29 alongside the message you were about to send. Who would it help?","Read the whole paragraph before you quote a line.","Read the next line.","Holy Spirit, help me hear Scripture before I use it in a reply."]],Q=[["In chains, what does Paul specifically ask his readers to pray for?",["A shorter sentence","Words and boldness to speak","A visit from an old friend"],1,"6:19–20","He asks for the words and courage to make the good news known. The passage says nothing about shortening his sentence."],["Where does the opening line locate strength?",["In the Lord","In a longer streak","In the size of the group"],0,"6:10","Paul starts with the Lord’s strength. The list of things to put on comes later."],["What does Paul rule out as the enemy in verse 12?",["Evil","Spiritual forces","Flesh and blood"],2,"6:12","The person who annoyed you this morning is a human being. Paul describes a spiritual struggle."],["Which instruction keeps returning in verses 11, 13 and 14?",["Run","Stand","Hide"],1,"6:11–14","Watch how often the passage returns to holding your ground. Read those three verses aloud."],["Which two pieces appear together in a single verse?",["Helmet and sword","Shoes and belt","Shield and breastplate"],0,"6:17","Verse 17 names salvation and then the word of God. The shield appears one verse earlier."],["How wide is the circle of prayer in verse 18?",["Paul alone","Leaders alone","All the saints"],2,"6:18","Paul asks for persevering prayer for all the saints before mentioning his own particular request."]];
'use strict';
const el=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],page=+document.body.dataset.page,work=el('tool'),out=el('result'),params=new URLSearchParams(location.search),base='https://funappsworld.github.io/pocket-field-tools/armor-of-god/',here=document.querySelector('link[rel=canonical]').href;
const pick=(list)=>Math.floor(Math.random()*list.length),shuffle=arr=>{for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[j],arr[i]]=[arr[i],arr[j]]}return arr};
const param=k=>Math.max(0,Math.min(5,parseInt(params.get(k),10)||0));
const options=()=>P.map((p,i)=>'<option value="'+i+'">'+p[0]+' · '+p[2]+'</option>').join('');
const btn=(txt,cls='')=>'<button type="button" class="'+cls+'">'+txt+'</button>';
const answer=(html,focus=false)=>{out.innerHTML=html;if(focus)out.focus()};
const txt=(id,value)=>el(id).textContent=value;
const action=(id,fn)=>el(id).onclick=fn;
function showShare(t,u){el('shareText').value=t+'\n'+u;el('shareBox').hidden=false;el('shareText').select()}
async function share(t,u){try{if(navigator.share){await navigator.share({text:t,url:u});return}await navigator.clipboard.writeText(t+'\n'+u);txt('status','Copied. You can paste it into a message.')}catch(e){if(e.name!=='AbortError')showShare(t,u)}}
const cam=({youtube:'fgStandYT',video:'fgStandYT',pair:'fgStandPair',friend:'fgStandPair',group:'fgStandPair',reader:'fgStandRSS',feed:'fgStandRSS',calendar:'fgStandCal',partner:'fgStandRef'})[params.get('via')];
if(typeof cam==='string'){all('a.store').forEach(a=>{let u=new URL(a.href);u.searchParams.set('ct',cam);a.href=u.toString()});if(el('qr'))el('qr').alt='Standard FORGED Day 1 App Store link'}
action('share',()=>share(document.querySelector('h1').textContent+' Try this free Ephesians 6 activity with me.',here+'?via=friend'));
const ref=(p)=>'<p class="cap">'+p[1]+' · Ephesians '+p[2]+'</p>';
if(page===0){
 function choose(i){
  let p=P[i];all('.choices button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  answer(ref(p)+'<h2>'+p[0]+'</h2><p>'+p[4]+'</p><blockquote>“'+p[5]+'”</blockquote><p>'+p[6]+'</p><p><b>Try this today</b><br>'+p[7]+'</p><a href="phone-wallpaper.html?piece='+i+'">Save this reminder on your phone →</a>');
  action('share',()=>share(p[4],base+'?piece='+i+'&via=friend'))
 }
 all('.choices button').forEach((b,i)=>b.onclick=()=>choose(i));choose(param('piece'))
}
if(page===1){
 let slots,word,idx,order,game=0;
 const fromGame=params.get('utm_source')==='joystumble'||/^https:\/\/(www\.)?joystumble\.com\//i.test(document.referrer);
 const source=typeof cam==='string'?cam:fromGame?'fgGoldJoy':'fgStand';
 const storeLink=document.querySelector('#app a.store');
 if(storeLink){
  const url=new URL(storeLink.href);url.searchParams.set('ct',source);storeLink.href=url.href;
  if(window.self!==window.top){storeLink.target='_blank';storeLink.rel='noopener'}
 }
 const codes=el('marble-codes');
 if(codes && el('qr')){
  const src=JSON.parse(codes.textContent)[source];
  if(src){el('qr').src=src;el('qr').alt='Scan for FORGED on the App Store'}
 }
 // A round carries only a versioned random seed and the chosen speed.
 const invite=/^1-([0-9a-f]{8})-(0|700|1100)$/.exec(params.get('round')||'');
 let seed=invite?invite[1]:null, state;
 const draw=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 const deal=list=>{for(let i=list.length-1;i>0;i--){let j=Math.floor(draw()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list};
 const challenge=()=>{
  const speed=el('speed').value;
  const url=here+'?via=friend&round=1-'+seed+'-'+speed;
  return [speed==='0'?'Can you match the Ephesians 6 clue?':'I watched it turn silver. Can you follow the gold through '+(speed==='700'?'eight':'four')+' swaps?',url];
 };
 function setInvite(){
  const [message,url]=challenge();
  action('share',()=>share(message,url));
  txt('share','Challenge a friend to this round ↗');
  txt('status','');el('shareBox').hidden=true;
  if(el('round-link'))el('round-link').href=url;
 }
 if(invite)el('speed').value=invite[2];
 const balls=all('.track i'),keys=all('.slots button'),xs=[16.67,50,83.33];
 function position(ball,slot){ball.style.left=xs[slot]+'%';ball.style.top='50%'}
 function init(replay=false){
  if(!replay||!seed)seed=Math.floor(Math.random()*4294967296).toString(16).padStart(8,'0');
  state=parseInt(seed,16);setInvite();
  ++game;slots=[0,1,2];order=deal([0,1,2,3,4,5]).slice(0,3);idx=Math.floor(draw()*3);word=order[idx];answer('');
  balls.forEach((b,i)=>{position(b,i);b.classList.toggle('lit',idx===i)});
  keys.forEach((b,i)=>{b.textContent=['Left','Middle','Right'][i];b.disabled=true});
  txt('notice','Watch the '+['left','middle','right'][idx]+' marble.');el('start').hidden=false;el('speed').disabled=false;txt('start','Start round')
 }
 async function play(){
  let n=game;el('start').hidden=true;el('speed').disabled=true;
  const speed=balls[0].animate?+el('speed').value:0;
  let swaps=speed===0?0:speed===1100?4:8;
  let cur=idx;
  for(let k=0;k<swaps;k++){let a=k===0?idx:Math.floor(draw()*3),b=(a+1+Math.floor(2*draw()))%3;
   let A=balls[slots[a]],B=balls[slots[b]];
   if(k===0){balls.forEach(v=>v.classList.remove('lit'))}
   txt('notice','Swap '+(k+1)+' of '+swaps);
   const arc=(ball,l,r,d)=>ball.animate(Array.from({length:25},(_,i)=>{let v=i/24;return {left:(xs[l]+v*(xs[r]-xs[l]))+'%',top:(50+d*30*Math.sin(Math.PI*v))+'%'}}),{duration:speed,easing:'ease-in-out'}).finished;
   await Promise.all([arc(A,a,b,-1),arc(B,b,a,1)]);if(n!==game)return;
   position(A,b);position(B,a);[slots[a],slots[b]]=[slots[b],slots[a]];cur=slots.indexOf(idx)
  }
  let answers=deal(order.slice());let loc=answers.indexOf(word);[answers[loc],answers[cur]]=[answers[cur],answers[loc]];
  if(!swaps){balls.forEach(v=>v.classList.remove('lit'));txt('notice','Which word belongs with the '+P[word][1].toLowerCase()+'?')}
  else txt('notice','Where did the gold marble finish?')
  keys.forEach((b,i)=>{b.disabled=false;b.textContent=P[answers[i]][0];b.onclick=()=>{
   balls[idx].classList.add('lit');keys.forEach(x=>x.disabled=true);txt('notice',i===cur?'You found it.':'It was '+['on the left.','in the middle.','on the right.'][cur]);
   const p=P[word];answer(ref(p)+'<h2>'+p[0]+'</h2><p>'+p[6]+'</p><p><b>'+p[7]+'</b></p>'+btn('New round','hot')+' '+btn('Replay these clues')+(document.body.classList?.contains('compact')?'':'<p><a href="#app">See what you earn on Day 7 in FORGED ↓</a></p>')+'<a href="matching-game.html" target="_blank" rel="noopener">Match all six pairs</a>');
   out.querySelectorAll('button').forEach((button,j)=>button.onclick=()=>{init(j===1);el('speed').onchange();el('start').focus()});
  }})
 }
 init(true);el('speed').onchange=()=>{setInvite();txt('notice',el('speed').value==='0'?'Match the word to the piece of armor. No movement.':'Watch the '+['left','middle','right'][idx]+' marble.')};if(matchMedia('(prefers-reduced-motion: reduce)').matches||!balls[0].animate)el('speed').value='0';if(!balls[0].animate)el('speed').disabled=true;el('speed').onchange();action('start',play)
}
if(page===2){
 const via=params.get('via'), fromSlow=via==='slowden'||/^https:\/\/(www\.)?slowden\.com\//i.test(document.referrer);
 const fromYok=via==='yokily'||/^https:\/\/(www\.)?yokily\.com\//i.test(document.referrer);
 const fromMap=via==='newgamemap'||/^https:\/\/(www\.)?newgamemap\.com\//i.test(document.referrer);
 const fromOpen=via==='openplayer'||/^https:\/\/(www\.)?openplayer\.one\//i.test(document.referrer);
 const fromDle=via==='dledir'||/^https:\/\/(www\.)?dledir\.com\//i.test(document.referrer);
 const fromKrill=via==='krillionverse'||/^https:\/\/(www\.)?krillionverse\.com\//i.test(document.referrer);
 const fromAtlas=window.self===window.top&&!params.has('via')&&(()=>{const src=params.getAll('utm_source');if(src.length)return src.length===1&&src[0]==='dailygamesatlas';try{const u=new URL(document.referrer);return u.protocol==='https:'&&['dailygamesatlas.com','www.dailygamesatlas.com'].includes(u.hostname)}catch{return false}})();
 const world=fromAtlas||fromDle||fromKrill||params.get('daily')==='utc';
 if(world&&el('day-rule'))txt('day-rule','Everyone on the world board gets the same layout. A new deal opens at midnight UTC.');
 const source=typeof cam==='string'?cam:fromAtlas?'fgAtlasPairs27':fromKrill?'fgKrillPairs':fromDle?'fgDlePairs':fromSlow?'fgSlowPairs':fromYok?'fgYokPairs':fromOpen?'fgOpenPairs':fromMap?'fgGameMap':'fgStand';
 const link=document.querySelector('#app a.store');
 if(link){
  const u=new URL(link.href);u.searchParams.set('ct',source);link.href=u.href;
  if(window.self!==window.top){link.target='_blank';link.rel='noopener'}
  if(el('pair-codes')&&el('qr')){
   const png=JSON.parse(el('pair-codes').textContent)[source];
   if(png){el('qr').src=png;el('qr').alt='Scan to open FORGED in the App Store'}else if(fromAtlas){el('qr').alt='Standard FORGED App Store QR code (untracked)'}
  }
 }
 if(window.self!==window.top)document.body.classList.add('in-player');

 let interval=null;
 function stopQuiet(){
  if(interval!==null)clearInterval(interval);
  interval=null;
  if(el('quiet'))el('quiet').hidden=true;
 }
 function lastPrayer(p){
  if(!el('quiet')||!link)return;
  const start=el('quiet-start'),clock=el('quiet-clock'),next=el('quiet-next'),exit=el('quiet-store');
  el('quiet').hidden=false;next.hidden=true;clock.hidden=true;
  txt('quiet-words',p[9]);
  txt('quiet-heading',duo?'Before you pass the phone back':'Before you shuffle again');
  txt('quiet-start','Take a quiet minute');
  txt('quiet-take',p[7]);
  exit.href=link.href;
  if(window.self!==window.top){exit.target='_blank';exit.rel='noopener'}
  let left=60000,end=0;
  function paint(){
   const sec=Math.ceil(left/1000);
   clock.textContent=sec===60?'1:00':'0:'+String(sec).padStart(2,'0');
  }
  function tick(){
   left=Math.max(0,end-Date.now());paint();
   if(!left){
    clearInterval(interval);interval=null;
    next.hidden=false;clock.hidden=true;
    txt('quiet-start','Pray again');
   }
  }
  start.onclick=()=>{
   if(interval!==null){
    tick();if(!left)return;
    clearInterval(interval);interval=null;
    txt('quiet-start','Resume');return;
   }
   if(!left)left=60000;
   clock.hidden=false;next.hidden=true;paint();
   txt('quiet-start','Pause');end=Date.now()+left;
   interval=setInterval(tick,250);
  }
 }
 const mode=el('duo');
 let duo=!!mode&&params.get('players')==='2',open=[],busy=false,done=0,turns=0,run=0,points,player;
 function score(){
  txt('score',duo?'A '+points[0]+' · B '+points[1]+(done<6?'  /  '+(busy?'Pass to ':'Turn for ')+('AB'[player]):'  /  Final'):done+' of 6 pairs · '+turns+(turns===1?' turn':' turns'));
 }
 // A link fixes the order, never the answers or game state.
 function today(){
  const now=new Date();
  if(world)return now.toISOString().slice(0,10);
  return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 }
 function validBoard(id){
  if(/^r[0-9a-f]{8}$/.test(id))return true;
  if(!/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(id))return false;
  const d=new Date(id+'T12:00:00Z');
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===id;
 }
 function randomBoard(){return 'r'+Math.floor(Math.random()*4294967296).toString(16).padStart(8,'0')}
 function layout(id){
  let state=2166136261;
  for(const c of id)state=Math.imul(state^c.charCodeAt(0),16777619);
  const deck=Array.from({length:12},(_,i)=>i);
  for(let i=11;i>0;i--){
   state=(Math.imul(state,1664525)+1013904223)>>>0;
   const j=Math.floor(state/4294967296*(i+1));
   [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
 }
 const incoming=params.get('board');
 const rawTarget=params.get('turns')||'';
 const target=via==='friend'&&validBoard(incoming)&&/^[1-9][0-9]{0,5}$/.test(rawTarget)&&Number(rawTarget)>=6?Number(rawTarget):0;
 let id=validBoard(incoming)?incoming:world||params.get('daily')==='1'?today():randomBoard();
 const label=()=>id.startsWith('r')?(id===incoming?'Friend’s board':'Practice board'):(world?'World board · UTC · ':'Daily board · ')+id;
 function deal(){
  stopQuiet();const token=++run;open=[];busy=false;done=turns=player=0;points=[0,0];answer('');score();
  if(mode){
   mode.setAttribute('aria-pressed',String(duo));el('solo').setAttribute('aria-pressed',String(!duo));
   txt('rule',duo?'One try each, even after a match. Let both players see the cards before you pass.':'Flip two cards. Match each piece of armor to its meaning in six turns for a perfect round.');
  }
  el('shareBox').hidden=true;txt('status','');
  const misses=Array(6).fill(0);
  if(el('recall-pair'))el('recall-pair').hidden=true;
  el('grid').style.display='';out.style.display='';if(el('quiet'))el('quiet').style.display='';
  const data=layout(id);
  const rival=!duo&&id===incoming?target:0;
  if(el('board-label'))txt('board-label',label()+(rival?(rival===6?' · Match a perfect 6':' · Beat '+rival+' turns'):''));
  if(rival)txt('rule','Your friend took '+rival+' turns. Same cards, same places. Flip two at a time to match each piece with its meaning.');
  if(el('daily'))txt('daily',id===today()?'Replay today’s cards':'Today’s challenge');
  txt('share','Share this board ↗');
  el('grid').innerHTML=data.map((k,i)=>btn(String(i+1))).join('');
  const cards=all('#grid button');
  const invite=here+'?via=friend&board='+id+(duo?'&players=2':'');
  action('share',()=>share(duo?'Bring one phone. Can we match the six pieces in Ephesians 6 before dinner?':'Same twelve cards. Can you find all six Armor of God pairs in under 15 turns?',invite));
  cards.forEach((b,i)=>b.onclick=()=>{
   if(busy||open.includes(i)||b.disabled)return;
   const k=data[i],p=P[k%6];
   b.textContent=p[k<6?1:0];b.setAttribute('aria-pressed','true');open.push(i);
   if(open.length!==2)return;
   const a=open[0],first=cards[a],hit=data[a]%6===k%6;
   if(!hit){misses[k%6]++;misses[data[a]%6]++}
   turns++;open=[];
   if(hit){
    done++;points[player]++;b.disabled=first.disabled=true;b.removeAttribute('aria-pressed');first.removeAttribute('aria-pressed');
   }
   const hide=()=>{
    if(token!==run)return;
    if(!hit){b.textContent=i+1;first.textContent=a+1;b.removeAttribute('aria-pressed');first.removeAttribute('aria-pressed')}
    busy=false;
    if(duo){answer('');score();cards.find(x=>!x.disabled).focus()}
   };
   const clue=hit?ref(p)+'<h2>'+p[0]+'</h2><p>'+p[7]+'</p>':'';
   if(done===6){
    const result=duo?(points[0]===points[1]?'A draw.':'Player '+(points[0]>points[1]?'A':'B')+' wins.'):'Six pairs in '+turns+' turns.';
    const gap=Math.abs(turns-rival);
    const comparison=!rival?'':gap===0?(turns===6?'Two perfect rounds.':'You tied on the same board.'):(turns<rival?'You won by ':'Your friend won by ')+gap+(gap===1?' turn.':' turns.');
    answer('<h2>'+result+'</h2>'+(comparison?'<p><strong>'+comparison+'</strong></p>':'')+ref(p)+'<p><strong>'+p[0]+'</strong> was the last match. '+(duo?'Each of you gets one sentence. ':'')+'Where could you use it before tonight?</p><blockquote>'+p[7]+'</blockquote><p>Try one verse, its meaning, an action and a prayer in FORGED. The short devotional is free every day; the longer armor journey is optional Premium after Day 1.</p><a class="button hot" id="pairs-finish" href="#app">Try today’s free devotional ↗</a> <a href="#app">See app and prices ↓</a>',true);
    const finish=el('pairs-finish');if(link&&finish){finish.href=link.href;if(fromAtlas){const u=new URL(finish.href);u.searchParams.set('ct','fgAtlasPairsFinish27');finish.href=u.href}if(window.self!==window.top){finish.target='_blank';finish.rel='noopener'}}
    lastPrayer(p);
    if(el('recall-pair')){
     const max=Math.max(...misses);
     const test=P[max?misses.indexOf(max):data[0]%6];
     const rec=el('recall-pair'),tryIt=el('try-recall'),check=el('check-recall'),cue=el('pair-cue'),solution=el('pair-answer');
     rec.hidden=false;tryIt.hidden=false;check.hidden=cue.hidden=solution.hidden=true;
     txt('try-recall',max?'Try a pair you missed without the cards':'One last test without the cards');
     tryIt.onclick=()=>{
      el('grid').style.display='none';out.style.display='none';el('quiet').style.display='none';tryIt.hidden=true;
      txt('pair-cue',(max?'This pair came up in '+max+(max===1?' miss. ':' misses. '):'Perfect round. ')+test[1]+' • Ephesians '+test[2]+'. Which word goes with it? Say it aloud.');
      cue.hidden=check.hidden=false;check.focus();
     };
     check.onclick=()=>{
      check.hidden=true;solution.hidden=false;el('grid').style.display='';out.style.display='';el('quiet').style.display='';
      txt('pair-word',test[1]+' · '+test[0]);txt('pair-case',test[4]);txt('pair-response','“'+test[5]+'”');
      const go=el('pair-go');go.href=link.href;
      if(window.self!==window.top){go.target='_blank';go.rel='noopener'}
      solution.focus()
     };
    }
    const challenge=duo?invite:invite+'&turns='+turns;
    if(!duo){
     const preview=document.createElement('details');
     const summary=document.createElement('summary');
     summary.textContent='Check the link before you send it';
     summary.style.cssText='cursor:pointer;padding:12px 0';
     const anchor=document.createElement('a');
     anchor.href=challenge;anchor.target='_blank';anchor.rel='noopener';
     anchor.textContent=turns===6?'Open the perfect round challenge ↗':'Open the '+turns+'-turn challenge ↗';
     const field=document.createElement('textarea');
     field.readOnly=true;field.rows=3;field.value=challenge;
     field.setAttribute('aria-label','Challenge link to copy');
     field.style.cssText='box-sizing:border-box;width:100%;display:block;margin:10px 0;font:inherit';
     field.onclick=()=>field.select();
     preview.append(summary,anchor,field);
     out.append(preview);
    }
    txt('share',duo?'Send the same cards ↗':'Send my score and cards ↗');
    action('share',()=>share(duo?'Our Ephesians 6 match ended '+points.join('–')+'. Want a turn?':'Six pairs took me '+turns+' turns. '+(turns===6?'Can you match a perfect round?':'Can you beat that on the same board?'),challenge));
   }else if(duo){
    busy=true;player=1-player;
    answer((hit?clue:'<p>Different pairs. Remember those numbers.</p>')+btn('Pass to '+('AB'[player]),'hot'),true);
    out.querySelector('button').onclick=hide;
   }else if(hit)answer(clue);
   else{busy=true;setTimeout(hide,1250)}
   score()
  })
 }
 if(mode){action('duo',()=>{if(!duo){duo=true;deal()}});action('solo',()=>{if(duo){duo=false;deal()}})}
 action('reset',()=>{id=randomBoard();deal()});
 if(el('daily'))action('daily',()=>{id=today();deal()});
 deal()
}
const pad=n=>('0'+n).slice(-2);
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dateAt=(s,k)=>{let d=new Date(s+'T12:00:00');d.setDate(d.getDate()+k);return d};
if(page===3){
 const D=P.map(p=>[p[0],p[2],p[7]]).concat([['Prayer','6:18–20','Ask a friend what to pray for. Check back in a week.']]);
 const start=el('date');let saved=null;
 try{saved=localStorage.getItem('stand-start')}catch{}
 start.value=params.get('date')||saved||ymd(new Date());if(!start.value||!start.validity.valid)start.value=ymd(new Date());
 function plan(){
 if(!start.value||!start.checkValidity()){start.reportValidity();el('save').hidden=true;return}
 let s=start.value,ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Honest Little Apps//Stand Firm//EN','CALSCALE:GREGORIAN'];
 try{localStorage.setItem('stand-start',s)}catch{}
 el('list').innerHTML=D.map(([title,verse,act],i)=>{
  let d=dateAt(s,i),day=ymd(d).replace(/-/g,''),url=base+(i<6?'?via=calendar&piece='+i:'prayer.html?via=calendar');
  ics.push('BEGIN:VEVENT','UID:stand'+day+'-'+i+'@funappsworld.github.io','DTSTAMP:20261214T060000Z','DTSTART;VALUE=DATE:'+day,'DTEND;VALUE=DATE:'+ymd(dateAt(s,i+1)).replace(/-/g,''),'TRANSP:TRANSPARENT','SUMMARY:Stand firm - '+title+' (Ephesians '+verse+')','DESCRIPTION:'+act.replaceAll(',','\\,')+'\\n'+url,'URL:'+url,'END:VEVENT');
  return '<label class="day"><input type="checkbox"><span><span class="cap">'+d.toLocaleDateString('en',{weekday:'short',month:'short',day:'numeric'})+' · Ephesians '+verse+'</span><b>'+title+'</b><br>'+act+'</span></label>'
 }).join('');ics.push('END:VCALENDAR');
 let folds=ics.map(row=>{let acc='',line='';for(const c of row){if(new TextEncoder().encode(line+c).length>73){acc+=line+'\r\n ';line=''}line+=c}return acc+line});
 if(el('save').href.startsWith('blob:'))URL.revokeObjectURL(el('save').href);
 el('save').href=URL.createObjectURL(new Blob([folds.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));el('save').hidden=false;
 all('#list input').forEach((a,i)=>{let k='stand-'+s+'-'+i;try{a.checked=localStorage.getItem(k)==='1'}catch{}a.onchange=()=>{try{localStorage.setItem(k,a.checked?'1':'0')}catch{txt('status','Your browser can only keep these marks for this session.')}score()}});score();
 action('share',()=>share('Read Ephesians for a week with me, starting '+s+'?',here+'?via=friend&date='+s))
 }
 function score(){txt('progress',all('#list input:checked').length+' of 7 complete')}
 start.onchange=plan;plan()
}
if(page===4){
 let c=el('art'),ctx=c.getContext('2d');el('line').value=param('piece');
 function draw(){
 let p=P[+el('line').value],colors=[['#101115','#64351c','#ffc47e','#fff0d8'],['#08131c','#24445c','#a4d8ff','#ecf6ff'],['#161813','#3b513e','#d6d695','#fdfbe7']][+el('tone').value];
 let g=ctx.createRadialGradient(645,1400,0,645,1400,1440);g.addColorStop(0,colors[1]);g.addColorStop(1,colors[0]);ctx.fillStyle=g;ctx.fillRect(0,0,1290,2796);ctx.textAlign='center';ctx.fillStyle=colors[2];ctx.strokeStyle=colors[2];ctx.lineWidth=3;
 for(let i=0;i<15;i++){ctx.globalAlpha=.04+.019*i;ctx.beginPath();ctx.arc(645,1420,520+i*36,Math.PI*1.20,Math.PI*1.8);ctx.stroke()}
 ctx.globalAlpha=1;ctx.font='bold 38px Arial';ctx.fillText(p[0].toUpperCase().split('').join(' '),645,1175);
 let ww=p[8].split(' '),breakAt=ww.map((_,i)=>i).slice(1).sort((a,b)=>Math.abs(ww.slice(0,a).join(' ').length-ww.slice(a).join(' ').length)-Math.abs(ww.slice(0,b).join(' ').length-ww.slice(b).join(' ').length))[0];
 ctx.font='132px Georgia,serif';ctx.fillStyle=colors[3];[ww.slice(0,breakAt),ww.slice(breakAt)].forEach((ln,j)=>ctx.fillText(ln.join(' '),645,1390+156*j,1050));
 ctx.fillStyle=colors[2];ctx.fillRect(570,1690,150,3);ctx.font='40px Georgia,serif';ctx.fillText('Ephesians '+p[2],645,1800);
 el('image').href=c.toDataURL('image/png');el('image').download='Stand-Firm-'+(+el('line').value+1)+'.png';txt('preview',p[8]+' · Ephesians '+p[2]+' · original reflection');action('share',()=>share(p[8],here+'?piece='+el('line').value+'&via=friend'))
 }
 el('line').onchange=el('tone').onchange=draw;draw()
}
if(page===5){
 let handle,end,left;function set(){clearInterval(handle);handle=0;left=+el('length').value;txt('begin','Begin silence');txt('prayer',P[+el('line').value][9]);show(left)}
 function show(n){txt('clock',Math.floor(n/60)+':'+pad(n%60))}
 function tick(){left=Math.max(0,Math.ceil((end-Date.now())/1000));show(left);if(!left){clearInterval(handle);handle=0;txt('prayer','Amen. Who else could use a moment of prayer today?');txt('begin','Pray again')}}
 el('line').value=param('piece');el('line').onchange=el('length').onchange=set;action('reset',set);
 action('begin',()=>{if(handle){clearInterval(handle);handle=0;txt('begin','Resume');return}if(!left)set();txt('begin','Pause');end=Date.now()+left*1000;handle=setInterval(tick,250)});set()
}
if(page===6){
 function agenda(){
 let m=el('startTime').value||'19:00',mins=+m.slice(0,2)*60+ +m.slice(-2),length=+el('length').value;
 let clock=i=>pad(Math.floor(i/60)%24)+':'+pad(i%60);
 let segments=({15:[2,3,5,3,2],30:[4,6,9,6,5],45:[5,9,14,10,7]})[length];
 const questions=[['Open','What would have made it easier to tell the truth this week? Let people pass.'],['Read Ephesians 6:10–20','Two voices. Switch after verse 14. Ask everyone to listen for a repeated instruction.'],['Notice','What changes when you read verse 12 before naming the person you’re upset with? Look back at 6:10 for the source of strength.'],['Try a sentence','Read the misplaced praise case. Each person gives a ten-second reply. Who would hear the correction?'],['Pray and close','Read 6:18–20 again. Ask for one specific prayer request, then agree on a day to check back.']];
 let text='Ephesians 6 study · '+m+'–'+clock(mins+length)+' · '+length+' minutes\n';let html=questions.map(([label,q],i)=>{let a=clock(mins);mins+=segments[i];text+=a+' '+label+'\n'+q+'\n';return '<p class="cap">'+a+' – '+clock(mins)+'</p><h3>'+label+'</h3><p>'+q+'</p>'+(i===3?'<p><a href="give-credit.html">Open the case →</a></p>':'')}).join('');
 answer(html);action('copyPlan',()=>share(text,here+'?via=group&t='+m+'&m='+length));action('share',()=>share('Join me at '+m+' for '+length+' minutes on Ephesians 6. Bring one example of a hard truth to tell.',here+'?via=group&t='+m+'&m='+length))
 }
 if(['15','30','45'].includes(params.get('m')))el('length').value=params.get('m');
 if(/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(params.get('t')))el('startTime').value=params.get('t');
 el('startTime').onchange=el('length').onchange=agenda;agenda()
}
if(page===7){
 const link=document.querySelector('#app a.store');
 const codes=el('quiz-codes');
 if(link && codes){
  // RSSAmp wraps the article and outgoing links. Only recognize our own published feed URL.
  if(location.origin==='https://rssamp.com' && location.pathname==='/api/frame' &&
     params.get('u')===base+'bible-quiz.html?via=reader'){
   link.href='https://apps.apple.com/app/id6794772046?pt=129123876&ct=fgStandRSS&mt=8';
  }
  const tag=new URL(link.href).searchParams.get('ct');
  const code=JSON.parse(codes.textContent)[tag];
  if(code && el('qr')){el('qr').src=code;el('qr').alt='Scan for FORGED on the App Store'}
  if(window.self!==window.top){link.target='_blank';link.rel='noopener'}
 }
 const prompts=[
  ['A prisoner asks for prayer. What would help him open his mouth?', 'Paul asks for words and the courage to speak about the gospel. Who could you ask about their own request before you pray tonight?'],
  ['Before Paul mentions a single piece of armor, whose strength does he name?', 'He points to the Lord’s strength. Name one task you’ve been trying to carry alone.'],
  ['Think of the last person you argued with. Which phrase rules them out as the enemy?', '“Flesh and blood.” What would change in the first line of your reply?'],
  ['What verb connects the reason for the armor in verse 11 to the command in verse 14?', 'Stand. Say one thing you’ll hold to even if the next conversation gets awkward.'],
  ['What two things does Paul tell his readers to take in verse 17, and what do they represent?', 'The helmet of salvation and the sword of the Spirit, the word of God. Which of those meanings did you forget?'],
  ['Before Paul asks for something personal, who else does he want remembered?', 'All the saints. Think of someone outside your usual prayer circle.']
 ];
 let n=0,total=0,missed=[];
 const count=()=>txt('count','Question '+(n+1)+' of 6 · '+total+' correct');
 function finish(){
  txt('question','Ephesians 6:18–20');txt('count','Prayer for tonight');el('answers').innerHTML='';
  answer('<p class="cap">First score · '+total+' of 6</p><h2>Who needs your three minutes tonight?</h2><p>Paul told his friends exactly what to pray for. Ask one person, “What would you like me to pray for tonight?” Listen for the words they use.</p><p>Try the quiet three-minute prayer timer on free Day 1 in FORGED. Keep their request in mind as the screen dims.</p><a class="button hot" href="#app">See Day 1 and the armor milestones ↓</a>'+btn('Play again'),true);
  out.querySelector('button').onclick=()=>{n=total=0;missed=[];ask();el('question').focus()};
 }
 function recall(deck,k){
  const j=deck[k], [clue,reply]=prompts[j];
  txt('count','From memory · '+(k+1)+' of '+deck.length+' · Ephesians '+Q[j][3]);
  txt('question',clue);el('answers').innerHTML='';answer('<p>Say it aloud before you look.</p>'+btn('Show the answer','hot'));
  el('question').focus();
  out.querySelector('button').onclick=()=>{
   answer('<p>'+reply+'</p>'+btn(k+1<deck.length?'Next memory card':'Finish the round','hot'),true);
   out.querySelector('button').onclick=()=>k+1<deck.length?recall(deck,k+1):finish()
  }
 }
 function ask(){
  const [question,choices,key,verse,why]=Q[n];count();txt('question',question);
  el('answers').innerHTML=choices.map(v=>btn(v)).join('');answer('');
  all('#answers button').forEach((b,i)=>b.onclick=()=>{
   all('#answers button').forEach(x=>x.disabled=true);
   if(i===key)total++;else missed.push(n);
   count();
   const label=missed.length?'Retry just the ones I missed ('+missed.length+')':'Try all six without choices';
   answer('<p class="cap">Ephesians '+verse+'</p><h2>'+(key===i?'Exactly.':choices[key])+'</h2><p>'+why+'</p>'+(n===5?'<p>You got '+total+' of 6. Can you still say it with the choices gone?</p>'+btn(label,'hot')+btn('Skip to the prayer'):btn('Next question','hot')),true);
   const buttons=out.querySelectorAll('button');
   buttons[0].onclick=()=>{if(n===5){recall(missed.length?missed:[0,1,2,3,4,5],0);return}n++;ask();el('question').focus()};
   if(n===5)buttons[1].onclick=finish
  })
 }
 ask()
}
if(page===8){
 let i=param('piece'),b=params.get('role')==='b';
 function render(){let p=P[i];txt('round','Conversation '+(i+1)+' of 6');txt('flip',b?'Pass to reader A':'Pass to reader B');txt('reader',b?'Reader B · Ephesians '+p[2]:'Reader A · The situation');txt('clue',b?'Look up verse '+p[2]+'. Find the '+p[1].toLowerCase()+'. Which word does Paul connect with it? Say the word, then listen to the other clue.':p[4]);answer('');
 action('send',()=>share('Can you find the word that goes with this clue? I have the situation. Tell me your answer first.',here+'?role=b&piece='+i+'&via=pair'));
 el('send').hidden=b;action('reveal',()=>answer(ref(p)+'<h2>'+p[0]+'</h2><p>'+p[4]+'</p><blockquote>“'+p[5]+'”</blockquote><p>'+p[6]+'</p><p>What would you say in your own words?</p>'))}
 action('flip',()=>{b=!b;render()});action('next',()=>{i=(i+1)%6;b=false;render()});render()
}
if(page===9){
 const start=()=>{answer('');txt('story','“Thanks for solving that before the deadline.” What do you say?');el('decisions').innerHTML=['“It was a team effort.”','“Sam found the fix. I tested it.”','Say nothing until after the meeting.'].map(s=>btn(s)).join('');
 all('#decisions button').forEach((b,i)=>b.onclick=()=>{
 txt('story',['Your manager nods. “Great. Can you show us how you came up with it?”','Your manager turns to Sam. “Can you walk us through it?” Sam looks caught off guard.','Your manager sends a team email naming you alone. Sam messages you privately. “That was my idea.”'][i]);
 let choices=[['Explain what you tested and name Sam’s discovery.','Change the subject.'],['Let Sam decide whether to present now or later.','Speak for Sam and run the whole demo.'],['Thank Sam in private.','Correct the credit in a reply to the original group.']][i];
 el('decisions').innerHTML=choices.map(s=>btn(s)).join('');all('#decisions button').forEach((c,j)=>c.onclick=()=>{
 let good=j===(i===2?1:0);el('decisions').innerHTML='';txt('story',choices[j]);answer('<h2>'+(good?'The credit reaches the right person.':'There’s still a gap to close.')+'</h2><p>'+[['Now the team knows who found the answer and who tested it.','Your manager still thinks you found the solution. You can correct that today.'],['Sam gets the credit and a choice about speaking.','You named Sam, then took over the moment. Ask how Sam would like to share the work.'],['A private thank-you leaves the team with the wrong story.','The people who saw the praise can now see the correction.']][i][j]+'</p><blockquote>“'+(i===1?'Sam, would you like to show it now or send a short note later?':'I want to get the credit right. Sam found the fix. I ran the tests.')+'”</blockquote><p>Read Ephesians 4:25 and 6:14. Which part of the record would you want corrected if you were Sam?</p>'+btn('Try a different choice'));out.querySelector('button').onclick=start})})};start()
}
if(page===10){
 let line=['Finally,','be strong in the Lord','and in the strength','of his might.'],mask=[false,false,false,false];
 function paint(){all('.mask button').forEach((b,i)=>{b.textContent=mask[i]?line[i].split(' ').map(w=>w[0]+'…').join(' '):line[i];b.setAttribute('aria-pressed',mask[i]);b.setAttribute('aria-label',mask[i]?'Reveal phrase '+(i+1):line[i]+', hide phrase')});txt('count',mask.filter(Boolean).length+' of 4 phrases covered')}
 all('.mask button').forEach((b,i)=>b.onclick=()=>{mask[i]=!mask[i];paint()});
 action('hide',()=>{mask.fill(true);paint()});action('show',()=>{mask.fill(false);paint()});paint() 
 const exit=document.querySelector('#app a.store');
 if(exit&&el('verse-codes')){
  const source=location.origin==='https://rssamp.com'&&location.pathname==='/api/frame'&&[base+'verse-practice.html?via=reader',base+'verse-practice.html?via=reader#relay'].includes(params.get('u'))?'fgStandRSS':cam;
  if(typeof source==='string'){
   const u=new URL('https://apps.apple.com/app/id6794772046?pt=129123876&ct=fgStand&mt=8');
   u.searchParams.set('ct',source);
   exit.href=u.href;
   const png=JSON.parse(el('verse-codes').textContent)[source];
   if(png&&el('qr')){el('qr').src=png;el('qr').alt='Scan to open FORGED in the App Store'}
  }
  if(window.top!==window.self){exit.target='_blank';exit.rel='noopener'}
 }
 if(el('relay-start')){
  const rounds=[
   ['Reader A starts','Read the opening aloud. Reader B, finish the verse before looking.','Finally, be strong in the Lord','and in the strength of his might.'],
   ['Reader B starts','Read the ending first. Reader A, supply the missing opening.','and in the strength of his might.','Finally, be strong in the Lord'],
   ['Both readers','Look away from the screen. Take turns saying the whole line. Listen for who gives the strength.','Ephesians 6:10',line.join(' ')]
  ];
  const practice=el('solo-verse'),start=el('relay-start'),leave=el('relay-exit');
  function endRelay(){
   answer('');practice.hidden=false;start.hidden=false;leave.hidden=true;
   mask.fill(false);paint();start.focus()
  }
  function round(i){
   const [title,task,cue,reply]=rounds[i];
   answer('<p class="cap">Round '+(i+1)+' of 3 · '+title+'</p><p>'+task+'</p><blockquote>'+cue+'</blockquote>'+btn(i===2?'Check the whole verse':'Check the missing words','hot'),true);
   out.querySelector('button').onclick=()=>{
    const last=i===2;
    answer('<p class="cap">'+(last?'Ephesians 6:10 · WEB':'Missing words')+'</p><blockquote>'+reply+'</blockquote>'+
     (last?'<h2>Where do you need that strength today?</h2><p>Name one conversation you’re putting off. Ask your partner to pray for you before it starts.</p><p>On your own, bring that conversation to the quiet prayer on free Day 1 in FORGED. Days 2–90 require Premium.</p><a class="button hot" href="#app">See Day 1 and prices ↓</a>':btn(i===0?'Switch readers':'Try without hints','hot')),true);
    if(!last)out.querySelector('button').onclick=()=>round(i+1);
   }
  }
  start.onclick=()=>{practice.hidden=true;start.hidden=true;leave.hidden=false;round(0)};
  leave.onclick=endRelay;
  action('share',()=>share('Can you say Ephesians 6:10 from the ending alone? Let’s switch halves and try it together.',here+'?via=pair#relay'));
 }

}
if(page===11){
 const date=el('meetingDate');
 if(date){
  const note=el('meetingText'),play=el('meetingPlay'),copyDate=el('meetingCopy');
  const questions=[
   'What fact would change someone’s plans if you told them today?',
   'Who deserves credit for something you were thanked for?',
   'Which conversation could begin with a question instead of a defense?',
   'Where have you been assuming the worst before hearing the whole story?',
   'What helps you remember God’s mercy after you let someone down?',
   'Which words from this passage would you want to remember under pressure?'
  ];
  function prepare(){
   const day=date.value,d=new Date(day+'T12:00:00Z');
   const ok=/^20\d\d-\d\d-\d\d$/.test(day)&&Number.isFinite(+d)&&d.toISOString().slice(0,10)===day;
   copyDate.disabled=!ok;play.hidden=!ok;txt('meetingQuestion','');txt('meetingStatus','');
   if(!ok){note.value='';play.removeAttribute('href');txt('meetingStatus','Choose a valid date from 2000 through 2099.');return}
   const i=Math.floor(+d/86400000)%6;
   const url=base+'matching-game.html?via=group&board='+day;
   play.href=url;
   note.value='Before we meet on '+d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})+', try six pairs from Ephesians 6. How few turns can you manage? Bring your first score and keep the card locations to yourself.\n'+url;
   txt('meetingQuestion','Read Ephesians '+P[i][2]+' together. '+questions[i]);
  }
  date.value=ymd(new Date());date.oninput=prepare;prepare();
  copyDate.onclick=async()=>{
   try{await navigator.clipboard.writeText(note.value);txt('meetingStatus','Invitation copied.')}
   catch{note.focus();note.select();txt('meetingStatus','Copy the selected invitation.')}
  };
 }
 const dest=base+'marbles.html?via=partner';
 const copy=[
 'Can you track one marble through eight swaps? Pause at ten seconds and pick a word before you read Ephesians 6:16. Try the free Stand Firm Bible game from Honest Little Apps. No account needed. '+dest,
 'Can you track the gold marble when it turns silver? Try a round before we meet. '+dest,
 'Read Ephesians 6:10–20. What does Paul want his friends to pray for while he is in chains? Check your answer in the free six-question quiz from Honest Little Apps. '+base+'bible-quiz.html?via=partner',
 '<iframe src="'+dest+'&amp;compact=1" title="Follow the gold marble — Ephesians 6 game" loading="lazy" width="100%" height="790" style="border:0"></iframe>\\n<a href="'+dest+'">Open the free marble game in a new page</a>',
 'FORGED: Daily Bible for Men, from Honest Little Apps. Day 1, Bible Basics and Bible Words are free on iPhone and iPad. Days 2–90 require Premium. https://apps.apple.com/app/id6794772046?pt=129123876&ct=fgStandRef&mt=8',
 'Bring a Bible and a story about a time someone else deserved the credit. We’ll look at Ephesians 6:14 and try one sentence you could say before the meeting ends. '+base+'give-credit.html?via=partner'
 ];
 function sync(){el('copy').value=copy[+el('format').value].replace('\\n','\n');txt('copied','')}
 el('format').onchange=sync;sync();
 action('copyButton',async()=>{try{await navigator.clipboard.writeText(el('copy').value);txt('copied','Copied.')}catch{el('copy').select();txt('copied','Select Copy to keep this text.')}})
}
if(typeof cam==='string'){
 all('a[href]').forEach(a=>{const href=a.getAttribute('href');if(/^(?:[a-z0-9-]+\.html|\.\/)(?:\?|$)/.test(href)){const u=new URL(a.href);if(!u.searchParams.has('via'))u.searchParams.set('via',params.get('via'));a.href=u.toString()}})
}
if(page===1&&params.get('compact')==='1'&&window.self!==window.top){
 document.body.classList.add('compact');all('a').forEach(a=>{a.target='_blank';a.rel='noopener'})
}
