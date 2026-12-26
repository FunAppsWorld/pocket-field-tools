(() => {
  const stages=JSON.parse(document.querySelector('#stages').textContent);
  const get=id=>document.getElementById(id), letters='ABCD', faces=['↑','→','↓','←'], dirs=['up','right','down','left'];
  const bestKey='hla-lantern-best-v1';let best={};try{best=JSON.parse(localStorage.getItem(bestKey))||{}}catch{}
  const chooser=get('room');stages.forEach((l,i)=>chooser.add(new Option((i+1)+'. '+l.name,i)));
  let index,board,state,history;
  function step(pos,dir){
    const x=pos%5,y=Math.floor(pos/5),[dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][dir];
    return x+dx>=0&&x+dx<5&&y+dy>=0&&y+dy<5?(y+dy)*5+x+dx:-1;
  }
  function advance(s,i){
    const next=[...s],face=(s[i+1]+1)%4, square=step(board.p[i],face);
    const occupied=new Set([-1,...board.w,...board.p,...board.p.filter((_,j)=>j!==i).map(p=>step(p,s[1+board.p.indexOf(p)]))]);
    if(occupied.has(square))return null;
    if(square===s[0]){const beyond=step(square,face);if(occupied.has(beyond))return null;next[0]=beyond;}
    next[i+1]=face;return next;
  }
  function hint(){
    const queue=[[state,null]],seen=new Set([state.join(',')]);
    for(let k=0;k<queue.length;k++){
      const [s,first]=queue[k];for(let i=0;i<board.p.length;i++){
        const n=advance(s,i);if(!n||seen.has(n.join(',')))continue;
        const pick=first??i;if(n[0]===board.goal)return pick;
        seen.add(n.join(','));queue.push([n,pick]);
      }
    }
    return -1;
  }
  const cellName=n=>String.fromCharCode(65+n%5)+(Math.floor(n/5)+1);
  function paint(){
    const won=state[0]===board.goal;get('board').replaceChildren();
    for(let cell=0;cell<25;cell++){
      const pivot=board.p.indexOf(cell), arm=board.p.findIndex((p,i)=>step(p,state[i+1])===cell);
      const el=document.createElement(pivot>=0?'button':'div');el.className='tile';
      if(pivot>=0){el.type='button';el.classList.add('lever');el.dataset.gate=pivot;el.textContent=letters[pivot]+' ↻';el.setAttribute('aria-label','Turn gate '+letters[pivot]+' clockwise at '+cellName(cell)+', currently pointing '+dirs[state[pivot+1]]);el.disabled=won;el.onclick=()=>turn(pivot);}
      else if(state[0]===cell){el.classList.add('lantern');el.innerHTML='<span aria-hidden="true">◆</span>';}
      else if(arm>=0){el.classList.add('arm');el.textContent=faces[state[arm+1]];el.setAttribute('aria-label','Arm of gate '+letters[arm]+', '+dirs[state[arm+1]]);}
      else if(board.w.includes(cell)){el.classList.add('wall');el.textContent='▧';}
      if(cell===board.goal){el.classList.add('goal');if(!el.textContent)el.textContent='◎';}
      get('board').append(el);
    }
    get('where').textContent='Lantern '+cellName(state[0])+' · Dock '+cellName(board.goal)+'. Gates '+board.p.map((p,i)=>letters[i]+' at '+cellName(p)+' faces '+dirs[state[i+1]]).join(', ')+'.'+(board.w.length?' Walls at '+board.w.map(cellName).join(', ')+'.':'');
    get('moves').textContent=history.length+' / '+board.par;get('undo').disabled=!history.length;get('hint').disabled=won;get('next').hidden=!won||index===stages.length-1;
    get('personal').textContent=best[index]?'Your best: '+best[index]+' turns.':'';
    const offer=get('won-offer');offer.hidden=!won;
    if(won)get('feedback').textContent='Docked in '+history.length+' '+(history.length===1?'turn':'turns')+'. '+(history.length===board.par?'That is the shortest route.':'The shortest route takes '+board.par+'.');
  }
  function turn(i){
    const n=advance(state,i);if(!n){get('feedback').textContent='Gate '+letters[i]+' is blocked. Try another gate or undo.';return;}
    history.push(state);state=n;get('feedback').textContent='Gate '+letters[i]+' turned. Lantern at '+cellName(state[0])+'.';
    if(state[0]===board.goal){best[index]=Math.min(best[index]||Infinity,history.length);try{localStorage.setItem(bestKey,JSON.stringify(best))}catch{}}
    paint();if(state[0]!==board.goal)get('board').querySelector('[data-gate="'+i+'"]').focus({preventScroll:true});
  }
  function start(i,update){
    index=Number.isInteger(i)&&i>=0&&i<stages.length?i:0;board=stages[index];state=[...board.s];history=[];chooser.value=index;
    if(update){const u=new URL(location.href);u.searchParams.set('room',String(index+1));window.history.replaceState(null,'',u);}
    get('feedback').textContent=index===0?'Turn gate A. Its arm will land on the lantern.':'Reach the dock in '+board.par+' turns.';paint();
  }
  get('undo').onclick=()=>{if(history.length){state=history.pop();get('feedback').textContent='One turn undone.';paint()}};
  get('reset').onclick=()=>start(index,false);get('hint').onclick=()=>{const i=hint();get('feedback').textContent=i<0?'The dock is unreachable from here. Undo a turn or restart.':'A shortest route from here starts with gate '+letters[i]+'.';};
  chooser.onchange=()=>start(Number(chooser.value),true);get('next').onclick=()=>start(index+1,true);
  get('share').onclick=async()=>{
    const u=new URL(location.href);u.search='';u.hash='';u.searchParams.set('room',index+1);u.searchParams.set('via','challenge');
    const value=u.href;try{if(navigator.share){await navigator.share({title:board.name+' · Lantern Dock',text:'Can you dock the lantern in '+board.par+' turns?',url:value});return;}
        await navigator.clipboard.writeText(value);get('feedback').textContent='Challenge link copied.';}
    catch(e){if(e.name==='AbortError')return;const input=get('manual');input.hidden=false;input.value=value;input.select();}
  };
  start(Number(new URLSearchParams(location.search).get('room'))-1,false);
})();
