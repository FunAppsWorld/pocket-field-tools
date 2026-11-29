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
  const campaign = embed ? 'sg-embed' : tracked[params.get('from')] || 'sg-guide';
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
  const images = [...document.querySelectorAll('.shot a')];
  const modal = document.querySelector('dialog');
  if (modal && typeof modal.showModal === 'function') {
    let active = 0;
    function show(index) {
      active = (index + images.length) % images.length;
      const item = images[active];
      modal.querySelector('img').src = item.href;
      modal.querySelector('img').alt = item.querySelector('img').alt;
      modal.querySelector('[data-caption]').textContent = (active + 1) + ' of ' + images.length + ' · ' + item.closest('figure').querySelector('figcaption').textContent;
    }
    images.forEach((a,i) => a.addEventListener('click', e => { if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return; e.preventDefault(); show(i); modal.showModal(); }));
    modal.querySelector('[data-close]').onclick = () => modal.close();
    modal.querySelector('[data-next]').onclick = () => show(active+1);
    modal.querySelector('[data-prev]').onclick = () => show(active-1);
    modal.addEventListener('keydown', e => {if(e.key==='ArrowRight')show(active+1);if(e.key==='ArrowLeft')show(active-1);});
    modal.addEventListener('click', e => {if (e.target===modal) modal.close();});
  }
})();