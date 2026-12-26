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
    const form = find.closest('form');
    const norm = text => text.normalize('NFKD').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    function filter() {
      const words = norm(find.value).split(/ +/).filter(Boolean);
      let shown = 0;
      for (const card of cards) {
        const value = norm(card.dataset.match);
        card.hidden = !words.every(word => value.includes(word));
        if (!card.hidden) shown++;
      }
      status.textContent = shown === 0 ? 'No matching apps. Try one word, such as parking, music or sleep.' : shown + (shown === 1 ? ' app' : ' apps');
      if (!form) return;
      const share = form.querySelector('[data-share-search]');
      const url = new URL(document.querySelector('link[rel="canonical"]').href);
      url.searchParams.set('q', find.value.trim());
      url.searchParams.set('from', 'search-share');
      url.hash = 'find';
      share.href = url.href;
      share.hidden = !words.length;
    }
    if (form) {
      form.hidden = false;
      function loadQuery() {
        find.value = (new URLSearchParams(location.search).get('q') || '').slice(0, 160);
        filter();
      }
      form.addEventListener('submit', event => {
        event.preventDefault();
        const url = new URL(location.href);
        const term = find.value.trim();
        if (term) url.searchParams.set('q', term);
        else url.searchParams.delete('q');
        url.hash = 'find';
        if (url.href !== location.href) history.pushState(null, '', url);
        filter();
      });
      window.addEventListener('popstate', loadQuery);
      loadQuery();
      const source = params.get('from');
      if (['mycroft', 'browser-search', 'search-share'].includes(source)) {
        for (const card of cards) {
          for (const link of card.querySelectorAll('a[href]')) {
            const target = new URL(link.href);
            if (target.origin !== location.origin) continue;
            target.searchParams.set('from', source);
            link.href = target.href;
          }
        }
      }
      if (location.hash === '#find') requestAnimationFrame(() => form.scrollIntoView());
    } else {
      find.parentElement.hidden = false;
    }
    find.addEventListener('input', filter);
  }
  const doc = document.querySelector('[data-app-guide]');
  if (!doc) return;
  const embed = params.get('embed') === '1';
  if (embed) document.body.classList.add('embed');
  const tracked = {share:'sg-share', embed:'sg-embed', catalog:'sg-catalog', topic:'sg-topic', github:'sg-github', compare:'sg-compare-guide', 'practice-shelf':'sg-practice-shelf', mycroft:'sg-mycroft', 'browser-search':'sg-browser', 'search-share':'sg-search-share'};
  const sharedScreen = /^#screen-([1-3])$/.exec(location.hash);
  const peer = params.get('from') === 'screen-share' && sharedScreen;
  const campaign = peer ? 'sg-screen-peer' : embed ? 'sg-embed' : tracked[params.get('from')] || 'sg-guide';
  document.querySelectorAll('[data-store]').forEach(a => {
    const u = new URL(a.href);
    if (campaign === 'sg-guide' && u.hostname === 'apps.apple.com' && /\/id(?:6794772046|6808798253|6820304462|6796299594|6851529505|6827989278)$/.test(u.pathname) && u.searchParams.get('ct') && u.searchParams.get('ct') !== 'sg-guide') return;
    u.searchParams.set('ct',campaign); a.href = u.href;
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
