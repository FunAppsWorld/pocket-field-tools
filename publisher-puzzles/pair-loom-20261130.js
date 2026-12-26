'use strict';
(()=>{
 const now=new Date(), today=now.toISOString().slice(0,10), query=new URLSearchParams(location.search);
 const raw=query.get('day');let dailyDate=today;
 if(/^\d{4}-\d{2}-\d{2}$/.test(raw||'')){const stamp=Date.parse(raw+'T00:00:00Z');if(Number.isFinite(stamp)&&new Date(stamp).toISOString().slice(0,10)===raw&&raw<=today)dailyDate=raw;}
 document.body.dataset.day=dailyDate;
 let seed=Math.floor(Date.parse(dailyDate+'T00:00:00Z')/86400000)+4567;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 function mix(arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
 function ways(pool,targets){if(!targets.length)return 1;let count=0;for(let i=0;i<pool.length;i++)for(let j=i+1;j<pool.length;j++)if(pool[i]+pool[j]===targets[0])count+=ways(pool.filter((_,k)=>k!==i&&k!==j),targets.slice(1));return count;}
 let pool,sums;
 for(let attempt=0;attempt<600;attempt++){
  const chosen=mix(Array.from({length:14},(_,i)=>i+1)).slice(0,6);
  const goals=[chosen[0]+chosen[1],chosen[2]+chosen[3],chosen[4]+chosen[5]];
  let options=0;for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)if(chosen[i]+chosen[j]===goals[0])options++;
  if(new Set(goals).size===3&&options>1&&ways(chosen,goals)===1){pool=chosen.sort((a,b)=>a-b);sums=goals;break;}
 }
 if(!pool){pool=[1,2,3,5,7,8];sums=[9,7,10];}
 let selected=null,moves=[],undos=0;
 const candidates = [];
 for (let i = 0; i < pool.length; i++) {
   for (const second of pool.slice(i + 1)) {
     const first = pool[i];
     if (first + second !== sums[0]) continue;
     const rest = pool.filter(n => n !== first && n !== second);
     candidates.push({first, second, rest, works: ways(rest, sums.slice(1)) > 0});
   }
 }
 const choices = [candidates.find(pair => pair.works), candidates.find(pair => !pair.works)]
   .filter(Boolean).sort((a, b) => a.first - b.first);
 const label = pair => pair.first + ' + ' + pair.second;
 const entry = query.get('via') || (location.pathname.endsWith('/publisher-puzzles/pair-loom.html') ? 'firstpair' : '');
 const challenge = choices.length === 2 && (entry === 'firstpair' || entry === 'mathsfun');
 const question = 'Both ' + choices.map(label).join(' and ') + ' make ' + sums[0]
   + '. Which pair leaves tiles for ' + sums[1] + ' and ' + sums[2] + '?';
 const invitation = document.getElementById('loom-pass');
 invitation.hidden = choices.length !== 2;
 invitation.addEventListener('click', async () => {
   const url = new URL('https://funappsworld.github.io/pocket-field-tools/publisher-puzzles/pair-loom.html');
   url.searchParams.set('day', dailyDate);
   url.searchParams.set('via', 'firstpair');
   url.hash = 'first-pair';
   const note = document.getElementById('loom-pass-note');
   const manual = document.getElementById('loom-manual');
   const message = question + '\n' + url.href;
   manual.hidden = true;
   if (navigator.share) {
     try {
       await navigator.share({title:'Pair Loom', text:question, url:url.href});
       note.textContent = 'Challenge shared.';
       return;
     } catch (error) {
       if (error.name === 'AbortError') return;
     }
   }
   try {
     await navigator.clipboard.writeText(message);
     note.textContent = 'Challenge copied.';
   } catch {
     manual.hidden = false;
     const area = document.getElementById('loom-pass-text');
     area.value = message;
     area.focus();
     area.select();
     note.textContent = 'Copy the selected question and link.';
   }
 });
 if (challenge) {
   const code = entry === 'mathsfun' ? 'loom-mathsfun' : 'loom-peer';
   const store = document.querySelector('a.store');
   const url = new URL(store.href);
   url.searchParams.set('ct', code);
   store.href = url.href;
   const qr = document.querySelector('img[alt="QR code to Number Beasts on the App Store"]');
   qr.src = {"loom-peer": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0AQAAAAAVtjufAAABhUlEQVR4nO2XMW4cQQwEa4zLmz/Q/591P+h5QTm4CwxIjkTDiZhNBwWilz3DPfJV3V9fyvCjr+vnnJl7L9wDc86ZVX6Uy+SQzhBd7P8BnOBhcvy4zZws8t/6NPeZuf2Yb3H+pvfjSS6Z+z3Op3oAMpfpgc7ruMc/ciB/KBfStfyiqmmTWt/VRX4oJpXGJG32+A/A64Uxw+3x0j3/0dhIkqbamkV/HvBkCkAYfH/rzf6btBYiIWHRf1SrWEAIuMunQpI0kppN/1FLU9EiNpvzifJKgLU2bVnuH6uNtK24nK/buaTgwM0/mE9qLEkU7a4/pVHfxtP1+dQ2hL4HaL1/ifpKgF33x5hAa8CwPZ8mfb0xbSDL/Pq+ma202c5vTQp5vV5x258ESSvEvrxa9p+gaanA5v35C6DiXD5giLmzvj8zdyARhs39E40m5nUNJWY5XyERSVMDbPLf+oHePKGEzPr+nBxK5oxkusu3PJ+SQ7g8v9Pn51IgMZL3/rC5/5yf/+v/qv8GLBiDvf9K5oQAAAAASUVORK5CYII=", "loom-mathsfun": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0AQAAAAAVtjufAAABj0lEQVR4nO2XsXHuMAyDP+b+HtzA+4/lDcAJ8Ao1r/Cl8DGXJmx8RgHLEAhRFZ5qvh5h+MPX8arqroHpmuqq6j1+EiWKhUiQzuvmf1UzglvTsql+yfNUn/O4uIX77vb7dX6H3xcDnel9/hh0F2MREy/yVyjQf8iAvNa/JEmCSYyDkmTVP02XYBquzl1Fr/ofnKCEOGB5cf0kieTYsRGYTX1IcBJjjOLYLK8fSZKQI3M+s5s/FraCA2FT/w+Ykz+DaDJ0Vv1jyUpAlgBpV38phByjKrK29VcAydjIWvaPHckIxcFnwxf3t1NpwlwDQL3h+Q5v9fRMQzeUtchPQjiNFVnb+fMF6XQPThsQ0+94nivBjo7rkbzuf2PppA4y2s432RFOhEOs5fPLqJEK6KGg3/E8VxJiySZYdrbzGYkkQdZJiu3zMQE7wZGy6v8PZ/6RyjJ91P+J+dlAhMKmPz9AiWY65QpV0N6eb31HlYupMxFt848AbrelwT+gP7Ig8q7+Rw1JGBzZXu2v+rtf/yr+Dyqwa64xHdQfAAAAAElFTkSuQmCC"}[code];
   document.getElementById('first-pair').hidden = false;
   document.getElementById('first-pair-clue').textContent = 'Tiles ' + pool.join(', ')
     + '. The targets are ' + sums.join(', ') + '. Both pairs below make ' + sums[0] + '.';
   const answer = document.getElementById('first-pair-answer');
   const options = document.getElementById('first-pair-options');
   for (const pair of choices) {
     const button = document.createElement('button');
     button.type = 'button';
     button.textContent = label(pair);
     button.onclick = () => {
       const left = pair.rest.join(', ');
       answer.textContent = pair.works
         ? 'That works. The four tiles left are ' + left + '. Finish the two remaining targets below.'
         : 'That pair leaves ' + left + '. They cannot make both ' + sums[1] + ' and ' + sums[2] + '. Try the other opening.';
       if (pair.works && !moves.length) {
         selected = null;
         pick(pair.first);
         pick(pair.second);
       }
     };
     options.append(button);
   }
 }

 const slots=document.getElementById('targets'),tiles=document.getElementById('tiles'),status=document.getElementById('status'),back=document.getElementById('undo');
 document.getElementById('day').textContent='Board for '+dailyDate+' · UTC';
 function render(){
  if (challenge) {
    const buttons = document.getElementById('first-pair-options').children;
    for (const choice of buttons) choice.disabled = moves.length > 0;
  }
  slots.replaceChildren();sums.forEach((s,i)=>{const cell=document.createElement('div');cell.className='target '+(i===moves.length?'active':'');const t=document.createElement('small');t.textContent='Target '+(i+1);const v=document.createElement('b');v.textContent=s;const sub=document.createElement('span');sub.textContent=moves[i]?moves[i].join(' + '):i===moves.length?'Your turn':'Up next';cell.append(t,v,sub);slots.append(cell);});
  tiles.replaceChildren();const used=moves.flat();for(const n of pool){const tile=document.createElement('button');tile.type='button';tile.textContent=n;tile.className='tile';tile.disabled=used.includes(n);tile.setAttribute('aria-pressed',String(selected===n));tile.onclick=()=>pick(n);tiles.append(tile);}
  back.disabled=!moves.length&&selected===null;
  const finish=document.getElementById("loom-finish");
  if(finish){document.getElementById('loom-shot').hidden = !challenge || moves.length !== 3;finish.hidden=moves.length!==3;finish.style.display=finish.hidden?"none":"";
    if(!finish.hidden){
      const store=document.querySelector("a.store");
      document.getElementById("loom-finish-app").href=store.href;
      const source=new URL(store.href).searchParams.get("ct");
      document.getElementById("loom-rematch").href="https://headless-quhsreirtff-simpletonfacts-140e.wix-site-host.com/motion/last-chime-marble-game.html?via="+(source==="loom-slowden"?"pairloom-slowden":"pairloom")+"#play";
    }
  }
 }
 function pick(n){
  if(selected===n){selected=null;status.textContent='First tile released.';render();return;}
  if(selected===null){selected=n;status.textContent='Pair '+n+' with a second tile to reach '+sums[moves.length]+'.';render();return;}
  const sum=selected+n;if(sum!==sums[moves.length]){status.textContent=selected+' + '+n+' is '+sum+'. The target is '+sums[moves.length]+'. Pick a new pair.';selected=null;render();return;}
  moves.push([selected,n]);selected=null;
  if(moves.length===3){status.textContent='All three targets woven! '+(undos?'Finished with '+undos+' undo'+(undos===1?'':'s')+'.':'A clean weave.');}
  else if(!ways(pool.filter(v=>!moves.flat().includes(v)),sums.slice(moves.length))){status.textContent='That pair fits, but the rest cannot all fit. Undo and try a different pair.';}
  else{status.textContent='Pair locked. The next target is '+sums[moves.length]+'.';}
  render();
 }
 back.onclick=()=>{if(selected!==null){selected=null;}else if(moves.length){moves.pop();undos++;}status.textContent='Choose two tiles for '+sums[moves.length]+'.';render();};
 document.getElementById('yesterday').href=(location.pathname.endsWith('/publisher-puzzles/pair-loom.html')?'pair-loom.html?via=firstpair&day=':'pair-loom-daily.html?day=')+new Date(Date.parse(dailyDate+'T00:00:00Z')-86400000).toISOString().slice(0,10);
 status.textContent='Start with two tiles that add to '+sums[0]+'.';render();
})();

(() => {
  const page = new URL(location.href);
  let host = '';
  if (document.referrer) {
    try { host = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch {}
  }
  if (page.searchParams.has('via')) return;
  const publishers = new Map([['mydailydle.com','mydailydle'], ['freeplaygames.com','freeplaygames'], ['games.endless.social','endless'], ['stillonline.games','stillonline']]);
  const source = page.searchParams.get('utm_source');
  const publisher = [...publishers.values()].includes(source) ? source : publishers.get(host);
  if (!publisher) return;
  const codes = {"loom-mydailydle":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOEAAADhAQAAAAAWyO/XAAACi0lEQVR42u1ZO47bMBB9YxkgU1FlOgrIOdZy7pJLGLBWUhRgryXaF6FuQHYUQOml8G66pAvoYqci+JrBzOObD4X4u40H/Ms+0U/0H2gUkUMcFtwwipwxNnAiogv73JMztlZeY4aa4wAtJEtHchMN/ALHuvLxYCafEKV5hvwaennF2OClxvI0rItHqCn03kxha/UzeFUxwXSSTmawYP0eutJejSLnmK2+xa6BLBmgiJT0Cvwwr2bA0oXqz9VQUq+GRUSOWM+GTp9wETnHrrReGWnQMtskS9fA2SMSAKTC2k6qsX6Igo2v6D2cPVpdmFcZZOg9XYBVM3pyNhmqLK9QEa7eWtBmJAnA465srAJAhisS0FPtJgNtqHzhN4grRGpAA5us38MvpBseAl80VlbtqJgk9FSzIdVuhvK88ukeLqJfrDRJFpF4wLV0HTQZ8mqUT/dQufVs6NGGiqlwBq9Qs8kgQ+XVbiafgKstmUGQnLzazUSc0Hu6UL2Tq/QbtOm+rJKE0ugTrljPcShecQZIZ48WrCu/Sj1KasMmhdmOsVHTMkAjZgsYejVa5UvrVU9FZqjZZMvZZKQTUJrtoSIkAMpxIhl60hXu+h7KQDJDkdmmk8ngjr50L4o3r29xwCr1m9P3ZYC+h6347Hxp04sdQLesLXcz2ATAFp8Hl/UQB2jWWOBEOWnrsh3yx4wTKp9OqDwdJyqGqy0944jIAZdGzaZrpKsB3FC5p9jJvFFL6MmfAHB6Al5tooGLxEPsBIirrPK+Ainl1fHj8OYBozxgph9fv+zbt6fYFHWNmbG1csbYqD0en2Ing97jpa6cmmPGesC1aAYfk9ejDpIZdKGn2gt3ffL5C/CJ/gf0Nw0XoZ0uKLMOAAAAAElFTkSuQmCC","loom-freeplaygames":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOEAAADhAQAAAAAWyO/XAAACjklEQVR42u2ZPY7cRhCFvxoO0HTUA+gATcDnEDlKlOosDg1wNRxxAIU+jx2Rq4s0DyC4mZEAOc/BrpxZmdETbEUNVlKoqn4/TRP/HdcDP4u37Fv2J9nZzA4Ao3WTNScoRzMrM9d8kQaY7DN7g03dhEnK3cndSuYuuFF9BN8FmK16iPnu1XqYzdz1dK0eaOsmd+cS5zNFfIiqCi1QaLUToWzSbgteMXdVV7Mze+XGtFfuy7yFUmaWsyr0EqmQkzaw1P74pi4nXj2ZHfw2rQduQQM3GC3vHURKhKVJRXR3LhF8Lxr1MWevkBJgCTSqC0uTWjQALu8E/RbcfgKYt6mEItrZ98o9wUtc/p2lUyJgqc3aKyRt6O4lmlRE3X0vaq+se3WE+Q+Vf00Wlo9hw5q0G88ct3LJN8EjsFfUbMcSD0t5+o50aKfM2O6P0/LMDQ2zVW7ga+SZvcmN7V2QUhE1eEXdveSkjtx4dZEGCi01F7lRG26Uosu77ezV1Aj8n5+6af7lDjC/2/IzDvgNDRDcmAotltqQmZ19P9JMTqWlYpyfTlDW3o0PwM4mRWraoFEbCxTKzYOK5fsTaEywniH4O3nxCkl91KheNNpwAwSgJbfq6wLvT0zuah3Uvo+SXHY/2E7lt9SyNHJaP6TdGG2bcnvnvZo/c8PO81rxzCWWpiNLduflvsCLZHfDbNXa2Jpbt796nLiY+rjUXtEpFQ+h29UF3Sm0NOqCG1MbXH52HhPo7jvgtVe5UZTdSmjD+mGSNMxWrXb6Pat3Pv443EJJ+M2o/fdfJ/v7nXIjAwBFpJ63wLfJjUvtn3K/M6SLNGoLS+0latoXOeMewTsXcakB92rw8/pBe/sL8Jb9H7L/AMWBveOzFyMEAAAAAElFTkSuQmCC"};
  codes['loom-endless'] = '/source-codes/loom-endless.png';
  codes['loom-stillonline'] = '/source-codes/loom-stillonline.png';
  const codeImage = document.querySelector('img[alt="QR code to Number Beasts on the App Store"]');
  if (codeImage) codeImage.src = codes['loom-' + publisher];
  for (const link of document.querySelectorAll('a[href]')) {
    const url = new URL(link.href);
    if (url.hostname === 'apps.apple.com' && /\/id6817125699\/?$/.test(url.pathname) && url.searchParams.get('ct') === 'loom-web') {
      url.searchParams.set('ct', 'loom-' + publisher);
    } else if (link.id === 'yesterday' && url.origin === location.origin) {
      url.searchParams.set('utm_source', publisher);
    } else {
      continue;
    }
    link.href = url.href;
  }
})();
