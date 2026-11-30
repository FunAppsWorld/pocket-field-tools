(() => {
  const params = new URLSearchParams(location.search);
  const allowed = new Set(['web','offline','reader','friend','slowden','openplayer','everygame','blog','books','feed','directory','guassia','party','opg','arcade']);
  const source = allowed.has(params.get('via')) ? params.get('via') : 'web';
  for (const link of document.querySelectorAll('[data-apple],[data-route]')) {
    const url = new URL(link.href);
    if (link.hasAttribute('data-apple')) {
      url.searchParams.set('ct','slips-'+source);
      if (window.self !== window.top) { link.target='_blank'; link.rel='noopener'; }
    }
    else if (source !== 'web') url.searchParams.set('via',source);
    link.href = url.href;
  }
  const search = document.getElementById('search');
  if (search) search.addEventListener('input', () => {
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    let shown = 0;
    for (const row of document.querySelectorAll('[data-find]')) {
      row.hidden = !terms.every(t => row.textContent.toLowerCase().includes(t));
      if (!row.hidden) shown++;
    }
    document.getElementById('hitcount').textContent = shown+' puzzles';
  });
  const board = document.querySelector('[data-board]');
  if (!board) return;
  const tiles = [...board.querySelectorAll('.tile')];
  const chosen = [];
  const judge = document.getElementById('judge'), message=document.getElementById('message'), result=document.getElementById('result');
  function paint(){
    for(const tile of tiles){
      const position=chosen.indexOf(tile);
      tile.setAttribute('aria-pressed',String(position>=0));
      tile.querySelector('.pos').textContent=position>=0?String(position+1):'·';
    }
    judge.disabled=chosen.length!==3;
  }
  for(const tile of tiles)tile.addEventListener('click',()=>{
    const i=chosen.indexOf(tile);
    if(i<0)chosen.push(tile);else chosen.splice(i,1);
    result.hidden=true;message.textContent=chosen.length===3?'Ready to check.':chosen.length?'Choose the next tile.':'Choose the first tile.';
    paint();
  });
  judge.addEventListener('click',()=>{
    if(chosen.length!==3)return;
    if(chosen.every((tile,i)=>Number(tile.dataset.correct)===i)){
      result.hidden=false;message.textContent='Correct. The worked answer is below.';result.querySelector('h2').focus();
    }else{message.textContent='That order misses a clue. Select a numbered tile to remove it, or start again.';result.hidden=true}
  });
  document.getElementById('reset').addEventListener('click',()=>{chosen.length=0;result.hidden=true;paint();message.textContent='Order cleared.';tiles[0].focus()});
  const share=document.getElementById('share');
  share.addEventListener('click',async()=>{
    const url=new URL(document.querySelector('link[rel=canonical]').href);url.searchParams.set('via','friend');
    try{await navigator.clipboard.writeText(url.href);share.textContent='Challenge link copied'}catch{const field=document.getElementById('share-url');field.value=url.href;field.hidden=false;field.focus();field.select()}
  });
  paint();
})();
