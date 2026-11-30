(() => {
  const data = JSON.parse(document.getElementById('round-data').textContent);
  const stage = document.getElementById('stage');
  const params = new URLSearchParams(location.search);
  const via = params.get('via');
  const campaigns = { favorite: 'split-favorite', reader: 'split-reader', district: 'split-district', class: 'split-class', lms: 'split-lms', share: 'split-share', embed: 'split-embed', github: 'split-github', hub:'split-hub', settlement:'split-settlement', slowden:'split-slowden' };
  if (params.get('view')==='embed' && params.get('mode')!=='teams') document.body.classList.add('embed');
  if(location.protocol==='file:') document.querySelector('[data-offline]')?.remove();
  const campaign = campaigns[via] || 'split-web';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let start = Math.max(0, data.findIndex(r => r.slug === params.get('round')));
  let teams = params.get('mode') === 'teams';
  let step = 0, guesses = [], scores = [0, 0], revealed = false;
  const length = Math.min(3, data.length);
  const letters = 'ABC';
  const row = () => data[(start + step) % data.length];
  const score = () => teams ? 'Amber ' + scores[0] + ' · Blue ' + scores[1] : scores[0] + ' of ' + length;
  const link = (r, method) => r.url + '&via=' + method;
  function apple(r, region, source = campaign) {
    const u = new URL(r[region]);
    u.search = new URLSearchParams({pt:'129123876',ct:source,mt:'8'}).toString();
    return u.href;
  }
  function actionAfter(r) {
    const sources = r.source && !r.source.startsWith('https://apps.apple.com') ? '<a href="'+esc(r.source)+'" target="_blank" rel="noopener">Read the source</a>' : '';
    return '<section class="app"><span class="eyebrow">On iPhone</span><h3>'+esc(r.name)+'</h3><p>'+esc(r.bridge)+'</p><div class="stores"><a target="_blank" rel="noopener" href="'+esc(apple(r,'us'))+'">US App Store · '+esc(r.usprice)+'</a><a target="_blank" rel="noopener" href="'+esc(apple(r,'ca'))+'">Canada · '+esc(r.caprice)+'</a></div></section>'+(sources?'<p class="source">'+sources+'</p>':'');
  }
  function finishLinks() {
    const rounds = Array.from({length}, (_, i) => data[(start + i) % data.length]);
    const apps = new Map(rounds.map(r => [r.id, r]));
    const source = Object.hasOwn(campaigns, via) ? campaigns[via] : 'split-web';
    const stores = Array.from(apps.values(), r => '<li>'+esc(r.name)+' · '+
      ['us','ca'].map(region => '<a target="_blank" rel="noopener" href="'+esc(apple(r, region, source+'-finish'))+'">'+region.toUpperCase()+' App Store</a>').join(' / ')+phoneChoice(r)+'</li>').join('');
    return '<details><summary>Send a friend one puzzle</summary><p>Choose the one they would enjoy. The answer stays hidden.</p>'+
      rounds.map((r,i) => '<button data-favorite="'+i+'">'+esc(r.title)+'</button>').join(' ')+'</details>'+
      '<details><summary>'+(['district','class','settlement'].includes(via)?'Facilitator links':'Explore the iPhone apps from this match')+'</summary><ul>'+stores+'</ul></details>';
  }
  function phoneChoice(r) {
    if (via !== 'slowden') return '';
    return '<details><summary>Open on your iPhone</summary><p>Choose your App Store, then scan with your iPhone camera.</p>'+
      ['us','ca'].map(region => '<button data-phone-code="'+region+r.id+'">'+(region==='us'?'United States':'Canada')+'</button>').join(' ')+
      '<div aria-live="polite" data-phone-result></div></details>';
  }
  function media(r) {
    if (!r.audio) return '';
    return '<audio controls preload="none" aria-label="Listen to the message" src="'+esc(r.media)+'"></audio><details class="transcript"><summary>Read the transcript</summary><p>'+esc(r.audio)+'</p></details>';
  }
  function render(focus=false) {
    const r = row();
    const mode = document.getElementById('modes');
    mode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='teams')===teams)));
    let inner;
    if(step >= length) {
      const result = !teams ? 'You scored '+scores[0]+' of '+length+'.' : scores[0]===scores[1]?'It’s a tie.':scores[0]>scores[1]?'Amber takes it.':'Blue takes it.';
      inner = '<div class="ribbon"><span>Final score</span><span>'+esc(score())+'</span></div><h2 tabindex="-1">'+esc(result)+'</h2><div class="actions"><button class="primary" data-nextset>Play three more</button><button data-rematch>Share this match</button></div>';
      inner += finishLinks();
    } else {
      const turn = revealed ? (teams ? score() : (guesses[0]===r.answer?'Correct':'Answer revealed')) : (teams ? (guesses.length?'Blue team picks':'Amber team picks'):'Pick one');
      inner = '<div class="ribbon"><span>Round '+(step+1)+' / '+length+'</span><span>'+esc(turn)+'</span></div><h2 tabindex="-1">'+esc(r.title)+'</h2><p class="prompt">'+esc(r.prompt)+'</p>'+media(r);
      if(!revealed) {
        inner += '<div class="choices">'+r.choices.map((choice,i)=>'<button data-choice="'+i+'"><span>'+letters[i]+'</span>'+esc(choice)+'</button>').join('')+'</div>';
        if(teams) inner += '<p class="hint">'+(guesses.length?'Amber’s pick is locked. Pass to Blue.':'Each team gets one pick. A correct answer earns one point.')+'</p>';
        inner += '<button class="quiet" data-share>Share this question</button>';
      } else {
        inner += '<div class="answer"><span class="eyebrow">Answer '+letters[r.answer]+'</span><strong>'+esc(r.choices[r.answer])+'</strong><p>'+esc(r.why)+'</p></div>';
        if(teams) inner += '<p class="hint">Amber picked '+letters[guesses[0]]+' · Blue picked '+letters[guesses[1]]+'</p>';
        inner += '<div class="actions"><button class="primary" data-next>'+(step===length-1?'See score':'Next question')+'</button><button data-share>Share this question</button></div>';
        const handoff = actionAfter(r);
        inner += (via==='district'||via==='class'||via==='settlement') ? '<details class="host-links"><summary>Facilitator links</summary>'+handoff+'</details>' : handoff;
      }
    }
    stage.innerHTML = inner + '<div class="share-status" role="status"></div>';
    if(focus) stage.querySelector('h2').focus({preventScroll:true});
  }
  function reset(at) {
    start = at; step = 0; guesses = []; scores=[0,0]; revealed=false; render(true);
  }
  async function share(r, rematch=false, method='share') {
    const target = new URL(link(r,method));
    if(rematch) {const canonical=document.querySelector('link[rel=canonical]').href;const arena=new URL(canonical);target.pathname=arena.pathname;if(teams)target.searchParams.set('mode','teams');}
    const url = target.href;
    const status = stage.querySelector('.share-status');
    if(navigator.share) {try {await navigator.share({title:r.title,url});return;} catch(e){if(e.name==='AbortError')return;}}
    try {await navigator.clipboard.writeText(url);status.textContent='Question link copied.';}
    catch {status.innerHTML='<label>Copy this question link<input readonly value="'+esc(url)+'"></label>';status.querySelector('input').select();}
  }
  stage.addEventListener('click', e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    if (btn.dataset.phoneCode) {
      const result = btn.parentElement.querySelector('[data-phone-result]');
      result.textContent = 'Loading code…';
      import('./phone-codes.js').then(({drawCode}) => {
        const canvas = document.createElement('canvas');
        canvas.style.cssText = 'width:min(240px,100%);height:auto;image-rendering:pixelated';
        canvas.setAttribute('role','img');
        canvas.setAttribute('aria-label',btn.textContent+' App Store QR code');
        drawCode(canvas, btn.dataset.phoneCode);
        result.replaceChildren(canvas);
      }).catch(() => {result.textContent = 'Use the App Store links above.';});
      return;
    }
    if(btn.hasAttribute('data-choice') && !revealed) {
      guesses.push(Number(btn.dataset.choice));
      if(guesses.length===(teams?2:1)) {
        guesses.forEach((n,i)=>scores[i]+=Number(n===row().answer));
        revealed=true;
      }
      render(true);
    } else if(btn.hasAttribute('data-next') && revealed) {step++;guesses=[];revealed=false;render(true);}
    else if(btn.hasAttribute('data-nextset')) reset((start+length)%data.length);
    else if(btn.hasAttribute('data-favorite')) share(data[(start+Number(btn.dataset.favorite))%data.length],false,'favorite');
    else if(btn.hasAttribute('data-share')) share(row());
    else if(btn.hasAttribute('data-rematch')) share(data[start],true);
  });
  document.getElementById('modes').addEventListener('click', e=>{
    const btn=e.target.closest('button'); if(!btn || teams===(btn.dataset.mode==='teams'))return;
    teams=!teams;reset((start+Math.min(step,length-1))%data.length);
  });
  document.querySelectorAll('a[data-forward]').forEach(a=>{
    const u=new URL(a.href); if(via && Object.hasOwn(campaigns,via))u.searchParams.set('via',via);
    if(teams)u.searchParams.set('mode','teams');a.href=u.href;
  });
  render();
})();
