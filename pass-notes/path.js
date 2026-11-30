(() => {
 const board=document.querySelector('.board'), cells=[...board.children], maker=board.dataset.mode==='make', status=document.querySelector('#notice');
 const samples=['0248','0682','2860','2086','8420','8602'];
 const own=new URL(document.querySelector('link[rel=canonical]').href);
 let path=[], round=0, solved=false;
 const adjacent=(a,b)=>Math.abs(Math.floor(a/3)-Math.floor(b/3))+Math.abs(a%3-b%3)===1;
 function possible(clues,trail=[]) {
   if(trail.length===9)return trail[8]===clues[3];
   const next=clues.filter(v=>!trail.includes(v))[0];
   return cells.some((_,i)=>!trail.includes(i) && (trail.length ? adjacent(trail.at(-1),i):i===clues[0]) && (!clues.includes(i) || (i===next && (i!==clues[3] || trail.length===8))) && possible(clues,[...trail,i]));
 }
 const raw=new URLSearchParams(location.search).get('b');
 let marks=[...samples[0]].map(Number);
 if(raw && /^[0-8]{4}$/.test(raw) && new Set(raw).size===4 && possible([...raw].map(Number)))marks=[...raw].map(Number);
 const message=t=>{status.textContent=t;};
 function render(){
   cells.forEach((c,i)=>{const step=path.indexOf(i),m=marks.indexOf(i);c.className=(step>=0?'visited ':'')+(i===path.at(-1)?'current':'');
    c.replaceChildren(document.createTextNode(maker?(step>=0?String(step+1):'·'):(m>=0?'ABCD'[m]:'·')));
    if(!maker && step>=0){const n=document.createElement('small');n.textContent=String(step+1);c.append(n);}
    c.setAttribute('aria-label','Row '+(1+Math.floor(i/3))+', column '+(1+i%3)+(maker||m<0?'':', marker '+'ABCD'[m])+(step<0?'':', step '+(step+1)));
   });
   document.querySelector('#undo').disabled=!path.length;
   const share=document.querySelector('#challenge');if(share){share.hidden=path.length!==9;if(!share.hidden){const u=new URL('solve.html',own);u.searchParams.set('b',[path[0],path[3],path[5],path[8]].join(''));u.searchParams.set('via','friend');share.href=u.href;}}
 }
 function move(i){
  if(solved)return;
  if(path.includes(i)){message('That square is already on your route. Use Undo to change the last step.');return;}
  if(path.length && !adjacent(path.at(-1),i)){message('Use a square with a shared edge. Diagonals do not count.');return;}
  if(!maker){const next=marks.filter(x=>!path.includes(x))[0];if(!path.length && i!==marks[0]){message('Begin on A.');return;}if(marks.includes(i)&&i!==next){message('Visit the letters in A–B–C–D order.');return;}if(i===marks[3]&&path.length!==8){message('D is the finish. Visit the other squares first.');return;}}
  path.push(i);solved=path.length===9;render();
  if(solved)message(maker?'Board made. Open the challenge and share its link with a friend.':'Solved. All nine squares, all four letters in order.');
  else if(!cells.some((_,j)=>!path.includes(j)&&adjacent(i,j)))message('A dead end. Undo a step to try another route.');
  else message(path.length+' of 9 squares visited.');
 }
 cells.forEach((c,i)=>{c.addEventListener('click',()=>move(i));c.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];if(d&&cells[i+d]&&adjacent(i,i+d)){e.preventDefault();cells[i+d].focus();}});});
 document.querySelector('#undo').onclick=()=>{path.pop();solved=false;render();message('Last step removed.');};
 document.querySelector('#reset').onclick=()=>{path=[];solved=false;render();message(maker?'Choose any starting square.':'Begin on A.');};
 const next=document.querySelector('#next');if(next)next.onclick=()=>{round=(round+1)%samples.length;marks=[...samples[round]].map(Number);path=[];solved=false;render();message('New board. Begin on A.');};
 render();
})();
