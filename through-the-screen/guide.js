(() => {
  const params = new URLSearchParams(location.search);
  if (params.get('from') === 'github') {
    document.querySelectorAll('.card a, .cover a, .groups a').forEach(link => {
      const destination = new URL(link.href);
      destination.searchParams.set('from', 'github');
      link.href = destination.href;
    });
  }
  const find = document.querySelector('[data-find]');
  if (find) {
    const cards = [...document.querySelectorAll('.card')];
    const status = document.querySelector('[data-count]');
    find.parentElement.hidden = false;
    find.addEventListener('input', () => {
      const words = find.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let shown = 0;
      cards.forEach(card => {
        card.hidden = !words.every(word => card.dataset.match.includes(word));
        if (!card.hidden) shown++;
      });
      status.textContent = shown === 0 ? 'No matching apps. Try a different word.' : shown + (shown === 1 ? ' app' : ' apps');
    });
  }
  const doc = document.querySelector('[data-app-guide]');
  if (!doc) return;
  const embed = params.get('embed') === '1';
  if (embed) document.body.classList.add('embed');
  const tracked = {share:'sg-share', embed:'sg-embed', catalog:'sg-catalog', topic:'sg-topic', github:'sg-github', compare:'sg-compare-guide'};
  const sharedScreen = /^#screen-([1-3])$/.exec(location.hash);
  const peer = params.get('from') === 'screen-share' && sharedScreen;
  const campaign = peer ? 'sg-screen-peer' : embed ? 'sg-embed' : tracked[params.get('from')] || 'sg-guide';
  document.querySelectorAll('[data-store]').forEach(a => {
    const u = new URL(a.href); u.searchParams.set('ct',campaign); a.href = u.href;
  });
  document.querySelectorAll('[data-copy]').forEach(b => {
    b.hidden = false;
    b.addEventListener('click', async () => {
      const kind = b.dataset.copy;
      const field = document.getElementById(kind);
      try {
        await navigator.clipboard.writeText(field.value);
        document.getElementById('copied').textContent = kind === 'share' ? 'Guide link copied.' : 'Embed code copied.';
      } catch {
        field.hidden = false; field.focus(); field.select();
        document.getElementById('copied').textContent = 'Select and copy the text below.';
      }
    });
  });
  const originalStore = doc.querySelector('[data-store="us"]');
  function regionalStore(campaign) {
    const url = new URL(originalStore.href);
    const id = url.pathname.split('/').filter(Boolean).pop();
    url.pathname = '/app/' + id;
    url.searchParams.set('ct', campaign);
    const link = document.createElement('a');
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener';
    link.className = 'btn';
    link.textContent = 'View on the App Store';
    return link;
  }
  if (embed) {
    const guideLink = document.querySelector('.embed-only a');
    guideLink.before(regionalStore('sg-card-direct'));
    guideLink.className = 'screen-secondary';
    return;
  }
  const images = [...doc.querySelectorAll('.shot a')];
  const modal = document.querySelector('dialog');
  if (!modal || !images.length || typeof modal.showModal !== 'function') return;

  let active = 0;
  let opener = null;
  const share = document.createElement('button');
  share.type = 'button';
  share.textContent = 'Share this screen';
  const actions = document.createElement('div');
  actions.className = 'screen-actions';
  actions.append(share, regionalStore(peer ? 'sg-screen-peer' : 'sg-screen-view'));
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const fallback = document.createElement('input');
  fallback.type = 'url';
  fallback.readOnly = true;
  fallback.hidden = true;
  fallback.setAttribute('aria-label', 'Link to this screen');
  modal.append(actions, status, fallback);
  function caption(index) {
    return images[index].closest('figure').querySelector('figcaption').textContent;
  }
  function show(index) {
    active = (index + images.length) % images.length;
    const item = images[active];
    const image = modal.querySelector('img');
    image.src = item.href;
    image.alt = item.querySelector('img').alt;
    modal.querySelector('[data-caption]').textContent = (active + 1) + ' of ' + images.length + ' · ' + caption(active);
    status.textContent = '';
    fallback.hidden = true;
  }
  function openScreen(index) {
    opener = images[index];
    show(index);
    modal.showModal();
  }
  share.addEventListener('click', async () => {
    const url = new URL(document.querySelector('link[rel="canonical"]').href);
    url.search = '?from=screen-share';
    url.hash = 'screen-' + (active + 1);
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({title: modal.getAttribute('aria-label'), text: caption(active), url: url.href});
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = 'Screen link copied.';
    } catch {
      fallback.value = url.href;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      status.textContent = 'Select and copy the screen link.';
    }
  });
  images.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openScreen(index);
  }));
  modal.querySelector('[data-close]').onclick = () => modal.close();
  modal.querySelector('[data-next]').onclick = () => show(active + 1);
  modal.querySelector('[data-prev]').onclick = () => show(active - 1);
  modal.addEventListener('close', () => opener?.focus());
  modal.addEventListener('keydown', event => {
    if (event.target === fallback) return;
    if (event.key === 'ArrowRight') show(active + 1);
    if (event.key === 'ArrowLeft') show(active - 1);
  });
  modal.addEventListener('click', event => {
    if (event.target === modal) modal.close();
  });
  function followFragment() {
    const match = /^#screen-([1-3])$/.exec(location.hash);
    if (!match) return;
    const index = Number(match[1]) - 1;
    if (modal.open) show(index);
    else openScreen(index);
  }
  window.addEventListener('hashchange', followFragment);
  followFragment();
})();
