(() => {
  const root = document.documentElement;
  const groups = ['ticket','engine','wireless','lounge','mess','shore','reading'];
  const local = 'hla-ferry-first-edition-v1';
  let solved = new Set();
  try { const v = JSON.parse(localStorage.getItem(local)); if (Array.isArray(v)) solved = new Set(v.filter(x=>typeof x==='string')); } catch {}
  const here = new URL(location.href);
  const via = ['peer','catalog'].includes(here.searchParams.get('via')) ? here.searchParams.get('via') : /(^|\.)gamebooks\.org$/.test((()=>{try{return new URL(document.referrer).hostname}catch{return ''}})()) ? 'catalog' : 'web';
  document.querySelectorAll('a[data-inside]').forEach(a=>{if(via!=='web'){const u=new URL(a.href);u.searchParams.set('via',via);a.href=u;}});
  document.querySelectorAll('.related a.store').forEach(a=>{const u=new URL(a.href);u.searchParams.set('ct','ferry-'+via);a.href=u;});
  const room=root.dataset.room;
  const hasRoom=id=>[...solved].some(k=>k.startsWith(id+'-'));
  const paint = () => {
    const rub=document.querySelector('.rubbing');if(rub && room)rub.hidden=!hasRoom(room);
    document.querySelectorAll('[data-stamp]').forEach(s=>{s.textContent=hasRoom(s.dataset.stamp)?' · letter found':''});
    const plate=document.querySelector('.plate');if(plate)plate.textContent=groups.map((g,i)=>hasRoom(g)?'KESTREL'[i]:'·').join(' ');
  };
  const mark=id=>{solved.add(id);try{localStorage.setItem(local,JSON.stringify([...solved]));}catch{}paint();};
  for(const quiz of document.querySelectorAll('.quiz[data-q]')){
    const buttons=[...quiz.querySelectorAll('button[data-pick]')],out=quiz.querySelector('.feedback');
    const answer=quiz.dataset.correct,why=quiz.querySelector('.reason').textContent;
    const show=(pick)=>{buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pick===pick)));const correct=pick===answer;
      out.textContent=correct?why:'Take another look. '+quiz.dataset.hint;
      if(correct)mark(quiz.dataset.q);
    };
    buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.pick)));
    if(solved.has(quiz.dataset.q))show(answer);
  }
  for(const link of document.querySelectorAll('a.share')){
    link.addEventListener('click',async event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      const status=link.nextElementSibling;
      try{
        if(navigator.share){await navigator.share({title:'A clue from Morrow Quay',url:link.href});status.textContent=' Shared.';}
        else if(navigator.clipboard){await navigator.clipboard.writeText(link.href);status.textContent=' Clue link copied.';}
        else throw new Error('manual');
      }catch(err){
        if(err.name==='AbortError')return;
        const box=document.createElement('input');box.readOnly=true;box.value=link.href;box.setAttribute('aria-label','Copy this clue link');status.replaceChildren(box);box.focus();box.select();
      }
    });
  }
  function reveal(){const id=location.hash.slice(1);const el=document.getElementById(id);if(!el)return;const card=el.closest('details.exhibit');if(card){card.open=true;requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));}}
  root.classList.add('js');paint();reveal();window.addEventListener('hashchange',reveal);
})();
