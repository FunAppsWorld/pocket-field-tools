(() => {
  const rounds = Array.from(document.querySelectorAll('[data-round]'));
  if (!rounds.length) {
    const source = new URLSearchParams(location.search).get('via');
    if (['directory','social','editor','guide'].includes(source)) {
      for (const link of document.querySelectorAll('.tile')) {
        const url = new URL(link.href); url.searchParams.set('via',source); link.href=url.href;
      }
    }
    return;
  }
  const stage = document.querySelector('.stage');
  const fields = new URLSearchParams(location.search);
  const campaign = ({scan:'room-scan',directory:'room-directory',social:'room-social',editor:'room-editor',guide:'room-guide'})[fields.get('via')] || 'room-web';
  for (const link of stage.querySelectorAll('[data-store]')) {
    const destination = new URL(link.href);
    destination.searchParams.set('ct', campaign);
    link.href = destination.toString();
  }
  const previous = document.querySelector('[data-prev]');
  const next = document.querySelector('[data-next]');
  const full = document.querySelector('[data-full]');
  const render = () => {
    const index = Math.max(0,rounds.findIndex(item => '#' + item.id === location.hash));
    for (const [position,item] of rounds.entries()) item.hidden = position !== index;
    const current = rounds[index];
    document.querySelector('[data-count]').textContent = 'Round ' + (index + 1) + ' of ' + rounds.length;
    previous.hidden = index === 0;
    previous.href = '#' + rounds[Math.max(0,index-1)].id;
    next.href = index + 1 === rounds.length ? './' : '#' + rounds[index+1].id;
    next.textContent = index + 1 === rounds.length ? 'Choose another set' : 'Next round';
    current.querySelector('details').open = false;
    current.querySelector('[role=status]').textContent = '';
    for (const pick of current.querySelectorAll('.choice')) pick.setAttribute('aria-pressed','false');
  };
  for (const round of rounds) {
    for (const button of round.querySelectorAll('.choice')) button.addEventListener('click', () => {
      for (const pick of round.querySelectorAll('.choice')) pick.setAttribute('aria-pressed',String(pick===button));
      round.querySelector('[role=status]').textContent = button.dataset.right === 'yes' ? 'That’s right.' : 'Take another look at the explanation.';
      round.querySelector('details').open = true;
    });
  }
  document.querySelector('[data-controls]').hidden = false;
  if (stage.requestFullscreen && document.fullscreenEnabled) {
    full.hidden = false;
    full.addEventListener('click', async () => {try{if(document.fullscreenElement) await document.exitFullscreen();else await stage.requestFullscreen();}catch{full.hidden=true;}});
    document.addEventListener('fullscreenchange', () => {full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';});
  }
  window.addEventListener('hashchange',render);
  render();
})();