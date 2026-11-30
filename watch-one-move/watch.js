(()=>{const d=document.querySelector('.filters');if(d){d.hidden=false;const buttons=[...d.querySelectorAll('button')],tiles=[...document.querySelectorAll('.tile')];for(const b of buttons)b.onclick=()=>{for(const btn of buttons)btn.setAttribute('aria-pressed',String(b===btn));for(const tile of tiles)tile.hidden=b.dataset.filter!=='all'&&b.dataset.filter!==tile.dataset.topic}}const v=document.querySelector('video');if(!v)return;const params=new URLSearchParams(location.search),source=(params.get('via')||'').toLowerCase(),campaign={blog:'wom-blog',youtube:'wom-youtube',screen:'wom-screen',directory:'wom-dir',shared:'wom-share',next:'wom-next-watch',wix:'wom-wix-watch'}[source];if(campaign)for(const a of document.querySelectorAll('a[data-market]')){const u=new URL(a.href);u.searchParams.set('ct',campaign);a.href=u.href}function seek(value){if(Number.isFinite(value)&&value>=0&&value<28)v.currentTime=value}if(params.has('t')){const t=Number(params.get('t'));if(v.readyState>=1)seek(t);else v.addEventListener('loadedmetadata',()=>seek(t),{once:true})}for(const a of document.querySelectorAll('[data-seek]'))a.addEventListener('click',e=>{e.preventDefault();seek(Number(a.dataset.seek));const dest=new URL(location.href);dest.searchParams.set('t',a.dataset.seek);history.replaceState(null,'',dest);v.focus()})})();

(() => {
  const video = document.querySelector('.player video');
  const links = document.querySelector('.player .side .links');
  const title = document.querySelector('.player .side h2');
  if (!video || !links || !title) return;
  const primary = links.querySelector('a[data-market="us"]');
  const match = primary && new URL(primary.href).pathname.match(/\/id(\d+)\/?$/);
  if (!match) return;

  const panel = document.createElement('details');
  panel.className = 'video-phone';
  const summary = document.createElement('summary');
  summary.textContent = 'Scan to open on iPhone';
  const label = document.createElement('label');
  label.textContent = 'App Store region ';
  const select = document.createElement('select');
  select.add(new Option('United States', 'us'));
  select.add(new Option('Canada', 'ca'));
  select.value = (navigator.language || '').toLowerCase().endsWith('-ca') ? 'ca' : 'us';
  label.append(select);
  const graphic = document.createElement('img');
  graphic.hidden = true;
  graphic.width = graphic.height = 196;
  const message = document.createElement('p');
  message.setAttribute('role','status');
  panel.append(summary, label, graphic, message);
  links.after(panel);

  let catalogue;
  let interacted = false;
  summary.addEventListener('click', () => { interacted = true; });
  async function displayCode() {
    if (!panel.open) return;
    try {
      catalogue ||= fetch(new URL('iphone-codes.json?v=20261130-1', document.baseURI))
        .then(response => {
          if (!response.ok) throw new Error('Unavailable');
          return response.json();
        });
      const record = (await catalogue)[match[1]][select.value];
      graphic.src = 'data:image/png;base64,' + record.png;
      graphic.alt = 'App Store code for ' + title.textContent + ', ' + select.selectedOptions[0].text;
      graphic.hidden = false;
      message.textContent = 'Point your iPhone camera at the code to open ' + title.textContent + '.';
    } catch {
      catalogue = undefined;
      graphic.hidden = true;
      message.textContent = 'Use either App Store link above.';
    }
  }
  panel.addEventListener('toggle', displayCode);
  select.addEventListener('change', displayCode);
  video.addEventListener('ended', () => {
    if (!interacted && window.matchMedia('(min-width: 800px)').matches) panel.open = true;
  }, {once:true});
})();
