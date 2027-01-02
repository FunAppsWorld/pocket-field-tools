(() => {
  'use strict';
  const puzzle=JSON.parse(document.querySelector('#data').textContent);
  const entries=puzzle.entries, byId=id=>document.getElementById(id);
  const tiles=Array.from(document.querySelectorAll('button.cell'));
  const nodes=new Map(tiles.map(el=>[el.dataset.pos,el]));
  const words=entries.map(e=>Array.from(e.answer,(_,i)=>(e.row+(e.dir==='down'?i:0))+','+(e.col+(e.dir==='across'?i:0))));
  const letters={}, field=byId('answer'), clueButtons=Array.from(document.querySelectorAll('[data-clue]'));
  const saveKey='crossing-room-v1:'+puzzle.slug;
  try {
    const saved=JSON.parse(localStorage.getItem(saveKey)||'{}');
    for(const pos of nodes.keys())if(/^[A-Z]$/.test(saved?.[pos]||''))letters[pos]=saved[pos];
  } catch {}
  const via=new URLSearchParams(location.search).get('via');
  const originalDownload=document.querySelector('.utility a[download]');
  if(originalDownload){
    const file=new URL('puz/'+puzzle.slug+'.puz',originalDownload.href);
    const download=originalDownload.cloneNode(false);
    download.href=file.href;
    download.textContent='Download .puz';
    const room=new URL(location.href);
    room.search='?via=nexus';
    room.hash='';
    const solver=document.createElement('a');
    solver.className='chip';
    solver.href=room.href;
    solver.textContent='Play with Crossword Nexus';
    originalDownload.after(download,solver);
    if(via==='nexus'){
      const external=new URL('https://crosswordnexus.github.io/html5-crossword-solver/index.html');
      external.searchParams.set('file',file.href);
      const frame=document.createElement('iframe');
      frame.title='Crossword Nexus — '+document.querySelector('h1').textContent;
      frame.src=external.href;
      frame.allowFullscreen=true;
      frame.style.cssText='display:block;width:100%;height:74vh;min-height:360px;border:1px solid #a7b7a9;border-radius:.4rem';
      const local=document.querySelector('.solve');
      local.style.display='none';
      const alternate=document.createElement('p');
      const original=document.createElement('a');
      original.href=new URL(puzzle.slug+'.html',room).href;
      original.textContent='Use the studio solver';
      alternate.append(original);
      local.before(alternate,frame);
      solver.href=external.href;
      solver.target='_blank';
      solver.rel='noopener';
      solver.textContent='Open solver in a new tab';
      const share=byId('share');
      share.href=room.href;
      const embed=document.querySelector('textarea[aria-label="Puzzle embed code"]');
      if(embed)embed.value=embed.value.replace(/\?via=embed/, '?via=nexus');
    }
  }
  let selected=0,cursor=0;
  function draw(){
    for(const [pos,el] of nodes){
      const ch=letters[pos]||'';
      el.querySelector('b').textContent=ch;
      el.classList.toggle('sel',words[selected].includes(pos));
      el.classList.toggle('current',pos===words[selected][cursor]);
      el.setAttribute('aria-label',el.dataset.label+(ch?', '+ch:', blank'));
    }
    for(const b of clueButtons)b.setAttribute('aria-pressed',String(Number(b.dataset.clue)===selected));
    const e=entries[selected];
    byId('selected').textContent=e.num+' '+e.dir+' · '+e.clue+' ('+e.answer.length+')';
  }
  function select(index,point=0,focus=false){
    selected=index;cursor=point;
    field.maxLength=entries[index].answer.length;
    field.value=words[index].map(p=>letters[p]||' ').join('').trimEnd();
    if(focus){field.focus({preventScroll:true});field.select();}
    draw();
  }
  function persist(){try{localStorage.setItem(saveKey,JSON.stringify(letters));}catch{}}
  function status(reveal=false){
    const right=entries.filter((e,i)=>words[i].map(p=>letters[p]||' ').join('')===e.answer).length;
    if(right===entries.length){byId('message').textContent='Solved! All '+right+' answers cross correctly.';return;}
    if(reveal)byId('message').textContent=right+' of '+entries.length+' answers correct.';
    else byId('message').textContent='';
  }
  for(const b of clueButtons)b.addEventListener('click',()=>select(+b.dataset.clue,0,true));
  for(const tile of tiles){
    tile.addEventListener('click',()=>{
      const pos=tile.dataset.pos, matches=words.flatMap((word,i)=>word.includes(pos)?[i]:[]);
      const idx=matches.includes(selected)&&words[selected][cursor]===pos&&matches.length>1?matches.find(i=>i!==selected):matches.includes(selected)?selected:matches[0];
      select(idx,words[idx].indexOf(pos));
    });
    tile.addEventListener('keydown',e=>{
      const pos=tile.dataset.pos;
      if(!words[selected].includes(pos))select(words.findIndex(w=>w.includes(pos)));
      cursor=words[selected].indexOf(pos);
      const shift=(step)=>{cursor=Math.min(words[selected].length-1,Math.max(0,cursor+step));nodes.get(words[selected][cursor]).focus();select(selected,cursor)};
      if(/^[a-z]$/i.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();letters[pos]=e.key.toUpperCase();persist();shift(1);status();}
      else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();delete letters[pos];persist();shift(e.key==='Backspace'?-1:0);status();}
      else if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key)){
        e.preventDefault();const [r,c]=pos.split(',').map(Number),d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
        const next=(r+d[0])+','+(c+d[1]);if(!nodes.has(next))return;
        const ix=words.findIndex(w=>w.includes(pos)&&w.includes(next));if(ix<0)return;
        select(ix,words[ix].indexOf(next));nodes.get(next).focus();
      }
    });
  }
  field.addEventListener('input',()=>{
    const pos=field.selectionStart, value=field.value.toUpperCase().replace(/[^A-Z ]/g,'').slice(0,words[selected].length);
    field.value=value;field.setSelectionRange(Math.min(pos,value.length),Math.min(pos,value.length));
    for(const [i,p] of words[selected].entries()){if(/[A-Z]/.test(value[i]||''))letters[p]=value[i];else delete letters[p];}
    cursor=Math.max(0,Math.min(value.length,words[selected].length-1));persist();draw();status();
  });
  function next(){select((selected+1)%entries.length,0,true);}
  field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();next();}});
  byId('next').onclick=next;
  byId('check').onclick=()=>status(true);
  byId('hint').onclick=()=>{
    const w=words[selected], e=entries[selected];const i=w.findIndex((pos,j)=>letters[pos]!==e.answer[j]);
    if(i<0){byId('message').textContent='This answer is correct.';return;}
    letters[w[i]]=e.answer[i];persist();select(selected,i);status();if(!byId('message').textContent)byId('message').textContent='Revealed letter '+(i+1)+' in '+e.num+' '+e.dir+'.';
  };
  byId('share').onclick=async()=>{
    const url=byId('share').href;
    try {if(navigator.share){await navigator.share({title:document.title,url});return;}await navigator.clipboard.writeText(url);byId('sharemsg').textContent='Puzzle link copied.';}
    catch(err){if(err.name!=='AbortError'){byId('sharetext').hidden=false;byId('sharetext').value=url;byId('sharetext').focus();byId('sharetext').select();}}
  };
  byId('share').addEventListener('click',e=>e.preventDefault());
  const campaign={friend:'cross-friend',embed:'cross-embed',workshop:'cross-workshop',github:'cross-github',ipuz:'cross-ipuz',puz:'cross-puz',nexus:'cross-nexus',video:'cross-video',slowden:'cross-slowden',crosswordresources:'crossCWR27Play'}[via]||'cross-play';
  for(const a of document.querySelectorAll('[data-store]')){const url=new URL(a.href);url.searchParams.set('ct',campaign);a.href=url.href;if(window.self!==window.top){a.target='_blank';a.rel='noopener';}}
  select(0);status();
})();
